export type Vec3=[number,number,number]
export type Surface={color?:string,roughness?:number,metalness?:number,opacity?:number}
export interface Style{variant?:number; suit?:string; coat?:boolean; hair?:string; morph:Record<string,number>; mats:Record<number,Surface>}
export interface Entry{
 id:string; asset:string;name:string;parent:string;anchor:number;visible:boolean;locked:boolean;
 pos:Vec3;rot:Vec3;scale:Vec3;offset:Vec3;style:Style;clip:number;time:number;speed:number;loop:boolean;dynamic:boolean
}
export const uid=()=>crypto.randomUUID() as string
export function entry(asset:string,name:string):Entry{
 return {id:uid(),asset,name,parent:'',anchor:-1,visible:true,locked:false,pos:[0,0,0],rot:[0,0,0],scale:[1,1,1],offset:[0,0,0],style:{morph:{},mats:{}},clip:asset==='Ada'?1:0,time:0,speed:1,loop:true,dynamic:false}
}
export function blank(){
 return {version:1,title:'Yeni sahne',items:[] as Entry[],selected:[] as string[],camera:null as null|{position:Vec3,target:Vec3,ortho:boolean,zoom:number},options:{
  light:2.6,env:1.2,bg:'#242930',grid:true,shadow:true,wire:false,snap:false,quality:1.4,fx:'',wind:0,density:330,gravity:9.81,exposure:1
 }}
}
export type Project=ReturnType<typeof blank>
export function branch(p:Project,id:string):Entry[]{
 return p.items.filter(x=>x.parent===id).flatMap(x=>[x,...branch(p,x.id)])
}
export function top(p:Project,ids:string[]){
 const descendants=new Set(ids.flatMap(id=>branch(p,id)).map(x=>x.id))
 return p.items.filter(x=>ids.includes(x.id)&&!descendants.has(x.id))
}
export function verify(p:Project){
 if(p?.version!==1||!Array.isArray(p.items)||p.items.length>120||typeof p.title!=='string'||!Array.isArray(p.selected)||!p.options)throw Error('Proje biçimi geçersiz.')
 const vector=(v:Vec3)=>Array.isArray(v)&&v.length===3&&v.every(x=>Number.isFinite(x)&&Math.abs(x)<1e7)
 const ids=new Map(p.items.map(i=>[i.id,i]))
 if(ids.size!==p.items.length||p.selected.some(i=>!ids.has(i)))throw Error('Nesne kimlikleri geçersiz.')
 if(p.camera&&(!vector(p.camera.position)||!vector(p.camera.target)||!(p.camera.zoom>0)))throw Error('Kamera verisi bozuk.')
 if(!/^#[0-9a-f]{6}$/i.test(p.options.bg)||!Number.isFinite(p.options.density)||p.options.density<0||p.options.density>1200)throw Error('Ortam ayarları geçersiz.')
 for(const i of p.items){
  if(!/^[a-zA-Z0-9_-]{1,96}$/.test(i.id)||typeof i.name!=='string'||!i.style?.mats||!i.style.morph||![i.pos,i.rot,i.scale,i.offset].every(vector)||!i.scale.every(x=>x>0))throw Error('Nesne verisi geçersiz.')
  const seen=new Set([i.id])
  let n=i
  while(n.parent){
   const up=ids.get(n.parent)
   if(!up||seen.has(up.id))throw Error('Geçersiz bağlantı veya döngüsel grup.')
   seen.add(up.id);n=up
  }
 }
 return p
}

