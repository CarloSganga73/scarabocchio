// partita in corso (S) e gioco scelto dal menu (G), condivisi da tutti i moduli
export let S=null,G=null;
export function setS(v){S=v}
export function setG(v){G=v}
export const save=()=>{try{localStorage.setItem("scar",JSON.stringify(S))}catch(e){}};
// vero durante l'animazione del dado: nessuno deve ridisegnare o agire
export let occupato=false;
export function setOccupato(v){occupato=v}
// main.js decide come si disegna la pagina; i giochi chiamano solo render()
export let render=()=>{};
export function setRender(f){render=f}
