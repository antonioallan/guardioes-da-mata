// Sprites PINTADOS (motor Pintor + módulos anatômicos): Lenhador (inimigo) e Iara (torre). Renderizados uma vez, em fatias, enquanto o jogo roda (menu), e guardados em cache de canvases.
// Enquanto um quadro ainda não está pronto, o jogo usa o desenho vetorial original. Para comparar: abra o jogo com ?vetor=1 (só vetorial) ou ?pintado=1 (padrão).
var ArtePintada = (function () {
  var P = {}, cache = {}, fila = [], q = (typeof location !== 'undefined' && location.search) || '', ligado = !/[?&]vetor=1/.test(q), qualidade = /[?&]qualidade=(desempenho|alta)/.test(q) ? RegExp.$1 : 'padrao';
  var DEF = {
    lenhador: { n: 8, esc: 0.8, pe: 4, spec: function (i, n) { return lenhadorBotas44F1(i / n, { corpo: CORPOS_PERNAS42F.padrao }); } },
    iara: { n: 6, esc: 1, pe: 0, spec: function (i, n) { return iaraCabeca45B(i / n, {}); } }
  };
  function existe() { return typeof Pintor !== 'undefined' && typeof Anatomia !== 'undefined' && typeof lenhadorBotas44F1 === 'function' && typeof iaraCabeca45B === 'function'; }
  function preparar() {
    if (!ligado || !existe()) return;
    for (var k in DEF) for (var i = 0; i < DEF[k].n; i++) fila.push([k, i]);
    seguinte();
  }
  function seguinte() {
    var it = fila.shift(); if (!it) return;
    try {
      var d = DEF[it[0]], s = d.spec(it[1], d.n), cv = Pintor.renderizar(s, { qualidade: qualidade });
      (cache[it[0]] = cache[it[0]] || []);
      cache[it[0]][it[1]] = { cv: cv, ox: s.ox, oy: s.oy, w: s.w, h: s.h };
    } catch (e) { if (typeof console !== 'undefined') console.error('ArtePintada', it, e); fila.length = 0; ligado = false; return; }
    setTimeout(seguinte, 25);
  }
  // desenha o quadro mais próximo que já esteja pronto; devolve false se nada está pronto (aí vale o vetor)
  function quadro(tipo, fase) {
    var d = DEF[tipo], arr = cache[tipo]; if (!ligado || !d || !arr) return null;
    var i = Math.floor((fase - Math.floor(fase)) * d.n) % d.n, k, f;
    for (k = 0; k < d.n; k++) { f = arr[(i + d.n - k) % d.n]; if (f) return f; }
    return null;
  }
  function desenhar(c, tipo, fase) {
    var f = quadro(tipo, fase); if (!f) return false; var d = DEF[tipo], s = d.esc;
    c.save(); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
    c.drawImage(f.cv, -f.ox * s, (-f.oy - d.pe) * s, f.w * s, f.h * s); c.restore(); return true;
  }
  function init() {
    var A = Arte, vet = {};
    // Lenhador (inimigo): o Arte.inimigo já aplica face/escala; aqui só o corpo
    vet.lenhador = A.D.lenhador;
    A.D.lenhador = function (c, t, o) {
      var fase = o.andando || o.fuga ? t * 9 / 6.2832 : 0;
      if (!quadro('lenhador', fase)) return vet.lenhador(c, t, o);
      c.save(); var atk = o.atk || 0; if (atk) { c.translate(0, 0); c.rotate(-0.1 * atk); }
      desenhar(c, 'lenhador', fase); c.restore();
      if (o.stun) A.helpers.estrelinhas(c, t, -106, 11);
    };
    // Iara (torre): corpo pintado + os efeitos de ataque do original (bolha, notas, arcos)
    vet.iara = A.T.iara;
    A.T.iara = function (c, nivel, esp, t, o) {
      var fase = (t * 0.4); if (!quadro('iara', fase)) return vet.iara(c, nivel, esp, t, o);
      var sw = Math.sin(t * 2) * 1.2; c.save(); c.translate(sw * 0.5, 0); desenhar(c, 'iara', fase); c.restore();
      var atk = o.atk || 0;
      if (atk > 0) { c.save(); c.globalAlpha = atk; var r = 8 + (1 - atk) * 16; c.fillStyle = 'rgba(170,235,255,0.45)'; c.beginPath(); c.arc(sw, -62, r, 0, 6.2832); c.fill(); c.restore(); }
      c.save(); c.lineWidth = 2.5; c.fillStyle = '#fff'; c.strokeStyle = '#2a1810';
      if (esp === 0) for (var n = 0; n < 3; n++) { var ny = -80 - ((t * 20 + n * 14) % 30), nx = -22 + n * 22 + Math.sin(t * 3 + n) * 4; c.beginPath(); c.ellipse(nx, ny, 4.5, 3.4, -0.4, 0, 6.2832); c.fill(); c.stroke(); c.beginPath(); c.moveTo(nx + 3.5, ny); c.lineTo(nx + 3.5, ny - 11); c.stroke(); }
      if (esp === 1) { c.strokeStyle = 'rgba(120,225,255,0.95)'; c.lineWidth = 3.5; for (var m = 0; m < 3; m++) { c.beginPath(); c.arc(0, -32, 32 + m * 5, t * 2 + m * 2, t * 2 + m * 2 + 1.7); c.stroke(); } }
      c.restore();
    };
    P.vetor = vet;
  }
  P.preparar = preparar; P.init = init; P.pronto = function () { var n = 0, tot = 0, k; for (k in DEF) { tot += DEF[k].n; (cache[k] || []).forEach(function () { n++; }); } return n / tot; }; P.ligado = function () { return ligado; };
  if (typeof Arte !== 'undefined' && existe()) { init(); if (typeof setTimeout !== 'undefined') setTimeout(preparar, 60); }
  return P;
})();
