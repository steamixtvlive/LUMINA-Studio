const fs = require('node:fs')
const path = require('node:path')
// Aynı depo iki siteye bağlı. Yalnızca 3D hizmetinde Stüdyo paketini aç.
if (process.env.RENDER_EXTERNAL_HOSTNAME === 'lumina3dstudio.onrender.com') {
  const { execFileSync } = require('node:child_process')
  execFileSync('tar', ['-xzf', 'lumina-studio.tar.gz'], { cwd: __dirname, stdio: 'inherit' })
  const studio = path.join(__dirname, 'lumina-studio')
  // Form aktarımını büyük model ve arayüz paketinden bağımsız güncelle.
  fs.copyFileSync(path.join(__dirname, 'lumina-contact.mjs'), path.join(studio, 'contact.mjs'))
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
