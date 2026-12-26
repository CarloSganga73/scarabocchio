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
- `docs/js/`: moduli JavaScript nativi, senza build
  - `main.js` avvio e scelta della schermata; `stato.js` partita in corso (`S`, si sostituisce con `setS`) e `render()`
  - `ui.js` pulsanti, timer, coriandoli; `suoni.js`; `rete.js` collegamento MQTT; `dati.js` parole, carte, luoghi, sillabe
  - `giochi/`: `squadre.js` (preparazione), `disegno.js` (anche Mimo), `vietate.js`, `intruso.js`, `bomba.js`
- `docs/buzzer.html`: telefono dell'avversario nelle Parole vietate (usa `rete.js` e `suoni.js`)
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
Il telefono principale è l'unico che decide lo stato. Stanza di 6 caratteri, passata a `buzzer.html#CODICE` con un QR.

Topic `scarabocchio-gioco/<STANZA>/`:
- `state` (dal principale, non retained): `{on:true,id,c:[parola,5 vietate],team,left,wait}` oppure `{on:false,team}`. `left` è il tempo residuo del turno e `wait` quello della pausa del BUZZ, in ms: mai orari, gli orologi dei telefoni possono essere sbagliati
- `hello` (dal buzzer): chiede lo stato
- `buzz` (dal buzzer): `{id}`; ignorato se `id` non è la carta in gioco o durante la pausa (3 s dopo un BUZZ, 1 s dopo Indovinata o Passa)

## Limiti noti
- Il broker è pubblico: chi conosce il codice stanza legge le carte mentre si gioca.
- Buzzer provato su telefoni veri con il broker pubblico il 26/12/2026.

## Prossimi passi
1. Pubblicare su GitHub Pages e provare su telefoni veri, buzzer compreso.
2. Dividere `app.js` in moduli (parole e carte a parte, un file per gioco, suoni, rete).
3. **Telefoni dei disegnatori/mimi** (uno per squadra, collegato con QR):
   - nelle sfide "tutti giocano" ogni disegnatore tocca "Pronto";
   - quando tutti sono pronti: conto di 3 s, parola visibile 5 s, poi il timer parte da solo;
   - il disegnatore tocca "Indovinato"; il principale accetta il primo arrivato, con possibilità di annullare;
   - tasto da tenere premuto per rivedere la parola;
   - stesso meccanismo (senza attesa degli altri) nei turni di una sola squadra;
   - se un telefono manca o si scollega si gioca come ora.
4. **`tv.html`** per smart TV o portatile: tabellone, pedine, dado, timer, punteggi. La parola arriva solo a fine turno. La TV mostra un codice o QR che il principale legge. Prevedere un tasto OK per attivare l'audio.
5. Più avanti: server proprio (un container, con Tailscale Funnel o su hotspot con Termux). Non esporre Home Assistant.
