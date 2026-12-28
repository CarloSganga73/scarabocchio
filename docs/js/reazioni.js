// reazioni mandate dai telefoni, che volano sulla TV (o sul telefono principale se non c'è una TV).
// Le usa anche la TV: niente sintassi recente (?. ?? ??=)
import {avatar} from "./avatar.js";
const N="#241a52",f=(d,c)=>`<path d="${d}" fill="${c}" stroke="${N}" stroke-width="2.4" stroke-linejoin="round"/>`,t=(d,c,w)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
export const REAZIONI=[
["Pomodoro",f("M32 17c14-5 25 3 25 18 0 14-11 23-25 23S7 49 7 35C7 20 18 12 32 17z","#ef3340")+f("M32 19c-5-6-11-5-15-1 5 0 7 2 9 6 2-1 4-2 6-1 2-1 4 0 6 1 2-4 4-6 9-6-4-4-10-5-15 1z","#3dbb61")+t("M32 18V7","#3dbb61",4)+t("M15 34c0-5 2-8 5-10","#ffb3b8",3.4)],
["Applausi",f("M14 34l-6-9c-2-4 3-7 6-3l8 9-9-15c-2-4 4-7 7-3l9 14-6-14c-2-4 4-6 6-2l10 20c5 11 2 20-6 24-9 4-17 0-19-8z","#ffc48a")+f("M50 30l2-9c2-4 8-2 6 3l-2 16c-1 12-8 18-17 17-6-1-9-6-6-9l8-3-9-6c-3-3 0-8 4-6l10 5z","#ffd9ae")+t("M45 5l-3 7M56 9l-6 5M35 3v6","#ffd23f",3.6)],
["Cuore",f("M32 57C12 43 5 33 7 21 9 9 25 6 32 18 39 6 55 9 57 21c2 12-5 22-25 36z","#ff4f9a")+t("M16 25c0-4 2-7 6-8","#ffc1da",4)],
["Risata",`<circle cx="32" cy="32" r="26" fill="#ffd93b" stroke="${N}" stroke-width="2.4"/>`+t("M15 27q6-7 11 0M38 27q6-7 11 0",N,3)+f("M14 35h36c0 11-8 18-18 18S14 46 14 35z","#8f1d3c")+f("M18 36h28v5H18z","#fff")+f("M9 30c-6 5-7 12-2 13s6-6 2-13zM55 30c6 5 7 12 2 13s-6-6-2-13z","#5cc8ff")],
["Sonno",f("M20 52C6 52 3 38 13 34 11 22 25 15 33 22c9-9 24-2 21 10 9 4 7 20-6 20z","#cfe6ff")+t("M20 32h8l-8 11h8","#5a4bd0",3.6)+t("M34 27h10l-10 15h10","#5a4bd0",4)]];
const MACCHIA=f("M32 12c4 0 4 7 9 7s8-6 12-3-2 8 1 11 8 3 7 8-8 2-10 6 5 9 1 12-9-4-13-3-3 9-8 9-3-8-8-9-9 5-12 1 4-7 2-12-9-2-9-7 6-3 8-7-3-9 1-11 7 5 11 4 4-6 8-6z","#ef3340")+`<circle cx="26" cy="31" r="2.6" fill="#ffd9a0"/><circle cx="38" cy="29" r="2.6" fill="#ffd9a0"/><circle cx="33" cy="40" r="2.6" fill="#ffd9a0"/>`;
const svg=(d,cl)=>`<svg class="${cl||""}" viewBox="0 0 64 64" aria-hidden="true">${d}</svg>`;
export const disegno=k=>svg(REAZIONI[k][1]);
// chi riceve: solo reazioni che esistono, e non più di tre al secondo da ogni telefono
let quando={};
export function accetta(d){if(!d||typeof d.id!=="string"||typeof d.k!=="number"||!REAZIONI[d.k])return false;
 const ora=Date.now();if(ora-(quando[d.id]||0)<300)return false;if(Object.keys(quando).length>100)quando={};quando[d.id]=ora;return true}
let cielo=null;
// k: quale reazione; av: personaggio di chi la manda, se è in una squadra
export function vola(k,av){if(!REAZIONI[k])return false;
 if(!cielo){cielo=document.createElement("div");cielo.id="cielo";cielo.setAttribute("aria-hidden","true");document.body.append(cielo)}
 if(cielo.children.length>=24)return false;
 const e=document.createElement("div");e.className="vola"+(k===0?" lancio":"");e.style.left=6+Math.random()*80+"%";if(k===0)e.style.top=12+Math.random()*55+"%";
 e.innerHTML=(k===0?svg(REAZIONI[0][1],"intero")+svg(MACCHIA,"macchia"):svg(REAZIONI[k][1]))+(av==null?"":avatar(av));
 cielo.append(e);setTimeout(()=>e.remove(),3200);return true}
