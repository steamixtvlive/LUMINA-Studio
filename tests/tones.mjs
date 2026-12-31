import {chromium} from 'playwright-core'
import {createServer} from 'vite'
import assert from 'node:assert/strict'
import sharp from 'sharp'
import fs from 'node:fs'
const server=await createServer({server:{host:'127.0.0.1',port:5174,watch:null,hmr:false,open:false},logLevel:'error'});await server.listen()
const b=await chromium.launch({channel:'msedge',args:['--enable-unsafe-swiftshader']})
try{
 const p=await b.newPage({viewport:{width:1380,height:900}})
 p.on('pageerror',e=>console.log(e.message.slice(0,140)))
 await p.goto('http://127.0.0.1:5174/studio.html?qa')
 await p.waitForFunction(()=>!!window.lab)
 const act=async a=>{await p.evaluate(a=>lab.act(a),a);await p.waitForTimeout(450)}
 await act('pack:people')
 const list=[]
 for(const id of ['original','fair','golden','bronze','deep','original']){
  if(id!=='original'||list.length)await act('complexion:'+id)
  await act('zoom:portrait')
  const pic=await p.evaluate(()=>{lab.stage.draw();return lab.stage.renderer.domElement.toDataURL().split(',')[1]})
  list.push({input:await sharp(Buffer.from(pic,'base64')).resize(291,256).png().toBuffer(),left:list.length%3*291,top:Math.floor(list.length/3)*256})
  assert.equal(await p.locator('[data-action^="tint:"]').count(),0)
  assert.equal(await p.locator('.skinChips button').count(),12)
  if(id==='deep'){
   const info=await p.evaluate(async()=>{
    const {read}=await import('/src/container.js')
    const res=await lab.output(lab.project,false,'glb')
    const data=read(await res.blob.arrayBuffer())
    return [data.doc.images[0].mimeType,lab.project.items[0].style.complexion]
   })
   console.log('skin',info)
   assert.deepEqual(info,['image/png','deep'])
   await p.locator('.skinChips').scrollIntoViewIfNeeded()
   await sharp(await p.screenshot()).resize(945).jpeg().toFile('evidence/tone-panel.jpg')
  }
 }
 await sharp({create:{width:873,height:512,channels:3,background:'#222738'}}).composite(list).jpeg({quality:94}).toFile('evidence/complexions.jpg')
 for(const k of ['nature','blasters']){
  await act('market:'+k)
  await p.waitForTimeout(700)
  await sharp(await p.screenshot()).resize(880).jpeg().toFile('evidence/final-'+k+'.jpg')
 }
 console.log('done')
}finally{await b.close();await server.close()}