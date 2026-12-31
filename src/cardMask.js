// Kartın fon rengi model sınırına kadar görünür. Görsel dosyasına dokunulmaz.
const memo=new Map()
export function maskCard(img){
 if(!img.matches('.chooser img,.avatarGrid img,.spotlight img,#rail img,.assets img')||!img.src.includes('mint-')&&!img.src.includes('tripo-')&&!img.src.includes('mint.gg'))return
 const key=img.src
 if(memo.has(key)){img.style.maskImage=memo.get(key);return}
 try{
  const c=document.createElement('canvas'),w=c.width=260,h=c.height=Math.round(w*img.naturalHeight/img.naturalWidth)
  const ctx=c.getContext('2d',{willReadFrequently:true})
  ctx.drawImage(img,0,0,w,h)
  const px=ctx.getImageData(0,0,w,h),d=px.data
  if(!d[3]||d[0]<160)return
  const bg=d.slice(0,3),test=new Uint8Array(w*h),stack=[]
  for(let x=0;x<w;x++)stack.push(x,(h-1)*w+x)
  for(let y=0;y<h;y++)stack.push(y*w,y*w+w-1)
  while(stack.length){
   const i=stack.pop()
   if(test[i])continue
   test[i]=1
   const j=i*4,delta=Math.max(Math.abs(d[j]-bg[0]),Math.abs(d[j+1]-bg[1]),Math.abs(d[j+2]-bg[2]))
   if(delta>=27)continue
   d[j+3]=Math.max(0,delta-6)*21
   if(i%w)stack.push(i-1)
   if(i%w<w-1)stack.push(i+1)
   if(i>=w)stack.push(i-w)
   if(i<w*(h-1))stack.push(i+w)
  }
  ctx.putImageData(px,0,0)
  const value='url('+c.toDataURL()+')'
  if(memo.size>=520)memo.delete(memo.keys().next().value)
  memo.set(key,value);img.style.maskImage=value
 }catch{/* Uzak görseller kaynak sunucunun erişim ayarlarını izler. */}
}
document.addEventListener('load',e=>{if(e.target instanceof HTMLImageElement)maskCard(e.target)},true)
