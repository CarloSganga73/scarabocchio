// broker MQTT locale per le prove (solo 127.0.0.1). Come quello pubblico accetta 10 messaggi al secondo
// per ogni collegamento e butta gli altri in silenzio; qui li scrive in uscita, e le prove falliscono
const http=require('http'),ws=require('websocket-stream'),aedes=require('aedes')();
const visti=new WeakMap();
aedes.authorizePublish=(c,p,fatto)=>{if(c){const ora=Date.now(),l=(visti.get(c)||[]).filter(t=>ora-t<1000);visti.set(c,l);
 if(l.length>=10){console.log(p.topic);p.topic='perso'}else l.push(ora)}fatto(null)};
const s=http.createServer();ws.createServer({server:s},aedes.handle);s.listen(8888,'127.0.0.1');
