// Service worker de l'espace joueur : garde la page en cache pour l'ouvrir sans réseau.
// Les données (planning, réponses) passent par le serveur et sont gardées par la page elle-même.
var CACHE='btp-joueur-v7';
self.addEventListener('install',function(e){e.waitUntil(caches.open(CACHE).then(function(c){return c.addAll(['./joueur.html','./joueur.webmanifest','./icon-192.png','./icon-512.png','./favicon-32x32.png']).catch(function(){});}).then(function(){return self.skipWaiting();}));});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(n){return n!==CACHE;}).map(function(n){return caches.delete(n);}));}).then(function(){return self.clients.claim();}));});
self.addEventListener('fetch',function(e){
  var r=e.request;if(r.method!=='GET')return;var u=new URL(r.url);if(u.origin!==location.origin)return;
  e.respondWith(fetch(r).then(function(res){var cp=res.clone();caches.open(CACHE).then(function(c){c.put(r,cp);});return res;}).catch(function(){return caches.match(r).then(function(m){return m||caches.match('./joueur.html');});}));
});

// Alertes reçues même téléphone verrouillé / app fermée
self.addEventListener('push',function(e){var d={};try{d=e.data?e.data.json():{};}catch(x){d={t:'Basket Tagg Pro',m:e.data?e.data.text():''};}
  e.waitUntil(self.registration.showNotification(d.t||'Basket Tagg Pro',{body:d.m||'',icon:'icon-192.png',badge:'favicon-32x32.png',tag:d.tag||'btp',renotify:false,data:{url:d.url||'./joueur.html'}}));});
self.addEventListener('notificationclick',function(e){e.notification.close();var u=(e.notification.data&&e.notification.data.url)||'./joueur.html';
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(function(l){for(var i=0;i<l.length;i++){if('focus' in l[i])return l[i].focus();}return self.clients.openWindow(u);}));});
