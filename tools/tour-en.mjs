import sharp from 'sharp'
import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
const ff='../tmp/video/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe'
const root='../tmp/tour-en/'
fs.mkdirSync(root,{recursive:true})
const run=args=>execFileSync(ff,['-loglevel','error','-y',...args],{windowsHide:true,stdio:'inherit'})
const svg=body=>Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720" viewBox="0 0 1280 720"><defs><radialGradient id="sky"><stop stop-color="#19443d"/><stop offset="1" stop-color="#090e14"/></radialGradient></defs>'+body+'</svg>')
const text=(x,y,t,size,color='#f5faf9',center=false,weight=700)=>'<text x="'+x+'" y="'+y+'" font-family="Segoe UI,Arial" font-size="'+size+'" font-weight="'+weight+'" fill="'+color+'" text-anchor="'+(center?'middle':'start')+'">'+t+'</text>'
const mint='#69efc9',img=async(name,w,h)=>sharp('../tmp/tour/'+name+'.jpg').resize(w,h,{fit:'contain',background:'#141d26'}).png().toBuffer()
const logo=await sharp('public/logo.svg').resize(57).png().toBuffer()
const brand=await sharp('public/logo.svg').resize(175).png().toBuffer()
async function panel(key,idx,kicker,title,sub,screen=false){
 const end=key==='end'
 const art=screen?await img(key,785,500):end?brand:await img(key,694,618)
 const x=screen?440:550
 const content=end?text(640,410,'LUMİNA',99,'#f7fffd',true)+text(640,490,'Imagine it. Build your scene.',40,mint,true,500):
 text(119,84,'LUMİNA',29)+text(53,259,kicker,19,mint)+title.split('|').map((line,j)=>text(50,335+j*62,line,screen?43:56)).join('')+text(53,475,sub,21,'#bacac9',false,400)+'<rect x="53" y="634" width="332" height="4" fill="#304740" rx="2"/><rect x="53" y="634" width="'+(idx+1)*33.2+'" height="4" fill="#69efc9" rx="2"/>'
 const layers=end?[{input:art,left:553,top:153}]:[{input:art,left:x,top:screen?110:51},{input:logo,left:50,top:48}]
 await sharp(svg('<rect width="1280" height="720" fill="url(#sky)"/>'+content)).composite(layers).jpeg({quality:96}).toFile(root+'b-'+key+'.jpg')
}
const scenes=[
 ['intro',0,'AVATAR STUDIO','Find your|style.','Meet your character.'],
 ['market',1,'MODEL STORE','Explore the|collection.','Pick a model and take a closer look.',true],
 ['roster',1,'EDITABLE AVATARS','Make it|yours.','Choose an avatar.',true],
 ['portrait',2,'DETAILS','Take a|closer look.','Emma  /  Original look'],
 ['glasses',2,'ACCESSORIES','One small|touch.','Emma  /  Sunglasses'],
 ['long',3,'HAIR STUDIO','Long hair…','Elena  /  Long hair'],
 ['short',3,'HAIR STUDIO','or short?','Elena  /  Layered cut'],
 ['coat',4,'WARDROBE','Try a|jacket.','Jacket and jeans'],
 ['dress',4,'WARDROBE','Your choice.','Elena  /  Dress'],
 ['car',6,'CARS','Red…','Concept GT  /  Coral'],
 ['blue',6,'CARS','or blue?','Concept GT  /  Ocean'],
 ['history',7,'HISTORY','One click|back.','Open your saved work.',true],
 ['resume',7,'HISTORY','Pick up|where you left off.','Your latest look is saved.',true],
 ['export',8,'EXPORT','Ready for|your scene.','GLB  /  glTF  /  OBJ  /  FBX  /  STL',true],
 ['end',9,'','','']]
if(!process.argv.includes("--mix"))for(const params of scenes)await panel(...params)
if(!process.argv.includes("--mix"))for(let j=0;j<36;j++)await panel('walk'+j,5,'MOTION','See it|in motion.','Elena  /  Walk')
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
const mix="[1:a]loudnorm=I=-16:TP=-2:LRA=7,aresample=48000[voice];[2:a]atrim=duration=40,asetpts=PTS-STARTPTS,loudnorm=I=-26:TP=-6:LRA=6,aresample=48000,afade=t=in:d=0.45,afade=t=out:st=38.7:d=1.3[bed];[voice][bed]amix=inputs=2:duration=first,volume=2,alimiter=limit=0.94[a]"
run(['-f','concat','-safe','0','-i',root+'shots.txt','-i','../tmp/music-40s-12a84150e60f.wav','-ss','13','-i','../tmp/music-72s-11605318c005.wav','-filter_complex',mix,'-map','0:v:0','-map','[a]','-c:v','copy','-c:a','aac','-b:a','160k','-ar','48000','-movflags','+faststart','-t','40',root+'paced.mp4'])
fs.copyFileSync(root+'paced.mp4','public/lumina-en.mp4')
fs.copyFileSync(root+'b-intro.jpg','public/poster-en.jpg')
const at=n=>new Date(n*1000).toISOString().slice(11,23)

const cues=[[0.15,3.45,"Choose a character and give them your own style."],[4,7.6,"Browse the collection. Then pick an avatar."],[8.06,11.75,"Take a closer look. How about those shades?"],[12.08,15.48,"Try a longer hairstyle. Or keep it short."],[16.1,19.65,"A jacket or a dress? It's up to you."],[20,23.75,"Watch her walk, and pause on the perfect pose."],[24.05,27.66,"Now take a car for a spin. Red or blue?"],[28.12,31.6,"Open your history and pick up where you left off."],[32.12,35.23,"Export the model for your next project."],[36.03,39.8,"Lumina. Imagine it. Build your scene."]]
fs.writeFileSync('public/en.vtt','WEBVTT\n\n'+cues.map(([a,b,t])=>at(a)+' --> '+at(b)+'\n'+t).join('\n\n')+'\n')
