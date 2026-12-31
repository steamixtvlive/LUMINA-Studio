import {contact} from './contact.mjs'
import {createServer,get} from 'node:http'
import {resolve,sep,extname} from 'node:path'
import {statSync,createReadStream} from 'node:fs'
import {spawn} from 'node:child_process'
const host=process.env.HOST||'0.0.0.0', port=Number(process.env.PORT)||5148,root=resolve('dist')
const url='http://'+host+':'+port
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.glb':'model/gltf-binary','.jpg':'image/jpeg','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.woff2':'font/woff2','.mp4':'video/mp4','.wasm':'application/wasm','.vtt':'text/vtt','.txt':'text/plain; charset=utf-8','.md':'text/plain; charset=utf-8'}
function launch(){
 console.log('LUMİNA Studio · '+url)
 if(process.platform==='win32')spawn('rundll32.exe',['url.dll,FileProtocolHandler',url],{windowsHide:true,stdio:'ignore'}).unref()
}
const server=createServer((req,res)=>{
 try{
  const path=decodeURIComponent(new URL(req.url,url).pathname)
  if(path==='/api/contact')return contact(req,res)
  const file=resolve(root,'.'+(path==='/'?'/index.html':path))
  if(!file.startsWith(root+sep)||!['GET','HEAD'].includes(req.method)||!statSync(file).isFile())throw Error()
  const size=statSync(file).size
  const range=/^bytes=(\d+)-(\d*)$/.exec(req.headers.range||'')
  const start=range?Number(range[1]):0,end=range&&range[2]?Math.min(size-1,Number(range[2])):size-1
  if(start>end){res.writeHead(416);res.end();return}
  if(range)res.setHeader('Content-Range','bytes '+start+'-'+end+'/'+size)
  res.writeHead(range?206:200,{'Content-Type':types[extname(file)]||'application/octet-stream','Content-Length':end-start+1,'Accept-Ranges':'bytes','Cache-Control':'no-cache','X-Content-Type-Options':'nosniff'})
  if(req.method==='HEAD'){res.end();return}
  createReadStream(file,{start,end}).on('error',()=>res.destroy()).pipe(res)
 }catch{res.writeHead(404);res.end()}
})
server.on('error',e=>{
 if(e.code!=='EADDRINUSE')throw e
 get(url+'/studio.html',r=>{
 let data='';r.on('data',s=>data+=s)
 r.on('end',()=>{if(data.includes('LUMİNA Studio'))launch();else{console.error('5148 başka bir uygulamada açık.');process.exitCode=1}})
 }).on('error',console.error)
})
server.listen(port,host,launch)
