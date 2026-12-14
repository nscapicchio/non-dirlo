// Regole di gioco, senza DOM: testabili con Node.
(function (root) {
  const DEFAULTS = {
    durata: 60,          // secondi per turno
    passi: 3,            // passi per turno, -1 = illimitati
    penalita: "meno",    // "meno" | "avversari" | "nessuna"
    fine: "turni",       // "turni" | "punti"
    turni: 4,            // turni per squadra
    punti: 25,           // punteggio da raggiungere
    categorie: null      // null = tutte
  };

  function mescola(a, rnd = Math.random) {
    const b = a.slice();
    for (let i = b.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      [b[i], b[j]] = [b[j], b[i]];
    }
    return b;
  }

  function nuovaPartita(squadre, opzioni) {
    return {
      opzioni: { ...DEFAULTS, ...opzioni },
      squadre: squadre.map(s => ({
        nome: s.nome, giocatori: s.giocatori || [], punti: 0,
        turniGiocati: 0, indovinate: 0, vietate: 0, passate: 0
      })),
      inGara: squadre.map((_, i) => i), // si restringe agli spareggi
      posizione: 0,                      // indice dentro inGara
      giro: 1,
      spareggio: false,
      vincitore: null
    };
  }

  const squadraDiTurno = g => g.inGara[g.posizione];

  function descrittore(g) {
    const s = g.squadre[squadraDiTurno(g)];
    return s.giocatori.length ? s.giocatori[s.turniGiocati % s.giocatori.length] : null;
  }

  // La prima squadra in gara dopo quella di turno: controlla le parole vietate.
  function controllori(g) {
    if (g.inGara.length > 1) return g.inGara[(g.posizione + 1) % g.inGara.length];
    return (squadraDiTurno(g) + 1) % g.squadre.length;
  }

  // Punti assegnati da un turno: restituisce le variazioni per squadra.
  function punteggioTurno(g, esiti) {
    const delta = g.squadre.map(() => 0);
    const di = squadraDiTurno(g);
    const contro = controllori(g);
    for (const e of esiti) {
      if (e.esito === "ok") delta[di] += 1;
      if (e.esito === "vietata") {
        if (g.opzioni.penalita === "meno") delta[di] -= 1;
        if (g.opzioni.penalita === "avversari") delta[contro] += 1;
      }
    }
    return delta;
  }

  function chiudiTurno(g, esiti) {
    const di = squadraDiTurno(g);
    punteggioTurno(g, esiti).forEach((d, i) => { g.squadre[i].punti += d; });
    const s = g.squadre[di];
    s.turniGiocati += 1;
    s.indovinate += esiti.filter(e => e.esito === "ok").length;
    s.vietate += esiti.filter(e => e.esito === "vietata").length;
    s.passate += esiti.filter(e => e.esito === "passo").length;

    g.posizione += 1;
    if (g.posizione < g.inGara.length) return g;

    // Fine del giro: tutte le squadre in gara hanno giocato lo stesso numero di turni.
    g.posizione = 0;
    const o = g.opzioni;
    const massimo = Math.max(...g.inGara.map(i => g.squadre[i].punti));
    const finita = g.spareggio ||
      (o.fine === "turni" ? g.giro >= o.turni : massimo >= o.punti);
    if (finita) {
      const primi = g.inGara.filter(i => g.squadre[i].punti === massimo);
      if (primi.length === 1) { g.vincitore = primi[0]; return g; }
      g.inGara = primi;
      g.spareggio = true;
    }
    g.giro += 1;
    return g;
  }

  const api = { DEFAULTS, mescola, nuovaPartita, squadraDiTurno, descrittore, controllori, punteggioTurno, chiudiTurno };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.ENGINE = api;
})(typeof window !== "undefined" ? window : globalThis);
