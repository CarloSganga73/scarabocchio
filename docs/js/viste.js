// schermate dei giochi in cui ognuno ha il suo telefono. Le usano sia gioca.js sia il telefono principale,
// così chi tiene il principale gioca come gli altri. m: vista, fai(tipo,dati): azione
import {btn,el,tieni} from "./ui.js";
import {difetto} from "./indizi.js";
import {decifra,giocaGriglia,punti} from "./griglia.js";
import {trovata} from "./suoni.js";
const p=(t,cl)=>{const d=document.createElement("p");d.textContent=t;if(cl)d.className=cl;return d};
const riga=(...n)=>{const d=el("");d.className="row";d.append(...n);return d};
const lista=voci=>{const u=document.createElement("ul");u.className="chi";voci.forEach(v=>{const l=document.createElement("li");l.textContent=v;u.append(l)});return u};
const orologio=()=>{const d=p("","big tempo");d.setAttribute("role","timer");return d};
// un tocco solo: il pulsante torna attivo se la risposta si perde
const una=(label,f,cl)=>{const b=btn(label,()=>{b.disabled=true;setTimeout(()=>b.disabled=false,1500);f()},cl);return b};
const cuori=(s,n)=>n>0?s.repeat(n):"–";
let bozza={parola:"",testi:[]};
// Intreccio: le parole trovate restano su questo telefono (anche dopo una ricarica) e si mandano ogni tanto.
// Se tornassero nella vista la schermata si ridisegnerebbe mentre si trascina il dito
// no: parole rifiutate, che a fine manche si possono accettare
let mie={k:"",parole:[],no:[]},fine=0;
export function fineLettere(t){fine=t}
const chiave=m=>m.manche+m.g.join("");
function riprendi(m){if(mie.k===chiave(m))return;mie={k:chiave(m),parole:[],no:[]};try{const x=JSON.parse(sessionStorage.getItem("scarLettere"));if(x?.k===mie.k)mie={...mie,...x}}catch(e){}}
const ricorda=()=>{try{sessionStorage.setItem("scarLettere",JSON.stringify(mie))}catch(e){}},quante=()=>mie.parole.length+mie.no.length;
const gettoni=(parole,cl)=>{const u=document.createElement("ul");u.className="gettoni";parole.forEach(([t,su])=>{const l=document.createElement("li");l.textContent=t;if(su)l.className=cl;u.append(l)});return u};
const quanti=(n,uno,tanti)=>n+" "+(n===1?uno:tanti);
export const VISTE={
 attesa:m=>[p(m.testo,"avviso")],
 numeri(m,fai){const r=[p(`Livello ${m.livello} di ${m.livelli}`,"avviso"),p(`Vite ${cuori("❤️",m.vite)}   Aiuti ${cuori("⭐",m.aiuti)}`)];
  if(m.evento)r.push(p(m.evento,m.errore?"evento male":"evento"));
  if(m.fase==="vinto"||m.fase==="perso")return[p(m.fase==="vinto"?"🏆":"💔","big"),p(m.fase==="vinto"?"Avete vinto!":"Vite finite","big small"),...r.slice(0,1),...r.slice(2),...(m.gioca?[una("Un'altra partita",()=>fai("nuova"))]:[])];
  if(m.fase==="pronti")return[...r,p("Niente parole né gesti. Calate le carte dalla più bassa alla più alta."),lista(m.altri.map(a=>(a.pronto?"✅ ":"… ")+a.nome)),
   ...(m.gioca?[una(m.pronto?"Annulla":"Pronto",()=>fai("pronto"),m.pronto?"alt":"")]:[])];
  r.push(p("Ultima calata"),p(m.pila||"–","big pila"));
  if(m.fase==="aiuto")return[...r,p(`⭐ ${m.da} propone l'aiuto: ognuno scarta la sua carta più bassa.`,"avviso"),
   ...(!m.gioca?[]:m.si?[p("Hai accettato. Si aspettano gli altri…")]:[una("Accetto",()=>fai("accetta")),una("No, si continua",()=>fai("rifiuta"),"alt")])];
  if(m.gioca){if(m.carte.length){const c=el("");c.className="mano";m.carte.forEach(n=>{const s=document.createElement("span");s.textContent=n;c.append(s)});
    r.push(p("Le tue carte"),c,una("Cala il "+m.carte[0],()=>fai("cala",{n:m.carte[0]})))}else r.push(p("Hai finito le carte 👏","avviso"));
   if(m.aiuti>0)r.push(una("⭐ Proponi l'aiuto",()=>fai("aiuto"),"alt"))}
  return[...r,lista(m.altri.map(a=>`${a.nome}: ${a.n} ${a.n===1?"carta":"carte"}`))]},
 // Indizio unico
 scrivi(m,fai){const testa=[p(m.titolo,"mut"),p("La parola misteriosa è"),p(m.parola,"word")];
  if(m.inviato)return[...testa,p("Indizio inviato ✅","avviso"),p("Si aspetta: "+m.mancano.join(", ")),una("Correggi",()=>fai("correggi"),"alt")];
  if(bozza.parola!==m.parola)bozza={parola:m.parola,testi:[]};
  const nota=p("","evento male"),campi=Array.from({length:m.quanti},(_,i)=>{const f=document.createElement("input");f.className="indizio";f.maxLength=24;f.placeholder=m.quanti>1?`Indizio ${i+1}`:"Il tuo indizio";f.setAttribute("aria-label",f.placeholder);f.autocomplete="off";f.value=bozza.testi[i]||"";f.oninput=()=>{bozza.testi[i]=f.value};return f});
  const manda=()=>{const t=campi.map(f=>f.value.trim()),no=t.map(x=>difetto(x,m.parola)).find(Boolean);if(no){nota.textContent=no;return}fai("indizi",{testi:t})};
  return[...testa,p(m.quanti>1?"Scrivi due indizi, una parola ciascuno. Quelli uguali spariscono.":"Scrivi un indizio di una parola sola. Quelli uguali spariscono."),...campi,nota,btn("Invia",manda),una("Nessuno la conosce: cambia parola",()=>fai("cambia"),"alt")]},
 confronta:(m,fai)=>[p(m.titolo,"mut"),p(m.parola,"word"),p("Gli indizi uguali sono già cancellati. Toccate quelli troppo simili, per esempio singolare e plurale."),
  ...m.indizi.map((x,i)=>{const b=btn(x.t,()=>fai("cancella",{k:i}),"alt indizio"+(x.via?" via":""));b.setAttribute("aria-pressed",!!x.via);return b}),una(`Mostra a ${m.chi}`,()=>fai("mostra"))],
 indovina:(m,fai)=>[p(m.titolo,"mut"),p("Hai un solo tentativo: dillo a voce","avviso"),...(m.indizi.length?m.indizi.map(t=>p(t,"word")):[p("Nessun indizio è rimasto 😬")]),una("Passo",()=>fai("passo"),"alt")],
 giudica:(m,fai)=>[p(m.titolo,"mut"),p(m.chi+" prova a indovinare","avviso"),p(m.parola,"word"),p(m.indizi.length?"Vede: "+m.indizi.join(", "):"Non è rimasto nessun indizio."),una("✅ Giusta",()=>fai("giusta")),riga(una("❌ Sbagliata",()=>fai("sbagliata"),"alt"),una("Passa",()=>fai("passo"),"alt"))],
 esito:(m,fai)=>[p(m.titolo,"mut"),p(m.testo,"big small"),p("La parola era"),p(m.parola,"word"),...(m.gioca?[una(m.ultima?"Vedi il risultato":"Prossima carta",()=>fai("avanti"))]:[])],
 fine:(m,fai)=>[p("🏁","big"),p(`${m.punti} ${m.punti===1?"punto":"punti"} su ${m.totale}`,"big small"),p(m.testo,"avviso"),...(m.gioca?[una("Un'altra partita",()=>fai("nuova"))]:[])],
 // Intreccio
 conto:m=>[p(m.titolo,"avviso"),p("Pronti? La griglia compare a tutti insieme."),orologio()],
 lettere(m,fai){riprendi(m);const buona=decifra(m.g,m.sol),conti=p("","conti"),scritta=p("","scritta"),box=el("");box.className="intreccio";scritta.setAttribute("role","status");
  let lista=el(""),mandate=quante()?-1:0,quando=0;
  const manda=()=>{mandate=quante();quando=Date.now();fai("parole",{manche:m.manche,parole:mie.parole,no:mie.no})};
  const aggiorna=()=>{conti.textContent=quanti(mie.parole.length,"parola","parole")+" · "+quanti(mie.parole.reduce((s,w)=>s+punti(w),0),"punto","punti");const l=gettoni(mie.parole.map(w=>[w]));lista.replaceWith(l);lista=l};
  const dice=(t,c)=>{scritta.textContent=t;scritta.className="scritta "+c};
  const v=giocaGriglia(m.g,{cambia:t=>dice(t.toUpperCase(),""),fatta(w){const W=w.toUpperCase();
   if(w.length<3)return dice("","");if(mie.parole.includes(w))return dice(W+" già trovata","gia");if(!buona(w)){if(!mie.no.includes(w)){mie.no.unshift(w);mie.no.length=Math.min(mie.no.length,40);ricorda()}return dice(W+" non c'è","no")}
   mie.parole.unshift(w);ricorda();trovata(w.length);dice(`${W} +${punti(w)}`,"si");aggiorna()}});
  const testa=riga(orologio(),conti);testa.classList.add("testa");box.append(testa,scritta,v.nodo,lista);aggiorna();
  // l'elenco parte al massimo ogni 3 secondi; a tempo scaduto la griglia si ferma da sola, e l'elenco lo chiede la vista «conta»
  const giro=setInterval(()=>{if(!box.isConnected)return clearInterval(giro);if(Date.now()>=fine){clearInterval(giro);v.ferma();dice("Tempo!","");if(mandate!==quante())manda();return}
   if(mandate!==quante()&&Date.now()-quando>3000)manda()},100);return[box]},
 conta(m,fai){if(m.chiede){riprendi(m);setTimeout(()=>fai("parole",{manche:m.manche,parole:mie.parole,no:mie.no,ultimo:true}))}return[p("Tempo!","big small"),p("Si contano le parole…","avviso")]},
 classifica(m,fai){const r=[p(m.titolo,"mut"),p(m.fine?"🏆 "+(m.vincitori.length>1?"Vincono insieme "+m.vincitori.join(" e "):"Vince "+m.vincitori[0]):"Risultato","big small")];
  if(m.nota)r.push(p(m.nota,"evento male"));
  m.righe.forEach(x=>{const d=el(""),n=p("","nome"),b=document.createElement("b");d.className="classifica"+(x.io?" io":"");b.textContent=x.nome;n.append(b,` +${x.punti} · totale ${x.totale}`);d.append(n,x.parole.length?gettoni(x.parole.map(([w,q,sola])=>[w+" "+q,sola]),"sola"):p("Nessuna parola","mut"));r.push(d)});
  r.push(p("In verde le parole trovate da una persona sola: valgono doppio.","mut"));
  if(m.rifiutate.length){r.push(p("Rifiutate dal dizionario","avviso"),p(m.giudice?"Ne esiste qualcuna? Toccatela: vale lo stesso, anche nelle prossime partite. Un altro tocco la toglie.":"Se una esiste, si accetta dal telefono principale.","mut"));
   if(m.giudice){const d=el("");d.className="gettoni";m.rifiutate.forEach(([w,si])=>{const b=btn((si?"✅ ":"")+w,()=>fai("vale",{parola:w}),"alt"+(si?" si":""));b.setAttribute("aria-pressed",si);d.append(b)});r.push(d)}else r.push(gettoni(m.rifiutate.map(([w,si])=>[(si?"✅ ":"")+w,si]),"sola"))}
  if(m.sfuggite.length)r.push(p("Nessuno ha visto…","avviso"),gettoni(m.sfuggite.map(w=>[w])));
  if(m.gioca)r.push(una(m.fine?"Un'altra partita":"Prossima manche",()=>fai(m.fine?"nuova":"avanti")));return r},
 // L'intruso, con il ruolo su ogni telefono
 ruolo(m,fai){const vedi=()=>tieni("Tieni premuto: il tuo ruolo",()=>m.ruolo);
  if(m.fase==="ruoli")return[p("Guarda il tuo ruolo senza farlo vedere","avviso"),...vedi(),una(m.visto?"✅ Visto. Si aspettano: "+m.mancano.join(", "):"Ho visto",()=>fai("visto"),m.visto?"alt":"")];
  if(m.fase==="play")return[p("Fatevi le domande. Comincia "+m.primo+".","avviso"),orologio(),...vedi(),una("Votiamo adesso",()=>fai("vota"),"alt")];
  return[p("Indicate tutti insieme chi è l'intruso. Se si scopre da solo, può tentare di indovinare il luogo.","avviso"),una("Rivela",()=>fai("rivela"))]},
 tavolo:m=>[p(m.testo,"avviso"),...(m.left?[orologio()]:[])],
 svelato:(m,fai)=>[p("L'intruso era"),p(m.spia,"word"),p("Il luogo era"),p(m.luogo,"word"),...(m.gioca?[una("Un altro giro",()=>fai("nuova"))]:[])]
};
