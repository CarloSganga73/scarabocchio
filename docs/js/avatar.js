// personaggi delle squadre, disegnati per Scarabocchio. Li usa anche la TV: niente sintassi recente (?. ?? ??=)
const N="#241a52";
const occhio=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="${N}" stroke-width="1.6"/><circle cx="${x+r*.25}" cy="${y+r*.2}" r="${r*.5}" fill="${N}"/>`;
const occhi=(x1,x2,y,r)=>occhio(x1,y,r)+occhio(x2,y,r);
const tratto=(d,c,w)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const forma=(d,c)=>`<path d="${d}" fill="${c}" stroke="${N}" stroke-width="2.4" stroke-linejoin="round"/>`;
const guance=(x1,x2,y)=>`<circle cx="${x1}" cy="${y}" r="3" fill="#ff5c93" opacity=".55"/><circle cx="${x2}" cy="${y}" r="3" fill="#ff5c93" opacity=".55"/>`;
const tentacolo=d=>tratto(d,N,10)+tratto(d,"#ff6fae",5.6);
export const AVATAR=[
["Polpo",tentacolo("M20 40c-2 8-10 6-12 14")+tentacolo("M28 42c0 8-6 10-6 17")+tentacolo("M37 42c0 8 6 10 6 17")+tentacolo("M44 40c2 8 10 6 12 14")
 +forma("M32 5c14 0 21 10 21 21 0 12-8 20-21 20s-21-8-21-20C11 15 18 5 32 5z","#ff6fae")+`<ellipse cx="22" cy="14" rx="5" ry="3" fill="#fff" opacity=".5" transform="rotate(-30 22 14)"/>`+occhi(24,40,26,6.5)+tratto("M26 37q6 5 12 0",N,2.4)],
["Gallina",tratto("M26 52v8m-4 0h8M38 52v8m-4 0h8","#e8890c",3)+forma("M22 13c-3-6 3-9 5-5 1-6 8-6 8 0 4-3 8 1 5 6z","#ef3340")
 +forma("M13 23C4 20 4 32 9 36c-1 12 9 18 23 18 15 0 24-8 24-21 0-14-10-22-24-22-8 0-15 5-19 12z","#fff")+forma("M36 34c6-3 14-1 15 5-4 7-13 7-17 2z","#ffe3b8")+occhi(20,33,24,5)+forma("M20 31l13 0-6.500 8z","#ff9f1c")+forma("M24 40c-2 7 7 7 5 0z","#ef3340")],
["Dinosauro",forma("M14 20l4-9 6 5 5-9 6 8 7-6 3 9z","#ffb400")+forma("M42 44c8 2 13-1 18-9 2 14-6 22-17 21z","#3dbb61")+forma("M18 54v6h9v-6M36 54v6h9v-6","#3dbb61")
 +forma("M10 29c0-9 8-14 19-14 13 0 21 9 21 22 0 12-7 20-18 20-9 0-15-5-15-13-5-1-7-6-7-15z","#4fd277")+`<ellipse cx="31" cy="48" rx="9" ry="7" fill="#d9f7c4"/>`+occhi(22,36,26,5.500)+tratto("M15 36q9 6 20 1",N,2.4)+`<path d="M20 38l2 4 3-3zM28 39l2 4 3-4z" fill="#fff" stroke="${N}" stroke-width="1.200"/>`],
["Fantasma",forma("M12 58V28C12 14 20 5 32 5s20 9 20 23v30l-7-6-6 6-7-6-7 6-6-6z","#f2edff")+`<ellipse cx="25" cy="25" rx="4.500" ry="6.500" fill="${N}"/><ellipse cx="40" cy="25" rx="4.500" ry="6.500" fill="${N}"/><circle cx="26.500" cy="22.500" r="1.600" fill="#fff"/><circle cx="41.500" cy="22.500" r="1.600" fill="#fff"/><ellipse cx="32.500" cy="39" rx="5" ry="6" fill="${N}"/><path d="M29 41q3.500-3 7 0v3q-3.500 2-7 0z" fill="#ff5c93"/>`+guance(18,47,34)],
["Robot",tratto("M32 12V5",N,3)+`<circle cx="32" cy="5" r="3.600" fill="#ffd23f" stroke="${N}" stroke-width="2"/>`+forma("M6 24h6v12H6zM52 24h6v12h-6z","#ff9f1c")+forma("M20 47h24v11H20z","#6fa8dc")
 +`<rect x="11" y="12" width="42" height="35" rx="8" fill="#a9d4f5" stroke="${N}" stroke-width="2.400"/>`+occhio(23,26,6.500)+`<rect x="34" y="20" width="13" height="12" rx="3" fill="#3ee08f" stroke="${N}" stroke-width="1.600"/><rect x="39" y="24" width="4" height="4" fill="${N}"/><rect x="20" y="37" width="24" height="6" rx="2" fill="#fff" stroke="${N}" stroke-width="1.600"/><path d="M26 37v6M32 37v6M38 37v6" stroke="${N}" stroke-width="1.600"/><circle cx="27" cy="53" r="2" fill="#ffd23f"/><circle cx="37" cy="53" r="2" fill="#ef3340"/>`],
["Cactus",tratto("M20 34H11V22M44 30h9V17",N,11.500)+tratto("M20 34H11V22M44 30h9V17","#35b36b",7)+forma("M18 50V22C18 12 24 7 32 7s14 5 14 15v28z","#41c97b")+tratto("M25 13v4M39 13v4M24 42v4M40 42v4M32 45v3","#1d7a45",2)
 +forma("M15 47h34l-4 13H19z","#e8703a")+forma("M32 8c-7 1-9-6-4-7 1-3 7-3 8 0 5 1 3 8-4 7z","#ff5c93")+occhi(26,38,25,5)+tratto("M27 35q5 5 10 0",N,2.400)+guance(22,42,33)],
["Alieno",tratto("M22 14C20 8 16 6 12 6M42 14c2-6 6-8 10-8",N,2.600)+`<circle cx="11" cy="6" r="3.600" fill="#ff5c93" stroke="${N}" stroke-width="2"/><circle cx="53" cy="6" r="3.600" fill="#ff5c93" stroke="${N}" stroke-width="2"/>`+forma("M24 48h16l4 11H20z","#8f6bff")
 +forma("M32 11c15 0 23 8 23 18S44 51 32 51 9 39 9 29s8-18 23-18z","#b6ee4b")+occhio(32,24,9)+occhio(17,30,4.500)+occhio(47,30,4.500)+tratto("M23 40q9 6 18 0",N,2.400)+`<path d="M29 42.500h5v4h-5z" fill="#fff" stroke="${N}" stroke-width="1.200"/>`],
["Papera",tratto("M26 54v6m-5 0h8M40 54v6m-3 0h8","#e8890c",3)+forma("M8 40c0-4 3-5 6-2 3 2 6 2 9 1-7-5-10-10-10-16C13 12 21 5 31 5s18 7 18 17c0 5-2 9-5 12 9 1 14 6 12 12-3 7-13 10-25 10C17 56 8 50 8 40z","#ffd93b")
 +forma("M30 42c7-4 17-1 18 4-5 6-15 5-18-4z","#ffb400")+forma("M20 27c5-3 18-3 23 0 3 2 2 6-1 7-6 3-15 3-21 0-3-1-4-5-1-7z","#ff8a1f")+tratto("M20 30q11 3 23 0",N,1.800)+occhi(24,38,18,5.500)+tratto("M28 5c-2-4 2-5 3-1 1-4 5-3 3 1","#ffb400",2.400)]];
// n: numero del personaggio
export const avatar=n=>{const a=AVATAR[n]||AVATAR[0];return`<svg class="av" viewBox="0 0 64 64" role="img" aria-label="${a[0]}">${a[1]}</svg>`};
