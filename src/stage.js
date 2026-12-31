import * as T from 'three'
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {TransformControls} from 'three/addons/controls/TransformControls.js'
import {make,apply,sample,dimensions,dispose,deg} from './model.js'
import {clearCache} from './files.js'
import {top} from './state'
import {World,Body,Box,Plane,Vec3,SAPBroadphase} from 'cannon-es'

const directions={front:[0,0,1],back:[0,0,-1],left:[-1,0,0],right:[1,0,0],up:[0,1,.0001],down:[0,-1,.0001],persp:[.68,.38,1]}
export const v3=arr=>new T.Vector3(...arr)
function readObject(group,item){
 item.pos=group.position.toArray()
 item.rot=group.rotation.toArray().slice(0,3).map(n=>n/deg)
 item.scale=group.scale.toArray().map(s=>Math.max(.001,s))
}
export class Stage{
 constructor(host,callbacks){
  const r=this.renderer=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true})
  this.host=host;this.cb=callbacks;host.prepend(r.domElement);r.domElement.className='viewport'
  r.toneMapping=T.NeutralToneMapping;r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap
  const scene=this.scene=new T.Scene(),pm=new T.PMREMGenerator(r),studio=new RoomEnvironment()
  this.env=pm.fromScene(studio,.04);studio.dispose();pm.dispose()
  scene.environment=this.env.texture
  const hemi=new T.HemisphereLight(0xe7f4ff,0xdfd7ca,.65),key=this.key=new T.DirectionalLight(0xfff7ed,2.5)
  key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.normalBias=.003;key.shadow.bias=-.0003
  const rim=new T.DirectionalLight(0xb6eaff,1.2);rim.position.set(-3,2,-4)
  const floor=this.floor=new T.Mesh(new T.PlaneGeometry(400,400),new T.ShadowMaterial({opacity:.36}))
  floor.rotateX(-Math.PI/2);floor.position.y=-.004;floor.receiveShadow=true
  const grid=this.grid=new T.GridHelper(100,200,0x94a9ae,0x68737d)
  grid.material.opacity=.22;grid.material.transparent=true;grid.material.depthWrite=false
  this.root=new T.Group()
  scene.add(hemi,key,key.target,rim,floor,grid,this.root)
  const rain=new T.BufferGeometry(),a=Array.from({length:1200*3},()=>Math.random()*14-7)
  rain.setAttribute('position',new T.Float32BufferAttribute(a,3))
  this.rain=new T.Points(rain,new T.PointsMaterial({size:.03,opacity:.7,transparent:true}))
  this.rain.frustumCulled=false;scene.add(this.rain)
  this.records=new Map()
  this.pivot=new T.Group();scene.add(this.pivot)
  this.camera=new T.PerspectiveCamera(36,1,.01,1500)
  this.camera.position.set(3,2,5)
  this.gizmo=new TransformControls(this.camera,r.domElement)
  this.gizmo.setSize(.77)
  scene.add(this.gizmo.getHelper())
  this.gizmo.addEventListener('dragging-changed',e=>{
   this.orbit.enabled=!e.value
   if(e.value){
    this.cb.before()
    this.pivot.updateMatrixWorld()
    const inv=this.pivot.matrixWorld.clone().invert()
    this.drag=top(this.state,this.state.selected).filter(i=>!i.locked).map(i=>{
     const g=this.records.get(i.id).group
     g.updateWorldMatrix(true,false)
     return {i,g,m:inv.clone().multiply(g.matrixWorld)}
    })
   }else if(this.drag){
    this.drag=null;this.cb.done()
   }
  })
  this.gizmo.addEventListener('objectChange',()=>{
   this.pivot.updateMatrixWorld()
   for(const {g,i,m} of this.drag||[]){
    const t=g.parent.matrixWorld.clone().invert().multiply(this.pivot.matrixWorld).multiply(m)
    t.decompose(g.position,g.quaternion,g.scale)
    g.scale.max(new T.Vector3(.001,.001,.001));readObject(g,i)
   }
   this.dirty=true;this.cb.transform()
  })
  this.gizmo.addEventListener('change',()=>this.dirty=true)
  this.useCamera(false)
  this.mode='select'
  const ro=new ResizeObserver(()=>this.resize());ro.observe(host)
  r.domElement.addEventListener('pointerdown',e=>{this.start=[e.clientX,e.clientY,this.gizmo.axis]})
  r.domElement.addEventListener('pointerup',e=>{
   if(e.button!==0||!this.start||this.start[2]||this.drag||this.world||Math.hypot(this.start[0]-e.clientX,this.start[1]-e.clientY)>4)return
   const rect=r.domElement.getBoundingClientRect(),ray=new T.Raycaster()
   ray.setFromCamera({x:2*(e.clientX-rect.left)/rect.width-1,y:1-2*(e.clientY-rect.top)/rect.height},this.camera)
   const hit=ray.intersectObject(this.root,true).find(x=>{
    for(let o=x.object;o;o=o.parent)if(!o.visible)return false
    return true
   })
   let n=hit?.object
   while(n&&!n.luminaId)n=n.parent
   this.cb.pick(n?.luminaId,e.shiftKey||e.ctrlKey)
  })
  r.domElement.ondblclick=()=>this.frame()
  this.dirty=true;this.last=performance.now()
  this.loop=this.loop.bind(this);requestAnimationFrame(this.loop)
 }
 useCamera(ortho){
  const prev=this.camera,pos=prev.position.clone(),target=this.orbit?.target.clone()||new T.Vector3()
  this.orbit?.dispose()
  this.camera=ortho?new T.OrthographicCamera(-1,1,1,-1,.001,1500):new T.PerspectiveCamera(36,1,.005,1500)
  this.camera.position.copy(pos)
  this.gizmo.camera=this.camera
  const c=this.orbit=new OrbitControls(this.camera,this.renderer.domElement)
  c.target.copy(target);c.enableDamping=true;c.dampingFactor=.14;c.maxDistance=800
  c.addEventListener('change',()=>this.dirty=true)
  c.addEventListener('end',()=>this.cb.camera())
  this.resize();c.update()
 }
 resize(){
  const w=this.host.clientWidth||2,h=this.host.clientHeight||2,aspect=w/h,c=this.camera
  if(c.isOrthographicCamera){c.left=-aspect;c.right=aspect;c.top=1;c.bottom=-1}
  else c.aspect=aspect
  c.updateProjectionMatrix()
  this.renderer.setSize(w,h,false);this.dirty=true
 }
 snapshot(){return {position:this.camera.position.toArray(),target:this.orbit.target.toArray(),ortho:!!this.camera.isOrthographicCamera,zoom:this.camera.zoom,aspect:this.host.clientWidth/Math.max(1,this.host.clientHeight)}}
 restore(v){
  this.useCamera(v.ortho);this.camera.position.fromArray(v.position);this.camera.zoom=v.zoom
  this.orbit.target.fromArray(v.target)
  const ratio=this.host.clientWidth/Math.max(1,this.host.clientHeight)
  if(v.aspect>ratio*1.2&&ratio<1){
   const factor=Math.min(v.aspect,1.25)/ratio
   if(v.ortho)this.camera.zoom/=factor
   else this.camera.position.sub(this.orbit.target).multiplyScalar(factor).add(this.orbit.target)
  }
  this.camera.updateProjectionMatrix();this.orbit.update();this.lighting()
 }
 box(list){
  const box=new T.Box3()
  for(const i of list){
   const o=this.records.get(i.id)
   if(!o||!i.visible)continue
   o.group.updateWorldMatrix(true,false)
   o.group.updateMatrixWorld(true)
   box.expandByObject(o.group,true)
  }
  if(box.isEmpty())box.setFromCenterAndSize(new T.Vector3(0,.7,0),new T.Vector3(2,1.4,2))
  return box
 }
 lighting(){
  const b=this.box(this.state?.items.filter(x=>!x.parent)||[]),center=b.getCenter(new T.Vector3()),s=Math.max(1,b.getSize(new T.Vector3()).length())
  this.key.position.copy(center).add(new T.Vector3(1.4,2.4,1.6).multiplyScalar(s))
  this.key.target.position.copy(center)
  Object.assign(this.key.shadow.camera,{left:-s,right:s,top:s,bottom:-s,near:.01,far:s*8})
  this.key.shadow.camera.updateProjectionMatrix()
  this.key.shadow.normalBias=.0015*s;this.dirty=true
 }
 frame(dir='persp',all=false,fit=.78,head=false){
  if(!this.state)return
  const items=this.state.items.filter(i=>all||!this.state.selected.length?!i.parent:this.state.selected.includes(i.id))
  const b=this.box(items),center=b.getCenter(new T.Vector3()),size=b.getSize(new T.Vector3())
  if(head){
   const o=this.records.get(this.state.selected[0])
   const n=o&&[...o.nodes.values()].find(n=>/head$/i.test(n.name))
   if(n)n.getWorldPosition(center)
   else center.y=b.max.y-size.y*.085
   center.y+=size.y*.04;size.setScalar(size.y*.24)
  }
  const v=Array.isArray(dir)?dir:directions[dir]||directions.persp
  const cam=this.camera,axis=v3(v).normalize()
  const left=new T.Vector3().crossVectors(cam.up,axis).normalize(),up=new T.Vector3().crossVectors(axis,left)
  const dot=(a,s)=>Math.abs(a.x*s.x)+Math.abs(a.y*s.y)+Math.abs(a.z*s.z)
  const depth=dot(axis,size),span=Math.max(dot(left,size)*this.host.clientHeight/Math.max(1,this.host.clientWidth),dot(up,size),.01)
  const distance=span/(fit*2*Math.tan(18*deg))+depth*.27
  cam.near=Math.max(.0001,distance/1000);cam.far=Math.max(1500,distance*20)
  cam.zoom=cam.isOrthographicCamera?fit*2/span:1
  this.orbit.maxDistance=Math.max(800,distance*8)
  this.orbit.target.copy(center);cam.position.copy(center).addScaledVector(axis,distance)
  cam.updateProjectionMatrix();this.orbit.update();this.dirty=true
  this.cb.camera()
 }
 settings(){
  const opt=this.state.options
  this.scene.environmentIntensity=opt.env;this.key.intensity=opt.light
  this.grid.visible=opt.grid;this.floor.visible=opt.shadow;this.key.castShadow=opt.shadow
  this.host.style.setProperty('--stage',opt.bg)
  this.renderer.toneMappingExposure=opt.exposure
  const ratio=Math.min(Math.max(devicePixelRatio,this.host.clientWidth*this.host.clientHeight<1100000?1.35:1),opt.quality,2)
  if(this.renderer.getPixelRatio()!==ratio)this.renderer.setPixelRatio(ratio)
  this.gizmo.setTranslationSnap(opt.snap?.1:null);this.gizmo.setRotationSnap(opt.snap?15*deg:null);this.gizmo.setScaleSnap(opt.snap?.1:null)
  this.rain.visible=!!opt.fx
  this.rain.material.size=opt.fx==='snow'?.048:.022
  this.rain.material.color.set(opt.fx==='sparks'?0xff9e3d:opt.fx==='snow'?0xffffff:0x8ec9ff)
  this.rain.geometry.setDrawRange(0,Math.min(opt.density,1200));this.dirty=true
 }
 async sync(p){
  this.state=p
  const pending=[]
  try{
   for(const it of p.items){
    const prev=this.records.get(it.id)
    if(prev&&prev.asset===it.asset&&prev.variant===it.style.variant&&prev.complexion===it.style.complexion)continue
    const o=await make(it,this.renderer)
    o.group.luminaId=it.id;pending.push(o)
   }
  }catch(e){for(const o of pending)dispose(o.group);throw e}
  for(const o of this.records.values())o.group.removeFromParent()
  for(const [id,o] of this.records){
   if(!p.items.some(i=>i.id===id)||pending.some(n=>n.id===id)){
    o.mixer?.stopAllAction();dispose(o.group);this.records.delete(id)
   }
  }
  for(const o of pending)this.records.set(o.id,o)
  for(const it of p.items){
   const o=this.records.get(it.id),parent=this.records.get(it.parent)
   const to=it.anchor>=0?parent?.nodes.get(it.anchor):parent?.group||this.root
   if(!to)throw Error('Seçilen bağlantı noktası bulunamadı.')
   to.add(o.group);apply(o,it,p.options)
  }
  clearCache(p.items.map(i=>i.asset))
  this.settings();this.lighting();this.select()
 }
 select(){
  this.gizmo.detach();this.dirty=true
  const p=this.state
  if(!p||this.mode==='select'||this.world)return
  const items=top(p,p.selected).filter(i=>i.visible&&!i.locked)
  if(!items.length)return
  if(items.length===1)this.records.get(items[0].id).group.getWorldPosition(this.pivot.position)
  else this.box(items).getCenter(this.pivot.position)
  this.pivot.rotation.set(0,0,0);this.pivot.scale.set(1,1,1)
  this.pivot.updateMatrixWorld();this.gizmo.setMode(this.mode);this.gizmo.attach(this.pivot)
 }
 startPhysics(){
  const p=this.state
  const world=new World({gravity:new Vec3(0,-p.options.gravity,0),allowSleep:true})
  world.broadphase=new SAPBroadphase(world)
  const plane=new Body({mass:0,shape:new Plane()});plane.quaternion.setFromEuler(-Math.PI/2,0,0);world.addBody(plane)
  const bodies=[]
  for(const it of p.items.filter(x=>!x.parent&&x.visible)){
   const g=this.records.get(it.id).group
   const {size,center}=dimensions(g)
   const b=new Body({mass:it.dynamic?1:0,shape:new Box(new Vec3(...size.toArray().map(n=>Math.max(.002,n/2)))),position:new Vec3(...center.toArray())})
   world.addBody(b)
   if(it.dynamic)bodies.push({it,b,g,offset:g.position.clone().sub(center),initial:g.quaternion.clone()})
  }
  if(!bodies.length)throw Error('Önce bir ana nesneyi seçip dinamik gövdeyi aç.')
  this.bodies=bodies;this.world=world;this.select()
 }
 stopPhysics(keep){
  if(!this.world)return
  for(const {it,g} of this.bodies)if(keep)readObject(g,it);else apply(this.records.get(it.id),it,this.state.options)
  this.world=null;this.bodies=[];this.select()
 }
 loop(t){
  requestAnimationFrame(this.loop)
  if(!this.host.clientWidth||!this.state||document.hidden)return
  const dt=Math.min(.08,(t-this.last)/1000);this.last=t
  const opt=this.state.options
  if(this.world){
   this.world.step(1/60,dt,6)
   for(const {g,b,offset,initial} of this.bodies){
    const q=new T.Quaternion().copy(b.quaternion)
    g.position.copy(offset).applyQuaternion(q).add(b.position)
    g.quaternion.copy(q).multiply(initial)
   }
   this.dirty=true
  }
  if(this.rain.visible){
   const pos=this.rain.geometry.attributes.position
   this.rain.position.copy(this.orbit.target)
   for(let i=0;i<Math.min(opt.density,1200);i++){
    const y=pos.getY(i)+dt*(opt.fx==='snow'?-1:opt.fx==='sparks'?2:-8)
    pos.setY(i,y< -7?7:y>7?-7:y);pos.setX(i,((pos.getX(i)+dt*opt.wind+21)%14)-7)
   }
   pos.needsUpdate=true;this.dirty=true
  }
  for(const it of this.state.items){
   const o=this.records.get(it.id)
   if(!o?.playing)continue
   const len=o.clips[it.clip].duration
   it.time+=dt*it.speed
   if(it.time>=len){if(it.loop)it.time%=len;else{it.time=len;o.playing=false}}
   sample(o,it,it.time);this.cb.tick(it);this.dirty=true
  }
  this.orbit.update(dt)
  if(this.dirty)this.draw()
 }
 draw(){
  this.renderer.render(this.scene,this.camera);this.dirty=false
 }
}

