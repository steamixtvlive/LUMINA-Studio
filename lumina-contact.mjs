// Yalnızca Render sunucusu kullanır. Alıcı ve form içeriği günlüklere yazılmaz.
const destination = 'https://formsubmit.co/82a7b274027541c0fc04481e9591336d'
const site = 'https://lumina3dstudio.onrender.com'
let nextRequest = 0

export async function contact(req, res) {
  function done(status, text, extra = {}) {
    res.writeHead(status, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store', ...extra })
    res.end(text)
  }
  if (req.method !== 'POST') return done(405, 'Formu kullanarak gönder.', { Allow: 'POST' })
  if (req.headers.origin !== site) return done(403, 'Sayfayı yenileyip yeniden dene.')
  if (req.headers['content-type']?.split(';')[0].trim() !== 'application/x-www-form-urlencoded')
    return done(415, 'Form biçimi desteklenmiyor.')
  try {
    const chunks = []
    let size = 0
    for await (const chunk of req) {
      size += chunk.length
      if (size > 32768) return done(413, 'Mesajı kısalt.')
      chunks.push(chunk)
    }
    const form = new URLSearchParams(Buffer.concat(chunks).toString('utf8'))
    const email = form.get('email')?.trim()
    const message = form.get('message')?.trim()
    if (form.get('company') || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
        email.length > 254 || !message || message.length > 2500)
      return done(400, 'E-posta adresini ve mesajını kontrol et.')
    if (nextRequest > Date.now()) return done(429, 'Lütfen birkaç saniye sonra yeniden dene.', { 'Retry-After': '15' })
    nextRequest = Date.now() + 15000
    // Eski sekmelerden gelen gönderimi de yalnızca resmî form adresine aktar.
    return done(307, '', { Location: destination, 'Referrer-Policy': 'origin' })
  } catch {
    return done(400, 'Mesajı kontrol edip yeniden dene.')
  }
}
export function mountContact(server) { server.middlewares.use('/api/contact', contact) }
