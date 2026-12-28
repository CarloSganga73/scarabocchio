// Disegno e Mimo: tabellone, dado, parole. La parola può arrivare ai telefoni di chi disegna
import {S,occupato,save,render,setOccupato} from "../stato.js";
import {CAT,W} from "../dati.js";
import {$,avatarDi,btn,confetti,el,esc,lock,name,ring,startTimer,stopTimer,tieni} from "../ui.js";
import {dado,evviva,salto,swoosh,tock,vittoria} from "../suoni.js";
import {avatar} from "../avatar.js";
import {PATH,andatura,cubo,tabellone,tiro} from "../tabellone.js";
import {giocaQui,invia,registra,telefono,telefoniDi} from "../telefoni.js";
const mimo=()=>S.mode==="M";
const cat=()=>PATH[S.teams[S.turn].pos];
function pick(c){if(c==="T"){const k="POAD";c=k[Math.random()*4|0]}
 let free=W[c].filter(w=>!S.used.includes(w));
 if(!free.length){S.used=S.used.filter(w=>!W[c].includes(w));free=W[c]}
 const w=free[Math.random()*free.length|0];S.used.push(w);S.sub=c;return w}
export const board=()=>tabellone($("board"),S?S.teams.map(t=>t.pos):[],S?S.turn:-1,S?S.teams.map((_,i)=>avatarDi(i)):[]);
// chi disegna in questo turno: una squadra, oppure tutte nelle caselle "tutti giocano"
const inGara=()=>cat()==="T"?S.teams.map((_,i)=>i):[S.turn];
// il telefono che si è fatto avanti per la squadra i, se è ancora collegato
const artista=i=>{const t=telefono(S.pronti?.[i]);return t&&t.sq===i?t:null};
// il telefono principale ("qui") gioca per la squadra scelta e per quelle che non ne hanno altri
const senzaSuo=i=>!telefoniDi(i).length;
const daQui=i=>S.pronti?.[i]==="qui";
const prontaQui=i=>daQui(i)&&giocaQui(i);
const pronta=i=>!!artista(i)||prontaQui(i);
const conTelefoni=()=>!S.senza&&inGara().some(i=>!senzaSuo(i));
const passa=(fase,ms)=>{S.phase=fase;S.end=Date.now()+ms;save();render()};
function pronto(t){if(S.phase!=="word"||!conTelefoni()||!inGara().includes(t.sq))return;
 const a=artista(t.sq);if(a&&a.id!==t.id||prontaQui(t.sq))return;
 segnaPronto(t.sq,a?null:t.id)}
function segnaPronto(i,chi){S.pronti={...S.pronti,[i]:chi};if(inGara().every(pronta)){lock();passa("conto",3000)}else{save();render()}}
// il primo che lo dice ferma il tempo; il telefono principale conferma o fa ripartire
function indovinato(i){const resta=S.end-Date.now();if(S.phase!=="draw"||resta<=0||!inGara().includes(i))return;
 S.resta=resta;S.proposta=i;S.early=true;S.phase="judge";save();render()}
async function tira(){if(S.phase!=="roll"||occupato)return;setOccupato(true);$("reset").disabled=true;document.querySelectorAll("#panel button").forEach(b=>b.disabled=true);
 const v=1+(Math.random()*6|0),i=S.turn,t=S.teams[i],da=t.pos;
 // posizione salvata subito: se chiudi durante l'animazione non si perde
 t.pos=Math.min(29,da+v);S.rolled=v;S.tiro={n:(S.tiro?.n||0)+1,i,v,da,a:t.pos,stile:andatura(S.tiro?.stile)};newWord();save();invia();
 await tiro(document.querySelector("#panel .scene"),i,da,t.pos,v,{dado,salto},S.tiro.stile);
 setOccupato(false);$("reset").disabled=false;render()}
// conto alla rovescia in grande, poi la fase dopo
function conta(p,testo,poi,sotto){const n=el("");n.className="big";n.setAttribute("role","timer");p.append(el(`<p>${testo}</p>`),...(sotto?[sotto]:[]),n);let ultimo;
 const t=()=>{const s=Math.max(0,Math.ceil((S.end-Date.now())/1000));if(s!==ultimo&&s){tock();n.textContent=s}ultimo=s;if(!s){stopTimer();poi()}};startTimer(t,100);t()}
export function disegno(p){const M=mimo();
 const c=cat(),tag=`<span class="tag" style="background:var(--${c})">${CAT[c]}</span>`;
 if(S.phase==="word"){
  p.append(el(`<p>Turno di ${name(S.turn)}</p>`),el(tag));
  if(c==="T")p.append(el(`<p class="mut">Un ${M?"mimo":"disegnatore"} per squadra, stessa parola. Categoria: ${CAT[S.sub]}.</p>`));
  if(conTelefoni()){
   const io=M?"Mimo io":"Disegno io",mie=inGara().filter(i=>giocaQui(i)&&!artista(i));
   p.append(el(`<p>Chi ${M?"mima":"disegna"} tocca «${io}» sul telefono della sua squadra.</p>`),
    el(`<ul class="chi">${inGara().map(i=>`<li>${name(i)} ${artista(i)?"✅ "+esc(artista(i).nome):pronta(i)?"✅ da questo telefono":"in attesa…"}</li>`).join("")}</ul>`),
    ...mie.map(i=>btn((daQui(i)?"Annulla":io)+(mie.length>1?" ("+S.teams[i].name+")":""),()=>segnaPronto(i,daQui(i)?null:"qui"),daQui(i)?"alt":"")),
    btn("Continua senza telefoni",()=>{S.senza=true;save();render()},"alt"));return}
  p.append(el(`<p class="mut">Passa il telefono a chi ${M?"mima":"disegna"}. Tieni premuto per vedere la parola.</p>`));
  const r=el("");r.className="row";
  r.append(btn("Cambia parola",()=>{swoosh();S.word=pick(c==="T"?S.sub:c);save();render()},"alt"),
   btn("Via! "+S.secs+" s",()=>{S.pronti={};lock();passa("draw",S.secs*1000)}));
  p.append(...tieni("Tieni premuto per vedere",()=>S.word),r);
 }else if(S.phase==="conto"){conta(p,"Pronti? La parola sta per comparire sui telefoni.",()=>passa("leggi",5000));
 }else if(S.phase==="leggi"){const w=inGara().some(daQui)?el(""):null;if(w){w.className="word";w.textContent=S.word}
  conta(p,w?`Solo per chi ${M?"mima":"disegna"} da qui: la parola è`:`Chi ${M?"mima":"disegna"} legge la parola…`,()=>passa("draw",S.secs*1000),w);
 }else if(S.phase==="draw"){
  p.append(el(`<p>Sta ${M?"mimando":"disegnando"} ${c==="T"?"<strong>una persona per squadra</strong>":name(S.turn)}</p>`),el(tag));
  ring(p,()=>{S.phase="judge";save();render()});
  // telefono caduto a metà turno: la parola si può rileggere da qui
  const mie=inGara().filter(daQui);
  if(Object.values(S.pronti||{}).some(Boolean)&&!inGara().every(i=>daQui(i)||artista(i)))p.append(el(`<p class="mut">Un telefono si è scollegato: la parola si può rileggere qui.</p>`),...tieni("Tieni premuto per vedere",()=>S.word));
  else if(mie.length)p.append(...tieni("Tieni premuto per rivederla",()=>S.word));
  // chi gioca da qui dice "Indovinato" come gli altri
  if(mie.length)p.append(...mie.map(i=>btn("Indovinato!"+(mie.length>1?" ("+S.teams[i].name+")":""),()=>indovinato(i))));
  else p.append(btn("Indovinata!",()=>{S.phase="judge";S.early=true;save();render()}));
 }else if(S.phase==="judge"&&S.proposta!=null){
  p.append(el(`<p class="big small">✋ Tempo fermo</p><p>${name(S.proposta)} dice di aver indovinato.</p>`),btn("Confermo: indovinata",()=>won(S.proposta)),
   btn("Non vale: il tempo riparte",()=>{S.proposta=null;S.early=false;passa("draw",S.resta)},"alt"));
 }else if(S.phase==="judge"){
  p.append(el(`<p>${S.early?"Stop al tempo":"Tempo scaduto"}. La parola era</p>`));
  const w=el("");w.className="word";w.textContent=S.word;p.append(w);
  if(c==="T"){p.append(el("<p>Chi ha indovinato per primo?</p>"));
   S.teams.forEach((t,i)=>p.append(btn(t.name,()=>won(i))));p.append(btn("Nessuno",lost,"alt"));
  }else p.append(btn("Indovinata",()=>won(S.turn)),btn("Non indovinata",lost,"alt"));
 }else if(S.phase==="roll"){
  p.append(el(`<p>Bravi! ${name(S.turn)} tira il dado</p>`),cubo(avatarDi(S.turn)),btn("Tira il dado",tira));
 }else{p.append(el(`<div class="campione">${avatar(avatarDi(S.turn))}</div><p class="big">Vittoria! 🏆</p><p>Ha vinto ${name(S.turn)}</p>`));setTimeout(()=>{confetti(220);vittoria()},50)}
}
export function newWord(){S.phase="word";S.early=false;S.proposta=null;S.pronti={};S.senza=false;S.word=pick(cat())}
function won(i){confetti(70);const at=S.teams[i].pos===29&&cat()==="T";if(!at)evviva();
 // Vince chi è già sull'ultima casella e indovina
 S.detta=S.word;S.proposta=null;S.turn=i;if(at)S.phase="end";else if(S.teams[i].pos===29)newWord();else S.phase="roll";save();render()}
function lost(){S.detta=S.word;S.turn=(S.turn+1)%S.teams.length;newWord();save();render()}
const resta=()=>Math.max(0,S.end-Date.now());
function vista(t){const mio=inGara().includes(t.sq),a=artista(t.sq),io=a?.id===t.id,di=S.teams[S.turn].name,fa=mimo()?"mima":"disegna";
 if(occupato)return{t:"attesa",testo:"🎲 "+di+" avanza sul tabellone"};
 switch(S.phase){
 case"word":if(!mio)return{t:"attesa",testo:"Tocca a "+di};
  if(!conTelefoni())return{t:"attesa",testo:"In questo turno si gioca dal telefono principale."};
  if(prontaQui(t.sq))return{t:"attesa",testo:"Per la tua squadra "+fa+" il telefono principale"};
  return a&&!io?{t:"attesa",testo:a.nome+" "+fa+" per la tua squadra"}:{t:"pronto",io,testo:cat()==="T"?"Tutti giocano: una persona per squadra":"Tocca alla tua squadra",label:mimo()?"Mimo io":"Disegno io"};
 case"conto":return{t:"tempo",testo:io?"Preparati: arriva la parola":"Pronti…",left:resta()};
 case"leggi":return io?{t:"parola",parola:S.word,left:resta()}:{t:"tempo",testo:"Chi "+fa+" legge la parola…",left:resta()};
 case"draw":return io?{t:"disegna",parola:S.word,left:resta()}:{t:"tempo",testo:mio?"Indovinate!":"Tocca a "+di,left:resta()};
 case"judge":return{t:"attesa",testo:S.proposta!=null?"✋ "+S.teams[S.proposta].name+" dice di aver indovinato":"Tempo finito: si decide dal telefono principale"};
 case"roll":return t.sq===S.turn?{t:"dado"}:{t:"attesa",testo:di+" tira il dado"};
 default:return{t:"attesa",testo:"🏆 Ha vinto "+di}}}
// parola: solo quella del turno finito
function pubblico(){const finita=S.phase==="judge"&&S.proposta==null;
 return{fase:occupato?"tiro":S.phase,turno:S.turn,posizioni:S.teams.map(t=>t.pos),cat:cat(),tutti:cat()==="T",sub:S.sub,secs:S.secs,left:["conto","leggi","draw"].includes(S.phase)?resta():0,
  parola:finita?S.word:["word","roll","end"].includes(S.phase)?S.detta||"":"",proposta:S.proposta,tiro:S.tiro}}
registra("DM",{vista,pubblico,azione(t,d){if(d.tipo==="pronto")pronto(t);else if(d.tipo==="indovinato"){if(artista(t.sq)?.id===t.id)indovinato(t.sq)}else if(d.tipo==="dado"&&t.sq===S.turn)tira()}});
