import {join} from './container.js'
import {Box3,Matrix4,Quaternion,Vector3} from 'three'
// Görüntüleyici ve GLB aynı zaman çizelgesini kullanır. Kaynak klipler korunur.
export function present(src,card){
 const {doc:d,bin}=src
 if(d.animations?.length)return src
 const scene=d.scenes[d.scene??0]
 const bounds=new Box3()
 function measure(id,parent){
  const node=d.nodes[id],mx=node.matrix?new Matrix4().fromArray(node.matrix):new Matrix4().compose(new Vector3(...(node.translation||[0,0,0])),new Quaternion(...(node.rotation||[0,0,0,1])),new Vector3(...(node.scale||[1,1,1])))
  mx.premultiply(parent)
  for(const p of d.meshes?.[node.mesh]?.primitives||[]){
   const a=d.accessors[p.attributes.POSITION]
   if(a.min&&a.max)bounds.union(new Box3(new Vector3(...a.min),new Vector3(...a.max)).applyMatrix4(mx))
  }
  for(const k of node.children||[])measure(k,mx)
 }
 for(const root of scene.nodes)measure(root,new Matrix4())
 const center=bounds.getCenter(new Vector3())
 const inner=d.nodes.push({children:scene.nodes,translation:center.clone().negate().toArray()})-1
 const node=d.nodes.push({name:'LuminaDisplay_'+card.key.replace(/[^a-z0-9]/gi,'_'),translation:center.toArray(),children:[inner]})-1
 scene.nodes=[node]
 const parts=[bin]
 let offset=(bin.byteLength+3)&~3
 function accessor(values,width){
  const arr=new Float32Array(values),bufferView=d.bufferViews.push({buffer:0,byteOffset:offset,byteLength:arr.byteLength})-1
  parts.push(new Uint8Array(arr.buffer));offset+=arr.byteLength
  return d.accessors.push({bufferView,componentType:5126,count:arr.length/width,type:width===1?'SCALAR':'VEC4',...(width===1?{min:[0],max:[arr.at(-1)]}:{})})-1
 }
 d.animations=[]
 function clip(name,times,angles,axis){
  const input=accessor(times,1),output=accessor(angles.flatMap(a=>new Quaternion().setFromAxisAngle(axis,a).toArray()),4)
  d.animations.push({name,samplers:[{input,output,interpolation:'LINEAR'}],channels:[{sampler:0,target:{node,path:'rotation'}}]})
 }
 const y=new Vector3(0,1,0)
 clip('Sahne dönüşü',[0,1.5,3,4.5,6],[0,Math.PI/2,Math.PI,1.5*Math.PI,Math.PI*2],y)
 clip('Sağ ve sol profil',[0,1.2,2.4,3.6,4.8],[0,.95,0,-.95,0],y)
 if((card.category==='Oyun silahı'&&card.family!=='Ordu donanımı'&&card.family!=='Roket ve bomba')||['tripo-65','tripo-117','tripo-140','tripo-148'].includes(card.key)){
  const shot=/rifle|pistol|gun|cannon|blaster|revolver|uzi|bullpup|117|tripo-21|shotgun|musket/i.test(card.key)
  clip(shot?'Geri tepme':'Savuruş',[0,.19,.3,.48,.9,1.5],shot?[0,0,.24,.06,0,0]:[0,.55,-.8,-.91,0,0],new Vector3(0,0,1))
 }
 d.buffers[0].byteLength=offset
 card.clips=d.animations.map(c=>c.name)
 return {doc:d,bin:join(parts)}
}
