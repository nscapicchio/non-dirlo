// Mazzo originale di "Non Dirlo!".
// Ogni riga: PAROLA|vietata1,vietata2,vietata3,vietata4,vietata5
(function (root) {
  const raw = {
    quotidiano: { nome: "Vita di tutti i giorni", icona: "🏠", righe: `
Ombrello|pioggia,bagnarsi,aprire,manico,riparo
Spazzolino|denti,dentifricio,bagno,setole,lavare
Sveglia|mattina,suonare,dormire,orologio,alzarsi
Frigorifero|freddo,cucina,cibo,congelatore,conservare
Chiave|porta,serratura,aprire,mazzo,casa
Cuscino|letto,testa,dormire,morbido,federa
Specchio|riflesso,guardarsi,vetro,immagine,bagno
Candela|cera,fiamma,stoppino,luce,compleanno
Scopa|pavimento,spazzare,polvere,strega,paletta
Lavatrice|panni,bucato,cestello,detersivo,centrifuga
Ascensore|piani,salire,scale,pulsante,palazzo
Occhiali|vista,lenti,naso,miope,montatura
Portafoglio|soldi,tasca,carte,banconote,pelle
Divano|salotto,sedersi,cuscini,televisione,comodo
Forbici|tagliare,lame,carta,punta,sarto
Orologio|ora,polso,lancette,tempo,minuti
Pantofole|piedi,casa,ciabatte,comode,calzare
Termosifone|caldo,inverno,riscaldamento,caloria,radiatore
Zaino|spalle,scuola,libri,borsa,montagna
Aspirapolvere|pulire,rumore,sacchetto,tappeto,sporco
Ferro da stiro|camicia,pieghe,vapore,caldo,asse
Doccia|acqua,lavarsi,sapone,bagno,getto
Calzino|piede,scarpa,paio,buco,lavatrice
Sapone|lavare,mani,schiuma,pulito,saponetta
Tenda|finestra,stoffa,campeggio,tirare,sole
Lampadina|luce,interruttore,idea,accendere,bulbo
Armadio|vestiti,ante,appendere,camera,grucce
Citofono|campanello,portone,suonare,rispondere,condominio
Bolletta|pagare,luce,gas,scadenza,soldi
Coperta|letto,caldo,lana,freddo,divano
Cerniera|zip,chiudere,giacca,pantaloni,denti
Accendino|fuoco,fiamma,sigaretta,gas,accendere
Francobollo|lettera,posta,incollare,collezione,spedire
Guanti|mani,dita,freddo,inverno,lana
Semaforo|rosso,verde,incrocio,strada,giallo
Parcheggio|auto,posto,strisce,sosta,garage
Spesa|supermercato,carrello,comprare,lista,cibo
Trasloco|casa,scatoloni,furgone,spostare,mobili
Vicino|accanto,condominio,casa,porta,pianerottolo
Compleanno|torta,anni,festa,regalo,auguri
Matrimonio|sposi,chiesa,anello,abito,nozze
Appuntamento|incontro,orario,agenda,dentista,vedersi
Ritardo|tardi,orario,aspettare,treno,puntuale
Pisolino|dormire,pomeriggio,riposo,divano,breve
Sbadiglio|bocca,sonno,noia,contagioso,aprire` },

    cibo: { nome: "Cibo e cucina", icona: "🍝", righe: `
Pizza|margherita,forno,pomodoro,mozzarella,Napoli
Tiramisù|mascarpone,caffè,savoiardi,dolce,cacao
Gelato|cono,freddo,estate,gusti,coppetta
Lasagne|forno,sfoglia,ragù,besciamella,strati
Risotto|riso,brodo,mantecare,zafferano,Milano
Caffè|tazzina,moka,espresso,bar,sveglio
Parmigiano|formaggio,grattugiare,Reggio,pasta,forma
Prosciutto|maiale,affettato,crudo,cotto,Parma
Cornetto|colazione,bar,brioche,cappuccino,marmellata
Spaghetti|pasta,forchetta,lunghi,sugo,arrotolare
Minestrone|verdure,zuppa,brodo,cucchiaio,pentola
Cioccolato|cacao,fondente,dolce,tavoletta,latte
Panettone|Natale,uvetta,canditi,Milano,pandoro
Focaccia|olio,Genova,forno,impasto,sale
Carbonara|uova,guanciale,pecorino,Roma,pasta
Pesto|basilico,pinoli,Genova,verde,mortaio
Polenta|mais,farina,giallo,Nord,paiolo
Aceto|insalata,vino,condire,acido,balsamico
Miele|api,dolce,alveare,barattolo,nettare
Yogurt|latte,vasetto,fermenti,colazione,greco
Anguria|estate,semi,rossa,cocomero,fetta
Limone|giallo,aspro,spremere,agrume,succo
Carota|arancione,coniglio,orto,verdura,radice
Cipolla|piangere,soffritto,strati,odore,tagliare
Aglio|spicchio,alito,vampiro,odore,soffritto
Basilico|foglie,pesto,verde,pianta,profumo
Popcorn|cinema,mais,scoppiare,salati,film
Frittata|uova,padella,girare,sbattere,cucinare
Cannolo|Sicilia,ricotta,cialda,dolce,tubo
Arancino|riso,Sicilia,fritto,palla,arancina
Tortellini|brodo,Bologna,ripieno,pasta,ombelico
Mozzarella|bufala,latte,bianca,caprese,Campania
Forchetta|posate,denti,coltello,infilzare,tavola
Pentola|cucinare,coperchio,fuoco,acqua,manici
Ricetta|ingredienti,cucinare,medico,dosi,nonna
Cameriere|ristorante,tavolo,ordinare,mancia,vassoio
Grigliata|carne,carbone,fuoco,barbecue,estate
Aperitivo|bicchiere,stuzzichini,spritz,cena,bar
Dieta|mangiare,peso,dimagrire,calorie,bilancia
Peperoncino|piccante,rosso,Calabria,bruciare,spezia
Sushi|Giappone,riso,pesce,bacchette,alghe
Banana|giallo,scimmia,buccia,frutto,scivolare
Fragola|rossa,frutto,panna,primavera,semini
Pane|forno,farina,fornaio,mollica,crosta
Olio|oliva,condire,frantoio,extravergine,friggere` },

    natura: { nome: "Animali e natura", icona: "🌿", righe: `
Elefante|proboscide,grande,zanne,Africa,orecchie
Giraffa|collo,alta,macchie,Africa,savana
Pinguino|ghiaccio,uccello,Polo,freddo,nuotare
Delfino|mare,intelligente,saltare,mammifero,pinna
Gatto|miao,fusa,felino,baffi,topo
Cane|abbaiare,padrone,guinzaglio,osso,fedele
Ape|miele,pungere,alveare,fiori,ronzio
Ragno|ragnatela,zampe,otto,paura,filo
Canguro|marsupio,saltare,Australia,cucciolo,boxe
Lumaca|lenta,guscio,bava,chiocciola,antenne
Farfalla|ali,bruco,volare,colori,bozzolo
Coccodrillo|denti,fiume,lacrime,rettile,pelle
Gufo|notte,uccello,civetta,occhi,saggio
Balena|enorme,mare,sfiatatoio,cetaceo,Pinocchio
Tartaruga|guscio,lenta,carapace,lepre,longeva
Zanzara|pungere,estate,prurito,sangue,insetto
Lupo|branco,ululare,bosco,pecora,Cappuccetto
Cavallo|galoppo,sella,fantino,criniera,nitrire
Pipistrello|notte,ali,grotta,vampiro,testa in giù
Camaleonte|colore,cambiare,mimetico,lingua,rettile
Arcobaleno|colori,pioggia,sole,sette,cielo
Vulcano|lava,eruzione,Etna,cratere,montagna
Cascata|acqua,fiume,salto,cadere,Niagara
Deserto|sabbia,caldo,cammello,dune,Sahara
Foresta|alberi,bosco,verde,animali,giungla
Fulmine|temporale,tuono,cielo,elettricità,lampo
Neve|bianca,inverno,sciare,fiocchi,pupazzo
Luna|notte,cielo,piena,satellite,astronauta
Stella|cielo,notte,cadente,brillare,cometa
Terremoto|scossa,tremare,sisma,crollo,Richter
Ghiacciaio|ghiaccio,montagna,sciogliersi,freddo,Alpi
Fiume|acqua,scorrere,ponte,riva,foce
Isola|mare,circondata,deserta,terra,Sicilia
Girasole|giallo,fiore,semi,sole,girare
Rosa|fiore,spine,rossa,profumo,amore
Cactus|spine,deserto,pianta,acqua,pungere
Fungo|bosco,porcino,velenoso,cappello,gambo
Quercia|albero,ghianda,grande,forte,legno
Nebbia|vedere,umido,Padana,fitta,autunno
Marea|mare,alta,bassa,luna,acqua
Eclissi|sole,luna,oscurare,ombra,occhiali
Riccio|spine,palla,castagne,letargo,aculei
Scoiattolo|noci,coda,albero,ghiande,roditore
Polpo|tentacoli,otto,mare,inchiostro,insalata
Fenicottero|rosa,gamba,uccello,laguna,lungo` },

    viaggi: { nome: "Luoghi e viaggi", icona: "🧳", righe: `
Venezia|gondola,canali,laguna,carnevale,Veneto
Roma|Colosseo,capitale,Papa,Tevere,Lazio
Parigi|Francia,torre,Eiffel,capitale,amore
Londra|Inghilterra,Big Ben,Tamigi,regina,autobus
Egitto|piramidi,faraoni,Nilo,mummie,sfinge
Giappone|Tokyo,sushi,samurai,Oriente,ciliegi
Colosseo|Roma,gladiatori,anfiteatro,antico,leoni
Vesuvio|Napoli,vulcano,Pompei,eruzione,lava
Aeroporto|aereo,volo,check-in,pista,valigia
Stazione|treno,binario,biglietto,partenza,capostazione
Valigia|vestiti,viaggio,partire,rotelle,bagaglio
Passaporto|documento,frontiera,estero,foto,timbro
Albergo|camera,dormire,reception,stelle,hotel
Spiaggia|sabbia,mare,ombrellone,sdraio,estate
Montagna|cima,salire,neve,alpinista,roccia
Crociera|nave,mare,cabina,porto,vacanza
Campeggio|tenda,sacco a pelo,roulotte,natura,falò
Museo|quadri,statue,visitare,mostra,arte
Biblioteca|libri,prestito,silenzio,leggere,scaffali
Ospedale|medico,malato,infermiere,letto,pronto soccorso
Farmacia|medicine,croce,verde,ricetta,dottore
Castello|re,torre,fossato,principessa,medioevo
Faro|luce,mare,navi,scogliera,guardiano
Piramide|Egitto,triangolo,faraone,deserto,alimentare
Cimitero|tombe,morti,lapidi,fiori,sepoltura
Mercato|bancarelle,comprare,piazza,verdura,urlare
Stadio|calcio,tifosi,partita,spalti,campo
Teatro|palco,attori,sipario,spettacolo,platea
Zoo|animali,gabbie,visitare,leone,bambini
Autostrada|casello,pedaggio,corsie,veloce,autogrill
Galleria|tunnel,buio,montagna,quadri,attraversare
Ponte|fiume,attraversare,arcata,festivo,collegare
Metropolitana|sotterraneo,treno,fermata,città,binari
Bussola|nord,ago,direzione,orientarsi,magnetico
Mappa|cartina,strada,tesoro,geografia,navigatore
Souvenir|ricordo,viaggio,comprare,regalo,calamita
Turista|viaggio,foto,visitare,straniero,guida
Guida|cicerone,libro,volante,patente,spiegare
Fuso orario|ore,jet lag,differenza,Greenwich,viaggio
Ostello|giovani,dormire,economico,camerata,zaino
Frontiera|confine,dogana,stato,passare,controllo
America|Stati Uniti,Colombo,continente,dollaro,New York
Polo Nord|freddo,ghiaccio,orso,Babbo Natale,Artico
Grattacielo|alto,piani,New York,palazzo,ascensore
Agriturismo|campagna,fattoria,dormire,mangiare,contadino` },

    cultura: { nome: "Cultura e spettacolo", icona: "🎭", righe: `
Pinocchio|naso,bugie,Geppetto,burattino,legno
Cenerentola|scarpetta,principe,mezzanotte,zucca,sorellastre
Babbo Natale|regali,slitta,renne,barba,dicembre
Befana|calza,scopa,carbone,gennaio,vecchia
Dracula|vampiro,sangue,Transilvania,denti,conte
Gioconda|Leonardo,quadro,sorriso,Louvre,Monna Lisa
Dante|Commedia,inferno,poeta,Beatrice,Firenze
Sanremo|festival,canzoni,Ariston,cantanti,fiori
Cinema|film,schermo,sala,popcorn,biglietto
Oscar|premio,statuetta,Hollywood,film,attore
Chitarra|corde,suonare,plettro,musica,strumento
Pianoforte|tasti,bianchi,neri,suonare,coda
Batteria|tamburi,piatti,bacchette,pila,ritmo
Violino|archetto,corde,orchestra,spalla,Stradivari
Opera|lirica,cantare,soprano,Verdi,teatro
Romanzo|libro,scrittore,storia,leggere,capitoli
Poesia|versi,rima,poeta,strofa,recitare
Fumetto|vignette,disegni,nuvolette,Topolino,leggere
Quiz|domande,risposte,televisione,premio,concorrente
Telegiornale|notizie,TV,conduttore,sera,servizio
Pagliaccio|circo,naso,rosso,ridere,clown
Mago|bacchetta,trucco,cilindro,coniglio,magia
Fantasma|lenzuolo,spirito,castello,paura,morto
Supereroe|poteri,mantello,salvare,maschera,fumetti
Pirata|nave,tesoro,benda,pappagallo,uncino
Sirena|pesce,donna,mare,coda,ambulanza
Drago|fuoco,fiaba,ali,cavaliere,sputare
Principe|re,azzurro,castello,principessa,erede
Fiaba|favola,bambini,c'era una volta,racconto,fata
Karaoke|cantare,testo,microfono,basi,stonato
Discoteca|ballare,musica,DJ,sabato,notte
Concerto|musica,palco,cantante,biglietto,dal vivo
Statua|scultura,marmo,piazza,immobile,monumento
Affresco|parete,pittura,chiesa,intonaco,Michelangelo
Carnevale|maschere,coriandoli,scherzo,febbraio,costume
Presepe|Natale,Gesù,statuine,capanna,bue
Oroscopo|segno,zodiaco,stelle,previsioni,astrologia
Giornale|notizie,edicola,quotidiano,leggere,carta
Radio|ascoltare,stazione,frequenza,musica,antenna
Selfie|foto,telefono,se stessi,braccio,scatto
Influencer|social,seguaci,Instagram,pubblicità,famoso
Serie TV|episodi,stagioni,streaming,puntata,maratona
Cartone animato|disegni,bambini,TV,Disney,animazione
Applauso|mani,battere,pubblico,spettacolo,bravo
Autografo|firma,famoso,fan,penna,foto` },

    sport: { nome: "Sport e giochi", icona: "⚽", righe: `
Calcio|pallone,gol,squadra,piedi,porta
Rigore|calcio,dischetto,portiere,fallo,tirare
Arbitro|fischietto,cartellino,partita,regole,fallo
Tennis|racchetta,rete,pallina,set,Wimbledon
Pallavolo|rete,schiacciata,mani,squadra,battuta
Basket|canestro,palla,alti,NBA,palleggio
Ciclismo|bici,pedalare,Giro,maglia,ruote
Nuoto|piscina,acqua,vasca,stile,bracciata
Sci|neve,montagna,bastoncini,pista,discesa
Maratona|correre,chilometri,lunga,42,resistenza
Pugilato|boxe,guantoni,ring,pugni,round
Scherma|spada,fioretto,maschera,duello,stoccata
Golf|buca,mazza,pallina,prato,green
Bowling|birilli,palla,pista,strike,lanciare
Biliardo|stecca,palle,tavolo,buca,verde
Scacchi|re,regina,scacchiera,matto,pedone
Dama|pedine,scacchiera,mangiare,bianche,signora
Briscola|carte,asso,seme,punti,mazzo
Tombola|numeri,cartelle,cinquina,Natale,estrarre
Puzzle|pezzi,incastrare,immagine,mille,comporre
Nascondino|contare,cercare,bambini,tana,nascondersi
Aquilone|vento,filo,volare,cielo,correre
Altalena|parco,dondolare,spingere,corde,scivolo
Palestra|allenamento,pesi,muscoli,attrezzi,sudare
Yoga|posizioni,rilassarsi,tappetino,respiro,India
Olimpiadi|cerchi,medaglie,quattro anni,atleti,Grecia
Medaglia|oro,argento,bronzo,premio,collo
Allenatore|squadra,mister,panchina,preparare,coach
Tifoso|squadra,stadio,sciarpa,cori,sostenere
Surf|onda,tavola,mare,cavalcare,Hawaii
Arrampicata|roccia,corda,salire,parete,imbrago
Pattinaggio|ghiaccio,pattini,rotelle,pista,scivolare
Equitazione|cavallo,sella,fantino,ostacoli,maneggio
Vela|barca,vento,regata,mare,timone
Rugby|ovale,meta,placcaggio,mischia,squadra
Formula 1|auto,pilota,Ferrari,Gran Premio,circuito
Dado|numeri,facce,lanciare,sei,cubo
Videogioco|console,joystick,schermo,livello,giocare
Cruciverba|parole,caselle,definizioni,enigmistica,incrocio
Tuffo|piscina,saltare,trampolino,acqua,testa
Staffetta|testimone,correre,passare,squadra,quattro
Portiere|parare,porta,guanti,condominio,calcio
Biliardino|calcetto,balilla,omini,stecche,bar
Freccette|bersaglio,lanciare,centro,pub,punte` },

    lavoro: { nome: "Lavoro e tecnologia", icona: "💻", righe: `
Computer|schermo,tastiera,mouse,programma,portatile
Internet|rete,web,connessione,sito,navigare
Password|segreta,accesso,dimenticare,codice,account
Email|posta,messaggio,chiocciola,inviare,allegato
Smartphone|telefono,cellulare,app,chiamare,touch
Wi-Fi|senza fili,rete,router,password,connessione
Stampante|carta,inchiostro,foglio,toner,inceppata
Riunione|ufficio,colleghi,discutere,sala,ordine del giorno
Stipendio|soldi,mese,busta paga,lavoro,aumento
Ferie|vacanza,riposo,lavoro,agosto,permesso
Capo|boss,direttore,comandare,dipendente,testa
Colloquio|assunzione,curriculum,domande,lavoro,candidato
Curriculum|esperienze,studi,lavoro,inviare,vitae
Pensione|anziani,lavoro,contributi,età,albergo
Sciopero|protesta,sindacato,lavoratori,fermare,piazza
Contratto|firmare,accordo,lavoro,clausole,assunzione
Banca|soldi,conto,sportello,mutuo,bancomat
Mutuo|casa,banca,rate,prestito,interessi
Avvocato|tribunale,legge,difendere,causa,cliente
Dentista|denti,trapano,carie,studio,bocca
Idraulico|tubi,perdita,acqua,rubinetto,lavandino
Elettricista|corrente,fili,presa,impianto,luce
Pompiere|fuoco,incendio,autopompa,casco,115
Cuoco|cucina,chef,ristorante,cappello,piatti
Contadino|campo,trattore,coltivare,terra,fattoria
Architetto|casa,progetto,disegnare,edificio,ingegnere
Insegnante|scuola,alunni,lezione,maestro,professore
Giornalista|notizie,articolo,scrivere,intervista,stampa
Fotografo|macchina,scatto,immagine,flash,matrimonio
Parrucchiere|capelli,taglio,forbici,shampoo,piega
Robot|macchina,automa,intelligenza,metallo,programmato
Drone|volare,telecomando,eliche,riprese,cielo
Batteria scarica|telefono,caricare,energia,percentuale,spenta
Virus|malattia,computer,contagio,antivirus,febbre
Algoritmo|calcolo,istruzioni,computer,social,matematica
Chatbot|intelligenza artificiale,conversare,assistente,domande,risposte
Videochiamata|webcam,schermo,riunione,microfono,distanza
Emoji|faccina,messaggio,sorriso,simbolo,chat
Podcast|ascoltare,audio,puntate,cuffie,radio
Cassiere|supermercato,pagare,scontrino,resto,cassa
Postino|lettere,pacchi,consegnare,bicicletta,cassetta
Veterinario|animali,cane,curare,dottore,gatto
Astronauta|spazio,razzo,Luna,tuta,gravità
Scadenza|data,termine,entro,consegna,yogurt
Straordinario|ore,lavoro,extra,pagato,eccezionale` },

    mente: { nome: "Emozioni e idee", icona: "💡", righe: `
Gelosia|invidia,partner,sospetto,amore,possesso
Nostalgia|passato,mancanza,ricordo,malinconia,casa
Coraggio|paura,eroe,audacia,leone,affrontare
Sorpresa|inaspettato,regalo,festa,stupore,uovo
Noia|annoiarsi,niente,sbadiglio,lungo,tempo
Imbarazzo|vergogna,rosso,figuraccia,disagio,arrossire
Fortuna|quadrifoglio,caso,vincere,sfortuna,dea
Segreto|nascondere,dire,confidare,silenzio,mistero
Bugia|falso,verità,mentire,naso,inventare
Sogno|dormire,notte,desiderio,incubo,immaginare
Pazienza|aspettare,calma,santa,sopportare,perdere
Amicizia|amico,legame,affetto,insieme,fiducia
Invidia|volere,altri,verde,gelosia,peccato
Speranza|futuro,augurio,verde,ultima,desiderare
Ansia|preoccupazione,stress,agitato,esame,cuore
Allegria|felicità,ridere,gioia,contento,festa
Rabbia|arrabbiato,urlare,furia,nervoso,ira
Vergogna|imbarazzo,timido,nascondersi,rossore,colpa
Curiosità|sapere,domande,scoprire,gatto,interesse
Memoria|ricordare,cervello,dimenticare,elefante,computer
Fantasia|immaginazione,inventare,creare,sogno,realtà
Errore|sbaglio,correggere,colpa,gomma,umano
Promessa|giurare,mantenere,parola,futuro,sposi
Scherzo|ridere,aprile,burla,pesce,prendere in giro
Regalo|dono,pacco,festa,scartare,Natale
Silenzio|zitto,rumore,biblioteca,parlare,quiete
Consiglio|suggerimento,aiuto,chiedere,parere,amministrazione
Obiettivo|traguardo,scopo,raggiungere,meta,fotografico
Successo|riuscire,fama,vittoria,risultato,accaduto
Fallimento|perdere,insuccesso,azienda,bancarotta,sconfitta
Abitudine|sempre,routine,vizio,ripetere,solito
Intuito|sesto senso,capire,istinto,presentimento,subito
Pigrizia|voglia,fare,divano,bradipo,lento
Fiducia|credere,contare,affidarsi,tradire,sicuro
Perdono|scusa,colpa,dimenticare,pace,chiedere
Meraviglia|stupore,bellezza,Alice,incanto,sette
Destino|fato,futuro,scritto,caso,sorte
Libertà|libero,statua,prigione,indipendenza,scegliere
Giustizia|legge,bilancia,tribunale,giusto,giudice
Gentilezza|cortese,educato,aiutare,sorriso,buono
Panico|paura,attacco,fuga,calma,agitazione
Sollievo|respiro,finalmente,liberazione,peso,meglio
Entusiasmo|gioia,carica,energia,passione,contento
Solitudine|solo,nessuno,compagnia,isolato,triste` }
  };

  const categorie = {};
  const carte = [];
  for (const [id, c] of Object.entries(raw)) {
    categorie[id] = { nome: c.nome, icona: c.icona };
    for (const riga of c.righe.trim().split("\n")) {
      const [parola, vietate] = riga.trim().split("|");
      carte.push({ id: id + ":" + parola, cat: id, parola, vietate: vietate.split(",") });
    }
  }

  const data = { categorie, carte };
  if (typeof module !== "undefined" && module.exports) module.exports = data;
  else root.MAZZO = data;
})(typeof window !== "undefined" ? window : globalThis);
