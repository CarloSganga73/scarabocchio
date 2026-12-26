// tabellone, pedine e dado di Disegno e Mimo, uguali sul telefono e sulla TV.
// Niente sintassi recente (?. ?? ??=)
import {CAT,COL} from "./dati.js";
export const PATH="TPOADPTOAPODTAPOADTPOADOPTADOT".split("");
const ICON={P:'<circle cx="12" cy="8" r="4"/><path d="M4 21c1-9 15-9 16 0"/>',O:'<path d="M5 8h11v6a5.5 5.5 0 0 1-11 0zM16 9h2a2.5 2.5 0 0 1 0 5h-2M8 4v1M13 3v2"/>',A:'<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',D:'<path d="m12 3 2.8 5.8 6.2.8-4.6 4.3 1.2 6.1-5.6-3.1-5.6 3.1 1.2-6.1L3 9.6 9.2 8.8z"/>',T:'<circle cx="8" cy="8" r="3"/><circle cx="17" cy="9" r="2.5"/><path d="M2 20c0-8 12-8 12 0M15 14c4-1 7 1 7 5"/>'};
let cells=[],pawns=[],dove=[];
// pos: casella di ogni squadra; turno: chi gioca (-1 nessuno)
export function tabellone(b,pos,turno){dove=pos.slice();
 if(!cells.length)PATH.forEach((c,i)=>{const d=document.createElement("div");d.className="sq";d.style.backgroundColor=`var(--${c})`;
  d.style.gridRow=(i/6|0)+1;d.style.gridColumn=(i/6|0)%2?6-i%6:i%6+1;d.title=CAT[c];
  d.innerHTML=`<svg viewBox="0 0 24 24">${ICON[c]}</svg><span>${i===29?"FINE":i+1}</span>`;b.append(d);cells.push(d)});
 cells.forEach((d,i)=>d.classList.toggle("now",pos[turno]===i));
 while(pawns.length>pos.length)pawns.pop().remove();
 for(let i=0;i<pos.length;i++){if(!pawns[i]){const p=document.createElement("span");p.className="pawn";p.style.background=COL[i];p.textContent=i+1;b.append(p);pawns[i]=p}posa(i,pos[i])}}
export function posa(i,n){dove[i]=n;const c=cells[n],p=pawns[i],l=p.offsetWidth||24;p.style.transform=`translate(${c.offsetLeft+(i%2)*(c.offsetWidth-l)}px,${c.offsetTop+(i>1?c.offsetHeight-l:-6)}px)`}
addEventListener("resize",()=>{if(cells.length&&cells[0].offsetWidth)dove.forEach((n,i)=>posa(i,n))});
const PIPS={1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]};
const FACE=["","rotateY(0deg)","rotateY(90deg)","rotateX(90deg)","rotateX(-90deg)","rotateY(-90deg)","rotateY(180deg)"];
const ROT={1:[0,0],2:[0,-90],3:[-90,0],4:[90,0],5:[0,90],6:[0,180]};
export function cubo(){const s=document.createElement("div");s.className="scene";const c=document.createElement("div");c.className="cube";
 for(let v=1;v<7;v++){const f=document.createElement("div");f.className="face";f.style.transform=FACE[v]+" translateZ(48px)";
  for(let k=0;k<9;k++){const x=document.createElement("span");x.style.display="grid";if(PIPS[v].includes(k))x.innerHTML="<i></i>";f.append(x)}c.append(f)}
 s.append(c);return s}
export function gira(s,v){const [x,y]=ROT[v];s.firstChild.style.transform=`rotateX(${720+x}deg) rotateY(${720+y}deg)`}
// il dado rotola, poi la pedina saltella fino alla casella
const wait=ms=>new Promise(r=>setTimeout(r,ms));
export async function tiro(scena,i,da,a,v,suoni){if(scena)gira(scena,v);suoni.dado();await wait(1500);
 for(let k=da+1;k<=a;k++){posa(i,k);suoni.salto(k-da-1);await wait(280)}
 await wait(400)}
