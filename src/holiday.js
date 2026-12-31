import './holiday.css'

// Yılbaşı süsü yalnızca 24 Aralık 2026 – 7 Ocak 2027 aralığında görünür.
export function holiday(today=new Date()){
 if(today<new Date(2026,11,24)||today>=new Date(2027,0,8))return
 const banner=document.createElement('aside')
 banner.className='wrap yuletide'
 let stars='',pines=''
 for(let i=0;i<55;i++)stars+='<circle cx="'+(i*131%680)+'" cy="'+(6+i*31%105)+'" r="'+(.5+(i%5)*.23)+'" opacity="'+(.32+i%7*.1)+'"/>'
 for(let i=0;i<39;i++)pines+='<use href="#pine" transform="translate('+i*18+' 159) scale('+(0.38+(i*19%29)/33)+')" fill="'+(i%2?'#0a2a31':'#0b202a')+'"/>'
 banner.innerHTML=`<div class="wish"><small>✦ &nbsp; LUMİNA &nbsp; · &nbsp; 2027</small><strong>Yeni yılınız kutlu olsun!</strong></div>
 <svg aria-hidden="true" viewBox="0 0 680 156">
  <defs>
   <radialGradient id="aura"><stop stop-color="#ffe39b" stop-opacity=".59"/><stop offset="1" stop-color="#ffdd89" stop-opacity="0"/></radialGradient>
   <linearGradient id="luna" x2=".5" y2="1"><stop stop-color="#fffde3"/><stop offset="1" stop-color="#ffda8b"/></linearGradient>
   <path id="pine" d="M-2 0v-8h-14l10-12h-7l10-15h-6l9-18 9 18H4l10 15H7L17-8H2v8Z"/>
   <g id="stag" stroke-linecap="round" stroke-linejoin="round">
    <g stroke="#382126" stroke-width="3" fill="none"><path d="M9 4L1 11l-12 2m45-9 7 6h11"/><path class="hoof" d="M8 4l-4 9-10 8M32 5l4 8-5 8"/></g>
    <path fill="#301b21" d="M2-3l-8-6 2 8 5 3q3 9 22 5 13 5 16-9l5-9q7 4 12-3l-9-4q-4-7-9-1l-9-4 5 6-9 11Q9-10 2-3Z"/>
    <path fill="#fff1ca" d="M36-13q1 6-4 13 6-1 9-12Z"/>
    <path stroke="#4d3020" stroke-width="2" fill="none" d="M43-18q-4-12-17-12m9 2-3-7m6 9 4-9m-1 11 7-5m-9 2-3-8"/>
    <path stroke="#db4547" stroke-width="3" d="M29-10l10 6"/><circle cx="38" cy="-2" r="2.3" fill="#ffcd53"/><circle cx="55" cy="-15" r="2.3" fill="#ff543e"/>
   </g>
  </defs>
  <g fill="#fff2c5">${stars}</g>
  <circle cx="428" cy="77" r="148" fill="url(#aura)"/><circle cx="428" cy="77" r="61" fill="url(#luna)"/>
  <path fill="#42717b" d="M0 146l76-34 27 9 44-23 115 37 37-22 77 16 58-21 25 11 42-32 65 41 82-61 52 33v80H0Z"/>
  <path fill="#a1cfc8" d="M467 112l34-25 27 17-23-8-2 8-8-6-14 10 6-8zm128-6 53-39 32 21-31-11-5 10-4-6z"/>
  <path fill="#18414d" d="M0 127q125-26 273 7t246-11 161 2v35H0Z"/>${pines}
  <g class="flight"><g transform="translate(273 86) rotate(-6)">
   <path d="M-158 10Q-96 3-7 2M-96 16L-14 9" stroke="#fff4b0" stroke-width="1.2" stroke-dasharray="1 8" stroke-linecap="round"/>
   <path d="M63-10Q106 10 138-9Q176 7 216-12" fill="none" stroke="#ad7935" stroke-width="2"/>
   <g class="deer"><use href="#stag" x="101" y="-2"/></g><g class="deer lead"><use href="#stag" x="181" y="-6"/></g>
   <path d="M0 26h80q15 0 13-9t-8-1M17 13l7 13m43-13-5 13" fill="none" stroke-width="3" stroke="#ffda79" stroke-linecap="round"/>
   <path fill="#8a392b" d="M11-2Q2-18 21-22l-4-7 13 1-4 6Q43-15 37 2Z"/>
   <path fill="#dd3b39" d="M32 1q0-30 23-21l11 8 10-1 1 6-15 4-4 8Z"/>
   <circle cx="52" cy="-24" r="9" fill="#f5b58a"/><path fill="#fff8de" d="M44-28q0 5 11 6l6-2q4 11-9 16-12-5-8-20"/>
   <path fill="#df3e42" d="M42-28q-5-1-12 1 18-23 29-4Z"/><path stroke="white" stroke-width="4" d="M42-28l18-2"/><circle fill="white" cx="30" cy="-27" r="3"/>
   <path fill="#9c2434" stroke="#ffcf69" stroke-width="2.6" d="M0-8Q5 18 22 19h46Q79 17 84-3Q41 10 0-8Z"/><path d="M30 9h26" stroke="#ffd698" stroke-width="2"/>
  </g></g>
 </svg>`
 document.querySelector('#galeri').before(banner)
}
