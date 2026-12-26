// Anatomia: construção anatômica orgânica (Fase 4.1). A geometria aqui é FERRAMENTA DE CONSTRUÇÃO: gera contornos, varreduras, massas e planos
// que são compilados para o formato de peça que o renderizador do Pintor já consome (forma(ctx) + metadados). Não há pintura neste módulo.
//   Contorno   — contorno fechado Hermite/Bézier com tangentes por vértice, tipos (liso|quina|junta), marcos anatômicos e consultas.
//   Varredura  — generalização de F.tubo: larguras esquerda/direita independentes, seções variáveis, abaulados nomeados, estreitamento em juntas.
//   Massa      — convexa/côncava/plano em COORDENADAS ANATÔMICAS (u ao longo do eixo, v através da largura) -> altura somada pelo motor.
//   parte      — monta o dicionário de peça (com F.fundir para unir regiões numa só silhueta).
var Anatomia = (function () {
  var TAU = 6.283185307;
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(a, b, t) { return a + (b - a) * t; }

  // ---------------------------------------------------------------- Contorno
  function Contorno(vs, opc) {
    if (!(this instanceof Contorno)) return new Contorno(vs, opc);
    opc = opc || {}; this.tens = opc.tens === undefined ? 0.5 : opc.tens;
    this.v = vs.map(function (q) { return { p: q.p.slice(), tipo: q.tipo || 'liso', tag: q.tag || null, tin: q.tin || null, tout: q.tout || null, ti: q.ti === undefined ? 1 : q.ti, to: q.to === undefined ? 1 : q.to }; });
    this._seg = null;
  }
  Contorno.prototype._tang = function (i) {
    var n = this.v.length, v = this.v[i], a = this.v[(i - 1 + n) % n].p, b = this.v[(i + 1) % n].p, p = v.p, tin, tout;
    var dA = Math.hypot(p[0] - a[0], p[1] - a[1]) || 1e-6, dB = Math.hypot(b[0] - p[0], b[1] - p[1]) || 1e-6;
    if (v.tipo === 'quina') { tin = [p[0] - a[0], p[1] - a[1]]; tout = [b[0] - p[0], b[1] - p[1]]; }
    else {
      var k = this.tens * (v.tipo === 'junta' ? 0.8 : 1), sx = (b[0] - a[0]) * k, sy = (b[1] - a[1]) * k, wi = 2 * dA / (dA + dB), wo = 2 * dB / (dA + dB);
      tin = [sx * wi, sy * wi]; tout = [sx * wo, sy * wo];
    }
    if (v.tin) tin = v.tin; if (v.tout) tout = v.tout;
    return { tin: [tin[0] * v.ti, tin[1] * v.ti], tout: [tout[0] * v.to, tout[1] * v.to] };
  };
  // segmentos Bézier cúbicos [P0,P1,P2,P3]
  Contorno.prototype.segmentos = function () {
    if (this._seg) return this._seg; var n = this.v.length, T = [], i, s = [];
    for (i = 0; i < n; i++) T.push(this._tang(i));
    for (i = 0; i < n; i++) { var j = (i + 1) % n, p0 = this.v[i].p, p3 = this.v[j].p; s.push([p0, [p0[0] + T[i].tout[0] / 3, p0[1] + T[i].tout[1] / 3], [p3[0] - T[j].tin[0] / 3, p3[1] - T[j].tin[1] / 3], p3]); }
    return (this._seg = s);
  };
  function bez(s, t) { var u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t; return [a * s[0][0] + b * s[1][0] + c * s[2][0] + d * s[3][0], a * s[0][1] + b * s[1][1] + c * s[2][1] + d * s[3][1]]; }
  Contorno.prototype.pontos = function (m) { m = m || 12; var S = this.segmentos(), o = [], i, k; for (i = 0; i < S.length; i++) for (k = 0; k < m; k++) o.push(bez(S[i], k / m)); return o; };
  Contorno.prototype.bbox = function () {
    var P = this.pontos(16), x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; P.forEach(function (q) { if (q[0] < x0) x0 = q[0]; if (q[0] > x1) x1 = q[0]; if (q[1] < y0) y0 = q[1]; if (q[1] > y1) y1 = q[1]; }); return [x0, y0, x1, y1];
  };
  Contorno.prototype.marco = function (tag) { for (var i = 0; i < this.v.length; i++) if (this.v[i].tag === tag) return this.v[i].p.slice(); return null; };
  Contorno.prototype.marcos = function () { var o = {}; this.v.forEach(function (q) { if (q.tag) o[q.tag] = q.p.slice(); }); return o; };
  Contorno.prototype.contem = function (x, y) { var P = this.pontos(8), d = false, i, j; for (i = 0, j = P.length - 1; i < P.length; j = i++) if (((P[i][1] > y) !== (P[j][1] > y)) && (x < (P[j][0] - P[i][0]) * (y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0])) d = !d; return d; };
  Contorno.prototype.maisProximo = function (x, y) {
    var S = this.segmentos(), best = { d: 1e9 }, i, k; for (i = 0; i < S.length; i++) for (k = 0; k <= 16; k++) { var q = bez(S[i], k / 16), d = Math.hypot(q[0] - x, q[1] - y); if (d < best.d) best = { d: d, p: q, seg: i, t: k / 16 }; } return best;
  };
  Contorno.prototype.area = function () { var P = this.pontos(8), a = 0, i; for (i = 0; i < P.length; i++) { var q = P[(i + 1) % P.length]; a += P[i][0] * q[1] - q[0] * P[i][1]; } return Math.abs(a) / 2; };
  // métricas de leitura da silhueta: inflexões (alternância côncavo/convexo), curvatura e nº de quinas — usadas na validação
  Contorno.prototype.metricas = function () {
    var P = this.pontos(4), n = P.length, i, prev = 0, infl = 0, quinas = 0, cm = 0, soma = 0, nn = 0;
    for (i = 0; i < n; i++) {
      var a = P[(i - 1 + n) % n], b = P[i], c = P[(i + 1) % n], a1 = Math.atan2(b[1] - a[1], b[0] - a[0]), a2 = Math.atan2(c[1] - b[1], c[0] - b[0]), da = a2 - a1; while (da > Math.PI) da -= TAU; while (da < -Math.PI) da += TAU;
      var cu = Math.abs(da) / (Math.hypot(c[0] - b[0], c[1] - b[1]) + 1e-6); soma += cu; nn++; if (cu > cm) cm = cu; if (Math.abs(da) > 0.5) quinas++;
      if (Math.abs(da) > 0.004) { var sg = da > 0 ? 1 : -1; if (prev && sg !== prev) infl++; prev = sg; }
    }
    return { inflexoes: infl, curvaturaMax: cm, curvaturaMedia: soma / nn, quinas: quinas, area: this.area(), vertices: this.v.length };
  };
  Contorno.prototype.compilar = function (opc) {
    var S = this.segmentos(), bb = this.bbox(), self = this;
    var f = function (c) { c.beginPath(); c.moveTo(S[0][0][0], S[0][0][1]); for (var i = 0; i < S.length; i++) c.bezierCurveTo(S[i][1][0], S[i][1][1], S[i][2][0], S[i][2][1], S[i][3][0], S[i][3][1]); c.closePath(); c.fill(); };
    f.caixa = [bb[0] - 2, bb[1] - 2, bb[2] + 2, bb[3] + 2]; f.contorno = self; if (opc && opc.guia) f.guia = opc.guia; return f;
  };
  // atalho: lista de pontos [x,y] -> Contorno liso (compatível com F.organica)
  Contorno.deLista = function (pts, tens, tags) { return new Contorno(pts.map(function (p, i) { return { p: p, tag: tags && tags[i] || null }; }), { tens: tens }); };

  // ---------------------------------------------------------------- Varredura
  function pchip(xs, ys) { // interpolação monotônica cúbica (sem sobrepasso entre seções)
    var n = xs.length, h = [], d = [], m = [], i; for (i = 0; i < n - 1; i++) { h.push(xs[i + 1] - xs[i]); d.push((ys[i + 1] - ys[i]) / h[i]); }
    m[0] = d[0] || 0; m[n - 1] = d[n - 2] || 0; for (i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i]);
    return function (x) {
      if (x <= xs[0]) return ys[0]; if (x >= xs[n - 1]) return ys[n - 1]; var k = 0; while (x > xs[k + 1]) k++;
      var t = (x - xs[k]) / h[k], t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * ys[k] + (t3 - 2 * t2 + t) * h[k] * m[k] + (-2 * t3 + 3 * t2) * ys[k + 1] + (t3 - t2) * h[k] * m[k + 1];
    };
  }
  // o = { eixo:[[x,y],...] (juntas), secoes:[{u,e,d}], abaulados:[{nome,u,lado:'e'|'d'|'ambos',amp,larg,h}], juntas:[{u,fator,larg,nome}], cap:{ini,fim}, passo }
  // Eixo: spline de Catmull-Rom pelas juntas, parâmetro u = índice da junta (0 = ombro, 1 = cotovelo, 2 = punho). 'e' = lado esquerdo de quem percorre o eixo (tela com y para baixo).
  function Varredura(o) {
    if (!(this instanceof Varredura)) return new Varredura(o);
    this.o = o; var J = this.J = o.eixo, n = J.length, S = o.secoes.slice().sort(function (a, b) { return a.u - b.u; });
    this.fe = pchip(S.map(function (q) { return q.u; }), S.map(function (q) { return q.e; })); this.fd = pchip(S.map(function (q) { return q.u; }), S.map(function (q) { return q.d; }));
    this.ab = o.abaulados || []; this.jt = o.juntas || []; this.passo = o.passo || 0.04; this.umax = n - 1; this.cap = o.cap || {};
  }
  Varredura.prototype.eixo = function (u) { // ponto, tangente unitária e velocidade |dP/du|
    var J = this.J, n = J.length, i = cl(Math.floor(u), 0, n - 2), t = u - i, p0 = J[Math.max(i - 1, 0)], p1 = J[i], p2 = J[i + 1], p3 = J[Math.min(i + 2, n - 1)], t2 = t * t, t3 = t2 * t;
    var m1x = (p2[0] - p0[0]) * 0.5, m1y = (p2[1] - p0[1]) * 0.5, m2x = (p3[0] - p1[0]) * 0.5, m2y = (p3[1] - p1[1]) * 0.5;
    if (i === 0) { m1x = p2[0] - p1[0]; m1y = p2[1] - p1[1]; } if (i === n - 2) { m2x = p2[0] - p1[0]; m2y = p2[1] - p1[1]; }
    var h00 = 2 * t3 - 3 * t2 + 1, h10 = t3 - 2 * t2 + t, h01 = -2 * t3 + 3 * t2, h11 = t3 - t2, x = h00 * p1[0] + h10 * m1x + h01 * p2[0] + h11 * m2x, y = h00 * p1[1] + h10 * m1y + h01 * p2[1] + h11 * m2y;
    var dx = (6 * t2 - 6 * t) * p1[0] + (3 * t2 - 4 * t + 1) * m1x + (-6 * t2 + 6 * t) * p2[0] + (3 * t2 - 2 * t) * m2x, dy = (6 * t2 - 6 * t) * p1[1] + (3 * t2 - 4 * t + 1) * m1y + (-6 * t2 + 6 * t) * p2[1] + (3 * t2 - 2 * t) * m2y, sp = Math.hypot(dx, dy) || 1;
    if (u < 0) { var e0 = this.eixo(0); return { p: [e0.p[0] + e0.t[0] * e0.v * u, e0.p[1] + e0.t[1] * e0.v * u], t: e0.t, v: e0.v }; }
    if (u > this.umax) { var e1 = this.eixo(this.umax); return { p: [e1.p[0] + e1.t[0] * e1.v * (u - this.umax), e1.p[1] + e1.t[1] * e1.v * (u - this.umax)], t: e1.t, v: e1.v }; }
    return { p: [x, y], t: [dx / sp, dy / sp], v: sp };
  };
  Varredura.prototype.largura = function (u) {
    var e = this.fe(u), d = this.fd(u), i, q, du, w;
    for (i = 0; i < this.ab.length; i++) { q = this.ab[i]; du = (u - q.u) / q.larg; if (Math.abs(du) >= 1) continue; w = Math.pow(1 - du * du, 2) * q.amp; if (q.lado !== 'd') e += w; if (q.lado !== 'e') d += w; }
    for (i = 0; i < this.jt.length; i++) { q = this.jt[i]; du = (u - q.u) / (q.larg || 0.2); if (Math.abs(du) >= 1) continue; w = 1 - (1 - q.fator) * Math.pow(1 - du * du, 2); e *= w; d *= w; }
    return { e: Math.max(0.3, e), d: Math.max(0.3, d) };
  };
  // ponto em coordenadas anatômicas: u ao longo do eixo; v em [-1,1] (+1 = borda do lado 'e', -1 = borda do lado 'd', 0 = eixo)
  Varredura.prototype.ponto = function (u, v) { var a = this.eixo(u), w = this.largura(u), nx = a.t[1], ny = -a.t[0], k = v >= 0 ? v * w.e : v * w.d; return [a.p[0] + nx * k, a.p[1] + ny * k]; };
  Varredura.prototype.contorno = function (u0, u1, opc) {
    opc = opc || {}; if (u0 === undefined) u0 = 0; if (u1 === undefined) u1 = this.umax;
    var us = [], u, i, st = this.passo, extra = [];
    this.ab.forEach(function (q) { if (q.u > u0 && q.u < u1) extra.push([q.u, q.nome]); }); this.jt.forEach(function (q) { if (q.u > u0 && q.u < u1) extra.push([q.u, q.nome]); });
    for (u = u0; u < u1 - 1e-6; u += st) us.push([u, null]); us.push([u1, null]);
    extra.forEach(function (q) { us.push([q[0], q[1]]); }); us.sort(function (a, b) { return a[0] - b[0]; });
    // sem pontos quase coincidentes (tangentes degeneradas): mantém o que tem marco; as pontas u0/u1 nunca saem
    var lim = st * 0.3, un = []; us.forEach(function (q, i) { var last = un[un.length - 1]; if (last && q[0] - last[0] < lim) { if (q[1] && !last[1] && last[0] !== u0 && last[0] !== u1) un[un.length - 1] = q; else if (q[1] && !last[1]) { /* ponta: mantém, descarta o marco */ } return; } un.push(q); }); us = un;
    var capI = opc.capIni === undefined ? (this.cap.ini === undefined ? 0.9 : this.cap.ini) : opc.capIni, capF = opc.capFim === undefined ? (this.cap.fim === undefined ? 0.9 : this.cap.fim) : opc.capFim;
    var L = [], R = [], self = this; us.forEach(function (q) {
      var a = self.eixo(q[0]), w = self.largura(q[0]), nx = a.t[1], ny = -a.t[0];
      L.push({ t: a.t, dA: a.v * st, p: [a.p[0] + nx * w.e, a.p[1] + ny * w.e], tag: q[1] ? q[1] + '.e' : null, tipo: q[1] && self.jt.some(function (j) { return j.nome === q[1]; }) ? 'junta' : 'liso' }); R.push({ t: a.t, dA: a.v * st, p: [a.p[0] - nx * w.d, a.p[1] - ny * w.d], tag: q[1] ? q[1] + '.d' : null, tipo: q[1] && self.jt.some(function (j) { return j.nome === q[1]; }) ? 'junta' : 'liso' });
    });
    // dobras do lado interno de uma curva fechada: pontos que recuam ao longo do eixo são descartados (o contorno vira um vinco, não um laço auto-intersectante)
    function semDobras(l) { // desfaz laços: se dois segmentos não adjacentes se cruzam, remove os pontos entre eles e fica só a interseção
      var guard = 0, a, b;
      function inter(p1, p2, p3, p4) { var d = (p2[0] - p1[0]) * (p4[1] - p3[1]) - (p2[1] - p1[1]) * (p4[0] - p3[0]); if (Math.abs(d) < 1e-12) return null; var t = ((p3[0] - p1[0]) * (p4[1] - p3[1]) - (p3[1] - p1[1]) * (p4[0] - p3[0])) / d, u = ((p3[0] - p1[0]) * (p2[1] - p1[1]) - (p3[1] - p1[1]) * (p2[0] - p1[0])) / d; return (t > 0 && t < 1 && u > 0 && u < 1) ? [p1[0] + t * (p2[0] - p1[0]), p1[1] + t * (p2[1] - p1[1])] : null; }
      var again = true; while (again && guard++ < 20) { again = false; for (a = 0; a < l.length - 3 && !again; a++) for (b = a + 2; b < l.length - 1; b++) { var x = inter(l[a].p, l[a + 1].p, l[b].p, l[b + 1].p); if (x) { l.splice(a + 1, b - a, { t: l[a].t, dA: l[a].dA, p: x, tipo: 'liso' }); again = true; break; } } }
      return l;
    }
    L = semDobras(L); R = semDobras(R);
    function capa(u, f, ini) { // pontos da tampa (semi-elipse), do lado 'e' ao 'd' (fim) ou do 'd' ao 'e' (início)
      var a = self.eixo(u), w = self.largura(u), nx = a.t[1], ny = -a.t[0], out = [], k, fi, s, fw, dir = ini ? -1 : 1;
      for (k = 1; k <= 3; k++) { fi = Math.PI * k / 4; s = (w.e - w.d) / 2 + (w.e + w.d) / 2 * Math.cos(ini ? Math.PI - fi : fi); fw = dir * f * (w.e + w.d) / 2 * Math.sin(fi); out.push({ p: [a.p[0] + nx * s + a.t[0] * fw, a.p[1] + ny * s + a.t[1] * fw], tipo: 'liso' }); }
      return out;
    }
    var vs = L.slice(); if (capF > 0) vs = vs.concat(capa(u1, capF, false)); else { vs[vs.length - 1].tipo = 'quina'; R[R.length - 1].tipo = 'quina'; }
    vs = vs.concat(R.slice().reverse()); if (capI > 0) vs = vs.concat(capa(u0, capI, true)); else { vs[0].tipo = 'quina'; vs[L.length + (capF > 0 ? 3 : 0)].tipo = 'quina'; }
    return new Contorno(vs, { tens: 0.5 });
  };
  Varredura.prototype.guia = function (u0, u1) { var o = [], u, st = 0.1; u0 = u0 === undefined ? 0 : u0; u1 = u1 === undefined ? this.umax : u1; for (u = u0; u <= u1 + 1e-6; u += st) { var a = this.eixo(u), w = this.largura(u); o.push([a.p[0], a.p[1], (w.e + w.d) / 2]); } return o; };
  Varredura.prototype.forma = function (u0, u1, opc) { var c = this.contorno(u0, u1, opc), f = c.compilar(); f.guia = this.guia(u0, u1); f.varredura = this; return f; };
  // massas em coordenadas anatômicas (ver aplicarMassas no Pintor). Cada uma vira uma massa de mundo.
  // {tipo:'cupula', u, v, ru, rv, h}  ru em unidades de u (junta), rv em fração da meia-largura; {tipo:'crista', u0,u1,v,r,h0,h1}; {tipo:'plano', u,v,ru,rv,ga,gc}
  Varredura.prototype.massas = function (lst) {
    var self = this, out = []; (lst || []).forEach(function (m) {
      var a, w, nx, ny, ww, c;
      if (m.tipo === 'crista') { var wA = self.largura(m.u0), wB = self.largura(m.u1); out.push({ tipo: 'crista', a: self.ponto(m.u0, m.v), b: self.ponto(m.u1, m.v), r0: m.r0 === undefined ? m.r : m.r0, r1: m.r1 === undefined ? m.r : m.r1, h0: m.h0, h1: m.h1 === undefined ? m.h0 : m.h1, exp: m.exp }); return; }
      a = self.eixo(m.u); w = self.largura(m.u); nx = a.t[1]; ny = -a.t[0]; ww = (w.e + w.d) / 2; c = self.ponto(m.u, m.v || 0);
      var rot = Math.atan2(a.t[1], a.t[0]), r = [Math.max(0.5, m.ru * a.v), Math.max(0.5, m.rv * ww)];
      if (m.tipo === 'plano') out.push({ tipo: 'plano', c: c, r: r, rot: rot, g: [a.t[0] * m.ga + nx * m.gc, a.t[1] * m.ga + ny * m.gc] });
      else out.push({ tipo: 'cupula', c: c, r: r, rot: rot, h: m.h, exp: m.exp });
    });
    // massas automáticas dos abaulados que declaram altura h
    this.ab.forEach(function (q) { if (!q.h) return; var lados = q.lado === 'ambos' ? [1, -1] : [q.lado === 'e' ? 1 : -1]; lados.forEach(function (sg) { var a = self.eixo(q.u), w = self.largura(q.u), c = self.ponto(q.u, sg * 0.4); out.push({ tipo: 'cupula', c: c, r: [Math.max(0.5, q.larg * 0.9 * a.v), Math.max(0.5, 0.55 * (w.e + w.d) / 2)], rot: Math.atan2(a.t[1], a.t[0]), h: q.h }); }); });
    return out;
  };


  // ---------------------------------------------------------------- Cabeca (fase 4.2A)
  // Cabeça por marcos anatômicos: UM contorno Hermite (calota craniana, testa, têmporas, zigomas, maxila, ângulos da mandíbula, queixo), massas/planos faciais
  // (testa, arcada, órbitas côncavas, zigoma, transição da bochecha, maxila, mandíbula, queixo, nariz com ponte/ponta/asas/planos laterais) e marcos de feições
  // para o Rosto(). Todas as proporções vêm de parâmetros (variação de crânio/mandíbula/queixo/zigoma) e a expressão é deslocamento de marcos.
  // o: { cx, cy, larg, alt, dir, olhoW, olhoH, olhoY, narizY, bocaY, expr:'bravo'|'serio'|'doce', topo, queixo (y), forma:{cranio,zigoma,mandibula,queixo,testa}, oy }
  function Cabeca(o) {
    var W = o.larg, H = o.alt, d = (o.dir || 0) * W * 0.07, fm = o.forma || {}, kc = fm.cranio === undefined ? 1 : fm.cranio, kz = Math.max(0.85, Math.min(1.35, fm.zigoma === undefined ? 1 : fm.zigoma)), kj = fm.mandibula === undefined ? 1 : fm.mandibula, kq = fm.queixo === undefined ? 1 : fm.queixo, giro = o.giro === undefined ? (o.dir || 0) : o.giro;
    var cx = o.cx, T = o.topo, Q = o.queixo, HH = Q - T, expr = o.expr || 'serio', yy = function (f) { return T + f * HH; };
    // ---- feições (mesmas proporções do Rosto original) ----
    var ew = W * (o.olhoW || 0.255), eh = W * (o.olhoH || 0.15), sep = W * 0.46, ey = o.cy + H * (o.olhoY === undefined ? -0.04 : o.olhoY), xc = cx + d;
    var exs = [xc - sep / 2, xc + sep / 2], tilt = expr === 'bravo' ? 1 : expr === 'doce' ? -0.7 : 0.1, by = ey - eh * (expr === 'doce' ? 1.5 : 1.4), esp = 0;
    var sobrInt = [], sobrPico = [], sobrExt = [];
    exs.forEach(function (ex, i) { var lado = i ? 1 : -1; sobrInt.push([ex - lado * ew * 0.62, by + tilt * eh * 0.5]); sobrPico.push([ex - lado * ew * 0.05, by - eh * 0.22 + tilt * eh * 0.05]); sobrExt.push([ex + lado * ew * 0.74, by + eh * 0.12 - tilt * eh * 0.2]); });
    var nt = (o.nariz && o.nariz.tam) || 1, nx = cx + d * 1.15, nTop = ey + eh * 0.35, nBot = o.cy + H * (o.narizY === undefined ? 0.2 : o.narizY), nw = W * 0.062 * nt, tipY = nBot - nw * 0.3;
    var my = o.cy + H * (o.bocaY === undefined ? 0.36 : o.bocaY), mw = W * 0.27, mx = cx + d * 1.1, smile = o.sorriso || (expr === 'doce' ? 0.34 : expr === 'bravo' ? -0.12 : 0);
    var com = [[mx - mw / 2, my - smile * H * 0.2], [mx + mw / 2, my - smile * H * 0.2]];
    // ---- contorno: tabela (fração da altura, meia-largura, tag, tipo, escala de tangente) ----
    // zigoma: os marcos vizinhos ABSORVEM a variação (têmpora, frontotemporal, malar, gônio) e se afastam em altura, para que a silhueta óssea continue orgânica
    var dz = 18.5 * (kz - 1), az = Math.abs(kz - 1), sp = Math.min(0.09, az * 0.22), wz = 0.15 + 0.35 * az;
    function bump(f) { var u = (f - 0.51) / wz; return Math.exp(-u * u); } // a variação do zigoma é uma ondulação gaussiana ao longo da altura: os vizinhos a acompanham
    var tab = [
      [0.06, 10.8 * kc, 'coroa'], [0.17, 15.8 * kc * (fm.testa || 1), 'frontal'], [0.30, 18.2 * kc, 'tempora'], [0.40 - sp * 0.9, 17.9 * (kc + 1) / 2, 'frontotemporal'],
      [0.51, 18.5, 'zigoma', 'liso', 0.9 + Math.min(0.5, az * 1.2)], [0.63 + sp, 17.8 * (0.6 + kj * 0.4), 'malar'], [0.765 + sp * 0.4, 17.0 * kj, 'gonio', 'junta', 0.62], [0.89, 11.6 * kj, 'corpoMandibula'], [0.975, 6.6 * kq, 'mentoLateral', 'junta', 0.7]];
    tab.forEach(function (t) { if (t[2] !== 'coroa' && t[2] !== 'frontal' && t[2] !== 'mentoLateral') t[1] += dz * bump(t[0]); });
    // perfil contínuo: interpolação monotônica (PCHIP) da meia-largura entre os marcos, amostrada com vértices extras sem marco -> sem ondulações nem pontas quando o zigoma muda
    var prof = pchip(tab.map(function (t) { return t[0]; }), tab.map(function (t) { return t[1]; })), extra = [];
    for (var ff = 0.22; ff < 0.85; ff += 0.04) if (!tab.some(function (t) { return Math.abs(t[0] - ff) < 0.02; })) extra.push([ff, prof(ff), null, 'liso', 1]);
    tab = tab.concat(extra).sort(function (a, b) { return a[0] - b[0]; });
    var cc = o.cxC === undefined ? xc : o.cxC, vs = [{ p: [cc - 0.5, yy(0)], tag: 'topo' }], i, k, sg;
    function xAt(f, sgn) { var hw = (f >= tab[0][0] && f <= tab[tab.length - 1][0] ? prof(f) : 0) * (sgn > 0 ? 1 - 0.10 * giro : 1 + 0.05 * giro); return cc + giro * 0.8 * Math.min(1, Math.max(0, (f - 0.25) * 3)) + sgn * hw; }
    function lado(sgn) { // sgn=+1: direita da tela (descendo); -1: esquerda (subindo)
      var ar = tab.slice(); if (sgn < 0) ar.reverse();
      ar.forEach(function (t, k) {
        var f = t[0], v = { p: [xAt(f, sgn), yy(f)], tag: t[2] ? t[2] + (sgn > 0 ? 'D' : 'E') : null, tipo: t[3] || 'liso', ti: t[4] || 1, to: t[4] || 1 };
        if (f >= 0.21 && f <= 0.86) { // tangentes exatas da curva-perfil (C1): a silhueta segue o perfil contínuo, sem ondulações entre marcos
          var e = 0.002, dx = (xAt(f + e, sgn) - xAt(f - e, sgn)) / (2 * e), prev = ar[k - 1], next = ar[k + 1], dfi = prev ? Math.abs(f - prev[0]) : 0.05, dfo = next ? Math.abs(next[0] - f) : 0.05, dir = sgn > 0 ? 1 : -1;
          v.tin = [dx * dfi * dir, HH * dfi * dir]; v.tout = [dx * dfo * dir, HH * dfo * dir]; v.ti = 1; v.to = 1;
        }
        vs.push(v);
      });
    }
    lado(1); vs.push({ p: [cc + giro * 0.8, yy(1.0)], tag: 'mento', ti: 0.8, to: 0.8 }); lado(-1);
    var contorno = new Contorno(vs, { tens: 0.5 });
    // ---- massas e planos ----
    var Ms = [], zig = [contorno.marco('zigomaE'), contorno.marco('zigomaD')], gon = [contorno.marco('gonioE'), contorno.marco('gonioD')], ment = [contorno.marco('mentoLateralE'), contorno.marco('mentoLateralD')];
    Ms.push({ tipo: 'cupula', c: [xc - 5.8, yy(0.19)], r: [6.8, 5.2], rot: -0.15, h: 1.6 }, { tipo: 'cupula', c: [xc + 5.8, yy(0.19)], r: [6.8, 5.2], rot: 0.15, h: 1.6 }, { tipo: 'plano', c: [xc, yy(0.11)], r: [13.5, 6.5], rot: 0, g: [0, 0.16] }); // testa
    exs.forEach(function (ex, i) {
      var l = i ? 1 : -1, bi = sobrInt[i], bp = sobrPico[i], bo = sobrExt[i];
      Ms.push({ tipo: 'crista', a: [bi[0], bi[1] - 0.6], b: [bo[0] + l * 1.2, bo[1] - 0.2], r0: 2.7, r1: 2.3, h0: 2.2, h1: 1.2 }); // arcada superciliar
      Ms.push({ tipo: 'cupula', c: [ex, ey + eh * 0.1], r: [ew * 1.05, eh * 2.0], h: -2.2, exp: 1.8 }); // órbita côncava
      Ms.push({ tipo: 'crista', a: [zig[i][0] - l * 1.5, zig[i][1] + 0.5], b: [ex + l * ew * 0.15, ey + eh * 1.55], r0: 3.6, r1: 2.8, h0: 2.8, h1: 1.2 }); // zigoma (osso malar)
      Ms.push({ tipo: 'cupula', c: [ex + l * 1.5, ey + eh * 2.7], r: [6.4, 5.0], h: -0.7, exp: 2.5 }); // transição da bochecha (fossa sob o zigoma)
      Ms.push({ tipo: 'crista', a: [gon[i][0] - l * 3.2, gon[i][1] - 1.0], b: [ment[i][0] - l * 1.6, ment[i][1] - 1.6], r0: 4.2, r1: 3.4, h0: 1.1, h1: 1.1, exp: 2.5 }); // corpo da mandíbula (crista contínua gônio→queixo)
      Ms.push({ tipo: 'cupula', c: [gon[i][0] - l * 3.8, gon[i][1] - 3], r: [6.2, 7.0], h: 1.1, exp: 2.5 }); // masseter / ângulo
      Ms.push({ tipo: 'plano', c: [nx + (i ? 1 : -1) * 3.4, (nTop + tipY) / 2], r: [2.8, 5.4], rot: 0, g: [(i ? -0.2 : 0.2), 0] }); // plano lateral do nariz
    });
    Ms.push({ tipo: 'cupula', c: [xc, by - 0.5], r: [4.2, 2.6], h: 1.5 }); // glabela
    Ms.push({ tipo: 'cupula', c: [mx, my - H * 0.07], r: [9.4, 5.2], h: 1.3, exp: 2.5 }); // maxila / lábio superior
    Ms.push({ tipo: 'cupula', c: [xc + giro * 0.8, Q - 3.0], r: [6.8, 3.8], h: 2.3 }); // queixo
    Ms.push({ tipo: 'cupula', c: [xc + giro * 0.8, my + H * 0.1], r: [7.0, 2.6], h: -0.7, exp: 2.5 }); // sulco mentolabial
    Ms.push({ tipo: 'crista', a: [nx, nTop], b: [nx, tipY - 1.2], r0: 2.2, r1: 2.7, h0: 0.9, h1: 2.0, exp: 2.5 }); // ponte do nariz
    Ms.push({ tipo: 'cupula', c: [nx, tipY], r: [nw * 1.5, nw * 1.35], h: 2.2, exp: 2.5 }); // ponta
    [-1, 1].forEach(function (s) { Ms.push({ tipo: 'cupula', c: [nx + s * nw * 1.2, nBot - nw * 0.25], r: [nw * 1.25, nw * 1.1], h: 1.1, exp: 2.5 }); }); // asas
    var bb = contorno.bbox();
    var marcos = { olhoE: [exs[0], ey], olhoD: [exs[1], ey], olhoLarg: ew, olhoAlt: eh, sobrInt: sobrInt, sobrPico: sobrPico, sobrExt: sobrExt,
      nariz: { x: nx, topo: nTop, base: nBot, larg: nw, ponta: tipY }, boca: [mx, my], comissuraE: com[0], comissuraD: com[1] };
    if (o.expressaoMarcos) o.expressaoMarcos(marcos); // deslocamento livre de marcos (a expressão é dado, não desenho)
    return { contorno: contorno, massas: Ms, marcos: marcos, forma: contorno.compilar(), bbox: bb, anat: { tipo: 'rosto', cx: xc, cy: o.cy, larg: W, alt: H }, ponto: function (t) { return contorno.marco(t); } };
  }


  // ---------------------------------------------------------------- Tronco (fase 4.2B)
  // Tronco anatômico por marcos: camisa (silhueta única ombro-a-quadril com tórax, cintura e crista ilíaca), ombros (trapézio superior → acrômio → deltoide,
  // fundidos ao braço por F.fundir), pescoço (SCM, fossa supraclavicular, V da gola) e massas/planos (clavículas, esterno, peitorais, arco costal, abdômen, oblíquos, cristas).
  // Parâmetros corporais (cada um altera geometria e silhueta): larguraOmbros, larguraTorax, volumePeitoral, larguraCintura, volumeAbdomen, larguraPelve, comprimentoPescoco, volumeTrapezio.
  var PAR_TRONCO = { larguraOmbros: 46, larguraTorax: 54, volumePeitoral: 1, larguraCintura: 42, volumeAbdomen: 1, larguraPelve: 38, comprimentoPescoco: 0, volumeTrapezio: 1 };
  function Tronco(o) {
    var P = {}, k; for (k in PAR_TRONCO) P[k] = (o.par && o.par[k] !== undefined) ? o.par[k] : PAR_TRONCO[k];
    P.larguraOmbros = cl(P.larguraOmbros, 36, 56); P.larguraTorax = cl(P.larguraTorax, 40, 64); P.larguraCintura = cl(P.larguraCintura, 32, 54); P.larguraPelve = cl(P.larguraPelve, 28, 46);
    P.volumePeitoral = cl(P.volumePeitoral, 0.3, 1.6); P.volumeAbdomen = cl(P.volumeAbdomen, 0.3, 1.6); P.volumeTrapezio = cl(P.volumeTrapezio, 0.5, 1.6); P.comprimentoPescoco = cl(P.comprimentoPescoco, -2, 8);
    var oy = o.oy || 0, xc = o.xc === undefined ? 0.5 : o.xc, xs = o.xs === undefined ? 3 : o.xs, y = function (v) { return v + oy; };
    var hs = P.larguraOmbros / 2, ht = P.larguraTorax / 2, hc = P.larguraCintura / 2, hp = P.larguraPelve / 2, vt = P.volumeTrapezio, vp = P.volumePeitoral, va = P.volumeAbdomen;
    var nb = 6.6 + 1.2 * vt, yN = -79.3 - (vt - 1) * 0.8;
    // ---- camisa: silhueta do tronco ----
    var lado = [
      ['pescoco', nb, yN, 'liso'], ['trapezio', nb + (hs - nb) * 0.55, yN + 0.7 - 0.6 * vt, 'liso'], ['acromio', hs + 1.5, -74.5, 'liso'], ['axila', ht * 0.97, -62, 'liso'], ['costela', ht, -52, 'liso'],
      ['cintura', hc, -40.5, 'junta'], ['cristaIliaca', hp + 3.2, -35, 'liso'], ['quadril', hp + 0.6, -31.2, 'liso'], ['barraLado', hp - 4.2, -28.9, 'liso']];
    var vs = [{ p: [xc, y(yN - 0.4)], tag: 'incisura' }]; lado.forEach(function (t) { vs.push({ p: [xc + t[1], y(t[2])], tag: t[0] + 'D', tipo: t[3] }); });
    vs.push({ p: [xc, y(-28.2)], tag: 'barra' }); lado.slice().reverse().forEach(function (t) { vs.push({ p: [xc - t[1], y(t[2])], tag: t[0] + 'E', tipo: t[3] }); });
    var camisa = new Contorno(vs, { tens: 0.5 }), Ms = [];
    // ---- massas do tronco (coordenadas do mundo; sinal sg: +1 direita da tela, -1 esquerda) ----
    [-1, 1].forEach(function (sg) {
      var X = function (d) { return xs + sg * d; };
      // peitoral: corpo em leque + borda inferior (crista) + sulco delto-peitoral (côncavo) + clavícula + fossa supraclavicular
      Ms.push({ tipo: 'cupula', c: [X(9.8), y(-65)], r: [11.5, 7.6], rot: sg * 0.28, h: 2.3 * vp, exp: 2.2 });
      Ms.push({ tipo: 'crista', a: [X(2.6), y(-59.6)], b: [X(17.5), y(-57.2)], r0: 2.6, r1: 2.1, h0: 1.5 * vp, h1: 1.2 * vp, exp: 2.2 });
      Ms.push({ tipo: 'crista', a: [X(2.4), y(-76.2)], b: [X(hs - 3.5), y(-75.6)], r0: 1.7, r1: 1.7, h0: 1.0, h1: 0.9, exp: 2 }); // clavícula
      Ms.push({ tipo: 'cupula', c: [X(6.4), y(-77.6)], r: [4.4, 2.8], h: -0.6, exp: 2 }); // fossa supraclavicular
      Ms.push({ tipo: 'crista', a: [xc + sg * (nb - 0.5), y(yN + 0.4)], b: [xc + sg * (hs - 2.5), y(-76)], r0: 3.3, r1: 3.0, h0: 1.6 * vt, h1: 1.3 * vt, exp: 2 }); // trapézio superior
      // caixa torácica: plano lateral que vira o flanco, arco costal
      Ms.push({ tipo: 'plano', c: [X(19.5), y(-53)], r: [6.5, 12], rot: 0, g: [-sg * 0.2, 0] });
      Ms.push({ tipo: 'crista', a: [X(1.6), y(-51.5)], b: [X(17.5), y(-44.5)], r0: 2.8, r1: 2.4, h0: 1.0, h1: 1.2, exp: 2.2 });
      // abdômen: oblíquo (plano), cintura (concavidade), crista ilíaca
      Ms.push({ tipo: 'plano', c: [X(15.5), y(-41)], r: [6.5, 9.5], rot: 0, g: [-sg * 0.16, 0] });
      Ms.push({ tipo: 'cupula', c: [xc + sg * (hc - 0.5), y(-40.5)], r: [3.6, 5.4], h: -0.9, exp: 2 });
      Ms.push({ tipo: 'crista', a: [X(13.5), y(-34.2)], b: [X(21.5), y(-37.4)], r0: 2.5, r1: 2.1, h0: 0.8, h1: 0.9, exp: 2 });
    });
    Ms.push({ tipo: 'plano', c: [xs, y(-70.5)], r: [19, 5.5], rot: 0, g: [0, 0.1] }); // plano superior do tórax
    Ms.push({ tipo: 'crista', a: [xs, y(-69)], b: [xs, y(-52)], r0: 1.6, r1: 1.4, h0: -0.5, h1: -0.35, exp: 2 }); // sulco esternal (discreto)
    Ms.push({ tipo: 'cupula', c: [xs, y(-77.9)], r: [3.0, 2.0], h: -0.5, exp: 2 }); // incisura jugular
    Ms.push({ tipo: 'cupula', c: [xs, y(-42.5)], r: [8.4, 9.2], h: 1.5 * va, exp: 2 }); // reto abdominal
    Ms.push({ tipo: 'crista', a: [xs, y(-51)], b: [xs, y(-34)], r0: 1.2, r1: 1.2, h0: -0.4, h1: -0.4, exp: 2 }); // linha alba
    Ms.push({ tipo: 'cupula', c: [xs, y(-34.8)], r: [10.5, 4.4], h: 1.0 * va, exp: 2 }); // abdômen inferior
    // tecido: cristas largas e planos com borda longa (sem linhas/riscos de luz): a anatomia aparece como volumes amplos sob a roupa
    function suav(l) { l.forEach(function (m) { if (m.tipo === 'crista') { m.r0 *= 1.6; m.r1 *= 1.6; m.h0 *= 0.85; m.h1 *= 0.85; } else if (m.tipo === 'plano') { m.pena = 1; m.g = [m.g[0] * 0.75, m.g[1] * 0.75]; } }); return l; }
    suav(Ms);
    // ---- ombro: contorno em torno da raiz do braço (rx,ry,R): trapézio→acrômio→deltoide, borda delto-peitoral sobre o tórax ----
    function ombro(sg, rx, ry, R) {
      // 4.2B.1: trapézio quase reto até um acrômio definido (junta), deltoide achatado em planos (topo → face lateral → inserção) e transição discreta com o peitoral
      var N = camisa.maisProximo(xc + sg * (nb + 3.2), y(yN)).p, T = [rx - sg * 0.06 * R, ry - R - 0.9], rr = R + 0.8, mid = [(N[0] + T[0]) / 2, (N[1] + T[1]) / 2 - 0.2 * vt], pts = [
        { p: N, tag: 'pescoco' }, { p: mid, tag: 'trapezio' }, { p: T, tag: 'acromio', tipo: 'junta', ti: 0.75, to: 0.75 },
        { p: [rx + sg * rr * 0.74, ry - rr * 0.67], tag: 'deltoide' }, { p: [rx + sg * (R + 0.4), ry + 0.3 * R], tag: 'deltoideLateral' }, { p: [rx + sg * R * 0.7, ry + R * 1.05], tag: 'insercaoDeltoide' },
        { p: [rx - sg * R * 0.5, ry + R * 0.92], tag: 'axilaAnterior' }, { p: [rx - sg * R * 1.0, ry + R * 0.12], tag: 'bordaDeltoPeitoral' }, { p: [N[0] - sg * 2.4, N[1] + 3.2], tag: 'ombroInterno' }];
      pts.forEach(function (q) { q.tipo = q.tipo || 'liso'; });
      if (sg < 0) pts.reverse();
      var ct = new Contorno(pts, { tens: 0.5 }), ms = [
        { tipo: 'cupula', c: [rx + sg * 0.5 * R, ry + 0.05 * R], r: [0.66 * R, 0.78 * R], rot: sg * 0.35, h: 1.3, exp: 2.4 }, // deltoide lateral (mais baixo e alongado ao longo do braço)
        { tipo: 'cupula', c: [rx - sg * 0.28 * R, ry + 0.38 * R], r: [0.55 * R, 0.62 * R], rot: -sg * 0.4, h: 0.9, exp: 2.4 }, // deltoide anterior
        { tipo: 'plano', c: [rx + sg * 0.12 * R, ry - 0.78 * R], r: [0.8 * R, 0.4 * R], rot: sg * 0.2, g: [sg * 0.14, 0.05], pena: 1 }, // plano superior do acrômio/trapézio
        { tipo: 'plano', c: [rx + sg * 0.78 * R, ry + 0.25 * R], r: [0.34 * R, 0.8 * R], rot: 0, g: [sg * 0.22, 0], pena: 1 }, // face lateral do deltoide (vira para fora)
        { tipo: 'crista', a: [N[0] - sg * 0.2, N[1] + 0.8], b: [T[0], T[1] + 1.8], r0: 3.6, r1: 3.3, h0: 1.1 * vt, h1: 0.9 * vt, exp: 2 }, // trapézio
        { tipo: 'cupula', c: [rx - sg * 0.7 * R, ry + 0.3 * R], r: [0.7 * R, 1.0 * R], h: -0.12, exp: 3 }]; // transição delto-peitoral (rampa larga e quase imperceptível: o sulco vem do contorno, não de uma vala)
      // zona anatômica para as pinceladas: o traço não passa do ombro para o braço
      function zona(x, yv) { var d = Math.hypot(x - rx, yv - ry); return d < 1.25 * R ? 1 : 2; }
      var f = ct.compilar(); return { contorno: ct, forma: f, massas: suav(ms), zona: zona };
    }
    // ---- pescoço: coluna com SCM, trapézio, fossa e V da gola ----
    var pc = P.comprimentoPescoco, yTop = (o.topoPescoco === undefined ? -86 : o.topoPescoco) - pc;
    var pesc = new Contorno([
      { p: [xs - 6.9, y(yTop)], tag: 'baseCranioE' }, { p: [xs - 6.5, y(-81.5)], tag: 'pescocoE' }, { p: [xs - nb - 3.4, y(-77.6)], tag: 'trapezioE' }, { p: [xs - 4.6, y(-71.8)], tag: 'claviculaE' }, { p: [xs, y(-65.6)], tag: 'V' },
      { p: [xs + 4.6, y(-71.8)], tag: 'claviculaD' }, { p: [xs + nb + 3.4, y(-77.6)], tag: 'trapezioD' }, { p: [xs + 6.5, y(-81.5)], tag: 'pescocoD' }, { p: [xs + 6.9, y(yTop)], tag: 'baseCranioD' }], { tens: 0.5 });
    var pm = [];
    [-1, 1].forEach(function (sg) {
      pm.push({ tipo: 'crista', a: [xs + sg * 5.9, y(-85.5)], b: [xs + sg * 1.3, y(-71.5)], r0: 2.3, r1: 3.0, h0: 1.9, h1: 0.2, exp: 2 }); // esternocleidomastóideo (afina até a fúrcula)
      pm.push({ tipo: 'crista', a: [xs + sg * 1.7, y(-73.9)], b: [xs + sg * 10.2, y(-75.6)], r0: 3.0, r1: 3.4, h0: 0.8, h1: 0.2, exp: 2.2 }); // clavícula: parte do esterno e se perde no ombro
      pm.push({ tipo: 'cupula', c: [xs + sg * 6.0, y(-77)], r: [4.4, 3.2], h: -0.42, exp: 2 }); // fossa supraclavicular
      pm.push({ tipo: 'plano', c: [xs + sg * 8.2, y(-79.5)], r: [4, 3.5], rot: 0, g: [-sg * 0.25, 0.2] }); // inclinação do trapézio
    });
    pm.push({ tipo: 'cupula', c: [xs, y(-83)], r: [3.2, 4.2], h: 1.0, exp: 2 }); // plano anterior do pescoço
    pm.push({ tipo: 'cupula', c: [xs, y(-76.6)], r: [2.8, 2.0], h: -0.45, exp: 2 }); // fossa jugular
    suav(pm); var peS = pesc.compilar();
    function flap(sg) { var a = pesc.marco(sg < 0 ? 'pescocoE' : 'pescocoD'), b = pesc.marco(sg < 0 ? 'trapezioE' : 'trapezioD'), c = pesc.marco(sg < 0 ? 'claviculaE' : 'claviculaD'), v = pesc.marco('V');
      var pts = [[a[0] + sg * 0.8, Math.max(a[1] - 0.6, y(yN) + 0.1)], [b[0] + sg * 2.6, b[1] - 0.9], [c[0] + sg * 2.8, c[1] + 0.4], [v[0] + sg * 0.6, v[1] + 1.8], [v[0] + sg * 0.2, v[1] + 0.2], [c[0] + sg * 0.2, c[1] - 0.3], [b[0] + sg * 0.1, b[1] - 0.3]]; return new Contorno(pts.map(function (q) { return { p: q }; }), { tens: 0.4 }).compilar(); }
    // zonas anatômicas (para pinceladas): lado do esterno × faixa vertical (tórax alto, peito, costelas, abdômen, quadril) × flanco
    function zonaCamisa(x, yv) { var dx = x - xs, lado = dx < -1.2 ? -1 : dx > 1.2 ? 1 : 0, banda = yv < y(-70) ? 0 : yv < y(-62) ? 1 : yv < y(-51) ? 2 : yv < y(-40) ? 3 : 4, flanco = Math.abs(dx) > ht * 0.7 ? 1 : 0; return (lado + 1) * 100 + banda * 10 + flanco; }
    return { par: P, camisa: camisa, massasCamisa: Ms, formaCamisa: camisa.compilar(), ombro: ombro, pescoco: pesc, formaPescoco: peS, massasPescoco: pm, gola: [flap(-1), flap(1)], zonaCamisa: zonaCamisa, marcos: camisa.marcos(), xs: xs, xc: xc, dyCabeca: -pc, nb: nb };
  }


  // ---------------------------------------------------------------- Braco (fase 4.2C)
  // Braço anatômico sobre Varredura: marcos anatômicos (ombro, inserção do deltoide, bíceps, tríceps, epicôndilos, olécrano, braquiorradial, flexores/extensores,
  // punho) são pontos em coordenadas (u, v) do eixo e ORIENTAM as larguras assimétricas, os abaulados e as massas/planos. Mesma lógica para os dois braços; cada um recebe
  // suas juntas (ombro, cotovelo, punho), o raio da raiz do ombro e a orientação (ant: lado do bíceps/flexores; post: lado do tríceps/olécrano/extensores; radial: lado do braquiorradial).
  // Parâmetros (normalizados e limitados): volumeBraco, volumeBiceps, volumeTriceps, volumeAntebraco, larguraPunho, proporcaoBraco (posição do cotovelo entre ombro e punho).
  var PAR_BRACO = { volumeBraco: 1, volumeBiceps: 1, volumeTriceps: 1, volumeAntebraco: 1, larguraPunho: 1, proporcaoBraco: 0.5 };
  var LIM_BRACO = { volumeBraco: [0.5, 1.6], volumeBiceps: [0.4, 1.7], volumeTriceps: [0.4, 1.7], volumeAntebraco: [0.5, 1.6], larguraPunho: [0.8, 1.3], proporcaoBraco: [0.42, 0.58] };
  function Braco(o) {
    var P = {}, k; for (k in PAR_BRACO) P[k] = cl((o.par && o.par[k] !== undefined) ? o.par[k] : PAR_BRACO[k], LIM_BRACO[k][0], LIM_BRACO[k][1]);
    var cfg = {}; for (k in { ant: 1, post: 1, radial: 1, mangaFim: 1, folga: 1 }) cfg[k] = (o.cfg && o.cfg[k] !== undefined) ? o.cfg[k] : { ant: 'e', post: 'd', radial: 'd', mangaFim: 0.72, folga: 1.1 }[k];
    var J0 = o.J[0], J2 = o.J[2], q = P.proporcaoBraco - 0.5, J1 = [o.J[1][0] + q * (J2[0] - J0[0]), o.J[1][1] + q * (J2[1] - J0[1])], R = o.R, rs = R / 8.6, vb = P.volumeBraco, vbi = vb * P.volumeBiceps, vtr = vb * P.volumeTriceps, va = P.volumeAntebraco, wp = P.larguraPunho;
    var S = function (lado) { return lado === 'e' ? 1 : -1; }, ant = S(cfg.ant), post = S(cfg.post), rad = S(cfg.radial);
    function secoes(f) { return [{ u: 0, e: 0.92 * R + f, d: 0.92 * R + f }, { u: 0.5, e: (0.64 + 0.08 * vb) * R + f, d: (0.64 + 0.08 * vb) * R + f }, { u: 1, e: 0.5 * R + f, d: 0.5 * R + f }, { u: 1.35, e: (0.5 + 0.1 * va) * R + f, d: (0.5 + 0.1 * va) * R + f }, { u: 2, e: 0.4 * R * wp + f, d: 0.42 * R * wp + f }]; }
    function lado(sg, nome, u, amp, larg) { return { nome: nome, u: u, lado: sg > 0 ? 'e' : 'd', amp: amp, larg: larg }; }
    var ab = [lado(ant, 'biceps', 0.55, 1.35 * rs * vbi, 0.42), lado(post, 'triceps', 0.62, 0.95 * rs * vtr, 0.46), lado(post, 'olecrano', 1.03, 0.6 * rs, 0.18), lado(ant, 'epicondiloMedial', 0.98, 0.3 * rs, 0.12), lado(post, 'epicondiloLateral', 0.96, 0.22 * rs, 0.12),
      lado(rad, 'braquiorradial', 1.4, 1.25 * rs * va, 0.52), lado(ant, 'flexores', 1.25, 1.0 * rs * va, 0.42), lado(post, 'extensores', 1.32, 0.8 * rs * va, 0.42), lado(post, 'estiloide', 1.92, 0.35 * rs * wp, 0.1)];
    var jt = [{ nome: 'cotovelo', u: 1.0, fator: 0.9, larg: 0.2 }, { nome: 'punho', u: 2.0, fator: 0.9, larg: 0.2 }], eixo = [J0, J1, J2];
    var V = new Varredura({ eixo: eixo, secoes: secoes(0), abaulados: ab, juntas: jt, cap: { ini: 0.55, fim: 0.4 } });
    // ---- marcos anatômicos (pontos do eixo/contorno em coordenadas u, v) ----
    var M = {
      centroOmbro: V.eixo(0).p, insercaoDeltoide: V.ponto(0.42, post), anteriorBraco: V.ponto(0.5, ant), posteriorBraco: V.ponto(0.5, post), centroBiceps: V.ponto(0.55, ant * 0.4), centroTriceps: V.ponto(0.6, post * 0.4), distalBraco: V.ponto(0.95, 0),
      epicondiloLateral: V.ponto(0.98, post), epicondiloMedial: V.ponto(0.98, ant), olecrano: V.ponto(1.03, post), centroArticulacao: V.ponto(1.0, 0), transicaoAntebraco: V.ponto(1.12, 0),
      origemBraquiorradial: V.ponto(1.12, rad), flexoresProximal: V.ponto(1.25, ant * 0.4), extensoresProximal: V.ponto(1.28, post * 0.4), maiorVolumeAntebraco: V.ponto(1.35, rad * 0.8), flexoresDistal: V.ponto(1.75, ant * 0.4), extensoresDistal: V.ponto(1.75, post * 0.4), centroPunho: V.ponto(2.0, 0)
    };
    // ---- massas e planos (em coordenadas anatômicas do eixo; cada uma ancorada a um marco) ----
    var ms = V.massas([
      { tipo: 'cupula', u: 0.55, v: ant * 0.42, ru: 0.4, rv: 0.78, h: 1.5 * vbi, exp: 2.2 }, // bíceps: volume central, reduz até o cotovelo
      { tipo: 'cupula', u: 0.62, v: post * 0.42, ru: 0.44, rv: 0.8, h: 1.1 * vtr, exp: 2.2 }, // tríceps: massa posterior
      { tipo: 'cupula', u: 1.04, v: post * 0.6, ru: 0.16, rv: 0.5, h: 0.55 * rs, exp: 2.4 }, // olécrano (discreto)
      { tipo: 'cupula', u: 0.99, v: ant * 0.45, ru: 0.26, rv: 0.7, h: 0.3 * rs, exp: 2.8 }, // epicôndilo medial (volume baixo e largo; sem concavidade que gere mancha)
      { tipo: 'crista', u0: 1.1, u1: 1.9, v: rad * 0.5, r0: 3.2 * rs, r1: 2.0 * rs, h0: 1.0 * va, h1: 0.2, exp: 2.2 }, // braquiorradial: afina até o punho
      { tipo: 'cupula', u: 1.3, v: ant * 0.4, ru: 0.42, rv: 0.7, h: 1.0 * va, exp: 2.4 }, // grupo flexor
      { tipo: 'cupula', u: 1.36, v: post * 0.4, ru: 0.44, rv: 0.7, h: 0.85 * va, exp: 2.4 }, // grupo extensor
      { tipo: 'plano', u: 1.55, v: 0, ru: 0.5, rv: 0.8, ga: 0, gc: 0.1 * ant, pena: 1 } // plano que separa flexores e extensores
    ]);
    // ---- manga (arregaçada): varredura mais larga, abaulados atenuados; usa o MESMO eixo e marcos ----
    var f = cfg.folga, Mg = new Varredura({ eixo: eixo, secoes: secoes(f), abaulados: ab.map(function (b) { return { nome: b.nome, u: b.u, lado: b.lado, amp: b.amp * 0.5, larg: b.larg }; }).filter(function (b) { return b.u < cfg.mangaFim + 0.3; }), juntas: [], cap: { ini: 0, fim: 0 } });
    var mm = Mg.massas([{ tipo: 'cupula', u: 0.2, v: post * 0.3, ru: 0.5, rv: 0.95, h: 1.0, exp: 2.4 }, { tipo: 'cupula', u: 0.55, v: ant * 0.4, ru: 0.32, rv: 0.6, h: 0.9 * vbi, exp: 2.4 }]);
    var Mc = new Varredura({ eixo: eixo, secoes: secoes(f + 0.6), cap: { ini: 0.1, fim: 0.1 } });
    // zona anatômica das pinceladas: faixa ao longo do eixo (ombro, braço, cotovelo, antebraço proximal/distal) × lado (anterior/posterior)
    var pts = []; for (var uu = 0; uu <= 2.001; uu += 0.05) pts.push([uu, V.eixo(uu)]);
    function zona(x, yv) { var best = 1e9, bu = 0, bs = 0, i; for (i = 0; i < pts.length; i++) { var a = pts[i][1], dx = x - a.p[0], dy = yv - a.p[1], d = dx * dx + dy * dy; if (d < best) { best = d; bu = pts[i][0]; bs = dx * a.t[1] - dy * a.t[0]; } } var banda = bu < 0.35 ? 0 : bu < 0.85 ? 1 : bu < 1.15 ? 2 : bu < 1.6 ? 3 : 4; return banda * 10 + (bs * ant >= 0 ? 1 : 2); }
    return { par: P, cfg: cfg, J: eixo, R: R, V: V, marcos: M, massasPele: ms, formaPele: V.forma(0, 2), formaCima: V.forma(0, 1.32, { capFim: 0 }), formaBaixo: V.forma(0.82, 2, { capIni: 0 }), mangaV: Mg, formaManga: Mg.forma(-0.1, cfg.mangaFim, { capIni: 0, capFim: 0 }), massasManga: mm,
      formaPunho: Mc.forma(cfg.mangaFim - 0.16, cfg.mangaFim + 0.04, { capIni: 0.12, capFim: 0.12 }), zona: zona, punho: { p: M.centroPunho, larg: V.largura(2) } };
  }


  // ---------------------------------------------------------------- Mao (fase 4.2D)
  // Mão anatômica estilizada, no MESMO referencial da P.Mao original (u: direção dos dedos; v: lado do polegar; x,y,ang,k,lado do chamador), de modo que pose, escala e ligação ao punho se preservam.
  // Palma = um Contorno com marcos (punho, tenar, hipotênar, metacarpos, comissura do polegar, linha dos nós); dedos = Varredura de 3 falanges (raiz→MCF→IFP→IFD→ponta) com nós
  // das articulações como abaulados e ponta afinada; polegar = Varredura (metacarpo→MCF→IF→ponta) que nasce da eminência tenar. Retorna formas, massas e marcos; a montagem em peças fica no protótipo.
  var PAR_MAO = { larguraPalma: 1, comprimentoPalma: 1, volumeTenar: 1, volumeHipotenar: 1, comprimentoDedos: 1, espessuraDedos: 1, volumeArticulacoes: 1, comprimentoPolegar: 1, aberturaDedos: 1, curvaturaPreensao: 0.8, orientacao: 0, espacamentoDedos: 1, curvaturaDedos: [1, 1, 1, 1], anguloDedos: [0, 0, 0, 0], curvaturaPolegar: 1, anguloPolegar: 0 };
  var LIM_MAO = { larguraPalma: [0.75, 1.3], comprimentoPalma: [0.7, 1.3], volumeTenar: [0.4, 1.6], volumeHipotenar: [0.4, 1.6], comprimentoDedos: [0.6, 1.4], espessuraDedos: [0.7, 1.4], volumeArticulacoes: [0, 1.8], comprimentoPolegar: [0.7, 1.35], aberturaDedos: [0, 2.5], curvaturaPreensao: [0, 1.8], orientacao: [-1, 1], espacamentoDedos: [0.8, 1.5], curvaturaDedos: [0, 2], anguloDedos: [-0.6, 0.6], curvaturaPolegar: [0.3, 1.8], anguloPolegar: [-0.7, 0.7] };
  function Mao(o) {
    var P = {}, k; for (k in PAR_MAO) { var vv = (o.par && o.par[k] !== undefined) ? o.par[k] : PAR_MAO[k]; P[k] = Array.isArray(PAR_MAO[k]) ? PAR_MAO[k].map(function (d, i) { return cl(Array.isArray(vv) && vv[i] !== undefined ? vv[i] : d, LIM_MAO[k][0], LIM_MAO[k][1]); }) : cl(vv, LIM_MAO[k][0], LIM_MAO[k][1]); }
    if (o.curl !== undefined) P.curvaturaPreensao = cl(o.curl, LIM_MAO.curvaturaPreensao[0], LIM_MAO.curvaturaPreensao[1]);
    var kk = o.k || 1, lado = o.lado || 1, A0 = o.ang || 0, dorso = (o.vista || 'dorso') === 'dorso';
    // a orientação gira a mão em torno do punho (o punho não sai do lugar)
    var Wx = o.x + Math.cos(A0) * -6.8 * kk, Wy = o.y + Math.sin(A0) * -6.8 * kk, ang = A0 + P.orientacao, c = Math.cos(ang), s = Math.sin(ang), x = Wx + c * 6.8 * kk, y = Wy + s * 6.8 * kk, px = -s * lado, py = c * lado;
    function T(u, v) { return [x + c * u * kk + px * v * kk, y + s * u * kk + py * v * kk]; }
    var cp = P.comprimentoPalma, lp = P.larguraPalma;
    function pu(u) { return -6.8 + (u + 6.8) * cp; } function pv(v, f) { return v * (1 + (lp - 1) * f); }
    var vt = P.volumeTenar, vh = P.volumeHipotenar;
    // ---- palma: contorno único com marcos ----
    var pal = [['punhoRadial', -6.5, 3.6, 0], ['tenar', -3.7, 4.5 + 0.5 * (vt - 1), 0.5], ['primeiroMetacarpo', -0.8, 4.9, 0.85], ['comissuraPolegar', 1.6, 4.5, 1], ['mcp2', 3.1, 4.5, 1], ['mcp3', 3.7, 2.1, 1], ['mcp4', 3.7, -0.3, 1], ['mcp5', 3.0, -2.6, 1], ['quintoMetacarpo', 0.6, -4.5, 1], ['hipotenar', -3.0, -4.2 - 0.45 * (vh - 1), 0.6], ['punhoUlnar', -6.4, -3.6, 0], ['punhoCentro', -7.1, 0, 0]];
    var palma = new Contorno(pal.map(function (q) { return { p: T(pu(q[1]), pv(q[2], q[3])), tag: q[0] }; }), { tens: 0.5 });
    // ---- dedos ----
    var vs = [3.55, 1.2, -1.2, -3.5], us = [3.5, 4.1, 3.9, 3.1], L = [8.2, 9.2, 8.4, 6.6].map(function (v, i) { return v * P.comprimentoDedos * (i === 0 ? 0.97 : i === 2 ? 0.995 : 1); }), rad = [1.32, 1.36, 1.28, 1.12].map(function (v) { return v * P.espessuraDedos; }), flex = [1.0, 1.08, 1.15, 1.22], nomes = ['indicador', 'medio', 'anelar', 'minimo'];
    var curl = P.curvaturaPreensao, fan = [0.05, 0.0, -0.05, -0.12].map(function (v) { return v * P.aberturaDedos * 1.6; }), seg = [0.48, 0.3, 0.22], vA = P.volumeArticulacoes, dedos = [], mc = {}, n, j;
    for (n = 0; n < 4; n++) {
      var base = T(pu(us[n]) - 0.7, pv(vs[n] * P.espacamentoDedos, 1)), a = ang + (fan[n] + P.anguloDedos[n]) * lado, curlN = curl * P.curvaturaDedos[n], pts = [base.slice()], cx0 = base[0], cy0 = base[1];
      cx0 += Math.cos(a) * 0.9 * kk; cy0 += Math.sin(a) * 0.9 * kk; pts.push([cx0, cy0]); // raiz -> metacarpofalângica
      for (j = 0; j < 3; j++) { a += (curlN * flex[n] * [0.55, 0.85, 0.7][j]) * lado; var len = L[n] * seg[j] * kk; cx0 += Math.cos(a) * len; cy0 += Math.sin(a) * len; pts.push([cx0, cy0]); }
      var r0 = rad[n] * kk, V = new Varredura({ eixo: pts, secoes: [{ u: 0, e: 0.95 * r0, d: 0.95 * r0 }, { u: 1, e: r0, d: r0 }, { u: 2, e: 0.88 * r0, d: 0.9 * r0 }, { u: 3, e: 0.8 * r0, d: 0.82 * r0 }, { u: 4, e: 0.6 * r0, d: 0.6 * r0 }],
        abaulados: [{ nome: 'ifp', u: 2, lado: 'ambos', amp: 0.2 * r0 * vA, larg: 0.3 }, { nome: 'ifd', u: 3, lado: 'ambos', amp: 0.13 * r0 * vA, larg: 0.26 }], cap: { ini: 0.3, fim: 0.45 } });
      var ms = V.massas([{ tipo: 'crista', u0: 1.1, u1: 3.6, v: 0, r0: r0 * 0.7, r1: r0 * 0.5, h0: 0.55 * r0 * 0.5, h1: 0.25 * r0 * 0.5, exp: 2 }, { tipo: 'cupula', u: 2, v: 0, ru: 0.25, rv: 0.6, h: 0.35 * vA, exp: 2.4 }]);
      var Vn = new Varredura({ eixo: pts, secoes: [{ u: 0, e: 0.5 * r0, d: 0.5 * r0 }, { u: 3, e: 0.5 * r0, d: 0.5 * r0 }, { u: 4, e: 0.4 * r0, d: 0.4 * r0 }], cap: { ini: 0.2, fim: 0.3 } });
      var d = { nome: nomes[n], V: V, unha: Vn.forma(3.3, 3.92, { capIni: 0.3, capFim: 0.5 }), forma: V.forma(0, 4), formaFrente: V.forma(0, o.divisao || 2.4, { capFim: 0.4 }), formaAtras: V.forma((o.divisao || 2.4) - 0.2, 4, { capIni: 0.35 }), massas: ms, pontos: pts, marcos: { raiz: pts[0], mcf: pts[1], ifp: pts[2], ifd: pts[3], ponta: pts[4] }, raio: r0, falanges: 3 };
      dedos.push(d);
    }
    // ---- polegar: nasce do tenar; metacarpo -> MCF -> IF -> ponta (2 falanges) ----
    var cmc = T(pu(-3.8), pv(4.2, 0.55)), ta = ang + lado * (0.75 - curl * 0.25 + P.anguloPolegar), tp = [cmc.slice()], tx = cmc[0], ty = cmc[1], tl = [4.4 * P.comprimentoPolegar, 4.0 * P.comprimentoPolegar, 3.4 * P.comprimentoPolegar];
    for (j = 0; j < 3; j++) { ta -= lado * [0.1, 0.2, 0.55][j] * (0.4 + curl * 0.9) * P.curvaturaPolegar; tx += Math.cos(ta) * tl[j] * kk; ty += Math.sin(ta) * tl[j] * kk; tp.push([tx, ty]); }
    var tr = 2.0 * kk * (0.85 + 0.15 * vt), TV = new Varredura({ eixo: tp, secoes: [{ u: 0, e: tr * 1.15, d: tr * 1.15 }, { u: 1, e: tr * 0.85, d: tr * 0.85 }, { u: 2, e: tr * 0.7, d: tr * 0.72 }, { u: 3, e: tr * 0.52, d: tr * 0.52 }], abaulados: [{ nome: 'mcf', u: 1, lado: 'ambos', amp: 0.16 * tr * vA, larg: 0.3 }, { nome: 'if', u: 2, lado: 'ambos', amp: 0.12 * tr * vA, larg: 0.26 }], cap: { ini: 0.3, fim: 0.45 } });
    var TN = new Varredura({ eixo: tp, secoes: [{ u: 0, e: 0.5 * tr, d: 0.5 * tr }, { u: 3, e: 0.45 * tr, d: 0.45 * tr }], cap: { ini: 0.2, fim: 0.3 } });
    var polegar = { V: TV, unha: TN.forma(2.35, 2.95, { capIni: 0.3, capFim: 0.5 }), forma: TV.forma(0, 3), pontos: tp, massas: TV.massas([{ tipo: 'cupula', u: 0.3, v: 0, ru: 0.7, rv: 0.9, h: 0.7 * vt, exp: 2.2 }]), marcos: { base: tp[0], cmc: TV.eixo(0.3).p, mcf: tp[1], if: tp[2], ponta: tp[3] }, falanges: 2 };
    // ---- massas da palma (mundo): tenar, hipotênar, arco dos metacarpos, nós, plano dorsal/palmar ----
    var rot = ang, mp = [
      { tipo: 'cupula', c: T(pu(-3.2), pv(3.3, 0.5)), r: [4.2 * kk * cp, 2.9 * kk], rot: rot, h: (dorso ? 0.55 : 1.4) * vt, exp: 2.2 }, // eminência tenar
      { tipo: 'cupula', c: T(pu(-2.6), pv(-3.4, 0.5)), r: [4.0 * kk * cp, 2.3 * kk], rot: rot, h: (dorso ? 0.5 : 1.0) * vh, exp: 2.2 }, // eminência hipotênar
      { tipo: 'cupula', c: T(pu(-0.3), 0), r: [6.2 * kk * cp, 4.0 * kk * lp], rot: rot, h: dorso ? 0.9 : -0.35, exp: 2.2 }, // dorso convexo / palma côncava
      { tipo: 'crista', a: T(pu(3.2), pv(3.6, 1)), b: T(pu(2.8), pv(-3.4, 1)), r0: 1.7 * kk, r1: 1.6 * kk, h0: 0.7 * vA, h1: 0.6 * vA, exp: 2 } // arco dos metacarpos (linha dos nós)
    ];
    var ceu = [], i2; for (i2 = 0; i2 < 4; i2++) mp.push({ tipo: 'cupula', c: T(pu(us[i2] - 0.1), pv(vs[i2], 1)), r: [1.5 * kk, 1.35 * kk], rot: rot, h: (dorso ? 0.45 : 0.15) * vA, exp: 2.4 }); // nós (cabeças dos metacarpos)
    var M = { punhoCentro: T(-6.8, 0), basePalma: T(pu(-5.5), 0), centroPalma: T(pu(-0.8), 0), tenar: T(pu(-3.4), pv(3.6, 0.5)), hipotenar: T(pu(-2.8), pv(-3.4, 0.5)), linhaMetacarpos: [0, 1, 2, 3].map(function (q) { return T(pu(us[q]), pv(vs[q], 1)); }), baseDedos: dedos.map(function (d) { return d.marcos.raiz; }), segundoMetacarpo: T(pu(0.5), pv(3.9, 0.9)), quintoMetacarpo: T(pu(0.5), pv(-3.8, 0.9)), centroPolegar: polegar.marcos.mcf };
    return { par: P, vista: dorso ? 'dorso' : 'palma', ang: ang, k: kk, lado: lado, palma: { contorno: palma, forma: palma.compilar(), massas: mp }, dedos: dedos, polegar: polegar, marcos: M, T: T };
  }

  // ---------------------------------------------------------------- Pelve e Perna (fase 4.2F)
  // Planejamento ANATÔMICO COMPARTILHADO das duas pernas. Pelve: a partir dos centros das articulações do quadril e da largura das coxas calcula os marcos comuns (trocânteres, linha média,
  // virilha) e uma forma por lado (quadril→início da coxa→arco da virilha) que se funde à perna do mesmo lado. Perna: Varredura de 3 juntas (quadril→joelho→tornozelo) com seções assimétricas
  // (lado externo x interno), abaulados (trocânter, vasto lateral/medial, adutores, côndilos, gastrocnêmio medial/lateral, tíbia, maléolos), massas ancoradas a marcos e zona de pinceladas.
  // As formas descrevem a CALÇA (tecido): anatomia + folga; a pele não é exposta. Cada parâmetro tem efeito geométrico real e limites seguros.
  var PAR_PERNA = { larguraPelve: 38, volumeQuadril: 1, volumeCoxa: 1, proporcaoCoxa: 0.5, volumeJoelho: 1, volumePanturrilha: 1, proporcaoPerna: 0.5, larguraTornozelo: 1, folga: 1 };
  var LIM_PERNA = { larguraPelve: [28, 46], volumeQuadril: [0.5, 1.5], volumeCoxa: [0.6, 1.5], proporcaoCoxa: [0.4, 0.6], volumeJoelho: [0.5, 1.6], volumePanturrilha: [0.5, 1.6], proporcaoPerna: [0.35, 0.65], larguraTornozelo: [0.8, 1.3], folga: [0.6, 1.6] };
  function parPerna(par) { var P = {}, k; for (k in PAR_PERNA) P[k] = cl((par && par[k] !== undefined) ? par[k] : PAR_PERNA[k], LIM_PERNA[k][0], LIM_PERNA[k][1]); return P; }
  // o = { quadris:[[x,y],[x,y]] (centros do quadril, esquerda da tela primeiro), R:[rE,rD] (meia-largura da coxa no quadril), par }
  function Pelve(o) {
    var P = parPerna(o.par), qE = o.quadris[0], qD = o.quadris[1], rE = o.R[0], rD = o.R[1], vq = P.volumeQuadril, fl = (P.folga - 1) * 0.5;
    var iE = qE[0] + (0.9 * rE + fl), iD = qD[0] - (0.9 * rD + fl), xm = (iE + iD) / 2, yq = (qE[1] + qD[1]) / 2, yc = yq + 8.6; // virilha: arco logo abaixo do cinto
    var ex = (P.larguraPelve - 38) * 0.35; // a largura da pelve afasta (ou aproxima) os trocânteres
    function meio(sg) { // metade da pelve: sg=-1 esquerda da tela, +1 direita
      var q = sg < 0 ? qE : qD, r = sg < 0 ? rE : rD, ix = sg < 0 ? iE : iD, ox = function (d) { return q[0] + sg * d; };
      var gx = xm - ix, yj = yq + 10.8, ry = yj - yc, arco = [], th; // arco da virilha: quarto de elipse da borda medial da coxa até o ápice (tangente horizontal no topo)
      [30, 55, 75].forEach(function (d) { th = d * Math.PI / 180; arco.push([xm - gx * Math.cos(th), yc + ry * (1 - Math.sin(th))]); });
      var topo = [[(xm + ox(0.98 * r + ex)) / 2, yq + 0.4, 'topo'], [ox(0.98 * r + ex), yq + 1.2, 'cristaLateral']];
      var pts = sg < 0
        ? [[xm + 1.4, yq + 0.8, 'linhaMedia'], topo[0], topo[1], [ox(0.98 * r + (0.9 * vq + ex)), yq + 3.4, 'trocanter'], [ox(0.96 * r + ex), yq + 9.2, 'coxaLateral'], [ix, yj, 'coxaMedial']].concat(arco.map(function (q, i) { return [q[0], q[1], 'arco' + i]; })).concat([[xm + 0.4, yc, 'apice']])
        : [[xm - 1.4, yq + 0.8, 'linhaMedia'], [xm - 0.4, yc, 'apice']].concat(arco.slice().reverse().map(function (q, i) { return [q[0], q[1], 'arco' + i]; })).concat([[ix, yj, 'coxaMedial'], [ox(0.96 * r + ex), yq + 9.2, 'coxaLateral'], [ox(0.98 * r + (0.9 * vq + ex)), yq + 3.4, 'trocanter'], topo[1], topo[0]]);
      var vs = pts.map(function (p) { return { p: [p[0], p[1]], tag: p[2] + (sg < 0 ? 'E' : 'D') }; });
      return new Contorno(vs, { tens: 0.55 });
    }
    var cE = meio(-1), cD = meio(1);
    function massasLado(sg) { var q = sg < 0 ? qE : qD, r = sg < 0 ? rE : rD, xt = q[0] + sg * (0.98 * r + 0.6 * vq + ex), ap = [xm, yc + 0.6], lat = [q[0] + sg * (0.8 * r), yq + 11];
      return [{ tipo: 'cupula', c: [xt, yq + 3.4], r: [3.2, 4.4], rot: 0, h: 0.8 * vq, exp: 2.4 }, // trocânter (volume do quadril)
        { tipo: 'crista', a: [ap[0] + sg * 0.6, ap[1]], b: [lat[0], lat[1]], r0: 1.3, r1: 1.5, h0: 0.45, h1: 0.4, exp: 2 }, // prega da virilha em leque até a coxa
        { tipo: 'crista', a: [ap[0] + sg * 0.4, ap[1] - 1.2], b: [q[0] + sg * 0.1 * r, yq + 4.5], r0: 1.3, r1: 1.7, h0: 0.35, h1: 0.3, exp: 2 }]; } // prega do cós (volume do abdômen sobre o quadril)
    return { par: P, marcos: { centroCoxaE: qE.slice(), centroCoxaD: qD.slice(), trocanterE: cE.marco('trocanterE'), trocanterD: cD.marco('trocanterD'), virilha: [xm, yc], linhaMedia: [xm, yq], yVirilha: yc }, formaE: cE.compilar(), formaD: cD.compilar(), contornoE: cE, contornoD: cD, massasE: massasLado(-1), massasD: massasLado(1) };
  }
  // o = { J:[quadril, joelho, tornozelo], R (meia-largura da coxa no quadril), par, out:'e'|'d' (lado EXTERNO do eixo orientado de cima para baixo; 'e' = +x da tela) }
  function Perna(o) {
    var P = parPerna(o.par), out = o.out === 'e' ? 1 : -1, inn = -out, R = o.R, rs = R / 8.6, vq = P.volumeQuadril, vc = P.volumeCoxa, vj = P.volumeJoelho, vp = P.volumePanturrilha, wt = P.larguraTornozelo, f = (P.folga - 1) * 0.5;
    var J0 = o.J[0], J2 = o.J[2], q = P.proporcaoCoxa - 0.5, J1 = [o.J[1][0] + q * (J2[0] - J0[0]), o.J[1][1] + q * (J2[1] - J0[1])], ub = 1.1 + 0.4 * P.proporcaoPerna; // ub: posição do ventre da panturrilha (u)
    function S(u, ext, int) { return { u: u, e: (out > 0 ? ext : int) * R + f, d: (out > 0 ? int : ext) * R + f }; }
    var secoes = [S(0, 0.98, 0.98), S(0.55, 0.95, 0.91), S(1.0, 0.84, 0.84), S(1.3, 0.8, 0.8), S(1.7, 0.62, 0.62), S(2.0, 0.55 * wt, 0.57 * wt)];
    function lado(sg, nome, u, amp, larg) { return { nome: nome, u: u, lado: sg > 0 ? 'e' : 'd', amp: amp, larg: larg }; }
    var ab = [lado(out, 'trocanter', 0.1, 0.9 * rs * vq, 0.3), lado(out, 'vastoLateral', 0.5, 0.7 * rs * vc, 0.6), lado(inn, 'adutores', 0.35, 0.55 * rs * vc, 0.4), lado(inn, 'vastoMedial', 0.82, 0.65 * rs * vc, 0.32),
      lado(out, 'condiloLateral', 1.0, 0.25 * rs * vj, 0.13), lado(inn, 'condiloMedial', 1.0, 0.62 * rs * vj, 0.15), lado(out, 'gastrocnemioLateral', ub - 0.05, 0.65 * rs * vp, 0.4), lado(inn, 'gastrocnemioMedial', ub + 0.05, 1.25 * rs * vp, 0.42),
      lado(inn, 'tibia', ub + 0.25, 0.2 * rs, 0.28), lado(inn, 'maleoloMedial', 1.9, 0.45 * rs * wt, 0.09), lado(out, 'maleoloLateral', 1.94, 0.3 * rs * wt, 0.09)];
    var jt = [{ nome: 'joelho', u: 1.0, fator: 0.96, larg: 0.22 }, { nome: 'tornozelo', u: 2.0, fator: 0.93, larg: 0.2 }], eixo = [J0, J1, J2];
    var V = new Varredura({ eixo: eixo, secoes: secoes, abaulados: ab, juntas: jt, cap: { ini: 0.25, fim: 0.35 } });
    var M = { centroQuadril: V.eixo(0).p, trocanter: V.ponto(0.1, out), centroVastoLateral: V.ponto(0.5, out * 0.4), centroAdutores: V.ponto(0.35, inn * 0.4), centroVastoMedial: V.ponto(0.82, inn * 0.4), supraPatelar: V.ponto(0.88, 0), patela: V.ponto(1.02, 0), condiloLateral: V.ponto(1.0, out), condiloMedial: V.ponto(1.0, inn), infraPatelar: V.ponto(1.14, 0),
      centroJoelho: V.eixo(1.0).p, gastrocnemioLateral: V.ponto(ub - 0.05, out * 0.4), gastrocnemioMedial: V.ponto(ub + 0.05, inn * 0.4), tibia: V.ponto(ub + 0.25, inn * 0.3), maleoloMedial: V.ponto(1.9, inn), maleoloLateral: V.ponto(1.94, out), centroTornozelo: V.eixo(2.0).p };
    function trans(u, v0, v1, r, h) { return { tipo: 'crista', a: V.ponto(u, v0), b: V.ponto(u, v1), r0: r, r1: r, h0: h, h1: h, exp: 2 }; }
    var ms = V.massas([
      { tipo: 'cupula', u: 0.12, v: out * 0.7, ru: 0.2, rv: 0.5, h: 0.6 * vq, exp: 2.4 }, // trocânter
      { tipo: 'cupula', u: 0.5, v: out * 0.42, ru: 0.5, rv: 0.78, h: 1.0 * vc, exp: 2.2 }, // vasto lateral: massa lateral, a mais volumosa da coxa
      { tipo: 'cupula', u: 0.42, v: inn * 0.3, ru: 0.4, rv: 0.6, h: 0.65 * vc, exp: 2.4 }, // adutores
      { tipo: 'cupula', u: 0.7, v: 0, ru: 0.35, rv: 0.45, h: 0.75 * vc, exp: 2.4 }, // reto femoral (central)
      { tipo: 'cupula', u: 0.85, v: inn * 0.4, ru: 0.3, rv: 0.65, h: 0.95 * vc, exp: 2.2 }, // vasto medial (gota acima do joelho)
      { tipo: 'cupula', u: 1.0, v: 0, ru: 0.15, rv: 0.42, h: 1.15 * vj, exp: 2.4 }, // patela
      { tipo: 'cupula', u: 1.0, v: out * 0.78, ru: 0.15, rv: 0.3, h: 0.35 * vj, exp: 2.4 }, // côndilo lateral
      { tipo: 'cupula', u: 1.0, v: inn * 0.78, ru: 0.17, rv: 0.3, h: 0.45 * vj, exp: 2.4 }, // côndilo medial
      { tipo: 'cupula', u: ub + 0.05, v: inn * 0.42, ru: 0.36, rv: 0.7, h: 1.4 * vp, exp: 2.2 }, // gastrocnêmio medial (maior e mais baixo)
      { tipo: 'cupula', u: ub - 0.05, v: out * 0.42, ru: 0.34, rv: 0.66, h: 0.8 * vp, exp: 2.3 }, // gastrocnêmio lateral
      { tipo: 'cupula', u: ub + 0.3, v: out * 0.4, ru: 0.3, rv: 0.6, h: 0.5 * vp, exp: 2.4 }, // sóleo (volume lateral inferior)
      { tipo: 'crista', u0: ub - 0.1, u1: 1.85, v: inn * 0.2, r0: 2.0 * rs, r1: 1.3 * rs, h0: 0.45, h1: 0.15, exp: 2.2 }, // borda da tíbia (tibial anterior ao lado)
    ]).concat([trans(0.93, -0.8, 0.8, 1.3 * rs, 0.3 * vj), trans(1.1, -0.75, 0.75, 1.2 * rs, 0.25 * vj)]); // pregas do tecido no joelho (massas de mundo)
    var pts = []; for (var uu = 0; uu <= 2.001; uu += 0.05) pts.push([uu, V.eixo(uu)]);
    function zona(x, yv) { var best = 1e9, bu = 0, bs = 0, i; for (i = 0; i < pts.length; i++) { var a = pts[i][1], dx = x - a.p[0], dy = yv - a.p[1], d = dx * dx + dy * dy; if (d < best) { best = d; bu = pts[i][0]; bs = dx * a.t[1] - dy * a.t[0]; } } var banda = bu < 0.45 ? 0 : bu < 0.9 ? 1 : bu < 1.15 ? 2 : bu < 1.6 ? 3 : 4; return banda * 10 + (bs * out >= 0 ? 1 : 2); }
    return { par: P, J: eixo, R: R, out: out, V: V, marcos: M, massas: ms, forma: V.forma(0, 2), formaCoxa: V.forma(0, 1.14, { capFim: 0 }), formaPerna: V.forma(0.86, 2, { capIni: 0 }), zona: zona, ub: ub };
  }

  // ---------------------------------------------------------------- peça
  // o: dicionário de peça do Pintor + { comps:[forma|{f,vol,blur}], k } ; se houver várias comps, une com F.fundir (sub-regiões em pt.sub, na ordem das comps)
  function parte(o) {
    var pt = {}, k; for (k in o) if (k !== 'comps' && k !== 'k' && k !== 'empilhar') pt[k] = o[k];
    var comps = o.comps || [o.forma];
    if (comps.length > 1 || o.k !== undefined) { pt.forma = Pintor.forma.fundir(comps, { k: o.k, empilhar: o.empilhar }); } else pt.forma = comps[0].f || comps[0];
    if (pt.forma.caixa && !pt.caixa) pt.caixa = pt.forma.caixa;
    return pt;
  }
  return { Contorno: Contorno, Varredura: Varredura, Cabeca: Cabeca, Tronco: Tronco, Braco: Braco, Mao: Mao, Pelve: Pelve, Perna: Perna, parte: parte };
})();
if (typeof module !== 'undefined') module.exports = Anatomia;
