import fs from 'node:fs'
import {unzipSync} from 'fflate'
import {validate,write,read,describe} from '../src/container.js'
import validator from 'gltf-validator'
const groups=[
['car-kit','Kamyon','garbage-truck delivery ambulance firetruck tractor-shovel delivery-flat truck-flat truck tractor van','Çöp kamyonu|Dağıtım kamyonu|Ambulans|İtfaiye|Kepçeli traktör|Açık kasa|Platform kamyon|Kamyon|Traktör|Minibüs'],
['city-kit-roads','Yol','road-roundabout road-split road-slant-flat-curve electricity-pole-wide road-slant-curve light-curved-cross road-bridge road-side-entry road-side-exit road-curve sign-highway-detailed road-curve-intersection traffic-light-hanging traffic-light road-bend road-crossroad-path road-end-round road-straight road-straight-barrier road-crossing road-crossroad road-intersection','Döner kavşak|Yol ayrımı|Eğimli bağlantı|Elektrik direği|Virajlı rampa|Aydınlatma|Köprü|Katılım yolu|Çıkış yolu|Viraj|Otoyol levhası|Virajlı kavşak|Asılı sinyal|Trafik lambası|Yumuşak viraj|Yaya kavşağı|Çıkmaz sokak|Düz cadde|Bariyerli yol|Yaya geçidi|Dört yol|T kavşak'],
['city-kit-industrial','Bina','building-b building-q building-a building-c building-r building-l building-t building-m building-f building-e building-n building-g building-p building-d water-tower solar-panel-landscape-group windmill','Sanayi 01|Sanayi 02|Sanayi 03|Sanayi 04|Sanayi 05|Sanayi 06|Sanayi 07|Sanayi 08|Sanayi 09|Sanayi 10|Sanayi 11|Sanayi 12|Sanayi 13|Sanayi 14|Su kulesi|Güneş panelleri|Rüzgâr türbini'],
['fantasy-town-kit','Bina','fountain-round-detail cart-high windmill watermill-wide watermill fence-gate stairs-wood-handrail stairs-wide-wood-handrail fountain-square-detail stall-green stall-red roof-high-window','Taş çeşme|Pazar arabası|Yel değirmeni|Büyük su değirmeni|Su değirmeni|Bahçe kapısı|Ahşap merdiven|Teras merdiveni|Kare çeşme|Yeşil tezgâh|Kırmızı tezgâh|Çatı penceresi'],
['castle-kit','Bina','siege-tower wall-corner-half-tower tower-slant-roof tower-base wall-narrow-stairs-rail wall-doorway tower-hexagon-mid tower-square-mid-windows tower-square-arch metal-gate tower-square-top-roof-high-windows','Kuşatma kulesi|Köşe burcu|Kule çatısı|Kule temeli|Sur merdiveni|Kemerli kapı|Altıgen kule|Pencereli kule|Taş kemer|Demir kapı|Gözetleme çatısı'],
['nature-kit','Doğa','crops-wheatstagea crops-bamboostageb tree-thin-dark tree-detailed-dark tree-detailed tree-detailed-fall crops-cornstaged tree-palmdetailedshort tree-palmdetailedtall fence-gate bridge-stoneroundnarrow bridge-woodround grass-large tree-pineroundb log-stacklarge cliff-stepscorner-stone campfire-stones','Buğday|Bambu|İnce gövde|Koyu yaprak|Yeşil yaprak|Sonbahar|Mısır|Bodur palmiye|Uzun palmiye|Ahşap geçit|Taş köprü|Ahşap köprü|Çimen|Yuvarlak çam|Kütükler|Taş basamak|Kamp ateşi'],
['furniture-kit','Mobilya','chairdesk chairmodernframecushion loungechairrelax loungedesignchair loungechair chairrounded chairmoderncushion loungedesignsofa loungedesignsofacorner loungesofalong tablecoffeeglass tablecrosscloth tableround deskcorner showerround washerdryerstacked kitchenstove bedbunk bathtub kitchenfridgelarge kitchensink beddouble bookcaseclosedwide bookcasecloseddoors bathroomsink televisionvintage sidetabledrawers kitchenblender','Ofis koltuğu|Metal sandalye|Uzanma koltuğu|Tasarım koltuk|Salon koltuğu|Yuvarlak sandalye|Minderli sandalye|Tasarım kanepe|Köşe koltuğu|Uzun kanepe|Cam sehpa|Örtülü masa|Yuvarlak masa|Köşe masa|Duş kabini|Çamaşır ünitesi|Fırın|Ranza|Küvet|Buzdolabı|Eviye|Çift kişilik yatak|Kitaplık|Kapaklı dolap|Lavabo|Retro TV|Komodin|Mikser'],
['blaster-kit','Oyun silahı','p e f o g q j r d a l m i n c k b h'.split(' ').map(n=>'blaster-'+n).join(' '),''],
['train-kit','Tren','train-tram-round train-locomotive-c train-diesel-a train-diesel-box-a train-locomotive-a train-electric-square-a train-tram-classic train-locomotive-b train-electric-subway-c train-electric-city-b train-tram-modern train-electric-double-a train-electric-bullet-b train-locomotive-passenger-b train-carriage-lumber train-carriage-coal','Şehir tramvayı|Buharlı lokomotif|Dizel lokomotif|Yük lokomotifi|Klasik lokomotif|Elektrikli tren|Nostaljik tramvay|Buharlı ekspres|Metro|Banliyö treni|Modern tramvay|Çift katlı tren|Hızlı tren|Yolcu vagonu|Kereste vagonu|Kömür vagonu'],
['watercraft-kit','Deniz','ship-ocean-liner ship-large ship-small-ghost ship-cargo-a ship-cargo-b boat-tow-b boat-tug-a boat-house-c boat-sail-b boat-sail-a boat-fan boat-speed-e boat-speed-d boat-fishing-small boat-row-small','Yolcu gemisi|Büyük gemi|Hayalet tekne|Kargo gemisi|Konteyner gemisi|Çekici tekne|Römorkör|Yüzen ev|Büyük yelkenli|Küçük yelkenli|Pervaneli tekne|Sürat teknesi|Yarış teknesi|Balıkçı teknesi|Sandal'],
['pirate-kit','Deniz','ship-wreck ship-pirate-large ship-pirate-medium ship-large ship-ghost ship-medium ship-pirate-small ship-small castle-gate tower-complete-small tower-complete-large structure-platform-dock','Gemi enkazı|Korsan amirali|Korsan gemisi|Kalyon|Hayalet gemi|Ticaret gemisi|Korsan teknesi|Küçük yelkenli|Liman kapısı|Kıyı kulesi|Liman kulesi|İskele'],
['space-kit','Uzay','monorail-traincargo corridor-cornerroundwindow gate-complex machine-generator astronauta astronautb alien craft-miner craft-cargob satellitedish-detailed hangar-largea craft-speederd rocket-basea craft-speederc craft-speedera rocket-baseb','Tek raylı tren|Panoramik modül|İstasyon kapısı|Güç merkezi|Astronot A|Astronot B|Uzaylı|Maden aracı|Uzay kargosu|Uydu anteni|Hangar|Yarış mekiği|Roket A|Hız mekiği|Keşif mekiği|Roket B'],
['mini-arcade','Oyun salonu','claw-machine dance-machine pinball gambling-machine basketball-game air-hockey arcade-machine ticket-machine cash-register prize-wheel vending-machine','Vinç oyunu|Dans makinesi|Tilt makinesi|Oyun makinesi|Basket potası|Hava hokeyi|Retro kabin|Bilet makinesi|Kasa|Ödül çarkı|Otomat'],
['food-kit','Yiyecek','cake-birthday pizza watermelon cake plate-sauerkraut cheese fries grapes sub burger-double waffle steamer pancakes turkey fish pot-stew pan-stew plate-dinner hot-dog sundae','Doğum günü pastası|Pizza|Karpuz|Pasta|Salata|Peynir|Patates kızartması|Üzüm|Sandviç|Hamburger|Waffle|Buharlı tencere|Pankek|Hindi|Balık|Tencere|Tava|Yemek tabağı|Sosisli|Dondurma']
]
const packs=[],base='public/models/'
const add=async(b,card)=>{
 try{
 const src=read(b),d=src.doc
 const children=new Set(d.nodes.flatMap(x=>x.children||[]))
 const roots=d.nodes.map((_,i)=>i).filter(i=>!children.has(i))
 if(card.game&&roots.length===1&&d.scenes[0].nodes[0]!==roots[0]){d.scenes[0].nodes=roots;b=write(src)}
 validate(src)
 const v=await validator.validateBytes(b,{maxIssues:5000})
 if(v.issues.numErrors)throw Error(v.issues.messages.find(x=>!x.severity)?.code)
 if(describe(d).triangles<24)throw Error('Yetersiz geometri')
 fs.writeFileSync(base+card.key+'.glb',b)
 packs.push(card)
 }catch(e){console.log('Skip',card.key,e.message.slice(0,70))}
}
if(fs.existsSync('../tmp/avatars'))for(const file of fs.readdirSync('../tmp/avatars')){
 const key=file.slice(0,-4)
 await add(fs.readFileSync('../tmp/avatars/'+file),{key,name:key[0].toUpperCase()+key.split('_')[0].slice(1),category:'İnsan',person:true})
}
if(fs.existsSync('../tmp/poly'))for(const file of fs.readdirSync('../tmp/poly').filter(x=>x.endsWith('.meta'))){
 const meta=JSON.parse(fs.readFileSync('../tmp/poly/'+file))
 await add(fs.readFileSync('../tmp/poly/'+meta.key+'.glb'),{...meta,poly:true})
}
const files=unzipSync(fs.readFileSync('../tmp/packs.zip'),{filter:f=>groups.some(([k,,names])=>f.name.includes('/packs/'+k+'/')&&names.split(' ').includes(f.name.split('/').pop().slice(0,-4)))&&f.name.endsWith('.glb')})
for(const [kit,category,keys,names] of groups)for(const [n,key] of keys.split(' ').entries()){
 const name=names.split('|')[n]||'Blaster '+key.slice(-1).toUpperCase()
 const path=Object.keys(files).find(p=>p.endsWith('/'+kit+'/'+key+'.glb'))
 if(!path){console.log('Missing',key);continue}
 await add(files[path],{key:kit+'_'+key,name,category,game:true,kit})
}
console.log('OK',packs.length,Object.fromEntries(Object.entries(Object.groupBy(packs,c=>c.category)).map(([k,v])=>[k,v.length])))
fs.writeFileSync('src/packs.json',JSON.stringify(packs,null,1))

