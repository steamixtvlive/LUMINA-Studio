import {b,h} from './ui.js'
import {isCustom,gender,capabilities} from './storefront.js'
const panels={
 'Araç':['Otomobil','Önce değiştirmek istediğin parçayı seç. Boya ve yüzey bitişi yalnızca seçimine uygulanır.','Gövde ve detaylar'],
 'Bina':['Mimari','Cepheyi, kapıyı veya çatı yüzeyini seçerek renkleri karşılaştır.','Yapı detayları'],
 'Yol':['Yol ve sokak','Yolun farklı bölgelerini seç. Yaya veya sürücü gözünden kontrol etmek için ön ve üst görünümleri dene.','Yol yüzeyleri'],
 'Doğa':['Doğa ve orman','Alt bölümden üst bölüme doğru tonları değiştir. Mevsim seçenekleri üç bölgeye birden uygulanır.','Bitki yüzeyleri'],
 'Oyun silahı':['Oyun ekipmanı','Yüzey seç, mat veya metalik görünümü dene. Silueti daha rahat görmek için yan görünüme geç.','Ekipman parçaları'],
 'Aydınlatma':['Aydınlatma','Gövde ve kaplama renklerini incele. Seçtiğin parça değişir, sahne ışığı aynı kalır.','Lamba parçaları'],
 'Mobilya':['Mobilya','Malzemeyi seç. Yüzeyin ışığı nasıl yansıttığını farklı açılardan incele.','Döşeme ve yüzeyler']
}
const labelMap={'Mechanical':'Mekanik parçalar','Glass':'Cam','Interior 1':'İç kaplama','Floormat':'Paspas',Hardware:'Bağlantılar','Rim1':'Jant 1','Rim2':'Jant 2',Rubber:'Kauçuk',Tire:'Lastik',Chrome:'Krom',Metal:'Metal',Paint:'Boya',Black:'Siyah',White:'Beyaz',Gold:'Altın',Wood:'Ahşap',Barrel:'Gövde',Scope:'Üst parça',Grip:'Sap'}
export const partTitle=(s,j)=>labelMap[s]||(/Paint 1|Spectral Blue/.test(s)?'Gövde':/Paint 2/.test(s)?'İkinci renk':/Rim/.test(s)?'Jant '+(j+1):/Interior/.test(s)?'İç kaplama '+(j+1):/Glass/.test(s)?'Cam '+(j+1):/^(Material|material|mat)[_. \d]+$/.test(s)?'Parça '+(j+1):s.replaceAll('_',' '))
export const finishes={
 'Doğa':[['origin','Doğal'],['spring','İlkbahar'],['autumn','Sonbahar'],['frost','Kış']],
 'Araç':[['origin','Fabrika'],['ruby','Vişne'],['ocean','Gece mavisi'],['silver','Titanyum']],
 'Oyun silahı':[['origin','Özgün'],['graphite','Grafit'],['copper','Bakır'],['ocean','Gece mavisi']],
 'Yol':[['origin','Özgün'],['graphite','Kuru asfalt'],['ocean','Yağmur'],['frost','Ayaz']]
}
export const palettes={
 spring:['#b59374','#8abc63','#e1ff85'],autumn:['#a3755b','#eb8745','#ffc244'],frost:['#9ba7be','#cee2eb','#eefaff'],
 ruby:['#292b37','#bc1e38','#ff8290'],ocean:['#263655','#306196','#8fbbc8'],silver:['#51555c','#abb4c8','#e5e7ef'],
 graphite:['#393c42','#666a72','#9ca0a4'],copper:['#53372f','#b37649','#f7bc84']
}
export function guide(c){
 if(gender(c))return ''
 const [title,tip]=panels[c.category]||[c.category,'Önce bir yüzeye dokun. Seçtiğin renk yalnızca o yüzeyde görünür.']
 const edit=isCustom(c)
 const text=c.kind?'Ten tonunu seç ve sonucu yakından incele. Bu figürde giysiler ve saç sabittir.':!edit?'Tek parça görünümünü incele. Renk seçimi modelin genel tonunu değiştirir.':c.zoned?'Alt, orta veya üst bölgeye dokun. Bu seçimler modelin yüksekliğine göre ayrılmış yüzeyleri etkiler. Hazır stiller üç bölgeyi birlikte değiştirir.':tip
 return '<div class="howto"><strong>'+h(edit?title+' · Basit editör':'Hazır model · Görünüm')+'</strong><p>'+h(text)+'</p>'+(edit?'<small>'+h(capabilities(c))+'</small>':'')+'</div>'
}
export function sectionTitle(c){return c.zoned?'1 · Yüzey bölgesi':'1 · '+(panels[c.category]?.[2]||'Parça seç')}
export function readyOptions(c){
 if(c.kind)return '<p>Bu figür tek parçadır. Saç ve kıyafet için düzenlenebilir bir avatar seç.</p>'+b('market:avatars','Sparkles','Avatarları incele',true,'outlined wide')
 return ''
}
export function setPalette(i,o,id){
 i.style.paletteLook=id
 for(const m of o.mats.values()){
  const s=i.style.mats[m.index]??={}
  if(id==='origin')delete i.style.mats[m.index]
  else{const colors=palettes[id];if(!colors)continue
   s.color=colors[m.index%3]
   s.roughness=id==='ocean'?.2:id==='graphite'?.68:.57
   s.metalness=['silver','copper'].includes(id)?.53:0
   delete s.finish
  }
 }
}