import {read,write,describe,validate} from '../src/container.js'
import fs from 'node:fs'
import {validateBytes} from 'gltf-validator'
import {withYard} from './yard.mjs'
const src=withYard(validate(read(fs.readFileSync(process.argv[2]||'../tmp/suburban.glb'))))
const d=src.doc
// Kaynağın bazı tepe renkleri glTF'nin 0..1 aralığını aşıyor. Sadece o renk bileşenlerini düzelt.
for(const k of new Set(d.meshes.flatMap(m=>m.primitives.map(p=>p.attributes.COLOR_0)))){
 if(k==null)continue
 const a=d.accessors[k],b=d.bufferViews[a.bufferView],n=a.type==='VEC3'?3:4
 if(a.componentType!==5126)throw Error('Beklenmeyen renk verisi')
 const data=new DataView(src.bin.buffer,src.bin.byteOffset+(b.byteOffset||0)+(a.byteOffset||0))
 for(let j=0;j<a.count;j++)for(let i=0;i<n;i++){
  const o=j*(b.byteStride||4*n)+i*4
  const x=data.getFloat32(o,true)
  if(x<0||x>1)data.setFloat32(o,Math.min(1,Math.max(0,x)),true)
 }
}
const bytes=write(src),v=await validateBytes(bytes,{maxIssues:10000})
console.log(v.issues.numErrors,v.issues.numWarnings,v.issues.messages.filter(x=>!x.severity).slice(0,3))
if(v.issues.numErrors)throw Error('Dosya doğrulanamadı')
const inventory=JSON.parse(fs.readFileSync('src/inventory.json'))
inventory.Suburban={...describe(d),bytes:bytes.length,materialsList:d.materials.map(m=>m.name),variants:[],errors:0,warnings:v.issues.numWarnings}
fs.writeFileSync('public/models/Suburban.glb',bytes)
fs.writeFileSync('src/inventory.json',JSON.stringify(inventory,null,1))

