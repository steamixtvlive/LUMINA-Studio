import {read} from '../src/container.js'
import fs from 'node:fs'
import sharp from 'sharp'
const keys=fs.readdirSync('public/models').filter(x=>/_(formal|casual|smart)\.glb$/.test(x))
const pics=[]
for(const key of keys){
 const {doc:d,bin}=read(fs.readFileSync('public/models/'+key))
 const mat=d.materials.find(m=>/_body$/.test(m.name))
 const tx=d.textures[mat.pbrMetallicRoughness.baseColorTexture.index],v=d.bufferViews[d.images[tx.extensions.EXT_texture_webp.source].bufferView],buf=bin.subarray(v.byteOffset,v.byteOffset+v.byteLength)
 const {data,info}=await sharp(buf).removeAlpha().raw().toBuffer({resolveWithObject:true})
 const input=null; pics.push({input,left:240*(pics.length%5),top:240*Math.floor(pics.length/5)})

 for(const label of ['Outfit_original']){
  const n=d.nodes.find(n=>n.name===label),p=d.meshes[n.mesh].primitives[0],a=p.attributes
  function arr(id){const b=d.accessors[id],v=d.bufferViews[b.bufferView];return new ({5126:Float32Array,5123:Uint16Array,5121:Uint8Array}[b.componentType])(bin.buffer,bin.byteOffset+(v.byteOffset||0)+(b.byteOffset||0),b.count*({VEC3:3,VEC4:4,VEC2:2,SCALAR:1}[b.type]))}
  const w=arr(a.WEIGHTS_0),j=arr(a.JOINTS_0),uv=arr(a.TEXCOORD_0)
  const idx=arr(p.indices),bands={}
  for(let i=0;i<idx.length;i+=3){
   const t=idx.slice(i,i+3)
   const coord=b=>t.reduce((n,k)=>n+uv[k*2+b],0)/3
   const x=coord(0),y=coord(1)
   const px=(Math.floor(y*info.height)*info.width+Math.floor(x*info.width))*3
   const [r,g,b]=data.slice(px,px+3)
   if(!(r>61&&r>g*1.09&&g>b*.98&&r-b>26&&g>45))continue
   const a=t[0],id=j[a*4]
   const bone=d.nodes[d.skins[n.skin].joints[id]].name.replace(/^.*(Left|Right)/,'').replace(/Hand.*/,'Hand').replace(/.*Spine.*/,'Chest')
   const group=bands[bone]??=[0,240,240,0,0]
   group[0]++
   for(let l=0;l<2;l++){group[1+l]=Math.min(group[1+l],coord(l)*240);group[3+l]=Math.max(group[3+l],coord(l)*240)}
  }
  console.log(key.split('_')[0],mat.name,p.indices,d.accessors[p.indices].componentType,Object.entries(bands).filter(([,v])=>v[0]>1).map(([k,v])=>k+':'+v.map(x=>Math.round(x)).join(',')).join(' '))
 }
}
