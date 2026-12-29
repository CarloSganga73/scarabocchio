// Prepara docs/dizionario.txt per Intreccio. Si lancia a mano, solo quando cambiano le parole:
//   node strumenti/dizionario.mjs <percorso di morph-it_048.txt> <elenco scritto da strumenti/wikizionario.py>
// Morph-it! si scarica da https://docs.sslmit.unibo.it/doku.php?id=resources:morph-it e non va nel repository.
// Formato: parole in ordine alfabetico, una di seguito all'altra. Prima di ognuna c'è un carattere che dice quante
// lettere ha in comune con la precedente ("0" nessuna, "1" una, … ":" dieci, ";" undici), poi il resto della parola.
import fs from "node:fs";
const qui=f=>new URL(f,import.meta.url),[,,fonte,wiki]=process.argv;
if(!fonte||!wiki){console.error("Servono morph-it_048.txt e l'elenco del Wikizionario");process.exit(1)}
const norma=s=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
const buona=w=>/^[a-z]{3,12}$/.test(w)&&/[aeiou]/.test(w)&&!/(.)\1\1/.test(w);
const elenco=f=>fs.readFileSync(qui(f),"utf8").split(/\r?\n/).filter(r=>!r.startsWith("#")).join(" ").split(/\s+/).filter(Boolean);
// nomi propri, punteggiatura, simboli, sigle e faccine
const FUORI=["NPR","PON","SENT","SYM","ABL","SMI"],parole=new Set();
for(const riga of fs.readFileSync(fonte,"latin1").split(/\r?\n/)){const [forma,,tratti]=riga.split("\t");
 if(!tratti||FUORI.includes(tratti.split(/[:\-+]/)[0])||/^[A-Z]/.test(forma))continue;const w=norma(forma);if(buona(w))parole.add(w)}
const daFonte=parole.size;
for(const r of fs.readFileSync(wiki,"utf8").split(/\r?\n/)){const w=norma(r);if(buona(w))parole.add(w)}
const conWiki=parole.size;
for(const w of elenco("escluse.txt"))if(!parole.delete(w))console.log("già assente, da togliere da escluse.txt:",w);
for(const w of elenco("aggiunte.txt")){if(!buona(w))throw Error("aggiunta non valida: "+w);parole.add(w)}
let prima="",testo="";
for(const w of [...parole].sort()){let n=0;while(n<prima.length&&prima[n]===w[n])n++;testo+=String.fromCharCode(48+n)+w.slice(n);prima=w}
fs.writeFileSync(qui("../docs/dizionario.txt"),testo);
console.log(`da Morph-it! ${daFonte}, con il Wikizionario ${conWiki}, in tutto ${parole.size} parole, ${testo.length>>10} KB`);
