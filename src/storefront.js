import {h,icon} from './ui.js'
export const isCustom=c=>!c?.local&&!!(c?.kind==='Avatar'||c?.category==='Oyun silahı'||c?.materials>1||c?.variants?.length)
export const gender=c=>c?.kind==='Avatar'?(c.key==='Ada'||c.materialsList?.some(label=>/^f\d+_head/.test(label))?'Kadın':'Erkek'):''
const titles={avatars:'Avatarlar',cars:'Otomobiller',style:'Stil ve aksesuar',blasters:'Oyun ekipmanı',roads:'Yollar ve sokaklar',city:'Mimari',nature:'Doğa ve orman'}
export const capabilities=c=>{
 if(gender(c))return gender(c)+' · Saç, kıyafet, hareket'
 if(c.zoned)return '3 bölge · Dizilim · Stil'
 if(c.stylized)return 'Stilize oyun modeli · '+c.materials+' materyal'
 if(c.variants?.length)return 'Hazır renk varyantları'
 if(c.key==='Spectral')return 'Gövde · Kapılar · Direksiyon'
 if(c.key==='CarConcept')return 'Boya · Jant · İç tasarım'
 if(c.key==='Suburban')return 'Cephe · Çatı · Bahçe'
 if(isCustom(c))return c.materials+' materyal · Parça seçimi'
 return c.local?'Kendi dosyan':'Hazır model · Parçalar sabit'
}
export function shop({mode,packs,available,picture}){
 const groups=packs.map(pack=>({...pack,items:available(pack).filter(isCustom)})).filter(g=>g.items.length).sort((a,b)=>priority(a)-priority(b))
 function priority(p){const n=['avatars','cars','nature','roads','blasters','city','furniture'].indexOf(p.id);return n<0?20:n}
 const [familyMode,filter]=mode.split('.')
 const active=groups.find(g=>g.id===familyMode||g.id==='avatars'&&['female','male'].includes(mode))
 const editable=!!active,total=groups.reduce((n,g)=>n+g.items.length,0)
 const tabs='<div class="shopSwitch" role="group" aria-label="Model türü"><button data-action="market:ready" aria-pressed="'+!editable+'">'+icon('Box')+'Hazır Modeller</button><button data-action="market:avatars" aria-pressed="'+editable+'">'+icon('Sparkles')+'Düzenlenebilir Modeller <em>'+total+'</em></button></div>'
 const note=!editable?'<strong>Hazır modellerin parçaları düzenlenemez.</strong> Genel görünümü ve uygun figürlerde ten tonunu değiştirebilirsin. <button data-action="market:avatars">Parça düzenlemek için buraya geç ↗</button>':active.id==='avatars'?'<strong>Avatarını kişiselleştir.</strong> Saç, kıyafet, ten tonu ve hareket seçeneklerini kendi karakterinde dene.':'<strong>Modelin sunduğu seçenekleri incele.</strong> Parça seçimi özgün materyali, üç bölge seçimi ise alt, orta veya üst yüzeyleri değiştirir.'
 const banner=tabs+'<div class="marketNote '+(editable?'edit':'')+'">'+icon('Info')+'<div>'+note+'</div></div>'
 if(!editable)return {banner,editable}
 const chip=(id,label,count,on)=>'<button data-action="market:'+id+'" aria-pressed="'+on+'">'+h(label)+' <span>'+count+'</span></button>'
 const bar='<div class="subgroups">'+groups.map(g=>chip(g.id,titles[g.id]||g.title,g.items.length,active===g)).join('')+'</div>'
 const sex=mode==='female'?'Kadın':mode==='male'?'Erkek':''
 let roster=active.items.filter(c=>!sex||gender(c)===sex)
 const filters=active.id==='avatars'?'<div class="subgroups sexes">'+chip('avatars','Tümü',active.items.length,!sex)+['Kadın','Erkek'].map((s,j)=>chip(j?'male':'female',s,active.items.filter(c=>gender(c)===s).length,s===sex)).join('')+'</div>':''
 
 let tools=''
 if(active.id==='blasters'){
  const rows=[['all','Tümü',()=>true],['pistol','Tabancalar',c=>c.family==='Tabancalar'],['auto','Makineli tabancalar',c=>c.family==='Makineli tabancalar'],['heavy','Makineli tüfekler',c=>c.family==='Makineli tüfekler'],['laser','Lazer ve bilimkurgu',c=>c.scifi],['rifle','Tüfekler',c=>c.family==='Tüfekler'],['kit','Ordu donanımı',c=>c.family==='Ordu donanımı'],['rocket','Roket ve bomba',c=>c.family==='Roket ve bomba']]
  const current=rows.find(([id])=>filter===id)||rows[0]
  tools='<div class="subgroups gearFilter" aria-label="Ekipman türü">'+rows.filter(([, ,test])=>roster.some(test)).map(([id,title,test])=>chip('blasters.'+id,title,roster.filter(test).length,current[0]===id)).join('')+'</div>'
  roster=roster.filter(current[2])
 }
 const grid=bar+filters+tools+'<div class="avatarGrid">'+roster.map((c,n)=>'<button data-action="add:'+c.key+'" style="animation-delay:'+Math.min(n,14)*20+'ms"><div><img src="'+h(gender(c)?'/portraits/'+c.key+'.webp':picture(c))+'" alt="">'+(gender(c)?'<span>'+gender(c)+'</span>':'')+'</div><strong>'+h(c.name)+'</strong><small>'+h(gender(c)?'Saç · Kıyafet · '+c.clips.length+' hareket':capabilities(c))+'</small></button>').join('')+'</div>'
 return {banner,editable,grid}
}