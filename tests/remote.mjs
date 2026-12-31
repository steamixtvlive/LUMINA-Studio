import {chromium} from 'playwright-core'
import {preview} from 'vite'
import assert from 'node:assert/strict'
const s=await preview({preview:{host:'127.0.0.1',port:5177,strictPort:true},logLevel:'error'})
const b=await chromium.launch({channel:'msedge',args:['--enable-unsafe-swiftshader']})
const p=await b.newPage({viewport:{width:1360,height:840}})
const errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(45000)
try{
 await p.goto('http://127.0.0.1:5177/studio.html?model=mint-champagne-luxury-sedan')
 await p.waitForSelector('#loading[hidden]',{state:'attached'})
 await p.waitForTimeout(2200)
 const title=await p.locator('#title').inputValue()
 const img=await p.screenshot({path:'evidence/remote-car.jpg'})
 assert.match(title,/Sedan|Otomobil/)
 assert.deepEqual(errors,[])
 console.log(JSON.stringify({title,remoteLoaded:true,errors}))
}finally{await b.close();await s.close()}



