/* Guia IOPI: funciona sem internet com a última versão aberta */
const C="guia-iopi-v53";
self.addEventListener("install",e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(["/","/manifest.webmanifest","/icons/icon-192.png","/apple-touch-icon.png"])).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{const r=e.request;if(r.method!=="GET")return;const u=new URL(r.url);
  if(u.origin!==location.origin){if(/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))e.respondWith(caches.open(C).then(c=>c.match(r).then(h=>h||fetch(r).then(n=>{c.put(r,n.clone());return n}))));return}
  if(r.mode==="navigate"){
    /* baixa a página inteira antes de entregar: no iPhone, entregar em pedaços enquanto grava no cache travava a página no meio */
    const rede=fetch(u.pathname,{cache:"no-store",credentials:"same-origin"}).then(n=>{if(!n.ok)throw 0;return n.text()}).then(t=>{
      const h={"Content-Type":"text/html; charset=utf-8"};caches.open(C).then(c=>c.put("/",new Response(t,{headers:h})));return new Response(t,{headers:h})});
    const guardada=()=>caches.match("/").then(h=>h||fetch(r));
    const prazo=new Promise(ok=>setTimeout(ok,8000)).then(()=>caches.match("/")).then(h=>h||rede);
    e.respondWith(Promise.race([rede.catch(guardada),prazo]));return}
  e.respondWith(caches.open(C).then(c=>c.match(r).then(h=>{const f=fetch(r).then(n=>{if(n.ok)c.put(r,n.clone());return n}).catch(()=>h);return h||f})));
});
