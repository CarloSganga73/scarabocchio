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
    async def apri(self,url=URL,sw="block",init="",ascolta=None,schermo=(390,844)):
        self.c=await self.b.new_context(viewport={"width":schermo[0],"height":schermo[1]},service_workers=sw)
        await self.c.add_init_script('window.BROKER="ws://127.0.0.1:8888";'+init)
        self.p=await self.c.new_page();self.p.on("pageerror",lambda x:self.errori.append(str(x)))
        self.p.on("requestfailed",lambda r:self.errori.append(f"{r.url} {r.failure}"));self.p.set_default_timeout(8000)
        # tutto ciò che arriva dal broker, per controllare che non ci siano segreti
        testo=lambda x:x if isinstance(x,str) else x.decode("utf-8","ignore")
        if ascolta is not None:self.p.on("websocket",lambda w:w.on("framereceived",lambda x:ascolta.append(testo(x))))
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

async def apri_stanza(t,gioco="Parole vietate",squadre=2):
    """Prepara la partita e restituisce il codice della stanza; la partita comincia con Inizia."""
    await t.apri();await t.tocca(gioco)
    if squadre>2:await t.p.get_by_role("button",name=str(squadre),exact=True).click()
    await t.tocca("Collega telefoni e TV");await t.p.locator(".qr svg").wait_for()
    return await t.testo("#telefoni .mut b")

async def entra(z,stanza,nome,squadra,init=""):
    await z.apri(URL+"gioca.html#"+stanza,init=init);await z.p.locator("#nome").fill(nome);await z.tocca(squadra)
    await z.p.locator("#squadra").wait_for()

def vede(z,testo):return z.p.locator("#panel").get_by_text(testo).first.wait_for()
def carta(z):return z.testo(".tcard h2")

async def squadre(t,z,y):
    """Si entra con il QR, si sceglie la squadra e si resta riconosciuti."""
    stanza=await apri_stanza(t);await t.p.locator("#team0").fill("Rossi")
    await z.apri(URL+"buzzer.html#"+stanza);assert "gioca.html" in z.p.url  # vecchio QR
    await z.tocca("Rossi");await vede(z,"Prima scrivi il tuo nome")
    await z.p.locator("#nome").fill("<b>Anna");await z.tocca("Rossi");await z.p.locator("#squadra").wait_for()
    await t.p.locator("#telefoni li",has_text="<b>Anna").wait_for()
    assert await t.p.locator("#team0").input_value()=="Rossi"  # i nomi scritti non si perdono
    await entra(y,stanza,"Bruno","Squadra 2");await t.tocca("Inizia")
    # chi è di turno si offre di descrivere, l'altro aspetta
    await vede(z,"Chi descrive?");await vede(y,"Prepara il BUZZ")
    await z.tocca("Descrivo io");await t.p.get_by_text("con la carta sul suo telefono").wait_for()
    await z.tocca("Via!");await z.p.locator(".tcard h2").wait_for();await y.p.locator(".tcard h2").wait_for()
    assert await carta(z)==await carta(y) and await t.p.locator(".tcard").count()==0
    await z.tocca("Indovinata");await t.p.wait_for_timeout(300);assert await t.js("S.teams[0].score")==1
    await z.tocca("Passa");await t.p.wait_for_timeout(300);assert await t.js("S.teams[0].score")==1
    # cambia squadra e resta riconosciuto dopo la ricarica
    await y.p.locator("#squadra").click();await y.tocca("Rossi");await vede(y,"Indovinate!");assert await y.p.locator(".tcard").count()==0
    await y.p.reload();await vede(y,"Indovinate!")
    # se chi descrive si scollega, la carta torna sul telefono principale
    await z.c.close();await t.p.locator(".tcard").wait_for()
    # il principale ricaricato ritrova i telefoni da solo
    await t.p.reload();await y.p.wait_for_timeout(500);await t.tocca("Passa");await vede(y,"Indovinate!")

async def buzzer(t,z):
    stanza=await apri_stanza(t);await entra(z,stanza,"Zoe","Squadra 2");await t.tocca("Inizia");await t.tocca("Via!")
    await z.p.locator(".tcard h2").wait_for();assert await carta(z)==await carta(t)
    prima=await t.js("S.card");await z.p.locator("#b").click();await t.p.wait_for_timeout(500)
    assert await t.js("S.teams[0].score")==-1 and await t.js("S.card")!=prima and await carta(z)==await carta(t)
    await t.scade();await t.fase("tend");await vede(z,"Tempo scaduto")

async def pausa_buzz(t,z,y):
    """Due avversari che premono di seguito tolgono un punto solo. L'orologio di y è avanti di un'ora."""
    stanza=await apri_stanza(t);await entra(z,stanza,"Zoe","Squadra 2")
    await entra(y,stanza,"Yuri","Squadra 2",init="const vera=Date.now;Date.now=()=>vera()+3600e3;");await t.tocca("Inizia")
    # un telefono che manda il BUZZ comunque, senza rispettare la pausa
    await y.p.evaluate("async s=>{const {collega}=await import('/js/rete.js');await new Promise(k=>{window.forza=collega(s,[],{connesso:k,messaggio(){}})})}",stanza)
    chi=await y.p.evaluate("JSON.parse(localStorage.getItem('scarGiocatore')).id")
    async def forza(tipo="buzz"):
        await y.p.evaluate("([id,tipo,carta])=>forza.invia('azione',{id,tipo,carta})",[chi,tipo,await t.js("S.card")]);await t.p.wait_for_timeout(300)
    punti=lambda:t.js("S.teams[0].score")
    await t.tocca("Via!")
    for x in (z,y):await x.p.locator(".tcard h2").wait_for()
    await forza("giusta");assert await punti()==0  # gli avversari non possono dare punti
    await z.p.locator("#b").click();await y.p.locator("#b.fermo").wait_for();assert await punti()==-1
    assert await y.testo("#b") in ("3","2")
    await y.p.locator("#b").click();await forza();assert await punti()==-1
    await y.p.locator("#b:not(.fermo)").wait_for();assert await y.testo("#b")=="BUZZ!"
    await y.p.locator("#b").click();await t.p.wait_for_timeout(300);assert await punti()==-2
    # tocco in ritardo: arriva appena dopo il cambio di carta
    await t.p.wait_for_timeout(3000);await t.tocca("Passa");await forza();assert await punti()==-2
    await t.p.wait_for_timeout(1000);await forza();assert await punti()==-3
    # chiuso il principale, sul broker non resta nessuna carta da leggere
    await t.c.close();await z.p.reload();await z.p.wait_for_timeout(800);assert await z.p.locator(".tcard").count()==0

async def contesta(t,z):
    stanza=await apri_stanza(t);await entra(z,stanza,"Zoe","Squadra 2");await t.tocca("Inizia");await t.tocca("Via!")
    await z.p.locator("#b").wait_for();assert await t.p.get_by_role("button",name="Contesta").count()==0
    buzzata=await carta(t);await z.p.locator("#b").click();await vede(t,"Contesta");nuova=await carta(t)
    # il tempo si ferma e su entrambi i telefoni si vede solo la carta contestata
    await z.tocca("Contesta");await t.fase("tstop");await vede(z,"Tempo fermo")
    assert await carta(t)==buzzata==await carta(z);resta=await t.js("S.resta");await t.p.wait_for_timeout(1500)
    await t.p.reload();await t.tocca("Annulla il punto");await t.fase("tplay")
    assert await t.js("S.teams[0].score")==0 and await t.js("S.delta")==0 and await carta(t)==nuova
    assert resta-700<await t.js("S.end-Date.now()")<=resta
    assert await t.p.get_by_role("button",name="Contesta").count()==0  # una volta sola per punto
    # a tempo scaduto si contesta l'ultimo punto; se resta, il turno è comunque finito
    await t.tocca("Indovinata");await t.scade();await t.fase("tend");await z.tocca("Contesta");await t.fase("tstop")
    await t.tocca("Il punto resta");await t.fase("tend");assert await t.js("S.teams[0].score")==1

async def disegnatori(t,z,y,x):
    """Tutti giocano: pronti, conto, parola, poi il timer parte da solo. Vince il primo che dice Indovinato."""
    stanza=await apri_stanza(t,"Disegno");await entra(z,stanza,"Zoe","Squadra 1");await entra(y,stanza,"Yuri","Squadra 2");await entra(x,stanza,"Xena","Squadra 2")
    await t.tocca("Inizia");await y.tocca("Disegno io");await vede(y,"Sei tu!");await t.p.get_by_text("Yuri").wait_for()
    await vede(x,"Yuri disegna per la tua squadra")
    assert await t.js("S.phase")=="word" and await t.p.locator("#hold").count()==0
    await t.js('(S.word="elicottero")');await z.tocca("Disegno io");await t.fase("leggi")
    parola="elicottero";await z.p.locator(".word").wait_for()
    assert await z.testo(".word")==parola==await y.testo(".word") and parola not in await x.testo("#panel") and parola not in await t.testo("#panel")
    await t.fase("draw");assert 58000<await t.js("S.end-Date.now()")<=60000;assert await z.tieni()==parola;await vede(x,"Indovinate!")
    # Indovinato ferma il tempo; se non vale riparte da dove era
    await y.tocca("Indovinato!");await t.fase("judge");await t.p.get_by_text("dice di aver indovinato").wait_for();assert parola not in await t.testo("#panel")
    resta=await t.js("S.resta");await t.p.wait_for_timeout(1200);await t.tocca("Non vale");await t.fase("draw");assert resta-700<await t.js("S.end-Date.now()")<=resta
    await z.p.locator("#hold").wait_for();await z.tocca("Indovinato!");await t.tocca("Confermo");await t.fase("roll")
    # tira il dado chi ha vinto, dal suo telefono
    await vede(y,"tira il dado");await z.tocca("Tira il dado");await t.p.wait_for_timeout(300);assert await t.js("S.teams[0].pos")>0
    await t.p.locator("#reset:enabled").wait_for();await t.fase("word")
    # la parola del turno nuovo non arriva a chi non disegna
    await t.p.wait_for_timeout(200)
    for k in (z,y,x):assert await k.p.locator(".word").count()==0

async def un_telefono_per_squadra(t,z):
    """Due telefoni in tutto: il principale gioca per la squadra che non ne ha altri, come tutti."""
    stanza=await apri_stanza(t,"Disegno");await entra(z,stanza,"Zoe","Squadra 2");await t.tocca("Inizia")
    await z.p.get_by_role("button",name="Disegno io").wait_for();assert await t.p.locator("#hold").count()==0
    await t.js('(S.word="elicottero")');await t.tocca("Disegno io");await vede(t,"da questo telefono");assert await t.js("S.phase")=="word"
    await t.tocca("Annulla");await z.tocca("Disegno io");await vede(t,"Zoe");assert await t.js("S.phase")=="word"
    # pronti tutti e due: la parola compare su entrambi, poi il timer parte da solo
    await t.tocca("Disegno io");await t.fase("leggi");await z.p.locator(".word").wait_for()
    assert await t.testo(".word")=="elicottero"==await z.testo(".word")
    await t.fase("draw");await z.p.locator("#hold").wait_for();assert await t.tieni()=="elicottero"==await z.tieni()
    # Indovinato vale da tutti e due i telefoni
    await z.tocca("Indovinato!");await t.fase("judge");await t.tocca("Non vale");await t.fase("draw")
    await t.tocca("Indovinato!");await t.fase("judge");assert await t.js("S.proposta")==0;await t.tocca("Confermo");await t.fase("roll")
    # parole vietate: se descrive l'altra squadra, il principale fa da avversario e vede la carta con il BUZZ
    await t.menu();await t.tocca("Parole vietate");await t.tocca("Inizia");await t.tocca("Via!");await z.p.locator("#b").wait_for()
    await t.scade();await t.fase("tend");await t.tocca("Avanti");await z.tocca("Descrivo io");await z.tocca("Via!")
    await z.p.locator(".tcard").wait_for();await t.p.locator(".tcard").wait_for(timeout=2000);await t.tocca("BUZZ")
    assert await t.js("S.teams[1].score")==-1

async def senza_telefoni(t,z):
    """Si può sempre giocare dal solo telefono principale, anche se un telefono cade a metà turno."""
    stanza=await apri_stanza(t,"Mimo");await entra(z,stanza,"Zoe","Squadra 1");await t.tocca("Inizia")
    await t.tocca("Continua senza telefoni");await vede(z,"si gioca dal telefono principale");assert await t.tieni()==await t.js("S.word")
    # turno di una sola squadra: basta il suo telefono
    await t.js('(S.senza=false,S.teams[0].pos=1,save())');await t.p.reload();await z.p.get_by_role("button",name="Mimo io").wait_for()
    await t.tocca("Continua senza telefoni");assert await t.tieni()==await t.js("S.word");await vede(z,"si gioca dal telefono principale")
    await t.js('(S.senza=false,save())');await t.p.reload();await z.tocca("Mimo io");await t.fase("draw",12000)
    # telefono caduto a metà turno: la parola si rilegge dal principale
    await z.c.close();assert await t.tieni()==await t.js("S.word");await t.tocca("Indovinata!");await t.fase("judge")

async def tv(t,v,z):
    """La TV si collega con il codice, segue la partita e non riceve mai parole o carte in gioco."""
    ricevuti=[]
    await v.apri(URL+"tv.html",ascolta=ricevuti,schermo=(1280,720));codice=await v.testo("#codice");assert len(codice)==4
    stanza=await apri_stanza(t,"Disegno");await t.p.locator("#codiceTv").fill(codice.lower());await t.tocca("📺 Collega")
    await t.p.get_by_text("TV collegata").wait_for();await entra(z,stanza,"Zoe","Squadra 1")
    async def tv_vede(testo):await v.p.locator("main").get_by_text(testo).first.wait_for()
    await tv_vede("Zoe");assert await v.p.locator(".qr svg").first.is_visible()
    await t.tocca("Inizia");await tv_vede("Tutti giocano");assert await v.p.locator(".sq").count()==30 and await v.p.locator(".pawn").count()==2
    # con l'audio sulla TV il telefono principale tace
    muto="async()=>{let n=0;const o=AudioContext.prototype.createOscillator;AudioContext.prototype.createOscillator=function(){n++;return o.call(this)};(await import('/js/suoni.js')).gong();AudioContext.prototype.createOscillator=o;return n}"
    assert await t.p.evaluate(muto)>0;await v.p.locator("#audio").click();await t.p.wait_for_timeout(300);assert await t.p.evaluate(muto)==0
    await t.tocca("Continua senza telefoni");await t.tocca("Via!");await v.p.locator(".tempo").wait_for();assert int(await v.testo(".tempo")) in (59,60)
    segreta=await t.js("S.word");await t.p.wait_for_timeout(300);assert ricevuti and f'"{segreta}"' not in "".join(ricevuti)
    await t.tocca("Indovinata!");await v.p.locator("#lato .word").wait_for();assert await v.testo("#lato .word")==segreta
    await t.tocca("Squadra 1");await tv_vede("tira il dado");await t.tocca("Tira il dado");await v.p.locator("#scena .cube").wait_for()
    nuova=await t.js("S.word");await t.p.locator("#reset:enabled").wait_for();await v.p.locator("#scena").wait_for(state="hidden")
    assert f'"{nuova}"' not in "".join(ricevuti)
    casella=await t.js("S.teams[0].pos");assert await v.p.evaluate("i=>[...document.querySelectorAll('.sq')].findIndex(x=>x.classList.contains('now'))===i",casella)
    # alla ricarica la TV si ricollega da sola
    await v.p.reload();await v.p.locator(".sq.now").wait_for()
    await t.menu();await tv_vede("Scegliete un gioco")
    await t.tocca("Parole vietate");await t.tocca("Inizia");await t.tocca("Via!");await v.p.locator(".tempo").wait_for()
    parola=(await carta(t));await t.p.wait_for_timeout(300);assert '"'+parola+'"' not in "".join(ricevuti)
    await t.tocca("Indovinata");await v.p.locator(".squadre strong",has_text="1").wait_for()
    await t.tocca("Contesta");await tv_vede("Tempo fermo");assert await carta(v)==parola;await t.tocca("Il punto resta");await t.menu()
    # intruso e bomba: niente ruoli, luogo o tempo che manca allo scoppio
    await t.tocca("intruso");await t.tocca("Distribuisci");await tv_vede("Passatevi il telefono");luogo=await t.js("S.place")
    assert f'"{luogo}"' not in "".join(ricevuti);await t.menu()
    ricevuti.clear();await t.tocca("bomba");await t.tocca("Prepara");await t.tocca("Accendi");await v.p.locator("#grande .enorme",has_text=re.compile("^"+await t.js("S.syl")+"$")).wait_for();assert "left" not in "".join(ricevuti)

async def tv_qr(t,v):
    """Il QR della TV apre il gioco già pronto a collegarsi; la scheda di prima si ferma."""
    await t.apri();await t.tocca("Disegno");await t.tocca("Inizia");parola=await t.js("S.word")
    await v.apri(URL+"tv.html",schermo=(1280,720));codice=await v.testo("#codice");prima=t.p
    t.p=await t.c.new_page();t.p.set_default_timeout(8000);await t.p.goto(URL+"#tv="+codice)
    await prima.get_by_text("aperta in un'altra scheda").wait_for();await v.p.locator(".sq").first.wait_for()
    assert await t.js("S.word")==parola and "#" not in t.p.url
    await t.p.locator("#codiceTv").fill("ZZZZ");await t.tocca("📺 Collega");await t.p.get_by_text("Nessuna TV con il codice ZZZZ").wait_for(timeout=12000)

async def sintassi_tv(t):
    """I file che girano sulla TV evitano la sintassi che i browser di qualche anno fa non leggono."""
    for n in ("tv","mqtt-mini","rete","suoni","tabellone","dati"):
        codice=re.sub(r"//.*","",(docs/f"js/{n}.js").read_text(encoding="utf-8"))
        brutta=re.findall(r"\?\.[A-Za-z_(\[]|\?\?|\|\|=|&&=|catch\{|\.at\(|\.replaceAll\(|replaceChildren",codice);assert not brutta,(n,brutta)
    css=(docs/"tv.css").read_text(encoding="utf-8").split("*/",1)[1]
    brutte=re.findall(r"[;{]gap:|inset:|aspect-ratio|min\(|clamp\(",css);assert not brutte,brutte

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

PROVE={f.__name__:f for f in (disegno,mimo,intruso,bomba,vietate,squadre,buzzer,pausa_buzz,contesta,disegnatori,un_telefono_per_squadra,senza_telefoni,tv,tv_qr,sintassi_tv,buzzer_da_solo,senza_rete,modulo_perso)}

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
