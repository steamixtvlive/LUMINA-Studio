import {chromium} from 'playwright-core'
import fs from 'node:fs'
const b=await chromium.launch({channel:'msedge',args:['--enable-unsafe-swiftshader']})
const p=await b.newPage({viewport:{width:1100,height:810}})
p.on('pageerror',e=>console.log(e.message.slice(0,300)))
p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,180))})
const results=[]
try{
await p.goto('http://127.0.0.1:5148/studio.html?qa')
await p.waitForFunction(()=>!!window.lab)
const keys=await p.evaluate(async()=> (await import('/src/catalog.js')).catalog.map(c=>c.key))
for(const k of keys){
 try{
 const result=await p.evaluate(async k=>{
  const {entry,blank}=await import('/src/state.ts')
  const {make,apply,output,dispose,sample}=await import('/src/model.js')
  const {read}=await import('/src/container.js')
  const {source,archive,restore}=await import('/src/files.js')
  const p=blank(),i=entry(k,k),r=window.lab.stage.renderer
  p.items.push(i);p.selected=[i.id]
  const o=await make(i,r)
  i.offset=o.pivot;i.pos=[.45,0,-.34];i.rot=[0,30,0]
  const mat=[...o.mats.keys()][0]
  if(mat!=null)i.style.mats[mat]={color:'#5578c0',roughness:.45}
  apply(o,i,p.options)
  if(o.group.position.x!==.45||mat!=null&&o.mats.get(mat).material.color.getHexString()!=='5578c0')throw Error('Edit')
  let moved=0
  for(let n=0;n<o.clips.length;n++){
   const clip=o.clips[n];i.clip=n;sample(o,i,0)
   const snap=()=>{o.group.updateMatrixWorld(true);return JSON.stringify([...o.nodes.values()].map(x=>[x.matrix.elements,x.morphTargetInfluences]))}
   const a=snap();sample(o,i,clip.duration*.42);if(a!==snap())moved++
  }
  const q=await restore(await archive(p))
  if(JSON.stringify(q)!==JSON.stringify(p))throw Error('Restore')
  const {blob,warnings}=await output(p,false,'glb')
  const d=read(await blob.arrayBuffer()),orig=await source(k)
  if(d.bin.length!==orig.bin.length||!d.bin.every((v,j)=>v===orig.bin[j]))throw Error('binary')
  const z=entry('test',k),back=await make(z,r,d)
  const count=d=>['animations','images','skins','materials','meshes','textures','accessors'].map(a=>d[a]?.length||0)
  if(count(d.doc).join()!=count(o.doc).join())throw Error('Data loss')
  const data={name:k,parts:o.parts.length,clips:o.clips.length,moved,errors:0,warnings,bytes:blob.size,counters:count(d.doc),positions:o.natural}
  dispose(o.group);dispose(back.group)
  return data
 },k)
 console.log('OK',k,result.clips,result.moved,result.warnings);results.push(result)
 }catch(e){results.push({name:k,error:e.message.slice(0,400)});console.log('FAIL',k,e.message.slice(0,400))}
 fs.writeFileSync('evidence/roundtrip.json',JSON.stringify(results,null,2))
}
}finally{await b.close()}
if(results.some(x=>x.error))process.exitCode=1

