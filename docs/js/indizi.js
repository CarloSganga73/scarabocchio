// regole sugli indizi, uguali sul telefono che scrive e su quello principale che controlla
export const norma=t=>String(t).toLowerCase().normalize("NFD").replace(/[^a-z0-9]/g,"");
// restituisce il motivo per cui l'indizio non va bene, o "" se va bene
export function difetto(testo,parola){const t=String(testo).trim();
 if(!norma(t))return"Scrivi un indizio.";
 if(/\s/.test(t))return"Una parola sola, senza spazi.";
 if(t.length>24)return"Troppo lungo.";
 return[parola,...parola.split(/\s+/)].some(w=>norma(w)===norma(t))?"Non si può scrivere la parola misteriosa.":""}
