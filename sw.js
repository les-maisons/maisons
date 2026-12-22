// Garde l'appli ouvrable même avec une connexion faible.
// Les réservations, elles, viennent toujours de la base en ligne.
const CACHE='nos-maisons-694a5ab88e';
const FILES=['./','index.html','config.js','manifest.webmanifest','icons/icon-192.png','icons/icon-512.png','icons/apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'no-cache'})))))});
// Une nouvelle version attend ; elle prend la main quand la personne touche « Mettre à jour » sur le site.
self.addEventListener('message',e=>{if(e.data==='SKIP_WAITING')self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin)return;   // la base de données ne passe jamais par le cache
  e.respondWith(fetch(e.request,{cache:'no-cache'}).then(r=>{const c=r.clone();caches.open(CACHE).then(x=>x.put(e.request,c));return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match('index.html'))));
});
// Toucher une alerte « nouvelle réservation » ouvre (ou ramène) le site sur la bonne maison.
self.addEventListener('notificationclick',e=>{e.notification.close();const url=(e.notification.data&&e.notification.data.url)||'./';
  e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>{for(const c of l){if('focus' in c){c.navigate&&c.navigate(url);return c.focus()}}return clients.openWindow(url)}))});
// Push envoyé par l'Edge Function supabase/functions/notify-booking ({titre, texte, url, tag}).
self.addEventListener('push',e=>{let d={};try{d=e.data?e.data.json():{}}catch(x){d={texte:e.data&&e.data.text()}}
  e.waitUntil(self.registration.showNotification(d.titre||'Nos maisons de famille',{body:d.texte||'Du nouveau dans les réservations',icon:'icons/icon-192.png',lang:'fr',tag:d.tag||'maisons-news',data:{url:d.url||'./'}}))});
