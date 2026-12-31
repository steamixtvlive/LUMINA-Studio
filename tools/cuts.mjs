import fs from 'node:fs'
import {read,write,join,assembly} from '../src/container.js'
const out=assembly()
for(const key of ['bob02','short02','ponytail01','afro01','short04','bob01']){
 const {doc:d,bin}=read(fs.readFileSync('public/models/hair_'+key+'.glb'))
 const mesh=d.meshes[0],p=mesh.primitives[0]
 delete mesh.weights;delete mesh.extras;delete p.targets
 for(const k of Object.keys(p.attributes))if(!['POSITION','NORMAL','TEXCOORD_0'].includes(k))delete p.attributes[k]
 const blocks=[],views=[],accessors=[]
 let size=0
 function move(i){
  const v={...d.bufferViews[i]},start=v.byteOffset||0
  blocks.push(bin.slice(start,start+v.byteLength));v.byteOffset=size;size+=(v.byteLength+3)&~3
  return views.push(v)-1
 }
 function attr(i){const a={...d.accessors[i]};a.bufferView=move(a.bufferView);return accessors.push(a)-1}
 for(const k of Object.keys(p.attributes))p.attributes[k]=attr(p.attributes[k])
 p.indices=attr(p.indices)
 for(const img of d.images)img.bufferView=move(img.bufferView)
 d.accessors=accessors;d.bufferViews=views;d.buffers=[{byteLength:size}]
 d.nodes=[{name:'Hair_'+key,mesh:0}];d.scenes=[{nodes:[0]}];delete d.skins
 const off=out.add({doc:d,bin:join(blocks)},key)
 out.doc.scenes[0].nodes.push(...off.roots)
}
out.doc.asset.copyright='CC0 · MakeHuman / kblood CharacterCreator. Rigid cuts for LUMİNA Studio.'
fs.writeFileSync('public/models/StudioCuts.glb',write(out.finish()))