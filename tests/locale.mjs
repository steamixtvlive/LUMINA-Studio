import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import sharp from 'sharp'
import {createServer} from 'vite'
const s=await createServer({server:{host:'127.0.0.1',port:5182,watch:null,hmr:false},logLevel:'error'})
await s.listen()
const browser=await chromium.launch({channel:'msedge',args:['--enable-unsafe-swiftshader']})
try{
 const p=await browser.newPage({viewport:{width:1370,height:980},reducedMotion:'no-preference'})
 const url='http://127.0.0.1:5182'
 const failed=[]
 p.on('pageerror',e=>failed.push(e.message))
 p.on('response',r=>{if(r.status()>=400)failed.push(r.url())})
 const snap=async (name,w)=>sharp(await p.screenshot()).resize(w).jpeg({quality:90}).toFile('evidence/'+name+'.jpg')
 await p.goto(url+'/',{waitUntil:'networkidle'})
 await p.locator('.langChoice [data-lang="en"]').click()
 const check=async name=>{console.log(name,(await p.locator('body').innerText()).split('\n').filter(t=>/[şçıüöğİŞÜÇÖĞ]/.test(t)&&!t.includes('LUMİNA')).slice(0,19).join('; ').slice(0,315))}
 await check('home')
 await snap('en-main',960)
 await p.locator('video').evaluate(async v=>{v.muted=true;await v.play();v.currentTime=9;await new Promise(ok=>v.addEventListener('seeked',ok,{once:true}));v.pause()})
 await p.locator('.audioLocale [data-lang="tr"]').click()
 await p.waitForFunction(()=>document.querySelector('video').currentTime>8)
 await p.locator('.audioLocale [data-lang="en"]').click()
 await p.waitForFunction(()=>document.querySelector('video').currentTime>8)
 await p.locator('video').scrollIntoViewIfNeeded()
 await p.waitForTimeout(650)
 await snap('en-video',900)
 await p.setViewportSize({width:375,height:850});await p.goto(url+'/',{waitUntil:'networkidle'})
 await snap('en-mobile',375)
 console.log('mobile',await p.evaluate(()=>document.body.scrollWidth))
 await p.goto(url+'/sss.html')
 await check('faq')
 await p.setViewportSize({width:1370,height:900})
 await p.goto(url+'/studio.html?market=avatars')
 await p.waitForSelector('[data-action="add:sophia_formal"]',{timeout:16000})
 await check('avatars')
 await p.locator('[data-action="add:sophia_formal"]').first().click()
 await p.waitForSelector('[data-action="dress:shirt"]',{state:'attached',timeout:16000})
 await p.waitForTimeout(900)
 await check('sophia')
 await snap('en-avatar',1020)
 console.log('errors',failed.slice(0,3))
}finally{await browser.close();await s.close()}