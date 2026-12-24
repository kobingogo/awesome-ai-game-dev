const {chromium}=require('playwright'),assert=require('node:assert/strict'),fixture=require('./inspector.cjs');
const url=process.argv[2]||'http://127.0.0.1:8764/';
(async()=>{
 const b=await chromium.launch({channel:process.env.CHROME_CHANNEL||undefined});
 try{
 for(const mobile of [false,true]){
  const p=await b.newPage({viewport:mobile?{width:375,height:812}:{width:1366,height:900},hasTouch:mobile,isMobile:mobile});
  const errors=[],network=[];
  p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(12000);
  await p.goto(url,{timeout:45000});const loc=s=>p.locator(s);
  const fits=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await fits();assert.equal(await loc('#list tr').count(),26);
  await loc('#sort').selectOption('saving');
  await loc('#list tr').first().locator('button').click();
  await loc('#copy').click();await loc('#msg').filter({hasText:'复制'}).waitFor();
  p.on('request',r=>{if(r.url().startsWith('http'))network.push(r.url())});
  await loc('#files').setInputFiles([{name:'<tag>.glb',mimeType:'model/gltf-binary',buffer:fixture()},
    {name:'bad.glb',mimeType:'model/gltf-binary',buffer:Buffer.from('bad')}]);
  await loc('#status').filter({hasText:'损坏'}).waitFor();
  assert.equal(await loc('#list tr').count(),1);await fits();
  assert.match(await loc('#insight').innerText(),/6 B/);
  const [dl]=await Promise.all([p.waitForEvent('download'),loc('#save').click()]);
  const result=JSON.parse(require('fs').readFileSync(await dl.path()));
  assert.equal(result.models[0].saving,6);assert.equal(result.errors.length,1);
  await loc('#demo').click();assert.equal(await loc('#list tr').count(),26);
  assert.deepEqual(network,[]);assert.deepEqual(errors,[]);
  if(!url.startsWith('file:')){
   await p.goto(url+'lab/',{timeout:60000});
   await loc('#status').filter({hasText:'视线受阻'}).waitFor();
   await loc('#good').click();await loc('#status').filter({hasText:'视线通畅'}).waitFor();
   await loc('#reset').click();await loc('#status').filter({hasText:'视线受阻'}).waitFor();
   await fits();assert.deepEqual(errors,[]);
   const res=await p.goto(url+'report.html',{timeout:45000});assert(res.ok());
   assert.match(await loc('h1').innerText(),/通过/);assert(await loc('img').count()>=3);await fits();
  }
  console.log(mobile?'mobile':'desktop','passed',url);await p.close()
 }
 }finally{await b.close()}
})()
