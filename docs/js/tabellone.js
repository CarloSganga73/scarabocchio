// tabellone, pedine e dado di Disegno e Mimo, uguali sul telefono e sulla TV.
// Niente sintassi recente (?. ?? ??=)
import {CAT,COL} from "./dati.js";
import {avatar} from "./avatar.js";
export const PATH="TPOADPTOAPODTAPOADTPOADOPTADOT".split("");
const ICON={P:'<circle cx="12" cy="8" r="4"/><path d="M4 21c1-9 15-9 16 0"/>',O:'<path d="M5 8h11v6a5.5 5.5 0 0 1-11 0zM16 9h2a2.5 2.5 0 0 1 0 5h-2M8 4v1M13 3v2"/>',A:'<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',D:'<path d="m12 3 2.8 5.8 6.2.8-4.6 4.3 1.2 6.1-5.6-3.1-5.6 3.1 1.2-6.1L3 9.6 9.2 8.8z"/>',T:'<circle cx="8" cy="8" r="3"/><circle cx="17" cy="9" r="2.5"/><path d="M2 20c0-8 12-8 12 0M15 14c4-1 7 1 7 5"/>'};
let cells=[],pawns=[],dove=[];
// fine: in Parole vietate, la casella del traguardo; le caselle contano i punti e non hanno categoria
// pos: casella di ogni squadra; turno: chi gioca (-1 nessuno); av: personaggio di ogni squadra; sorprese: caselle con il "?"
export function tabellone(b,pos,turno,av,sorprese,fine){dove=pos.slice();b.classList.toggle("punti",!!fine);
 if(!cells.length)PATH.forEach((c,i)=>{const d=document.createElement("div");d.className="sq";d.style.backgroundColor=`var(--${c})`;
  d.style.gridRow=(i/6|0)+1;d.style.gridColumn=(i/6|0)%2?6-i%6:i%6+1;
  d.innerHTML=`<svg viewBox="0 0 24 24">${ICON[c]}</svg><em>?</em><span></span>`;b.append(d);cells.push(d)});
 cells.forEach((d,i)=>{const s=!!sorprese&&sorprese.includes(i);d.classList.toggle("now",pos[turno]===i);d.classList.toggle("sorp",s);d.hidden=!!fine&&i>fine;d.classList.toggle("capo",i===0||i===(fine||29));
  d.lastChild.textContent=i===(fine||29)?"FINE":fine?i||"VIA":i+1;d.title=fine?"":CAT[PATH[i]]+(s?", casella a sorpresa":"")});
 while(pawns.length>pos.length)pawns.pop().remove();
 for(let i=0;i<pos.length;i++){if(!pawns[i]){const p=document.createElement("span");p.className="pawn";p.style.background=COL[i];b.append(p);pawns[i]=p}
  const n=av&&av[i]!=null?av[i]:i;if(pawns[i].dataset.av!==String(n)){pawns[i].dataset.av=n;pawns[i].innerHTML=avatar(n)}posa(i,pos[i])}}
export function posa(i,n){dove[i]=n;const c=cells[n],p=pawns[i],l=p.offsetWidth||24;p.style.transform=`translate(${c.offsetLeft+(i%2)*(c.offsetWidth-l)}px,${c.offsetTop+(i>1?c.offsetHeight-l:-6)}px)`}
addEventListener("resize",()=>{if(cells.length&&cells[0].offsetWidth)dove.forEach((n,i)=>posa(i,n))});
const PIPS={1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]};
const FACE=["","rotateY(0deg)","rotateY(90deg)","rotateX(90deg)","rotateX(-90deg)","rotateY(-90deg)","rotateY(180deg)"];
const ROT={1:[0,0],2:[0,-90],3:[-90,0],4:[90,0],5:[0,90],6:[0,180]};
// av: personaggio che lancia il dado
export function cubo(av){const s=document.createElement("div");s.className="scene";s.innerHTML=`<div class="lanciatore">${avatar(av)}</div><div class="volo"></div>`;const c=document.createElement("div");c.className="cube";
 for(let v=1;v<7;v++){const f=document.createElement("div");f.className="face";f.style.transform=FACE[v]+" translateZ(48px)";
  for(let k=0;k<9;k++){const x=document.createElement("span");x.style.display="grid";if(PIPS[v].includes(k))x.innerHTML="<i></i>";f.append(x)}c.append(f)}
 s.lastChild.append(c);return s}
export function gira(s,v){const [x,y]=ROT[v];s.querySelector(".cube").style.transform=`rotateX(${720+x}deg) rotateY(${720+y}deg)`}
// andature della pedina: una a caso, diversa da quella di prima
export const ANDATURE=["salta","capriola","scivola","ubriaco","razzo"];
export function andatura(prima){let a;do a=ANDATURE[Math.random()*ANDATURE.length|0];while(a===prima);return a}
// il personaggio lancia il dado, poi avanza fino alla casella con la sua andatura
const wait=ms=>new Promise(r=>setTimeout(r,ms));
// e: sorpresa trovata sulla casella d'arrivo, se c'è
export async function tiro(scena,i,da,a,v,suoni,stile,e){if(scena){scena.classList.add("lancia");await wait(250);gira(scena,v)}suoni.dado();await wait(1500);
 await avanza(scena,i,da,a,v,suoni,stile);if(e)await effetto(i,a,e,suoni)}
// senza dado: in Parole vietate la pedina fa tanti passi quanti sono i punti del turno, anche indietro
export async function avanza(scena,i,da,a,v,suoni,stile){const p=pawns[i],passo=ANDATURE.includes(stile)?stile:"salta";p.classList.add("mossa",passo);if(scena)scena.classList.add("parte");
 if(a<da){p.classList.remove(passo);p.classList.add("scivola");for(let k=da-1;k>=a;k--){posa(i,k);suoni.salto(k-da);await wait(280)}p.classList.remove("scivola","mossa");return}
 if(passo==="razzo"){suoni.salto(0);p.offsetWidth;posa(i,a);await wait(900);suoni.salto(a-da)}
 else for(let k=da+1;k<=a;k++){posa(i,k);suoni.salto(k-da-1);await wait(280)}
 p.classList.remove(passo);
 // arrivo: chi c'era già si spaventa
 const altri=pawns.filter((x,j)=>j!==i&&dove[j]===a),fine=v===1?"inciampa":v===6?"esulta":"";if(fine)p.classList.add(fine);altri.forEach(x=>x.classList.add("spavento"));
 await wait(fine||altri.length?720:300);p.classList.remove("mossa");if(fine)p.classList.remove(fine);altri.forEach(x=>x.classList.remove("spavento"))}
// si scopre la sorpresa, poi le pedine vanno dove dice. L'annuncio sta nella metà del tabellone lontana dalla pedina
async function effetto(i,arrivo,e,suoni){const p=pawns[i],n=document.createElement("div");n.className="annuncio"+(arrivo>17?" su":"");n.setAttribute("role","status");
 n.append(document.createElement("b"),document.createElement("span"));n.firstChild.textContent=e.titolo;n.lastChild.textContent=e.testo;p.parentNode.append(n);
 suoni.sorpresa();p.classList.add("mossa","spavento");await wait(1500);p.classList.remove("spavento");
 if(e.tipo==="scivolo"){p.classList.add("scivola");for(let k=arrivo-1;k>=e.a;k--){posa(i,k);suoni.salto(k-arrivo);await wait(280)}p.classList.remove("scivola")}
 else if(e.tipo==="molla"){p.classList.add("razzo");p.offsetWidth;posa(i,e.a);suoni.salto(4);await wait(950);p.classList.remove("razzo")}
 else if(e.tipo==="scambio"){const q=pawns[e.con];p.classList.add("razzo");q.classList.add("razzo");p.offsetWidth;posa(i,e.a);posa(e.con,e.b);suoni.salto(0);await wait(950);suoni.salto(4);p.classList.remove("razzo");q.classList.remove("razzo")}
 await wait(e.tipo==="sfida"?1600:900);p.classList.remove("mossa");n.remove()}
