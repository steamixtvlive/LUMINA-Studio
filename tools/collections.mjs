import fs from 'node:fs'
const all=JSON.parse(fs.readFileSync('../tmp/mint.json'))
const list=[],taken=new Set()
const figureNames=['Avery','Olivia','Mia','Noah','Liam','Sofia','Ethan','Amelia','Lucas','Chloe','Mason','Isla','Leo','Emma','Aria','James','Nora','Elijah','Luna','Henry','Maya','Alexander','Ella','Benjamin','Zoe','Daniel','Layla','Mateo','Grace','Owen','Ava','Elias','Ruby','Julian','Ivy','Theo','Stella','Caleb','Hazel']
const labels=[['Sedan','sedan|saloon'],['Spor otomobil','sports-car|coupe|roadster|supercar|hypercar|muscle-car'],['Arazi aracı','suv|off-road|4x4'],['Kompakt','hatchback|compact-car'],['Yarış otomobili','racing-car|race-car|rally-car'],['Üstü açık','convertible|cabrio'],['Klasik','vintage|classic|retro'],['Ev','house|villa|home|mansion|cabin|cottage'],['Kule','tower'],['Kale','castle'],['Dükkân','shop|store'],['Köprü','bridge'],['Apartman','apartment'],['Sandalye','chair'],['Koltuk','sofa|couch'],['Masa','desk|table'],['Yatak','bed-'],['Dolap','shelf|cabinet|closet'],['Ceket','coat|jacket'],['Elbise','dress'],['Çanta','bag'],['Kask','helmet'],['Baret','hard-hat'],['Gözlük','glasses'],['Kılıç','sword|katana'],['Yol','road|street'],['Deniz feneri','lighthouse'],['Köpek','dog|puppy'],['Kedi','cat|kitten'],['Işık','lamp|light|lantern'],['Monitör','screen|monitor'],['Kamera','camera'],['Gemi','ship'],['Yelkenli','sail'],['Piyano','piano'],['Gitar','guitar'],['Yarışçı','racer'],['Kuş','bird'],['Uçak','plane|aircraft'],['Helikopter','helicopter']]
function add(cat,test,title,count=115){
 const a=all.filter(x=>!taken.has(x.glbUrl)&&x.textures>=1&&x.triangles>=(cat==='Saç'?5000:10000)&&x.glbBytes<(cat==='Saç'?18874368:12582912)&&/^[a-z0-9-]+$/.test(x.slug)&&x.glbUrl.startsWith('https://cdn.mint.gg/owned-artifacts/')&&!((cat!=='Saç')&&/low-poly|cartoon|voxel|chibi|anime|toy-|nud[eity]|bikini|lingerie/.test(x.slug))&&test(x))
 a.sort((x,y)=>Number(y.style==='realistic')-Number(x.style==='realistic')||y.triangles-x.triangles)
 const picked=a.slice(0,count)
 for(const [j,x] of picked.entries()){
  taken.add(x.glbUrl)
  const desc=labels.find(([,s])=>new RegExp('(?:^|-)('+s+')(?:-|$)').test(x.slug))?.[0]||title
  const year=x.slug.match(/^\d{4}/)?.[0]
  const label=cat==='Figür'?figureNames[j%figureNames.length]:desc
  const name=(year?year+' ':'')+label+' '+String(j+1).padStart(3,'0')
  list.push([x.slug,name,cat,x.glbUrl.split('/').at(-1),x.glbBytes,x.triangles,x.textures,x.materials,x.meshes])
 }
 console.log(cat,picked.length)
}
const categories=(...names)=>x=>names.includes(x.category)
add('Saç',x=>/(?:^|-)(?:hair|wig|hairstyle|afro|braid|ponytail|bob|curly|bang|mohawk|beard|coiffure)(?:-|$)/.test(x.slug),'Saç modeli',101)
add('Araç',x=>x.category==='cars'&&/suv|sedan|coupe|supercar|roadster|sports-car|hatchback|convertible|station-wagon|muscle-car|hypercar|racing-car|race-car|saloon|taxi|rally-car/.test(x.slug),'Otomobil',156)
add('Figür',x=>x.category==='characters'&&/woman|man-|boy-|girl-|female|male-|warrior|soldier|player|doctor|pilot|firefighter|nurse|pirate|captain|knight|cowboy|student/.test(x.slug)&&!/-head|bust|logo|mask|base-mesh|torso/.test(x.slug),'Karakter',118)
add('Bina',categories('buildings'),'Yapı',165)
add('Yol',categories('street-props','trains-transit'),'Kent',111)
add('Mobilya',categories('furniture','bathroom-home'),'Mobilya')
add('Doğa',categories('trees','plants','rocks-nature'),'Doğa',150)
add('Dekor',x=>/lamp|lantern|chandelier|sconce|candl|statue|sculpture|mirror|vase|carpet|painting|rug-|ornament|clock|decorative|pottery|ceramic|frame-|planter|bust-|wreath|figurine/.test(x.slug)||x.category==='christmas','Dekor')
add('Teknoloji',categories('electronics','office-school'),'Donanım')
add('Atölye',categories('tools','construction'),'Araç gereç')
add('Koleksiyon',categories('clothing'),'Tasarım',160)
add('Kıyafet',x=>/dress|shirt|hoodie|jacket|coat|skirt|pants|jeans|shorts|shoe|boot|sandal|hat|helmet|glasses|bag|backpack|tie|suit|clothing/.test(x.slug),'Kıyafet',160)
add('Fantastik',x=>['medieval-fantasy','sci-fi'].includes(x.category)||/sword|riff?le|pistol|spear|axe-|blade|dagger|staff-|knight|crossbow|katana|shield|archer|samurai/.test(x.slug),'Fantastik')
add('Yiyecek',categories('food','fruits-vegetables'),'Mutfak')
add('Hayvan',categories('wild-animals','pets','birds'),'Hayvan',145)
add('Havacılık',categories('aircraft','space'),'Hava aracı')
add('Müzik',categories('music','sports'),'Enstrüman')
add('Deniz',categories('boats'),'Tekne')
fs.writeFileSync('src/collections.json',JSON.stringify(list))
console.log(list.length)

