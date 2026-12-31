import {chromium} from 'playwright-core'
import sharp from 'sharp'
import fs from 'node:fs'
const browser=await chromium.launch({headless:true,channel:'msedge',args:['--enable-unsafe-swiftshader','--disable-background-timer-throttling']})
const p=await browser.newPage({viewport:{width:450,height:450}})
p.on('console',m=>{if(m.type()!=='debug')console.log(m.text().slice(0,185))})
p.on('pageerror',e=>console.log(e.message.slice(0,320)))
try{
await p.goto('http://127.0.0.1:5148/tests/lab.html')
await p.waitForFunction(()=>window.catalog,{},{timeout:15000})
const keys=await p.evaluate(()=>window.catalog.map(c=>c.key))
const dirs=['persp','front','back','left','right','up','down']
const outcomes=[]
for(const key of keys){
 if(process.argv.length>2&&!process.argv.slice(2).includes(key))continue
 try{
 const frames=[]
 for(const dir of dirs){
 const data=await p.evaluate(([k,d])=>window.view(k,d),[key,dir])
 const png=Buffer.from(data.split(',')[1],'base64')
 if(dir==='persp')await sharp(png).webp({quality:91}).toFile('public/previews/'+key+'.webp')
 const frame=await sharp(png).resize(212).flatten({background:'#262b31'}).png().toBuffer()
 frames.push({input:frame,top:0,left:frames.length*212})
 }
 await sharp({create:{width:212*7,height:212,channels:3,background:'#262b31'}}).composite(frames).jpeg({quality:92}).toFile('evidence/'+key+'.jpg')
 if(['Ada','emma_casual','daniel_formal'].includes(key)){
  const data=await p.evaluate(k=>window.view(k,'front',true),key)
  await sharp(Buffer.from(data.split(',')[1],'base64')).flatten({background:'#262b31'}).jpeg({quality:91}).toFile('evidence/'+key+'-face.jpg')
 }
 outcomes.push(key)
 }catch(e){console.log('ERROR',key,e.message.slice(0,350))}
}
const thumbs=keys.filter(k=>fs.existsSync('public/previews/'+k+'.webp'))
const proofs=await Promise.all(thumbs.map(async(k,i)=>({input:await sharp('public/previews/'+k+'.webp').resize(187).png().toBuffer(),left:i%5*190,top:Math.floor(i/5)*190})))
await sharp({create:{width:950,height:Math.ceil(thumbs.length/5)*190,channels:3,background:'#30363d'}}).composite(proofs).jpeg({quality:92}).toFile('evidence/catalog.jpg')
console.log('OK',outcomes.length)
}finally{await browser.close()}

