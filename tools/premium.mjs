import fs from 'node:fs'
import {execFile} from 'node:child_process'
import {promisify} from 'node:util'
import {embed,write} from '../src/container.js'
import validate from 'gltf-validator'
const exec=promisify(execFile)
const root='../tmp/poly/'
fs.mkdirSync(root,{recursive:true})
const data=JSON.parse(fs.readFileSync('../tmp/poly.json'))
const sets=[["Mobilya","ArmChair_01 BarberShopChair_01 ClassicConsole_01 ClassicNightstand_01 CoffeeCart_01 CoffeeTable_01 GothicBed_01 GothicCabinet_01 GothicCommode_01 GreenChair_01 Ottoman_01 Rockingchair_01 SchoolChair_01 SchoolDesk_01 Sofa_01 WoodenChair_01 WoodenTable_02 WoodenTable_03 chinese_cabinet chinese_commode chinese_console_table chinese_tea_table coffee_table_round_01","Berjer|Berber koltuğu|Konsol|Komodin|Kahve arabası|Ahşap sehpa|Gotik yatak|Gotik dolap|Gotik şifonyer|Yeşil sandalye|Puf|Sallanan sandalye|Okul sandalyesi|Okul sırası|Kumaş kanepe|Ahşap sandalye|Koyu masa|Çalışma masası|Çin dolabı|Çin şifonyeri|Çin konsolu|Çay masası|Yuvarlak sehpa"],["Teknoloji","Camera_01 CashRegister_01 Megaphone_01 Television_01 alarm_clock_01 barrel_stove binoculars boombox bunsen_burner cassette_player ceiling_fan chemistry_set circuit_board classic_laptop electric_stove filmstrip_projector_8mm gamepad gaming_console industrial_microscope magnifying_glass_01 mantel_clock_01 portable_cassette_player projector_screen retro_multimeter","Fotoğraf makinesi|Yazar kasa|Megafon|Televizyon|Çalar saat|Soba|Dürbün|Radyo|Laboratuvar ocağı|Kasetçalar|Tavan vantilatörü|Kimya seti|Devre kartı|Dizüstü bilgisayar|Elektrikli ocak|Film makinesi|Oyun kumandası|Oyun konsolu|Mikroskop|Büyüteç|Şömine saati|Taşınabilir kasetçalar|Perde|Ölçü aleti"],["Aydınlatma","Chandelier_01 Chandelier_02 Chandelier_03 Lantern_01 brass_candleholders brass_diya_lantern caged_hanging_light chinese_chandelier desk_lamp_arm_01 hanging_industrial_lamp industrial_caged_sconce industrial_pipe_lamp industrial_wall_lamp industrial_wall_sconce lantern_chandelier_01 lightbulb_01 lightbulb_led modern_ceiling_lamp_01 mounted_fluorescent_lights portable_searchlight security_light signal_flashlight","Avize I|Avize II|Avize III|Fener|Şamdan|Kandil|Kafes lamba|Çin avizesi|Masa lambası|Sarkıt|Kafes aplik|Boru lamba|Duvar lambası|Metal aplik|Fener avize|Ampul|LED ampul|Tavan lambası|Floresan|Projektör|Güvenlik lambası|Sinyal feneri"],["Atölye","Drill_01 adjustable_wrench bench_vice_01 bolt_cutters_01 brass_blowtorch combination_wrench cross_pein_hammer crowbar_01 dustpan flathead_screwdriver garden_hose_wall_mounted_01 garden_sprinkler_01 hand_plane_no4 handsaw_wood ladder_sectioned_01 measuring_tape_01 metal_detector metal_tool_chest metal_toolbox old_drill_press pipe_wrench","Matkap|İngiliz anahtarı|Mengene|Keski|Pürmüz|Anahtar|Çekiç|Levye|Faraş|Tornavida|Bahçe hortumu|Fıskiye|Rende|Testere|Merdiven|Şerit metre|Dedektör|Takım sandığı|Alet çantası|Sütunlu matkap|Boru anahtarı"],["Doğa","anthurium_botany_01 calathea_orbifolia_01 crystalline_iceplant dead_quiver_branch_01 dead_quiver_trunk dry_branches_medium_01 fern_02 flower_empodium flower_gazania flower_ursinia moon_rock_01 moon_rock_02 moon_rock_03 moon_rock_04 potted_plant_04 rock_07 rock_09 rock_face_01 rock_face_02 shrub_03 shrub_sorrel_01","Antoryum|Dua çiçeği|Buz çiçeği|Ağaç dalı|Gövde|Kuru dallar|Eğrelti|Empodyum|Gazanya|Ursinya|Ay taşı I|Ay taşı II|Ay taşı III|Ay taşı IV|Saksı bitkisi|Yassı taş|Kaya|Kayalık|Taş duvar|Çalı|Kuzukulağı"],["Dekor","antique_ceramic_vase_01 brass_vase_01 brass_vase_02 brass_vase_03 brass_vase_04 bronze_ray_statue bronze_shark_statue bronze_whale_statue bull_head carved_wooden_elephant ceramic_vase_01 ceramic_vase_02 ceramic_vase_03 ceramic_vase_04 concrete_cat_statue fancy_picture_frame_02 garden_gnome gothic_statue hanging_picture_frame_01 horse_head horse_statue_01 lambis_shell","Antika vazo|Pirinç vazo I|Pirinç vazo II|Pirinç vazo III|Pirinç vazo IV|Vatoz heykeli|Köpek balığı|Balina|Boğa büstü|Ahşap fil|Seramik vazo I|Seramik vazo II|Seramik vazo III|Seramik vazo IV|Kedi heykeli|Çerçeve|Bahçe cücesi|Gotik heykel|Asılı çerçeve|At büstü|At heykeli|Deniz kabuğu"],["Oyun silahı","antique_estoc antique_katana_01 bolt_action_rifle_7_62 cannon_01 kite_shield ornate_medieval_dagger ornate_medieval_mace ornate_war_hammer service_pistol wooden_handle_saber","Antika kılıç|Katana|Tüfek|Tarihî top|Kalkan|İşlemeli hançer|Gürz|Savaş çekici|Tabanca|Süvari kılıcı"],["Aksesuar","digital_wrist_watch fishermans_hat garden_gloves_01 life_jacket medical_box old_gas_mask pocket_watch round_spectacles rubber_boots seadogs_compass vintage_crutches_01 vintage_pocket_watch vintage_suitcase wheelchair_01 Ukulele_01 american_football baseball_01 baseball_bat dartboard dirty_football football rubber_duck_toy sungka_board","Kol saati|Şapka|Eldiven|Can yeleği|Sağlık çantası|Maske|Cep saati|Yuvarlak gözlük|Çizmeler|Pusula|Koltuk değneği|Antika saat|Valiz|Tekerlekli sandalye|Ukulele|Amerikan futbolu|Beyzbol topu|Beyzbol sopası|Dart|Eski top|Futbol topu|Oyuncak ördek|Sungka"],["Bina","large_iron_gate modular_fire_escape modular_fort_01 stone_fire_pit exterior_aircon_unit fire_alarm modular_industrial_pipes_01 power_box_01 security_camera_01 security_camera_02 utility_box_01 utility_box_02","Demir kapı|Yangın merdiveni|Kale|Ateş çukuru|Klima|Yangın alarmı|Sanayi boruları|Elektrik panosu|Kamera I|Kamera II|Dağıtım kutusu I|Dağıtım kutusu II"],["Yol","concrete_road_barrier_02 water_manhole_cover covered_car lateral_sea_marker lifebuoy ocean_buoy old_tyre rusted_wheel_rim_01 rusted_wheel_rim_02","Bariyer|Rögar kapağı|Örtülü araç|Deniz işareti|Can simidi|Şamandıra|Lastik|Jant I|Jant II"],["Yiyecek","brass_goblets brass_pan_01 brass_pot_01 brass_pot_02 carrot_cake carved_wooden_plate ceramic_pot croissant food_apple_01 food_avocado_01 food_ginger_01 food_kiwi_01 food_lime_01 food_lychee_01 food_pears_asian_01 food_pomegranate_01 hamburger_buns jug_01 lemon metal_jug modified_thermos plastic_thermos pot_enamel_01 strawberry_chocolate_cake","Kadeh|Tava|Pirinç tencere|Bakır tencere|Havuçlu kek|Ahşap tabak|Seramik kap|Kruvasan|Elma|Avokado|Zencefil|Kivi|Limon|Liçi|Armut|Nar|Hamburger ekmeği|Sürahi|Sarı limon|Metal sürahi|Termos|Plastik termos|Emaye kap|Çilekli pasta"]]
const picks={},cats={}
for(const [cat,keys,names] of sets)keys.split(' ').forEach((k,i)=>{picks[k]=names.split('|')[i];cats[k]=cat})
async function load(url,file){
 if(!/^https:\/\/(api.polyhaven.com|dl.polyhaven.org)\//.test(url))throw Error('alan adı')
 if(!fs.existsSync(root+file))await exec('curl.exe',['--fail','-LsS','--retry','1','--max-time','18','-A','LuminaStudio/1.0 (local import)',url,'-o',root+file],{windowsHide:true})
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
   if(Object.values(g.include).reduce((s,k)=>s+k.size,0)>9000000)throw Error('18 MB sınırı')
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
   const category=cats[k]
   fs.writeFileSync(root+name+'.meta',JSON.stringify({key:name,name:picks[k],category,credit:Object.keys(data[k].authors).join(' · '),source:'https://polyhaven.com/a/'+k}))
   console.log('OK',k,b.length)
  }catch(e){console.log('Atlandı',k,e.message.slice(0,96))}
 }
}
await Promise.all(Array.from({length:6},build))



