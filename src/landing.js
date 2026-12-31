import {holiday} from './holiday.js'
import './cardMask.js'
import './home.css'
import './finish.css'
import {catalog} from './catalog.js'
import {createElement,ArrowUpRight,Sparkles,Box,CircleCheck,LayoutGrid,ChevronLeft,ChevronRight,User,Play} from 'lucide'
const icons={arrow:ArrowUpRight,spark:Sparkles,box:Box,ok:CircleCheck,grid:LayoutGrid,left:ChevronLeft,right:ChevronRight,person:User,play:Play}
document.querySelectorAll('[data-ico]').forEach(i=>i.replaceWith(createElement(icons[i.dataset.ico])))
const rail=document.querySelector('#rail')
for(const c of catalog.filter(c=>c.key.startsWith('tripo-')).slice(0,15)){
 const a=document.createElement('a')
 a.href='/studio.html?pick='+c.key.slice(6)
 a.innerHTML='<img src="'+c.preview+'" alt="" loading="lazy" onerror="this.onerror=null;this.src=\'/logo.svg\'"><b>'+c.name+'</b><small>'+'3D model'+'</small>'
 a.append(createElement(Box));rail.append(a)
}
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let last=0,fraction=0,hold=0,inside=false
const width=()=>rail.children[1].offsetLeft-rail.children[0].offsetLeft
function advance(n){
 const w=width()
 if(n<0&&rail.scrollLeft<w){rail.prepend(rail.lastElementChild);rail.scrollLeft+=w}
 if(n>0&&rail.scrollLeft+w>=rail.scrollWidth-rail.clientWidth-1){
  rail.append(rail.firstElementChild);rail.scrollLeft-=w
 }
 rail.scrollBy({left:n*w,behavior:reduced.matches?'instant':'smooth'})
 hold=performance.now()+3500
}
for(const [id,n] of [['prev',-1],['next',1]])document.getElementById(id).onclick=()=>advance(n)
rail.onpointerenter=e=>{inside=e.pointerType==='mouse'}
rail.onpointerleave=()=>inside=false
rail.onpointerdown=()=>hold=performance.now()+7000
rail.onwheel=()=>hold=performance.now()+3500
let visible=false
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting}).observe(rail)
function slide(t){
 if(visible&&!inside&&!reduced.matches&&!rail.matches(':focus-within')&&t>hold){
  fraction+=Math.min(80,t-last)*.031
  if(fraction>=1){
   const dx=Math.floor(fraction);fraction-=dx;rail.scrollLeft+=dx
   const w=width()
   if(rail.scrollLeft>=w){rail.append(rail.firstElementChild);rail.scrollLeft-=w}
  }
 }
 last=t;requestAnimationFrame(slide)
}
requestAnimationFrame(slide)

const beta=document.querySelector('.betaBadge')
beta.addEventListener('click',()=>{document.querySelector('#sss details').open=true})

holiday()
