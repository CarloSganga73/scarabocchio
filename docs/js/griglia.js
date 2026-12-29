// griglia 4×4 di Intreccio: regole sulle lettere vicine e gesti. La usano il principale e i telefoni dei giocatori.
// Una griglia è un elenco di 16 lettere minuscole; la Q è sempre "qu"
export const norma=t=>t.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
const PUNTI=[0,0,0,1,2,4,6,9,12];
export const punti=w=>PUNTI[Math.min(8,w.length)];
const vicine=(a,b)=>a!==b&&Math.abs((a>>2)-(b>>2))<2&&Math.abs(a%4-b%4)<2;
const VICINE=Array.from({length:16},(_,a)=>[...Array(16).keys()].filter(b=>vicine(a,b)));
// caselle che formano la parola, o null
export function percorso(g,w){const c=[];
 const prova=(i,k)=>{if(!w.startsWith(g[i],k))return false;c.push(i);k+=g[i].length;if(k===w.length)return true;
  for(const j of VICINE[i])if(!c.includes(j)&&prova(j,k))return true;c.pop();return false};
 for(let i=0;i<16;i++)if(prova(i,0))return c;return null}
// le soluzioni viaggiano come codici di 5 caratteri: chi guarda i messaggi non le legge per caso
const L=5;
export function cifra(g,w){let h=2166136261;for(const c of g.join("")+w)h=Math.imul(h^c.charCodeAt(0),16777619);return((h^h>>>24)>>>0&0xffffff).toString(36).padStart(L,"0")}
export const cifraTutte=(g,sol)=>sol.map(w=>cifra(g,w)).sort().join("");
export function decifra(g,testo){const s=new Set();for(let i=0;i<testo.length;i+=L)s.add(testo.slice(i,i+L));return w=>s.has(cifra(g,w))}
const NS="http://www.w3.org/2000/svg";
// disegno della griglia; segna(caselle) mostra un percorso, gira(gradi) ruota le lettere
export function disegnaGriglia(g){const d=document.createElement("div");d.className="griglia";d.setAttribute("role","group");d.setAttribute("aria-label","Griglia: "+[0,4,8,12].map(i=>g.slice(i,i+4).join(" ")).join(", "));
 const t=g.map(l=>{const e=document.createElement("div"),s=document.createElement("span");e.className="lettera";s.textContent=l==="qu"?"Qu":l.toUpperCase();e.append(s);return e});
 const v=document.createElementNS(NS,"svg"),filo=document.createElementNS(NS,"polyline");v.setAttribute("viewBox","0 0 100 100");v.setAttribute("aria-hidden","true");v.append(filo);d.append(...t,v);
 return{nodo:d,segna(c){t.forEach((e,i)=>e.classList.toggle("su",c.includes(i)));filo.setAttribute("points",c.map(i=>(i%4*25+12.5)+","+((i>>2)*25+12.5)).join(" "))},
  gira(gradi){t.forEach(e=>e.firstChild.style.transform=`rotate(${gradi}deg)`)}}}
// una lettera conta solo se il dito passa entro mezza casella dal centro: altrimenti in diagonale si
// prenderebbero quelle accanto. Un dito veloce lascia pochi punti: si guardano anche quelli in mezzo
const RAGGIO=.5,PASSO=.08;
// cambia(testo): parola in corso; fatta(parola): dito sollevato, o ultima lettera toccata di nuovo
export function giocaGriglia(g,{cambia,fatta}){const v=disegnaGriglia(g),n=v.nodo;let sel=[],dito=null,mosso=false,inizio=0,prima=null,ferma=false;
 const ultima=()=>sel[sel.length-1],mostra=()=>{v.segna(sel);if(sel.length)cambia(sel.map(i=>g[i]).join(""))};
 function aggiungi(k){if(k===ultima())return;if(sel.length>1&&k===sel[sel.length-2])sel.pop();else if(!sel.length||!sel.includes(k)&&vicine(k,ultima()))sel.push(k);else return;
  navigator.vibrate?.(8);mostra()}
 const annulla=()=>{sel=[];dito=null;mostra()},conferma=()=>{const w=sel.map(i=>g[i]).join("");annulla();fatta(w)};
 const dove=e=>{const r=n.getBoundingClientRect();return[(e.clientX-r.left)/r.width*4,(e.clientY-r.top)/r.height*4]};
 const casella=p=>{const [x,y]=p.map(k=>Math.min(3,Math.max(0,Math.floor(k))));return y*4+x};
 function guarda(x,y){const i=Math.floor(x),j=Math.floor(y);if(i>=0&&j>=0&&i<4&&j<4&&Math.hypot(x-i-.5,y-j-.5)<=RAGGIO)aggiungi(j*4+i)}
 n.onpointerdown=e=>{if(ferma||dito!==null||e.button)return;e.preventDefault();dito=e.pointerId;try{n.setPointerCapture(dito)}catch(x){}prima=dove(e);inizio=casella(prima);mosso=false};
 n.onpointermove=e=>{if(e.pointerId!==dito)return;const l=e.getCoalescedEvents?.()||[];
  for(const x of l.length?l:[e]){const p=dove(x);
   if(!mosso){if(casella(p)===inizio)continue;mosso=true;sel=[];aggiungi(inizio)}
   const k=Math.max(1,Math.ceil(Math.hypot(p[0]-prima[0],p[1]-prima[1])/PASSO));for(let i=1;i<=k;i++)guarda(prima[0]+(p[0]-prima[0])*i/k,prima[1]+(p[1]-prima[1])*i/k);prima=p}};
 n.onpointerup=e=>{if(e.pointerId!==dito)return;dito=null;if(mosso)return conferma();
  // tocchi singoli: una lettera alla volta, di nuovo sull'ultima per confermare
  if(sel.length&&inizio===ultima())return conferma();if(sel.length&&(sel.includes(inizio)||!vicine(inizio,ultima())))sel=[];aggiungi(inizio)};
 n.onpointercancel=e=>{if(e.pointerId===dito)annulla()};n.oncontextmenu=e=>e.preventDefault();
 return{nodo:n,ferma(){ferma=true;annulla()}}}
