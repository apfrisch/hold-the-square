// lets the game start without a connection. A new version always wins: the net is asked first, the copy is only for when it does not answer.
const KEEP='hold-the-square-1',MAPS='hold-the-square-maps',MOST=500;
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(KEEP).then(c=>c.addAll(['./','manifest.webmanifest','icon-192.png']).catch(()=>{})))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(L=>Promise.all(L.filter(k=>k!=KEEP&&k!=MAPS).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
async function fresh(r,key){const c=await caches.open(KEEP);try{const a=await Promise.race([fetch(r),new Promise((_,no)=>setTimeout(()=>no(0),6000))]);if(a.ok)c.put(key||r,a.clone());return a}catch(e){const old=await c.match(key||r,{ignoreSearch:true});if(old)return old;return fetch(r)}}
// a piece of the street map that was seen once is kept, so that your own street works in a tunnel
async function seen(r){const c=await caches.open(MAPS),old=await c.match(r);if(old)return old;const a=await fetch(r);if(a.ok&&a.status==200){c.put(r,a.clone());c.keys().then(K=>{for(const k of K.slice(0,Math.max(0,K.length-MOST)))c.delete(k)})}return a}
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!='GET'||r.headers.has('range'))return;if(r.mode=='navigate')return e.respondWith(fresh(r,'./'));if(u.origin==location.origin)return e.respondWith(fresh(r));if(u.hostname=='tiles.openfreemap.org'&&/\.pbf$/.test(u.pathname))e.respondWith(seen(r))});
