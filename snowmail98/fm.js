const tracks=['霓虹の初雪','東京零時','櫻色卡帶','月光慢放','冬夜終電']
const bgm=new Audio()
bgm.preload='none'
bgm.volume=.46
bgm.loop=true
let track=0
const play=document.getElementById('play'),next=document.getElementById('next'),radio=document.getElementById('radio')
function paint(){
 document.getElementById('track').textContent='0'+(track+1)+' / 05　'+tracks[track]
 play.textContent=bgm.paused?'▶ 播放':'■ 停止'
 radio.classList.toggle('playing',!bgm.paused)
}
async function startMusic(){
 if(!bgm.src)bgm.src='fm'+track+'.mp3?v=24'
 try{await bgm.play()}catch(e){if(e.name!=='AbortError')toast('音乐未加载，请重试')}
 paint()
}
play.onclick=()=>{if(bgm.paused)startMusic();else{bgm.pause();bgm.currentTime=0;paint()}}
next.onclick=()=>{track=(track+1)%tracks.length;bgm.src='fm'+track+'.mp3?v=24';startMusic()}
paint()
