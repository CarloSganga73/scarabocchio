// L'intruso: 3-12 giocatori, uno solo non conosce il luogo
import {S,setS,save,render} from "../stato.js";
import {PLACES} from "../dati.js";
import {back,btn,confetti,cycle,el,lock,startTimer,stopTimer,tieni,title} from "../ui.js";
import {evviva,gong,metro,vibra} from "../suoni.js";
import {registra} from "../telefoni.js";
// alla TV ruolo e luogo arrivano solo alla fine
registra("I",{pubblico:()=>({left:S.phase==="play"?Math.max(0,S.end-Date.now()):0,...(S.phase==="end"?{spia:S.spy+1,luogo:S.place}:{})})});
export function setupIntruder(p){p.append(title("I"));
 const n=cycle(p,v=>"Giocatori: "+v,[4,5,6,7,8,9,10,11,12,3]),min=cycle(p,v=>"Tempo: "+v+" minuti",[6,8,10,4]);
 p.append(el(`<p class="mut">Tutti conoscono il luogo tranne l'intruso. A turno fatevi domande: l'intruso deve restare nascosto o indovinare dove siete.</p>`),
  btn("Distribuisci i ruoli",()=>{setS({mode:"I",phase:"reveal",n:n(),mins:min(),i:0,spy:Math.random()*n()|0,place:PLACES[Math.random()*PLACES.length|0]});save();render()}));back(p)}
export function intruder(p){p.append(title("I"));
 if(S.phase==="reveal"){p.append(el(`<p>Passa il telefono al <strong>giocatore ${S.i+1}</strong> di ${S.n}</p>`));
  const nx=btn(S.i+1<S.n?"Nascondi e passa":"Inizia le domande",()=>{if(++S.i>=S.n){S.phase="play";S.end=Date.now()+S.mins*60000;lock()}save();render()});nx.disabled=true;
  p.append(...tieni("Tieni premuto: il tuo ruolo",()=>S.i===S.spy?"Sei l'intruso 🕵️":S.place,()=>nx.disabled=false),nx);
 }else if(S.phase==="play"){const t=el("");t.className="big";t.setAttribute("role","timer");
  const tick=()=>{const s=Math.max(0,Math.ceil((S.end-Date.now())/1000));t.textContent=(s/60|0)+":"+String(s%60).padStart(2,"0");
   if(!s){stopTimer();gong();vibra([300,150,300]);S.phase="vote";save();render()}};
  p.append(el("<p>Fatevi le domande. Il primo lo sceglie il giocatore 1.</p>"),t,btn("Votiamo adesso",()=>{S.phase="vote";save();render()}));startTimer(tick,250);metro(S.end);tick();
 }else if(S.phase==="vote"){p.append(el("<p>Indicate tutti insieme chi è l'intruso. Se si scopre da solo, può tentare di indovinare il luogo.</p>"),btn("Rivela",()=>{S.phase="end";confetti(90);evviva();save();render()}));
 }else{p.append(el(`<p>L'intruso era il</p><p class="word">giocatore ${S.spy+1}</p><p>Il luogo era</p><p class="word">${S.place}</p>`),
   btn("Un altro giro",()=>{setS({...S,phase:"reveal",i:0,spy:Math.random()*S.n|0,place:PLACES.filter(x=>x!==S.place)[Math.random()*(PLACES.length-1)|0]});save();render()}))}}
