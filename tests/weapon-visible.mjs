import {createServer} from 'vite'
import {chromium} from 'playwright-core'
const server=await createServer({server:{host:'127.0.0.1',port:5189,watch:null,hmr:false},logLevel:'error'});await server.listen()
const browser=await chromium.launch({channel:'msedge',args:['--enable-unsafe-swiftshader']})
try{
 const p=await browser.newPage({viewport:{width:1400,height:900}})
 await p.goto('http://127.0.0.1:5189/studio.html',{waitUntil:'networkidle'})
 const cards=await p.locator('[data-action="pack:blasters"]').count()
 const text=await p.locator('[data-action="pack:blasters"]').first().innerText()
 await p.locator('[data-action="pack:blasters"]').click()
 await p.waitForSelector('.gearFilter',{timeout:20000})
 console.log(JSON.stringify({readyPackCards:cards,readyCard:text,all:await p.locator('.avatarGrid button').count(),pistols:await p.locator('[data-action="market:blasters.pistol"] span').innerText()}))
}finally{await browser.close();await server.close()}