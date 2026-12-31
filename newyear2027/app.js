const pack64=b=>btoa(String.fromCharCode(...b)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=/g,'')
const un64=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),ch=>ch.charCodeAt(0))
const main=document.querySelector('main'),form=document.querySelector('form')
const params=new URLSearchParams(location.hash.slice(1)),key=params.get('s')||params.get('draft')
const privatePage=location.pathname.includes('/private/'),recipient=params.has('s')||privatePage&&!params.has('draft')
const sample={to:'亲爱的朋友，',from:'雪夜邮局',msg:'新年快乐呀！\n窗外的烟花亮起来了，新一年的第一封信，送给你。\n愿你在 2027 年，有时间去喜欢的地方，有勇气试试一直想做的事。也愿平常的日子里，总有热腾腾的饭菜、好听的歌，和可以慢慢聊到深夜的人。\n祝你四季平安，常有惊喜。',photo:'../retro/pixels/night2.webp'}
let data=sample,preview=false,loading=false,activePhoto,original,extra={},dx=0,dy=0,drag,cache='',last='',page='home',turn=0,stamp=null
function note(text=''){$('note').hidden=!text;$('note').textContent=text}
function view(id){
 page=id;turn++
 for(const item of ['home','read','editor'])$(item).hidden=item!==id
 $('tools').hidden=id==='editor'||id==='home'&&!preview
 $('again').hidden=preview||recipient
 $('edit').hidden=!preview
 $('share').hidden=!preview||id!=='read'
 $('save').hidden=id!=='read'
 $('make').hidden=recipient||preview
 $('link').hidden=true;note()
 main.classList.toggle('reading',id==='read')
 $('status').textContent=id==='editor'?'DRAFT':id==='home'?'1 NEW MESSAGE':'MAIL OPENED'
 $('letter').classList.remove('opening');envelope()
 window.scrollTo(0,0)
}
function image(src){
 return new Promise((resolve,reject)=>{const i=new Image();i.onload=()=>resolve(i);i.onerror=reject;i.src=src})
}
async function show(){
 if(loading)return
 loading=true;const ticket=turn
 try{
  const assets=Promise.all([
   document.fonts.load('20px Dot'),document.fonts.load('20px Pixel'),
   scene.decode ? scene.decode() : Promise.resolve()
  ].map(p=>p.catch(()=>{})))
  const [img]=await Promise.all([image(data.photo),Promise.race([assets,new Promise(r=>setTimeout(r,1500))])])
  if(ticket!==turn)return
  $('letter').classList.add('opening');envelope(true)
  await new Promise(r=>setTimeout(r,reduced?0:830))
  if(ticket!==turn)return
  activePhoto=img;stamp=null
  view('read');draw()
 }catch{note('加载失败，请检查网络后重试。')}finally{loading=false}
}
function draw(){
 paintCard(data,activePhoto)
 $('sticker').hidden=!data.gif
 if(data.gif){
  const a=$('card'),el=$('sticker'),m=innerWidth<700,scale=a.clientWidth/(m?380:900)
  stamp=m?[262,230,108]:[232,a.clientHeight/scale/2+13,121]
  el.style.cssText='left:'+(a.offsetLeft+stamp[0]*scale)+'px;top:'+(a.offsetTop+stamp[1]*scale)+'px;width:'+stamp[2]*scale+'px'
  if(el.getAttribute('src')!==data.gif)el.src=data.gif
 }
}
$('again').onclick=()=>view('home')
window.addEventListener('resize',()=>{if(page==='read')draw()})
$('open').onclick=$('letter').onclick=()=>{if(!loading)show()}
$('make').onclick=$('edit').onclick=()=>view('editor')
$('back').onclick=()=>{preview=false;data=sample;view('home')}
$('mini').onclick=$('close').onclick=()=>{main.hidden=true;$('restore').hidden=false}
$('restore').onclick=()=>{main.hidden=false;$('restore').hidden=true}
$('big').onclick=()=>main.classList.toggle('large')
$('msg').oninput=()=>{$('count').textContent=[...$('msg').value.trim()].length+' / 300'}
$('msg').oninput()
$('pick').onclick=()=>$('file').click()
function crop(out){
 const z=+$('zoom').value,w=original.width/z,h=original.height/z
 dx=Math.max(0,Math.min(original.width-w,dx));dy=Math.max(0,Math.min(original.height-h,dy))
 const a=out?document.createElement('canvas'):$('crop')
 const scale=out?Math.min(1,1280/Math.max(w,h)):Math.min(420/w,320/h)
 a.width=Math.max(1,Math.round(w*scale));a.height=Math.max(1,Math.round(h*scale))
 const c=a.getContext('2d');c.fillStyle='#fff';c.fillRect(0,0,a.width,a.height);c.drawImage(original,dx,dy,w,h,0,0,a.width,a.height)
 if(out)return a.toDataURL('image/jpeg',.87)
 a.style.width=Math.min(42,45*w/h)+'%'
}
function setPhoto(img){
 original=img;dx=dy=0;$('zoom').value=1
 $('crop').hidden=$('zoomBox').hidden=false;$('pick').textContent='更换照片'
 $('tip').textContent='放大后可拖动照片';crop(false)
}
$('file').onchange=async e=>{
 const f=e.target.files[0];if(!f)return
 const u=URL.createObjectURL(f)
 try{setPhoto(await image(u));extra={};note()}catch{note('无法读取，请选 JPG、PNG 或 WebP。')}finally{URL.revokeObjectURL(u);e.target.value=''}
}
$('zoom').oninput=()=>{dx=original.width*(1-1/$('zoom').value)/2;dy=original.height*(1-1/$('zoom').value)/2;crop(false)}
$('crop').onpointerdown=e=>{drag=[e.clientX,e.clientY,dx,dy];e.target.setPointerCapture(e.pointerId)}
$('crop').onpointermove=e=>{
 if(!drag)return
 dx=drag[2]-(e.clientX-drag[0])*original.width/e.target.clientWidth/$('zoom').value
 dy=drag[3]-(e.clientY-drag[1])*original.height/e.target.clientHeight/$('zoom').value
 crop(false)
}
$('crop').onlostpointercapture=()=>drag=null
form.onsubmit=e=>{
 e.preventDefault()
 const [to,from,msg]=['to','from','msg'].map(k=>$(k).value.trim())
 if(!to||!from||[...msg].length<50||[...msg].length>300)return note('请填写昵称、署名和 50–300 字的祝福。')
 if(!original)return note('请选择一张照片。')
 data={to,from,msg,photo:crop(true),...extra};preview=true;view('home')
}
$('save').onclick=()=>{
 const a=$('card'),ctx=a.getContext('2d')
 if(stamp&&data.gif&&$('sticker').naturalWidth)ctx.drawImage($('sticker'),...stamp,stamp[2])
 const src=a.toDataURL('image/png')
 if(stamp&&data.gif)paintCard(data,activePhoto)
 if(/MicroMessenger|iPhone|iPad|Android/i.test(navigator.userAgent)){
  $('png').src=src;$('png').parentElement.showModal();return
 }
 const dl=document.createElement('a');dl.href=src;dl.download='Snowmail-2027.png';dl.click()
}
$('done').onclick=()=>$('png').parentElement.close()
$('share').onclick=async()=>{
 const button=$('share'),body=JSON.stringify(data),ticket=turn
 button.disabled=true;note('正在加密并回读验证…')
 try{
  if(body!==last){
   const token=await seal32('',body)
   cache=new URL('private/',document.baseURI).href+'#s='+token;last=body
  }
  if(ticket!==turn)return
  $('link').value=cache;$('link').hidden=false
  try{await navigator.clipboard.writeText(cache);note('已复制。持有链接即可查看，请只发给收件人。')}
  catch{$('link').select();note('长按复制下方链接，仅发给收件人。')}
 }catch{if(ticket===turn)note('加密存储未验证成功，请重试或保存 PNG。')}finally{button.disabled=false}
}
const recovery=$('recovery')
if(recovery){
 recovery.onsubmit=e=>{
  e.preventDefault()
  const value=$('paste').value.trim()
  const match=value.match(/(?:^|#s=|[?&]s=)([a-f0-9]{32}\.[a-zA-Z0-9_-]{43})(?![a-zA-Z0-9_-])/)
  if(!match){note('没有找到完整的收信码，请从原消息复制整条链接。');return}
  location.hash='s='+match[1]
  location.reload()
 }
}
async function boot(){
 view('home')
 if(!privatePage&&!key&&!params.has('s'))return
 loading=true;$('open').disabled=$('letter').disabled=true;$('make').hidden=true
 if(recovery)recovery.hidden=true
 const valid=/^[a-f0-9]{32}\.[\w-]{43}$/.test(key)
 $('open').textContent='正在收信…'
 let stage='network'
 try{
  const m=/^([a-f0-9]{32})\.([\w-]{43})$/.exec(key)
  if(!m)throw Error()
  $('status').textContent='RECEIVING...'
  const payload=await read32(m[1],un64(m[2]))
  stage='content'
  const obj=JSON.parse(payload)
  if(![obj.to,obj.from,obj.msg].every(v=>typeof v==='string'&&v.length<=900)||![obj.photo,obj.gif].every(v=>!v||/^data:image\/(jpeg|png|gif|webp);base64,/.test(v)))throw Error()
  data=obj
  if(recipient&&obj.music&&typeof installMusic==="function"){try{installMusic(()=>readMusic(obj.music))}catch{ /* Keep mail readable without audio. */ }}
  if(!recipient){
   for(const k of ['to','from','msg'])$(k).value=data[k]
   $('msg').oninput();setPhoto(await image(data.photo));extra={gif:data.gif,music:data.music};view('editor')
  }
  $('open').textContent='拆开信封'
  $('open').onclick=$('letter').onclick=()=>{if(!loading)show()}
  loading=false;$('open').disabled=$('letter').disabled=false;$('status').textContent=recipient?'1 NEW MESSAGE':'DRAFT'
 }catch(error){
  $('status').textContent=valid?'RETRY':'LINK INCOMPLETE'
  $('open').disabled=$('letter').disabled=false
  $('open').textContent=valid?'重新收信':'粘贴链接'
  if(recovery)recovery.hidden=false
  $('open').onclick=$('letter').onclick=()=>valid||!recovery?boot():$('paste').focus()
  if(!valid)note('链接不完整。请粘贴原消息中的完整链接或收信码。')
  else if(!window.crypto||!crypto.subtle)note('此浏览器不支持解密，请用系统浏览器打开完整链接。')
  else if(stage==='content'||error.name==='OperationError')note('信件无法解密，请核对完整链接或请寄件人重发。')
  else note('未能从存储服务取回信件。请切换网络后重试，或用系统浏览器打开完整链接。')
 }
}
boot()
