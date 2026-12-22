/* Hormigon Lab: guarda o app no aparelho para abrir rápido e sem internet. Versão 2026.12.21-12 */
const CACHE='hormigon-lab-2026.12.21-12';
try{self.window=self;importScripts('config.js')}catch(e){}
const ARQS=['./','index.html','manifest.webmanifest','config.js','icons/icon-192.png','icons/icon-512.png','icons/apple-touch-icon.png','icons/favicon-48.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ARQS)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE&&k!=='hl-tok').map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET')return;
  if(u.origin===location.origin){ // app: tenta a versão nova; sem internet, usa a guardada
    e.respondWith(fetch(e.request).then(r=>{const c=r.clone();caches.open(CACHE).then(x=>x.put(e.request,c));return r}).catch(()=>caches.match(e.request).then(r=>r||caches.match('index.html'))));return}
  if(/fonts\.(googleapis|gstatic)\.com|cdn\.jsdelivr\.net/.test(u.host)){ // fontes e leitor de PDF: guarda depois da 1ª vez
    e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(x=>{const c=x.clone();caches.open(CACHE).then(k=>k.put(e.request,c));return x})))}});

/* notificações: o servidor manda só um "toque"; aqui buscamos o comunicado para mostrar o texto */
self.addEventListener('push',e=>{e.waitUntil((async()=>{let titulo='Hormigon Lab',corpo='Novo comunicado. Toque para ver.';
  try{const c=await caches.open('hl-tok'),r=await c.match('tok'),tok=r?await r.text():'';
    if(tok&&self.HL_API){const x=await fetch(self.HL_API,{method:'POST',headers:{'Content-Type':'text/plain'},body:JSON.stringify({fn:'comunicados',args:[tok]})}).then(r=>r.json());
      const l=x&&x.ok&&x.r&&x.r.naoLidos||[];const u=l[l.length-1];if(u){titulo=u.titulo||'Comunicado';corpo=(u.texto||'').slice(0,180)+(u.de?' — '+u.de:'')}}}catch(err){}
  const cs=await self.clients.matchAll({type:'window',includeUncontrolled:true});cs.forEach(c=>c.postMessage('comunicado'));
  await self.registration.showNotification(titulo,{body:corpo,icon:'icons/icon-192.png',badge:'icons/icon-48.png',tag:'comunicado',renotify:true,data:{url:'./'}})})())});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(cs=>{for(const c of cs){if('focus' in c)return c.focus()}return self.clients.openWindow('./')}))});
