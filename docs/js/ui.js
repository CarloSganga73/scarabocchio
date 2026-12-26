// pezzi di interfaccia usati da più giochi
import {S,setG,render} from "./stato.js";
import {GAMES} from "./dati.js";
import {gong,metro} from "./suoni.js";
export const COL=["#d32f2f","#1565c0","#2e7d32","#6a1b9a"];
export const $=i=>document.getElementById(i);
export const wait=ms=>new Promise(r=>setTimeout(r,ms));
export function confetti(n){if(matchMedia("(prefers-reduced-motion:reduce)").matches)return;const cv=$("fx"),x=cv.getContext("2d");cv.width=innerWidth;cv.height=innerHeight;
 const C=["#ffd23f","#ff4f9a","#38c6ff","#4fe08a","#b58cff"],q=Array.from({length:n},(_,i)=>({x:cv.width/2,y:cv.height*.6,vx:(Math.random()-.5)*14,vy:-6-Math.random()*12,a:Math.random()*6,c:C[i%5]}));
 let f=0;(function step(){x.clearRect(0,0,cv.width,cv.height);if(++f>150)return;for(const o of q){o.x+=o.vx;o.y+=o.vy;o.vy+=.35;o.vx*=.98;o.a+=.2;x.save();x.translate(o.x,o.y);x.rotate(o.a);x.fillStyle=o.c;x.fillRect(-5,-3,10,6);x.restore()}requestAnimationFrame(step)})()}
export function btn(label,fn,alt){const b=document.createElement("button");b.textContent=label;if(alt)b.className=alt;b.onclick=fn;return b}
export function el(html){const d=document.createElement("div");d.innerHTML=html;return d}
export const name=i=>{const s=document.createElement("span");s.textContent=S.teams[i].name;return `<strong style="border-bottom:4px solid ${COL[i]}">${s.innerHTML}</strong>`};
let timer=null;
export function startTimer(f,ms){clearInterval(timer);timer=setInterval(f,ms)}
export function stopTimer(){clearInterval(timer)}
export function ring(p,done){const t=el('<svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="88" stroke="#e4ddff"/><circle cx="100" cy="100" r="88" stroke-linecap="round" pathLength="100" stroke-dasharray="100"/></svg><b></b>');t.className="ring";t.setAttribute("role","timer");p.append(t);
 const arc=t.querySelectorAll("circle")[1],num=t.querySelector("b");let last;
 const tick=()=>{const ms=Math.max(0,S.end-Date.now()),left=Math.ceil(ms/1000);num.textContent=left;const f=ms/(S.secs*1000);
  arc.style.strokeDashoffset=100-100*f;arc.style.stroke=left<=10?"#e11d48":f<.5?"#ff9f1c":"#22c55e";t.classList.toggle("hurry",left<=10);
  if(!left){stopTimer();gong();navigator.vibrate?.([300,150,300]);done()}};
 startTimer(tick,100);metro(S.end);tick();return t}
export function cycle(p,label,vals){let k=0;const b=btn(label(vals[0]),()=>{k=(k+1)%vals.length;b.textContent=label(vals[k])},"alt");p.append(b);return()=>vals[k]}
export const back=p=>p.append(btn("← Tutti i giochi",()=>{setG(null);render()},"alt"));
export const title=k=>{const g=GAMES.find(x=>x[0]===k);return el(`<p class="big small">${g[1]} ${g[2]}</p>`)};
// schermo acceso durante i turni
let wake=null;
export async function lock(){try{wake=await navigator.wakeLock?.request("screen")}catch(e){}}
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&(S?.phase==="draw"||S?.phase==="tplay"||S?.phase==="tick"||S?.phase==="play"))lock()});
