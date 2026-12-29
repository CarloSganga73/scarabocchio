// avvio, menu e scelta della schermata
import {S,G,setS,setG,setRender,render} from "./stato.js";
import {GAMES} from "./dati.js";
import {$,btn,el,stopTimer} from "./ui.js";
import {stopMetro} from "./suoni.js";
import {setup} from "./giochi/squadre.js";
import {board,disegno} from "./giochi/disegno.js";
import {boardT,taboo} from "./giochi/vietate.js";
import {intruder,setupIntruder} from "./giochi/intruso.js";
import {bomb,setupBomb} from "./giochi/bomba.js";
import {setupNumeri} from "./giochi/numeri.js";
import {setupUnico} from "./giochi/unico.js";
import {intreccioCarta,setupIntreccio} from "./giochi/intreccio.js";
import {dimentica,schermataPersone} from "./persone.js";
import {istruzioni} from "./istruzioni.js";
import {VERSIONE} from "./versione.js";
import {collegaTv,invia,prepara,riconnetti,scatola,scollega} from "./telefoni.js";
function menu(p){$("wrap").hidden=true;p.append(el("<p>A cosa giochiamo?</p>"));
 for(const [k,i,t,d,c] of GAMES){const b=btn("",()=>{setG(k);render()},"game");b.style.background=c;b.innerHTML=`<i aria-hidden="true">${i}</i><span><b>${t}</b><small>${d}</small></span>`;p.append(b)}}
// il turno di Parole vietate o di Intreccio comincia dall'alto della pagina, anche se per toccare «Via!» si era scesi
function inTurno(si){const c=document.documentElement.classList;if(si&&!c.contains("turno"))scrollTo(0,0);c.toggle("turno",si)}
function schermata(){stopTimer();inTurno(S?.mode==="T"&&["tplay","tstop"].includes(S.phase)||S?.mode==="L"&&S.phase==="play");if(!["draw","tplay","play"].includes(S?.phase))stopMetro();const p=$("panel");$("reset").hidden=!S;if(!G)prepara(null);
 if(S?.giocatori){$("wrap").hidden=true;return schermataPersone(p)}
 dimentica();p.innerHTML="";
 if(!S&&!G){board();return menu(p)}
 const m=S?S.mode||"D":G;$("wrap").hidden=!(m==="D"||m==="M");
 if(m==="I")return S?intruder(p):setupIntruder(p);
 if(m==="N")return setupNumeri(p);
 if(m==="U")return setupUnico(p);
 if(m==="L")return S?intreccioCarta(p):setupIntreccio(p);
 if(m==="B")return S?bomb(p):setupBomb(p);
 // mentre si descrive il tabellone lascia il posto alla scheda
 if(S&&m==="T"){if(!($("wrap").hidden=["tplay","tstop"].includes(S.phase)))boardT();return taboo(p)}
 board();S?disegno(p):setup(p)}
// i telefoni si collegano mentre si preparano le squadre o tra un turno e l'altro
const scatolaVisibile=()=>!S||!S.giocatori&&["word","tready","ready"].includes(S.phase);
setRender(()=>{schermata();if(scatolaVisibile())$("panel").append(scatola());invia()});
let armed=0,disarma;$("reset").onclick=e=>{const b=e.target;if(!armed){armed=1;b.textContent="Tocca ancora per chiudere la partita";disarma=setTimeout(()=>{armed=0;b.textContent="Torna al menu"},3000);return}clearTimeout(disarma);armed=0;b.textContent="Torna al menu";setS(null);setG(null);try{localStorage.removeItem("scar")}catch(e){}render()};
$("aiuto").onclick=()=>istruzioni(S?S.mode||"D":G);$("versione").textContent="Versione "+VERSIONE;
function start(d){try{setS(d.S||JSON.parse(localStorage.getItem("scar")))}catch(e){setS(null)}riconnetti();render();
 // QR mostrato dalla TV
 const tv=/^#tv=(\w{4})$/.exec(location.hash);if(tv){history.replaceState(null,"",location.pathname);collegaTv(tv[1])}}
// una scheda sola comanda la partita: quella aperta per ultima
const scheda=String(Math.random());try{localStorage.setItem("scarScheda",scheda)}catch(e){}
addEventListener("storage",e=>{if(e.key!=="scarScheda"||e.newValue===scheda)return;scollega();stopTimer();stopMetro();setRender(()=>{});
 $("reset").hidden=true;$("wrap").hidden=true;$("panel").replaceChildren(el("<p>La partita è aperta in un'altra scheda.</p>"),btn("Continua qui",()=>location.reload()))});
window.claude?.hot?.snapshot(()=>({S}));
window.claude?.hot?.ready?window.claude.hot.ready(start):start(window.claude?.hot?.data??{});
if("serviceWorker" in navigator)navigator.serviceWorker.register("sw.js");
