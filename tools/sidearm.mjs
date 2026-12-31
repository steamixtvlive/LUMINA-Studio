import fs from 'node:fs'
import {read,write,validate,describe}from '../src/container.js'
import {present} from '../src/presentation.js'
import {validateBytes} from 'gltf-validator'
import sharp from 'sharp'
const dir='../tmp/sc/',item=JSON.parse(fs.readFileSync(dir+'list.json'))[21]
const a=JSON.parse(fs.readFileSync('src/curated.json'))
const bytes=fs.readFileSync(dir+'21.glb')
const {doc,bin}=validate(read(bytes))
const c={key:'tripo-21',name:'Violet · Oyun tabancası',category:'Oyun silahı',family:'Tripo',source:'https://huggingface.co/datasets/scenario-labs/3d-collection/blob/main/'+item.path,tags:'Tripo tabanca',credit:'Scenario · Tripo 3.0',license:'CC BY 4.0',notice:'Scenario.txt',url:'https://creativecommons.org/licenses/by/4.0/',path:'/models/tripo-21.glb',preview:'/previews/tripo-21.webp',bytes:bytes.length,...describe(doc)}
const {issues}=await validateBytes(write(validate(present({doc,bin},c))),{maxIssues:15})
console.log(c.triangles,c.images,issues.numErrors)
if(issues.numErrors)throw Error('GLB validation')
c.errors=0;c.warnings=issues.numWarnings
fs.writeFileSync('public'+c.path,bytes)
await sharp(dir+'21.jpg').resize(512,512).webp().toFile('public'+c.preview)
if(!a.some(x=>x.key===c.key)){
 a.push(c)
 fs.writeFileSync('src/curated.json',JSON.stringify(a))
 fs.appendFileSync('public/licenses/Scenario.txt','\n'+c.name+' · '+c.credit+'\n'+c.source+'\n'+item.sha256+'\n')
}