// parole di Intreccio: elenco italiano, griglie nuove e loro soluzioni. Lo usa solo il telefono principale.
// Formato di dizionario.txt: vedi strumenti/dizionario.mjs
import {CARDS,W} from "./parole.js";
import {norma,percorso} from "./griglia.js";
let testo="",attesa=null;
// si scarica quando serve; se non arriva si può riprovare
export function carica(){return attesa??=fetch(new URL("../dizionario.txt",import.meta.url)).then(r=>{if(!r.ok)throw Error("dizionario "+r.status);return r.text()}).then(t=>{testo=t}).catch(e=>{attesa=null;throw e})}
// parole di tutti i giorni: quelle degli altri giochi, senza nomi propri
let note=null;
export const comuni=()=>note??=new Set([...Object.values(W).flat(),...CARDS.flatMap(([c,...v])=>[c.toLowerCase(),...v])].flatMap(x=>x.split(/[ ']/)).filter(x=>!/^[A-Z]/.test(x)).map(norma).filter(w=>w.length>3));
// parole che al dizionario mancano e che chi gioca ha accettato con «Vale lo stesso»: restano su questo telefono
export function ammesse(){try{const l=JSON.parse(localStorage.getItem("scarAmmesse"));return Array.isArray(l)?l.filter(w=>/^[a-z]{3,16}$/.test(w)):[]}catch(e){return[]}}
export function ammetti(w,si){const l=ammesse().filter(x=>x!==w);if(si)l.push(w);try{localStorage.setItem("scarAmmesse",JSON.stringify(l))}catch(e){}}
const bit=c=>1<<c.charCodeAt(0)-97;
// l'elenco si scorre una volta sola per tutte le griglie: niente albero in memoria.
// lettere[n]: quali lettere ci sono nelle prime n della parola; se una manca alla griglia non serve cercare
export function risolvi(griglie){const ha=griglie.map(g=>[...g.join("")].reduce((m,c)=>m|bit(c),0)),r=griglie.map(()=>[]),lettere=Array(16).fill(0);let w="";
 for(let i=0;i<testo.length;){const n=testo.charCodeAt(i++)-48,da=i;while(testo.charCodeAt(i)>96)i++;w=w.slice(0,n)+testo.slice(da,i);
  let m=lettere[n];for(let k=n;k<w.length;k++){m|=bit(w[k]);lettere[k+1]=m}
  for(let k=0;k<griglie.length;k++)if(!(m&~ha[k])&&percorso(griglie[k],w))r[k].push(w)}
 for(const x of ammesse())griglie.forEach((g,k)=>{if(!r[k].includes(x)&&percorso(g,x))r[k].push(x)});return r}
// lettere a caso, frequenti come nelle parole comuni
let sacco="";
function lettera(){if(!sacco)sacco=[...comuni()].join("");const c=sacco[Math.random()*sacco.length|0];return c==="q"?"qu":c}
function aCaso(){for(;;){const g=Array.from({length:16},lettera),v=g.filter(c=>"aeiou".includes(c)).length;if(v>=5&&v<=9)return g}}
// una griglia né povera né sterminata, con parole che tutti conoscono
export function nuovaGriglia(){let meglio=null;
 for(let giro=0;giro<8;giro++){const griglie=Array.from({length:6},aCaso),l=risolvi(griglie);
  for(let k=0;k<6;k++){const sol=l[k],facili=sol.filter(w=>comuni().has(w)).length;if(sol.length>=90&&sol.length<=250&&facili>=8)return{g:griglie[k],sol};
   if(sol.length<=250&&(!meglio||sol.length>meglio.sol.length))meglio={g:griglie[k],sol}}}
 return meglio}
