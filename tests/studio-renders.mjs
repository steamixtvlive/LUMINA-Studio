import {chromium} from 'playwright-core'
import {createServer} from 'vite'
import fs from 'node:fs'
import sharp from 'sharp'
const server=await createServer({server:{host:'127.0.0.1',port:5167,watch:null,hmr:false,open:false},logLevel:'error'});await server.listen()
const b=await chromium.launch({channel:'msedge',args:['--enable-unsafe-swiftshader']})
try{
 const p=await b.newPage({viewport:{width:1120,height:770}})
 p.on('pageerror',e=>console.log('ERR',e.message.slice(0,120)))
 await p.goto('http://127.0.0.1:5167/studio.html?qa')
 await p.waitForFunction(()=>!!window.lab)
 const keys=await p.evaluate(async()=>{
 const {cards}=await import('/src/files.js')
 const list=[...cards.values()].filter(c=>c.path&&(c.category==='Oyun silahı'||c.zoned||c.category==='Seçki'))
 return list.sort((a,b)=>Number(b.category==='Oyun silahı')-Number(a.category==='Oyun silahı')).map(x=>x.key)
 })
 const gallery=[]
 for(const [n,key] of keys.entries()){
  if(process.argv.includes('--gear')&&!/^(ph_|q-|kit-|k-weapon|tripo-(21|117|65|148|78)$)/.test(key))continue
  if(fs.existsSync('public/renders/'+key+'.webp'))continue
  try{
   const encoded=await p.evaluate(async k=>{
    const {entry,blank}=await import('/src/state.ts')
    const {cards}=await import('/src/files.js')
    const s=lab.stage,i=entry(k,k),p=blank(),c=cards.get(k)
    p.items=[i];p.selected=[i.id];p.options.grid=false
    await s.sync(p)
    const o=s.records.get(i.id)
    i.offset=o.pivot
    const w=c.category==='Oyun silahı'
    const [x,y,z]=o.natural
    if(w&&Math.max(x,z)<y*1.12)i.rot[2]=72
    const {apply}=await import('/src/model.js')
    apply(o,i,p.options)
    s.renderer.setPixelRatio(1);s.renderer.setSize(512,420,false)
    s.camera.aspect=512/420;s.camera.updateProjectionMatrix()
    s.frame(w?(z>x*1.3?'right':'front'):'persp',false,.9)
    if(w){s.orbit.rotateLeft?.(.22);s.orbit.update()}
    s.floor.visible=false;s.renderer.setClearColor(0,0)
    s.renderer.render(s.scene,s.camera)
    const result=s.renderer.domElement.toDataURL('image/png').split(',')[1]
    p.items=[];await s.sync(p)
    return result
   },key)
   const out='public/renders/'+key+'.webp'
   fs.mkdirSync('public/renders',{recursive:true})
   await sharp(Buffer.from(encoded,'base64')).trim({threshold:4}).resize(510,406,{fit:'contain',background:'#00000000'}).webp({quality:92}).toFile(out)
   if(gallery.length<25){
    const idx=gallery.length
    gallery.push({input:await sharp(out).resize(174,139).png().toBuffer(),top:Math.floor(idx/5)*139,left:idx%5*174})
    if(idx===24)await sharp({create:{width:870,height:695,channels:3,background:'#33434d'}}).composite(gallery).jpeg().toFile('evidence/gear.jpg')
   }
   if(n%10===0)console.log(n,key)
  }catch(e){console.log('failed',key,e.message.slice(0,100));if(n<2)break}
 }
}finally{await b.close();await server.close()}