// suoni sintetizzati con WebAudio. Lo usa anche la TV: niente sintassi recente (?. ?? ??=)
let ac=null,muto=false;
export function apri(){if(!ac)ac=new (window.AudioContext||window.webkitAudioContext)();ac.resume()}
export function vibra(v){if(navigator.vibrate)navigator.vibrate(v)}
// metronomo, gong e dado tacciono se li suona già la TV
export function silenzia(v){muto=v}
export function buzz(){try{apri();const g=ac.createGain();g.gain.value=.45;g.connect(ac.destination);
 for(const hz of[220,233]){const o=ac.createOscillator();o.type="square";o.frequency.value=hz;o.connect(g);o.start();o.stop(ac.currentTime+.7)}}catch(e){}vibra([200,60,300])}
export function boom(){try{apri();const len=ac.sampleRate*1.6|0,buf=ac.createBuffer(1,len,ac.sampleRate),d=buf.getChannelData(0);let v=0;
 for(let i=0;i<len;i++){v=(v+(Math.random()*2-1)*.25)*.97;d[i]=Math.max(-1,Math.min(1,v*2.5))*(1-i/len)**2}const s=ac.createBufferSource();s.buffer=buf;s.connect(ac.destination);s.start()}catch(e){}vibra([600,100,400])}
// metronomo: un colpo al secondo, poi accelera negli ultimi 15 secondi
let mt,mtEnd=0,beat=0;
function note(hz,dur,vol,delay=0){try{apri();const t=ac.currentTime+delay,o=ac.createOscillator(),g=ac.createGain();o.frequency.value=hz;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+dur)}catch(e){}}
export function tock(){const f=beat++%2?820:1100;note(f,.07,.5);note(f*2.7,.025,.2)}
export function gong(){if(muto)return;for(const [f,v] of [[392,.4],[587,.25],[988,.15]])note(f,1.8,v)}
export function stopMetro(){clearTimeout(mt);mtEnd=0}
export function metro(end){if(mtEnd===end)return;stopMetro();mtEnd=end;beat=0;
 (function step(){const left=mtEnd-Date.now();if(left<150)return;if(!muto)tock();
  mt=setTimeout(step,left>15500?((left-1)%1000)+1:180+820*Math.min(1,left/15000))})()}
// effetti: dado che rotola, saltelli, fanfare
function glide(a,b,dur,vol,delay=0,type="sine"){try{apri();const t=ac.currentTime+delay,o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(a,t);o.frequency.exponentialRampToValueAtTime(b,t+dur);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+dur)}catch(e){}}
// colpetti sempre più radi, come un dado che si ferma, poi "ta-dà"
export function dado(){if(muto)return;let t=0;for(let k=0;k<11;k++){const f=300+Math.random()*700;glide(f,f*.6,.05,.4,t,"triangle");t+=.05+k*.012}glide(660,660,.1,.3,1.38,"triangle");glide(990,990,.25,.3,1.48,"triangle")}
// "boing" che sale di tono a ogni casella
export function salto(n){if(muto)return;const f=240*2**(n*2/12);glide(f,f*2.4,.18,.35);glide(f*2.4,f*1.6,.09,.2,.17)}
export function melodia(seq,type){let t=0;for(const [f,d] of seq){glide(f,f,d*1.6,.25,t,type);t+=d}}
export function evviva(){melodia([[523,.09],[659,.09],[784,.09],[1047,.2]],"triangle")}
export function vittoria(){melodia([[523,.15],[523,.15],[523,.15],[659,.3],[587,.15],[659,.15],[784,.6]],"square")}
export function swoosh(){glide(900,250,.22,.25)}
