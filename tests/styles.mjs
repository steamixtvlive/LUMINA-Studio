import {createServer} from 'vite'
const server=await createServer({server:{host:'127.0.0.1',port:5157,watch:null,hmr:false,open:false},logLevel:'error'});await server.listen()
import {chromium} from 'playwright-core'
import fs from 'node:fs'
import sharp from 'sharp'
const b=await chromium.launch({channel:'msedge',args:['--enable-unsafe-swiftshader']})
try{
 const p=await b.newPage({viewport:{width:1280,height:840}})
 p.on('pageerror',e=>console.log(e.message.slice(0,120)))
 await p.goto('http://127.0.0.1:5157/studio.html?qa')
 await p.waitForFunction(()=>!!window.lab)
 await p.evaluate(async()=>{
  await lab.act('add:Ada')
  const {stage}=lab,i=lab.project.items[0],o=stage.records.get(i.id)
  const {chooseStyle,hairOptions,outfitOptions}=await import('/src/styles.js')
  const {tintSet,stopZoom}=await import('/src/personalize.js')
  const {apply}=await import('/src/model.js')
  stopZoom()
  const {renderer:r,camera:c}=stage
  r.setPixelRatio(1);r.setSize(248,248,false);c.aspect=1;c.updateProjectionMatrix()
  const initial=structuredClone(i.style)
  window.shot=(type,n)=>{
   i.style=structuredClone(initial)
   const hair=type==='h'
   const choice=(hair?hairOptions:outfitOptions)[n][0]
   chooseStyle(i,choice,hair?'cut':'outfit',(tag,v)=>tintSet(i,o,tag,v))
   apply(o,i,lab.project.options)
   const a=hair?[n%8===1||n%8===4?.61:.24,1.59,n%8===1||n%8===4?.44:.78]:[.28,.87,2.88],t=hair?[0,1.54,.02]:[0,.81,0]
   c.position.set(...a);c.lookAt(...t);c.updateMatrixWorld()
   stage.scene.updateMatrixWorld(true)
   r.render(stage.scene,c)
   return r.domElement.toDataURL('image/webp',.93).split(',')[1]
  }
 })
 const frames={}
 for(const [type,amount] of [['h',56],['c',112]]){
  const tiles=[]
  for(let j=0;j<amount;j++){
   const data=Buffer.from(await p.evaluate(([t,n])=>window.shot(t,n),[type,j]),'base64')
   frames[type+j]=data
   if(j<32)tiles.push({input:await sharp(data).resize(112).png().toBuffer(),left:j%8*112,top:Math.floor(j/8)*112})
  }
  await sharp({create:{width:896,height:448,channels:3,background:'#202433'}}).composite(tiles).jpeg().toFile('evidence/looks-'+type+'.jpg')
 }
 fs.mkdirSync('public/looks',{recursive:true})
 for(const [key,bytes] of Object.entries(frames))fs.writeFileSync('public/looks/'+key+'.webp',bytes)
 console.log(Object.keys(frames).length,'previews')
}finally{await b.close();await server.close()}