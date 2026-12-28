// conteggi durante la partita e titoli buffi alla fine: ogni squadra ne riceve almeno uno
import {S} from "./stato.js";
import {avatar} from "./avatar.js";
import {avatarDi,el,esc} from "./ui.js";
export function conta(i,che,n=1){const c=S.teams[i].c??={};c[che]=(c[che]||0)+n}
// squadra che ha da sola il valore più alto, sopra il minimo; -1 se nessuna o a pari merito
function prima(val,minimo=1){const v=S.teams.map((_,i)=>val(i)),m=Math.max(...v);return m>=minimo&&v.filter(x=>x===m).length===1?v.indexOf(m):-1}
const di=che=>i=>S.teams[i].c?.[che]||0;
const n=(v,uno,tanti)=>v+" "+(v===1?uno:tanti);
const media=i=>{const c=S.teams[i].c||{};return c.tiri>1?c.somma/c.tiri:0},it=x=>x.toFixed(1).replace(".",",");
function candidati(){const l=[],agg=(i,titolo,testo)=>{if(i>=0)l.push({i,titolo,testo:testo(i)})};
 if(S.mode==="T"){
  const d=Object.values(S.dita||{}).filter(x=>x.n>0&&x.sq<S.teams.length).sort((a,b)=>b.n-a.n);
  if(d[0]&&(!d[1]||d[0].n>d[1].n))agg(d[0].sq,"Dito più veloce del BUZZ",()=>d[0].nome+", "+d[0].n+" BUZZ");
  agg(prima(di("raffica"),2),"Mitraglia di parole",i=>di("raffica")(i)+" punti in un turno");
  agg(prima(di("contese")),"Punti più contestati",i=>n(di("contese")(i),"contestazione","contestazioni"));
  agg(prima(di("passa")),"Regno del Passa",i=>n(di("passa")(i),"carta passata","carte passate"));
  agg(prima(di("buzz")),"Lingua troppo lunga",i=>di("buzz")(i)+" BUZZ presi");
 }else{
  agg(prima(i=>-(S.teams[i].c?.rapida||Infinity),-1e9),"Più veloci della luce",i=>{const c=S.teams[i].c;return`«${c.parola}» in ${n(Math.max(1,Math.round(c.rapida/1000)),"secondo","secondi")}`});
  agg(prima(di("sorprese")),"Calamita di sorprese",i=>n(di("sorprese")(i),"casella a sorpresa","caselle a sorpresa"));
  agg(prima(di("persi")),"Teste dure",i=>n(di("persi")(i),"parola non indovinata","parole non indovinate"));
  agg(prima(media),"Dado d'oro",i=>it(media(i))+" di media");
  if(S.teams.filter((_,i)=>media(i)).length>1)agg(prima(i=>media(i)?-media(i):-9,-6),"Dado di piombo",i=>it(media(i))+" di media");
 }
 agg(prima(di("tifo"),3),"Tifo più rumoroso",i=>di("tifo")(i)+" reazioni");return l}
export function premi(){const l=candidati(),scelti=[];
 S.teams.forEach((_,i)=>{const p=l.find(x=>x.i===i);scelti.push(p||{i,titolo:"Premio simpatia",testo:"Ci hanno creduto fino in fondo"})});
 for(const p of l)if(scelti.length<4&&!scelti.includes(p))scelti.push(p);return scelti}

export const elencoPremi=()=>el(`<ul class="premi">${premi().map(p=>`<li>${avatar(avatarDi(p.i))}<div><b>${p.titolo}</b><small>${esc(S.teams[p.i].name)}: ${esc(p.testo)}</small></div></li>`).join("")}</ul>`);
