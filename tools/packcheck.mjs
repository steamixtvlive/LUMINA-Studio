import {chromium} from 'playwright-core'
import {createServer} from 'vite'
import sharp from 'sharp'
import fs from 'node:fs'
const s=await createServer({server:{port:5152,host:'127.0.0.1',hmr:false,watch:null},logLevel:'error'})
await s.listen()
const b=await chromium.launch({channel:'msedge',args:['--enable-unsafe-swiftshader','--disable-background-timer-throttling']})
const page=await b.newPage({viewport:{width:420,height:420}})
page.on('pageerror',e=>console.log(e.message.slice(0,130)))
fs.mkdirSync('public/portraits',{recursive:true})
fs.mkdirSync('evidence/turns',{recursive:true})
try{
 await page.goto('http://127.0.0.1:5152/tests/lab.html')
 await page.waitForFunction(()=>window.catalog)
 const all=await page.evaluate(()=>catalog.map(x=>[x.key,x.category]))
 console.log('COUNT',all.length)
 const results=fs.existsSync('evidence/checks.json')?JSON.parse(fs.readFileSync('evidence/checks.json')):{}
 for(const [key,cat] of all.sort(([a,x],[b,y])=>Number(y==='İnsan')-Number(x==='İnsan'))){
  if(process.argv.length>2&&!process.argv.slice(2).includes(key))continue
  if(fs.existsSync('evidence/turns/'+key+'.jpg')&&process.argv.length===2)continue
  try{
   const result=await page.evaluate(async([k,cat])=>{
    const {output,make,dispose,sample}=await import('/src/model.js')
    const {entry}=await import('/src/state.ts')
    const {read}=await import('/src/container.js')
    const {restore,archive}=await import('/src/files.js')
    const s=stage
    s.host.style.width=s.host.style.height='315px';s.resize()
    const img=await window.view(k,'persp')
    const portrait=cat==='İnsan'?await window.view(k,'front',true):null
    s.host.style.width=s.host.style.height='126px';s.resize()
    const frames=[]
    for(const d of ['persp','front','back','left','right','up','down'])frames.push(await window.view(k,d))
    const p=s.state,i=p.items[0],o=s.records.get(i.id)
    const j=[...o.mats.keys()][0]
    i.pos[0]=.23;i.rot[0]=12
    if(j!=null)i.style.mats[j]={color:'#74c7b6'}
    await s.sync(p)
    const back=await restore(await archive(p))
    const {blob,warnings}=await output(back,false,'glb')
    const d=read(await blob.arrayBuffer()),z=await make(entry('qa','qa'),s.renderer,d)
    if(z.parts.length===0||d.doc.nodes[0].translation[0]!==.23||z.clips.length!==o.clips.length)throw Error('Yeniden açma')
    let moved=0
    for(let n=0;n<o.clips.length;n++){
     const clip=o.clips[n];i.clip=n;sample(o,i,0)
     const pose=()=>{o.group.updateMatrixWorld(true);return JSON.stringify([...o.nodes.values()].map(x=>[x.matrix.elements,x.morphTargetInfluences]))}
     const a=pose();sample(o,i,clip.duration*.45);if(a!==pose())moved++
    }
    dispose(z.group)
    return {img,portrait,frames,stats:{parts:o.parts.length,warnings,errors:0,moved,clips:o.clips.length,materials:o.mats.size}}
   },[key,cat])
   const png=x=>Buffer.from(x.split(',')[1],'base64')
   await sharp(png(result.img)).webp({quality:92}).toFile('public/previews/'+key+'.webp')
   if(result.portrait)await sharp(png(result.portrait)).webp({quality:93}).toFile('public/portraits/'+key+'.webp')
   const files=result.frames.map((f,j)=>({input:png(f),left:j*126,top:0}))
   await sharp({create:{width:882,height:126,channels:3,background:'#2a3039'}}).composite(files).jpeg({quality:88}).toFile('evidence/turns/'+key+'.jpg')
   console.log('OK',key)
   results[key]=result.stats
  }catch(e){console.log('FAIL',key,e.message.slice(0,250));results[key]={error:e.message.slice(0,150)}}
  fs.writeFileSync('evidence/checks.json',JSON.stringify(results,null,1))
 }
}finally{await b.close();await s.close()}

