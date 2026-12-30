// Bu, FormSubmit'in HTML formları için verdiği herkese açık kimliktir.
(() => {
  const form = document.querySelector('form.contactCard')
  if (!form || !window.fetch || !window.FormData) return
  const status = document.createElement('p')
  status.style.cssText = 'font:inherit;font-size:14px;line-height:1.6;margin:10px 0 0;color:#a5f9e0'
  status.hidden = true
  status.setAttribute('role', 'status')
  status.setAttribute('aria-live', 'polite')
  form.append(status)

  function say(tr, en, error = false) {
    const english = /^en/i.test(document.documentElement.lang)
    status.style.color = error ? '#ffb7a8' : '#a5f9e0'
    status.textContent = english ? en : tr
    status.hidden = false
  }
  const btn = form.querySelector('button[type="submit"], button:not([type]), input[type="submit"]')
  function lock(value) {
    if (btn) btn.disabled = value
    form.setAttribute('aria-busy', String(value))
  }
  window.addEventListener('pageshow', event => { if (event.persisted) {lock(false); status.hidden = true} })
  form.addEventListener('submit', async event => {
    event.preventDefault()
    if (form.getAttribute('aria-busy') === 'true') return
    const data = new FormData(form)
    if (data.get('company')) return
    const email = String(data.get('email') || '').trim()
    const message = String(data.get('message') || '').trim()
    if (!email || email.length > 254 || !message || message.length > 2500 || !form.checkValidity()) {
      say('E-posta adresini ve mesajını kontrol et.', 'Check your email and message.', true)
      return
    }
    lock(true)
    say('Mesajın gönderiliyor…', 'Sending your message…')
    const timer = setTimeout(() => say('İletim sürüyor. Lütfen sayfayı açık tut.', 'Still sending. Please keep this page open.'), 8500)
    try {
      const response = await fetch('https://formsubmit.co/ajax/82a7b274027541c0fc04481e9591336d', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        credentials: 'omit',
        body: JSON.stringify({ email, message, _url: 'https://lumina3dstudio.onrender.com/', _subject: 'LUMİNA Studio · Geri bildirim', _template: 'table' }),
        ...(typeof AbortSignal !== 'undefined' && AbortSignal.timeout ? { signal: AbortSignal.timeout(130000) } : {})
      })
      const result = await response.json()
      if (!response.ok || String(result?.success) !== 'true') throw Error('delivery')
      form.reset()
      say('Mesajın alındı. Teşekkürler!', 'Message received. Thank you!')
      location.assign('/tesekkurler')
    } catch {
      lock(false)
      say('İletimi doğrulayamadık. Mesajın burada duruyor. Lütfen daha sonra tekrar dene.',
        'Delivery could not be confirmed. Your message is still here. Please try again later.', true)
    } finally {
      clearTimeout(timer)
    }
  })
})()
