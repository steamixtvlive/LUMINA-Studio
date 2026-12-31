import fs from 'node:fs'
import {assembly,join,read} from '../src/container.js'

// Hazır yol ve bahçe parçalarını parsel sınırında kes. UV ve renkleri kenar boyunca koru.
function crop({doc:d,bin}){
 const p=d.meshes[0].primitives[0]
 function data(i){
  const a=d.accessors[i],v=d.bufferViews[a.bufferView],n=Number(a.type.at(-1))||1
  const view=new (a.componentType===5126?Float32Array:Uint16Array)(bin.buffer,bin.byteOffset+(a.byteOffset||0)+(v.byteOffset||0),a.count*n)
  return {a,v,n,view}
 }
 const ids=data(p.indices).view
 const cols=Object.entries(p.attributes).map(([key,i])=>({key,...data(i),values:[]}))
 const vertex=i=>cols.flatMap(c=>Array.from(c.view.subarray(i*c.n,i*c.n+c.n)))
 function cut(points,axis,k,sgn){
  const result=[]
  for(let j=0;j<points.length;j++){
   const a=points[j],b=points[(j+1)%points.length],da=sgn*(a[axis]-k),db=sgn*(b[axis]-k)
   if(da>=0)result.push(a)
   if(da*db<0)result.push(a.map((x,i)=>x+(b[i]-x)*da/(da-db)))
  }
  return result
 }
 for(let j=0;j<ids.length;j+=3){
  let poly=[vertex(ids[j]),vertex(ids[j+1]),vertex(ids[j+2])]
  poly=cut(cut(cut(poly,0,-16.5,1),0,16.5,-1),2,-17.3,1)
  for(let n=1;n+1<poly.length;n++)for(const pt of [poly[0],poly[n],poly[n+1]]){
   let at=0
   for(const c of cols){
    const x=pt.slice(at,at+c.n);at+=c.n
    const k=c.key==='NORMAL'?Math.hypot(...x)||1:1
    c.values.push(...x.map(y=>y/k))
   }
  }
 }
 const blocks=[bin]
 let offset=Math.ceil(bin.length/4)*4
 for(const {a,v,n,values} of cols){
  const arr=Float32Array.from(values)
  v.byteOffset=offset;v.byteLength=arr.byteLength;offset+=arr.byteLength
  blocks.push(new Uint8Array(arr.buffer));a.count=arr.length/n
  if(a.min)for(let j=0;j<n;j++){
   let lo=Infinity,hi=-Infinity
   for(let i=j;i<arr.length;i+=n){lo=Math.min(lo,arr[i]);hi=Math.max(hi,arr[i])}
   a.min[j]=lo;a.max[j]=hi
  }
 }
 delete p.indices
 const buffer=join(blocks)
 d.buffers[0].byteLength=buffer.length
 return {doc:d,bin:buffer}
}
export function withYard(home){
 const pack=assembly()
 const add=(b,id)=>pack.doc.scenes[0].nodes.push(...pack.add(b,id).roots)
 add(home,'house')
 for(const k of ['lawn','street_asphalt','street_centre_line','gutter_near','gutter_far','kerb_near_w','kerb_near_e','kerb_far','sidewalk']){
  const src=read(fs.readFileSync('../tmp/yard-'+k+'.glb'))
  add(crop(src),k)
 }
 pack.doc.asset.copyright='1955 Suburban House by cfahlgren1 (CC0), yard and street cropped for LUMINA'
 const result=pack.finish(),d=result.doc
 const trees={'tree_mid_b.001':[-14.4,0,-1.2],'tree_mid_c.001':[13.5,0,4.8],'tree_mid_c.005':[-5.5,0,-14.6]}
 for(const n of d.nodes)if(trees[n.name])n.translation=trees[n.name]
 // Kapı kanadını ve kolunu ortak menteşe etrafında kaynak açık pozuna kadar oynat.
 const door=d.nodes.flatMap((n,j)=>/^door_D_front_leaf(_hw)?$/.test(n.name)?[j]:[])
 const opened=d.nodes[door[0]].rotation,closed=[0,0,0,1]
 for(const j of door)d.nodes[j].rotation=closed
 function track(values,type,bounds={}){
  const data=new Uint8Array(Float32Array.from(values).buffer)
  const offset=Math.ceil(result.bin.length/4)*4
  result.bin=join([result.bin,data])
  d.buffers[0].byteLength=result.bin.length
  const bufferView=d.bufferViews.push({buffer:0,byteOffset:offset,byteLength:data.length})-1
  return d.accessors.push({componentType:5126,bufferView,type,count:5,...bounds})-1
 }
 const input=track([0,1.2,2.6,3.8,4.5],'SCALAR',{min:[0],max:[4.5]})
 const output=track([...closed,...opened,...opened,...closed,...closed],'VEC4')
 d.animations=[{name:'Kapıyı aç',samplers:[{input,output,interpolation:'LINEAR'}],channels:door.map(node=>({sampler:0,target:{node,path:'rotation'}}))}]
 return result
}
