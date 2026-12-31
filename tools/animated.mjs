import {chromium} from 'playwright-core'
import {execFileSync} from 'node:child_process'
import fs from 'node:fs'
const b=await chromium.launch({channel:'msedge',args:['--enable-unsafe-swiftshader']})
const p=await b.newPage({viewport:{width:860,height:538}})
const root='../tmp/film/'
try{
 await p.goto('http://127.0.0.1:5148/tests/lab.html')
 await p.waitForFunction(()=>window.catalog)
 for(const [idx,key,clip,len,head] of [[10,'emma_casual',1,3.5,false],[11,'emma_casual',2,3,false],[12,'CarConcept',0,4,false],[7,'sophia_formal',0,3.5,true],[4,'LittlestTokyo',0,3.5,false]]){
 const folder=root+'frames'+idx
 fs.mkdirSync(folder,{recursive:true})
 await p.evaluate(async ([key,head])=>{
   await window.view(key,'persp')
   const {sample}=await import('/src/model.js')
   const s=stage
   s.host.style.width='860px';s.host.style.height='538px';s.resize()
   s.orbit.enableDamping=false
   const i=s.state.items[0],o=s.records.get(i.id)
   const a=document.createElement('canvas');a.width=860;a.height=538
   const ctx=a.getContext('2d');ctx.fillStyle='#22293a'
   s.frame('front',true,head?.8:.85,head)
   const r=s.camera.position.distanceTo(s.orbit.target)
   window.frame=(t,f,clip)=>{
    if(o.clips.length){i.clip=clip;sample(o,i,t%o.clips[clip].duration)}
    const angle=head?-.5+f*.9:key==='CarConcept'?-.94+f*2:.12+f*.77
    s.camera.position.copy(s.orbit.target)
    s.camera.position.x+=Math.sin(angle)*r;s.camera.position.y+=r*(head?.04:key==='CarConcept'?.42:.15);s.camera.position.z+=Math.cos(angle)*r
    s.orbit.update();s.draw();ctx.fillRect(0,0,860,538);ctx.drawImage(s.renderer.domElement,0,0)
    return a.toDataURL('image/jpeg',.93)
   }
 },[key,head])
 for(let j=0;j<len*16;j++){
  const data=await p.evaluate(([j,len,c])=>window.frame(j/16,j/(len*16),c),[j,len,clip])
  fs.writeFileSync(folder+'/'+j+'.jpg',Buffer.from(data.split(',')[1],'base64'))
 }
 execFileSync('../tmp/video/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe',['-loglevel','error','-y','-loop','1','-i',root+idx+'.jpg','-framerate','16','-i',folder+'/%d.jpg','-t',String(len),'-filter_complex','[0][1]overlay=363:73,fps=24,fade=in:st=0:d=0.18,fade=out:st='+(len-.16).toFixed(2)+':d=0.16,format=yuv420p','-c:v','libx264','-preset','veryfast','-crf','21','-threads','3',root+idx+'.mp4'],{windowsHide:true})
 console.log('ok',idx)
 }
}finally{await b.close()}
