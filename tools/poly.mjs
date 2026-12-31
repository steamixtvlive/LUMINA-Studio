import fs from 'node:fs'
import {execFile} from 'node:child_process'
import {promisify} from 'node:util'
import {embed,write} from '../src/container.js'
import validate from 'gltf-validator'
const exec=promisify(execFile)
const root='../tmp/poly/'
fs.mkdirSync(root,{recursive:true})
const data=JSON.parse(fs.readFileSync('../tmp/poly.json'))
const picks={
mid_century_lounge_chair:'Dinlenme koltuğu',modern_arm_chair_01:'Modern koltuk',chinese_armchair:'Ahşap kolçaklı',sofa_02:'İkili kanepe',bar_chair_round_01:'Bar sandalyesi',modern_coffee_table_01:'Modern sehpa',industrial_coffee_table:'Endüstriyel sehpa',dining_table:'Yemek masası',outdoor_table_chair_set_01:'Teras takımı',vintage_cabinet_01:'Klasik dolap',
pine_tree_01:'Çam ağacı',fir_tree_01:'Köknar',tree_small_02:'Genç ağaç',jacaranda_tree:'Jakaranda',quiver_tree_01:'Aloe ağacı',tree_stump_01:'Ağaç kütüğü',
large_castle_door:'Kale kapısı',street_lamp_01:'Sokak lambası',portable_generator:'Jeneratör',hand_truck:'Yük arabası',wooden_picnic_table:'Piknik masası',painted_wooden_chair_02:'Boyalı sandalye',modern_coffee_table_02:'Oval sehpa',chinese_sofa:'Ahşap kanepe',gothic_coffee_table:'Gotik sehpa'}
async function load(url,file){
 if(!/^https:\/\/(api.polyhaven.com|dl.polyhaven.org)\//.test(url))throw Error('alan adı')
 if(!fs.existsSync(root+file))await exec('curl.exe',['--fail','-LsS','--retry','1','--max-time','32','-A','LuminaStudio/1.0 (local import)',url,'-o',root+file],{windowsHide:true})
 return fs.readFileSync(root+file)
}
const queue=Object.keys(picks)
async function build(){
 while(queue.length){
  const k=queue.shift()
  try{
   if(!data[k])continue
   const meta=JSON.parse(await load('https://api.polyhaven.com/files/'+k,k+'.json'))
   const g=meta.gltf['1k'].gltf
   if(Object.values(g.include).reduce((s,k)=>s+k.size,0)>18000000)throw Error('18 MB sınırı')
   const doc=JSON.parse(await load(g.url,k+'.gltf')),files=new Map()
   for(const [key,file] of Object.entries(g.include)){
    const name=key.split('/').pop()
    const bin=await load(file.url,name)
    if(bin.length!==file.size)throw Error(name)
    files.set(name,new Blob([bin]))
   }
   const pack=await embed({doc},files)
   const b=write(pack),v=await validate.validateBytes(b)
   if(v.issues.numErrors)throw Error(v.issues.messages.find(x=>!x.severity).code)
   const name='ph_'+k
   fs.writeFileSync(root+name+'.glb',b)
   const category=/tree/.test(k)?'Doğa':/castle/.test(k)?'Bina':/street/.test(k)?'Yol':/generator|truck/.test(k)?'Aksesuar':'Mobilya'
   fs.writeFileSync(root+name+'.meta',JSON.stringify({key:name,name:picks[k],category,credit:Object.keys(data[k].authors).join(' · '),source:'https://polyhaven.com/a/'+k}))
   console.log('OK',k,b.length)
  }catch(e){console.log('Atlandı',k,e.message.slice(0,96))}
 }
}
await Promise.all([build(),build(),build()])

