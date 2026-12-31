(()=>{
 const area=document.querySelector('.engineBand')
 if(!area)return
 const shell=area.querySelector('.engineSlider'),shot=shell.querySelector('.engineShot img'),zoom=area.querySelector('dialog'),big=zoom.querySelector('img')
 const titles=[['Çalışma alanı','Workspace'],['Proje kılavuzu','Project guide'],['Üretim araçları','Creation tools'],['Geri bildirim','Feedback'],['İzinler','Permissions'],['Açılış','Intro']]
 const reduce=matchMedia('(prefers-reduced-motion:reduce)')
 let index=0,timer=0,pending=0,visible=false,over=false
 function caption(){
  const en=document.documentElement.lang.startsWith('en')
  area.querySelectorAll('.sceneCaption').forEach(el=>{el.textContent=titles[index][+en]})
  area.querySelectorAll('.screenCount').forEach(el=>{el.textContent='0'+(index+1)+' / 06'})
 }
 function schedule(){
  clearTimeout(timer)
  if(!visible||document.hidden||zoom.open||over||reduce.matches||shell.contains(document.activeElement))return
  timer=setTimeout(()=>step(1),4200)
 }
 async function step(n){
  const id=++pending,to=(index+n+titles.length)%titles.length
  const img=new Image()
  img.src='/engine-gallery/view-'+(to+1)+'.webp'
  try{await img.decode()}catch{schedule();return}
  if(pending!==id)return
  index=to
  shot.src=img.src
  if(zoom.open)big.src=img.src
  caption()
  if(!reduce.matches)(zoom.open?big:shot).animate([{opacity:.45,transform:'translateX('+(n*5)+'%)'},{opacity:1,transform:'none'}],{duration:360,easing:'ease-out'})
  schedule()
 }
 shell.querySelector('.engineShot').onclick=()=>{++pending;big.src=shot.src;caption();zoom.showModal();schedule()}
 zoom.querySelector('.exitShot').onclick=()=>zoom.close()
 zoom.addEventListener('close',schedule)
 zoom.addEventListener('click',e=>{if(e.target===zoom)zoom.close()})
 area.querySelectorAll('[data-shift]').forEach(b=>b.onclick=()=>step(+b.dataset.shift))
 for(const node of [shell,zoom]){
  node.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();step(e.key==='ArrowRight'?1:-1)}})
  let start
  node.addEventListener('touchstart',e=>{start=e.touches[0].clientX},{passive:true})
  node.addEventListener('touchend',e=>{const dx=e.changedTouches[0].clientX-start;if(Math.abs(dx)>40)step(dx<0?1:-1)},{passive:true})
 }
 new IntersectionObserver(([v])=>{visible=v.isIntersecting;schedule()}).observe(shell)
 shell.addEventListener('mouseenter',()=>{over=true;schedule()})
 shell.addEventListener('mouseleave',()=>{over=false;schedule()})
 shell.addEventListener('focusin',schedule)
 shell.addEventListener('focusout',()=>setTimeout(schedule,0))
 document.addEventListener('visibilitychange',schedule)
 reduce.addEventListener('change',schedule)
 new MutationObserver(caption).observe(document.documentElement,{attributes:true,attributeFilter:['lang']})
 caption()
})()
