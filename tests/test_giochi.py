"""Prove dei giochi su browser simulati, con un broker MQTT locale.
Preparazione: (cd tests && npm install); pip install playwright; playwright install chromium
Uso: python3 tests/test_giochi.py [nome della prova ...]   (senza nomi: tutte, in parallelo)"""
import asyncio,pathlib,re,socket,subprocess,sys,time,traceback
from playwright.async_api import async_playwright

root=pathlib.Path(__file__).resolve().parent.parent
docs=root/"docs"
URL="http://127.0.0.1:8899/"
# legge e cambia lo stato della partita senza passare dall'interfaccia
JS="async()=>{const {S,save,render}=await import('/js/stato.js');return (EXPR)}"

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
    await t.apri();await t.tocca(gioco);await t.tocca("Inizia");await t.js("(S.sorprese=[])")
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
    assert await t.js("S.goal")==29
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
    await t.js("(S.teams[0].score=29,save())");await t.p.reload();await t.p.get_by_text("Tocca a").wait_for()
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
    # il rinvio può interrompere lo scaricamento della pagina vecchia: non è un errore
    z.errori=[e for e in z.errori if not ("buzzer.html" in e and "ERR_ABORTED" in e)]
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
    await vede(y,"tira il dado");await t.js("(S.sorprese=[])");await z.tocca("Tira il dado");await t.p.wait_for_timeout(300);assert await t.js("S.teams[0].pos")>0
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

async def principale_in_squadra(t,z,y):
    """Il principale sceglie una squadra che ha già un telefono, e gioca come un suo compagno."""
    stanza=await apri_stanza(t,"Disegno");await entra(z,stanza,"Zoe","Squadra 1");await entra(y,stanza,"Yuri","Squadra 2")
    await t.p.locator("#team0").fill("Rossi");await t.tocca("gioca con: chi non ha telefono");await t.p.get_by_role("button",name="gioca con: Rossi").wait_for()
    await t.p.locator("#telefoni li",has_text="Zoe, questo telefono").wait_for();await t.tocca("Inizia")
    # caselle "tutti giocano": uno per squadra, dal principale o da un altro telefono
    await t.js('(S.word="elicottero")');await t.tocca("Disegno io");await vede(z,"Per la tua squadra disegna il telefono principale")
    await t.tocca("Annulla");await z.tocca("Disegno io");await vede(t,"Zoe");assert await t.p.get_by_role("button",name="Disegno io").count()==0
    await z.tocca("Annulla");await t.p.reload();await t.tocca("Disegno io");await y.tocca("Disegno io");await t.fase("leggi")
    await y.p.locator(".word").wait_for();assert await t.testo(".word")=="elicottero" and "elicottero" not in await z.testo("#panel")
    await t.fase("draw");await vede(z,"Indovinate!");assert await t.tieni()=="elicottero";await t.tocca("Indovinato!");await t.fase("judge");assert await t.js("S.proposta")==0
    # se disegna il compagno, qui la parola non c'è
    await t.menu();await t.tocca("Disegno");await t.tocca("Inizia");await z.tocca("Disegno io");await y.tocca("Disegno io");await t.fase("leggi")
    parola=await t.js("S.word");assert parola not in await t.testo("#panel");await t.fase("draw");assert await t.p.locator("#hold").count()==0 and parola not in await t.testo("#panel")
    # parole vietate, tocca alla sua squadra: descrive un compagno, quindi niente carta né BUZZ
    await t.menu();await t.tocca("Parole vietate");await t.tocca("Inizia");await vede(t,"Descrivi tu?");await z.tocca("Descrivo io");await z.tocca("Via!");await y.p.locator("#b").wait_for();await vede(t,"Indovinate!")
    assert await t.p.locator(".tcard,.buzz,#ok").count()==0 and await t.js("S.qui")==0
    # tocca agli avversari: carta e BUZZ, ma i punti li dà chi descrive
    await t.scade();await t.fase("tend");await t.tocca("Avanti");await vede(t,"Descrivo io");assert await t.p.get_by_role("button",name="Via!").count()==0
    await y.tocca("Descrivo io");await y.tocca("Via!");await t.p.locator(".tcard").wait_for();assert await t.p.locator("#ok").count()==0 and await carta(t)==await carta(y)
    await t.tocca("BUZZ");assert await t.js("S.teams[1].score")==-1
    # se il telefono di chi descrive cade, da qui si può fare tutto
    await y.c.close();await t.p.locator("#ok").wait_for();y.c=None
    # tra un turno e l'altro si cambia squadra; qui descrive il principale
    await t.scade();await t.fase("tend");await t.tocca("Avanti");await t.tocca("Telefoni:");await t.tocca("gioca con: Squadra 1");await t.tocca("gioca con: Squadra 2");await t.p.get_by_role("button",name="gioca con: chi non ha telefono").wait_for();assert await t.js("S.qui")==None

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

async def partecipa(z,stanza,nome):
    """Nei giochi a giocatori singoli si entra con il solo nome."""
    await z.apri(URL+"gioca.html#"+stanza);await z.p.locator("#nome").fill(nome);await z.tocca("Entra");await z.p.locator("#squadra").wait_for()

async def mani(t,*carte):
    """Carte decise dalla prova, nell'ordine di S.giocatori."""
    await t.js(f"(S.giocatori.forEach((g,i)=>S.mani[g.id]={list(carte)}[i]),save(),render())")

async def numeri(t,z,y,x):
    """Il principale fa da tavolo; giocano tre telefoni."""
    stanza=await apri_stanza(t,"Numeri in silenzio");assert await t.p.locator("#panel button:disabled",has_text="Servono almeno 2").count()==1
    await z.apri(URL+"gioca.html#"+stanza);await z.tocca("Entra");await vede(z,"Prima scrivi il tuo nome")
    await z.p.locator("#nome").fill("<b>Zoe");await z.tocca("Entra");await t.p.locator("#giocatori li",has_text="<b>Zoe").wait_for()
    await partecipa(y,stanza,"Yuri");await partecipa(x,stanza,"Yuri");await t.p.locator("#giocatori li",has_text="Yuri 2").wait_for()
    await t.tocca("Cominciamo (3 giocatori)")
    assert await t.js("[S.livelli,S.vite,S.aiuti]")==[10,3,1]
    for k in (z,y,x):await k.tocca("Pronto")
    await t.fase("gioco");assert await t.js("Object.values(S.mani).every(m=>m.length===1)")
    # in ordine: il livello è superato
    await mani(t,[10],[20],[30]);await z.tocca("Cala il 10");await vede(y,"<b>Zoe ha calato il 10")
    # quasi insieme, prima la più alta: vengono messe in ordine
    await t.p.evaluate("async()=>{const g=(await import('/js/telefoni.js')).giocoDi('N'),{S}=await import('/js/stato.js');g.azione(S.giocatori[2],{tipo:'cala',n:30});g.azione(S.giocatori[1],{tipo:'cala',n:20})}");await t.fase("pronti");assert await t.js("[S.livello,S.vite]")==[2,3]
    await vede(z,"Livello 1 superato!")
    for k in (z,y,x):await k.tocca("Pronto")
    await t.fase("gioco");await mani(t,[5,50],[7,60],[40,70])
    # calata fuori ordine: una vita in meno, le carte saltate si scartano
    await y.tocca("Cala il 7");await vede(z,"c'era di più basso: 5 (<b>Zoe)");assert await t.js("[S.vite,Object.values(S.mani)]")==[2,[[50],[60],[40,70]]]
    # aiuto: serve l'accordo di tutti
    await z.tocca("Proponi l'aiuto");await x.tocca("No, si continua");await t.fase("gioco");assert await t.js("S.aiuti")==1
    await z.tocca("Proponi l'aiuto");await x.tocca("Accetto");await y.tocca("Accetto");await vede(z,"Scartate: 50 (<b>Zoe), 60 (Yuri), 40 (Yuri 2)")
    assert await t.js("[S.aiuti,Object.values(S.mani)]")==[0,[[],[],[70]]]
    # il secondo livello regala un aiuto
    await x.tocca("Cala il 70");await t.fase("pronti");assert await t.js("[S.livello,S.aiuti]")==[3,1]
    # un telefono esce: si continua in due, non in uno
    await x.c.close();await t.tocca("Continua senza Yuri 2");await z.tocca("Pronto");await y.tocca("Pronto");await t.fase("gioco")
    await t.js("(S.vite=1)");await mani(t,[5,6,7],[1,2,3]);await z.tocca("Cala il 5");await t.fase("perso");await vede(y,"Vite finite")
    await y.c.close();await vede(t,"Servono almeno 2 giocatori");assert await t.p.get_by_role("button",name="Continua senza").count()==0
    x.c=y.c=None

async def numeri_principale(t,z,y):
    """Chi tiene il principale gioca come gli altri; la partita sopravvive alla ricarica."""
    stanza=await apri_stanza(t,"Numeri in silenzio");await partecipa(z,stanza,"Zoe");await t.p.locator("#mioNome").fill("Ida")
    await t.p.locator("#giocatori li",has_text="Zoe").wait_for();await t.tocca("Cominciamo (2 giocatori)");await t.tocca("Pronto");await z.tocca("Pronto");await t.fase("gioco")
    await mani(t,[33],[44]);await vede(z,"Cala il 44");assert "33" not in await z.testo("#panel") and "44" not in await t.testo("#panel")
    await t.p.reload();await t.tocca("Cala il 33");await vede(z,"Ida ha calato il 33")
    # chi arriva adesso aspetta, ma entra nella partita dopo
    await partecipa(y,stanza,"Yuri");await vede(y,"entri alla prossima")
    await t.js("(S.livello=S.livelli,save())");await z.tocca("Cala il 44");await t.fase("vinto");await vede(z,"Avete vinto!")
    await z.tocca("Un'altra partita");await y.p.get_by_role("button",name="Pronto").wait_for();assert await t.js("[S.livello,S.giocatori.length]")==[1,3]

async def unico(t,z,y,x,w):
    """Quattro telefoni: indizi uguali cancellati, chi indovina non riceve niente prima del tempo."""
    stanza=await apri_stanza(t,"Indizio unico");ricevuti=[]
    await z.apri(URL+"gioca.html#"+stanza,ascolta=ricevuti);await z.p.locator("#nome").fill("Zoe");await z.tocca("Entra")
    for k,n in ((y,"Yuri"),(x,"Xena"),(w,"Walter")):await t.p.locator("#giocatori").wait_for(state="attached");await partecipa(k,stanza,n)
    await t.tocca("Cominciamo (4 giocatori)");await t.js("(S.turno=0,S.parola='cane pastore',save(),render())");await vede(z,"Tocca a te indovinare!")
    ricevuti.clear()
    async def scrive(k,testo):await k.p.locator(".indizio").fill(testo);await k.tocca("Invia")
    for k in (y,x,w):await vede(k,"cane pastore")
    for brutto,motivo in (("due parole","Una parola sola"),("Càne","Non si può scrivere"),("","Scrivi un indizio")):await scrive(y,brutto);await vede(y,motivo)
    await scrive(y,"Papà");await vede(y,"Indizio inviato");await y.tocca("Correggi");await y.p.locator(".indizio").wait_for();assert await y.p.locator(".indizio").input_value()=="Papà"
    await scrive(y,"Pecóra");await scrive(x,"pecora")
    # chi sta scrivendo non viene interrotto quando arrivano gli altri
    await w.p.locator(".indizio").fill("Abb");await t.p.wait_for_timeout(400);assert await w.p.locator(".indizio").input_value()=="Abb"
    await scrive(w,"Abbaia");await t.fase("confronta");await x.p.locator("button.via").nth(1).wait_for();assert await x.p.locator("button.via").count()==2
    await x.tocca("Abbaia");await y.p.locator("button.via").nth(2).wait_for();await x.tocca("Abbaia");await t.p.wait_for_timeout(300)
    segreti="".join(ricevuti).lower();assert ricevuti and not [s for s in ("cane","pecora","pecóra","abbaia") if s in segreti]
    await y.tocca("Mostra a Zoe");await vede(z,"Abbaia");await t.p.wait_for_timeout(200)
    segreti="".join(ricevuti).lower();assert not [s for s in ("cane","pecora","pecóra") if s in segreti]
    await w.tocca("Giusta");await vede(z,"cane pastore");assert await t.js("S.punti")==1
    # sbagliando si perde anche la carta dopo
    await z.tocca("Prossima carta");await t.fase("scrivi");assert await t.js("[S.carta,S.turno]")==[2,1]
    await t.js("(S.phase='indovina',save(),render())");await z.tocca("Sbagliata");await z.tocca("Prossima carta");await t.fase("scrivi");assert await t.js("[S.carta,S.turno,S.punti]")==[4,2,1]
    # se chi indovina esce la carta passa a un altro
    vecchia=await t.js("S.parola");await x.c.close();x.c=None;await t.tocca("Continua senza Xena");await t.p.wait_for_timeout(200);assert await t.js("S.parola")!=vecchia and await t.js("S.giocatori[S.turno].nome")=="Walter"
    await t.js("(S.carta=13,S.phase='indovina',save(),render())");await w.tocca("Passo");await w.tocca("Vedi il risultato");await vede(z,"1 punto su 13")
    await z.tocca("Un'altra partita");await t.fase("scrivi");assert await t.js("[S.carta,S.punti]")==[1,0]

async def unico_in_tre(t,z,y):
    """In tre, con il principale che gioca: due indizi a testa."""
    stanza=await apri_stanza(t,"Indizio unico");await partecipa(z,stanza,"Zoe");await partecipa(y,stanza,"Yuri");await t.p.locator("#mioNome").fill("Ida")
    await t.tocca("Cominciamo (3 giocatori)");await t.js("(S.turno=1,S.parola='mela',save(),render())");await vede(y,"mela")
    for k,a,b in ((t,"rossa","torta"),(y,"Torta","albero")):
        await k.p.locator(".indizio").nth(0).fill(a);await k.p.locator(".indizio").nth(1).fill(b);await k.tocca("Invia")
    await t.fase("confronta");await t.tocca("Mostra a Zoe");await vede(z,"rossa");assert sorted(await z.p.locator(".word").all_inner_texts())==["albero","rossa"]
    await z.tocca("Passo");await t.fase("esito");assert await t.js("[S.punti,S.prossima]")==[0,2]

async def intruso_telefoni(t,z,y):
    """Il ruolo compare su ogni telefono; il principale gioca anche lui."""
    stanza=await apri_stanza(t,"intruso");await partecipa(z,stanza,"Zoe");await partecipa(y,stanza,"Yuri");await t.p.locator("#mioNome").fill("Ida")
    await t.tocca("Ruoli sui telefoni (3 giocatori)");await t.fase("ruoli");await z.p.locator("#hold").wait_for();await y.p.locator("#hold").wait_for()
    spia,luogo=await t.js("[S.spy,S.place]");visti=[await k.tieni() for k in (t,z,y)]
    assert all(("Sei l'intruso" in v) if i==spia else v==luogo for i,v in enumerate(visti)),visti
    for k in (t,z,y):await k.tocca("Ho visto")
    await t.fase("play");assert re.match(r"[56]:\d\d",await z.testo(".tempo"));await t.js("(S.end=Date.now()+1500,save(),render())");await t.fase("vote")
    await y.tocca("Rivela");await vede(z,"L'intruso era");assert await z.testo(".word")==["Ida","Zoe","Yuri"][spia]
    await z.tocca("Un altro giro");await t.fase("ruoli");assert await t.js("S.place")!=luogo;await t.menu()

async def tv_persone(t,v,z,y,x):
    """La TV segue i giochi a giocatori singoli senza ricevere carte, parole, indizi o ruoli."""
    ricevuti=[];await v.apri(URL+"tv.html",ascolta=ricevuti,schermo=(1280,720));codice=await v.testo("#codice")
    async def tv_vede(testo):await v.p.locator("main").get_by_text(testo).first.wait_for()
    async def segreto(*parole):
        await t.p.wait_for_timeout(300);arrivati="".join(ricevuti);assert ricevuti and not [s for s in parole if re.search(r"\b"+re.escape(s)+r"\b",arrivati)]
    stanza=await apri_stanza(t,"Numeri in silenzio");await t.p.locator("#codiceTv").fill(codice);await t.tocca("📺 Collega");await tv_vede("Inquadra per giocare")
    for k,n in ((z,"Zoe"),(y,"Yuri"),(x,"Xena")):await partecipa(k,stanza,n)
    await tv_vede("Xena");await t.tocca("Cominciamo (3 giocatori)");await tv_vede("Concentratevi")
    for k in (z,y,x):await k.tocca("Pronto")
    await t.fase("gioco");await mani(t,[41],[42],[43]);await segreto("41","42","43");await z.tocca("Cala il 41");await v.p.locator(".enorme",has_text="41").wait_for();await segreto("42","43");await t.menu()
    await t.tocca("Indizio unico");await t.tocca("Cominciamo (3 giocatori)");await tv_vede("Gli altri scrivono");await t.js("(S.turno=0,S.parola='mongolfiera',save(),render())")
    for k,a,b in ((y,"cesta","volare"),(x,"aria","Volare")):
        await vede(k,"mongolfiera")
        await k.p.locator(".indizio").nth(0).fill(a);await k.p.locator(".indizio").nth(1).fill(b);await k.tocca("Invia")
    await tv_vede("confrontano");await segreto("mongolfiera","cesta","volare","aria","Volare");await y.tocca("Mostra a Zoe");await tv_vede("cesta");await segreto("mongolfiera","volare","Volare")
    await y.tocca("Giusta");await tv_vede("mongolfiera");await t.menu()
    await t.tocca("intruso");await t.tocca("Ruoli sui telefoni");await tv_vede("ruolo sul suo telefono");luogo=await t.js("S.place");assert f'"{luogo}"' not in "".join(ricevuti) and "spia" not in "".join(ricevuti)
    for k in (z,y,x):await k.tocca("Ho visto")
    await v.p.locator(".tempo").wait_for();await z.tocca("Votiamo adesso");await y.tocca("Rivela");await tv_vede("L'intruso era")

async def guida(t,z):
    """Istruzioni per ogni gioco, dal menu e a partita in corso, senza interromperla."""
    await t.apri();await t.p.locator("#aiuto").click();f=t.p.locator("#foglio");nomi=await t.p.evaluate("async()=>(await import('/js/dati.js')).GAMES.map(g=>g[2])");assert len(nomi)==8
    for n in nomi:
        await f.get_by_role("button",name=n).click();await f.locator("h2",has_text=n).wait_for();testo=await f.inner_text()
        assert "Cosa serve" in testo and "Scopo" in testo and await f.locator("li").count()>=3 and "undefined" not in testo;await f.get_by_role("button",name="Tutte le istruzioni").click()
    await f.get_by_role("button",name="Chiudi").click();await f.wait_for(state="detached")
    stanza=await apri_stanza(t);await entra(z,stanza,"Zoe","Squadra 1");await t.tocca("Inizia");await z.tocca("Descrivo io");await z.tocca("Via!");await z.p.locator(".tcard").wait_for()
    for k in (t,z):
        await k.p.locator("#aiuto").click();await k.p.locator("#foglio h2",has_text="Parole vietate").wait_for()
    # su uno schermo basso il "?" non copre il pulsante con il nome
    await z.p.set_viewport_size({"width":360,"height":480});a,s=[await z.p.locator(x).bounding_box() for x in ("#aiuto","#squadra")];assert a["y"]+a["height"]<=s["y"],(a,s)
    prima=await t.js("S.card");await t.p.keyboard.press("Escape");await t.p.locator("#foglio").wait_for(state="detached")
    # il foglio resta aperto anche se la partita va avanti
    await t.scade();await t.fase("tend");assert await t.js("S.card")==prima and await z.p.locator("#foglio").count()==1

async def versione(t,z,v):
    """Il numero di versione si legge ovunque; un telefono rimasto indietro lo dice."""
    n=re.search(r'"(\d+)"',(docs/"js/versione.js").read_text(encoding="utf-8"))[1]
    stanza=await apri_stanza(t);assert await t.testo("#versione")=="Versione "+n
    await v.apri(URL+"tv.html",schermo=(1280,720));assert await v.testo("#versione")=="Versione "+n
    await entra(z,stanza,"Zoe","Squadra 1");assert await z.testo("#versione")=="Versione "+n and await z.testo("#st")==""
    await z.p.route("**/js/versione.js",lambda r:r.fulfill(content_type="text/javascript",body='export const VERSIONE="1";'));await z.p.reload()
    avviso=z.p.get_by_text(f"ha la versione 1, il principale la {n}");await avviso.wait_for()
    await t.tocca("Tutti i giochi");await avviso.wait_for();await t.tocca("Numeri in silenzio");await z.p.get_by_text("Ci sei!").wait_for();assert await avviso.count()==1

async def risposta_persa(t,z):
    """Se la risposta del principale va persa, il telefono la richiede da solo."""
    stanza=await apri_stanza(t,"Numeri in silenzio");await z.apri();perse=[]
    async def filtro(ws):
        s=ws.connect_to_server()
        def arriva(m):
            if b"/p/" in (m if isinstance(m,bytes) else m.encode()) and not perse:perse.append(1)
            else:ws.send(m)
        s.on_message(arriva)
    await z.p.route_web_socket(re.compile("8888"),filtro);await z.p.goto(URL+"gioca.html#"+stanza)
    await z.p.locator("#nome").fill("Zoe");await z.tocca("Entra");await t.p.locator("#giocatori li",has_text="Zoe").wait_for();assert perse

async def personaggi(t,v,z):
    """Ogni squadra sceglie un personaggio, diverso dagli altri, che si vede ovunque e lancia il dado."""
    stanza=await apri_stanza(t,"Disegno");scelta=lambda i:t.p.get_by_role("button",name=f"Personaggio della squadra {i}")
    quale=lambda i:scelta(i).locator("svg").get_attribute("aria-label");visti=set()
    for _ in range(8):visti.add(await quale(1));assert await quale(1)!=await quale(2);await scelta(1).click()
    assert len(visti)==7  # otto meno quello della squadra 2
    while await quale(1)!="Papera":await scelta(1).click()
    await t.p.locator("#team1").fill("Blu");await scelta(2).click();assert await t.p.locator("#team1").input_value()=="Blu"
    altro=await quale(2);await t.p.reload();await t.tocca("Disegno");assert await quale(1)=="Papera" and await quale(2)==altro
    await v.apri(URL+"tv.html",schermo=(1280,720));await t.tocca("Telefoni:");await t.p.locator("#codiceTv").fill(await v.testo("#codice"));await t.tocca("📺 Collega");await t.p.get_by_text("TV collegata").wait_for()
    await z.apri(URL+"gioca.html#"+stanza);await z.p.locator("#nome").fill("Zoe");await z.p.locator("button svg[aria-label=Papera]").wait_for();await z.tocca("Squadra 1");await z.p.locator("#squadra svg[aria-label=Papera]").wait_for()
    await t.tocca("Inizia")
    for k in (t,v):await k.p.locator(".pawn svg[aria-label=Papera]").wait_for(state="attached")
    # con il 6 esulta, e chi era già sulla casella si spaventa: su telefono e TV
    await t.js('(Object.assign(S,{turn:0,phase:"roll",sorprese:[]}),S.teams[1].pos=6,save(),render())');await t.p.locator(".lanciatore svg[aria-label=Papera]").wait_for()
    await v.p.get_by_text("tira il dado").first.wait_for()
    for k in (t,v):await k.p.evaluate("window.viste=new Set();new MutationObserver(l=>l.forEach(x=>{const e=x.target,s=e.querySelector('svg');viste.add(e.className+' '+(s?s.getAttribute('aria-label'):''))})).observe(document.body,{subtree:true,attributes:true,attributeFilter:['class']})")
    inizio=time.time()
    # il primo numero a caso dopo il tocco è quello del dado
    await t.p.evaluate("()=>{const r=Math.random;Math.random=()=>{Math.random=r;return .99};[...document.querySelectorAll('#panel button')].find(b=>b.textContent==='Tira il dado').click()}")
    await t.p.locator("#reset:enabled").wait_for();assert time.time()-inizio<6 and await t.js("S.teams[0].pos")==6;await v.p.locator("#scena").wait_for(state="hidden")
    for k in (t,v):viste=await k.p.evaluate("[...viste]");assert all(any(re.fullmatch(x,y) for y in viste) for x in ("scene lancia Papera","scene lancia parte Papera","pawn mossa esulta Papera",f"pawn spavento {altro}")),viste
    # partita salvata prima dei personaggi
    await t.js('(S.teams.forEach(x=>delete x.av),save())');await t.p.reload();await t.p.locator(".pawn svg[aria-label=Polpo]").wait_for(state="attached")
    await t.js('(Object.assign(S,{turn:1,phase:"end"}),save(),render())')
    for k in (t,v):await k.p.locator(".campione svg[aria-label=Gallina]").wait_for()

# caselle su cui si trovano le pedine, come si vedono sullo schermo
PEDINE="""()=>{const q=[...document.querySelectorAll('.sq')].map(x=>x.getBoundingClientRect());return [...document.querySelectorAll('.pawn')].map(p=>{const r=p.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2;return q.findIndex(c=>x>=c.x-9&&x<=c.right+9&&y>=c.y-9&&y<=c.bottom+9)})}"""

async def arriva(t,v,caso,prima,titolo,dopo,trovata=""):
    """Squadra 1 tira 2 da prima[0]; caso sceglie la sorpresa."""
    await t.js(f'(Object.assign(S,{{turn:0,phase:"roll",trovata:"{trovata}",sorprese:[{prima[0]+2}]}}),S.teams.forEach((x,i)=>x.pos={prima}[i]),save(),render())')
    await v.p.get_by_text("tira il dado").first.wait_for()
    await t.p.evaluate("x=>{const r=Math.random,l=[.2,x];Math.random=()=>{const n=l.shift();if(!l.length)Math.random=r;return n};[...document.querySelectorAll('#panel button')].find(b=>b.textContent==='Tira il dado').click()}",caso)
    for k in (t,v):await k.p.locator(".annuncio b",has_text=titolo).wait_for()
    assert await t.js("S.teams.map(x=>x.pos)")==dopo  # salvata subito
    await t.p.locator("#reset:enabled").wait_for();await v.p.locator("#scena").wait_for(state="hidden");await t.p.wait_for_timeout(500)
    for k in (t,v):visto=await k.p.evaluate(PEDINE);assert visto==dopo and await k.p.locator(".annuncio,.pawn.mossa,.pawn.razzo").count()==0,(titolo,visto,dopo)

async def sorprese(t,v,z):
    """Ogni sorpresa porta le pedine dove dice, uguale su principale e TV."""
    buone=lambda l:len(l)==7 and min(l)>=4 and max(l)<=26 and all(b-a>1 for a,b in zip(l,l[1:]))
    await v.apri(URL+"tv.html",schermo=(1280,720));stanza=await apri_stanza(t,"Disegno");await t.p.locator("#codiceTv").fill(await v.testo("#codice"));await t.tocca("📺 Collega")
    await t.p.get_by_text("TV collegata").wait_for();await entra(z,stanza,"Zoe","Squadra 1")
    # si possono togliere, e la scelta resta per la volta dopo
    await t.tocca("Caselle a sorpresa: sì");await t.p.reload();await t.tocca("Disegno");await t.p.get_by_role("button",name="Caselle a sorpresa: no").wait_for()
    await t.tocca("Inizia");assert await t.js("S.sorprese")==[] and await t.p.locator(".sq.sorp").count()==0
    await t.menu();await t.tocca("Disegno");await t.tocca("Caselle a sorpresa: no");await t.tocca("Inizia");scelte=await t.js("S.sorprese");assert buone(scelte),scelte
    await v.p.locator(".sq.sorp").first.wait_for()
    for k in (t,v):assert await k.p.evaluate("[...document.querySelectorAll('.sq')].flatMap((x,i)=>x.classList.contains('sorp')?[i]:[])")==scelte
    assert all(buone(l) for l in await t.p.evaluate("async()=>{const m=await import('/js/giochi/disegno.js');return Array.from({length:300},m.caselleSorpresa)}"))
    await arriva(t,v,0,[2,10],"Scivolo!",[1,10]);assert not await t.js("S.sfida")
    await arriva(t,v,.3,[24,10],"Molla!",[29,10])
    await arriva(t,v,.8,[2,10],"Scambio!",[10,4])

async def sfida(t,v,z):
    """La sfida si vede ovunque e dura un turno; le sorprese non si ripetono e lo scambio cerca qualcuno con cui farlo."""
    await v.apri(URL+"tv.html",schermo=(1280,720));stanza=await apri_stanza(t,"Mimo");await t.p.locator("#codiceTv").fill(await v.testo("#codice"));await t.tocca("📺 Collega")
    await t.p.get_by_text("TV collegata").wait_for();await entra(z,stanza,"Zoe","Squadra 1");await t.tocca("Inizia")
    # nessuno con cui scambiarsi: l'altra squadra è sulla stessa casella o all'arrivo
    for altra in (4,29):await arriva(t,v,.99,[2,altra],"Sfida!",[4,altra])
    # mai due volte di fila la stessa
    await arriva(t,v,0,[2,10],"Molla!",[7,10],"scivolo")
    await arriva(t,v,.55,[2,10],"Sfida!",[4,10]);testo=await t.js("S.sfida");assert testo and testo in await t.testo("#panel .sfida")
    for k in (z,v):await k.p.locator(".sfida",has_text=testo).wait_for()
    await t.p.reload();assert testo in await t.testo("#panel .sfida")
    await t.js('(S.phase="judge",S.early=false,save(),render())');await t.tocca("Non indovinata")
    for k in (t,z,v):await k.p.locator(".sfida").wait_for(state="detached")

async def reazioni(t,z,y,v):
    """Le reazioni volano sulla TV, senza TV sul principale; chi gioca non le ha, e in Numeri nemmeno chi aspetta."""
    stanza=await apri_stanza(t);await entra(z,stanza,"Zoe","Squadra 1");await entra(y,stanza,"Yuri","Squadra 2");await t.tocca("Inizia")
    voli="window.voli=[];new MutationObserver(l=>l.forEach(x=>x.addedNodes.forEach(n=>{if(n.classList&&n.classList.contains('vola'))voli.push([n.classList.contains('lancio'),(n.querySelector('.av')||n).getAttribute('aria-label')])}))).observe(document.body,{subtree:true,childList:true})"
    await t.p.evaluate(voli);await vede(y,"Prepara il BUZZ");await y.tocca("Pomodoro")
    await t.p.wait_for_function("voli.length===1");assert await t.p.evaluate("voli")==[[True,await t.p.evaluate("async()=>{const {S}=await import('/js/stato.js');return (await import('/js/avatar.js')).AVATAR[S.teams[1].av][0]}")]]
    # tocchi a raffica: ne parte uno; il volo finisce da solo
    await y.p.wait_for_timeout(700);await y.p.evaluate("()=>{for(let i=0;i<10;i++)document.querySelector('[aria-label=Cuore]').click()}");await t.p.wait_for_function("voli.length===2");await t.p.wait_for_timeout(400)
    assert await t.p.evaluate("voli.length")==2 and await t.js("S.teams[1].c.tifo")==2;await t.p.locator("#cielo .vola").first.wait_for(state="detached")
    assert await t.p.evaluate("async()=>{const {accetta:a}=await import('/js/reazioni.js');return [a(null),a({id:'x',k:9}),a({id:'x',k:'length'}),a({id:'x',k:-1}),a({k:0}),a({id:'x',k:0}),a({id:'x',k:1}),a({id:'y',k:1})]}")==[False]*5+[True,False,True]
    # con la TV il principale conta soltanto
    await v.apri(URL+"tv.html",schermo=(1280,720));await v.p.evaluate(voli);await t.tocca("Telefoni:");await t.p.locator("#codiceTv").fill(await v.testo("#codice"));await t.tocca("📺 Collega");await t.p.get_by_text("TV collegata").wait_for()
    await v.p.locator("#audio").click();await v.p.get_by_text("Tocca a").first.wait_for();await y.tocca("Applausi");await v.p.wait_for_function("voli.length===1");await t.p.wait_for_timeout(300);assert await t.p.evaluate("voli.length")==2 and await t.js("S.teams[1].c.tifo")==3
    # chi descrive e chi controlla no, chi indovina sì
    await z.tocca("Descrivo io");await z.tocca("Via!")
    for k in (z,y):await k.p.locator(".tcard").wait_for();assert await k.p.locator(".reazioni").count()==0
    await t.menu();await t.tocca("Numeri in silenzio");await z.p.locator(".reazioni").wait_for();await t.tocca("Cominciamo (2 giocatori)")
    for k in (z,y):await k.tocca("Pronto")
    await t.fase("gioco");await z.p.get_by_text("Le tue carte").wait_for();assert await z.p.locator(".reazioni").count()==0
    await t.js('(S.phase="perso",save(),render())');await z.tocca("Sonno");await v.p.wait_for_function("voli.length===2");assert (await v.p.evaluate("voli[1]"))==[False,None]

async def premi(t,z,y,v):
    """A fine partita ogni squadra ha almeno un premio, lo stesso su tutti gli schermi."""
    stanza=await apri_stanza(t);await entra(z,stanza,"Zoe","Squadra 1");await entra(y,stanza,"<b>Yuri","Squadra 2");await t.tocca("Inizia")
    await v.apri(URL+"tv.html",schermo=(1280,720));await t.tocca("Telefoni:");await t.p.locator("#codiceTv").fill(await v.testo("#codice"));await t.tocca("📺 Collega");await t.p.get_by_text("TV collegata").wait_for()
    await z.tocca("Descrivo io");await z.tocca("Via!");await y.p.locator("#b").click();await t.p.wait_for_timeout(300);assert await t.js("[S.teams[0].c.buzz,Object.values(S.dita)[0].n]")==[1,1]
    # il BUZZ annullato non conta per i premi
    await z.tocca("Contesta");await t.tocca("Annulla il punto");await t.fase("tplay");assert await t.js("[S.teams[0].c.buzz,Object.values(S.dita)[0].n,S.teams[0].c.contese]")==[0,0,1]
    await y.p.locator("#b.fermo").wait_for();await y.p.locator("#b:not(.fermo)").wait_for();await y.p.wait_for_timeout(500);await y.p.locator("#b").click();await t.p.wait_for_timeout(1300)
    for _ in range(2):await z.tocca("Indovinata");await z.p.wait_for_timeout(1700)
    await z.tocca("Passa");await t.p.wait_for_timeout(300);await t.scade();await t.fase("tend");await t.js("(S.turn=1,S.teams[0].score=23,S.delta=2,save())");await t.tocca("Avanti");await t.fase("tover")
    avuti=await t.p.locator(".premi b").all_inner_texts();assert avuti[1]=="Dito più veloce del BUZZ" and len(avuti)==4 and "<b>Yuri, 1 BUZZ" in await t.testo(".premi li:nth-child(2)"),avuti
    await v.p.locator(".premi").wait_for();assert await v.p.locator(".premi b").all_inner_texts()==avuti
    await vede(y,"Dito più veloce");await vede(z,avuti[0]);assert "Dito" not in await z.testo("#panel")
    # Disegno: la parola indovinata più in fretta, dal gioco vero
    await t.menu();await t.tocca("Disegno");await t.tocca("Inizia");await t.js("(S.sorprese=[])");await t.tocca("Continua senza telefoni");await t.tocca("Via!");parola=await t.js("S.word");await t.js("S.end-=9500");await t.tocca("Indovinata!");await t.tocca("Squadra 2")
    assert await t.js("S.teams[1].c.parola")==parola and 9000<await t.js("S.teams[1].c.rapida")<13000
    await t.js('(S.phase="end",save(),render())');testo=await t.testo(".premi li:nth-child(2)");assert "Più veloci della luce" in testo and f"«{parola}» in 1" in testo,testo
    # ogni combinazione di conteggi: almeno un premio a testa, al massimo quattro, mai due uguali
    brutti=await t.p.evaluate("""async()=>{const s=await import('/js/stato.js'),{premi}=await import('/js/premi.js'),r=n=>Math.random()*n|0,brutti=[];
      for(let g=0;g<3000;g++){const n=2+r(3),teams=Array.from({length:n},()=>r(4)?{c:{tifo:r(5),raffica:r(4),contese:r(3),passa:r(3),buzz:r(3),sorprese:r(3),persi:r(3),tiri:r(4),somma:r(20),...(r(2)?{rapida:1+r(60000),parola:'x'}:{})}}:{});
        s.setS({mode:'DMT'[r(3)],teams,dita:{a:{nome:'A',sq:r(4),n:r(3)},b:{nome:'B',sq:r(4),n:r(3)}}});const p=premi(),veri=p.filter(x=>x.titolo!=='Premio simpatia').map(x=>x.titolo);
        if(p.length<n||p.length>4||teams.some((_,i)=>!p.some(x=>x.i===i))||new Set(veri).size!==veri.length||p.some(x=>/undefined|NaN|Infinity/.test(x.titolo+x.testo)||x.i>=n))brutti.push(JSON.stringify([s.S,p]))}
      s.setS({mode:'D',teams:[{},{}]});if(premi().some(x=>x.titolo!=='Premio simpatia'))brutti.push('vuota');return brutti.slice(0,2)}""");assert not brutti,brutti

async def elenchi(t,v):
    """Parole e carte ben scritte e senza doppioni; la TV non le scarica nemmeno."""
    chieste=[];await t.apri()
    male=await t.p.evaluate("""async()=>{const {W,CARDS,PLACES,SYL}=await import('/js/parole.js'),n=s=>s.toLowerCase().normalize('NFD').replace(/[\\u0300-\\u036f]/g,''),
      doppi=l=>{const v=new Set();return l.filter(x=>{const y=n(x);if(v.has(y))return true;v.add(y)})},tutte=Object.values(W).flat(),male=[];
      if(tutte.length<2500||CARDS.length<1000||PLACES.length<100||SYL.length<90)male.push(['pochi',tutte.length,CARDS.length]);
      for(const l of [tutte,CARDS.map(c=>c[0]),PLACES,SYL]){male.push(...doppi(l));male.push(...l.filter(x=>x!==x.trim()||!x||x.length>36||/[<>&:]/.test(x)))}
      for(const c of CARDS)if(c.length!==6||doppi(c).length||c.some(x=>!x||x!==x.trim()||x.length>26))male.push(c.join('|'));return male}""")
    assert not male,male
    await v.apri("about:blank");v.p.on("request",lambda r:chieste.append(r.url));await v.p.goto(URL+"tv.html");await v.p.locator("#codice").wait_for();await v.p.wait_for_timeout(300)
    assert any("dati.js" in u for u in chieste) and not any("parole.js" in u for u in chieste)

async def mazzo(t):
    """Niente ripetizioni in partita, né in quelle dopo, né dopo una ricarica; finito il mazzo tornano le più vecchie."""
    await t.apri();await t.tocca("Parole vietate");await t.tocca("Inizia");await t.tocca("Via!");viste=[await t.testo(".tcard h2")]
    for _ in range(25):await t.tocca("Passa");viste.append(await t.testo(".tcard h2"))
    await t.menu();await t.p.reload();await t.tocca("Parole vietate");await t.tocca("Inizia");await t.tocca("Via!");viste.append(await t.testo(".tcard h2"))
    for _ in range(25):await t.tocca("Passa");viste.append(await t.testo(".tcard h2"))
    assert len(set(viste))==52,viste
    await t.menu();await t.tocca("Disegno");await t.tocca("Inizia");parole=[await t.js("S.word")]
    for _ in range(40):await t.tocca("Cambia parola");parole.append(await t.js("S.word"))
    assert len(set(parole))==41
    r=await t.p.evaluate("""async()=>{const {pesca}=await import('/js/mazzo.js'),l=['a','b','c','d','e','f'],p=Array.from({length:6},()=>pesca('prova',l)),q=Array.from({length:3},()=>pesca('prova',l)),
      {CARDS}=await import('/js/parole.js'),T=CARDS.map(c=>c[0]),tutte=new Set();localStorage.removeItem('scarUscite');for(let i=0;i<T.length-52;i++)tutte.add(pesca('carte',T));
      return [new Set(p).size,q.slice().sort().join()===p.slice(0,3).sort().join(),tutte.size===T.length-52,[pesca('uno',['x']),pesca('uno',['x'])].join()]}""")
    assert r==[6,True,True,"x,x"],r

async def ingrandisci(t,z,y):
    """La carta a tutto schermo tiene in vista tempo e pulsanti, sul principale e sui telefoni; Passa si vede sempre."""
    dentro="s=>{const e=[...document.querySelectorAll('#panel button,.tavolo button,.tcard')].filter(x=>x.matches(s)||x.textContent===s)[0].getBoundingClientRect();return e.height>40&&e.top>=0&&e.bottom<=innerHeight+1&&e.left>=0&&e.right<=innerWidth}"
    stanza=await apri_stanza(t);await entra(z,stanza,"Zoe","Squadra 1");await entra(y,stanza,"Yuri","Squadra 2");await t.tocca("Inizia");await z.tocca("Descrivo io");await z.tocca("Via!")
    await z.p.locator(".tcard").wait_for();prima=await z.p.locator(".tcard li").first.evaluate("e=>parseFloat(getComputedStyle(e).fontSize)")
    for larga,alta in ((390,844),(360,600),(320,520)):
        for k in (z,y):await k.p.set_viewport_size({"width":larga,"height":alta})
        if larga==390:
            for k in (z,y):await k.tocca("Ingrandisci")
        for k,b in ((z,"Passa"),(z,"#ok"),(z,".tcard"),(z,".lente"),(y,"#b"),(y,".tcard")):assert await k.p.evaluate(dentro,b),(larga,b)
        assert await z.p.evaluate("document.documentElement.scrollWidth<=innerWidth&&[...document.querySelectorAll('.tcard li,.tcard h2')].every(e=>e.scrollWidth<=e.clientWidth+1)")
    assert await z.p.locator(".tcard li").first.evaluate("e=>parseFloat(getComputedStyle(e).fontSize)")>prima*1.3
    # i pulsanti funzionano, la scelta resta per la carta dopo e dopo una ricarica, poi si torna indietro
    c=await carta(z);await z.tocca("Passa");await z.p.wait_for_function("c=>document.querySelector('.tcard h2').textContent!==c",arg=c);assert await z.p.evaluate(dentro,"Passa")
    await z.p.reload();await z.p.locator(".tcard").wait_for();await z.p.get_by_role("button",name="Riduci").click();assert not await z.p.evaluate("document.documentElement.classList.contains('grande')")
    await y.p.locator("#b:not(.fermo)").wait_for();await y.p.locator("#b").click();await t.p.wait_for_timeout(300);assert await t.js("S.teams[0].score")==-1
    # telefono solo, piccolo: Passa in vista anche senza ingrandire
    await t.menu()
    await z.c.close();await y.c.close();await t.p.wait_for_timeout(300);await t.tocca("Parole vietate");await t.tocca("Inizia");await t.p.set_viewport_size({"width":390,"height":700});await t.tocca("Via!");await t.p.locator(".tcard").wait_for()
    await t.tocca("Ingrandisci");assert await t.p.evaluate(dentro,"Passa") and await t.p.evaluate(dentro,"button.buzz");await t.tocca("Riduci");assert await t.p.evaluate(dentro,"Passa");await t.tocca("Ingrandisci");await t.tocca("Passa");await t.tocca("Riduci")

async def pulsanti_in_vista(t,z):
    """Con ogni carta, anche dal titolo lungo, sugli schermi piccoli i pulsanti del turno stanno tutti dentro."""
    # restituisce la carta peggiore e di quanti pixel esce il pulsante più basso, ombra compresa
    misura="""async quanti=>{const {CARDS}=await import('/js/parole.js'),h=document.querySelector('.tcard h2'),l=[...document.querySelectorAll('.tcard li')],b=[...document.querySelectorAll('.tavolo button:not(.lente)')].slice(0,quanti);let r=[-9999,''];
      for(const c of CARDS){h.textContent=c[0];l.forEach((x,i)=>x.textContent=c[i+1]);const f=Math.max(...b.map(x=>x.getBoundingClientRect().bottom+5))-innerHeight;if(f>r[0])r=[f,c[0]]}return [...r,b.length]}"""
    async def prova(k,quanti,misure):
        for larga,alta in misure:
            await k.p.set_viewport_size({"width":larga,"height":alta});fuori,carta,n=await k.p.evaluate(misura,quanti);assert fuori<=0 and n==quanti,(larga,alta,fuori,carta,n)
    stanza=await apri_stanza(t,squadre=4);await entra(z,stanza,"Zoe","Squadra 1");await t.tocca("Inizia");await z.tocca("Descrivo io");await z.tocca("Via!");await z.p.locator(".tcard").wait_for()
    await prova(z,2,((390,844),(360,640),(360,560),(320,520)))
    # telefono solo, con quattro squadre e il pulsante per contestare: BUZZ, Indovinata, Passa, Contesta
    await z.c.close();await t.menu();await t.tocca("Parole vietate");await t.p.get_by_role("button",name="4",exact=True).click();await t.tocca("Inizia");await t.tocca("Via!");await t.js("(S.end=Date.now()+600000)")
    await t.tocca("Indovinata");await t.p.get_by_text("Contesta").wait_for();await prova(t,4,((390,844),(390,761),(390,760),(390,700),(360,640),(360,560)));await prova(t,3,((320,520),)) # sul più piccolo si può dover scorrere per contestare
    await t.p.set_viewport_size({"width":360,"height":560});assert not await t.p.locator("h1").is_visible()
    await t.tocca("Contesta");await t.fase("tstop");b=await t.p.get_by_role("button",name="Annulla il punto").bounding_box();assert b["y"]+b["height"]<=560,b
    # fuori dal turno il titolo e le istruzioni tornano
    await t.tocca("Il punto resta");await t.scade();await t.fase("tend");await t.p.locator("h1").wait_for();assert await t.p.locator("#aiuto").is_visible()
    # chi era sceso per toccare «Via!» ricomincia dall'alto
    await t.tocca("Avanti");await t.p.locator("#reset:enabled").wait_for();await t.p.evaluate("scrollTo(0,9999)");assert await t.p.evaluate("scrollY")>50
    await t.tocca("Via!");await t.p.locator(".tcard").wait_for();assert await t.p.evaluate("scrollY")==0

async def dizionario(t):
    """L'elenco di Intreccio è ben fatto e le soluzioni sono quelle che si trovano provando le parole una a una."""
    testo=(docs/"dizionario.txt").read_text(encoding="ascii");parole=[];w=""
    for n,resto in re.findall(r"([0-<])([a-z]*)",testo):w=w[:ord(n)-48]+resto;parole.append(w)
    assert len(testo)==len(parole)+sum(len(x) for _,x in re.findall(r"([0-<])([a-z]*)",testo)) and parole==sorted(set(parole)) and len(parole)>450000
    assert all(3<=len(w)<=12 for w in parole);tutte=set(parole)
    assert not {"zebra","capra","capre","giraffa","zenzero","lavabo","pioppo","mangiarlo","citta","perche","gatti","quadro","aloe","boot","nerd","miao","dovunque","arrendersi","frattaglie"}-tutte and not {"roma","btp","the","and","sartee","aahhh","ahhh"}&tutte
    aggiunte={w for r in (root/"strumenti/aggiunte.txt").read_text(encoding="utf-8").splitlines() if not r.startswith("#") for w in r.split()};assert aggiunte<=tutte,aggiunte-tutte
    licenza=(docs/"dizionario-licenza.txt").read_text(encoding="utf-8");assert "Zanchetta" in licenza and "Wikizionario" in licenza and "by-sa/4.0" in licenza
    await t.apri()
    r=await t.p.evaluate("""async()=>{const D=await import('/js/dizionario.js'),G=await import('/js/griglia.js');await D.carica();const fissa='qu a d r o i e o s t n a l p m e'.split(' ');
      const n=D.nuovaGriglia(),[a,b]=D.risolvi([fissa,n.g]);return{fissa,a,g:n.g,sol:n.sol,b,facili:n.sol.filter(w=>D.comuni().has(w)).length,strada:G.percorso(fissa,'quadro'),
       punti:['abc','abcd','abcde','abcdef','abcdefg','abcdefgh','abcdefghi'].map(G.punti),codici:n.sol.every(G.decifra(n.g,G.cifraTutte(n.g,n.sol))),falsi:n.sol.filter(w=>G.decifra(n.g,G.cifraTutte(n.g,n.sol))(w+'x')).length}}""")
    assert r["strada"]==[0,1,2,3,7] and r["punti"]==[1,2,4,6,9,12,12] and r["codici"] and r["falsi"]==0
    def trova(g):
        def v(w,i,k,c):
            if not w.startswith(g[i],k):return False
            k+=len(g[i]);return k==len(w) or any(j not in c and abs(j//4-i//4)<2 and abs(j%4-i%4)<2 and v(w,j,k,c|{j}) for j in range(16))
        lettere=set("".join(g));return [w for w in parole if set(w)<=lettere and any(v(w,i,0,{i}) for i in range(16))]
    assert r["a"]==trova(r["fissa"]) and "quadro" in r["a"] and r["sol"]==r["b"]==trova(r["g"]) and 90<=len(r["sol"])<=250 and r["facili"]>=8

GRIGLIA="s t r a e a c n l i o d p m e qu".split()
async def fissa(t,sol="strada acni sete tacere cari cario strane casa reti lite mite sei tali trio"):
    """Mette nella manche appena cominciata una griglia nota."""
    await t.js(f"(Object.assign(S,{{g:{GRIGLIA},sol:{sol.split()}}}),save(),render())")
async def striscia(k,caselle,passi=5,errore=0):
    """Trascina il dito sulle caselle, con tocchi veri."""
    r=await k.p.locator(".griglia").bounding_box();q=r["width"]/4;c=await k.p.context.new_cdp_session(k.p)
    xy=[(r["x"]+(i%4+.5+errore*(1 if n%2 else -1))*q,r["y"]+(i//4+.5+errore*(1 if n%3 else -1))*q) for n,i in enumerate(caselle)]
    async def tocco(tipo,*p):await c.send("Input.dispatchTouchEvent",{"type":tipo,"touchPoints":[{"x":x,"y":y} for x,y in p]})
    await tocco("touchStart",xy[0])
    for a,b in zip(xy,xy[1:]):
        for n in range(1,passi+1):await tocco("touchMove",(a[0]+(b[0]-a[0])*n/passi,a[1]+(b[1]-a[1])*n/passi))
    await tocco("touchEnd");await c.detach()

async def swipe(t):
    """Sulla griglia: diagonali, dito veloce, ritorno, tocchi singoli, uscita dai bordi, due dita; lo schermo resta fermo."""
    await t.apri();r=await t.p.evaluate("""async g=>{const {giocaGriglia}=await import('/js/griglia.js');window.fatte=[];const v=giocaGriglia(g,{cambia(){},fatta:w=>fatte.push(w)});document.getElementById('panel').replaceChildren(v.nodo);window.ferma=v.ferma}""",GRIGLIA)
    async def fatta(caselle,parola,**x):
        await striscia(t,caselle,**x);f=await t.p.evaluate("fatte.splice(0)");assert f==[parola],(f,parola,x)
    await fatta([0,1,2,3],"stra");await fatta([0,5,10,15],"saoqu");await fatta([3,6,9,12],"acip",passi=2)
    for e in (.12,.2):await fatta([0,5,2,7,10,13,8],"sarnoml",errore=e)
    await fatta([0,5,10,15],"saoqu",passi=1) # un punto solo per lettera
    await fatta([0,1,2,1,5],"sta") # si torna sulla penultima: l'ultima si toglie
    await fatta([0,1,0],"s");await fatta([0,1,5,4,0,1],"stae") # una casella già usata non si ripete
    b=await t.p.locator(".griglia").bounding_box();q=b["width"]/4
    # esce dalla griglia e rientra
    m=t.p.mouse;await m.move(b["x"]+q/2,b["y"]+q/2);await m.down();await m.move(b["x"]+q*1.5,b["y"]+q/2);await m.move(b["x"]+q*1.5,b["y"]-40);await m.move(b["x"]+q*2.5,b["y"]-40);await m.move(b["x"]+q*2.5,b["y"]+q/2);await m.up()
    assert await t.p.evaluate("fatte.splice(0)")==["str"]
    async def tocca(*c):
        for i in c:await m.click(b["x"]+(i%4+.5)*q,b["y"]+(i//4+.5)*q)
    await tocca(0,1,5,5);assert await t.p.evaluate("fatte.splice(0)")==["sta"]
    await tocca(0,1,15);assert await t.p.locator(".lettera.su").all_inner_texts()==["Qu"];await tocca(15);assert await t.p.evaluate("fatte.splice(0)")==["qu"]
    # un secondo dito non disturba il primo
    c=await t.p.context.new_cdp_session(t.p);p=lambda i,n:{"x":b["x"]+(i%4+.5)*q,"y":b["y"]+(i//4+.5)*q,"id":n}
    for tipo,dita in (("touchStart",[p(0,1)]),("touchMove",[p(1,1)]),("touchStart",[p(1,1),p(12,2)]),("touchMove",[p(1,1),p(13,2)]),("touchMove",[p(2,1),p(13,2)]),("touchEnd",[p(13,2)]),("touchEnd",[])):await c.send("Input.dispatchTouchEvent",{"type":tipo,"touchPoints":dita})
    assert await t.p.evaluate("fatte.splice(0)")==["str"];assert await t.p.evaluate("scrollY")==0
    await t.p.evaluate("ferma()");await striscia(t,[0,1,2]);assert await t.p.evaluate("fatte.length")==0

async def intreccio(t,z,y,v):
    """Partita con il principale, due telefoni e la TV: raddoppi, ricarica a metà, parole rifiutate, tre manche."""
    visti=[];await v.apri(URL+"tv.html",schermo=(1280,720),ascolta=visti)
    stanza=await apri_stanza(t,"Intreccio");await t.p.locator("#mioNome").fill("Ida");await t.p.locator("#codiceTv").fill(await v.testo("#codice"));await t.tocca("📺 Collega");await t.p.get_by_text("TV collegata").wait_for()
    await partecipa(z,stanza,"<b>Zoe");await partecipa(y,stanza,"Yuri");await t.p.locator("#giocatori li",has_text="Yuri").wait_for();await t.tocca("Cominciamo (3 giocatori)")
    await t.fase("conto");assert await t.js("[S.g.length,S.sol.length>=90,S.manche,S.mins]")==[16,True,1,2]
    for k in (z,v):await k.p.get_by_text("Pronti?").wait_for()
    sol="strada stra tra cadi";await fissa(t,sol);await t.fase("play");assert await t.js("S.end-Date.now()>118000")
    for k in (t,z,y,v):await k.p.locator(".griglia").wait_for();assert [x.lower() for x in await k.p.locator(".lettera").all_inner_texts()]==GRIGLIA
    # sta tutta nello schermo, anche piccolo, e non troppo vicina ai bordi
    for larga,alta in ((360,640),(360,560),(320,520),(390,844)):
        for k in (t,z):
            await k.p.set_viewport_size({"width":larga,"height":alta});g=await k.p.locator(".griglia").bounding_box()
            assert g["x"]>=24 and g["x"]+g["width"]<=larga-24 and g["y"]>=0 and g["y"]+g["height"]<=alta and g["width"]>=200 and abs(g["width"]-g["height"])<2,(larga,alta,g)
            assert await k.p.evaluate("document.documentElement.scrollWidth<=innerWidth")
    await striscia(z,[0,1,2,3]);await z.p.get_by_text("STRA +2").wait_for();await striscia(z,[1,2,3]);await z.p.get_by_text("TRA +1").wait_for()
    await striscia(z,[1,2,3]);await z.p.get_by_text("TRA già trovata").wait_for();await striscia(z,[3,2,1]);await z.p.get_by_text("ART non c'è").wait_for()
    assert await z.testo(".conti")=="2 parole · 3 punti"
    await v.p.locator(".persone li",has_text="<b>Zoe2 parole").wait_for()
    # chi arriva a metà e chi ricarica non fanno perdere niente, e la griglia sotto il dito non si ridisegna
    await t.p.evaluate("window.nodo=document.querySelector('.griglia')");await z.p.reload();await z.p.locator(".gettoni li").nth(1).wait_for();assert await z.p.locator(".gettoni li").all_inner_texts()==["tra","stra"]
    await striscia(t,[1,2,3]);await t.p.get_by_text("TRA +1").wait_for();await t.p.wait_for_timeout(300);assert await t.p.evaluate("nodo.isConnected")
    # parole inventate o di un'altra manche non contano
    await y.p.evaluate("async x=>{const {collega}=await import('/js/rete.js');const id=JSON.parse(localStorage.scarGiocatore).id;const r=collega(x,['chi'],{messaggio(){},connesso(){r.invia('azione',{id,tipo:'parole',manche:1,parole:['tra','xyz',3,'tra']});r.invia('azione',{id,tipo:'parole',manche:7,parole:['cadi']});r.invia('azione',{id,tipo:'avanti'})}})}",stanza)
    for _ in range(50):
        if await t.js("Object.values(S.trovate).some(x=>x.length===1&&x[0]==='tra')&&Object.keys(S.trovate).length===3"):break
        await t.p.wait_for_timeout(100)
    assert sorted(map(len,(await t.js("Object.values(S.trovate)"))))==[1,1,2]
    assert not any(w in "".join(visti) for w in ("strada","cadi","\"tra\"","stra\"")),"parole mandate alla TV prima della fine"
    await t.js("(S.end=Date.now()+300,render())");await t.fase("esito")
    # il telefono di Yuri non ha trovato niente, e a fine manche vale il suo elenco. STRA l'ha trovata solo Zoe: vale doppio
    assert await t.js("S.righe.map(r=>[r.nome,r.punti,r.totale])")==[["<b>Zoe",5,5],["Ida",1,1],["Yuri",0,0]],await t.js("JSON.stringify(S.righe)")
    # «Vale lo stesso»: la parola rifiutata si accetta dal principale, solo da lì, e si può ripensarci
    await vede(z,"Rifiutate dal dizionario");assert await z.p.locator(".gettoni button").count()==0;assert await t.js("S.scartate[S.giocatori[1].id]")==["art"]
    await z.p.evaluate("async x=>{const {collega}=await import('/js/rete.js');const id=JSON.parse(localStorage.scarGiocatore).id;const r=collega(x,['chi'],{messaggio(){},connesso(){r.invia('azione',{id,tipo:'vale',parola:'art'})}})}",stanza);await t.p.wait_for_timeout(400);assert await t.js("S.righe[0].punti")==5
    await t.p.get_by_role("button",name="art",exact=True).click();assert await t.js("[S.righe[0].punti,S.righe[0].totale,localStorage.scarAmmesse]")==[7,7,'["art"]'];await vede(z,"art 2")
    await t.p.get_by_role("button",name="✅ art").click();assert await t.js("[S.righe[0].totale,localStorage.scarAmmesse]")==[5,"[]"]
    await t.p.get_by_role("button",name="art",exact=True).click();assert await t.js("S.righe[0].totale")==7;await z.p.wait_for_timeout(600)
    await vede(z,"stra 4");assert await z.p.locator(".sola").all_inner_texts()==["stra 4","art 2","✅ art"];await v.p.locator(".persone li",has_text="STRA").wait_for()
    # seconda manche, poi la terza finisce pari: si vince insieme
    await z.tocca("Prossima manche");await t.fase("conto");assert await t.js("[S.manche,S.trovate,S.righe]")==[2,{},None];await t.fase("play")
    await y.p.locator(".griglia").wait_for();assert await y.p.locator(".gettoni li").count()==0
    await y.c.close();await t.p.wait_for_timeout(400);assert await t.p.get_by_text("telefono scollegato").count()==0
    await t.js("(S.end=Date.now()+200,render())");await t.fase("esito",12000);await t.p.get_by_text("telefono scollegato").wait_for();await t.tocca("Continua senza Yuri")
    await t.js("(Object.assign(S.totali,Object.fromEntries(S.giocatori.map(g=>[g.id,10]))),save())");await t.tocca("Prossima manche");await fissa(t,"tra");await t.fase("play");await t.js("(S.end=Date.now()+200,render())");await t.fase("fine")
    await vede(z,"Vincono insieme");await v.p.get_by_text("Vincono insieme").wait_for();await z.tocca("Un'altra partita");await t.fase("conto");assert await t.js("[S.manche,S.giocatori.length]")==[1,2]

async def intreccio_carta(t,v):
    """Un telefono solo: griglia e tempo, poi verifica delle parole contestate. Anche alla TV arriva solo la griglia."""
    visti=[];await v.apri(URL+"tv.html",schermo=(1280,720),ascolta=visti);await apri_stanza(t,"Intreccio");await t.p.locator("#codiceTv").fill(await v.testo("#codice"));await t.tocca("📺 Collega");await t.p.get_by_text("TV collegata").wait_for()
    await t.tocca("Tempo: 2 minuti");await t.tocca("Un telefono solo");await t.fase("play");assert await t.js("[S.mins,S.carta,S.sol.length>=90]")==[3,True,True]
    await fissa(t,"strada tra stra");await v.p.get_by_text("Scrivete le parole su carta").wait_for();assert [x.lower() for x in await v.p.locator(".lettera").all_inner_texts()]==GRIGLIA
    for larga,alta in ((360,560),(320,520),(390,844)):
        await t.p.set_viewport_size({"width":larga,"height":alta});b=await t.p.get_by_role("button",name="Gira le lettere").bounding_box();assert b["y"]+b["height"]<=alta,(larga,alta,b)
    await t.tocca("Gira le lettere");assert await t.js("S.giro")==90;await t.p.reload();await t.p.locator(".griglia").wait_for();assert "90deg" in await t.p.locator(".lettera span").first.get_attribute("style")
    await t.tocca("Fine del tempo");assert await t.js("S.phase")=="play";await t.tocca("Tocca ancora");await t.fase("verifica");await v.p.get_by_text("Leggete le parole").wait_for()
    for scritta,atteso,segnate in (("Stra","✅ STRA vale 2 punti",4),("trà ","✅ TRA vale 1 punto",3),("tarma","❌ TARMA non è sulla griglia",0),("art","❌ ART non è nel dizionario",3),("st","❌ Servono almeno 3 lettere",0),("<i>tra","❌ ITRA non è sulla griglia",0)):
        await t.p.locator("#contestata").fill(scritta);await t.tocca("Verifica");assert await t.testo("#verdetto")==atteso,(scritta,await t.testo("#verdetto"));assert await t.p.locator(".lettera.su").count()==segnate
    assert "strada" not in "".join(visti)
    # parola che esiste ma manca: si accetta, e vale anche nelle griglie dopo; dalla preparazione si può togliere
    await t.p.locator("#contestata").fill("tarma");await t.tocca("Verifica");assert not await t.p.locator("#vale").is_visible()
    await t.p.locator("#contestata").fill("art");await t.tocca("Verifica");await t.tocca("Esiste: vale lo stesso");assert await t.testo("#verdetto")=="✅ ART vale 1 punto" and not await t.p.locator("#vale").is_visible()
    assert await t.p.evaluate("async g=>(await import('/js/dizionario.js')).risolvi([g])[0].includes('art')",GRIGLIA)
    await t.tocca("Nuova griglia");await t.fase("play");assert await t.js("S.g.join()")!=",".join(GRIGLIA);await t.js("(S.end=Date.now()+300,render())");await t.fase("verifica")
    # senza dizionario si resta nella preparazione e si può riprovare; gli altri giochi non ne risentono
    await t.menu();await t.tocca("Intreccio");await t.p.get_by_text("Parole accettate da voi: 1").click();await t.tocca("art ✕");assert await t.p.locator("#ammesse").count()==0 and await t.js("localStorage.scarAmmesse")=="[]";await t.tocca("Tutti i giochi")
    await t.p.route("**/dizionario.txt",lambda r:r.fulfill(status=503));await t.p.reload();await t.tocca("Intreccio");await t.tocca("Un telefono solo");await t.p.get_by_text("Il dizionario non si è caricato").wait_for()
    await t.p.unroute("**/dizionario.txt")
    # dizionario lento: se intanto si torna al menu la partita non parte da sola
    async def lento(r):await asyncio.sleep(.8);await r.continue_()
    await t.p.route("**/dizionario.txt",lento);await t.tocca("Un telefono solo");await t.p.get_by_text("Preparo la griglia").wait_for();await t.tocca("Tutti i giochi");await t.p.wait_for_timeout(1500);assert await t.js("S")==None
    await t.tocca("Intreccio");await t.tocca("Un telefono solo");await t.fase("play");await t.menu()

async def intreccio_in_otto(t,a,b,c,d,e,f,g,h):
    """Otto telefoni che trovano parole di continuo restano nel limite del broker, e i conti tornano."""
    z=(a,b,c,d,e,f,g,h);stanza=await apri_stanza(t,"Intreccio");await asyncio.gather(*(partecipa(k,stanza,"G"+str(i)) for i,k in enumerate(z)))
    await t.tocca("Cominciamo (8 giocatori)");await t.fase("conto");await fissa(t,"stra tra str rac car aci");await t.fase("play");await asyncio.gather(*(k.p.locator(".griglia").wait_for() for k in z))
    async def gioca(k,i):
        for c in ([0,1,2,3],[1,2,3],[0,1,2],[2,3,6],[6,3,2]):await striscia(k,c,passi=2);await k.p.wait_for_timeout(700+i*30)
    await asyncio.gather(*(gioca(k,i) for i,k in enumerate(z)));n=[await k.p.locator(".gettoni li").count() for k in z];assert n[0]>=3 and len(set(n))==1,n
    await t.js("(S.end=Date.now()+300,render())");await t.fase("esito",6000);assert await t.js("S.righe.map(r=>r.parole.length)")==n

async def tabellone_vietate(t,v):
    """In Parole vietate la pedina fa una casella per punto, anche indietro, uguale su principale e TV."""
    await v.apri(URL+"tv.html",schermo=(1280,720));await apri_stanza(t);await t.p.locator("#codiceTv").fill(await v.testo("#codice"));await t.tocca("📺 Collega");await t.p.get_by_text("TV collegata").wait_for()
    await t.tocca("Traguardo");await t.tocca("Traguardo");await t.tocca("Inizia");assert await t.js("S.goal")==11
    visibili="[...document.querySelectorAll('.sq')].filter(x=>x.offsetWidth).map(x=>x.querySelector('span').textContent)"
    await v.p.locator(".sq").first.wait_for()
    for k in (t,v):assert await k.p.evaluate(visibili)==["VIA",*map(str,range(1,11)),"FINE"]
    async def turno(punti,dopo):
        await t.tocca("Via!");assert not await t.p.locator("#wrap").is_visible() and await v.p.locator("#wrap").is_visible()
        await t.js(f"(S.teams[S.turn].score+={punti},S.delta={punti},save())");await t.scade();await t.fase("tend");await t.tocca("Avanti");assert await t.js("S.teams.map(x=>x.pos)")==dopo
        await t.p.locator("#reset:enabled").wait_for();await v.p.get_by_text("Tocca a").wait_for();await t.p.wait_for_timeout(400)
        for k in (t,v):assert await k.p.evaluate(PEDINE)==dopo and await k.p.locator(".pawn.mossa,.pawn.scivola").count()==0,(await k.p.evaluate(PEDINE),dopo)
    await turno(3,[3,0]);await turno(-2,[3,0]);await turno(-1,[2,0]);await turno(4,[2,2])
    # sopra il traguardo la pedina si ferma su FINE; si vince a giro completo
    await t.js("(S.teams[0].score=10,save())");await turno(4,[11,2]);await t.tocca("Via!");await t.scade();await t.fase("tend");await t.tocca("Avanti");await t.fase("tover");await v.p.get_by_text("Ha vinto").wait_for()
    # poi Disegno ritrova il suo tabellone
    await t.menu();await t.tocca("Disegno");await t.tocca("Inizia");await v.p.locator(".sq svg").first.wait_for();n=await t.p.evaluate(visibili);assert len(n)==30 and n[0]=="1" and n[29]=="FINE",n

async def andature(t):
    """Con ogni andatura la pedina arriva alla casella giusta e non le resta addosso nessuna animazione."""
    await t.apri();await t.tocca("Disegno");await t.tocca("Inizia")
    esiti=await t.p.evaluate("""async()=>{const m=await import('/js/tabellone.js'),muto={dado(){},salto(){}},b=document.createElement('div'),r=[];
      const p=document.querySelector('.pawn'),q=document.querySelectorAll('.sq');let da=0;
      for(const [i,s] of [...m.ANDATURE,'sconosciuta'].entries()){const a=da+i%3+1,t0=Date.now();await m.tiro(null,0,da,a,a-da,muto,s);await new Promise(k=>setTimeout(k,300));
        const x=p.getBoundingClientRect(),c=q[a].getBoundingClientRect();r.push([s,p.className,Math.abs(x.x+x.width/2-c.x-c.width/2)<=c.width/2&&Math.abs(x.y+x.height/2-c.y-c.height/2)<=c.height/2,Date.now()-t0]);da=a}
      let prima,uguali=0;for(let i=0;i<200;i++){const a=m.andatura(prima);if(a===prima)uguali++;prima=a}return [r,uguali]}""")
    assert esiti[1]==0 and all(c=="pawn" and dentro and ms<4200 for _,c,dentro,ms in esiti[0]),esiti

async def suoni_buzz(t,z):
    """Ogni suono del BUZZ si sente, non distorce e dura poco; telefono e principale fanno lo stesso."""
    inviati=[];stanza=await apri_stanza(t);await z.apri(URL+"gioca.html#"+stanza)
    await z.p.locator("#nome").fill("Zoe");await z.tocca("Squadra 2");await t.tocca("Inizia");await t.tocca("Via!");await z.p.locator("#b").wait_for()
    await z.p.evaluate("()=>{const o=WebSocket.prototype.send;window.usciti=[];WebSocket.prototype.send=function(x){usciti.push(new TextDecoder().decode(x));return o.call(this,x)}}")
    await z.p.locator("#b").click();await t.p.wait_for_timeout(300);assert await t.js("S.teams[0].score")==-1
    mandato=re.search(r'"suono":(\d)',"".join(await z.p.evaluate("usciti")));assert int(mandato[1])==await t.js("S.buzz")
    misure=await t.p.evaluate("""async()=>{const r=[];let c;window.AudioContext=function(){c=new OfflineAudioContext(1,44100*2,44100);c.resume=()=>{};return c};
      for(let k=0;;k++){const m=await import('/js/suoni.js?prova='+k);if(k>=m.SUONI_BUZZ){let p,u=0,s=new Set();for(let i=0;i<300;i++){const x=m.buzzACaso();if(x===p)u++;p=x;s.add(x)}return [r,u,s.size]}
        m.buzz(k);const d=(await c.startRendering()).getChannelData(0);let picco=0,fine=0,e=0;d.forEach((x,i)=>{const a=Math.abs(x);picco=Math.max(picco,a);if(a>.01)fine=i;e+=x*x});r.push([k,+picco.toFixed(2),+(fine/44100).toFixed(2),+Math.sqrt(e/(fine||1)).toFixed(2)])}}""")
    if "-v" in sys.argv:print("suono, picco, secondi, volume medio:",misure)
    assert len(misure[0])==8==misure[2] and misure[1]==0 and all(.3<p<=1 and .4<s<=1.6 and v>.08 for _,p,s,v in misure[0]),misure

async def sintassi_tv(t):
    """I file che girano sulla TV evitano la sintassi che i browser di qualche anno fa non leggono."""
    for n in ("tv","mqtt-mini","rete","suoni","tabellone","dati","versione","avatar","reazioni"):
        codice=re.sub(r"//.*","",(docs/f"js/{n}.js").read_text(encoding="utf-8"))
        brutta=re.findall(r"\?\.[A-Za-z_(\[]|\?\?|\|\|=|&&=|catch\{|\.at\(|\.replaceAll\(|replaceChildren",codice);assert not brutta,(n,brutta)
    css="".join((docs/n).read_text(encoding="utf-8").split("*/",1)[1] for n in ("tv.css","avatar.css"))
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
    versione=re.search(r'VERSIONE="(\d+)"',(docs/"js/versione.js").read_text(encoding="utf-8"))[1]
    assert f"scarabocchio-v{versione}" in sw,"versione.js e sw.js hanno versioni diverse"
    s=server(8898);aspetta_porta(8898)
    try:
        await t.apri("http://127.0.0.1:8898/",sw="allow")
        await t.p.evaluate("navigator.serviceWorker.ready.then(r=>new Promise(k=>{const f=()=>r.active?.state==='activated'?k():setTimeout(f,50);f()}))")
    finally:s.terminate();s.wait()
    await t.p.reload();await t.tocca("Disegno");await t.tocca("Inizia");await t.p.get_by_text("Turno di").wait_for();await t.menu()
    await t.tocca("Intreccio");await t.tocca("Un telefono solo");await t.p.locator(".griglia").wait_for() # con il dizionario salvato

async def sito_fermo(t,z):
    """Chi è entrato solo dal QR ricarica la pagina con il sito spento e ritrova la partita."""
    stanza=await apri_stanza(t,"Numeri in silenzio");await t.p.locator("#mioNome").fill("Ida");s=server(8897);aspetta_porta(8897)
    try:
        await z.apri("http://127.0.0.1:8897/gioca.html#"+stanza,sw="allow");await z.p.locator("#nome").fill("Zoe");await z.tocca("Entra");await z.p.locator("#squadra").wait_for()
        await t.tocca("Cominciamo (2 giocatori)");await t.tocca("Pronto");await z.tocca("Pronto");await t.fase("gioco");await mani(t,[33],[44]);await vede(z,"Cala il 44")
        await asyncio.wait_for(z.p.evaluate("navigator.serviceWorker.ready.then(r=>new Promise(k=>{const f=()=>r.active?.state==='activated'?k():setTimeout(f,50);f()}))"),8)
    finally:s.terminate();s.wait()
    await z.p.reload();await vede(z,"Cala il 44");await t.tocca("Cala il 33");await vede(z,"Ida ha calato il 33")

async def modulo_perso(t):
    """Se un modulo non arriva la pagina lo dice, invece di restare vuota."""
    await t.apri();await t.p.route("**/js/suoni.js",lambda r:r.abort());await t.p.reload()
    await t.p.get_by_text("Il gioco non si è caricato").wait_for()
    await t.p.goto(URL+"buzzer.html");await t.p.get_by_text("Pagina non caricata").wait_for()
    await t.p.goto(URL);await t.p.unroute("**/js/suoni.js");await t.tocca("Riprova")
    await t.p.get_by_text("A cosa giochiamo?").wait_for()
    assert t.errori and all("suoni.js" in e for e in t.errori),t.errori
    t.errori.clear()

PROVE={f.__name__:f for f in (disegno,mimo,intruso,bomba,vietate,squadre,buzzer,pausa_buzz,contesta,disegnatori,un_telefono_per_squadra,senza_telefoni,tv,tv_qr,sintassi_tv,buzzer_da_solo,senza_rete,modulo_perso,
 numeri,numeri_principale,unico,unico_in_tre,intruso_telefoni,tv_persone,guida,versione,risposta_persa,sito_fermo,principale_in_squadra,personaggi,andature,suoni_buzz,sorprese,sfida,reazioni,premi,elenchi,mazzo,ingrandisci,pulsanti_in_vista,tabellone_vietate,dizionario,swipe,intreccio,intreccio_carta,intreccio_in_otto)}

async def main(nomi):
    async with async_playwright() as p:
        # un browser disegna tutte le sue pagine con un processo solo: con troppe pagine animate le attese scadono
        browser=await asyncio.gather(*(p.chromium.launch() for _ in range(min(5,len(nomi)))));posti=asyncio.Semaphore(14)
        async def una(k,nome):
            f=PROVE[nome];t=[Telefono(browser[k%len(browser)]) for _ in range(f.__code__.co_argcount)]
            try:
                async with posti:
                    try:await f(*t)
                    finally:
                        for x in t:
                            if getattr(x,"c",None):await x.c.close()
                errori=[e for x in t for e in x.errori]
                assert not errori,errori
                print("ok     ",nome);return True
            except Exception as e:print("FALLITA",nome,"riga",[r.lineno for r in traceback.extract_tb(e.__traceback__) if r.filename==__file__][-1],"-",type(e).__name__,e,[x.errori for x in t]);return False
        # prima quelle nuove, che durano di più
        esiti=await asyncio.gather(*(una(k,n) for k,n in enumerate(reversed(nomi))))
        for b in browser:await b.close()
    return all(esiti)

if __name__=="__main__":
    procs=[subprocess.Popen(["node",str(root/"tests/broker.js")],stdout=subprocess.PIPE,text=True),server(8899)]
    try:
        aspetta_porta(8888);aspetta_porta(8899)
        bene=asyncio.run(main([n for n in sys.argv[1:] if n!="-v"] or list(PROVE)))
    finally:
        for x in procs:x.terminate()
    persi=procs[0].communicate()[0].split()
    if persi:bene=False;print("FALLITA limite del broker: persi",len(persi),"messaggi, per esempio",persi[:3])
    print("Tutte le prove superate" if bene else "Ci sono prove fallite");sys.exit(not bene)
