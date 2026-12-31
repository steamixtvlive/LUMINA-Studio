import {complexions} from './skin.js'
import {guide,finishes,sectionTitle,partTitle} from './simpleStudio.js'
import {isCustom} from './storefront.js'
import {hairOptions,outfitOptions} from './styles.js'
import {b,h} from './ui.js'
import {isRocket} from './catalog.js'
import {Vector3,Box3} from 'three'
export const skin=['#ffffff','#fff0e5','#ffdfc9','#edc0aa','#d59b7e','#b58065','#895944','#674437']
const colors=['#ffffff','#476189','#deae83','#537b55','#dfbada','#d2cf99','#a53342','#d1c0a4','#293a59','#733849','#b4cdec','#ffceb5','#cbaf98','#2b3040','#6d87a4','#bd635a','#aa8254','#37877f','#8878bf','#404646']
const expressions=[['Nötr'],['Gülümse','mouthSmileLeft','mouthSmileRight'],['Kahkaha','mouthSmileLeft','mouthSmileRight','jawOpen','cheekSquintLeft','cheekSquintRight'],['Şaşkın','browInnerUp','eyeWideLeft','eyeWideRight','jawOpen'],['Ciddi','browDownLeft','browDownRight','mouthPressLeft','mouthPressRight'],['Üzgün','mouthFrownLeft','mouthFrownRight','browInnerUp'],['Göz kırp','eyeBlinkLeft','mouthSmileLeft'],['Heyecanlı','eyeWideLeft','eyeWideRight','mouthSmileLeft','mouthSmileRight','browInnerUp']]
export function expression(i,x){
 i.style.morph={}
 for(const a of expressions[x].slice(1))i.style.morph[a]=a==='eyeBlinkLeft'?1:a==='jawOpen'?.48:.7
 i.style.expression=x
}
function swatches(tag,list,selected){
 return '<div class="swatches">'+list.map((v,j)=>'<button class="'+(selected===v?'marked':'')+'" title="'+(j?v:'Özgün')+'" aria-label="Ton '+(j+1)+'" data-action="'+tag+':'+v+'" style="background:'+v+'"></button>').join('')+'</div>'
}
function line(t,html){return '<details class="option" '+(['Dizilim','1 ·','2 ·','3 ·','Hazır stiller','Bakış açısı','Yakından incele','Kıyafet','Yüz ifadesi','Ten tonu','Saç modelleri','Renk seçenekleri','Boya seçenekleri','Hazır varyantlar'].some(x=>t.startsWith(x))?'open':'')+' data-key="'+h(t)+'"><summary>'+h(t)+'</summary>'+html+'</details>'}
const pills=(action,list,current)=>'<div class="pills">'+list.map(([x,t])=>b(action+':'+x,'',t,true,String(current)===String(x)?'on':'')).join('')+'</div>'
const choices=(action,list,current,source='/portraits/Ada.jpg')=>'<div class="choiceDrawer">'+list.map(([x,t,img])=>'<button class="'+(String(current)===String(x)?'on':'')+'" data-action="'+action+':'+x+'" title="'+h(t)+'"><img loading="lazy" src="'+h(img||source)+'" alt=""><span>'+h(t)+'</span></button>').join('')+'</div>'
export function tintSet(i,o,tag,v){
 const labels={skin:/_head$|^Skin($|_(original|shirt|tee|formal)$)/i,hairColor:/_opacity$|^Hair_/,fabric:/^Top_|^Outfit_|_body$|^Cloth_(?!jeans|shoes|boots|skirt|shorts)/,pants:/Trousers|Cloth_(jeans|skirt|shorts)/,shell:/Paint [12]|Clearcoat|Body_Color/}
 for(const m of o.mats.values()){
  if(!labels[tag].test(m.label))continue
  const s=i.style.mats[m.index]??={}
  if(v==='#ffffff')delete s.color
  else s.color=v
 }
 i.style.tones??={};i.style.tones[tag]=v
}
export function quickOptions(i,o,c,surface){
 const tone=i.style.tones||{},a=i.asset
 let html=''
 if(isRocket(a)||a==='Ada'){
  html+=line('Yakından incele',pills('zoom',[['whole','Tam boy'],['face','Yüz'],['arm','Kol'],['hand','El'],['foot','Ayak']]))
  if(isRocket(a)){
   const cuts=hairOptions.filter(([key])=>o.parts.some(n=>n.nodeName===key.split('~')[0]))
   if(cuts.length){
    const visible=cuts.slice(0,6).map(([id,t],n)=>[id,t.split(' · ')[0],'/looks/'+a+'-hair'+n+'.webp'])
    const variations=cuts.filter(([key])=>key.split('~')[0]===i.style.hair).map(([k,v])=>[k,v.split(' · ')[1]])
    html+=line('Saç modelleri · '+cuts.length+' stil',pills('cut',[['original','Özgün saç']],i.style.hair?'':'original')+choices('cut',visible,(i.style.hair||'')+'~0')+(variations.length?pills('cut',variations,i.style.hair+'~'+(i.style.cut||0)):'<small>Bir kesim seçerek yedi stilini incele.</small>'))
   }
   const suits=[['original',a.endsWith('formal')?'Takım elbise':'Özgün']]
   if(o.parts.some(n=>n.nodeName==='Outfit_formal'))suits.push(['formal','Resmî'])
   suits.push(['shirt','Gömlek'],['tee','Tişört'])
   html+=line('Kıyafet',choices('dress',suits.map(([k,t])=>[k,t,'/looks/'+a+'-'+k+'.webp']),i.style.suit||'original'))
  }else{
   html+=line('Saç modelleri · 56 stil',choices('cut',hairOptions,(i.style.hair||'Hair_bob01')+'~'+(i.style.cut||0)))
   html+=line('Kıyafetler · 112 kombin',choices('outfit',outfitOptions,(i.style.outfit||'tshirt+jeans+shoes')+'~'+(i.style.palette||0)))
  }
  html+=line('Kıyafet rengi',swatches('fabric',colors,tone.fabric))
  if(a==='Ada'||['shirt','tee'].includes(i.style.suit))html+=line('Pantolon',swatches('pants',colors,tone.pants))
   html+=line('Ten tonu',swatches('skin',skin,tone.skin||'#ffffff'))
  if(isRocket(a))html+=line('Aksiyon önizlemesi',pills('pose',[['hold','Silah tutma'],['shoot','Atış']]))
  html+=line('Saç tonu',swatches('hairColor',['#ffffff','#fff0ab','#e5a667','#b96537','#835231','#503427','#191519','#902d63'],tone.hairColor))
  if(isRocket(a))html+=line('Yüz ifadesi',pills('expression',expressions.map(([v],j)=>[j,v]),i.style.expression||0))
  if(isRocket(a))html+=line('Çerçeve stili',pills('glassStyle',[['female','Rose'],['male','Grafit'],['classic','Klasik']],i.style.glasses))+b('glasses','Plus','Gözlük tak veya çıkar',true,'outlined wide')
 }else if(c){
  html+=guide(c)
  if(c.zoned)html+=line('Dizilim',pills('layout',[['single','Tek model'],...(c.category==='Doğa'?[['grove','Üçlü küme'],['forest','Küçük orman']]:[['row','Yan yana'],['display','Yarım yay']])],i.style.layout||'single'))
  if(c.zoned)html+=line('Hazır stiller',pills('palette',finishes[c.category]||[['origin','Özgün'],['silver','Gümüş'],['copper','Bakır'],['ocean','Okyanus']],i.style.paletteLook||'origin'))
  if(c.kind&&c.kind!=='Parça')html+=line('Yakından incele',pills('zoom',[['whole','Tam boy'],['portrait','Yüz']]))
  if(c.kind)html+='<p>Bu figürde sunum hareketleri ve yüzey düzenleme kullanılabilir.</p>'
  if(c.variants?.length)html+=line('Hazır varyantlar',pills('variant',c.variants.map((name,j)=>[j,name]),i.style.variant??0))
  const m=o.mats.get(surface)
  const house={siding:'Cephe',shingles:'Çatı',brick:'Tuğlalar',door_red:'Kapı',porch_deck_v4:'Veranda',yard_planks:'Çitler',yard_asphalt:'Yol',yard_lawn:'Çim',yard_flora:'Bitkiler',yard_shed_floor:'Kulübe',yard_doghouse_red:'Köpek evi',roof_flue:'Baca'}
  const visible=new Set(o.parts.filter(n=>n.object.visible).flatMap(n=>n.object.material))
  let options=[...o.mats.values()].filter(x=>[...x.all].some(v=>visible.has(v)))
  if(a==='Suburban')options=Object.entries(house).flatMap(([id,label])=>{
   const part=options.find(x=>x.label===id)
   return part?[{...part,label}]:[]
  })
  if(c.kind){
   html+=line('Ten tonu', '<div class="skinChips">'+complexions.map(([id,t,color])=>'<button class="'+((i.style.complexion||'original')===id?'chosen':'')+'" data-action="complexion:'+id+'" aria-label="'+t+'" title="'+t+'" style="--tone:'+color+'"><i></i><span>'+t+'</span></button>').join('')+'</div><p>Tek dokulu figürlerde ten rengi yaklaşık seçilir. Sonucu kontrol edip gerekirse Özgün’e dön.</p>')
  }else if(m){
   if(options.length>1)html+=line(sectionTitle(c),pills('material',options.map((x,j)=>[x.index,partTitle(x.label,j)]),surface))
   html+=line(options.length>1?'2 · Renk seç':'Renk seçenekleri',swatches('tint',['#efede4','#1e283b','#b02b3f','#e59333','#78ad91','#4179d4','#9179c4','#323239'],i.style.mats[surface]?.color))
   if(isCustom(c)&&'metalness' in m.material)html+=line('3 · Yüzey bitişi',pills('finish',[['origin','Özgün'],['matte','Mat'],['silk','Saten'],['shiny','Parlak'],['alloy','Metal']],i.style.mats[surface]?.finish||'origin'))
  }
  if(isCustom(c))html+=line('Ölçü',pills('proportion',[['normal','Özgün'],['small','Kompakt'],['wide','Geniş'],['tall','Yüksek']],i.style.proportion||'normal'))
  html+=line('Bakış açısı',pills('angle',[['front','Ön'],['right','Yan'],['up','Üst'],['persp','Perspektif']]))
  html+=line('İncele',pills('zoom',[['whole','Tümü'],['part','Seçili yüzey'],['upper','Üst bölüm'],['lower','Alt bölüm']]))
 }
 if(c?.kind&&c.kind!=='Avatar')html=b('market:avatars','Sparkles','Düzenlenebilir avatarları gör',true,'outlined wide')+html
 return html?'<div class="quick">'+html+'</div>':''
}
let motion=0
export function stopZoom(){cancelAnimationFrame(motion)}
export function zoom(stage,i,mode,surface,done){
 stopZoom()
 const o=stage.records.get(i.id),cam=stage.camera,orbit=stage.orbit
 orbit.autoRotate=false
 const box=stage.box([i]),center=box.getCenter(new Vector3()),size=box.getSize(new Vector3())
 const dir=new Vector3(.6,.32,1)
 let span=size.y,aspect=stage.host.clientWidth/stage.host.clientHeight
 const find=re=>[...o.nodes.values()].find(n=>re.test(n.name))
 if(mode==='whole'){
  if(isRocket(i.asset)||i.asset==='Ada')dir.set(0,.03,1)
  span=Math.max(size.y,Math.hypot(size.x,size.z)*.98/aspect)
 }else if(mode==='portrait'){
  center.y=box.max.y-size.y*.1;span=size.y*.258;dir.set(0,.03,1)
 }else if(mode==='face'||mode==='nose'||mode==='hair'){
  const head=find(/head$/i)
  if(head)head.getWorldPosition(center)
  else center.y=box.max.y-size.y*.12
  const ada=i.asset==='Ada'
  center.y+=size.y*(mode==='hair'?(ada?.045:.078):mode==='nose'?(ada?.002:.034):ada?.012:.043)
  center.add(new Vector3(0,0,size.y*(ada?.038:.065)).applyQuaternion(o.group.quaternion))
  span=size.y*(mode==='nose'?.106:mode==='hair'?.24:.216)
  dir.set(mode==='nose'?.21:0,mode==='hair'?.22:.015,1)
 }else if(['arm','hand','foot'].includes(mode)){
  const n=find(mode==='arm'?/LeftForeArm$|lowerarm_l$/i:mode==='hand'?/LeftHand$|hand_l$/i:/LeftFoot$|foot_l$/i)
  n?.getWorldPosition(center)
  span=size.y*(mode==='arm'?.44:.21)
  if(mode==='hand')center.y-=.04*size.y
  dir.set(.75,.1,1)
 }else if(mode==='part'){
  const m=o.mats.get(surface),n=o.parts.find(n=>n.object.visible&&m?.all.has(n.object.material))
  if(n){
   const part=new Box3().setFromObject(n.object,true)
   part.getCenter(center);span=Math.max(.05,part.getSize(new Vector3()).length()*.74)
   dir.set(center.x>box.getCenter(new Vector3()).x?.8:-.8,.22,1)
   if(i.asset==='Suburban'){
    if(m.label==='door_red'){dir.set(0,.025,1);span=3.2}
    else if(['siding','brick','shingles','yard_lawn','yard_flora','yard_planks','roof_flue'].includes(m.label)){
     box.getCenter(center);dir.set(.5,m.label==='shingles'?1.1:.4,1);span=size.x*.70
    }else if(m.label==='yard_asphalt'){dir.set(.3,1,.31);span=11}
   }
  }
 }else{
  center.y+=size.y*(mode==='upper'?.28:-.28);span=Math.max(size.y*.53,size.x*.55/aspect)
 }
 if(i.asset!=='Spectral')dir.applyQuaternion(o.group.getWorldQuaternion(o.group.quaternion.clone())).normalize()
 if(mode!=='whole')span/=Math.min(1,aspect)
 const from=orbit.target.clone(),pos=cam.position.clone(),z=cam.zoom
 const duration=matchMedia('(prefers-reduced-motion:reduce)').matches?1:380
 const t0=performance.now()
 const end=center.clone().addScaledVector(dir,Math.max(.015,span*2.06+(mode==='whole'?size.z*.15:0)))
 function step(t){
  const f=1-Math.pow(1-Math.min(1,(t-t0)/duration),3)
  orbit.target.lerpVectors(from,center,f);cam.position.lerpVectors(pos,end,f)
  if(cam.isOrthographicCamera){cam.zoom=z+(1.56/span-z)*f;cam.updateProjectionMatrix()}
  orbit.update();stage.dirty=true
  if(f<1)motion=requestAnimationFrame(step);else done()
 }
 motion=requestAnimationFrame(step)
}

