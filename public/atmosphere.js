(()=>{
 const key='lumina-theme-v1',modes={fireflies:'Ateş böcekleri',snow:'Kar yağışı',sky:'Yıldızlar',aurora:'Kutup ışıkları',blizzard:'Kış fırtınası',petals:'Bahar yaprakları',rain:'Yağmur',meteors:'Kayan yıldızlar',bubbles:'Su küreleri',none:'Hareketsiz'}
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const style=document.createElement('style')
 style.textContent=`
 #skyFX{inset:0;position:fixed;pointer-events:none;z-index:15;width:100vw;height:100vh;opacity:.96}
 #themePicker{position:fixed;bottom:22px;left:22px;z-index:29;font-family:Inter,system-ui,sans-serif;font-size:13px;color:#ebf5f5;line-height:1.45}
 #themePicker button{display:flex;align-items:center;justify-content:flex-start;gap:9px;border:0;background:transparent;border-radius:11px;padding:0 12px;color:#ced8df;cursor:pointer;font:inherit;height:39px;width:100%}
 #themePicker button:hover,#themePicker [aria-pressed=true]{color:#7df8d7;background:#73dcbe12}
 #themePicker>button{display:flex;width:auto;background:#141d24ed;backdrop-filter:blur(18px);border:1px solid #63808066;border-radius:22px;color:#f0fbff;box-shadow:0 6px 18px #0004;letter-spacing:-.01em}
 #themePicker svg{width:19px;height:19px;color:#92eee4}
 #themeOptions{position:absolute;left:0;bottom:50px;background:#101a21f7;border:1px solid #3b525c;border-radius:19px;box-shadow:0 18px 60px #0007;backdrop-filter:blur(20px);padding:9px;width:221px;max-height:75vh;overflow:auto}
 #themeOptions strong{display:block;font-size:13px;margin:8px 11px}
 #themeOptions [aria-pressed=true]:after{content:'✓';margin-left:auto}
 #themeOptions:not([hidden]){animation:popSky .22s ease-out}
 @keyframes popSky{from{opacity:0;transform:translateY(6px)}}
 @media(max-width:740px){#themePicker{left:11px;bottom:12px}#themePicker>button span{display:none}#themePicker>button{width:40px;padding:0;justify-content:center}}
 @media print{#skyFX,#themePicker{display:none}}`
 document.head.append(style)
 const sky=document.createElement('canvas'),ui=document.createElement('div')
 sky.id='skyFX';sky.setAttribute('aria-hidden','true');ui.id='themePicker'
 ui.innerHTML='<button aria-label="Arka plan teması" aria-expanded="false" aria-controls="themeOptions"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M10 3c0 5-2 8-7 8 5 0 7 3 7 8 0-5 2-8 7-8-5 0-7-3-7-8Z M19 2v6m-3-3h6M19 15v6m-3-3h6"/></svg><span>Tema</span></button><div id="themeOptions" hidden><strong>Arka plan teması</strong>'+Object.entries(modes).map(([k,t])=>'<button data-sky="'+k+'">'+t+'</button>').join('')+'</div>'
 document.body.append(sky,ui)
 const menu=ui.lastChild,toggle=ui.firstChild
 const prefs=()=>{try{return localStorage.getItem(key)}catch{return null}}
 const close=()=>{menu.hidden=true;toggle.setAttribute('aria-expanded','false')}
 toggle.onclick=()=>{menu.hidden=!menu.hidden;toggle.setAttribute('aria-expanded',String(!menu.hidden))}
 document.addEventListener('pointerdown',e=>{if(!ui.contains(e.target))close()})
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!menu.hidden){close();toggle.focus()}})
 let mode='',width=0,height=0,particles=[],timer=0,last=0,age=0
 const ctx=sky.getContext('2d')
 function size(){
  width=sky.width=innerWidth;height=sky.height=innerHeight
  particles=Array.from({length:Math.min(185,Math.max(60,Math.trunc(width*height/7200)))},()=>({x:Math.random()*width,y:Math.random()*height,d:Math.random(),p:Math.random()*6.28}))
 }
 function frame(t){
  timer=requestAnimationFrame(frame)
  if(t-last<32)return
  const dt=Math.min(65,t-last)*.001;last=t;age+=dt;ctx.clearRect(0,0,width,height)
  if(mode==='aurora'){
   for(let j=0;j<3;j++){
    const x=width*(.25+j*.29+.17*Math.sin(age*.23+j)),y=height*(.23+.22*Math.cos(age*.2+j))
    const g=ctx.createRadialGradient(x,y,0,x,y,Math.max(width,height)*.5)
    g.addColorStop(0,['#2efeb326','#7483ff28','#52e0f522'][j]);g.addColorStop(1,'transparent')
    ctx.fillStyle=g;ctx.fillRect(0,0,width,height)
   }
   return
  }
  const snow=mode==='snow'||mode==='blizzard',fast=mode==='blizzard'
  for(const f of particles){
   if(snow){f.y+=dt*((fast?58:22)+f.d*(fast?126:58));f.x+=dt*((fast?76:9)+22*Math.cos(f.p+age*.7));if(f.y>height+4){f.y=-4;f.x=Math.random()*width}}
   if(snow&&f.x>width)f.x=0
   if(mode==='rain'||mode==='meteors'){
    const rain=mode==='rain'
    if(!rain&&f.d<.94){ctx.fillStyle='#a1cbffa8';ctx.fillRect(f.x,f.y,1.6,1.6);continue}
    const a=rain?-5:-51,b=rain?18:30
    f.y+=dt*b*(14+f.d*18);f.x+=dt*a*(14+f.d*18)
    if(f.y>height+60||f.x< -65){f.y=0;f.x=Math.random()*(width+210)}
    const g=ctx.createLinearGradient(f.x,f.y,f.x+a,f.y+b)
    g.addColorStop(0,'transparent');g.addColorStop(1,rain?'#97cbff98':'#96e9ffee')
    ctx.strokeStyle=g;ctx.lineWidth=rain?.7+f.d:2;ctx.beginPath();ctx.moveTo(f.x,f.y);ctx.lineTo(f.x+a,f.y+b);ctx.stroke();continue
   }
   if(mode==='petals'){
    f.y+=dt*(20+43*f.d);f.x+=dt*26*Math.sin(f.p+age);if(f.y>height+8){f.y=-8;f.x=Math.random()*width}
    ctx.fillStyle=f.d>.53?'#ffabb586':'#ffddc49a';ctx.beginPath();ctx.ellipse(f.x,f.y,1.4+f.d*4,1.7+Math.sin(f.p+age),age+f.p,0,6.29);ctx.fill();continue
   }
   if(mode==='fireflies'||mode==='bubbles'){
    const glow=mode==='fireflies'
    f.y-=dt*(9+27*f.d);f.x+=dt*15*Math.sin(f.p+age);if(f.y< -15){f.y=height+12;f.x=Math.random()*width}
    const blink=glow?.77+.23*Math.sin(age*(1.1+f.d)+f.p):1
    const size=(2+f.d*9)*blink,x=f.x,y=f.y,g=ctx.createRadialGradient(x,y,0,x,y,size)
    g.addColorStop(0,glow?'#ffdf79ef':'#62dbea06');g.addColorStop(glow?.35:.88,glow?'#fdc23740':'#93e9ff27');g.addColorStop(1,glow?'transparent':'#c7f3ffb8');ctx.fillStyle=g
    ctx.beginPath();ctx.arc(x,y,size,0,Math.PI*2);ctx.fill();continue
   }
   if(snow&&f.d>.92){
    ctx.strokeStyle='#def2ff9c';ctx.lineWidth=1;ctx.beginPath()
    for(let i=0;i<3;i++){const a=f.p+age*.36+i*1.047,r=5.3+2*Math.sin(f.p),x=Math.cos(a)*r,y=Math.sin(a)*r;ctx.moveTo(f.x-x,f.y-y);ctx.lineTo(f.x+x,f.y+y)}
    ctx.stroke();continue
   }
   ctx.fillStyle='rgba(212,239,255,'+(snow?.28+f.d*.64:.56+.42*Math.cos(f.p+age*(.5+f.d)))+')'
   ctx.beginPath();ctx.arc(f.x,f.y,.6+f.d*(snow?2.35:1.6),0,Math.PI*2);ctx.fill()
  }
 }
 function sync(){
  const hub=document.getElementById('hub'),studio=location.pathname.endsWith('studio.html')
  ui.hidden=studio&&(!hub||hub.hidden)
  sky.hidden=ui.hidden||mode==='none'||document.hidden||!!document.querySelector('video:not([data-stop])')&&Array.from(document.querySelectorAll('video')).some(v=>!v.paused)
  cancelAnimationFrame(timer)
  if(!sky.hidden)timer=requestAnimationFrame(frame)
 }
 function choose(v){
  mode=Object.hasOwn(modes,v)?v:reduced.matches?'none':'fireflies'
  for(const button of menu.querySelectorAll('button'))button.setAttribute('aria-pressed',String(button.dataset.sky===mode))
  document.documentElement.dataset.skyMode=mode;toggle.title='Tema · '+modes[mode];close();sync()
 }
 menu.onclick=e=>{const v=e.target.dataset.sky;if(v){try{localStorage.setItem(key,v)}catch{}choose(v);toggle.focus()}}
 const watch=()=>{const hub=document.getElementById('hub');if(!hub)return false;new MutationObserver(sync).observe(hub,{attributes:true,attributeFilter:['hidden']});sync();return true}
 if(location.pathname.endsWith('studio.html')&&!watch()){const obs=new MutationObserver(()=>{if(watch())obs.disconnect()});obs.observe(document.body,{childList:true,subtree:true})}
 addEventListener('resize',size);addEventListener('storage',e=>{if(e.key===key)choose(e.newValue)})
 for(const ev of ['visibilitychange','pause','play','ended','fullscreenchange'])document.addEventListener(ev,sync,true)
 size();choose(prefs())
})()