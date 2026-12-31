import {chromium} from 'playwright-core'
import {preview} from 'vite'
import {read,write} from '../src/container.js'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import sharp from 'sharp'
const s=await preview({preview:{host:'127.0.0.1',port:5163,strictPort:true},logLevel:'error'})
const browser=await chromium.launch({channel:'msedge',args:['--enable-unsafe-swiftshader']})
const p=await browser.newPage({viewport:{width:1340,height:790}})
const errors=[]
p.on('pageerror',e=>errors.push(e.message))
p.setDefaultTimeout(60000)
const ready=()=>p.waitForSelector('#loading[hidden]',{state:'attached'})
const press=async a=>{await p.locator('[data-action="'+a+'"]:visible').last().click();await ready()}
try{
 await p.goto('http://127.0.0.1:5163/studio.html?model=Suburban')
 await p.getByText('Parça seç',{exact:true}).last().click()
 await p.getByText('Cephe',{exact:true}).last().waitFor()
 await ready()
 await p.waitForTimeout(900)
 const shot=async key=>sharp(await p.screenshot()).resize(1150).jpeg({quality:90}).toFile('evidence/'+key+'.jpg')
 await shot('house')
 await p.getByText('Kapı',{exact:true}).last().click()
 await press('tint:#4179d4')
 await p.waitForTimeout(1000)
 await shot('door')
 await press('export')
 const dl=p.waitForEvent('download')
 await press('output:glb')
 const {doc}=read(fs.readFileSync(await (await dl).path()))
 const mat=doc.materials.find(m=>m.name==='door_red')
 const [r,,b]=mat.pbrMetallicRoughness.baseColorFactor
 assert.ok(b>r)
 const custom=read(fs.readFileSync('public/models/BoomBox.glb'))
 delete custom.doc.materials
 for(const mesh of custom.doc.meshes)for(const primitive of mesh.primitives)delete primitive.material
 await press('import')
 await p.locator('#uploads').setInputFiles({name:'Test.glb',mimeType:'model/gltf-binary',buffer:Buffer.from(write(custom))})
 await press('importNow')
 assert.equal(await p.locator('#title').inputValue(),'Test')
 await press('tint:#b02b3f')
 const capture=p.waitForEvent('download')
 await press('export')
 await press('output:glb')
 const out=read(fs.readFileSync(await (await capture).path()))
 assert.ok(out.doc.materials.some(m=>m.name==='Ana yüzey'&&m.pbrMetallicRoughness.baseColorFactor[0]>m.pbrMetallicRoughness.baseColorFactor[2]))
 assert.deepEqual(errors,[])
 const report={house:doc.meshes.length,paint:mat.pbrMetallicRoughness.baseColorFactor,defaultMaterial:true,errors}
 fs.writeFileSync('evidence/house.json',JSON.stringify(report,null,2));console.log(report)
}finally{await browser.close();await s.close()}

