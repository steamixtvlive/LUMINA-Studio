import {chromium} from 'playwright-core'
import {createServer} from 'vite'
import fs from 'node:fs'
import sharp from 'sharp'
const server=await createServer({server:{host:'127.0.0.1',port:5164,watch:null,hmr:false,open:false},logLevel:'error'});await server.listen()
const b=await chromium.launch({channel:'msedge',args:['--enable-unsafe-swiftshader']})
try{
 const p=await b.newPage({viewport:{width:1260,height:810}})
 p.on('pageerror',e=>console.log('ERR',e.message.slice(0,120)))
 await p.goto('http://127.0.0.1:5164/studio.html?qa')
 await p.waitForFunction(()=>!!window.lab)
 const keys=Object.keys(JSON.parse(fs.readFileSync('src/inventory.json'))).filter(x=>/formal|casual|smart/.test(x)).sort((a,b)=>Number(!['emma_casual','daniel_formal','aisha_formal'].includes(a))-Number(!['emma_casual','daniel_formal'].includes(b)))
 const list=process.argv.includes('--full')?keys:['emma_casual','daniel_formal','aisha_formal','marcus_formal']
 const shots=[]
 for(const key of list){
 const result=await p.evaluate(async k=>{
 const {stage:s}=lab
 await lab.act('add:'+k)
 const i=lab.project.items[0],o=s.records.get(i?.id)
 if(!o||i.asset!==k)throw Error('Cannot open '+k)
 const cuts=[...document.querySelectorAll('[data-action^="cut:Hair_"]')].slice(0,6).map(el=>el.dataset.action)
 const frames=[]
 const {apply}=await import('/src/model.js')
 const {stopZoom}=await import('/src/personalize.js')
 const looks=Array.from(document.querySelectorAll('[data-action^="dress:"]'),n=>n.dataset.action.slice(6))
 s.renderer.setPixelRatio(1);s.renderer.setSize(225,225,false);s.renderer.setClearColor(0x202433,1);s.camera.aspect=1;s.camera.updateProjectionMatrix()
 for(const code of cuts){
  await lab.act(code)
  stopZoom()
  s.frame('front',false,.77,true);s.renderer.render(s.scene,s.camera)
  frames.push(s.renderer.domElement.toDataURL('image/webp',.89).split(',')[1])
 }
 const clothes=[]
 for(const v of looks){
  i.style.suit=v;apply(o,i,lab.project.options)
  s.frame('front',false,.94);s.renderer.render(s.scene,s.camera)
  clothes.push([v,s.renderer.domElement.toDataURL('image/webp',.89).split(',')[1]])
 }
 if(k==='emma_casual'||k==='daniel_formal'){
  await lab.act('cut:Hair_bob02~1')
  const res=await lab.output(lab.project,false,'glb')
  if(!res.blob.size)throw Error('export')
 }
 return {frames,clothes}
 },key)
 console.log(key,result.frames.length,result.clothes.length)
 fs.mkdirSync('public/looks',{recursive:true})
 for(const [k,d] of result.clothes)fs.writeFileSync('public/looks/'+key+'-'+k+'.webp',Buffer.from(d,'base64'))
 for(const [n,d] of result.frames.entries()){
 const j=shots.length,bytes=Buffer.from(d,'base64')
 fs.writeFileSync('public/looks/'+key+'-hair'+n+'.webp',bytes)
 shots.push({input:await sharp(bytes).resize(136).png().toBuffer(),left:j%6*136,top:Math.floor(j/6)*136})
 }
 }
 await sharp({create:{width:816,height:list.length*136,channels:3,background:'#202433'}}).composite(shots).jpeg({quality:93}).toFile('evidence/hair-fit.jpg')
}finally{await b.close();await server.close()}