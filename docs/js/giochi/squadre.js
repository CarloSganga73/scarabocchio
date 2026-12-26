// preparazione delle squadre per Disegno, Mimo e Parole vietate
import {G,S,setS,save,render} from "../stato.js";
import {$,back,btn,el,title} from "../ui.js";
import {newWord} from "./disegno.js";
import {chiudiScatola,invia,prepara} from "../telefoni.js";
export function setup(p){let n=2,secs=60,mode=G,goal=20;
 p.append(title(G));
 const goalB=btn("Traguardo: 20 punti",()=>{goal=goal===20?30:goal===30?10:20;goalB.textContent="Traguardo: "+goal+" punti"},"alt");goalB.hidden=true;
 const how=el("");how.className="mut";
 how.textContent=mode==="T"?"Fate indovinare la parola senza usare le 5 vietate. Vince chi arriva primo al traguardo, a parità di turni.":`Indovinate e tirate il dado per avanzare. Sulla casella FINE vince chi indovina ancora una parola. ${mode==="M"?"Niente parole, suoni o labiale.":"Niente lettere, numeri, parole o gesti."}`;
 goalB.hidden=mode!=="T";$("wrap").hidden=mode==="T";
 p.append(el("<p>Quante squadre?</p>"));
 const r=el("");r.className="row";const names=el("");names.style.cssText="display:flex;flex-direction:column;gap:8px";
 const fields=()=>{const old=[...names.children].map(x=>x.value);names.innerHTML="";
  for(let i=0;i<n;i++){const f=document.createElement("input");f.id="team"+i;f.value=old[i]??"Squadra "+(i+1);f.setAttribute("aria-label","Nome squadra "+(i+1));f.maxLength=20;names.append(f)}
  [...r.children].forEach((b,i)=>{b.className=i+2===n?"":"alt";b.setAttribute("aria-pressed",i+2===n)});avvisa()};
 // i telefoni vedono subito le squadre tra cui scegliere
 const avvisa=()=>{prepara([...names.children].map((f,i)=>f.value.trim()||"Squadra "+(i+1)));invia()};names.oninput=avvisa;
 [2,3,4].forEach(k=>r.append(btn(k,()=>{n=k;fields()})));
 const tm=btn("Tempo: 60 s",()=>{secs=secs===60?90:secs===90?30:60;tm.textContent="Tempo: "+secs+" s"},"alt");
 p.append(r,names,tm,goalB,btn("Inizia",()=>{chiudiScatola();setS({teams:[...names.children].map((f,i)=>({name:f.value.trim()||"Squadra "+(i+1),pos:0})),turn:0,secs,used:[],phase:"word",mode,goal});if(mode==="T"){S.phase="tready";S.teams.forEach(t=>t.score=0)}else newWord();save();render()}),
  how);
 back(p);fields()}
