const blank=()=>({from:'',to:'',role:0,hair:0,face:1,eyes:0,top:0,bottom:0,shoes:0,rider:0,coat:0,pet:0,letter:'这一年最开心的事，是许多平凡的日子都有你在。\n\n想和你一起看雪，分一杯热可可。等树上的灯一颗颗亮起来，我想偷偷告诉你，明年的圣诞愿望还是你。'});
const defaultsTree=()=>[0,0,0,1,5,6,0,4,3,2,7,1,4,6,5];
const keys=['role','hair','face','eyes','top','bottom','shoes','rider','coat','pet'];

let draft={...blank(),look:0},design=defaultsTree(),mode=0,designRev=0,land20=0,song20=0,direct=null,customPack=null,cardWords=[],wishes=[],savedHere=false;
const params25=new URLSearchParams(location.search),filled=x=>!!(x.text.trim()||x.image);
function validPic(s){return typeof s==='string'&&s.length<=490000&&/^data:image\/(?:webp|png);base64,[a-zA-Z0-9+/]+=*$/.test(s)}
function pack64(bytes){return btoa(String.fromCharCode(...bytes)).replaceAll('+','-').replaceAll('/','_').replaceAll('=','')}
function un64(s){const raw=atob(s.replaceAll('-','+').replaceAll('_','/')),out=new Uint8Array(raw.length);for(let i=0;i<out.length;i++)out[i]=raw.charCodeAt(i);return out}
function unpack31(data){try{
 if(!Array.isArray(data)||![13,14,15,16,17,18,19].includes(data.length))return null;
 if(data.length>=14){
 let spec=data[13];if(!Array.isArray(spec)||spec.length!==16||spec.some((n,i)=>!Number.isInteger(n)||n<0||n>=(i===0?3:i<3?5:i<15?8:5)))return null;
 design=spec.slice(0,15);mode=spec[15];designRev++
 }
 const o=blank();if(data.length>=15){if(!Number.isInteger(data[14])||data[14]<0||data[14]>5)throw Error();o.look=data[14]}['to','from','letter',...keys].forEach((k,i)=>{let v=data[i];if(i<3?(typeof v!=='string'||!v.trim()||v.length>(i===2?440:12)):(!Number.isInteger(v)||v<0||v>=[2,5,5,8,5,5,5,3,5,6][i-3]))throw Error();o[k]=v});if(o.role&&[o.hair,o.face,o.top,o.bottom,o.shoes].some(v=>v>2))throw Error();
 if(data.length>=17){
 let lines=data[16];if(!Array.isArray(lines)||lines.length>300||!lines.every(t=>typeof t==='string'&&t.length<=180))throw Error();
 if(data[17]!=null){if(!packOK(data[17]))throw Error();customPack=data[17]}
 cardWords=lines.slice()
 }
 if(data.length===19){
 const sel=data[18];
 if(Number.isInteger(sel)&&sel>=0&&sel<9){land20=sel%3;song20=Math.floor(sel/3)}
 else if(Array.isArray(sel)&&sel.length===2&&sel.every(Number.isInteger)&&sel[0]>=0&&sel[0]<6&&sel[1]>=0&&sel[1]<5){land20=sel[0];song20=sel[1]<3?sel[1]:0}
}
 return o
 }catch{return null}
}
function packOK(pack){return Array.isArray(pack)&&pack.length===5&&pack.every(x=>x&&typeof x.text==='string'&&x.text.length<=180&&(x.image===''||validPic(x.image)))}
function bulk64(bytes){let out='';for(let i=0;i<bytes.length;i+=24576)out+=pack64(bytes.subarray(i,i+24576));return out}
async function compact33(lines,pack){
 const cfg=[...keys.map(k=>draft[k]),draft.look??draft.top,land20,song20,mode].join('')+(design.join('')===defaultsTree().join('')?'':design.join(''));
 const fields=[draft.to,draft.from,cfg];
 fields.push(draft.letter);
 if(lines.length||pack)fields.push(lines);
 if(pack)fields.push(pack.map((x,i)=>{
  if(!x.image)return x.text;
  const first=pack.findIndex(y=>y.image===x.image);
  return [x.text,first<i?first:x.image]
 }));
 // Default settings need no extra characters. Keep custom tree and outfit codes lossless.
 if(cfg==='00100000005000')fields[2]='';
 if(pack)fields.push(1);
 const json=JSON.stringify(fields);
 let bytes=new TextEncoder().encode(json),type='a';
 if(bytes.length>64&&window.CompressionStream&&window.DecompressionStream){
  try{
   const variants=[['z',bytes]];
   if(json.length>=80&&json.length<75000){
    const utf16=new Uint8Array(json.length*2);
    for(let i=0;i<json.length;i++){const n=json.charCodeAt(i);utf16[2*i]=n&255;utf16[2*i+1]=n>>>8}
    variants.push(['u',utf16])
   }
   for(const [key,src] of variants){
    const pipe=new Blob([src]).stream().pipeThrough(new CompressionStream('deflate'));
    const z=new Uint8Array(await new Response(pipe).arrayBuffer());
    if(z.length<bytes.length){type=key;bytes=z}
   }
  }catch{}
 }
 return type+pack64(crypto.getRandomValues(new Uint8Array(9)))+check31(bytes)+bulk64(bytes)
}
let full31='',backup32='',photoState33='',photoMask33=0,photoTask33=Promise.resolve();
const linkLimit33=1500;
async function cardLink(lines,pack){
 if(lines.length>300)throw Error('limit');
 const base=(window.snowCopy?.site||location.origin+location.pathname)+'?w=';
 const mask=pack?.reduce((m,x,i)=>m|(x.image?1<<i:0),0)||0;
 photoState33='';
 backup32=await compact33(lines,pack);
 if(!mask&&base.length+backup32.length<=linkLimit33)return base+backup32;
 if(!mask)return '';
 const plain=pack.map(x=>({text:x.text,image:''}));
 const text=base+await compact33(lines,plain)+'&p='+mask.toString(36);
 if(text.length>linkLimit33)return '';
 photoState33='text';
 // The fragment is optional. The whole letter and the scene still open if WeChat drops it.
 if(text.length+81<=linkLimit33){
  try{
   const body=JSON.stringify(pack.map(x=>x.image));
   const tail=await seal32('',body);
   const link=text+'#i='+mask.toString(36)+'.'+tail;
   if(link.length<=linkLimit33){photoState33='attached';return link}
  }catch{}
 }
 return text
}
async function photos33(){
 const m=/^#i=([a-v0-9])\.([a-f0-9]{32})\.([\w-]{43})$/.exec(location.hash.split('&')[0]);
 if(!customPack)return;
 if(!m){photoMask33=-(parseInt(params25.get('p')||'0',36)||0);return}
 const pack=customPack;
 photoMask33=parseInt(m[1],36);
 try{
  const images=JSON.parse(await read32(m[2],un64(m[3])));
  if(pack!==customPack)return;
  if(!Array.isArray(images)||images.length!==5||!images.every(x=>x===''||validPic(x)))throw Error('bad photos');
  images.forEach((src,i)=>{pack[i].image=src;if(src&&pack[i].text==='这份礼物里有一张照片 ♡')pack[i].text=''});
  photoMask33=0
 }catch{if(pack!==customPack)return;photoMask33=-photoMask33}
 if(ticket.open&&currentCard>=0)showCard(currentCard)
}
const vault32='https://wishing-snow-gifts-1225.renren849.chatgpt.site/api/presents';
async function request32(path='',body){
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),body?5500:4000);
 try{
  const res=await fetch(vault32+path,{signal:controller.signal,credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',redirect:'error',
   ...(body?{method:'POST',body,headers:{'Content-Type':'application/octet-stream','X-Christmas-Gift':'1'}}:{})});
  if(!res.ok)throw Error('storage unavailable');
  return body?await res.text():new Uint8Array(await res.arrayBuffer())
 }finally{clearTimeout(timer)}
}
async function read32(id,secret){
 if(!/^[0-9a-f]{32}$/.test(id)||secret.length!==32)throw Error('missing key');
 const bytes=await request32('/'+id);
 const aes=await crypto.subtle.importKey('raw',secret,'AES-GCM',false,['decrypt']);
 const opened=await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes.slice(0,12)},aes,bytes.slice(12));
 return new TextDecoder().decode(opened)
}
async function seal32(base,token){
 const secret=crypto.getRandomValues(new Uint8Array(32)),iv=crypto.getRandomValues(new Uint8Array(12));
 const aes=await crypto.subtle.importKey('raw',secret,'AES-GCM',false,['encrypt']);
 const encoded=new TextEncoder().encode(token);
 if(encoded.length>2499972)throw Error('size');
 const data=await crypto.subtle.encrypt({name:'AES-GCM',iv},aes,encoded);
 const id=await request32('',new Blob([iv,data],{type:'application/octet-stream'}));
 if(await read32(id,secret)!==token)throw Error('verification');
 return id+'.'+pack64(secret)
}
/* fflate 0.8.2
MIT License

Copyright (c) 2023 Arjun Barrett

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.*/
(()=>{var h=Uint8Array,S=Uint16Array,gr=Int32Array,tr=new h([0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0,0,0,0]),er=new h([0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13,0,0]),yr=new h([16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15]),ir=function(r,n){for(var t=new S(31),o=0;o<31;++o)t[o]=n+=1<<r[o-1];for(var i=new gr(t[30]),o=1;o<30;++o)for(var c=t[o];c<t[o+1];++c)i[c]=c-t[o]<<5|o;return{b:t,r:i}},ar=ir(tr,2),or=ar.b,wr=ar.r;or[28]=258,wr[258]=28;var sr=ir(er,0),mr=sr.b,Ir=sr.r,Y=new S(32768);for(a=0;a<32768;++a)g=(a&43690)>>1|(a&21845)<<1,g=(g&52428)>>2|(g&13107)<<2,g=(g&61680)>>4|(g&3855)<<4,Y[a]=((g&65280)>>8|(g&255)<<8)>>1;var g,a,I=(function(r,n,t){for(var o=r.length,i=0,c=new S(n);i<o;++i)r[i]&&++c[r[i]-1];var y=new S(n);for(i=1;i<n;++i)y[i]=y[i-1]+c[i-1]<<1;var p;if(t){p=new S(1<<n);var z=15-n;for(i=0;i<o;++i)if(r[i])for(var U=i<<4|r[i],w=n-r[i],e=y[r[i]-1]++<<w,s=e|(1<<w)-1;e<=s;++e)p[Y[e]>>z]=U}else for(p=new S(o),i=0;i<o;++i)r[i]&&(p[i]=Y[y[r[i]-1]++]>>15-r[i]);return p}),Z=new h(288);for(a=0;a<144;++a)Z[a]=8;var a;for(a=144;a<256;++a)Z[a]=9;var a;for(a=256;a<280;++a)Z[a]=7;var a;for(a=280;a<288;++a)Z[a]=8;var a,fr=new h(32);for(a=0;a<32;++a)fr[a]=5;var a;var xr=I(Z,9,1);var zr=I(fr,5,1),k=function(r){for(var n=r[0],t=1;t<r.length;++t)r[t]>n&&(n=r[t]);return n},u=function(r,n,t){var o=n/8|0;return(r[o]|r[o+1]<<8)>>(n&7)&t},W=function(r,n){var t=n/8|0;return(r[t]|r[t+1]<<8|r[t+2]<<16)>>(n&7)},Ar=function(r){return(r+7)/8|0},Mr=function(r,n,t){return(n==null||n<0)&&(n=0),(t==null||t>r.length)&&(t=r.length),new h(r.subarray(n,t))};var Sr=["unexpected EOF","invalid block type","invalid length/literal","invalid distance","stream finished","no stream handler",,"no callback","invalid UTF-8 data","extra field too long","date not in range 1980-2099","filename too long","stream finishing","invalid zip data"],l=function(r,n,t){var o=new Error(n||Sr[r]);if(o.code=r,Error.captureStackTrace&&Error.captureStackTrace(o,l),!t)throw o;return o},Ur=function(r,n,t,o){var i=r.length,c=o?o.length:0;if(!i||n.f&&!n.l)return t||new h(0);var y=!t,p=y||n.i!=2,z=n.i;y&&(t=new h(i*3));var U=function(_){var rr=t.length;if(_>rr){var nr=new h(Math.max(rr*2,_));nr.set(t),t=nr}},w=n.f||0,e=n.p||0,s=n.b||0,x=n.l,B=n.d,F=n.m,D=n.n,G=i*8;do{if(!x){w=u(r,e,1);var O=u(r,e+1,3);if(e+=3,O)if(O==1)x=xr,B=zr,F=9,D=5;else if(O==2){var P=u(r,e,31)+257,j=u(r,e+10,15)+4,J=P+u(r,e+5,31)+1;e+=14;for(var T=new h(J),$=new h(19),f=0;f<j;++f)$[yr[f]]=u(r,e+f*3,7);e+=j*3;for(var K=k($),ur=(1<<K)-1,lr=I($,K,1),f=0;f<J;){var Q=lr[u(r,e,ur)];e+=Q&15;var v=Q>>4;if(v<16)T[f++]=v;else{var A=0,E=0;for(v==16?(E=3+u(r,e,3),e+=2,A=T[f-1]):v==17?(E=3+u(r,e,7),e+=3):v==18&&(E=11+u(r,e,127),e+=7);E--;)T[f++]=A}}var V=T.subarray(0,P),m=T.subarray(P);F=k(V),D=k(m),x=I(V,F,1),B=I(m,D,1)}else l(1);else{var v=Ar(e)+4,q=r[v-4]|r[v-3]<<8,L=v+q;if(L>i){z&&l(0);break}p&&U(s+q),t.set(r.subarray(v,L),s),n.b=s+=q,n.p=e=L*8,n.f=w;continue}if(e>G){z&&l(0);break}}p&&U(s+131072);for(var vr=(1<<F)-1,cr=(1<<D)-1,H=e;;H=e){var A=x[W(r,e)&vr],M=A>>4;if(e+=A&15,e>G){z&&l(0);break}if(A||l(2),M<256)t[s++]=M;else if(M==256){H=e,x=null;break}else{var X=M-254;if(M>264){var f=M-257,C=tr[f];X=u(r,e,(1<<C)-1)+or[f],e+=C}var N=B[W(r,e)&cr],R=N>>4;N||l(3),e+=N&15;var m=mr[R];if(R>3){var C=er[R];m+=W(r,e)&(1<<C)-1,e+=C}if(e>G){z&&l(0);break}p&&U(s+131072);var d=s+X;if(s<m){var b=c-m,pr=Math.min(m,d);for(b+s<0&&l(3);s<pr;++s)t[s]=o[b+s]}for(;s<d;++s)t[s]=t[s-m]}}n.l=x,n.p=H,n.b=s,n.f=w,x&&(w=1,n.m=F,n.d=B,n.n=D)}while(!w);return s!=t.length&&y?Mr(t,0,s):t.subarray(0,s)};var Fr=new h(0);var Dr=function(r,n){return((r[0]&15)!=8||r[0]>>4>7||(r[0]<<8|r[1])%31)&&l(6,"invalid zlib data"),(r[1]>>5&1)==+!n&&l(6,"invalid zlib data: "+(r[1]&32?"need":"unexpected")+" dictionary"),(r[1]>>3&4)+2};function hr(r,n){return Ur(r.subarray(Dr(r,n&&n.dictionary),-4),{i:2},n&&n.out,n&&n.dictionary)}var Tr=typeof TextDecoder<"u"&&new TextDecoder,Cr=0;try{Tr.decode(Fr,{stream:!0}),Cr=1}catch{}window.inflate31=hr;})();

function check31(bytes){
 let n=2166136261;for(let i=0;i<bytes.length;i++)n=Math.imul(n^bytes[i],16777619);
 return pack64(Uint8Array.of(n>>>24,n>>>16,n>>>8,n))
}
async function load31(token){
 if(token.length>3600000||!/^[azu][a-zA-Z0-9_-]{19,}$/.test(token))throw Error('incomplete card');
 let bytes=un64(token.slice(19));
 if(check31(bytes)!==token.slice(13,19))throw Error('damaged card');
 if(token[0]!=='a'&&!window.DecompressionStream){
  bytes=window.inflate31(bytes,{out:new Uint8Array(2800001)});
  if(bytes.length>2800000)throw Error('card too large')
 }else if(token[0]!=='a'){
  const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate')).getReader();
  const chunks=[];let length=0;
  for(;;){let {done,value}=await stream.read();if(done)break;
   if((length+=value.length)>2800000){stream.cancel();throw Error('card too large')}chunks.push(value)}
  bytes=await new Blob(chunks).arrayBuffer()
 }
 const [to,from,code,letter='',lines=[],images,version]=JSON.parse(new TextDecoder(token[0]==='u'?'utf-16le':'utf-8',{fatal:true}).decode(bytes));
 const cfg=code===''?'00100000005000':code;
 if(typeof cfg!=='string'||!/^\d{11}[0-5][0-2][0-4](?:\d{15})?$/.test(cfg))throw Error('invalid options');
 const opts=Array.from(cfg,Number);
 if(images!=null&&(!Array.isArray(images)||images.length!==5))throw Error('invalid gifts');
 const pack=images?.map((x,i)=>{
  if(typeof x==='string')return {text:x,image:''};
  if(!Array.isArray(x)||x.length!==2)throw Error('invalid gift');
  const ref=x[1];
  return {text:x[0],image:Number.isInteger(ref)&&ref>=0&&ref<i&&Array.isArray(images[ref])?images[ref][1]:ref}
 });
 // The original sender filled every unused slot, even on photo-only cards.
 if(pack&&version===undefined){
  const old=['愿你一抬头，就有星光。','第一场雪，想和你一起看。','今天也要暖暖的。','小小心愿都能实现。','明年的圣诞也一起过吧！'];
  pack.forEach((g,i)=>{if(g.text===old[i])g.text=''})
 }
 customPack=null;const parsed=unpack31([to,from,letter===''?blank().letter:letter,...opts.slice(0,10),[...(opts.length===14?defaultsTree():opts.slice(14)),opts[13]],opts[10],'',lines,pack,opts.slice(11,13)]);
 if(!parsed)throw Error('invalid card');
 direct=draft=parsed;if(!savedHere)wishes=cardWords.slice()
}
