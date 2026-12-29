// Parole vietate. Con i telefoni: chi descrive ha la carta, gli avversari la carta e il BUZZ, i compagni solo il tempo
import {S,occupato,save,render,setOccupato} from "../stato.js";
import {CARDS} from "../parole.js";
import {pesca} from "../mazzo.js";
import {lente,tavolo} from "../scheda.js";
import {andatura,avanza,tabellone} from "../tabellone.js";
import {avatar} from "../avatar.js";
import {$,COL,avatarDi,btn,confetti,el,esc,lock,name,ring} from "../ui.js";
import {SUONI_BUZZ,buzz,buzzACaso,melodia,salto,swoosh,vittoria} from "../suoni.js";
import {invia,registra,squadraQui,telefono,telefoniDi} from "../telefoni.js";
import {conta as segno,elencoPremi,premi} from "../premi.js";
const TITOLI=CARDS.map(c=>c[0]);
function card(){S.card=TITOLI.indexOf(pesca("carte",TITOLI))}
// tabellone: un punto, una casella. Le pedine si muovono a fine turno; sotto zero si resta al via
const fine=()=>Math.min(29,S.goal),casella=i=>Math.max(0,Math.min(fine(),S.teams[i].score));
export const boardT=()=>tabellone($("board"),S.teams.map(t=>Math.min(fine(),t.pos||0)),S.turn,S.teams.map((_,i)=>avatarDi(i)),null,fine());
async function avanti(){if(S.phase!=="tend"||occupato)return;const i=S.turn,t=S.teams[i],da=t.pos||0,a=casella(i),c=t.c??={};
 c.raffica=Math.max(c.raffica||0,S.delta);S.turn=(S.turn+1)%S.teams.length;S.phase="tready";S.chi=null;S.ultima=null;
 // si chiude solo a giro completo, con un primo posto unico
 const best=Math.max(...S.teams.map(t=>t.score)),top=S.teams.filter(t=>t.score===best);
 if(S.turn===0&&best>=S.goal&&top.length===1){S.turn=S.teams.indexOf(top[0]);S.phase="tover"}
 t.pos=a;
 // tutto salvato prima di muovere: se la pagina si chiude non si perde nulla
 if(a!==da){S.tiro={n:(S.tiro?.n||0)+1,i,v:0,da,a,stile:andatura(S.tiro?.stile)};save();
  setOccupato(true);$("reset").disabled=true;document.querySelectorAll("#panel button").forEach(b=>b.disabled=true);$("wrap").scrollIntoView({block:"nearest"});invia();
  await avanza(null,i,da,a,0,{salto},S.tiro.stile);setOccupato(false);$("reset").disabled=false}
 save();render()}
const resta=()=>Math.max(0,S.end-Date.now());
// il telefono di chi descrive, se è ancora collegato e in quella squadra
const descrive=()=>{const t=telefono(S.chi);return t&&t.sq===S.turn?t:null};
function via(){if(S.phase!=="tready")return;S.phase="tplay";S.end=Date.now()+S.secs*1000;S.delta=0;S.pausa=0;S.ultima=null;S.mostra=false;card();lock();save();render()}
// dopo un BUZZ gli altri non valgono per 3 s (due avversari che premono di seguito),
// dopo ogni altro cambio di carta per 1 s (tocco in ritardo sulla carta di prima)
const PAUSA_BUZZ=3000,PAUSA_CARTA=1000;
const inPausa=()=>Math.max(0,(S.pausa||0)-Date.now());
// dito: il telefono che ha premuto il BUZZ, per i premi
function segna(d,suono,dito){if(S.phase!=="tplay"||!resta()||d<0&&inPausa())return;
 // ultimo punto dato: è quello che si può contestare
 if(d)S.ultima={card:S.card,d,dito:dito?.id};
 if(d<=0)segno(S.turn,d?"buzz":"passa");
 if(dito){S.dita??={};S.dita[dito.id]={nome:dito.nome,sq:dito.sq,n:(S.dita[dito.id]?.n||0)+1}}
 S.teams[S.turn].score+=d;S.delta+=d;S.pausa=Math.max(S.pausa||0,Date.now()+(d<0?PAUSA_BUZZ:PAUSA_CARTA));suono();card();save();render()}
const giusta=()=>segna(1,()=>melodia([[988,.08],[1319,.18]],"triangle")),salta=()=>segna(0,swoosh),
 // k: suono scelto dal telefono che ha premuto, così tutti fanno lo stesso
 errore=(k,dito)=>segna(-1,()=>{S.buzz=Number.isInteger(k)&&k>=0&&k<SUONI_BUZZ?k:buzzACaso(S.buzz);buzz(S.buzz)},dito);
// la contestazione ferma il tempo e copre la carta in gioco; ogni punto si contesta una volta sola
const contestabile=()=>!!S.ultima&&(S.phase==="tend"||S.phase==="tplay"&&resta()>0);
function contesta(){if(!contestabile())return;S.resta=S.phase==="tplay"?resta():0;S.attesa=inPausa();segno(S.turn,"contese");S.phase="tstop";swoosh();save();render()}
function risolvi(annulla){if(S.phase!=="tstop")return;
 if(annulla){S.teams[S.turn].score-=S.ultima.d;S.delta-=S.ultima.d;
  if(S.ultima.d<0){segno(S.turn,"buzz",-1);const x=S.dita?.[S.ultima.dito];if(x)x.n--}}
 S.ultima=null;if(S.resta>0){S.end=Date.now()+S.resta;S.pausa=Date.now()+S.attesa;S.phase="tplay"}else S.phase="tend";save();render()}
const punto=d=>d>0?"+"+d:"−"+-d;
// grande: con il pulsante per ingrandirla
const carta=(c,grande)=>{const k=el(`<h2>${c[0]}</h2><ul>${c.slice(1).map(w=>`<li>${w}</li>`).join("")}</ul>`);k.className="tcard";if(grande)k.append(lente());return k};
const tastoContesta=()=>btn("✋ Contesta l'ultimo punto ("+punto(S.ultima.d)+")",contesta,"alt");
function tastoBuzz(){const qui=squadraQui(),bz=btn("",()=>errore(undefined,qui!==null&&qui!==S.turn?{id:"qui",nome:"Telefono principale",sq:qui}:null),"buzz");let conta=false;
 // la prima volta il pulsante non è ancora nella pagina
 (function attesa(prima){if(!prima&&!bz.isConnected)return;const ms=inPausa();conta=ms>PAUSA_CARTA||conta&&ms>0;bz.disabled=ms>0;bz.textContent=conta?"🚨 "+Math.ceil(ms/1000):"🚨 BUZZ! −1";if(ms)setTimeout(attesa,100)})(true);return bz}
export function taboo(p){
 const sc=el("");sc.className="row";S.teams.forEach((t,i)=>{const d=el("");d.className="score"+(i===S.turn?" on":"");d.style.background=COL[i];const n=document.createElement("small");n.innerHTML=avatar(avatarDi(i));n.append(t.name);const v=document.createElement("b");v.textContent=t.score;d.append(n,v);sc.append(d)});p.append(sc);
 const chi=descrive(),qui=squadraQui();
 if(S.phase==="tready"){
  // con una squadra scelta, chi descrive può avere il suo telefono
  const suo=!chi&&qui!==null&&telefoniDi(S.turn).length>0,altri=suo&&qui!==S.turn;
  p.append(el(`<p>Tocca a ${name(S.turn)}. Si arriva a ${S.goal} punti.</p>`),
   el(chi?`<p>✅ Descrive <b>${esc(chi.nome)}</b>, con la carta sul suo telefono.</p>`:suo?`<p>${altri?"Chi descrive tocca «Descrivo io» sul suo telefono.":"Descrivi tu? Tocca «Via!». Se descrive un compagno, tocca «Descrivo io» sul suo telefono."}</p>`:`<p class="mut">Il telefono va a chi descrive. Un avversario guarda la carta e controlla le parole vietate. Niente gesti, suoni o parti delle parole.</p>`),
   altri?btn("Passo questo telefono a chi descrive",via,"alt"):btn("Via! "+S.secs+" s",via));
 }else if(S.phase==="tplay"){
  const tv=tavolo();p.append(tv);p=tv;ring(p,()=>{S.phase="tend";save();render()}).classList.add("small");
  // se gli avversari non hanno altri telefoni controllano da qui: la carta si vede subito
  const controllanoAltrove=S.teams.some((_,i)=>i!==S.turn&&telefoniDi(i).length);
  // se il principale gioca con una squadra e descrive un altro telefono, qui si vede quello che vedono i compagni
  if(chi&&qui!==null&&!S.mostra){
   if(qui===S.turn){p.append(el(`<p>Descrive <b>${esc(chi.nome)}</b>. Indovinate!</p>`));
    if(!controllanoAltrove)p.append(el('<p class="mut">Gli avversari non hanno un telefono per controllare.</p>'),btn("Passo questo telefono agli avversari",()=>{S.mostra=true;save();render()},"alt"))}
   else p.append(carta(CARDS[S.card],true),tastoBuzz());
   if(S.ultima)p.append(tastoContesta());return}
  if(chi&&controllanoAltrove&&!S.mostra)p.append(el(`<p>La carta è sul telefono di <b>${esc(chi.nome)}</b></p>`),btn("Mostra la carta qui",()=>{S.mostra=true;save();render()},"alt"));
  else p.append(carta(CARDS[S.card],true));
  const ok=btn("Indovinata +1",giusta);ok.id="ok";const r=el("");r.className="row";
  r.append(ok,btn("Passa",salta,"alt"));p.append(tastoBuzz(),r);if(S.ultima)p.append(tastoContesta());
 }else if(S.phase==="tstop"){
  p.append(el(`<p class="big small">✋ Tempo fermo</p><p>${S.resta>0?`Restano ${Math.ceil(S.resta/1000)} s. `:""}Mettetevi d'accordo sull'ultimo punto: <b>${punto(S.ultima.d)}</b></p>`),carta(CARDS[S.ultima.card]),
   btn("Il punto resta",()=>risolvi(false)),btn("Annulla il punto",()=>risolvi(true),"alt"));
 }else if(S.phase==="tend"){p.append(el(`<p class="big">${S.delta>0?"+":""}${S.delta}</p><p>Tempo scaduto per ${name(S.turn)}</p>`),
   btn("Avanti",avanti));
  if(S.ultima)p.append(tastoContesta());
 }else{p.append(el(`<div class="campione">${avatar(avatarDi(S.turn))}</div><p class="big">Vittoria! 🏆</p><p>Ha vinto ${name(S.turn)}</p>`),elencoPremi());setTimeout(()=>{confetti(220);vittoria()},50)}
}
const ultima=()=>({c:CARDS[S.ultima.card],d:S.ultima.d});
// durate, non orari: gli orologi dei telefoni possono essere sbagliati
function vista(t){const mia=t.sq===S.turn,chi=descrive(),io=chi?.id===t.id,di=S.teams[S.turn].name,contesta=contestabile()?S.ultima.d:0;
 switch(S.phase){
 case"tready":if(!mia)return{t:"attesa",testo:"Tocca a "+di+". Prepara il BUZZ!"};
  return io?{t:"via",secs:S.secs}:chi?{t:"attesa",testo:"Descrive "+chi.nome+". Preparatevi a indovinare!"}:{t:"io"};
 case"tplay":if(mia&&!io)return{t:"tempo",testo:"Indovinate!",left:resta(),contesta};
  return{t:"carta",buzz:!mia,suono:S.buzz,id:S.card,c:CARDS[S.card],team:di,left:resta(),wait:inPausa(),contesta};
 case"tstop":return{t:"stop",...ultima()};
 case"tend":return{t:"attesa",testo:"Tempo scaduto per "+di+": "+(S.delta>0?"+":"")+S.delta,contesta};
 default:return{t:"attesa",testo:"🏆 Ha vinto "+di,premi:premi().filter(p=>p.i===t.sq)}}}
function pubblico(){return{fase:occupato?"tiro":S.phase,tiro:S.tiro,posizioni:S.teams.map(t=>Math.min(fine(),t.pos||0)),fine:fine(),turno:S.turn,punti:S.teams.map(t=>t.score),traguardo:S.goal,secs:S.secs,left:S.phase==="tplay"?resta():0,delta:S.delta,buzz:S.buzz,chi:descrive()?.nome||"",ultima:S.phase==="tstop"?ultima():null,premi:S.phase==="tover"?premi():null}}
function azione(t,d){const mia=t.sq===S.turn,io=descrive()?.id===t.id;
 if(d.tipo==="contesta")return contesta();
 if(S.phase==="tready"&&mia){if(d.tipo==="io"&&(!descrive()||io)){S.chi=io?null:t.id;save();render()}else if(d.tipo==="via"&&io)via();return}
 // vale solo per la carta in gioco: doppi tocchi e tocchi in ritardo vengono ignorati
 if(S.phase!=="tplay"||d.carta!==S.card)return;
 if(d.tipo==="buzz"&&!mia)errore(d.suono,t);else if(io&&d.tipo==="giusta")giusta();else if(io&&d.tipo==="passa")salta()}
registra("T",{vista,pubblico,azione});
