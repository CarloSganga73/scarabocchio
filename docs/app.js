const CAT={P:"Persone, animali, luoghi",O:"Oggetti",A:"Azioni",D:"Difficile",T:"Tutti giocano"};
const W={
P:"pompiere,astronauta,pirata,cuoco,dentista,postino,contadino,mago,clown,re,sirena,cavaliere,pescatore,vigile,Babbo Natale,giraffa,pinguino,polpo,canguro,elefante,riccio,pipistrello,lumaca,coccodrillo,gufo,balena,farfalla,cammello,scoiattolo,granchio,castello,faro,piramide,isola,vulcano,ospedale,stazione,biblioteca,circo,igloo,deserto,aeroporto,luna park,fattoria,piscina,museo,montagna,cascata,Colosseo,Torre di Pisa",
O:"ombrello,forbici,occhiali,chitarra,bicicletta,lampadina,scala,valigia,martello,orologio,telefono,candela,spazzolino,chiave,zaino,aquilone,elicottero,sottomarino,razzo,semaforo,frigorifero,lavatrice,pentola,cucchiaio,bottiglia,cuscino,specchio,pettine,calamita,binocolo,bussola,ancora,campana,tamburo,slitta,albero di Natale,panettone,torrone,regalo,calza,pizza,gelato,ananas,carota,fungo,cactus,paracadute,monopattino,telecomando,annaffiatoio",
A:"nuotare,dormire,cucinare,starnutire,pescare,sciare,ballare,piangere,ridere,saltare,scalare,dipingere,leggere,cantare,correre,remare,volare,scavare,abbracciare,sbadigliare,pedalare,stirare,innaffiare,pattinare,arrampicarsi,soffiare,mordere,tuffarsi,russare,spingere,tirare,lanciare,scivolare,inciampare,applaudire,fischiare,pettinarsi,apparecchiare,traslocare,fare la spesa,fare la doccia,scartare un regalo,decorare,brindare,parcheggiare,salutare,nascondersi,inseguire,fotografare,mungere",
D:"gelosia,fortuna,silenzio,vacanza,ricordo,sogno,amicizia,fretta,noia,coraggio,paura,idea,segreto,pazienza,futuro,passato,libertà,pace,velocità,eco,ombra,gravità,compleanno,domenica,inverno,primavera,mezzanotte,sorpresa,solletico,nostalgia,pigrizia,magia,equilibrio,energia,memoria,errore,promessa,attesa,invisibile,infinito,caos,successo,risparmio,festa,profumo,rumore,caldo,freddo,fame,sete"};
for(const k in W)W[k]=W[k].split(",");
const PATH="TPOADPTOAPODTAPOADTPOADOPTADOT".split("");
const COL=["#d32f2f","#1565c0","#2e7d32","#6a1b9a"];
const $=i=>document.getElementById(i);
let S=null,timer=null,wake=null,ac=null;
const save=()=>{try{localStorage.setItem("scar",JSON.stringify(S))}catch(e){}};
const cat=()=>PATH[S.teams[S.turn].pos];
function pick(c){if(c==="T"){const k="POAD";c=k[Math.random()*4|0]}
 let free=W[c].filter(w=>!S.used.includes(w));
 if(!free.length){S.used=S.used.filter(w=>!W[c].includes(w));free=W[c]}
 const w=free[Math.random()*free.length|0];S.used.push(w);S.sub=c;return w}
const ICON={P:'<circle cx="12" cy="8" r="4"/><path d="M4 21c1-9 15-9 16 0"/>',O:'<path d="M5 8h11v6a5.5 5.5 0 0 1-11 0zM16 9h2a2.5 2.5 0 0 1 0 5h-2M8 4v1M13 3v2"/>',A:'<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',D:'<path d="m12 3 2.8 5.8 6.2.8-4.6 4.3 1.2 6.1-5.6-3.1-5.6 3.1 1.2-6.1L3 9.6 9.2 8.8z"/>',T:'<circle cx="8" cy="8" r="3"/><circle cx="17" cy="9" r="2.5"/><path d="M2 20c0-8 12-8 12 0M15 14c4-1 7 1 7 5"/>'};
let cells=[],pawns=[];
function board(){const b=$("board");
 if(!cells.length)PATH.forEach((c,i)=>{const d=document.createElement("div");d.className="sq";d.style.backgroundColor=`var(--${c})`;
  d.style.gridRow=(i/6|0)+1;d.style.gridColumn=(i/6|0)%2?6-i%6:i%6+1;d.title=CAT[c];
  d.innerHTML=`<svg viewBox="0 0 24 24">${ICON[c]}</svg><span>${i===29?"FINE":i+1}</span>`;b.append(d);cells.push(d)});
 cells.forEach((d,i)=>d.classList.toggle("now",!!S&&S.teams[S.turn].pos===i));
 const n=S?S.teams.length:0;while(pawns.length>n)pawns.pop().remove();
 for(let i=0;i<n;i++){if(!pawns[i]){const p=document.createElement("span");p.className="pawn";p.style.background=COL[i];p.textContent=i+1;b.append(p);pawns[i]=p}place(i,S.teams[i].pos)}}
function place(i,pos){const c=cells[pos];pawns[i].style.transform=`translate(${c.offsetLeft+(i%2)*(c.offsetWidth-24)}px,${c.offsetTop+(i>1?c.offsetHeight-24:-6)}px)`}
addEventListener("resize",()=>{if(S?.teams&&!$("wrap").hidden)S.teams.forEach((t,i)=>place(i,t.pos))});
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const PIPS={1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]};
const FACE=["","rotateY(0deg)","rotateY(90deg)","rotateX(90deg)","rotateX(-90deg)","rotateY(-90deg)","rotateY(180deg)"];
const ROT={1:[0,0],2:[0,-90],3:[-90,0],4:[90,0],5:[0,90],6:[0,180]};
function die(){const s=el("");s.className="scene";const c=document.createElement("div");c.className="cube";
 for(let v=1;v<7;v++){const f=document.createElement("div");f.className="face";f.style.transform=FACE[v]+" translateZ(48px)";
  for(let k=0;k<9;k++){const x=document.createElement("span");x.style.display="grid";if(PIPS[v].includes(k))x.innerHTML="<i></i>";f.append(x)}c.append(f)}
 s.append(c);return s}
function confetti(n){if(matchMedia("(prefers-reduced-motion:reduce)").matches)return;const cv=$("fx"),x=cv.getContext("2d");cv.width=innerWidth;cv.height=innerHeight;
 const C=["#ffd23f","#ff4f9a","#38c6ff","#4fe08a","#b58cff"],q=Array.from({length:n},(_,i)=>({x:cv.width/2,y:cv.height*.6,vx:(Math.random()-.5)*14,vy:-6-Math.random()*12,a:Math.random()*6,c:C[i%5]}));
 let f=0;(function step(){x.clearRect(0,0,cv.width,cv.height);if(++f>150)return;for(const o of q){o.x+=o.vx;o.y+=o.vy;o.vy+=.35;o.vx*=.98;o.a+=.2;x.save();x.translate(o.x,o.y);x.rotate(o.a);x.fillStyle=o.c;x.fillRect(-5,-3,10,6);x.restore()}requestAnimationFrame(step)})()}
function btn(label,fn,alt){const b=document.createElement("button");b.textContent=label;if(alt)b.className=alt;b.onclick=fn;return b}
function el(html){const d=document.createElement("div");d.innerHTML=html;return d}
const name=i=>{const s=document.createElement("span");s.textContent=S.teams[i].name;return `<strong style="border-bottom:4px solid ${COL[i]}">${s.innerHTML}</strong>`};
const CARDS=[["Pizza","forno","mozzarella","Napoli","pomodoro","margherita"],["Spiaggia","mare","sabbia","ombrellone","estate","sole"],["Natale","dicembre","albero","regali","Babbo","presepe"],["Panettone","dolce","uvetta","canditi","Milano","pandoro"],["Tombola","numeri","cartella","cinquina","fagioli","estrarre"],["Neve","bianco","freddo","inverno","sciare","pupazzo"],["Dentista","denti","carie","trapano","studio","bocca"],["Pompiere","fuoco","incendio","idrante","sirena","autopompa"],["Cane","abbaiare","osso","guinzaglio","cuccia","animale"],["Gatto","miagolare","fusa","felino","baffi","topo"],["Bicicletta","pedali","ruote","manubrio","ciclista","sella"],["Scuola","maestra","compiti","classe","studiare","banco"],["Telefono","chiamare","cellulare","numero","squillare","parlare"],["Caffè","tazzina","bar","moka","espresso","svegliare"],["Gelato","cono","coppetta","gusto","freddo","estate"],["Aereo","volare","pilota","ali","aeroporto","cielo"],["Treno","binario","stazione","vagone","rotaie","locomotiva"],["Calcio","pallone","gol","squadra","porta","arbitro"],["Matrimonio","sposa","anello","chiesa","testimoni","confetti"],["Ombrello","pioggia","bagnarsi","aprire","manico","riparare"],["Frigorifero","freddo","cucina","cibo","congelare","elettrodomestico"],["Orologio","tempo","ora","lancette","polso","minuti"],["Specchio","riflesso","guardare","vetro","immagine","bagno"],["Libro","leggere","pagine","autore","biblioteca","copertina"],["Chitarra","corde","suonare","musica","plettro","strumento"],["Vulcano","lava","eruzione","Etna","cratere","montagna"],["Piramide","Egitto","faraone","deserto","triangolo","mummia"],["Colosseo","Roma","gladiatori","antico","anfiteatro","monumento"],["Venezia","canali","gondola","acqua","maschere","laguna"],["Luna","notte","cielo","satellite","piena","astronauta"],["Arcobaleno","colori","pioggia","sole","cielo","sette"],["Pirata","nave","tesoro","benda","uncino","pappagallo"],["Re","corona","trono","regina","castello","regno"],["Mago","bacchetta","incantesimo","cilindro","coniglio","trucco"],["Sirena","mare","coda","pesce","donna","canto"],["Ape","miele","pungere","fiore","alveare","giallo"],["Elefante","proboscide","grande","zanne","Africa","grigio"],["Pinguino","ghiaccio","Polo","uccello","nuotare","freddo"],["Ragno","ragnatela","zampe","otto","insetto","paura"],["Giraffa","collo","alta","macchie","Africa","foglie"],["Cuoco","cucinare","ristorante","cappello","chef","piatti"],["Postino","lettere","posta","pacco","consegnare","cassetta"],["Ambulanza","ospedale","sirena","soccorso","ferito","118"],["Semaforo","rosso","verde","giallo","strada","incrocio"],["Valigia","viaggio","vestiti","bagaglio","partire","vacanza"],["Regalo","pacco","fiocco","compleanno","scartare","dono"],["Candela","cera","fiamma","luce","accendere","torta"],["Sveglia","mattina","suonare","alzarsi","dormire","ora"],["Cuscino","letto","testa","morbido","dormire","piume"],["Forbici","tagliare","carta","lame","sarta","punta"],["Occhiali","vedere","lenti","naso","vista","sole"],["Spazzolino","denti","dentifricio","lavare","setole","bagno"],["Lavatrice","panni","bucato","lavare","detersivo","centrifuga"],["Computer","tastiera","schermo","mouse","internet","programma"],["Televisione","schermo","telecomando","canale","guardare","programma"],["Fotografia","immagine","scattare","macchina","sorriso","ricordo"],["Cinema","film","schermo","popcorn","biglietto","sala"],["Circo","clown","tendone","acrobata","leoni","spettacolo"],["Ospedale","medico","malato","letto","infermiere","cura"],["Supermercato","spesa","carrello","cassa","comprare","scaffali"],["Montagna","vetta","alta","scalare","neve","Alpi"],["Isola","mare","terra","acqua","circondata","Sicilia"],["Deserto","sabbia","caldo","cammello","dune","Sahara"],["Fiume","acqua","scorrere","ponte","foce","sorgente"],["Castello","re","torre","medioevo","fossato","principessa"],["Compleanno","torta","candeline","auguri","anni","festa"],["Vacanza","ferie","estate","viaggio","riposo","lavoro"],["Sogno","dormire","notte","incubo","desiderio","letto"],["Segreto","nascondere","dire","confidare","mistero","nessuno"],["Eco","voce","ripetere","montagna","suono","rimbombo"],["Ombra","sole","scuro","luce","sagoma","fresco"],["Solletico","ridere","piedi","ascelle","toccare","dita"],["Sbadiglio","sonno","bocca","noia","contagioso","stanco"]];
function ring(p,done){const t=el('<svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="88" stroke="#e4ddff"/><circle cx="100" cy="100" r="88" stroke-linecap="round" pathLength="100" stroke-dasharray="100"/></svg><b></b>');t.className="ring";t.setAttribute("role","timer");p.append(t);
 const arc=t.querySelectorAll("circle")[1],num=t.querySelector("b");let last;
 const tick=()=>{const ms=Math.max(0,S.end-Date.now()),left=Math.ceil(ms/1000);num.textContent=left;const f=ms/(S.secs*1000);
  arc.style.strokeDashoffset=100-100*f;arc.style.stroke=left<=10?"#e11d48":f<.5?"#ff9f1c":"#22c55e";t.classList.toggle("hurry",left<=10);
  if(!left){clearInterval(timer);gong();navigator.vibrate?.([300,150,300]);done()}};
 timer=setInterval(tick,100);metro();tick();return t}
function card(){let free=CARDS.map((c,i)=>i).filter(i=>!S.used.includes(i));if(!free.length){S.used=[];free=CARDS.map((c,i)=>i)}
 S.card=free[Math.random()*free.length|0];S.used.push(S.card)}
function buzz(){try{ac??=new AudioContext();ac.resume();const g=ac.createGain();g.gain.value=.45;g.connect(ac.destination);
 for(const hz of[220,233]){const o=ac.createOscillator();o.type="square";o.frequency.value=hz;o.connect(g);o.start();o.stop(ac.currentTime+.7)}}catch(e){}navigator.vibrate?.([200,60,300])}
function taboo(p){
 const sc=el("");sc.className="row";S.teams.forEach((t,i)=>{const d=el("");d.className="score"+(i===S.turn?" on":"");d.style.background=COL[i];const n=document.createElement("small");n.textContent=t.name;const v=document.createElement("b");v.textContent=t.score;d.append(n,v);sc.append(d)});p.append(sc);
 if(S.phase==="tready"){p.append(el(`<p>Tocca a ${name(S.turn)}. Si arriva a ${S.goal} punti.</p>`),
   el(`<p class="mut">Il telefono va a chi descrive. Un avversario guarda la carta e controlla le parole vietate. Niente gesti, suoni o parti delle parole.</p>`),
   btn("Via! "+S.secs+" s",()=>{S.phase="tplay";S.end=Date.now()+S.secs*1000;S.delta=0;card();lock();save();render()}));
 }else if(S.phase==="tplay"){
  const c=CARDS[S.card];ring(p,()=>{S.phase="tend";save();render()}).classList.add("small");
  const k=el(`<h2>${c[0]}</h2><ul>${c.slice(1).map(w=>`<li>${w}</li>`).join("")}</ul>`);k.className="tcard";p.append(k);
  const act=(d,snd)=>()=>{if(Date.now()>=S.end)return;S.teams[S.turn].score+=d;S.delta+=d;snd();card();save();render()};
  const ok=btn("Indovinata +1",act(1,()=>melodia([[988,.08],[1319,.18]],"triangle")));ok.id="ok";const r=el("");r.className="row";
  r.append(btn("Passa",act(0,swoosh),"alt"));p.append(btn("🚨 BUZZ! −1",act(-1,buzz),"buzz"),ok,r);
 }else if(S.phase==="tend"){p.append(el(`<p class="big">${S.delta>0?"+":""}${S.delta}</p><p>Tempo scaduto per ${name(S.turn)}</p>`),
   btn("Avanti",()=>{S.turn=(S.turn+1)%S.teams.length;S.phase="tready";
    // si chiude solo a giro completo, con un primo posto unico
    const best=Math.max(...S.teams.map(t=>t.score)),top=S.teams.filter(t=>t.score===best);
    if(S.turn===0&&best>=S.goal&&top.length===1){S.turn=S.teams.indexOf(top[0]);S.phase="tover"}save();render()}));
 }else{p.append(el(`<p class="big">🏆</p><p class="big">Vittoria!</p><p>Ha vinto ${name(S.turn)}</p>`));setTimeout(()=>{confetti(220);vittoria()},50)}
}
const GAMES=[["D","✏️","Disegno","Tabellone, dado e parole da disegnare","#ffd23f"],["M","🎭","Mimo","Stesso tabellone, ma si recita senza parlare","#4fe08a"],["T","🚨","Parole vietate","Descrivi senza usare 5 parole","#ff7a59"],["I","🕵️","L'intruso","Uno solo non sa dove vi trovate","#b58cff"],["B","💣","La bomba","Di' una parola e passa prima del botto","#38c6ff"]];
let G=null;
const PLACES="Aeroporto,Ospedale,Scuola,Spiaggia,Circo,Ristorante,Banca,Cinema,Supermercato,Treno,Nave da crociera,Stazione spaziale,Castello,Museo,Zoo,Piscina,Biblioteca,Stadio,Albergo,Campeggio,Pizzeria,Sottomarino,Fattoria,Luna park,Caserma dei pompieri,Teatro,Palestra,Chiesa,Matrimonio,Villaggio di Babbo Natale,Rifugio di montagna,Parrucchiere,Ufficio postale,Acquario,Nave pirata".split(",");
const SYL="CA,RE,TO,MA,PI,SO,LA,TE,CO,NA,RI,PA,DI,FI,MO,SE,BA,VI,LO,GA,STA,TRA,PRE,CHI,SCA,MEN,CON,PER,ANT,ORE".split(",");
function menu(p){$("wrap").hidden=true;p.append(el("<p>A cosa giochiamo?</p>"));
 for(const [k,i,t,d,c] of GAMES){const b=btn("",()=>{G=k;render()},"game");b.style.background=c;b.innerHTML=`<i aria-hidden="true">${i}</i><span><b>${t}</b><small>${d}</small></span>`;p.append(b)}}
function cycle(p,label,vals){let k=0;const b=btn(label(vals[0]),()=>{k=(k+1)%vals.length;b.textContent=label(vals[k])},"alt");p.append(b);return()=>vals[k]}
const back=p=>p.append(btn("← Tutti i giochi",()=>{G=null;render()},"alt"));
const title=k=>{const g=GAMES.find(x=>x[0]===k);return el(`<p class="big small">${g[1]} ${g[2]}</p>`)};
function setupParty(p){p.append(title(G));
 if(G==="B"){p.append(el(`<p class="mut">Accendi la miccia, di' una parola che contiene le lettere mostrate e passa il telefono. Niente ripetizioni. Chi lo ha in mano allo scoppio perde.</p>`),
   btn("Prepara la bomba",()=>{S={mode:"B",phase:"ready"};save();render()}));return back(p)}
 const n=cycle(p,v=>"Giocatori: "+v,[4,5,6,7,8,9,10,11,12,3]),min=cycle(p,v=>"Tempo: "+v+" minuti",[6,8,10,4]);
 p.append(el(`<p class="mut">Tutti conoscono il luogo tranne l'intruso. A turno fatevi domande: l'intruso deve restare nascosto o indovinare dove siete.</p>`),
  btn("Distribuisci i ruoli",()=>{S={mode:"I",phase:"reveal",n:n(),mins:min(),i:0,spy:Math.random()*n()|0,place:PLACES[Math.random()*PLACES.length|0]};save();render()}));back(p)}
function intruder(p){p.append(title("I"));
 if(S.phase==="reveal"){p.append(el(`<p>Passa il telefono al <strong>giocatore ${S.i+1}</strong> di ${S.n}</p>`));
  const w=el("•••••");w.className="word";const h=btn("Tieni premuto: il tuo ruolo",null);h.id="hold";
  const nx=btn(S.i+1<S.n?"Nascondi e passa":"Inizia le domande",()=>{if(++S.i>=S.n){S.phase="play";S.end=Date.now()+S.mins*60000;lock()}save();render()});nx.disabled=true;
  const show=v=>{w.textContent=v?(S.i===S.spy?"Sei l'intruso 🕵️":S.place):"•••••";if(v)nx.disabled=false};
  h.onpointerdown=e=>{h.setPointerCapture(e.pointerId);show(1)};h.onpointerup=h.onpointercancel=()=>show(0);
  h.onkeydown=e=>{if(e.key===" "||e.key==="Enter")show(1)};h.onkeyup=()=>show(0);h.oncontextmenu=e=>e.preventDefault();p.append(w,h,nx);
 }else if(S.phase==="play"){const t=el("");t.className="big";t.setAttribute("role","timer");
  const tick=()=>{const s=Math.max(0,Math.ceil((S.end-Date.now())/1000));t.textContent=(s/60|0)+":"+String(s%60).padStart(2,"0");
   if(!s){clearInterval(timer);gong();navigator.vibrate?.([300,150,300]);S.phase="vote";save();render()}};
  p.append(el("<p>Fatevi le domande. Il primo lo sceglie il giocatore 1.</p>"),t,btn("Votiamo adesso",()=>{S.phase="vote";save();render()}));timer=setInterval(tick,250);metro();tick();
 }else if(S.phase==="vote"){p.append(el("<p>Indicate tutti insieme chi è l'intruso. Se si scopre da solo, può tentare di indovinare il luogo.</p>"),btn("Rivela",()=>{S.phase="end";confetti(90);evviva();save();render()}));
 }else{p.append(el(`<p>L'intruso era il</p><p class="word">giocatore ${S.spy+1}</p><p>Il luogo era</p><p class="word">${S.place}</p>`),
   btn("Un altro giro",()=>{S={...S,phase:"reveal",i:0,spy:Math.random()*S.n|0,place:PLACES.filter(x=>x!==S.place)[Math.random()*(PLACES.length-1)|0]};save();render()}))}}
function boom(){try{ac??=new AudioContext();ac.resume();const len=ac.sampleRate*1.6|0,buf=ac.createBuffer(1,len,ac.sampleRate),d=buf.getChannelData(0);let v=0;
 for(let i=0;i<len;i++){v=(v+(Math.random()*2-1)*.25)*.97;d[i]=Math.max(-1,Math.min(1,v*2.5))*(1-i/len)**2}const s=ac.createBufferSource();s.buffer=buf;s.connect(ac.destination);s.start()}catch(e){}navigator.vibrate?.([600,100,400])}
function bomb(p){p.append(title("B"));
 if(S.phase==="ready"){p.append(el("<p>Tutti pronti? Le lettere compaiono quando accendi.</p>"),btn("🔥 Accendi la miccia",()=>{S.phase="tick";S.start=Date.now();S.end=S.start+20000+Math.random()*40000;S.syl=SYL[Math.random()*SYL.length|0];tock();lock();save();render()}));
 }else if(S.phase==="tick"){const b=el("💣");b.className="bomb";p.append(el("<p>Una parola che contiene</p>"),el(`<p class="word">${S.syl}</p>`),b,el(`<p class="mut">Dilla e passa subito il telefono.</p>`));
  let next=0;const tick=()=>{const now=Date.now();if(now>=S.end){clearInterval(timer);S.phase="boom";boom();save();render();return}
   // il ritmo dipende dal tempo passato, non da quello che resta
   if(now>=next){tock();b.classList.toggle("p");next=now+Math.max(220,900-(now-S.start)/60)}};
  timer=setInterval(tick,50);tick();
 }else{p.append(el(`<p class="bomb">💥</p><p class="big">BOOM!</p><p>Perde chi ha il telefono in mano.</p>`),btn("Nuova bomba",()=>{S.phase="ready";save();render()}))}}
// metronomo: un colpo al secondo, poi accelera negli ultimi 15 secondi
let mt,mtEnd=0,beat=0;
function note(hz,dur,vol,delay=0){try{ac??=new AudioContext();ac.resume();const t=ac.currentTime+delay,o=ac.createOscillator(),g=ac.createGain();o.frequency.value=hz;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+dur)}catch(e){}}
function tock(){const f=beat++%2?820:1100;note(f,.07,.5);note(f*2.7,.025,.2)}
function gong(){for(const [f,v] of [[392,.4],[587,.25],[988,.15]])note(f,1.8,v)}
function stopMetro(){clearTimeout(mt);mtEnd=0}
function metro(){if(mtEnd===S.end)return;stopMetro();mtEnd=S.end;beat=0;
 (function step(){const left=mtEnd-Date.now();if(left<150)return;tock();
  mt=setTimeout(step,left>15500?((left-1)%1000)+1:180+820*Math.min(1,left/15000))})()}
function render(){clearInterval(timer);if(!["draw","tplay","play"].includes(S?.phase))stopMetro();const p=$("panel");p.innerHTML="";$("reset").hidden=!S;
 if(!S&&!G){board();return menu(p)}
 const m=S?S.mode||"D":G;$("wrap").hidden=!(m==="D"||m==="M");
 if(!S){if(m==="I"||m==="B")return setupParty(p);board();return setup(p)}
 if(m==="T")return taboo(p);if(m==="I")return intruder(p);if(m==="B")return bomb(p);
 board();const M=m==="M";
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
function newWord(){S.phase="word";S.early=false;S.word=pick(cat())}
function won(i){confetti(70);const at=S.teams[i].pos===29&&cat()==="T";if(!at)evviva();
 // Vince chi è già sull'ultima casella e indovina
 S.turn=i;if(at)S.phase="end";else if(S.teams[i].pos===29)newWord();else S.phase="roll";save();render()}
function lost(){S.turn=(S.turn+1)%S.teams.length;newWord();save();render()}
function setup(p){let n=2,secs=60,mode=G,goal=20;
 p.append(title(G));
 const goalB=btn("Traguardo: 20 punti",()=>{goal=goal===20?30:goal===30?10:20;goalB.textContent="Traguardo: "+goal+" punti"},"alt");goalB.hidden=true;
 const how=el("");how.className="mut";
 how.textContent=mode==="T"?"Fate indovinare la parola senza usare le 5 vietate. Vince chi arriva primo al traguardo, a parità di turni.":`Indovinate e tirate il dado per avanzare. Sulla casella FINE vince chi indovina ancora una parola. ${mode==="M"?"Niente parole, suoni o labiale.":"Niente lettere, numeri, parole o gesti."}`;
 goalB.hidden=mode!=="T";$("wrap").hidden=mode==="T";
 p.append(el("<p>Quante squadre?</p>"));
 const r=el("");r.className="row";const names=el("");names.style.cssText="display:flex;flex-direction:column;gap:8px";
 const fields=()=>{const old=[...names.children].map(x=>x.value);names.innerHTML="";
  for(let i=0;i<n;i++){const f=document.createElement("input");f.id="team"+i;f.value=old[i]??"Squadra "+(i+1);f.setAttribute("aria-label","Nome squadra "+(i+1));f.maxLength=20;names.append(f)}
  [...r.children].forEach((b,i)=>{b.className=i+2===n?"":"alt";b.setAttribute("aria-pressed",i+2===n)})};
 [2,3,4].forEach(k=>r.append(btn(k,()=>{n=k;fields()})));
 const tm=btn("Tempo: 60 s",()=>{secs=secs===60?90:secs===90?30:60;tm.textContent="Tempo: "+secs+" s"},"alt");
 p.append(r,names,tm,goalB,btn("Inizia",()=>{S={teams:[...names.children].map((f,i)=>({name:f.value.trim()||"Squadra "+(i+1),pos:0})),turn:0,secs,used:[],phase:"word",mode,goal};if(mode==="T"){S.phase="tready";S.teams.forEach(t=>t.score=0)}else newWord();save();render()}),
  how);
 back(p);fields()}
// effetti: dado che rotola, saltelli, fanfare
function glide(a,b,dur,vol,delay=0,type="sine"){try{ac??=new AudioContext();ac.resume();const t=ac.currentTime+delay,o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(a,t);o.frequency.exponentialRampToValueAtTime(b,t+dur);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+dur)}catch(e){}}
// colpetti sempre più radi, come un dado che si ferma, poi "ta-dà"
function dado(){let t=0;for(let k=0;k<11;k++){const f=300+Math.random()*700;glide(f,f*.6,.05,.4,t,"triangle");t+=.05+k*.012}glide(660,660,.1,.3,1.38,"triangle");glide(990,990,.25,.3,1.48,"triangle")}
// "boing" che sale di tono a ogni casella
function salto(n){const f=240*2**(n*2/12);glide(f,f*2.4,.18,.35);glide(f*2.4,f*1.6,.09,.2,.17)}
function melodia(seq,type){let t=0;for(const [f,d] of seq){glide(f,f,d*1.6,.25,t,type);t+=d}}
function evviva(){melodia([[523,.09],[659,.09],[784,.09],[1047,.2]],"triangle")}
function vittoria(){melodia([[523,.15],[523,.15],[523,.15],[659,.3],[587,.15],[659,.15],[784,.6]],"square")}
function swoosh(){glide(900,250,.22,.25)}
async function lock(){try{wake=await navigator.wakeLock?.request("screen")}catch(e){}}
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&(S?.phase==="draw"||S?.phase==="tplay"||S?.phase==="tick"||S?.phase==="play"))lock()});
let armed=0;$("reset").onclick=e=>{const b=e.target;if(!armed){armed=1;b.textContent="Tocca ancora per chiudere la partita";setTimeout(()=>{armed=0;b.textContent="Torna al menu"},3000);return}armed=0;b.textContent="Torna al menu";S=null;G=null;try{localStorage.removeItem("scar")}catch(e){}render()};
// buzzer remoto: i telefoni si parlano tramite un broker MQTT pubblico
const BROKER=window.BROKER||"wss://broker.emqx.io:8084/mqtt";
let mq=null,room="",peer=false;
try{room=localStorage.getItem("scarRoom")||""}catch(e){}
const topic=k=>"scarabocchio-gioco/"+room+"/"+k;
function connect(){if(mq||!window.mqtt)return;
 if(!room){const A="ABCDEFGHJKLMNPQRSTUVWXYZ23456789";room=Array.from(crypto.getRandomValues(new Uint8Array(6)),x=>A[x%A.length]).join("");try{localStorage.setItem("scarRoom",room)}catch(e){}}
 mq=mqtt.connect(BROKER,{reconnectPeriod:2000});
 mq.on("connect",()=>{mq.subscribe([topic("buzz"),topic("hello")]);send()});
 mq.on("message",(t,m)=>{if(t===topic("hello")){peer=true;send();render();return}
  let d;try{d=JSON.parse(m)}catch(e){return}
  // vale solo per la carta in gioco: i doppi tocchi vengono ignorati
  if(S?.mode==="T"&&S.phase==="tplay"&&d.id===S.card)document.querySelector("#panel button.buzz")?.click()})}
function send(){if(!mq?.connected)return;const on=S?.mode==="T"&&S.phase==="tplay";
 mq.publish(topic("state"),JSON.stringify(on?{on,id:S.card,c:CARDS[S.card],team:S.teams[S.turn].name,end:S.end}:{on,team:S?.mode==="T"&&S.phase==="tready"?S.teams[S.turn].name:""}),{retain:true})}
function linkBox(){if(S?.mode!=="T"||S.phase!=="tready")return;const p=$("panel");
 if(!room||!mq){p.append(btn("📱 Collega il buzzer di un avversario",()=>{connect();render()},"alt"));return}
 const url=new URL("buzzer.html#"+room,location.href).href,q=qrcode(0,"M");q.addData(url);q.make();
 const d=el(`<p><b>${peer?"✅ Buzzer collegato":"Inquadra con l'altro telefono"}</b></p><div class="qr">${q.createSvgTag({scalable:true})}</div><p class="mut">Codice stanza: <b>${room}</b></p>`);p.append(d)}
const baseRender=render;render=function(){baseRender();linkBox();send()};
function start(d){try{S=d.S||JSON.parse(localStorage.getItem("scar"))}catch(e){S=null}if(room)connect();render()}
window.claude?.hot?.snapshot(()=>({S}));
window.claude?.hot?.ready?window.claude.hot.ready(start):start(window.claude?.hot?.data??{});
if("serviceWorker" in navigator)navigator.serviceWorker.register("sw.js");
