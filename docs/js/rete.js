// collegamento tra telefoni tramite un broker MQTT pubblico. Sul broker non resta nulla: chi si collega chiede lo stato
const BROKER=window.BROKER||"wss://broker.emqx.io:8084/mqtt";
const A="ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
export const nuovaStanza=()=>Array.from(crypto.getRandomValues(new Uint8Array(6)),x=>A[x%A.length]).join("");
// canali: quelli da ascoltare. I messaggi illeggibili vengono ignorati
export function collega(stanza,canali,{connesso,perso,messaggio}){
 const base="scarabocchio-gioco/"+stanza+"/",mq=window.mqtt.connect(BROKER,{reconnectPeriod:2000});
 mq.on("connect",()=>{mq.subscribe(canali.map(k=>base+k));connesso?.()});
 mq.on("offline",()=>perso?.());
 mq.on("message",(t,m)=>{let d;try{d=JSON.parse(m)}catch(e){return}messaggio(t.slice(base.length),d)});
 return{invia(k,d){if(mq.connected)mq.publish(base+k,JSON.stringify(d))},
  // toglie dal broker il messaggio conservato: fino alla v11 lo stato restava lì
  dimentica(k){if(mq.connected)mq.publish(base+k,"",{retain:true})}}}
