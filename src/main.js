import('./editor.js').catch(error=>{
 console.error(error)
 const p=document.createElement('p')
 p.style.cssText='margin:auto;padding:3rem;font:16px system-ui;color:white'
 p.textContent='Stüdyo açılamadı. '+(error.message.includes('WebGL')?'WebGL 2 desteğini ve tarayıcının donanım hızlandırmasını kontrol et.':error.message)
 document.querySelector('#app').replaceChildren(p)
})
