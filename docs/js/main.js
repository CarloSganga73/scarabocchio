// avvio, menu e scelta della schermata
import {S,G,setS,setG,setRender,render} from "./stato.js";
import {GAMES} from "./dati.js";
import {$,btn,el,stopTimer} from "./ui.js";
import {stopMetro} from "./suoni.js";
import {setup} from "./giochi/squadre.js";
import {board,disegno} from "./giochi/disegno.js";
import {taboo} from "./giochi/vietate.js";
import {intruder,setupIntruder} from "./giochi/intruso.js";
import {bomb,setupBomb} from "./giochi/bomba.js";
import {invia,prepara,riconnetti,scatola} from "./telefoni.js";
function menu(p){$("wrap").hidden=true;p.append(el("<p>A cosa giochiamo?</p>"));
 for(const [k,i,t,d,c] of GAMES){const b=btn("",()=>{setG(k);render()},"game");b.style.background=c;b.innerHTML=`<i aria-hidden="true">${i}</i><span><b>${t}</b><small>${d}</small></span>`;p.append(b)}}
function schermata(){stopTimer();if(!["draw","tplay","play"].includes(S?.phase))stopMetro();const p=$("panel");p.innerHTML="";$("reset").hidden=!S;if(!G)prepara(null);
 if(!S&&!G){board();return menu(p)}
 const m=S?S.mode||"D":G;$("wrap").hidden=!(m==="D"||m==="M");
 if(m==="I")return S?intruder(p):setupIntruder(p);
 if(m==="B")return S?bomb(p):setupBomb(p);
 if(S&&m==="T")return taboo(p);
 board();S?disegno(p):setup(p)}
// i telefoni si collegano mentre si preparano le squadre o tra un turno e l'altro
const scatolaVisibile=()=>S?S.phase==="word"||S.phase==="tready":G&&G!=="I"&&G!=="B";
setRender(()=>{schermata();if(scatolaVisibile())$("panel").append(scatola());invia()});
let armed=0;$("reset").onclick=e=>{const b=e.target;if(!armed){armed=1;b.textContent="Tocca ancora per chiudere la partita";setTimeout(()=>{armed=0;b.textContent="Torna al menu"},3000);return}armed=0;b.textContent="Torna al menu";setS(null);setG(null);try{localStorage.removeItem("scar")}catch(e){}render()};
function start(d){try{setS(d.S||JSON.parse(localStorage.getItem("scar")))}catch(e){setS(null)}riconnetti();render()}
window.claude?.hot?.snapshot(()=>({S}));
window.claude?.hot?.ready?window.claude.hot.ready(start):start(window.claude?.hot?.data??{});
if("serviceWorker" in navigator)navigator.serviceWorker.register("sw.js");
