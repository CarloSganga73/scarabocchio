# Scarabocchio
Giochi da tavolo dal telefono: disegno, mimo, parole vietate, numeri in silenzio, indizio unico, intreccio, l'intruso, la bomba.
Le regole di ogni gioco si aprono con il pulsante «?».

Altri telefoni: si inquadra il QR e si sceglie la squadra, o si scrive solo il nome nei giochi in cui ognuno gioca per sé. TV o portatile: si apre `/tv` e si scrive il codice sul telefono principale.

Pubblicazione: GitHub, *Settings → Pages → Deploy from a branch*, ramo `main`, cartella `/docs`.

Le parole di Intreccio vengono da Morph-it! e dal Wikizionario (CC BY-SA 4.0): `docs/dizionario-licenza.txt`. L'elenco si rifà con `strumenti/wikizionario.py` e `strumenti/dizionario.mjs`.

Prova in locale: `python3 tests/sito.py` e apri http://localhost:8000
