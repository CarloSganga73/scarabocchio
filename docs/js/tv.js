// TV o portatile: mostra la partita, non decide nulla. Le parole in gioco non le riceve mai.
// Deve funzionare su browser di qualche anno fa: niente sintassi recente (?. ?? ??=)
import {CAT,COL,GAMES} from "./dati.js";
import {codice,collega} from "./rete.js";
import {apri,buzz,dado,evviva,gong,metro,salto,stopMetro,vittoria} from "./suoni.js";
import {cubo,tabellone,tiro} from "./tabellone.js";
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
 rete=collega(io.stanza,["state","chi"],{addio:{id:io.id,s},connesso:ciao,messaggio(k,m){if(k==="chi")return ciao();ricevi(m)}})}
const stato=t=>{$("st").textContent=t};
function ricevi(m){const prima=d;d=m;const fine=Date.now()+(m.left||0);
 // il ritmo del metronomo non riparte per differenze di pochi millisecondi
 if(!m.left)scade=0;else if(Math.abs(fine-scade)>500)scade=fine;
 if(m.fase==="tiro"){if(prima&&!$("wrap").hidden&&m.tiro&&m.tiro.n!==ultimoTiro){ultimoTiro=m.tiro.n;lancia(m)}return}
 if(m.tiro)ultimoTiro=m.tiro.n;
 if(anima)return;const f=JSON.stringify(Object.assign({},m,{left:0}));if(f!==firma){firma=f;disegna(prima)}suoni()}
async function lancia(m){anima=true;stopMetro();const c=$("scena");c.innerHTML="";const x=cubo();c.append(x);c.hidden=false;x.offsetWidth;
 lato([el("p","msg",m.squadre[m.turno].nome+" tira il dado!")]);
 await tiro(x,m.tiro.i,m.tiro.da,m.tiro.a,m.tiro.v,audio?{dado,salto}:{dado(){},salto(){}});
 c.hidden=true;anima=false;firma="";if(d.fase!=="tiro")ricevi(d)}
function suoni(){if(!audio)return;if(scade&&["draw","tplay","play"].includes(d.fase))metro(scade);else stopMetro()}
const lato=nodi=>{const x=$("lato");x.innerHTML="";nodi.forEach(n=>{if(n)x.append(n)})};
const nome=i=>d.squadre[i]?d.squadre[i].nome:"";
function squadre(punti){const u=el("ul","squadre");d.squadre.forEach((q,i)=>{const l=el("li",i===d.turno&&d.fase!=="prepara"?"on":"");l.style.background=COL[i];
 const t=el("div");t.append(el("b","",q.nome),el("small","",q.telefoni.join(", ")));l.append(t);if(punti)l.append(el("strong","",punti[i]));u.append(l)});return u}
const orologio=()=>d.left?el("div","tempo"):null;
function carta(c){const k=el("div","tcard");k.append(el("h2","",c[0]));const u=el("ul");c.slice(1).forEach(w=>u.append(el("li","",w)));k.append(u);return k}
const invito=()=>{const x=el("div","invito");x.append(qr(pagina("gioca.html",d.stanza)),el("p","","Inquadra per entrare in una squadra"));return x};
function parolaFinita(){if(!d.parola)return null;const x=el("div");x.append(el("p","mut","La parola era"),el("p","word",d.parola));return x}
function disegna(prima){const tav=d.gioco==="D"||d.gioco==="M",inizio=!d.gioco||d.fase==="menu"||d.fase==="prepara",g=GAMES.find(x=>x[0]===d.gioco);
 $("abbina").hidden=true;$("wrap").hidden=!(tav&&!inizio);$("grande").hidden=tav&&!inizio;$("lato").hidden=!(tav&&!inizio);$("titolo").textContent=g?g[1]+" "+g[2]:"Scarabocchio";
 const G=$("grande");G.innerHTML="";const metti=(...n)=>n.forEach(x=>{if(x)G.append(x)}),cambiata=!prima||prima.fase!==d.fase;
 if(!d.gioco)return metti(el("p","msg","📺 TV collegata"),el("p","mut","Scegliete un gioco dal telefono principale"));
 if(d.fase==="prepara")return metti(...(d.squadre.length?[invito(),squadre()]:[el("p","msg","Si comincia dal telefono principale")]));
 if(tav){tabellone($("board"),d.posizioni,d.turno);const M=d.gioco==="M",chi=d.tutti?"Tutti giocano":"Tocca a "+nome(d.turno),k=d.tutti&&CAT[d.sub]?d.sub:d.cat,tag=el("p","tag",CAT[k]);tag.style.background="var(--"+k+")";
  if(d.fase==="end"){lato([el("p","enorme","🏆"),el("p","msg","Ha vinto "+nome(d.turno)+"!"),parolaFinita()]);if(cambiata&&audio)vittoria();return}
  const testi={word:chi,conto:"Pronti?",leggi:"Chi "+(M?"mima":"disegna")+" legge la parola…",draw:d.tutti?"Tutti giocano!":"Sta "+(M?"mimando ":"disegnando ")+nome(d.turno),
   judge:d.proposta!=null?"✋ "+nome(d.proposta)+": indovinato?":"Stop!",roll:"Bravi! "+nome(d.turno)+" tira il dado"};
  if(cambiata&&audio&&d.fase==="roll")evviva();
  return lato([el("p","msg",testi[d.fase]),tag,orologio(),parolaFinita(),squadre(),d.fase==="word"?invito():null])}
 if(d.gioco==="T"){metti(squadre(d.punti));
  if(prima&&prima.punti&&audio&&d.punti[d.turno]<prima.punti[d.turno]&&prima.fase==="tplay")buzz();
  if(d.fase==="tready")metti(el("p","msg","Tocca a "+nome(d.turno)),el("p","mut",(d.chi?"Descrive "+d.chi+". ":"")+"Si arriva a "+d.traguardo+" punti"),invito());
  else if(d.fase==="tplay")metti(orologio(),el("p","msg","Descrive "+(d.chi||nome(d.turno))));
  else if(d.fase==="tstop")metti(el("p","msg","✋ Tempo fermo: mettetevi d'accordo ("+(d.ultima.d>0?"+":"−")+Math.abs(d.ultima.d)+")"),carta(d.ultima.c));
  else if(d.fase==="tend")metti(el("p","enorme",(d.delta>0?"+":"")+d.delta),el("p","msg","Tempo scaduto per "+nome(d.turno)));
  else{metti(el("p","enorme","🏆"),el("p","msg","Ha vinto "+nome(d.turno)+"!"));if(cambiata&&audio)vittoria()}
  return}
 if(d.gioco==="I"){const t={reveal:"Passatevi il telefono: ognuno guarda il suo ruolo",play:"Fatevi le domande. Chi è l'intruso?",vote:"Votate: indicate tutti insieme l'intruso!"};
  if(d.fase==="end")return metti(el("p","msg","L'intruso era il giocatore "+d.spia),el("p","word",d.luogo));
  return metti(orologio(),el("p","msg",t[d.fase]))}
 metti(el("p","enorme",d.fase==="tick"?d.sillaba:d.fase==="boom"?"💥 BOOM!":"💣"),el("p","msg",d.fase==="tick"?"Di' una parola che contiene queste lettere e passa il telefono":d.fase==="boom"?"Perde chi ha il telefono in mano":"Tutti pronti?"))}
function tempo(){const o=document.querySelector(".tempo");if(!o)return;const ms=Math.max(0,scade-Date.now()),n=Math.ceil(ms/1000);
 o.textContent=d&&d.gioco==="I"?(n/60|0)+":"+String(n%60).padStart(2,"0"):n;o.classList.toggle("poco",n<=10);
 if(!n&&scade&&suonato!==scade&&["draw","tplay","play"].includes(d.fase)){suonato=scade;if(audio)gong()}}
setInterval(tempo,100);
// i browser fanno suonare una pagina solo dopo un tasto o un tocco
$("audio").onclick=()=>{audio=true;apri();$("audio").hidden=true;ciao();if(d)suoni()};
// schermata di abbinamento, finché non arriva la partita
$("codice").textContent=io.codice;$("abbina").prepend(qr(pagina("./","tv="+io.codice)));
$("audio").focus();entra();
