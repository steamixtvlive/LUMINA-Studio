import {Group} from 'three'
const settings={
 grove:[[.81,0,.95,.73],[-.82,-.25,-.91,1.07]],
 forest:[[1,.13,.86,.83],[-.94,.28,-.55,.73],[.4,-.89,2.1,1.22],[-.54,-1.15,1.7,.84],[-1.44,-.79,1.1,1.04],[1.58,-.98,.62,.96]],
 row:[[-1.14,0,0,1],[1.14,0,0,1]],
 display:[[-1.13,-.38,.45,1],[1.13,-.38,-.45,1]]
}
export function repeatModel(o,i,id){
 const base=o.doc.nodes[o.doc.scenes[o.doc.scene||0].nodes[0]]
 if(!base?.name?.startsWith('LuminaDisplay_'))throw Error('Bu modelde dizilim kullanılamıyor.')
 const root=o.nodes.get(base.children[0])
 if(!root)throw Error('Modelin merkez bilgisi eksik.')
 const size=Math.max(o.natural[0],o.natural[2])
 i.style.layout=id
 i.style.copies=(settings[id]||[]).map(([x,z,angle,s])=>({x:x*size,z:z*size,y:(s-1)*o.pivot[1],angle,s}))
}
export function layoutPreview(o,i){
 if(!o.content||o.layout===i.style.layout)return
 o.layout=i.style.layout
 for(const copy of o.replicas||[])copy.removeFromParent()
 o.replicas=[]
 if(!i.style.copies?.length)return
 const base=o.doc.nodes[o.doc.scenes[o.doc.scene||0].nodes[0]]
 const group=o.nodes.get(base.children[0])
 for(const {x,z,y,angle,s} of i.style.copies){
  const holder=new Group()
  holder.position.set(x,y,z);holder.rotation.y=angle;holder.scale.setScalar(s)
  for(const child of group.children.filter(c=>!o.replicas.includes(c)))holder.add(child.clone(true))
  group.add(holder);o.replicas.push(holder)
 }
}
export function layoutExport(doc,i){
 if(!i.style.copies?.length)return
 const display=doc.nodes[doc.scenes[doc.scene||0].nodes[0]],root=doc.nodes[display.children[0]]
 const original=[...root.children]
 function duplicate(id){
  const n=structuredClone(doc.nodes[id])
  if(n.children)n.children=n.children.map(duplicate)
  return doc.nodes.push(n)-1
 }
 for(const {x,y,z,s,angle} of i.style.copies){
  root.children.push(doc.nodes.push({children:original.map(duplicate),translation:[x,y,z],rotation:[0,Math.sin(angle/2),0,Math.cos(angle/2)],scale:[s,s,s]})-1)
 }
}