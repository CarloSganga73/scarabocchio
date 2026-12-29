// telefono di un giocatore: sceglie la squadra, mostra la vista mandata dal telefono principale e invia azioni
import {codice,collega} from "./rete.js";
import {$,COL,btn,el,lock,tieni} from "./ui.js";
import {avatar} from "./avatar.js";
import {buzz as suona,buzzACaso,vibra} from "./suoni.js";
import {VISTE,fineLettere} from "./viste.js";
import {istruzioni} from "./istruzioni.js";
import {REAZIONI,disegno} from "./reazioni.js";
import {lente,tavolo} from "./scheda.js";
import {VERSIONE} from "./versione.js";
const stanza=location.hash.slice(1).toUpperCase().replace(/[^A-Z0-9]/g,""),s=codice(6),p=$("panel");
let io={id:"",nome:"",sq:null,stanza},m=null,firma="",scade=0,fermo=0,conta=false,cambia=false,rete=null,ultimo=0,flash;
try{io={...io,...JSON.parse(localStorage.getItem("scarGiocatore"))}}catch(e){}
if(!io.id)io.id=codice(10);
if(io.stanza!==stanza){io.stanza=stanza;io.sq=null}
// se il principale non risponde si richiede, per qualche volta: un messaggio si può perdere
let riprova,tentativi=0;
const ciao=()=>{rete.invia("hello",{id:io.id,s,nome:io.nome,sq:io.nome?io.sq:null});clearTimeout(riprova);if(tentativi<5)riprova=setTimeout(()=>{tentativi++;ciao()},3000)};
const fai=(tipo,x)=>{lock();rete.invia("azione",{id:io.id,tipo,...x})};
const stato=t=>$("st").textContent=t;
if(stanza&&window.mqtt){stato("Collegamento…");
 rete=collega(stanza,["chi","p/"+io.id],{addio:{id:io.id,s},connesso(){stato("");ciao()},perso(){stato("Connessione persa, riprovo…")},
  messaggio(k,d){if(k==="chi")return ciao();
   clearTimeout(riprova);tentativi=0;
   if(d.scossa>(m?.scossa??d.scossa))vibra([300,100,300]); // vita persa
   // pagina rimasta aperta da prima di un aggiornamento
   stato(d.v&&d.v!==VERSIONE?`Questo telefono ha la versione ${VERSIONE}, il principale la ${d.v}: ricarica la pagina.`:"");
   m=d;scade=Date.now()+(d.left||0);fineLettere(scade);fermo=Date.now()+(d.wait||0);conta=false;
   // si ridisegna solo se cambia qualcosa oltre al tempo: chi tiene premuto per leggere non viene interrotto
   const f=JSON.stringify({...d,left:0,wait:0});if(f!==firma){firma=f;disegna()}tempo()}});
 // il telefono si è riacceso: chiede com'è la partita adesso
 document.addEventListener("visibilitychange",()=>{if(!document.hidden)ciao()});
}else stato(stanza?"Collegamento non disponibile: ricarica la pagina.":"Manca il codice della stanza: inquadra il QR sul telefono principale.");
addEventListener("hashchange",()=>location.reload());
function entra(){cambia=false;firma="";try{localStorage.setItem("scarGiocatore",JSON.stringify(io))}catch(e){}lock();ciao()}
function scelta(){const v=$("nome")?.value??io.nome,attivo=document.activeElement?.id==="nome";p.innerHTML="";
 const f=document.createElement("input");f.id="nome";f.maxLength=16;f.placeholder="Il tuo nome";f.setAttribute("aria-label","Il tuo nome");f.value=v;f.autocomplete="off";
 const avviso=el("");avviso.className="mut";
 p.append(el("<p><b>Come ti chiami?</b></p>"),f);
 if(m.persona)p.append(btn("Entra",()=>{io.nome=f.value.trim();if(io.nome)entra();else{avviso.textContent="Prima scrivi il tuo nome.";f.focus()}}));
 else p.append(el("<p><b>In che squadra giochi?</b></p>"));
 (m.squadre||[]).forEach((n,i)=>{const b=btn(n,()=>{io.nome=f.value.trim();if(!io.nome){avviso.textContent="Prima scrivi il tuo nome.";f.focus();return}
  io.sq=i;entra()});b.insertAdjacentHTML("afterbegin",avatar(m.avatar?.[i]??i));b.style.cssText=`background:${COL[i]};box-shadow:0 5px 0 #0004`;p.append(b)});
 p.append(avviso);if(attivo)f.focus()}
const parole=c=>{const k=el("");k.className="tcard";c.forEach((w,i)=>{if(!i){const h=document.createElement("h2");h.textContent=w;k.append(h,document.createElement("ul"))}else{const l=document.createElement("li");l.textContent=w;k.lastChild.append(l)}});return k};
const testo=(t,cl)=>{const d=document.createElement("p");d.textContent=t;if(cl)d.className=cl;return d};
const orologio=()=>{const d=testo("","big tempo");d.setAttribute("role","timer");return d};
// reazioni: vanno alla TV, o al telefono principale se non c'è
let ultimaReazione=0;
function reazioni(){const d=el("");d.className="reazioni";d.setAttribute("role","group");d.setAttribute("aria-label","Reazioni");
 REAZIONI.forEach(([nome],k)=>{const b=btn("",()=>{const ora=Date.now();if(ora-ultimaReazione<600)return;ultimaReazione=ora;rete.invia("reazione",{id:io.id,k,sq:m.persona?null:m.mia});
   b.classList.remove("tocco");b.offsetWidth;b.classList.add("tocco")},"alt");b.innerHTML=disegno(k);b.setAttribute("aria-label",nome);d.append(b)});return d}
function disegna(){$("squadra").hidden=true;
 if(m.persona){if(!io.nome||cambia)return scelta();
  p.innerHTML="";const q=$("squadra");q.hidden=false;q.textContent=io.nome+" (cambia)";q.style.borderColor="#ffd23f";p.append(...VISTE[m.t](m,fai));if(m.reazioni)p.append(reazioni());return}
 if(!m.squadre){p.innerHTML="";p.append(testo(m.testo));return}
 if(m.mia==null||!io.nome||cambia)return scelta();
 p.innerHTML="";const q=$("squadra");q.hidden=false;q.textContent=io.nome+" · "+m.squadre[m.mia]+" (cambia)";q.insertAdjacentHTML("afterbegin",avatar(m.avatar?.[m.mia]??m.mia));q.style.borderColor=COL[m.mia];
 const V={attesa:()=>[testo(m.testo,"avviso")],
  tempo:()=>[testo(m.testo,"avviso"),orologio()],
  io:()=>[testo("Tocca alla tua squadra. Chi descrive?","avviso"),btn("Descrivo io",()=>fai("io"))],
  via:()=>[testo("Quando parti vedi la carta: falla indovinare senza le 5 parole vietate.","avviso"),btn("Via! "+m.secs+" s",()=>fai("via")),btn("Non sono io",()=>fai("io"),"alt")],
  carta:()=>{const r=[testo(m.buzz?"Sta descrivendo "+m.team:"Descrivi! Non dire queste parole"),orologio(),parole(m.c)];r[2].append(lente());
   if(m.buzz){const b=btn("BUZZ!",null,"tondo");b.id="b";b.onpointerdown=buzz;b.onclick=e=>{if(!e.detail)buzz()};return[tavolo(...r,b)]} // onclick: tastiera
   const ok=btn("Indovinata +1",()=>fai("giusta",{carta:m.id}));ok.id="ok";const due=el("");due.className="row";due.append(ok,btn("Passa",()=>fai("passa",{carta:m.id}),"alt"));return[tavolo(...r,due)]},
  stop:()=>[testo("✋ Tempo fermo","big small"),testo("Ultimo punto: "+(m.d>0?"+":"−")+Math.abs(m.d)+". Mettetevi d'accordo: decide il telefono principale."),parole(m.c)],
  pronto:()=>[testo(m.testo,"avviso"),m.io?testo("✅ Sei tu! Si parte quando tutti sono pronti."):"",btn(m.io?"Annulla":m.label,()=>fai("pronto"),m.io?"alt":"")],
  parola:()=>[testo("La tua parola è"),testo(m.parola,"word"),orologio()],
  disegna:()=>[orologio(),...tieni("Tieni premuto per rivederla",()=>m.parola),btn("Indovinato!",()=>fai("indovinato"))],
  dado:()=>[testo("Bravi! Tocca a voi tirare","avviso"),btn("🎲 Tira il dado",()=>fai("dado"))]};
 if(m.sfida)p.append(testo("🎯 "+m.sfida,"sfida"));
 p.append(...(V[m.t]||V.attesa)());
 (m.premi||[]).forEach(x=>p.append(testo("🏅 "+x.titolo,"big small"),testo(x.testo)));
 if(m.contesta)p.append(btn("✋ Contesta l'ultimo punto ("+(m.contesta>0?"+":"−")+Math.abs(m.contesta)+")",()=>fai("contesta"),"alt"));
 if(m.reazioni)p.append(reazioni())}
$("squadra").onclick=()=>{cambia=!cambia;disegna()};
function buzz(){const ora=Date.now();if(ora-ultimo<800||ora<fermo)return;ultimo=ora;const k=buzzACaso(m.suono);fai("buzz",{carta:m.id,suono:k});
 suona(k);document.body.classList.add("on");clearTimeout(flash);flash=setTimeout(()=>document.body.classList.remove("on"),700)}
function tempo(){const ora=Date.now(),o=p.querySelector(".tempo"),b=$("b");
 if(o){const n=Math.max(0,Math.ceil((scade-ora)/1000));const x=m?.gioco==="I"||m?.t==="lettere"?(n/60|0)+":"+String(n%60).padStart(2,"0"):String(n);if(o.textContent!==x){o.textContent=x;o.classList.toggle("poco",n<=10)}}
 // pulsante grigio finché il telefono principale non accetta altri BUZZ
 if(b){const ms=Math.max(0,fermo-ora);conta=ms>1000||conta&&ms>0;b.classList.toggle("fermo",ms>0);const t=conta?String(Math.ceil(ms/1000)):"BUZZ!";if(b.textContent!==t)b.textContent=t}
 // se il telefono principale sparisce la carta non resta in vista oltre il turno
 if(m&&["carta","parola","disegna","lettere"].includes(m.t)&&ora>scade+2000){m={...m,t:"attesa",testo:"In attesa del telefono principale…",contesta:0,reazioni:false,sfida:""};firma="";disegna()}}
setInterval(tempo,100);
// copia salvata del sito: chi entra solo dal QR può ricaricare anche se il sito non risponde
if("serviceWorker" in navigator)navigator.serviceWorker.register("sw.js");
$("aiuto").onclick=()=>istruzioni(m?.gioco);$("versione").textContent="Versione "+VERSIONE;
