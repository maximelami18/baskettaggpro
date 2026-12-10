// Service worker de l'espace joueur : garde la page en cache pour l'ouvrir sans réseau.
// Les données (planning, réponses) passent par le serveur et sont gardées par la page elle-même.
var CACHE='btp-joueur-v24';
self.addEventListener('install',function(e){e.waitUntil(caches.open(CACHE).then(function(c){return c.addAll(['./joueur.html','./joueur.webmanifest','./icon-192.png','./icon-512.png','./favicon-32x32.png']).catch(function(){});}).then(function(){return self.skipWaiting();}));});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(n){return n!==CACHE;}).map(function(n){return caches.delete(n);}));}).then(function(){return self.clients.claim();}));});
self.addEventListener('fetch',function(e){
  var r=e.request;if(r.method!=='GET')return;var u=new URL(r.url);if(u.origin!==location.origin)return;
  e.respondWith(fetch(r).then(function(res){var cp=res.clone();caches.open(CACHE).then(function(c){c.put(r,cp);});return res;}).catch(function(){return caches.match(r).then(function(m){return m||caches.match('./joueur.html');});}));
});

// Alertes reçues même téléphone verrouillé / app fermée
self.addEventListener('push',function(e){var d={};try{d=e.data?e.data.json():{};}catch(x){d={t:'Basket Tagg Pro',m:e.data?e.data.text():''};}
  e.waitUntil(Promise.all([self.registration.showNotification(d.t||'Basket Tagg Pro',{body:d.m||'',icon:'icon-192.png',badge:'favicon-32x32.png',tag:d.tag||'btp',renotify:false,data:{url:d.url||'./joueur.html'}}),
    badgeBump().then(function(n){try{if(self.navigator&&self.navigator.setAppBadge)return self.navigator.setAppBadge(n);}catch(x){}}).catch(function(){})]));});
// Pastille sur l'icône : +1 à chaque alerte, remise à zéro dès que l'app est ouverte ou quittée
function badgeBump(){return caches.open('btp-badge').then(function(c){return c.match('/__badge').then(function(r){return r?r.text():'0';}).then(function(x){var n=(parseInt(x)||0)+1;return c.put('/__badge',new Response(String(n))).then(function(){return n;});});});}
self.addEventListener('message',function(e){if(e.data==='badge-reset'){e.waitUntil(caches.open('btp-badge').then(function(c){return c.put('/__badge',new Response('0'));}).then(function(){try{if(self.navigator&&self.navigator.clearAppBadge)return self.navigator.clearAppBadge();}catch(x){}}).catch(function(){}));}});
self.addEventListener('notificationclick',function(e){e.notification.close();var u=(e.notification.data&&e.notification.data.url)||'./joueur.html';
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(function(l){for(var i=0;i<l.length;i++){if('focus' in l[i])return l[i].focus();}return self.clients.openWindow(u);}));});
