// Sprites PINTADOS (motor Pintor + módulos anatômicos) para TODO o elenco: inimigos, chefes, unidades e torres. Cada personagem é renderizado em alguns quadros (ciclo de caminhada/respiração),
// em fatias e em segundo plano, e guardado num cache de canvases. Enquanto um quadro não está pronto vale o desenho vetorial original. Abra o jogo com ?vetor=1 para ver só o vetorial.
var ArtePintada = (function () {
  var P = {}, cache = {}, fila = [], q = (typeof location !== 'undefined' && location.search) || '', ligado = !/[?&]vetor=1/.test(q), qualidade = /[?&]qualidade=(desempenho|alta|padrao)/.test(q) ? RegExp.$1 : null;
  var DEF = {};
  DEF.lenhador = { g: 'D', n: 8, esc: 0.8, pe: 4, q: 'padrao', andar: 9, spec: function (i, n) { return lenhadorBotas44F1(i / n, { corpo: CORPOS_PERNAS42F.padrao }); } };
  DEF.iara = { g: 'T', n: 6, esc: 1, pe: 0, q: 'padrao', spec: function (i, n) { return iaraCabeca45B(i / n, {}); } };
  var PE = { cacador: 4, mecanico: 4, curupira: 3 };
  function existe() { return typeof Pintor !== 'undefined' && typeof Anatomia !== 'undefined' && typeof lenhadorBotas44F1 === 'function' && typeof iaraCabeca45B === 'function'; }
  function registrar() {
    if (typeof Pers47 === 'undefined') return;
    Object.keys(Pers47.META).forEach(function (k) { var m = Pers47.META[k]; DEF[k] = { g: m.g, n: m.n, esc: m.esc, pe: PE[k] || 0, q: m.q, andar: m.andar, spec: function (i, n) { return Pers47.X[k](i / n, {}); } }; });
  }
  var ORDEM = ['lenhador', 'iara', 'saci', 'boitata', 'caipora', 'cacador', 'mecanico', 'motoqueiro', 'drone', 'trator', 'curupira', 'queixada', 'onca', 'lobisomem', 'mapinguari', 'minhocao', 'minhocao_m', 'cuca', 'cuca_falsa'];
  function preparar() {
    if (!ligado || !existe()) return;
    ORDEM.forEach(function (k) { if (DEF[k]) for (var i = 0; i < DEF[k].n; i++) fila.push([k, i]); });
    seguinte();
  }
  function seguinte() {
    var it = fila.shift(); if (!it) return;
    try {
      var d = DEF[it[0]], s = d.spec(it[1], d.n), cv = Pintor.renderizar(s, { qualidade: qualidade || d.q });
      (cache[it[0]] = cache[it[0]] || [])[it[1]] = { cv: cv, ox: s.ox, oy: s.oy, w: s.w, h: s.h };
    } catch (e) { if (typeof console !== 'undefined') console.error('ArtePintada', it, e); delete DEF[it[0]]; fila = fila.filter(function (x) { return x[0] !== it[0]; }); }
    setTimeout(seguinte, 25);
  }
  function quadro(tipo, fase) {
    var d = DEF[tipo], arr = cache[tipo]; if (!ligado || !d || !arr) return null;
    var i = Math.floor((fase - Math.floor(fase)) * d.n) % d.n, k, f;
    for (k = 0; k < d.n; k++) { f = arr[(i + d.n - k) % d.n]; if (f) return f; }
    return null;
  }
  function desenhar(c, tipo, fase, esc2) {
    var f = quadro(tipo, fase); if (!f) return false; var d = DEF[tipo], s = d.esc * (esc2 || 1);
    c.save(); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
    c.drawImage(f.cv, -f.ox * s, (-f.oy - d.pe) * s, f.w * s, f.h * s); c.restore(); return true;
  }
  function altura(tipo) { var f = quadro(tipo, 0), d = DEF[tipo]; return f ? (f.oy * d.esc) : 80; }
  function init() {
    var A = Arte, vet = {}, grupos = { D: A.D, U: A.U, T: A.T };
    registrar();
    Object.keys(DEF).forEach(function (k) {
      var d = DEF[k], G = grupos[d.g]; if (!G || !G[k]) return; vet[k] = G[k];
      if (d.g === 'T') {
        G[k] = function (c, nivel, esp, t, o) {
          var fase = t * 0.4; if (!quadro(k, fase)) return vet[k](c, nivel, esp, t, o);
          var sw = Math.sin(t * 2) * 0.6; c.save(); c.translate(sw, 0); desenhar(c, k, fase, 0.92 + 0.08 * (nivel || 1)); c.restore();
          if (k === 'iara') { efeitosIara(c, esp, t, o, sw); return; }
          var atk = (o && o.atk) || 0; if (atk > 0) { c.save(); c.globalAlpha = atk * 0.7; c.strokeStyle = k === 'boitata' ? '#ffd23a' : '#fff6c0'; c.lineWidth = 4; c.beginPath(); c.ellipse(0, -30, 24 + (1 - atk) * 28, 12 + (1 - atk) * 14, 0, 0, 6.2832); c.stroke(); c.restore(); }
        };
      } else {
        G[k] = function (c, t, o) {
          o = o || {}; var fase = (o.andando || o.fuga) && d.andar ? t * d.andar / 6.2832 : (d.andar === 3 || d.andar === 4 ? t * d.andar / 6.2832 : 0), atk = o.atk || 0, tipoQ = k;
          if (k === 'minhocao' && o.mergulho) tipoQ = 'minhocao_m';
          if (!quadro(tipoQ, fase)) return vet[k](c, t, o);
          var h = altura(k);
          if (o.furia) { c.save(); c.fillStyle = 'rgba(255,50,30,' + (0.16 + Math.sin(t * 8) * 0.05) + ')'; c.beginPath(); c.ellipse(0, -h * 0.5, h * 0.36, h * 0.55, 0, 0, 6.2832); c.fill(); c.restore(); }
          c.save(); if (atk) { c.translate(atk * 4, 0); c.rotate(-0.09 * atk); }
          desenhar(c, tipoQ, fase); c.restore();
          if (o.curando) { c.fillStyle = '#5be07a'; for (var i = 0; i < 3; i++) { var yy = -h - 6 - ((t * 25 + i * 9) % 18); c.fillRect(-14 + i * 14, yy, 6, 2.4); c.fillRect(-12 + i * 14, yy - 1.8, 2.4, 6); } }
          if (o.stun) A.helpers.estrelinhas(c, t, -h - 8, Math.max(10, h * 0.16));
        };
      }
    });
    P.vetor = vet;
  }
  function efeitosIara(c, esp, t, o, sw) { // bolha, notas e arcos do original
    var atk = (o && o.atk) || 0;
    if (atk > 0) { c.save(); c.globalAlpha = atk; var r = 8 + (1 - atk) * 16; c.fillStyle = 'rgba(170,235,255,0.45)'; c.beginPath(); c.arc(sw, -62, r, 0, 6.2832); c.fill(); c.restore(); }
    c.save(); c.lineWidth = 2.5; c.fillStyle = '#fff'; c.strokeStyle = '#2a1810';
    if (esp === 0) for (var n = 0; n < 3; n++) { var ny = -80 - ((t * 20 + n * 14) % 30), nx = -22 + n * 22 + Math.sin(t * 3 + n) * 4; c.beginPath(); c.ellipse(nx, ny, 4.5, 3.4, -0.4, 0, 6.2832); c.fill(); c.stroke(); c.beginPath(); c.moveTo(nx + 3.5, ny); c.lineTo(nx + 3.5, ny - 11); c.stroke(); }
    if (esp === 1) { c.strokeStyle = 'rgba(120,225,255,0.95)'; c.lineWidth = 3.5; for (var m = 0; m < 3; m++) { c.beginPath(); c.arc(0, -32, 32 + m * 5, t * 2 + m * 2, t * 2 + m * 2 + 1.7); c.stroke(); } }
    c.restore();
  }
  P.preparar = preparar; P.init = init; P.ligado = function () { return ligado; };
  P.pronto = function () { var n = 0, tot = 0; Object.keys(DEF).forEach(function (k) { tot += DEF[k].n; (cache[k] || []).forEach(function () { n++; }); }); return tot ? n / tot : 0; };
  if (typeof Arte !== 'undefined' && existe()) { init(); if (typeof setTimeout !== 'undefined') setTimeout(preparar, 60); }
  return P;
})();
