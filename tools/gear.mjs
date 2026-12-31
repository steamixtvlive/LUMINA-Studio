import {read,validate,describe,write} from '../src/container.js'
import {present} from '../src/presentation.js'
import {validateBytes} from 'gltf-validator'
import fs from 'node:fs'
import sharp from 'sharp'
const root='../tmp/gear/',items=JSON.parse(fs.readFileSync(root+'gear.json')),cards=[]
const names={'military-cargo-plane':'Askerî nakliye uçağı','military-surveillance-drone':'Keşif dronu','military-transport-helicopter':'Nakliye helikopteri','black-military-submarine':'Denizaltı','military-barracks-building':'Kışla','military-checkpoint':'Kontrol noktası','army-cargo-truck':'Ordu kamyonu','military-utility-4x4':'Askerî arazi aracı','black-tactical-vest':'Taktik yelek','military-combat-helmet':'Askerî miğfer','camouflage-army-uniform':'Kamuflaj üniforması','military-gas-mask':'Gaz maskesi','military-tactical-backpack':'Saha sırt çantası','sci-fi-energy-blaster-pistol':'Enerji tabancası','spider-tank-mech':'Örümcek tank',uzi:'Makineli tabanca',uzigold:'Makineli tabanca · Altın',machinegun:'Makineli tüfek',machinegunlauncher:'Ağır makineli tüfek',rocketlauncher:'Roketatar',rocketlaunchermodern:'Modern roketatar',rocketlauncherside:'Yan gövdeli roketatar','ammo-rocket':'Roket','ammo-rocketmodern':'Modern roket',grenade:'El bombası',grenadeflash:'Flaş bombası',grenadesmoke:'Sis bombası',grenadevintage:'Klasik el bombası',assaultrifle:'Piyade tüfeği',assaultrifle2:'Taktik tüfek',pistol:'Tabanca',revolver:'Toplu tabanca',submachinegun:'Makineli tabanca',bullpup:'Kompakt tüfek',shotgun:'Av tüfeği',sniperrifle:'Dürbünlü tüfek','shotgun-sawedoff':'Kısa av tüfeği','shotgun-shortstock':'Kompakt av tüfeği'}
let license='Oyun için görsel varlıklar · CC0 1.0 · https://creativecommons.org/publicdomain/zero/1.0/\nKaynaklar: Kenney, Quaternius / Touhid-HZ Shooter Asset Library ve Mint.\n'+fs.readFileSync('../tmp/shoot.md','utf8')+'\n'
for(const {key,url,preview,size} of items){
 try{
 const bytes=fs.readFileSync(root+key+'.glb')
 if(bytes.length!==size)throw Error('size')
 const {doc,bin}=validate(read(bytes)),stats=describe(doc)
 const slug=key.replace(/^(q-guns50-|k-weapon-|kit-)/,''),id=slug.replace(/-\d+$/,''),mint=key.startsWith('kit-')
 const name=(names[id]||id)+(id===slug?'':' · '+slug.split('-').pop())
 const family=/rocket|grenade/.test(id)?'Roket ve bomba':/submachine|uzi/.test(id)?'Makineli tabancalar':/pistol|revolver/.test(id)?'Tabancalar':/machinegun/.test(id)?'Makineli tüfekler':mint?'Ordu donanımı':'Tüfekler'
 const c={key,name,category:'Oyun silahı',tags:name+' '+key+' '+family,credit:mint?'Mint':key.startsWith('q-')?'Quaternius':'Kenney',source:mint?'https://mint.gg/free-3d-models/'+slug:url.replace('raw.githubusercontent.com','github.com').replace('/100945','/blob/100945'),notice:'Gear.txt',url:'https://creativecommons.org/publicdomain/zero/1.0/',license:'CC0 1.0',path:'/models/'+key+'.glb',preview:'/previews/'+key+'.webp',bytes:size,...stats,family,stylized:!mint}
 if(key.startsWith('k-weapon-')&&doc.nodes[0]?.name==='tmpParent'){
  delete doc.nodes[0].children
  for(const m of doc.materials){delete m.extensions;Object.assign(m.pbrMetallicRoughness??={},{metallicFactor:.32,roughnessFactor:.61})}
  delete doc.extensionsUsed;delete doc.extensionsRequired
 }
 const file=write({doc,bin})
 c.bytes=file.length
 const data=present({doc,bin},c)
 const {issues}=await validateBytes(write(data))
 if(issues.numErrors)throw Error(issues.messages.find(m=>m.severity===0).message)
 c.errors=0;c.warnings=issues.numWarnings
 await sharp(root+key+'.png').resize(370,370,{fit:'contain',background:'#00000000'}).webp({quality:90}).toFile('public'+c.preview)
 fs.writeFileSync('public'+c.path,file)
 cards.push(c)
 license+=key+' · '+c.credit+' · '+c.source+'\n'
 }catch(e){console.log(key,e.message.slice(0,120))}
}
fs.writeFileSync('public/licenses/Gear.txt',license)
fs.writeFileSync('src/gear.json',JSON.stringify(cards))
console.log(cards.length,'ok')