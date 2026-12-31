import {chromium} from 'playwright-core'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {read} from '../src/container.js'
import validator from 'gltf-validator'
import sharp from 'sharp'
const url='http://127.0.0.1:5148/studio.html?qa'
const browser=await chromium.launch({channel:'msedge',args:['--enable-unsafe-swiftshader','--disable-background-timer-throttling']})
const ctx=await browser.newContext({viewport:{width:1340,height:840},acceptDownloads:true})
const page=await ctx.newPage()
const log=[],errors=[]
function ok(title,extra){log.push({title,extra});console.log('✓',title,extra??'');fs.writeFileSync('evidence/integration.json',JSON.stringify(log,null,2))}
page.on('pageerror',e=>{errors.push(e.message);console.log('ERR',e.stack?.slice(0,400))})
page.on('console',m=>{if(['error','warning'].includes(m.type()))console.log(m.text().slice(0,185))})
page.setDefaultTimeout(18000)
const ready=()=>page.waitForFunction(()=>window.lab&&document.querySelector('#loading').hidden)
const act=async a=>{await page.locator('[data-action="'+a+'"]:visible').first().click();await ready()}
const get=fn=>page.evaluate(fn)
const snap=async name=>sharp(await page.screenshot()).resize(1100).jpeg({quality:91}).toFile('evidence/'+name+'.jpg')
const fill=async (id,v)=>{const t=page.locator('#'+id);await t.fill(String(v));await t.press('Enter');await t.blur()}
const file=async (a,path)=>{
 const wait=page.waitForEvent('download',{timeout:30000})
 await act(a);const dl=await wait;await dl.saveAs(path)
}
async function validate(path){
 const bytes=fs.readFileSync(path)
 const v=await validator.validateBytes(bytes,{maxIssues:5000})
 assert.equal(v.issues.numErrors,0,JSON.stringify(v.issues.messages.filter(x=>!x.severity).slice(0,1)))
 return [path,bytes.length,v.issues.numWarnings]
}
async function importModels(files){
 await act('import');await page.locator('#uploads').setInputFiles(files)
 await page.fill('#importCat','Test');await act('importNow')
 const msg=await page.locator('#modal[open]').textContent({timeout:250}).catch(()=>null)
 if(msg)throw Error(msg.slice(0,400))
}
try{
 await page.goto(url);await ready()
 assert.equal(await get(()=>lab.stage.records.size),1)
 await fill('pos0',.42)
 assert.equal(await get(()=>lab.project.items[0].pos[0]),.42)
 await act('undo');assert.equal(await get(()=>lab.project.items[0].pos[0]),0)
 await act('redo');await act('tint:#4179d4')
 await act('translate');assert(await get(()=>lab.stage.gizmo.object===lab.stage.pivot))
 await act('select');await act('frame')
 await snap('boya')
 ok('Konum, taşıma aracı, boya ve geri al / ileri al')
 await act('new');await act('add:emma_casual')
 await page.selectOption('#suit','formal')
 await page.locator('[data-key=face] summary').click()
 await page.locator('#exp-0').fill('0.45')
 await page.selectOption('#clip','2')
 await act('play')
 const bones=()=>get(()=>[...lab.stage.records.values()][0].parts.find(x=>x.object.isSkinnedMesh).object.skeleton.boneMatrices.join())
 const before=await bones();await page.waitForTimeout(650);assert.notEqual(await bones(),before)
 await act('play');await act('rewind')
 await act('glasses')
 await page.waitForTimeout(400);await snap('gozluk')
 assert(await get(()=>lab.project.items[1].anchor>=0))
 ok('Yüz, kıyafet, hareket eden kemikler ve gözlük bağlantısı')
 await act('new')
 await act('add:emma_casual')
 await act('glasses')
 await page.selectOption('#suit','shirt')
 await page.locator('[data-key=face] summary').click()
 await page.locator('#exp-0').fill('0.35')
 await page.selectOption('#clip','2');await act('frame')
 await act('add:GlamVelvetSofa')
 await page.selectOption('#variant','1');await ready()
 await act('all')
 await fill('title','Sahne 01')
 await file('save','evidence/Sahne.lumina')
 const original=await get(()=>JSON.stringify(lab.project.items))
 await page.waitForTimeout(750)
 await page.reload();await ready()
 assert.equal(await get(()=>JSON.stringify(lab.project.items)),original)
 await act('new')
 await page.locator('#projectFile').setInputFiles('evidence/Sahne.lumina')
 await ready()
 assert.equal(await get(()=>JSON.stringify(lab.project.items)),original)
 ok('Otomatik kayıt ve üç varlıklı .lumina yeniden açıldı')
 await act('all');await snap('sahne')
 await act('export');await file('output:glb','evidence/Sahne.glb')
 const {doc}=read(fs.readFileSync('evidence/Sahne.glb'))
 assert(doc.animations.length===13&&doc.skins.length>0&&doc.images.length>0&&doc.nodes.some(n=>n.weights?.some(w=>w>0)))
 const child=doc.nodes.findIndex(n=>n.name==='Güneş gözlüğü')
 assert(doc.nodes.some(n=>n.name?.endsWith('Head')&&n.children?.includes(child)))
 ok('GLB, iskelet, 13 klip, doku, yüz şekli ve bağlantı',await validate('evidence/Sahne.glb'))
 await act('export');await page.selectOption('#scope','chosen');await file('output:gltf','evidence/Koltuk.gltf')
 ok('Seçili glTF',await validate('evidence/Koltuk.gltf'))
 await act('new')
 await importModels(['evidence/Sahne.glb','evidence/Koltuk.gltf'])
 assert.equal(await get(()=>lab.project.items.length),2)
 ok('Dışa aktarılan GLB ve glTF yeniden içe alındı')
 const src=read(fs.readFileSync('public/models/SheenChair.glb'))
 src.doc.buffers[0].uri='sand.bin'
 const img=src.doc.images[0],view=src.doc.bufferViews[img.bufferView],start=view.byteOffset||0
 img.uri='sand.'+img.mimeType.split('/')[1];delete img.bufferView
 const assets=[{name:'sand.gltf',mimeType:'model/gltf+json',buffer:Buffer.from(JSON.stringify(src.doc))},{name:'sand.bin',mimeType:'application/octet-stream',buffer:Buffer.from(src.bin)},{name:img.uri,mimeType:img.mimeType,buffer:Buffer.from(src.bin.slice(start,start+view.byteLength))}]
 await act('new');await importModels(assets)
 assert(await get(()=>[...lab.stage.records.values()][0].parts.some(x=>x.object.material.map)))
 ok('Harici BIN ve doku dosyalı glTF')
 await act('scene');await act('duplicate')
 await page.locator('.tree .pick').first().click({modifiers:['Shift']})
 await act('group');assert.equal(await get(()=>lab.project.items.filter(i=>i.parent).length),2)
 await act('ungroup')
 await act('align')
 await page.locator('.tree .pick').first().click()
 await fill('pos1',1)
 await page.locator('[data-key=dynamics] summary').click()
 await page.locator('#dynamic').check()
 await act('simulate');await page.waitForTimeout(2000);await act('keep')
 assert(await get(()=>lab.project.items[0].pos[1]<.6))
 ok('Çoğaltma, grup, zemin, yerçekimi ve fizik konumunun uygulanması')
 await act('new');await page.selectOption('#category','');await act('add:Ada')
 await page.selectOption('#hair','Hair_ponytail01');await page.locator('#coat').check()
 await page.locator('[data-key=face] summary').click()
 for(const v of ['-0.45','0','0.45']){
  await page.locator('#pair-face_nose_width').fill(v)
  await page.locator('#pair-face_jaw_width').fill(v)
  await act('face');await snap('deniz'+v)
 }
 await act('frame');await snap('ceket')
 await act('export');await file('output:glb','evidence/Deniz.glb')
 ok('Deniz saç, ceket ve yüz parametreleri',await validate('evidence/Deniz.glb'))
 assert.deepEqual(errors,[])

 const js=await build({stdin:{contents:`
  import {Engine,Scene,SceneLoader,ArcRotateCamera,Vector3,HemisphericLight,Color4} from '@babylonjs/core'
  import '@babylonjs/loaders/glTF'
  window.view=async file=>{
   const canvas=document.querySelector('canvas'),engine=new Engine(canvas,true,{preserveDrawingBuffer:true})
   const s=new Scene(engine)
   const data=await SceneLoader.ImportMeshAsync(null,'',file,s,undefined,'.glb')
   new HemisphericLight('light',new Vector3(.5,1,.2),s).intensity=2
   const c=new ArcRotateCamera('camera',Math.PI/2,1.3,4,new Vector3(0,1,0),s)
   c.minZ=.01;c.setTarget(new Vector3(-.9,.87,0));c.radius=4.3
   s.clearColor=new Color4(.14,.16,.2,1)
   await s.whenReadyAsync();s.render()
   return {meshes:data.meshes.length,skins:data.skeletons.length,clips:data.animationGroups.length,textures:s.textures.length}
  }
 `,resolveDir:process.cwd()},bundle:true,write:false,platform:'browser',minify:true,logLevel:'silent'})
 await page.goto('about:blank');await page.setContent('<style>body{margin:0}</style><canvas width=1000 height=640></canvas><input type=file>')
 await page.addScriptTag({content:js.outputFiles[0].text})
 await page.locator('input').setInputFiles('evidence/Sahne.glb')
 const counts=await page.evaluate(async()=>window.view(document.querySelector('input').files[0]))
 assert(counts.meshes>8&&counts.skins&&counts.clips===13&&counts.textures>0)
 await page.locator('canvas').screenshot({path:'evidence/babylon.png'})
 ok('Bağımsız Babylon.js sahne açılışı',counts)
} catch(e){await snap('failure').catch(()=>{});throw e}
finally{await browser.close()}

