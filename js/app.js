(function () {
  "use strict";
  const E = window.ENGINE, M = window.MAZZO;
  const app = document.getElementById("app");
  const dialogo = document.getElementById("dialogo");

  // ---------- memoria locale ----------
  const leggi = (k, d) => { try { const v = localStorage.getItem("nondirlo." + k); return v ? JSON.parse(v) : d; } catch { return d; } };
  const scrivi = (k, v) => { try { localStorage.setItem("nondirlo." + k, JSON.stringify(v)); } catch { /* archivio non disponibile */ } };

  let pref = leggi("pref", { audio: true, vibra: true });
  let mie = leggi("mie", []);                 // carte personali
  let viste = new Set(leggi("viste", []));    // carte già uscite, per non ripeterle
  let partita = leggi("partita", null);
  let bozza = leggi("bozza", {
    squadre: [{ nome: "I Rossi", giocatori: "" }, { nome: "I Blu", giocatori: "" }],
    opzioni: { ...E.DEFAULTS }
  });
  bozza.opzioniMimi = bozza.opzioniMimi || { ...E.DEFAULTS, durata: 90 };
  let gioco = "parole";                       // "parole" | "mimi"
  const mimi = () => gioco === "mimi";
  const opzioni = () => mimi() ? bozza.opzioniMimi : bozza.opzioni;
  const inCorso = () => partita && partita.vincitore === null && (partita.gioco || "parole") === gioco;

  // ---------- mazzi da mimare ----------
  const MAZZI_MIMO = { film: ["🎬", "Film"], tv: ["📺", "Programmi TV"], canzoni: ["🎵", "Canzoni"], news: ["🗞️", "Notizie"] };
  const sceltiMimo = () => bozza.opzioniMimi.mazzi || Object.keys(MAZZI_MIMO);
  function carteMimo(cat) {
    if (cat === "news") return notizie.titoli.map(t => ({ id: "t:" + t.titolo, cat, parola: t.titolo, nota: t.fonte, vietate: [] }));
    return window.MIMO[cat].split(cat === "canzoni" ? ";" : "|").map(r => {
      const [parola, nota = ""] = r.split("|");
      return { id: cat + ":" + parola, cat, parola, nota, vietate: [] };
    });
  }

  // ---------- titoli del giorno ----------
  let notizie = leggi("titoli", window.TITOLI || { data: "", titoli: [] });
  if (window.TITOLI && window.TITOLI.data > notizie.data) notizie = window.TITOLI;
  async function aggiornaTitoli() {
    if (window.TITOLI) return;               // versione in un solo file: titoli incorporati
    try {
      const r = await fetch("titoli.json", { cache: "no-store" });
      if (!r.ok) return;
      notizie = await r.json();
      scrivi("titoli", notizie);
      if (["menu", "opzioni"].includes(vista)) vai(vista);
    } catch { /* offline: restano quelli salvati */ }
  }
  const dataTitoli = () => notizie.data ? notizie.data.split("-").reverse().join("/") : "non disponibili";

  const categorie = () => ({ ...M.categorie, mie: { nome: "Le mie carte", icona: "✍️" } });
  const tutteLeCarte = () => M.carte.concat(mie.map(c => ({ ...c, cat: "mie", id: "mie:" + c.parola })));

  // ---------- utilità ----------
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const COLORI = ["var(--rosso)", "var(--blu)", "var(--verde)", "var(--senape)"];
  const $ = sel => app.querySelector(sel);

  let ac = null;
  function suono(freq, durata = 0.12, tipo = "square", ritardo = 0, vol = 0.12) {
    if (!pref.audio) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === "suspended") ac.resume();
      const t = ac.currentTime + ritardo;
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = tipo; o.frequency.value = freq;
      g.gain.setValueAtTime(vol, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + durata);
      o.connect(g).connect(ac.destination);
      o.start(t); o.stop(t + durata);
    } catch { /* audio non disponibile */ }
  }
  const SUONI = {
    ok: () => { suono(660, .09, "triangle", 0, .25); suono(990, .16, "triangle", .08, .25); },
    vietata: () => suono(110, .5, "sawtooth", 0, .22),
    passo: () => suono(330, .1, "sine", 0, .25),
    tic: () => suono(1200, .04),
    via: () => suono(880, .25, "triangle", 0, .25),
    fine: () => { suono(220, .25); suono(175, .25, "square", .25); suono(130, .7, "square", .5); },
    vittoria: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => suono(f, .18, "triangle", i * .14, .25))
  };
  const vibra = p => { if (pref.vibra && navigator.vibrate) { try { navigator.vibrate(p); } catch { /* ignora */ } } };

  let blocco = null;
  async function schermoAcceso(si) {
    try {
      if (si && navigator.wakeLock) blocco = await navigator.wakeLock.request("screen");
      else if (!si && blocco) { await blocco.release(); blocco = null; }
    } catch { /* non supportato */ }
  }

  function chiedi(titolo, testo, si, azione) {
    dialogo.innerHTML = `<h2>${esc(titolo)}</h2><p>${esc(testo)}</p>
      <div class="riga"><button class="btn chiaro" value="no">Annulla</button><button class="btn rosso" value="si">${esc(si)}</button></div>`;
    dialogo.querySelectorAll("button").forEach(b => b.onclick = () => { dialogo.close(); if (b.value === "si") azione(); });
    dialogo.showModal();
  }

  // ---------- disegno delle schermate ----------
  let vista = "home";
  let turno = null;   // stato del turno in corso
  let tickId = null;

  function mostra(nome, html, classe = "") {
    vista = nome;
    app.className = "schermo " + nome + " " + classe;
    app.innerHTML = html;
    window.scrollTo(0, 0);
  }

  const testata = (titolo, indietro = "menu") => `
    <header class="testata">
      <button class="tondo" data-vai="${indietro}" aria-label="Indietro">←</button>
      <h1>${titolo}</h1>
    </header>`;

  const VISTE = {
    home() {
      mostra("home", `
        <img class="marchio" src="icons/bollo.png" alt="E-Way" width="240" height="217">
        <p class="motto">A che gioco giochiamo?</p>
        <button class="scelta parole" data-gioco="parole"><span>🤐</span><b>Non Dirlo!</b><small>Indovina senza le parole vietate</small></button>
        <button class="scelta mimi" data-gioco="mimi"><span>🎭</span><b>Act It Out!</b><small>Mima film, TV, canzoni e notizie</small></button>`);
    },

    menu() {
      mostra("menu home", `
        <button class="btn chiaro indietro" data-vai="home">← Cambia gioco</button>
        <img class="marchio" src="icons/bollo.png" alt="E-Way" width="240" height="217">
        ${mimi()
          ? `<div class="logo" aria-label="Act It Out!"><span class="l1">ACT IT</span><span class="l2">OUT!</span></div>
             <p class="motto">Mima il titolo. Vietato parlare.</p>`
          : `<div class="logo" aria-label="Non Dirlo!"><span class="l1">NON</span><span class="l2">DIRLO!</span><span class="censura" aria-hidden="true"></span></div>
             <p class="motto">Fai indovinare la parola senza pronunciare quelle proibite.</p>`}
        <nav class="menu">
          ${inCorso() ? `<button class="btn giallo grande" data-az="riprendi">Riprendi la partita</button>` : ""}
          <button class="btn rosso grande" data-vai="squadre">Nuova partita</button>
          <button class="btn chiaro" data-vai="regole">Come si gioca</button>
          ${mimi() ? "" : `<button class="btn chiaro" data-vai="carte">Le mie carte <b class="pill">${mie.length}</b></button>`}
        </nav>
        <div class="interruttori">
          <button data-pref="audio" aria-pressed="${pref.audio}">${pref.audio ? "🔊" : "🔇"} Suoni</button>
          <button data-pref="vibra" aria-pressed="${pref.vibra}">${pref.vibra ? "📳" : "📴"} Vibrazione</button>
        </div>
        <p class="nota">${mimi() ? `${Object.keys(MAZZI_MIMO).reduce((n, id) => n + carteMimo(id).length, 0)} titoli` : `${tutteLeCarte().length} carte`} · 2–4 squadre · un solo telefono</p>`);
    },

    regole() {
      if (mimi()) return mostra("regole", testata("Come si gioca") + `
        <ol class="regole-lista">
          <li>Dividetevi in squadre (da 2 a 4).</li>
          <li>A turno una persona <b>mima</b> il titolo sullo schermo; la sua squadra prova a indovinarlo.</li>
          <li><b>Vietato</b> parlare, fare versi, scrivere o indicare oggetti con il nome che serve.</li>
          <li><b>Indovinato</b>: per film, programmi e canzoni serve il titolo; per le notizie basta il senso. L'interprete è un aiuto solo per chi mima.</li>
          <li>Gli avversari controllano e, se il mimo parla, premono <b>Ha parlato!</b></li>
          <li><b>Passa</b> cambia titolo, con un limite per turno.</li>
        </ol>
        <button class="btn rosso grande" data-vai="squadre">Giochiamo</button>`);
      mostra("regole", testata("Come si gioca") + `
        <ol class="regole-lista">
          <li><b>Dividetevi in squadre</b> (da 2 a 4), almeno due persone per squadra.</li>
          <li>A turno una persona <b>descrive</b> la parola in cima alla carta e la sua squadra prova a indovinarla.</li>
          <li>Non si possono dire <b>la parola e le cinque vietate</b>, né parti, plurali o parole della stessa famiglia.</li>
          <li>Niente gesti, versi, rime (“suona come…”) o traduzioni in altre lingue.</li>
          <li>Qualcuno della squadra avversaria guarda lo schermo e, se scappa una parola proibita, preme <b>Vietata!</b></li>
          <li><b>Indovinata</b> vale +1. <b>Vietata</b> toglie un punto, lo regala agli avversari o non costa nulla, come preferite. <b>Passa</b> non dà punti e ha un limite per turno.</li>
          <li>A tempo scaduto controllate il riepilogo: toccate un esito per correggerlo.</li>
          <li>Si vince ai punti dopo i turni stabiliti, o raggiungendo il traguardo (il giro si completa sempre). In caso di parità si va allo spareggio.</li>
        </ol>
        <button class="btn rosso grande" data-vai="squadre">Giochiamo</button>`);
    },

    squadre() {
      mostra("squadre", testata("Le squadre") + `
        <div class="lista">
          ${bozza.squadre.map((s, i) => `
            <fieldset class="squadra" style="--c:${COLORI[i]}">
              <legend>Squadra ${i + 1}</legend>
              <input data-sq="${i}" data-campo="nome" value="${esc(s.nome)}" maxlength="24" aria-label="Nome squadra ${i + 1}">
              <input data-sq="${i}" data-campo="giocatori" value="${esc(s.giocatori)}" placeholder="Giocatori, separati da virgola (facoltativo)" aria-label="Giocatori squadra ${i + 1}">
              ${bozza.squadre.length > 2 ? `<button class="togli" data-az="togli-squadra" data-i="${i}">Togli squadra</button>` : ""}
            </fieldset>`).join("")}
        </div>
        ${bozza.squadre.length < 4 ? `<button class="btn chiaro" data-az="aggiungi-squadra">+ Aggiungi squadra</button>` : ""}
        <button class="btn rosso grande" data-vai="opzioni">Avanti</button>`);
    },

    opzioni() {
      const o = opzioni();
      const cats = categorie();
      const conta = id => tutteLeCarte().filter(c => c.cat === id).length;
      const scelte = o.categorie || Object.keys(cats);
      const gruppo = (chiave, titolo, voci) => `
        <fieldset class="opzione"><legend>${titolo}</legend><div class="segmenti">
          ${voci.map(([v, t]) => `<button data-opz="${chiave}" data-val="${v}" aria-pressed="${String(o[chiave]) === String(v)}">${t}</button>`).join("")}
        </div></fieldset>`;
      mostra("opzioni", testata("Regole", "squadre") +
        gruppo("durata", "Durata del turno", [[30, "30″"], [45, "45″"], [60, "60″"], [90, "90″"], [120, "2′"]]) +
        gruppo("passi", "Passi per turno", [[0, "0"], [1, "1"], [3, "3"], [5, "5"], [-1, "∞"]]) +
        gruppo("penalita", mimi() ? "Se il mimo parla" : "Parola vietata", [["meno", "−1 a voi"], ["avversari", "+1 avversari"], ["nessuna", "Nessuna"]]) +
        gruppo("fine", "Si vince", [["turni", "A turni"], ["punti", "A punti"]]) +
        (o.fine === "turni"
          ? gruppo("turni", "Turni per squadra", [[2, "2"], [3, "3"], [4, "4"], [6, "6"], [8, "8"]])
          : gruppo("punti", "Traguardo", [[10, "10"], [15, "15"], [25, "25"], [40, "40"], [60, "60"]])) + `
        ${mimi() ? `<fieldset class="opzione"><legend>Mazzi</legend><div class="mazzi">
          ${Object.entries(MAZZI_MIMO).map(([id, [icona, nome]]) => `<button data-mimo="${id}" aria-pressed="${sceltiMimo().includes(id)}"><span>${icona}</span>${nome}<small>${carteMimo(id).length}</small></button>`).join("")}
        </div></fieldset><p class="nota">Notizie aggiornate al ${dataTitoli()}.</p>` : `<fieldset class="opzione"><legend>Mazzi</legend><div class="mazzi">
          ${Object.entries(cats).map(([id, c]) => `
            <button data-cat="${id}" aria-pressed="${scelte.includes(id) && conta(id) > 0}" ${conta(id) ? "" : "disabled"}>
              <span>${c.icona}</span>${c.nome}<small>${conta(id)}</small></button>`).join("")}
        </div></fieldset>`}
        <button class="btn rosso grande" data-az="inizia">Inizia la partita</button>`);
    },

    carte() {
      mostra("carte", testata("Le mie carte") + `
        <p class="nota">Aggiungi parole su amici, famiglia o lavoro. Restano salvate su questo dispositivo.</p>
        <form id="nuova-carta" class="modulo" autocomplete="off">
          <label>Parola da indovinare<input name="parola" required maxlength="28"></label>
          ${[1, 2, 3, 4, 5].map(n => `<label>Vietata ${n}<input name="v${n}" required maxlength="24"></label>`).join("")}
          <p class="errore" role="alert"></p>
          <button class="btn blu">Salva carta</button>
        </form>
        <ul class="mie">
          ${mie.map((c, i) => `<li><div><b>${esc(c.parola)}</b><small>${c.vietate.map(esc).join(" · ")}</small></div>
            <button class="tondo" data-az="elimina-carta" data-i="${i}" aria-label="Elimina ${esc(c.parola)}">✕</button></li>`).join("")}
        </ul>
        <details class="scambio"><summary>Esporta / importa carte</summary>
          <p class="nota">Copia il testo per passare le carte a un altro telefono, oppure incolla qui quello ricevuto. Una carta per riga: parola|v1,v2,v3,v4,v5</p>
          <textarea id="testo-carte" rows="6">${esc(mie.map(c => c.parola + "|" + c.vietate.join(",")).join("\n"))}</textarea>
          <div class="riga"><button class="btn chiaro" data-az="copia">Copia</button><button class="btn blu" data-az="importa">Importa</button></div>
          <p class="errore" id="esito-import" role="status"></p>
        </details>`);
    },

    pronti() {
      const g = partita, i = E.squadraDiTurno(g), s = g.squadre[i];
      const chi = E.descrittore(g), contro = g.squadre[E.controllori(g)];
      mostra("pronti", `
        <header class="testata">
          <button class="tondo" data-az="esci" aria-label="Menu">✕</button>
          <h1>${g.spareggio ? "Spareggio!" : "Giro " + g.giro + (g.opzioni.fine === "turni" ? " di " + g.opzioni.turni : "")}</h1>
        </header>
        ${tabellone(i)}
        <div class="passa" style="--c:${COLORI[i]}">
          <p>Passate il telefono a</p>
          <h2>${esc(chi || s.nome)}</h2>
          ${chi ? `<p class="di">squadra ${esc(s.nome)}</p>` : ""}
        </div>
        <p class="controllo">${mimi() ? "Controlla che non parli:" : "Controlla le parole vietate:"} <b style="color:${COLORI[E.controllori(g)]}">${esc(contro.nome)}</b></p>
        <button class="btn rosso grande" data-az="conto">Sono pronto, via!</button>`);
    },

    gioco() {
      const g = partita, i = E.squadraDiTurno(g);
      const c = turno.carta;
      const passi = g.opzioni.passi;
      const restanti = passi < 0 ? "∞" : passi - turno.passiUsati;
      const delta = E.punteggioTurno(g, turno.esiti)[i];
      mostra("gioco", `
        <header class="barra">
          <button class="btn giallo tasto-pausa" data-az="pausa">❚❚ Pausa</button>
          <div class="tempo" role="timer"><span id="secondi"></span><i id="miccia"></i></div>
          <div class="parziale" style="--c:${COLORI[i]}"><b>${delta > 0 ? "+" : ""}${delta}</b><small>turno</small></div>
        </header>
        <article class="carta" key="${turno.n}">
          ${mimi()
            ? `<div class="bersaglio"><small>${MAZZI_MIMO[c.cat][0]} ${MAZZI_MIMO[c.cat][1]}</small></div><div class="titolone"><div><h2>${esc(c.parola)}</h2>${c.nota ? `<p>${esc(c.nota)}</p>` : ""}</div></div>`
            : `<div class="bersaglio"><small>${categorie()[c.cat].icona} ${categorie()[c.cat].nome}</small><h2>${esc(c.parola)}</h2></div>
          <ul>${c.vietate.map(v => `<li>${esc(v)}</li>`).join("")}</ul>`}
        </article>
        <button class="annulla" data-az="annulla" ${turno.esiti.length ? "" : "disabled"}>↶ Annulla ultima</button>
        <div class="comandi">
          <button class="azione vietata" data-esito="vietata"><span>✋</span>${mimi() ? "Ha parlato!" : "Vietata!"}</button>
          <button class="azione passo" data-esito="passo" ${restanti === 0 ? "disabled" : ""}><span>↷</span>Passa <em>${restanti}</em></button>
          <button class="azione ok" data-esito="ok"><span>✓</span>${mimi() ? "Indovinato" : "Indovinata"}</button>
        </div>`);
      aggiornaTempo();
    },

    pausa() {
      mostra("pausa", `
        <h1>In pausa</h1>
        <p>La carta è nascosta. Restano <b>${Math.ceil(turno.residuo / 1000)}</b> secondi.</p>
        <button class="btn rosso grande" data-az="continua">Continua</button>
        <button class="btn chiaro" data-az="esci">Torna al menu</button>`);
    },

    riepilogo() {
      const g = partita, i = E.squadraDiTurno(g);
      const delta = E.punteggioTurno(g, turno.esiti);
      const etichette = { ok: mimi() ? "✓ Indovinato" : "✓ Indovinata", vietata: mimi() ? "✋ Ha parlato" : "✋ Vietata", passo: mimi() ? "↷ Passato" : "↷ Passata", nulla: "— Non conta" };
      mostra("riepilogo", `
        <h1 class="scaduto">Tempo!</h1>
        <p class="totale" style="--c:${COLORI[i]}">${esc(g.squadre[i].nome)}: <b>${delta[i] > 0 ? "+" : ""}${delta[i]}</b></p>
        ${delta.map((d, k) => k !== i && d ? `<p class="nota">${esc(g.squadre[k].nome)}: +${d}</p>` : "").join("")}
        <p class="nota">Tocca un esito per correggerlo.</p>
        <ul class="esiti">
          ${turno.esiti.map((e, k) => `<li><b>${esc(e.carta.parola)}</b>
            <button class="esito ${e.esito}" data-az="correggi" data-i="${k}">${etichette[e.esito]}</button></li>`).join("")}
        </ul>
        <button class="btn blu grande" data-az="conferma">Conferma i punti</button>`);
    },

    finale() {
      const g = partita;
      const v = g.squadre[g.vincitore];
      const classifica = g.squadre.map((s, i) => ({ ...s, i })).sort((a, b) => b.punti - a.punti);
      mostra("finale", `
        <div class="coriandoli" aria-hidden="true">${Array.from({ length: 36 }, (_, k) =>
          `<i style="left:${(k * 37) % 100}%;background:${COLORI[k % 4]};animation-delay:${(k % 12) * .15}s"></i>`).join("")}</div>
        <p class="sopra">Vince</p>
        <h1 style="color:${COLORI[g.vincitore]}">${esc(v.nome)}</h1>
        <table><thead><tr><th>Squadra</th><th>✓</th><th>✋</th><th>↷</th><th>Punti</th></tr></thead><tbody>
          ${classifica.map(s => `<tr><th style="--c:${COLORI[s.i]}">${esc(s.nome)}</th><td>${s.indovinate}</td><td>${s.vietate}</td><td>${s.passate}</td><td><b>${s.punti}</b></td></tr>`).join("")}
        </tbody></table>
        <button class="btn rosso grande" data-az="rivincita">Rivincita</button>
        <button class="btn chiaro" data-az="chiudi-partita">Menu principale</button>`);
    }
  };

  function tabellone(attiva) {
    const g = partita;
    return `<ul class="tabellone">${g.squadre.map((s, i) => `
      <li class="${i === attiva ? "attiva" : ""} ${g.inGara.includes(i) ? "" : "fuori"}" style="--c:${COLORI[i]}">
        <span>${esc(s.nome)}</span><b>${s.punti}</b></li>`).join("")}</ul>
      ${g.opzioni.fine === "punti" ? `<p class="nota">Traguardo: ${g.opzioni.punti} punti</p>` : ""}`;
  }

  const vai = nome => VISTE[nome]();

  // ---------- mazzo ----------
  function pesca() {
    if (mimi()) {
      const scelti = partita.opzioni.mazzi || Object.keys(MAZZI_MIMO);
      let mazzi = scelti.map(carteMimo).filter(m => m.length);
      if (!mazzi.length) mazzi = [carteMimo("film")];
      const pool = E.mescola(mazzi)[0];
      let libere = pool.filter(c => !viste.has(c.id));
      if (!libere.length) { pool.forEach(c => viste.delete(c.id)); libere = pool; }
      const carta = E.mescola(libere)[0];
      viste.add(carta.id);
      scrivi("viste", [...viste].slice(-3000));
      return carta;
    }
    const scelte = partita.opzioni.categorie;
    let pool = tutteLeCarte().filter(c => !scelte || scelte.includes(c.cat));
    if (!pool.length) pool = M.carte;
    let libere = pool.filter(c => !viste.has(c.id));
    if (!libere.length) {
      pool.forEach(c => viste.delete(c.id));
      libere = pool.length > 1 && turno.carta ? pool.filter(c => c.id !== turno.carta.id) : pool;
    }
    const carta = E.mescola(libere)[0];
    viste.add(carta.id);
    scrivi("viste", [...viste]);
    return carta;
  }

  // ---------- turno ----------
  function contoAllaRovescia() {
    let n = 3;
    schermoAcceso(true);
    const passo = () => {
      if (vista !== "conto") return;
      if (n === 0) return avviaTurno();
      app.innerHTML = `<div class="numero">${n}</div>`;
      SUONI.tic(); vibra(30);
      n--;
      setTimeout(passo, 800);
    };
    mostra("conto", "");
    passo();
  }

  function avviaTurno() {
    turno = { esiti: [], passiUsati: 0, carta: null, n: 0, coda: [], residuo: partita.opzioni.durata * 1000, fine: 0, ultimoSecondo: null };
    turno.carta = pesca();
    SUONI.via();
    riparti();
  }

  function riparti() {
    turno.fine = Date.now() + turno.residuo;
    clearInterval(tickId);
    tickId = setInterval(aggiornaTempo, 100);
    vai("gioco");
  }

  function aggiornaTempo() {
    if (vista !== "gioco") return;
    const ms = Math.max(0, turno.fine - Date.now());
    const s = Math.ceil(ms / 1000);
    $("#secondi").textContent = s;
    $("#miccia").style.transform = `scaleX(${ms / (partita.opzioni.durata * 1000)})`;
    $(".tempo").classList.toggle("urgente", s <= 10);
    if (s !== turno.ultimoSecondo) {
      if (s <= 5 && s > 0) { SUONI.tic(); vibra(40); }
      turno.ultimoSecondo = s;
    }
    if (ms === 0) scadenza();
  }

  function scadenza() {
    clearInterval(tickId);
    schermoAcceso(false);
    SUONI.fine(); vibra([300, 100, 500]);
    // La carta ancora sul tavolo non conta, ma si può recuperare dal riepilogo.
    turno.esiti.push({ carta: turno.carta, esito: "nulla" });
    vai("riepilogo");
  }

  function pausa() {
    if (vista !== "gioco") return;
    turno.residuo = Math.max(0, turno.fine - Date.now());
    clearInterval(tickId);
    vai("pausa");
  }

  let ultimoTocco = 0;
  function registra(esito) {
    if (vista !== "gioco" || Date.now() - ultimoTocco < 350) return; // evita i doppi tocchi
    if (Date.now() >= turno.fine) return scadenza();
    if (esito === "passo") {
      const max = partita.opzioni.passi;
      if (max >= 0 && turno.passiUsati >= max) return;
      turno.passiUsati++;
    }
    ultimoTocco = Date.now();
    SUONI[esito](); vibra(esito === "vietata" ? [120, 60, 120] : 40);
    turno.esiti.push({ carta: turno.carta, esito });
    turno.n++;
    turno.carta = turno.coda.pop() || pesca();
    vai("gioco");
  }

  function annullaUltima() {
    const ultimo = turno.esiti.pop();
    if (!ultimo) return;
    if (ultimo.esito === "passo") turno.passiUsati--;
    turno.coda.push(turno.carta);
    turno.carta = ultimo.carta;
    turno.n++;
    vai("gioco");
  }

  // ---------- partita ----------
  function iniziaPartita() {
    const squadre = bozza.squadre.map((s, i) => ({
      nome: s.nome.trim() || "Squadra " + (i + 1),
      giocatori: s.giocatori.split(",").map(x => x.trim()).filter(Boolean)
    }));
    partita = E.nuovaPartita(squadre, opzioni());
    partita.gioco = gioco;
    scrivi("partita", partita);
    vai("pronti");
  }

  const AZIONI = {
    riprendi: () => vai("pronti"),
    "aggiungi-squadra": () => {
      const nomi = ["I Rossi", "I Blu", "I Verdi", "I Gialli"];
      bozza.squadre.push({ nome: nomi[bozza.squadre.length], giocatori: "" });
      scrivi("bozza", bozza); vai("squadre");
    },
    "togli-squadra": b => { bozza.squadre.splice(+b.dataset.i, 1); scrivi("bozza", bozza); vai("squadre"); },
    inizia: iniziaPartita,
    conto: contoAllaRovescia,
    pausa,
    continua: () => { schermoAcceso(true); riparti(); },
    annulla: annullaUltima,
    esci: () => chiedi("Tornare al menu?", "I punti restano salvati: il turno in corso andrà rigiocato.", "Torna al menu", () => {
      clearInterval(tickId); schermoAcceso(false); turno = null; vai("menu");
    }),
    correggi: b => {
      const e = turno.esiti[+b.dataset.i];
      const giro = ["ok", "vietata", "passo", "nulla"];
      e.esito = giro[(giro.indexOf(e.esito) + 1) % giro.length];
      const y = window.scrollY;
      vai("riepilogo");
      window.scrollTo(0, y);
    },
    conferma: () => {
      E.chiudiTurno(partita, turno.esiti);
      turno = null;
      scrivi("partita", partita);
      if (partita.vincitore !== null) { SUONI.vittoria(); vibra([100, 80, 100, 80, 300]); vai("finale"); }
      else vai("pronti");
    },
    rivincita: () => {
      partita = E.nuovaPartita(partita.squadre, partita.opzioni);
      partita.gioco = gioco;
      scrivi("partita", partita); vai("pronti");
    },
    "chiudi-partita": () => { partita = null; scrivi("partita", null); vai("home"); },
    "elimina-carta": b => chiedi("Eliminare la carta?", mie[+b.dataset.i].parola, "Elimina", () => {
      mie.splice(+b.dataset.i, 1); scrivi("mie", mie); vai("carte");
    }),
    copia: async () => {
      const t = $("#testo-carte");
      try { await navigator.clipboard.writeText(t.value); $("#esito-import").textContent = "Copiato."; }
      catch { t.select(); $("#esito-import").textContent = "Testo selezionato: copialo dal menu."; }
    },
    importa: () => {
      let nuove = 0, scartate = 0;
      for (const riga of $("#testo-carte").value.split("\n").map(r => r.trim()).filter(Boolean)) {
        const [parola, lista] = riga.split("|").map(x => (x || "").trim());
        const vietate = (lista || "").split(",").map(x => x.trim()).filter(Boolean);
        if (!parola || vietate.length !== 5) { scartate++; continue; }
        if (mie.some(c => c.parola.toLowerCase() === parola.toLowerCase())) continue;
        mie.push({ parola, vietate }); nuove++;
      }
      scrivi("mie", mie); vai("carte");
      $(".scambio").open = true;
      $("#esito-import").textContent = `Aggiunte ${nuove} carte` + (scartate ? `, ${scartate} righe non valide.` : ".");
    }
  };

  // ---------- eventi ----------
  app.addEventListener("click", ev => {
    const b = ev.target.closest("button");
    if (!b || b.disabled) return;
    const d = b.dataset;
    if (d.gioco) { gioco = d.gioco; if (mimi()) aggiornaTitoli(); return vai("menu"); }
    if (d.vai) return vai(d.vai);
    if (d.esito) return registra(d.esito);
    if (d.az) return AZIONI[d.az](b);
    if (d.pref) {
      pref[d.pref] = !pref[d.pref]; scrivi("pref", pref);
      SUONI.passo(); vibra(40); return vai("menu");
    }
    if (d.opz) {
      const v = d.val;
      opzioni()[d.opz] = /^-?\d+$/.test(v) ? +v : v;
    } else if (d.cat) {
      const conCarte = Object.keys(categorie()).filter(id => tutteLeCarte().some(c => c.cat === id));
      const scelte = new Set(bozza.opzioni.categorie || conCarte);
      scelte.has(d.cat) ? scelte.delete(d.cat) : scelte.add(d.cat);
      if (![...scelte].some(id => conCarte.includes(id))) return; // almeno un mazzo
      bozza.opzioni.categorie = [...scelte];
    } else if (d.mimo) {
      const scelti = new Set(sceltiMimo());
      scelti.has(d.mimo) ? scelti.delete(d.mimo) : scelti.add(d.mimo);
      if (!scelti.size) return;
      bozza.opzioniMimi.mazzi = [...scelti];
    } else return;
    scrivi("bozza", bozza);
    const y = window.scrollY;
    vai("opzioni");
    window.scrollTo(0, y);
  });

  app.addEventListener("input", ev => {
    const d = ev.target.dataset;
    if (d.sq === undefined) return;
    bozza.squadre[+d.sq][d.campo] = ev.target.value;
    scrivi("bozza", bozza);
  });

  app.addEventListener("submit", ev => {
    ev.preventDefault();
    const f = new FormData(ev.target);
    const parola = f.get("parola").trim();
    const vietate = [1, 2, 3, 4, 5].map(n => f.get("v" + n).trim());
    const errore = msg => { $("#nuova-carta .errore").textContent = msg; };
    if (!parola || vietate.some(v => !v)) return errore("Compila tutti i campi.");
    if (parola.includes("|") || vietate.some(v => /[|,]/.test(v))) return errore("Non usare virgole o il simbolo |.");
    if (mie.some(c => c.parola.toLowerCase() === parola.toLowerCase())) return errore("Questa parola c'è già.");
    mie.unshift({ parola, vietate });
    scrivi("mie", mie);
    vai("carte");
    $("#nuova-carta input").focus();
  });

  document.addEventListener("keydown", ev => {
    if (vista !== "gioco" || dialogo.open) return;
    const tasti = { ArrowRight: "ok", ArrowLeft: "vietata", ArrowDown: "passo" };
    if (tasti[ev.key]) { ev.preventDefault(); registra(tasti[ev.key]); }
    if (ev.key === "Escape") pausa();
  });

  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) return;
    if (vista === "gioco") pausa();
    if (vista === "conto") vai("pronti");
  });

  vai("home");
  aggiornaTitoli();
})();
