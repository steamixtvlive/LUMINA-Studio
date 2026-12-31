import {chromium} from 'playwright-core'
import {createServer} from 'vite'
import fs from 'node:fs'
import sharp from 'sharp'
import assert from 'node:assert/strict'
import {read} from '../src/container.js'
import {separateSkin,avatarMaterials} from '../src/avatarSkin.js'
import {Color} from 'three'
const keys=fs.readdirSync('public/models').filter(x=>/_(formal|casual|smart)\.glb$/.test(x)).map(k=>k.slice(0,-4))
let combos=0
for(const name of keys){
 const src=read(fs.readFileSync('public/models/'+name+'.glb'))
 const d=separateSkin(src).doc
 const mat=n=>d.meshes[d.nodes.find(node=>node.name===n).mesh].primitives[0].material
 const jacket=mat('Outfit_original'),hands=mat('Skin_original'),face=mat('Body')
 assert.notEqual(hands,jacket)
 assert.equal(d.materials[hands].name,'Skin_original')
 const skins=d.nodes.filter(n=>/^Skin_/.test(n.name)).map(n=>mat(n.name))
 for(const skin of ['#fff0e5','#edc0aa','#674437']){
  const edits=avatarMaterials(d,{mats:{[jacket]:{color:'#293a59'},[face]:{color:skin}}})
  assert.equal(edits[jacket].color,'#293a59')
  assert.equal(edits[hands].color,skin)
  for(const k of skins){
   const base=d.materials[k].pbrMetallicRoughness.baseColorFactor||[1,1,1,1]
   assert.equal(edits[k].color,'#'+new Color(skin).multiply(new Color().fromArray(base)).getHexString())
   combos++
  }
 }
}
console.log('Avatars',keys.length,'tests',combos)
const server=await createServer({server:{host:'127.0.0.1',port:5167,watch:null,hmr:false,open:false},logLevel:'error'})
await server.listen()
const browser=await chromium.launch({channel:'msedge',args:['--enable-unsafe-swiftshader']})
try{
 const p=await browser.newPage({viewport:{width:1330,height:825}})
 p.on('pageerror',e=>console.log('ERR',e.message.slice(0,150)))
 await p.goto('http://127.0.0.1:5167/studio.html?qa')
 await p.waitForFunction(()=>!!window.lab)
 const pics=[]
 for(const key of ['sophia_formal','emma_casual','daniel_formal','priya_casual']){
  const captures=await p.evaluate(async key=>{
   const {stopZoom}=await import('/src/personalize.js')
   const {read}=await import('/src/container.js')
   const {validateData,archive,restore}=await import('/src/files.js')
   const {stage:s}=lab
   await lab.act('add:'+key)
   const i=lab.project.items[0],o=s.records.get(i?.id)
   if(!o||i.asset!==key)throw Error('Model açılamadı '+key)
   const mat=k=>[...o.mats.values()].find(m=>m.label.endsWith(k))
   if(key==='sophia_formal')await lab.act('cut:Hair_bob01~0')
   const frames=[]
   for(const [outfit,cloth,tone] of [['original','#293a59','#ffffff'],['original','#a53342','#d59b7e'],['tee','#8878bf','#895944']]){
    await lab.act('dress:'+outfit);await lab.act('fabric:'+cloth);await lab.act('skin:'+tone)
    stopZoom()
    for(const suffix of ['_head','Skin_original']){
     const m=mat(suffix)
     if(!m||'#'+m.material.color.getHexString()!==tone)throw Error('Ton hatası '+key+' '+suffix+' '+m?.material.color.getHexString())
    }
    if('#'+mat('_body').material.color.getHexString()!==cloth)throw Error('Kıyafet tonu')
    s.renderer.setSize(460,600,false);s.camera.aspect=460/600;s.camera.updateProjectionMatrix()
    s.frame('front',false,.93);s.renderer.render(s.scene,s.camera)
    frames.push(s.renderer.domElement.toDataURL('image/webp',.96).split(',')[1])
    if(key==='sophia_formal'&&cloth==='#a53342'){
     const result=await lab.output(lab.project,false,'glb'),bytes=new Uint8Array(await result.blob.arrayBuffer())
     await validateData(bytes)
     const d=read(bytes).doc
     const rgba=k=>d.materials.find(m=>m.name.endsWith(k)).pbrMetallicRoughness.baseColorFactor
     if(!rgba('Skin_original')||JSON.stringify(rgba('_head'))!==JSON.stringify(rgba('Skin_original'))||JSON.stringify(rgba('_body'))===JSON.stringify(rgba('Skin_original')))throw Error('GLB renkleri')
     const again=await restore(await archive(lab.project))
     if(again.items[0].asset!==key||again.items[0].style.tones.skin!==tone)throw Error('Proje kaydı')
    }
   }
   return frames
  },key)
  for(const frame of captures)pics.push({input:await sharp(Buffer.from(frame,'base64')).resize(310,406).jpeg({quality:95}).toBuffer(),left:pics.length%3*310,top:Math.floor(pics.length/3)*406})
  console.log(key,'OK')
 }
 await sharp({create:{width:930,height:1624,channels:3,background:'#202433'}}).composite(pics).jpeg({quality:96}).toFile('evidence/avatars-tones.jpg')
}finally{await browser.close();await server.close()}