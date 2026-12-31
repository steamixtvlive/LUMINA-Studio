import sharp from 'sharp'
import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
const ff='../tmp/video/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe'
const root='../tmp/tour/'
const run=args=>execFileSync(ff,['-loglevel','error','-y',...args],{windowsHide:true,stdio:'inherit'})
const svg=body=>Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720" viewBox="0 0 1280 720"><defs><radialGradient id="sky"><stop stop-color="#19443d"/><stop offset="1" stop-color="#090e14"/></radialGradient></defs>'+body+'</svg>')
const text=(x,y,t,size,color='#f5faf9',center=false,weight=700)=>'<text x="'+x+'" y="'+y+'" font-family="Segoe UI,Arial" font-size="'+size+'" font-weight="'+weight+'" fill="'+color+'" text-anchor="'+(center?'middle':'start')+'">'+t+'</text>'
const mint='#69efc9',img=async(name,w,h)=>sharp(root+name+'.jpg').resize(w,h,{fit:'contain',background:'#141d26'}).png().toBuffer()
const logo=await sharp('public/logo.svg').resize(57).png().toBuffer()
const brand=await sharp('public/logo.svg').resize(175).png().toBuffer()
async function panel(key,idx,kicker,title,sub,screen=false){
 const end=key==='end'
 const art=screen?await img(key,785,500):end?brand:await img(key,694,618)
 const x=screen?440:550
 const content=end?text(640,410,'LUMİNA',99,'#f7fffd',true)+text(640,490,'Hayal et, sahneni kur.',40,mint,true,500):
 text(119,84,'LUMİNA',29)+text(53,259,kicker,19,mint)+title.split('|').map((line,j)=>text(50,335+j*62,line,screen?43:56)).join('')+text(53,475,sub,21,'#bacac9',false,400)+'<rect x="53" y="634" width="332" height="4" fill="#304740" rx="2"/><rect x="53" y="634" width="'+(idx+1)*33.2+'" height="4" fill="#69efc9" rx="2"/>'
 const layers=end?[{input:art,left:553,top:153}]:[{input:art,left:x,top:screen?110:51},{input:logo,left:50,top:48}]
 await sharp(svg('<rect width="1280" height="720" fill="url(#sky)"/>'+content)).composite(layers).jpeg({quality:96}).toFile(root+'b-'+key+'.jpg')
}
const scenes=[
 ['intro',0,'AVATAR STÜDYOSU','Tarzını|sen seç.','Karakterinle tanış.'],
 ['market',1,'HAZIR MODELLER','Koleksiyonu|keşfet.','Bir model seç, yakından incele.',true],
 ['roster',1,'DÜZENLENEBİLİR AVATARLAR','Kendi stilini|bul.','Bir avatara dokun.',true],
 ['portrait',2,'AYRINTILAR','Yakından|bak.','Emma  /  Özgün görünüm'],
 ['glasses',2,'AKSESUAR','Küçük bir|dokunuş.','Emma  /  Güneş gözlüğü'],
 ['long',3,'SAÇ STÜDYOSU','Uzun mu,','Elena  /  Uzun saç'],
 ['short',3,'SAÇ STÜDYOSU','kısa mı?','Elena  /  Katlı kesim'],
 ['coat',4,'GARDIROP','Bir kombin|dene.','Ceket ve kot pantolon'],
 ['dress',4,'GARDIROP','Seçim senin.','Elena  /  Elbise'],
 ['car',6,'OTOMOBİLLER','Kırmızı mı,','Konsept GT  /  Mercan'],
 ['blue',6,'OTOMOBİLLER','mavi mi?','Konsept GT  /  Okyanus'],
 ['history',7,'ÇALIŞMA GEÇMİŞİ','Bir tıkla|geri dön.','Kayıtlı çalışmalarını aç.',true],
 ['resume',7,'ÇALIŞMA GEÇMİŞİ','Kaldığın|yerden.','Son görünümün kaydedildi.',true],
 ['export',8,'DIŞA AKTAR','Sahnene|taşı.','GLB  /  glTF  /  OBJ  /  FBX  /  STL',true],
 ['end',9,'','','']]
if(!process.argv.includes("--mix"))for(const params of scenes)await panel(...params)
if(!process.argv.includes("--mix"))for(let j=0;j<36;j++)await panel('walk'+j,5,'HAREKET','Harekete|geç.','Elena  /  Yürüyüş')
const shots=[['intro',96],['market',48],['roster',48],['portrait',48],['glasses',48],['long',48],['short',48],['coat',48],['dress',48],['walk',96],['car',48],['blue',48],['history',48],['resume',48],['export',96],['end',96]]
const encode=['-an','-threads','3','-c:v','libx264','-preset','veryfast','-crf','19','-pix_fmt','yuv420p']
if(!process.argv.includes("--mix"))for(const [k,n] of shots){
 const output=root+'s-'+k+'.mp4'
 if(k==='walk'){
  for(let j=0;j<96;j++)fs.copyFileSync(root+'b-walk'+(j>49?13:j%36)+'.jpg',root+'seq'+j+'.jpg')
  run(['-framerate','24','-i',root+'seq%d.jpg','-frames:v','96',...encode,output])
 }else run(['-i',root+'b-'+k+'.jpg','-vf',"scale=2560:1440,zoompan=z='1+0.018*on/"+n+"':x='iw/2-iw/zoom/2':y='ih/2-ih/zoom/2':d="+n+":s=1280x720:fps=24",'-frames:v',String(n),...encode,output])
}
fs.writeFileSync(root+'shots.txt',shots.map(([k])=>"file 's-"+k+".mp4'").join('\n'))
const mix="[1:a]asplit=2[raw][tag];[raw]atrim=start=0:end=40,asetpts=PTS-STARTPTS,loudnorm=I=-16:TP=-2:LRA=7,aresample=48000[voice];[tag]atrim=start=36.05:end=40,asetpts=PTS-STARTPTS,volume=1.65,adelay=36050|36050[tagged];[voice][tagged]amix=inputs=2:duration=first,loudnorm=I=-16:TP=-2:LRA=7,aresample=48000[spoken];[2:a]atrim=duration=40,asetpts=PTS-STARTPTS,loudnorm=I=-26:TP=-6:LRA=6,aresample=48000,afade=t=in:d=0.45,afade=t=out:st=38.7:d=1.3[bed];[spoken][bed]amix=inputs=2:duration=first,volume=2,alimiter=limit=0.94[a]"
run(['-f','concat','-safe','0','-i',root+'shots.txt','-i','../tmp/music-40s-84932f25cfc5.wav','-ss','13','-i','../tmp/music-72s-11605318c005.wav','-filter_complex',mix,'-map','0:v:0','-map','[a]','-c:v','copy','-c:a','aac','-b:a','160k','-ar','48000','-movflags','+faststart','-t','40',root+'paced.mp4'])
fs.copyFileSync(root+'paced.mp4','public/lumina.mp4')
fs.copyFileSync(root+'b-intro.jpg','public/poster.jpg')
const at=n=>new Date(n*1000).toISOString().slice(11,23)
const baseCues=[[0.32,3.7,"Bir karakter seç ve ona kendi tarzını ver."],[4.2,7.8,"Hazır modelleri keşfet, sonra bir avatar seç."],[8.2,11.8,"Karakterine yakından bak. Gözlük ona yakıştı mı?"],[12.2,15.8,"Peki ya saçları?"],[16.2,19.75,"Peki, ceket mi, elbise mi? Seçim senin."],[20.2,23.8,"Bir de yürürken gör. Hareketi dilediğin yerde durdur."],[24.25,27.75,"Sıra otomobilde."],[32.3,35.7,"Projeni kaydet. Modelini indir."],[36.05,39.92,"LUMİNA. Hayal et, sahneni kur."]]
const cues=baseCues.flatMap(([a,b,t])=>a>32&&a<36?[[30.8,31.9,'Projeni kaydet.'],[33.18,34.82,'Modelini indir.']]:[[a-(a<14?.15:a<26?.1:0),b-(a<14?.15:a<26?.1:0),t]])
cues[3][1]=13.4;cues[6][1]=25.5;cues[8][1]=35.8;cues[9][0]=36.15
fs.writeFileSync('public/tr.vtt','WEBVTT\n\n'+cues.map(([a,b,t])=>at(a)+' --> '+at(b)+'\n'+t).join('\n\n')+'\n')
console.log('video bytes',fs.statSync('public/lumina.mp4').size)
