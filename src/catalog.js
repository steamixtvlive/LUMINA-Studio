import arcadeGear from './arcadeGear.json'
import renders from './renders.json'
import expanded from './parts.json'
import gear from './gear.json'
import curated from './curated.json'
import metrics from './inventory.json'
import packs from './packs.json'
import collections from './collections.json'
export const isRocket=k=>/^[a-z]+_(formal|casual|smart)$/.test(k)
export const categories=['İnsan','Yüz','Saç','Kıyafet','Ayakkabı','Aksesuar','Araç','Bina','Mobilya','Doğa','Hayvan','Diğer']
const dir='https://github.com/'
const cc='https://creativecommons.org/publicdomain/zero/1.0/'
const by='https://creativecommons.org/licenses/by/4.0/'
const mh=[dir+'kblood/CharacterCreator/tree/e41b9b4368fe923ea2d83e4e635b898ce233d815/output','CC0','MakeHuman · CharacterCreator','CharacterCreator.md',cc]
const rocket=[dir+'memoriesrohit/avatar-studio/tree/2fd9ec82fbe1613d40ae38aadcca3f410725f740/models','MIT','Microsoft Rocketbox · Rohit Biradar','Avatar.md',dir+'microsoft/Microsoft-Rocketbox']
const sample=(k,author,lic='CC BY 4.0')=>[dir+'KhronosGroup/glTF-Sample-Assets/tree/6927e3f720516e33929f0361d564a2c075f4b3d2/Models/'+k,lic,author,k+'.md',lic==='CC0'?cc:by]
const car='Eric Chadwick · Darmstadt Graphics Group GmbH (2024) · Khronos marka hakları saklıdır'
const entries=[
 ['Suburban','Bahçeli ev · 1955','Bina',['https://huggingface.co/datasets/cfahlgren1/1955-suburban-house-3d','CC0','cfahlgren1 · 1955 Suburban House','Suburban.txt',cc],'müstakil villa bahçeli ev bahçe çatı yol garaj harita sokak mimari iki katlı'],
 ['CarConcept','Konsept GT','Araç',sample('CarConcept',car),'otomobil spor araba kırmızı boya jant'],
 ['emma_casual','Emma','İnsan',rocket,'kadın vücut yüz karakter saç kıyafet'],
 ['GlamVelvetSofa','Kadife koltuk','Mobilya',sample('GlamVelvetSofa','Eric Chadwick · Wayfair LLC (2021)'),'kanepe salon'],
 ['MaterialsVariantsShoe','Sokak stili','Ayakkabı',sample('MaterialsVariantsShoe','Shopify · 2021'),'spor ayakkabı renk varyant'],
 ['Spectral','Spectral GT RS','Araç',[dir+'JaronKBragg7337/spectral-gt-rs/tree/34499c501908818a2b08e589a7aecf963343cee7','CC0','JaronKBragg7337','Spectral.txt',cc],'mavi spor otomobil kaput araba kapı direksiyon'],
 ['LittlestTokyo','Küçük Tokyo','Bina',['https://sketchfab.com/models/94b24a60dc1b48248de50bf087c0f042','CC BY 4.0','Glen Fox · glenatron · Littlest Tokyo','Tokyo.txt',by],'mimari bina tren dükkan kent'],
 ['Ada','Elena','İnsan',mh,'karakter yüz saç vücut ayakkabı kıyafet koşu'],
 ['SheenChair','Kadife berjer','Mobilya',sample('SheenChair','Khronos örnek arşivi','CC0'),'sandalye koltuk'],
 ['SunglassesKhronos','Güneş gözlüğü','Aksesuar',sample('SunglassesKhronos',car),'gözlük yüz'],
 ['daniel_formal','Daniel','İnsan',rocket,'erkek vücut yüz karakter saç kıyafet'],
 ['ToyCar','Klasik maket','Araç',sample('ToyCar','Guido Odendahl · Eric Chadwick','CC0'),'otomobil oyuncak araba yarış'],
 ['IridescenceLamp','Sedef lamba','Mobilya',sample('IridescenceLamp','Wayfair LLC · Eric Chadwick (2022)'),'masa aydınlatma lamba'],
 ['DiffuseTransmissionPlant','Kelebek bahçesi','Doğa',sample('DiffuseTransmissionPlant','Rico Cilliers · Eric Chadwick · Darmstadt Graphics Group GmbH (2024)'),'bitki çiçek kelebek'],
 ['BoomBox','Stereo radyo','Aksesuar',sample('BoomBox','Microsoft','CC0'),'müzik hoparlör stereo'],
 ['hair_bob01','Kısa kesim','Saç',mh,'Elena uyumlu kadın'],
 ['hair_ponytail01','At kuyruğu','Saç',mh,'Elena uyumlu kadın'],
 ['clothing_tshirt','Tişört','Kıyafet',mh,'Elena uyumlu üst'],
 ['clothing_jacket','Ceket','Kıyafet',mh,'Elena uyumlu üst'],
 ['clothing_jeans','Kot pantolon','Kıyafet',mh,'Elena uyumlu alt'],
 ['clothing_shoes','Ayakkabı','Ayakkabı',mh,'Elena uyumlu']
]
export const catalog=entries.map(([key,name,category,[source,license,credit,notice,url],tags])=>({
 key,name,category,source,license,credit,notice,url,tags,...metrics[key],preview:'/previews/'+key+'.webp',path:'/models/'+key+'.glb'
})).filter(a=>a.errors===0)
const builtInStyle=[
 ['hair_afro01','Afro','Saç'],['hair_bob02','Yumuşak bob','Saç'],['hair_braid01','Örgü','Saç'],['hair_long01','Uzun saç','Saç'],['hair_short02','Kısa katlı','Saç'],['hair_short04','Kısa doğal','Saç'],
 ['clothing_boots','Bot','Ayakkabı'],['clothing_dress','Elbise','Kıyafet'],['clothing_hoodie','Kapüşonlu','Kıyafet'],['clothing_shirt','Gömlek','Kıyafet'],['clothing_shorts','Şort','Kıyafet'],['clothing_skirt','Etek','Kıyafet'],['clothing_trenchcoat','Trençkot','Kıyafet']
]
for(const [key,name,category] of builtInStyle){
 const m=metrics[key]
 if(m)catalog.push({key,name,category,source:'https://github.com/kblood/CharacterCreator',license:'CC0 1.0',credit:'MakeHuman · CharacterCreator',notice:'CharacterCreator.md',url:'https://github.com/kblood/CharacterCreator',path:'/models/'+key+'.glb',tags:name.toLocaleLowerCase('tr-TR'),preview:'/previews/'+key+'.webp',...m})
}
// Büyük katalog ilk açılışta yalnızca kart bilgisini yükler. GLB dosyası seçildiğinde CDN'den istenir.
const collectionCategory={Figür:'İnsan',Koleksiyon:'Kıyafet',Fantastik:'Fantastik',Mutfak:'Yiyecek',Donanım:'Teknoloji','Araç gereç':'Atölye','Hava aracı':'Araç',Enstrüman:'Aksesuar',Tekne:'Araç',Kent:'Yol'}
for(const [slug,name,sourceCategory,file,bytes,triangles,textures,materials,meshes] of collections){
 const category=collectionCategory[sourceCategory]||sourceCategory
 const key='mint-'+slug
 catalog.push({key,name,category,sourceCategory,source:'https://github.com/mintdotgg/free-3d-models',license:'CC0 1.0',credit:'Mint · Free 3D Models',notice:'Mint.txt',url:'https://mint.gg/free-3d-models/'+slug,remoteUrl:'https://cdn.mint.gg/owned-artifacts/'+file,preview:'https://mint.gg/free-3d-models/'+slug+'.webp',tags:(name+' '+category+' '+slug).toLocaleLowerCase('tr-TR'),bytes,triangles,textures,materials,meshes,images:textures,joints:0,clips:[],morphs:0,warnings:0,errors:0})
}
for(const a of packs){
 const k=a.key,stats=metrics[k]
 if(!stats||stats.errors)continue
 const [source,license,credit,notice,url]=a.person?rocket:a.poly?[a.source,'CC0','Poly Haven · '+a.credit,'PolyHaven.txt',cc]:['https://kenney.nl/assets/'+a.kit,'CC0','Kenney · '+a.kit,'Kenney.txt',cc]
 catalog.push({...a,...stats,source,license,credit,notice,url,tags:a.category+' '+a.name+' '+k,preview:'/previews/'+k+'.webp',path:'/models/'+k+'.glb'})
}
catalog.push(...curated,...gear,...arcadeGear)
for(const c of curated.filter(x=>['tripo-117','tripo-78','tripo-65','tripo-148'].includes(x.key))){c.category='Oyun silahı';c.family='Vitrin'}
for(const x of catalog.filter(c=>c.category==='Oyun silahı'&&!c.family))x.family='Diğer'
for(const c of catalog){
 if(c.sourceCategory==='Figür'||c.sourceCategory==='Oyun silahı'){
  c.preview='/portraits/'+c.key+'.webp'
 }
 if(c.key==='mint-cyberpunk-man-character'){delete c.remoteUrl;c.path='/models/'+c.key+'.glb';c.vertices=15056}
 if(c.category==='İnsan'){
  const part={'mint-human-hand-model':'El','mint-human-foot-model':'Ayak','mint-human-lips-model':'Dudak','mint-female-face-model':'Yüz'}
  if(part[c.key])c.name=part[c.key]
  c.kind=part[c.key]?'Parça':c.sourceCategory!=='Figür'?'Avatar':/pose|sitting|falling|arms|walking|sneaking|dunking|bowing|ballet|jumping|waving|riding|proposing|pointing|talking|gesture|boxing|tying/.test(c.key)?'Pozlu':'Figür'
 }
}
for(const c of expanded){
 const idx=catalog.findIndex(o=>o.key===c.key)
 if(idx<0)catalog.push(c);else catalog[idx]=c
}
for(const c of catalog){if(c.key==='ph_street_lamp_01')c.category='Yol';if(c.key==='mint-running-blade-prosthetic')c.category='Aksesuar'}
const studioRenders=new Set(renders)
for(const c of catalog)if(studioRenders.has(c.key))c.preview='/renders/'+c.key+'.webp'
export const clipTR={idle:'Bekleme',walk:'Yürüme',wave:'El sallama',talk:'Konuşma',confident:'Sunum',argue:'Tartışma',cheer:'Kutlama',laugh:'Gülme',drink:'İçme',clap:'Alkış',think:'Düşünme',shrug:'Omuz silkme',phone:'Telefon',run:'Koşma',survey:'Etrafı izleme',jump:'Zıplama',fall:'Düşme',land:'İniş',idle_breathe:'Nefes alma',idle_fidget:'Kıpırdanma',idle_look:'Etrafa bakma',walk_back:'Geri yürüme',strafe_left:'Sola adım',strafe_right:'Sağa adım',display_spin:'Sahne dönüşü'}
Object.assign(clipTR,{doors_pingpong:'Kapı 1','doors_pingpong.001':'Kapı 2',hood_service_pingpong:'Kaput',steering_input_pingpong:'Direksiyon'})
export const clipName=s=>clipTR[s.toLowerCase()]||s
export const outfits={
 original:['Outfit_original','Skin_original'],
 formal:['Outfit_formal','Skin_formal'],
 shirt:['Top_shirt','Skin_shirt','Trousers','Shoes'],
 tee:['Top_tee','Skin_tee','Trousers','Shoes']
}
export function partVisible(item,node){
 if(isRocket(item.asset)){
  if(node==='Hair')return !item.style.hair
  if(node.startsWith('Hair_'))return node===item.style.hair
 }
 if(isRocket(item.asset)&&Object.values(outfits).flat().includes(node))return (outfits[item.style.suit]||outfits.original).includes(node)
 if(item.asset==='Ada'){
  if(node.startsWith('Hair_'))return node===(item.style.hair||'Hair_bob01')
  if(node.startsWith('Cloth_')){
   const outfit=item.style.outfit||'tshirt'
   if(outfit.includes('+'))return outfit.split('+').includes(node.slice(6))
   const groups={
    tshirt:['Cloth_tshirt','Cloth_jeans','Cloth_shoes'],
    jacket:['Cloth_jacket','Cloth_jeans','Cloth_shoes'],
    dress:['Cloth_dress','Cloth_shoes'],
    hoodie:['Cloth_hoodie','Cloth_jeans','Cloth_shoes'],
    shirt:['Cloth_shirt','Cloth_jeans','Cloth_shoes'],
    shorts:['Cloth_tshirt','Cloth_shorts','Cloth_shoes'],
    skirt:['Cloth_tshirt','Cloth_skirt','Cloth_shoes'],
    trenchcoat:['Cloth_trenchcoat','Cloth_shoes'],
    boots:['Cloth_tshirt','Cloth_jeans','Cloth_boots']
   }
   return (groups[outfit]||groups.tshirt).includes(node)
  }
  if(node==='Cloth_jacket')return Boolean(item.style.coat)
 }
 return true
}

