// telefoni collegati alla stanza, ognuno in una squadra. Decide tutto il telefono principale:
// gli altri mandano azioni e mostrano la vista che ricevono
import {S,G,occupato,render} from "./stato.js";
import {$,COL,btn,el,esc} from "./ui.js";
import {collega,nuovaStanza} from "./rete.js";
let rete=null,room="",aperto=false,prep=null;
const collegati=new Map(),giochi={};
try{room=localStorage.getItem("scarRoom")||""}catch(e){}
// ogni gioco dà: pubblico() per tutti (mai parole o carte in gioco), vista(t) per un telefono, azione(t,d)
export function registra(modi,g){for(const m of modi)giochi[m]=g}
export const telefono=id=>collegati.get(id);
export const telefoniDi=i=>[...collegati.values()].filter(t=>t.sq===i);
export function prepara(nomi){prep=nomi}
const modo=()=>S?S.mode||"D":G;
const nomi=()=>S?S.teams?S.teams.map(t=>t.name):null:prep;
const inSquadra=t=>Number.isInteger(t.sq)&&t.sq<(nomi()||[]).length;
export function invia(){if(!rete)return;const m=modo(),g=S&&giochi[m],sq=nomi();
 rete.invia("state",{gioco:m,fase:S?S.phase:G?"prepara":"menu",stanza:room,squadre:(sq||[]).map((nome,i)=>({nome,telefoni:telefoniDi(i).map(t=>t.nome)})),...g?.pubblico()});
 for(const t of collegati.values()){const ok=inSquadra(t);
  rete.invia("p/"+t.id,{squadre:sq,mia:ok?t.sq:null,...(g&&ok?g.vista(t):{t:"attesa",testo:!m?"Il telefono principale sta scegliendo il gioco…":S&&!sq?"In questo gioco si usa solo il telefono principale.":"In attesa che la partita cominci…"})})}}
// ridisegna solo dove serve: altrove si perderebbero nomi già scritti o ripartirebbero le fanfare
function aggiorna(){if(S&&!occupato&&["word","draw","tready","tplay"].includes(S.phase))render();else{rifai();invia()}}
function messaggio(k,d){if(!d||typeof d.id!=="string"||!/^\w{4,20}$/.test(d.id))return;const t=collegati.get(d.id);
 if(k==="hello"){if(!t&&collegati.size>=40)return;
  collegati.set(d.id,{id:d.id,s:d.s,sq:Number.isInteger(d.sq)&&d.sq>=0?d.sq:null,nome:String(d.nome||"").trim().slice(0,16)||"Telefono"});aggiorna()}
 // s distingue la connessione vecchia da quella nuova dello stesso telefono
 else if(k==="via"){if(t&&t.s===d.s){collegati.delete(d.id);aggiorna()}}
 else if(k==="azione"){if(!t)rete.invia("chi",1);else if(S&&!occupato&&inSquadra(t))giochi[modo()]?.azione(t,d)}}
export function riconnetti(){if(room)connetti()}
function connetti(){if(rete||!window.mqtt)return;
 if(!room){room=nuovaStanza();try{localStorage.setItem("scarRoom",room)}catch(e){}}
 rete=collega(room,["hello","via","azione"],{messaggio,connesso(){rete.dimentica("state");rete.invia("chi",1);invia()}})}
// riquadro con il QR e chi è collegato
export function chiudiScatola(){aperto=false}
function rifai(){const v=$("telefoni");if(v)v.replaceWith(scatola())}
export function scatola(){const d=el("");d.id="telefoni";
 if(!rete){d.append(btn("📱 Collega altri telefoni",()=>{connetti();aperto=!!rete;rifai();invia()},"alt"));return d}
 const n=collegati.size;d.append(btn(`📱 Telefoni collegati: ${n} ${aperto?"▴":"▾"}`,()=>{aperto=!aperto;rifai()},"alt"));
 if(!aperto)return d;
 const q=qrcode(0,"M");q.addData(new URL("gioca.html#"+room,location.href).href);q.make();
 const chi=(nomi()||[]).map((nome,i)=>`<li style="border-color:${COL[i]}"><b>${esc(nome)}</b> ${telefoniDi(i).map(t=>esc(t.nome)).join(", ")||"nessun telefono"}</li>`).join("");
 d.append(el(`<p><b>Inquadra per entrare in una squadra</b></p><div class="qr">${q.createSvgTag({scalable:true})}</div><p class="mut">Codice stanza: <b>${room}</b></p><ul class="chi">${chi}</ul>`));
 return d}
