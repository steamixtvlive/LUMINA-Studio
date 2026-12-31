// Hazır iskeletin bekleme hareketinden türetilen kısa oyun pozu. Model dosyasını değiştirmez.
import {Quaternion,Vector3} from 'three'
import {dispose,make,sample} from './model.js'
import {entry} from './state'
const vec=(x=0,y=0,z=0)=>new Vector3(x,y,z)
const world=n=>n.getWorldPosition(vec())
function rotate(bone,end,target){
 const v=world(end).sub(world(bone)).normalize()
 const q=new Quaternion().setFromUnitVectors(v,target.normalize())
 const parent=bone.parent.getWorldQuaternion(new Quaternion())
 bone.quaternion.premultiply(parent.clone().invert().multiply(q).multiply(parent))
 bone.updateMatrixWorld(true)
}
export async function pose(stage,i,mode){
 const o=stage.records.get(i.id)
 endPose(stage)
 o.playing=false;i.time=0;i.clip=0;sample(o,i,0)
 if(!mode)return
 const bone=k=>[...o.nodes.values()].find(v=>v.name.endsWith('Right'+k))
 const arm=bone('Arm'),elbow=bone('ForeArm'),wrist=bone('Hand'),tip=bone('HandMiddle1')
 if(!arm||!elbow||!wrist||!tip)throw Error('Bu hareket için kol bağlantıları eksik.')
 const prop=await make(entry('ph_service_pistol','Oyun aksesuarı'),stage.renderer)
 prop.parts.forEach(p=>p.object.visible=/_a$/.test(p.nodeName))
 const orientation=o.group.getWorldQuaternion(new Quaternion())
 const originals=[]
 wrist.traverse(n=>{if(n.isBone)originals.push([n,n.quaternion.clone()])})
 for(const n of [arm,elbow])originals.push([n,n.quaternion.clone()])
 let start=performance.now(),raf
 function animate(t){
  const pulse=mode==='shoot'?Math.pow(Math.max(0,Math.cos((t-start)/145)),8):0
  for(const [n,q] of originals)n.quaternion.copy(q)
  arm.updateWorldMatrix(true,true)
  rotate(arm,elbow,vec(-.08,-.26,1).applyQuaternion(orientation))
  rotate(elbow,wrist,vec(.08,.14+pulse*.21,1).applyQuaternion(orientation))
  rotate(wrist,tip,vec(.04,.05+pulse*.14,1).applyQuaternion(orientation))
  for(const n of ['Middle','Ring','Pinky','Index']){
   for(let k=1;k<4;k++){const finger=bone('Hand'+n+k);if(finger)finger.rotateZ((n==='Index'?.16:.54))}
  }
  const rot=new Quaternion().setFromAxisAngle(vec(0,1,0),-Math.PI/2)
  const angle=new Quaternion().setFromAxisAngle(vec(1,0,0),-pulse*.16)
  prop.group.quaternion.copy(orientation).multiply(angle).multiply(rot)
  prop.group.position.copy(world(tip)).add(vec(.016,.012,0).applyQuaternion(orientation))
  stage.dirty=true
  raf=requestAnimationFrame(animate)
 }
 stage.scene.add(prop.group)
 stage.gamePreview=()=>{cancelAnimationFrame(raf);prop.group.removeFromParent();dispose(prop.group);for(const [n,q] of originals)n.quaternion.copy(q);stage.dirty=true}
 animate(start)
}
export function endPose(stage){
 stage.gamePreview?.();stage.gamePreview=null
}
