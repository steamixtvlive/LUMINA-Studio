import {chromium} from 'playwright-core'
import {createServer} from 'vite'
import fs from 'node:fs'
import {validateBytes} from 'gltf-validator'
import sharp from 'sharp'
import assert from 'node:assert/strict'
const server=await createServer({server:{host:'127.0.0.1',port:5160,watch:null,hmr:false,open:false},logLevel:'error'});await server.listen()
const b=await chromium.launch({channel:'msedge',args:['--enable-unsafe-swiftshader']})
try{
 const p=await b.newPage({viewport:{width:1260,height:810}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message.slice(0,140)))
 p.on('response',r=>{if(r.status()>=400&&r.url().includes('127.0.0.1'))errors.push(r.url().slice(0,100))})
 await p.goto('http://127.0.0.1:5160/studio.html?qa')
 await p.waitForFunction(()=>!!window.lab)
 const groups=await p.evaluate(async()=>{
 const {packs,available}=await import('/src/workspace.js')
 const {catalog}=await import('/src/catalog.js')
 const group=Object.fromEntries(packs.map(k=>[k.id,available(k).length]))
 const local=catalog.filter(c=>c.preview.startsWith('/')).map(c=>c.preview)
 return {group,local,tripo:catalog.filter(c=>c.category==='Seçki').map(c=>c.key),fig:catalog.filter(c=>c.kind==='Figür')[0].key,weapon:catalog.find(c=>c.category==='Oyun silahı'&&c.path).key}
 })
 console.log(groups.group,groups.local.length)
 assert(groups.group.people+groups.group.avatars>=139&&!groups.group.ai)
 for(const f of groups.local){if(!fs.existsSync('public'+f)){errors.push(f);continue}await sharp('public'+f).metadata()}
 const qa=[]
 for(const key of [...groups.tripo.slice(0,15),groups.weapon,'Ada']){
 const info=await p.evaluate(async k=>{
 const {act,stage}=lab
 await act('add:'+k)
 const i=lab.project.items[0],o=stage.records.get(i?.id)
 if(i?.asset!==k||!o.clips.length)throw Error('Load '+k+' failed '+document.body.innerText.slice(-130))
 if(k==='Ada'){await act('cut:Hair_bob02~1');await act('outfit:tshirt+skirt+shoes~0');await act('zoom:whole')}
 else {await act('tint:#78ad91');await act('motion:0')}
 await new Promise(r=>setTimeout(r,470))
 o.playing=false
 stage.draw()
 const time=i.time
 const img=stage.renderer.domElement.toDataURL('image/jpeg',.9)
 const res=await lab.output(lab.project,false,'glb')
 const hash=await crypto.subtle.digest('SHA-256',await res.blob.arrayBuffer())
 window.checkblob=res.blob
 return {key:k,size:res.blob.size,clips:o.clips.length,time,hash:Array.from(new Uint8Array(hash)).slice(0,4),img}
 },key)
 const {img,...entry}=info
 console.log('passed',key,entry.time)
 qa.push(entry)
 await sharp(Buffer.from(img.split(',')[1],'base64')).resize(256,240).jpeg().toFile('evidence/shot-'+key+'.jpg')
 if(['tripo-46','Ada',groups.weapon].includes(key)){
 const raw=await p.evaluate(()=>new Promise(ok=>{const r=new FileReader();r.onload=()=>ok(r.result.split(',')[1]);r.readAsDataURL(window.checkblob)}))
 const bytes=Buffer.from(raw,'base64')
 const check=await validateBytes(bytes)
 assert.equal(check.issues.numErrors,0)
 if(key==='Ada')await p.screenshot({path:'evidence/skirt.png'})
 }
 }
 const shots=qa.map(({key},j)=>({input:'evidence/shot-'+key+'.jpg',left:j%5*256,top:Math.floor(j/5)*240}))
 await sharp({create:{width:1280,height:960,channels:3,background:'#202433'}}).composite(shots).resize(1280).jpeg().toFile('evidence/selection.jpg')
 fs.writeFileSync('evidence/selection.json',JSON.stringify({groups:groups.group,previewCount:groups.local.length,qa,errors},null,2))
 console.log('Errors',errors.slice(0,7))
 assert.equal(errors.length,0)
}finally{await b.close();await server.close()}