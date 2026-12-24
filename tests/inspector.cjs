const inspect=require('../site/inspect.js');
const assert=require('node:assert/strict'),fs=require('fs'),path=require('path');
function fixture(change=()=>{}){
  const j={asset:{version:'2.0'},buffers:[{byteLength:48}],bufferViews:[{buffer:0,byteLength:36},{buffer:0,byteOffset:36,byteLength:12}],
    accessors:[{bufferView:0,componentType:5126,type:'VEC3',count:3,min:[0,0,0],max:[1,1,0]},
    {bufferView:1,componentType:5125,type:'SCALAR',count:3}],meshes:[{primitives:[{attributes:{POSITION:0},indices:1}]}]};
  change(j);
  const meta=Buffer.from(JSON.stringify(j));const len=Math.ceil(meta.length/4)*4;
  const file=Buffer.alloc(28+len+48);file.write('glTF');file.writeUInt32LE(2,4);file.writeUInt32LE(file.length,8);
  file.writeUInt32LE(len,12);file.write('JSON',16);file.fill(32,20,20+len);meta.copy(file,20);
  file.writeUInt32LE(48,20+len);file.write('BIN',24+len);file.writeFloatLE(1,28+len+12);file.writeFloatLE(1,28+len+28);
  file.writeUInt32LE(1,file.length-8);file.writeUInt32LE(2,file.length-4);return file;
}
function parse(file){return inspect(file.buffer.slice(file.byteOffset,file.byteOffset+file.length),'example.glb')}
module.exports=fixture;
if(require.main===module){
  const r=parse(fixture());assert.equal(r.saving,6);assert.equal(r.peak,2);assert.equal(r.vertices,3);
  const shared=parse(fixture(j=>j.meshes.push(j.meshes[0])));assert.equal(shared.triangles,2);assert.equal(shared.saving,6);
  assert.equal(parse(fixture(j=>delete j.meshes[0].primitives[0].indices)).peak,-1);
  assert.throws(()=>parse(Buffer.alloc(0)));assert.throws(()=>parse(fixture().subarray(0,44)));
  for(const mut of [j=>j.extensionsUsed=['EXT_meshopt_compression'],j=>j.extensionsUsed=['KHR_draco_mesh_compression'],
    j=>j.accessors[0].sparse={},j=>j.images=[{uri:'https://example.org/'}],j=>j.bufferViews[1].byteOffset=4,
    j=>j.accessors[1].count=9,j=>j.accessors[0].count=1])assert.throws(()=>parse(fixture(mut)));
  console.log('synthetic cases passed');
  if(process.argv[2]){
    const rows=fs.readFileSync('research/ayi/models.csv','utf8').trim().split(/\r?\n/).slice(1);
    for(const line of rows){
      const [name,...expected]=line.split(','),o=parse(fs.readFileSync(path.join(process.argv[2],name)));
      assert.deepEqual([o.size,o.triangles,o.vertices,...Object.values(o.bytes),o.peak,o.saving],expected.map(Number),name);
    }
    console.log(rows.length,'models match');
  }
}
