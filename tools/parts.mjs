import {read,write,validate,describe,join} from '../src/container.js'
import {present} from '../src/presentation.js'
import {validateBytes} from 'gltf-validator'
import fs from 'node:fs'
import sharp from 'sharp'
const base='../tmp/parts/',pick=f=>JSON.parse(fs.readFileSync(base+f+'.json','utf8'))
const tags={Ağaçlar:'Doğa',Bitkiler:'Doğa',Otomobiller:'Araç',Mimari:'Bina',Yollar:'Yol',Mobilya:'Mobilya',Teknoloji:'Teknoloji',Atölye:'Atölye',Dekor:'Dekor',Stil:'Aksesuar',Donanım:'Oyun silahı',Yiyecekler:'Yiyecek',Deniz:'Deniz',Havacılık:'Havacılık',Müzik:'Müzik',Hayvan:'Hayvan',Fantastik:'Fantastik',Aydınlatma:'Aydınlatma'}
const locals=fs.existsSync('src/parts.json')?JSON.parse(fs.readFileSync('src/parts.json')):[]
const cards=[]
function separate(data){
 const {doc:d,bin}=data
 if(d.meshes.length!==1||d.meshes[0].primitives.length!==1||d.materials?.length!==1)throw Error('geometry')
 const old=d.meshes[0].primitives[0]
 const p=d.accessors[old.attributes.POSITION],b=d.bufferViews[p.bufferView]
 const ind=d.accessors[old.indices],iv=d.bufferViews[ind.bufferView]
 if(p.componentType!==5126||b.byteStride&&b.byteStride!==12||iv.byteStride||!p.max||!p.min||ind.count%3)throw Error('layout')
 const pos=new Float32Array(bin.buffer,bin.byteOffset+(p.byteOffset||0)+(b.byteOffset||0),p.count*3)
 const idx=new ({5121:Uint8Array,5123:Uint16Array,5125:Uint32Array}[ind.componentType])(bin.buffer,bin.byteOffset+(iv.byteOffset||0)+(ind.byteOffset||0),ind.count)
 const rows=[[],[],[]],min=p.min[1],h=p.max[1]-min
 for(let i=0;i<idx.length;i+=3){
  const a=idx[i],m=idx[i+1],c=idx[i+2]
  const y=((pos[a*3+1]+pos[m*3+1]+pos[c*3+1])/3-min)/h
  rows[y<.32?0:y<.675?1:2].push(a,m,c)
 }
 if(rows.some(v=>v.length<6))throw Error('empty zones')
 const mat=d.materials[0],parts=[bin]
 let offset=(bin.byteLength+3)&~3
 d.meshes[0].primitives=rows.map((ids,j)=>{
  const arr=new Uint32Array(ids)
  parts.push(new Uint8Array(arr.buffer))
  const bufferView=d.bufferViews.push({buffer:0,byteOffset:offset,byteLength:arr.byteLength,target:34963})-1
  offset+=arr.byteLength
  const indices=d.accessors.push({componentType:5125,bufferView,count:ids.length,type:'SCALAR'})-1
  return {...old,indices,material:j}
 })
 d.materials=['Alt bölge','Orta bölge','Üst bölge'].map(name=>({...structuredClone(mat),name}))
 d.buffers[0].byteLength=offset
 d.asset.copyright='Mint · CC0 1.0 · Three material zones prepared in LUMİNA Studio'
 return {doc:d,bin:join(parts)}
}
const list={...pick('list'),...pick('boost')}
for(const [slug,[v,k]] of Object.entries(list)){
 if((k==='Müzik'&&v.category!=='music')||(k==='Dekor'&&!pick('boost')[slug]&&!/christmas|wooden-snow|snowman|wreath|sled|ceramic-pot/.test(slug))||(k==='Donanım'&&!/armor|sword|helmet|cannon|spear|dagger|gauntlet|halberd|shield|flail|lance|battery|battering/.test(slug)))continue
 const file=base+slug+'.glb',key='mint-'+slug,ready=locals.find(c=>c.key===key)
 if(ready){cards.push(ready);continue}
 if(!fs.existsSync(file)||fs.statSync(file).size!==v.glbBytes)continue
 try{
  const data=separate(validate(read(fs.readFileSync(file))))
  const bytes=write(data)
  const item={name:v.name,key,category:tags[k],tags:k+' '+v.name+' '+slug,kindGroup:k,family:k,credit:'Mint · Free 3D Models',source:v.url,license:'CC0 1.0',url:'https://creativecommons.org/publicdomain/zero/1.0/',notice:'Mint.txt',path:'/models/'+key+'.glb',preview:'/previews/'+key+'.webp',zoned:true,bytes:bytes.length,...describe(data.doc)}
  const checks=await validateBytes(write(validate(present(data,item))),{maxIssues:20})
  if(checks.issues.numErrors)throw Error(checks.issues.messages.find(x=>x.severity===0).message)
  item.errors=0;item.warnings=checks.issues.numWarnings
  await sharp(base+slug+'.webp').resize(390,390,{fit:'contain',background:'#0000'}).webp({quality:91}).toFile('public'+item.preview)
  fs.writeFileSync('public'+item.path,bytes)
  cards.push(item)
 }catch(e){console.log(slug,e.message.slice(0,80))}
}
console.log('ready',cards.length,Object.fromEntries(Object.entries(Object.groupBy(cards,c=>c.kindGroup)).map(([k,v])=>[k,v.length])))
fs.writeFileSync('src/parts.json',JSON.stringify(cards))