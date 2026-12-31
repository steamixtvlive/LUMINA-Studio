import {isCustom,gender,capabilities,shop} from './storefront.js'
import {cards,urls,get,put} from './files.js'
import {uid} from './state'
import {h,icon,$,b} from './ui.js'
export const packs=[
 ['tripo','Öne Çıkanlar','Seçki','tripo-46','Özenle seçilmiş 3D modeller','#7bcec3'],
 ['people','Karakterler','İnsan','mint-cyberpunk-man-character','Hazır figürler ve doğal ten tonları','#a587fa'],
 ['avatars','Düzenlenebilir Avatarlar','Avatar','Ada','Saç, kıyafet ve hareketler','#74e5bb'],
 ['fantasy','Fantastik','Fantastik','','Büyülü nesneler ve tasarımlar','#b08bd8'],
 ['animals','Hayvanlar','Hayvan','','Vahşi yaşam ve evcil hayvanlar','#6ab584'],
 ['flight','Havacılık','Havacılık','','Uçaklar ve helikopterler','#698ff4'],
 ['music','Müzik','Müzik','','Enstrümanlar ve ses ekipmanı','#cd946f'],
 ['cars','Otomobiller','Araç','CarConcept','Gövde, jant ve iç detaylar','#f17963'],
 ['furniture','Mobilya','Mobilya','GlamVelvetSofa','Koltuklar, masalar ve iç mekân','#698ff4'],
 ['city','Mimari','Bina','LittlestTokyo','Ev, şehir ve yol aksesuarları','#f4ab62'],
 ['roads','Yollar ve sokaklar','Yol','mint-zebra-crossing-road-section','Kavşaklar, yollar ve kent','#98aabb'],
 ['nature','Doğa ve orman','Doğa','ph_quiver_tree_01','Bitkiler ve açık alanlar','#6ab584'],
 ['light','Aydınlatma','Aydınlatma','ph_Chandelier_01','Lambalar, fenerler ve avizeler','#c88c51'],
 ['decor','Dekor ve sanat','Dekor','ph_bronze_whale_statue','Heykeller ve dekoratif objeler','#cf967f'],
 ['tech','Teknoloji','Teknoloji','ph_Camera_01','Elektronik ve ses sistemleri','#99a9dd'],
 ['workshop','Atölye','Atölye','ph_Drill_01','El aletleri ve ekipmanlar','#f7ad60'],
 ['trucks','Kamyonlar','Kamyon','car-kit_firetruck','İş makineleri ve ağır araçlar','#ec885a'],
 ['style','Stil ve aksesuar','Saç|Aksesuar|Kıyafet|Ayakkabı','SunglassesKhronos','Saç, giysi ve aksesuarlar','#61c8dd'],
 ['boats','Deniz araçları','Deniz','pirate-kit_ship-pirate-large','Tekneler, gemiler ve liman','#6882d8'],
 ['rail','Raylı sistemler','Tren','train-kit_train-locomotive-c','Trenler ve tramvaylar','#daa74e'],
 ['sci','Uzay','Uzay','space-kit_craft-miner','Mekikler ve uzay istasyonları','#9e8aee'],
 ['blasters','Silahlar ve askerî donanım','Oyun silahı','kit-military-combat-helmet','Oyun aksesuarları, araçlar ve ekipman','#5fb6db'],
 ['arcade','Oyun salonu','Oyun salonu','mini-arcade_dance-machine','Atari ve eğlence makineleri','#c471db'],
 ['food','Yiyecekler','Yiyecek','ph_carrot_cake','Yemekler ve mutfak','#bdaa66'],
 ['local','Dosyalarım','Diğer','','Kendi 3D dosyalarını aç','#53dcb3']
].map(([id,title,cats,hero,text,color])=>({id,title,cats:cats.split('|'),hero,text,color}))
export const packOf=c=>packs.find(x=>!c?.local&&x.cats.includes(c?.kind==='Avatar'?'Avatar':c?.category==='Aydınlatma'&&!isCustom(c)?'Dekor':c?.category))||packs.at(-1)
export function available(pack){
 const first=['mint-cyberpunk-man-character','Ada','sophia_formal','mia_smart','priya_casual','emma_casual','daniel_formal','marcus_formal','arjun_smart','ryan_smart']
 const weaponOrder={'Tabancalar':0,'Makineli tabancalar':1,'Makineli tüfekler':2,'Tüfekler':3,'Lazer ve bilimkurgu':4,'Roket ve bomba':5,'Ordu donanımı':6,'Diğer':8}
 const rank=c=>pack.id==='blasters'?(weaponOrder[c.family]??8)*100+(c.key.startsWith('q-guns50-')?0:1):pack.id==='tripo'&&c.key.startsWith('tripo-')?0:pack.id==='blasters'&&c.key==='tripo-21'?-50:pack.id==='blasters'&&c.key.startsWith('ph_')?-45:pack.id==='blasters'&&c.family==='Vitrin'?-40:c.zoned?22:c.stylized?60:pack.id==='blasters'&&c.family&&c.family!=='Diğer'?(['q-guns50-pistol-1','k-weapon-machinegun','q-guns50-submachinegun-1','k-weapon-rocketlaunchermodern','k-weapon-grenade','kit-military-combat-helmet'].includes(c.key)?-2:5):first.includes(c.key)?first.indexOf(c.key):c.kind==='Parça'?150:c.kind==='Pozlu'?130:c.game?100:c.kind==='Figür'?20:12
 return [...cards.values()].filter(c=>packOf(c)===pack||pack.id==='tripo'&&c.family==='Vitrin').sort((a,b)=>rank(a)-rank(b))
}
export const readyPack=pack=>available(pack).filter(c=>!isCustom(c))
export const picture=c=>urls.get(c?.key)||c?.preview||'/logo.svg'
let shelf=[]
export const hasDraft=key=>shelf.find(x=>x.key===key)
export async function initShelf(){shelf=await get('shelf')||[]}
export async function remember(p,stage,now=false){
 const c=cards.get(p.items.find(i=>i.asset)?.asset)
 if(!c||!p.draft)return
 const prev=shelf.find(v=>v.id===p.draft)
 let shot=prev?.shot
 if(now||!shot||Date.now()-(prev?.date||0)>5000){
  try{
   const el=stage.renderer.domElement,canvas=document.createElement('canvas')
   canvas.width=224;canvas.height=145
   const ctx=canvas.getContext('2d'),r=Math.min(224/el.width,145/el.height)
   ctx.fillStyle=p.options.bg;ctx.fillRect(0,0,224,145)
   ctx.drawImage(el,(224-el.width*r)/2,(145-el.height*r)/2,el.width*r,el.height*r)
   shot=canvas.toDataURL('image/webp',.8)
  }catch{shot=prev?.shot}
 }
 const entry={id:p.draft,title:p.title,key:c.key,date:Date.now(),shot}
 shelf=[entry,...shelf.filter(v=>v.id!==entry.id)]
 await Promise.all([put('draft-'+p.draft,structuredClone(p)),put('shelf',shelf)])
}
export function drawer(){
 const el=$('history')
 el.innerHTML='<div class="row"><strong>Çalışma geçmişi</strong><div class="space"></div>'+b('closeHistory','X','Kapat')+'</div><p>Kaldığın yerden devam etmek için bir önizleme seç.</p><div class="shelf">'+(shelf.length?shelf.map(d=>'<button data-action="resume:'+h(d.id)+'"><img src="'+h(d.shot||picture(cards.get(d.key)))+'" alt=""><span><strong>'+h(d.title)+'</strong><small>'+h(cards.get(d.key)?.name)+' · '+new Date(d.date).toLocaleString('tr-TR',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})+'</small></span>'+icon('ChevronRight')+'</button>').join(''):'<p>Henüz kayıtlı çalışma yok.</p>')+'</div>'
 el.showModal()
}
export function mount(){
 $('app').insertAdjacentHTML('beforeend','<section id="hub" hidden></section><dialog id="history"></dialog>')
 const header=document.querySelector('#app>header')
 header.querySelector('.brand').insertAdjacentHTML('afterend',b('packs','Library','Paketler',true,'outlined packBtn')+b('history','Layers3','Geçmiş',true,'outlined historyBtn'))
 header.querySelector('[data-action=new]').title='Yeni bağımsız çalışma'
 $('right').querySelector('nav').insertAdjacentHTML('beforeend',b('layers','Layers3','Katmanlar'))
 $('left').querySelector('nav').insertAdjacentHTML('beforeend',b('closeLayers','X','Kapat'))
 $('left').querySelector('[data-action=library]').hidden=true
 $('stage').insertAdjacentHTML('beforeend','<div id="motions"></div>')
}
let market='ready'
export function openHub(mode=market){
 market=mode
 $('app').removeAttribute('data-drawer')
 const el=$('hub')
 const {banner,editable,grid}=shop({mode,packs,available,picture})
 const picks=available(packs[0])
 const featured='<div class="spotTitle"><strong>Öne Çıkanlar</strong><button data-action="pack:tripo">Tümünü gör · '+picks.length+' ↗</button></div><div class="spotlight">'+picks.slice(0,15).map(c=>'<button data-action="add:'+c.key+'"><img src="'+h(picture(c))+'" alt=""><span>'+h(c.name)+'</span></button>').join('')+'</div>'
 el.innerHTML='<div class="packtop"><a class="brand" href="/"><img src="/logo.svg" alt="">LUMİNA <em>STUDIO</em></a><div class="space"></div>'+b('history','Layers3','Geçmiş',true,'outlined')+b('open','FolderOpen','Proje aç',true,'outlined')+b('import','Upload','İçe aktar',true,'accent')+'</div><div class="packbody"><small class="intro">LUMİNA STUDIO <span class="betaTag">Beta · Şu an ücretsiz</span></small><h1>Model Mağazası</h1><p>Her model ayrı bir çalışma olarak saklanır. Geçmişten dilediğin an geri dönebilirsin.</p>'+banner+(editable?grid:featured+'<div class="packgrid">'+packs.filter(x=>x.id!=='avatars'&&(x.id==='local'||x.id==='blasters'||readyPack(x).length)).map((pack,n)=>{
  const list=pack.id==='blasters'?available(pack).filter(x=>x.category==='Oyun silahı'):readyPack(pack),c=list.find(x=>x.key===pack.hero)||list[0]
  return '<button data-action="pack:'+pack.id+'" style="--light:'+pack.color+';animation-delay:'+n*30+'ms"><div class="cover">'+(c&&pack.id!=='local'?'<img src="/covers/'+pack.id+'.webp" alt="">':icon('Upload'))+'</div><span>'+list.length+' model</span><div class="packname"><strong>'+pack.title+'</strong><small>'+pack.text+'</small></div>'+icon('ChevronRight')+'</button>'
 }).join('')+'</div>')+'</div>'
 el.hidden=false;el.scrollTop=0
}
export function hideHub(){$('hub').hidden=true}
export const stamp=p=>p.draft=uid()
export function chooser(i,filter,query){
 const c=cards.get(i?.asset),pack=packOf(c)
 const list=available(pack).filter(x=>isCustom(x)===isCustom(c))
 const cats=[...new Set(list.map(x=>x.category))]
 const match=list.filter(x=>(!filter||x.category===filter||x.kind===filter||gender(x)===filter||x.family===filter||filter==='detail'&&!x.game||filter==='game'&&x.game)&&[x.name,x.tags].join(' ').toLocaleLowerCase('tr-TR').includes(query.toLocaleLowerCase('tr-TR')))
 const face=pack.id==='people'
 const detail=c?.local?'Kendi dosyan':c?.kind&&c.kind!=='Avatar'?'Hazır karakter · Ten tonu ve sunum':c?capabilities(c):'Kendi dosyan'
 const filters=[['','Tümü'],...(pack.id==='avatars'?[['Kadın','Kadın'],['Erkek','Erkek']]:[]),...(list.some(c=>c.family)?[...new Set(list.map(x=>x.family).filter(Boolean))].map(k=>[k,k]):[]),...(face?['Figür','Pozlu','Parça'].map(k=>[k,k]):[]),...(cats.length>1?cats.map(t=>[t,t]):[]),...(list.some(x=>x.game)&&list.some(x=>!x.game)?[['detail','Detaylı'],['game','Oyun']]:[])]
 return '<section class="chooser"><div class="kindNote '+(isCustom(c)?'edit':'')+'">'+detail+'</div><div class="row"><strong>'+pack.title+'</strong><small>'+list.length+'</small><div class="space"></div>'+b('packs','Library','Paket değiştir')+b('history','Layers3','Geçmiş')+'</div>'+
 (list.length>8?'<div class="search">'+icon('Search')+'<input id="quick" type="search" placeholder="Bu pakette ara…" value="'+h(query)+'"></div>':'')+
 (filters.length>1?'<div class="quickchips">'+filters.map(([k,t])=>b('filter:'+k,'',t,true,filter===k?'on':'')).join('')+'</div>':'')+
 '<div class="choices '+(pack.id==='blasters'?'equipment':'')+'">'+(match.map(x=>'<button data-action="add:'+x.key+'" class="'+(c===x?'chosen':'')+'" title="'+h(x.name)+(x.game?' · Stilize oyun modeli':'')+'"><img loading="lazy" onerror="this.onerror=null;this.src=\'/logo.svg\'" src="'+h(x.kind==='Avatar'&&!x.local?'/portraits/'+x.key+'.webp':picture(x))+'" alt=""><span>'+h(x.name)+(gender(x)?'<small>'+gender(x)+'</small>':'')+'</span>'+(hasDraft(x.key)?'<i></i>':'')+'</button>').join('')||'<p>Sonuç yok</p>')+'</div>'+
 (c?'<div class="row micro"><small>'+(c.kind==='Figür'||c.kind==='Pozlu'?'Figür · Sunum hareketleri':c.game?'Stilize oyun modeli':c.local?'Yerel dosya':c.category)+' · '+c.triangles.toLocaleString('tr-TR')+' üçgen</small><div class="space"></div>'+b('info:'+c.key,'Info','Model bilgisi')+b('fresh:'+c.key,'FilePlus2','Yeni kopya')+'</div>':'')+'</section>'
}

