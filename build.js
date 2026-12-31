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
  const copy = 'Yeni oyun motorumuz için LUMİNA Escobar beta modeliyle çalışan bir yapay zekâ ajanı geliştiriyoruz.'
  const notice = `<aside class="engineNotice" aria-labelledby="engine-title">
    <svg aria-hidden="true" width="44" height="48" viewBox="0 0 44 48" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round">
      <path d="M22 3 41 14 22 25 3 14Z" fill="currentColor" fill-opacity=".16"/>
      <path d="M3 14v20l19 11 19-11V14M22 25v20M3 24l19 11 19-11" opacity=".65"/>
      <path d="m15 14 7-4 7 4-7 4Z" fill="currentColor"/>
    </svg>
    <div><div class="engineName"><strong id="engine-title">LUMİNA Engine</strong><span>Çok yakında</span></div>
    <small>${copy}</small></div>
  </aside>`
  const normalized = home.replace(/\r\n/g, '\n')
  if (!normalized.includes(anchor) || !normalized.includes('</head>')) throw Error('Stüdyo duyuru alanı bulunamadı')
  fs.writeFileSync(homePath, normalized.replace(anchor, notice + anchor)
    .replace('</head>', '<link rel="stylesheet" href="/engine-notice.css"><script defer src="/aura.js"></script></head>'))
  for (const file of ['aura.js', 'aura-eyes.webp']) {
    fs.copyFileSync(path.join(__dirname, file), path.join(dist, file))
  }
  fs.copyFileSync(path.join(__dirname, 'engine-notice.css'), path.join(dist, 'engine-notice.css'))
  fs.appendFileSync(path.join(dist, 'english.js'), '\nObject.assign(window.luminaEnglish,' + JSON.stringify({
    'Çok yakında': 'Coming soon',
    [copy]: 'We’re building an AI agent for our new game engine, powered by the LUMİNA Escobar beta model.'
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
