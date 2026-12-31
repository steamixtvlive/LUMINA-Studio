import regions from './avatarAreas.json' with {type:'json'}
import {copy,join} from './container.js'
import {Color} from 'three'

// Kaynak avatarın özgün kıyafeti ve elleri aynı doku atlasını kullanır.
// Yalnızca materyal kaydını çoğalt. Doku, UV, iskelet ve eski kayıtların
// materyal indisleri değişmez.
export function separateSkin(src){
 const {doc}=src,clones=new Map()
 for(const node of doc.nodes){
  if(node.name!=='Skin_original'||node.mesh==null)continue
  for(const p of doc.meshes[node.mesh].primitives){
   const m=doc.materials[p.material]
   if(!m||!/_body$/i.test(m.name))continue
   if(!clones.has(p.material))clones.set(p.material,doc.materials.push({...copy(m),name:'Skin_original'})-1)
   p.material=clones.get(p.material)
  }
 }
 for(const node of doc.nodes){
  if(node.name!=='Outfit_original'||node.mesh==null)continue
  const mesh=doc.meshes[node.mesh],p=mesh.primitives[0]
  const target=clones.get(p.material),region=regions[doc.materials[p.material]?.name]
  if(target==null||!region||mesh.primitives.length!==1)continue
  const source=doc.accessors[p.indices]
  if(source.count!==region[0]||source.componentType!==5123||source.sparse)continue
  const view=doc.bufferViews[source.bufferView]
  const ids=new Uint16Array(src.bin.buffer,src.bin.byteOffset+(view.byteOffset||0)+(source.byteOffset||0),source.count)
  const faces=new Set(region[1]),skin=[],fabric=[]
  for(let i=0;i<ids.length;i+=3)(faces.has(i/3)?skin:fabric).push(ids[i],ids[i+1],ids[i+2])
  if(!skin.length||!fabric.length)continue
  // Aynı köşe, eklem ve UV verisini paylaş. Sadece üçgenlerin renk grupları ayrılır.
  const slice=list=>{
   const bytes=new Uint8Array(new Uint16Array(list).buffer)
   const offset=(src.bin.byteLength+3)&~3
   src.bin=join([src.bin,bytes])
   const bufferView=doc.bufferViews.push({buffer:0,byteOffset:offset,byteLength:bytes.byteLength,target:34963})-1
   return doc.accessors.push({bufferView,componentType:5123,count:list.length,type:'SCALAR'})-1
  }
  p.indices=slice(fabric)
  mesh.primitives.push({...p,indices:slice(skin),material:target})
  doc.buffers[0].byteLength=src.bin.length
 }
 return src
}

// Önceki projelerde eller için ayrı kayıt yok. Yüzdeki seçimi tüm giysi
// seçeneklerinde uygula ve her dokunun özgün renk düzeltmesini koru.
export function avatarMaterials(doc,style){
 const head=doc.materials.findIndex(m=>/_head$/i.test(m.name))
 if(head<0)return style.mats
 const selected=style.tones?.skin??style.mats[head]?.color
 const edits={...style.mats}
 for(const [k,m] of doc.materials.entries()){
  if(k!==head&&!/^Skin_(original|shirt|tee|formal)$/i.test(m.name))continue
  const one=edits[k]={...edits[k]}
  if(!selected||selected==='#ffffff'){delete one.color;continue}
  const base=m.pbrMetallicRoughness?.baseColorFactor||[1,1,1,1]
  one.color='#'+new Color(selected).multiply(new Color().fromArray(base)).getHexString()
 }
 return edits
}
