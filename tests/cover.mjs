import {chromium} from 'playwright-core'
import {createServer} from 'vite'
import fs from 'node:fs'
import sharp from 'sharp'
const server=await createServer({server:{host:'127.0.0.1',port:5162,watch:null,hmr:false,open:false},logLevel:'error'});await server.listen()
const b=await chromium.launch({channel:'msedge',args:['--enable-unsafe-swiftshader']})
try{
 const p=await b.newPage({viewport:{width:1270,height:850}})
 p.on('pageerror',e=>console.log('ERR',e.message.slice(0,120)))
 await p.goto('http://127.0.0.1:5162/studio.html?qa')
 await p.waitForFunction(()=>!!window.lab)
 const list=await p.evaluate(async()=>{
 const {packs,readyPack:available}=await import('/src/workspace.js'),{cards}=await import('/src/files.js')
 return packs.flatMap(pack=>{
 const c=available(pack).find(x=>x.key===pack.hero)||available(pack)[0]
 return c&&available(pack).length?[[pack.id,c.key]]:[]
 })
 })
 fs.mkdirSync('public/covers',{recursive:true})
 const images=[]
 for(const [pack,key] of list){
 if(pack==='avatars'||!key)continue
 if(process.argv.includes('--ready')&&!['roads','cars','furniture','city','style','nature','light','decor','tech','workshop','blasters','food','animals','music','fantasy','boats','flight'].includes(pack))continue
 try{
 const data=await p.evaluate(async k=>{
  const {stage:s}=lab
  await lab.act('add:'+k)
  if(lab.project.items[0]?.asset!==k)throw Error('load failed '+k)
  s.renderer.setPixelRatio(1);s.renderer.setSize(680,550,false);s.camera.aspect=680/550;s.camera.updateProjectionMatrix()
  s.frame(k.startsWith('mint-cyberpunk')?'front':'persp',false,.89)
  s.floor.visible=false
  s.renderer.setClearColor(0,0);s.renderer.render(s.scene,s.camera)
  return s.renderer.domElement.toDataURL('image/png').split(',')[1]
 },key)
 const file='public/covers/'+pack+'.webp'
 await sharp(Buffer.from(data,'base64')).trim({threshold:1}).resize(610,486,{fit:'contain',background:'#00000000'}).webp({quality:91}).toFile(file)
 const j=images.length
 images.push({input:await sharp(file).resize(184,145).png().toBuffer(),left:j%5*184,top:Math.floor(j/5)*145})
 console.log(pack,key)
 }catch(e){console.log(pack,e.message.slice(0,150))}
 }
 await sharp({create:{width:920,height:Math.ceil(images.length/5)*145,channels:3,background:'#303d45'}}).composite(images).jpeg().toFile('evidence/covers.jpg')
}finally{await b.close();await server.close()}