// Intreccio: tutti insieme cercano parole sulla stessa griglia. Con un telefono a testa (S.giocatori) si gioca
// sullo schermo; con un telefono solo (S.carta) si scrive su carta e il telefono fa da timer e da arbitro
import {G,S,setS,save,render} from "../stato.js";
import {back,btn,confetti,cycle,el,lock,startTimer,stopTimer,title} from "../ui.js";
import {evviva,gong,metro,swoosh,vibra,vittoria} from "../suoni.js";
import {invia,registra} from "../telefoni.js";
import {iscrizioni,orario,prossimi} from "../persone.js";
import {ammesse,ammetti,carica,comuni,nuovaGriglia} from "../dizionario.js";
import {cifraTutte,disegnaGriglia,norma,percorso,punti} from "../griglia.js";
const MANCHE=3,CONTO=3000,
 // dopo la fine si aspettano gli ultimi elenchi: con il broker pubblico possono metterci più di un secondo
 ATTESA=3000;
const fatto=()=>{save();render()},resta=()=>["conto","play","conta"].includes(S.phase)?Math.max(0,S.end-Date.now()):0;
let occupata=false;
// griglia pronta, poi f(griglia); no(): il dizionario non è arrivato. Un tocco doppio non ne prepara due
function prepara(f,no){if(occupata)return;occupata=true;carica().then(()=>f(nuovaGriglia()),no).finally(()=>{occupata=false})}
export function setupIntreccio(p){carica().catch(()=>{});
 p.append(title("L"),el('<p class="mut">Unite le lettere vicine, anche in diagonale, per trovare più parole che potete. Più sono lunghe, più valgono; se una parola l\'ha trovata una persona sola vale doppio.</p>'));
 const min=cycle(p,v=>"Tempo: "+v+(v===1?" minuto":" minuti"),[2,3,1]),nota=el("");nota.setAttribute("role","status");
 const dice=(t,c)=>{nota.textContent=t;nota.className=c},errore=()=>dice("Il dizionario non si è caricato. Controlla la connessione e riprova.","evento male");
 // con la rete lenta si fa in tempo a tornare al menu: in quel caso non si parte
 const prova=f=>()=>{dice("Preparo la griglia…","evento");prepara(x=>{if(G==="L"&&!S)f(x)},errore)};
 p.append(nota,btn("Un telefono solo, parole su carta",prova(suCarta(min))),el("<p><b>Oppure ognuno sul suo telefono</b></p>"));
 aggiunteDaVoi(p);let chi=[];iscrizioni(p,{label:"Cominciamo",avvia:g=>{chi=g;prova(x=>nuova(chi,min(),x))()}});back(p)}
// parole accettate su questo telefono: un tocco le toglie
function aggiunteDaVoi(p){const l=ammesse();if(!l.length)return;const d=document.createElement("details"),t=document.createElement("summary"),u=el("");d.id="ammesse";u.className="gettoni";t.textContent=`Parole accettate da voi: ${l.length}`;
 l.sort().forEach(w=>u.append(btn(w+" ✕",e=>{ammetti(w,false);e.target.remove();const n=ammesse().length;t.textContent=`Parole accettate da voi: ${n}`;if(!n)d.remove()},"alt")));d.append(t,u);p.append(d)}
function nuova(giocatori,mins,x){setS({mode:"L",giocatori,mins,manche:0,manches:MANCHE,totali:{}});prossima(x)}
// 3 secondi di conto, così la griglia compare a tutti insieme
function prossima({g,sol}){Object.assign(S,{manche:S.manche+1,g,sol,trovate:{},scartate:{},finiti:{},prima:{...S.totali},righe:null,sfuggite:[],nota:"",phase:"conto",end:Date.now()+CONTO});lock();fatto()}
function scaduto(){if(S.phase==="conto"){S.phase="play";S.end=Date.now()+S.mins*60000;swoosh()}
 else if(S.phase==="play"){S.phase="conta";S.end=Date.now()+ATTESA}
 else if(S.phase==="conta")return risultato();else return;fatto()}
// punti della manche: si rifanno se si accetta una parola rifiutata
function conta(){const quante={};S.giocatori.forEach(g=>(S.trovate[g.id]||[]).forEach(w=>quante[w]=(quante[w]||0)+1));
 S.righe=S.giocatori.map(g=>{const parole=(S.trovate[g.id]||[]).map(w=>[w,punti(w)*(quante[w]>1?1:2),quante[w]===1]).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]));
  const p=parole.reduce((s,x)=>s+x[1],0);S.totali[g.id]=(S.prima?.[g.id]||0)+p;return{id:g.id,nome:g.nome,punti:p,totale:S.totali[g.id],parole}}).sort((a,b)=>b.totale-a.totale);
 // solo parole di tutti i giorni: così non ne escono di volgari o introvabili
 S.sfuggite=S.sol.filter(w=>!quante[w]&&comuni().has(w)).sort((a,b)=>b.length-a.length).slice(0,8)}
// prima quelle provate da più persone, poi le più lunghe
const rifiutate=()=>{const n={};for(const g of S.giocatori)for(const w of S.scartate?.[g.id]||[])n[w]=(n[w]||0)+1;return Object.keys(n).sort((a,b)=>n[b]-n[a]||b.length-a.length||a.localeCompare(b)).slice(0,30)};
function risultato(){conta();
 if(S.manche>=S.manches){S.phase="fine";setTimeout(()=>{confetti(220);vittoria()},50)}else{S.phase="esito";evviva()}fatto()}
function azione({id},d){
 if(d.tipo==="parole"){if(!["play","conta"].includes(S.phase)||d.manche!==S.manche||!Array.isArray(d.parole))return;
  const buone=new Set(S.sol);S.trovate[id]=[...new Set(d.parole)].filter(w=>buone.has(w));
  if(Array.isArray(d.no))S.scartate[id]=[...new Set(d.no)].slice(0,40).filter(w=>typeof w==="string"&&/^[a-z]{3,16}$/.test(w)&&!buone.has(w)&&percorso(S.g,w));
  if(S.phase==="play"){save();invia();return} // senza ridisegnare: qualcuno sta trascinando il dito
  if(!d.ultimo)return;S.finiti[id]=true;if(S.giocatori.every(g=>S.finiti[g.id]))return risultato();return fatto()}
 // «Vale lo stesso»: decide solo il telefono principale, e un secondo tocco annulla
 if(d.tipo==="vale"){const w=d.parola;if(id!=="qui"||!["esito","fine"].includes(S.phase)||!rifiutate().includes(w))return;
  const si=!S.sol.includes(w);ammetti(w,si);S.sol=si?[...S.sol,w]:S.sol.filter(x=>x!==w);
  S.giocatori.forEach(g=>{if(S.scartate[g.id]?.includes(w)){const l=(S.trovate[g.id]||[]).filter(x=>x!==w);S.trovate[g.id]=si?[...l,w]:l}});conta();return fatto()}
 if(d.tipo!=="avanti"&&d.tipo!=="nuova")return;const ora=S,fase=d.tipo==="avanti"?"esito":"fine";if(S.phase!==fase)return;
 prepara(x=>{if(S!==ora||S.phase!==fase)return;if(fase==="esito")prossima(x);else nuova(prossimi(),S.mins,x)},()=>{if(S===ora){S.nota="Il dizionario non si è caricato: riprovate.";fatto()}})}
function togli(id){S.giocatori=S.giocatori.filter(g=>g.id!==id);if(S.phase==="conta"&&S.giocatori.every(g=>S.finiti[g.id]))return risultato();fatto()}
const vincitori=()=>S.righe.filter(r=>r.totale===S.righe[0].totale).map(r=>r.nome);
const titolo=()=>`Manche ${S.manche} di ${S.manches}`;
function vista(id){const gioca=S.giocatori.some(g=>g.id===id),t=titolo();
 if(S.phase==="conto")return{t:"conto",titolo:t,left:resta()};
 // mentre si gioca questa vista non deve cambiare: la schermata si ridisegnerebbe sotto il dito
 if(S.phase==="play")return gioca?{t:"lettere",manche:S.manche,g:S.g,sol:cifraTutte(S.g,S.sol),left:resta()}:{t:"tavolo",testo:t+": si cercano le parole",left:resta()};
 if(S.phase==="conta")return{t:"conta",manche:S.manche,g:S.g,chiede:gioca&&!S.finiti[id],left:resta()}; // left: allo scadere si chiude anche se manca qualcuno
 return{t:"classifica",titolo:t,fine:S.phase==="fine",vincitori:S.phase==="fine"?vincitori():[],righe:S.righe.map(({id:x,...r})=>({...r,io:x===id})),sfuggite:S.sfuggite,rifiutate:rifiutate().map(w=>[w,S.sol.includes(w)]),giudice:id==="qui",nota:S.nota,gioca}}
// alla TV la griglia arriva solo quando la vedono tutti; le parole solo alla fine
function pubblico(){const g=S.phase==="play"||S.phase==="verifica"?S.g:null;if(S.carta)return{carta:true,griglia:g,left:resta()};
 return{titolo:titolo(),griglia:g,left:resta(),conti:S.giocatori.map(x=>({nome:x.nome,n:(S.trovate[x.id]||[]).length})),
  ...(S.righe?{righe:S.righe.map(r=>({nome:r.nome,punti:r.punti,totale:r.totale,migliore:r.parole[0]?.[0]||""})),vincitori:S.phase==="fine"?vincitori():null}:{})}}
registra("L",{min:2,max:8,azione,togli,vista,pubblico,scaduto,
 // durante la manche non si avvisa di chi si scollega; il metronomo parte solo alla fine
 indisturbato:()=>S.phase==="play",batte:()=>S.phase==="play"});

// un telefono solo: griglia e tempo, poi verifica delle parole contestate
const suCarta=min=>({g,sol})=>{setS({mode:"L",carta:true,phase:"play",mins:min(),g,sol,giro:0,end:Date.now()+min()*60000});lock();fatto()};
export function verdetto(testo){const w=norma(testo).replace(/[^a-z]/g,""),W=w.toUpperCase(),c=w?percorso(S.g,w):null;
 if(w.length<3)return{testo:"Servono almeno 3 lettere",caselle:[]};
 if(!c)return{testo:W+" non è sulla griglia",caselle:[]};
 if(!S.sol.includes(w))return{testo:W+" non è nel dizionario",caselle:c,manca:w};
 return{bene:true,testo:`${W} vale ${punti(w)}${punti(w)===1?" punto":" punti"}`,caselle:c}}
export function intreccioCarta(p){const v=disegnaGriglia(S.g);v.gira(S.giro);
 const gira=btn("Gira le lettere",()=>{S.giro+=90;save();v.gira(S.giro)},"alt"),riga=el("");riga.className="row";
 if(S.phase==="play"){const t=el("");t.className="big tempo";t.setAttribute("role","timer");
  const basta=()=>{stopTimer();S.phase="verifica";fatto()},fine=()=>{gong();vibra([300,150,300]);basta()};
  // due tocchi, come «Torna al menu»: con il telefono in mezzo al tavolo uno può scappare
  let armato=0;const stop=btn("Fine del tempo",()=>{if(Date.now()<armato)return basta();armato=Date.now()+3000;stop.textContent="Tocca ancora";setTimeout(()=>{stop.textContent="Fine del tempo"},3000)},"alt");
  const tick=()=>{const s=Math.max(0,Math.ceil((S.end-Date.now())/1000));t.textContent=orario(s);t.classList.toggle("poco",s<=10);if(!s)fine()};
  riga.append(gira,stop);p.append(t,v.nodo,el('<p class="mut">Scrivete le parole su carta</p>'),riga);startTimer(tick,200);metro(S.end,true);tick();return}
 const f=document.createElement("form"),c=document.createElement("input"),esito=el("Leggete le parole a turno. Se una è contestata, scrivetela qui.");
 esito.className="evento";esito.id="verdetto";esito.setAttribute("role","status");
 c.id="contestata";c.maxLength=16;c.placeholder="Parola contestata";c.setAttribute("aria-label",c.placeholder);c.autocomplete="off";c.autocapitalize="none";c.spellcheck=false;
 const ok=btn("Verifica",null);ok.type="submit";f.className="row verifica";f.append(c,ok);
 // la parola esiste ma il dizionario non ce l'ha: si accetta, anche per le partite dopo
 const vale=btn("Esiste: vale lo stesso",null,"alt");vale.id="vale";vale.hidden=true;
 f.onsubmit=e=>{e.preventDefault();if(!c.value.trim())return;const r=verdetto(c.value);vale.hidden=!r.manca;vale.onclick=()=>{ammetti(r.manca,true);S.sol.push(r.manca);save();f.requestSubmit()};esito.textContent=(r.bene?"✅ ":"❌ ")+r.testo;esito.className="evento "+(r.bene?"bene":"male");v.segna(r.caselle);c.select()};
 riga.append(gira,btn("Nuova griglia",()=>{const ora=S;prepara(x=>{if(S===ora)suCarta(()=>ora.mins)(x)},()=>{esito.textContent="Il dizionario non si è caricato: riprovate.";esito.className="evento male"})}));
 p.append(el('<p class="big small">Tempo scaduto!</p>'),v.nodo,esito,vale,f,el('<p class="mut">Punti per lettere: 3 → 1, 4 → 2, 5 → 4, 6 → 6, 7 → 9, da 8 in su → 12. Doppi se la parola ce l\'ha una persona sola.</p>'),riga)}
