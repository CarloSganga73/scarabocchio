// collegamento tra telefoni tramite un broker MQTT pubblico. Sul broker non resta nulla: chi si collega chiede lo stato.
// Lo usa anche la TV: niente sintassi recente (?. ?? ??=)
const BROKER=window.BROKER||"wss://broker.emqx.io:8084/mqtt",BASE="scarabocchio-gioco/";
// il broker pubblico accetta 10 messaggi al secondo da ogni telefono e butta gli altri senza dirlo
// (misurato il 26/12/2026): se ne mandano meno, gli altri aspettano in coda
const MASSIMO=8,FINESTRA=1100;
const A="ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
export const codice=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),x=>A[x%A.length]).join("");
export const nuovaStanza=()=>codice(6);
// canali: quelli da ascoltare. addio: lo manda il broker agli altri se questo telefono sparisce.
// I messaggi illeggibili vengono ignorati
export function collega(stanza,canali,{connesso,perso,messaggio,addio}){
 const base=BASE+stanza+"/",opzioni={reconnectPeriod:2000,keepalive:15};
 let coda=[],inviati=[],timer=null;
 function svuota(){timer=null;if(!mq.connected){coda=[];return}
  const ora=Date.now();inviati=inviati.filter(t=>t<=ora&&ora-t<FINESTRA);
  while(coda.length&&inviati.length<MASSIMO){const x=coda.shift(),d=x.d;inviati.push(ora);
   // i tempi sono durate: si toglie quello passato in coda
   if(d&&ora>x.ora){if(d.left)d.left=Math.max(0,d.left-(ora-x.ora));if(d.wait)d.wait=Math.max(0,d.wait-(ora-x.ora))}
   mq.publish(x.t,d===""?"":JSON.stringify(d),{retain:x.retain})}
  if(coda.length)timer=setTimeout(svuota,FINESTRA-(ora-inviati[0])+5)}
 // sostituisci: di una vista conta solo l'ultima, quella ancora in coda si butta
 function metti(t,d,sostituisci,retain){if(!mq.connected)return;const x={t,d,ora:Date.now(),retain:retain===true},i=sostituisci?coda.findIndex(c=>c.t===t):-1;
  if(i>=0)coda[i]=x;else coda.push(x);if(!timer)svuota()}
 if(addio)opzioni.will={topic:base+"via",payload:JSON.stringify(addio),qos:0,retain:false};
 const mq=window.mqtt.connect(BROKER,opzioni);
 mq.on("connect",()=>{mq.subscribe(canali.map(k=>base+k));if(connesso)connesso()});
 mq.on("offline",()=>{if(perso)perso()});
 mq.on("message",(t,m)=>{let d;try{d=JSON.parse(m)}catch(e){return}messaggio(t.slice(base.length),d)});
 return{invia(k,d){metti(base+k,d)},
  aggiorna(k,d){metti(base+k,d,true)},
  // a un'altra stanza, per esempio quella in cui aspetta una TV
  inviaA(altra,k,d){metti(BASE+altra+"/"+k,d)},
  // toglie dal broker il messaggio conservato: fino alla v11 lo stato restava lì
  dimentica(k){metti(base+k,"",false,true)},
  chiudi(){clearTimeout(timer);mq.end(true)}}}
