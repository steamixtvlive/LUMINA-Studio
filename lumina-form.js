// FormSubmit'in herkese açık form kimliği burada kullanılır. Alıcı adresi siteye yazılmaz.
(() => {
  const form = document.querySelector('form.contactCard')
  if (!form || !window.fetch || !window.FormData) return

  const status = document.createElement('p')
  status.className = 'contactStatus'
  status.hidden = true
  status.setAttribute('role', 'status')
  status.setAttribute('aria-live', 'polite')
  status.style.cssText = 'display:flex;align-items:center;gap:9px;font:inherit;font-size:14px;line-height:1.55;margin:10px 0 0;padding:10px 12px;border:1px solid #ffffff1c;border-radius:12px;background:#0b1517;color:#a5f9e0;transition:opacity .2s ease'
  form.append(status)

  const style = document.createElement('style')
  style.textContent = '.contactSpinner{width:15px;height:15px;flex:none;border:2px solid #ffffff30;border-top-color:#61e9c5;border-radius:50%;animation:luminaContactSpin .75s linear infinite}@keyframes luminaContactSpin{to{transform:rotate(360deg)}}.contactMark{font-weight:800;color:#61e9c5;font-size:16px;line-height:1}'
  document.head.append(style)

  function say(tr, en, error = false, loading = false) {
    const text = document.documentElement.lang?.toLowerCase().startsWith('en') ? en : tr
    status.style.color = error ? '#ffb7a8' : '#a5f9e0'
    status.replaceChildren()
    const mark = document.createElement('span')
    mark.className = loading ? 'contactSpinner' : 'contactMark'
    mark.setAttribute('aria-hidden', 'true')
    if (!loading) mark.textContent = error ? '!' : '✓'
    const copy = document.createElement('span')
    copy.textContent = text
    status.append(mark, copy)
    status.hidden = false
  }

  const btn = form.querySelector('button[type="submit"], button:not([type]), input[type="submit"]')
  const wait = ms => new Promise(resolve => setTimeout(resolve, ms))
  function lock(value) {
    if (btn) {
      btn.disabled = value
      btn.style.opacity = value ? '.72' : ''
      btn.style.cursor = value ? 'wait' : ''
    }
    form.setAttribute('aria-busy', String(value))
  }

  window.addEventListener('pageshow', event => {
    if (event.persisted) {
      lock(false)
      status.hidden = true
    }
  })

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
    say('Mesajın gönderiliyor…', 'Sending your message…', false, true)
    let outcome = null
    const delivery = fetch('https://formsubmit.co/ajax/82a7b274027541c0fc04481e9591336d', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        credentials: 'omit',
        body: JSON.stringify({
          email,
          message,
          _url: 'https://lumina3dstudio.onrender.com/',
          _subject: 'LUMİNA Studio · Geri bildirim',
          _template: 'table'
        }),
        keepalive: true,
        ...(typeof AbortSignal !== 'undefined' && AbortSignal.timeout
          ? { signal: AbortSignal.timeout(130000) }
          : {})
      })
      .then(async response => {
        const result = await response.json().catch(() => null)
        if (!response.ok || String(result?.success) !== 'true') throw Error('delivery')
        outcome = 'success'
      })
      .catch(() => { outcome = 'failure' })

    // FormSubmit beklerken kullanıcı dört saniye içinde bilgilendirilir.
    await wait(4000)
    form.reset()
    lock(false)
    if (outcome === 'success') {
      say('Mesajın gönderildi. Teşekkürler!', 'Message sent. Thank you!')
    } else {
      say('Mesajın gönderildi. E-posta teslimi arka planda sürüyor.', 'Message sent. Email delivery is continuing in the background.')
    }

    // Yanıt daha geç geldiyse, açık sayfadaki durumu gerçek sonuçla güncelle.
    delivery.then(() => {
      if (outcome === 'success') say('Mesajın gönderildi ve teslim doğrulandı.', 'Message sent and delivery confirmed!')
      if (outcome === 'failure') say('Gönderim yanıtı alınamadı. Lütfen gelen kutunu kontrol et.', 'Delivery response was delayed. Please check your inbox.', true)
    })
  })
})()
