# Intreccio

Chiesto il 28/12/2026, prototipo provato il 29/12/2026. Approvato il 29/12/2026, realizzato nella v23.

## Scopo
Un gioco di parole in cui si gioca tutti nello stesso momento, senza turni: si uniscono le lettere vicine
di una griglia 4×4 per trovare più parole possibile. Deve funzionare sia con un telefono a testa sia con
un telefono solo in mezzo al tavolo.

Fuori da questa versione: caselle bonus e valore delle lettere, partite a distanza, classifiche nel tempo,
griglie 5×5, proposta di parole nuove dal gioco.

## Regole
- Lettere vicine anche in diagonale; ogni casella una volta sola per parola. Almeno 3 lettere.
- Gli accenti non contano (CITTA vale «città»). La Q è una casella «Qu» e conta due lettere.
- Valgono plurali e verbi coniugati. Non valgono i nomi propri.
- Punti: 3 lettere 1, 4 lettere 2, 5 lettere 4, 6 lettere 6, 7 lettere 9, da 8 in su 12.
- **Doppi se la parola l'ha trovata una persona sola.**
- 2 minuti a manche; nella preparazione si può scegliere 1 o 3.

## Un telefono a testa
2-8 giocatori, 3 manche. Si entra come in Numeri in silenzio: QR e nome. Chi tiene il principale gioca come
gli altri; se non scrive il nome, quel telefono fa solo da tavolo.

1. **Conto**: 3 secondi, così la griglia compare a tutti insieme.
2. **Gioco**: griglia, tempo, parola in corso, punti e parole trovate. L'esito di ogni parola è immediato:
   verde buona, giallo già trovata, rosso non c'è. I punti qui sono senza raddoppio, che si sa solo alla fine.
3. **Risultato**: classifica della manche e totale, le parole di ciascuno con i raddoppi in evidenza, e fino a
   8 parole comuni che nessuno ha visto. Chiunque può far partire la manche dopo.
4. Dopo la terza manche vince il totale più alto; a pari punti si vince insieme.

Chi arriva a partita iniziata entra nella successiva. Se un telefono si scollega, le parole già mandate restano.

### Swipe
- Si trascina il dito e si solleva per confermare; tornando sulla penultima lettera si toglie l'ultima.
- In alternativa si toccano le lettere una alla volta; toccando di nuovo l'ultima si conferma.
- Una lettera conta solo se il dito passa entro mezza casella dal centro. Se conta tutta la casella, in
  diagonale si prendono quelle accanto: nella simulazione si leggeva giusto meno di metà delle parole, contro
  il 99% con il cerchio e un dito normale.
- Si controllano anche i punti intermedi, perché un dito veloce ne lascia pochi.
- La griglia resta ad almeno 24 pixel dai bordi, dove i telefoni usano lo swipe per tornare indietro. La pagina
  non scorre mentre si trascina.

## Un telefono solo
Ognuno scrive le parole su carta. Il telefono:

1. mostra griglia e tempo; «Gira le lettere» le ruota di un quarto per chi siede dagli altri lati;
2. a tempo scaduto (o con «Fine del tempo», da toccare due volte) suona il gong e passa alla verifica;
3. **verifica le parole contestate**: si scrive la parola e risponde «vale N punti» mostrando il percorso, oppure
   «non è sulla griglia», «non è nel dizionario», «troppo corta»;
4. «Nuova griglia» ricomincia. La tabella dei punti è in vista; il conto lo fanno i giocatori, leggendo le
   parole ad alta voce per trovare i raddoppi.

Funziona anche senza collegamento, se il gioco è già stato aperto una volta con la rete.

## TV
Durante la manche mostra la griglia in grande, il tempo e quante parole ha trovato ciascuno, **mai quali**. Alla
fine la classifica e la parola migliore di ciascuno. Con un telefono solo mostra griglia e tempo.

## Dizionario
- Fonte: **Morph-it! 0.4.8** (Marco Baroni ed Eros Zanchetta, Università di Bologna), licenza CC BY-SA 2.0 e LGPL,
  verificata il 29/12/2026 sulla pagina ufficiale. Si usa la CC BY-SA 2.0.
- Si tengono le forme da 3 a 12 lettere, senza accenti, nomi propri, sigle e simboli. Con le aggiunte sono 292.364 parole.
- Agli autori risulta che mancano parole di tutti i giorni. Delle 4.326 parole singole usate negli altri giochi ne
  mancano 452, per esempio zebra, capra e giraffa: si aggiungono a mano, con i plurali.
- File `docs/dizionario.txt`: parole in ordine, ognuna scritta come «quante lettere ha in comune con la precedente»
  più il resto. 755 KB, 120 compressi.
- `docs/dizionario-licenza.txt` con autori, licenza e modifiche fatte; citazione anche nelle istruzioni del gioco.
  La licenza riguarda l'elenco, non il codice.
- Dalla v25 si aggiunge il **Wikizionario** in italiano (CC BY-SA 4.0): a Morph-it! mancavano troppe parole comuni.
  L'elenco unito è CC BY-SA 4.0.
- Lo prepara `strumenti/dizionario.mjs`, da lanciare a mano con il file di Morph-it!, che non va nel repository. Le
  aggiunte stanno in `strumenti/aggiunte.txt`, le parole da escludere in `strumenti/escluse.txt`.

## Griglia
- Lettere a caso secondo la frequenza nelle parole del gioco, con 5-9 vocali.
- Si accetta con 90-250 parole possibili, di cui almeno 8 comuni da 4 lettere in su.
- Il dizionario si scorre una volta sola provando 6 griglie insieme, senza costruire un albero in memoria. Sul PC
  bastano circa 40 ms e nel 96% dei casi almeno una griglia va bene; altrimenti si ripete. Con il
  processore rallentato 10 volte ci mette meno di mezzo secondo. Si prepara prima del conto alla rovescia.
- Le parole «che nessuno ha visto» si scelgono solo tra quelle comuni del gioco: così non compaiono mai parole
  volgari o rarissime.

## Scelte
| Scelta | Alternativa scartata | Perché |
|---|---|---|
| Punti per lunghezza, doppi se unica | parole uguali azzerate | scoraggia i meno esperti |
| | valore delle lettere e caselle bonus | troppo vicino a giochi in commercio |
| Un telefono solo: griglia, tempo e verifica | gara contro il proprio record | si gioca comunque tutti insieme |
| Dizionario solo sul principale, agli altri le soluzioni in codice | dizionario su ogni telefono | meno da scaricare, esito comunque immediato |
| | ogni parola chiesta al principale | attese, e il broker accetta pochi messaggi |

## Per chi lo realizza
- Sigla del gioco `L`. File nuovi: `giochi/intreccio.js` (partita, solo principale), `griglia.js` (swipe e disegno,
  per principale e telefoni), `dizionario.js` (caricamento e soluzione, solo principale). Vista `lettere` in
  `viste.js`; `L` nell'elenco di `persone()` in `telefoni.js`; `dati.js`, `istruzioni.js`, `sw.js`, `tv.js`, `CLAUDE.md`.
- Con i telefoni la partita ha `S.giocatori`; con un telefono solo no, come L'intruso e La bomba.
- **La vista del gioco non deve cambiare durante la manche**, altrimenti la schermata si ridisegna sotto il dito. Le
  parole trovate restano sul telefono (anche in `sessionStorage`, per una ricarica) e non tornano nella vista.
- Vista: griglia, tempo rimasto e soluzioni come codici da 24 bit calcolati su griglia e parola, circa 1,5 KB. Il
  codice evita che le soluzioni si leggano per caso; non è una protezione da chi vuole barare davvero.
- Azione `parole` `{manche,parole}`: l'elenco intero, al massimo ogni 3 secondi se è cambiato e subito a tempo
  scaduto. Il principale lo ricontrolla con le soluzioni vere, ignora le altre manche, salva e aggiorna la TV senza
  ridisegnare. A tempo scaduto aspetta 3 secondi gli ultimi elenchi, poi conta.
- Il telefono blocca la griglia da solo a tempo scaduto, anche se il principale non risponde.
- `state` porta griglia e conteggi, mai parole prima del risultato. `tv.js` resta senza sintassi recente.
- Il dizionario si carica aprendo il gioco, non all'avvio. Se non arriva: avviso e «Riprova»; gli altri giochi non
  ne risentono.
- Suoni: colpetto a ogni parola buona, metronomo solo negli ultimi 15 secondi, gong alla fine.
- Sugli schermi bassi, durante la manche, vale la schermata compatta già usata in Parole vietate.

## Prove
- Dizionario: ordine, sole lettere, nessun doppione; ci sono zebra, capre, mangiarlo, citta; licenza presente.
- Soluzione: uguale a un confronto diretto parola per parola su più griglie, compresa una con «Qu».
- Swipe: diagonali, ritorno indietro, dito veloce, tocchi singoli, due dita insieme, uscita dalla griglia; su 390×844,
  360×640 e 320×520 la griglia sta tutta nello schermo e la pagina non scorre.
- Partita con 3 telefoni e TV: raddoppi, tre manche, pareggio, parole fuori tempo e inventate rifiutate, ricarica a
  metà manche, telefono che si scollega.
- Nessuna parola nei messaggi alla TV prima del risultato; con 8 telefoni si resta nel limite del broker.
- Un telefono solo: tempo, giro delle lettere, le quattro risposte della verifica, ricarica, uso senza rete.
- Prima di andare online: provare su un telefono vero quanto ci mette a preparare la griglia.
