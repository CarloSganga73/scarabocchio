"""Prove dei giochi su browser simulati, con un broker MQTT locale.
Preparazione: (cd tests && npm install); pip install playwright; playwright install chromium"""
import subprocess,time,sys,pathlib
from playwright.sync_api import sync_playwright
root=pathlib.Path(__file__).resolve().parent.parent
procs=[subprocess.Popen(["node",str(root/"tests/broker.js")]),
       subprocess.Popen([sys.executable,"-m","http.server","8899","-d",str(root/"docs")],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)]
try:
    time.sleep(1.5)
    with sync_playwright() as p:
        b=p.chromium.launch();errors=[]
        def page():
            c=b.new_context(viewport={"width":390,"height":844},service_workers="block")
            c.add_init_script('window.BROKER="ws://127.0.0.1:8888"');g=c.new_page()
            g.on("pageerror",lambda x:errors.append(str(x)));return g
        url="http://127.0.0.1:8899/";m=page();m.goto(url)
        btn=lambda n:m.get_by_role("button",name=n).first.click()
        home=lambda:(m.locator("#reset").click(),m.locator("#reset").click())
        def scade():m.evaluate("S.end=Date.now()+200");m.wait_for_timeout(700)
        for gioco in ("Disegno","Mimo"):
            btn(gioco);btn("Inizia");btn("Via!");scade();assert m.evaluate("S.phase")=="judge"
            m.evaluate("won(0)")
            if m.evaluate("S.phase")=="roll":
                btn("Tira il dado");m.wait_for_timeout(4500);assert m.evaluate("S.teams[0].pos")>0
            home()
        btn("intruso");btn("Distribuisci")
        for _ in range(m.evaluate("S.n")):
            m.locator("#hold").focus();m.keyboard.down("Enter");m.keyboard.up("Enter");m.locator("#panel button").nth(1).click()
        btn("Votiamo");btn("Rivela");assert m.evaluate("S.phase")=="end";home()
        btn("bomba");btn("Prepara");btn("Accendi");scade();assert m.evaluate("S.phase")=="boom";home()
        btn("Parole vietate");btn("Inizia");btn("Collega");m.wait_for_timeout(800)
        z=page();z.goto(url+"buzzer.html#"+m.evaluate("room"));m.wait_for_timeout(1200)
        btn("Via!");m.wait_for_timeout(800);carta=m.evaluate("S.card");z.locator("#b").click();m.wait_for_timeout(1000)
        assert m.evaluate("S.teams[0].score")==-1 and m.evaluate("S.card")!=carta
        assert z.locator("#card h2").inner_text()==m.locator(".tcard h2").inner_text()
        assert not errors,errors
        print("Tutte le prove superate")
finally:
    for x in procs:x.terminate()
