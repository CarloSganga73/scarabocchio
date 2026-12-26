"""Prove dei giochi su browser simulati, con un broker MQTT locale.
Preparazione: (cd tests && npm install); pip install playwright; playwright install chromium
Uso: python3 tests/test_giochi.py [nome della prova ...]   (senza nomi: tutte, in parallelo)"""
import asyncio,pathlib,re,socket,subprocess,sys,time
from playwright.async_api import async_playwright

root=pathlib.Path(__file__).resolve().parent.parent
docs=root/"docs"
URL="http://127.0.0.1:8899/"
# legge e cambia lo stato della partita senza passare dall'interfaccia
JS="async()=>{const {S,save}=await import('/js/stato.js');return (EXPR)}"

def server(porta):
    return subprocess.Popen([sys.executable,str(root/"tests/sito.py"),str(porta)])

def aspetta_porta(porta):
    for _ in range(100):
        try:socket.create_connection(("127.0.0.1",porta),.2).close();return
        except OSError:time.sleep(.1)
    raise RuntimeError(f"porta {porta} non pronta")

class Telefono:
    """Una pagina in un contesto suo, come un telefono a parte."""
    def __init__(self,browser):self.b=browser;self.errori=[]
    async def apri(self,url=URL,sw="block",init=""):
        self.c=await self.b.new_context(viewport={"width":390,"height":844},service_workers=sw)
        await self.c.add_init_script('window.BROKER="ws://127.0.0.1:8888";'+init)
        self.p=await self.c.new_page();self.p.on("pageerror",lambda x:self.errori.append(str(x)))
        self.p.on("requestfailed",lambda r:self.errori.append(f"{r.url} {r.failure}"));self.p.set_default_timeout(8000)
        await self.p.goto(url);return self
    async def js(self,expr):return await self.p.evaluate(JS.replace("EXPR",expr))
    async def tocca(self,nome):await self.p.get_by_role("button",name=nome).first.click()
    async def testo(self,sel):return await self.p.locator(sel).first.inner_text()
    async def fase(self,attesa,ms=8000):
        for _ in range(ms//100):
            if await self.js("S&&S.phase")==attesa:return
            await self.p.wait_for_timeout(100)
        raise AssertionError(f"fase {await self.js('S&&S.phase')}, attesa {attesa}")
    async def scade(self):await self.js("S.end=Date.now()+200")
    async def tieni(self):
        """Tiene premuto il tasto che mostra la parola e restituisce cosa si legge."""
        h=self.p.locator("#hold");await h.focus();await self.p.keyboard.down("Enter")
        visto=await self.testo(".word");await self.p.keyboard.up("Enter")
        assert await self.testo(".word")=="•••••";return visto
    async def menu(self):
        await self.p.locator("#reset").click();await self.p.locator("#reset").click()
        await self.p.get_by_text("A cosa giochiamo?").wait_for()

async def tabellone(t,gioco):
    await t.apri();await t.tocca(gioco);await t.tocca("Inizia")
    assert await t.tieni()==await t.js("S.word")
    prima=await t.js("S.word");await t.tocca("Cambia parola");assert await t.js("S.word")!=prima
    await t.tocca("Via!");await t.fase("draw");await t.scade();await t.fase("judge")
    await t.tocca("Squadra 1");await t.fase("roll")
    await t.tocca("Tira il dado");await t.fase("word");await t.p.locator("#reset:enabled").wait_for()
    assert await t.js("S.teams[0].pos")==await t.js("S.rolled")
    # la partita sopravvive alla ricarica
    stato=await t.js("JSON.stringify(S)");await t.p.reload();assert await t.js("JSON.stringify(S)")==stato
    # sbagliando passa il turno
    await t.js('(Object.assign(S,{turn:0,phase:"judge"}),S.teams[0].pos=1,save())');await t.p.reload()
    await t.tocca("Non indovinata");assert await t.js("S.turn")==1
    # sull'ultima casella vince chi indovina ancora
    await t.js('(Object.assign(S,{turn:0,phase:"judge"}),S.teams[0].pos=29,save())');await t.p.reload()
    await t.tocca("Squadra 1");await t.fase("end");await t.p.get_by_text("Vittoria!").wait_for();await t.menu()

async def disegno(t):await tabellone(t,"Disegno")
async def mimo(t):await tabellone(t,"Mimo")

async def intruso(t):
    await t.apri();await t.tocca("intruso");await t.tocca("Distribuisci")
    n,spia,luogo=await t.js("[S.n,S.spy,S.place]")
    for i in range(n):
        visto=await t.tieni();assert ("Sei l'intruso" in visto) if i==spia else visto==luogo
        await t.p.locator("#panel button").nth(1).click()
    await t.fase("play");await t.scade();await t.fase("vote")
    await t.tocca("Rivela");await t.fase("end");assert f"giocatore {spia+1}" in await t.testo(".word")
    await t.tocca("Un altro giro");assert await t.js("S.place")!=luogo;await t.menu()

async def bomba(t):
    await t.apri();await t.tocca("bomba");await t.tocca("Prepara");await t.tocca("Accendi")
    assert 19000<await t.js("S.end-S.start")<=60000
    await t.scade();await t.fase("boom");await t.tocca("Nuova bomba");await t.fase("ready");await t.menu()

async def vietate(t):
    await t.apri();await t.tocca("Parole vietate");await t.tocca("Traguardo");await t.tocca("Inizia")
    assert await t.js("S.goal")==30
    await t.tocca("Via!");carta=await t.js("S.card")
    await t.tocca("Indovinata");assert await t.js("S.teams[0].score")==1 and await t.js("S.card")!=carta
    await t.tocca("Passa");assert await t.js("S.teams[0].score")==1
    # dopo "Passa" il BUZZ aspetta 1 s, dopo un BUZZ 3 s; "Passa" non accorcia l'attesa
    b=t.p.locator("#panel button.buzz");assert await b.is_disabled()
    await t.p.wait_for_timeout(1200);await b.click();assert await t.js("S.teams[0].score")==0
    assert await b.is_disabled() and "3" in await b.inner_text()
    await t.tocca("Passa");await t.p.wait_for_timeout(1500);assert await b.is_disabled()
    await t.p.wait_for_timeout(1800);assert await b.is_enabled()
    await t.scade();await t.fase("tend");await t.tocca("Avanti");assert await t.js("S.turn")==1
    # si chiude solo a giro completo, con un primo posto unico
    await t.js("(S.teams[0].score=30,save())");await t.p.reload();await t.p.get_by_text("Tocca a").wait_for()
    await t.tocca("Via!");await t.scade();await t.fase("tend");await t.tocca("Avanti");await t.fase("tover")
    assert await t.js("S.turn")==0;await t.menu()

async def buzzer(t,z):
    await t.apri();await t.tocca("Parole vietate");await t.tocca("Inizia");await t.tocca("Collega")
    await t.p.locator(".qr svg").wait_for();stanza=await t.testo("#panel .mut b")
    await z.apri(URL+"buzzer.html#"+stanza);await t.p.get_by_text("Buzzer collegato").wait_for()
    await z.p.get_by_text("Tocca a Squadra 1").wait_for()
    await t.tocca("Via!");await z.p.locator("#card h2").wait_for()
    assert await z.testo("#card h2")==await t.testo(".tcard h2")
    carta=await t.js("S.card");await z.p.locator("#b").click();await t.p.wait_for_timeout(800)
    assert await t.js("S.teams[0].score")==-1 and await t.js("S.card")!=carta
    assert await z.testo("#card h2")==await t.testo(".tcard h2")
    await t.scade();await t.fase("tend");await z.p.locator("#card").wait_for(state="hidden")
    # alla ricarica il principale si ricollega da solo e il buzzer continua a funzionare
    await t.tocca("Avanti");await t.p.reload();await z.p.get_by_text("Tocca a Squadra 2").wait_for()

async def pausa_buzz(t,z,y):
    """Due avversari che premono di seguito tolgono un punto solo. L'orologio di y è avanti di un'ora."""
    await t.apri();await t.tocca("Parole vietate");await t.tocca("Inizia");await t.tocca("Collega")
    await t.p.locator(".qr svg").wait_for();stanza=await t.testo("#panel .mut b");url=URL+"buzzer.html#"+stanza
    await z.apri(url);await y.apri(url,init="const vera=Date.now;Date.now=()=>vera()+3600e3;")
    for x in (z,y):await x.p.get_by_text("Tocca a Squadra 1").wait_for()
    # un telefono che manda il BUZZ comunque, senza rispettare la pausa
    await y.p.evaluate("async s=>{const {collega}=await import('/js/rete.js');await new Promise(k=>{window.forza=collega(s,[],{connesso:k,messaggio(){}})})}",stanza)
    async def forza():
        await y.p.evaluate("id=>forza.invia('buzz',{id})",await t.js("S.card"));await t.p.wait_for_timeout(300)
    punti=lambda:t.js("S.teams[0].score")
    await t.tocca("Via!")
    for x in (z,y):await x.p.locator("#card h2").wait_for()
    await z.p.locator("#b").click();await y.p.locator("#b.fermo").wait_for();assert await punti()==-1
    assert await y.testo("#b") in ("3","2")
    await y.p.locator("#b").click();await forza();assert await punti()==-1
    await y.p.locator("#b:not(.fermo)").wait_for();assert await y.testo("#b")=="BUZZ!"
    await y.p.locator("#b").click();await t.p.wait_for_timeout(300);assert await punti()==-2
    # tocco in ritardo: arriva appena dopo il cambio di carta
    await t.p.wait_for_timeout(3000);await t.tocca("Passa");await forza();assert await punti()==-2
    await t.p.wait_for_timeout(1000);await forza();assert await punti()==-3
    # chiuso il principale, sul broker non resta nessuna carta da leggere
    await t.c.close();await z.p.reload();await z.p.get_by_text("Collegato").wait_for()
    await z.p.wait_for_timeout(600);assert await z.p.locator("#card").is_hidden()

async def buzzer_da_solo(t):
    await t.apri(URL+"buzzer.html");assert "Non collegato" in await t.testo("#st")
    await t.p.locator("#b").click();assert await t.p.locator("body.on").count()==1

async def senza_rete(t):
    """Il sito aperto una volta si riapre anche con il server spento."""
    sw=(docs/"sw.js").read_text(encoding="utf-8")
    elenco=set(re.findall(r'"([^"]+)"',sw.split("];")[0]))
    file={f.relative_to(docs).as_posix() for f in docs.rglob("*") if f.is_file()}-{"sw.js"}
    assert not file-elenco,f"mancano nella cache di sw.js: {file-elenco}"
    s=server(8898);aspetta_porta(8898)
    try:
        await t.apri("http://127.0.0.1:8898/",sw="allow")
        await t.p.evaluate("navigator.serviceWorker.ready.then(r=>new Promise(k=>{const f=()=>r.active?.state==='activated'?k():setTimeout(f,50);f()}))")
    finally:s.terminate();s.wait()
    await t.p.reload();await t.tocca("Disegno");await t.tocca("Inizia");await t.p.get_by_text("Turno di").wait_for()

async def modulo_perso(t):
    """Se un modulo non arriva la pagina lo dice, invece di restare vuota."""
    await t.apri();await t.p.route("**/js/suoni.js",lambda r:r.abort());await t.p.reload()
    await t.p.get_by_text("Il gioco non si è caricato").wait_for()
    await t.p.goto(URL+"buzzer.html");await t.p.get_by_text("Pagina non caricata").wait_for()
    await t.p.goto(URL);await t.p.unroute("**/js/suoni.js");await t.tocca("Riprova")
    await t.p.get_by_text("A cosa giochiamo?").wait_for()
    assert t.errori and all("suoni.js" in e for e in t.errori),t.errori
    t.errori.clear()

PROVE={f.__name__:f for f in (disegno,mimo,intruso,bomba,vietate,buzzer,pausa_buzz,buzzer_da_solo,senza_rete,modulo_perso)}

async def main(nomi):
    async with async_playwright() as p:
        b=await p.chromium.launch()
        async def una(nome):
            f=PROVE[nome];t=[Telefono(b) for _ in range(f.__code__.co_argcount)]
            try:
                await f(*t);errori=[e for x in t for e in x.errori]
                assert not errori,errori
                print("ok     ",nome);return True
            except Exception as e:print("FALLITA",nome,"-",type(e).__name__,e,[x.errori for x in t]);return False
        esiti=await asyncio.gather(*(una(n) for n in nomi));await b.close()
    return all(esiti)

if __name__=="__main__":
    procs=[subprocess.Popen(["node",str(root/"tests/broker.js")]),server(8899)]
    try:
        aspetta_porta(8888);aspetta_porta(8899)
        bene=asyncio.run(main(sys.argv[1:] or list(PROVE)))
    finally:
        for x in procs:x.terminate()
    print("Tutte le prove superate" if bene else "Ci sono prove fallite");sys.exit(not bene)
