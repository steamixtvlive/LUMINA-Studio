import {skinZones} from './skinZones.js'
import {copy,join} from './container.js'
export const complexions=[
 ['original','Özgün','#ecebea'],['porcelain','Çok açık','#f6dccb'],['fair','Açık','#ecc4ac'],['peach','Şeftali','#e6b296'],['sand','Açık buğday','#dca58a'],['golden','Buğday','#cb9171'],['olive','Zeytin','#b48262'],['bronze','Bronz','#a06c4f'],['warm','Sıcak kahve','#87553f'],['chestnut','Kestane','#714636'],['brown','Koyu kahve','#57372e'],['deep','Çok koyu','#422b25']
]
const clamp=t=>Math.max(0,Math.min(t,1))
const cache=new WeakMap()
// Tek atlaslı figürlerde yalnızca ten rengine yakın piksellere uygula.
// Kaynak UV, normal haritası, metal ve pürüzlülük verileri korunur.
export async function complexionData(src,item){
 const id=item.style.complexion,choice=complexions.find(t=>t[0]===id)
 if(!choice||id==='original'||!item.asset?.startsWith('mint-'))return src
 const saved=cache.get(src)
 if(saved?.id===id)return saved.data
 const d=copy(src.doc),tex=d.materials[0]?.pbrMetallicRoughness?.baseColorTexture?.index
 const image=d.images?.[d.textures?.[tex]?.source],view=d.bufferViews[image?.bufferView]
 if(!view)throw Error('Bu figürün renk dokusu ayrılamadı.')
 const encoded=src.bin.slice(view.byteOffset||0,(view.byteOffset||0)+view.byteLength)
 const bitmap=await createImageBitmap(new Blob([encoded],{type:image.mimeType}))
 const canvas=document.createElement('canvas')
 canvas.width=bitmap.width;canvas.height=bitmap.height
 const ctx=canvas.getContext('2d',{willReadFrequently:true})
 ctx.drawImage(bitmap,0,0);bitmap.close()
 const pixels=ctx.getImageData(0,0,canvas.width,canvas.height),p=pixels.data
 const zones=/(foot-model|face-model|lips-model|hand-model)/.test(item.asset)?null:skinZones(src,item,canvas.width,canvas.height)
 const mask=new Uint8Array(p.length/4),hist=new Uint32Array(256)
 let sum=0
 for(let n=0;n<p.length;n+=4){
  if(zones&&!zones[n+3])continue
  const r=p[n],g=p[n+1],b=p[n+2],ch=r-b
  if(r<=g||ch<6||r<34||g<b-6)continue
  const sat=ch/r,h=(g-b)/ch
  const w=clamp((sat-.075)*13)*clamp((.81-sat)*7)*clamp((h+.19)*7)*clamp((.79-h)*7)*clamp((r-g-2)/8)*clamp((r-32)/26)
  if(w<=0)continue
  const l=Math.round(.299*r+.587*g+.114*b),a=Math.round(255*w)
  mask[n>>2]=a;hist[l]+=a;sum+=a
 }
 if(sum/255<Math.max(140,p.length/4*.00025))throw Error('Belirgin bir ten bölgesi bulunamadı. Özgün görünüm korundu.')
 let mid=0,count=0
 while(mid<255&&(count+=hist[mid])<sum*.55)mid++
 const rgb=choice[2].slice(1).match(/../g).map(x=>parseInt(x,16))
 for(let n=0;n<p.length;n+=4){
  const alpha=mask[n>>2]/255*.88
  if(!alpha)continue
  const shade=(.299*p[n]+.587*p[n+1]+.114*p[n+2]-mid)
  for(let j=0;j<3;j++){
   const base=rgb[j]+shade*(.58+.32*rgb[j]/255)
   p[n+j]=p[n+j]*(1-alpha)+Math.min(255,Math.max(0,base))*alpha
  }
 }
 ctx.putImageData(pixels,0,0)
 const result=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'))
 if(!result)throw Error('Ten dokusu hazırlanamadı.')
 const bytes=new Uint8Array(await result.arrayBuffer()),bin=join([src.bin,bytes])
 d.buffers[0].byteLength=bin.length
 image.mimeType='image/png'
 image.bufferView=d.bufferViews.push({buffer:0,byteOffset:(src.bin.byteLength+3)&~3,byteLength:bytes.byteLength})-1
 const data={doc:d,bin}
 cache.set(src,{id,data});return data
}
