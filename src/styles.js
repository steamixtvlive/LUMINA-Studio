// Aynı profil hem gerçek zamanlı saç ağına hem de indirilen GLB'ye uygulanır.
import {BufferGeometry,BufferAttribute} from 'three'
const cuts=['Doğal','Hacimli','Sola taralı','Dalgalı','Kısa','Sağa taralı','Kabarık']
const shapes=['bob01','ponytail01','afro01','bob02','braid01','long01','short02','short04']
const titles=['Bob','At kuyruğu','Afro','Fransız bob','Örgü','Uzun','Katlı','Kısa']
export const hairOptions=cuts.flatMap((title,k)=>shapes.map((name,j)=>['Hair_'+name+'~'+k,titles[j]+' · '+title,'/looks/h'+(k*8+j)+'.webp']))
const outfits=[]
for(const [top,name] of Object.entries({tshirt:'Tişört',shirt:'Gömlek',hoodie:'Kapüşonlu',jacket:'Ceket',dress:'Elbise',trenchcoat:'Trençkot'})){
 for(const [bottom,label] of ['dress','trenchcoat'].includes(top)?[['','']]:[['jeans','kot'],['skirt','etek'],['shorts','şort']]){
  for(const foot of ['shoes','boots']){
   const id=[top,bottom,foot].filter(Boolean).join('+')
   outfits.push([id,[name,label,foot==='boots'?'bot':'spor'].filter(Boolean).join(' · ')])
  }
 }
}
export const outfitOptions=[['Gün','#ffffff','#ffffff'],['Gece','#9a97c9','#625990'],['Kum','#edaf83','#c4a38f'],['Orman','#76af99','#8b9894']].flatMap(([label,fabric,pants],k)=>outfits.map(([id,title],j)=>[id+'~'+k,title+' · '+label,'/looks/c'+(k*28+j)+'.webp',fabric,pants]))
export function chooseStyle(item,code,action,set){
 const [id,v]=code.split('~')
 if(action==='cut'){if(id==='original'){delete item.style.hair;delete item.style.cut;set('hairColor','#ffffff');return}item.style.hair=id;item.style.cut=Number(v)||0;set('hairColor',['#ffffff','#955a45','#efd3aa','#73393d','#473938','#9b775f','#e4a565'][item.style.cut]);return}
 item.style.outfit=id;item.style.palette=Number(v)||0
 const opt=outfitOptions.find(a=>a[0]===code)
 if(opt){set('fabric',opt[3]);set('pants',opt[4])}
}
const original=new WeakMap()
function sculpt(src,dest,k){
 dest.set(src)
 if(!k)return
 const clamp=x=>Math.max(0,Math.min(1,x))
 for(let n=0;n<src.length;n+=3){
  const x=src[n],y=src[n+1],z=src[n+2]-.044
  const tip=clamp((1.575-y)/.14),top=clamp((y-1.58)/.1),side=clamp((Math.abs(x)-.035)/.06)
  if(k===1||k===6){
   const scale=k===1?.16:.31
   dest[n]+=x*scale*(.38+side*.5+tip*.3)
   dest[n+1]+=top*scale*.11
   dest[n+2]+=z*scale*(z<0?.76:.25)
  }else if(k===2||k===5){
   const s=k===2?-1:1
   dest[n]+=s*(.014*top*top+.016*tip*tip)
   dest[n+1]+=s*x*(top*.18+tip*.30)+.012*top
   dest[n+2]+=Math.min(0,z)*.1*tip
  }else if(k===3){
   dest[n]+=Math.sin(y*56+z*8)*.011*tip+.006*Math.sin(y*51)*top
   dest[n+2]+=Math.sin(y*49+x*19)*.008*tip
   dest[n+1]+=.009*top
  }else if(k===4){
   dest[n+1]+=Math.max(0,1.56-y)*.36
   dest[n+2]+=Math.min(0,z)*.16*tip
  }
 }
}
export function styleMesh(geo,cut=0){
 let base=original.get(geo)
 if(!base&&!cut)return
 if(!base){base={p:geo.attributes.position.array.slice(),n:geo.attributes.normal.array.slice()};original.set(geo,base)}
 if(base.k===cut)return
 base.k=cut
 sculpt(base.p,geo.attributes.position.array,cut)
 geo.attributes.position.needsUpdate=true
 if(cut)geo.computeVertexNormals()
 else{geo.attributes.normal.array.set(base.n);geo.attributes.normal.needsUpdate=true}
 geo.computeBoundingBox();geo.computeBoundingSphere()
}
export function styleBinary(d,source,style){
 const bin=new Uint8Array(source).slice()
 const attr=id=>{
  const a=d.accessors[id],view=d.bufferViews[a.bufferView]
  const Typed={5121:Uint8Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array}[a.componentType]
  return new BufferAttribute(new Typed(bin.buffer,(view.byteOffset||0)+(a.byteOffset||0),a.count*(a.type==='SCALAR'?1:3)),a.type==='SCALAR'?1:3)
 }
 for(const node of d.nodes.filter(n=>n.name===style.hair&&n.mesh!=null)){
  for(const primitive of d.meshes[node.mesh].primitives){
   const {POSITION,NORMAL}=primitive.attributes
   const geo=new BufferGeometry().setAttribute('position',attr(POSITION)).setAttribute('normal',attr(NORMAL))
   if(primitive.indices!=null)geo.setIndex(attr(primitive.indices))
   styleMesh(geo,style.cut)
   d.accessors[POSITION].min=geo.boundingBox.min.toArray()
   d.accessors[POSITION].max=geo.boundingBox.max.toArray()
   geo.dispose()
  }
 }
 return bin
}