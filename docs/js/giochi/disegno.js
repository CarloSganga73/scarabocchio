// Disegno e Mimo: tabellone, dado, parole
import {S,save,render} from "../stato.js";
import {CAT,W} from "../dati.js";
import {$,COL,btn,confetti,el,lock,name,ring,wait} from "../ui.js";
import {dado,evviva,salto,swoosh,vittoria} from "../suoni.js";
const PATH="TPOADPTOAPODTAPOADTPOADOPTADOT".split("");
const cat=()=>PATH[S.teams[S.turn].pos];
function pick(c){if(c==="T"){const k="POAD";c=k[Math.random()*4|0]}
 let free=W[c].filter(w=>!S.used.includes(w));
 if(!free.length){S.used=S.used.filter(w=>!W[c].includes(w));free=W[c]}
 const w=free[Math.random()*free.length|0];S.used.push(w);S.sub=c;return w}
const ICON={P:'<circle cx="12" cy="8" r="4"/><path d="M4 21c1-9 15-9 16 0"/>',O:'<path d="M5 8h11v6a5.5 5.5 0 0 1-11 0zM16 9h2a2.5 2.5 0 0 1 0 5h-2M8 4v1M13 3v2"/>',A:'<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',D:'<path d="m12 3 2.8 5.8 6.2.8-4.6 4.3 1.2 6.1-5.6-3.1-5.6 3.1 1.2-6.1L3 9.6 9.2 8.8z"/>',T:'<circle cx="8" cy="8" r="3"/><circle cx="17" cy="9" r="2.5"/><path d="M2 20c0-8 12-8 12 0M15 14c4-1 7 1 7 5"/>'};
let cells=[],pawns=[];
export function board(){const b=$("board");
 if(!cells.length)PATH.forEach((c,i)=>{const d=document.createElement("div");d.className="sq";d.style.backgroundColor=`var(--${c})`;
  d.style.gridRow=(i/6|0)+1;d.style.gridColumn=(i/6|0)%2?6-i%6:i%6+1;d.title=CAT[c];
  d.innerHTML=`<svg viewBox="0 0 24 24">${ICON[c]}</svg><span>${i===29?"FINE":i+1}</span>`;b.append(d);cells.push(d)});
 cells.forEach((d,i)=>d.classList.toggle("now",!!S&&S.teams[S.turn].pos===i));
 const n=S?S.teams.length:0;while(pawns.length>n)pawns.pop().remove();
 for(let i=0;i<n;i++){if(!pawns[i]){const p=document.createElement("span");p.className="pawn";p.style.background=COL[i];p.textContent=i+1;b.append(p);pawns[i]=p}place(i,S.teams[i].pos)}}
function place(i,pos){const c=cells[pos];pawns[i].style.transform=`translate(${c.offsetLeft+(i%2)*(c.offsetWidth-24)}px,${c.offsetTop+(i>1?c.offsetHeight-24:-6)}px)`}
addEventListener("resize",()=>{if(S?.teams&&!$("wrap").hidden)S.teams.forEach((t,i)=>place(i,t.pos))});
const PIPS={1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]};
const FACE=["","rotateY(0deg)","rotateY(90deg)","rotateX(90deg)","rotateX(-90deg)","rotateY(-90deg)","rotateY(180deg)"];
const ROT={1:[0,0],2:[0,-90],3:[-90,0],4:[90,0],5:[0,90],6:[0,180]};
function die(){const s=el("");s.className="scene";const c=document.createElement("div");c.className="cube";
 for(let v=1;v<7;v++){const f=document.createElement("div");f.className="face";f.style.transform=FACE[v]+" translateZ(48px)";
  for(let k=0;k<9;k++){const x=document.createElement("span");x.style.display="grid";if(PIPS[v].includes(k))x.innerHTML="<i></i>";f.append(x)}c.append(f)}
 s.append(c);return s}
export function disegno(p){const M=S.mode==="M";
 const c=cat(),tag=`<span class="tag" style="background:var(--${c})">${CAT[c]}</span>`;
 if(S.phase==="word"){
  p.append(el(`<p>Turno di ${name(S.turn)}</p>`),el(tag));
  if(c==="T")p.append(el(`<p class="mut">Un ${M?"mimo":"disegnatore"} per squadra, stessa parola. Categoria: ${CAT[S.sub]}.</p>`));
  p.append(el(`<p class="mut">Passa il telefono a chi ${M?"mima":"disegna"}. Tieni premuto per vedere la parola.</p>`));
  const w=el("•••••");w.className="word";const h=btn("Tieni premuto per vedere",null);h.id="hold";
  const show=v=>w.textContent=v?S.word:"•••••";
  h.onpointerdown=e=>{h.setPointerCapture(e.pointerId);show(1)};h.onpointerup=h.onpointercancel=()=>show(0);
  h.onkeydown=e=>{if(e.key===" "||e.key==="Enter")show(1)};h.onkeyup=()=>show(0);h.oncontextmenu=e=>e.preventDefault();
  const r=el("");r.className="row";
  r.append(btn("Cambia parola",()=>{swoosh();S.word=pick(c==="T"?S.sub:c);save();render()},"alt"),
   btn("Via! "+S.secs+" s",()=>{S.phase="draw";S.end=Date.now()+S.secs*1000;lock();save();render()}));
  p.append(w,h,r);
 }else if(S.phase==="draw"){
  p.append(el(`<p>Sta ${M?"mimando":"disegnando"} ${name(S.turn)}</p>`),el(tag));
  ring(p,()=>{S.phase="judge";save();render()});
  p.append(btn("Indovinata!",()=>{S.phase="judge";S.early=true;save();render()}));
 }else if(S.phase==="judge"){
  p.append(el(`<p>${S.early?"Stop al tempo":"Tempo scaduto"}. La parola era</p>`));
  const w=el("");w.className="word";w.textContent=S.word;p.append(w);
  if(c==="T"){p.append(el("<p>Chi ha indovinato per primo?</p>"));
   S.teams.forEach((t,i)=>p.append(btn(t.name,()=>won(i))));p.append(btn("Nessuno",lost,"alt"));
  }else p.append(btn("Indovinata",()=>won(S.turn)),btn("Non indovinata",lost,"alt"));
 }else if(S.phase==="roll"){
  p.append(el(`<p>Bravi! ${name(S.turn)} tira il dado</p>`));
  const d=die();
  const b=btn("Tira il dado",async()=>{b.disabled=true;$("reset").disabled=true;const v=1+(Math.random()*6|0),i=S.turn,t=S.teams[i],from=t.pos;
   const [x,y]=ROT[v];d.firstChild.style.transform=`rotateX(${720+x}deg) rotateY(${720+y}deg)`;dado();
   // posizione salvata subito: se chiudi durante l'animazione non si perde
   t.pos=Math.min(29,from+v);S.rolled=v;newWord();save();await wait(1500);
   for(let k=from+1;k<=t.pos;k++){place(i,k);salto(k-from-1);await wait(280)}
   await wait(400);$("reset").disabled=false;render()});
  p.append(d,b);
 }else{p.append(el(`<p class="big">🏆</p><p class="big">Vittoria!</p><p>Ha vinto ${name(S.turn)}</p>`));setTimeout(()=>{confetti(220);vittoria()},50)}
}
export function newWord(){S.phase="word";S.early=false;S.word=pick(cat())}
function won(i){confetti(70);const at=S.teams[i].pos===29&&cat()==="T";if(!at)evviva();
 // Vince chi è già sull'ultima casella e indovina
 S.turn=i;if(at)S.phase="end";else if(S.teams[i].pos===29)newWord();else S.phase="roll";save();render()}
function lost(){S.turn=(S.turn+1)%S.teams.length;newWord();save();render()}
