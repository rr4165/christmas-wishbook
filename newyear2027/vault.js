const vault32='https://wishing-snow-gifts-1225.renren849.chatgpt.site/api/presents';
async function request32(path='',body){
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),body?24000:15000);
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
 const id=(await request32('',new Blob([iv,data],{type:'application/octet-stream'}))).trim();
 if(await read32(id,secret)!==token)throw Error('verification');
 return id+'.'+pack64(secret)
}
