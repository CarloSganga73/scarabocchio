const C="scarabocchio-v21",F=["./","index.html","manifest.json","icon-192.png","icon-512.png","buzzer.html","gioca.html","tv.html","tv.css","mqtt.min.js","qr.js","style.css","avatar.css","fonts/lilita-400.woff2","fonts/fredoka-400.woff2","fonts/fredoka-700.woff2",
"js/main.js","js/stato.js","js/ui.js","js/suoni.js","js/rete.js","js/dati.js","js/parole.js","js/mazzo.js","js/scheda.js","js/telefoni.js","js/tabellone.js","js/avatar.js","js/reazioni.js","js/premi.js","js/gioca.js","js/tv.js","js/mqtt-mini.js","js/giochi/squadre.js","js/giochi/disegno.js","js/giochi/vietate.js","js/giochi/intruso.js","js/giochi/bomba.js","js/giochi/numeri.js","js/giochi/unico.js","js/persone.js","js/viste.js","js/indizi.js","js/istruzioni.js","js/versione.js"];
self.addEventListener("install",e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(f=>new Request(f,{cache:"reload"}))))));
// via le cache vecchie: senza rete si deve aprire l'ultima versione vista
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith("scarabocchio-")&&x!==C).map(x=>caches.delete(x))))));
// "no-cache" chiede sempre conferma al server: i moduli devono essere tutti della stessa versione
self.addEventListener("fetch",e=>e.respondWith(fetch(e.request,{cache:"no-cache"}).catch(()=>caches.match(e.request,{ignoreSearch:true}))));
