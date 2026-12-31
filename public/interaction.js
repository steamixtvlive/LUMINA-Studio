// Sadece sayfa etkileşimini sınırlar. Kullanıcının tarayıcı ayarlarına dokunmaz.
(()=>{
 const input=e=>e.target instanceof Element&&e.target.closest('input,textarea,[contenteditable="true"]')
 const style=document.createElement('style')
 style.textContent='body,body *{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}body :is(input,textarea,[contenteditable="true"]){-webkit-user-select:text;user-select:text;-webkit-touch-callout:default}img{-webkit-user-drag:none}'
 document.head.append(style)
 document.addEventListener('contextmenu',e=>e.preventDefault(),true)
 for(const type of ['selectstart','copy','cut'])document.addEventListener(type,e=>{if(!input(e))e.preventDefault()},true)
 document.addEventListener('dragstart',e=>{if(e.target instanceof HTMLImageElement)e.preventDefault()},true)
 document.addEventListener('keydown',e=>{
  const key=e.key.toLowerCase(),mod=e.ctrlKey||e.metaKey
  if(key==='f12'||(mod&&(key==='u'||((e.shiftKey||e.altKey)&&['i','j','c','k'].includes(key)))))e.preventDefault()
 },true)
})()
