import fs from 'node:fs'
import {read,write,validate,assembly,describe} from '../src/container.js'
import check from 'gltf-validator'
const root='public/models/'
const open=f=>read(fs.readFileSync(f))
const load=k=>open(root+k+'.glb')
const save=(k,data)=>fs.writeFileSync(root+k+'.glb',write(data))
const clothes=['clothing_tshirt','clothing_jeans','clothing_shoes','clothing_jacket','hair_bob01','hair_ponytail01','hair_afro01','hair_bob02','hair_braid01','hair_long01','hair_short02','hair_short04','clothing_boots','clothing_dress','clothing_hoodie','clothing_shirt','clothing_shorts','clothing_skirt','clothing_trenchcoat']
if(fs.existsSync('../tmp/rig.glb')){
 const base=open('../tmp/rig.glb'), mask=open('../tmp/static.glb')
 const d=base.doc
 function typed(m,index,C){
  const a=m.doc.accessors[index],v=m.doc.bufferViews[a.bufferView]
  return new C(m.bin.buffer,m.bin.byteOffset+(v.byteOffset||0)+(a.byteOffset||0),a.count)
 }
 const zone=typed(mask,mask.doc.meshes[0].primitives[0].attributes._CCZONE,Float32Array)
 const p=d.meshes[0].primitives[0],idx=typed(base,p.indices,Uint16Array)
 const acc=d.accessors[p.attributes.POSITION],vert=new Float32Array(base.bin.buffer,base.bin.byteOffset+(d.bufferViews[acc.bufferView].byteOffset||0)+(acc.byteOffset||0),acc.count*3)
 let count=0
 for(let i=0;i<idx.length;i+=3){
  if((zone[idx[i]] & zone[idx[i+1]] & zone[idx[i+2]] & 9)!==0|| (zone[idx[i]] & zone[idx[i+1]] & zone[idx[i+2]] & 2) && Math.min(...[0,1,2].map(j=>vert[3*idx[i+j]+1]))>.593)continue
  for(let j=0;j<3;j++)idx[count++]=idx[i+j]
 }
 console.log('Korunan yüzler',count/3,idx.length/3)
 d.accessors[p.indices].count=count
 const pack=assembly(),off=pack.add(base,'base')
 pack.doc.scenes[0].nodes=off.roots
 const bones=s=>s.skins[0].joints.map(i=>s.nodes[i].name).join(';')
 for(const k of clothes){
  const part=load(k)
  if(bones(part.doc)!==bones(d))throw Error(k+' iskelet uyumsuz')
  for(const m of part.doc.meshes)m.weights?.fill(0)
  save(k,part)
  if(['clothing_skirt','clothing_dress'].includes(k)){
   const p=part.doc.meshes[0].primitives[0],a=part.doc.accessors[p.attributes.POSITION]
   const xyz=new Float32Array(part.bin.buffer,part.bin.byteOffset+(part.doc.bufferViews[a.bufferView].byteOffset||0)+(a.byteOffset||0),3*a.count)
   const min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity]
   for(let i=0;i<xyz.length;i+=3){
    const w=Math.min(1,Math.max(0,(.91-xyz[i+1])/.27))
    xyz[i]*=1+.065*w;xyz[i+2]*=1+.23*w
    for(let j=0;j<3;j++){min[j]=Math.min(min[j],xyz[i+j]);max[j]=Math.max(max[j],xyz[i+j])}
   }
   a.min=min;a.max=max
  }
  const meshNode=part.doc.nodes.find(n=>n.mesh!=null)
  part.doc.nodes=[meshNode];delete meshNode.skin;part.doc.scenes=[{nodes:[0]}];delete part.doc.skins
  const o=pack.add(part,k)
  pack.doc.nodes[o.nodes].skin=0
  pack.doc.nodes[59].children.push(o.nodes)
 }
 for(const m of pack.doc.meshes)m.weights?.fill(0)
 for(const m of pack.doc.materials){
  const color={Cloth_tshirt:[.04,.31,.28],Cloth_jeans:[.045,.083,.159],Cloth_jacket:[.29,.15,.05],Hair_bob01:[.12,.045,.018],Hair_ponytail01:[.095,.038,.021]}[m.name]
  if(color)m.pbrMetallicRoughness.baseColorFactor=[...color,1]
 }
 pack.doc.asset.copyright='CC0-1.0 | MakeHuman & kblood/CharacterCreator. LUMINA: assembled, covered body zones masked, colors configured.'
 save('Ada',pack.finish())
}
const report=process.argv.includes('--avatar')?JSON.parse(fs.readFileSync('src/inventory.json')):{}
for(const file of fs.readdirSync(root)){
 if(file.startsWith('tripo-')||process.argv.includes('--avatar')&&file!=='Ada.glb')continue
 const key=file.split('.')[0],src=load(key),d=src.doc
 validate(src)
 const v=await check.validateBytes(new Uint8Array(fs.readFileSync(root+file)),{maxIssues:5000,uri:file})
 const errors=v.issues.messages.filter(m=>m.severity===0)
 const stats=describe(d)
 report[key]={...stats,bytes:fs.statSync(root+file).size,materialsList:d.materials?.map((m,i)=>m.name||'Yüzey '+(i+1))||[],variants:d.extensions?.KHR_materials_variants?.variants.map(v=>v.name)||[],errors:v.issues.numErrors,warnings:v.issues.numWarnings}
 if(errors.length)console.log(file,errors.length,errors[0])
 console.log(key,stats.triangles,stats.morphs,stats.clips.length)
}
fs.writeFileSync('src/inventory.json',JSON.stringify(report,null,2))

