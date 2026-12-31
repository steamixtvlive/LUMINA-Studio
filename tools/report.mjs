import fs from 'node:fs'
import sharp from 'sharp'
import {validateBytes} from 'gltf-validator'
import {read,describe} from '../src/container.js'
const packs=JSON.parse(fs.readFileSync('src/packs.json'))
const inventory=JSON.parse(fs.readFileSync('src/inventory.json'))
const keys=Object.keys(inventory).filter(k=>!k.startsWith('city-kit-'))
const expected=new Set(keys)
const archive='../tmp/unused-game-assets/'
fs.mkdirSync(archive,{recursive:true})
for(const [folder,ext] of [['public/models','.glb'],['public/previews','.webp'],['evidence/turns','.jpg']]){
 for(const file of fs.readdirSync(folder)){
  if(!file.endsWith(ext)||expected.has(file.slice(0,-ext.length))||!/^([a-z-]+-kit[-a-z]*|mini-arcade)_/.test(file))continue
  if(!fs.existsSync(archive+file))fs.renameSync(folder+'/'+file,archive+file)
 }
}
const stats={},report=[]
for(const key of keys){
 const name='public/models/'+key+'.glb'
 const bytes=fs.readFileSync(name)
 const {doc}=read(bytes)
 const results=await validateBytes(bytes,{maxIssues:5000})
 const v=inventory[key]
 const jpg='evidence/turns/'+key+'.jpg'
 if(!fs.existsSync(jpg)||!fs.existsSync('public/previews/'+key+'.webp')||results.issues.numErrors||!describe(doc).triangles)throw Error(key)
 const warningCodes=[...new Set(results.issues.messages.filter(x=>x.severity===1).map(x=>x.code))]
 report.push({key,triangles:v.triangles,images:v.images,clips:v.clips.length,warningCodes,warnings:results.issues.numWarnings,errors:results.issues.numErrors,angles:jpg})
 stats[key]=v
}
const file=JSON.stringify(stats,null,1)
if(file!==fs.readFileSync('src/inventory.json','utf8'))fs.writeFileSync('src/inventory.json',file)
fs.writeFileSync('evidence/catalog-audit.json',JSON.stringify(report,null,1))
const pick=['CarConcept','sophia_formal','GlamVelvetSofa','MaterialsVariantsShoe','LittlestTokyo','Spectral','ph_mid_century_lounge_chair','ph_chinese_armchair','ph_Camera_01','ph_football','emma_casual','SunglassesKhronos','ph_modern_arm_chair_01','ph_Ukulele_01','ph_Chandelier_01','ph_chinese_sofa','ph_bronze_whale_statue','ph_antique_estoc','ph_wooden_picnic_table','ph_CoffeeTable_01']
const all=[...new Set([...pick.filter(x=>expected.has(x)),...keys])]
const cells=await Promise.all(all.map(async(k,j)=>({input:await sharp('public/previews/'+k+'.webp').resize(114,114).png().toBuffer(),top:Math.floor(j/12)*120,left:j%12*120})))
await sharp({create:{width:1440,height:Math.ceil(all.length/12)*120,channels:3,background:'#262d37'}}).composite(cells).jpeg({quality:90}).toFile('evidence/catalog.jpg')
await sharp('evidence/catalog.jpg').resize(660).jpeg().toFile('../tmp/all.jpg')
console.log(keys.length,'assets',packs.length,report.reduce((s,v)=>s+v.clips,0),'clips',report.filter(v=>v.warnings).length,'with warnings')

