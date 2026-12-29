// parole, carte, luoghi e sillabe: tutto materiale originale. Le carica solo il telefono principale.
// Per aggiungerne basta scriverle in fondo a un elenco: niente doppioni, le controlla la prova "elenchi"
const lista=t=>t.trim().split(/[,\n]/);
// Disegno, Mimo e Indizio unico: persone, animali, luoghi (P), oggetti (O), azioni (A), difficili (D)
export const W={
P:lista(`
pompiere,astronauta,pirata,cuoco,dentista,postino,contadino,mago,clown,re,sirena,cavaliere,pescatore,vigile,Babbo Natale,giraffa,pinguino,polpo
canguro,elefante,riccio,pipistrello,lumaca,coccodrillo,gufo,balena,farfalla,cammello,scoiattolo,granchio,castello,faro,piramide,isola,vulcano,ospedale
stazione,biblioteca,circo,igloo,deserto,aeroporto,luna park,fattoria,piscina,museo,montagna,cascata,Colosseo,Torre di Pisa,falegname,idraulico
elettricista,muratore,imbianchino,giardiniere,fornaio,pasticciere,macellaio,pescivendolo,fruttivendolo,barista,cameriere,parrucchiere,barbiere,sarto
calzolaio,fabbro,meccanico,benzinaio,camionista,autista,tassista,macchinista,pilota,hostess,capitano,marinaio,bagnino,sub,surfista,sciatore
pattinatrice,ballerina,cantante,pianista,violinista,batterista,direttore d'orchestra,attore,regista,pittore,scultore,fotografo,giornalista,scrittore
poeta,maestra,professore,studente,bidello,preside,bibliotecario,scienziato,chimico,inventore,astronomo,archeologo,esploratore,geologo,veterinario
infermiera,chirurgo,oculista,pediatra,farmacista,avvocato,giudice,ladro,detective,spia,poliziotto,carabiniere,soldato,generale,guardia del corpo
carceriere,prigioniero,spazzino,boscaiolo,cacciatore,apicoltore,pastore,mungitore,cowboy,sceriffo,samurai,ninja,gladiatore,imperatore,faraone,regina
principe,principessa,giullare,menestrello,scudiero,strega,fata,elfo,gnomo,nano,gigante,orco,drago,unicorno,fantasma,vampiro,zombie,mummia,lupo mannaro
scheletro,mostro,alieno,robot,diavolo,angelo,Cupido,Befana,renna,pupazzo di neve,folletto,genio della lampada,centauro,minotauro,medusa,ciclope,fenice
sfinge,neonato,bambino,nonna,nonno,gemelli,sposa,sposo,damigella,invitato,vicino di casa,portiere,cartomante,ipnotizzatore,domatore,acrobata
trapezista,giocoliere,equilibrista,ventriloquo,calciatore,arbitro,tennista,pugile,ciclista,maratoneta,nuotatore,ginnasta,pallavolista,cestista
golfista,arciere,schermidore,karateka,lottatore di sumo,fantino,alpinista,campeggiatore,turista,guida turistica,naufrago,eremita,monaco,suora,prete
vescovo,papa,sindaco,presidente,tifoso,babysitter,casalinga,ballerino di tango,modella,stilista,truccatore,gioielliere,orologiaio,antiquario,pizzaiolo
gelataio,sommelier,spazzacamino,palombaro,paracadutista,stuntman,cavernicolo,vichingo,cane,gatto,coniglio,criceto,topo,cavallo,pony,asino,mulo,mucca
toro,vitello,pecora,montone,agnello,capra,maiale,cinghiale,gallina,gallo,pulcino,anatra,oca,tacchino,cigno,pavone,struzzo,fenicottero,cicogna,airone
pellicano,gabbiano,albatro,aquila,falco,avvoltoio,corvo,gazza,piccione,colomba,passero,rondine,pettirosso,merlo,canarino,pappagallo,tucano,colibrì
picchio,martin pescatore,civetta,quaglia,fagiano,leone,leonessa,tigre,leopardo,ghepardo,pantera,giaguaro,lince,lupo,volpe,iena,sciacallo,orso
orso polare,panda,koala,lontra,castoro,marmotta,tasso,puzzola,procione,donnola,talpa,ghiro,istrice,armadillo,formichiere,bradipo,scimmia,gorilla
scimpanzé,orangotango,babbuino,lemure,rinoceronte,ippopotamo,zebra,antilope,gazzella,gnu,bisonte,bufalo,yak,alce,cervo,cerbiatto,capriolo,daino
camoscio,stambecco,dromedario,lama,alpaca,ornitorinco,diavolo della Tasmania,tartaruga,testuggine,lucertola,iguana,camaleonte,geco,varano,serpente
cobra,vipera,boa,serpente a sonagli,rana,rospo,salamandra,girino,squalo,delfino,orca,capodoglio,foca,tricheco,leone marino,narvalo,manta,razza,murena
anguilla,pesce spada,pesce palla,pesce pagliaccio,pesce rosso,tonno,salmone,trota,sogliola,sardina,acciuga,cavalluccio marino,stella marina
riccio di mare,calamaro,seppia,cozza,vongola,ostrica,gambero,aragosta,paguro,corallo,spugna di mare,ape,vespa,calabrone,mosca,zanzara,moscerino
libellula,coccinella,scarabeo,cervo volante,formica,termite,grillo,cavalletta,cicala,mantide religiosa,ragno,scorpione,millepiedi,verme,bruco,falena
lucciola,pulce,scarafaggio,baco da seta,mammut,dinosauro,tirannosauro,triceratopo,pterodattilo,brontosauro,scuola,asilo,università,palestra,stadio
palazzetto,campo da calcio,campo da tennis,pista di pattinaggio,pista da sci,rifugio alpino,baita,campeggio,villaggio turistico,albergo,ostello
ristorante,pizzeria,trattoria,bar,gelateria,pasticceria,panificio,macelleria,pescheria,supermercato,mercato,centro commerciale,edicola,libreria
cartoleria,farmacia,profumeria,ferramenta,negozio di giocattoli,sartoria,lavanderia,banca,ufficio postale,ufficio,fabbrica,officina,cantiere,miniera
cava,centrale elettrica,mulino,mulino a vento,diga,ponte,ponte levatoio,galleria,autostrada,casello,distributore di benzina,autogrill,parcheggio
garage,autolavaggio,fermata dell'autobus,metropolitana,binario,porto,molo,cantiere navale,aia,stalla,pollaio,porcile,fienile,vigneto,frutteto,orto
uliveto,serra,risaia,bosco,foresta,giungla,savana,prateria,steppa,palude,stagno,lago,fiume,ruscello,torrente,foce,sorgente,oasi,duna,spiaggia
scogliera,baia,golfo,laguna,oceano,mare,barriera corallina,arcipelago,isola deserta,collina,valle,canyon,grotta,caverna,ghiacciaio,Polo Nord,Polo Sud
iceberg,geyser,cratere,vetta,parco,giardino,giardino zoologico,parco giochi,parco acquatico,fontana,piazza,vicolo,grattacielo,torre,campanile,chiesa
cattedrale,monastero,moschea,sinagoga,tempio greco,tempio giapponese,anfiteatro,teatro,cinema,galleria d'arte,acquario,planetario,osservatorio
castello stregato,casa sull'albero,capanna,tenda indiana,palafitta,trullo,villa,condominio,mansarda,soffitta,cantina,cucina,bagno,camera da letto
salotto,corridoio,balcone,terrazza,ascensore,sala d'attesa,pronto soccorso,sala operatoria,ambulatorio,laboratorio,caserma,prigione,tribunale
municipio,ambasciata,cimitero,tomba,labirinto,trincea,bunker,base spaziale,stazione spaziale,pianeta,Luna,Sole,Marte,Saturno,buco nero,galassia,Roma
Milano,Napoli,Venezia,Firenze,Torino,Palermo,Genova,Verona,Pompei,Sicilia,Sardegna,Vesuvio,Etna,Cervino,Monte Bianco,Dolomiti,Po,lago di Garda
Arena di Verona,Duomo di Milano,Mole Antonelliana,Fontana di Trevi,Ponte di Rialto,Alberobello,Torre Eiffel,Big Ben,Statua della Libertà
Grande Muraglia,Taj Mahal,Partenone,Sfinge di Giza,Stonehenge,Machu Picchu,Ponte di Londra,Parigi,Londra,New York,Egitto,Giappone,Cina,India,Australia
Africa,Brasile,Messico,Russia,Spagna,Grecia,Olanda,Svizzera,Hawaii,Amazzonia,Sahara,Himalaya,Everest,Nilo,Cascate del Niagara,Cappuccetto Rosso
Biancaneve,Cenerentola,Pinocchio,Geppetto,Fata Turchina,Lucignolo,Mangiafuoco,Barbablù,Pollicino,Raperonzolo,Gatto con gli stivali,Bella Addormentata
Robin Hood,Re Artù,Mago Merlino,Lancillotto,Ulisse,Ercole,Polifemo,Icaro,Giulio Cesare,Cleopatra,Napoleone,Cristoforo Colombo,Leonardo da Vinci
Galileo Galilei,Dante Alighieri,Garibaldi,Marco Polo,Romolo e Remo,Gioconda,Arlecchino,Pulcinella,Colombina,Pantalone,San Francesco,San Valentino
San Nicola,Adamo ed Eva,Noè,Davide e Golia,Re Magi,Romeo e Giulietta,Dracula,Don Chisciotte,Gulliver,tre porcellini,brutto anatroccolo,Hansel e Gretel
Sherlock Holmes
`),
O:lista(`
ombrello,forbici,occhiali,chitarra,bicicletta,lampadina,scala,valigia,martello,orologio,telefono,candela,spazzolino,chiave,zaino,aquilone,elicottero
sottomarino,razzo,semaforo,frigorifero,lavatrice,pentola,cucchiaio,bottiglia,cuscino,specchio,pettine,calamita,binocolo,bussola,ancora,campana,tamburo
slitta,albero di Natale,panettone,torrone,regalo,calza,pizza,gelato,ananas,carota,fungo,cactus,paracadute,monopattino,telecomando,annaffiatoio,pala
piccone,rastrello,zappa,vanga,falce,carriola,secchio,scopa,paletta,mocio,aspirapolvere,strofinaccio,spugna,sapone,detersivo,stendino,molletta
ferro da stiro,asse da stiro,cesto della biancheria,chiodo,vite,bullone,cacciavite,pinza,tenaglia,chiave inglese,sega,motosega,trapano,lima,pialla
metro,livella,pennello,rullo,barattolo di vernice,colla,nastro adesivo,corda,catena,lucchetto,gancio,imbuto,torcia elettrica,pila,presa elettrica
spina,prolunga,interruttore,lampada,lampadario,abat-jour,lanterna,fiammifero,accendino,camino,stufa,termosifone,condizionatore,ventilatore,ventaglio
termometro,barometro,forno,microonde,fornello,lavastoviglie,tostapane,frullatore,sbattitore,bilancia,caffettiera,teiera,bollitore,tazza,tazzina
bicchiere,calice,brocca,caraffa,borraccia,thermos,piatto,scodella,ciotola,vassoio,forchetta,coltello,cucchiaino,mestolo,schiumarola,spatola
frusta da cucina,grattugia,scolapasta,padella,pentola a pressione,tegame,coperchio,mattarello,tagliere,apriscatole,apribottiglie,cavatappi
schiaccianoci,pelapatate,spremiagrumi,saliera,oliera,tovaglia,tovagliolo,cannuccia,stuzzicadenti,barattolo,lattina,scatola,sacchetto,cestino,bidone
tavolo,sedia,sgabello,poltrona,divano,sedia a dondolo,sdraio,amaca,panca,letto,letto a castello,culla,materasso,coperta,lenzuolo,piumone,armadio
cassettiera,cassetto,comodino,scrivania,scaffale,mensola,appendiabiti,attaccapanni,gruccia,tappeto,tenda,tapparella,persiana,porta,maniglia,serratura
campanello,citofono,zerbino,finestra,davanzale,portaombrelli,vaso,vaso di fiori,cornice,quadro,poster,candelabro,salvadanaio,cassaforte,portagioie
baule,lavandino,rubinetto,doccia,vasca da bagno,carta igienica,asciugamano,accappatoio,dentifricio,filo interdentale,shampoo,phon,spazzola,rasoio
schiuma da barba,forbicine,lima per unghie,smalto,rossetto,mascara,profumo,cotton fioc,cerotto,siringa,stetoscopio,stampelle,sedia a rotelle,barella
gesso,benda,pillola,sciroppo,lente d'ingrandimento,microscopio,telescopio,cannocchiale,maglietta,camicia,maglione,felpa,cardigan,giacca,cappotto
impermeabile,giubbotto,gilet,pantaloni,jeans,pantaloncini,gonna,vestito da sera,abito da sposa,smoking,tuta,pigiama,camicia da notte,vestaglia,mutande
canottiera,calzini,collant,costume da bagno,bikini,cintura,bretelle,cravatta,papillon,sciarpa,foulard,guanti,cappello,berretto,cilindro,bombetta
sombrero,basco,casco,cuffia,corona,maschera,parrucca,scarpe,scarpe da ginnastica,stivali,sandali,ciabatte,infradito,tacchi a spillo,zoccoli,lacci
anello,collana,bracciale,orecchini,spilla,orologio da polso,occhiali da sole,borsa,borsetta,portafoglio,portamonete,marsupio,trolley,bottone,cerniera
ago,filo,ditale,gomitolo,ferri da calza,macchina da cucire,spilla da balia,bastone da passeggio,matita,penna,pennarello,pastello,gomma,temperino
righello,squadra,compasso,goniometro,quaderno,diario,libro,dizionario,atlante,mappamondo,lavagna,gessetto,cancellino,astuccio,cartella,evidenziatore
stilografica,calamaio,macchina da scrivere,busta,francobollo,cartolina,lettera,pacco,timbro,graffetta,cucitrice,puntina,calcolatrice,calendario,agenda
giornale,fumetto,mappa,biglietto,banconota,moneta,assegno,carta di credito,scontrino,computer,portatile,tastiera,mouse,stampante,chiavetta USB,cuffie
microfono,altoparlante,radio,televisione,antenna,antenna parabolica,telecamera,macchina fotografica,proiettore,joystick,tablet,cellulare
caricabatterie,giradischi,disco,videocassetta,sveglia,cronometro,clessidra,metronomo,pendolo,meridiana,cucù,pianoforte,violino,violoncello
contrabbasso,arpa,flauto,flauto di Pan,clarinetto,oboe,sassofono,tromba,trombone,corno,tuba,batteria,piatti,triangolo,maracas,nacchere,xilofono
fisarmonica,armonica a bocca,cornamusa,mandolino,banjo,ukulele,organo,gong,fischietto,leggio,spartito,nota musicale,palla,pallone,pallone da rugby
pallina da tennis,palla da bowling,birillo,canestro,rete,racchetta,racchetta da ping pong,mazza da baseball,mazza da golf,sci,scarponi,snowboard
slittino,bob,pattini a rotelle,pattini da ghiaccio,skateboard,tavola da surf,windsurf,pinne,maschera da sub,boccaglio,salvagente,braccioli
canna da pesca,amo,arco,freccia,bersaglio,spada,scudo,lancia,armatura,elmo,fionda,cannone,catapulta,guantoni da boxe,manubri,cyclette,tapis roulant
trampolino,corda per saltare,medaglia,coppa,podio,cartellino rosso,scacchiera,dado,carte da gioco,domino,puzzle,trottola,yo-yo,biglie,bambola
casa delle bambole,orsacchiotto,burattino,marionetta,soldatino,trenino,cavallo a dondolo,altalena,scivolo,girandola,palloncino,bolle di sapone
hula hoop,tiro alla fune,frisbee,secchiello,castello di sabbia,macchinina telecomandata,sonaglio,ciuccio,biberon,pannolino,passeggino,seggiolone
automobile,autobus,camion,furgone,camper,roulotte,taxi,ambulanza,autopompa,trattore,ruspa,gru,betoniera,schiacciasassi,carro armato,motocicletta
scooter,triciclo,tandem,monociclo,risciò,carrozza,carretto,treno,locomotiva,tram,funivia,seggiovia,gatto delle nevi,motoslitta,aereo,aliante
deltaplano,mongolfiera,dirigibile,drone,navicella spaziale,satellite,disco volante,barca a vela,barca a remi,gommone,motoscafo,traghetto
nave da crociera,nave pirata,petroliera,portaerei,zattera,canoa,gondola,pedalò,moto d'acqua,remo,timone,vela,oblò,volante,ruota,pneumatico,sella
pedale,manubrio,cintura di sicurezza,specchietto retrovisore,tergicristallo,targa,casco da moto,cartello stradale,segnale di stop,strisce pedonali
cono stradale,idrante,lampione,panchina,cabina telefonica,cassetta delle lettere,cassonetto,tombino,parchimetro,binari,passaggio a livello,pane,panino
toast,focaccia,grissino,cornetto,biscotto,torta,torta di compleanno,crostata,cannolo,babà,tiramisù,pandoro,colomba pasquale,uovo di Pasqua,cioccolata
cioccolata calda,caramella,lecca-lecca,zucchero filato,gomma da masticare,budino,crepe,ciambella,pancake,miele,marmellata,zucchero,sale,farina,burro
latte,yogurt,formaggio,mozzarella,parmigiano,uovo,uovo sodo,frittata,prosciutto,salame,salsiccia,würstel,hamburger,bistecca,arrosto,polpetta,cotoletta
pollo arrosto,spiedino,spaghetti,lasagne,ravioli,gnocchi,risotto,minestra,polenta,supplì,sushi,patatine fritte,popcorn,insalata,olio,aceto,ketchup
maionese,mela,pera,banana,arancia,mandarino,limone,pompelmo,pesca,albicocca,prugna,ciliegia,fragola,lampone,mirtillo,mora,uva,melone,anguria,kiwi
mango,cocco,fico,fico d'India,melograno,castagna,noce,nocciola,mandorla,arachide,pistacchio,oliva,pomodoro,patata,cipolla,aglio,porro,sedano,finocchio
zucchina,melanzana,peperone,peperoncino,cetriolo,lattuga,cavolo,cavolfiore,broccolo,carciofo,asparago,spinaci,piselli,fagioli,zucca,barbabietola
ravanello,mais,tè,caffè,cappuccino,spremuta,bibita,frullato,birra,vino,spumante,cubetto di ghiaccio,albero,tronco,ramo,foglia,radice,corteccia,ghianda
pigna,pino,abete,quercia,palma,salice piangente,cipresso,ulivo,vite rampicante,bambù,edera,quadrifoglio,erba,siepe,cespuglio,fiore,rosa,margherita
girasole,tulipano,papavero,orchidea,viola,garofano,ninfea,dente di leone,stella alpina,stella di Natale,agrifoglio,vischio,seme,nido,alveare,ragnatela
formicaio,conchiglia,perla,sasso,sabbia,neve,fiocco di neve,ghiacciolo,goccia,pozzanghera,nuvola,fulmine,arcobaleno,tornado,onda,fuoco,falò,fumo
stella,stella cadente,cometa,mezzaluna,fossile,diamante,cristallo,lingotto d'oro,osso,teschio,dente,piuma,uovo di struzzo,guscio,corna,coda,ala,zampa
impronta,cuore,cervello,occhio,orecchio,naso,bocca,lingua,mano,pugno,pollice,piede,ginocchio,gomito,baffi,barba,treccia,coda di cavallo,ciuffo
tatuaggio,ghirlanda,pallina di Natale,puntale,presepe,lucine,stella filante,coriandoli,fuochi d'artificio,petardo,trombetta,festone
cappellino da festa,candeline,pentolaccia,carbone della Befana,fiocco,carta da regalo,calendario dell'Avvento,zucca di Halloween,cappello da strega
bacchetta magica,pozione,calderone,sfera di cristallo,tappeto volante,lampada magica,forziere,mappa del tesoro,bandiera pirata,uncino,benda da pirata
gamba di legno,spada nella roccia,scettro,trono,clava,totem,boomerang,maschera veneziana,statua,busto,colonna,anfora,mosaico,arazzo,cavalletto
tavolozza,tela,papiro,geroglifico,sarcofago,pergamena,piuma d'oca,sigillo,pozzo,recinto,cancello,steccato,staccionata,spaventapasseri,cuccia
guinzaglio,collare,museruola,gabbia,lettiera,ferro di cavallo,incudine,aratro,botte,barile,cesta,sacco,tenda da campeggio,sacco a pelo,fornellino
picchetto,moschettone,bastoncini da trekking,barbecue,cestino da picnic,ombrellone,crema solare,paletta della spiaggia,metal detector,videocitofono
estintore,uscita di sicurezza,scala mobile,porta girevole,distributore automatico,carrello della spesa,cassa,codice a barre,bilancia del mercato
megafono,manette,distintivo,sirena della polizia,lente a contatto,impronta digitale,radiografia,provetta,batterio,atomo,magnete,ingranaggio,molla
robot da cucina,pannello solare,pala eolica,pozzo petrolifero,lampada a olio
`),
A:lista(`
nuotare,dormire,cucinare,starnutire,pescare,sciare,ballare,piangere,ridere,saltare,scalare,dipingere,leggere,cantare,correre,remare,volare,scavare
abbracciare,sbadigliare,pedalare,stirare,innaffiare,pattinare,arrampicarsi,soffiare,mordere,tuffarsi,russare,spingere,tirare,lanciare,scivolare
inciampare,applaudire,fischiare,pettinarsi,apparecchiare,traslocare,fare la spesa,fare la doccia,scartare un regalo,decorare,brindare,parcheggiare
salutare,nascondersi,inseguire,fotografare,mungere,camminare,marciare,gattonare,strisciare,rotolare,zoppicare,trascinare,sollevare,spostare,portare
afferrare,stringere,lasciar cadere,raccogliere,buttare,spezzare,strappare,tagliare,affettare,grattugiare,mescolare,impastare,friggere,bollire
grigliare,assaggiare,masticare,ingoiare,bere,sorseggiare,mangiare spaghetti,sbucciare una banana,sgusciare un uovo,condire,versare,riempire,svuotare
lavare i piatti,asciugare,spolverare,spazzare,passare l'aspirapolvere,lavare i vetri,stendere i panni,piegare,cucire,ricamare,lavorare a maglia
infilare l'ago,abbottonare,vestirsi,spogliarsi,allacciarsi le scarpe,mettersi la cravatta,provarsi un vestito,truccarsi,radersi,lavarsi i denti
lavarsi le mani,asciugarsi i capelli,tagliarsi le unghie,farsi la barba,specchiarsi,profumarsi,fare il bagno,svegliarsi,spegnere la sveglia,alzarsi
stiracchiarsi,sonnecchiare,sognare,sdraiarsi,sedersi,inginocchiarsi,accovacciarsi,inchinarsi,girarsi,girare su se stessi,ondeggiare,dondolare,tremare
rabbrividire,sudare,ansimare,respirare,trattenere il respiro,sospirare,singhiozzare,tossire,soffiarsi il naso,fare le bolle di sapone
gonfiare un palloncino,soffiare sulle candeline,baciare,accarezzare,coccolare,cullare,grattarsi,pizzicare,solleticare,schiaffeggiare,calciare
inciampare in un gradino,cadere,rialzarsi,urlare,sussurrare,bisbigliare,chiacchierare,litigare,discutere,fare pace,ridere a crepapelle,sorridere
fare l'occhiolino,strizzare gli occhi,arrossire,impallidire,svenire,spaventarsi,arrabbiarsi,annoiarsi,innamorarsi,chiedere la mano,sposarsi
lanciare il bouquet,ballare un lento,ballare il valzer,ballare il tango,fare la verticale,fare una capriola,fare la ruota,fare le flessioni
fare gli addominali,fare stretching,fare yoga,meditare,sollevare pesi,fare jogging,giocare a calcio,parare un rigore,segnare un gol,tirare un rigore
giocare a tennis,giocare a basket,schiacciare,palleggiare,battere,giocare a pallavolo,giocare a golf,giocare a bowling,giocare a biliardo
giocare a freccette,giocare a carte,mescolare le carte,barare,giocare a scacchi,giocare a nascondino,giocare a mosca cieca,giocare a campana
saltare la corda,tirare con l'arco,fare scherma,tirare di boxe,lottare,cavalcare,andare a cavallo,surfare,fare immersioni,galleggiare,schizzare
tuffarsi di pancia,andare in canoa,andare in barca a vela,sciare sull'acqua,andare in slitta,andare sullo snowboard,fare un pupazzo di neve
tirare palle di neve,spalare la neve,scalare una montagna,accamparsi,montare una tenda,accendere un fuoco,arrostire le castagne,arrostire marshmallow
remare controcorrente,abbronzarsi,spalmare la crema solare,costruire un castello di sabbia,raccogliere conchiglie,fare il morto a galla
lanciarsi col paracadute,volare in deltaplano,fare bungee jumping,andare sull'altalena,scendere dallo scivolo,andare sulle montagne russe
camminare sul filo,guidare,frenare,accelerare,sorpassare,suonare il clacson,cambiare una gomma,fare benzina,fare retromarcia,fare l'autostop
allacciarsi la cintura,prendere una multa,attraversare la strada,aspettare l'autobus,perdere il treno,timbrare il biglietto,fare la valigia
fare la fila,prendere l'aereo,atterrare,decollare,andare in bicicletta,cadere dalla bicicletta,andare in monopattino,andare in moto
spingere un carrello,pagare,contare i soldi,prelevare,fare la spesa al mercato,pesare,misurare,contrattare,vendere,rubare,scappare,inseguire un ladro
arrestare,ammanettare,interrogare,spiare,origliare,pedinare,travestirsi,mascherarsi,evadere,scavalcare un muro,scassinare,rapinare una banca
nascondere un tesoro,dissotterrare,cercare,trovare,perdere le chiavi,bussare,suonare il campanello,aprire una porta,chiudere a chiave,salire le scale
scendere le scale,prendere l'ascensore,affacciarsi alla finestra,scrivere,cancellare,disegnare,colorare,ritagliare,incollare,piegare un foglio
fare un origami,sottolineare,studiare,ripetere,copiare,suggerire,alzare la mano,contare,calcolare,pensare,ricordare,dimenticare,insegnare,spiegare
interrogare uno studente,leggere il giornale,sfogliare,telefonare,mandare un messaggio,scrivere al computer,stampare,farsi un selfie,filmare
guardare la televisione,cambiare canale,ascoltare la musica,suonare la chitarra,suonare il pianoforte,suonare la batteria,suonare il violino
suonare la tromba,dirigere un'orchestra,cantare sotto la doccia,cantare al karaoke,recitare,scolpire,dipingere una parete,scattare una foto
mettersi in posa,sfilare,fare un gioco di prestigio,far uscire un coniglio dal cilindro,sparire,ipnotizzare,leggere la mano,domare un leone
fare il giocoliere,fare il clown,piantare,piantare un albero,seminare,potare,zappare,rastrellare,tagliare l'erba,raccogliere la frutta,vendemmiare
raccogliere le olive,pigiare l'uva,spaccare la legna,segare,inchiodare,avvitare,trapanare,martellare,verniciare,costruire un muro,demolire,riparare
smontare,montare un mobile,cambiare una lampadina,sturare il lavandino,portare fuori il cane,lavare il cane,dare da mangiare alle galline
tosare una pecora,cacciare,pescare un pesce enorme,scacciare una zanzara,scappare da un'ape,andare a caccia di farfalle,arrampicarsi su un albero
abbracciare un albero,abbaiare,miagolare,ruggire,ululare,nitrire,strisciare come un serpente,saltare come un canguro,camminare come un pinguino
covare un uovo,spiccare il volo,curare,misurare la febbre,fare una puntura,ingessare,medicare,togliere un dente,visitare un paziente,operare
starnutire forte,vomitare,avere mal di pancia,avere mal di testa,avere mal di denti,avere freddo,avere caldo,avere paura,avere fame
camminare con le stampelle,soccorrere,salvare,spegnere un incendio,pregare,confessarsi,suonare le campane,votare,protestare,sventolare una bandiera
fare un discorso,stringere la mano,applaudire in piedi,fischiare l'arbitro,esultare,vincere,perdere,premiare,ricevere una medaglia
tagliare il traguardo,tagliare un nastro,tagliare la torta,stappare lo spumante,accendere una candela,addobbare l'albero,appendere un quadro
impacchettare,spedire una lettera,aprire una lettera,consegnare un pacco,fare una sorpresa,fare uno scherzo,scusarsi,ringraziare,offrire un caffè
servire a tavola,ordinare al ristorante,lasciare la mancia,preparare la pizza,girare le crepe,mangiare un gelato,mangiare un limone,mangiare piccante
scottarsi la lingua,bere con la cannuccia,fare una bolla con la gomma,sputare,leccare,annusare,puzzare,tapparsi il naso,tapparsi le orecchie
bendarsi gli occhi,camminare al buio,camminare sulla Luna,scivolare sul ghiaccio,scivolare su una buccia,prendere la scossa,bagnarsi sotto la pioggia
aprire l'ombrello,camminare controvento,rincorrere il cappello,sedersi su una puntina,sbattere contro un vetro,addormentarsi al cinema,russare forte
cambiare un pannolino,dare il biberon,spingere il passeggino,raccontare una favola,rimboccare le coperte,cullare un neonato,giocare ai videogiochi
impennare,derapare
`),
D:lista(`
gelosia,fortuna,silenzio,vacanza,ricordo,sogno,amicizia,fretta,noia,coraggio,paura,idea,segreto,pazienza,futuro,passato,libertà,pace,velocità,eco
ombra,gravità,compleanno,domenica,inverno,primavera,mezzanotte,sorpresa,solletico,nostalgia,pigrizia,magia,equilibrio,energia,memoria,errore,promessa
attesa,invisibile,infinito,caos,successo,risparmio,festa,rumore,caldo,freddo,fame,sete,amore,odio,felicità,tristezza,rabbia,gioia,allegria,malinconia
invidia,vergogna,orgoglio,imbarazzo,stupore,disgusto,ansia,calma,entusiasmo,delusione,speranza,disperazione,gratitudine,curiosità,simpatia,antipatia
timidezza,egoismo,generosità,avarizia,golosità,vanità,arroganza,umiltà,onestà,bugia,verità,giustizia,ingiustizia,vendetta,perdono,tradimento,fedeltà
fiducia,dubbio,certezza,saggezza,stupidità,intelligenza,genialità,follia,logica,fantasia,immaginazione,ispirazione,creatività,talento,passione
ossessione,abitudine,vizio,virtù,tentazione,desiderio,capriccio,rimpianto,rimorso,colpa,innocenza,ingenuità,furbizia,prudenza,imprudenza,pericolo
sicurezza,salvezza,destino,sfortuna,superstizione,miracolo,mistero,enigma,profezia,maledizione,incantesimo,leggenda,mito,favola,fiaba,tempo,ieri,oggi
domani,presente,eternità,istante,secolo,minuto,settimana,lunedì,fine settimana,estate,autunno,stagione,alba,tramonto,mezzogiorno,notte,buio,luce
ritardo,anticipo,puntualità,scadenza,anniversario,onomastico,capodanno,ferragosto,carnevale,Pasqua,Epifania,Halloween,anno bisestile
conto alla rovescia,fuso orario,infanzia,adolescenza,gioventù,vecchiaia,maturità,nascita,crescita,cambiamento,inizio,fine,pausa,ricreazione,intervallo
routine,spazio,vuoto,pieno,nulla,universo,orizzonte,direzione,nord,sud,distanza,vicinanza,altezza,profondità,larghezza,peso,leggerezza,temperatura
pressione,forza,attrito,elettricità,magnetismo,riflesso,trasparenza,colore,bianco e nero,simmetria,prospettiva,forma,cerchio,spirale,numero,zero,metà
doppio,percentuale,moltiplicazione,divisione,somma,statistica,probabilità,equazione,geometria,misura,quantità,qualità,dimensione,vertigine,democrazia
monarchia,dittatura,repubblica,rivoluzione,guerra,battaglia,vittoria,sconfitta,pareggio,tregua,alleanza,confine,patria,cittadinanza,uguaglianza
differenza,diritto,dovere,legge,regola,divieto,permesso,censura,privacy,elezioni,sciopero,burocrazia,tasse,economia,crisi,ricchezza,povertà,lusso
debito,prestito,investimento,guadagno,spreco,sconto,saldi,offerta speciale,lavoro,disoccupazione,carriera,promozione,licenziamento,pensione
colloquio di lavoro,riunione,lavoro di squadra,responsabilità,obiettivo,strategia,concorrenza,pubblicità,moda,fama,popolarità,reputazione
conversazione,pettegolezzo,scherzo,barzelletta,ironia,sarcasmo,indovinello,proverbio,modo di dire,scioglilingua,rima,poesia,dialetto,traduzione
accento,alfabeto,grammatica,verbo,punteggiatura,punto interrogativo,domanda,risposta,opinione,consiglio,critica,complimento,insulto,scusa,preghiera
ordine,disordine,discussione,compromesso,malinteso,equivoco,gaffe,figuraccia,lapsus,sbadataggine,distrazione,concentrazione,attenzione,intuizione
sesto senso,déjà vu,colpo di fulmine,colpo di scena,lieto fine,trama,suspense,finzione,realtà,illusione,illusione ottica,miraggio,incubo
sogno a occhi aperti,insonnia,sonnambulismo,amnesia,ipnosi,telepatia,reincarnazione,aldilà,anima,coscienza,salute,malattia,febbre,raffreddore
influenza,allergia,contagio,vaccino,dieta,digestione,singhiozzo,starnuto,prurito,dolore,stanchezza,riposo,relax,stress,respiro,battito,vista,udito
olfatto,gusto,tatto,dolce,amaro,salato,piccante,appetito,sazietà,indigestione,crampo,brivido,pelle d'oca,russamento,sudore,lacrima,sorriso,sguardo
smorfia,abbraccio,bacio,carezza,solitudine,compagnia,famiglia,parentela,matrimonio,divorzio,fidanzamento,luna di miele,gravidanza,adozione,eredità
vicinato,ospitalità,invito,accoglienza,addio,arrivederci,ritorno,partenza,viaggio,avventura,esplorazione,scoperta,invenzione,esperimento,scienza
filosofia,storia,geografia,matematica,chimica,evoluzione,estinzione,sopravvivenza,adattamento,letargo,migrazione,metamorfosi,istinto,natura
inquinamento,riciclaggio,ecologia,effetto serra,siccità,alluvione,terremoto,eclissi,arcata,marea,maremoto,eruzione,bonaccia,umidità
previsioni del tempo,musica,melodia,ritmo,armonia,stonatura,applauso,fischio,baccano,sussurro,ninna nanna,serenata,colonna sonora,karaoke
improvvisazione,prova generale,spettacolo,tournée,autografo,intervista,notizia,diretta,telecronaca,gossip,internet,virus informatico,password
algoritmo,intelligenza artificiale,realtà virtuale,videogioco,connessione,batteria scarica,errore di sistema,social network,messaggio vocale,emoji
spoiler,gioco,sfida,scommessa,lotteria,jackpot,trucco,imbroglio,rivincita,record,allenamento,tifo,sportività,fuorigioco,tempi supplementari,sorteggio
classifica,premio,punizione,compito in classe,interrogazione,bocciatura,diploma,esame,vacanze estive,gita scolastica,merenda,pranzo della domenica
cenone,digiuno,avanzi,ricetta segreta,aperitivo,buffet,brindisi,galateo,buone maniere,maleducazione,eleganza,bellezza,bruttezza,perfezione,difetto
imperfezione,originalità,imitazione,novità,tradizione,progresso,semplicità,complicazione,confusione,traffico,ingorgo,scorciatoia,deviazione,ostacolo
trappola,agguato,fuga,inseguimento,nascondiglio,travestimento,identità,anonimato,doppio gioco,ricatto,indizio,alibi,sospetto,testimone,confessione
condanna,assoluzione,lentezza,accelerazione,resistenza,fragilità,morbidezza,durezza,elasticità,rottura,ricostruzione,abbandono,ritrovamento,collezione
testardaggine,tenacia,ambizione,motivazione,rassegnazione,resa,sacrificio,eroismo,vigliaccheria,altruismo,solidarietà,volontariato,beneficenza
condivisione,proprietà,scambio,baratto,contratto,accordo,patto,giuramento,segreto di Stato,complotto
`)};
// carte di Parole vietate, una per riga: la parola, poi le 5 vietate
export const CARDS=`
Pizza:forno,mozzarella,Napoli,pomodoro,margherita
Spiaggia:mare,sabbia,ombrellone,estate,sole
Natale:dicembre,albero,regali,Babbo,presepe
Panettone:dolce,uvetta,canditi,Milano,pandoro
Tombola:numeri,cartella,cinquina,fagioli,estrarre
Neve:bianco,freddo,inverno,sciare,pupazzo
Dentista:denti,carie,trapano,studio,bocca
Pompiere:fuoco,incendio,idrante,sirena,autopompa
Cane:abbaiare,osso,guinzaglio,cuccia,animale
Gatto:miagolare,fusa,felino,baffi,topo
Bicicletta:pedali,ruote,manubrio,ciclista,sella
Scuola:maestra,compiti,classe,studiare,banco
Telefono:chiamare,cellulare,numero,squillare,parlare
Caffè:tazzina,bar,moka,espresso,svegliare
Gelato:cono,coppetta,gusto,freddo,estate
Aereo:volare,pilota,ali,aeroporto,cielo
Treno:binario,stazione,vagone,rotaie,locomotiva
Calcio:pallone,gol,squadra,porta,arbitro
Matrimonio:sposa,anello,chiesa,testimoni,confetti
Ombrello:pioggia,bagnarsi,aprire,manico,riparare
Frigorifero:freddo,cucina,cibo,congelare,elettrodomestico
Orologio:tempo,ora,lancette,polso,minuti
Specchio:riflesso,guardare,vetro,immagine,bagno
Libro:leggere,pagine,autore,biblioteca,copertina
Chitarra:corde,suonare,musica,plettro,strumento
Vulcano:lava,eruzione,Etna,cratere,montagna
Piramide:Egitto,faraone,deserto,triangolo,mummia
Colosseo:Roma,gladiatori,antico,anfiteatro,monumento
Venezia:canali,gondola,acqua,maschere,laguna
Luna:notte,cielo,satellite,piena,astronauta
Arcobaleno:colori,pioggia,sole,cielo,sette
Pirata:nave,tesoro,benda,uncino,pappagallo
Re:corona,trono,regina,castello,regno
Mago:bacchetta,incantesimo,cilindro,coniglio,trucco
Sirena:mare,coda,pesce,donna,canto
Ape:miele,pungere,fiore,alveare,giallo
Elefante:proboscide,grande,zanne,Africa,grigio
Pinguino:ghiaccio,Polo,uccello,nuotare,freddo
Ragno:ragnatela,zampe,otto,insetto,paura
Giraffa:collo,alta,macchie,Africa,foglie
Cuoco:cucinare,ristorante,cappello,chef,piatti
Postino:lettere,posta,pacco,consegnare,cassetta
Ambulanza:ospedale,sirena,soccorso,ferito,118
Semaforo:rosso,verde,giallo,strada,incrocio
Valigia:viaggio,vestiti,bagaglio,partire,vacanza
Regalo:pacco,fiocco,compleanno,scartare,dono
Candela:cera,fiamma,luce,accendere,torta
Sveglia:mattina,suonare,alzarsi,dormire,ora
Cuscino:letto,testa,morbido,dormire,piume
Forbici:tagliare,carta,lame,sarta,punta
Occhiali:vedere,lenti,naso,vista,sole
Spazzolino:denti,dentifricio,lavare,setole,bagno
Lavatrice:panni,bucato,lavare,detersivo,centrifuga
Computer:tastiera,schermo,mouse,internet,programma
Televisione:schermo,telecomando,canale,guardare,programma
Fotografia:immagine,scattare,macchina,sorriso,ricordo
Cinema:film,schermo,popcorn,biglietto,sala
Circo:clown,tendone,acrobata,leoni,spettacolo
Ospedale:medico,malato,letto,infermiere,cura
Supermercato:spesa,carrello,cassa,comprare,scaffali
Montagna:vetta,alta,scalare,neve,Alpi
Isola:mare,terra,acqua,circondata,Sicilia
Deserto:sabbia,caldo,cammello,dune,Sahara
Fiume:acqua,scorrere,ponte,foce,sorgente
Castello:re,torre,medioevo,fossato,principessa
Compleanno:torta,candeline,auguri,anni,festa
Vacanza:ferie,estate,viaggio,riposo,lavoro
Sogno:dormire,notte,incubo,desiderio,letto
Segreto:nascondere,dire,confidare,mistero,nessuno
Eco:voce,ripetere,montagna,suono,rimbombo
Ombra:sole,scuro,luce,sagoma,fresco
Solletico:ridere,piedi,ascelle,toccare,dita
Sbadiglio:sonno,bocca,noia,contagioso,stanco
Mela:frutto,rossa,Biancaneve,torta,verme
Banana:gialla,scimmia,buccia,frutto,tropicale
Arancia:spremuta,agrume,Sicilia,vitamina,spicchi
Limone:giallo,aspro,agrume,tè,granita
Fragola:rossa,panna,frutto,primavera,bosco
Ciliegia:rossa,nocciolo,coppia,torta,maggio
Uva:vino,grappolo,acino,vendemmia,vite
Anguria:rossa,verde,semi,estate,fetta
Pesca:frutto,nocciolo,estate,arancione,tè
Ananas:tropicale,pizza,foglie,frutto,fette
Cocco:palma,latte,bianco,isola,guscio
Kiwi:verde,peloso,Nuova Zelanda,frutto,uccello
Pera:frutto,formaggio,contadino,cotta,albero
Castagna:autunno,riccio,arrosto,bosco,padella
Noce:guscio,schiacciare,scoiattolo,frutta secca,Natale
Pomodoro:rosso,sugo,insalata,pasta,ortaggio
Patata:fritta,buccia,forno,purè,tubero
Carota:arancione,coniglio,occhi,radice,insalata
Cipolla:piangere,strati,tagliare,occhi,soffritto
Aglio:vampiro,spicchio,odore,alito,olio
Zucca:Halloween,arancione,Cenerentola,semi,carrozza
Peperoncino:piccante,rosso,Calabria,bruciare,bocca
Insalata:verde,condire,olio,foglie,contorno
Carciofo:spine,foglie,cuore,verde,Roma
Melanzana:viola,parmigiana,ortaggio,fritta,Sicilia
Spinaci:verdi,ferro,verdura,foglie,muscoli
Piselli:verdi,baccello,palline,principessa,contorno
Fagioli:legumi,pasta,scatola,minestra,aria
Lenticchie:Capodanno,cotechino,soldi,legumi,fortuna
Fungo:bosco,velenoso,cappello,risotto,porcino
Pane:farina,forno,fetta,mollica,fornaio
Burro:pane,latte,marmellata,fritto,spalmare
Latte:mucca,bianco,colazione,bere,formaggio
Formaggio:topo,latte,buchi,parmigiano,stagionato
Uovo:gallina,guscio,tuorlo,frittata,Pasqua
Prosciutto:maiale,cotto,crudo,melone,fetta
Salsiccia:maiale,griglia,carne,panino,budello
Bistecca:carne,griglia,sangue,Firenze,mucca
Hamburger:panino,carne,americano,patatine,ketchup
Polpetta:carne,rotonda,sugo,nonna,fritta
Spaghetti:pasta,lunghi,forchetta,carbonara,sugo
Lasagne:forno,strati,besciamella,ragù,domenica
Risotto:Milano,zafferano,riso,mescolare,brodo
Gnocchi:patate,giovedì,sugo,pasta,rigare
Polenta:gialla,mais,nord,paiolo,mescolare
Minestra:brodo,cucchiaio,verdure,calda,piatto
Sushi:Giappone,pesce,crudo,riso,bacchette
Popcorn:cinema,mais,scoppiare,salati,film
Patatine:fritte,sale,ketchup,sacchetto,croccanti
Cioccolato:cacao,fondente,dolce,tavoletta,Svizzera
Tiramisù:mascarpone,savoiardi,caffè,dolce,cacao
Torta:compleanno,candeline,dolce,fetta,forno
Biscotto:latte,colazione,inzuppare,forno,dolce
Cornetto:bar,colazione,cappuccino,crema,sfoglia
Miele:ape,dolce,orso,giallo,alveare
Marmellata:frutta,vasetto,pane,spalmare,colazione
Zucchero:dolce,bianco,caffè,zolletta,canna
Sale:bianco,mare,pepe,cucina,saporito
Olio:oliva,condire,friggere,insalata,extravergine
Aceto:vino,insalata,aspro,balsamico,olio
Farina:pane,bianca,mulino,grano,impastare
Caramella:dolce,succhiare,carta,bambini,zucchero
Lecca-lecca:bastoncino,caramella,dolce,succhiare,rotondo
Zucchero filato:rosa,luna park,bastoncino,appiccicoso,dolce
Vino:uva,rosso,bottiglia,bicchiere,ubriaco
Birra:schiuma,bionda,Germania,malto,boccale
Tè:bustina,inglese,cinque,tazza,infuso
Acqua:bere,rubinetto,bottiglia,sete,naturale
Aranciata:bollicine,bibita,frizzante,arancia,lattina
Spumante:brindisi,tappo,bollicine,Capodanno,bottiglia
Cappuccino:schiuma,latte,bar,colazione,caffè
Colazione:mattina,latte,biscotti,pasto,svegliarsi
Merenda:pomeriggio,bambini,scuola,spuntino,pane
Cena:sera,mangiare,tavola,pasto,ristorante
Ricetta:cucina,ingredienti,cuoco,medico,preparare
Dieta:dimagrire,mangiare,peso,verdura,bilancia
Forchetta:coltello,posata,denti,pasta,infilzare
Coltello:tagliare,lama,forchetta,affilato,posata
Cucchiaio:minestra,posata,forchetta,argento,brodo
Bicchiere:bere,vetro,acqua,tavola,vino
Bottiglia:vetro,tappo,vino,acqua,plastica
Piatto:tavola,mangiare,ceramica,lavare,rotondo
Pentola:cucina,coperchio,acqua,bollire,fuoco
Padella:friggere,cucina,manico,frittata,antiaderente
Forno:cucina,caldo,torta,arrosto,gradi
Tovaglia:tavola,apparecchiare,stoffa,macchia,quadretti
Tovagliolo:bocca,pulirsi,tavola,carta,ginocchia
Cavatappi:bottiglia,vino,sughero,aprire,girare
Tostapane:fette,colazione,bruciare,caldo,elettrico
Frullatore:frutta,lame,cucina,rumore,liquido
Microonde:scaldare,cucina,minuti,forno,elettrodomestico
Lavastoviglie:piatti,cucina,sporchi,detersivo,elettrodomestico
Caffettiera:moka,colazione,fornello,macinato,bar
Bilancia:peso,chili,grassi,zodiaco,cucina
Mattarello:pasta,stendere,legno,sfoglia,nonna
Leone:re,criniera,savana,ruggito,foresta
Tigre:strisce,felino,arancione,feroce,giungla
Orso:miele,letargo,peloso,bosco,polare
Lupo:Cappuccetto Rosso,ululare,branco,luna,bosco
Volpe:furba,uva,rossa,coda,gallina
Coniglio:orecchie,carota,saltare,cilindro,tana
Topo:formaggio,gatto,trappola,piccolo,squittire
Cavallo:cavalcare,criniera,galoppo,sella,nitrire
Asino:orecchie,testardo,Pinocchio,ragliare,scuola
Mucca:latte,erba,macchie,muggire,stalla
Pecora:lana,belare,gregge,contare,pastore
Capra:latte,barba,corna,formaggio,belare
Maiale:rosa,fango,prosciutto,grugnire,sporco
Gallina:uovo,pollaio,penne,coccodè,gallo
Gallo:mattina,cresta,cantare,pollaio,chicchirichì
Pulcino:giallo,uovo,gallina,piccolo,pio
Anatra:stagno,becco,papera,nuotare,arancia
Oca:piume,gioco,collo,papera,Campidoglio
Cigno:bianco,lago,elegante,collo,anatroccolo
Pavone:coda,ruota,colori,vanitoso,piume
Struzzo:testa,sabbia,uovo,correre,uccello
Fenicottero:rosa,zampa,collo,laguna,uccello
Cicogna:bambini,becco,nido,comignolo,portare
Gabbiano:mare,uccello,porto,bianco,pesce
Aquila:uccello,artigli,montagna,vista,rapace
Gufo:notte,occhi,saggio,uccello,girare
Corvo:nero,uccello,volpe,formaggio,gracchiare
Piccione:piazza,Venezia,uccello,grigio,viaggiatore
Rondine:primavera,nido,coda,volare,migrare
Pappagallo:ripetere,parlare,colorato,pirata,uccello
Canarino:giallo,gabbia,cantare,uccello,miniera
Picchio:becco,albero,legno,buco,battere
Pipistrello:notte,vampiro,testa in giù,ali,grotta
Scoiattolo:ghianda,albero,coda,nocciole,roditore
Riccio:spine,palla,autunno,castagna,animaletto
Talpa:cieca,terra,buco,tunnel,giardino
Castoro:diga,denti,legno,coda,fiume
Marmotta:dormire,montagna,letargo,cioccolato,fischio
Puzzola:odore,bianca e nera,spruzzare,coda,schifo
Scimmia:banana,albero,zoo,imitare,uomo
Gorilla:scimmia,petto,grande,nero,giungla
Canguro:saltare,Australia,marsupio,cucciolo,boxe
Koala:Australia,eucalipto,albero,dormire,peloso
Panda:Cina,bianco e nero,bambù,estinzione,orso
Zebra:strisce,Africa,cavallo,pedonali,savana
Ippopotamo:acqua,bocca,grasso,fiume,Africa
Rinoceronte:corno,Africa,grosso,pelle,caricare
Cammello:deserto,gobbe,sete,Egitto,dromedario
Cervo:corna,bosco,femmina,renna,foresta
Renna:Natale,slitta,corna,naso rosso,Lapponia
Bradipo:lento,albero,dormire,appeso,artigli
Istrice:aculei,pungere,notte,riccio,spine
Coccodrillo:denti,palude,lacrime,borsa,rettile
Tartaruga:lenta,guscio,lepre,ritirarsi,Achille
Lucertola:coda,sole,muro,rettile,staccarsi
Camaleonte:colore,mimetizzarsi,lingua,rettile,cambiare
Serpente:veleno,strisciare,sibilo,Eva,lingua
Rana:stagno,principe,saltare,verde,gracidare
Squalo:denti,mare,pinna,film,pesce
Balena:mare,enorme,Pinocchio,spruzzo,mammifero
Delfino:mare,intelligente,saltare,acquario,mammifero
Foca:palla,ghiaccio,applaudire,mare,baffi
Polpo:tentacoli,otto,inchiostro,mare,ventose
Medusa:mare,pungere,bruciare,trasparente,serpenti
Granchio:chele,laterale,spiaggia,sabbia,pizzicare
Pesce rosso:boccia,acqua,memoria,acquario,vaschetta
Stella marina:mare,cinque,braccia,scoglio,cielo
Cavalluccio marino:mare,coda,maschio,uova,nitrire
Ostrica:perla,guscio,mare,cruda,limone
Conchiglia:spiaggia,mare,orecchio,raccogliere,guscio
Lumaca:lenta,guscio,bava,casa,corna
Verme:mela,terra,pesca,amo,strisciare
Farfalla:ali,bruco,colorata,retino,nuoto
Bruco:farfalla,mela,foglia,verde,strisciare
Mosca:fastidiosa,ronzare,volare,Russia,zuppa
Zanzara:pungere,estate,sangue,prurito,ronzio
Formica:cicala,briciole,lavorare,fila,piccola
Cicala:formica,estate,cantare,albero,caldo
Grillo:Pinocchio,cantare,saltare,coscienza,notte
Coccinella:rossa,puntini,fortuna,sette,nera
Lucciola:luce,notte,estate,sedere,lampeggiare
Scorpione:coda,veleno,zodiaco,deserto,pungere
Dinosauro:estinto,preistoria,enorme,meteorite,fossile
Mammut:elefante,zanne,preistoria,pelo,ghiaccio
Unicorno:corno,cavallo,magico,arcobaleno,bianco
Drago:fuoco,cavaliere,principessa,ali,Cina
Zoo:animali,gabbie,visitare,leoni,biglietto
Guinzaglio:cane,passeggiata,collare,tirare,padrone
Cuccia:cane,dormire,giardino,legno,casetta
Ragnatela:ragno,mosca,filo,soffitta,intrappolare
Nido:uccello,uova,rami,albero,cuculo
Alveare:api,miele,regina,ronzio,celle
Acquario:pesci,vetro,zodiaco,acqua,Genova
Veterinario:animali,medico,cane,curare,vaccino
Pilota:aereo,cabina,guidare,cielo,capitano
Hostess:aereo,cintura,divisa,servire,passeggeri
Astronauta:spazio,Luna,tuta,razzo,gravità
Maestra:scuola,lavagna,bambini,insegnare,compiti
Professore:scuola,interrogare,voti,insegnare,materia
Medico:malato,ospedale,camice,visita,curare
Infermiera:ospedale,puntura,camice,medico,malati
Chirurgo:operare,bisturi,ospedale,mascherina,medico
Farmacista:medicine,ricetta,croce,camice,banco
Avvocato:tribunale,difendere,toga,causa,legge
Giudice:tribunale,martelletto,sentenza,legge,toga
Poliziotto:ladro,arrestare,pistola,divisa,manette
Ladro:rubare,polizia,notte,mascherina,furto
Detective:indagare,lente,indizi,delitto,investigatore
Spia:segreto,nemico,agente,binocolo,infiltrata
Vigile:multa,traffico,fischietto,divisa,strada
Soldato:guerra,esercito,divisa,fucile,marciare
Meccanico:automobile,officina,motore,riparare,tuta
Idraulico:tubi,rubinetto,perdita,bagno,riparare
Elettricista:fili,corrente,lampadina,presa,scossa
Falegname:legno,mobili,sega,Geppetto,martello
Muratore:mattoni,cemento,casa,costruire,cantiere
Imbianchino:pareti,vernice,pennello,scala,bianco
Giardiniere:fiori,piante,tagliare,innaffiare,siepe
Contadino:campo,terra,trattore,seminare,campagna
Pastore:pecore,gregge,cane,montagna,presepe
Pescatore:pesci,canna,barca,rete,mare
Cacciatore:fucile,animali,bosco,sparare,cane
Boscaiolo:alberi,ascia,legna,foresta,tagliare
Fornaio:pane,farina,notte,forno,impastare
Pasticciere:torte,dolci,crema,laboratorio,cioccolato
Pizzaiolo:Napoli,forno,impasto,girare,margherita
Cameriere:ristorante,vassoio,ordinare,mancia,tavolo
Barista:caffè,bancone,cappuccino,servire,cocktail
Macellaio:carne,coltello,bistecca,grembiule,negozio
Parrucchiere:capelli,forbici,taglio,phon,salone
Barbiere:barba,rasoio,capelli,Siviglia,schiuma
Sarto:vestito,ago,cucire,metro,stoffa
Calzolaio:scarpe,suola,riparare,tacco,bottega
Orologiaio:orologi,lancette,riparare,ingranaggi,lente
Giornalista:articolo,notizia,intervista,scrivere,televisione
Scrittore:libro,romanzo,penna,autore,storie
Poeta:versi,rima,Dante,scrivere,Leopardi
Pittore:quadro,pennello,tela,colori,dipingere
Scultore:statua,marmo,scalpello,Michelangelo,artista
Fotografo:macchina,scatto,matrimonio,obiettivo,posa
Attore:film,recitare,teatro,cinema,parte
Regista:film,ciak,attori,cinema,dirigere
Cantante:voce,canzone,microfono,Sanremo,concerto
Ballerina:tutù,punte,danza,scarpette,teatro
Clown:circo,naso rosso,ridere,trucco,palloncini
Giocoliere:palline,circo,aria,mani,birilli
Domatore:leoni,frusta,circo,cerchio,gabbia
Arbitro:partita,fischietto,cartellino,rigore,calcio
Portiere:porta,parare,guanti,rigore,palazzo
Bagnino:spiaggia,salvare,mare,torretta,annegare
Allenatore:squadra,panchina,partita,calcio,schema
Tifoso:squadra,stadio,sciarpa,curva,urlare
Tassista:portare,guidare,tariffa,giallo,aeroporto
Capitano:nave,squadra,fascia,uncino,comandare
Marinaio:nave,mare,ancora,divisa,porto
Scienziato:laboratorio,esperimento,Einstein,camice,scoperta
Inventore:idea,scoprire,brevetto,Leonardo,genio
Archeologo:scavare,antichità,reperti,Egitto,tomba
Sindaco:città,comune,fascia,eletto,municipio
Presidente:Repubblica,capo,Quirinale,eletto,discorso
Papa:Vaticano,bianco,chiesa,Roma,conclave
Suora:convento,velo,preghiera,monaca,chiesa
Prete:chiesa,messa,confessione,parrocchia,predica
Regina:corona,re,trono,scacchi,ape
Principessa:castello,principe,corona,favola,ballo
Principe:azzurro,cavallo,re,favola,rana
Cavaliere:armatura,spada,cavallo,castello,lancia
Strega:scopa,cappello,pozione,naso,magia
Fata:bacchetta,Turchina,ali,desideri,magia
Fantasma:lenzuolo,castello,spaventare,invisibile,catene
Vampiro:sangue,denti,Dracula,aglio,bara
Mummia:Egitto,bende,sarcofago,piramide,faraone
Zombie:morto,cervello,camminare,film,cimitero
Alieno:spazio,verde,astronave,Marte,extraterrestre
Robot:metallo,macchina,elettronico,futuro,automatico
Scheletro:ossa,morto,Halloween,corpo,armadio
Nonna:nipote,torta,anziana,mamma,lana
Nonno:nipote,vecchio,papà,bastone,storie
Neonato:piangere,pannolino,culla,piccolo,latte
Gemelli:uguali,due,fratelli,nascere,zodiaco
Babysitter:bambini,genitori,sera,pagare,badare
Sposa:bianco,matrimonio,velo,bouquet,altare
Turista:viaggio,mappa,fotografie,visitare,guida
Naufrago:isola,nave,mare,zattera,solo
Vichingo:elmo,corna,nave,nord,barba
Gladiatore:Colosseo,arena,Roma,spada,leoni
Faraone:Egitto,piramide,re,mummia,Tutankhamon
Samurai:Giappone,spada,guerriero,onore,armatura
Cowboy:cavallo,cappello,lazo,mucche,western
Letto:dormire,cuscino,camera,lenzuola,notte
Divano:salotto,sedersi,televisione,morbido,poltrona
Sedia:sedersi,tavolo,gambe,schienale,legno
Tavolo:mangiare,sedie,gambe,legno,apparecchiare
Armadio:vestiti,ante,grucce,camera,scheletri
Cassetto:aprire,comodino,calzini,tirare,mobile
Scrivania:studiare,ufficio,computer,sedia,lavorare
Lampadina:luce,vetro,Edison,accendere,idea
Finestra:vetro,aprire,aria,tenda,affacciarsi
Porta:aprire,chiave,maniglia,bussare,entrare
Chiave:serratura,porta,aprire,mazzo,girare
Campanello:suonare,porta,bicicletta,casa,dito
Scala:gradini,salire,pioli,gatto nero,alto
Ascensore:piani,salire,pulsante,palazzo,bloccato
Balcone:affacciarsi,casa,fiori,Giulietta,ringhiera
Tetto:casa,tegole,alto,camino,coprire
Camino:fuoco,legna,Babbo Natale,caldo,fumo
Cantina:vino,sotto,buia,umida,bottiglie
Soffitta:alto,polvere,tetto,vecchio,casa
Bagno:lavarsi,doccia,gabinetto,vasca,specchio
Doccia:acqua,lavarsi,cantare,bagno,shampoo
Vasca:bagno,acqua,schiuma,lavarsi,paperella
Rubinetto:acqua,aprire,lavandino,goccia,chiudere
Sapone:lavarsi,mani,schiuma,bolle,profumo
Asciugamano:bagnato,bagno,spiaggia,doccia,spugna
Dentifricio:denti,spazzolino,menta,tubetto,bianchi
Shampoo:capelli,doccia,schiuma,occhi,lavare
Phon:capelli,asciugare,aria,caldo,parrucchiere
Pettine:capelli,denti,nodi,barbiere,lisciare
Rasoio:barba,lama,tagliarsi,radersi,schiuma
Profumo:odore,spruzzare,bottiglietta,regalo,buono
Rossetto:labbra,trucco,donna,bacio,colore
Carta igienica:bagno,rotolo,strappi,morbida,gabinetto
Tappeto:pavimento,volante,Persia,Aladino,polvere
Tenda:finestra,campeggio,coprire,doccia,circo
Quadro:parete,cornice,pittore,museo,chiodo
Vaso:fiori,rompere,terra,cinese,ceramica
Aspirapolvere:pulire,pavimento,rumore,polvere,elettrodomestico
Scopa:pulire,strega,paletta,pavimento,carte
Ferro da stiro:camicia,pieghe,caldo,vapore,asse
Secchio:acqua,manico,spiaggia,pavimento,pozzo
Spugna:mare,piatti,assorbire,lavare,morbida
Detersivo:lavare,panni,macchie,lavatrice,pulito
Molletta:panni,stendere,filo,bucato,naso
Pattumiera:rifiuti,sacco,gettare,cucina,puzza
Ventilatore:aria,estate,pale,caldo,girare
Condizionatore:fresco,estate,caldo,aria,telecomando
Termosifone:caldo,inverno,acqua,casa,parete
Termometro:febbre,temperatura,gradi,mercurio,misurare
Telecomando:televisione,canale,pulsanti,pile,divano
Radio:musica,ascoltare,canzoni,frequenza,automobile
Antenna:tetto,segnale,televisione,insetto,captare
Citofono:suonare,casa,rispondere,portone,scherzo
Zerbino:porta,piedi,pulire,scarpe,ingresso
Culla:neonato,dondolare,dormire,ninna nanna,piccolo
Coperta:letto,freddo,lana,coprirsi,calda
Poltrona:sedersi,comoda,salotto,braccioli,nonno
Libreria:libri,scaffali,comprare,leggere,mobile
Lucchetto:chiave,chiudere,catena,ponte,innamorati
Cassaforte:soldi,combinazione,ladro,banca,gioielli
Salvadanaio:maiale,monete,rompere,risparmiare,soldi
Martello:chiodo,battere,dito,ferro,attrezzo
Chiodo:martello,parete,quadro,appendere,ferro
Cacciavite:vite,girare,attrezzo,manico,stella
Trapano:buco,muro,rumore,punta,dentista
Sega:legno,tagliare,denti,falegname,albero
Pala:scavare,neve,terra,buco,sabbia
Colla:attaccare,incollare,carta,appiccicosa,stick
Corda:legare,saltare,nodo,scalare,tirare
Catena:anelli,bicicletta,ferro,legare,montagne
Imbuto:versare,bottiglia,liquido,cono,travaso
Torcia:luce,buio,pile,campeggio,accendere
Calamita:ferro,attrarre,frigorifero,poli,metallo
Lente:ingrandire,occhio,detective,vetro,occhiali
Microscopio:piccolo,laboratorio,ingrandire,cellule,vetrino
Telescopio:stelle,pianeti,Galileo,guardare,lontano
Bussola:nord,ago,orientarsi,perdersi,magnetica
Binocolo:guardare,lontano,occhi,uccelli,teatro
Mappamondo:Terra,paesi,girare,geografia,sfera
Mappa:tesoro,strada,cartina,orientarsi,città
Ago:filo,cucire,pungere,pagliaio,siringa
Bottone:camicia,asola,cucire,chiudere,giacca
Gomitolo:lana,gatto,filo,maglia,palla
Cerniera:zip,chiudere,pantaloni,giacca,denti
Camicia:colletto,bottoni,cravatta,stirare,maniche
Cravatta:nodo,collo,elegante,ufficio,camicia
Pantaloni:gambe,cintura,tasche,jeans,vestito
Gonna:donna,gambe,corta,scozzese,vestito
Cappotto:inverno,freddo,lungo,bottoni,lana
Maglione:lana,inverno,nonna,caldo,collo
Pigiama:dormire,letto,notte,comodo,palazzo
Mutande:intimo,sotto,sedere,pantaloni,cassetto
Calzini:piedi,scarpe,buco,paio,lavatrice
Scarpe:piedi,lacci,numero,tacco,camminare
Stivali:gatto,pioggia,piedi,gomma,alti
Ciabatte:piedi,casa,pantofole,comode,mare
Tacchi:alti,donna,scarpe,spillo,eleganti
Guanti:mani,freddo,dita,lana,portiere
Sciarpa:collo,freddo,lana,tifoso,inverno
Cappello:testa,sole,paglia,falda,cilindro
Casco:testa,moto,protezione,sicurezza,cantiere
Corona:re,testa,oro,regina,denti
Maschera:Carnevale,viso,coprire,Venezia,nascondere
Parrucca:capelli,finti,testa,calvo,pagliaccio
Cintura:pantaloni,buchi,sicurezza,fibbia,vita
Costume:mare,piscina,Carnevale,estate,bagno
Anello:dito,oro,matrimonio,fidanzamento,signore
Collana:collo,perle,gioiello,oro,donna
Orecchini:lobi,buchi,gioielli,donna,pendenti
Diamante:prezioso,anello,duro,brillante,gioiello
Perla:ostrica,collana,bianca,preziosa,mare
Portafoglio:soldi,tasca,documenti,pelle,rubare
Borsa:donna,manico,spalla,oggetti,spesa
Zaino:spalle,scuola,libri,montagna,pesante
Tasca:pantaloni,mani,fazzoletto,cellulare,buco
Fazzoletto:naso,raffreddore,soffiare,carta,lacrime
Tatuaggio:pelle,inchiostro,disegno,ago,permanente
Barba:uomo,radersi,viso,peli,Babbo Natale
Baffi:labbro,gatto,peli,uomo,viso
Capelli:testa,biondi,pettinare,tagliare,calvo
Occhio:vedere,palpebra,viso,ciglia,azzurro
Naso:respirare,viso,odore,Pinocchio,raffreddore
Orecchio:sentire,testa,lobo,Van Gogh,rumore
Bocca:parlare,labbra,denti,mangiare,bacio
Lingua:bocca,gusto,straniera,parlare,leccare
Dente:bocca,topolino,carie,masticare,spazzolino
Mano:dita,cinque,stringere,braccio,guanto
Pollice:dito,autostop,mano,verde,succhiare
Piede:scarpa,dita,gamba,calcio,puzza
Ginocchio:gamba,piegare,sbucciato,articolazione,cadere
Gomito:braccio,piegare,articolazione,tavola,punta
Pancia:mangiare,grassa,ombelico,mal di,corpo
Cuore:amore,battito,rosso,sangue,San Valentino
Cervello:pensare,testa,intelligente,neuroni,mente
Sangue:rosso,vene,ferita,vampiro,donare
Muscolo:palestra,braccio,forza,corpo,pesi
Ossa:scheletro,cane,rompere,gesso,corpo
Unghia:dito,smalto,tagliare,mangiarsi,lima
Lacrima:piangere,occhio,triste,goccia,salata
Quaderno:scuola,righe,scrivere,quadretti,fogli
Penna:scrivere,inchiostro,blu,scuola,biro
Matita:disegnare,temperino,grafite,gomma,legno
Gomma:cancellare,matita,masticare,bucare,ruota
Righello:misurare,dritto,centimetri,scuola,linea
Lavagna:gesso,maestra,scuola,nera,cancellare
Astuccio:penne,matite,scuola,zip,pennarelli
Compito:scuola,casa,pomeriggio,classe,esercizi
Interrogazione:professore,voto,paura,scuola,domande
Pagella:voti,scuola,genitori,quadrimestre,promosso
Ricreazione:scuola,campanella,merenda,cortile,pausa
Dizionario:parole,significato,alfabetico,libro,traduzione
Biblioteca:libri,silenzio,leggere,prestito,scaffali
Università:laurea,studiare,esami,studenti,facoltà
Laurea:università,tesi,alloro,studente,festa
Esame:studiare,ansia,voto,promosso,domande
Matematica:numeri,scuola,problemi,calcoli,tabelline
Geometria:triangolo,cerchio,scuola,figure,area
Storia:passato,scuola,guerre,date,romani
Geografia:mappa,fiumi,capitali,scuola,montagne
Alfabeto:lettere,ventuno,A,Z,scrivere
Calcolatrice:numeri,matematica,conti,tasti,somma
Compasso:cerchio,punta,geometria,disegnare,scuola
Lettera:busta,francobollo,scrivere,postino,alfabeto
Francobollo:lettera,leccare,posta,collezione,busta
Cartolina:vacanza,saluti,spedire,mare,francobollo
Giornale:notizie,leggere,carta,edicola,articolo
Fumetto:vignette,disegni,eroi,leggere,nuvoletta
Romanzo:libro,storia,scrittore,capitoli,leggere
Poesia:versi,rima,poeta,memoria,Leopardi
Favola:morale,animali,bambini,Esopo,c'era una volta
Agenda:appuntamenti,giorni,scrivere,anno,impegni
Calendario:mesi,giorni,anno,parete,date
Sedia a dondolo:nonna,oscillare,veranda,legno,relax
Automobile:guidare,ruote,motore,strada,volante
Autobus:fermata,biglietto,passeggeri,città,autista
Camion:grande,trasportare,autostrada,merci,rimorchio
Moto:due ruote,casco,veloce,motore,impennare
Taxi:giallo,bianco,pagare,portare,chiamare
Metropolitana:sottoterra,treno,città,linea,fermata
Tram:binari,città,Milano,elettrico,rotaie
Elicottero:pale,volare,girare,atterrare,soccorso
Mongolfiera:aria calda,volare,cesto,pallone,cielo
Razzo:spazio,Luna,Marte,astronauta,lancio
Nave:mare,capitano,crociera,porto,grande
Barca:mare,remi,vela,acqua,pescatore
Sottomarino:mare,periscopio,immersione,giallo,militare
Gondola:Venezia,remo,canale,barca,cappello
Zattera:tronchi,naufrago,mare,galleggiare,legno
Canoa:remo,fiume,pagaia,acqua,sport
Trattore:contadino,campo,ruote,campagna,arare
Ruspa:scavare,cantiere,terra,gialla,macchina
Gru:cantiere,alta,sollevare,uccello,braccio
Monopattino:ruote,elettrico,piede,marciapiede,manubrio
Skateboard:ruote,tavola,acrobazie,rampa,equilibrio
Slitta:neve,renne,cani,Babbo Natale,scivolare
Funivia:montagna,cabina,cavo,sciatori,salire
Volante:automobile,girare,mani,guidare,rotondo
Ruota:rotonda,girare,bicicletta,panoramica,gomma
Freno:fermarsi,pedale,automobile,mano,rallentare
Benzina:distributore,automobile,pieno,serbatoio,carburante
Targa:automobile,numeri,lettere,metallo,multa
Patente:guidare,esame,documento,diciotto,automobile
Multa:vigile,pagare,divieto,parcheggio,velocità
Parcheggio:automobile,posto,strisce,pagare,cercare
Autostrada:casello,veloce,corsie,pedaggio,camion
Traffico:automobili,coda,clacson,ora di punta,fermi
Clacson:suonare,automobile,rumore,traffico,volante
Galleria:buio,montagna,treno,arte,autostrada
Ponte:fiume,attraversare,Messina,sospeso,vacanza
Stazione:treni,binario,partenza,biglietto,spaziale
Aeroporto:aerei,valigie,decollo,controlli,viaggio
Porto:navi,mare,attraccare,Genova,molo
Faro:mare,luce,navi,automobile,scogli
Biglietto:treno,comprare,cinema,ingresso,auguri
Passaporto:documento,frontiera,viaggio,estero,timbro
Albergo:camere,dormire,stelle,vacanza,portiere
Campeggio:tenda,sacco a pelo,natura,roulotte,vacanza
Crociera:nave,vacanza,mare,porti,Mediterraneo
Mare:acqua,sale,onde,spiaggia,nuotare
Onda:mare,surf,acqua,alta,radio
Lago:acqua,Garda,dolce,pesca,calmo
Cascata:acqua,cadere,Niagara,roccia,fiume
Bosco:alberi,funghi,lupo,Cappuccetto Rosso,foglie
Giungla:liane,tigre,fitta,tropicale,alberi
Prato:erba,verde,fiori,tagliare,picnic
Grotta:buia,pipistrelli,stalattiti,preistoria,orso
Ghiacciaio:montagna,freddo,sciogliersi,neve,Alpi
Iceberg:ghiaccio,Titanic,punta,mare,nave
Polo Nord:freddo,Babbo Natale,orso,ghiaccio,bussola
Spazio:stelle,pianeti,astronauta,vuoto,universo
Sole:caldo,giallo,raggi,cielo,abbronzarsi
Stella:cielo,notte,brillare,cadente,cinque punte
Terra:pianeta,mondo,sfera,azzurra,abitare
Marte:pianeta,rosso,marziani,dio,guerra
Cometa:coda,Natale,cielo,Re Magi,stella
Eclissi:Sole,Luna,oscurare,occhiali,rara
Nuvola:cielo,bianca,pioggia,soffice,grigia
Pioggia:ombrello,bagnare,gocce,nuvole,pozzanghera
Temporale:tuoni,lampi,pioggia,nuvole,paura
Fulmine:temporale,cielo,elettricità,tuono,albero
Vento:soffiare,foglie,aria,vela,aquilone
Nebbia:vedere,Milano,grigia,fari,fitta
Grandine:ghiaccio,palline,automobili,cadere,danni
Ghiaccio:freddo,acqua,scivolare,cubetto,pattinare
Pupazzo di neve:carota,inverno,palle,sciogliersi,sciarpa
Tornado:vento,vortice,distruggere,America,imbuto
Terremoto:tremare,terra,scossa,crollo,Richter
Primavera:stagione,fiori,rondini,marzo,allergia
Estate:caldo,mare,vacanza,agosto,sole
Autunno:foglie,castagne,scuola,stagione,ottobre
Inverno:freddo,neve,dicembre,stagione,cappotto
Alba:sole,mattina,sorgere,presto,cielo
Tramonto:sole,sera,rosso,mare,romantico
Notte:buio,dormire,Luna,stelle,giorno
Domenica:riposo,settimana,messa,pranzo,giorno
Lunedì:settimana,lavoro,primo,giorno,odiare
Fiore:petali,profumo,giardino,mazzo,vaso
Rosa:spine,fiore,colore,rossa,innamorati
Margherita:pizza,petali,m'ama,fiore,bianca
Girasole:giallo,fiore,semi,Van Gogh,seguire
Tulipano:Olanda,fiore,primavera,bulbo,colorato
Cactus:deserto,spine,verde,pianta,acqua
Albero:foglie,tronco,rami,bosco,Natale
Foglia:albero,verde,autunno,cadere,ramo
Radice:terra,pianta,sotto,quadrata,dente
Seme:piantare,terra,crescere,frutto,germogliare
Erba:verde,prato,tagliare,mucca,giardino
Quadrifoglio:fortuna,quattro,verde,trovare,raro
Palma:spiaggia,cocco,isola,tropicale,Pasqua
Giardino:fiori,erba,casa,Eden,siepe
Orto:verdure,coltivare,zappa,pomodori,terra
Serra:piante,vetro,calda,coltivare,effetto
Pozzo:acqua,secchio,profondo,desideri,Petrolio
Fontana:acqua,piazza,moneta,Trevi,zampillo
Mulino:vento,farina,acqua,pale,Don Chisciotte
Fattoria:animali,mucche,contadino,campagna,zio
Spaventapasseri:campo,paglia,uccelli,corvi,mago di Oz
Pallone:calcio,rotondo,gonfiare,cuoio,rimbalzare
Tennis:racchetta,rete,pallina,set,terra rossa
Basket:canestro,palla,alti,schiacciare,americano
Pallavolo:rete,schiacciata,battuta,sei,palla
Nuoto:piscina,acqua,stile libero,cuffia,rana
Sci:neve,montagna,bastoncini,discesa,pista
Pugilato:guantoni,ring,pugni,tappeto,combattere
Golf:mazza,buca,prato,pallina,ricchi
Rugby:palla ovale,meta,mischia,placcare,fango
Scherma:spada,maschera,fioretto,stoccata,duello
Judo:cintura,Giappone,tatami,lotta,arti marziali
Ginnastica:palestra,corpo,capriola,esercizi,ritmica
Maratona:correre,quarantadue,chilometri,Atene,fatica
Surf:onda,tavola,mare,Hawaii,equilibrio
Pattinaggio:ghiaccio,lame,scivolare,pista,rotelle
Ciclismo:bicicletta,Giro,maglia rosa,salita,pedalare
Bowling:birilli,palla,strike,scarpe,pista
Biliardo:palle,stecca,buche,verde,tavolo
Freccette:bersaglio,lanciare,centro,pub,punta
Palestra:pesi,muscoli,ginnastica,allenarsi,sudare
Stadio:partita,tifosi,calcio,curva,campo
Olimpiadi:medaglie,cerchi,quattro anni,atleti,fiaccola
Medaglia:oro,vincere,collo,gara,bronzo
Coppa:vincere,campionato,trofeo,gelato,mondo
Rigore:calcio,portiere,undici metri,dischetto,fallo
Gol:porta,calcio,segnare,rete,esultare
Fuorigioco:calcio,guardalinee,difensori,attaccante,regola
Scacchi:re,regina,matto,scacchiera,torre
Dado:sei,lanciare,facce,numeri,brodo
Carte:mazzo,giocare,briscola,scopa,mescolare
Briscola:carte,seme,asso,giocare,punti
Poker:carte,bluff,fiches,assi,scala reale
Puzzle:pezzi,incastrare,comporre,immagine,pazienza
Cruciverba:parole,definizioni,orizzontali,verticali,caselle
Nascondino:contare,cercare,tana,giocare,bambini
Mosca cieca:bendato,occhi,toccare,gioco,bambini
Acchiapparella:correre,toccare,gioco,prendere,bambini
Tiro alla fune:corda,tirare,squadre,forza,gioco
Aquilone:vento,filo,volare,coda,spiaggia
Trottola:girare,spago,giocattolo,punta,legno
Altalena:spingere,parco,dondolare,catene,giochi
Scivolo:parco,scendere,bambini,giochi,piscina
Bambola:bambina,giocattolo,pettinare,plastica,vestire
Orsacchiotto:peluche,abbracciare,bambino,morbido,letto
Marionetta:fili,Pinocchio,teatro,legno,muovere
Palloncino:gonfiare,scoppiare,festa,elio,volare
Bolla di sapone:soffiare,scoppiare,trasparente,volare,acqua
Videogioco:console,schermo,livelli,joystick,giocare
Luna park:giostre,zucchero filato,ruota,montagne russe,divertimento
Giostra:cavalli,girare,luna park,bambini,musica
Montagne russe:luna park,velocità,urlare,vagoni,discesa
Festa:amici,musica,ballare,invitati,compleanno
Invito:festa,partecipare,amici,biglietto,rispondere
Carnevale:maschere,coriandoli,febbraio,Venezia,scherzo
Coriandoli:Carnevale,carta,colorati,lanciare,pezzettini
Pasqua:uovo,colomba,primavera,coniglio,Gesù
Befana:scopa,calza,carbone,gennaio,naso
Capodanno:mezzanotte,botti,lenticchie,anno,festa
Ferragosto:agosto,mare,vacanza,quindici,estate
Halloween:zucca,dolcetto,ottobre,strega,scherzetto
San Valentino:innamorati,febbraio,cuore,cioccolatini,fidanzati
Presepe:Natale,Gesù,statuine,capanna,pastori
Albero di Natale:palline,luci,abete,regali,puntale
Babbo Natale:renne,regali,barba,rosso,camino
Stella cadente:desiderio,agosto,San Lorenzo,notte,cielo
Fuochi d'artificio:cielo,scoppiare,Capodanno,colori,botti
Brindisi:bicchieri,cin cin,spumante,Puglia,alzare
Battesimo:acqua,neonato,chiesa,padrino,prete
Anniversario:data,anni,matrimonio,festeggiare,ricorrenza
Luna di miele:matrimonio,viaggio,sposi,romantica,dopo
Fidanzato:amore,coppia,ragazza,anello,insieme
Bacio:labbra,amore,rana,cioccolatino,guancia
Abbraccio:braccia,stringere,affetto,caldo,amico
Amore:cuore,innamorati,Cupido,sentimento,bacio
Amicizia:fidarsi,insieme,compagni,volersi bene,amici
Famiglia:genitori,figli,casa,parenti,mamma
Pianoforte:tasti,bianchi,neri,suonare,coda
Violino:archetto,corde,spalla,suonare,Stradivari
Batteria:tamburo,bacchette,piatti,ritmo,carica
Tromba:soffiare,suonare,ottone,squillo,jazz
Flauto:soffiare,buchi,suonare,scuola,magico
Fisarmonica:mantice,tasti,suonare,folk,aprire
Tamburo:battere,bacchette,suonare,ritmo,banda
Campana:suonare,chiesa,din don,campanile,Pasqua
Orchestra:direttore,musicisti,strumenti,concerto,violini
Concerto:musica,cantante,palco,biglietto,pubblico
Canzone:cantare,musica,parole,Sanremo,ritornello
Microfono:cantare,voce,parlare,palco,karaoke
Karaoke:cantare,testo,microfono,base,schermo
Discoteca:ballare,musica,notte,luci,ragazzi
Danza:ballare,classica,punte,musica,passi
Tango:Argentina,ballo,coppia,rosa,passione
Valzer:Vienna,ballo,coppia,girare,Strauss
Opera:teatro,Verdi,cantare,lirica,soprano
Teatro:palco,attori,sipario,spettacolo,commedia
Sipario:teatro,rosso,aprire,calare,palco
Film:cinema,attori,guardare,regista,popcorn
Cartone animato:disegni,bambini,televisione,personaggi,guardare
Telegiornale:notizie,giornalista,sera,televisione,sigla
Pubblicità:televisione,prodotto,interrompere,spot,vendere
Museo:quadri,visitare,statue,biglietto,arte
Statua:marmo,David,immobile,piazza,scultore
Gioconda:Leonardo,Louvre,sorriso,quadro,Monna Lisa
Trapezio:circo,acrobata,altalena,volare,geometria
Magia:mago,trucco,bacchetta,coniglio,cilindro
Trucco:mago,rossetto,viso,segreto,ombretto
Autografo:firma,famoso,penna,cantante,chiedere
Fotocamera:scatto,immagine,obiettivo,flash,ritratto
Selfie:foto,telefono,sé stessi,braccio,bastone
Internet:rete,computer,navigare,sito,connessione
Password:segreta,parola,accesso,dimenticare,computer
Tastiera:computer,scrivere,lettere,tasti,pianoforte
Mouse:computer,topo,cliccare,mano,puntatore
Stampante:carta,computer,inchiostro,fogli,colori
Schermo:computer,televisione,guardare,cinema,piatto
Virus:malattia,computer,influenza,contagioso,vaccino
Messaggio:telefono,scrivere,inviare,rispondere,bottiglia
Cuffie:musica,orecchie,ascoltare,filo,volume
Caricabatterie:telefono,presa,cavo,scarico,corrente
Batteria scarica:telefono,energia,presa,spegnersi,percentuale
Satellite:spazio,orbita,Terra,Luna,segnale
Elettricità:corrente,scossa,luce,fili,presa
Pila:energia,telecomando,Volta,carica,torcia
Motore:automobile,benzina,rumore,cavalli,potenza
Soldi:banca,comprare,portafoglio,monete,ricco
Moneta:metallo,euro,testa o croce,spiccioli,fontana
Banca:soldi,rapina,conto,sportello,prestito
Bancomat:soldi,codice,prelevare,carta,sportello
Assegno:banca,firmare,pagare,scoperto,scrivere
Lotteria:vincere,biglietto,numeri,fortuna,estrazione
Scontrino:negozio,pagare,cassa,ricevuta,carta
Sconto:prezzo,saldi,meno,negozio,percentuale
Saldi:sconti,negozi,vestiti,gennaio,prezzi
Mercato:bancarelle,frutta,spesa,comprare,piazza
Carrello:supermercato,spesa,spingere,ruote,moneta
Negozio:comprare,vetrina,commesso,vendere,cassa
Vetrina:negozio,vetro,manichino,guardare,esporre
Manichino:negozio,vestiti,vetrina,finto,fermo
Edicola:giornali,riviste,comprare,figurine,strada
Farmacia:medicine,croce verde,ricetta,comprare,malato
Ristorante:mangiare,cameriere,menù,cuoco,conto
Menù:ristorante,piatti,scegliere,leggere,prezzi
Bar:caffè,bancone,cornetto,aperitivo,colazione
Mancia:cameriere,soldi,ristorante,lasciare,servizio
Lavoro:ufficio,stipendio,colleghi,capo,faticare
Stipendio:lavoro,soldi,mese,guadagnare,capo
Sciopero:lavoro,treni,protestare,sindacato,fermi
Riunione:ufficio,colleghi,tavolo,noiosa,parlare
Ufficio:lavoro,scrivania,colleghi,computer,capo
Fabbrica:operai,produrre,macchine,lavoro,ciminiera
Pensione:lavoro,anziani,smettere,soldi,nonni
Collega:lavoro,ufficio,insieme,compagno,scrivania
Tasse:pagare,Stato,soldi,evasore,odiare
Tribunale:giudice,avvocato,processo,imputato,legge
Prigione:sbarre,ladro,evadere,cella,carcerato
Manette:polizia,polsi,arrestare,chiave,ladro
Rapina:banca,ladri,pistola,soldi,ostaggio
Impronta:dito,piede,polizia,sabbia,lasciare
Indizio:detective,prova,cercare,mistero,delitto
Tesoro:pirati,mappa,forziere,oro,isola
Isola del tesoro:pirati,mappa,mare,libro,forziere
Spada:cavaliere,duello,roccia,lama,combattere
Scudo:cavaliere,difendersi,spada,proteggere,braccio
Arco:freccia,Robin Hood,bersaglio,tirare,trionfo
Freccia:arco,automobile,bersaglio,indicare,Cupido
Armatura:cavaliere,ferro,medioevo,elmo,pesante
Cannone:sparare,palla,guerra,nave,polvere
Bandiera:tricolore,sventolare,asta,nazione,colori
Guerra:soldati,pace,combattere,armi,nemici
Pace:guerra,colomba,serenità,bandiera,Nobel
Re Artù:spada,roccia,Merlino,tavola rotonda,Lancillotto
Robin Hood:rubare,poveri,arco,foresta,Sherwood
Pinocchio:naso,bugie,Geppetto,legno,burattino
Cenerentola:scarpetta,ballo,zucca,mezzanotte,sorellastre
Biancaneve:nani,mela,specchio,strega,principe
Cappuccetto Rosso:lupo,nonna,bosco,cestino,cacciatore
Bella Addormentata:fuso,principe,bacio,dormire,castello
Aladino:lampada,genio,tappeto,desideri,principessa
Dracula:vampiro,Transilvania,conte,sangue,bara
Giulio Cesare:Roma,Idi di marzo,Bruto,Cleopatra,imperatore
Cleopatra:Egitto,regina,Cesare,naso,Marco Antonio
Napoleone:Francia,imperatore,Waterloo,Elba,basso
Cristoforo Colombo:America,caravelle,scoprire,Genova,1492
Leonardo da Vinci:Gioconda,inventore,Rinascimento,pittore,genio
Dante:Inferno,Commedia,Beatrice,Firenze,poeta
Garibaldi:Mille,camicie rosse,Italia,barba,Risorgimento
Ulisse:Itaca,Troia,Penelope,cavallo,Omero
Ercole:forza,fatiche,dodici,dio,eroe
Noè:arca,diluvio,animali,coppie,Bibbia
Romeo:Giulietta,Verona,balcone,Shakespeare,amore
Roma:capitale,Colosseo,Papa,lupa,Lazio
Milano:Duomo,moda,nebbia,panettone,Lombardia
Napoli:Vesuvio,pizza,Pulcinella,Campania,mare
Firenze:Toscana,Ponte Vecchio,Dante,Arno,bistecca
Torino:Mole,Piemonte,Po,nord,Savoia
Sicilia:isola,Etna,Palermo,cannoli,arancini
Sardegna:isola,mare,Cagliari,mirto,nuraghi
Pompei:Vesuvio,eruzione,rovine,lava,Napoli
Torre di Pisa:pendente,storta,Toscana,campanile,foto
Torre Eiffel:Parigi,Francia,ferro,alta,simbolo
Big Ben:Londra,orologio,campana,torre,Inghilterra
Statua della Libertà:New York,fiaccola,America,verde,corona
Muraglia cinese:lunga,muro,Asia,difesa,spazio
Parigi:Francia,Torre Eiffel,Louvre,capitale,baguette
Londra:Inghilterra,Big Ben,regina,autobus,capitale
New York:America,grattacieli,mela,taxi,Manhattan
Egitto:piramidi,faraoni,Nilo,sfinge,cammelli
Giappone:sushi,Tokyo,samurai,kimono,ciliegi
Cina:muraglia,panda,riso,Pechino,drago
Australia:canguri,Sydney,koala,lontana,isola
Africa:continente,leoni,savana,deserto,caldo
America:Colombo,Stati Uniti,continente,scoprire,cowboy
Spagna:Madrid,toro,flamenco,paella,Barcellona
Grecia:Atene,Partenone,dei,isole,Olimpo
Svizzera:orologi,cioccolato,banche,montagne,neutrale
Brasile:samba,calcio,Rio,Amazzonia,Carnevale
Olanda:tulipani,mulini,Amsterdam,biciclette,zoccoli
Messico:sombrero,tacos,tequila,piccante,cactus
Vaticano:Papa,Roma,San Pietro,Stato,guardie svizzere
Vesuvio:vulcano,Napoli,Pompei,eruzione,Campania
Po:fiume,lungo,Pianura Padana,Torino,Italia
Febbre:termometro,caldo,malato,influenza,letto
Raffreddore:naso,starnuto,fazzoletto,freddo,tosse
Tosse:gola,sciroppo,colpo,raffreddore,bocca
Starnuto:naso,salute,etciù,allergia,raffreddore
Singhiozzo:hic,bere,spavento,trattenere,respiro
Mal di testa:dolore,aspirina,emicrania,fronte,rumore
Puntura:ago,siringa,vaccino,zanzara,infermiera
Cerotto:ferita,taglio,appiccicoso,sangue,ginocchio
Gesso:braccio,rotto,lavagna,firmare,bianco
Medicina:malato,prendere,sciroppo,farmacia,curare
Vaccino:puntura,malattia,braccio,prevenire,virus
Allergia:polline,starnuti,primavera,prurito,reazione
Stampelle:gamba,rotta,camminare,appoggiarsi,gesso
Radiografia:ossa,ospedale,raggi,lastra,frattura
Barella:ospedale,ambulanza,ferito,sdraiato,trasportare
Prurito:grattarsi,zanzara,pelle,allergia,fastidio
Abbronzatura:sole,estate,pelle,crema,mare
Dormire:letto,notte,occhi,sonno,sognare
Mangiare:bocca,fame,cibo,forchetta,tavola
Correre:veloce,gambe,gara,scarpe,camminare
Saltare:alto,corda,gambe,canguro,ostacolo
Volare:ali,uccello,aereo,cielo,alto
Nuotare:acqua,mare,piscina,braccia,pesce
Ballare:musica,discoteca,passi,valzer,muoversi
Cantare:voce,canzone,microfono,doccia,coro
Fischiare:labbra,arbitro,suono,soffiare,melodia
Piangere:lacrime,triste,occhi,cipolla,neonato
Ridere:barzelletta,divertente,felice,comico,solletico
Russare:dormire,rumore,notte,naso,letto
Sognare:dormire,notte,desiderare,incubo,immaginare
Leggere:libro,occhi,parole,pagine,storia
Scrivere:penna,lettere,foglio,mano,parole
Disegnare:matita,foglio,colori,artista,figura
Cucinare:cibo,cuoco,pentola,ricetta,fornelli
Stirare:ferro,camicia,pieghe,vapore,panni
Lavare:acqua,sapone,sporco,pulito,panni
Guidare:automobile,volante,patente,strada,pilota
Telefonare:chiamare,numero,pronto,parlare,rispondere
Viaggiare:valigia,aereo,mondo,turista,partire
Pescare:canna,amo,verme,mare,lago
Sciare:neve,montagna,pista,inverno,scarponi
Pattinare:ghiaccio,rotelle,scivolare,equilibrio,pista
Tuffarsi:acqua,trampolino,piscina,saltare,testa
Arrampicarsi:salire,montagna,albero,corda,mani
Nascondersi:cercare,gioco,trovare,dietro,sparire
Rubare:ladro,prendere,polizia,soldi,furto
Mentire:bugia,verità,Pinocchio,falso,naso
Litigare:urlare,arrabbiati,pace,discutere,fratelli
Sposarsi:matrimonio,anello,chiesa,moglie,sì
Baciare:labbra,amore,bocca,innamorati,guancia
Spingere:tirare,porta,mani,carrello,avanti
Inciampare:cadere,piede,sasso,gradino,camminare
Scivolare:cadere,ghiaccio,buccia,bagnato,banana
Traslocare:casa,scatole,mobili,furgone,cambiare
Apparecchiare:tavola,piatti,tovaglia,posate,mangiare
Applaudire:mani,spettacolo,bravo,battere,pubblico
Votare:elezioni,scheda,urna,politica,scegliere
Pagare:soldi,conto,comprare,cassa,carta
Dimenticare:ricordare,memoria,testa,scordare,perdere
Studiare:libri,scuola,esame,imparare,compiti
Innaffiare:acqua,piante,fiori,giardino,annaffiatoio
Potare:rami,albero,tagliare,forbici,giardiniere
Vendemmia:uva,vino,settembre,raccogliere,grappoli
Mungere:mucca,latte,mani,secchio,stalla
Paura:buio,film,spavento,mostro,coraggio
Felicità:sorriso,contento,emozione,gioia,triste
Tristezza:piangere,felice,emozione,lacrime,infelice
Rabbia:rosso,urlare,emozione,furioso,calmo
Gelosia:amore,fidanzato,tradire,sospetto,invidia
Invidia:verde,desiderare,altri,gelosia,avere
Noia:sbadigliare,niente,fare,divertimento,annoiarsi
Vergogna:rosso,nascondersi,imbarazzo,viso,errore
Coraggio:paura,leone,eroe,affrontare,forte
Fortuna:quadrifoglio,vincere,coccinella,caso,dado
Sfortuna:gatto nero,specchio,diciassette,scala,superstizione
Curiosità:gatto,domande,sapere,scoprire,interesse
Pazienza:aspettare,calma,santo,perdere,tranquillo
Fretta:veloce,ritardo,correre,gattina,tempo
Pigrizia:divano,fare,bradipo,voglia,riposare
Nostalgia:passato,ricordo,mancare,casa,malinconia
Sorpresa:inaspettata,uovo,festa,regalo,stupore
Speranza:verde,ultima,morire,fiducia,futuro
Bugia:verità,naso,Pinocchio,falso,gambe corte
Verità:bugia,giurare,sincero,vero,dire
Promessa:mantenere,giurare,parola,futuro,matrimonio
Scusa:perdono,dispiacere,sbagliare,chiedere,errore
Scherzo:aprile,ridere,pesce,telefono,Carnevale
Pesce d'aprile:scherzo,primo,schiena,carta,mare
Barzelletta:ridere,raccontare,divertente,carabinieri,comico
Indovinello:risposta,soluzione,domanda,pensare,sfinge
Proverbio:saggezza,popolare,detto,nonni,frase
Consiglio:suggerire,aiuto,seguire,dare,parere
Idea:lampadina,pensare,genio,mente,venire
Memoria:ricordare,dimenticare,cervello,elefante,computer
Errore:sbagliare,correggere,rosso,sbaglio,penna
Silenzio:rumore,zitto,biblioteca,parlare,dito
Rumore:forte,silenzio,orecchie,fastidio,sentire
Musica:note,ascoltare,strumenti,canzone,suonare
Tempo:orologio,passare,ore,meteo,denaro
Futuro:domani,passato,dopo,indovina,sfera
Passato:ieri,futuro,storia,ricordi,prima
Mezzanotte:Cenerentola,dodici,notte,Capodanno,orologio
Secolo:cento,anni,storia,lungo,scorso
Minuto:sessanta,secondi,ora,orologio,tempo
Compagno di banco:scuola,vicino,classe,copiare,amico
Mal di denti:dentista,carie,dolore,bocca,guancia
Numero:contare,matematica,cifra,telefono,uno
Zero:niente,numero,tondo,nulla,prima
Tredici:numero,sfortuna,dodici,venerdì,quattordici
Cerchio:rotondo,geometria,compasso,forma,ruota
Triangolo:tre,lati,geometria,angoli,forma
Quadrato:quattro,lati,uguali,geometria,forma
Cubo:sei,facce,dado,geometria,quadrato
Rosso:colore,sangue,semaforo,fuoco,fragola
Blu:colore,cielo,mare,scuro,azzurro
Verde:colore,erba,semaforo,speranza,foglia
Giallo:colore,sole,limone,semaforo,delitto
Nero:colore,buio,bianco,gatto,notte
Bianco:colore,neve,nero,latte,sposa
Arancione:colore,carota,agrume,zucca,tramonto
Viola:colore,melanzana,fiore,lilla,sfortuna
Oro:prezioso,giallo,medaglia,anello,lingotto
Argento:secondo,medaglia,metallo,posate,grigio
Ferro:metallo,ruggine,martello,duro,stiro
Legno:albero,Pinocchio,tavolo,falegname,bruciare
Vetro:finestra,trasparente,rompere,bottiglia,fragile
Plastica:bottiglia,riciclare,inquinare,sacchetto,materiale
Carta:foglio,scrivere,albero,forbici,sasso
Lana:pecora,maglione,gomitolo,caldo,ferri
Seta:baco,Cina,morbida,tessuto,via
Cotone:bianco,morbido,tessuto,pianta,maglietta
Marmo:Carrara,statua,duro,bianco,pietra
Sabbia:spiaggia,deserto,castello,clessidra,granelli
Fuoco:caldo,bruciare,fiamma,pompieri,camino
Fumo:sigaretta,camino,fuoco,grigio,segnali
Ruggine:ferro,vecchio,marrone,metallo,acqua
Polvere:pulire,mobili,starnuto,straccio,grigia
Macchia:sporco,vestito,sugo,lavare,smacchiatore
Buco:vuoto,scavare,calza,nero,trapano
Nodo:corda,legare,scarpe,cravatta,marinaio
Ombrellone:spiaggia,sole,estate,sabbia,ombra
Paletta:secchiello,spiaggia,sabbia,scopa,gelato
Crema solare:spiaggia,scottarsi,protezione,sole,spalmare
Salvagente:mare,galleggiare,nave,annegare,ciambella
Paracadute:aereo,lanciarsi,aprire,cadere,cielo
Ancora:nave,mare,ferro,fondo,marinaio
Remo:barca,acqua,canoa,braccia,legno
Amaca:alberi,dondolare,riposare,estate,appesa
Picnic:prato,cestino,tovaglia,panini,formiche
Barbecue:carne,griglia,brace,giardino,salsicce
Sacco a pelo:tenda,dormire,campeggio,caldo,zip
Rifugio:montagna,sentiero,dormire,alpini,camminata
Valanga:neve,montagna,travolgere,sciatori,cani
Tappo:bottiglia,sughero,chiudere,spumante,basso
Etichetta:prezzo,vestito,bottiglia,nome,galateo
Barattolo:vetro,coperchio,marmellata,chiudere,fagioli
Cestino:rifiuti,carta,merenda,buttare,picnic
Riciclaggio:rifiuti,plastica,vetro,carta,ambiente
Inquinamento:aria,smog,automobili,ambiente,plastica
Petrolio:nero,benzina,pozzo,barile,Arabia
Condominio:appartamenti,riunione,vicini,palazzo,amministratore
Vicino di casa:accanto,rumore,condominio,porta,sale
Affitto:casa,pagare,mese,inquilino,proprietario
Portinaio:palazzo,chiavi,posta,ingresso,condominio
Piazza:città,centro,fontana,mercato,San Marco
Marciapiede:strada,pedoni,camminare,città,lato
Strisce pedonali:attraversare,strada,bianche,zebra,semaforo
Rotonda:traffico,girare,precedenza,cerchio,strada
Lampione:strada,luce,notte,palo,cane
Panchina:parco,sedersi,riserva,legno,anziani
Parco:alberi,bambini,giochi,verde,passeggiata
Cimitero:morti,tombe,fiori,croci,novembre
Chiesa:messa,prete,campane,pregare,altare
Castello di sabbia:spiaggia,secchiello,onda,bambini,costruire
Labirinto:perdersi,uscita,Minotauro,siepi,strada
Mosaico:tessere,colorate,Ravenna,comporre,pavimento
Affresco:parete,dipingere,chiesa,Giotto,soffitto
Cupola:chiesa,tonda,San Pietro,tetto,Brunelleschi
Colonna:tempio,marmo,sostenere,greca,sonora
Trono:re,sedersi,corona,castello,regina
Bacchetta magica:fata,mago,incantesimo,legno,desideri
Sfera di cristallo:futuro,indovina,vetro,leggere,maga
Lampada magica:genio,desideri,Aladino,strofinare,tre
Pozione:strega,bere,magica,calderone,ingredienti
Incantesimo:magia,strega,parole,spezzare,bacchetta
Sirenetta:mare,coda,principe,voce,Copenaghen
Gigante:alto,grande,fagiolo,Golia,enorme
Nano:basso,Biancaneve,piccolo,giardino,sette
Elfo:orecchie,Babbo Natale,bosco,piccolo,aiutante
Angelo:ali,cielo,custode,aureola,bianco
Diavolo:corna,inferno,rosso,forcone,coda
Paradiso:cielo,inferno,angeli,Dante,morire
Inferno:diavolo,fuoco,Dante,girone,caldo
Destino:futuro,scritto,caso,fato,stelle
Oroscopo:segni,stelle,leggere,zodiaco,previsione
Superstizione:gatto nero,fortuna,scala,specchio,cornetto
Ferro di cavallo:fortuna,zoccolo,maniscalco,porta,appendere
Pelle d'oca:brivido,freddo,emozione,peli,paura
Ombelico:pancia,buco,centro,cordone,corpo
Fossetta:guancia,sorriso,mento,viso,buchetto
Occhiolino:strizzare,palpebra,segnale,complice,viso
Linguaccia:bocca,dispetto,leccare,bambini,mostrare
Pugno:mano,chiusa,colpire,boxe,cazzotto
Schiaffo:mano,guancia,colpire,cinque dita,sberla
Calcio d'angolo:bandierina,corner,cross,partita,campo
Cartellino rosso:arbitro,espulso,fallo,calcio,ammonito
Staffetta:testimone,correre,squadra,passare,quattro
Podio:tre,vincitori,gradini,medaglie,primo
Trampolino:tuffo,piscina,saltare,molla,alto
Canestro:basket,palla,rete,due punti,cesto
Bersaglio:centro,freccia,mirare,colpire,cerchi
Fionda:elastico,sasso,Davide,lanciare,monello
Biglie:palline,vetro,giocare,spiaggia,rotolare
Figurine:album,calciatori,scambiare,doppioni,attaccare
Collezione:raccogliere,francobolli,oggetti,passione,serie
Asta:martelletto,offerta,vendere,aggiudicato,bandiera
Eredità:morire,testamento,parenti,soldi,notaio
Testamento:morire,eredità,notaio,scrivere,volontà
Notaio:firma,documento,casa,testamento,contratto
Firma:nome,penna,documento,scrivere,autografo
Intervista:domande,giornalista,microfono,famoso,rispondere
Votazione:scheda,eleggere,scegliere,urna,alzata di mano
Parlamento:politica,leggi,deputati,Roma,seggi
Costituzione:legge,Repubblica,articoli,Italia,1948
Tricolore:bandiera,verde,bianco,rosso,Italia
Inno:Italia,Mameli,cantare,nazionale,mano sul cuore
Frontiera:confine,passaporto,Stato,dogana,passare
Straniero:altro paese,lingua,estero,viaggiare,sconosciuto
Traduttore:lingue,parole,inglese,libro,interprete
Inglese:lingua,Londra,scuola,parlare,tè
Dialetto:lingua,regione,parlare,napoletano,nonni
Rima:poesia,cuore,amore,uguale,verso
Scioglilingua:trentatré,trentini,pronunciare,veloce,difficile
Punto interrogativo:domanda,segno,frase,curvo,fine
Virgola:pausa,frase,punteggiatura,punto,scrivere
Parolaccia:brutta,maleducato,dire,vietata,offendere
Pettegolezzo:parlare,segreto,vicini,sparlare,raccontare
Appuntamento:ora,incontro,agenda,romantico,dentista
Ritardo:orario,treno,aspettare,sveglia,tardi
Fila:aspettare,posta,persone,turno,coda
Sala d'attesa:dottore,riviste,sedie,turno,pazienti
Pronto soccorso:ospedale,emergenza,ambulanza,codice rosso,ferito
Estintore:fuoco,rosso,schiuma,spegnere,parete
Uscita di sicurezza:porta,emergenza,verde,incendio,scappare
Allarme:suonare,ladro,emergenza,sirena,casa
Telecamera:filmare,registrare,sicurezza,video,riprendere
Drone:volare,eliche,telecomando,video,pilotare
Spremiagrumi:arancia,succo,limone,cucina,mattina
Schiaccianoci:Natale,guscio,rompere,balletto,frutta secca
Grattugia:formaggio,parmigiano,cucina,buchi,sfregare
Scolapasta:acqua,buchi,spaghetti,cucina,lavandino
Stuzzicadenti:legno,bocca,pulire,appuntito,olive
Cannuccia:bere,bicchiere,plastica,succhiare,bibita
Ghiacciolo:freddo,estate,leccare,bastoncino,frutta
Granita:ghiaccio,limone,Sicilia,estate,brioche
Panna:latte,montata,fragole,bianca,dolce
Crema:pasticciera,gialla,mani,solare,bignè
Besciamella:latte,farina,burro,lasagne,salsa
Pesto:basilico,Genova,pinoli,verde,mortaio
Carbonara:uova,guanciale,pecorino,Roma,spaghetti
Tortellini:Bologna,brodo,ripieni,pasta,ombelico
Arancino:Sicilia,riso,fritto,ripieno,palla
Mozzarella:bufala,bianca,pizza,latte,caprese
Parmigiano:formaggio,grattugiare,pasta,Emilia,stagionato
Mortadella:Bologna,rosa,pistacchi,panino,salume
Torrone:Natale,mandorle,duro,Cremona,miele
Liquirizia:nera,radice,caramella,Calabria,rotella
Camomilla:dormire,fiore,tisana,calmare,sera
Aperitivo:cena,bar,olive,spritz,amici
Buffet:mangiare,servirsi,tavolo,festa,piedi
Vegetariano:carne,verdura,mangiare,animali,insalata
Appetito:fame,buon,mangiare,voglia,pancia
Avanzi:frigorifero,cena,resto,mangiare,giorno dopo
`.trim().split("\n").map(r=>r.trim().split(/[:,]/));
export const PLACES=lista(`
Aeroporto,Ospedale,Scuola,Spiaggia,Circo,Ristorante,Banca,Cinema,Supermercato,Treno,Nave da crociera,Stazione spaziale,Castello,Museo,Zoo,Piscina
Biblioteca,Stadio,Albergo,Campeggio,Pizzeria,Sottomarino,Fattoria,Luna park,Caserma dei pompieri,Teatro,Palestra,Chiesa,Matrimonio
Villaggio di Babbo Natale,Rifugio di montagna,Parrucchiere,Ufficio postale,Acquario,Nave pirata,Farmacia,Panificio,Mercato,Stazione dei treni,Autobus
Metropolitana,Taxi,Porto,Isola deserta,Vulcano,Foresta,Grotta,Montagne russe,Discoteca,Concerto,Studio televisivo,Set di un film
Redazione di un giornale,Tribunale,Prigione,Commissariato,Municipio,Cantiere,Miniera,Fabbrica di cioccolato,Officina,Autolavaggio,Autogrill
Stazione di servizio,Lavanderia,Sartoria,Gioielleria,Libreria,Negozio di giocattoli,Fioraio,Gelateria,Pasticceria,Pub,Mensa,Asilo,Università
Laboratorio scientifico,Osservatorio astronomico,Studio del dentista,Sala operatoria,Veterinario,Terme,Pista di pattinaggio,Pista da sci
Campo da calcio,Circuito automobilistico,Maneggio,Bowling,Sala giochi,Casinò,Escape room,Casa stregata,Cimitero,Monastero,Piramide
Accampamento di cowboy,Villaggio dei vichinghi,Castello di un vampiro,Base al Polo Nord,Safari,Giungla,Diga,Faro,Mongolfiera,Funivia,Ascensore
Festa di compleanno,Festa di Capodanno,Riunione di condominio,Trasloco,Picnic,Vendemmia,Giardino,Soffitta,Cucina di un ristorante
`);
export const SYL=lista(`
CA,RE,TO,MA,PI,SO,LA,TE,CO,NA,RI,PA,DI,FI,MO,SE,BA,VI,LO,GA,STA,TRA,PRE,CHI,SCA,MEN,CON,PER,ANT,ORE,BRA,CRE,FRI,GRA,PIA,FIO,SPE,STO,SCO,TRO,PRO,BAR
CAR,MAR,PAR,TAR,VER,FER,TER,SAL,VAL,CAL,POL,COL,DOL,CAN,MAN,PAN,VEN,TEN,PEN,FON,MON,TON,BO,BU,CI,DU,FA,FU,GI,GU,LI,LU,ME,MI,MU,NE,NO,PE,PO,RA,RO,RU,SA
SU,TI,TU,VA,VE,VO,ZIO,ZA,GLI,GNO,CHE,GHI,QUA,SCI,TTO,LLA,ZZA,SSI,CCO,RRE
`);
