// scheda di Parole vietate a tutto schermo, con tempo e pulsanti: la scelta resta per le carte e le partite dopo
let grande=false;try{grande=localStorage.getItem("scarGrande")==="1"}catch(e){}
const applica=()=>document.documentElement.classList.toggle("grande",grande);applica();
// tavolo: il riquadro che contiene tempo, scheda e pulsanti
export function tavolo(...nodi){const t=document.createElement("div");t.className="tavolo";t.append(...nodi);return t}
export function lente(){const b=document.createElement("button");b.className="alt lente";b.type="button";
 const veste=()=>{b.textContent=grande?"✕":"🔍";b.setAttribute("aria-label",grande?"Riduci la carta":"Ingrandisci la carta")};veste();
 b.onclick=()=>{grande=!grande;applica();veste();try{localStorage.setItem("scarGrande",grande?"1":"0")}catch(e){}};return b}
