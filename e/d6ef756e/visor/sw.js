// Visor GPR (c) 2026 Wilson Zelada. Recibe los archivos que se comparten con la app (quedan en este equipo hasta que el visor los abre)
// y guarda la portada para poder abrirla sin internet. No guarda códigos ni datos: el visor cifrado lo guarda la portada.
const idb=(mode,fn)=>new Promise((ok,no)=>{const r=indexedDB.open('e-d6ef756e-visor',1);r.onupgradeneeded=()=>r.result.createObjectStore('k');r.onerror=()=>no(r.error);
  r.onsuccess=()=>{const q=fn(r.result.transaction('k',mode).objectStore('k'));q.onsuccess=()=>{ok(q.result);r.result.close()};q.onerror=()=>{no(q.error);r.result.close()}}});
const CA='e-d6ef756e-visor-portada',BA=['./','manifest.webmanifest','icono-192.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CA).then(c=>Promise.all(BA.map(u=>c.add(new Request(u,{cache:'reload'})).catch(()=>{})))))});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
async function recibir(q){let n=0;try{const f=(await q.formData()).getAll('archivos').filter(x=>typeof x=='object'&&x.size);
  if(f.length){const ya=await idb('readonly',s=>s.get('llegados')).catch(()=>null);await idb('readwrite',s=>s.put([...(ya||[]),...f.map(x=>({name:x.name,blob:x}))],'llegados'));n=f.length}}catch(e){console.error(e)}
  return Response.redirect(new URL('./?llego='+n,self.registration.scope).href,303)}
self.addEventListener('fetch',e=>{if(e.request.method=='POST'&&new URL(e.request.url).pathname.endsWith('/recibir'))return e.respondWith(recibir(e.request));
  if(e.request.method!='GET')return;const u=new URL(e.request.url),raiz=new URL(self.registration.scope);if(u.origin!=raiz.origin)return;const pag=e.request.mode=='navigate'&&(u.pathname==raiz.pathname||u.pathname==raiz.pathname+'index.html');
  if(!pag&&!BA.slice(1).some(b=>u.pathname==raiz.pathname+b))return;
  e.respondWith((async()=>{const c=await caches.open(CA),k=pag?raiz.href:raiz.origin+u.pathname;try{const r=await fetch(e.request,pag?{signal:AbortSignal.timeout(12000)}:{});if(r.ok){const p=c.put(k,r.clone());e.waitUntil(p.catch(()=>{}))}else if(r.status>=500)throw 0;return r}catch(x){const g=await c.match(k);if(g)return g;throw x}})())});
