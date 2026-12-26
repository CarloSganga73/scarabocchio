"""Serve la cartella docs/ in locale. Uso: python3 tests/sito.py [porta]"""
import functools,pathlib,sys
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer

class Pagine(SimpleHTTPRequestHandler):
    def log_message(self,*a):pass

class Sito(ThreadingHTTPServer):
    # con la coda predefinita di 5 più pagine aperte insieme ricevono connessioni rifiutate
    request_queue_size=128

porta=int(sys.argv[1]) if len(sys.argv)>1 else 8000
docs=pathlib.Path(__file__).resolve().parent.parent/"docs"
Sito(("127.0.0.1",porta),functools.partial(Pagine,directory=str(docs))).serve_forever()
