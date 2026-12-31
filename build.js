const fs = require('node:fs')
const path = require('node:path')
// Aynı depo iki siteye bağlı. Yalnızca 3D hizmetinde Stüdyo paketini aç.
if (process.env.RENDER_EXTERNAL_HOSTNAME === 'lumina3dstudio.onrender.com') {
  const { execFileSync } = require('node:child_process')
  execFileSync('tar', ['-xzf', 'lumina-studio.tar.gz'], { cwd: __dirname, stdio: 'inherit' })
  const studio = path.join(__dirname, 'lumina-studio')
  // FormSubmit'in herkese açık form kimliğini kullan. Alıcı adresi siteye yazılmaz.
  fs.copyFileSync(path.join(__dirname, 'lumina-contact.mjs'), path.join(studio, 'contact.mjs'))
  const dist = path.join(studio, 'dist')
  // Duyuruyu yalnızca Stüdyo anasayfasına ekle. Yayın arşivi olduğu gibi kalır.
  const homePath = path.join(dist, 'index.html')
  const home = fs.readFileSync(homePath, 'utf8')
  const anchor = '</div></div></section>\n<section class="wrap" id="galeri">'
  const copy = 'Fikrini anlat, oyununa başla.'
  const detail = 'LUMİNA Engine ile kod yaz, sahneni canlı önizle ve hataları aynı yerde düzelt.'
  const notice = `<section class="wrap engineBand" id="engine" aria-labelledby="engine-title">
    <div class="engineNotice">
     <svg class="engineWorld" viewBox="0 0 480 200" aria-hidden="true" fill="none">
      <defs><linearGradient id="eg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#bafff2"/><stop offset=".5" stop-color="#58f6ce"/><stop offset="1" stop-color="#009c92"/></linearGradient>
      <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#7fffdc" stop-opacity=".35"/><stop offset="1" stop-color="#63f8d7" stop-opacity="0"/></linearGradient></defs>
      <g stroke="url(#floor)" stroke-width=".7">${Array.from({length:29},(_,i)=>'<path d="M190 97L'+(-520+i*52)+' 211"/>').join('')}</g>
      <g stroke="#6affde" stroke-opacity=".18" stroke-width=".65">${[113,118,125,135,149,169,195].map(y=>'<path d="M0 '+y+'H460"/>').join('')}</g>
      <ellipse cx="190" cy="139" rx="111" ry="17" stroke="#75ffe0" stroke-opacity=".45"/><ellipse cx="190" cy="139" rx="86" ry="12" fill="#2bffd7" fill-opacity=".07" stroke="#65ffdc" stroke-opacity=".68"/>
      <g class="engineStars" fill="#86ffe0">${Array.from({length:45},(_,i)=>'<circle cx="'+(12+i*97%337)+'" cy="'+(4+i*137%151)+'" r="'+(i%3?0.7:1.5)+'" opacity="'+(.2+(i%5)*.15)+'"/>').join('')}</g>
      <g class="engineMark"><path transform="translate(137 31) scale(2.48)" fill="#0b7771" d="M1 36 21 1l5 9-15 26zM16 36l5-9 5 9zM24 22l5-9 13 23H32z"/><path transform="translate(137 25) scale(2.48)" fill="url(#eg)" d="M1 36 21 1l5 9-15 26zM16 36l5-9 5 9zM24 22l5-9 13 23H32z"/></g>
     </svg>
     <div class="engineInfo"><div class="engineName"><strong>LUMİNA Engine</strong><span>Deneysel</span></div>
      <h2 id="engine-title">${copy}</h2><p>${detail}</p></div>
     <form class="engineGet" action="/indir/engine" method="get"><button type="submit"><svg aria-hidden="true" viewBox="0 0 20 20" fill="currentColor"><path d="M1 1h8.2v8.2H1zM10.8 1H19v8.2h-8.2zM1 10.8h8.2V19H1zM10.8 10.8H19V19h-8.2z"/></svg>Windows için indir</button></form>
     <div class="engineSlider" role="region" aria-label="Uygulama görüntüleri">
      <button class="engineShot" type="button" aria-label="Ekran görüntüsünü büyüt">
       <img src="/engine-gallery/view-1.webp" width="1100" height="660" alt="LUMİNA Engine" decoding="async">
       <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M14 4h6v6m0-6-7 7M4 14v6h6m-6 0 7-7"/></svg>
      </button>
      <div class="engineNav"><button type="button" data-shift="-1" aria-label="Önceki ekran">‹</button><span class="sceneCaption">Çalışma alanı</span><span class="screenCount">01 / 06</span><button type="button" data-shift="1" aria-label="Sonraki ekran">›</button></div>
     </div>
     <dialog class="engineZoom" aria-label="LUMİNA Engine"><button type="button" class="exitShot" aria-label="Kapat">×</button><img alt="LUMİNA Engine"><div class="engineNav"><button type="button" data-shift="-1" aria-label="Önceki ekran">‹</button><span class="sceneCaption">Çalışma alanı</span><span class="screenCount"></span><button type="button" data-shift="1" aria-label="Sonraki ekran">›</button></div></dialog>
    </div>
  </section>`
  const serverPath = path.join(studio,'server.mjs')
  const baseServer = fs.readFileSync(serverPath,'utf8')
  const marker = "if(path.startsWith('/media/'))"
  if(!baseServer.includes(marker))throw Error('Stüdyo medya yolu bulunamadı')
  fs.copyFileSync(path.join(__dirname,'engine-download.mjs'),path.join(studio,'engine-download.mjs'))
  fs.writeFileSync(serverPath,"import {engineDownload} from './engine-download.mjs'\n"+baseServer.replace(marker,"if(path==='/indir/engine')return await engineDownload(req,res)\n  "+marker))
  const normalized = home.replace(/\r\n/g, '\n')
  if (!normalized.includes(anchor) || !normalized.includes('</head>')) throw Error('Stüdyo duyuru alanı bulunamadı')
  fs.writeFileSync(homePath, normalized.replace(anchor, '</div></div></section>\n' + notice + '\n<section class="wrap" id="galeri">')
    .replace('</head>', '<link rel="stylesheet" href="/engine-notice.css?v=6"><script defer src="/engine-gallery.js"></script></head>'))
  fs.copyFileSync(path.join(__dirname, 'engine-notice.css'), path.join(dist, 'engine-notice.css'))
  fs.cpSync(path.join(__dirname,'engine-gallery'),path.join(dist,'engine-gallery'),{recursive:true})
  fs.copyFileSync(path.join(__dirname,'engine-gallery.js'),path.join(dist,'engine-gallery.js'))
  fs.appendFileSync(path.join(dist, 'english.js'), '\nObject.assign(window.luminaEnglish,' + JSON.stringify({
    'Uygulama görüntüleri':'App screenshots','Ekran görüntüsünü büyüt':'Enlarge screenshot','Önceki ekran':'Previous screenshot','Sonraki ekran':'Next screenshot','Çalışma alanı':'Workspace','Proje kılavuzu':'Project guide','Üretim araçları':'Creation tools','Geri bildirim':'Feedback','İzinler':'Permissions','Açılış':'Intro',
    'Deneysel':'Experimental','Windows için indir':'Download for Windows',
    [copy]:'From idea to playable game.',
    [detail]:'Write code, preview your scene live and fix bugs in one place with LUMİNA Engine.'
  }) + ');\n')
  fs.copyFileSync(path.join(__dirname, 'lumina-form.js'), path.join(dist, 'lumina-form.js'))
  for (const page of ['index.html', 'iletisim.html']) {
    const target = path.join(dist, page)
    const html = fs.readFileSync(target, 'utf8')
    const form = '<form class="contactCard" action="/api/contact" method="POST">'
    if (!html.includes(form) || !html.includes('</body>')) throw Error('Beklenen iletişim formu bulunamadı ' + page)
    const action = '<form class="contactCard" action="https://formsubmit.co/82a7b274027541c0fc04481e9591336d" method="POST">' +
      '<input type="hidden" name="_next" value="https://lumina3dstudio.onrender.com/tesekkurler">' +
      '<input type="hidden" name="_url" value="https://lumina3dstudio.onrender.com/">' +
      '<input type="hidden" name="_subject" value="LUMİNA Studio · Geri bildirim">'
    fs.writeFileSync(target, html.replace(form, action).replace('</body>', '<script defer src="/lumina-form.js"></script></body>'))
  }
  for (const file of ['server.mjs', 'contact.mjs', 'dist/index.html', 'dist/studio.html', 'dist/locale.js', 'dist/release-sizes.json']) {
    if (!fs.statSync(path.join(studio, file)).size) throw Error('Eksik dosya ' + file)
  }
  const media = JSON.parse(fs.readFileSync(path.join(studio, 'dist/release-sizes.json'), 'utf8'))
  if (Object.keys(media).filter(n => n.endsWith('.glb')).length !== 946 ||
      !['lumina.mp4', 'lumina-en.mp4', 'poster.jpg', 'poster-en.jpg'].every(n => media[n]?.size > 0)) {
    throw Error('Stüdyo dosya listesi eksik')
  }
  console.log('LUMİNA Studio · site paketi hazır')
  return
}
const { version } = require('./package.json')
const out = path.join(__dirname, 'dist')
const required = [
  'index.html','robots.txt','sitemap.xml',
  'assets/fonts/dm-sans.ttf', 'assets/img/logo.png', 'assets/img/favicon.png',
  ...['lumina.css','lumina.js','lumina.mp4','poster.webp','tr.vtt','dashboard.webp',
      'verify.webp','style.webp','region.webp','lake.webp','harbor.webp'].map(name=>'assets/guide/'+name)
]
const html = fs.readFileSync(path.join(__dirname,'index.html'),'utf8')
if (!html.includes('v'+version) || !html.includes('/indir/windows') ||
    !html.includes('51676164') || !html.includes('/assets/guide/lumina.mp4')) throw Error('Site metadata does not match release')
for (const file of required) {
  if (!fs.statSync(path.join(__dirname,file)).size) throw Error('Missing asset '+file)
}
fs.rmSync(out,{recursive:true,force:true})
for (const file of required) {
  const dest = path.join(out,file)
  fs.mkdirSync(path.dirname(dest),{recursive:true})
  fs.copyFileSync(path.join(__dirname,file),dest)
}
console.log('LUMİNA v'+version+' · '+required.length+' dosya hazır')
