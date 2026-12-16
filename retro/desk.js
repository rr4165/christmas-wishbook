const $=id=>document.getElementById(id), ticket=$('ticket'), music=$('music'), steps=[...$('steps').children], pages=[...document.querySelectorAll('.page')];
let swapTimer;
const names=['莓雪牛角扣','红丝绒斗篷','霜蓝麻花织','银夜飞行夹克','冬青圆舞曲','圣诞来客','小鹿来信','午夜王子','暖冬格纹','极光初遇'];
let step=0,timer,turn=0,currentCard=-1,url='',opening=false,slot=0;
const gifts=Array.from({length:5},()=>({text:'',image:''}));
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
function paint(id,n,src,label,click){
 const root=$(id);
 root.replaceChildren(...Array.from({length:n},(_,i)=>{
  const b=document.createElement('button'),img=new Image();
  img.src=src(i);img.alt=label(i);b.append(img);b.onclick=()=>click(i);return b
 }))
}
function select(id,i){
 Array.from($(id).children).forEach((b,j)=>{b.classList.toggle('on',i===j);b.setAttribute('aria-pressed',i===j)})
}
function change(n){
 step=n;pages.forEach((p,i)=>p.hidden=i!==step);
 select('steps',n);$('next').textContent=['下一步 · 布景 »','下一步 · 写信 »','生成分享链接 ♡'][n]
}
const hero=()=>draft.role*5+draft.look;
const art=i=>'pixels/'+i+'.webp';
function pose(){
 $('sprite').src=art(hero());$('blink').src=art(hero()+'b');$('animal').src=art(10+draft.pet)
}
function loopBlink(){
 setTimeout(()=>{
  if(!document.hidden&&!reduced.matches&&$("blink").naturalWidth){
   $('blink').classList.add('shut');setTimeout(()=>$('blink').classList.remove('shut'),150)
   if(Math.random()<.48)jump($('animal'))
  }
  loopBlink()
 },3000+Math.random()*2000)
}
loopBlink();
function render(){
 clearTimeout(timer);$('say').hidden=true;
 draft.look=draft.look===5?0:draft.look;land20%=3;
 clearTimeout(swapTimer);
 const swap=()=>{
  $('scene').style.setProperty('--sky','url('+art('night'+land20)+')');
  pose()
 };
 if($('gallery').children.length&&!direct&&!reduced.matches){
  new Image().src=art(hero());new Image().src=art('night'+land20);
  burst(.5,.44,10,350);swapTimer=setTimeout(swap,200)
 }else swap();
 $('tune').selectedIndex=song20;
 select('scenes',land20);select('pets',draft.pet);
 if(direct)return;
 $('styleName').textContent='✧ '+names[hero()]+' ✧';
 $('girl').classList.toggle('on',!draft.role);$('boy').classList.toggle('on',!!draft.role);
 if($('gallery').dataset.role!==String(draft.role)){
  $('gallery').dataset.role=draft.role;
  paint('gallery',5,i=>art(draft.role*5+i),i=>names[draft.role*5+i],i=>{draft.look=i;render()})
 }
 select('gallery',draft.look)
}
function play(){
 if(music.dataset.track!==String(song20)){music.src=song20+'.mp3';music.dataset.track=song20}
 music.play().catch(()=>{$('sound').textContent='♫ 重试播放'})
}
music.onplaying=()=>{$('sound').textContent='Ⅱ 暂停音乐'};
music.onpause=()=>{$('sound').textContent='♫ 开启音乐'};
$('sound').onclick=()=>music.paused?play():music.pause();
$('tune').onchange=e=>{song20=e.target.selectedIndex;play()};
function burst(x,y,n,ms){
 if(reduced.matches)return;
 for(let i=0;i<n;i++){
  const s=document.createElement('i'),a=i*6.283/n,r=n<7?24:50+Math.random()*42;
  s.className='spark';s.style.left=x*100+'%';s.style.top=y*100+'%';
  s.style.setProperty('--end','translate('+Math.round(Math.cos(a)*r)+'px,'+Math.round(Math.sin(a)*r)+'px)');
  s.style.animationDuration=ms+'ms';$('scene').append(s);setTimeout(()=>s.remove(),ms+30)
 }
}
function jump(el){
 el.classList.remove('jump');void el.offsetWidth;el.classList.add('jump')
}
function interact(start=false,pet=false){
 clearTimeout(timer);
 const say=$('say');
 say.textContent=start?'♥':['♫','♥','❄'][turn++%3];say.className=pet?'animalTalk':'';
 say.hidden=false;void say.offsetWidth;say.classList.add('pop');
 jump($('buddy'));jump($('doll'));
 timer=setTimeout(()=>say.hidden=true,1400)
}
$('doll').onclick=()=>interact();
$('buddy').onclick=()=>interact(false,true);
$('scene').addEventListener('pointerdown',e=>{
 const r=$('scene').getBoundingClientRect();burst((e.clientX-r.x)/r.width,(e.clientY-r.y)/r.height,5,320)
});
let x;
$('scene').ontouchstart=e=>x=e.touches[0].clientX;
$('scene').ontouchend=e=>{const d=e.changedTouches[0].clientX-x;if(!direct&&step===0&&Math.abs(d)>45){draft.look=(draft.look+(d<0?1:4))%5;render()}};
steps.forEach((b,i)=>b.onclick=()=>change(i));
$('girl').onclick=()=>{draft.role=0;render()};
$('boy').onclick=()=>{draft.role=1;render()};
$('shuffle').onclick=()=>{draft.look=(draft.look+1+Math.floor(Math.random()*4))%5;draft.pet=Math.floor(Math.random()*6);land20=Math.floor(Math.random()*3);render()};

paint('scenes',3,i=>art('night'+i),i=>['雪灯巷','末班车站','月下松林'][i],i=>{land20=i;render()});
paint('pets',6,i=>art(10+i),i=>['兔兔','小狗','猫猫','小熊','狐狸','企鹅'][i],i=>{draft.pet=i;render()});
for(let j=0;j<3;j++){
 const layer=document.createElement('div');layer.className='flakes';
 layer.style.setProperty('--size',2+j+'px');layer.style.animationDuration=20-j*5+'s';
 const dots=Array.from({length:32-j*9},()=>Math.floor(Math.random()*600)+'px '+Math.floor(Math.random()*640)+'px #ffffffa6');
 layer.style.boxShadow=dots.join(',');$('snow').append(layer,layer.cloneNode())
}
document.querySelectorAll('[data-close]').forEach(b=>{b.onclick=()=>b.closest('dialog').close();if(b.textContent==='×')b.ariaLabel='关闭'});
const chosen=()=>gifts[slot];
function statusSlots(){
 [...$('slots').children].forEach((b,i)=>{
  b.textContent='礼盒 '+(i+1);const lab=document.createElement('small');
  lab.textContent=filled(gifts[i])?'✓已填':'未填';b.append(lab)
 });
 select('slots',slot);
 $('decorate').textContent='＋ 礼盒留言与照片  ('+gifts.filter(filled).length+'/5)'
}
gifts.forEach((_,i)=>{
 const b=document.createElement('button');b.onclick=()=>{slot=i;refresh()};$('slots').append(b)
});
function refresh(){
 statusSlots();$('mini').value=chosen().text;$('photo').value='';
 $('thumb').hidden=!chosen().image;$('upload').hidden=!!chosen().image;
 if(chosen().image)$('preview').src=chosen().image
}
$('upload').onclick=()=>$('photo').click();
$('decorate').onclick=()=>{refresh();$('extra').showModal()};
$('mini').oninput=e=>{chosen().text=e.target.value;statusSlots()};
$('remove').onclick=()=>{chosen().image='';refresh()};
$('photo').onchange=async e=>{
 const file=e.target.files[0],item=chosen();if(!file)return;
 $('next').disabled=true;
 try{
  const pic=new Image();pic.src=URL.createObjectURL(file);
  try{await pic.decode()}finally{URL.revokeObjectURL(pic.src)}
  const c=document.createElement('canvas'),scale=Math.min(1,720/Math.max(pic.width,pic.height));
  c.width=Math.max(1,pic.width*scale);c.height=Math.max(1,pic.height*scale);
  c.getContext('2d').drawImage(pic,0,0,c.width,c.height);
  let data=c.toDataURL('image/webp',.78);
  if(!validPic(data)){const small=document.createElement('canvas');small.width=Math.ceil(c.width*.4);small.height=Math.ceil(c.height*.4);small.getContext('2d').drawImage(c,0,0,small.width,small.height);data=small.toDataURL('image/png')}
  if(!validPic(data))throw Error();item.image=data;refresh()
 }catch{alert('照片无法读取，请换一张。')}finally{$('next').disabled=false}
};
$('next').onclick=async()=>{
 if(step<2)return change(step+1);
 draft.to=$('receiver').value.trim()||'你';draft.from=$('author').value.trim()||'圣诞小人';draft.letter=$('note').value.trim();
 if(!draft.letter){$('note').focus();$('note').setCustomValidity('请先写下你的祝福');$('note').reportValidity();$('note').oninput=()=>$('note').setCustomValidity('');return}
 const pack=gifts.some(filled)?gifts.map((g,i)=>({text:g.text.trim(),image:g.image})):null;
 $('next').disabled=true;$('next').textContent='正在封装…';
 try{
  url=await cardLink([],pack);
  $('statusMsg').textContent=!url?'内容太长，请保存 TXT 或精简文字。':photoState33==='text'?'照片未能附上，链接只含文字。请同时发送完整 TXT。':photoState33==='attached'?'照片已单独加密保存，建议同时备份 TXT。':'心愿已装好，复制链接发给收礼人吧。';
  $('url').value=$('see').href=url;$('copy').hidden=$('url').hidden=$('see').hidden=!url;
  $('post').showModal()
 }catch{alert('封装失败，请检查照片后重试。')}finally{$('next').disabled=false;change(2)}
};
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText(url);$('copy').textContent='已复制 ♡';setTimeout(()=>$('copy').textContent='复制分享链接',1800)}catch{$('url').select();$('copy').textContent='请长按复制'}};
$('backup').onclick=()=>{
 const a=document.createElement('a');a.download='雪夜邮局.txt';a.href=URL.createObjectURL(new Blob(['请在下方网站点「读取 TXT」并选择本文件。\n'+location.origin+location.pathname+'\n\n'+backup32],{type:'text/plain'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
};
function showCard(i){
 currentCard=i;const item=customPack[i],img=$('sticker');
 const missing='照片暂时无法加载，可以读取完整 TXT。';
 function caption(msg){$('text').textContent=[item.text,msg].filter(Boolean).join('\n')}
 function fallback(){img.className='';img.onerror=null;img.src='pixels/gift.svg'}
 caption((Math.abs(photoMask33)&1<<i)?photoMask33>0?'照片加载中…':missing:'');
 if(item.image){
  img.className='print';img.onerror=()=>{fallback();caption(missing)};img.src=item.image
 }else fallback();
 $('sign').textContent='♡ '+draft.from+' ♡';
 if(!ticket.open){ticket.showModal();ticket.scrollTop=0}
}
function unwrap(b,i){
 if(opening)return;
 if(reduced.matches||b.classList.contains('opened')){b.classList.add('opened');showCard(i);return}
 opening=true;b.classList.add('shake');
 setTimeout(()=>{
  b.classList.remove('shake');b.classList.add('opened');
  const r=b.getBoundingClientRect(),p=$('scene').getBoundingClientRect();
  burst((r.x+r.width/2-p.x)/p.width,(r.y-p.y)/p.height,10,350);interact(true)
 },250);
 setTimeout(()=>{opening=false;showCard(i)},600)
}
function receive(){
 opening=false;
 $('nav').hidden=$('steps').hidden=true;pages.forEach(p=>p.hidden=true);
 $('delivery').hidden=false;$('address').textContent=draft.from+' 寄给 '+draft.to;
 $('open').textContent='拆开来信 ♡';$('scene').classList.remove('received');$('gifts').hidden=true;
 $('letter').hidden=true;$('open').onclick=()=>{
  if(opening)return;
  if(!$('letter').hidden)return $('txt').click();
  $('letter').hidden=false;$('letter').textContent=[draft.letter,...cardWords].join('\n');
  const tray=$('gifts');tray.replaceChildren();
  customPack?.forEach((item,i)=>{
   if(!filled(item)&&!(Math.abs(photoMask33)&1<<i))return;
   const b=document.createElement('button');b.ariaLabel='拆礼盒 '+(i+1);
   b.innerHTML='<i></i><i></i>';b.style.setProperty('--delay',i*.37+'s');
   b.onclick=()=>unwrap(b,i);tray.append(b)
  });
  tray.hidden=!tray.childElementCount;$('scene').classList.toggle('received',!tray.hidden);
  $('open').textContent='读取 TXT';interact(true);play()
 };
 render()
}
$('read').onclick=()=>$('txt').click();
$('txt').onchange=async e=>{
 const f=e.target.files[0];if(!f)return;
 const old=customPack;
 try{if(f.size>3800000)throw Error();await load31((await f.text()).trim().split(/\s+/).pop());photoMask33=0;receive();$('letter').textContent=[draft.letter,...cardWords].join('\n')}
 catch{customPack=old;alert('请选取完整的祝福 TXT 文件。')}
 e.target.value=''
};
$('skip').onclick=()=>$('boot').hidden=true;
setTimeout($('skip').onclick,1800);
(async()=>{
 if(params25.has('w')){
  try{await load31(params25.get('w'));receive();photos33();return}catch{alert('链接不完整，请重新复制或读取 TXT。')}
 }
 change(0);render()
})();
