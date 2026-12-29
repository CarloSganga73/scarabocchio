// preparazione delle squadre per Disegno, Mimo e Parole vietate
import {G,S,setS,save,render} from "../stato.js";
import {$,back,btn,el,title} from "../ui.js";
import {AVATAR,avatar} from "../avatar.js";
import {caselleSorpresa,newWord} from "./disegno.js";
import {chiudiScatola,invia,prepara,squadraQui} from "../telefoni.js";
// personaggi scelti: quattro diversi, uno per squadra, ricordati per la prossima volta
let av=[0,1,2,3];
try{const l=JSON.parse(localStorage.getItem("scarAvatar"));if(Array.isArray(l)&&l.length===4&&new Set(l).size===4&&l.every(k=>AVATAR[k]))av=l}catch(e){}
// il prossimo libero; se ce l'ha una squadra che non gioca si scambiano
function cambia(i,n){let k=av[i];do k=(k+1)%AVATAR.length;while(av.slice(0,n).includes(k));const j=av.indexOf(k);if(j>=0)av[j]=av[i];av[i]=k;try{localStorage.setItem("scarAvatar",JSON.stringify(av))}catch(e){}}
let sorprese=true;try{sorprese=localStorage.getItem("scarSorprese")!=="0"}catch(e){}
export function setup(p){let n=2,secs=60,mode=G,goal=23;
 p.append(title(G));
 const goalB=btn("Traguardo: 23 punti",()=>{goal=goal===23?29:goal===29?11:23;goalB.textContent="Traguardo: "+goal+" punti"},"alt");goalB.hidden=true;
 const etichetta=()=>"Caselle a sorpresa: "+(sorprese?"sì":"no"),sorB=btn(etichetta(),()=>{sorprese=!sorprese;sorB.textContent=etichetta();try{localStorage.setItem("scarSorprese",sorprese?"1":"0")}catch(e){}},"alt");sorB.hidden=mode==="T";
 const how=el("");how.className="mut";
 how.textContent=mode==="T"?"Fate indovinare la parola senza usare le 5 vietate. Ogni punto è una casella del tabellone. Vince chi arriva primo al traguardo, a parità di turni.":`Indovinate e tirate il dado per avanzare. Sulla casella FINE vince chi indovina ancora una parola. Le caselle con il «?» nascondono una sorpresa. ${mode==="M"?"Niente parole, suoni o labiale.":"Niente lettere, numeri, parole o gesti."}`;
 goalB.hidden=mode!=="T";$("wrap").hidden=mode==="T";
 p.append(el("<p>Quante squadre? Toccate il personaggio per cambiarlo.</p>"));
 const r=el("");r.className="row";const names=el("");names.style.cssText="display:flex;flex-direction:column;gap:8px";
 const campi=()=>[...names.querySelectorAll("input")];
 const fields=()=>{const old=campi().map(x=>x.value);names.innerHTML="";
  for(let i=0;i<n;i++){const f=document.createElement("input");f.id="team"+i;f.value=old[i]??"Squadra "+(i+1);f.setAttribute("aria-label","Nome squadra "+(i+1));f.maxLength=20;
   const b=btn("",()=>{cambia(i,n);veste();avvisa()},"alt"),veste=()=>{b.innerHTML=avatar(av[i]);b.setAttribute("aria-label",`Personaggio della squadra ${i+1}: ${AVATAR[av[i]][0]}. Tocca per cambiare`)};veste();
   const g=el("");g.className="nomeSquadra";g.append(b,f);names.append(g)}
  [...r.children].forEach((b,i)=>{b.className=i+2===n?"":"alt";b.setAttribute("aria-pressed",i+2===n)});avvisa()};
 // i telefoni vedono subito le squadre tra cui scegliere
 const avvisa=()=>{prepara(campi().map((f,i)=>f.value.trim()||"Squadra "+(i+1)),av.slice(0,n));invia()};names.oninput=avvisa;
 [2,3,4].forEach(k=>r.append(btn(k,()=>{n=k;fields()})));
 const tm=btn("Tempo: 60 s",()=>{secs=secs===60?90:secs===90?30:60;tm.textContent="Tempo: "+secs+" s"},"alt");
 p.append(r,names,tm,goalB,sorB,btn("Inizia",()=>{chiudiScatola();setS({teams:campi().map((f,i)=>({name:f.value.trim()||"Squadra "+(i+1),pos:0,av:av[i]})),turn:0,secs,phase:"word",mode,goal,qui:squadraQui()});if(mode==="T"){S.phase="tready";S.teams.forEach(t=>t.score=0)}else{S.sorprese=sorprese?caselleSorpresa():[];newWord()}save();render()}),
  how);
 back(p);fields()}
