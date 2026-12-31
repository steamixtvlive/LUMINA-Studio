import sharp from 'sharp'
import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
const root='../tmp/film/'
fs.mkdirSync(root,{recursive:true})
const ff='../tmp/video/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe'
const cmd=args=>execFileSync(ff,['-loglevel','error','-y',...args],{windowsHide:true,stdio:'inherit'})
const svg=(s)=>Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" width="1280" height="720"><defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#122925"/><stop offset="0.6" stop-color="#10161b"/><stop offset="1" stop-color="#0c1014"/></linearGradient></defs>'+s+'</svg>')
const text=(x,y,t,n=38,c='white',w=700)=>'<text x="'+x+'" y="'+y+'" font-family="Arial" font-weight="'+w+'" font-size="'+n+'" fill="'+c+'">'+t+'</text>'
const mint='#62f2c7'
const icon=async path=>sharp(Buffer.from(fs.readFileSync(path,'utf8').replace(/fill="[^"]*"/,'').replace('<svg ','<svg fill="#65ebbf" '))).resize(78,78).png().toBuffer()
const scenes=[
 [0,'KARAKTER','Bir karakter seç.','editor'],[4.45,'MAĞAZA','Model galerisine göz at.','market'],
 [8.9,'LUMINA STUDIO','Birlikte deneyelim.','editor'],[13.35,'SEÇ','Önizlemeyi seç.','editor'],
 [17.8,'SAÇ','Saçını seç.','hair_bob01'],[22.25,'SAÇ STİLİ','Kamerayı yüzüne yaklaştır.','Ada-face'],
 [26.7,'KIYAFET','Kıyafetini değiştir.','clothing_jacket'],[31.15,'HAREKET','Yürürken incele.','walking'],
 [35.6,'OTOMOBİL','Kaliteli aracı seç.','remote-car'],[40.05,'YÜZEY','Rengini değiştir.','bodywork'],
 [44.5,'EV','Kapıyı ve yüzeyi düzenle.','house'],[48.95,'GEÇMİŞ','Çalışmana geri dön.','history'],
 [53.4,'KAYDET','Çalışmanı kaydet.','export'],[57.85,'UNITY','GLB ile projene taşı.','unity'],
 [62.3,'GPT 6.3 ASTRA','Sohbet zincirinde tarifini geliştir.','astra']]
const files=[]
for(const [n,[start,title,tag,id]] of scenes.entries()){
 const logo=['unity','unrealengine','astra','end'].includes(id)
 const left=logo?125:55
 const fg=svg('<rect width="1280" height="720" fill="url(#bg)"/>'+text(55,62,'L U M I N A     /     S T U D I O',16,mint)+text(1165,62,String(n+1).padStart(2,'0')+'   /   15',15,'#b9c9c6')+text(left,logo?365:307,title,logo?74:title.length>8?27:34,mint)+
 (logo?text(left,438,tag,43):tag.split(' ').map((w,j)=>text(left,363+j*47,w,38)).join(''))+text(55,678,'LUMINA     •     Avatar ve Model Stüdyosu',15,'#acc2c3',400)+'<rect x="55" y="626" width="1170" height="3" fill="#264342"/><rect x="55" y="626" height="3" width="'+Math.floor(1170*(n+1)/scenes.length)+'" fill="'+mint+'"/>')
 const layout=[]
 if(!logo){
  const screen=await sharp('evidence/'+id+'.jpg').resize(861,538,{fit:'cover',position:'center'}).png().toBuffer()
  layout.push({input:screen,left:363,top:73})
 }else{
   if(id==='unity'||id==='unrealengine')layout.push({input:await icon('../tmp/'+id+'.svg'),left:125,top:191})
   else layout.push({input:id==='end'?await icon('public/logo.svg'):svg(text(125,256,'✦',75,mint)),left:id==='end'?125:0,top:id==='end'?191:0})
   const key=id==='unity'?'CarConcept':id==='unrealengine'?'LittlestTokyo':id==='astra'?'editor':'emma_casual'
   layout.push({input:await sharp(id==='astra'?'evidence/export.jpg':'public/previews/'+key+'.webp').resize(430).png().toBuffer(),left:775,top:118})
 }
 const frame=root+n+'.jpg'
 if(process.env.RESUME&&fs.existsSync(root+n+'.mp4')){files.push("file '"+n+".mp4'");continue}
 await sharp(fg).composite(layout).jpeg({quality:94}).toFile(frame)
 if(n===0)fs.copyFileSync(frame,'public/poster.jpg')
 const stop=scenes[n+1]?.[0]||72,d=stop-start
 const out=root+n+'.mp4'
 cmd(['-loop','1','-i',frame,'-t',String(d),'-vf','fps=24,format=yuv420p','-c:v','libx264','-preset','veryfast','-crf','20','-threads','3',out])
 files.push("file '"+n+".mp4'")
}
fs.writeFileSync(root+'list.txt',files.join('\n'))
cmd(['-f','concat','-safe','0','-i',root+'list.txt','-c','copy',root+'silent.mp4'])
const mix="[1:a]highpass=f=68,acompressor=threshold=0.1:ratio=2:attack=10:release=120,volume=1.0[v];[2:a]volume=0.055,afade=t=in:d=0.45,afade=t=out:st=66:d=2[m];[v][m]amix=inputs=2,volume=1,alimiter=limit=0.94[mix]"
cmd(['-i',root+'silent.mp4','-i','../tmp/music-68s-16e092471ab1.wav','-i','../tmp/music-72s-11605318c005.wav','-filter_complex',mix,'-map','0:v','-map','[mix]','-c:v','copy','-c:a','aac','-b:a','128k','-movflags','+faststart','-t','68','public/lumina.mp4'])





