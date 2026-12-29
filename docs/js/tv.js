// TV o portatile: mostra la partita, non decide nulla. Le parole in gioco non le riceve mai.
// Deve funzionare su browser di qualche anno fa: niente sintassi recente (?. ?? ??=)
import {avatar} from "./avatar.js";
import {CAT,COL,GAMES} from "./dati.js";
import {codice,collega} from "./rete.js";
import {apri,buzz,dado,evviva,gong,metro,reazione,salto,sorpresa,stopMetro,vittoria} from "./suoni.js";
import {accetta,vola} from "./reazioni.js";
import {avanza,cubo,tabellone,tiro} from "./tabellone.js";
import {VERSIONE} from "./versione.js";
const $=i=>document.getElementById(i),s=codice(6);
let io={id:codice(10),codice:codice(4),stanza:""},rete=null,d=null,firma="",scade=0,audio=false,anima=false,ultimoTiro=null,suonato=0;
try{Object.assign(io,JSON.parse(localStorage.getItem("scarTV")))}catch(e){}
const salva=()=>{try{localStorage.setItem("scarTV",JSON.stringify(io))}catch(e){}};salva();
const el=(tag,cl,testo)=>{const e=document.createElement(tag);if(cl)e.className=cl;if(testo!=null)e.textContent=testo;return e};
function qr(testo){const q=qrcode(0,"M");q.addData(testo);q.make();const e=el("div","qr");e.innerHTML=q.createSvgTag({scalable:true});return e}
const pagina=(nome,hash)=>new URL(nome+"#"+hash,location.href).href;
// il telefono principale scrive il codice (o inquadra il QR) e manda qui la sua stanza
collega("TV"+io.codice,["entra"],{connesso(){stato("")},perso(){stato("Connessione persa, riprovo…")},
 messaggio(k,m){if(!m||!/^[A-Z0-9]{6}$/.test(m.stanza))return;if(m.stanza!==io.stanza){io.stanza=m.stanza;salva();d=null;firma="";entra()}else ciao()}});
const ciao=()=>{if(rete)rete.invia("hello",{id:io.id,s,tv:true,audio,codice:io.codice})};
function entra(){if(rete)rete.chiudi();if(!io.stanza)return;
 rete=collega(io.stanza,["state","chi","reazione"],{addio:{id:io.id,s},connesso:ciao,messaggio(k,m){if(k==="chi")return ciao();if(k==="reazione")return reagisce(m);ricevi(m)}})}
// le mandano i telefoni direttamente: qui si vede solo chi è della squadra
function reagisce(m){if(!accetta(m))return;const q=d&&d.squadre&&typeof m.sq==="number"?d.squadre[m.sq]:null;vola(m.k,q?q.av:null);if(audio)reazione(m.k)}
const stato=t=>{$("st").textContent=t};
function ricevi(m){const prima=d;d=m;const fine=Date.now()+(m.left||0);
 // il ritmo del metronomo non riparte per differenze di pochi millisecondi
 if(!m.left)scade=0;else if(Math.abs(fine-scade)>500)scade=fine;
 if(m.fase==="tiro"){if(prima&&!$("wrap").hidden&&m.tiro&&m.tiro.n!==ultimoTiro){ultimoTiro=m.tiro.n;lancia(m)}return}
 if(m.tiro)ultimoTiro=m.tiro.n;
 if(anima)return;const f=JSON.stringify(Object.assign({},m,{left:0}));if(f!==firma){firma=f;disegna(prima)}suoni()}
async function lancia(m){anima=true;stopMetro();const muti={dado(){},salto(){},sorpresa(){}};
 // Parole vietate: niente dado, la pedina fa i passi dei punti presi nel turno
 if(m.gioco==="T"){const n=m.tiro.a-m.tiro.da;lato([el("p","msg",nome(m.tiro.i)+(n>0?" avanza di ":" torna indietro di ")+Math.abs(n)),squadre(m.punti)]);
  await avanza(null,m.tiro.i,m.tiro.da,m.tiro.a,0,audio?{salto}:muti,m.tiro.stile);anima=false;firma="";if(d.fase!=="tiro")ricevi(d);return}
 const c=$("scena");c.innerHTML="";const x=cubo(m.squadre[m.turno].av);c.append(x);c.hidden=false;x.offsetWidth;
 lato([el("p","msg",m.squadre[m.turno].nome+" tira il dado!")]);
 await tiro(x,m.tiro.i,m.tiro.da,m.tiro.a,m.tiro.v,audio?{dado,salto,sorpresa}:muti,m.tiro.stile,m.tiro.effetto);
 c.hidden=true;anima=false;firma="";if(d.fase!=="tiro")ricevi(d)}
function suoni(){if(!audio)return;if(scade&&["draw","tplay","play"].includes(d.fase))metro(scade,d.gioco==="L");else stopMetro()}
const lato=nodi=>{const x=$("lato");x.innerHTML="";nodi.forEach(n=>{if(n)x.append(n)})};
const faccia=(i,cl)=>{const e=el("div",cl);e.innerHTML=avatar(d.squadre[i]?d.squadre[i].av:i);return e};
const nome=i=>d.squadre[i]?d.squadre[i].nome:"";
function squadre(punti){const u=el("ul","squadre");d.squadre.forEach((q,i)=>{const l=el("li",i===d.turno&&d.fase!=="prepara"?"on":"");l.style.background=COL[i];
 const t=el("div");t.append(el("b","",q.nome),el("small","",q.telefoni.join(", ")));l.append(faccia(i,"faccia"),t);if(punti)l.append(el("strong","",punti[i]));u.append(l)});return u}
// giochi a giocatori singoli: nomi, ed eventuale dettaglio
function persone(l){const u=el("ul","persone");l.forEach(x=>{const e=el("li","",x.nome);if(x.nota)e.append(el("small","",x.nota));u.append(e)});return u}
const cuori=(s,n)=>n>0?s.repeat(n):"–";
const orologio=()=>d.left?el("div","tempo"):null;
function carta(c){const k=el("div","tcard");k.append(el("h2","",c[0]));const u=el("ul");c.slice(1).forEach(w=>u.append(el("li","",w)));k.append(u);return k}
const invito=()=>{const x=el("div","invito");x.append(qr(pagina("gioca.html",d.stanza)),el("p","",d.persone?"Inquadra per giocare":"Inquadra per entrare in una squadra"));return x};
function parolaFinita(){if(!d.parola)return null;const x=el("div");x.append(el("p","mut","La parola era"),el("p","word",d.parola));return x}
function premi(){if(!d.premi)return null;const u=el("ul","premi");d.premi.forEach(p=>{const l=el("li"),t=el("div");t.append(el("b","",p.titolo),el("small","",nome(p.i)+": "+p.testo));l.innerHTML=avatar(d.squadre[p.i]?d.squadre[p.i].av:p.i);l.append(t);u.append(l)});return u}
function disegna(prima){const tav=["D","M","T"].includes(d.gioco),inizio=!d.gioco||d.fase==="menu"||d.fase==="prepara",g=GAMES.find(x=>x[0]===d.gioco);
 $("abbina").hidden=true;$("wrap").hidden=!(tav&&!inizio);$("grande").hidden=tav&&!inizio;$("lato").hidden=!(tav&&!inizio);$("titolo").textContent=g?g[1]+" "+g[2]:"Scarabocchio";
 const G=$("grande");G.innerHTML="";const metti=(...n)=>n.forEach(x=>{if(x)G.append(x)}),cambiata=!prima||prima.fase!==d.fase;
 if(!d.gioco)return metti(el("p","msg","📺 TV collegata"),el("p","mut","Scegliete un gioco dal telefono principale"));
 if(d.fase==="prepara")return metti(...(d.persone&&d.gioco!=="I"||d.persone&&d.persone.length?[invito(),persone(d.persone.map(n=>({nome:n})))]:d.squadre.length?[invito(),squadre()]:[el("p","msg","Si comincia dal telefono principale")]));
 if(d.gioco==="T")return vietate(cambiata,prima);
 if(tav){tabellone($("board"),d.posizioni,d.turno,d.squadre.map(q=>q.av),d.sorprese);const M=d.gioco==="M",chi=d.tutti?"Tutti giocano":"Tocca a "+nome(d.turno),k=d.tutti&&CAT[d.sub]?d.sub:d.cat,tag=el("p","tag",CAT[k]);tag.style.background="var(--"+k+")";
  if(d.fase==="end"){lato([faccia(d.turno,"campione"),el("p","msg","🏆 Ha vinto "+nome(d.turno)+"!"),premi()]);if(cambiata&&audio)vittoria();return}
  const testi={word:chi,conto:"Pronti?",leggi:"Chi "+(M?"mima":"disegna")+" legge la parola…",draw:d.tutti?"Tutti giocano!":"Sta "+(M?"mimando ":"disegnando ")+nome(d.turno),
   judge:d.proposta!=null?"✋ "+nome(d.proposta)+": indovinato?":"Stop!",roll:"Bravi! "+nome(d.turno)+" tira il dado"};
  if(cambiata&&audio&&d.fase==="roll")evviva();
  return lato([el("p","msg",testi[d.fase]),tag,d.sfida?el("p","sfida","🎯 Sfida: "+d.sfida):null,orologio(),parolaFinita(),squadre(),d.fase==="word"?invito():null])}
 if(d.gioco==="N"){
  if(cambiata&&audio&&d.fase==="vinto")vittoria();else if(prima&&audio&&d.scossa>prima.scossa)buzz(0);
  metti(el("p","msg","Livello "+d.livello+" di "+d.livelli+"   "+cuori("❤️",d.vite)+"   "+cuori("⭐",d.aiuti)));
  if(d.fase==="vinto")return metti(el("p","enorme","🏆"),el("p","msg","Avete vinto!"));
  if(d.fase==="perso")return metti(el("p","enorme","💔"),el("p","msg","Vite finite"),el("p","mut",d.evento));
  return metti(d.fase==="pronti"?el("p","msg","Concentratevi: niente parole né gesti"):el("p","enorme",d.pila||"–"),d.evento?el("p",d.errore?"poco":"mut",d.evento):null,
   d.fase==="aiuto"?el("p","msg","⭐ "+d.da+" propone l'aiuto"):null,persone(d.altri.map(a=>({nome:a.nome,nota:d.fase==="pronti"?(a.pronto?"✅ pronto":"…"):a.n+(a.n===1?" carta":" carte")}))))}
 if(d.gioco==="U"){metti(el("p","mut",d.titolo));if(cambiata&&audio&&d.fase==="fine")vittoria();
  if(d.fase==="scrivi")return metti(el("p","msg","Indovina "+d.chi),el("p","","Gli altri scrivono un indizio. Mancano: "+(d.mancano.join(", ")||"nessuno")));
  if(d.fase==="confronta")return metti(el("p","msg","Indovina "+d.chi),el("p","","Gli altri confrontano gli indizi, di nascosto…"));
  if(d.fase==="indovina"){const x=el("div","indizi");d.indizi.forEach(t=>x.append(el("span","word",t)));return metti(el("p","msg",d.chi+", hai un solo tentativo!"),d.indizi.length?x:el("p","msg","Nessun indizio è rimasto 😬"))}
  if(d.fase==="esito")return metti(el("p","msg",d.testo),el("p","mut","La parola era"),el("p","word",d.parola));
  return metti(el("p","enorme",d.punti),el("p","msg",(d.punti===1?"punto":"punti")+" su 13. "+d.testo))}
if(d.gioco==="L")return intreccio(metti,cambiata);
 if(d.gioco==="I"){const t={ruoli:"Ognuno guarda il ruolo sul suo telefono",reveal:"Passatevi il telefono: ognuno guarda il suo ruolo",play:"Fatevi le domande. Chi è l'intruso?",vote:"Votate: indicate tutti insieme l'intruso!"};
  if(d.fase==="end")return metti(el("p","msg","L'intruso era "+d.spia),el("p","word",d.luogo));
  return metti(orologio(),el("p","msg",t[d.fase]))}
 metti(el("p","enorme",d.fase==="tick"?d.sillaba:d.fase==="boom"?"💥 BOOM!":"💣"),el("p","msg",d.fase==="tick"?"Di' una parola che contiene queste lettere e passa il telefono":d.fase==="boom"?"Perde chi ha il telefono in mano":"Tutti pronti?"))}
// Intreccio: griglia a sinistra, tempo e quante parole a destra. Le parole arrivano solo alla fine
function intreccio(metti,cambiata){
 if(d.griglia){const x=el("div","intreccio"),g=el("div","griglia"),r=el("div","fianco");d.griglia.forEach(l=>g.append(el("div","lettera",l==="qu"?"Qu":l.toUpperCase())));
  if(d.fase==="verifica")r.append(el("p","msg","Tempo!"),el("p","","Leggete le parole. Quelle contestate si verificano sul telefono."));
  else{r.append(orologio());if(d.carta)r.append(el("p","msg","Scrivete le parole su carta"));else r.append(el("p","mut",d.titolo),persone(d.conti.map(c=>({nome:c.nome,nota:c.n+(c.n===1?" parola":" parole")}))))}
  x.append(g,r);return metti(x)}
 if(d.fase==="conto")return metti(el("p","msg",d.titolo),el("p","","Pronti? La griglia compare a tutti insieme."),orologio());
 if(!d.righe)return metti(el("p","msg","Si contano le parole…"));
 if(d.vincitori){if(cambiata&&audio)vittoria();metti(el("p","enorme","🏆"),el("p","msg",(d.vincitori.length>1?"Vincono insieme ":"Vince ")+d.vincitori.join(" e ")))}else metti(el("p","msg",d.titolo));
 metti(persone(d.righe.map(r=>({nome:r.nome+": "+r.totale,nota:"+"+r.punti+(r.migliore?" · "+r.migliore.toUpperCase():"")}))))}
// Parole vietate: tabellone a sinistra, tempo, carta contestata e punti a destra
function vietate(cambiata,prima){tabellone($("board"),d.posizioni,d.fase==="tover"?-1:d.turno,d.squadre.map(q=>q.av),null,d.fine);
 if(prima&&prima.punti&&audio&&d.punti[d.turno]<prima.punti[d.turno]&&prima.fase==="tplay")buzz(d.buzz);
 const punti=squadre(d.punti);
 if(d.fase==="tready")return lato([el("p","msg","Tocca a "+nome(d.turno)),el("p","mut",(d.chi?"Descrive "+d.chi+". ":"")+"Si arriva a "+d.traguardo+" punti"),punti,invito()]);
 if(d.fase==="tplay")return lato([orologio(),el("p","msg","Descrive "+(d.chi||nome(d.turno))),punti]);
 if(d.fase==="tstop")return lato([el("p","msg","✋ Tempo fermo: mettetevi d'accordo ("+(d.ultima.d>0?"+":"−")+Math.abs(d.ultima.d)+")"),carta(d.ultima.c),d.squadre.length<3?punti:null]);
 if(d.fase==="tend")return lato([el("p","enorme",(d.delta>0?"+":"")+d.delta),el("p","msg","Tempo scaduto per "+nome(d.turno)),punti]);
 lato([faccia(d.turno,"campione"),el("p","msg","🏆 Ha vinto "+nome(d.turno)+"!"),premi()]);if(cambiata&&audio)vittoria()}
function tempo(){const o=document.querySelector(".tempo");if(!o)return;const ms=Math.max(0,scade-Date.now()),n=Math.ceil(ms/1000);
 o.textContent=d&&(d.gioco==="I"||d.gioco==="L"&&d.fase==="play")?(n/60|0)+":"+String(n%60).padStart(2,"0"):n;o.classList.toggle("poco",n<=10);
 if(!n&&scade&&suonato!==scade&&["draw","tplay","play"].includes(d.fase)){suonato=scade;if(audio)gong()}}
setInterval(tempo,100);
// i browser fanno suonare una pagina solo dopo un tasto o un tocco
$("audio").onclick=()=>{audio=true;apri();$("audio").hidden=true;ciao();if(d)suoni()};
// schermata di abbinamento, finché non arriva la partita
$("versione").textContent="Versione "+VERSIONE;$("codice").textContent=io.codice;$("abbina").prepend(qr(pagina("./","tv="+io.codice)));
$("audio").focus();entra();
