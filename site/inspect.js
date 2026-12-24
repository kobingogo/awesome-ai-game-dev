// Offline, read-only GLB analyser. Loaded in a worker, also importable in Node.
function inspect(buffer,name){
  const data=new DataView(buffer), size=data.byteLength;
  const fail=reason=>{throw new Error(reason)};
  const u=i=>data.getUint32(i,true);
  if(size<28||u(0)!==0x46546c67||u(4)!==2||u(8)!==size||u(16)!==0x4e4f534a)
    fail('文件损坏或不是 GLB 2.0，请重新导出二进制 GLB。');
  const len=u(12), base=len+28;
  if(len%4||base>size||u(base-4)!==0x004e4942||u(base-8)!==size-base) fail('需要完整的 JSON 和内嵌 BIN 两段。');
  if(len>16*1024*1024)fail('JSON 元数据超过 16 MiB。');
  const j=JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,20,len)));
  if(j.asset?.version!=='2.0'||j.buffers?.length!==1||j.buffers[0].uri!=null) fail('请先将外部缓冲区嵌入单个 GLB。');
  if((j.extensionsUsed||[]).some(e=>/meshopt|draco/i.test(e)))fail('检测到 Draco 或 Meshopt。请提供未压缩副本，避免重复统计。');
  const nat=n=>Number.isSafeInteger(n)&&n>=0;
  const limit=j.buffers[0].byteLength;
  if(!nat(limit)||limit>size-base||size-base-limit>3)fail('BIN 长度与声明不符。');
  const views=j.bufferViews||[], access=j.accessors||[], groups=new Map(), warnings=new Set();
  let end=0;
  for(const v of [...views].sort((a,b)=>(a.byteOffset??0)-(b.byteOffset??0))){
    const off=v.byteOffset??0;
    if(!nat(off)||!nat(v.byteLength)||off<end||off+v.byteLength>limit||v.buffer!==0)fail('bufferView 越界或重叠，无法可靠分摊。');
    end=off+v.byteLength;
  }
  function mark(i,g){
    if(!nat(i)||!views[i])fail('找不到引用的数据视图。');
    if(groups.has(i)&&groups.get(i)!==g)fail('不同类别共享视图，无法安全分摊。');
    groups.set(i,g);
  }
  function acc(i,g){
    const a=access[i];
    if(!nat(i)||!a||!nat(a.count)||a.count<1||a.sparse)fail('缺少有效 accessor 或使用了稀疏数据。');
    mark(a.bufferView,g);
    const v=views[a.bufferView],off=a.byteOffset??0;
    const width=({5120:1,5121:1,5122:2,5123:2,5125:4,5126:4})[a.componentType]*({SCALAR:1,VEC2:2,VEC3:3,VEC4:4})[a.type];
    const stride=v.byteStride??width;
    if(!nat(off)||!nat(width)||!nat(stride)||stride<width||off+(a.count-1)*stride+width>v.byteLength)fail('属性数据超出视图范围。');
    return a;
  }
  const positions=new Set(), scanned=new Map(), textures=[], ranges=new Map();
  let triangles=0,vertices=0,saving=0,peak=-1,primitives=0;
  for(const [i,img] of (j.images||[]).entries()){
    if(img.uri!=null)fail('图片未放入 BIN，请先嵌入图片。不会请求外部地址。');
    mark(img.bufferView,'images');
    textures.push({name:img.name||'图片 '+(i+1),type:img.mimeType,bytes:views[img.bufferView].byteLength});
  }
  for(const mesh of j.meshes||[]) for(const p of mesh.primitives){
    primitives++;
    if(p.extensions?.KHR_draco_mesh_compression)fail('不支持 Draco 压缩网格。');
    const id=p.attributes.POSITION, pos=acc(id,'attributes');
    if(pos.type!=='VEC3')fail('POSITION 必须为 VEC3。');
    if(!positions.has(id)){vertices+=pos.count;positions.add(id)}
    for(const attrs of [p.attributes,...(p.targets||[])]) for(const a of Object.values(attrs)) acc(a,'attributes');
    let count=pos.count;
    if(p.indices!=null){
      const a=acc(p.indices,'indices'),v=views[a.bufferView],w=({5121:1,5123:2,5125:4})[a.componentType];
      count=a.count;
      if(a.type!=='SCALAR'||!w||v.byteStride)fail('索引布局不支持。');
      if(!scanned.has(p.indices)){
        let max=0, at=base+(v.byteOffset??0)+(a.byteOffset??0);
        for(let k=0;k<count;k++,at+=w)max=Math.max(max,w===4?u(at):w===2?data.getUint16(at,true):data.getUint8(at));
        if(max===2**(8*w)-1)fail('索引包含保留值。');
        scanned.set(p.indices,max);
        peak=Math.max(peak,max);
        if(w===4&&max<65535){
          const start=(v.byteOffset??0)+(a.byteOffset??0),end=start+count*w;
          ranges.set(start,Math.max(end,ranges.get(start)||0));
        }
      }
      if(scanned.get(p.indices)>=pos.count)fail('索引超出顶点数量。');
    }
    const mode=p.mode??4;
    if(mode===4){if(count%3)fail('三角形索引数量不完整。');triangles+=count/3}
    else if(mode===5||mode===6)triangles+=Math.max(0,count-2);
    else warnings.add('点和线不计入三角面。');
  }
  let consumed=0;
  for(const [lo,hi] of [...ranges].sort((a,b)=>a[0]-b[0])){
    saving+=Math.max(0,hi-Math.max(consumed,lo))/2;
    consumed=Math.max(consumed,hi);
  }
  if(!primitives)fail('没有找到可分析的网格。');
  const bytes={attributes:0,indices:0,images:0,other:size};
  for(const [i,g] of groups){bytes[g]+=views[i].byteLength;bytes.other-=views[i].byteLength}
  if(bytes.other>size*.2)warnings.add('其他数据较多，请检查动画、蒙皮或未引用资源。');
  return {name,size,bytes,triangles,vertices,peak,saving,primitives,textures:textures.sort((a,b)=>b.bytes-a.bytes).slice(0,5),warnings:[...warnings]};
}
if(typeof module!=='undefined')module.exports=inspect;
else self.onmessage=async({data:file})=>{
  try{self.postMessage(inspect(await file.arrayBuffer(),file.name))}
  catch(e){self.postMessage({error:e instanceof SyntaxError?'JSON 元数据无法解析。':e.message})}
};
