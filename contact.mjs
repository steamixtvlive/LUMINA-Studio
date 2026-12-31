// Yalnızca sunucuda çalışır. Alıcı istemci paketine eklenmez.
const address=process.env.LUMINA_CONTACT||''
let last=0
export async function contact(req,res){
 const done=(status,text)=>{res.writeHead(status,{'content-type':'text/plain; charset=utf-8','cache-control':'no-store'});res.end(text)}
 if(!address)return done(503,'İletişim hizmeti henüz yapılandırılmadı.')
 if(req.method!=='POST')return done(405,'Formu kullanarak gönder.')
 if(!['https://'+req.headers.host,'http://'+req.headers.host].includes(req.headers.origin))return done(403,'Sayfayı yenileyip yeniden dene.')
 if(!req.headers['content-type']?.startsWith('application/x-www-form-urlencoded'))return done(415,'Form biçimi desteklenmiyor.')
 try{
  let raw=''
  for await(const c of req){raw+=c;if(raw.length>24576)return done(413,'Mesajı kısalt.')}
  const f=new URLSearchParams(raw),email=f.get('email')?.trim(),message=f.get('message')?.trim()
  if(f.get('company')||!email||!/^\S+@[^\s@]+\.[^\s@]+$/.test(email)||email.length>254||!message||message.length>2500)return done(400,'E-posta adresini ve mesajını kontrol et.')
  if(Date.now()-last<15000)return done(429,'Lütfen birkaç saniye sonra yeniden dene.')
  last=Date.now()
  const r=await fetch('https://formsubmit.co/ajax/'+encodeURIComponent(address).replace('%40','@'),{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify({email,message,_subject:'LUMİNA Studio · Geri bildirim',_template:'table'}),signal:AbortSignal.timeout(15000)})
  const result=await r.json()
  if(r.ok&&String(result.success)==='true'){res.writeHead(303,{Location:'/tesekkurler.html'});res.end();return}
 }catch{/* İletim servisinin yanıtını ziyaretçiye aktarma. */}
 return done(502,'İletim doğrulanamadı. Mesajını sakla ve daha sonra tekrar dene.')
}
export function mountContact(server){server.middlewares.use('/api/contact',contact)}
