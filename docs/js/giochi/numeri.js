// Numeri in silenzio: tutti insieme si calano le carte da 1 a 100 in ordine crescente, senza parlare
import {S,setS,save,render} from "../stato.js";
import {back,confetti,el,lock,title} from "../ui.js";
import {buzz,evviva,salto,vittoria} from "../suoni.js";
import {registra} from "../telefoni.js";
import {iscrizioni,mescola,nomeDi,prossimi} from "../persone.js";
// due carte calate quasi insieme si mettono in ordine: conta l'intuito, non la rete
const INSIEME=300;
let coda=[],attesa=null;
const PREMI={2:"aiuto",3:"vita",5:"aiuto",6:"vita",8:"aiuto",9:"vita"};
export function setupNumeri(p){p.append(title("N"),el(`<p class="mut">Ognuno ha le sue carte, da 1 a 100: una al primo livello, due al secondo, e così via. Calatele in ordine crescente senza parlare né fare segni. Se qualcuno ne aveva una più bassa si perde una vita.</p>`));
 iscrizioni(p,{label:"Cominciamo",avvia:nuova});back(p)}
function nuova(giocatori){const n=giocatori.length;coda=[];
 setS({mode:"N",giocatori,phase:"pronti",livello:1,livelli:n===2?12:n===3?10:8,vite:n,aiuti:1,mani:{},pila:0,pronti:{},si:{},da:"",evento:"",errore:false,scossa:0});lock();save();render()}
const tutti=x=>S.giocatori.every(g=>x[g.id]);
const fatto=()=>{save();render()};
function distribuisci(){const m=mescola(Array.from({length:100},(_,i)=>i+1));S.mani={};S.giocatori.forEach(g=>S.mani[g.id]=m.splice(0,S.livello).sort((a,b)=>a-b));S.pila=0;S.evento="";S.errore=false;S.phase="gioco";lock()}
function cala(id,n){if(S.phase!=="gioco"||S.mani[id]?.[0]!==n||coda.some(c=>c.id===id))return;coda.push({id,n});attesa??=setTimeout(()=>{attesa=null;const c=coda.sort((a,b)=>a.n-b.n);coda=[];
  if(S?.mode!=="N")return;for(const x of c)if(S.phase==="gioco"&&S.mani[x.id]?.[0]===x.n)posa(x.id,x.n);fatto()},INSIEME)}
function posa(id,n){S.mani[id].shift();S.pila=n;const saltate=[];
 for(const g of S.giocatori)while(S.mani[g.id][0]<n)saltate.push({nome:g.nome,c:S.mani[g.id].shift()});
 S.errore=saltate.length>0;
 if(S.errore){S.vite--;S.scossa++;S.evento=`${nomeDi(id)} ha calato il ${n}, ma c'era di più basso: ${saltate.sort((a,b)=>a.c-b.c).map(x=>`${x.c} (${x.nome})`).join(", ")}. Una vita in meno.`;buzz(0)}
 else{S.evento=`${nomeDi(id)} ha calato il ${n}`;salto(n/10)}
 if(S.vite<=0)S.phase="perso";else finito()}
function finito(){if(S.phase!=="gioco"||S.giocatori.some(g=>S.mani[g.id].length))return;
 if(S.livello===S.livelli){S.phase="vinto";setTimeout(()=>{confetti(220);vittoria()},50);return}
 const premio=PREMI[S.livello];if(premio==="vita")S.vite++;if(premio==="aiuto")S.aiuti++;
 S.evento=(S.errore?S.evento+" ":"")+`Livello ${S.livello} superato!`+(premio?premio==="vita"?" Una vita in premio ❤️":" Un aiuto in premio ⭐":"");S.livello++;S.phase="pronti";S.pronti={};evviva()}
function scartate(){S.aiuti--;S.phase="gioco";S.errore=false;S.evento="Aiuto usato. Scartate: "+S.giocatori.filter(g=>S.mani[g.id].length).map(g=>`${S.mani[g.id].shift()} (${g.nome})`).join(", ");finito()}
function controlla(){if(S.phase==="pronti"&&tutti(S.pronti))distribuisci();else if(S.phase==="aiuto"&&tutti(S.si))scartate()}
function azione({id},d){
 switch(d.tipo){
 case"cala":return cala(id,d.n);
 case"pronto":if(S.phase!=="pronti")return;S.pronti[id]=!S.pronti[id];break;
 case"aiuto":if(S.phase!=="gioco"||S.aiuti<1||coda.length)return;S.phase="aiuto";S.da=nomeDi(id);S.si={[id]:true};break;
 case"accetta":if(S.phase!=="aiuto")return;S.si[id]=true;break;
 case"rifiuta":if(S.phase!=="aiuto")return;S.phase="gioco";S.errore=false;S.evento="Niente aiuto: si continua";break;
 case"nuova":if(S.phase!=="vinto"&&S.phase!=="perso")return;return nuova(prossimi());
 default:return}
 controlla();fatto()}
function togli(id){S.giocatori=S.giocatori.filter(g=>g.id!==id);delete S.mani[id];if(S.phase==="gioco")finito();controlla();fatto()}
// comune: quello che possono vedere tutti, TV compresa. Mai le carte in mano
const comune=()=>({fase:S.phase,livello:S.livello,livelli:S.livelli,vite:S.vite,aiuti:S.aiuti,pila:S.pila,evento:S.evento,errore:S.errore,scossa:S.scossa,da:S.da,altri:S.giocatori.map(g=>({nome:g.nome,n:(S.mani[g.id]||[]).length,pronto:!!S.pronti[g.id]}))});
registra("N",{min:2,max:6,azione,togli,pubblico:comune,vista(id){return{t:"numeri",...comune(),gioca:S.giocatori.some(g=>g.id===id),carte:S.phase==="gioco"||S.phase==="aiuto"?S.mani[id]||[]:[],pronto:!!S.pronti[id],si:!!S.si[id]}}});
