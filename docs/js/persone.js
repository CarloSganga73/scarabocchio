// giochi in cui ognuno ha il suo telefono: preparazione e schermata del telefono principale.
// "qui" è chi gioca dal telefono principale; se non mette il nome, questo telefono fa solo da tavolo
import {S,G} from "./stato.js";
import {btn,el,esc,startTimer,stopTimer,title} from "./ui.js";
import {gong,metro} from "./suoni.js";
import {VISTE,fineLettere} from "./viste.js";
import {giocoDi,invia,iscrivi,nomiLiberi,quandoCambia,telefono} from "./telefoni.js";
let mio="",firma="";
try{mio=localStorage.getItem("scarMioNome")||""}catch(e){}
export const nomeDi=id=>S.giocatori.find(g=>g.id===id)?.nome||"";
export const mescola=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const k=Math.random()*(i+1)|0;[a[i],a[k]]=[a[k],a[i]]}return a};
// due giocatori con lo stesso nome si distinguono con un numero
function distinti(l){const visti={};return l.map(g=>{const n=visti[g.nome]=(visti[g.nome]||0)+1;return{id:g.id,nome:n>1?g.nome+" "+n:g.nome}})}
const candidati=()=>distinti([...(mio.trim()?[{id:"qui",nome:mio.trim()}]:[]),...nomiLiberi()]);
// partita dopo: chi c'era, più chi è arrivato nel frattempo
export function prossimi(){const l=nomiLiberi(),v=S.giocatori.map(g=>{const t=l.find(x=>x.id===g.id);return{id:g.id,nome:t?t.nome:g.nome}});
 l.forEach(x=>{if(v.length<giocoDi(S.mode).max&&!v.some(g=>g.id===x.id))v.push(x)});return distinti(v)}
// elenco di chi gioca e pulsante per cominciare; si aggiorna quando entra un telefono
export function iscrizioni(p,{label,avvia}){const {min,max}=giocoDi(G);
 const f=document.createElement("input");f.id="mioNome";f.maxLength=16;f.placeholder="Il tuo nome";f.setAttribute("aria-label","Il tuo nome, se giochi da questo telefono");f.autocomplete="off";f.value=mio;
 const chi=el("");chi.id="giocatori";const b=btn(label,()=>avvia(candidati()));
 const rifai=()=>{const c=candidati();iscrivi(c.map(g=>g.nome));chi.innerHTML=c.length?`<ul class="chi">${c.map(g=>`<li>${esc(g.nome)}${g.id==="qui"?" (questo telefono)":""}</li>`).join("")}</ul>`:"";
  b.disabled=c.length<min||c.length>max;b.textContent=c.length<min?`Servono almeno ${min} giocatori (ora ${c.length})`:c.length>max?`Al massimo ${max} giocatori (ora ${c.length})`:`${label} (${c.length} giocatori)`};
 f.oninput=()=>{mio=f.value;try{localStorage.setItem("scarMioNome",mio)}catch(e){}rifai();invia()};
 quandoCambia(rifai);p.append(el(`<p><b>Chi gioca da questo telefono?</b></p>`),f,el(`<p class="mut">Lascia vuoto se fa solo da tavolo. Gli altri entrano con il QR qui sotto.</p>`),chi,b);rifai()}
export function dimentica(){firma=""}
export function schermataPersone(p){const g=giocoDi(S.mode),v=g.vista("qui"),assenti=g.indisturbato?.()?[]:S.giocatori.filter(x=>x.id!=="qui"&&!telefono(x.id));
 // si ridisegna solo se cambia qualcosa: chi sta scrivendo o tiene premuto non viene interrotto
 const f=JSON.stringify([{...v,left:0},assenti]);
 if(f!==firma){firma=f;p.innerHTML="";p.append(title(S.mode),...VISTE[v.t](v,(tipo,x)=>g.azione({id:"qui"},{...x,tipo})));
  assenti.forEach(x=>p.append(el(`<p class="mut">📵 ${esc(x.nome)}: telefono scollegato. Riaprendo la pagina rientra da solo.</p>`),S.giocatori.length>g.min?btn("Continua senza "+x.nome,()=>g.togli(x.id),"alt"):el(`<p class="mut">Servono almeno ${g.min} giocatori: aspettate, oppure tornate al menu.</p>`)))}
 fineLettere(S.end);
 if(v.left){const fine=S.end,batte=g.batte?g.batte():true,tick=()=>{const s=Math.max(0,Math.ceil((fine-Date.now())/1000)),o=p.querySelector(".tempo");if(o){o.textContent=v.t==="conto"?s:orario(s);o.classList.toggle("poco",v.t==="lettere"&&s<=10)}if(!s){stopTimer();if(batte)gong();g.scaduto()}};startTimer(tick,200);if(batte)metro(fine,!!g.batte);tick()}}
export const orario=s=>(s/60|0)+":"+String(s%60).padStart(2,"0");
