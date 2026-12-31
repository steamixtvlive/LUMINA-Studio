import {assembly,read,validate} from './container.js'
import {Vector3,Quaternion,Box3} from 'three'
let bundle
export async function addCuts(base){
 const head=base.doc.nodes.find(n=>/Head$/.test(n.name))
 if(!head)return base
 try{
  bundle??=fetch('/models/StudioCuts.glb').then(async r=>validate(read(await r.arrayBuffer())))
  const cuts=await bundle,pack=assembly(),person=pack.add(base,'base')
  pack.doc.scenes[0].nodes=person.roots
  const hair=pack.add(cuts,'hair')
  const anchor=pack.doc.nodes[base.doc.nodes.indexOf(head)]
  anchor.children=[...(anchor.children||[]),...hair.roots]
  pack.doc.asset.copyright=[base.doc.asset.copyright,cuts.doc.asset.copyright].filter(Boolean).join(' | ')
  return pack.finish()
 }catch{bundle=undefined;return base}
}
// Baş kemiğine göre bir kere hizala. Sonraki her karede saç aynı eklemi izler.
export function fitCuts(o){
 const all=[...o.nodes.values()]
 const eyes=all.filter(n=>/(Left|Right)Eye$/i.test(n.name)),head=all.find(n=>/Head$/i.test(n.name))
 if(!head||eyes.length!==2)return
 const [l,r]=eyes.map(n=>n.getWorldPosition(new Vector3()))
 const size=Math.min(1.15,Math.max(.95,l.distanceTo(r)/.061))
 const center=l.lerp(r,.5).add(new Vector3(0,-.002,-.073*size))
 const face=o.parts.find(p=>p.nodeName==='Body')
 if(face){const top=new Box3().setFromObject(face.object,true).max.y;center.y=Math.max(center.y+.013,top-.098*size)}
 center.z-=.008*size
 const rot=head.getWorldQuaternion(new Quaternion()).invert()
 const female=o.doc.materials.some(m=>/^f\d+_head$/.test(m.name))
 for(const [id,n] of o.nodes){
  const a=o.doc.nodes[id]
  if(!a.name?.startsWith('Hair_'))continue
  const w=female?1.075:1.14
  n.scale.set(size*w,size*1.08,size*1.12)
  n.quaternion.copy(rot)
  n.position.copy(head.worldToLocal(center.clone())).sub(new Vector3(0,1.553,.047).multiply(n.scale).applyQuaternion(rot))
  a.translation=n.position.toArray();a.scale=n.scale.toArray();a.rotation=n.quaternion.toArray()
 }
 o.group.updateMatrixWorld(true)
}