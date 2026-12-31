import {chromium} from 'playwright-core'
import {createServer} from 'vite'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import sharp from 'sharp'
const server=await createServer({server:{host:'127.0.0.1',port:5173,watch:null,hmr:false,open:false},logLevel:'error'});await server.listen()
const b=await chromium.launch({channel:'msedge',args:['--enable-unsafe-swiftshader']})
try{
const p=await b.newPage({viewport:{width:1420,height:930}})
const errors=[]
p.on('pageerror',e=>{console.log(e.message.slice(0,120));errors.push(e.message)})
p.on('response',r=>{if(r.status()>=400&&r.url().includes('127.0.0.1'))errors.push(r.url())})
const snap=async name=>sharp(await p.screenshot({animations:'disabled'})).resize(940).jpeg({quality:90}).toFile('evidence/'+name+'.jpg')
const url='http://127.0.0.1:5173'
await p.goto(url+'/')
await p.locator('#themePicker>button').click()
assert.equal(await p.locator('[data-sky]').count(),10)
await p.locator('[data-sky=petals]').click()
await p.reload()
assert.equal(await p.locator('[data-sky=petals]').getAttribute('aria-pressed'),'true')
await p.locator('footer').scrollIntoViewIfNeeded()
await snap('contact')
const docs=await p.locator('footer a[href$=".html"]').evaluateAll(a=>a.map(a=>a.href))
console.log('links',docs.length)
for(const uri of docs){const r=await p.request.get(uri);assert.equal(r.status(),200);const text=await r.text();assert(!/steamixgame|formsubmit/i.test(text));assert(text.includes('readingGrid'))}
await p.goto(url+'/studio.html?qa')
await p.waitForFunction(()=>!!window.lab)
const act=async k=>{await p.evaluate(a=>lab.act(a),k);await p.waitForTimeout(250)}
const counts=await p.evaluate(async()=>{
 const {packs,available,readyPack}=await import('/src/workspace.js')
 const {isCustom}=await import('/src/storefront.js')
 return Object.fromEntries(packs.map(g=>[g.id,[readyPack(g).length,available(g).filter(isCustom).length]]))
})
console.log('counts',JSON.stringify(counts))
await snap('newmarket')
for(const opt of ['avatars','male','female','blasters','cars','nature','roads']){
 await act('market:'+opt);await p.waitForTimeout(320)
 if(['male','female'].includes(opt)){const expect=opt==='male'?'Erkek':'Kadın';assert(await p.evaluate(expect=>[...document.querySelectorAll('.avatarGrid button')].every(x=>x.innerText.includes(expect)),expect))}
 if(['nature','cars','blasters','avatars'].includes(opt))await snap('shop-'+opt)
}
const stats=[]
for(const k of ['mint-alder-tree','mint-highway-road-section','mint-1920s-roadster-car','CarConcept','tripo-21','q-guns50-pistol-1','emma_casual','Ada']){
 await act('add:'+k)
 const meta=await p.evaluate(async k=>{
  const {stage:s,project}=lab,i=project.items[0],o=s.records.get(i?.id)
  if(i?.asset!==k)throw Error('Failed load '+k)
  const btn=document.querySelector('[data-action^="palette:"]:not([data-action="palette:origin"])')
  if(btn){
   await lab.act(btn.dataset.action)
   await lab.act(k==='mint-alder-tree'?'layout:forest':'layout:row')
   if(o.mats.size<3||!o.replicas?.length)throw Error('missing parts '+k)
   await lab.act('angle:up');await lab.act('angle:persp')
  }
  if(k==='emma_casual'){await lab.act('cut:Hair_short02~1');await lab.act('dress:shirt')}
  if(k==='Ada'){await lab.act('outfit:shirt+skirt+boots~2');await lab.act('motion:10')}
  await new Promise(r=>setTimeout(r,450))
  const out=await lab.output(project,false,'glb')
  const {read,validate,describe}=await import('/src/container.js')
  const data=validate(read(await out.blob.arrayBuffer()))
  const m=describe(data.doc)
  return {k,bytes:out.blob.size,parts:o.mats.size,triangles:m.triangles,nodes:m.nodes,clips:m.clips.length}
 },k)
 console.log('checked',JSON.stringify(meta));stats.push(meta)
 await snap('checked-'+k)
}
await p.setViewportSize({width:390,height:844})
await act('market:avatars')
await snap('mobile')
console.log('errors',errors.slice(0,3))
fs.writeFileSync('evidence/store.json',JSON.stringify({counts,stats,errors},null,2))
assert.equal(errors.length,0)
}finally{await b.close();await server.close()}