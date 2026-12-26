# Moduli, pausa dopo il buzz, contestazione, telefoni dei disegnatori

Approvato il 26/12/2026. Sta fuori da `docs/` perché tutto ciò che è in `docs/` finisce sul sito.

## Scopo
Rendere il codice abbastanza ordinato da aggiungere altri telefoni (disegnatori, poi TV) e correggere
ciò che è emerso giocando con il buzzer: due avversari che premono di seguito tolgono due punti.

## Vincoli
- Il telefono principale è l'unico che decide lo stato.
- Il gioco a telefono singolo funziona sempre, anche senza collegamento.
- Niente build. Ogni push su `main` va subito online: un passo alla volta, provato sui telefoni.

## Passo 1: moduli, a comportamento invariato
Moduli JavaScript nativi in `docs/js/`. Alternative scartate: più `<script>` con variabili globali
(dipendenze nascoste), un bundler (richiede una build).

## Passo 2: pausa dopo il BUZZ
- Dopo un BUZZ valido il principale ignora gli altri per 3 s, compreso il proprio pulsante.
- Dopo "Indovinata" o "Passa" la pausa è di 1 s, contro i tocchi in ritardo.
- Sui buzzer il pulsante è grigio con il conto alla rovescia. Il tempo del turno continua a scorrere.
- Ai buzzer si manda il tempo residuo, non l'orario di fine.

## Passo 3: contestazione
- "Contesta" sul principale e sui buzzer: ferma il tempo e copre la carta in gioco.
- Si vedono l'ultima carta e il punto assegnato. Il principale sceglie "Il punto resta" o
  "Annulla il punto"; poi il tempo riparte da dove era.
- Vale anche a tempo scaduto, per l'ultimo punto.

## Passo 4: telefoni dei disegnatori e dei mimi
- `disegnatore.html`, un QR per squadra.
- "Pronto" (di tutte le squadre nelle sfide "tutti giocano"), conto di 3 s, parola visibile 5 s,
  poi il timer parte da solo. Tasto da tenere premuto per rivedere la parola.
- "Indovinato" ferma il tempo; il principale accetta il primo arrivato e può annullare: il tempo riparte.
- Se un telefono manca o si scollega si gioca come ora; "Continua senza telefoni" sblocca le attese.
- La parola va solo ai telefoni che devono vederla e non resta sul broker (messaggio non retained).
