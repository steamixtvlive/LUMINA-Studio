import fs from 'node:fs'
import {read,describe} from '../src/container.js'
import {validateBytes} from 'gltf-validator'
const folder='../tmp/poly/'
const cards=JSON.parse(fs.readFileSync('src/packs.json')).filter(x=>!x.game)
const stats=JSON.parse(fs.readFileSync('src/inventory.json'))
for(const f of fs.readdirSync(folder).filter(x=>x.endsWith('.meta'))){
 const card=JSON.parse(fs.readFileSync(folder+f))
 if(cards.some(c=>c.key===card.key))continue
 const bytes=fs.readFileSync(folder+card.key+'.glb')
 const d=read(bytes).doc
 const v=await validateBytes(bytes)
 if(v.issues.numErrors||!d.images?.length)continue
 fs.writeFileSync('public/models/'+card.key+'.glb',bytes)
 stats[card.key]={...describe(d),bytes:bytes.length,materialsList:d.materials?.map(m=>m.name)||[],variants:[],errors:0,warnings:v.issues.numWarnings}
 cards.push({...card,poly:true})
}
for(const k of Object.keys(stats))if(k.includes('-kit_')||k.startsWith('mini-arcade_'))delete stats[k]
fs.writeFileSync('src/inventory.json',JSON.stringify(stats,null,1))
fs.writeFileSync('src/packs.json',JSON.stringify(cards,null,1))
console.log('Dokulu katalog',cards.length+20)
