// schermate dei giochi in cui ognuno ha il suo telefono. Le usano sia gioca.js sia il telefono principale,
// così chi tiene il principale gioca come gli altri. m: vista, fai(tipo,dati): azione
import {btn,el,tieni} from "./ui.js";
import {difetto} from "./indizi.js";
const p=(t,cl)=>{const d=document.createElement("p");d.textContent=t;if(cl)d.className=cl;return d};
const riga=(...n)=>{const d=el("");d.className="row";d.append(...n);return d};
const lista=voci=>{const u=document.createElement("ul");u.className="chi";voci.forEach(v=>{const l=document.createElement("li");l.textContent=v;u.append(l)});return u};
const orologio=()=>{const d=p("","big tempo");d.setAttribute("role","timer");return d};
// un tocco solo: il pulsante torna attivo se la risposta si perde
const una=(label,f,cl)=>{const b=btn(label,()=>{b.disabled=true;setTimeout(()=>b.disabled=false,1500);f()},cl);return b};
const cuori=(s,n)=>n>0?s.repeat(n):"–";
let bozza={parola:"",testi:[]};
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
 // L'intruso, con il ruolo su ogni telefono
 ruolo(m,fai){const vedi=()=>tieni("Tieni premuto: il tuo ruolo",()=>m.ruolo);
  if(m.fase==="ruoli")return[p("Guarda il tuo ruolo senza farlo vedere","avviso"),...vedi(),una(m.visto?"✅ Visto. Si aspettano: "+m.mancano.join(", "):"Ho visto",()=>fai("visto"),m.visto?"alt":"")];
  if(m.fase==="play")return[p("Fatevi le domande. Comincia "+m.primo+".","avviso"),orologio(),...vedi(),una("Votiamo adesso",()=>fai("vota"),"alt")];
  return[p("Indicate tutti insieme chi è l'intruso. Se si scopre da solo, può tentare di indovinare il luogo.","avviso"),una("Rivela",()=>fai("rivela"))]},
 tavolo:m=>[p(m.testo,"avviso"),...(m.left?[orologio()]:[])],
 svelato:(m,fai)=>[p("L'intruso era"),p(m.spia,"word"),p("Il luogo era"),p(m.luogo,"word"),...(m.gioca?[una("Un altro giro",()=>fai("nuova"))]:[])]
};
