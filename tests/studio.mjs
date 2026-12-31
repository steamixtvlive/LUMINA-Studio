import {chromium} from 'playwright-core'
import fs from 'node:fs'
import sharp from 'sharp'
import assert from 'node:assert/strict'
import {validateBytes} from 'gltf-validator'
const browser=await chromium.launch({channel:'msedge',args:['--enable-unsafe-swiftshader']})
const page=await browser.newPage({viewport:{width:1280,height:800},acceptDownloads:true})
const info=[]
const route='http://127.0.0.1:5148/studio.html?qa'
const check=(name,data=true)=>{assert(data,name);info.push([name,data]);console.log(name,JSON.stringify(data).slice(0,100));fs.writeFileSync('evidence/studio.json',JSON.stringify(info,null,2))}
page.on('pageerror',e=>console.log(e.message.slice(0,180)))
page.on('console',m=>{if(m.type()==='error')console.log('ERROR',m.text().slice(0,180))})
const ready=()=>page.waitForFunction(()=>window.lab&&document.querySelector('#loading').hidden)
const act=async a=>{await page.evaluate(a=>lab.act(a),a);await ready()}
const get=f=>page.evaluate(f)
const click=async a=>{await page.locator('[data-action="'+a+'"]:visible').last().click({timeout:5000});await ready()}
const snap=async name=>{await page.waitForTimeout(650);await sharp(await page.screenshot()).jpeg({quality:93}).toFile('evidence/'+name+'.jpg')}
try{
 await page.goto(route);await ready();await snap('market')
 await click('pack:people')
 await snap('avatar')
 await click('shape:nose_width');await click('applyShape:nose_width_2')
 await snap('nose')
 check('Burun',await get(()=>lab.project.items[0].style.morph.face_nose_width_incr===.42))
 await click('add:emma_casual');await click('dress:shirt');await click('skin:#ffdfc9')
 await snap('skin');await click('expression:1')
 await act('arms:1.05');await snap('arm')
 await act('glasses');await snap('specs');await click('motion:1')
 await snap('walking');await act('play');check('Oynatma',await get(()=>lab.project.items[0].time>0))
 await act('packs');await click('pack:cars');await snap('bodywork')
 check('Tek model',await get(()=>lab.project.items.length===1))
 await click('history');await snap('history')
 await page.locator('.shelf button').nth(1).click();await ready()
 check('Geçmiş',await get(()=>lab.project.items[0].asset==='emma_casual'&&lab.project.items[0].style.suit==='shirt'&&lab.project.items.length===2))
 await page.waitForTimeout(600)
 await page.reload();await ready();await click('history');await page.locator('.shelf button').first().click();await ready()
 check('Yeniden açma',await get(()=>lab.project.items[0].style.arms===1.05))
 const download=async(a,path)=>{
 const result=page.waitForEvent('download',{timeout:30000})
 await click(a);const file=await result;await file.saveAs(path)
 }
 await download('save','evidence/Avatar.lumina')
 for(const ext of ['glb','gltf','obj','stl','fbx']){
  await click('export');await snap('export');const path='evidence/Avatar.'+ext
  await download('output:'+ext,path)
  if(ext.startsWith('gl')){const v=await validateBytes(fs.readFileSync(path));check(ext+' doğrulama',v.issues.numErrors===0)}
  const result=await page.evaluate(async data=>{
   const [ext,buf]=data,b=Uint8Array.from(atob(buf),c=>c.charCodeAt(0))
   if(ext==='glb'||ext==='gltf'){
    const {ingest}=await import('/src/files.js')
    const {make,dispose}=await import('/src/model.js')
    const {entry}=await import('/src/state.ts')
    const data=await ingest(new File([b],'test.'+ext),new Map(),{})
    const o=await make(entry('test','test'),lab.stage.renderer,data.src)
    const result=[o.clips.length,o.parts.length];dispose(o.group);return result[0]===13&&result[1]>0
   }
   if(ext==='stl'){const {STLLoader}=await import('/node_modules/three/examples/jsm/loaders/STLLoader.js');return new STLLoader().parse(b.buffer).attributes.position.count}
   const o=ext==='fbx'?new (await import('/node_modules/three/examples/jsm/loaders/FBXLoader.js')).FBXLoader().parse(b.buffer,''):new (await import('/node_modules/three/examples/jsm/loaders/OBJLoader.js')).OBJLoader().parse(new TextDecoder().decode(b))
   let n=0;o.traverse(m=>{if(m.isMesh)n+=m.geometry.attributes.position.count});return n
  },[ext,fs.readFileSync(path).toString('base64')])
  check(ext+' yeniden açma',result)
 }
 await act('packs');await click('pack:furniture');await snap('furniture')
 await act('packs');await click('pack:city');await snap('city')
 await act('packs');await click('pack:nature');await snap('nature')
 await act('packs');await click('pack:people')
 await act('add:marcus_formal');await snap('marcus')
 await act('add:sophia_formal');await snap('sophia')
 await act('add:Spectral');await snap('car')
 await act('add:emma_casual')
 await page.setViewportSize({width:390,height:844});await act('showright');await snap('responsive')
} catch(e){console.log(e.message);await snap('failed-studio');process.exitCode=1}finally{await browser.close()}

