import {chromium} from 'playwright-core'
import sharp from 'sharp'
const browser=await chromium.launch({channel:'msedge',headless:true,args:['--enable-unsafe-swiftshader']})
try{
const p=await browser.newPage()
p.on('pageerror',e=>console.log(e.stack?.slice(0,500)))
p.on('console',m=>{if(m.type()==='error'||m.type()==='warning')console.log(m.text().slice(0,300))})
for(const [name,url,w,ht] of [['home','',1440,955],['phone','',390,844],['editor','studio.html?qa',1440,900],['small','studio.html?qa',1100,740],['mobile','studio.html?qa',390,844]]){
 if(process.argv[2]&&!process.argv.includes(name))continue
 await p.setViewportSize({width:w,height:ht})
 await p.goto('http://127.0.0.1:'+(process.env.PORT||5148)+'/'+url,{waitUntil:'networkidle'})
 if(url)await p.waitForSelector('#loading[hidden]',{state:'attached',timeout:10000}).catch(()=>{})
 await p.waitForTimeout(600)
 console.log(name,await p.locator('body').innerText().then(s=>s.slice(0,160)))
 await sharp(await p.screenshot()).resize(Math.min(1160,w)).jpeg({quality:90}).toFile('evidence/'+name+'.jpg')
}
}finally{await browser.close()}
