// v2 : même mode d'envoi que l'espace joueur (qui fonctionne sur iPhone) + activation immédiate de cette version du worker.
self.addEventListener('install',function(){self.skipWaiting();});
self.addEventListener('activate',function(e){e.waitUntil(self.clients.claim());});
// v2 (tag unique par alerte)
// Alertes du coach (même logiciel fermé) + pastille sur l'icône. Chargé par sw.js via importScripts('coach-push.js').
function badgeBump(){return caches.open('btp-coach-badge').then(function(c){return c.match('/__badge').then(function(r){return r?r.text():'0';}).then(function(x){var n=(parseInt(x)||0)+1;return c.put('/__badge',new Response(String(n))).then(function(){return n;});});});}
self.addEventListener('push',function(e){var d={};try{d=e.data?e.data.json():{};}catch(x){d={t:'Basket Tagg Pro',m:e.data?e.data.text():''};}
  var t=d.t||'Basket Tagg Pro',tag=(d.tag||'cp')+'-'+Date.now();
  var lg=function(r){return caches.open('btp-coach-badge').then(function(c){return c.put('/__last',new Response(JSON.stringify({t:Date.now(),r:r,m:d.m||''})));}).catch(function(){});};
  var show=self.registration.showNotification(t,{body:d.m||'',icon:'icon-192.png',tag:tag,data:{url:d.url||'./'}}).then(function(){return lg('affichée');}).catch(function(x){return self.registration.showNotification(t,{body:d.m||''}).then(function(){return lg('affichée (version simple) après erreur : '+x);}).catch(function(y){return lg('REFUSÉE : '+y);});});
  e.waitUntil(show.then(function(){return badgeBump().then(function(n){try{if(self.navigator&&self.navigator.setAppBadge)return self.navigator.setAppBadge(n);}catch(x){}}).catch(function(){});}));});
self.addEventListener('message',function(e){if(e.data==='cp-ver'){try{e.source.postMessage({cpVer:'v4'});}catch(x){}return;}if(e.data==='badge-reset'){e.waitUntil(caches.open('btp-coach-badge').then(function(c){return c.put('/__badge',new Response('0'));}).then(function(){try{if(self.navigator&&self.navigator.clearAppBadge)return self.navigator.clearAppBadge();}catch(x){}}).catch(function(){}));}});
self.addEventListener('notificationclick',function(e){e.notification.close();var u=self.registration.scope;
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(function(l){for(var i=0;i<l.length;i++){if('focus' in l[i])return l[i].focus();}return self.clients.openWindow(u);}));});
