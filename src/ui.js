import {createElement,Undo2,Redo2,Layers3,Library,Box,Boxes,MousePointer2,Move3d,Rotate3d,Scaling,Focus,Orbit,Grid2X2,Magnet,Download,Upload,Save,FolderOpen,FilePlus2,Search,SlidersHorizontal,SunMedium,Eye,EyeOff,Lock,LockOpen,Trash2,Copy,Group,Ungroup,Info,Play,Pause,Repeat2,SkipBack,Maximize,Minimize,Camera,X,Plus,Check,Settings2,Shirt,Link2,PersonStanding,Palette,CloudRain,Weight,Frame,ScanFace,AlignCenterHorizontal,RotateCcw,TriangleAlert,Square,Keyboard,ChevronRight,Diamond,PanelLeft,PanelRight,Ellipsis,Folder,Film,PackageOpen} from 'lucide'
const icons={Undo2,Redo2,Layers3,Library,Box,Boxes,MousePointer2,Move3d,Rotate3d,Scaling,Focus,Orbit,Grid2X2,Magnet,Download,Upload,Save,FolderOpen,FilePlus2,Search,SlidersHorizontal,SunMedium,Eye,EyeOff,Lock,LockOpen,Trash2,Copy,Group,Ungroup,Info,Play,Pause,Repeat2,SkipBack,Maximize,Minimize,Camera,X,Plus,Check,Settings2,Shirt,Link2,PersonStanding,Palette,CloudRain,Weight,Frame,ScanFace,AlignCenterHorizontal,RotateCcw,TriangleAlert,Square,Keyboard,ChevronRight,Diamond,PanelLeft,PanelRight,Ellipsis,Folder,Film,PackageOpen}
export const $=id=>document.getElementById(id)
export const fmt=n=>n.toLocaleString('tr-TR')
export const val=n=>Number(Number(n).toFixed(4))
export const h=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;')
const cache={}
export const icon=i=>cache[i]??=createElement(icons[i]).outerHTML
export const b=(a,i,t,show=false,cl='')=>'<button type="button" data-action="'+h(a)+'" title="'+h(t)+'" aria-label="'+h(t)+'" class="'+cl+'">'+(i?icon(i):'')+(show?'<span>'+h(t)+'</span>':'')+'</button>'
export const opts=(arr,v)=>arr.map(e=>{const [k,t]=Array.isArray(e)?e:[e,e];return '<option value="'+h(k)+'" '+(String(k)===String(v)?'selected':'')+'>'+h(t)+'</option>'}).join('')
export const sel=(id,arr,v,label)=>'<select id="'+id+'" aria-label="'+label+'">'+opts(arr,v)+'</select>'
export const field=(t,c)=>'<label class="field"><span>'+h(t)+'</span>'+c+'</label>'
export const check=(id,t,on)=>field(t,'<input class="switch" type="checkbox" id="'+id+'" '+(on?'checked':'')+'>')
export const range=(id,t,v,min=0,max=1,step=.01)=>'<label class="slider"><span>'+h(t)+'</span><output>'+val(v)+'</output><input aria-label="'+h(t)+'" type="range" id="'+id+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+v+'"></label>'
export const panel=(key,i,t,content,opened=true)=>'<details data-key="'+key+'" '+(opened?'open':'')+'><summary>'+icon(i)+h(t)+icon('ChevronRight')+'</summary><div class="group">'+content+'</div></details>'
export const tools=[['select','MousePointer2','Seç · V'],['translate','Move3d','Taşı · G'],['rotate','Rotate3d','Döndür · R'],['scale','Scaling','Ölçekle · S']]
export const views=[['persp','Perspektif'],['front','Ön'],['back','Arka'],['left','Sol'],['right','Sağ'],['up','Üst'],['down','Alt']]
export function shell(){
 $('app').innerHTML=`
 <header><a class="brand" href="/" aria-label="Ana sayfa"><img src="/logo.svg" alt=""><strong>LUMİNA</strong><em>STUDIO</em></a>
 <div class="divider"></div><div class="project"><input maxlength="64" id="title" aria-label="Proje adı"><small id="status"></small></div>
 <div class="space"></div>
 <div class="row undo">${b('undo','Undo2','Geri al · Ctrl Z')}${b('redo','Redo2','İleri al · Ctrl Y')}</div>
 <div class="divider"></div><div class="row files">${b('new','FilePlus2','Yeni proje')}${b('open','FolderOpen','Proje aç')}${b('save','Save','Kaydet',true)}</div>
 ${b('menu','Ellipsis','Proje menüsü',false,'compact')}${b('import','Upload','İçe aktar',true,'outlined')}${b('export','Download','Dışa aktar',true,'accent')}</header>
 <div class="work">
 <aside id="left">
 <nav>${b('library','Library','Varlıklar',true)}${b('scene','Layers3','Sahne',true)}</nav>
 <div id="filters"><div class="search">${icon('Search')}<input id="search" type="search" placeholder="Model ara…" aria-label="Model ara"></div>
 <div id="chips"></div></div>
 <div id="list"></div>
 <div id="leftfoot"></div>
 </aside>
 <main>
 <div id="stage">
 <div id="modes" class="floating">${tools.map(x=>b(...x)).join('')}<div class="divider"></div>${b('snap','Magnet','Izgaraya yakala · 10 cm / 15°')}</div>
 <div id="angles" class="floating">${sel('view',views,'persp','Görünüş')}${b('ortho','Frame','Ortografik görünüş')}</div>
 <div class="floating" id="side">${b('frame','Focus','Seçime odaklan · F')}${b('all','Maximize','Sahnenin tümünü göster · A')}${b('orbit','Orbit','Otomatik dönüş')}${b('grid','Grid2X2','Izgara')}${b('wire','Boxes','Tel kafes')}${b('shot','Camera','PNG görüntüsü kaydet')}${b('expand','PanelRight','Panelleri gizle veya göster · Tab')}</div>
 <div id="axes"><canvas width="156" height="156" aria-hidden="true"></canvas></div>
 <div id="caption"></div><div id="empty" hidden>${icon('PackageOpen')}<strong>Sahnen hazır</strong>Bir model seç veya dosyanı buraya bırak.${b('import','Upload','İçe aktar',true,'accent')}</div>
 <div id="simulation" class="floating" hidden>Fizik önizlemesi ${b('cancelSim','RotateCcw','Geri dön',true)}${b('keep','Check','Uygula',true,'accent')}</div>
 </div><div id="timeline" hidden></div>
 <footer>${b('help','Keyboard','Kısayollar',true)}<span class="hint">Döndür · Sol tuş &nbsp; &nbsp; Kaydır · Sağ tuş &nbsp; &nbsp; Yaklaş · Tekerlek</span><div class="space"></div><span id="stats"></span></footer>
 </main>
 <aside id="right"><nav>${b('properties','SlidersHorizontal','Özellikler',true)}${b('environment','SunMedium','Ortam',true)}</nav><div id="inspector"></div></aside>
 </div>
 <div class="mobile">${b('showleft','Library','Paketler',true)}${b('hide','Box','Görünüm',true)}${b('showright','SlidersHorizontal','Düzenle',true)}</div>
 <dialog id="modal"><header><strong id="modalTitle"></strong><div class="space"></div>${b('close','X','Kapat')}</header><div id="body"></div></dialog>
 <input type="file" hidden id="projectFile" accept=".lumina">
 <div id="loading" hidden><div class="loader"></div><span></span></div><div id="toast" role="status" hidden></div>
 `
}

