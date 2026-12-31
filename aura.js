// Aura'nın kapalı gözlü asıl portresi yüklenene kadar katmanı gösterme.
;(async () => {
  const art = document.querySelector('.hero .art')
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  if (!art || !Element.prototype.animate || !window.IntersectionObserver) return
  if (motion.matches) await new Promise(done => motion.addEventListener('change', done, {once: true}))

  const portrait = new Image()
  const frames = new Image()
  portrait.src = '/reference.png'
  frames.src = '/aura-eyes.webp'
  try {
    await Promise.all([portrait.decode(), frames.decode()])
  } catch { return }
  if (portrait.naturalWidth !== 1536 || portrait.naturalHeight !== 1024 ||
      frames.naturalWidth !== 288 || frames.naturalHeight !== 2496) return

  // 1536 × 1024 portrede (888, 260) konumundaki 144 × 96 alan. Her kare 2x.
  const layer = document.createElement('span')
  const eyes = document.createElement('span')
  layer.setAttribute('aria-hidden', 'true')
  layer.style.cssText = 'position:absolute;right:0;aspect-ratio:3/2;pointer-events:none'
  eyes.style.cssText = 'position:absolute;left:57.8125%;top:25.390625%;width:9.375%;height:9.375%;overflow:hidden'
  frames.alt = ''
  frames.style.cssText = 'display:block;width:100%;height:1300%;max-height:none;max-width:none'
  eyes.append(frames)
  layer.append(eyes)
  // Portreyi taşıyan CSS'in gerçek kırpma oranı ve hizası mobilde değişiyor.
  function align() {
    const style = getComputedStyle(art)
    const [width] = style.backgroundSize.split(' ')
    const y = style.backgroundPositionY
    layer.style.width = width
    layer.style.top = y
    layer.style.transform = 'translateY(-' + y + ')'
  }
  align()
  window.addEventListener('resize', align, {passive: true})
  art.append(layer)

  // Üst kapak daha hızlı kapanır. Göz bebeği her karede aynı noktada kalır.
  const closed = 'translateY(0%)'
  const open = 'translateY(' + (-1200 / 13) + '%)'
  const times = [
    [0, closed], [150, closed], [590, open],
    [3470, open], [3570, closed], [3620, closed], [3810, open],
    [8370, open], [8460, closed], [8500, closed], [8660, open],
    [11560, open], [11670, closed], [11730, closed], [11940, open],
    [17350, open], [17500, closed]
  ]
  const animation = frames.animate(times.map(([time, transform]) => ({
    offset: time / 17500, transform, easing: 'steps(12, end)'
  })), {duration: 17500, iterations: Infinity})
  let visible = false
  function update() {
    layer.hidden = motion.matches
    if (motion.matches || !visible || document.hidden) animation.pause()
    else animation.play()
  }
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    update()
  })
  observer.observe(art)
  motion.addEventListener('change', update)
  document.addEventListener('visibilitychange', update)
  update()
})()
