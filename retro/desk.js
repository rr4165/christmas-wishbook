const $=id=>document.getElementById(id), ticket=$('ticket'), music=$('music'), steps=[...$('steps').children], pages=[...document.querySelectorAll('.page')];
const places=['sucre','aurora','beijing'],names=['莓果奶霜','红丝绒','霜糖初雪','银夜星光','冬青圆舞曲','圣诞来客','小鹿来信','午夜王子','暖冬格纹','极光初遇'];
const verbs=['下雪啦！','圣诞快乐 ♡','礼物到啦！','接住这片雪！'], poses=['wave','happy','present','blow'];
const defaults=['愿你一抬头，就有星光。','第一场雪，想和你一起看。','今天也要暖暖的。','小小心愿都能实现。','明年的圣诞也一起过吧！'];
let step=0,timer,turn=0,currentCard=-1,url='',opening=false;
const gifts=defaults.map(()=>({text:'',image:''}));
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
function pose(p='normal'){
 $('sprite').src=hero()+p+'.webp';$('animal').src=(p==='normal'?'pet':'hop')+draft.pet+'.webp'
}
function render(){
 clearTimeout(timer);$('say').hidden=true;
 draft.look=draft.look===5?0:draft.look;land20%=3;
 document.documentElement.style.setProperty('--sky','url(../'+places[land20]+(matchMedia('(max-width:730px)').matches?'-m':'')+'.webp)');
 pose();$('tune').selectedIndex=song20;
 select('scenes',land20);select('pets',draft.pet);
 if(direct)return;
 $('styleName').textContent='✧ '+names[hero()]+' ✧';
 $('girl').classList.toggle('on',!draft.role);$('boy').classList.toggle('on',!!draft.role);
 if($('gallery').dataset.role!==String(draft.role)){
  $('gallery').dataset.role=draft.role;
  paint('gallery',5,i=>draft.role*5+i+'normal.webp',i=>names[draft.role*5+i],i=>{draft.look=i;render()})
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
function interact(start=false){
 if(opening)return;
 opening=start;clearTimeout(timer);
 const k=turn++%4;
 pose(start?'wow':poses[k]);$('say').textContent=start?'哇，下雪了！':verbs[k];$('say').hidden=false;
 for(const el of [$('animal'),$('sprite')]){
  el.getAnimations().forEach(a=>a.cancel());
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)el.animate([{transform:'none'},{transform:'translateY(-6%) rotate(-2deg)',offset:.4},{transform:'none'}],{duration:460,iterations:start?2:1,easing:'ease-in-out'})
 }
 timer=setTimeout(()=>{pose();$('say').hidden=true;opening=false},1350)
}
$('doll').onclick=$('buddy').onclick=()=>interact();
let x;
$('scene').ontouchstart=e=>x=e.touches[0].clientX;
$('scene').ontouchend=e=>{const d=e.changedTouches[0].clientX-x;if(!direct&&step===0&&Math.abs(d)>45){draft.look=(draft.look+(d<0?1:4))%5;render()}};
steps.forEach((b,i)=>b.onclick=()=>change(i));
$('girl').onclick=()=>{draft.role=0;render()};
$('boy').onclick=()=>{draft.role=1;render()};
$('shuffle').onclick=()=>{draft.look=(draft.look+1+Math.floor(Math.random()*4))%5;draft.pet=Math.floor(Math.random()*6);land20=Math.floor(Math.random()*3);render()};
$('note').value=draft.letter;
paint('scenes',3,i=>'../'+places[i]+'-m.webp',i=>['糖霜小镇','极光鹿林','京城雪夜'][i],i=>{land20=i;render()});
paint('pets',6,i=>'pet'+i+'.webp',i=>['兔兔','小狗','猫猫','小熊','狐狸','企鹅'][i],i=>{draft.pet=i;render()});
for(let i=0;i<49;i++)$('snow').insertAdjacentHTML('beforeend','<svg style="left:'+Math.random()*100+'%;width:'+(i%7===0?12:4)+'px;animation-duration:'+(8+i%8)+'s;animation-delay:-'+Math.random()*14+'s" viewBox="0 0 11 11"><use href="#star"/></svg>');
document.querySelectorAll('[data-close]').forEach(b=>{b.onclick=()=>b.closest('dialog').close();if(b.textContent==='×')b.ariaLabel='关闭'});
const which=$('which'),chosen=()=>gifts[which.selectedIndex];
defaults.forEach((_,i)=>which.add(new Option('礼物 '+(i+1))));
function refresh(){
 $('mini').value=chosen().text;$('photo').value='';
 $('preview').hidden=$('remove').hidden=!chosen().image;
 if(chosen().image)$('preview').src=chosen().image
}
$('decorate').onclick=()=>{refresh();$('extra').showModal()};
$('mini').oninput=e=>chosen().text=e.target.value;
which.onchange=refresh;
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
 draft.to=$('receiver').value.trim()||'你';draft.from=$('author').value.trim()||'圣诞小人';draft.letter=$('note').value.trim()||blank().letter;
 const pack=gifts.some(filled)?gifts.map((g,i)=>({text:g.text.trim()||defaults[i],image:g.image})):null;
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
 currentCard=i;const item=customPack?.[i];
 $('sticker').src=item?.image||'box'+i+'.webp';
 $('text').textContent=(item?.text||defaults[i])+((Math.abs(photoMask33)&1<<i)?photoMask33>0?'\n照片加载中…':'\n照片暂时无法加载，请换网络或读取完整 TXT。':'');
 $('sign').textContent='♡ '+draft.from+' ♡';
 if(!ticket.open)ticket.showModal()
}
function receive(){
 opening=false;
 $('nav').hidden=$('steps').hidden=true;pages.forEach(p=>p.hidden=true);
 $('delivery').hidden=false;$('address').textContent=draft.from+' 寄给 '+draft.to;
 $("open").textContent="打开圣诞礼物 ♡";$("scene").classList.remove("received");$("gifts").hidden=true;
 $('letter').hidden=true;$('open').onclick=()=>{
  if(!$("letter").hidden)return $("txt").click();
  $('letter').hidden=false;$('letter').textContent=[draft.letter,...cardWords].join('\n');
  $('scene').classList.add('received');$('gifts').hidden=false;
  $('open').textContent='读取完整 TXT';interact(true);play()
 };
 paint('gifts',5,i=>'box'+i+'.webp',i=>'拆礼物'+(i+1),i=>{$('gifts').children[i].classList.add('on');showCard(i)});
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
setTimeout($('skip').onclick,2000);
(async()=>{
 if(params25.has('w')){
  try{await load31(params25.get('w'));receive();photos33();return}catch{alert('链接不完整，请重新复制或读取 TXT。')}
 }
 change(0);render()
})();
