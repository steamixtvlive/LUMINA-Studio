import {separateSkin} from './avatarSkin.js'
import {addCuts} from './avatarHair.js'
import {present} from './presentation.js'
import {openDB} from 'idb'
import {strToU8,strFromU8,zip,unzipSync} from 'fflate'
import {embed,read,write,describe,validate} from './container.js'
import {catalog,isRocket} from './catalog.js'
import {verify,uid} from './state'
const db=openDB('lumina-studio-1',1,{upgrade(d){for(const k of ['models','cards','state'])d.createObjectStore(k)}})
export const put=async(k,v)=>(await db).put('state',v,k)
export const get=async k=>(await db).get('state',k)
export const cards=new Map(catalog.map(o=>[o.key,o]))
export const urls=new Map()
const sources=new Map()
export async function loadCards(){
 for(const meta of await (await db).getAll('cards'))register(meta)
}
function register(meta){
 if(meta.preview instanceof Blob){
  if(urls.has(meta.key))URL.revokeObjectURL(urls.get(meta.key))
  urls.set(meta.key,URL.createObjectURL(meta.preview))
 }
 cards.set(meta.key,meta)
}
export function clearCache(used){for(const k of sources.keys())if(!used.includes(k))sources.delete(k)}
export async function source(key){
 if(!sources.has(key))sources.set(key,(async()=>{
  const card=cards.get(key)
  if(!card)throw Error('Kütüphane kaydı bulunamadı.')
  if(card.remoteUrl){
   const r=await fetch(card.remoteUrl)
   if(!r.ok)throw Error('Model kaynağı yüklenemedi: '+card.name)
   return present(validate(read(await r.arrayBuffer())),card)
  }
  if(card.path){
   const r=await fetch(card.path)
   if(!r.ok)throw Error('Dosya yüklenemedi: '+card.name)
   const doc=present(validate(read(await r.arrayBuffer())),card)
   return isRocket(key)?separateSkin(await addCuts(doc)):doc
  }
  return validate(read(await (await db).get('models',key)))
 })())
 try{return await sources.get(key)}catch(e){sources.delete(key);throw e}
}
export async function removeAsset(key){
 if(!cards.get(key)?.local)return
 const tx=(await db).transaction(['models','cards'],'readwrite')
 tx.objectStore('models').delete(key);tx.objectStore('cards').delete(key);await tx.done
 if(urls.has(key))URL.revokeObjectURL(urls.get(key))
 urls.delete(key);cards.delete(key);sources.delete(key)
}
export async function commit(card,bytes){
 const tx=(await db).transaction(['models','cards'],'readwrite')
 tx.objectStore('models').put(bytes,card.key);tx.objectStore('cards').put(card,card.key)
 await tx.done;register(card)
}
export function download(blob,name){
 const a=document.createElement('a');a.download=name.replace(/[\\/:*?"<>|]/g,'-');a.href=URL.createObjectURL(blob);a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),15000)
}
export async function validateData(b){
 const {validateBytes}=await import('gltf-validator')
 const r=await validateBytes(b,{maxIssues:5000})
 const errors=r.issues.messages.filter(m=>m.severity===0)
 if(r.issues.numErrors>0)throw Error('glTF doğrulama hatası · '+(errors[0]?.code||'Veri hatası')+' '+(errors[0]?.pointer||''))
 return r.issues.numWarnings
}
export async function ingest(f,files,props){
 if(f.size>192*1024**2||!f.size)throw Error('Dosya boş veya 192 MB sınırını aşıyor.')
 const ext=f.name.split('.').pop().toLowerCase()
 let src
 if(ext==='glb'||ext==='gltf'){
  const raw=ext==='glb'?read(await f.arrayBuffer()):{doc:JSON.parse(await f.text()),bin:null}
  src=await embed(raw,files)
  // Varsayılan glTF yüzeyini de renk seçiminde ve dışa aktarımda kullanılabilir tut.
  let fallback
  for(const mesh of src.doc.meshes)for(const p of mesh.primitives){
   if(p.material!=null)continue
   src.doc.materials??=[]
   fallback??=src.doc.materials.push({name:'Ana yüzey'})-1
   p.material=fallback
  }
 }else{
  const {GLTFExporter}=await import('three/addons/exporters/GLTFExporter.js')
  let obj
  if(ext==='obj'){
   const {OBJLoader}=await import('three/addons/loaders/OBJLoader.js')
   obj=new OBJLoader().parse(await f.text())
  }else if(ext==='stl'){
   const {STLLoader}=await import('three/addons/loaders/STLLoader.js')
   const {Mesh,MeshStandardMaterial}=await import('three')
   obj=new Mesh(new STLLoader().parse(await f.arrayBuffer()),new MeshStandardMaterial())
  }else throw Error('GLB, glTF, OBJ veya STL dosyası seç.')
  try{src=validate(read(await new GLTFExporter().parseAsync(obj,{binary:true})))}
  finally{obj.traverse(n=>{n.geometry?.dispose();for(const m of [n.material].flat())m?.dispose()})}
 }
 const bytes=write(src),warnings=await validateData(bytes)
 const card={key:uid(),local:true,name:f.name.replace(/\.[^.]+$/,''),tags:ext,credit:src.doc.asset.copyright||'Kullanıcı dosyası',source:f.name,bytes:bytes.length,warnings,...props,...describe(src.doc)}
 return {card,bytes,src}
}
export async function archive(p){
 const data={},meta=[]
 for(const key of new Set(p.items.map(i=>i.asset).filter(Boolean))){
  const card=cards.get(key),raw=await source(key)
  data[key+'.glb']=write(raw)
  meta.push({...card,preview:undefined,path:undefined})
 }
 data['studio.json']=strToU8(JSON.stringify({project:p,meta}))
 return new Promise((ok,fail)=>zip(data,{level:0},(err,out)=>err?fail(err):ok(new Blob([out],{type:'application/zip'}))))
}
export async function restore(file){
 if(file.size>450*1024**2)throw Error('Proje boyutu 450 MB sınırını aşıyor.')
 const zipdata=unzipSync(new Uint8Array(await file.arrayBuffer()),{filter:f=>{
  if(f.compression!==0||f.originalSize!==f.size||!/^([\w-]+\.glb|studio\.json)$/.test(f.name))throw Error('Tanınmayan arşiv içeriği.')
  return true
 }})
 const {project,meta}=JSON.parse(strFromU8(zipdata['studio.json']))
 verify(project)
 const pending=[]
 const ids=new Set()
 for(const key of new Set(project.items.map(i=>i.asset).filter(Boolean))){
  const card=meta.find(m=>m.key===key),bytes=zipdata[key+'.glb']
  if(!card||!bytes||!/^[\w-]{1,96}$/.test(key))throw Error('Eksik proje varlığı.')
  const parsed=validate(read(bytes))
  if(cards.has(key)){
   const local=write(await source(key))
   if(local.length===bytes.length&&local.every((v,i)=>v===bytes[i]))continue
   // Eski arşivlerde eller kıyafet materyalini paylaşır. Yalnızca aynı
   // kaynakla birebir eşleşirse yerleşik, düzenlenebilir avatar olarak aç.
   if(isRocket(key)&&!parsed.doc.materials?.some(m=>m.name==='Skin_original')){
    const upgraded=write(separateSkin({doc:structuredClone(parsed.doc),bin:parsed.bin}))
    if(local.length===upgraded.length&&local.every((v,i)=>v===upgraded[i]))continue
   }
  }
  const next=uid()
  for(const it of project.items)if(it.asset===key)it.asset=next
  ids.add(next)
  const warnings=await validateData(bytes)
  pending.push([{key:next,local:true,name:String(card.name),category:String(card.category),credit:String(card.credit),license:String(card.license),source:String(card.source),tags:'proje',bytes:bytes.length,warnings,...describe(parsed.doc)},bytes])
 }
 for(const [card,bytes] of pending)await commit(card,bytes)
 return project
}

