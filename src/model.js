import {avatarMaterials} from './avatarSkin.js'
import {complexionData} from './skin.js'
import {layoutPreview,layoutExport} from './layouts.js'
import {fitCuts} from './avatarHair.js'
import {styleMesh,styleBinary} from './styles.js'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {DRACOLoader} from 'three/addons/loaders/DRACOLoader.js'
import {KTX2Loader} from 'three/addons/loaders/KTX2Loader.js'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'
import {partVisible,isRocket} from './catalog.js'
import {copy,assembly,write,join} from './container.js'
import {source,cards,validateData} from './files.js'
import {top} from './state'
const draco=new DRACOLoader().setDecoderPath('/draco/')
const ktx=new KTX2Loader().setTranscoderPath('/basis/')
export const deg=Math.PI/180
const tint=v=>new T.Color(v).toArray()
export function variant(d,index){
 if(index==null||index<0)return
 for(const mesh of d.meshes)for(const p of mesh.primitives){
  const m=p.extensions?.KHR_materials_variants?.mappings?.find(x=>x.variants.includes(index))
  if(m)p.material=m.material
 }
}
export function dimensions(obj){
 obj.updateWorldMatrix(true,false)
 obj.updateMatrixWorld(true)
 const box=new T.Box3().setFromObject(obj,true)
 if(box.isEmpty()||!Number.isFinite(box.max.length()))throw Error('Görüntülenebilir geometri bulunamadı.')
 return {box,size:box.getSize(new T.Vector3()),center:box.getCenter(new T.Vector3())}
}
export function dispose(obj){
 const textures=new Set()
 obj.traverse(n=>{
  n.geometry?.dispose();n.skeleton?.dispose()
  for(const m of [n.material].flat().filter(Boolean)){
   for(const t of Object.values(m))if(t?.isTexture)textures.add(t)
   m.dispose()
  }
 })
 for(const t of textures){t.dispose();t.image?.close?.()}
}
function shapeKeys(mesh){return Object.keys(mesh.morphTargetDictionary||{})}
function surface(m){return {color:m.color?'#'+m.color.getHexString():'#ffffff',metalness:m.metalness??0,roughness:m.roughness??1,opacity:m.opacity,transparent:m.transparent}}
export async function make(item,renderer,data){
 const group=new T.Group(),basis=new T.Group()
 group.add(basis)
 const o={id:item.id,asset:item.asset,group,basis,nodes:new Map(),mats:new Map(),morphs:new Set(),parts:[],clips:[],variant:item.style.variant}
 if(!item.asset)return o
 o.complexion=item.style.complexion
 const {doc,bin}=await complexionData(data||await source(item.asset),item)
 const d=copy(doc)
 variant(d,item.style.variant)
 const url=URL.createObjectURL(new Blob([bin]))
 d.buffers[0].uri=url
 let g
 try{
  const manager=new T.LoadingManager()
  let bad=false;manager.onError=()=>{bad=true}
  const loader=new GLTFLoader(manager).setDRACOLoader(draco).setMeshoptDecoder(MeshoptDecoder)
  if(d.extensionsUsed?.includes('KHR_texture_basisu'))loader.setKTX2Loader(ktx.detectSupport(renderer))
  g=await loader.parseAsync(JSON.stringify(d),'')
  if(bad)throw Error('İlişkili doku dosyası çözülemedi.')
 }finally{URL.revokeObjectURL(url)}
 basis.add(g.scene)
 o.doc=doc;o.clips=g.animations;o.content=g.scene
 const attrib=g.parser.associations
 let meshes=0
 g.scene.traverse(n=>{
  const a=attrib.get(n)
  if(a?.nodes!=null)o.nodes.set(a.nodes,n)
  if(!n.isMesh&&!n.isLine&&!n.isPoints)return
  meshes++
  n.castShadow=n.receiveShadow=true
  if(n.isSkinnedMesh)n.frustumCulled=false
  let parent=n
  while(parent&&!attrib.get(parent)?.hasOwnProperty('nodes'))parent=parent.parent
  const index=attrib.get(parent)?.nodes
  const part={object:n,index,nodeName:d.nodes[index]?.name||n.name,original:n.morphTargetInfluences?.slice()||[]}
  o.parts.push(part)
  for(const k of shapeKeys(n))o.morphs.add(k)
  for(const m of [n.material].flat()){
   if(m.map)m.map.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy())
   const key=attrib.get(m)?.materials??d.meshes[a?.meshes]?.primitives[a?.primitives||0]?.material
   if(key==null)continue
   if(!o.mats.has(key))o.mats.set(key,{index:key,base:surface(m),material:m,all:new Set(),label:d.materials[key].name||'Yüzey '+(key+1)})
   o.mats.get(key).all.add(m)
  }
 })
 if(!meshes){dispose(group);throw Error('Dosyada düzenlenebilir yüzey bulunamadı.')}
 o.mixer=new T.AnimationMixer(g.scene)
 for(const clip of o.clips)for(const track of clip.tracks){
  const key=T.PropertyBinding.parseTrackName(track.name).nodeName
  if(key&&!T.PropertyBinding.findNode(g.scene,key)){dispose(group);throw Error('Animasyon düğümü bulunamadı: '+key)}
 }
 apply(o,item,{})
 // Yerel ölçüler parent kemiğinin dönüşü, ölçeği ve kayıtlı konumdan bağımsızdır.
 group.position.set(0,0,0);group.scale.set(1,1,1);group.rotation.set(0,0,0);basis.position.set(0,0,0)
 group.updateMatrixWorld(true)
 if(isRocket(item.asset))fitCuts(o)
 const b=dimensions(g.scene)
 o.natural=b.size.toArray()
 o.pivot=[-b.center.x,-b.box.min.y,-b.center.z]
 apply(o,item,{});group.updateMatrixWorld(true)
 return o
}
const armAxis=(name)=>/mixamorig:?(Left|Right)Arm$/.test(name)?0:/^upperarm_[lr]$/.test(name)?1:-1
export function sample(o,item,time){
 if(!o.clips.length)return
 const clip=o.clips[item.clip]
 if(!clip)throw Error('Bu varlıkta seçilen klip yok.')
 if(o.active!==item.clip){
  o.mixer.stopAllAction()
  o.action=o.mixer.clipAction(clip);o.action.reset().setLoop(T.LoopOnce,1);o.action.clampWhenFinished=true;o.action.play()
  o.active=item.clip
 }
 o.action.paused=true
 o.action.time=Math.min(Math.max(0,time),clip.duration)
 o.mixer.update(0)
 if(o.armsChanged||item.style.arms){
  for(const [k,n] of o.nodes){
   const a=armAxis(n.name)
   if(a!==-1)n.scale.setComponent(a,(o.doc.nodes[k].scale?.[a]??1)*(item.style.arms||1))
  }
  o.armsChanged=!!item.style.arms
 }
}
export function apply(o,item,settings){
 const {group,basis}=o
 group.position.fromArray(item.pos);group.rotation.set(...item.rot.map(n=>n*deg))
 group.scale.fromArray(item.scale);group.visible=item.visible;group.name=item.name
 basis.position.fromArray(item.offset)
 if(!item.asset)return
 for(const {object:n,nodeName,original} of o.parts){
  n.visible=partVisible(item,nodeName)
  if(n.visible&&nodeName.startsWith('Hair_'))styleMesh(n.geometry,item.style.cut)
  if(n.morphTargetInfluences)for(const [k,i] of Object.entries(n.morphTargetDictionary))n.morphTargetInfluences[i]=item.style.morph[k]??original[i]
 }
 const edits=isRocket(item.asset)?avatarMaterials(o.doc,item.style):item.style.mats
 for(const {all,index,base} of o.mats.values())for(const m of all){
  const s={...base,...edits[index]}
  m.color?.set(s.color)
  if('metalness'in m){m.metalness=s.metalness;m.roughness=s.roughness}
  m.opacity=s.opacity
  if(m.normalMap&&m.normalScale){
   m.userData.luminaNormal??=m.normalScale.toArray()
   const sign=m.userData.luminaNormal[1]<0?-1:1
   if(s.normal!=null)m.normalScale.set(s.normal,s.normal*sign)
   else m.normalScale.fromArray(m.userData.luminaNormal)
  }
  const tr=s.opacity<1||base.transparent
  if(tr!==m.transparent){m.transparent=tr;m.needsUpdate=true}
  if('wireframe'in m)m.wireframe=!!settings.wire
 }
 layoutPreview(o,item)
 sample(o,item,item.time)
}
function change(src,item){
 const d=copy(src.doc)
 variant(d,item.style.variant)
 for(const node of d.nodes){
  if(node.mesh==null)continue
  if(!partVisible(item,node.name||'')){delete node.mesh;delete node.skin;delete node.weights;continue}
  const m=d.meshes[node.mesh],keys=m.extras?.targetNames
  const count=m.primitives[0]?.targets?.length
  if(count&&Object.keys(item.style.morph).length){
   const values=node.weights||m.weights||Array(count).fill(0)
   node.weights=values.map((v,i)=>item.style.morph[keys?.[i]||String(i)]??v)
  }
 }
 const edits=isRocket(item.asset)?avatarMaterials(d,item.style):item.style.mats
 for(const [k,edit] of Object.entries(edits)){
  const m=d.materials?.[k]
  if(!m)continue
  const p=m.pbrMetallicRoughness??={}
  const rgba=p.baseColorFactor||[1,1,1,1]
  if(edit.color)rgba.splice(0,3,...tint(edit.color))
  if(edit.opacity!=null){rgba[3]=edit.opacity;if(edit.opacity<1)m.alphaMode='BLEND'}
  p.baseColorFactor=rgba
  if(edit.metalness!=null)p.metallicFactor=edit.metalness
  if(edit.roughness!=null)p.roughnessFactor=edit.roughness
  if(edit.normal!=null&&m.normalTexture)m.normalTexture.scale=edit.normal
 }
 let bin=item.style.cut?styleBinary(d,src.bin,item.style):src.bin
 if(item.style.arms&&item.style.arms!==1){
  // Kaynak ölçek eğrilerini koruyarak ayrı çıktı örnekleri oluştur.
  const chunks=[bin];let length=bin.length
  for(const n of d.nodes){
   const axis=armAxis(n.name)
   if(axis!==-1)(n.scale??=[1,1,1])[axis]*=item.style.arms
  }
  for(const clip of d.animations||[])for(const ch of clip.channels){
   const axis=armAxis(d.nodes[ch.target.node]?.name)
   if(ch.target.path!=='scale'||axis===-1)continue
   const sampler=clip.samplers[ch.sampler],a=d.accessors[sampler.output],view=d.bufferViews[a.bufferView]
   const values=new Float32Array(a.count*3),bytes=new DataView(bin.buffer,bin.byteOffset,bin.length)
   for(let j=0;j<a.count;j++)for(let l=0;l<3;l++)values[3*j+l]=bytes.getFloat32((view.byteOffset||0)+(a.byteOffset||0)+(view.byteStride||12)*j+4*l,true)*(l===axis?item.style.arms:1)
   const bufferView=d.bufferViews.push({byteOffset:length,byteLength:values.byteLength,buffer:0})-1
   chunks.push(new Uint8Array(values.buffer));length+=values.byteLength
   const output=d.accessors.push({bufferView,componentType:5126,type:'VEC3',count:a.count})-1
   sampler.output=output
  }
  bin=join(chunks);d.buffers[0].byteLength=bin.length
 }
 layoutExport(d,item)
 return {doc:d,bin}
}
export async function output(p,selection,format){
 const pack=assembly(),d=pack.doc,credits=new Set()
 let count=0
 async function emit(it,parent,sub){
  if(!it.visible)return
  const rot=new T.Quaternion().setFromEuler(new T.Euler(...it.rot.map(x=>x*deg)))
  const root={name:it.name,translation:it.pos,rotation:rot.toArray(),scale:it.scale,children:[],extras:{luminaId:it.id}}
  parent.push(d.nodes.push(root)-1)
  let off
  if(it.asset){
   count++
   const card=cards.get(it.asset)
   const src=await source(it.asset)
   const credit=[card.name,card.credit,card.license,card.source,card.url,src.doc.asset.copyright].filter(Boolean).join(' | ')
   credits.add(credit)
   if(card.license==='MIT')for(const file of ['Avatar.md','AvatarSource.txt']){
    const res=await fetch('/licenses/'+file)
    if(!res.ok)throw Error('Zorunlu lisans metni eksik.')
    credits.add(await res.text())
   }
   off=pack.add(change(await complexionData(src,it),it),it.id)
   const base={name:it.name+' · Kaynak',translation:it.offset,children:off.roots,extras:{credit,assetInfo:src.doc.asset,sceneInfo:src.doc.scenes[src.doc.scene||0].extras}}
   root.children.push(d.nodes.push(base)-1)
  }
  for(const child of p.items.filter(c=>c.parent===it.id)){
   const n=off&&child.anchor>=0?d.nodes[off.nodes+child.anchor]:root
   if(!n)throw Error('Bağlantı noktası eksik.')
   await emit(child,n.children??=[],true)
   if(!n.children.length)delete n.children
  }
  if(!root.children?.length)delete root.children
 }
 for(const it of selection?top(p,p.selected):p.items.filter(x=>!x.parent))await emit(it,d.scenes[0].nodes,false)
 if(!count)throw Error('Dışa aktarmak için görünür bir model seç.')
 d.asset.copyright=[...credits].join('\n')+'\nScene and styling edited with LUMİNA Studio.'
 const data=pack.finish(),binary=write(data)
 const warnings=await validateData(binary)
 if(format==='glb')return {blob:new Blob([binary],{type:'model/gltf-binary'}),warnings}
 const url=await new Promise((ok,fail)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=fail;r.readAsDataURL(new Blob([data.bin]))})
 data.doc.buffers[0].uri=url
 return {blob:new Blob([JSON.stringify(data.doc)],{type:'model/gltf+json'}),warnings}
}

