// GLB taşıyıcısı. Modeli yeniden üçgenlemeden kaynak tamponları ve indisleri taşır.
const u32 = x=>(x+3)&~3
export const copy=x=>structuredClone(x)
const bytes=x=>x instanceof Uint8Array?x:new Uint8Array(x)
export function join(parts){
 const out=new Uint8Array(parts.reduce((n,v)=>n+u32(v.byteLength),0))
 let o=0
 for(const p of parts){out.set(bytes(p),o);o+=u32(p.byteLength)}
 return out
}
export function read(input){
 const b=bytes(input),v=new DataView(b.buffer,b.byteOffset,b.length)
 if(b.length<20||v.getUint32(0,true)!==0x46546c67||v.getUint32(4,true)!==2||v.getUint32(8,true)!==b.length)throw Error('Geçersiz GLB 2.0 başlığı veya eksik dosya.')
 const len=v.getUint32(12,true)
 if(v.getUint32(16,true)!==0x4e4f534a||20+len>b.length)throw Error('GLB açıklaması eksik.')
 const doc=JSON.parse(new TextDecoder().decode(b.subarray(20,20+len)))
 let bin=new Uint8Array()
 if(b.length>20+len){
  const n=v.getUint32(20+len,true)
  if(v.getUint32(24+len,true)!==0x004e4942||28+len+n>b.length)throw Error('GLB veri bloğu okunamadı.')
  bin=b.subarray(28+len,28+len+n)
 }
 return {doc,bin}
}
export function write({doc,bin}){
 const data=new TextEncoder().encode(JSON.stringify(doc))
 const pad=u32(data.length), n=u32(bin.byteLength)
 const out=new Uint8Array(28+pad+n),v=new DataView(out.buffer)
 const put=(pos,x)=>v.setUint32(pos,x,true)
 put(0,0x46546c67);put(4,2);put(8,out.length);put(12,pad);put(16,0x4e4f534a)
 out.fill(32,20,20+pad);out.set(data,20);put(20+pad,n);put(24+pad,0x004e4942);out.set(bin,28+pad)
 return out
}
export function validate({doc:d,bin}){
 if(!d.asset?.version?.startsWith('2.')||!d.meshes?.length||!d.nodes?.length||!d.scenes?.[d.scene??0])throw Error('Sahne ve geometri içeren glTF 2.0 bekleniyor.')
 if(d.buffers?.length!==1||d.buffers[0].uri||d.buffers[0].byteLength>bin.length||d.images?.some(i=>i.uri))throw Error('Yerel dosyalardan biri eksik. İlgili .bin ve dokuları birlikte seç.')
 if(d.nodes.length>20000||d.accessors?.some(a=>a.count>16000000))throw Error('Model sahne bütçesini aşıyor.')
 for(const v of d.bufferViews??[])if(v.buffer!==0||(v.byteOffset||0)<0||(v.byteOffset||0)+v.byteLength>bin.length)throw Error('Geometri veya doku verisi eksik.')
 const path=new Set(),seen=new Set()
 function walk(i){
  if(!d.nodes[i]||path.has(i)||path.size>256)throw Error('Hatalı sahne ağacı.')
  if(seen.has(i))return
  seen.add(i);path.add(i)
  for(const x of d.nodes[i].children||[])walk(x)
  path.delete(i)
 }
 for(const i of d.scenes[d.scene??0].nodes??[])walk(i)
 if(![...seen].some(i=>d.nodes[i].mesh!=null))throw Error('Etkin sahnede model bulunamadı.')
 return {doc:d,bin}
}
export async function embed(input,files){
 const get=async uri=>{
  if(/^data:/i.test(uri)){
   if(!uri.includes(';base64,'))throw Error('Yalnızca Base64 gömülü veri kabul edilir.')
   return Uint8Array.from(atob(uri.slice(uri.indexOf(',')+1)),c=>c.charCodeAt(0))
  }
  if(!uri||/^([a-z]+:|[\\/])/i.test(uri))throw Error('Harici ağ adresleri yüklenmez. Dosyaları yerel olarak seç.')
  const key=decodeURIComponent(uri).replaceAll('\\','/').split('/').pop()
  const f=files.get(key)
  if(!f)throw Error('Eksik dosya: '+key+' · Model ile birlikte seç.')
  return new Uint8Array(await f.arrayBuffer())
 }
 const {doc:d,bin}=input
 if(!d.buffers?.length)throw Error('Model tamponu bulunamadı.')
 const chunks=[],offsets=[]
 let end=0
 function add(b){if(end+b.length>192*1024**2)throw Error('Varlık başına sınır 192 MB.');chunks.push(b);end+=u32(b.length)}
 for(const b of d.buffers){
  offsets.push(end)
  const block=b.uri?await get(b.uri):bin
  if(!block||block.length<b.byteLength)throw Error('İkili veri eksik.')
  add(block)
 }
 const update=v=>{v.byteOffset=(v.byteOffset??0)+offsets[v.buffer];v.buffer=0}
 for(const v of d.bufferViews??[]){update(v);if(v.extensions?.EXT_meshopt_compression)update(v.extensions.EXT_meshopt_compression)}
 for(const img of d.images??[]){
  if(!img.uri)continue
  const b=await get(img.uri)
  const type=img.mimeType||(/^data:([^;]+);/.exec(img.uri)?.[1])||({'png':'image/png','webp':'image/webp','jpg':'image/jpeg','jpeg':'image/jpeg','ktx2':'image/ktx2'}[img.uri.split('.').pop().toLowerCase()])
  if(!['image/png','image/jpeg','image/webp','image/ktx2'].includes(type))throw Error('Desteklenmeyen doku.')
  d.bufferViews??=[];img.bufferView=d.bufferViews.push({buffer:0,byteOffset:end,byteLength:b.length})-1
  img.mimeType=type;delete img.uri;add(b)
 }
 d.buffers=[{byteLength:end}]
 return validate({doc:d,bin:join(chunks)})
}
const arrays=['bufferViews','accessors','samplers','images','textures','materials','meshes','cameras','skins','nodes','animations']
function remap(v,key,n){if(v&&v[key]!=null)v[key]+=n}
function mapAttrs(attrs,n){for(const key in attrs)attrs[key]+=n}
const supported=/^(KHR_materials_\w+|KHR_texture_\w+|KHR_mesh_quantization|KHR_draco_mesh_compression|KHR_lights_punctual|EXT_texture_webp|EXT_texture_avif|EXT_mesh_gpu_instancing|EXT_meshopt_compression|KHR_xmp_json_ld)$/
export function assembly(){
 const doc={asset:{version:'2.0',generator:'LUMİNA Studio'},scene:0,scenes:[{name:'LUMİNA',nodes:[]}],buffers:[{byteLength:0}]}
 const chunks=[],refs=new Map()
 for(const k of arrays)doc[k]=[]
 function add({doc:original,bin},id){
  const d=copy(original),o=Object.fromEntries(arrays.map(k=>[k,doc[k].length]))
  const unsupported=(d.extensionsUsed||[]).filter(k=>!supported.test(k)||k==='KHR_xmp_json_ld')
  if(unsupported.length)throw Error('Birleştirmede desteklenmeyen uzantı: '+unsupported.join(', ')+'. Özgün veriler .lumina projesinde saklanır.')
  if(!refs.has(id)){refs.set(id,doc.buffers[0].byteLength);doc.buffers[0].byteLength+=u32(bin.length);chunks.push(bin)}
  const off=refs.get(id)
  for(const k of ['extensionsUsed','extensionsRequired'])if(d[k]?.length)doc[k]=[...new Set([...(doc[k]||[]),...d[k]])]
  function appendExt(key,prop){
   const src=d.extensions?.[key]?.[prop]
   if(!src)return 0
   doc.extensions??={};doc.extensions[key]??={[prop]:[]}
   const list=doc.extensions[key][prop],first=list.length;list.push(...src);return first
  }
  const variant=appendExt('KHR_materials_variants','variants'),light=appendExt('KHR_lights_punctual','lights')
  for(const v of d.bufferViews??[]){
   v.byteOffset=(v.byteOffset||0)+off
   const meshopt=v.extensions?.EXT_meshopt_compression
   if(meshopt)meshopt.byteOffset=(meshopt.byteOffset||0)+off
  }
  for(const a of d.accessors??[])for(const v of [a,a.sparse?.indices,a.sparse?.values])remap(v,'bufferView',o.bufferViews)
  for(const i of d.images??[])remap(i,'bufferView',o.bufferViews)
  for(const t of d.textures??[]){remap(t,'sampler',o.samplers);for(const v of [t,...Object.values(t.extensions||{})])remap(v,'source',o.images)}
  const mapTex=m=>{for(const [k,v] of Object.entries(m))if(v&&typeof v==='object'&&k!=='extras'){if(/texture$/i.test(k))remap(v,'index',o.textures);else mapTex(v)}}
  for(const m of d.materials??[])mapTex(m)
  for(const mesh of d.meshes??[])for(const p of mesh.primitives){
   remap(p,'indices',o.accessors);remap(p,'material',o.materials)
   for(const a of [p.attributes,...(p.targets??[])])mapAttrs(a,o.accessors)
   remap(p.extensions?.KHR_draco_mesh_compression,'bufferView',o.bufferViews)
   for(const m of p.extensions?.KHR_materials_variants?.mappings??[]){m.material+=o.materials;m.variants=m.variants.map(i=>i+variant)}
  }
  for(const s of d.skins??[]){s.joints=s.joints.map(i=>i+o.nodes);remap(s,'skeleton',o.nodes);remap(s,'inverseBindMatrices',o.accessors)}
  for(const n of d.nodes){
   for(const k of ['mesh','skin','camera'])remap(n,k,o[k==='mesh'?'meshes':k+'s'])
   if(n.children)n.children=n.children.map(i=>i+o.nodes)
   remap(n.extensions?.KHR_lights_punctual,'light',light)
   mapAttrs(n.extensions?.EXT_mesh_gpu_instancing?.attributes,o.accessors)
  }
  for(const a of d.animations??[]){
   for(const c of a.channels)remap(c.target,'node',o.nodes)
   for(const s of a.samplers){s.input+=o.accessors;s.output+=o.accessors}
  }
  for(const k of arrays)if(d[k])doc[k].push(...d[k])
  return {...o,roots:d.scenes[d.scene??0].nodes.map(i=>i+o.nodes)}
 }
 return {doc,add,finish(){
  for(const k of arrays)if(!doc[k].length)delete doc[k]
  return validate({doc,bin:join(chunks)})
 }}
}
export function describe(d){
 let triangles=0,vertices=0
 for(const n of d.nodes){if(n.mesh==null)continue
  for(const p of d.meshes[n.mesh].primitives){
   const v=d.accessors[p.attributes.POSITION].count;vertices+=v
   const ct=p.indices==null?v:d.accessors[p.indices].count
   triangles+=p.mode==null||p.mode===4?Math.floor(ct/3):[5,6].includes(p.mode)?ct-2:0
  }
 }
 return {triangles,vertices,materials:d.materials?.length||0,images:d.images?.length||0,joints:d.skins?.reduce((n,s)=>n+s.joints.length,0)??0,clips:d.animations?.map((a,i)=>a.name||'Klip '+(i+1))||[],morphs:Math.max(0,...d.meshes.map(m=>m.primitives[0]?.targets?.length||0)),nodes:d.nodes.length}
}

