"""Ricava dal Wikizionario italiano l'elenco delle parole per strumenti/dizionario.mjs. Si lancia a mano:
  python -I -X utf8 strumenti/wikizionario.py <itwiktionary-latest-pages-articles.xml.bz2> <elenco da scrivere>
Il file si scarica da https://dumps.wikimedia.org/itwiktionary/latest/ e, come l'elenco, non va nel repository.
Si tengono le voci italiane di una parola sola, minuscole, e le forme scritte nelle loro tabelle di plurali e femminili."""
import bz2,re,sys
TIPI=re.compile(r"\{\{\s*-(sost|agg|verb|avv|inter|prep|cong|pronome|card|ord|art|adj)( +(form|num|poss|dim))?\s*-\s*\|\s*it\s*[|}]")
FORME=re.compile(r"\{\{\s*(?:Tabs|Linkp)\s*\|([^{}]*)\}\}",re.I)
sola=lambda w:w.isalpha() and w==w.lower()
voci,forme=set(),set()
def pagina(titolo,testo):
    if not sola(titolo) or not TIPI.search(testo):return
    voci.add(titolo)
    # solo la parte italiana: le altre lingue hanno le loro tabelle
    for sezione in re.split(r"\n(?===\s*\{\{\s*-)","\n"+testo):
        if TIPI.search(sezione):
            for m in FORME.finditer(sezione):forme.update(x.strip() for x in m.group(1).split("|") if sola(x.strip()))
titolo=spazio="";righe=None
with bz2.open(sys.argv[1],"rt",encoding="utf-8") as f:
    for r in f:
        if righe is None:
            if "<title>" in r:titolo=r.split("<title>")[1].split("</title>")[0]
            elif "<ns>" in r:spazio=r.split("<ns>")[1].split("<")[0]
            elif "<text" in r and spazio=="0" and not r.rstrip().endswith("/>"):righe=[r.split(">",1)[1]]
            else:continue
        else:righe.append(r)
        if righe and "</text>" in r:pagina(titolo,"".join(righe).split("</text>")[0]);righe=None
# refusi delle tabelle: «sartee» accanto a «sarte»
tutte=voci|{w for w in forme if not(w[-2:] in("ee","ii") and w[:-1] in voci|forme)}
with open(sys.argv[2],"w",encoding="utf-8",newline="\n") as o:o.write("\n".join(sorted(tutte))+"\n")
print(f"voci {len(voci)}, con le forme delle tabelle {len(tutte)}")
