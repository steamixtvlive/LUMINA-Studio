// Installer bytes go straight from the distribution network to the downloader.
const packageURL='https://github.com/steamixtvlive/steamixtvlive/releases/download/lumina-engine-windows-r4/Lumina-Engine-Setup-1.0.0.exe'
let flight
async function locate(){
 const response=await fetch(packageURL,{method:'HEAD',redirect:'manual',signal:AbortSignal.timeout(10000)})
 if(![302,303,307].includes(response.status))throw Error('unavailable')
 const url=new URL(response.headers.get('location'))
 if(url.protocol!=='https:'||!['release-assets.githubusercontent.com','objects.githubusercontent.com'].includes(url.hostname)||url.username||url.password||url.port)throw Error('host')
 return url.href
}
export async function engineDownload(req,res){
 const headers={'Cache-Control':'private, no-store','Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff'}
 if(!['GET','HEAD'].includes(req.method)){res.writeHead(405,{...headers,Allow:'GET, HEAD'});return res.end()}
 try{
  flight??=locate().finally(()=>{flight=null})
  res.writeHead(302,{...headers,Location:await flight})
  res.end()
 }catch{
  res.writeHead(503,{...headers,'Content-Type':'text/plain; charset=utf-8','Retry-After':'60'})
  res.end('Kurulum şu an indirilemiyor. Lütfen bir dakika sonra tekrar dene.')
 }
}
