// Service worker: English 11 · Unit 4 (offline support)
// To push updated lessons to devices that saved them, change the version in CACHE here and in the pages.
var CACHE='g11-english-u4-v1';
self.addEventListener('install',function(e){self.skipWaiting()});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(ks){
  return Promise.all(ks.filter(function(k){return k.indexOf('g11-english-u4-')===0&&k!==CACHE}).map(function(k){return caches.delete(k)}))
}).then(function(){return self.clients.claim()}))});
self.addEventListener('fetch',function(e){
  var r=e.request; if(r.method!=='GET')return;
  var u=new URL(r.url);
  if(u.origin===location.origin){
    // network first (gets your latest edits), fall back to the saved copy when offline
    e.respondWith(fetch(r).then(function(res){
      if(res.ok){var cp=res.clone();caches.open(CACHE).then(function(c){return c.match(r,{ignoreSearch:true}).then(function(m){if(m)c.put(r,cp)})})}
      return res;
    }).catch(function(){return caches.match(r,{ignoreSearch:true}).then(function(m){return m||caches.match('index.html')})}));
  } else if(/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)){
    e.respondWith(caches.match(r).then(function(m){return m||fetch(r)}));
  }
});
