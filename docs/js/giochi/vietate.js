// Parole vietate, con il buzzer dell'avversario su un altro telefono
import {S,save,render} from "../stato.js";
import {CARDS} from "../dati.js";
import {$,COL,btn,confetti,el,lock,name,ring} from "../ui.js";
import {buzz,melodia,swoosh,vittoria} from "../suoni.js";
import {collega,nuovaStanza} from "../rete.js";
function card(){let free=CARDS.map((c,i)=>i).filter(i=>!S.used.includes(i));if(!free.length){S.used=[];free=CARDS.map((c,i)=>i)}
 S.card=free[Math.random()*free.length|0];S.used.push(S.card)}
// dopo un BUZZ gli altri non valgono per 3 s (due avversari che premono di seguito),
// dopo ogni altro cambio di carta per 1 s (tocco in ritardo sulla carta di prima)
const PAUSA_BUZZ=3000,PAUSA_CARTA=1000;
const inPausa=()=>Math.max(0,(S.pausa||0)-Date.now());
function segna(d,suono){const ora=Date.now();if(S?.phase!=="tplay"||ora>=S.end||d<0&&inPausa())return;
 S.teams[S.turn].score+=d;S.delta+=d;S.pausa=Math.max(S.pausa||0,ora+(d<0?PAUSA_BUZZ:PAUSA_CARTA));suono();card();save();render()}
export function taboo(p){
 const sc=el("");sc.className="row";S.teams.forEach((t,i)=>{const d=el("");d.className="score"+(i===S.turn?" on":"");d.style.background=COL[i];const n=document.createElement("small");n.textContent=t.name;const v=document.createElement("b");v.textContent=t.score;d.append(n,v);sc.append(d)});p.append(sc);
 if(S.phase==="tready"){p.append(el(`<p>Tocca a ${name(S.turn)}. Si arriva a ${S.goal} punti.</p>`),
   el(`<p class="mut">Il telefono va a chi descrive. Un avversario guarda la carta e controlla le parole vietate. Niente gesti, suoni o parti delle parole.</p>`),
   btn("Via! "+S.secs+" s",()=>{S.phase="tplay";S.end=Date.now()+S.secs*1000;S.delta=0;S.pausa=0;card();lock();save();render()}));
 }else if(S.phase==="tplay"){
  const c=CARDS[S.card];ring(p,()=>{S.phase="tend";save();render()}).classList.add("small");
  const k=el(`<h2>${c[0]}</h2><ul>${c.slice(1).map(w=>`<li>${w}</li>`).join("")}</ul>`);k.className="tcard";p.append(k);
  const ok=btn("Indovinata +1",()=>segna(1,()=>melodia([[988,.08],[1319,.18]],"triangle")));ok.id="ok";const r=el("");r.className="row";
  const bz=btn("",()=>segna(-1,buzz),"buzz");let conta=false;
  r.append(btn("Passa",()=>segna(0,swoosh),"alt"));p.append(bz,ok,r);
  (function attesa(){const ms=inPausa();conta=ms>PAUSA_CARTA||conta&&ms>0;bz.disabled=ms>0;bz.textContent=conta?"🚨 "+Math.ceil(ms/1000):"🚨 BUZZ! −1";if(ms&&bz.isConnected)setTimeout(attesa,100)})();
 }else if(S.phase==="tend"){p.append(el(`<p class="big">${S.delta>0?"+":""}${S.delta}</p><p>Tempo scaduto per ${name(S.turn)}</p>`),
   btn("Avanti",()=>{S.turn=(S.turn+1)%S.teams.length;S.phase="tready";
    // si chiude solo a giro completo, con un primo posto unico
    const best=Math.max(...S.teams.map(t=>t.score)),top=S.teams.filter(t=>t.score===best);
    if(S.turn===0&&best>=S.goal&&top.length===1){S.turn=S.teams.indexOf(top[0]);S.phase="tover"}save();render()}));
 }else{p.append(el(`<p class="big">🏆</p><p class="big">Vittoria!</p><p>Ha vinto ${name(S.turn)}</p>`));setTimeout(()=>{confetti(220);vittoria()},50)}
}
let rete=null,room="",peer=false;
try{room=localStorage.getItem("scarRoom")||""}catch(e){}
export function riconnetti(){if(room)connect()}
function connect(){if(rete||!window.mqtt)return;
 if(!room){room=nuovaStanza();try{localStorage.setItem("scarRoom",room)}catch(e){}}
 rete=collega(room,["buzz","hello"],{connesso(){rete.dimentica("state");send()},messaggio(k,d){
  if(k==="hello"){peer=true;send();render();return}
  // vale solo per la carta in gioco: i doppi tocchi vengono ignorati
  if(S?.mode==="T"&&d?.id===S.card)segna(-1,buzz)}})}
// durate, non orari: gli orologi dei telefoni possono essere sbagliati
export function send(){const on=S?.mode==="T"&&S.phase==="tplay";
 rete?.invia("state",on?{on,id:S.card,c:CARDS[S.card],team:S.teams[S.turn].name,left:S.end-Date.now(),wait:inPausa()}:{on,team:S?.mode==="T"&&S.phase==="tready"?S.teams[S.turn].name:""})}
export function linkBox(){if(S?.mode!=="T"||S.phase!=="tready")return;const p=$("panel");
 if(!room||!rete){p.append(btn("📱 Collega il buzzer di un avversario",()=>{connect();render()},"alt"));return}
 const url=new URL("buzzer.html#"+room,location.href).href,q=qrcode(0,"M");q.addData(url);q.make();
 const d=el(`<p><b>${peer?"✅ Buzzer collegato":"Inquadra con l'altro telefono"}</b></p><div class="qr">${q.createSvgTag({scalable:true})}</div><p class="mut">Codice stanza: <b>${room}</b></p>`);p.append(d)}
