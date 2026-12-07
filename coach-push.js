// Alertes du coach (même logiciel fermé) + pastille sur l'icône. Chargé par sw.js via importScripts('coach-push.js').
function badgeBump(){return caches.open('btp-coach-badge').then(function(c){return c.match('/__badge').then(function(r){return r?r.text():'0';}).then(function(x){var n=(parseInt(x)||0)+1;return c.put('/__badge',new Response(String(n))).then(function(){return n;});});});}
self.addEventListener('push',function(e){var d={};try{d=e.data?e.data.json():{};}catch(x){d={t:'Basket Tagg Pro',m:e.data?e.data.text():''};}
  e.waitUntil(Promise.all([self.registration.showNotification(d.t||'Basket Tagg Pro',{body:d.m||'',icon:new URL('icon-192.png',self.registration.scope).href,tag:d.tag||'cp',renotify:true,data:{url:d.url||'./'}}),
    badgeBump().then(function(n){try{if(self.navigator&&self.navigator.setAppBadge)return self.navigator.setAppBadge(n);}catch(x){}}).catch(function(){})]));});
self.addEventListener('message',function(e){if(e.data==='badge-reset'){e.waitUntil(caches.open('btp-coach-badge').then(function(c){return c.put('/__badge',new Response('0'));}).then(function(){try{if(self.navigator&&self.navigator.clearAppBadge)return self.navigator.clearAppBadge();}catch(x){}}).catch(function(){}));}});
self.addEventListener('notificationclick',function(e){e.notification.close();var u=self.registration.scope;
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(function(l){for(var i=0;i<l.length;i++){if('focus' in l[i])return l[i].focus();}return self.clients.openWindow(u);}));});
