// La bomba: di' una parola con la sillaba e passa il telefono
import {S,setS,save,render} from "../stato.js";
import {SYL} from "../parole.js";
import {pesca} from "../mazzo.js";
import {back,btn,el,lock,startTimer,stopTimer,title} from "../ui.js";
import {boom,tock} from "../suoni.js";
import {registra} from "../telefoni.js";
// alla TV non si dice quanto manca allo scoppio
registra("B",{pubblico:()=>({sillaba:S.phase==="tick"?S.syl:""})});
export function setupBomb(p){p.append(title("B"));
 p.append(el(`<p class="mut">Accendi la miccia, di' una parola che contiene le lettere mostrate e passa il telefono. Niente ripetizioni. Chi lo ha in mano allo scoppio perde.</p>`),
   btn("Prepara la bomba",()=>{setS({mode:"B",phase:"ready"});save();render()}));back(p)}
export function bomb(p){p.append(title("B"));
 if(S.phase==="ready"){p.append(el("<p>Tutti pronti? Le lettere compaiono quando accendi.</p>"),btn("🔥 Accendi la miccia",()=>{S.phase="tick";S.start=Date.now();S.end=S.start+20000+Math.random()*40000;S.syl=pesca("sillabe",SYL);tock();lock();save();render()}));
 }else if(S.phase==="tick"){const b=el("💣");b.className="bomb";p.append(el("<p>Una parola che contiene</p>"),el(`<p class="word">${S.syl}</p>`),b,el(`<p class="mut">Dilla e passa subito il telefono.</p>`));
  let next=0;const tick=()=>{const now=Date.now();if(now>=S.end){stopTimer();S.phase="boom";boom();save();render();return}
   // il ritmo dipende dal tempo passato, non da quello che resta
   if(now>=next){tock();b.classList.toggle("p");next=now+Math.max(220,900-(now-S.start)/60)}};
  startTimer(tick,50);tick();
 }else{p.append(el(`<p class="bomb">💥</p><p class="big">BOOM!</p><p>Perde chi ha il telefono in mano.</p>`),btn("Nuova bomba",()=>{S.phase="ready";save();render()}))}}
