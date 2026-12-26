const aedes=require('aedes')(),http=require('http'),ws=require('websocket-stream');
const s=http.createServer();ws.createServer({server:s},aedes.handle);s.listen(8888,'127.0.0.1');
