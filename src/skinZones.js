// Renk dokusundaki adaların model üzerindeki yüksekliğini UV üzerinden bulur.
export function skinZones({doc,bin},item,width,height){
 const prim=doc.meshes?.[0]?.primitives?.[0]
 if(!prim||!item.asset?.startsWith('mint-'))return null
 const attrs=prim.attributes,p=doc.accessors[attrs.POSITION],uv=doc.accessors[attrs.TEXCOORD_0]
 if(!uv||!p?.max||!p?.min||p.componentType!==5126||uv.componentType!==5126||prim.indices==null)return null
 const read=(a,w)=>{
  const v=doc.bufferViews[a.bufferView],T={5121:Uint8Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array}[a.componentType]
  if(v.byteStride&&v.byteStride!==T.BYTES_PER_ELEMENT*w)return null
  return new T(bin.buffer,bin.byteOffset+(v.byteOffset||0)+(a.byteOffset||0),a.count*w)
 }
 const xyz=read(p,3),st=read(uv,2),ids=read(doc.accessors[prim.indices],1)
 if(!xyz||!st||!ids)return null
 const strict=item.asset==='mint-cyberpunk-man-character'
 const map=document.createElement('canvas')
 map.width=width;map.height=height
 const ctx=map.getContext('2d',{willReadFrequently:true})
 ctx.fillStyle=ctx.strokeStyle='#fff';ctx.lineWidth=4;ctx.lineJoin='round';ctx.beginPath()
 const mid=(p.max[0]+p.min[0])*.5
 for(let j=0;j<ids.length;j+=3){
  const a=ids[j],b=ids[j+1],c=ids[j+2]
  const ny=((xyz[a*3+1]+xyz[b*3+1]+xyz[c*3+1])/3-p.min[1])/(p.max[1]-p.min[1])
  const nx=Math.abs((xyz[a*3]+xyz[b*3]+xyz[c*3])/3-mid)/(p.max[0]-p.min[0])
  if(strict?!(ny>.853&&nx<.142||ny>.37&&ny<.54&&nx>.165):!(ny>.78&&nx<.19||ny<.49||nx>.18||ny>.51&&ny<.62))continue
  ctx.moveTo(st[a*2]*width,st[a*2+1]*height)
  ctx.lineTo(st[b*2]*width,st[b*2+1]*height)
  ctx.lineTo(st[c*2]*width,st[c*2+1]*height)
  ctx.closePath()
 }
 ctx.fill();ctx.stroke()
 return ctx.getImageData(0,0,width,height).data
}