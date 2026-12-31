import {read,write,validate,describe,join} from '../src/container.js'
import {present} from '../src/presentation.js'
import {validateBytes} from 'gltf-validator'
import sharp from 'sharp'
import fs from 'node:fs'
const extra=JSON.parse(fs.readFileSync('../tmp/extras-gear.json')).filter(v=>v.path.endsWith('.glb'))
const names={'k-weapon-pistol':'Tabanca · Atlas','k-weapon-pistolsilencer':'Tabanca · Gece','q-scifi-ess-gun-pistol':'İyon tabancası','q-scifi-ess-gun-revolver':'Plazma revolveri','q-scifi-ess-gun-rifle':'Pulsar · Işın tüfeği','q-scifi-ess-gun-sniper':'Yörünge · Lazer tüfeği'}
const registry=[]
const labels=['Vega','Nova','Luna','Ekinoks','Proton','Delta','Vektör','Neon','Venüs','Zenit','Foton','Orion','Sirius','Titan','Andromeda','Atlas','Kuasar','Ares']
for(const key of [...extra.map(v=>v.path.split('/').pop().slice(0,-4)),...labels.map((s,i)=>'blaster-kit_blaster-'+String.fromCharCode(i+97))]){
 const kit=key.startsWith('blaster'),q=key.startsWith('q-'),letter=key.at(-1)
 const path='/models/'+key+'.glb',preview='/previews/'+key+'.webp'
 const handgun=kit?'abchjklq'.includes(letter):/pistol|revolver/.test(key)
 const family=handgun?'Tabancalar':kit?'Lazer ve bilimkurgu':'Tüfekler'
 const name=kit?labels[letter.charCodeAt(0)-97]+(handgun?' · Lazer tabancası':' · Işın tüfeği'):names[key]
 const source=kit?'https://kenney.nl/assets/blaster-kit':'https://github.com/Touhid-HZ/shooter-asset-library/blob/1009454e3be1490de7e25a14191a3f3248b06a6d/'+extra.find(x=>x.path.endsWith('/'+key+'.glb')).path
 let {doc:d,bin}=validate(read(fs.readFileSync((kit?'../tmp/unused-game-assets/':'../tmp/gear/')+key+'.glb')))
 if(d.nodes[0]?.name==='tmpParent'){
  delete d.nodes[0].children
  for(const m of d.materials){delete m.extensions;Object.assign(m.pbrMetallicRoughness??={},{metallicFactor:.32,roughnessFactor:.61})}
  delete d.extensionsUsed;delete d.extensionsRequired
 }
 if(kit||q){
  const mat=d.materials[0],image=d.images[d.textures[mat.pbrMetallicRoughness.baseColorTexture.index].source]
  const v=d.bufferViews[image.bufferView]
  const {data,info}=await sharp(bin.subarray(v.byteOffset,v.byteOffset+v.byteLength)).removeAlpha().raw().toBuffer({resolveWithObject:true})
  const glow=[[.04,.65,.95],[.98,.28,.025],[.62,.19,.98],[.05,.85,.52]][letter.charCodeAt(0)%4]
  const base=q?mat.pbrMetallicRoughness:{}
  d.materials=['Gövde','Kaplama','Işık şeridi'].map((name,i)=>({...mat,name,pbrMetallicRoughness:{...base,metallicFactor:i===2?.15:.47,roughnessFactor:i===2?.28:.42,baseColorFactor:q?[1,1,1,1]:[[.075,.097,.135,1],[.42,.47,.50,1],[...glow,1]][i]},emissiveFactor:i===2&&kit?glow.map(x=>x*.5):[0,0,0]}))
  for(const mesh of d.meshes){
   const converted=[]
   for(const p of mesh.primitives){
    const array=(id,Type,n)=>{const a=d.accessors[id],v=d.bufferViews[a.bufferView];return new Type(bin.buffer,bin.byteOffset+(v.byteOffset||0)+(a.byteOffset||0),n*a.count)}
    const uv=array(p.attributes.TEXCOORD_0,Float32Array,2)
    const ix=array(p.indices,({5121:Uint8Array,5123:Uint16Array,5125:Uint32Array})[d.accessors[p.indices].componentType],1)
    const tris=[[],[],[]]
    for(let t=0;t<ix.length;t+=3){
     const coord=z=>((uv[ix[t]*2+z]+uv[ix[t+1]*2+z]+uv[ix[t+2]*2+z])/3+1)%1
     const pt=(Math.floor(coord(1)*info.height)*info.width+Math.floor(coord(0)*info.width))*info.channels
     const [r,g,b]=data.subarray(pt,pt+3)
     const id=Math.max(r,g,b)-Math.min(r,g,b)>(kit?65:48)?2:(r+g+b)/3>(kit?145:80)?1:0
     tris[id].push(ix[t],ix[t+1],ix[t+2])
    }
    for(const [material,list] of tris.entries())if(list.length){
     const bytes=new Uint8Array(new Uint16Array(list).buffer)
     const bufferView=d.bufferViews.push({buffer:0,byteOffset:(bin.length+3)&~3,byteLength:bytes.length,target:34963})-1
     bin=join([bin,bytes])
     const indices=d.accessors.push({bufferView,componentType:5123,count:list.length,type:'SCALAR'})-1
     converted.push({...p,indices,material})
    }
   }
   mesh.primitives=converted
  }
  const used=[...new Set(d.meshes.flatMap(m=>m.primitives.map(p=>p.material)))]
  d.materials=used.map(i=>d.materials[i])
  for(const m of d.meshes)for(const p of m.primitives)p.material=used.indexOf(p.material)
  d.buffers[0].byteLength=bin.length
 }
 const bytes=write({doc:d,bin})
 const meta={key,name,path,preview,family,category:'Oyun silahı',tags:name+' '+family+(kit||q?' lazer bilimkurgu':''),scifi:kit||q,source,license:'CC0 1.0',notice:kit?'Kenney.txt':'Gear.txt',credit:q?'Quaternius':'Kenney',url:'https://creativecommons.org/publicdomain/zero/1.0/',stylized:true,bytes:bytes.length,...describe(d)}
 const result=await validateBytes(write(present({doc:d,bin},meta)))
 if(result.issues.numErrors){console.log('ERR',key,result.issues.messages.find(m=>m.severity===0)?.code);continue}
 fs.writeFileSync('public'+path,bytes)
 await sharp(kit?'../tmp/unused-game-assets/'+key+'.webp':'../tmp/gear/'+key+'.png').resize(370,370,{fit:'contain',background:'#00000000'}).webp().toFile('public'+preview)
 registry.push(meta)
}
fs.writeFileSync('src/arcadeGear.json',JSON.stringify(registry))
console.log(registry.length,registry.filter(c=>c.family==='Tabancalar').length,registry.filter(c=>c.materials<2).map(c=>c.key))
