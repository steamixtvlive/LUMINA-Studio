import {read,validate,describe,write} from '../src/container.js'
import {present} from '../src/presentation.js'
import {validateBytes} from 'gltf-validator'
import sharp from 'sharp'
import fs from 'node:fs'
import crypto from 'node:crypto'
const dir='../tmp/sc/',json=k=>JSON.parse(fs.readFileSync(dir+k+'.json','utf8'))
const data=json('list'),pick=json('pick'),pack=[],base='https://huggingface.co/datasets/scenario-labs/3d-collection'
const priority=[46,115,41,95,27,94,88,64,40,86,117,62,180,140,154,91,53,11,103,110,83,55,30]
let note='Scenario · 3D Collection\n'+base+'\nCreative Commons Attribution 4.0 International · https://creativecommons.org/licenses/by/4.0/\nOriginal GLBs. Cropped WebP previews, Turkish titles and non-destructive display animation in LUMİNA Studio.\n'
for(const i of [...new Set([...priority,...Object.keys(pick).map(Number)])]){
 if(!pick[i])continue
 const row=data[i],key='tripo-'+i,file=dir+i+'.glb'
 if(!fs.existsSync(file)||row.l!=='cc-by-4.0'||!row.m.startsWith('model_tripo-'))continue
 const bytes=fs.readFileSync(file)
 if(crypto.createHash('sha256').update(bytes).digest('hex')!==row.sha256)continue
 try{
 const {doc,bin}=validate(read(bytes))
 const info=describe(doc)
 if(!info.images||!info.triangles)throw Error('missing texture/mesh')
 const source=base+'/blob/main/'+row.path
 const item={key,name:pick[i],category:'Seçki',tags:'Tripo '+pick[i],source,credit:'Scenario · '+row.m.replace('model_tripo-','Tripo '),notice:'Scenario.txt',license:'CC BY 4.0',url:'https://creativecommons.org/licenses/by/4.0/',preview:'/previews/'+key+'.webp',path:'/models/'+key+'.glb',bytes:bytes.length,...info}
 const checked=validate(present({doc,bin},item))
 const {issues}=await validateBytes(write(checked),{maxIssues:30})
 if(issues.numErrors)throw Error(issues.messages.find(x=>x.severity===0)?.message)
 item.errors=0;item.warnings=issues.numWarnings
 await sharp(dir+i+'.jpg').resize(512,512,{fit:'cover'}).webp({quality:90}).toFile('public'+item.preview)
 if(!fs.existsSync('public'+item.path))fs.copyFileSync(file,'public'+item.path)
 pack.push(item)
 note+='\n'+key+' · '+pick[i]+' · '+item.credit+'\n'+source+'\n'+row.sha256+'\n'
 }catch(e){console.log(i,e.message.slice(0,180))}
}
console.log('GLBs',pack.length,'MB',Math.round(pack.reduce((n,c)=>n+c.bytes,0)/1e6))
if(pack.length){fs.writeFileSync('src/curated.json',JSON.stringify(pack));fs.writeFileSync('public/licenses/Scenario.txt',note)}
