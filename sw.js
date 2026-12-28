/* One-Rank opens without internet on a computer that has opened it before.
   Online: always the newest page. Offline, very slow, or a Wi-Fi sign-in page: the last good page. */
const HOME=self.registration.scope,db=()=>new Promise((r,j)=>{const q=indexedDB.open('one-rank-page',1);q.onupgradeneeded=()=>q.result.createObjectStore('p');q.onsuccess=()=>r(q.result);q.onerror=()=>j(q.error)});
const io=async v=>{const d=await db();return new Promise((r,j)=>{const t=d.transaction('p',v?'readwrite':'readonly'),s=t.objectStore('p'),q=v?s.put(v,'page'):s.get('page');t.oncomplete=()=>{d.close();r(q.result)};t.onerror=t.onabort=()=>{d.close();j(t.error)}})};
const net=async()=>{const r=await fetch(HOME,{cache:'no-cache'});if(!r.ok)throw new Error('offline');const t=await r.text();if(!t.includes('<title>One-Rank</title>')||!t.trimEnd().endsWith('</html>'))throw new Error('not One-Rank');await io(t).catch(()=>{});return t};
const page=t=>new Response(t,{headers:{'Content-Type':'text/html; charset=utf-8'}});
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(net().catch(()=>{}))});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url),p=u.origin+u.pathname;if(e.request.mode!=='navigate'||(p!==HOME&&p!==HOME+'index.html'))return;
 e.respondWith((async()=>{const old=await io().catch(()=>null),n=net();if(!old)return n.then(page,()=>fetch(e.request));e.waitUntil(n.catch(()=>{}));try{return page(await Promise.race([n,new Promise((_,j)=>setTimeout(()=>j(new Error('slow')),6000))]))}catch{return page(old)}})())});
