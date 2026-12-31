import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {preview} from 'vite'
import fs from 'node:fs'
import sharp from 'sharp'
import {validateBytes} from 'gltf-validator'
const s=await preview({preview:{host:'127.0.0.1',port:5155,strictPort:true},logLevel:'error'})
const b=await chromium.launch({channel:'msedge',args:['--enable-unsafe-swiftshader']})
const p=await b.newPage({viewport:{width:1350,height:840},acceptDownloads:true})
const errors=[]
p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400)errors.push(r.url().slice(0,120))})
const ready=()=>p.waitForSelector('#loading[hidden]',{state:'attached',timeout:25000})
const act=async a=>{await p.locator('[data-action="'+a+'"]:visible').last().click({timeout:9000});await ready()}
const shot=async key=>sharp(await p.screenshot()).resize(1150).jpeg({quality:92}).toFile('evidence/'+key+'.jpg')
try{
 await p.goto('http://127.0.0.1:5155/',{waitUntil:'networkidle'})
 await shot('home')
 const faq=await p.locator('#sss details').count()
 assert.equal(faq,8)
 const length=await p.locator('video').evaluate(async v=>{v.muted=true;await v.play();v.currentTime=35;await new Promise(r=>v.addEventListener('seeked',r,{once:true}));v.pause();return v.duration})
 assert(Math.abs(length-40)<.2);assert.equal(await p.locator('#rail a').count(),15)
 await p.locator('.heroCopy .primary').click()
 await ready();await p.waitForTimeout(600);await shot('market')
 await act('pack:people');assert.equal(await p.locator('#title').inputValue(),'Daniel 065');await act('market:avatars');await act('add:emma_casual');await act('dress:shirt')
 await act('expression:1');await p.waitForTimeout(520);await shot('editor')
 await act('packs');await act('market:avatars');await act('market:cars');await act('add:CarConcept');await act('history')
 await p.locator('.shelf button').nth(1).click();await ready()
 assert(await p.locator('[data-action="dress:shirt"]').evaluate(n=>n.classList.contains('on')))
 const save=async a=>{const promise=p.waitForEvent('download');await act(a);return (await promise).path()}
 const path=await save('save')
 await act('packs')
 await p.locator('#projectFile').setInputFiles({name:'proje.lumina',mimeType:'application/zip',buffer:fs.readFileSync(path)})
 await ready();assert.equal(await p.locator('#title').inputValue(),'Emma')
 await act('export');const glb=await save('output:glb')
 const v=await validateBytes(fs.readFileSync(glb))
 assert.equal(v.issues.numErrors,0)
 await act('import');await p.locator('#uploads').setInputFiles({name:'Model.glb',mimeType:'model/gltf-binary',buffer:fs.readFileSync(glb)})
 await act('importNow')
 assert.equal(await p.locator('#title').inputValue(),'Model')
 await act('packs');await act('market:avatars');await act('market:furniture');await act('add:GlamVelvetSofa');await act('history')
 await p.locator('.shelf button').nth(1).click();await ready();assert.equal(await p.locator('#title').inputValue(),'Model')
 assert.deepEqual(errors,[])
 const report={faq,length,model:'Emma',tests:['Anasayfa','MP4','Mağaza','Karakter seçimi','Ten ve giysi arayüzü','Geçmiş','Proje yükleme','GLB indirme','GLB yükleme','Geçmişten kullanıcı modeli'],errors}
 console.log(JSON.stringify(report));fs.writeFileSync('evidence/production.json',JSON.stringify(report,null,2))
}finally{await b.close();await s.close()}
