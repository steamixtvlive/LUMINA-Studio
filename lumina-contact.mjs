// Yalnızca Render sunucusu kullanır. Alıcı ve form içeriği günlüklere yazılmaz.
const address = process.env.LUMINA_CONTACT?.trim()
const site = 'https://lumina3dstudio.onrender.com'
let nextRequest = 0

export async function contact(req, res) {
  function done(status, text, extra = {}) {
    res.writeHead(status, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store', ...extra })
    res.end(text)
  }
  if (!address) return done(503, 'İletişim hizmeti henüz yapılandırılmadı.')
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
    // Sunucudan gönderimde tarayıcının sayfa bilgisi otomatik aktarılmaz.
    // Doğrulanmış ana sayfa kullanılır. Kullanıcının gönderdiği URL'ye güvenilmez.
    const page = site + '/'
    const url = 'https://formsubmit.co/ajax/' + encodeURIComponent(address).replace('%40', '@')
    const response = await fetch(url, {
      method: 'POST', redirect: 'error',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json', Origin: site, Referer: page },
      body: JSON.stringify({ email, message, _url: page, _subject: 'LUMİNA Studio · Geri bildirim', _template: 'table' }),
      signal: AbortSignal.timeout(85000)
    })
    const result = await response.json().catch(() => null)
    if (response.ok && String(result?.success) === 'true')
      return done(303, '', { Location: '/tesekkurler' })
    const reason = !result ? 'non-json' : /activat|confirm/i.test(result.message) ? 'activation' :
      /web server|referr|form url/i.test(result.message) ? 'origin' :
      /limit|too many/i.test(result.message) ? 'limit' : 'rejected'
    console.warn('LUMINA contact', response.status, reason)
  } catch (error) {
    console.warn('LUMINA contact', error.name === 'TimeoutError' ? 'timeout' : 'transport')
  }
  return done(502, 'İletim doğrulanamadı. Lütfen mesajını sakla ve daha sonra yeniden dene.')
}
export function mountContact(server) { server.middlewares.use('/api/contact', contact) }
