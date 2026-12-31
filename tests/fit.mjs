import {chromium} from 'playwright-core'
import sharp from 'sharp'
const b=await chromium.launch({channel:'msedge',args:['--enable-unsafe-swiftshader']})
try{
 const p=await b.newPage({viewport:{width:1180,height:790}})
 p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,100))})
 await p.goto('http://127.0.0.1:5148/studio.html?qa')
 await p.waitForFunction(()=>!!window.lab)
 for(const k of ['emma_casual','daniel_formal']){
 const res=await p.evaluate(async k=>{
 const {act,stage}=lab
 await act('new');await act('add:'+k);await act('glasses')
 const [human,g]=lab.project.items,head=stage.records.get(human.id)
 const arr=[]
 for(const [j,n] of head.nodes)if(/(head|leftEye|rightEye)$/i.test(n.name))arr.push([j,n.name,n.getWorldPosition(n.position.clone()).toArray()])
 const out=[]
 for(const dir of ['front','right','persp']){
  stage.frame(dir,false,.9,true);stage.draw()
  out.push(stage.renderer.domElement.toDataURL())
 }
 return {out,arr,pos:g.pos,scale:g.scale,offset:g.offset}
 },k)
 const {out,...meta}=res;console.log(k,JSON.stringify(meta))
 const pieces=await Promise.all(out.map(async(d,j)=>({input:await sharp(Buffer.from(d.split(',')[1],'base64')).resize(346,346).png().toBuffer(),left:j*346,top:0})))
 await sharp({create:{width:1038,height:346,channels:3,background:'#282d32'}}).composite(pieces).jpeg({quality:90}).toFile('evidence/'+k+'-glasses.jpg')
 }
}finally{await b.close()}
