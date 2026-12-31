import fs from 'node:fs'
import assert from 'node:assert/strict'
const audit=JSON.parse(fs.readFileSync('evidence/catalog-audit.json'))
const ids=new Set(['validateall','valb','valc','vald','valhouse','valnewhair'].flatMap(n=>fs.existsSync('../tmp/'+n+'.log')?fs.readFileSync('../tmp/'+n+'.log','utf8').split(/\r?\n/).filter(x=>x.startsWith('OK ')).map(x=>x.slice(3).trim()):[]))
const cards=audit.map(x=>{
 assert(ids.has(x.key)&&fs.existsSync(x.angles)&&x.errors===0,x.key)
 return {key:x.key,geometry:x.triangles,clips:x.clips,errors:x.errors,warnings:x.warnings,views:x.angles}
})
const result={count:cards.length,errors:cards.reduce((s,x)=>s+x.errors,0),withWarnings:cards.filter(x=>x.warnings).length,checks:['Yükleme','Yedi açı','Konum ve dönüş','Varsa ilk malzeme rengi','Proje kaydetme ve açma','GLB dışa aktarma','Konum ve klip sayısının kontrolü'],cards}
console.log(result.count,result.errors,result.withWarnings)
fs.writeFileSync('evidence/verified.json',JSON.stringify(result,null,2))

