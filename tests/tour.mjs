import {chromium} from 'playwright-core'
import {createServer} from 'vite'
import fs from 'node:fs'
import sharp from 'sharp'
const root='../tmp/tour/'
fs.mkdirSync(root,{recursive:true})
const server=await createServer({server:{host:'127.0.0.1',port:5159,watch:null,hmr:false,open:false},logLevel:'error'});await server.listen()
const b=await chromium.launch({channel:'msedge',args:['--enable-unsafe-swiftshader']})
try{
 const p=await b.newPage({viewport:{width:1320,height:840},deviceScaleFactor:1})
 p.on('pageerror',e=>console.log('ERR',e.message.slice(0,120)))
 await p.goto('http://127.0.0.1:5159/studio.html?qa')
 await p.waitForFunction(()=>!!window.lab)
 const act=async a=>{await p.evaluate(a=>lab.act(a),a);await p.waitForTimeout(550)}
 const snap=async n=>p.screenshot({path:root+n+'.jpg',quality:96,animations:'disabled'})
 const capture=async(n,pose={})=>{
 const data=await p.evaluate(async pose=>{
 const {stage:s,project}=lab
 const {sample,apply}=await import('/src/model.js')
 const i=project.items[0],o=s.records.get(i.id)
 if(!o)throw Error('model')
 const {renderer:r,camera:c}=s; r.setClearColor(0x141d26,1)
 s.orbit.enableDamping=false
 if(pose.walk!=null){i.clip=i.asset==='Ada'?10:1;o.playing=false;sample(o,i,pose.walk%o.clips[i.clip].duration)}
 if(pose.car){for(const m of o.mats.values())if(/^Paint 1/.test(m.label))i.style.mats[m.index]={color:pose.car};apply(o,i,project.options)}
 r.setPixelRatio(1);r.setSize(910,810,false)
 c.aspect=910/810;c.updateProjectionMatrix()
 if(pose.face)s.frame('front',false,.84,true)
 else if(pose.car)s.frame('persp',false,.9)
 else if(pose.hair){c.position.set(pose.profile?.81:.32,1.58,.89);c.lookAt(0,1.51,0)}
 else{c.position.set(pose.side||.22,.98,3.03);c.lookAt(0,.87,0)}
 if(pose.car)c.position.lerp(s.orbit.target,-.19)
 if(pose.face)c.position.lerp(s.orbit.target,-.2)
 if(pose.walk!=null){c.position.set(.63,.95,3.2);c.lookAt(0,.85,0)}
 c.updateMatrixWorld()
 r.render(s.scene,c)
 return r.domElement.toDataURL('image/jpeg',.96).split(',')[1]
 },pose)
 fs.writeFileSync(root+n+'.jpg',Buffer.from(data,'base64'))
 }
 await p.waitForTimeout(1200);await act('pack:people')
 const d=await p.evaluate(()=>{
  const {stage:s,project}=lab
  if(project.items[0].asset!=='mint-cyberpunk-man-character')throw Error('Daniel 065')
  s.renderer.setPixelRatio(1);s.renderer.setSize(640,640,false);s.camera.aspect=1;s.camera.updateProjectionMatrix()
  s.frame('front',false,.92);s.renderer.render(s.scene,s.camera)
  return s.renderer.domElement.toDataURL('image/png').split(',')[1]
 })
 await sharp(Buffer.from(d,'base64')).webp({quality:93}).toFile('public/portraits/mint-cyberpunk-man-character.webp')
 await act('packs');await p.waitForTimeout(1200);await snap('market');await act('market:avatars');await p.waitForTimeout(350);await snap('roster')
 await act('add:emma_casual');await capture('intro');await capture('portrait',{face:true})
 await act('glasses');await capture('glasses',{face:true})
 await act('add:Ada');await act('cut:Hair_long01~0');await capture('long',{hair:true,profile:true})
 await act('cut:Hair_short02~1');await capture('short',{hair:true})
 await act('outfit:jacket+jeans+boots~0');await capture('coat')
 await act('outfit:tshirt+skirt+shoes~0');await snap('skirt')
 for(let j=0;j<6;j++)await capture('skirt'+j,{walk:j*.15})
 await act('outfit:dress+shoes~0');await capture('dress');for(let j=0;j<6;j++)await capture('dress'+j,{walk:j*.15})
 await act('outfit:jacket+jeans+boots~0')
 for(let j=0;j<36;j++)await capture('walk'+j,{walk:j/24})
 await act('add:CarConcept');await capture('car',{car:'#e23f52'});await capture('blue',{car:'#2b83cd'})
 await act('history');await snap('history')
 await act('closeHistory');await act('add:emma_casual');await snap('resume');await act('export');await snap('export')
 const keys=['intro','market','portrait','glasses','long','short','coat','dress','walk10','car','blue','history','resume','export',...Array.from({length:6},(_,n)=>'skirt'+n)]
 const parts=await Promise.all(keys.map(async(k,n)=>({input:await sharp(root+k+'.jpg').resize(220,180,{fit:'contain'}).png().toBuffer(),left:n%5*220,top:Math.floor(n/5)*180})))
 await sharp({create:{width:1100,height:720,channels:3,background:'#212532'}}).composite(parts).jpeg({quality:94}).toFile('evidence/tour.jpg')
 console.log('OK')
}finally{await b.close();await server.close()}