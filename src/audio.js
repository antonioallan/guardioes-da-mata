// Áudio sintetizado com Web Audio. Só inicia após o primeiro toque.
var Som = (function () {
  var ctx = null, gM, gS, vol = { musica: 0.6, efeitos: 0.8 }, regiao = -1, timer = null, prox = 0, passoM = 0, ativo = true;
  var ESC = {
    0: { bpm: 100, base: 146.83, esc: [0, 3, 5, 7, 10], mel: [4, -1, 2, 3, -1, 2, 0, -1, 1, -1, 2, 4, -1, 3, 2, -1, 4, -1, 5, 4, -1, 2, 3, -1, 2, 1, 0, -1, 1, -1, -1, -1], baixo: [0, -1, -1, 0, -1, -1, 3, -1, 0, -1, -1, 0, -1, 2, -1, -1], onda: 'triangle' },
    1: { bpm: 112, base: 196, esc: [0, 2, 4, 7, 9], mel: [2, -1, 3, 4, -1, 3, 2, -1, 0, -1, 1, 2, -1, 4, 3, -1, 4, -1, 3, 2, -1, 1, 0, -1, 1, 2, -1, 0, -1, -1, -1, -1], baixo: [0, -1, 0, -1, 2, -1, 2, -1, 0, -1, 0, -1, 3, -1, 2, -1], onda: 'square' },
    2: { bpm: 104, base: 220, esc: [0, 2, 4, 7, 10], mel: [0, -1, -1, 2, 3, -1, 4, -1, 3, -1, 2, -1, 0, -1, -1, -1, 2, -1, 3, 4, -1, 3, 2, -1, 0, -1, 1, 0, -1, -1, -1, -1], baixo: [0, -1, -1, 0, -1, 0, -1, -1, 0, -1, -1, 0, -1, 1, -1, -1], onda: 'sawtooth' },
    3: { bpm: 92, base: 164.81, esc: [0, 3, 5, 7, 10], mel: [4, -1, -1, 3, -1, 2, -1, 0, 2, -1, -1, 3, -1, 4, -1, -1, 5, -1, 4, -1, 3, -1, 2, -1, 1, -1, 0, -1, -1, -1, -1, -1], baixo: [0, -1, -1, -1, 2, -1, -1, -1, 0, -1, -1, -1, 3, -1, 2, -1], onda: 'sine' }
  };
  function iniciar() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    try {
      var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      ctx = new AC(); gM = ctx.createGain(); gS = ctx.createGain();
      gM.connect(ctx.destination); gS.connect(ctx.destination); aplicar();
      if (regiao >= 0) { var r = regiao; regiao = -1; musica(r); }
    } catch (e) { ctx = null; }
  }
  function aplicar() { if (!ctx) return; gM.gain.value = vol.musica * 0.35; gS.gain.value = vol.efeitos * 0.6; }
  function volumes(m, e) { vol.musica = m; vol.efeitos = e; aplicar(); }
  function tom(f, dur, tipo, v, slide, at, dest) {
    if (!ctx) return; at = at || 0;
    var t = ctx.currentTime + at, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = tipo || 'sine'; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, f * slide), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v || 0.3, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(dest || gS); o.start(t); o.stop(t + dur + 0.05);
  }
  function ruido(dur, v, freq, at, dest) {
    if (!ctx) return; at = at || 0;
    var t = ctx.currentTime + at, n = Math.floor(ctx.sampleRate * dur), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0);
    for (var i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    var s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = b; f.type = 'bandpass'; f.frequency.value = freq || 1500; g.gain.value = v || 0.3;
    s.connect(f); f.connect(g); g.connect(dest || gS); s.start(t);
  }
  var ultimo = {};
  function sfx(n) {
    if (!ctx || !ativo) return;
    var agora = ctx.currentTime; if (ultimo[n] && agora - ultimo[n] < 0.04) return; ultimo[n] = agora;
    switch (n) {
      case 'saci': tom(700, 0.09, 'square', 0.12, 1.6); break;
      case 'iara': tom(900, 0.25, 'sine', 0.2, 1.5); tom(1350, 0.25, 'sine', 0.1, 1.2, 0.04); break;
      case 'boitata': ruido(0.3, 0.3, 500); tom(140, 0.3, 'sawtooth', 0.15, 0.5); break;
      case 'caipora': tom(300, 0.1, 'triangle', 0.2, 0.7); break;
      case 'impacto': ruido(0.12, 0.25, 900); break;
      case 'explosao': ruido(0.4, 0.4, 300); tom(90, 0.35, 'sine', 0.35, 0.4); break;
      case 'morte': tom(520, 0.25, 'triangle', 0.2, 0.4); ruido(0.1, 0.15, 2500); break;
      case 'moeda': tom(988, 0.08, 'square', 0.12); tom(1319, 0.14, 'square', 0.12, 1, 0.07); break;
      case 'construir': tom(220, 0.12, 'square', 0.2, 1.5); tom(330, 0.12, 'square', 0.2, 1.5, 0.1); tom(440, 0.18, 'square', 0.2, 1, 0.2); break;
      case 'melhorar': [392, 494, 587, 784].forEach(function (f, i) { tom(f, 0.15, 'triangle', 0.25, 1, i * 0.07); }); break;
      case 'vender': tom(600, 0.1, 'square', 0.15, 0.6); tom(400, 0.15, 'square', 0.15, 0.6, 0.09); break;
      case 'erro': tom(160, 0.2, 'sawtooth', 0.2, 0.8); break;
      case 'clique': tom(660, 0.05, 'square', 0.1); break;
      case 'onda': [262, 330, 392, 523].forEach(function (f, i) { tom(f, 0.25, 'sawtooth', 0.15, 1, i * 0.12); }); ruido(0.3, 0.1, 400, 0); break;
      case 'vazou': tom(200, 0.4, 'sawtooth', 0.3, 0.4); tom(150, 0.4, 'square', 0.2, 0.4, 0.05); break;
      case 'bloqueio': tom(330, 0.07, 'square', 0.12); break;
      case 'assobio': tom(1800, 0.35, 'sine', 0.2, 0.5); tom(2400, 0.3, 'sine', 0.1, 0.6, 0.05); break;
      case 'magia': tom(300, 0.5, 'sine', 0.25, 3); tom(450, 0.5, 'triangle', 0.2, 3, 0.05); break;
      case 'mula': ruido(0.8, 0.3, 700); [180, 160, 180, 160, 180, 160].forEach(function (f, i) { tom(f, 0.08, 'square', 0.2, 0.7, i * 0.1); }); break;
      case 'rugido': tom(90, 0.9, 'sawtooth', 0.35, 0.5); ruido(0.9, 0.25, 250); break;
      case 'chefe': tom(70, 1.0, 'sawtooth', 0.35, 1.2); tom(75, 1.0, 'square', 0.2, 1.1, 0.05); break;
      case 'vitoria': [523, 659, 784, 1047, 784, 1047].forEach(function (f, i) { tom(f, 0.22, 'triangle', 0.28, 1, i * 0.14); }); break;
      case 'derrota': [392, 330, 262, 196].forEach(function (f, i) { tom(f, 0.35, 'triangle', 0.28, 0.9, i * 0.22); }); break;
      case 'sapo': tom(120, 0.15, 'square', 0.25, 1.8); tom(180, 0.15, 'square', 0.25, 1.4, 0.15); break;
      case 'nivel': [440, 554, 659].forEach(function (f, i) { tom(f, 0.15, 'square', 0.18, 1, i * 0.08); }); break;
    }
  }
  function nota(esc, grau, oit) { var o = Math.floor(grau / esc.esc.length); return esc.base * Math.pow(2, (esc.esc[((grau % esc.esc.length) + esc.esc.length) % esc.esc.length] + 12 * (o + (oit || 0))) / 12); }
  function agendar() {
    if (!ctx) return; var R = ESC[regiao]; if (!R) return;
    var dur = 60 / R.bpm / 4;
    while (prox < ctx.currentTime + 0.2) {
      var p = passoM % 32, at = Math.max(0, prox - ctx.currentTime);
      var m = R.mel[p]; if (m >= 0) tom(nota(R, m, 1), dur * 1.6, R.onda, 0.22, 1, at, gM);
      var b = R.baixo[p % 16]; if (b >= 0) tom(nota(R, b, -1), dur * 2.5, 'triangle', 0.35, 1, at, gM);
      var q = p % 16;
      if (q === 0 || q === 6 || q === 10 || (regiao === 2 && q === 3)) tom(110, 0.12, 'sine', 0.5, 0.4, at, gM);
      if (q === 4 || q === 12) ruido(0.08, 0.18, 2200, at, gM);
      if (q % 2 === 0) ruido(0.03, 0.05, 6000, at, gM);
      prox += dur; passoM++;
    }
  }
  function musica(r) {
    if (r === regiao) return; regiao = r;
    if (!ctx) return; if (timer) clearInterval(timer);
    if (r < 0) { timer = null; return; }
    prox = ctx.currentTime + 0.1; passoM = 0; timer = setInterval(agendar, 40);
  }
  function parar() { musica(-1); }
  function pausar(p) { ativo = !p; if (ctx) { if (p) ctx.suspend(); else ctx.resume(); } }
  return { iniciar: iniciar, volumes: volumes, sfx: sfx, musica: musica, parar: parar, pausar: pausar };
})();
