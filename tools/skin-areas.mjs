import {read} from '../src/container.js'
import fs from 'node:fs'
import sharp from 'sharp'
const keys=fs.readdirSync('public/models').filter(x=>/_(formal|casual|smart)\.glb$/.test(x))
const regions={}
for(const key of keys){
 const {doc:d,bin}=read(fs.readFileSync('public/models/'+key))
 const mat=d.materials.find(m=>/_body$/.test(m.name))
 const tx=d.textures[mat.pbrMetallicRoughness.baseColorTexture.index],v=d.bufferViews[d.images[tx.extensions.EXT_texture_webp.source].bufferView],buf=bin.subarray(v.byteOffset,v.byteOffset+v.byteLength)
 const {data,info}=await sharp(buf).removeAlpha().raw().toBuffer({resolveWithObject:true})

 for(const label of ['Outfit_original']){
  const n=d.nodes.find(n=>n.name===label),p=d.meshes[n.mesh].primitives[0],a=p.attributes
  function arr(id){const b=d.accessors[id],v=d.bufferViews[b.bufferView];return new ({5126:Float32Array,5123:Uint16Array,5121:Uint8Array}[b.componentType])(bin.buffer,bin.byteOffset+(v.byteOffset||0)+(b.byteOffset||0),b.count*({VEC3:3,VEC4:4,VEC2:2,SCALAR:1}[b.type]))}
  const w=arr(a.WEIGHTS_0),j=arr(a.JOINTS_0),uv=arr(a.TEXCOORD_0)
  const idx=arr(p.indices),selected=[]
  for(let i=0;i<idx.length;i+=3){
   const t=idx.slice(i,i+3)
   const coord=b=>t.reduce((n,k)=>n+uv[k*2+b],0)/3
   const x=coord(0),y=coord(1)
   const px=(Math.floor(y*info.height)*info.width+Math.floor(x*info.width))*3
   const [r,g,b]=data.slice(px,px+3)
   // Bölge sınırları yalnızca bu avatarların özgün kıyafet dokularına aittir.
   const u=Math.min(x,1-x)*240,v=y*240
   const id=j[t[0]*4],bone=d.nodes[d.skins[n.skin].joints[id]].name
   const arm=/Arm|Hand/.test(bone)
   const skin=r>59&&r>g*1.09&&g>b*.95&&r-b>25&&g>42
   const name=key.split('_')[0]
   const short=['emma','priya','hannah','mei'].includes(name)
   const neck=['emma','olivia','hannah','sophia'].includes(name)&&u>103&&v>107&&v<132&&skin
   const sleeve=short&&arm&&((u<54&&v<115&&v>20)||skin&&v<125)
   const cuff=arm&&['daniel','arjun','andre','james','kenji','carlos','ethan','ryan','luca'].includes(name)&&v>171&&skin
   const bare=(name==='mei'&&v>64&&v<136&&skin)||(name==='carlos'&&arm&&v>170&&u<62&&skin)
     ||(name==='ethan'&&skin&&((v>145&&arm)||(v>58&&v<125&&/Leg|Foot/.test(bone))||v>96&&u>107&&v<119))
     ||(name==='luca'&&arm&&v>140&&skin)||(name==='olivia'&&/Leg/.test(bone)&&skin)
     ||(['hannah','aisha','priya','mei'].includes(name)&&/Foot|Toe|Leg/.test(bone)&&skin&&v<66)
   if(neck||sleeve||cuff||bare)selected.push(i/3)
  }
  if(selected.length)regions[mat.name]=[idx.length,selected]
  console.log(key,selected.length)
 }
}
fs.writeFileSync('src/avatarAreas.json',JSON.stringify(regions))
