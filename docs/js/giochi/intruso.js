// L'intruso: 3-12 giocatori, uno solo non conosce il luogo
import {S,setS,save,render} from "../stato.js";
import {PLACES} from "../dati.js";
import {back,btn,confetti,cycle,el,lock,startTimer,stopTimer,tieni,title} from "../ui.js";
import {evviva,gong,metro,vibra} from "../suoni.js";
import {registra} from "../telefoni.js";
import {iscrizioni,orario,prossimi} from "../persone.js";
// alla TV ruolo e luogo arrivano solo alla fine
const resta=()=>S.phase==="play"?Math.max(0,S.end-Date.now()):0;
registra("I",{min:3,max:12,azione,togli,vista,scaduto(){S.phase="vote";save();render()},
 pubblico:()=>({left:resta(),...(S.phase==="end"?{spia:S.giocatori?S.giocatori[S.spy].nome:"il giocatore "+(S.spy+1),luogo:S.place}:{})})});
// ruolo su ogni telefono: S.giocatori c'è solo in questo caso
function nuova(giocatori,mins){const n=giocatori.length;setS({mode:"I",giocatori,phase:"ruoli",mins,spy:Math.random()*n|0,primo:Math.random()*n|0,place:luogo(S?.place),visti:{}});lock();save();render()}
const luogo=prima=>{const l=PLACES.filter(x=>x!==prima);return l[Math.random()*l.length|0]};
function controlla(){if(S.phase==="ruoli"&&S.giocatori.every(g=>S.visti[g.id])){S.phase="play";S.end=Date.now()+S.mins*60000}}
function azione({id},d){if(d.tipo==="visto"&&S.phase==="ruoli")S.visti[id]=true;else if(d.tipo==="vota"&&S.phase==="play")S.phase="vote";
 else if(d.tipo==="rivela"&&S.phase==="vote"){S.phase="end";confetti(90);evviva()}else if(d.tipo==="nuova"&&S.phase==="end")return nuova(prossimi(),S.mins);else return;
 controlla();save();render()}
// se esce l'intruso si ridanno i ruoli
function togli(id){const k=S.giocatori.findIndex(g=>g.id===id),resto=S.giocatori.filter(g=>g.id!==id);if(k===S.spy&&S.phase!=="end")return nuova(resto,S.mins);
 const spia=S.giocatori[S.spy];S.giocatori=resto;S.spy=Math.max(0,resto.indexOf(spia));S.primo%=resto.length;controlla();save();render()}
function vista(id){const i=S.giocatori.findIndex(g=>g.id===id),gioca=i>=0;
 if(S.phase==="end")return{t:"svelato",spia:S.giocatori[S.spy].nome,luogo:S.place,gioca};
 if(!gioca)return{t:"tavolo",left:resta(),testo:{ruoli:"Ognuno guarda il ruolo sul suo telefono",play:"Fatevi le domande. Chi è l'intruso?",vote:"Indicate tutti insieme l'intruso!"}[S.phase]};
 return{t:"ruolo",fase:S.phase,ruolo:i===S.spy?"Sei l'intruso 🕵️":S.place,visto:!!S.visti[id],mancano:S.visti[id]?S.giocatori.filter(g=>!S.visti[g.id]).map(g=>g.nome):[],primo:S.giocatori[S.primo].nome,left:resta()}}
export function setupIntruder(p){p.append(title("I"));
 const n=cycle(p,v=>"Giocatori: "+v,[4,5,6,7,8,9,10,11,12,3]),min=cycle(p,v=>"Tempo: "+v+" minuti",[6,8,10,4]);
 p.append(el(`<p class="mut">Tutti conoscono il luogo tranne l'intruso. A turno fatevi domande: l'intruso deve restare nascosto o indovinare dove siete.</p>`),
  btn("Distribuisci i ruoli",()=>{setS({mode:"I",phase:"reveal",n:n(),mins:min(),i:0,spy:Math.random()*n()|0,place:PLACES[Math.random()*PLACES.length|0]});save();render()}),el("<p><b>Oppure ognuno guarda il ruolo sul suo telefono</b></p>"));
 iscrizioni(p,{label:"Ruoli sui telefoni",avvia:g=>nuova(g,min())});back(p)}
export function intruder(p){p.append(title("I"));
 if(S.phase==="reveal"){p.append(el(`<p>Passa il telefono al <strong>giocatore ${S.i+1}</strong> di ${S.n}</p>`));
  const nx=btn(S.i+1<S.n?"Nascondi e passa":"Inizia le domande",()=>{if(++S.i>=S.n){S.phase="play";S.end=Date.now()+S.mins*60000;lock()}save();render()});nx.disabled=true;
  p.append(...tieni("Tieni premuto: il tuo ruolo",()=>S.i===S.spy?"Sei l'intruso 🕵️":S.place,()=>nx.disabled=false),nx);
 }else if(S.phase==="play"){const t=el("");t.className="big";t.setAttribute("role","timer");
  const tick=()=>{const s=Math.max(0,Math.ceil((S.end-Date.now())/1000));t.textContent=orario(s);
   if(!s){stopTimer();gong();vibra([300,150,300]);S.phase="vote";save();render()}};
  p.append(el("<p>Fatevi le domande. Il primo lo sceglie il giocatore 1.</p>"),t,btn("Votiamo adesso",()=>{S.phase="vote";save();render()}));startTimer(tick,250);metro(S.end);tick();
 }else if(S.phase==="vote"){p.append(el("<p>Indicate tutti insieme chi è l'intruso. Se si scopre da solo, può tentare di indovinare il luogo.</p>"),btn("Rivela",()=>{S.phase="end";confetti(90);evviva();save();render()}));
 }else{p.append(el(`<p>L'intruso era il</p><p class="word">giocatore ${S.spy+1}</p><p>Il luogo era</p><p class="word">${S.place}</p>`),
   btn("Un altro giro",()=>{setS({...S,phase:"reveal",i:0,spy:Math.random()*S.n|0,place:PLACES.filter(x=>x!==S.place)[Math.random()*(PLACES.length-1)|0]});save();render()}))}}
