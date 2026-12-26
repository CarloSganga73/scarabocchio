// collegamento tra telefoni tramite un broker MQTT pubblico. Sul broker non resta nulla: chi si collega chiede lo stato.
// Lo usa anche la TV: niente sintassi recente (?. ?? ??=)
const BROKER=window.BROKER||"wss://broker.emqx.io:8084/mqtt",BASE="scarabocchio-gioco/";
const A="ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
export const codice=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),x=>A[x%A.length]).join("");
export const nuovaStanza=()=>codice(6);
// canali: quelli da ascoltare. addio: lo manda il broker agli altri se questo telefono sparisce.
// I messaggi illeggibili vengono ignorati
export function collega(stanza,canali,{connesso,perso,messaggio,addio}){
 const base=BASE+stanza+"/",opzioni={reconnectPeriod:2000,keepalive:15};
 if(addio)opzioni.will={topic:base+"via",payload:JSON.stringify(addio),qos:0,retain:false};
 const mq=window.mqtt.connect(BROKER,opzioni);
 mq.on("connect",()=>{mq.subscribe(canali.map(k=>base+k));if(connesso)connesso()});
 mq.on("offline",()=>{if(perso)perso()});
 mq.on("message",(t,m)=>{let d;try{d=JSON.parse(m)}catch(e){return}messaggio(t.slice(base.length),d)});
 return{invia(k,d){if(mq.connected)mq.publish(base+k,JSON.stringify(d))},
  // a un'altra stanza, per esempio quella in cui aspetta una TV
  inviaA(altra,k,d){if(mq.connected)mq.publish(BASE+altra+"/"+k,JSON.stringify(d))},
  // toglie dal broker il messaggio conservato: fino alla v11 lo stato restava lì
  dimentica(k){if(mq.connected)mq.publish(base+k,"",{retain:true})},
  chiudi(){mq.end(true)}}}
