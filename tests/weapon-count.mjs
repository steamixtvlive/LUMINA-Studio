import {createServer} from 'vite'
import {chromium} from 'playwright-core'
const server=await createServer({server:{host:'127.0.0.1',port:5188,watch:null,hmr:false},logLevel:'error'});await server.listen()
const browser=await chromium.launch({channel:'msedge',args:['--enable-unsafe-swiftshader']})
try{
 const p=await browser.newPage({viewport:{width:1400,height:900}})
 await p.goto('http://127.0.0.1:5188/studio.html?market=blasters',{waitUntil:'networkidle'})
 await p.waitForSelector('.avatarGrid button',{timeout:20000})
 const stats=await p.evaluate(()=>({total:document.querySelector('.avatarGrid').children.length, labels:[...document.querySelectorAll('.gearFilter button')].map(x=>x.innerText), cards:[...document.querySelectorAll('.avatarGrid button')].slice(0,3).map(x=>x.innerText)}))
 console.log(JSON.stringify(stats))
 await p.screenshot({path:'evidence/weapons-final.jpg'})
}finally{await browser.close();await server.close()}