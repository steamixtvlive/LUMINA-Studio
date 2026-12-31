import {Vector3,Matrix3} from 'three'
const utf=new TextEncoder()
function bytes(...arr){
 const out=new Uint8Array(arr.reduce((sum,x)=>sum+x.length,0))
 let i=0;for(const a of arr){out.set(a,i);i+=a.length}
 return out
}
const u32=n=>new Uint8Array(new Uint32Array([n]).buffer)
const prop=x=>{
 if(typeof x==='string'){const str=utf.encode(x);return bytes(utf.encode('S'),u32(str.length),str)}
 if(typeof x==='number')return bytes(utf.encode('I'),u32(x))
 if(typeof x==='bigint')return bytes(utf.encode('L'),new Uint8Array(new BigInt64Array([x]).buffer))
 return bytes(utf.encode(x instanceof Int32Array?'i':'d'),u32(x.length),u32(0),u32(x.byteLength),new Uint8Array(x.buffer))
}
function fbx(positions,normals,uv){
 const n=(key,...props)=>[key,props,[]]
 const container=(key,props,...children)=>[key,props,children]
 const pack=(node,offset)=>{
  const [name,props,children]=node,data=bytes(...props.map(prop)),key=utf.encode(name)
  let end=offset+13+key.length+data.length
  const sub=[]
  for(const item of children){const bin=pack(item,end);sub.push(bin);end+=bin.length}
  if(children.length){sub.push(new Uint8Array(13));end+=13}
  return bytes(u32(end),u32(props.length),u32(data.length),Uint8Array.of(key.length),key,data,...sub)
 }
 const version=7400
 const start=bytes(utf.encode('Kaydara FBX Binary  \0\x1a\0'),u32(version))
 const indices=Int32Array.from({length:positions.length/3},(_,i)=>i%3===2?~i:i)
 const layer=(type,values,field)=>container('LayerElement'+type,[0],n('Version',101),n('Name',type),n('MappingInformationType','ByPolygonVertex'),n('ReferenceInformationType','Direct'),n(field,Float64Array.from(values)))
 const layerRef=t=>container('LayerElement',[],n('Type','LayerElement'+t),n('TypedIndex',0))
 const nodes=[
 container('FBXHeaderExtension',[],n('FBXHeaderVersion',1003),n('FBXVersion',version),n('Creator','LUMINA Studio')),
 container('GlobalSettings',[],n('Version',1000),container('Properties70',[],n('P','UpAxis','int','Integer','',1),n('P','UpAxisSign','int','Integer','',1),n('P','FrontAxis','int','Integer','',2),n('P','FrontAxisSign','int','Integer','',-1),n('P','CoordAxis','int','Integer','',0),n('P','CoordAxisSign','int','Integer','',1),n('P','UnitScaleFactor','double','Number','',1))),
 container('Definitions',[],n('Version',100),n('Count',2),container('ObjectType',['Geometry'],n('Count',1)),container('ObjectType',['Model'],n('Count',1))),
 container('Objects',[],
 container('Geometry',[1001n,'Model\0\x01Geometry','Mesh'],n('GeometryVersion',124),n('Vertices',Float64Array.from(positions,v=>v*100)),n('PolygonVertexIndex',indices),layer('Normal',normals,'Normals'),layer('UV',uv,'UV'),container('Layer',[0],n('Version',100),layerRef('Normal'),layerRef('UV'))),
 container('Model',[1002n,'Model\0\x01Model','Mesh'],n('Version',232),container('Properties70',[]),n('Culling','CullingOff'))),
 container('Connections',[],n('C','OO',1001n,1002n),n('C','OO',1002n,0n))]
 const chunks=[start];let offset=start.length
 for(const node of nodes){const x=pack(node,offset);chunks.push(x);offset+=x.length}
 const magic=Uint8Array.from([0xfa,0xbc,0xab,0x09,0xd0,0xc8,0xd4,0x66,0xb1,0x76,0xfb,0x83,0x1c,0xf7,0x26,0x7e])
 return new Blob([...chunks,new Uint8Array(13),new Uint8Array(16),new Uint8Array(16-(offset+29)%16),u32(version),new Uint8Array(120),magic],{type:'application/octet-stream'})
}
export function meshExport(root,format){
 const positions=[],normals=[],uv=[],v=new Vector3(),normal=new Vector3()
 root.updateWorldMatrix(true,false);root.updateMatrixWorld(true)
 root.traverseVisible(m=>{
  if(!m.isMesh)return
  if(m.isInstancedMesh)throw Error('Çoklu örnek içeren dosyalar için GLB kullan.')
  const {index,attributes:a}=m.geometry
  const norm=new Matrix3().getNormalMatrix(m.matrixWorld)
  m.skeleton?.update()
  if(positions.length+3*(index?.count||a.position.count)>9500000)throw Error('Bu sahne için GLB kullan.')
  for(let j=0;j<(index?.count||a.position.count);j++){
   const k=index?index.getX(j):j
   m.getVertexPosition(k,v).applyMatrix4(m.matrixWorld)
   positions.push(v.x,v.y,v.z)
   if(a.normal){normal.fromBufferAttribute(a.normal,k).applyNormalMatrix(norm);normals.push(normal.x,normal.y,normal.z)}
   else normals.push(0,1,0)
   uv.push(a.uv?.getX(k)??0,1-(a.uv?.getY(k)??0))
  }
 })
 if(!positions.length)throw Error('Görünür model yok.')
 if(format==='fbx')return fbx(positions,normals,uv)
 if(format==='stl'){
  const view=new DataView(new ArrayBuffer(84+positions.length/9*50));view.setUint32(80,positions.length/9,true)
  let off=84
  const put=n=>{view.setFloat32(off,n,true);off+=4}
  const a=new Vector3(),c=new Vector3()
  for(let k=0;k<positions.length;k+=9){
   a.fromArray(positions,k)
   normal.fromArray(positions,k+3).sub(a).cross(c.fromArray(positions,k+6).sub(a)).normalize()
   put(normal.x);put(normal.y);put(normal.z)
   for(let n=0;n<9;n++)put(positions[k+n]*1000)
   off+=2
  }
  return new Blob([view.buffer],{type:'model/stl'})
 }
 const parts=['# LUMINA Studio\no Lumina\n']
 let block=''
 for(let j=0;j<positions.length/3;j++){
  block+='v '+positions.slice(j*3,j*3+3).join(' ')+'\nvt '+uv.slice(j*2,j*2+2).join(' ')+'\nvn '+normals.slice(j*3,j*3+3).join(' ')+'\n'
  if(j%3===2)block+='f '+[j-1,j,j+1].map(n=>n+'/'+n+'/'+n).join(' ')+'\n'
  if(j%6000===5999){parts.push(block);block=''}
 }
 return new Blob([...parts,block],{type:'text/plain'})
}

