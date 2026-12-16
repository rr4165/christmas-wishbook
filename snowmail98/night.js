// One small, tiled texture gives the whole desktop a grain layer.
const noiseTile=document.createElement('canvas')
noiseTile.width=noiseTile.height=120
const nc=noiseTile.getContext('2d'),pixels=nc.createImageData(120,120)
for(let i=0;i<pixels.data.length;i+=4){
 const shade=Math.random()*255
 pixels.data.set([shade,shade,shade,255],i)
}
nc.putImageData(pixels,0,0)
$('noise').style.backgroundImage='url('+noiseTile.toDataURL()+')'
const sky=$('weather'),pen=sky.getContext('2d')
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
const stars=Array.from({length:180},(_,i)=>[Math.random(),Math.random(),i%3+1])
function resizeSky(){sky.width=innerWidth;sky.height=innerHeight}
resizeSky()
addEventListener('resize',resizeSky)
let lastFrame=0
function frame(t){
 if(t-lastFrame>40){
 lastFrame=t
 const w=sky.width,h=sky.height,seconds=reduce.matches?0:t/1000
 pen.clearRect(0,0,w,h)
 for(let i=0;i<(w<720?40:stars.length);i++){
  const [a,b,z]=stars[i],x=Math.floor(a*w+Math.sin(seconds*.54+10*b)*z*5),y=Math.floor((b*h+seconds*z*10)%h)
  const edge=x<(w-1010)/2||x>(w+1010)/2||y<75
  pen.fillStyle='white';pen.globalAlpha=edge?.75:.19
  pen.fillRect(x,y,z,z)
  if(edge&&i%9===1){pen.fillRect(x-3,y+1,9,1);pen.fillRect(x+1,y-3,1,9)}
 }
 }
 requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
// A glint travels from one character's gift to the other.
const motionPath=[
 [39,39,59,44],[45,33,63,44],[46,35,68,48],[31,38,58,42],[48,36,62,47]
]
let pulse
function exchange(){
 if(d.mode||reduce.matches)return
 const [x,y,u,v]=motionPath[d.pair]
 pulse?.cancel()
 pulse=$('bond').animate([
 {left:x+'%',top:y+'%',opacity:0,transform:'scale(.4)'},
 {opacity:1,offset:.26},
 {left:(x+u)/2+'%',top:(y+v)/2-6+'%',transform:'scale(1.25)',offset:.48},
 {left:u+'%',top:v+'%',opacity:0,transform:'scale(.6)'}
 ],{duration:1900,easing:'ease-in-out'})
}
$('stage').addEventListener('click',()=>{if(!d.mode){exchange();chime([660,830,990])}})
setInterval(()=>{if(!document.hidden)exchange()},6400)
