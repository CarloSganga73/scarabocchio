// Indizio unico: uno indovina, gli altri scrivono un indizio ciascuno; quelli uguali spariscono
import {S,setS,save,render} from "../stato.js";
import {W} from "../parole.js";
import {pesca} from "../mazzo.js";
import {back,confetti,el,lock,title} from "../ui.js";
import {buzz,evviva,swoosh,vittoria} from "../suoni.js";
import {registra} from "../telefoni.js";
import {iscrizioni,mescola,prossimi} from "../persone.js";
import {difetto,norma} from "../indizi.js";
const TOTALE=13;
export function setupUnico(p){p.append(title("U"),el(`<p class="mut">A turno uno non vede la parola misteriosa. Gli altri scrivono di nascosto un indizio: quelli uguali spariscono. Chi indovina ha un solo tentativo. Quanti punti fate in ${TOTALE} carte?</p>`));
 iscrizioni(p,{label:"Cominciamo",avvia:nuova});back(p)}
function nuova(giocatori){setS({mode:"U",giocatori,turno:Math.random()*giocatori.length|0,carta:1,punti:0,phase:"scrivi"});lock();carta();fatto()}
const fatto=()=>{save();render()};
// solo parole singole: per «tagliare la torta» un indizio di una parola non basta
const SOLE=[...W.P,...W.O,...W.A,...W.D].filter(w=>!/[ ']/.test(w));
function carta(){S.parola=pesca("parole",SOLE);S.indizi={};S.lista=[];S.phase="scrivi"}
const indovino=()=>S.giocatori[S.turno%S.giocatori.length];
const scrittori=()=>S.giocatori.filter(g=>g.id!==indovino().id);
const quanti=()=>S.giocatori.length<=3?2:1;
// quando hanno scritto tutti si cancellano gli indizi uguali
function controlla(){if(S.phase!=="scrivi"||!scrittori().every(g=>S.indizi[g.id]))return;
 const l=scrittori().flatMap(g=>S.indizi[g.id].map(t=>({t}))),conta={};l.forEach(x=>conta[norma(x.t)]=(conta[norma(x.t)]||0)+1);
 S.lista=mescola(l.map(x=>({t:x.t,via:conta[norma(x.t)]>1})));S.phase="confronta";swoosh()}
function chiudi(esito){S.esito=esito;S.phase="esito";if(esito==="giusta"){S.punti++;confetti(90);evviva()}else if(esito==="sbagliata")buzz(0);
 // sbagliando si perde anche la carta dopo
 S.prossima=S.carta+(esito==="sbagliata"?2:1)}
function azione({id},d){const io=id===indovino().id,testi=d.testi;
 switch(d.tipo){
 case"indizi":if(S.phase!=="scrivi"||io||!Array.isArray(testi)||testi.length!==quanti()||testi.some(t=>typeof t!=="string"||difetto(t,S.parola)))return;S.indizi[id]=testi.map(t=>t.trim());break;
 case"correggi":if(S.phase!=="scrivi"||io)return;delete S.indizi[id];break;
 case"cambia":if(S.phase!=="scrivi"||io)return;carta();break;
 case"cancella":if(S.phase!=="confronta"||io||!S.lista[d.k])return;S.lista[d.k].via=!S.lista[d.k].via;break;
 case"mostra":if(S.phase!=="confronta"||io)return;S.phase="indovina";break;
 case"giusta":case"sbagliata":if(S.phase!=="indovina"||io)return;chiudi(d.tipo);break;
 case"passo":if(S.phase!=="indovina")return;chiudi("passo");break;
 case"avanti":if(S.phase!=="esito")return;S.turno=(S.turno+1)%S.giocatori.length;S.carta=S.prossima;if(S.carta>TOTALE){S.phase="fine";setTimeout(()=>{confetti(220);vittoria()},50)}else carta();break;
 case"nuova":if(S.phase!=="fine")return;return nuova(prossimi());
 default:return}
 controlla();fatto()}
// se manca chi indovina, la carta si rigioca con il giocatore dopo
function togli(id){const io=id===indovino().id,k=S.giocatori.findIndex(g=>g.id===id);S.giocatori=S.giocatori.filter(g=>g.id!==id);if(k<S.turno)S.turno--;S.turno%=S.giocatori.length;delete S.indizi[id];
 if(io&&S.phase!=="fine"&&S.phase!=="esito")carta();
 // in meno giocatori gli indizi a testa cambiano: chi aveva già scritto riscrive
 else if(S.phase==="scrivi")for(const g in S.indizi)if(S.indizi[g].length!==quanti())delete S.indizi[g];
 controlla();fatto()}
const ESITI={giusta:"✅ Indovinata!",sbagliata:"❌ Sbagliata: si perde anche la carta dopo",passo:"Passata"};
const giudizio=()=>S.punti>=12?"Perfetti, o quasi! 🏆":S.punti>=9?"Bravissimi!":S.punti>=6?"Niente male!":S.punti>=3?"Si può fare di meglio":"Serve allenamento 😄";
const buoni=()=>S.lista.filter(x=>!x.via).map(x=>x.t);
const mancano=()=>scrittori().filter(g=>!S.indizi[g.id]).map(g=>g.nome);
const titolo=()=>`Carta ${Math.min(S.carta,TOTALE)} di ${TOTALE} · ${S.punti} ${S.punti===1?"punto":"punti"}`;
function vista(id){const gioca=S.giocatori.some(g=>g.id===id),io=id===indovino().id,chi=indovino().nome,t=titolo();
 if(S.phase==="esito")return{t:"esito",titolo:t,testo:ESITI[S.esito],parola:S.parola,ultima:S.prossima>TOTALE,gioca};
 if(S.phase==="fine")return{t:"fine",punti:S.punti,totale:TOTALE,testo:giudizio(),gioca};
 // il telefono che fa solo da tavolo lo vedono tutti: niente parola
 if(!gioca)return{t:"attesa",testo:`${t}. Tocca a ${chi} indovinare.`};
 if(io)return S.phase==="indovina"?{t:"indovina",titolo:t,indizi:buoni()}:{t:"attesa",testo:`Tocca a te indovinare! ${S.phase==="scrivi"?"Gli altri scrivono gli indizi…":"Gli altri confrontano gli indizi…"}`};
 if(S.phase==="scrivi")return{t:"scrivi",titolo:`${t}. Indovina ${chi}`,parola:S.parola,quanti:quanti(),inviato:!!S.indizi[id],mancano:S.indizi[id]?mancano():[]};
 if(S.phase==="confronta")return{t:"confronta",titolo:t,parola:S.parola,indizi:S.lista,chi};
 return{t:"giudica",titolo:t,parola:S.parola,indizi:buoni(),chi}}
// alla TV gli indizi arrivano solo quando può vederli anche chi indovina, la parola solo alla fine
registra("U",{min:3,max:7,azione,togli,vista,pubblico:()=>({titolo:titolo(),chi:indovino().nome,mancano:S.phase==="scrivi"?mancano():[],indizi:S.phase==="indovina"?buoni():[],...(S.phase==="esito"?{parola:S.parola,testo:ESITI[S.esito]}:S.phase==="fine"?{punti:S.punti,testo:giudizio()}:{})})});
