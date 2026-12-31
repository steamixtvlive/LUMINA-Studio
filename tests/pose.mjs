import {chromium} from 'playwright-core'
import sharp from 'sharp'
import assert from 'node:assert/strict'
const b=await chromium.launch({channel:'msedge',args:['--enable-unsafe-swiftshader']})
try{
const p=await b.newPage({viewport:{width:1340,height:840}})
p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,140))})
await p.goto('http://127.0.0.1:5148/studio.html?model=emma_casual&qa=1')
await p.waitForFunction(()=>window.lab)
for(const k of ['hold','shoot']){
 await p.evaluate(k=>lab.act('pose:'+k),k)
 await p.waitForTimeout(540)
 const state=await p.evaluate(()=>!!lab.stage.gamePreview)
 assert(state)
 await sharp(await p.screenshot()).resize(950).jpeg().toFile('evidence/'+k+'.jpg')
}
await p.evaluate(()=>lab.act('motion:1'))
assert(await p.evaluate(()=>!lab.stage.gamePreview))
console.log('OK')
}finally{await b.close()}
