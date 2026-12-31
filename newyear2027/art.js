const $=id=>document.getElementById(id)
function envelope(open=false){
 const c=$('env').getContext('2d')
 const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
 const edge='#342642',ink='#b07251'
 c.clearRect(0,0,100,66)
 rect(0,3,100,60,edge);rect(3,0,94,66,edge)
 rect(2,3,96,60,'#d89459');rect(3,2,94,60,'#fff3c8')
 rect(4,4,92,58,open?'#a56046':'#ffdd97')
 for(let i=0;i<46;i++){
  const y=59-Math.floor(i*.66)
  for(let x of [4+i,95-i]){
   rect(x,y,1,62-y,'#fff0bf');rect(x,y,1,2,ink)
   rect(x,y+2,1,2,'#fffce1')
   if(!open){
    const f=6+Math.floor(i*.69)
    rect(x,3,1,f-1,'#fff8d8');rect(x,f,1,2,ink);rect(x,f+2,1,2,'#e8b770')
   }
  }
 }
 rect(4,61,92,1,'#edbd74')
 if(open)return
 const heart=['01100110','12211221','12222221','12222221','01222210','00122100','00011000']
 heart.forEach((row,y)=>[...row].forEach((n,x)=>{if(+n)rect(38+x*3,25+y*3,3,3,n==1?'#8f3341':'#ed5550')}))
 rect(44,28,3,3,'#ffac86');rect(41,31,3,3,'#ffac86')
}
envelope()
for(let i=0;i<76;i++){
 let s=document.createElement('span'),x=(i*37.37)%100,y=(i*73.51)%100
 if(x>15&&x<85)continue
 s.className='spark';s.style.cssText='left:'+x+'%;top:'+y+'%;animation-delay:-'+i/7+'s'
 s.innerHTML='<svg style="width:3px;height:3px;color:white"><use href="#star"/></svg>'
 $('home').append(s)
}
;[[15,32,16],[21,54,23],[79,42,19],[83,65,10],[17,69,10],[86,19,10],[11,46,8],[75,73,8]].forEach(([x,y,w])=>{
 let s=document.createElement('span');s.className='spark';s.style.cssText='left:'+x+'%;top:'+y+'%;transform:translateX(-50%);animation-delay:-'+x/10+'s'
 s.innerHTML='<svg style="margin:0;width:'+w+'px;height:'+w+'px"><use href="#star"/></svg>';$('home').append(s)
})
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
function sky(){
 const a=$('sky'),w=a.width=Math.ceil(innerWidth/2),h=a.height=Math.ceil(innerHeight/2),c=a.getContext('2d')
 a.style.imageRendering='pixelated'
 let seed=33,rand=()=>((seed=seed*16807%2147483647)/2147483647)
 for(let [x,y,r,k] of [[.145,.22,.11,0],[.83,.19,.095,1],[.925,.34,.051,0],[.26,.1,.039,1]]){
  let R=Math.min(w*r,69)
  for(let i=0;i<36;i++){
   let t=i*Math.PI/18,l=R*(.45+rand()*.55)
   for(let j=2;j<l;j+=1+rand()*3){
    c.fillStyle=k?(rand()<.5?'#b8eaff':'#819fff'):(rand()<.45?'#ffbb66':'#fff2be')
    c.fillRect(Math.round(x*w+j*Math.cos(t)),Math.round(y*h+j*Math.sin(t)+j*j*.004),rand()<.14?2:1,1)
   }
  }
 }
}
sky();window.addEventListener('resize',sky)
function paintCard(data,img){
 const mobile=innerWidth<700,W=mobile?380:900,top=mobile?370:65,x=mobile?25:378,limit=W-x-(mobile?25:42)
 const a=$('card'),c=a.getContext('2d'),font='24px Hand, KaiTi, serif'
 c.font=font
 const lines=[]
 for(const p of data.msg.replace(/\n{3,}/g,'\n\n').split('\n')){
  let line=''
  for(const ch of p){
   if(c.measureText(line+ch).width>limit){lines.push(line);line=''}
   line+=ch
  }
  lines.push(line)
 }
 const H=Math.max(490,top+lines.length*34+164),scale=Math.min(mobile?3:2,8000/H)
 a.width=Math.ceil(W*scale);a.height=Math.ceil(H*scale);c.scale(scale,scale)
 c.fillStyle='#fff8e7';c.fillRect(0,0,W,H)
 c.strokeStyle='#c69854';c.strokeRect(8,8,W-16,H-16)
 if(!mobile&&H>590){
  c.save();c.textAlign='center';c.fillStyle='#bd8d45';c.font='bold 40px Pixel'
  c.fillText('✦ 2027 ✦',184,H/2-213)
  c.font='16px Pixel';c.fillText('S N O W M A I L   9 8',184,H/2+192);c.restore()
 }
 c.save();c.translate(mobile?190:184,mobile?181:H/2-25);c.rotate(-.072)
 c.shadowColor='#54300d44';c.shadowBlur=14;c.shadowOffsetY=6;c.fillStyle='#fff';c.fillRect(-136,-151,272,310);c.shadowColor='transparent'
 c.fillStyle='#162851';c.fillRect(-124,-139,248,244)
 const ratio=Math.min(248/img.width,244/img.height),w=img.width*ratio,h=img.height*ratio
 c.drawImage(img,-w/2,-17-h/2,w,h)
 c.fillStyle='#263756';c.font='21px Pixel';c.textAlign='center';c.fillText('★  2027.01.01  ★',0,139)
 c.fillStyle='#efd38abb';c.fillRect(-46,-163,92,27);c.restore()
 c.fillStyle='#233250';c.font='29px Hand, serif';c.fillText(data.to, x,top,limit)
 c.font=font
 lines.forEach((line,i)=>{
  const y=top+44+i*34
  c.fillText(line,x,y,limit);c.fillStyle='#e3d8bd';c.fillRect(x,y+7,limit,1);c.fillStyle='#233250'
 })
 c.textAlign='right';c.font='28px Hand, serif';c.fillText(data.from,W-(mobile?25:42),H-72,limit)
 c.fillStyle='#172f5e';c.fillRect(0,H-48,W,48);c.fillStyle='#ffdf97';c.textAlign='center';c.font='bold 23px Pixel';c.fillText('✦  Happy New Year 2027  ✦',W/2,H-17)
 a.setAttribute('aria-label',[data.to,data.msg,data.from,'Happy New Year 2027'].join('\n'))
}

if(!reduced)for(let i=0;i<56;i++){
 const el=document.createElement('i'),size=i%3+2
 el.className='snow'
 el.style.cssText='left:'+Math.random()*100+'%;width:'+size+'px;height:'+size+'px;animation-duration:'+(7+Math.random()*10)+'s;animation-delay:-'+Math.random()*17+'s;opacity:'+(0.4+Math.random()*.6)
 document.body.append(el)
}
