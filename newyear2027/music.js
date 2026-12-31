// Only installed for a sealed letter with an audio attachment.
function installMusic(getAudio) {
 const button=document.createElement('button')
 button.id='music'
 button.type='button'
 button.style.cssText='position:fixed;bottom:calc(12px + env(safe-area-inset-bottom));right:12px;z-index:4;font-size:15px;padding:8px 12px'
 button.hidden=true
 document.body.append(button)
 let ctx,source,gain,bytes,started=false,wanted=false,working=false
 const label=text=>{button.textContent=text;button.setAttribute('aria-label',text)}
 function preload(){
  bytes=getAudio().catch(()=>null)
 }
 preload()
 function pause(){
  wanted=false
  if(ctx)ctx.suspend().catch(()=>{})
  label('♪ 播放音乐')
 }
 async function play(){
  if(working)return
  wanted=true;working=true
  label('♪ 加载中…')
  try{
   ctx=ctx||new (window.AudioContext||window.webkitAudioContext)()
   // Resume on the envelope gesture, before waiting for the network.
   const ready=ctx.resume()
   if(!source){
    if(!bytes)preload()
    const raw=await bytes
    bytes=null
    if(!raw)throw Error('audio unavailable')
    const decoded=await ctx.decodeAudioData(raw)
    source=ctx.createBufferSource()
    source.buffer=decoded
    source.loop=true
    gain=ctx.createGain()
    source.connect(gain).connect(ctx.destination)
    gain.gain.setValueAtTime(0,ctx.currentTime)
    gain.gain.linearRampToValueAtTime(.32,ctx.currentTime+2.5)
    source.start()
   }
   await ready
   if(!wanted){pause();return}
   label('Ⅱ 暂停音乐')
  }catch{
   wanted=false;label('♪ 重试播放')
  }finally{working=false}
 }
 function openMusic(){
  if(started||loading)return
  started=true;button.hidden=false;play()
 }
 for(const id of ['letter','open'])$(id).addEventListener('click',openMusic,true)
 button.onclick=()=>wanted?pause():play()
 for(const id of ['mini','close'])$(id).addEventListener('click',()=>{if(started)pause()})
}
async function readMusic(token){
 const m=/^([0-9a-f]{32})\.([\w-]{43})$/.exec(token)
 if(!m)throw Error('invalid audio')
 const bytes=await request32('/'+m[1])
 const key=await crypto.subtle.importKey('raw',un64(m[2]),'AES-GCM',false,['decrypt'])
 return crypto.subtle.decrypt({name:'AES-GCM',iv:bytes.slice(0,12)},key,bytes.slice(12))
}
