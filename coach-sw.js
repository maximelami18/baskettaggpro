// Service worker du coach : reçoit les alertes (même logiciel fermé) et gère la pastille sur l'icône.
self.addEventListener('install',function(){self.skipWaiting();});
self.addEventListener('activate',function(e){e.waitUntil(self.clients.claim());});
function badgeBump(){return caches.open('btp-coach-badge').then(function(c){return c.match('/__badge').then(function(r){return r?r.text():'0';}).then(function(x){var n=(parseInt(x)||0)+1;return c.put('/__badge',new Response(String(n))).then(function(){return n;});});});}
self.addEventListener('push',function(e){var d={};try{d=e.data?e.data.json():{};}catch(x){d={t:'Basket Tagg Pro',m:e.data?e.data.text():''};}
  e.waitUntil(Promise.all([self.registration.showNotification(d.t||'Basket Tagg Pro',{body:d.m||'',icon:new URL('icon-192.png',self.location.href).href,tag:d.tag||'cp',renotify:true,data:{url:d.url||'./'}}),
    badgeBump().then(function(n){try{if(self.navigator&&self.navigator.setAppBadge)return self.navigator.setAppBadge(n);}catch(x){}}).catch(function(){})]));});
self.addEventListener('message',function(e){if(e.data==='badge-reset'){e.waitUntil(caches.open('btp-coach-badge').then(function(c){return c.put('/__badge',new Response('0'));}).then(function(){try{if(self.navigator&&self.navigator.clearAppBadge)return self.navigator.clearAppBadge();}catch(x){}}).catch(function(){}));}});
self.addEventListener('notificationclick',function(e){e.notification.close();var u=new URL('./',self.location.href).href;
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(function(l){for(var i=0;i<l.length;i++){if('focus' in l[i])return l[i].focus();}return self.clients.openWindow(u);}));});
