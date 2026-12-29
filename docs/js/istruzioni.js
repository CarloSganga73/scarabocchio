// istruzioni dei giochi, in un foglio sopra la pagina: si aprono anche a partita in corso senza interromperla
import {GAMES} from "./dati.js";
import {btn,el} from "./ui.js";
import {VERSIONE} from "./versione.js";
const TAB=["Al via tutte le pedine sono sulla prima casella. Il colore della casella dice la categoria: persone, animali e luoghi; oggetti; azioni; difficile; tutti giocano.",
 "Chi è di turno guarda la parola tenendo premuto, poi tocca «Via!». Se il tempo finisce il turno passa alla squadra dopo.",
 "Se la squadra indovina, il suo personaggio tira il dado, avanza e si gioca ancora.",
 "Nelle caselle «Tutti giocano» una persona per squadra lavora sulla stessa parola: la prima squadra che indovina tira il dado.",
 "Le caselle con il «?» nascondono una sorpresa, che si scopre arrivandoci: scivolo (indietro di 3), molla (avanti di 3), scambio di posto con un'altra squadra o una sfida per il turno dopo. Si possono togliere nella preparazione.",
 "Vince chi arriva sulla casella FINE e lì indovina ancora una parola."];
const REA=" Quando non tocca a te puoi mandare una reazione (pomodoro, applausi, cuore, risata, sonno): vola sulla TV o, senza TV, sul telefono principale. A fine partita ogni squadra riceve un premio.";
const TEL="Con un telefono per squadra: chi disegna o mima tocca «Disegno io» o «Mimo io». Quando tutti sono pronti la parola compare per 5 secondi e il tempo parte da solo. «Indovinato!» ferma il tempo e si conferma dal telefono principale, che gioca per le squadre senza altri telefoni. Se vuoi giocare con una squadra precisa, sceglila sotto il QR: «Questo telefono gioca con»."+REA;
const I={
 D:{serve:"2-4 squadre, carta e matite. Un telefono basta.",scopo:"Fai indovinare la parola alla tua squadra disegnando.",regole:TAB,vietato:"Niente lettere, numeri, parole o gesti.",telefoni:TEL},
 M:{serve:"2-4 squadre. Un telefono basta.",scopo:"Fai indovinare la parola alla tua squadra mimando.",regole:TAB,vietato:"Niente parole, suoni o labiale.",telefoni:TEL},
 T:{serve:"2-4 squadre. Un telefono basta.",scopo:"Fai indovinare più parole possibile senza usare le 5 vietate.",
  regole:["Chi descrive ha la carta; un avversario la controlla.","Indovinata: +1. Parola vietata: BUZZ, −1. Passa: 0.","Dopo un BUZZ il pulsante si ferma per 3 secondi, così due avversari non tolgono due punti.",
   "La lente 🔍 mostra la carta a tutto schermo, con i pulsanti: la scelta resta anche per le carte dopo.","A fine turno la pedina avanza di una casella per ogni punto, e torna indietro se i BUZZ sono di più.",
   "«Contesta» ferma il tempo: si vede l'ultima carta e si decide se il punto resta. Ogni punto si contesta una volta sola.","Vince chi arriva alla casella FINE a giro completo, da solo in testa."],
  vietato:"Niente parole vietate, loro parti, gesti o suoni.",telefoni:"Chi tocca «Descrivo io» riceve la carta, gli avversari vedono la carta e il BUZZ, i compagni solo il tempo. Anche il telefono principale può stare in una squadra: si sceglie sotto il QR."+REA},
 N:{serve:"2-6 giocatori, ognuno con il suo telefono.",scopo:"Tutti insieme calate le carte in ordine crescente, senza comunicare.",
  regole:["Le carte vanno da 1 a 100. Al primo livello ne avete una a testa, al secondo due, e così via.","Quando tutti toccano «Pronto» si comincia. Non ci sono turni: chi pensa di avere la più bassa la cala.",
   "Se qualcuno aveva una carta più bassa si perde una vita e le carte saltate si scartano.","Aiuto ⭐: se accettano tutti, ognuno scarta la sua carta più bassa, in vista.",
   "Si parte con una vita a testa e un aiuto. Superando i livelli 2, 5 e 8 si vince un aiuto, il 3, il 6 e il 9 una vita.","Si vince superando tutti i livelli: 12 in due, 10 in tre, 8 da quattro in su."],
  vietato:"Niente parole, gesti o segnali sui numeri che avete."},
 U:{serve:"3-7 giocatori, ognuno con il suo telefono.",scopo:"Tutti insieme fate più punti possibile in 13 carte.",
  regole:["A turno uno indovina e non vede la parola misteriosa. Gli altri scrivono di nascosto un indizio di una parola sola (due indizi se giocate in tre).",
   "Gli indizi uguali spariscono da soli. Quelli troppo simili, come singolare e plurale, li cancellate voi con un tocco.","Chi indovina vede gli indizi rimasti e ha un solo tentativo, a voce. Oppure passa.",
   "Giusta: 1 punto. Passata: 0. Sbagliata: si perde anche la carta dopo."],
  vietato:"Niente parola misteriosa negli indizi e niente accordi mentre si scrive."},
 L:{serve:"2-8 giocatori, ognuno con il suo telefono; oppure un telefono solo, carta e penne.",scopo:"Trovate più parole possibile unendo le lettere vicine della griglia.",
  regole:["Le lettere si uniscono in ogni direzione, anche in diagonale. Ogni casella si usa una volta sola per parola. Servono almeno 3 lettere; «Qu» ne vale due.","Trascinate il dito da una lettera all'altra e sollevatelo per confermare; tornando indietro si toglie l'ultima. Oppure toccate le lettere una alla volta, e di nuovo l'ultima per confermare.",
   "Valgono plurali e verbi coniugati. Gli accenti non contano: «citta» va bene per «città».","Punti: 3 lettere 1, 4 lettere 2, 5 lettere 4, 6 lettere 6, 7 lettere 9, da 8 in su 12. Se una parola l'ha trovata una persona sola vale doppio.","Tre manche: vince il totale più alto.","Al dizionario manca qualche parola. A fine manche si vedono quelle rifiutate: se una esiste, un tocco sul telefono principale la fa valere, anche nelle partite dopo.",
   "Con un telefono solo: mettetelo in mezzo e scrivete le parole su carta. «Gira le lettere» aiuta chi siede dagli altri lati. A tempo scaduto leggete le parole; se una è contestata, il telefono dice se vale."],
  vietato:"Niente nomi propri.",telefoni:'Sulla TV si vedono la griglia e quante parole ha trovato ciascuno.</p><p class="mut">Parole ricavate da <a href="https://docs.sslmit.unibo.it/doku.php?id=resources:morph-it">Morph-it!</a> di Marco Baroni ed Eros Zanchetta e dal <a href="https://it.wiktionary.org/">Wikizionario</a>, <a href="dizionario-licenza.txt">licenza CC BY-SA 4.0</a>.'},
 I:{serve:"3-12 giocatori. Un telefono basta; meglio uno a testa.",scopo:"Scoprite chi è l'unico a non sapere dove vi trovate. L'intruso deve restare nascosto.",
  regole:["Ognuno guarda il suo ruolo tenendo premuto: il luogo, oppure «Sei l'intruso».","A turno fatevi domande sul luogo, senza essere troppo chiari.","A tempo scaduto, o quando volete, indicate tutti insieme chi è l'intruso, poi toccate «Rivela».","L'intruso vince se non viene scoperto, o se una volta scoperto indovina il luogo."],
  telefoni:"Se ognuno ha il suo telefono il ruolo compare lì, senza passarselo."},
 B:{serve:"Da 2 giocatori in su, un telefono.",scopo:"Non avere il telefono in mano quando scoppia la bomba.",
  regole:["Accendi la miccia: compaiono alcune lettere.","Di' una parola che le contiene e passa subito il telefono.","Lo scoppio arriva tra 20 e 60 secondi: il ticchettio non dice quanto manca.","Perde chi ha il telefono in mano."],vietato:"Niente parole già dette."}};
function scheda(k){const g=GAMES.find(x=>x[0]===k),i=I[k],d=el(`<h2>${g[1]} ${g[2]}</h2><p><b>Cosa serve.</b> ${i.serve}</p><p><b>Scopo.</b> ${i.scopo}</p><ol>${i.regole.map(r=>`<li>${r}</li>`).join("")}</ol>${i.vietato?`<p><b>Vietato.</b> ${i.vietato}</p>`:""}${i.telefoni?`<p><b>Con più telefoni.</b> ${i.telefoni}</p>`:""}`);d.className="scheda";return d}
// k: gioco da mostrare; senza, l'elenco di tutti
export function istruzioni(k){document.getElementById("foglio")?.remove();const f=el("");f.id="foglio";f.setAttribute("role","dialog");f.setAttribute("aria-modal","true");f.setAttribute("aria-label","Istruzioni");
 const chiudi=()=>f.remove(),c=el("");c.className="card";f.append(c);f.onclick=e=>{if(e.target===f)chiudi()};f.onkeydown=e=>{if(e.key==="Escape")chiudi()};
 if(k)c.append(scheda(k),btn("Tutte le istruzioni",()=>istruzioni(),"alt"));
 else{c.append(el('<p class="big small">📖 Istruzioni</p>'));for(const [g,i,t] of GAMES)c.append(btn(i+" "+t,()=>istruzioni(g),"alt"));c.append(el(`<p class="mut">Per giocare in più persone: «Collega telefoni e TV» nel menu.<br>Versione ${VERSIONE}</p>`))}
 const x=btn("Chiudi",chiudi);c.append(x);document.body.append(f);x.focus({preventScroll:true})}
