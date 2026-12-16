const $=id=>document.getElementById(id), all=[0,1,2,3,4], names=[
['銀雪の約','緋銫來信','蜜餹夢境','霧藍戀唄','闇夜雙翼'],
['☆星頂兲使','緋絨尐姐','蜜糖娃娃','霧紫尐靈','夜の黒羽'],
['銀仴星使','緋色郵差','糖霜琴師','雪松守衞','闇夜麋鹿']],
tags=[['银白 · 星灯','酒红与栗棕 · 信笺','蜜金与香槟金 · 糖霜','雾紫与靛蓝 · 冰晶','乌黑 · 丝绒'],['银白 · 星','酒红 · 礼盒','蜜金 · 雪屋','雾紫 · 银铃','乌黑 · 烛台'],['月银 · 星灯','栗棕 · 信笺','淡金 · 八音盒','靛蓝 · 雪松','乌黑 · 彩球']],
scenes=['粉雪郵局','夜の站台','櫻霞菘林','旋轉木馬','琉璃婲房'],gifts=['莓紅の絨','櫻粉綵帶','松青鈴鐺','薰衣艸夢','紫夜星芒']
let d={mode:0,pair:0,scene:0,motion:0,bubble:'',to:'',from:'',title:'',body:'',boxes:all.map(()=>({title:'',body:'',photo:''}))},tab=0,slot=0,read=false,external=false,audio,timer,busy=false
const toast=s=>{$('toast').textContent=s;clearTimeout(timer);timer=setTimeout(()=>$('toast').textContent='',3400)}
function save(){try{localStorage.setItem('snow98',JSON.stringify(d));$('status').textContent='✧ 草稿已自动保存'}catch{$('status').textContent='草稿保存失败，请复制链接'}}
function chime(notes=[880]){if(!audio)return;notes.forEach((f,i)=>{let o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+i*.12;o.frequency.value=f;o.connect(g).connect(audio.destination);g.gain.setValueAtTime(.035,t);g.gain.exponentialRampToValueAtTime(.0001,t+.95);o.start(t);o.stop(t+1)})}
function enableChimes(){
 try{
  const AudioEngine=window.AudioContext||window.webkitAudioContext
  if(!AudioEngine)return
  audio??=new AudioEngine()
  if(audio.state==='suspended')audio.resume().catch(()=>{})
 }catch{audio=null}
}
document.addEventListener('click',enableChimes,true)

document.addEventListener('click',e=>{if(e.target.closest('button')&&!e.target.closest('#radio'))chime()})
const filled=g=>Object.values(g).some(x=>x.trim())
const btn=(s,a=false)=>'<button class="'+(a?'on':'')+'">'+s+'</button>'
const el=(tag,txt='',cls='')=>{let n=document.createElement(tag);n.className=cls;n.textContent=txt;return n}
function group(id,items,current,fn){let p=$(id);p.innerHTML=items.map((s,i)=>btn(s,current===i)).join('');Array.from(p.children).forEach((b,i)=>{b.onclick=()=>fn(i);b.setAttribute('aria-pressed',current===i)})}
function field(id,obj,key,fn){let n=$(id);n.value=obj[key];n.oninput=()=>{obj[key]=n.value;save();fn?.()}}
function files(i){return (d.mode===0?['M','F']:d.mode===1?['F']:['M']).map(x=>x+(i+1)+'.png')}
function stage(){
$('stage').style.backgroundImage='linear-gradient(#2c1a5940,#50307312),url(s'+d.scene+'.webp?v=25)'
$('place').textContent='✦ '+scenes[d.scene]+'　/　'+names[d.mode][d.pair]
$('stage').dataset.pair=d.pair
$('stage').classList.toggle('single',!!d.mode)
$('actors').className=d.mode?'':'duo'
$('actors').style.setProperty('--move',['drift','sway','breathe'][d.motion])
$('actors').innerHTML=files(d.pair).map((f,i)=>'<img alt="'+names[f[0]=='F'?1:2][d.pair]+'" style="transform:scaleX('+(!d.mode&&[[2],[1,2,4]][i].includes(d.pair)?-1:1)+')" src="'+f.replace('.png','.webp?v=25')+'">').join('')
$('bubble').textContent=d.bubble.trim();tray()
}
function tray(){
$('tray').replaceChildren()
d.boxes.forEach((g,i)=>{if(read&&!filled(g))return
let b=el('button');b.title=read?'拆开'+gifts[i]:'编辑'+gifts[i];b.innerHTML='<img src="g'+i+'.png" alt="'+gifts[i]+'">'+(!read&&filled(g)?'<small>已填写</small>':'');b.onclick=()=>{if(read)openGift(i,b);else{slot=i;tab=1;editor();$('panel').scrollIntoView({block:'nearest'})}};$('tray').append(b)})
}
const sleep=t=>new Promise(resolve=>setTimeout(resolve,t))
function photo(url,root,editor=false){
 root.pending=null;root.replaceChildren()
 if(!/^(https?:\/\/|data:image\/(webp|jpeg|png);base64,)/i.test(url))return
 const img=new Image(),frame=el('figure','','print')
 frame.append(img,el('figcaption','✧　SNOWCAM　•　98 12 24'))
 img.referrerPolicy='no-referrer'
 img.alt='礼盒相片'
 const key=Symbol()
 root.pending=key
 img.onload=()=>{if(root.pending===key)root.replaceChildren(frame)}
 img.onerror=()=>{if(editor&&root.pending===key)root.textContent='图片无法加载，请更换图片或网址'}
 img.src=url
}
async function openGift(i,b){
if(busy)return;busy=true;b.className='shake';await sleep(360);b.className='spark';chime([784,988,1175,1568]);await sleep(390);b.className='';busy=false;if(!b.isConnected)return;b.firstChild.src='g'+(5+i)+'.png'
let g=d.boxes[i],p=$('inside'),icon=new Image(56,56);icon.src=b.firstChild.src;p.replaceChildren(icon);if(g.title)p.append(el('h2',g.title));if(g.body)p.append(el('p',g.body));let holder=el('div');p.append(holder);photo(g.photo.trim(),holder);document.querySelector('dialog').showModal()
}
$('closeBox').onclick=()=>document.querySelector('dialog').close()
// Eye positions in a 180 × 270 sprite, scale, direction, and eye line in the frame.
const portraits=[
 [[91,24,2.6,1,36],[95,39,2.55,1,52]],
 [[94,29,2.6,1,37],[90,34,2.55,-1,52]],
 [[74,28,2.62,-1,34],[91,43,2.28,-1,54]],
 [[114,42,2.35,1,39],[64,39,2.55,1,50]],
 [[134,52,2.25,1,38],[98,26,2.48,-1,54]]
]
function portrait(i){
 const pair=d.mode===0
 const layers=files(i).map((file,index)=>{
  const [x,y,scale,dir,line]=portraits[i][file[0]==='M'?0:1]
  const src=file.replace('.png',pair?'-head.webp':'-mini.webp?v=25')
  if(!pair)return '<i style="background-image:url('+src+');--x:'+(file==='M5.png'?76:file==='M4.png'?66:file==='F4.png'?25:file==='F5.png'?58:file==='M3.png'?34:50)+'%"></i>'
  const focus=dir===1?x:180-x
  const left=(index?73:28)-focus*scale*100/180
  return '<span><img alt="" src="'+src+'" style="width:'+scale*100+'%;left:'+left+'%;top:'+line+'%;transform:translateY('+(-100*y/135)+'%) scaleX('+dir+')"></span>'
 })
 return '<div class="face'+(pair?' together':'')+'">'+layers.join('')+'</div>'
}
function editor(){
group('tabs',['♙ 角色与场景','🎁 礼盒','💌 圣诞信与分享'],tab,i=>{tab=i;editor()})
let p=$('panel')
if(tab===0){
p.innerHTML='<div class=row><b>♧ 角色组合</b><div class=row id=modes></div></div><div><label>♡ 选择角色　<small id=detail></small></label><div class=five id=people></div></div><div><label>▧ 场景背景</label><div class=five id=scenes></div></div><div><label>✧ 失重动效</label><div class=three id=moves></div></div><label>☁ 气泡寄语　<small>可选 · 16 字以内</small><input id=words maxlength=16 placeholder="输入气泡文字…"></label>'
const choose=k=>i=>{d[k]=i;save();stage();editor()}
group('modes',['♡ 双人','♀ 女生','♂ 男生'],d.mode,choose('mode'))
$('detail').textContent='ゞ '+names[d.mode][d.pair]+' 〆 · '+tags[d.mode][d.pair]
group('people',names[d.mode].map((s,i)=>portrait(i)+s),d.pair,choose('pair'))
group('scenes',scenes.map((s,i)=>'<img class=scene alt="" src="s'+i+'-mini.webp">'+s),d.scene,choose('scene'))
group('moves',['♧ 失重漂浮','✧ 星芒轻晃','◌ 静谧呼吸'],d.motion,choose('motion'))
field('words',d,'bubble',()=>$('bubble').textContent=d.bubble.trim())
}else if(tab===1){
let g=d.boxes[slot]
p.innerHTML='<b>✦ 自定义礼盒　<small>未填写的礼盒将自动隐藏</small></b><div class=five id=slots></div><label>礼盒标题<input id=gt maxlength=60></label><label>寄语<textarea id=gb rows=4></textarea></label><div class=album><div id=proof></div><div><label>图片 URL（可选）<input id=url placeholder="https://…"></label><label>或从本地上传图片<input type=file id=upload accept="image/*"></label></div></div><div class=row><button id=clear>移除图片</button><button id=test>✦ 试拆礼盒</button></div>'
group('slots',gifts.map((s,i)=>'<img src="g'+i+'.png" alt="">'+s),slot,i=>{slot=i;editor()})
field('gt',g,'title',tray);field('gb',g,'body',tray);field('url',g,'photo',()=>{tray();photo(g.photo.trim(),$('proof'),true)})
photo(g.photo.trim(),$('proof'),true)
if(g.photo.startsWith('data:')){$('url').value='';$('url').placeholder='已附本地照片'}
$('clear').onclick=()=>{g.photo='';save();tray();editor()}
$('test').onclick=()=>filled(g)?openGift(slot,$('slots').children[slot]):toast('先填写礼盒内容')
$('upload').onchange=async e=>{try{let img=await createImageBitmap(e.target.files[0]),c=el('canvas'),ratio=Math.min(1,480/Math.max(img.width,img.height));c.width=img.width*ratio;c.height=img.height*ratio;c.getContext('2d').drawImage(img,0,0,c.width,c.height);g.photo=c.toDataURL('image/webp',.72);img.close();save();tray();editor();toast('已附照片 · 寄信时可保存清晰版文件')}catch{toast('图片无法读取')}}
}else{
p.innerHTML='<div class=row><label style="flex:1">收件人 *<input required id=to maxlength=30></label><label style="flex:1">寄件人 *<input required id=from maxlength=30></label></div><label>信笺标题（可选）<input id=title maxlength=80></label><label>圣诞信正文 *<textarea required id=body rows=7></textarea></label><label>导入本地 .txt 替换正文<input type=file accept=".txt,text/plain" id=txt></label><small>文件保留草稿中的照片。收件人在本站点「打开信件文件」即可拆信。请只发给收件人。</small><button id=saveLetter>↓ 保存信件文件 .txt</button><button class=action id=share>✉ 寄出 · 复制分享链接</button><small id=missing role=status></small><input id=link readonly hidden aria-label="分享链接">'
for(let k of ['to','from','title','body'])field(k,d,k,validateMail)
validateMail()
$('txt').onchange=async e=>{let f=e.target.files[0];if(f){const t=await f.text();if(t.startsWith(fileMagic))return openLetter(f);d.body=t;save();editor();toast('正文已导入')}}
$('share').onclick=share
$('saveLetter').onclick=saveLetter
if(hasPhoto(d)){
 $('share').textContent='复制缩略图链接（最多 1,800 字符）'
 $('share').className=''
 $('saveLetter').textContent='↓ 保存含照片的信件文件（推荐）'
 $('saveLetter').className='action'
}
}}
function render(){
$('exe').textContent=read?'OPEN_MAIL.EXE':'MAKER.EXE'
$('preview').textContent=external?'制作我的心愿书':read?'返回编辑':'▷ 预览收件视角'
$('openLetter').hidden=read;$('banner').hidden=!read;stage()
if(!read){$('status').textContent='✧ 草稿保存在本机';editor();return}
$('banner').textContent='✦ 收到来自 '+(d.from.trim()||'匿名寄件人')+' 的 1998 梦核圣诞心愿书'+(d.boxes.some(filled)?' · 点击下方礼盒拆开':'')+' ✦'
$('tabs').replaceChildren();$('status').textContent='✉ 圣诞来信'
let paper=el('div','','paper');paper.style.flex=1;paper.append(el('center','✧　CHRISTMAS MAIL　✧'),el('h2',d.title),el('b',d.to?'致 '+d.to:''),el('p',d.body));let sign=el('div',d.from);sign.style.textAlign='right';paper.append(sign);$('panel').replaceChildren(paper)
}
$('preview').onclick=()=>{if(external){history.replaceState(null,'',location.href.split('#')[0]);location.reload();return}read=!read;render();scrollTo(0,0)}
function validateMail(){
 const fields={to:'收件人',from:'寄件人',body:'正文'}
 const missing=Object.keys(fields).filter(k=>!d[k].replace(/[\s\u200B-\u200D\u2060\uFEFF]/gu,''))
 $('link').value=''
 $('link').hidden=true
 $('missing').textContent=missing.length?'请填写'+missing.map(k=>fields[k]).join('、')+'后寄出':''
 $('saveLetter').disabled=$('share').disabled=!!missing.length
 return !missing.length
}
// V2: preset byte, text fields in fixed order, optional trailing fields omitted.
// Length prefixes allow line breaks, emoji and arbitrary delimiters in messages.
function pack(v,wide){
 const bytes=[v.mode+3*(v.motion+3*(v.pair+5*v.scene))]
 const fields=[v.to,v.from,v.body,v.title,v.bubble,...v.boxes.flatMap(g=>[g.title,g.body,g.photo])]
 while(fields.length>3&&!fields.at(-1))fields.pop()
 const encoder=new TextEncoder()
 for(const field of fields){
  let data=wide?null:encoder.encode(field)
  let len=wide?field.length*2:data.length
  while(len>=128){bytes.push((len&127)|128);len>>>=7}
  bytes.push(len)
  if(wide)for(let i=0;i<field.length;i++){let c=field.charCodeAt(i);bytes.push(c&255,c>>8)}
  else for(const byte of data)bytes.push(byte)
 }
 return Uint8Array.from(bytes)
}
function unpack(bytes,wide){
 const preset=bytes[0],fields=[]
 const decoder=new TextDecoder(wide?'utf-16le':'utf-8',{fatal:true,ignoreBOM:true})
 let pos=1
 while(pos<bytes.length){
  let len=0,shift=0,n
  do{
   if(pos>=bytes.length||shift>21)throw Error()
   n=bytes[pos++];len+=(n&127)<<shift;shift+=7
  }while(n&128)
  if(pos+len>bytes.length||fields.length>=20)throw Error()
  fields.push(decoder.decode(bytes.subarray(pos,pos+len)));pos+=len
 }
 if(fields.length<3||preset>=225)throw Error()
 const [to,from,body,title='',bubble='']=fields
 return {to,from,body,title,bubble,mode:preset%3,motion:Math.floor(preset/3)%3,
 pair:Math.floor(preset/9)%5,scene:Math.floor(preset/45),
 boxes:all.map(i=>({title:fields[5+3*i]||'',body:fields[6+3*i]||'',photo:fields[7+3*i]||''}))}
}
async function transformBytes(data,stream){
 return new Uint8Array(await new Response(new Blob([data]).stream().pipeThrough(stream)).arrayBuffer())
}
function checksum(bytes){
 let c=65535
 for(const b of bytes){
  c^=b
  for(let bit=0;bit<8;bit++)c=c&1?(c>>>1)^40961:c>>>1
 }
 return c
}
async function compact(v){
 const utf=pack(v,false)
 const choices=[utf]
 if(!v.boxes.some(g=>g.photo.startsWith('data:')))choices.push(pack(v,true))
 let best=utf,flag=0
 for(const [i,bytes] of choices.entries()){
  if(bytes.length<best.length){best=bytes;flag=i}
  if(bytes.length<26)continue
  try{
   const compressed=await transformBytes(bytes,new CompressionStream('deflate'))
   if(compressed.length<best.length){best=compressed;flag=i+2}
  }catch{/* Older browsers can send uncompressed messages. */}
 }
 const crc=checksum(best)
 let raw=String.fromCharCode(flag,crc&255,crc>>8)
 for(let i=0;i<best.length;i+=8192)raw+=String.fromCharCode(...best.subarray(i,i+8192))
 return '#~'+btoa(raw).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'')
}
async function readMail(hash){
 const legacy=hash.startsWith('#snowmail=')
 const raw=Uint8Array.from(atob(hash.slice(legacy?10:2).replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0))
 if(legacy)return new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))).json()
 const flag=raw[0],bytes=raw.subarray(3)
 if(flag>3||checksum(bytes)!==(raw[1]|raw[2]<<8))throw Error()
 return unpack(flag&2?await transformBytes(bytes,new DecompressionStream('deflate')):bytes,flag&1)
}
const maxURL=1800
const hasPhoto=v=>v.boxes.some(g=>g.photo.trim().startsWith('data:'))
const fileMagic='SNOWMAIL98/1'
const homeURL=()=>location.href.split(/[?#]/)[0]
async function shortMail(v){
 const base=homeURL()
 const encode=async()=>base+await compact(v)
 if(!hasPhoto(v)){
  const url=await encode()
  return url.length<=maxURL?url:null
 }
 const photos=[]
 try{
  for(const g of v.boxes){
   if(!g.photo.trim().startsWith('data:'))continue
   const img=new Image()
   img.src=g.photo.trim()
   await img.decode()
   photos.push({img,g,original:g.photo})
   g.photo=''
  }
  if((await encode()).length>=maxURL)return null
  const canvas=document.createElement('canvas')
  const ctx=canvas.getContext('2d')
  for(const [edge,q] of [[144,.64],[112,.52],[96,.43],[80,.38],[64,.32],[56,.28],[48,.24],[40,.20],[32,.18]]){
   for(const {img,g,original} of photos){
    const factor=Math.min(1,edge/Math.max(img.naturalWidth,img.naturalHeight))
    canvas.width=Math.max(1,Math.round(factor*img.naturalWidth))
    canvas.height=Math.max(1,Math.round(factor*img.naturalHeight))
    ctx.fillStyle='#fff'
    ctx.fillRect(0,0,canvas.width,canvas.height)
    ctx.imageSmoothingQuality='high'
    ctx.drawImage(img,0,0,canvas.width,canvas.height)
    let src=canvas.toDataURL('image/webp',q)
    if(!src.startsWith('data:image/webp'))src=canvas.toDataURL('image/jpeg',q)
    g.photo=original.length<src.length?original:src
   }
   if(photos.reduce((n,p)=>n+p.g.photo.length,0)>maxURL*2)continue
   const url=await encode()
   if(url.length<=maxURL)return url
  }
  return null
 }finally{for(const {img} of photos)img.removeAttribute('src')}
}
async function saveLetter(){
 if(!validateMail())return
 const snapshot=JSON.stringify(d),button=$('saveLetter')
 try{
  const hash=await compact(JSON.parse(snapshot))
  if(!button.isConnected||snapshot!==JSON.stringify(d))return
  const data=[fileMagic,'打开 '+homeURL()+' ，点击「打开信件文件」并选取本文件。','内含私人信件及礼盒，请勿公开。',hash].join('\n')
  const href=URL.createObjectURL(new Blob([data],{type:'text/plain;charset=utf-8'}))
  const a=el('a')
  a.href=href;a.download='Snowmail98.txt'
  document.body.append(a);a.click();a.remove()
  setTimeout(()=>URL.revokeObjectURL(href),60000)
  toast('请把 Snowmail98.txt 发给收件人')
 }catch{toast('未能保存，请重试')}
}
async function openLetter(file){
 if(!file)return
 try{
  if(file.size>12000000)throw Error()
  const text=await file.text()
  const lines=text.trim().split(/\r?\n/)
  if(lines[0]!==fileMagic||!lines.at(-1).startsWith('#~'))throw Error()
  await showLetter(lines.at(-1));render()
  scrollTo(0,0)
 }catch{toast('无法读取，请选择完整的 Snowmail98.txt')}
}
$('openLetter').onclick=()=>$('letterFile').click()
$('letterFile').onchange=e=>{const file=e.target.files[0];e.target.value='';openLetter(file)}
async function share(){
 if(!validateMail())return
 const snapshot=JSON.stringify(d),button=$('share')
 $('missing').textContent='正在生成链接…'
 let url
 try{url=await shortMail(JSON.parse(snapshot))}catch{url=null}
 if(!button.isConnected||snapshot!==JSON.stringify(d))return
 if(!url){
  $('missing').textContent='内容无法装进 1,800 字符内。请保存信件文件，照片和正文都会保留。'
  $('saveLetter').focus()
  return
 }
 const n=$('link')
 n.hidden=false;n.value=url;n.select()
 $('missing').textContent='链接共 '+url.length+' 个字符'+(hasPhoto(d)?'，照片为小图。清晰版请发信件文件。':'')
 let copied=false
 try{await navigator.clipboard.writeText(url);copied=true}catch{copied=document.execCommand('copy')}
 toast((copied?'链接已复制':'请手动复制链接')+(location.protocol==='file:'?' · 对外分享需先托管网站':''))
}
async function showLetter(hash){
let v=await readMail(hash)
if(![v.mode,v.motion].every(n=>[0,1,2].includes(n))||![v.scene,v.pair].every(n=>all.includes(n))||!Array.isArray(v.boxes)||v.boxes.length!==5||![v,...v.boxes].every((o,i)=>o&&Object.keys(i?d.boxes[0]:d).every(k=>typeof o[k]===typeof (i?d.boxes[0]:d)[k])))throw Error()
d=v;external=read=true
}
async function init(){
try{if(location.hash.startsWith('#snowmail=')||location.hash.startsWith('#~')){
await showLetter(location.hash)
}else d=JSON.parse(localStorage.getItem('snow98'))||d
}catch{toast('无法读取信件或草稿，请检查链接是否完整')}render()}
window.onhashchange=()=>location.reload()
init()
let c=$('flakes'),ctx=c.getContext('2d');c.width=480;c.height=600
let snow=Array.from({length:105},(_,i)=>[Math.random()*480,Math.random()*600,i%3+1])
function draw(t){ctx.clearRect(0,0,480,600);for(let f of snow){let z=f[2];f[1]=(f[1]+z*.22)%600;ctx.fillStyle=['','#ffe4f4aa','#effaffcc','#fff'][z];ctx.fillRect(Math.round(f[0]+Math.sin(t/1800+f[0])*5*z),Math.round(f[1]),z,z)}requestAnimationFrame(draw)}draw(0)
