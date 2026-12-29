// pesca a caso senza ripetere: ricorda che cosa è già uscito, anche nelle partite dopo
let uscite={};
try{const u=JSON.parse(localStorage.getItem("scarUscite"));if(u&&typeof u==="object")for(const k in u)if(Array.isArray(u[k]))uscite[k]=u[k]}catch(e){}
// tutte: da dove si pesca; più elenchi possono avere la stessa memoria (le categorie di Disegno, Mimo e Indizio unico)
export function pesca(memoria,tutte){let viste=uscite[memoria]||[];const gia=new Set(viste);let libere=tutte.filter(x=>!gia.has(x));
 // finite: torna buona la metà uscita da più tempo, così non si rivede subito l'ultima
 if(!libere.length){const qui=new Set(tutte),mie=viste.filter(x=>qui.has(x)),via=new Set(mie.slice(0,Math.ceil(mie.length/2)));libere=[...via];viste=viste.filter(x=>!via.has(x))}
 const x=libere[Math.random()*libere.length|0];viste.push(x);uscite[memoria]=viste;try{localStorage.setItem("scarUscite",JSON.stringify(uscite))}catch(e){}return x}
