# Scarabocchio

Web app in italiano per giocare in compagnia a giochi da tavolo usando il telefono.
Sito statico (HTML, CSS, JS senza build), pubblicato con GitHub Pages dalla cartella `docs/` del ramo `main`.

## Regole di lavoro
- Testi dell'interfaccia in italiano.
- Non usare marchi (Pictionary, Taboo, ecc.) né grafica o carte di giochi commerciali. Parole e carte sono originali.
- Il repository è pubblico: niente dati personali o segreti.
- A ogni modifica dei file in `docs/` alzare la versione in `docs/js/versione.js` (si legge nelle pagine) e in `docs/sw.js` (nome della cache), uguali, e aggiornare l'elenco dei file in `sw.js`. Lo controlla la prova `senza_rete`.
- Un gioco nuovo, o una regola che cambia, va anche in `docs/js/istruzioni.js`.
- Il gioco a telefono singolo deve continuare a funzionare anche se il collegamento tra telefoni non va.
- Prima di un push: `python3 tests/test_giochi.py` (con i nomi delle prove per eseguirne solo alcune).
- I documenti di progetto stanno in `progetto/`, non in `docs/`: tutto ciò che è in `docs/` va online.

## File
- `docs/index.html`, `style.css`: la pagina del telefono principale
- `docs/gioca.html`: telefono di un giocatore, uno per persona, dal QR
- `docs/tv.html`, `tv.css`: TV o portatile (su GitHub Pages risponde anche a `/tv`)
- `docs/buzzer.html`: buzzer che fa solo il suono; con un codice stanza porta a `gioca.html` (vecchi QR)
- `docs/js/`: moduli JavaScript nativi, senza build
  - `main.js` avvio e scelta della schermata; `stato.js` partita in corso (`S`, si sostituisce con `setS`) e `render()`
  - `telefoni.js` telefoni e TV collegati, QR, invio delle viste; ogni gioco si registra con `registra`
  - `ui.js` pulsanti, timer, coriandoli; `suoni.js`; `rete.js` collegamento MQTT; `dati.js` categorie, colori e giochi (lo carica anche la TV); `parole.js` parole, carte, luoghi, sillabe (solo il principale: per aggiungerne basta scriverle in fondo a un elenco, la prova `elenchi` trova errori e doppioni); `mazzo.js` pesca senza ripetere, anche nelle partite dopo (`scarUscite` in localStorage); `scheda.js` carta di Parole vietate a tutto schermo (sugli schermi bassi, durante il turno, la classe `turno` toglie il titolo e stringe la schermata); `tabellone.js` caselle, pedine, dado e andature; `avatar.js` personaggi disegnati (con `docs/avatar.css`, animazioni uguali su telefoni e TV); `reazioni.js` disegni e volo delle reazioni; `premi.js` conteggi della partita (`S.teams[i].c`, `S.dita`) e premi finali, solo sul principale; `versione.js`; `istruzioni.js` foglio con le regole di ogni gioco (pulsante "?")
  - giochi a giocatori singoli: `persone.js` (chi gioca e schermata del principale), `viste.js` (schermate, le stesse sul principale e su `gioca.js`), `indizi.js` (indizi validi e uguali)
  - `giochi/`: `squadre.js` (preparazione), `disegno.js` (anche Mimo), `vietate.js`, `intruso.js`, `bomba.js`, `numeri.js`, `unico.js`, `intreccio.js`
  - Intreccio: `griglia.js` (gesti, percorsi, punti; anche sui telefoni), `dizionario.js` (griglie nuove e soluzioni, solo il principale)
- `docs/dizionario.txt` (CC BY-SA 4.0, da Morph-it! e dal Wikizionario): non si modifica a mano. Lo scrive `strumenti/dizionario.mjs`, che vuole anche l'elenco di `strumenti/wikizionario.py`, con `aggiunte.txt` ed `escluse.txt` accanto. Il progetto del gioco è in `progetto/2026-12-29-intreccio.md`
  - `gioca.js`, `tv.js`: le altre due pagine; `mqtt-mini.js`: client MQTT per la TV, perché `mqtt.min.js` usa sintassi recente
- La TV ha spesso un browser vecchio: `tv.js`, `mqtt-mini.js`, `rete.js`, `suoni.js`, `tabellone.js`, `dati.js`, `versione.js`, `avatar.js`, `reazioni.js`, `tv.css` e `avatar.css` evitano la sintassi recente (lo controlla la prova `sintassi_tv`)
- `docs/sw.js`, `manifest.json`: PWA (rete prima, cache se offline); la copia la creano la pagina principale e `gioca.html`
- `docs/mqtt.min.js` (MQTT.js, MIT), `qr.js` (qrcode-generator, MIT), `fonts/` (Lilita One e Fredoka, OFL)

## Giochi
- **Disegno / Mimo**: 2-4 squadre, 30 caselle, categorie P, O, A, D, T (tutti giocano). Se si indovina si tira il dado e si continua, altrimenti passa il turno. Sulla casella finale vince chi indovina ancora. La parola si vede tenendo premuto. Turni di 30, 60 o 90 s. Il personaggio della squadra lancia il dado e avanza con un'andatura a caso, la stessa su telefono e TV (`S.tiro.stile`); con 1 inciampa, con 6 esulta, chi è già sulla casella si spaventa.
  Caselle a sorpresa: sette per partita (`S.sorprese`), mai vicine, dalla 5 alla 27; si tolgono nella preparazione. Arrivandoci: scivolo (−3), molla (+3), scambio con un'altra squadra (non se è sulla casella finale) o sfida per il turno dopo (`S.sfida`). Mai due uguali di fila; se si finisce su un'altra casella a sorpresa non succede nulla.
- **Parole vietate**: parola con 5 vietate. Indovinata +1, BUZZ -1, Passa 0. Stesso tabellone di Disegno, senza categorie né sorprese: una casella per punto, la pedina si muove a fine turno (`S.teams[i].pos`), anche indietro. Traguardo 11, 23 o 29 punti, così le righe da 6 sono sempre intere; si decide a giro completo, con un primo posto unico.
- **Numeri in silenzio**: 2-6 giocatori, tutti insieme. Carte da 1 a 100, tante a testa quanto il livello, da calare in ordine senza parlare. Fuori ordine: una vita in meno e le carte saltate si scartano. Aiuto: se accettano tutti, ognuno scarta la più bassa. Si vince a 12, 10 o 8 livelli (2, 3, 4+ giocatori).
- **Indizio unico**: 3-7 giocatori, 13 carte, tutti insieme. Uno indovina, gli altri scrivono un indizio (due se si è in tre); quelli uguali spariscono, quelli simili si cancellano a mano. Giusta +1, passata 0, sbagliata si perde anche la carta dopo.
- **Intreccio**: 2-8 giocatori, 3 manche da 1, 2 o 3 minuti sulla stessa griglia 4×4. Punti per lunghezza (1, 2, 4, 6, 9, 12), doppi se la parola l'ha trovata uno solo; a pari punti si vince insieme. Con un telefono solo (`S.carta`) si scrive su carta: il telefono mostra griglia e tempo, poi verifica le parole contestate. «Vale lo stesso»: le parole rifiutate che stanno sulla griglia si possono accettare dal principale a fine manche, o nella verifica; restano in `scarAmmesse` (localStorage) e valgono anche dopo.
- **L'intruso**: 3-12 giocatori, ruolo mostrato tenendo premuto (passandosi il telefono, o ognuno sul suo), timer di 4-10 minuti, voto e rivelazione.
- **Premi** (Disegno, Mimo, Parole vietate): a fine partita almeno uno per squadra, al massimo quattro; a pari merito il premio non si assegna.
- **La bomba**: sillaba casuale, scoppio tra 20 e 60 s; il ritmo del ticchettio non deve far capire quanto manca.

## Suoni
Sintetizzati con WebAudio: metronomo (un colpo al secondo, accelera negli ultimi 15 s), gong a fine tempo, dado, saltelli delle pedine, fanfare. BUZZ: 8 suoni a caso, mai due uguali di fila; lo sceglie chi preme e lo manda con l'azione (`suono`), così telefono, principale e TV fanno lo stesso.

## Collegamento tra telefoni
MQTT via WebSocket, broker pubblico `wss://broker.emqx.io:8084/mqtt` (sostituibile con `window.BROKER`).
Il telefono principale è l'unico che decide lo stato; se si apre il gioco in due schede comanda l'ultima.
Il broker pubblico accetta 10 messaggi al secondo per ogni telefono e butta gli altri senza avvisare (misurato il 26/12/2026). Perciò `rete.js` ne manda al massimo 8 ogni 1,1 s, il resto aspetta in coda e di ogni vista resta solo l'ultima; `telefoni.js` manda una vista solo se cambia o se il telefono la chiede con `hello`. Le viste possono quindi arrivare fino a circa un secondo dopo. `tests/broker.js` ha lo stesso limite, e la suite fallisce se si perde anche un solo messaggio.
Stanza di 6 caratteri, passata a `gioca.html#CODICE` con un QR. Nessun messaggio è retained: chi si collega chiede lo stato.

Topic `scarabocchio-gioco/<STANZA>/`:
- `hello` (da telefoni e TV): `{id,s,nome,sq}` oppure `{id,s,tv:true,audio,codice}`; `s` cambia a ogni apertura della pagina
- `via` (last will): `{id,s}`; `chi` (dal principale): chiede a tutti di ripetere `hello`
- `state` (dal principale, solo se c'è una TV): versione `v`, fase, squadre o giocatori, punti, posizioni, tempi. **Mai parole, carte, indizi, ruoli o luoghi in gioco**
- `p/<id>` (dal principale, per un telefono): la vista da mostrare, `{t:"carta"|"disegna"|"attesa"|…}`; con `persona:true` è un gioco a giocatori singoli e basta il nome per entrare
- `azione` (dai telefoni): `{id,tipo}` con `tipo` buzz, giusta, passa, contesta, io, via, pronto, indovinato, dado; Numeri: pronto, cala `{n}`, aiuto, accetta, rifiuta; Indizio unico: indizi `{testi}`, correggi, cambia, cancella `{k}`, mostra, giusta, sbagliata, passo, avanti; Intreccio: parole `{manche,parole,no,ultimo}`, avanti, vale `{parola}` (solo dal principale); L'intruso: visto, vota, rivela; nuova. Per le carte anche `carta`, ignorata se non è quella in gioco
- `reazione` (dai telefoni): `{id,k,sq}`, `k` posizione in `REAZIONI`. La TV le riceve direttamente, senza passare dal principale, che le conta soltanto; senza TV volano sul principale. Al massimo una ogni 0,6 s per telefono. La vista ha `reazioni:true` quando si possono mandare: mai a chi ha la carta o la parola, e nei giochi a giocatori singoli solo prima e dopo la partita, perché durante sarebbero segnali
- I tempi (`left`, `wait`) sono durate in ms, mai orari: gli orologi dei telefoni possono essere sbagliati

La TV aspetta nella stanza `TV<CODICE>` (4 caratteri, mostrati a schermo): il principale le manda `entra` `{stanza}`.

Regole di gioco legate ai telefoni:
- BUZZ: dopo un BUZZ gli altri non valgono per 3 s, dopo Indovinata o Passa per 1 s
- Parole vietate: se descrive un altro telefono, il principale nasconde la carta; la mostra se gli avversari non hanno altri telefoni
- Personaggi: uno per squadra (`S.teams[i].av`), tutti diversi, scelti nella preparazione e ricordati sul telefono principale
- Il principale può scegliere una squadra (`S.qui`, sotto il QR, anche tra un turno e l'altro) e gioca come un suo telefono qualsiasi: vede parola o carta solo se le vedrebbe un compagno. Senza scelta (`null`) gioca solo per le squadre senza altri telefoni, che copre comunque
- Contesta: ferma il tempo, copre la carta in gioco; ogni punto si contesta una volta, decide il principale
- Disegno e Mimo: quando ogni squadra in gara ha un "Disegno io", 3 s di conto, 5 s di parola, poi il timer. "Indovinato!" ferma il tempo e il principale conferma. Il principale fa da telefono alle squadre che non ne hanno altri; se nessuna in gara ne ha, si gioca come con un telefono solo

Giochi a giocatori singoli (Numeri in silenzio, Indizio unico, Intreccio, L'intruso con i ruoli sui telefoni):
- `S.giocatori` è l'elenco `{id,nome}`; chi tiene il principale gioca con id `qui`, e se non scrive il nome quel telefono fa solo da tavolo
- Chi arriva a partita iniziata entra in quella dopo; un telefono scollegato si può togliere, se restano abbastanza giocatori
- Numeri: due carte calate entro 300 ms si mettono in ordine, così non conta la velocità della rete
- Intreccio: durante la manche la vista non cambia mai, altrimenti la schermata si ridisegnerebbe sotto il dito. Le parole trovate stanno sul telefono (`scarLettere` in sessionStorage) e arrivano al principale al massimo ogni 3 s; a tempo scaduto la vista `conta` chiede l'elenco finale e si aspetta fino a 3 s. Le soluzioni viaggiano come codici (`cifra`), alla TV solo griglia e conteggi
- Indizio unico: chi indovina non riceve né la parola né gli indizi finché gli altri non li mostrano

## Limiti noti
- Il broker è pubblico: chi conosce il codice stanza può leggere anche i messaggi privati mentre si gioca.
- Buzzer provato su telefoni veri con il broker pubblico il 26/12/2026. Telefoni in squadra e TV provati dal vero lo stesso giorno. Numeri in silenzio, Indizio unico, ruoli sui telefoni e istruzioni provati solo in automatico, anche con il broker pubblico (6 giocatori e una TV).

## Prossimi passi
1. Provare Numeri in silenzio, Indizio unico e L'intruso con i ruoli sui telefoni con apparecchi veri.
2. Più avanti: server proprio (un container, con Tailscale Funnel o su hotspot con Termux). Non esporre Home Assistant.
