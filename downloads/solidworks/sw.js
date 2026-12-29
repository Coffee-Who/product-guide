/* 簡報檔案都是加密的；有授權連結才有金鑰，在這裡解密 */
const B=new URL('./',self.location).href;let key=null,map=null;const mem=new Map();let size=0;
const db=()=>new Promise((r,j)=>{const q=indexedDB.open('swview',1);q.onupgradeneeded=()=>q.result.createObjectStore('k');q.onsuccess=()=>r(q.result);q.onerror=()=>j(q.error)});
const get=async()=>{const d=await db();return new Promise(r=>{const q=d.transaction('k').objectStore('k').get('key');q.onsuccess=()=>r(q.result);q.onerror=()=>r(null)})};
const dec=async b=>crypto.subtle.decrypt({name:'AES-GCM',iv:new Uint8Array(b,0,12)},key,new Uint8Array(b,12));
async function ready(nav){if(!key||nav){const k=await get();if(!k)return false;if(nav)try{const s=await(await fetch(B+'keys.json',{cache:'no-store'})).json();if(!s[k.id])return false}catch(x){}key=k.key}
 if(!map||nav)try{const r=await fetch(B+'map.bin?t='+Date.now(),{cache:'no-store'});if(!r.ok)throw 0;const m=JSON.parse(new TextDecoder().decode(await dec(await r.arrayBuffer())));
  if(map)for(const k of [...mem.keys()])if(!m[k]||m[k][0]!==map[k][0]){size-=map[k][1];mem.delete(k)}map=m}catch(x){if(!map)throw x}return true}
self.addEventListener('install',()=>self.skipWaiting());self.addEventListener('activate',e=>e.waitUntil((async()=>{await self.clients.claim();for(const c of await self.clients.matchAll({type:'window'}))if(c.url.startsWith(B+'v/')&&c.frameType=='top-level')c.navigate(c.url).catch(()=>{})})()));
self.addEventListener('message',e=>{if(e.data=='reset'){key=map=null;mem.clear();size=0;e.ports[0]&&e.ports[0].postMessage(1)}});
const load=n=>{const m=map[n];let p=mem.get(n);if(p){mem.delete(n);mem.set(n,p);return p}
 p=fetch(B+'d/'+m[0]).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(dec);mem.set(n,p);size+=m[1];
 for(const k of mem.keys()){if(size<220e6||k===n)break;size-=map[k][1];mem.delete(k)}
 p.catch(()=>{if(mem.get(n)===p){mem.delete(n);size-=m[1]}});return p};
self.addEventListener('fetch',e=>{const u=e.request.url;if(!u.startsWith(B+'v/'))return;e.respondWith((async()=>{
 let ok=false;try{ok=await ready(e.request.mode=='navigate'&&e.request.destination=='document')}catch(x){key=map=null}
 if(!ok)return Response.redirect(B,302);
 const n=decodeURIComponent(new URL(u).pathname.slice(new URL(B).pathname.length+2))||'index.html',m=map[n];if(!m)return new Response('',{status:404});
 let b;try{b=await load(n)}catch(x){return new Response('',{status:502})}
 const H={'Content-Type':m[2]+(/^text|javascript/.test(m[2])?'; charset=utf-8':''),'Accept-Ranges':'bytes','Cache-Control':'no-store'},g=/bytes=(\d*)-(\d*)/.exec(e.request.headers.get('range')||'');
 if(g){let s=g[1]?+g[1]:b.byteLength-+g[2],t=g[1]&&g[2]?Math.min(+g[2],b.byteLength-1):b.byteLength-1;if(s>t)return new Response('',{status:416});return new Response(b.slice(s,t+1),{status:206,headers:{...H,'Content-Range':`bytes ${s}-${t}/${b.byteLength}`,'Content-Length':t-s+1}})}
 return new Response(b,{headers:{...H,'Content-Length':b.byteLength}})})())});
