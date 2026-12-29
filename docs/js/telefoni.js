// telefoni collegati alla stanza, ognuno in una squadra, e TV. Decide tutto il telefono principale:
// gli altri mandano azioni e mostrano la vista che ricevono
import {S,G,occupato,render,save} from "./stato.js";
import {$,COL,btn,el,esc} from "./ui.js";
import {collega,nuovaStanza} from "./rete.js";
import {reazione,silenzia} from "./suoni.js";
import {accetta,vola} from "./reazioni.js";
import {conta} from "./premi.js";
import {VERSIONE} from "./versione.js";
import {avatar} from "./avatar.js";
let rete=null,room="",aperto=false,prep=null,cercata="",nota="",scritto="",iscritti=[],suCambio=()=>{};
const collegati=new Map(),giochi={};
try{room=localStorage.getItem("scarRoom")||""}catch(e){}
// ogni gioco dà: pubblico() per tutti (mai parole o carte in gioco), vista(t) per un telefono, azione(t,d)
export function registra(modi,g){for(const m of modi)giochi[m]=g}
export const telefono=id=>collegati.get(id);
export const telefoniDi=i=>[...collegati.values()].filter(t=>!t.tv&&t.sq===i);
let prepAv=[];
export function prepara(nomi,av=[]){const cambia=JSON.stringify([nomi,av])!==JSON.stringify([prep,prepAv]);prep=nomi;prepAv=av;iscritti=[];if(cambia&&nomi)rifai()}
// squadra con cui gioca il telefono principale, anche se quella squadra ha altri telefoni.
// null: gioca solo per le squadre che non ne hanno. Vale anche per le partite dopo, finché la scheda resta aperta
let quiPrep=null;
try{quiPrep=JSON.parse(sessionStorage.getItem("scarQui"))}catch(e){}
export const squadraQui=()=>{const q=S?S.qui:quiPrep;return Number.isInteger(q)&&q<(nomi()||[]).length?q:null};
// il principale gioca per la squadra i
export const giocaQui=i=>squadraQui()===i||!telefoniDi(i).length;
function cambiaQui(){const q=squadraQui(),n=q===null?0:q+1,poi=n<nomi().length?n:null;quiPrep=poi;try{sessionStorage.setItem("scarQui",JSON.stringify(poi))}catch(e){}
 if(S){S.qui=poi;save();render()}else{rifai();invia()}}
const presenti=(i,qui)=>[...telefoniDi(i).map(t=>t.nome),...(squadraQui()===i?[qui]:[])];
// giochi in cui ognuno gioca per sé, con il suo telefono
const persone=()=>S?!!S.giocatori:["N","U","I","L"].includes(G);
export const giocoDi=m=>giochi[m];
export const nomiLiberi=()=>[...collegati.values()].filter(t=>!t.tv&&!t.anonimo).map(t=>({id:t.id,nome:t.nome}));
export function iscrivi(nomi){iscritti=nomi}
export function quandoCambia(f){suCambio=f}
const modo=()=>S?S.mode||"D":G;
const nomi=()=>S?S.teams?S.teams.map(t=>t.name):null:prep;
const personaggio=i=>(S?S.teams?.[i]?.av:prepAv[i])??i;
const inSquadra=t=>!t.tv&&Number.isInteger(t.sq)&&t.sq<(nomi()||[]).length;
const tv=()=>[...collegati.values()].filter(t=>t.tv);
// ultima vista mandata a ciascuno: si rimanda solo se cambia, o se il telefono la chiede con hello.
// Il broker pubblico butta i messaggi oltre i 10 al secondo
const mandate=new Map();
function manda(k,d){const ora=Date.now(),testo=JSON.stringify({...d,left:0,wait:0}),fine=d.left?ora+d.left:0,attesa=d.wait?ora+d.wait:0,p=mandate.get(k);
 const uguale=(a,b)=>Math.abs((a>ora?a:0)-b)<400;
 if(p&&p.testo===testo&&uguale(p.fine,fine)&&uguale(p.attesa,attesa))return;mandate.set(k,{testo,fine,attesa});rete.aggiorna(k,d)}
// chi non sta giocando può mandare reazioni. Nei giochi senza squadre solo prima e dopo: durante sarebbero segnali
const conReazioni=v=>{if(persone()?!S||["esito","fine","svelato","classifica"].includes(v.t)||["vinto","perso"].includes(v.fase):["attesa","tempo","stop"].includes(v.t))v.reazioni=true;return v};
function reagisce(t,d){if(!t||t.tv||!accetta(d))return;const mia=inSquadra(t);
 if(S?.teams&&mia&&!["end","tover"].includes(S.phase))conta(t.sq,"tifo");
 // le reazioni arrivano alla TV direttamente dai telefoni; senza TV si vedono qui
 if(!tv().length){vola(d.k,mia?personaggio(t.sq):null);reazione(d.k)}}
export function invia(){silenzia(tv().some(t=>t.audio));if(!rete)return;const m=modo(),g=S&&giochi[m],sq=nomi();
 const perTutti={v:VERSIONE,gioco:m,fase:S?S.phase:G?"prepara":"menu",stanza:room,persone:S?.giocatori?S.giocatori.map(g=>g.nome):persone()?iscritti:null,squadre:(sq||[]).map((nome,i)=>({nome,av:personaggio(i),telefoni:presenti(i,"Principale")})),...g?.pubblico()};
 for(const t of collegati.values()){if(t.tv)continue;
  if(persone()){const dentro=S&&S.giocatori.some(x=>x.id===t.id);
   manda("p/"+t.id,{v:VERSIONE,persona:true,gioco:m,...conReazioni(dentro?g.vista(t.id):{t:"attesa",testo:S?"Partita già cominciata: entri alla prossima.":"Ci sei! In attesa che la partita cominci…"})});continue}
  const ok=inSquadra(t);
  manda("p/"+t.id,{v:VERSIONE,gioco:m,squadre:sq,avatar:sq&&sq.map((_,i)=>personaggio(i)),mia:ok?t.sq:null,...conReazioni(g&&ok?g.vista(t):{t:"attesa",testo:!m?"Il telefono principale sta scegliendo il gioco…":S&&!sq?"In questo gioco si usa solo il telefono principale.":"In attesa che la partita cominci…"})})}
 // lo stato per tutti lo legge solo la TV
 if(tv().length)manda("state",perTutti)}
// ridisegna solo dove serve: altrove si perderebbero nomi già scritti o ripartirebbero le fanfare
function aggiorna(){if(S?.giocatori||S&&!occupato&&["word","draw","tready","tplay"].includes(S.phase))render();else{if($("giocatori"))suCambio();rifai();invia()}}
function messaggio(k,d){if(!d||typeof d.id!=="string"||!/^\w{4,20}$/.test(d.id))return;const t=collegati.get(d.id);
 if(k==="hello"){if(!t&&collegati.size>=40)return;
  collegati.set(d.id,{id:d.id,s:d.s,sq:Number.isInteger(d.sq)&&d.sq>=0?d.sq:null,tv:d.tv===true,anonimo:!String(d.nome||"").trim(),audio:d.audio===true,nome:String(d.nome||"").trim().slice(0,16)||"Telefono"});
  mandate.delete(d.tv===true?"state":"p/"+d.id);
  if(d.tv===true&&d.codice===cercata){cercata="";nota="✅ TV collegata"}aggiorna()}
 // s distingue la connessione vecchia da quella nuova dello stesso telefono
 else if(k==="via"){if(t&&t.s===d.s){collegati.delete(d.id);aggiorna()}}
 else if(k==="reazione")reagisce(t,d);
 else if(k==="azione"){if(!t)rete.invia("chi",1);else if(S&&!occupato&&(S.giocatori?S.giocatori.some(x=>x.id===t.id):inSquadra(t)))giochi[modo()]?.azione(t,d)}}
export function riconnetti(){if(room)connetti()}
function connetti(){if(rete||!window.mqtt)return;
 if(!room){room=nuovaStanza();try{localStorage.setItem("scarRoom",room)}catch(e){}}
 rete=collega(room,["hello","via","azione","reazione"],{messaggio,connesso(){mandate.clear();rete.dimentica("state");rete.invia("chi",1);invia();chiamaTv()}})}
// la TV aspetta in una stanza sua, con il codice che mostra: le si manda il codice di questa.
// Si riprova per qualche secondo, perché il collegamento può essere appena partito
function chiamaTv(){if(cercata&&rete)rete.inviaA("TV"+cercata,"entra",{stanza:room})}
export function collegaTv(codice){codice=codice.toUpperCase().replace(/[^A-Z0-9]/g,"");if(codice.length!==4){nota="Il codice della TV ha 4 caratteri.";return rifai()}
 connetti();aperto=true;if(!rete){nota="Collegamento non disponibile: ricarica la pagina.";return rifai()}
 cercata=codice;scritto="";nota="Cerco la TV…";rifai();let n=0;
 const giro=setInterval(()=>{if(cercata!==codice)return clearInterval(giro);if(++n>8){clearInterval(giro);cercata="";nota="Nessuna TV con il codice "+codice+". Controlla che sulla TV la pagina sia aperta.";return rifai()}chiamaTv()},1000);chiamaTv()}
export function scollega(){if(rete)rete.chiudi();rete=null}
// riquadro con il QR e chi è collegato
export function chiudiScatola(){aperto=false}
function rifai(){const v=$("telefoni"),scrive=document.activeElement?.id==="codiceTv";if(v){v.replaceWith(scatola());if(scrive)$("codiceTv")?.focus()}}
export function scatola(){const d=el("");d.id="telefoni";
 if(!rete){d.append(btn("📱 Collega telefoni e TV",()=>{connetti();aperto=!!rete;rifai();invia()},"alt"));return d}
 const n=tv().length;d.append(btn(`📱 Telefoni: ${collegati.size-n} · 📺 TV: ${n} ${aperto?"▴":"▾"}`,()=>{aperto=!aperto;rifai()},"alt"));
 if(!aperto)return d;
 const q=qrcode(0,"M");q.addData(new URL("gioca.html#"+room,location.href).href);q.make();
 const chi=(nomi()||[]).map((nome,i)=>`<li style="border-color:${COL[i]}"><b>${avatar(personaggio(i))}${esc(nome)}</b> ${presenti(i,"questo telefono").map(esc).join(", ")||"nessun telefono"}</li>`).join("");
 d.append(el(`<p><b>${persone()?"Inquadra per giocare":"Inquadra per entrare in una squadra"}</b></p><div class="qr">${q.createSvgTag({scalable:true})}</div><p class="mut">Codice stanza: <b>${room}</b></p><ul class="chi">${chi}</ul>`));
 if(nomi()&&!persone()){const q=squadraQui();d.append(btn("Questo telefono gioca con: "+(q===null?"chi non ha telefono":nomi()[q]),cambiaQui,"alt"))}
 const c=document.createElement("input");c.id="codiceTv";c.maxLength=4;c.placeholder="Codice sulla TV";c.setAttribute("aria-label","Codice mostrato dalla TV");c.autocomplete="off";c.autocapitalize="characters";c.value=scritto;c.oninput=()=>{scritto=c.value};
 const r=el("");r.className="row";r.append(c,btn("📺 Collega",()=>collegaTv(c.value),"alt"));
 d.append(el(`<p><b>TV</b></p><p class="mut">Sulla TV apri <b>${esc(new URL("tv",location.href).href.replace(/^https?:\/\//,""))}</b> e scrivi qui il codice che mostra.</p>`),r,el(`<p class="mut" id="notaTv">${esc(nota)}</p>`));
 return d}
