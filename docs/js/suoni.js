// suoni sintetizzati con WebAudio. Lo usa anche la TV: niente sintassi recente (?. ?? ??=)
let ac=null,muto=false;
export function apri(){if(!ac)ac=new (window.AudioContext||window.webkitAudioContext)();ac.resume()}
export function vibra(v){if(navigator.vibrate)navigator.vibrate(v)}
// metronomo, gong e dado tacciono se li suona già la TV
export function silenzia(v){muto=v}
// voce: una nota che passa per i punti [secondi,hertz]; filtro: [tipo,hertz,q]
function voce(tipo,punti,dur,vol,da,filtro){const t=ac.currentTime+(da||0),o=ac.createOscillator(),g=ac.createGain();o.type=tipo;
 punti.forEach(([s,hz],i)=>{if(i)o.frequency.linearRampToValueAtTime(hz,t+s);else o.frequency.setValueAtTime(hz,t)});
 g.gain.setValueAtTime(vol,t);g.gain.setValueAtTime(vol,t+dur*.8);g.gain.linearRampToValueAtTime(.001,t+dur);
 if(filtro){const f=ac.createBiquadFilter();f.type=filtro[0];f.frequency.value=filtro[1];f.Q.value=filtro[2]||1;o.connect(f);f.connect(g)}else o.connect(g);
 g.connect(ac.destination);o.start(t);o.stop(t+dur)}
// i suoni del BUZZ, uno a caso ogni volta. Il primo è quello classico, usato anche per gli errori degli altri giochi
const BUZZ=[
 ()=>{voce("square",[[0,220]],.7,.4);voce("square",[[0,233]],.7,.4)},
 // sirena
 ()=>{voce("triangle",[[0,600],[.25,1050],[.5,600],[.75,1050],[1,600]],1,.6);voce("square",[[0,300],[.25,525],[.5,300],[.75,525],[1,300]],1,.12)},
 // clacson
 ()=>{for(const hz of[349,440]){voce("square",[[0,hz]],.16,.3);voce("square",[[0,hz]],.55,.3,.24)}},
 // trombetta stonata
 ()=>{[311,294,277].forEach((hz,i)=>voce("sawtooth",[[0,hz*.94],[.06,hz]],.19,.6,i*.2,["lowpass",1300,3]));voce("sawtooth",[[0,262],[.15,250],[.3,262],[.45,240],[.65,205]],.65,.6,.6,["lowpass",1100,3])},
 // papera
 ()=>{[0,.2,.4].forEach(s=>voce("sawtooth",[[0,290],[.05,350],[.15,215]],.16,1.6,s,["bandpass",1150,3]))},
 // molla
 ()=>{const p=[];for(let i=0;i<15;i++)p.push([i*.06,420+i*14+(i%2?1:-1)*300*(1-i/15)]);voce("triangle",p,.9,.7)},
 // pernacchia
 ()=>{const p=[];for(let i=0;i<30;i++)p.push([i*.03,58+Math.random()*52+(i>22?(i-22)*7:0)]);voce("sawtooth",p,.9,.68,0,["lowpass",750,2])},
 // gong
 ()=>{for(const [f,v] of [[131,.45],[262,.3],[394,.2],[627,.12]])note(f,1.5,v)}];
export const SUONI_BUZZ=BUZZ.length;
let ultimoBuzz=-1;
// mai lo stesso due volte di fila; prima: l'ultimo sentito, se lo ha suonato un altro telefono
export function buzzACaso(prima){if(prima===undefined)prima=ultimoBuzz;let k;do k=Math.random()*BUZZ.length|0;while(k===prima);ultimoBuzz=k;return k}
// k: quale suono; senza, uno a caso
export function buzz(k){try{apri();(BUZZ[k===undefined?buzzACaso():k]||BUZZ[0])()}catch(e){}vibra([200,60,300])}
export function boom(){try{apri();const len=ac.sampleRate*1.6|0,buf=ac.createBuffer(1,len,ac.sampleRate),d=buf.getChannelData(0);let v=0;
 for(let i=0;i<len;i++){v=(v+(Math.random()*2-1)*.25)*.97;d[i]=Math.max(-1,Math.min(1,v*2.5))*(1-i/len)**2}const s=ac.createBufferSource();s.buffer=buf;s.connect(ac.destination);s.start()}catch(e){}vibra([600,100,400])}
// metronomo: un colpo al secondo, poi accelera negli ultimi 15 secondi
let mt,mtEnd=0,beat=0;
function note(hz,dur,vol,delay=0){try{apri();const t=ac.currentTime+delay,o=ac.createOscillator(),g=ac.createGain();o.frequency.value=hz;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+dur)}catch(e){}}
export function tock(){const f=beat++%2?820:1100;note(f,.07,.5);note(f*2.7,.025,.2)}
export function gong(){if(muto)return;for(const [f,v] of [[392,.4],[587,.25],[988,.15]])note(f,1.8,v)}
export function stopMetro(){clearTimeout(mt);mtEnd=0}
// ultimi: tace fino agli ultimi 15 secondi
export function metro(end,ultimi){if(mtEnd===end)return;stopMetro();mtEnd=end;beat=0;
 (function step(){const left=mtEnd-Date.now();if(left<150)return;if(!muto&&(!ultimi||left<=15500))tock();
  mt=setTimeout(step,left>15500?((left-1)%1000)+1:180+820*Math.min(1,left/15000))})()}
// effetti: dado che rotola, saltelli, fanfare
function glide(a,b,dur,vol,delay=0,type="sine"){try{apri();const t=ac.currentTime+delay,o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(a,t);o.frequency.exponentialRampToValueAtTime(b,t+dur);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+dur)}catch(e){}}
// colpetti sempre più radi, come un dado che si ferma, poi "ta-dà"
export function dado(){if(muto)return;let t=0;for(let k=0;k<11;k++){const f=300+Math.random()*700;glide(f,f*.6,.05,.4,t,"triangle");t+=.05+k*.012}glide(660,660,.1,.3,1.38,"triangle");glide(990,990,.25,.3,1.48,"triangle")}
// "boing" che sale di tono a ogni casella
export function salto(n){if(muto)return;const f=240*2**(n*2/12);glide(f,f*2.4,.18,.35);glide(f*2.4,f*1.6,.09,.2,.17)}
// parola trovata: sale con la lunghezza
export function trovata(n){glide(420+n*60,640+n*90,.12,.25,0,"triangle")}
// casella a sorpresa: rullo che sale e "?"
export function sorpresa(){if(muto)return;for(let k=0;k<9;k++)glide(300+k*45,330+k*45,.06,.25,k*.07,"triangle");glide(740,740,.12,.3,.7,"triangle");glide(740,1250,.35,.3,.84,"triangle")}
// un verso corto per ogni reazione, nell'ordine di reazioni.js
const VERSI=[()=>{glide(900,300,.3,.12);glide(320,60,.22,.5,.36,"triangle")},()=>{for(let k=0;k<5;k++)glide(1500+Math.random()*700,500,.035,.3,k*.09,"square")},
 ()=>{glide(520,780,.14,.2);glide(780,1040,.2,.2,.13)},()=>{for(let k=0;k<4;k++)glide(620-k*50,420-k*40,.1,.28,k*.13,"triangle")},()=>{glide(90,150,.5,.3,0,"sawtooth");glide(700,380,.4,.1,.55)}];
export function reazione(k){if(!muto&&VERSI[k])VERSI[k]()}
export function melodia(seq,type){let t=0;for(const [f,d] of seq){glide(f,f,d*1.6,.25,t,type);t+=d}}
export function evviva(){melodia([[523,.09],[659,.09],[784,.09],[1047,.2]],"triangle")}
export function vittoria(){melodia([[523,.15],[523,.15],[523,.15],[659,.3],[587,.15],[659,.15],[784,.6]],"square")}
export function swoosh(){glide(900,250,.22,.25)}
