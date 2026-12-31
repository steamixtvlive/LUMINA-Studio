import fs from 'node:fs'
import {read,write} from '../src/container.js'
const data=read(fs.readFileSync('../tmp/LittlestTokyo.glb'))
const {doc:d,bin}=data
for(const s of d.skins)delete d.bufferViews[d.accessors[s.inverseBindMatrices].bufferView].byteStride
const mapped=new Map()
function access(k){
 if(mapped.has(k))return mapped.get(k)
 const a=d.accessors[k],v=d.bufferViews[a.bufferView],n={SCALAR:1,VEC3:3,VEC4:4}[a.type]
 if(a.componentType!==5126||!n||v.byteStride&&v.byteStride!==4*n)throw Error(k)
 delete v.byteStride
 const region=new Float32Array(bin.buffer,bin.byteOffset+v.byteOffset+(a.byteOffset||0),a.count*n)
 const rows=Array.from({length:a.count},(_,i)=>Array.from(region.slice(i*n,(i+1)*n)))
 const item={rows,set(ids){
 const reduced=ids.map(id=>rows[id])
 region.set(reduced.flat());a.count=ids.length
 for(const mode of ['min','max'])if(a[mode])a[mode]=a[mode].map((_,i)=>Math[mode](...reduced.map(r=>r[i])))
 }}
 mapped.set(k,item)
 return item
}
for(const clip of d.animations)for(const s of clip.samplers){
 const times=access(s.input),keys=access(s.output)
 const ids=times.rows.map((r,i)=>i).filter(i=>!times.rows[i+1]||times.rows[i][0]<times.rows[i+1][0])
 if(times.rows.length!==keys.rows.length)throw Error(s.input)
 times.set(ids);keys.set(ids)
}
fs.writeFileSync('public/models/LittlestTokyo.glb',write(data))
