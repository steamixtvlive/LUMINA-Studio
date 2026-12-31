import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import sharp from 'sharp'
import fs from 'node:fs'
const b=await chromium.launch({channel:'msedge',args:['--enable-unsafe-swiftshader']})
try{
 const p=await b.newPage({viewport:{width:1300,height:850}})
 p.on('pageerror',e=>console.log('Error',e.message))
 await p.goto('http://127.0.0.1:5148/studio.html?qa')
 await p.waitForFunction(()=>!!window.lab)
 const q=await p.evaluate(async()=>{
 const {act,stage,output}=lab
 const {ingest,archive,restore}=await import('/src/files.js')
 const {OBJExporter}=await import('/node_modules/three/examples/jsm/exporters/OBJExporter.js')
 const {STLExporter}=await import('/node_modules/three/examples/jsm/exporters/STLExporter.js')
 const {make,dispose}=await import('/src/model.js')
 const {entry}=await import('/src/state.ts')
 const {describe,read}=await import('/src/container.js')
 const report={}
 await act('new');await act('add:GlamVelvetSofa')
 const i=lab.project.items[0],o=stage.records.get(i.id)
 for(const [ext,d] of [['obj',new OBJExporter().parse(o.content)],['stl',new STLExporter().parse(o.content,{binary:true})]]){
  const file=new File([d],'Koltuk.'+ext)
  const {src}=await ingest(file,new Map(),{})
  const a=await make(entry(ext,ext),stage.renderer,src)
  report[ext]=describe(a.doc).triangles;dispose(a.group)
 }
 const buf=await archive(lab.project),p=await restore(buf)
 const exp=await output(p,true,'glb')
 report.glb=describe(read(await exp.blob.arrayBuffer()).doc).triangles
 try{await ingest(new File(['wrong'],'bozuk.glb'),new Map(),{})}catch{report.invalid=true}
 await act('new');await act('add:Ada')
 const actor=stage.records.get(lab.project.items[0].id)
 const m=actor.parts.find(x=>x.object.morphTargetDictionary?.weight_max!=null)
 function readShape(){
  const v=m.object.position.clone(),result=[]
  for(let n=0;n<m.object.geometry.attributes.position.count;n+=47)result.push(...m.object.getVertexPosition(n,v).toArray())
  return result.join(' ')
 }
 const mid=readShape()
 const set=(id,value)=>{const el=document.getElementById(id);el.value=value;for(const type of ['input','change'])el.dispatchEvent(new Event(type,{bubbles:true}))}
 set('pair-weight',.3);const plus=readShape()
 set('pair-weight',-.3);const minus=readShape()
 report.body=new Set([mid,plus,minus]).size
 await act('saveStyle');await act('resetStyle')
 await act(document.querySelector('[data-action^="loadStyle:"]').dataset.action)
 report.preset=lab.project.items[0].style.morph.weight_min
 await act('environment');set('opt-fx','snow');set('opt-wind',1)
 report.snow=stage.rain.visible
 const pts=stage.rain.geometry.attributes.position,y=pts.getY(0)
 await new Promise(r=>setTimeout(r,210))
 report.particles=pts.getY(0)!==y
 await act('new');await act('add:Spectral');await act('frame')
 return report
 })
 console.log(JSON.stringify(q))
 fs.writeFileSync('evidence/extras.json',JSON.stringify(q,null,2))
 assert(q.obj===q.glb&&q.stl===q.glb&&q.glb&&q.body===3&&q.preset===.3&&q.particles&&q.invalid)
 await p.waitForTimeout(400)
 await sharp(await p.screenshot()).resize(1180).jpeg({quality:90}).toFile('evidence/spectral-studio.jpg')
}finally{await b.close()}
