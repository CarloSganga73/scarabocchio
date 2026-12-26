// client MQTT 3.1.1 minimo (solo QoS 0) per la TV: mqtt.min.js usa sintassi che molti browser delle TV non leggono.
// Offre a rete.js le stesse funzioni. Niente sintassi recente (?. ?? ??=)
(function(){
const enc=new TextEncoder(),dec=new TextDecoder();
const corto=n=>[n>>8,n&255],testo=s=>{const b=enc.encode(s);return corto(b.length).concat(Array.from(b))};
function pacchetto(tipo,corpo){const l=[];let n=corpo.length;do{let b=n%128;n=n/128|0;if(n)b|=128;l.push(b)}while(n);return new Uint8Array([tipo].concat(l,corpo))}
function connect(url,o){const ev={},id="tv"+Math.random().toString(36).slice(2,12);let ws,giro,visto=0,chiuso=false,buf=new Uint8Array(0);
 const emetti=(e,a,b)=>{if(ev[e])ev[e](a,b)},manda=(t,c)=>{if(ws&&ws.readyState===1)ws.send(pacchetto(t,c))};
 const c={connected:false,on(e,f){ev[e]=f},
  subscribe(canali){manda(0x82,canali.reduce((a,k)=>a.concat(testo(k),[0]),[0,1]))},
  publish(k,m,op){manda(op&&op.retain?0x31:0x30,testo(k).concat(Array.from(enc.encode(m))))},
  end(){chiuso=true;if(ws)ws.close()}};
 function leggi(){for(;;){if(buf.length<2)return;let n=0,m=1,i=1,b;do{if(i>=buf.length)return;b=buf[i++];n+=(b&127)*m;m*=128}while(b&128);
  if(buf.length<i+n)return;const tipo=buf[0]>>4,corpo=buf.slice(i,i+n);buf=buf.slice(i+n);
  if(tipo===2){if(corpo[1]===0){c.connected=true;emetti("connect")}else ws.close()}
  else if(tipo===3){const l=corpo[0]*256+corpo[1];emetti("message",dec.decode(corpo.slice(2,2+l)),dec.decode(corpo.slice(2+l)))}}}
 function apri(){buf=new Uint8Array(0);visto=Date.now();ws=new WebSocket(url,"mqtt");ws.binaryType="arraybuffer";
  ws.onopen=()=>{const w=o.will;manda(0x10,testo("MQTT").concat([4,w?6:2],corto(o.keepalive),testo(id),w?testo(w.topic).concat(testo(w.payload)):[]))};
  ws.onmessage=e=>{visto=Date.now();const n=new Uint8Array(e.data),u=new Uint8Array(buf.length+n.length);u.set(buf);u.set(n,buf.length);buf=u;leggi()};
  ws.onclose=()=>{clearInterval(giro);const era=c.connected;c.connected=false;if(era)emetti("offline");if(!chiuso)setTimeout(apri,o.reconnectPeriod)};
  // se il broker non risponde più al controllo periodico si ricomincia
  giro=setInterval(()=>{if(Date.now()-visto>o.keepalive*2000)ws.close();else manda(0xc0,[])},o.keepalive*500)}
 apri();return c}
window.mqtt={connect};
})();
