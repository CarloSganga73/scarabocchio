const C="scarabocchio-v10",F=["./","index.html","manifest.json","icon-192.png","icon-512.png","buzzer.html","mqtt.min.js","qr.js","style.css","app.js","fonts/lilita-400.woff2","fonts/fredoka-400.woff2","fonts/fredoka-700.woff2"];
self.addEventListener("install",e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F))));
self.addEventListener("fetch",e=>e.respondWith(fetch(e.request).catch(()=>caches.match(e.request,{ignoreSearch:true}))));
