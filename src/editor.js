import './cardMask.js'
import {repeatModel} from './layouts.js'
import {setPalette} from './simpleStudio.js'
import {chooseStyle} from './styles.js'
import './studio.css'
import './avatar.css'
import {pose,endPose} from './actions.js'
import {packs,readyPack,chooser,openHub,hideHub,mount,remember,drawer,stamp,hasDraft,initShelf} from './workspace.js'
import {isRocket} from './catalog.js'
import {zoom,stopZoom,expression,quickOptions,tintSet} from './personalize.js'
import {Vector3,Quaternion,Euler,Scene,HemisphereLight,PerspectiveCamera} from 'three'
import {Stage} from './stage.js'
import {entry,blank,top,branch,uid,verify} from './state'
import {apply,dimensions,output,make,dispose,deg} from './model.js'
import {get,put,cards,urls,loadCards,commit,ingest,restore,archive,download,removeAsset} from './files.js'
import {categories,clipName} from './catalog.js'
import {$,h,val,fmt,b,icon,range,sel,panel,field,tools,shell} from './ui.js'

shell()
mount()
let filter='',query='',selectedPack=''
let p=blank(),past=[],future=[],busy=false,timer,toastTimer,which='library',category='',tab='properties',surface=null,selectedFiles=[],savedStyles=[],last='',editing=false
const current=()=>p.items.find(o=>o.id===p.selected[0])
const rec=i=>stage.records.get(i?.id)
const card=i=>cards.get(i?.asset)
const clone=structuredClone
const action=a=>document.querySelector('[data-action="'+a+'"]')
const show=(id,on)=>$(id).hidden=!on
function toast(t,error=false){
 clearTimeout(toastTimer)
 $('toast').textContent=t;$('toast').className=error?'error':'';show('toast',true)
 toastTimer=setTimeout(()=>show('toast',false),error?8500:3200)
}
function fail(e){console.error(e);toast(e.message||'İşlem tamamlanamadı.',true)}
function modal(t,html){
 $('modalTitle').textContent=t;$('body').innerHTML=html
 if(!$('modal').open)$('modal').showModal()
}
function close(){$('modal').close()}
function mode(v){stage.mode=v;stage.select();marks()}
const stage=new Stage($('stage'),{
 pick(id,multi){if(!busy&&id&&p.items.length>1)select(p.items.find(i=>i.id===id)?.parent||id,multi)},
 camera(){if(busy)return;$('view').value=stage.camera.isOrthographicCamera?'front':'persp';schedule()},
 before(){checkpoint()},done(){stage.lighting();stage.select();inspect();schedule()},
 transform(){syncFields()},tick(i){if(i===current())tick(i)}
})
function mark(a,on){action(a)?.classList.toggle('on',!!on)}
function marks(){
 for(const [a] of tools)mark(a,a===stage.mode)
 for(const a of ['grid','wire','snap'])mark(a,p.options[a])
 for(const a of ['library','scene','environment','properties'])mark(a,which===a||tab===a)
 mark('ortho',stage.camera.isOrthographicCamera)
 mark('orbit',stage.orbit.autoRotate)
 action('undo').disabled=!past.length;action('redo').disabled=!future.length
}
function checkpoint(){
 p.camera=stage.snapshot()
 past.push(clone(p));if(past.length>48)past.shift()
 future=[];marks()
}
function schedule(){
 if(busy||stage.world)return
 $('status').textContent='Kaydediliyor…';clearTimeout(timer)
 timer=setTimeout(persist,370)
}
async function persist(){
 if(busy||stage.world)return
 p.camera=stage.snapshot()
 try{await Promise.all([put('autosave',clone(p)),remember(p,stage)]);$('status').textContent='✓ Yerel kayıt'}catch{$('status').textContent='Kayıt hatası';toast('Tarayıcı kaydı yapılamadı. Projeyi indirerek sakla.',true)}
}
async function run(title,task,undo=false){
 stopZoom()
 if(busy)return
 clearTimeout(timer);busy=true
 $('loading').querySelector('span').textContent=title;show('loading',true)
 const before=clone(p),savedPast=past.slice(),savedFuture=future.slice()
 try{
  if(undo)checkpoint()
  await task()
 }catch(e){
  past=savedPast;future=savedFuture
  p=before;await stage.sync(p)
  if(p.camera)stage.restore(p.camera)
  fail(e)
 }finally{busy=false;show('loading',false);render();schedule()}
}
function select(id,multi=false){
 p.selected=!id?[]:multi?(p.selected.includes(id)?p.selected.filter(x=>x!==id):[id,...p.selected]):[id]
 stage.select();tab='properties';surface=null;render();schedule()
}
function closeView(){
 $('app').classList.remove('layers');$('app').removeAttribute('data-drawer')
}
async function shelve(){
 stopZoom()
 if(!p.items.length)return
 if(!p.draft)stamp(p)
 p.camera=stage.snapshot();stage.draw();await remember(p,stage,true)
}
function closePanels(){hideHub();$('history').close();closeView();surface=null;tab='properties';which='scene'}
async function switchTo(key,draft,fresh=false){
 await shelve()
 if(!draft&&!fresh)draft=hasDraft(key)?.id
 if(draft){
  const saved=await get('draft-'+draft)
  if(!saved)throw Error('Çalışma bulunamadı.')
  p=verify(saved);await stage.sync(p)
  if(p.camera)stage.restore(p.camera);else focus()
 }else{
  p=blank();p.options.grid=false;p.options.bg='#202433';stamp(p);p.title=cards.get(key).name
  await stage.sync(p);stage.useCamera(false);stage.mode='select'
  await add(key)
  if(cards.get(key)?.category==='İnsan')stage.frame('front',false,.71)
  if(cards.get(key)?.category==='Oyun silahı'){const size=rec(current()).natural;stage.frame(size[2]>size[0]?'right':'front',false,.79)}
 }
 if(draft||selectedPack!==(cards.get(key)?.kind==='Avatar'?'Avatar':cards.get(key)?.category)){query='';filter=''}
 selectedPack=cards.get(key)?.kind==='Avatar'?'Avatar':cards.get(key)?.category
 past=[];future=[];stage.orbit.autoRotate=false
 closePanels()
 if(p.items.length&&!current())p.selected=[p.items[0].id]
 stage.select();stage.draw()
}
function jump(mode){
 if(current())zoom(stage,current(),mode,surface,()=>{marks();schedule()})
}
function render(){
 $('title').value=p.title;marks();library();inspect();timeline()
 show('empty',p.items.length===0)
 const n=p.items.filter(i=>i.asset).length
 $('stats').textContent=n+' model · '+fmt(p.items.reduce((acc,i)=>acc+(card(i)?.triangles||0),0))+' üçgen'
 $('caption').textContent=p.selected.length>1?p.selected.length+' nesne seçili':current()?.name||''
}
function update(i=current(),panel=false){
 if(i){apply(rec(i),i,p.options);stage.select()}
 stage.dirty=true;if(panel)render();schedule()
}
function modify(fn){
 return run('Sahne güncelleniyor…',async()=>{await fn();verify(p);await stage.sync(p)},true)
}
function focus(dir='persp',all=false,head=false){
 stopZoom()
 stage.frame(dir,all,.8,head);$('view').value=dir
}
async function add(key){
 const c=cards.get(key)
 if(!c)throw Error('Varlık bulunamadı.')
 const i=entry(key,c.name)
 const count=p.items.filter(x=>x.asset===key).length
 if(count)i.name+=' '+(count+1)
 if(p.items.length>=120)throw Error("Sahne başına 120 nesne eklenebilir.")
 const prev=p.items.filter(x=>!x.parent&&x.visible)
 let edge=0
 if(prev.length)edge=stage.box(prev).max.x
 p.items.push(i);p.selected=[i.id]
 await stage.sync(p)
 const o=rec(i)
 i.offset=o.pivot
 if(key==='Spectral')i.rot[1]=-90
 if(key==='Ada')i.style.hair='Hair_ponytail01'
 const factor=key==='LittlestTokyo'?.01:key==='BoomBox'?20:key==='ToyCar'?8:1
 i.scale.fill(factor)
 if(prev.length)i.pos[0]=edge+o.natural[i.rot[1]?2:0]*factor*.5+.35
 apply(o,i,p.options);stage.lighting();stage.select();surface=null;tab='properties'
 focus();$('app').removeAttribute('data-drawer')
}
function img(c){const url=urls.get(c.key)||c.preview;return url?'<img loading="lazy" src="'+h(url)+'" alt="">':icon('Box')}
function library(){
 show('filters',which==='library')
 const list=$('list'),bottom=$('leftfoot')
 if(which==='scene'){
  const tree=(parent='',depth=0)=>p.items.filter(i=>i.parent===parent).map(i=>'<div class="layer '+(p.selected.includes(i.id)?'chosen':'')+'" style="padding-left:'+depth*12+'px">'+b('pick:'+i.id,i.asset?'Box':'Folder',i.name,true,'pick')+b('visible:'+i.id,i.visible?'Eye':'EyeOff','Görünürlük')+b('lock:'+i.id,i.locked?'Lock':'LockOpen','Kilitle')+'</div>'+tree(i.id,depth+1)).join('')
  list.innerHTML='<div class="tree">'+(tree()||'<p>Sahnede model yok.</p>')+'</div>'
  bottom.innerHTML='<small>Çoklu seçim için Shift ile tıkla.</small><div class="row">'+b('group','Group','Grupla',true)+b('ungroup','Ungroup','Grubu çöz')+b('align','AlignCenterHorizontal','Zemine hizala')+b('duplicate','Copy','Çoğalt')+b('delete','Trash2','Sil')+'</div>'
  return
 }
 const all=[...cards.values()]
 const cats=[['','Tümü'],['local','Dosyalarım'],...[...new Set([...categories,...all.map(c=>c.category)])].filter(x=>x==='Yüz'||all.some(c=>c.category===x))]
 $('chips').innerHTML=sel('category',cats,category,'Kategori')
 const norm=s=>s.toLocaleLowerCase('tr-TR').replaceAll('ı','i')
 const q=norm($('search').value.trim())
 const filtered=all.filter(c=>(!category||category===c.category||category==='local'&&c.local||category==='Yüz'&&c.category==='İnsan'&&c.morphs)&&norm([c.name,c.category,c.tags].join(' ')).includes(q))
 list.innerHTML='<div class="assets">'+filtered.map(c=>'<article class="'+(current()?.asset===c.key?'chosen':'')+'"><button class="add" data-action="add:'+c.key+'" title="Sahneye ekle · '+h(c.name)+'">'+img(c)+'<strong>'+h(c.name)+'</strong><small>'+h(c.category)+'</small>'+icon('Plus')+'</button>'+b('info:'+c.key,'Info','Model bilgisi · '+c.name,false,'info')+(c.clips.length?'<i title="Animasyonlu">'+icon('Film')+'</i>':'')+'</article>').join('')+'</div>'+(filtered.length?'':'<p>Bu filtrede model bulunamadı.</p>')
 bottom.innerHTML=b('import','Upload','Dosya ekle',true,'wide outlined')
}
function info(c){
 modal(c.name,'<div class="profile">'+img(c)+'<div><strong>'+h(c.category)+'</strong><br>'+h(c.license)+'</div></div><div class="metrics">'+[['Üçgen',fmt(c.triangles)],['Köşe',c.vertices?fmt(c.vertices):'—'],['Yüzey',c.materials],['Doku',c.images],['Eklem referansı',c.joints],['Şekil hedefi',c.morphs],['Hareket',c.clips.length],['Dosya',(c.bytes/1048576).toFixed(2)+' MB']].map(([l,v])=>'<div>'+v+'<small>'+l+'</small></div>').join('')+'</div><p>'+h(c.clips.map(clipName).join(' · '))+'</p><p>Sayılar modelin tüm parçalarını kapsar.</p>'+(c.local?'<p>'+h(c.source)+'</p>'+b('forget:'+c.key,'Trash2','Kütüphaneden sil',true):'<p><a href="/licenses/'+c.notice+'" target="_blank" rel="noopener">Lisans kaydı ↗</a></p>')+b('add:'+c.key,'Plus','Modeli aç',true,'wide accent'))
}

function syncFields(){
 const i=current()
 if(!i)return
 for(const k of ['pos','rot','scale'])i[k].forEach((x,j)=>{if($(k+j)&&document.activeElement!==$(k+j))$(k+j).value=val(x)})
}
function surfaceUI(i,o){
 const list=[...o.mats.values()].filter(m=>o.parts.some(x=>x.object.visible&&[x.object.material].flat().some(v=>m.all.has(v))))
 if(!list.length)return ''
 const m=list.find(x=>x.index===surface)||list.find(x=>/Paint 1|Body_Color|^Skin$|_head$|^siding$/.test(x.label))||list[0]
 surface=m.index
 const s={...m.base,...i.style.mats[surface]}
 const variants=card(i).variants||o.doc.extensions?.KHR_materials_variants?.variants.map(v=>v.name)||[]
 const mat=m.material
 return panel('surface','Palette','Materyal',
 (variants.length?field('Varyant',sel('variant',[[-1,'Özgün'],...variants.map((v,n)=>[n,v])],i.style.variant??-1,'Varyant')):'')+
 sel('surface',list.map(x=>[x.index,x.label.replace(/^Paint 1 /,'Gövde · ').replace(/^Paint 2 /,'Detay · ').replaceAll('_',' ')]),surface,'Materyal')+
 (mat.color?field('Ana renk','<span class="color">'+h(s.color)+'<input type="color" id="tint" value="'+h(s.color)+'"></span>'):'')+
 (mat.color?'<div class="swatches">'+['#eaf0f2','#212830','#cf3343','#ed943a','#eed08d','#40c59f','#4179d4','#b085db'].map(v=>'<button title="'+v+'" aria-label="'+v+'" data-action="tint:'+v+'" style="background:'+v+'"></button>').join('')+'</div>':'')+
 ('roughness'in mat?range('mat-roughness','Pürüzlülük',s.roughness)+range('mat-metalness','Metaliklik',s.metalness):'')+
 range('mat-opacity','Opaklık',s.opacity)+b('resetMat','RotateCcw','Materyali sıfırla',true,'quiet'))
}
function inspect(){
 const i=current(),o=rec(i),el=$('inspector'),key=tab+'-'+(i?.id||'')
 const keep=key===last,prev=keep?el.scrollTop:0,gridTop=el.querySelector('.choices')?.scrollTop||0
 const drawerScroll=[...el.querySelectorAll('.choiceDrawer')].map(d=>d.scrollTop)
 const opened=new Map([...el.querySelectorAll('details')].map(e=>[e.dataset.key,e.open]))
 last=key
 const s=p.options
 let content=''
 if(tab==='environment'){
  content='<div class="group room"><h3>Stüdyo ışığı</h3>'+[['soft','Yumuşak'],['day','Gün ışığı'],['night','Gece'],['product','Ürün çekimi']].map(([k,t])=>b('lighting:'+k,'SunMedium',t,true,'outlined')).join('')+
  '<h3>Arka plan</h3><div class="swatches">'+['#202433','#172820','#543b45','#274554','#7b7370','#aaaeb2','#16191f'].map(v=>'<button title="'+v+'" style="background:'+v+'" data-action="bg:'+v+'"></button>').join('')+'</div><h3>Ortam</h3>'+
  [['','Sade'],['snow','Kar'],['rain','Yağmur'],['sparks','Kıvılcım']].map(([k,t])=>b('fx:'+k,'CloudRain',t,true,k===s.fx?'on':'outlined')).join('')+b('grid','Grid2X2','Izgarayı aç veya kapat',true,'outlined')+b('drop','Weight','Yere düşüşü dene',true,'outlined')+'</div>'
 }else{
  const who=card(i)?i:p.items.find(x=>x.asset)
  content=chooser(who,filter,query)
  if(i&&o){
   const c=card(i)
  if(i.asset==='Suburban'){
   if(!o.mats.has(surface))surface=[...o.mats.values()].find(m=>m.label==='siding')?.index
  }else surfaceUI(i,o)
   content+='<div class="row customize"><strong>'+h(i.name)+'</strong><div class="space"></div>'+b('resetStyle','RotateCcw','Görünümü sıfırla')+'</div>'
   content+='<fieldset '+(i.locked?'disabled':'')+'>'+quickOptions(i,o,c,surface)+'</fieldset>'
  }else content+='<p>Devam etmek için bir kart seç.</p>'
 }
 el.innerHTML=content
 if(el.querySelector('.choices'))el.querySelector('.choices').scrollTop=gridTop
 if(keep)for(const e of el.querySelectorAll('details'))if(opened.has(e.dataset.key))e.open=opened.get(e.dataset.key)
 if(keep)el.querySelectorAll('.choiceDrawer').forEach((d,j)=>{d.scrollTop=drawerScroll[j]||0})
 el.scrollTop=prev
}
function timeline(){
 const i=current(),o=rec(i),has=!!o?.clips.length
 show('timeline',has)
 $('motions').innerHTML=''
 if(!has){$('timeline').replaceChildren();return}
 $('motions').innerHTML=o.clips.map((c,j)=>b('motion:'+j,'',clipName(c.name),true,i.clip===j?'on':'')).join('')
 const clip=o.clips[i.clip]
 $('timeline').innerHTML='<div class="row">'+icon('Film')+sel('clip',o.clips.map((c,n)=>[n,clipName(c.name||'Klip '+(n+1))]),i.clip,'Animasyon')+'<div class="space"></div>'+b('rewind','SkipBack','Başa dön')+b('play',o.playing?'Pause':'Play',o.playing?'Duraklat':'Oynat',false,'accent')+b('loop','Repeat2','Döngü',false,i.loop?'on':'')+sel('speed',[.25,.5,1,1.5,2].map(n=>[n,n+'×']),i.speed,'Hız')+'</div><div class="row"><small id="elapsed"></small><input type="range" aria-label="Oynatma zamanı" id="scrub" min="0" max="'+clip.duration+'" step=".001"><small>'+clip.duration.toFixed(2)+' s</small></div>'
 tick(i)
}
function tick(i){
 if(!$('elapsed'))return
 $('elapsed').textContent=i.time.toFixed(2)+' s';$('scrub').value=i.time
 if(!rec(i).playing&&action('play').title==='Duraklat'){timeline();schedule()}
}

async function preview(c,src){
 const i=entry(c.key,c.name),r=stage.renderer
 const o=await make(i,r,src)
 try{
  const scene=new Scene(),cam=new PerspectiveCamera(34,1,.0001,1000000)
  scene.environment=stage.env.texture
  scene.add(o.group,new HemisphereLight(0xffffff,0xe0dfdf,1.4))
  const {center,size}=dimensions(o.group)
  cam.position.set(.6,.38,1).normalize().multiplyScalar(Math.max(.01,size.length()*1.72)).add(center)
  cam.lookAt(center)
  r.setSize(256,256,false);r.render(scene,cam)
  c.preview=await (await fetch(r.domElement.toDataURL('image/webp',.88))).blob()
 }finally{dispose(o.group);stage.resize();stage.draw()}
}
function fileDialog(files=[]){
 selectedFiles=files
 modal('Model içe aktar','<label class="drop">'+icon('Upload')+'<strong>Dosyaları seç</strong><small>GLB · glTF · OBJ · STL</small><input id="uploads" type="file" multiple hidden accept=".glb,.gltf,.obj,.stl,.bin,.png,.jpg,.jpeg,.webp,.ktx2"></label><p id="fileNames">'+h(files.map(x=>x.name).join(', '))+'</p><p>glTF için dokuları ve BIN dosyalarını birlikte seç. OBJ ve STL yalnızca geometri taşır. Varlık başına en fazla 192 MB.</p>'+field('Kategori','<input id="importCat" list="categories" maxlength="35" value="Diğer"><datalist id="categories">'+categories.map(k=>'<option value="'+k+'">').join('')+'</datalist>')+field('Lisans notu','<input id="license" maxlength="140" placeholder="Belirtilmedi">')+b('importNow','Plus','Kütüphaneye ve sahneye ekle',true,'wide accent'))
}
function importNow(){
 const cat=$('importCat').value.trim()||'Diğer',license=$('license').value.trim()||'Belirtilmedi'
 const files=new Map(selectedFiles.map(f=>[f.name,f]))
 const models=selectedFiles.filter(f=>/\.(glb|gltf|stl|obj)$/i.test(f.name))
 if(!models.length||models.length>16||selectedFiles.length!==files.size){$('fileNames').textContent='1–16 model ve benzersiz dosya adları seç.';return}
 close()
 return run('Dosya ve dokular kontrol ediliyor…',async()=>{
  const errors=[]
  for(const f of models){
   try{
    const {card:c,bytes,src}=await ingest(f,files,{category:cat,license})
    await preview(c,src);await commit(c,bytes);await switchTo(c.key,null,true)
   }catch(e){errors.push(f.name+' · '+e.message)}
  }
  which='scene';category='local';$('search').value=''
  if(errors.length)modal('Yüklenemeyen dosyalar',errors.map(e=>'<p>'+h(e)+'</p>').join(''))
  else toast(models.length+' model içe aktarıldı.')
 },true)
}
function openProject(f){
 if(!f)return
 return run('Proje açılıyor…',async()=>{
  await shelve();p=await restore(f);stamp(p);await stage.sync(p);past=[];future=[];closePanels();query='';filter=''
  for(const i of p.items){
   const c=card(i)
   if(c?.local&&!urls.has(c.key)){
    const {source}=await import('./files.js')
    const data=await source(c.key)
    await preview(c,data)
    const {write}=await import('./container.js')
    await commit(c,write(data))
   }
  }
  if(p.camera)stage.restore(p.camera);else focus('persp',true)
  surface=null;toast('Proje açıldı.')
 })
}
function exportDialog(){
 modal('Modeli indir',field('Dosya',sel('scope',[['all','Tüm model'],...(p.selected.length?[['chosen','Seçili parça']]:[])],'all','Kapsam'))+
 '<p>Hareketleri ve dokuları saklamak için</p>'+b('output:glb','Download','GLB · önerilen',true,'wide accent')+b('output:gltf','Download','glTF · gömülü dokular',true,'wide outlined')+
 '<p>Görünür pozun sabit geometrisi için. Dokular ve iskelet bu üç dosyada yer almaz.</p>'+['obj','fbx','stl'].map(k=>b('output:'+k,'Download',k.toUpperCase()+(k==='stl'?' · milimetre':''),true,'wide outlined')).join(''))
}
function link(i,parent,anchor=-1){
 const o=rec(i),next=rec(p.items.find(x=>x.id===parent))
 const target=anchor>=0?next?.nodes.get(anchor):next?.group||stage.root
 if(!target||o.group===target)throw Error('Geçersiz bağlantı.')
 target.updateWorldMatrix(true,false);o.group.updateWorldMatrix(true,false)
 const mat=target.matrixWorld.clone().invert().multiply(o.group.matrixWorld)
 const s=new Vector3(),pos=new Vector3(),q=new Quaternion()
 mat.decompose(pos,q,s)
 i.pos=pos.toArray();i.rot=new Euler().setFromQuaternion(q).toArray().slice(0,3).map(n=>n/deg)
 i.scale=s.toArray();i.parent=parent;i.anchor=anchor;i.dynamic=false
}
function group(){
 const set=top(p,p.selected)
 if(!set.length||set.some(i=>i.locked))throw Error('Kilitsiz bir nesne seç.')
 const g=entry('','Grup')
 const box=stage.box(set)
 g.pos=box.getCenter(new Vector3()).toArray();g.pos[1]=box.min.y
 p.items.push(g)
 for(const i of set){link(i,'');i.parent=g.id;i.pos=i.pos.map((n,j)=>n-g.pos[j])}
 p.selected=[g.id];which='scene'
}
function duplicate(){
 const set=top(p,p.selected),ids=[]
 for(const root of set){
  const keys=new Map()
  for(const i of [root,...branch(p,root.id)]){
   const n=clone(i);keys.set(i.id,n.id=uid())
   if(i===root){n.name+=' kopya';n.pos[0]+=.45;ids.push(n.id)}
   else n.parent=keys.get(i.parent)
   p.items.push(n)
  }
 }
 p.selected=ids
}
async function glasses(i,style=/^f\d/.test(card(i)?.materialsList?.[0])?'female':'male'){
 const human=rec(i),nodes=[...human.nodes]
 const [index,head]=nodes.find(([,n])=>/Head$/i.test(n.name))||[]
 const eyes=nodes.filter(([,n])=>/(left|right)Eye$/i.test(n.name))
 if(!head||eyes.length!==2)throw Error('Baş ve göz bağlantıları bulunamadı.')
 const pos=new Vector3()
 for(const [,eye] of eyes)pos.addScaledVector(eye.getWorldPosition(new Vector3()),.5)
 const rot=head.getWorldQuaternion(new Quaternion()).invert()
 const scale=head.getWorldScale(new Vector3())
 const eyeDistance=eyes[0][1].getWorldPosition(new Vector3()).distanceTo(eyes[1][1].getWorldPosition(new Vector3()))
 const g=entry('SunglassesKhronos','Güneş gözlüğü')
 const view=human.group.getWorldQuaternion(new Quaternion())
 pos.add(new Vector3(0,-.003,-eyeDistance*.43).applyQuaternion(view))
 g.parent=i.id;g.anchor=index;g.pos=head.worldToLocal(pos).toArray();g.style.glasses=style
 g.rot=new Euler().setFromQuaternion(rot.multiply(view)).toArray().slice(0,3).map(v=>v/deg)
 g.scale=scale.toArray().map((s,j)=>i.scale[j]/s)
 p.items.push(g);await stage.sync(p)
 const o=rec(g)
 const ratio={female:2.04,male:2.13,classic:2.08}[style]||2.08
 const fit=eyeDistance*ratio/Math.max(.0001,o.natural[0]*scale.x)
 g.scale=[fit,fit*(style==='female'?.86:style==='male'?.77:.82),fit];i.style.glasses=style
 g.style.mats[1]={color:style==='female'?'#b98777':style==='male'?'#343e50':'#927345'}
 g.offset=o.pivot.slice();g.offset[1]-=o.natural[1]*.5
 focus('front',false,true)
}
function layerActions(a,id){
 const i=current(),o=rec(i),target=p.items.find(x=>x.id===id)
 switch(a){
 case 'lock':case 'visible':checkpoint();if(a==='lock')target.locked=!target.locked;else target.visible=!target.visible;update(target,true);break
 case 'group':return modify(group)
 case 'ungroup':return modify(()=>{
  if(!i||i.asset||i.locked)throw Error('Önce bir grup seç.')
  const children=p.items.filter(v=>v.parent===i.id)
  for(const child of children)link(child,i.parent,i.anchor)
  p.items=p.items.filter(v=>v!==i);p.selected=children.map(x=>x.id)
 })
 case 'align':return modify(()=>{
  for(const x of top(p,p.selected))if(!x.locked&&!x.parent)x.pos[1]-=stage.box([x]).min.y
 })
 case 'duplicate':return modify(duplicate)
 case 'delete':return modify(()=>{
  const set=new Set(top(p,p.selected).filter(x=>!x.locked).flatMap(x=>[x,...branch(p,x.id)]))
  if([...set].some(x=>x.locked))throw Error('Grubun içinde kilitli nesne var.')
  p.items=p.items.filter(x=>!set.has(x));p.selected=[]
 })
 case 'reset':checkpoint();i.pos=[0,0,0];i.rot=[0,i.asset==='Spectral'?-90:0,0];i.scale=[1,1,1];update(i,true);focus();break
 case 'snapNode':checkpoint();i.pos=[0,0,0];update(i,true);focus();break
 case 'glasses':return modify(()=>{const pair=p.items.find(n=>n.parent===i.id&&n.asset==='SunglassesKhronos');if(!pair)return glasses(i);p.items=p.items.filter(x=>x!==pair);delete i.style.glasses;jump('face')})
 case 'glassStyle':return modify(async()=>{p.items=p.items.filter(n=>!(n.parent===i.id&&n.asset==='SunglassesKhronos'));await glasses(i,id);jump('face')})
 case 'tint':checkpoint();delete i.style.paletteLook;(i.style.mats[surface]??={}).color=id;update(i,true);break
 case 'resetMat':checkpoint();delete i.style.mats[surface];update(i,true);break
 case 'saveStyle':{
  const title=$('presetTitle').value.trim()||i.name+' · '+(savedStyles.length+1)
  savedStyles.push({id:uid(),asset:i.asset,title,style:clone(i.style),scale:[...i.scale]})
  put('presets',savedStyles).catch(fail);inspect();toast('Ayarlar yerel olarak kaydedildi.');break
 }
 case 'removeStyle':savedStyles=savedStyles.filter(x=>x.id!==id);put('presets',savedStyles).catch(fail);inspect();break
 case 'loadStyle':return modify(()=>{const v=savedStyles.find(x=>x.id===id);i.style=clone(v.style);i.scale=[...v.scale]})
 case 'resetStyle':return modify(()=>{i.style={morph:{},mats:{}};i.scale=Array(3).fill(i.asset==='LittlestTokyo'?.01:i.asset==='BoomBox'?20:i.asset==='ToyCar'?8:1)})
 case 'rewind':o.playing=false;i.time=0;update();timeline();break
 case 'play':if(!o?.clips.length)return
  if(i.time>=o.clips[i.clip].duration)i.time=0
  o.playing=!o.playing;timeline();schedule();break
 case 'loop':i.loop=!i.loop;timeline();schedule();break
 case 'simulate':stage.startPhysics();show('simulation',true);$('app').classList.add('sim');$('app').removeAttribute('data-drawer');break
 case 'keep':case 'cancelSim':
  if(a==='keep')checkpoint()
  stage.stopPhysics(a==='keep');show('simulation',false);$('app').classList.remove('sim');stage.lighting();render();schedule();break
 }
}

async function act(k,multi){
 if(busy)return
 const [a,id]=k.split(':')
 if(stage.gamePreview&&a!=='shot'&&a!=='orbit')endPose(stage)
 if(stage.world&&!['keep','cancelSim','frame','all','grid','expand'].includes(a))return
 if(tools.some(([x])=>x===a))return mode(a)
 if(!['importNow','output','forget'].includes(a))close()
 const i=current(),o=rec(i)
 if(['fabric','hairColor','skin','pants','shell','expression','cut','dress','coat','outfit','finish','proportion'].includes(a)){
  if(!i||i.locked)return
  checkpoint()
  let view='whole'
   if(a==='dress'){i.style.suit=id;surface=null}
   else if(a==='outfit'){chooseStyle(i,id,a,(tag,v)=>tintSet(i,o,tag,v));surface=null;view='whole'}
  else if(a==='expression'){expression(i,+id);view='face'}
  else if(a==='cut'){chooseStyle(i,id,a,(tag,v)=>tintSet(i,o,tag,v));view='hair'}
  else if(a==='coat')i.style.coat=id==='on'
  else if(a==='finish'){
   const s=i.style.mats[surface]??={}
   if(id==='origin'){delete s.roughness;delete s.metalness}
   else{const [roughness,metalness]={matte:[.9,0],silk:[.46,.12],shiny:[.14,.28],alloy:[.22,.96]}[id];Object.assign(s,{roughness,metalness})}
   s.finish=id;view=null
  }else if(a==='proportion'){
   const n=i.asset==='LittlestTokyo'?.01:i.asset==='BoomBox'?20:i.asset==='ToyCar'?8:1
   i.scale=({normal:[1,1,1],small:[.82,.82,.82],wide:[1.14,1,1],tall:[1,1.15,1]})[id].map(x=>x*n)
  }else{tintSet(i,o,a,id);view=['hairColor','skin'].includes(a)?'face':a==='pants'?'lower':'whole'}
  if(a==='proportion')i.style.proportion=id
  update(i,true);if(view)jump(view);return
 }
 switch(a){
 case 'close':return
 case 'library':case 'scene':which=a;marks();library();break
 case 'properties':case 'environment':tab=a;marks();inspect();break
 case 'pick':select(id,multi);break
 case 'info':info(cards.get(id));break
 case 'forget':{
  if([p,...past,...future].some(j=>j.items.some(i=>i.asset===id)))throw Error('Bu model sahnede veya geri alma geçmişinde kullanılıyor.')
  if(confirm('Yerel kütüphane kopyası silinsin mi?')){await removeAsset(id);library();close()}
  break
 }
 case 'add':case 'fresh':{
  const keep=filter,search=query,same=(cards.get(id)?.kind==='Avatar'?'Avatar':cards.get(id)?.category)===selectedPack
  return run('Model yükleniyor…',async()=>{await switchTo(id,null,a==='fresh');if(same){filter=keep;query=search}})
 }
 case 'zoom':jump(id);break
 case 'pose':{
  await run('Hareket hazırlanıyor…',()=>pose(stage,i,id))
  stage.frame([.85,.18,1],false,.67)
  toast('Önizleme · Hareketi bitirmek için bir klip seç.');break
 }
 case 'pores':{
  checkpoint()
  const skin=[...o.mats.values()].find(m=>/(_head|^Skin)$/i.test(m.label))
  if(skin){(i.style.mats[skin.index]??={}).normal=+id;i.style.tones??={};i.style.tones.pores=+id;update(i,true);jump('face')}
  break
 }
   case 'facePreset':{
    checkpoint()
    const n=+id;i.style.facePreset=n;i.style.morph={}
    const set=(k,s)=>{i.style.morph[k]=((n*s)%100)/100}
    if(i.asset==='Ada'){
     ;[['face_nose_width_incr',17],['face_nose_length_incr',29],['face_jaw_width_incr',43],['face_chin_incr',53],['face_cheekbones_incr',61],['face_eye_size_incr',71],['face_eye_spacing_incr',79],['face_lips_incr',89]].forEach(([k,s])=>set(k,s))
    }else{
     ;[['noseSneerLeft',17],['noseSneerRight',23],['jawForward',31],['jawLeft',37],['cheekPuff',47],['eyeSquintLeft',59],['eyeSquintRight',67],['mouthPucker',73],['mouthSmileLeft',83],['mouthSmileRight',97]].forEach(([k,s])=>set(k,s))
    }
    update(i,true);jump('face');break
   }
   case 'arms':checkpoint();i.style.arms=+id;update(i,true);jump('arm');break
 case 'shape':{
  const region=['weight','muscle'].includes(id)?'whole':id.startsWith('nose')?'nose':'face'
  jump(region)
  const t={nose_width:'Burun',nose:'Burun',jaw_width:'Çene',eye_spacing:'Gözler',lips:'Dudaklar',cheekbones:'Elmacık kemikleri',muscle:'Kas',weight:'Vücut',cheek:'Yanak',brow:'Alın',eye:'Gözler',lip:'Dudaklar'}[id]
  $('shapes')?.remove()
  const el=document.createElement('div');el.id='shapes'
  const labels=isRocket(i.asset)?{nose:['Doğal','Hafif kırışık','Belirgin kırışık'],eye:['Doğal','Kısık','Açık'],brow:['Doğal','Çatık','Kalkık'],cheek:['Doğal','Hafif dolgun','Dolgun'],lip:['Doğal','Büzülmüş','Gülümseme']}[id]:['İnce','Doğal','Belirgin']
  el.innerHTML='<div class="row"><strong>'+t+'</strong><div class="space"></div>'+b('unshape','X','Kapat')+'</div><div class="pills">'+labels.map((n,j)=>b('applyShape:'+id+'_'+j,'',n,true,'outlined')).join('')+'</div>'
  $('inspector').querySelector('[data-action="shape:'+id+'"]').closest('details').append(el)
  el.scrollIntoView({block:'nearest'});break
 }
 case 'unshape':$('shapes')?.remove();break
 case 'applyShape':{
  const part=id.slice(0,-2),j=+id.slice(-1),m=i.style.morph
  checkpoint()
  if(isRocket(i.asset)){
   const keys={nose:['noseSneerLeft noseSneerRight','noseSneerLeft noseSneerRight'],eye:['eyeSquintLeft eyeSquintRight','eyeWideLeft eyeWideRight'],brow:['browDownLeft browDownRight','browInnerUp browOuterUpLeft browOuterUpRight'],cheek:['cheekPuff','cheekPuff'],lip:['mouthPucker','mouthSmileLeft mouthSmileRight']}[part]
   for(const k of keys.join(' ').split(' '))m[k]=0
   if(j)for(const k of keys[j-1].split(' '))m[k]=j===1?.34:.68
  }else{
   const body=['weight','muscle'].includes(part),key=body?part:'face_'+part
   m[key+(body?'_min':'_decr')]=j===0?(body?.28:.42):0
   m[key+(body?'_max':'_incr')]=j===2?(body?.28:.42):0
  }
  update(i);for(const t of $('shapes').querySelectorAll('.pills button'))t.classList.toggle('on',t.dataset.action==='applyShape:'+id)
  break
 }
 case 'bg':case 'lighting':case 'fx':{
  checkpoint()
  if(a==='lighting'){const [light,env,exposure]=({soft:[2,1.1,.9],day:[3.6,1.3,1],night:[.7,.45,.7],product:[2.8,1.6,1.12]})[id];Object.assign(p.options,{light,env,exposure})}
  else p.options[a]=id
  stage.settings();render();schedule();break
 }
 case 'drop':if(i&&!i.parent){i.dynamic=true;rec(i).group.position.y+=1;await act('simulate')}break
 case 'material':surface=+id;inspect();jump('part');break
 case 'motion':i.clip=+id;i.time=0;o.playing=true;update();timeline();jump('whole');break
 case 'variant':surface=null;return modify(()=>{i.style.variant=+id})
 case 'layers':$('app').classList.toggle('layers');which='scene';library();break
 case 'closeLayers':$('app').classList.remove('layers');break
 case 'packs':case 'new':closeView();for(const o of stage.records.values())o.playing=false;openHub('ready');break
 case 'market':openHub(id);break
 case 'layout':stopZoom();checkpoint();repeatModel(o,i,id);update(i,true);stage.frame('persp',false,.78);break
 case 'complexion':return modify(()=>{i.style.complexion=id;for(const m of Object.values(i.style.mats))delete m.color})
 case 'palette':checkpoint();setPalette(i,o,id);update(i,true);break
 case 'angle':stopZoom();stage.frame(id,false,.8);schedule();break
 case 'pack':{
  if(id==='blasters'){filter='';query='';openHub('blasters');return}
  const pack=packs.find(x=>x.id===id),list=readyPack(pack)
  if(!list.length){fileDialog();return}
  filter='';query=''
  const k=list.find(c=>c.key===pack.hero)?.key||list[0].key
  return run('Koleksiyon açılıyor…',()=>switchTo(k))
 }
 case 'history':await shelve();drawer();break
 case 'closeHistory':$('history').close();break
 case 'resume':$('history').close();return run('Çalışma açılıyor…',()=>switchTo(null,id))
 case 'undo':case 'redo':{
  const [from,to]=a==='undo'?[past,future]:[future,past]
  if(!from.length)return
  return run('Sahne geri yükleniyor…',async()=>{
   to.push(clone(p));p=from.pop();await stage.sync(p);if(p.camera)stage.restore(p.camera)
  })
 }
 case 'filter':filter=id;inspect();$('inspector').querySelector('.choices').scrollTop=0;break
 case 'import':fileDialog();break
 case 'importNow':return importNow()
 case 'open':$('projectFile').value='';$('projectFile').click();break
 case 'save':return run('Proje paketleniyor…',async()=>{p.camera=stage.snapshot();download(await archive(clone(p)),p.title+'.lumina');toast('Proje dosyası hazır.')})
 case 'export':exportDialog();break
 case 'output':{
  const chosen=$('scope').value==='chosen';close()
  return run('Dosya hazırlanıyor ve doğrulanıyor…',async()=>{
   if(['obj','stl','fbx'].includes(id)){
    const {meshExport}=await import('./mesh-export.js')
    download(meshExport(chosen?rec(current()).group:stage.root,id),p.title+'.'+id);return
   }
   const {blob,warnings}=await output(clone(p),chosen,id)
   download(blob,(chosen?current().name:p.title)+'.'+id)
   toast('Doğrulandı · 0 hata, '+warnings+' uyarı')
  })
 }
 case 'grid':case 'wire':case 'snap':
  checkpoint();p.options[a]=!p.options[a];stage.settings()
  if(a==='wire')for(const i of p.items)apply(rec(i),i,p.options)
  marks();inspect();schedule();break
 case 'orbit':stage.orbit.autoRotate=!stage.orbit.autoRotate;marks();break
 case 'ortho':stage.useCamera(!stage.camera.isOrthographicCamera);focus(stage.camera.isOrthographicCamera?'front':'persp');marks();break
 case 'frame':case 'all':focus('persp',a==='all');break
 case 'face':{const d=$('inspector').querySelector('[data-key=face]');if(d){d.open=true;d.scrollIntoView({block:'nearest'})}jump('face');break}
 case 'expand':$('app').classList.toggle('expanded');break
 case 'shot':{
  const helper=stage.gizmo.getHelper(),was=helper.visible
  helper.visible=false;stage.draw();stage.renderer.domElement.toBlob(f=>{if(f)download(f,p.title+'.png')})
  helper.visible=was;stage.dirty=true;break
 }
 case 'showleft':openHub();break
 case 'showright':$('app').dataset.drawer=a;break
 case 'hide':closeView();break
 case 'menu':modal('Proje',[['new','FilePlus2','Yeni'],['open','FolderOpen','Aç'],['save','Save','Kaydet'],['undo','Undo2','Geri al'],['redo','Redo2','İleri al'],['help','Keyboard','Kısayollar']].map(x=>b(...x,true,'wide outlined')).join(''));break
 case 'help':modal('Kısayollar','<p>V · Seç &nbsp; G · Taşı &nbsp; R · Döndür &nbsp; S · Ölçekle</p><p>F · Seçime yaklaş &nbsp; A · Sahneyi göster<br>Shift + tık · Çoklu seçim<br>Boşluk · Hareketi oynat veya duraklat<br>Tab · Panelleri gizle veya göster</p><p>Ctrl + Z / Y · Geri / ileri al<br>Ctrl + D · Çoğalt &nbsp; Ctrl + G · Grupla<br>Ctrl + S · Proje indir &nbsp; Delete · Kaldır</p>');break
 default:return layerActions(a,id)
 }
}
document.addEventListener('click',e=>{
 const el=e.target.closest('button[data-action]')
 if(el&&!el.disabled)act(el.dataset.action,e.shiftKey||e.ctrlKey).catch(fail)
})
$('search').oninput=library
document.addEventListener('change',e=>{
 const t=e.target,k=t.id,v=t.value,i=current()
 editing=false
 if(k==='scrub')timeline()
 if(k==='projectFile')return openProject(t.files[0])
 if(k==='uploads'){selectedFiles=Array.from(t.files);$('fileNames').textContent=selectedFiles.map(f=>f.name).join(', ');return}
 if(k==='category'){category=v;library();$('list').scrollTop=0;return}
 if(k==='view'){if(v==='persp'&&stage.camera.isOrthographicCamera){stage.useCamera(false);marks()}focus(v);return}
 if(k==='title'){checkpoint();p.title=v.trim()||'Yeni sahne';render();schedule();return}
 if(k==='rename'){checkpoint();i.name=v.trim()||i.name;update(i,true);return}
 if(k==='surface'){surface=+v;inspect();return}
 if(k==='parent'||k==='node')return modify(()=>link(i,k==='parent'?v:i.parent,k==='node'?+v:-1))
 if(k==='variant'){surface=null;return modify(()=>{i.style.variant=+v})}
 if(k==='clip'){checkpoint();i.clip=+v;i.time=0;update();timeline();return}
 if(k==='speed'){i.speed=+v;schedule();return}
 if(['suit','hair','coat','dynamic'].includes(k)){
  checkpoint()
  if(k==='dynamic')i.dynamic=t.checked
  else i.style[k]=k==='coat'?t.checked:v
  surface=null;update(i,true);return
 }
 if(k.startsWith('opt-')||k==='tint'||t.type==='number'){stage.lighting();inspect()}
})
document.addEventListener('input',e=>{
 if(busy||stage.world)return
 const t=e.target,k=t.id,i=current(),o=rec(i)
 if(k==='quick'){
  query=t.value;const cursor=t.selectionStart;inspect();$('quick').focus();$('quick').setSelectionRange(cursor,cursor);$('inspector').querySelector('.choices').scrollTop=0;return
 }
 if(k==='scrub'){o.playing=false;i.time=+t.value;update();$('elapsed').textContent=i.time.toFixed(2)+' s';return}
 if(!t.closest('#inspector')||!['number','color','range','checkbox','select-one'].includes(t.type))return
 const v=t.type==='checkbox'?t.checked:t.type==='color'||k==='opt-fx'?t.value:+t.value
 if(t.type==='range')t.previousElementSibling.value=val(v)
 if(t.type==='number'&&(!t.value||!Number.isFinite(v)))return
 if(!k.startsWith('opt-')&&['select-one','checkbox'].includes(t.type))return
 if(!editing){checkpoint();editing=true}
 const [,name]=k.split('-')
 if(k.startsWith('opt-')){
  p.options[name]=v;stage.settings()
  if(name==='wire')for(const it of p.items)apply(rec(it),it,p.options)
  marks();schedule();return
 }
 if(!o||i.locked)return
 if(k==='armLength'){i.style.arms=v}
 else if(t.type==='number'){
  const prop=k.slice(0,-1),ix=+k.slice(-1)
  if(prop==='size'){if(o.natural[ix]>0)i.scale[ix]=Math.max(.001,Math.min(10000,v/o.natural[ix]))}
  else i[prop][ix]=Math.min(10000,Math.max(prop==='scale'?.001:-10000,v))
 }else if(k==='tint'||k.startsWith('mat-'))(i.style.mats[surface]??={})[k==='tint'?'color':name]=v
 else if(k.startsWith('pair-')){
  const m=i.style.morph,face=name.startsWith('face_')
  m[name+(face?'_incr':'_max')]=Math.max(0,v);m[name+(face?'_decr':'_min')]=Math.max(0,-v)
 }
 else if(k.startsWith('morph-'))i.style.morph[[...o.morphs][+name]]=v
 update()
})
$('inspector').addEventListener('focusin',e=>{
 if(e.target.id==='armLength')jump('arm')
 else if(e.target.closest('[data-key=face]')&&e.target.type==='range')jump('face')
})
$('inspector').addEventListener('click',e=>{
 const key=e.target.closest('summary')?.parentElement.dataset.key
 if(key==='Ten tonu'||key==='Yüz ifadesi')jump(card(current())?.sourceCategory==='Figür'?'portrait':'face')
 if(key?.startsWith('Saç'))jump('hair')
 if(key==='Kol')jump('arm')
 if(['Kıyafet','Üst giyim'].includes(key))jump('whole')
})
$('stage').addEventListener('pointerdown',stopZoom)
$('stage').addEventListener('wheel',stopZoom,{passive:true})
document.addEventListener('keydown',e=>{
 if(e.target.closest('input,select,textarea,dialog')||document.querySelector('dialog[open]')||!$('hub').hidden||busy)return
 const k=e.key.toLowerCase()
 const cmd=e.ctrlKey||e.metaKey?{s:'save',o:'open',d:'duplicate',z:e.shiftKey?'redo':'undo',y:'redo',g:'group'}[k]:
 {v:'select',g:'translate',r:'rotate',s:'scale',f:'frame',a:'all',delete:'delete',tab:'expand',' ':'play',escape:stage.world?'cancelSim':'hide'}[k]
 if(cmd&&['open','save','undo','redo','play','frame','all','hide','cancelSim'].includes(cmd)){e.preventDefault();if(!e.repeat)act(cmd).catch(fail)}
})
document.addEventListener('dragover',e=>e.preventDefault())
document.addEventListener('drop',e=>{
 e.preventDefault();if(busy||stage.world)return
 const files=Array.from(e.dataTransfer.files)
 if(files[0]?.name.endsWith('.lumina'))openProject(files[0]);else fileDialog(files)
})
window.addEventListener('pagehide',persist)
const axes=document.querySelector('#axes canvas'),ctx=axes.getContext('2d')
function compass(){
 const last=stage.camera.quaternion.clone().invert()
 ctx.clearRect(0,0,156,156);ctx.textAlign='center';ctx.font='bold 18px sans-serif'
 const points=[new Vector3(1,0,0),new Vector3(0,1,0),new Vector3(0,0,1)].map((v,j)=>({v:v.applyQuaternion(last),j})).sort((a,b)=>a.v.z-b.v.z)
 for(const {v,j} of points){
  const x=78+53*v.x,y=78-53*v.y
  ctx.strokeStyle=ctx.fillStyle=['#ff7b86','#72e6af','#7bb1ff'][j];ctx.lineWidth=3
  ctx.beginPath();ctx.moveTo(78,78);ctx.lineTo(x,y);ctx.stroke();ctx.beginPath();ctx.arc(x,y,15,0,Math.PI*2);ctx.fill()
  ctx.fillStyle='#182228';ctx.fillText('XYZ'[j],x,y+6)
 }
}

const draw=stage.draw.bind(stage)
stage.draw=()=>{draw();compass()}
await run('Stüdyo açılıyor…',async()=>{
 await loadCards();await initShelf();savedStyles=await get('presets')||[]
 const saved=await get('autosave')
 p=saved?verify(saved):blank();which='scene'
 if(p.items.length&&!p.draft)stamp(p)
 const link=new URL(location.href),key=link.searchParams.has('pick')?'tripo-'+link.searchParams.get('pick'):link.searchParams.get('model')
 if(p.items.some(i=>i.asset&&!cards.has(i.asset))){p=blank();toast('Önceki çalışma kaldırılmış bir oyun örneği içeriyordu.')}
 await stage.sync(p)
 if(p.camera)stage.restore(p.camera);else focus()
 if(key&&cards.has(key)){
  await switchTo(key);history.replaceState({},'',link.pathname+(link.searchParams.has('qa')?'?qa':''))
 }else{
  const section=link.searchParams.get('market')
  openHub(packs.some(pack=>pack.id===section)||section?.startsWith('blasters.')?section:'ready')
 }
})
if(import.meta.env.DEV&&location.search.includes('qa'))window.lab={stage,get project(){return p},act,render,output,add}



