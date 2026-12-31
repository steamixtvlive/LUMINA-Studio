(()=>{
 const dict=window.luminaEnglish,root=document.documentElement
 const read=k=>{try{return localStorage.getItem(k)}catch{return null}}
 const save=(k,v)=>{try{localStorage.setItem(k,v)}catch{/* Private browsing */}}
 let language=read('lumina-locale')==='en'?'en':'tr',voice=read('lumina-voice')||language
 const originals=new WeakMap()
 const translate=t=>Object.hasOwn(dict,t)?dict[t]:t.split(' · ').map(x=>(dict[x]||x).replace(/(\d[.\d]*) üçgen/g,'$1 triangles').replace(/Tümünü gör/g,'See all').replace(/(\d+) hareket/g,'$1 motions').replace(/(\d+) model$/g,'$1 models').replace(/(\d+) stil/g,'$1 styles').replace(/(\d+) materyal/g,'$1 materials').replace(/(\d+) kombin/g,'$1 looks').replace(/Tabanca/g,'Pistol').replace(/Makineli tüfek/g,'Machine gun').replace(/Lazer tabancası/g,'Laser pistol').replace(/Toplu tabanca/g,'Revolver').replace(/Makineli tabanca/g,'Submachine gun').replace(/Işın tüfeği/g,'Beam rifle').replace('REHBER','GUIDE').replace('POLİTİKALAR','POLICIES')).join(' · ')
 function replace(n,prop){
  const v=prop?n.getAttribute(prop):n.nodeValue
  if(!v?.trim())return
  const cache=originals.get(n)||{},key=prop||'label',old=cache[key]
  const tr=old&&old.last===v?old.tr:v
  const text=tr.trim()
  const next=language==='tr'?tr:tr.replace(text,()=>translate(text))
  if(next!==v){if(prop)n.setAttribute(prop,next);else n.nodeValue=next}
  if(next!==tr||old){cache[key]={tr,last:next};originals.set(n,cache)}
 }
 function localize(n){
  if(n.nodeType===3){if(!n.parentElement?.closest('script,style,svg,.langChoice,.audioLocale'))replace(n);return}
  if(n.nodeType!==1||n.matches('script,style,canvas,svg,[data-locale-picker],.audioLocale,[contenteditable=true]'))return
  for(const key of ['placeholder','aria-label','title','alt'])if(n.hasAttribute(key))replace(n,key)
  for(const c of n.childNodes)localize(c)
 }
 function controls(voicePicker=false){
  const group=document.createElement('div')
  group.setAttribute('role','group')
  group.className=voicePicker?'audioLocale':'langChoice'
  if(!voicePicker)group.dataset.localePicker='true'
  group.innerHTML=(voicePicker?'<span></span>':'')+['tr','en'].map((k,i)=>'<button type="button" lang="'+k+'" data-lang="'+k+'" title="'+(i?'English':'Türkçe')+'">'+(voicePicker?(i?'English':'Türkçe'):k.toUpperCase())+'</button>').join('')
  group.onclick=e=>{
   const next=e.target.dataset.lang
   if(!next)return
   e.stopPropagation()
   if(voicePicker){voice=next;save('lumina-voice',next);setVoice()}
   else{language=next;save('lumina-locale',next);voice=next;save('lumina-voice',next);refresh()}
   mark()
  }
  return group
 }
 const video=document.querySelector('#tanitim video')
 let current='tr',seek
 function setVoice(){
  if(!video)return
  document.querySelector('#tanitim .badge').textContent=language==='tr'?'40 sn · Stüdyo turu':'40 sec · Studio tour'
  if(voice===current)return
  current=voice
  const en=voice==='en',pos=video.currentTime,playing=!video.paused,rate=video.playbackRate
  const track=video.querySelector('track'),show=track.track.mode==='showing'
  video.pause()
  video.poster=en?'/poster-en.jpg':'/poster.jpg'
  video.querySelector('source').src=en?'/lumina-en.mp4':'/lumina.mp4'
  track.srclang=voice;track.label=en?'English':'Türkçe';track.src='/'+voice+'.vtt'
  if(seek)video.removeEventListener('loadedmetadata',seek)
  seek=()=>{video.currentTime=Math.min(pos,video.duration);video.playbackRate=rate;if(show)track.track.mode='showing';if(playing)video.play().catch(()=>{})}
  video.addEventListener('loadedmetadata',seek,{once:true})
  video.preload=pos||playing?'auto':'metadata'
  video.load()
 }
 function mark(){
  for(const g of document.querySelectorAll('.langChoice,.audioLocale')){
   const narration=g.matches('.audioLocale'),en=language==='en'
   if(narration)g.querySelector('span').textContent=en?'Audio':'Ses'
   g.setAttribute('aria-label',narration?(en?'Narration':'Anlatım dili'):(en?'Language':'Dil'))
   for(const b of g.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.lang===(narration?voice:language)))
  }
 }
 function attach(){
  for(const el of document.querySelectorAll('body.landing header .nav,body.reading header,.pageHead,#hub .packtop,#app>header')){
   if(el.querySelector('.langChoice'))continue
   const holder=controls()
   if(el.matches('.nav'))el.querySelector('.primary').before(holder)
   else if(el.matches('.packtop'))el.querySelector('.space').after(holder)
   else el.append(holder)
   mark()
  }
 }
 const orig=document.title
 function refresh(){
  root.lang=language
  document.title=language==='tr'?orig:dict[orig.split(' · ')[0]]?dict[orig.split(' · ')[0]]+' · LUMİNA':'LUMİNA Studio'
  localize(document.body)
  attach();setVoice();mark()
 }
 if(video)document.querySelector('#tanitim .primary').before(controls(true))
 refresh()
 new MutationObserver(records=>{
  let changed=false
  for(const r of records){
   if(r.target.parentElement?.closest('.langChoice,.audioLocale,script,style,svg'))continue
   if(r.type==='characterData'){if(language==='en')localize(r.target);continue}
   for(const n of r.addedNodes){
    if(n.nodeType===1&&(n.matches('header,.packtop')||n.querySelector('header,.packtop')))changed=true
    if(language==='en')localize(n)
   }
  }
  if(changed)attach()
 }).observe(document.body,{subtree:true,childList:true,characterData:true})
})()
