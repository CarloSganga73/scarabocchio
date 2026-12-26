# Scarabocchio

Web app in italiano per giocare in compagnia a giochi da tavolo usando il telefono.
Sito statico (HTML, CSS, JS senza build), pubblicato con GitHub Pages dalla cartella `docs/` del ramo `main`.

## Regole di lavoro
- Testi dell'interfaccia in italiano.
- Non usare marchi (Pictionary, Taboo, ecc.) né grafica o carte di giochi commerciali. Parole e carte sono originali.
- Il repository è pubblico: niente dati personali o segreti.
- A ogni modifica dei file in `docs/` alzare la versione della cache in `docs/sw.js` e aggiornare l'elenco dei file.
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
  - `ui.js` pulsanti, timer, coriandoli; `suoni.js`; `rete.js` collegamento MQTT; `dati.js` parole, carte, luoghi, sillabe; `tabellone.js` caselle, pedine, dado
  - `giochi/`: `squadre.js` (preparazione), `disegno.js` (anche Mimo), `vietate.js`, `intruso.js`, `bomba.js`
  - `gioca.js`, `tv.js`: le altre due pagine; `mqtt-mini.js`: client MQTT per la TV, perché `mqtt.min.js` usa sintassi recente
- La TV ha spesso un browser vecchio: `tv.js`, `mqtt-mini.js`, `rete.js`, `suoni.js`, `tabellone.js`, `dati.js` e `tv.css` evitano la sintassi recente (lo controlla la prova `sintassi_tv`)
- `docs/sw.js`, `manifest.json`: PWA (rete prima, cache se offline)
- `docs/mqtt.min.js` (MQTT.js, MIT), `qr.js` (qrcode-generator, MIT), `fonts/` (Lilita One e Fredoka, OFL)

## Giochi
- **Disegno / Mimo**: 2-4 squadre, 30 caselle, categorie P, O, A, D, T (tutti giocano). Se si indovina si tira il dado e si continua, altrimenti passa il turno. Sulla casella finale vince chi indovina ancora. La parola si vede tenendo premuto. Turni di 30, 60 o 90 s.
- **Parole vietate**: parola con 5 vietate. Indovinata +1, BUZZ -1, Passa 0. Traguardo 10, 20 o 30 punti; si decide a giro completo, con un primo posto unico.
- **L'intruso**: 3-12 giocatori, ruolo mostrato tenendo premuto, timer di 4-10 minuti, voto e rivelazione.
- **La bomba**: sillaba casuale, scoppio tra 20 e 60 s; il ritmo del ticchettio non deve far capire quanto manca.

## Suoni
Sintetizzati con WebAudio: metronomo (un colpo al secondo, accelera negli ultimi 15 s), gong a fine tempo, dado, saltelli delle pedine, fanfare, buzzer.

## Collegamento tra telefoni
MQTT via WebSocket, broker pubblico `wss://broker.emqx.io:8084/mqtt` (sostituibile con `window.BROKER`).
Il telefono principale è l'unico che decide lo stato; se si apre il gioco in due schede comanda l'ultima.
Stanza di 6 caratteri, passata a `gioca.html#CODICE` con un QR. Nessun messaggio è retained: chi si collega chiede lo stato.

Topic `scarabocchio-gioco/<STANZA>/`:
- `hello` (da telefoni e TV): `{id,s,nome,sq}` oppure `{id,s,tv:true,audio,codice}`; `s` cambia a ogni apertura della pagina
- `via` (last will): `{id,s}`; `chi` (dal principale): chiede a tutti di ripetere `hello`
- `state` (dal principale, per la TV): fase, squadre, punti, posizioni, tempi. **Mai parole, carte, ruoli o luoghi in gioco**
- `p/<id>` (dal principale, per un telefono): la vista da mostrare, `{t:"carta"|"disegna"|"attesa"|…}`
- `azione` (dai telefoni): `{id,tipo}` con `tipo` buzz, giusta, passa, contesta, io, via, pronto, indovinato, dado; per le carte anche `carta`, ignorata se non è quella in gioco
- I tempi (`left`, `wait`) sono durate in ms, mai orari: gli orologi dei telefoni possono essere sbagliati

La TV aspetta nella stanza `TV<CODICE>` (4 caratteri, mostrati a schermo): il principale le manda `entra` `{stanza}`.

Regole di gioco legate ai telefoni:
- BUZZ: dopo un BUZZ gli altri non valgono per 3 s, dopo Indovinata o Passa per 1 s
- Parole vietate: se descrive un altro telefono, il principale nasconde la carta; la mostra se gli avversari non hanno altri telefoni
- Contesta: ferma il tempo, copre la carta in gioco; ogni punto si contesta una volta, decide il principale
- Disegno e Mimo: quando ogni squadra in gara ha un "Disegno io", 3 s di conto, 5 s di parola, poi il timer. "Indovinato!" ferma il tempo e il principale conferma. Il principale fa da telefono alle squadre che non ne hanno altri; se nessuna in gara ne ha, si gioca come con un telefono solo

## Limiti noti
- Il broker è pubblico: chi conosce il codice stanza può leggere anche i messaggi privati mentre si gioca.
- Buzzer provato su telefoni veri con il broker pubblico il 26/12/2026. Telefoni in squadra, disegnatori e TV provati solo in automatico: mancano telefoni e TV veri.

## Prossimi passi
1. Provare telefoni in squadra, disegnatori e TV con apparecchi veri.
2. Eventuale: ruoli dell'intruso sui telefoni dei giocatori.
3. Più avanti: server proprio (un container, con Tailscale Funnel o su hotspot con Termux). Non esporre Home Assistant.
