// Pintor: motor procedural de ilustração "realismo estilizado".
// Passes: (1) silhueta e máscara por peça -> (2) altura/normais -> (3) iluminação por pixel e materiais ->
// (4) sombras de contato -> (5) pinceladas -> (6) decalques (rosto etc.) -> (7) contornos artísticos -> (8) correção de cor.
// Tudo é gerado por código e "assado" uma vez num canvas; o jogo só desenha o bitmap.
var Pintor = (function () {
  var TAU = 6.283185307;
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(a, b, t) { return a + (b - a) * t; }
  function sstep(a, b, x) { var t = cl((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
  function rng(seed) { var s = seed >>> 0 || 1; return function () { s = (s + 0x6D2B79F5) | 0; var t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  // ---- estilo artístico reutilizável + qualidade ----
  // Estilo padrão "pintura à mão estilizada, detalhe médio". Qualidade: escala final em px/unidade (supersampling 2x sobre ela).
  var ESTILO = {
    estilo: 'hand-painted-stylized', detalhe: 'medium',
    luz: { ativa: true, oclusao: true, recorte: true, sombraContato: true },
    sombreamento: { pictorico: true, pincelDirecional: true, transicoesSuaves: true, celControlado: true },
    textura: { ativa: true, intensidade: 0.25, porMaterial: true },
    contornos: { espessuraVariavel: true, bordasSeletivas: true },
    render: { supersampling: 2, qualidade: 'padrao' }
  };
  var QUAL = { desempenho: { escala: 1.0, pinc: 0.65 }, padrao: { escala: 1.5, pinc: 1 }, alta: { escala: 2.0, pinc: 1.35 } };
  function mesclar(a, b) { var r = {}, k; for (k in a) r[k] = (a[k] && typeof a[k] === 'object') ? mesclar(a[k], {}) : a[k]; for (k in b) r[k] = (b[k] && typeof b[k] === 'object' && !Array.isArray(b[k])) ? mesclar(r[k] || {}, b[k]) : b[k]; return r; }
  var OPC = { est: ESTILO, qual: QUAL.padrao, ti: 1 };
  // modo padrão do campo de direção do pincel por material
  var MODO = { tecido: 'contorno', pele: 'anatomico', couro: 'contorno', metal: 'curvatura', madeira: 'fibra', pedra: 'contorno', cristal: 'facetas', cabelo: 'guia', agua: 'contorno' };
  var DUR = { metal: 1, cristal: 1, pedra: 0.8, madeira: 0.55, couro: 0.5, liso: 0.4, tecido: 0.35, cabelo: 0.3, agua: 0.3, pele: 0.25 };
  var BORDA = { metal: 'dura', cristal: 'dura', pedra: 'dura', pele: 'suave', tecido: 'suave', cabelo: 'suave', agua: 'suave', couro: 'media', madeira: 'media', liso: 'media' };

  // ---- ruído de valor multiescala ----
  function hash(x, y, s) { var h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1274126177); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967295; }
  function vn(x, y, s) { var ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy); var a = hash(ix, iy, s), b = hash(ix + 1, iy, s), c = hash(ix, iy + 1, s), d = hash(ix + 1, iy + 1, s); return mix(mix(a, b, fx), mix(c, d, fx), fy); }
  function fbm(x, y, s, o) { var v = 0, a = 0.5, f = 1, n = 0; for (var i = 0; i < o; i++) { v += a * vn(x * f, y * f, s + i * 7); n += a; f *= 2.03; a *= 0.5; } return v / n; }
  // tabela de ruído periódica (3 oitavas) para consultas baratas por pixel
  var NT = new Float32Array(65536);
  (function () { for (var y = 0; y < 256; y++) for (var x = 0; x < 256; x++) { var u = x / 16, v = y / 16, val = 0, a = 0.5, n = 0; for (var o = 0; o < 3; o++) { var per = 16 << o, fx = u * (1 << o), fy = v * (1 << o), ix = Math.floor(fx), iy = Math.floor(fy), tx = fx - ix, ty = fy - iy; tx = tx * tx * (3 - 2 * tx); ty = ty * ty * (3 - 2 * ty); var h = function (a2, b2) { return hash(((a2 % per) + per) % per, ((b2 % per) + per) % per, o + 3); }; val += a * mix(mix(h(ix, iy), h(ix + 1, iy), tx), mix(h(ix, iy + 1), h(ix + 1, iy + 1), tx), ty); n += a; a *= 0.5; } NT[y * 256 + x] = val / n; } })();
  function tn(x, y) { x *= 16; y *= 16; var ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy, x0 = ix & 255, y0 = (iy & 255) * 256, x1 = (ix + 1) & 255, y1 = ((iy + 1) & 255) * 256; return (NT[y0 + x0] * (1 - fx) + NT[y0 + x1] * fx) * (1 - fy) + (NT[y1 + x0] * (1 - fx) + NT[y1 + x1] * fx) * fy; }
  function pw(x, n) { var r = 1; while (n) { if (n & 1) r *= x; x *= x; n >>= 1; } return r; }
  // ---- desfoque de caixa (3 passadas ~ gaussiano), fora = 0 ----
  function blur(a, w, h, r, it) {
    r = Math.max(1, Math.round(r)); var t = new Float32Array(w * h), d = 2 * r + 1;
    for (var k = 0; k < (it || 3); k++) {
      for (var y = 0; y < h; y++) { var o = y * w, acc = 0, x; for (x = 0; x < r && x < w; x++) acc += a[o + x]; for (x = 0; x < w; x++) { if (x + r < w) acc += a[o + x + r]; if (x - r - 1 >= 0) acc -= a[o + x - r - 1]; t[o + x] = acc / d; } }
      for (var x2 = 0; x2 < w; x2++) { var acc2 = 0, y2; for (y2 = 0; y2 < r && y2 < h; y2++) acc2 += t[y2 * w + x2]; for (y2 = 0; y2 < h; y2++) { if (y2 + r < h) acc2 += t[(y2 + r) * w + x2]; if (y2 - r - 1 >= 0) acc2 -= t[(y2 - r - 1) * w + x2]; a[y2 * w + x2] = acc2 / d; } }
    }
    return a;
  }
  // desfoque rápido para raios grandes: faz o desfoque em meia resolução e reamostra (a cúpula de volume é de baixa frequência)
  function blurR(a, w, h, r, it, forcar) {
    if (r < 6 && !forcar) return blur(a, w, h, r, it);
    var w2 = (w + 1) >> 1, h2 = (h + 1) >> 1, b = new Float32Array(w2 * h2), x, y;
    for (y = 0; y < h2; y++) for (x = 0; x < w2; x++) { var x1 = Math.min(w - 1, 2 * x + 1), y1 = Math.min(h - 1, 2 * y + 1); b[y * w2 + x] = (a[2 * y * w + 2 * x] + a[2 * y * w + x1] + a[y1 * w + 2 * x] + a[y1 * w + x1]) * 0.25; }
    blur(b, w2, h2, r / 2, it);
    for (y = 0; y < h; y++) { var fy = Math.max(0, (y - 0.5) / 2), iy = Math.min(h2 - 1, fy | 0), iy2 = Math.min(h2 - 1, iy + 1), ty = fy - iy; for (x = 0; x < w; x++) { var fx = Math.max(0, (x - 0.5) / 2), ix = Math.min(w2 - 1, fx | 0), ix2 = Math.min(w2 - 1, ix + 1), tx = fx - ix; a[y * w + x] = (b[iy * w2 + ix] * (1 - tx) + b[iy * w2 + ix2] * tx) * (1 - ty) + (b[iy2 * w2 + ix] * (1 - tx) + b[iy2 * w2 + ix2] * tx) * ty; } }
    return a;
  }
  // ---- construtores de forma (geometria orgânica) ----
  var F = {};
  F.elipse = function (cx, cy, rx, ry, rot) { return function (c) { c.beginPath(); c.ellipse(cx, cy, rx, ry, rot || 0, 0, TAU); c.fill(); }; };
  F.capsula = function (x1, y1, x2, y2, r1, r2) { return function (c) { var a = Math.atan2(y2 - y1, x2 - x1) + 1.5708, ca = Math.cos(a), sa = Math.sin(a); c.beginPath(); c.arc(x1, y1, r1, 0, TAU); c.fill(); c.beginPath(); c.arc(x2, y2, r2, 0, TAU); c.fill(); c.beginPath(); c.moveTo(x1 + ca * r1, y1 + sa * r1); c.lineTo(x2 + ca * r2, y2 + sa * r2); c.lineTo(x2 - ca * r2, y2 - sa * r2); c.lineTo(x1 - ca * r1, y1 - sa * r1); c.closePath(); c.fill(); }; };
  // spline fechada de Catmull-Rom -> Bézier: formas orgânicas a partir de poucos pontos
  F.organica = function (p, tens) {
    tens = tens === undefined ? 0.5 : tens;
    return function (c) { var n = p.length; c.beginPath(); c.moveTo(p[0][0], p[0][1]); for (var i = 0; i < n; i++) { var p0 = p[(i - 1 + n) % n], p1 = p[i], p2 = p[(i + 1) % n], p3 = p[(i + 2) % n]; c.bezierCurveTo(p1[0] + (p2[0] - p0[0]) * tens / 3, p1[1] + (p2[1] - p0[1]) * tens / 3, p2[0] - (p3[0] - p1[0]) * tens / 3, p2[1] - (p3[1] - p1[1]) * tens / 3, p2[0], p2[1]); } c.closePath(); c.fill(); };
  };
  // tubo orgânico: contorno suave em torno de uma poligonal com raio variável [[x,y,r],...] (membros, caudas, mechas)
  F.tubo = function (pts, tens) {
    var n = pts.length, L = [], Rr = [], i;
    for (i = 0; i < n; i++) { var a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], tx = b[0] - a[0], ty = b[1] - a[1], tl = Math.sqrt(tx * tx + ty * ty) || 1; tx /= tl; ty /= tl; L.push([pts[i][0] - ty * pts[i][2], pts[i][1] + tx * pts[i][2]]); Rr.push([pts[i][0] + ty * pts[i][2], pts[i][1] - tx * pts[i][2]]); }
    var e = pts[n - 1], s0 = pts[0], ea = Math.atan2(e[1] - pts[n - 2][1], e[0] - pts[n - 2][0]), sa = Math.atan2(s0[1] - pts[1][1], s0[0] - pts[1][0]), path = [];
    for (i = 0; i < n; i++) path.push(L[i]);
    path.push([e[0] + Math.cos(ea) * e[2] * 0.95, e[1] + Math.sin(ea) * e[2] * 0.95]);
    for (i = n - 1; i >= 0; i--) path.push(Rr[i]);
    path.push([s0[0] + Math.cos(sa) * s0[2] * 0.95, s0[1] + Math.sin(sa) * s0[2] * 0.95]);
    var forma = F.organica(path, tens === undefined ? 0.5 : tens); forma.guia = pts.map(function (q) { return [q[0], q[1]]; }); return forma;
  };
  F.poligono = function (p) { return function (c) { c.beginPath(); c.moveTo(p[0][0], p[0][1]); for (var i = 1; i < p.length; i++) c.lineTo(p[i][0], p[i][1]); c.closePath(); c.fill(); }; };
  F.uniao = function () { var l = arguments; return function (c) { for (var i = 0; i < l.length; i++) l[i](c); }; };

  // ---- FASE 4.1: fusão suave de silhuetas (máscaras raster) ----
  // F.fundir([forma|{f,vol,blur}, ...], {k, p, empilhar}): une regiões vizinhas em UMA silhueta, com filete suave nas reentrâncias (união -> desfoque -> limiar),
  // sem erodir bordas retas/convexas. Cada região tem sua PRÓPRIA cúpula de volume (altura absoluta, mescla por máximo suave) e o mapa de sub-região
  // (índice da componente dona de cada pixel) viaja com a forma em f.subMap para o renderizador. Prioridade de dono: componente posterior vence na sobreposição.
  F.fundir = function (comps, opc) {
    opc = opc || {}; var k = opc.k === undefined ? 1.5 : opc.k, pn = opc.p || 4, L = comps.map(function (q) { return typeof q === 'function' ? { f: q } : q; }), cx0 = 1e9, cy0 = 1e9, cx1 = -1e9, cy1 = -1e9, tudo = true, guia = [];
    L.forEach(function (q) { var cb = q.f.caixa; if (cb) { cx0 = Math.min(cx0, cb[0]); cy0 = Math.min(cy0, cb[1]); cx1 = Math.max(cx1, cb[2]); cy1 = Math.max(cy1, cb[3]); } else tudo = false; if (q.f.guia) guia = guia.concat(q.f.guia); });
    var f = function (c) {
      var T = c.getTransform(), S = T.a, tx = T.e, ty = T.f, n = L.length, i, p, pad = Math.ceil(k * S * 2.2) + 4, x0 = 0, y0 = 0, x1 = c.canvas.width, y1 = c.canvas.height;
      if (tudo) { x0 = Math.max(0, Math.floor(cx0 * S + tx) - pad); y0 = Math.max(0, Math.floor(cy0 * S + ty) - pad); x1 = Math.min(c.canvas.width, Math.ceil(cx1 * S + tx) + pad); y1 = Math.min(c.canvas.height, Math.ceil(cy1 * S + ty) + pad); }
      var w = x1 - x0, h = y1 - y0; if (w < 2 || h < 2) { f.subMap = null; return; }
      var N = w * h, tc = document.createElement('canvas'); tc.width = w; tc.height = h; var t = tc.getContext('2d', { willReadFrequently: true });
      var U = new Float32Array(N), Own = new Uint8Array(N), ZA = new Float32Array(N), bestB = new Float32Array(N), bestI = new Uint8Array(N);
      for (i = 0; i < n; i++) {
        t.setTransform(1, 0, 0, 1, 0, 0); t.clearRect(0, 0, w, h); t.setTransform(S, 0, 0, S, tx - x0, ty - y0); t.fillStyle = '#fff'; t.strokeStyle = '#fff'; L[i].f(t);
        var d = t.getImageData(0, 0, w, h).data, A = new Float32Array(N), ax0 = w, ay0 = h, ax1 = 0, ay1 = 0, yy, xx, a;
        for (yy = 0; yy < h; yy++) for (xx = 0, p = yy * w; xx < w; xx++, p++) { a = d[p * 4 + 3] / 255; if (a > 0) { A[p] = a; if (a > U[p]) U[p] = a; if (a > 0.5) Own[p] = i + 1; if (xx < ax0) ax0 = xx; if (xx > ax1) ax1 = xx; if (yy < ay0) ay0 = yy; if (yy > ay1) ay1 = yy; } }
        if (ax1 <= ax0) continue;
        var rad = Math.min(ax1 - ax0, ay1 - ay0) / 2 + 1, B = Float32Array.from(A), q = L[i], hm = 0; blurR(B, w, h, Math.max(2, rad * (q.blur || 0.4)), rad < 9 ? 1 : 2);
        for (p = 0; p < N; p++) { if (B[p] > bestB[p]) { bestB[p] = B[p]; bestI[p] = i + 1; } if (B[p] > hm) hm = B[p]; }
        var kv = (q.vol === undefined ? 1 : q.vol) * rad * 0.9025;
        for (p = 0; p < N; p++) if (A[p] > 0) { var zi = kv * Math.sqrt(B[p] / (hm || 1)); ZA[p] = opc.empilhar ? ZA[p] + zi : ZA[p] + Math.pow(zi, pn); }
      }
      var out = new Float32Array(N), Bu = Float32Array.from(U); blur(Bu, w, h, Math.max(1, k * S * 0.8), 2);
      for (p = 0; p < N; p++) { var fl = sstep(0.52, 0.68, Bu[p]); out[p] = Math.max(U[p], fl); if (!Own[p] && out[p] > 0.02) Own[p] = bestI[p] || 1; if (!opc.empilhar) ZA[p] = ZA[p] > 0 ? Math.pow(ZA[p], 1 / pn) : 0; }
      var Zb = Float32Array.from(ZA); blur(Zb, w, h, Math.max(2, k * S * 1.1), 2);
      for (p = 0; p < N; p++) if (out[p] > 0.02 && U[p] < 0.99) { var zf = Zb[p] * 1.7; if (zf > ZA[p]) ZA[p] = zf; }
      blur(ZA, w, h, Math.max(1, S * 0.5), 1);
      var im = t.createImageData(w, h), D = im.data; for (p = 0; p < N; p++) { D[p * 4] = 255; D[p * 4 + 1] = 255; D[p * 4 + 2] = 255; D[p * 4 + 3] = out[p] * 255; }
      t.setTransform(1, 0, 0, 1, 0, 0); t.putImageData(im, 0, 0); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(tc, x0, y0); c.restore();
      f.subMap = { x0: x0, y0: y0, w: w, h: h, idx: Own, alt: ZA, n: n };
    };
    if (tudo) f.caixa = [cx0 - k * 3, cy0 - k * 3, cx1 + k * 3, cy1 + k * 3]; if (guia.length) f.guia = guia; f.componentes = L.length;
    return f;
  };
  // massas anatômicas: somam altura suave (sem degraus) à cúpula da peça. Coordenadas do mundo; h em unidades (h>0 convexo, h<0 côncavo).
  // cupula {c,r:[rx,ry],rot,h,exp}; crista {a,b,r0,r1,h0,h1}; plano {c,r:[rx,ry],rot,g:[gx,gy]} (rampa inclinada com borda esmaecida = plano anatômico)
  function aplicarMassas(lst, Z, M, rw, rh, rx0, ry0, S, spec) {
    var RN = rw * rh, zmax = 0, q, i; for (q = 0; q < RN; q++) if (Z[q] > zmax) zmax = Z[q]; if (zmax <= 0) return;
    var Z0 = Float32Array.from(Z);
    for (i = 0; i < lst.length; i++) {
      var m = lst[i], rot = m.rot || 0, cr = Math.cos(rot), sr = Math.sin(rot), ex = m.exp || 2;
      for (q = 0; q < RN; q++) {
        if (M[q] <= 0) continue; var x = ((q % rw) + rx0) / S - spec.ox, y = (((q / rw) | 0) + ry0) / S - spec.oy, fade = sstep(0, 0.3, Z0[q] / zmax), wv = 0, hv = 0;
        if (m.tipo === 'crista') { var abx = m.b[0] - m.a[0], aby = m.b[1] - m.a[1], l2 = abx * abx + aby * aby || 1, s = cl(((x - m.a[0]) * abx + (y - m.a[1]) * aby) / l2, 0, 1), dx = x - (m.a[0] + abx * s), dy = y - (m.a[1] + aby * s), rr = mix(m.r0, m.r1 === undefined ? m.r0 : m.r1, s), d2 = (dx * dx + dy * dy) / (rr * rr); if (d2 >= 1) continue; wv = Math.pow(1 - d2, ex); hv = mix(m.h0, m.h1 === undefined ? m.h0 : m.h1, s); Z[q] += hv * S * wv * fade; }
        else {
          var ddx = x - m.c[0], ddy = y - m.c[1], u = (ddx * cr + ddy * sr) / m.r[0], v = (-ddx * sr + ddy * cr) / m.r[1], dd = u * u + v * v; if (dd >= 1) continue;
          if (m.tipo === 'plano') { wv = sstep(0, m.pena || 0.55, 1 - dd); Z[q] += S * (m.g[0] * ddx + m.g[1] * ddy) * wv * fade; } else { wv = Math.pow(1 - dd, ex); Z[q] += m.h * S * wv * fade; }
        }
      }
    }
  }

  // ---- cores ----
  function hex(h) { return [parseInt(h.substr(1, 2), 16) / 255, parseInt(h.substr(3, 2), 16) / 255, parseInt(h.substr(5, 2), 16) / 255]; }
  var LX = -0.55, LY = -0.62, LZ = 0.56, ln = Math.hypot(LX, LY, LZ); LX /= ln; LY /= ln; LZ /= ln;
  var HX = LX, HY = LY, HZ = LZ + 1, hn = Math.hypot(HX, HY, HZ); HX /= hn; HY /= hn; HZ /= hn;
  var KEY = [1.0, 0.92, 0.78], SOMBRA = [0.46, 0.52, 0.80], RIM = [0.55, 0.78, 1.0];

  // parâmetros por material: variação de cor, envoltura da luz difusa
  var MAT = { pele: [0.05, 0.6], tecido: [0.05, 0.38], couro: [0.16, 0.18], metal: [0.03, 0.06], madeira: [0.1, 0.2], pedra: [0.2, 0.15], cristal: [0.06, 0.1], agua: [0.04, 0.2], cabelo: [0.08, 0.32] };
  var BOUNCE = [0.40, 0.52, 0.26];

  // Passe de superfície: cor de um pixel dado normal, albedo, material e concavidade (cav>0: reentrância).
  var GEOC = null, ANAT_T = -1, FACID = 0, PLT = 0, PL2X = LX / Math.sqrt(LX * LX + LY * LY), PL2Y = LY / Math.sqrt(LX * LX + LY * LY);
  function sombrear(m, nx, ny, nz, al, px, py, S, part, hn2, cav, th, out) {
    FACID = 0;
    if (m === 'liso') { out[0] = al[0]; out[1] = al[1]; out[2] = al[2]; out[3] = 0.6; return; }
    var mp = MAT[m] || MAT.couro, ux = px / S, uy = py / S, sm = part.sem * 0.37, q, d, r, g, b, spec = 0;
    var gr = al[0], gg = al[1], gb = al[2];
    var TI = OPC.ti, va = mp[0] * (part.variacao === undefined ? 1 : part.variacao) * TI, tex = tn(ux * 0.05 + sm, uy * 0.05 + sm * 0.7) - 0.5;
    var v = 1 + tex * va * 1.6; gr *= v; gg *= v * 0.99; gb *= v * 1.01;
    var ph = th, cph = Math.cos(ph), sph = Math.sin(ph), along = ux * cph + uy * sph, across = -ux * sph + uy * cph;
    // texturas e relevo ESPECÍFICOS de cada material
    if (m === 'couro') { // rugas e vincos: ruído "ridged" (cristas finas) + desgaste claro
      var c1 = 1 - Math.abs(2 * tn(along * 0.16 + sm, across * 0.5) - 1), c2 = 1 - Math.abs(2 * tn(along * 0.4 + 4, across * 0.9 + sm) - 1);
      var bx = (c1 - 0.5) * 0.28 + (c2 - 0.5) * 0.14, by = (tn(ux * 0.3 + sm, uy * 0.3 + 6) - 0.5) * 0.3; nx += bx; ny += by; q = Math.sqrt(nx * nx + ny * ny + nz * nz); nx /= q; ny /= q; nz /= q;
      var cr = 1 - (c1 > 0.9 ? 0.18 : 0) * TI, cm = 1 + (c2 * 0.08 - 0.04) * TI; gr *= cr * cm; gg *= cr * cm; gb *= cr * cm;
    } else if (m === 'pedra') {
      var sx = tn(ux * 0.1 + sm, uy * 0.1) - 0.5, sy = tn(ux * 0.1 + 9, uy * 0.1 + sm) - 0.5; nx += sx * 1.5; ny += sy * 1.5; q = Math.sqrt(nx * nx + ny * ny + nz * nz); nx /= q; ny /= q; nz /= q;
      var rg = Math.abs(tn(ux * 0.06 + sm, uy * 0.06 + 3) - 0.5); if (rg < 0.011) { gr *= 0.68; gg *= 0.68; gb *= 0.72; } var gran = tn(ux * 0.9, uy * 0.9) - 0.5; gr *= 1 + gran * 0.18; gg *= 1 + gran * 0.18; gb *= 1 + gran * 0.2;
    } else if (m === 'madeira') { // veios ao longo da fibra + anéis
      var w = along * 1.5 + tn(ux * 0.05 + sm, uy * 0.05) * 7 + across * 0.12, gk = Math.sin(w) * 0.5 + 0.5; gk = gk * gk * gk; var fib = tn(along * 0.15 + sm, across * 1.8);
      var mg = 0.9 + (gk * 0.3 - 0.15 + (fib - 0.5) * 0.16) * TI; gr *= mg; gg *= mg * 0.99; gb *= mg * 0.96;
    } else if (m === 'tecido') { // trama visível apenas em detalhe + estrias de dobra
      var wv = 1 + (0.03 * Math.sin(along * 3.1) * Math.sin(across * 3.1) + 0.012 * Math.sin(across * 2.2 + tex * 6)) * TI; gr *= wv; gg *= wv; gb *= wv;
    } else if (m === 'pele') {
      var rub = tn(ux * 0.025 + sm, uy * 0.025 + 1) - 0.5; gr *= 1 + rub * 0.07; gg *= 1 - rub * 0.07; gb *= 1 - rub * 0.1; // variação rosada natural
    } else if (m === 'cabelo') { // mechas finas ao longo do fluxo
      var st = tn(across * 0.9 + sm, along * 0.05); var sk = 1 + (st - 0.5) * 0.36 * TI; gr *= sk; gg *= sk; gb *= sk;
    } else if (m === 'agua') {
      nx += Math.sin(ux * 0.55 + uy * 0.35 + sm) * 0.14; ny += Math.sin(uy * 0.9 - ux * 0.2) * 0.14; q = Math.sqrt(nx * nx + ny * ny + nz * nz); nx /= q; ny /= q; nz /= q;
    } else if (m === 'cristal' && part.facetas !== false) { // facetas por setores + variação interna de cor
      var th = Math.atan2(ny, nx), ml = Math.sqrt(nx * nx + ny * ny), sec = Math.round(th / (TAU / 6)), fq = sec * (TAU / 6), nvl = ml < 0.3 ? 0 : (ml < 0.62 ? 1 : 2); FACID = nvl === 0 ? 1 : (((sec + 6) % 6) * 3 + nvl + 2); ml = nvl === 0 ? 0.0 : (nvl === 1 ? 0.5 : 0.86); nx = Math.cos(fq) * ml; ny = Math.sin(fq) * ml; nz = Math.sqrt(Math.max(0.02, 1 - ml * ml));
      var iv = tn(ux * 0.07 + sm, uy * 0.07) - 0.5, fh = hash(FACID, part.sem, 5) - 0.5; gr *= 1 - iv * 0.4 - fh * 0.3; gg *= 1 + iv * 0.1 + fh * 0.08; gb *= 1 + iv * 0.3 + fh * 0.22;
    }
    var ndl = nx * LX + ny * LY + nz * LZ, wrap = mp[1];
    d = cl((ndl + wrap) / (1 + wrap), 0, 1);
    var cel = OPC.est.sombreamento.celControlado ? 1 : 0, xk = d * 4, ik = Math.floor(xk), dp = (ik + sstep(0.32, 0.68, xk - ik)) / 4; d = mix(d, dp, (m === 'metal' || m === 'cristal' ? 0.0 : m === 'tecido' || m === 'pele' ? 0.3 : 0.4) * cel);
    var amb = 0.72 + 0.28 * (-ny * 0.5 + 0.5);
    var lr = mix(SOMBRA[0] * 0.66 * amb, KEY[0] * 1.1, d), lg = mix(SOMBRA[1] * 0.66 * amb, KEY[1] * 1.1, d), lb = mix(SOMBRA[2] * 0.66 * amb, KEY[2] * 1.1, d);
    r = gr * lr; g = gg * lg; b = gb * lb;
    // luz refletida do chão (quente-esverdeada) em superfícies voltadas para baixo
    var bo = Math.max(0, ny) * (1 - d) * 0.5; r += gr * BOUNCE[0] * bo; g += gg * BOUNCE[1] * bo; b += gb * BOUNCE[2] * bo;
    var ndh = Math.max(0, nx * HX + ny * HY + nz * HZ), om = 1 - nz, fres = om * om * (0.6 + 0.4 * om), rimw = Math.max(0, nx * 0.85 - ny * 0.25) * fres;
    if (m === 'pele') { var t = sstep(-0.15, 0.5, ndl) * (1 - sstep(0.5, 0.95, ndl)); r += gr * 0.38 * t; g += gg * 0.1 * t; b += gb * 0.05 * t; spec = pw(ndh, 24) * 0.11;
      var nuc = sstep(0.14, 0.28, d) * (1 - sstep(0.28, 0.46, d)), fria = 1 - sstep(0.1, 0.38, d), cal = sstep(0.3, 0.5, d) * (1 - sstep(0.5, 0.72, d)); // sombra de núcleo, sombra fria, calor no meio-tom
      r *= 1 - 0.12 * nuc - 0.06 * fria; g *= 1 - 0.13 * nuc - 0.03 * fria; b *= 1 - 0.03 * nuc + 0.06 * fria; if (part.geoSuave && part.geoSuave.sombra) { var sw = (1 - sstep(0.12, 0.5, d)) * part.geoSuave.sombra; r += gr * 0.16 * sw; g += gg * 0.035 * sw; b -= gb * 0.11 * sw; } /* sombra de pele: subsuperficial (quente), não cinza-azulada */
      r += gr * (part.geoSuave && part.geoSuave.calor !== undefined ? part.geoSuave.calor : 0.05) * cal; if (part.geoSuave && part.geoSuave.rubor) { var rb = part.geoSuave.rubor * cal; g *= 1 - rb; b *= 1 - rb * 0.9; }
      if (GEOC !== null) { // anatomia por geometria: reentrância esfria e escurece; saliência esquenta e clareia (mais forte na meia-luz)
        if (GEOC > 0) { var cg = GEOC; if (part.geoSuave) { r *= 1 - 0.1 * cg; g *= 1 - 0.11 * cg; b *= 1 - 0.1 * cg; r += gr * 0.035 * cg; } else { r *= 1 - 0.2 * cg; g *= 1 - 0.15 * cg; b *= 1 - 0.04 * cg; b += gb * 0.06 * cg * (1 - d * 0.5); } }
        else { var vg = -GEOC, lw = 0.4 + 0.6 * d; r += gr * 0.11 * vg * lw; g += gg * 0.035 * vg * lw; b -= gb * 0.02 * vg; if (part.geoSuave && part.geoSuave.rubor) { var bl = part.geoSuave.rubor * 0.9 * vg * lw; g *= 1 - bl; b *= 1 - bl * 0.9; } /* rubor geométrico: maçãs (convexas) coram, sem manchas fixas */ }
        var hp = sstep(0.75, 1.05, hn2) * d; r += gr * 0.05 * hp; g += gg * 0.05 * hp; b += gb * 0.04 * hp;
      }
      if (ANAT_T >= 0) { var ex = Math.abs(2 * ANAT_T - 1); ex *= ex; r += gr * 0.07 * ex; g -= gg * 0.012 * ex; b -= gb * 0.012 * ex; } // extremidades (mãos, cotovelos) um pouco mais quentes
    }
    else if (m === 'tecido') { spec = fres * 0.14; var banda = sstep(0.5, 0.76, d) * (1 - sstep(0.86, 1, d)) * 0.12; r += gr * (spec + banda * KEY[0]); g += gg * (spec + banda * KEY[1]); b += gb * (spec + banda * KEY[2] * 0.9); spec = 0; } // luz difusa larga: volume sem brilho de seda
    else if (m === 'couro') spec = pw(ndh, 10) * 0.16 * (0.5 + (tn(ux * 0.4 + 2, uy * 0.4) > 0.5 ? 0.5 : 0));
    else if (m === 'madeira') spec = pw(ndh, 20) * 0.08;
    else if (m === 'cabelo') { var strand = 0.6 + 0.8 * tn(across * 0.7 + sm, along * 0.04); spec = pw(ndh, 12) * 0.28 * strand; }
    else if (m === 'metal') { // reflexo de ambiente em faixas DURAS e orientadas + brilho cortante
      var ry = 2 * nz * ny, rx = 2 * nz * nx, tt2 = ry * 0.5 + 0.5 + rx * 0.08, band = tn(across * 0.12 + sm, along * 0.02) - 0.5;
      var sky = sstep(0.51, 0.55, 1 - tt2 + band * 0.1), ground = sstep(0.54, 0.58, tt2 + band * 0.1), horiz = 1 - Math.abs(tt2 - 0.5) * 6; horiz = horiz > 0 ? horiz : 0;
      var ev = 0.16 + sky * 0.62 + ground * 0.34 - horiz * 0.1, lum = 0.45 * gr + 0.4 * gg + 0.15 * gb;
      r = lum * (0.2 + d * 0.55) + ev * (0.78 + 0.22 * gr) * 0.6 * (0.55 + gr * 0.55); g = lum * (0.22 + d * 0.55) + ev * (0.84 + 0.16 * gg) * 0.6 * (0.55 + gg * 0.55); b = lum * (0.28 + d * 0.55) + ev * 0.95 * 0.64 * (0.55 + gb * 0.55);
      spec = pw(ndh, 128) * 1.3 + pw(ndh, 24) * 0.22;
      if (part._pl && PLT > 0.02) { // placa plana: tom por plano (lado da luz claro, lado oposto escuro), linha de horizonte pintada, brilho controlado
        var pu = ((px - part._cx) * PL2X + (py - part._cy) * PL2Y) / part._ext, hz = part._pl.horizonte === undefined ? 0.1 : part._pl.horizonte, br = part._pl.brilho === undefined ? 1 : part._pl.brilho;
        var ceu = sstep(hz - 0.32, hz + 0.32, -pu), grao = tn(along * 0.05 + sm, across * 0.9) - 0.5, tom = 0.5 + 0.42 * ceu + grao * 0.12 + (d - 0.5) * 0.12;
        var glint = Math.exp(-Math.pow((pu + 0.5 - hz * 0.4) / 0.13, 2)) * 0.3 * br * (0.5 + 0.5 * ceu), lm = 0.5 + 0.5 * lum;
        var pr = Math.min(0.88, (0.5 + 0.5 * gr) * tom * lm * 1.12 + glint), pg = Math.min(0.88, (0.5 + 0.5 * gg) * tom * lm * 1.12 + glint), pb = Math.min(0.92, (0.5 + 0.5 * gb) * tom * lm * 1.18 + glint * 0.95);
        r += (pr - r) * PLT; g += (pg - g) * PLT; b += (pb - b) * PLT; spec *= 1 - PLT * 0.85;
      }
    } else if (m === 'agua') { var ag = sstep(0.15, 0.85, 0.5 + ny); r *= 0.88 + ag * 0.4; g *= 0.94 + ag * 0.34; b *= 1 + ag * 0.2; r += fres * 0.3; g += fres * 0.42; b += fres * 0.5; spec = pw(ndh, 64) * 0.9; }
    else if (m === 'cristal') { // translucidez: mais luz onde a face é fina (borda), miolo colorido e vivo
      var thin = fres * 0.6 + (1 - nz) * 0.2, inner = nz * nz * 0.38; r += (gr * 0.8 + 0.1) * (inner + thin * 0.3); g += (gg * 0.8 + 0.15) * (inner + thin * 0.35); b += (gb * 0.8 + 0.2) * (inner + thin * 0.45);
      r += fres * 0.4; g += fres * 0.46; b += fres * 0.52; spec = pw(ndh, 128) * 1.5 + pw(ndh, 12) * 0.16;
    }
    var sk = m === 'metal' || m === 'cristal' ? 1 : 0.95; r += spec * sk; g += spec * (m === 'metal' || m === 'cristal' ? 1 : 0.92); b += spec * (m === 'metal' || m === 'cristal' ? 1 : 0.85);
    if (OPC.est.luz.recorte) { r += RIM[0] * rimw * 0.42; g += RIM[1] * rimw * 0.42; b += RIM[2] * rimw * 0.5; }
    var ao = OPC.est.luz.oclusao ? 1 - clamp01(cav) * 0.38 : 1; ao *= 0.9 + 0.1 * clamp01(hn2); out[0] = r * ao; out[1] = g * ao; out[2] = b * ao; out[3] = d;
  }
  function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }

  var ZEROS = new Float32Array(1024);
  // direção de menor curvatura a partir do tensor de estrutura das normais -> [ângulo, confiança]
  function dirCurv(NXl, NYl, q, rw) {
    var dnx = (NXl[q + 1] - NXl[q - 1]) * 0.5, dny = (NYl[q + 1] - NYl[q - 1]) * 0.5, enx = (NXl[q + rw] - NXl[q - rw]) * 0.5, eny = (NYl[q + rw] - NYl[q - rw]) * 0.5;
    var j11 = dnx * dnx + dny * dny, j22 = enx * enx + eny * eny, j12 = dnx * enx + dny * eny, tr = j11 + j22, df = Math.sqrt((j11 - j22) * (j11 - j22) + 4 * j12 * j12);
    return [0.5 * Math.atan2(2 * j12, j11 - j22) + 1.5708, clamp01(df / (tr + 1e-4)) * clamp01(tr * 60)];
  }
  // guias anatômicas: espinha do membro (com leve espiral muscular) e planos do rosto (testa, bochechas, mandíbula)
  function dirMembro(guias, ux, uy) {
    var best = 1e9, ang = 0, tp = 0, lado = 0, tot = 0, acum = 0;
    for (var i = 1; i < guias.length; i++) tot += Math.hypot(guias[i][0] - guias[i - 1][0], guias[i][1] - guias[i - 1][1]);
    for (i = 1; i < guias.length; i++) {
      var ax = guias[i - 1][0], ay = guias[i - 1][1], bx = guias[i][0], by = guias[i][1], dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1, t = clamp01(((ux - ax) * dx + (uy - ay) * dy) / l2), qx = ax + dx * t - ux, qy = ay + dy * t - uy, dd = qx * qx + qy * qy;
      if (dd < best) { best = dd; ang = Math.atan2(dy, dx); lado = dx * (uy - ay) - dy * (ux - ax) > 0 ? 1 : -1; tp = (acum + t * Math.sqrt(l2)) / (tot || 1); }
      acum += Math.sqrt(l2);
    }
    return ang + lado * Math.min(1, Math.sqrt(best) / 5) * 0.32 * (0.6 + 0.8 * Math.sin(tp * 3.14)); // fibras ligeiramente em espiral
  }
  // posição normalizada (0..1) ao longo de uma guia (para extremidades mais quentes: mãos, cotovelos, joelhos)
  function paramGuia(guias, ux, uy) {
    var best = 1e9, tp = 0, tot = 0, acum = 0, i;
    for (i = 1; i < guias.length; i++) tot += Math.hypot(guias[i][0] - guias[i - 1][0], guias[i][1] - guias[i - 1][1]);
    for (i = 1; i < guias.length; i++) { var ax = guias[i - 1][0], ay = guias[i - 1][1], dx = guias[i][0] - ax, dy = guias[i][1] - ay, l2 = dx * dx + dy * dy || 1, t = clamp01(((ux - ax) * dx + (uy - ay) * dy) / l2), qx = ax + dx * t - ux, qy = ay + dy * t - uy, dd = qx * qx + qy * qy; if (dd < best) { best = dd; tp = (acum + t * Math.sqrt(l2)) / (tot || 1); } acum += Math.sqrt(l2); }
    return tp;
  }
  function dirRosto(a, ux, uy) {
    var hw = a.larg / 2, hh = a.alt / 2, u = (ux - a.cx) / hw, v = (uy - a.cy) / hh, r = Math.sqrt(u * u + v * v);
    var wf = sstep(-0.05, -0.5, v), wj = sstep(0.3, 0.75, r) * (v > 0 ? 1 : 0.35), wc = (1 - wf) * (1 - wj) * sstep(0.12, 0.35, Math.abs(u)) + 0.001;
    var tf = 0.5 * u, tc = 0.34 * (u < 0 ? -1 : 1), tj = Math.atan2(hh * u, -hw * v);
    var A = wf * Math.cos(2 * tf) + wc * Math.cos(2 * tc) + wj * Math.cos(2 * tj), B = wf * Math.sin(2 * tf) + wc * Math.sin(2 * tc) + wj * Math.sin(2 * tj), n = wf + wc + wj;
    return [0.5 * Math.atan2(B, A), Math.min(1, Math.sqrt(A * A + B * B) / n)];
  }
  // ---- campo de direção do pincel (tensor de orientação cos2θ, sin2θ) ----
  // Direção por modo: guia (fluxoF/guias), fibra, dobra, contorno (isolinhas da altura), curvatura (eixo de menor curvatura).
  // Média por convolução normalizada dentro da peça + condição de contorno vinda de peças da mesma região.
  function campoPeca(pt, M, NXl, NYl, rw, rh, rx0, ry0, W, S, spec, FXg, FYg, REG, regId) {
    var RN = rw * rh, modo = pt.fluxoModo || MODO[pt.mat] || 'contorno'; if (pt.fluxoF) modo = 'guia'; else if (pt.guias) modo = 'guias'; else if (pt.dobras && pt.mat === 'tecido') modo = 'dobra'; else if (modo === 'anatomico' && !guias && !pt.anatomia) modo = 'contorno'; else if (!pt.fluxoModo && pt.mat !== 'madeira' && pt.fluxo !== undefined && pt.fluxo !== null && pt.mat === 'cabelo') modo = 'fibra';
    if (modo === 'guia' && !pt.fluxoF) modo = (pt.fluxo !== undefined && pt.fluxo !== null) ? 'fibra' : 'contorno'; if (modo === 'fibra' && (pt.fluxo === undefined || pt.fluxo === null)) modo = 'contorno';
    var guias = pt.guias || (pt.forma && pt.forma.guia), q, x, y, t0, c0;
    // peças que não pintam e cujo material ignora o ângulo local: sem campo (economiza tempo)
    if (pt.pinta === false && pt.mat !== 'tecido' && pt.mat !== 'madeira' && pt.mat !== 'cabelo' && pt.mat !== 'couro') { if (ZEROS.length < RN) ZEROS = new Float32Array(RN * 2); return { th: ZEROS, co: ZEROS }; }
    var A = new Float32Array(RN), Bf = new Float32Array(RN), Wt = new Float32Array(RN), th = new Float32Array(RN), co = new Float32Array(RN);
    if (modo === 'facetas' && pt.normal) modo = guias ? 'guias' : 'contorno';
    if (modo === 'facetas') { if (ZEROS.length < RN) ZEROS = new Float32Array(RN * 2); return { th: ZEROS, co: ZEROS }; }
    var grosso = modo === 'guia' || modo === 'guias', passo = grosso ? 3 : 1, ult = 0;
    for (y = 1; y < rh - 1; y++) for (x = 1; x < rw - 1; x++) {
      q = y * rw + x; if (M[q] < 0.5) continue;
      if (grosso && ((x % passo) || (y % passo))) { var qb = (y - y % passo) * rw + (x - x % passo); if (M[qb] >= 0.5 && (A[qb] || Bf[qb])) { A[q] = A[qb]; Bf[q] = Bf[qb]; Wt[q] = 1; continue; } }
      var ux = (x + rx0) / S - spec.ox, uy = (y + ry0) / S - spec.oy;
      switch (modo) {
        case 'guia': t0 = pt.fluxoF(ux, uy); c0 = 1; break;
        case 'guias': { var best = 1e9; t0 = 0; for (var i = 1; i < guias.length; i++) { var ax = guias[i - 1][0], ay = guias[i - 1][1], bx = guias[i][0], by = guias[i][1], dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1, tt = clamp01(((ux - ax) * dx + (uy - ay) * dy) / l2), qx = ax + dx * tt - ux, qy = ay + dy * tt - uy, dd = qx * qx + qy * qy; if (dd < best) { best = dd; t0 = Math.atan2(dy, dx); } } c0 = 1; break; }
        case 'fibra': t0 = pt.fluxo || 0; c0 = 1; break;
        case 'dobra': t0 = pt.dobras.ang + 1.5708; c0 = 0.9; break;
        case 'anatomico': {
          var nmA = Math.sqrt(NXl[q] * NXl[q] + NYl[q] * NYl[q]), tc2 = Math.atan2(NXl[q], -NYl[q]), cc2 = clamp01(nmA * 3.2), dk = dirCurv(NXl, NYl, q, rw), tg = 0, cg = 0;
          if (pt.anatomia && pt.anatomia.tipo === 'rosto') { var rg = dirRosto(pt.anatomia, ux, uy); tg = rg[0]; cg = rg[1] * 0.85; } else if (guias) { tg = dirMembro(guias, ux, uy); cg = 0.85; }
          var aA = cg * Math.cos(2 * tg) + 0.35 * dk[1] * Math.cos(2 * dk[0]) + 0.35 * cc2 * Math.cos(2 * tc2), bA = cg * Math.sin(2 * tg) + 0.35 * dk[1] * Math.sin(2 * dk[0]) + 0.35 * cc2 * Math.sin(2 * tc2), sw = cg + 0.35 * dk[1] + 0.35 * cc2 + 1e-4;
          t0 = 0.5 * Math.atan2(bA, aA); c0 = Math.min(1, Math.sqrt(aA * aA + bA * bA) / sw) * Math.min(1, 0.5 + sw); break;
        }
        case 'curvatura': {
          var dnx = (NXl[q + 1] - NXl[q - 1]) * 0.5, dny = (NYl[q + 1] - NYl[q - 1]) * 0.5, enx = (NXl[q + rw] - NXl[q - rw]) * 0.5, eny = (NYl[q + rw] - NYl[q - rw]) * 0.5;
          var j11 = dnx * dnx + dny * dny, j22 = enx * enx + eny * eny, j12 = dnx * enx + dny * eny, tr = j11 + j22, df = Math.sqrt((j11 - j22) * (j11 - j22) + 4 * j12 * j12);
          t0 = 0.5 * Math.atan2(2 * j12, j11 - j22) + 1.5708; c0 = clamp01(df / (tr + 1e-4)) * clamp01(tr * 60); break;
        }
        default: { var nm = Math.sqrt(NXl[q] * NXl[q] + NYl[q] * NYl[q]); t0 = Math.atan2(NXl[q], -NYl[q]); c0 = clamp01(nm * 3.2); }
      }
      A[q] = Math.cos(2 * t0) * c0; Bf[q] = Math.sin(2 * t0) * c0; Wt[q] = 1;
    }
    if (regId) for (y = 0; y < rh; y++) for (x = 0; x < rw; x++) { q = y * rw + x; if (M[q] >= 0.5) continue; var g = (y + ry0) * W + x + rx0; if (REG[g] === regId) { A[q] = FXg[g]; Bf[q] = FYg[g]; Wt[q] = 1; } }
    var precisa = modo === 'contorno' || modo === 'curvatura' || regId, rr = Math.max(2, Math.round(S * 1.3));
    if (precisa) { blurR(A, rw, rh, rr, 1, true); blurR(Bf, rw, rh, rr, 1, true); blurR(Wt, rw, rh, rr, 1, true); }
    var fb = pt.eixo === undefined ? 0.6 : pt.eixo;
    for (q = 0; q < RN; q++) { var w = Wt[q]; if (w > 0.02) { var a = A[q] / w, b = Bf[q] / w, m = Math.sqrt(a * a + b * b); if (m > 0.08) { th[q] = 0.5 * Math.atan2(b, a); co[q] = Math.min(1, m); continue; } } th[q] = fb; co[q] = 0.12; }
    return { th: th, co: co };
  }

  // facetas de cristal: eixo dominante de cada faceta (PCA dos pixels) -> campo de direção; devolve a lista de facetas
  function campoFacetas(C) {
    var ID = C.ID, FAC = C.FAC, W = C.W, partes = C.partes, N = ID.length, st = {}, i, k;
    for (i = 0; i < N; i++) { var id = ID[i]; if (!id || partes[id - 1].mat !== 'cristal' || !FAC[i] || partes[id - 1].normal) continue; k = id * 64 + FAC[i]; var o = st[k]; if (!o) o = st[k] = { p: id - 1, fac: FAC[i], n: 0, sx: 0, sy: 0, sxx: 0, syy: 0, sxy: 0, sd: 0 }; var x = i % W, y = (i / W) | 0; o.n++; o.sx += x; o.sy += y; o.sxx += x * x; o.syy += y * y; o.sxy += x * y; o.sd += C.DL[i]; }
    var lista = [];
    for (k in st) { var f = st[k], mx = f.sx / f.n, my = f.sy / f.n, vx = f.sxx / f.n - mx * mx, vy = f.syy / f.n - my * my, cxy = f.sxy / f.n - mx * my, tr = vx + vy, df = Math.sqrt((vx - vy) * (vx - vy) + 4 * cxy * cxy); f.cx = mx; f.cy = my; f.dl = f.sd / f.n; f.th = f.n < 14 ? 1.5708 : 0.5 * Math.atan2(2 * cxy, vx - vy); f.co = f.n < 14 ? 0.5 : Math.min(1, 0.55 + 0.45 * df / (tr + 1e-4)); f.ext = Math.sqrt(Math.max(vx, vy)) * 3.4; lista.push(f); }
    for (i = 0; i < N; i++) { var id2 = ID[i]; if (!id2 || partes[id2 - 1].mat !== 'cristal' || !FAC[i] || partes[id2 - 1].normal) continue; var ff = st[id2 * 64 + FAC[i]]; C.FX[i] = Math.cos(2 * ff.th) * ff.co; C.FY[i] = Math.sin(2 * ff.th) * ff.co; }
    return lista;
  }

  // métricas do campo de direção por material: coerência média e fração de pixels que caíram no eixo-padrão (coerência baixa)
  function metricas(C) {
    var m = {}, ID = C.ID, FX = C.FX, FY = C.FY, N = ID.length;
    for (var i = 0; i < N; i++) { var id = ID[i]; if (!id || C.partes[id - 1].pinta === false) continue; var mat = C.partes[id - 1].mat, o = m[mat] || (m[mat] = { n: 0, co: 0, baixa: 0 }), c = Math.sqrt(FX[i] * FX[i] + FY[i] * FY[i]); o.n++; o.co += c; if (c < 0.15) o.baixa++; }
    for (var k in m) { m[k].co = +(m[k].co / m[k].n).toFixed(2); m[k].baixa = +(m[k].baixa / m[k].n).toFixed(3); }
    return m;
  }

  // ---- renderização principal ----
  // spec: { w, h, ox, oy, partes:[{mat,cor,forma,vol,blur,eixo,fluxo,dobras,sombra,pinta,linha,desgaste,textura,variacao}], decalques:fn(ctx,S) }
  // Renderiza com supersampling (S px/unidade) e reduz 2x com filtro de área: o canvas final tem escala S/2 px/unidade.
  function renderizar(spec, opc) {
    var est = mesclar(ESTILO, spec.estilo || {}), S, qn = 'padrao', ss = 2;
    if (typeof opc === 'number') S = opc; else { opc = opc || {}; if (opc.estilo) est = mesclar(est, opc.estilo); if (opc.qualidade) est.render.qualidade = opc.qualidade; qn = est.render.qualidade; ss = est.render.supersampling; S = (QUAL[qn] || QUAL.padrao).escala * ss; }
    OPC = { est: est, qual: QUAL[qn] || QUAL.padrao, ti: est.textura.ativa ? est.textura.intensidade / 0.25 : 0 };
    var W = 2 * Math.round(spec.w * S / 2), Hh = 2 * Math.round(spec.h * S / 2), N = W * Hh, partes = spec.partes;
    var R = new Float32Array(N), G = new Float32Array(N), B = new Float32Array(N), A = new Float32Array(N), ID = new Uint8Array(N), DL = new Float32Array(N), NX = new Float32Array(N), NY = new Float32Array(N), FX = new Float32Array(N), FY = new Float32Array(N), REG = new Uint8Array(N), FAC = new Uint8Array(N), ZD = new Float32Array(N), CVB = new Float32Array(N), DP = new Float32Array(N), CS = new Float32Array(N), regs = {}, nreg = 0;
    var sc = document.createElement('canvas'); sc.width = W; sc.height = Hh; var sx = sc.getContext('2d', { willReadFrequently: true });
    var out = [0, 0, 0, 0], T0 = performance.now(), TT = spec.tempos = {};
    // passe 1: máscaras de todas as peças + mapa de oclusão (só sombreamos pixels que ficam visíveis)
    var ocultos = 0, sujo = null, masks = [], TOP = new Uint8Array(N), ZG = new Float32Array(N), ZR = new Float32Array(N);
    for (var pi = 0; pi < partes.length; pi++) {
      var pt = partes[pi]; pt.sem = pt.sem || (pi * 13 + (spec.seed || 1));
      sx.setTransform(1, 0, 0, 1, 0, 0); if (sujo) sx.clearRect(sujo[0], sujo[1], sujo[2], sujo[3]); else sx.clearRect(0, 0, W, Hh); sx.setTransform(S, 0, 0, S, spec.ox * S, spec.oy * S); sx.fillStyle = '#fff'; sx.strokeStyle = '#fff';
      pt.forma(sx);
      var gx0 = 0, gy0 = 0, gw = W, gh = Hh;
      if (pt.caixa) { gx0 = Math.max(0, Math.floor((pt.caixa[0] + spec.ox) * S) - 4); gy0 = Math.max(0, Math.floor((pt.caixa[1] + spec.oy) * S) - 4); gw = Math.min(W, Math.ceil((pt.caixa[2] + spec.ox) * S) + 4) - gx0; gh = Math.min(Hh, Math.ceil((pt.caixa[3] + spec.oy) * S) + 4) - gy0; if (gw < 1 || gh < 1) { masks.push(null); continue; } }
      sujo = pt.caixa ? [gx0, gy0, gw, gh] : null; var im = sx.getImageData(gx0, gy0, gw, gh).data, x0 = W, x1 = 0, y0 = Hh, y1 = 0, area = 0, i, x, y;
      for (y = 0; y < gh; y += 2) for (x = 0, i = y * gw; x < gw; x += 2, i += 2) { if (im[i * 4 + 3] > 0) { area++; if (x + gx0 < x0) x0 = x + gx0; if (x + gx0 > x1) x1 = x + gx0; if (y + gy0 < y0) y0 = y + gy0; if (y + gy0 > y1) y1 = y + gy0; } }
      if (area < 1) { masks.push(null); continue; }
      x0 = Math.max(0, x0 - 2); y0 = Math.max(0, y0 - 2); x1 = Math.min(W - 1, x1 + 2); y1 = Math.min(Hh - 1, y1 + 2);
      var rad = Math.min(x1 - x0, y1 - y0) / 2 + 1, off = Math.max(1.5, rad * 0.2), blr = Math.max(2, rad * (pt.blur || 0.4)), pad = Math.ceil(Math.max(blr * 1.5, off * 1.6 + rad * 0.45)) + 3;
      var rx0 = Math.max(0, x0 - pad), ry0 = Math.max(0, y0 - pad), rx1 = Math.min(W - 1, x1 + pad), ry1 = Math.min(Hh - 1, y1 + pad), rw = rx1 - rx0 + 1, rh = ry1 - ry0 + 1, RN = rw * rh;
      var M = new Float32Array(RN);
      for (y = 0; y < rh; y++) { var iy = y + ry0 - gy0; if (iy < 0 || iy >= gh) continue; for (x = 0; x < rw; x++) { var ix = x + rx0 - gx0; if (ix < 0 || ix >= gw) continue; var av = im[(iy * gw + ix) * 4 + 3]; if (av) { M[y * rw + x] = av / 255; if (av > 247 && !pt.soloAltura && !(pt.alfa < 1)) TOP[(y + ry0) * W + x + rx0] = pi + 1; } } }
      var sm = pt.forma && pt.forma.subMap, sub = null, alt = null;
      if (sm) { sub = new Uint8Array(RN); alt = new Float32Array(RN); for (y = 0; y < rh; y++) { var sy = y + ry0 - sm.y0; if (sy < 0 || sy >= sm.h) continue; for (x = 0; x < rw; x++) { var sxx = x + rx0 - sm.x0; if (sxx < 0 || sxx >= sm.w) continue; sub[y * rw + x] = sm.idx[sy * sm.w + sxx]; alt[y * rw + x] = sm.alt[sy * sm.w + sxx]; } } }
      masks.push({ M: M, sub: sub, alt: alt, rx0: rx0, ry0: ry0, rw: rw, rh: rh, rad: rad, off: off, blr: blr, bx0: x0, by0: y0, bx1: x1, by1: y1 });
    }
    TT.mascaras = performance.now() - T0; T0 = performance.now();
    for (pi = 0; pi < partes.length; pi++) {
      var mk = masks[pi]; if (!mk) continue; pt = partes[pi];
      if (pt.mat === 'liso') { // peça plana: cor direta, sem cálculo de altura
        var Ml = mk.M, lal = hex(pt.cor), lrx = mk.rx0, lry = mk.ry0, lrw = mk.rw, lrh = mk.rh;
        for (var yl = 0; yl < lrh; yl++) for (var xl = 0; xl < lrw; xl++) { var al2 = Ml[yl * lrw + xl]; if (al2 <= 0.01) continue; var gl = (yl + lry) * W + xl + lrx; if (TOP[gl] > pi + 1) continue; R[gl] = lal[0] * al2 + R[gl] * (1 - al2); G[gl] = lal[1] * al2 + G[gl] * (1 - al2); B[gl] = lal[2] * al2 + B[gl] * (1 - al2); DL[gl] = 0.6 * al2 + DL[gl] * (1 - al2); A[gl] = al2 + A[gl] * (1 - al2); if (al2 > 0.5) { ID[gl] = pi + 1; DP[gl] = pt.prof !== undefined ? pt.prof : pi; CS[gl] *= 1 - al2; } }
        continue;
      }
      var M = mk.M, rx0 = mk.rx0, ry0 = mk.ry0, rw = mk.rw, rh = mk.rh, RN = rw * rh, rad = mk.rad, off = mk.off, blr = mk.blr, x, y, i;
      // sombra de contato SEPARADA do sombreamento: buffer CS aplicado no fim. Dois componentes: contato apertado (peças a poucas camadas de distância,
      // medido na profundidade 2D DP) e sombra projetada larga (peças afastadas). Pixels depois cobertos por peça opaca perdem a sombra (superfície oculta).
      var prof = pt.prof !== undefined ? pt.prof : pi, alfa = pt.alfa === undefined ? 1 : pt.alfa;
      if (pt.sombra !== false && pi > 0 && OPC.est.luz.sombraContato && alfa >= 0.9) {
        var SH = new Float32Array(RN), SHt = new Float32Array(RN), ko = off * 1.3, kt = off * 0.4;
        for (y = 0; y < rh; y++) for (x = 0; x < rw; x++) { var m0 = M[y * rw + x]; if (m0 > 0) { var tx = Math.round(x - LX * ko), ty = Math.round(y - LY * ko), t2x = Math.round(x - LX * kt), t2y = Math.round(y - LY * kt); if (tx >= 0 && tx < rw && ty >= 0 && ty < rh && SH[ty * rw + tx] < m0) SH[ty * rw + tx] = m0; if (t2x >= 0 && t2x < rw && t2y >= 0 && t2y < rh && SHt[t2y * rw + t2x] < m0) SHt[t2y * rw + t2x] = m0; } }
        blurR(SH, rw, rh, Math.max(1.5, rad * 0.14), rad < 9 ? 1 : 2); blur(SHt, rw, rh, Math.max(1, Math.min(2.5, rad * 0.04)), 1);
        var ks = pt.sombraForca === undefined ? 0.55 : pt.sombraForca;
        for (y = 0; y < rh; y++) for (x = 0; x < rw; x++) { var gi = (y + ry0) * W + x + rx0; if (A[gi] <= 0) continue; var sv = SH[y * rw + x], stt = SHt[y * rw + x]; if (sv < 0.02 && stt < 0.02) continue; var gp = Math.max(0, prof - DP[gi]), wc = Math.exp(-gp * 0.35), val = ks * (0.95 * wc * stt + (1 - 0.5 * wc) * 0.62 * sv) * A[gi] * (1 - M[y * rw + x]); if (val > CS[gi]) CS[gi] = Math.min(0.9, val); }
      }
      // altura em duas escalas: cúpula suave (volume) + chanfro curto (borda definida, sem borrão)
      var Zb = Float32Array.from(M); if (!mk.alt) blurR(Zb, rw, rh, blr, rad < 9 ? 1 : 2);
      var Zk = Float32Array.from(M); blur(Zk, rw, rh, Math.max(1, Math.round(S * 0.55)), 1);
      // metal plano: placa com platô e chanfro (em vez de cúpula). Auto: metal fino (vol<=0,6) salvo plano:false; explícito: plano:{bisel,inclina,horizonte,brilho}
      var plano = pt.plano !== undefined ? pt.plano : (pt.mat === 'metal' && pt.vol !== undefined && pt.vol <= 0.6), PLTa = null;
      if (plano) { pt._pl = plano === true ? {} : plano; pt._cx = (mk.bx0 + mk.bx1) / 2; pt._cy = (mk.by0 + mk.by1) / 2; pt._ext = Math.max(mk.bx1 - mk.bx0, mk.by1 - mk.by0) / 2 || 1; } else pt._pl = null;
      var vol = (pt.vol === undefined ? 1 : pt.vol) * rad * 0.95, hb = (pt.soloAltura || pt.relevo) ? 0 : Math.min(vol * 0.45, 2.4 * S) * (pt.chanfro === undefined ? 1 : pt.chanfro), hmax = 0, q;
      for (q = 0; q < RN; q++) if (Zb[q] > hmax) hmax = Zb[q];
      var Z = new Float32Array(RN), dob = pt.dobras, cd = dob ? Math.cos(dob.ang) : 0, sd = dob ? Math.sin(dob.ang) : 0;
      for (q = 0; q < RN; q++) {
        var tz = Math.max(0, Zb[q] / (hmax || 1)), zb = (pt.soloAltura || pt.relevo) ? (function (t) { t = t < 0.5 ? 0 : (t - 0.5) * 2; return t * t * (3 - 2 * t); })(tz) : Math.sqrt(tz), zk = Math.min(1, Zk[q] / 0.75), zv = (mk.alt ? mk.alt[q] : vol * 0.95 * zb) + hb * zk * zk * (3 - 2 * zk);
        var dobq = dob; if (mk.sub && pt.sub) { var sbq = pt.sub[mk.sub[q] - 1]; if (sbq && sbq.dobras) dobq = sbq.dobras; }
        if (dobq && M[q] > 0) { // dobras de tecido: sulcos em V ao longo de uma direção, modulados por ruído e pelo volume
          var gxq = (q % rw) + rx0, gyq = ((q / rw) | 0) + ry0, ph = (gxq * Math.cos(dobq.ang) + gyq * Math.sin(dobq.ang)) / S * dobq.freq + (tn(gxq / S * 0.07, gyq / S * 0.07 + pt.sem) - 0.5) * 5;
          var sn = Math.sin(ph), ridge = 0.5 - 0.5 * sn * sn * sn, md = dobq.amp * S * (0.2 + 0.8 * zb) * 0.8; zv += (ridge - 0.5) * md;
        }
        Z[q] = zv;
      }
      if (pt.massas) aplicarMassas(pt.massas, Z, M, rw, rh, rx0, ry0, S, spec);
      if (plano) {
        var pl = pt._pl, bw = (pl.bisel || 1.3) * S, hbP = bw * 0.85, tx = pl.inclina ? pl.inclina[0] : 0.05, ty = pl.inclina ? pl.inclina[1] : 0.04, ZkP = Float32Array.from(M); blur(ZkP, rw, rh, Math.max(1, bw * 0.6), 1); PLTa = new Float32Array(RN);
        for (q = 0; q < RN; q++) { if (M[q] <= 0) continue; var tp = clamp01((ZkP[q] - 0.5) * 2); tp = tp * tp * (3 - 2 * tp); PLTa[q] = tp; Z[q] = (pl.rebaixo ? -hbP : hbP) * tp + tx * ((q % rw) + rx0 - pt._cx) * 0.5 + ty * (((q / rw) | 0) + ry0 - pt._cy) * 0.5; }
      }
      // peça só de altura (relevo de rosto/mão): soma ao mapa global e NÃO pinta; a peça-base (usaRelevo) é sombreada depois com esse relevo
      if (pt.soloAltura) { for (q = 0; q < RN; q++) { var ma = M[q]; if (ma > 0) ZG[(((q / rw) | 0) + ry0) * W + (q % rw) + rx0] += Z[q] * ma; } continue; }
      if (pt.usaRelevo) { for (q = 0; q < RN; q++) { var gz = (((q / rw) | 0) + ry0) * W + (q % rw) + rx0; if (M[q] > 0) { Z[q] += ZR[gz]; ZR[gz] = 0; } } }
      // altura global: peças "relevo" somam ao que já existe (olhos, nariz, lábios, nós dos dedos); as demais substituem
      for (q = 0; q < RN; q++) { var mq = M[q]; if (mq > 0) { var gq = ((q / rw) | 0) + ry0, gq2 = gq * W + (q % rw) + rx0; if (pt.relevo) ZG[gq2] += Z[q] * mq; else ZG[gq2] = Z[q] * mq + ZG[gq2] * (1 - mq); } }
      if (pt.relevo) { for (y = 0; y < rh; y++) for (x = 0; x < rw; x++) Z[y * rw + x] = ZG[(y + ry0) * W + x + rx0]; }
      var al = hex(pt.cor), GEO = null, guiasPele = null;
      if (pt.mat === 'pele' && !pt.normal) { // cavidade/convexidade em ESCALA ANATÔMICA (diferença entre a altura e sua versão suavizada): órbitas/lados do nariz/sob o lábio = côncavo; testa/maçãs/ponta do nariz = convexo
        var gsu = pt.geoSuave, Zs = Float32Array.from(Z); blurR(Zs, rw, rh, Math.max(3, S * (gsu && gsu.raio || 1.6)), 1, true); GEO = new Float32Array(RN); for (q = 0; q < RN; q++) { var gv = (Zs[q] - Z[q]) / (S * 1.0); if (gsu) { gv /= gsu.escala || 1.8; gv = gv / (1 + Math.abs(gv)) * 1.7; } GEO[q] = gv < -1 ? -1 : gv > 1 ? 1 : gv; }
        guiasPele = pt.guias || (pt.forma && pt.forma.guia) || null;
      }
      // normais da peça + campo de direção contínuo (compartilhado por região)
      var NXl = new Float32Array(RN), NYl = new Float32Array(RN), CAV = new Float32Array(RN), yp, xp, ip;
      for (yp = 1; yp < rh - 1; yp++) for (xp = 1; xp < rw - 1; xp++) {
        ip = yp * rw + xp; if (M[ip] <= 0.01) continue;
        var gx = (Z[ip + 1] - Z[ip - 1]) * 0.5, gy = (Z[ip + rw] - Z[ip - rw]) * 0.5, ql = Math.sqrt(gx * gx + gy * gy + 1);
        NXl[ip] = -gx / ql; NYl[ip] = -gy / ql; CAV[ip] = -(Z[ip + 1] + Z[ip - 1] + Z[ip + rw] + Z[ip - rw] - 4 * Z[ip]) * 0.9 / (S * 0.8);
      }
      var regId = 0; if (pt.regiao) { if (!regs[pt.regiao]) regs[pt.regiao] = ++nreg; regId = regs[pt.regiao]; }
      var cam = campoPeca(pt, M, NXl, NYl, rw, rh, rx0, ry0, W, S, spec, FX, FY, REG, regId);
      for (yp = 1; yp < rh - 1; yp++) for (xp = 1; xp < rw - 1; xp++) {
        ip = yp * rw + xp; var a2 = M[ip] * alfa; if (a2 <= 0.01) continue;
        if (TOP[(yp + ry0) * W + xp + rx0] > pi + 1) { ocultos++; continue; }
        var nxx = NXl[ip], nyy = NYl[ip], nzz = Math.sqrt(Math.max(0.0001, 1 - nxx * nxx - nyy * nyy)); PLT = PLTa ? PLTa[ip] : 0; GEOC = GEO ? GEO[ip] : null; ANAT_T = guiasPele ? paramGuia(guiasPele, (xp + rx0) / S - spec.ox, (yp + ry0) / S - spec.oy) : -1;
        if (pt.normal) { nxx = pt.normal[0]; nyy = pt.normal[1]; nzz = pt.normal[2]; }
        var gxp = xp + rx0, gyp = yp + ry0, gi2 = gyp * W + gxp, cor = al, sbp = (mk.sub && pt.sub) ? pt.sub[mk.sub[ip] - 1] : null; if (sbp && sbp.cor) cor = sbp.corRGB || (sbp.corRGB = hex(sbp.cor)); var txf = (sbp && sbp.textura) || pt.textura; if (txf) cor = txf(gxp / S - spec.ox, gyp / S - spec.oy, cor);
        sombrear(pt.mat, nxx, nyy, nzz, cor, gxp, gyp, S, pt, Z[ip] / (vol || 1), pt.normal ? 0 : CAV[ip], cam.th[ip], out);
        R[gi2] = out[0] * a2 + R[gi2] * (1 - a2); G[gi2] = out[1] * a2 + G[gi2] * (1 - a2); B[gi2] = out[2] * a2 + B[gi2] * (1 - a2); DL[gi2] = out[3] * a2 + DL[gi2] * (1 - a2);
        A[gi2] = a2 + A[gi2] * (1 - a2);
        if (a2 > 0.5) { DP[gi2] = prof; CS[gi2] *= 1 - a2;  ID[gi2] = pi + 1; NX[gi2] = nxx; NY[gi2] = nyy; FX[gi2] = Math.cos(2 * cam.th[ip]) * cam.co[ip]; FY[gi2] = Math.sin(2 * cam.th[ip]) * cam.co[ip]; REG[gi2] = regId; FAC[gi2] = FACID; ZD[gi2] = Z[ip]; CVB[gi2] = CAV[ip]; }
      }
    }
    TT.partes = performance.now() - T0; T0 = performance.now();
    var cv = document.createElement('canvas'); cv.width = W; cv.height = Hh; var cx = cv.getContext('2d', { willReadFrequently: true });
    var img = cx.createImageData(W, Hh), D = img.data;
    for (var n = 0; n < N; n++) { D[n * 4] = cl(R[n] * 255, 0, 255); D[n * 4 + 1] = cl(G[n] * 255, 0, 255); D[n * 4 + 2] = cl(B[n] * 255, 0, 255); D[n * 4 + 3] = A[n] * 255; }
    cx.putImageData(img, 0, 0);
    var FCL = campoFacetas({ partes: partes, ID: ID, FAC: FAC, DL: DL, FX: FX, FY: FY, W: W, H: Hh });
    var C = { CS: CS, DP: DP, FCL: FCL, FAC: FAC, ZD: ZD, CVB: CVB, NX: NX, NY: NY, FX: FX, FY: FY, cx: cx, spec: spec, partes: partes, ID: ID, R: R, G: G, B: B, DL: DL, NX: NX, NY: NY, W: W, H: Hh, S: S };
    spec.metricas = metricas(C);
    pinceladas(C); realces(C); TT.pinceladas = performance.now() - T0; T0 = performance.now();
    desgaste(C); TT.desgaste = performance.now() - T0; T0 = performance.now();
    spec.profundidade = { contatoPx: aplicarContato(C), camadas: partes.length, ocultosPulados: ocultos }; TT.contato = performance.now() - T0; T0 = performance.now();
    if (spec.decalques) { cx.save(); cx.setTransform(S, 0, 0, S, spec.ox * S, spec.oy * S); spec.decalques(cx, S); cx.restore(); }
    acabamento(C); TT.acabamento = performance.now() - T0; T0 = performance.now();
    var fin = ss >= 2 ? reduzir2(cx, W, Hh) : cv; fin.escala = S / (ss >= 2 ? 2 : 1); TT.reducao = performance.now() - T0; return fin;
  }

  // ---- redução 2x com filtro de área (alfa pré-multiplicado): mantém contornos limpos sem borrar ----
  function reduzir2(cx, W, Hh) {
    var src = cx.getImageData(0, 0, W, Hh).data, w2 = W >> 1, h2 = Hh >> 1, cv = document.createElement('canvas'); cv.width = w2; cv.height = h2;
    var c2 = cv.getContext('2d'), im = c2.createImageData(w2, h2), d = im.data;
    for (var y = 0; y < h2; y++) for (var x = 0; x < w2; x++) {
      var r = 0, g = 0, b = 0, a = 0;
      for (var k = 0; k < 4; k++) { var i = ((y * 2 + (k >> 1)) * W + x * 2 + (k & 1)) * 4, al = src[i + 3]; r += src[i] * al; g += src[i + 1] * al; b += src[i + 2] * al; a += al; }
      var o = (y * w2 + x) * 4; if (a > 0) { d[o] = r / a; d[o + 1] = g / a; d[o + 2] = b / a; d[o + 3] = a / 4; }
    }
    c2.putImageData(im, 0, 0); return cv;
  }

  // ---- pinceladas: traços que SEGUEM o campo de direção da superfície (poligonais curvas), reforçando forma e luz ----
  var PINC = { // espaçamento da grade, comprimento, largura, alfa, passos (valores a S=3)
    tecido: [6.4, 22, 5.4, 0.24], pele: [8, 18, 7, 0.2], couro: [5.2, 12, 3.2, 0.36], metal: [7.5, 28, 1.7, 0.45], madeira: [5.6, 26, 2.5, 0.38],
    pedra: [6, 10, 4, 0.3], cristal: [8.5, 15, 1.9, 0.34], cabelo: [3.4, 28, 1.8, 0.42], agua: [9.5, 17, 2.8, 0.22]
  };
  function tracar(C, p, x, y, len, passo, d0, coMin, op) {
    var fac0 = C.partes[p].mat === 'cristal' ? C.FAC[Math.round(y) * C.W + Math.round(x)] : -1, FAC = C.FAC, W = C.W, Hh = C.H, ID = C.ID, DL = C.DL, FX = C.FX, FY = C.FY, pts = [[x, y]], dir, sinal, cx0, cy0, ang, ult = null, tolDL = op && op.dlTol || 0.3, jt = op && op.jit || 0, zn = op && op.zona, z0 = zn ? zn(x / C.S - C.spec.ox, y / C.S - C.spec.oy) : 0;
    for (dir = -1; dir <= 1; dir += 2) {
      cx0 = x; cy0 = y; ult = null; var lado = [];
      for (var k = 0; k < len / passo; k++) {
        var ix = Math.round(cx0), iy = Math.round(cy0); if (ix < 1 || iy < 1 || ix >= W - 1 || iy >= Hh - 1) break; var ii = iy * W + ix;
        if (ID[ii] !== p + 1 || Math.abs(DL[ii] - d0) > tolDL || (fac0 >= 0 && FAC[ii] !== fac0)) break;
        if (zn && zn(cx0 / C.S - C.spec.ox, cy0 / C.S - C.spec.oy) !== z0) break; // o traço não atravessa regiões anatômicas diferentes
        var fx = FX[ii], fy = FY[ii], m = Math.sqrt(fx * fx + fy * fy); if (m < coMin) break;
        ang = 0.5 * Math.atan2(fy, fx) + jt; var ux = Math.cos(ang), uy = Math.sin(ang);
        if (ult) { if (ux * ult[0] + uy * ult[1] < 0) { ux = -ux; uy = -uy; } } else { ux *= dir; uy *= dir; }
        ult = [ux, uy]; cx0 += ux * passo; cy0 += uy * passo; lado.push([cx0, cy0]);
      }
      if (dir < 0) { lado.reverse(); pts = lado.concat(pts); } else pts = pts.concat(lado);
    }
    return pts;
  }
  // traço em pedaços de 2 segmentos; a cor de cada pedaço é amostrada ali mesmo (não borra padrões como o xadrez)
  function riscar(C, pts, w, alfa, tom, alvo, suave) {
    var cx = C.cx, W = C.W, R = C.R, G = C.G, B = C.B, n = pts.length;
    for (var i = 0; i + 1 < n; i += 2) {
      var j = Math.min(n - 1, i + 2), m = pts[Math.min(n - 1, i + 1)], ii = Math.round(m[1]) * W + Math.round(m[0]), r, g, b;
      if (alvo) { r = R[ii] + (alvo[0] - R[ii]) * tom; g = G[ii] + (alvo[1] - G[ii]) * tom; b = B[ii] + (alvo[2] - B[ii]) * tom; }
      else { var v = 1 + tom; r = R[ii] * v + (tom > 0 ? 0.02 : -0.01); g = G[ii] * v + (tom > 0 ? 0.014 : 0); b = B[ii] * v + (tom < 0 ? 0.025 : -0.01); if (C.partes[C.ID[ii] - 1] && C.partes[C.ID[ii] - 1].mat === 'pele') { var wv = Math.sin(i * 0.9 + pts[0][0] * 0.13); r += 0.018 * wv; g -= 0.01 * wv; } }
      cx.strokeStyle = 'rgba(' + ((r < 0 ? 0 : r > 1 ? 255 : r * 255) | 0) + ',' + ((g < 0 ? 0 : g > 1 ? 255 : g * 255) | 0) + ',' + ((b < 0 ? 0 : b > 1 ? 255 : b * 255) | 0) + ',' + alfa.toFixed(3) + ')';
      var t = i / Math.max(1, n - 1), aff = Math.sin(Math.min(1, Math.max(0, t)) * 3.1416) * 0.45 + 0.55; // afina nas pontas
      if (suave) { cx.lineWidth = w * aff * 1.9; cx.globalAlpha = 0.35; cx.beginPath(); cx.moveTo(pts[i][0], pts[i][1]); cx.quadraticCurveTo(m[0], m[1], pts[j][0], pts[j][1]); cx.stroke(); cx.globalAlpha = 1; }
      cx.lineWidth = w * aff; cx.beginPath(); cx.moveTo(pts[i][0], pts[i][1]); cx.quadraticCurveTo(m[0], m[1], pts[j][0], pts[j][1]); cx.stroke();
    }
  }
  function pinceladas(C) {
    var cx = C.cx, partes = C.partes, ID = C.ID, DL = C.DL, R = C.R, G = C.G, B = C.B, W = C.W, Hh = C.H, S = C.S, k = S / 3, est = OPC.est;
    if (!est.sombreamento.pincelDirecional || !est.textura.ativa) return;
    var rnd = rng((C.spec.seed || 1) * 977), bb = [], i;
    for (i = 0; i < partes.length; i++) bb.push([W, Hh, 0, 0]);
    for (i = 0; i < ID.length; i++) { var id = ID[i]; if (id) { var b = bb[id - 1], x = i % W, y = (i / W) | 0; if (x < b[0]) b[0] = x; if (y < b[1]) b[1] = y; if (x > b[2]) b[2] = x; if (y > b[3]) b[3] = y; } }
    var amp = OPC.ti, dens = OPC.qual.pinc;
    cx.save(); cx.lineCap = 'round'; cx.lineJoin = 'round'; cx.globalCompositeOperation = 'source-atop'; // pinta só sobre o que já existe: contorno limpo
    for (var p = 0; p < partes.length; p++) {
      var pt = partes[p], b2 = bb[p]; if (pt.pinta === false || b2[2] <= b2[0] || pt.mat === 'liso') continue;
      var cf = PINC[pt.mat] || PINC.couro, sp = cf[0] * k / Math.sqrt(dens * (pt.pincel || 1)), len = cf[1] * k, wd = cf[2] * k, alp = Math.min(0.7, cf[3] * amp);
      for (var gy = b2[1]; gy <= b2[3]; gy += sp) for (var gx = b2[0]; gx <= b2[2]; gx += sp) {
        var x0 = Math.round(gx + (rnd() - 0.5) * sp * 0.9), y0 = Math.round(gy + (rnd() - 0.5) * sp * 0.9); if (x0 < 1 || y0 < 1 || x0 >= W - 1 || y0 >= Hh - 1) continue;
        var ii = y0 * W + x0; if (ID[ii] !== p + 1 || C.CS[ii] > 0.14) continue; var d0 = DL[ii];
        var l = len * (0.6 + rnd() * 0.8), po = pt.pincelOpt, op = po ? { zona: po.zona, dlTol: po.dlTol, jit: (rnd() - 0.5) * (po.jit || 0) } : null; if (po && po.len) l *= po.len; var pts = tracar(C, p, x0, y0, l, Math.max(1.6, k * 2), d0, 0.14, op); if (pts.length < 4) continue;
        // o traço reforça a forma: clareia e esquenta no lado iluminado, escurece e esfria na sombra
        var tone = d0 > 0.6 ? 0.14 * (d0 - 0.6) / 0.4 : d0 < 0.4 ? -0.2 * (0.4 - d0) / 0.4 : (rnd() - 0.5) * 0.04;
        riscar(C, pts, wd * (0.75 + rnd() * 0.5), alp * (po && po.alfa || 1) * (0.75 + rnd() * 0.5), tone + (rnd() - 0.5) * 0.04, null);
      }
    }
    cx.restore();
  }
  // ---- realces pintados: toques de luz que seguem a superfície, só onde a forma recebe luz (por material) ----
  var REAL = { metal: [0.7, 5, 14, 1.4, 0.8], cristal: [0.66, 5, 11, 1.8, 0.85], cabelo: [0.8, 4, 18, 1.2, 0.3], pele: [0.88, 10, 8, 3, 0.22], tecido: [0.92, 11, 12, 3, 0.12], couro: [0.86, 7, 9, 2, 0.26], madeira: [0.86, 8, 14, 1.8, 0.24], agua: [0.8, 8, 12, 2, 0.4] };
  function realces(C) {
    var cx = C.cx, partes = C.partes, ID = C.ID, DL = C.DL, R = C.R, G = C.G, B = C.B, W = C.W, Hh = C.H, S = C.S, k = S / 3;
    if (!OPC.est.sombreamento.pictorico) return;
    var rnd = rng((C.spec.seed || 1) * 131 + 9), bb = [], i;
    for (i = 0; i < partes.length; i++) bb.push([W, Hh, 0, 0]);
    for (i = 0; i < ID.length; i++) { var id = ID[i]; if (id) { var b = bb[id - 1], x = i % W, y = (i / W) | 0; if (x < b[0]) b[0] = x; if (y < b[1]) b[1] = y; if (x > b[2]) b[2] = x; if (y > b[3]) b[3] = y; } }
    cx.save(); cx.lineCap = 'round'; cx.lineJoin = 'round'; cx.globalCompositeOperation = 'source-atop';
    for (var p = 0; p < partes.length; p++) {
      var pt = partes[p], rc = REAL[pt.mat], b2 = bb[p]; if (!rc || pt.pinta === false || pt.realce === false || b2[2] <= b2[0] || (pt.mat === 'cristal' && !pt.normal)) continue;
      var mate = pt.mat === 'tecido';
      var sp = rc[1] * k, len = rc[2] * k, wd = rc[3] * k, thr = pt.realceLimiar || rc[0];
      if (mate) { thr = 0.6; sp = 8 * k; len = 16 * k; wd = 6.5 * k; } // realce mate: faixas largas e suaves nas cristas das dobras, nunca um brilho agudo
      for (var gy = b2[1]; gy <= b2[3]; gy += sp) for (var gx = b2[0]; gx <= b2[2]; gx += sp) {
        var x0 = Math.round(gx + (rnd() - 0.5) * sp), y0 = Math.round(gy + (rnd() - 0.5) * sp); if (x0 < 1 || y0 < 1 || x0 >= W - 1 || y0 >= Hh - 1) continue;
        var ii = y0 * W + x0; if (ID[ii] !== p + 1 || DL[ii] < thr || C.CS[ii] > 0.1) continue;
        if (mate && (DL[ii] > 0.94 || C.CVB[ii] > -0.015)) continue;
        var po = pt.pincelOpt, op = po ? { zona: po.zona, dlTol: po.dlTol, jit: (rnd() - 0.5) * (po.jit || 0) } : null, pts = tracar(C, p, x0, y0, len * (0.7 + rnd() * 0.6) * (po && po.realceLen || 1), Math.max(1.6, k * 2), DL[ii], 0.2, op); if (pts.length < 3) continue;
        var q = (DL[ii] - thr) / (1 - thr + 1e-3), mx = (pt.mat === 'metal' || pt.mat === 'cristal' ? 0.45 : 0.22) + 0.4 * q;
        if (mate) riscar(C, pts, wd * (0.8 + rnd() * 0.4), 0.17 * (po && po.realceAlfa || 1) * (0.7 + 0.6 * q), 0.22 + 0.16 * q, [1.0, 0.9, 0.76], true);
        else riscar(C, pts, wd * (0.7 + rnd() * 0.6), rc[4] * (0.7 + 0.5 * q), mx, [1.0, 0.96, 0.86]);
      }
    }
    // cristais: cada faceta recebe um toque proporcional à luz que o plano recebe (planos escuros ganham sombra fria)
    for (var fi = 0; fi < C.FCL.length; fi++) {
      var fc = C.FCL[fi]; if (fc.n < 30 || partes[fc.p].pinta === false) continue;
      var sxp = Math.round(fc.cx), syp = Math.round(fc.cy), iip = syp * W + sxp; if (C.ID[iip] !== fc.p + 1 || C.FAC[iip] !== fc.fac) { var hit = false; for (var qq = 0; qq < 6 && !hit; qq++) { var tx = Math.round(fc.cx + Math.cos(fc.th) * qq * 2 * k), ty = Math.round(fc.cy + Math.sin(fc.th) * qq * 2 * k); if (C.ID[ty * W + tx] === fc.p + 1 && C.FAC[ty * W + tx] === fc.fac) { sxp = tx; syp = ty; iip = ty * W + tx; hit = true; } } if (!hit) continue; }
      var ptsF = tracar(C, fc.p, sxp, syp, Math.min(fc.ext, 16 * k), Math.max(1.4, k * 1.6), DL[iip], 0.2); if (ptsF.length < 3) continue;
      if (fc.dl > 0.5) riscar(C, ptsF, 2.2 * k, 0.7 * clamp01((fc.dl - 0.4) / 0.5) + 0.2, 0.6 + 0.4 * clamp01((fc.dl - 0.5) / 0.5), [1, 1, 1]);
      else riscar(C, ptsF, 3 * k, 0.4, -0.3, null);
    }
    cx.restore();
  }

  // sombra de contato (buffer CS) aplicada por último como multiplicação fria: separada do sombreamento, não interfere em traços/realces/arestas
  function aplicarContato(C) {
    var cx = C.cx, W = C.W, Hh = C.H, CS = C.CS, img = cx.getImageData(0, 0, W, Hh), D = img.data, N = W * Hh, n = 0;
    for (var i = 0; i < N; i++) { var c = CS[i]; if (c < 0.02 || D[i * 4 + 3] === 0) continue; n++; D[i * 4] *= 1 - 0.6 * c; D[i * 4 + 1] *= 1 - 0.64 * c; D[i * 4 + 2] *= 1 - 0.42 * c; }
    cx.putImageData(img, 0, 0); return n;
  }

  // ---- desgaste: riscos localizados e lascas nas quinas (metal, couro, madeira) ----
  function desgaste(C) {
    var cx = C.cx, partes = C.partes, ID = C.ID, A = null, W = C.W, Hh = C.H, S = C.S, k = S / 3, rnd = rng((C.spec.seed || 1) * 31 + 5), idx = [], i;
    for (i = 0; i < partes.length; i++) idx.push([]);
    for (i = 0; i < ID.length; i++) if (ID[i]) idx[ID[i] - 1].push(i);
    cx.save(); cx.lineCap = 'round';
    for (var p = 0; p < partes.length; p++) {
      var pt = partes[p], L = idx[p], am = pt.desgaste === undefined ? (pt.mat === 'metal' ? 1 : pt.mat === 'couro' ? 0.6 : pt.mat === 'madeira' ? 0.5 : 0) : pt.desgaste;
      if (!am || L.length < 60) continue;
      var nr = Math.round(L.length / 520 * am);
      for (var s = 0; s < nr; s++) { // riscos finos, quase paralelos ao fluxo
        var ii = L[(rnd() * L.length) | 0], x = ii % W, y = (ii / W) | 0, ang = (pt.fluxo !== undefined && pt.fluxo !== null ? pt.fluxo : (pt.eixo || 0.5)) + (rnd() - 0.5) * 0.9, l = (5 + rnd() * 10) * k, dx = Math.cos(ang) * l / 2, dy = Math.sin(ang) * l / 2;
        var ok = true; for (var t = -1; t <= 1; t++) { var qx = Math.round(x + dx * t), qy = Math.round(y + dy * t); if (qx < 0 || qy < 0 || qx >= W || qy >= Hh || ID[qy * W + qx] !== p + 1) { ok = false; break; } }
        if (!ok) continue;
        var claro = rnd() < 0.6; cx.strokeStyle = claro ? 'rgba(255,255,255,' + (0.18 + rnd() * 0.25).toFixed(2) + ')' : 'rgba(15,12,25,' + (0.14 + rnd() * 0.2).toFixed(2) + ')'; cx.lineWidth = (0.5 + rnd() * 0.5) * k * 1.3;
        cx.beginPath(); cx.moveTo(x - dx, y - dy); cx.lineTo(x + dx, y + dy); cx.stroke();
      }
      // lascas nas bordas: pixels do material junto a outra peça/fundo ficam mais claros e irregulares
      var cor = pt.mat === 'metal' ? '218,226,238' : pt.mat === 'madeira' ? '225,190,140' : '190,150,110';
      for (var j = 0; j < L.length; j++) {
        var ij = L[j], xj = ij % W, yj = (ij / W) | 0; if (xj < 3 || yj < 3 || xj >= W - 3 || yj >= Hh - 3) continue;
        if (ID[ij - 2] === p + 1 && ID[ij + 2] === p + 1 && ID[ij - 2 * W] === p + 1 && ID[ij + 2 * W] === p + 1) continue;
        if (rnd() < 0.16 * am * (tn(xj / S * 0.4, yj / S * 0.4) + 0.2)) { cx.fillStyle = 'rgba(' + cor + ',' + (0.35 + rnd() * 0.3).toFixed(2) + ')'; var sz = (0.7 + rnd() * 1.1) * k; cx.fillRect(xj, yj, sz, sz); }
      }
    }
    cx.restore();
  }

  // ---- contornos artísticos NÍTIDOS + correção final de cor ----
  function acabamento(C) {
    var cx = C.cx, spec = C.spec, ID = C.ID, DL = C.DL, W = C.W, Hh = C.H, S = C.S, img = cx.getImageData(0, 0, W, Hh), D = img.data, N = W * Hh, i, x, y;
    var A = new Float32Array(N); for (i = 0; i < N; i++) A[i] = D[i * 4 + 3] / 255;
    var cont = new Int32Array(C.partes.length + 1), maxCont = 1, LUM0 = new Float32Array(N); for (i = 0; i < N; i++) { cont[ID[i]]++; LUM0[i] = (0.3 * D[i * 4] + 0.59 * D[i * 4 + 1] + 0.11 * D[i * 4 + 2]) / 255; } for (i = 1; i <= C.partes.length; i++) if (cont[i] > maxCont) maxCont = cont[i];
    var out = new Float32Array(N * 4), esp = (spec.contorno || 1) * S / 2 * 1.0, R = Math.ceil(esp * 2.2) + 1, rn = rng(31);
    // contorno externo: distância ao pixel de forma mais próximo; espessura menor no lado iluminado (borda "perdida")
    for (y = R; y < Hh - R; y++) for (x = R; x < W - R; x++) {
      i = y * W + x; if (A[i] > 0.5) continue;
      if (A[i - 1] < 0.5 && A[i + 1] < 0.5 && A[i - W] < 0.5 && A[i + W] < 0.5 && A[i - W - 1] < 0.5 && A[i - W + 1] < 0.5 && A[i + W - 1] < 0.5 && A[i + W + 1] < 0.5 && R <= 1) continue;
      var best = 1e9, bx = 0, by = 0, sx = 0, sy = 0, cnt = 0;
      for (var dy = -R; dy <= R; dy++) for (var dx = -R; dx <= R; dx++) { var j = i + dy * W + dx; if (A[j] > 0.5) { var dd = dx * dx + dy * dy; sx += dx; sy += dy; cnt++; if (dd < best) { best = dd; bx = dx; by = dy; } } }
      if (!cnt) continue; var dist = Math.sqrt(best), sl = Math.sqrt(sx * sx + sy * sy) || 1, onx = -sx / sl, ony = -sy / sl;
      var lit = onx * LX + ony * LY, lf = sstep(-0.1, 0.8, lit), j2 = i + by * W + bx, pid = ID[j2], pp = pid ? C.partes[pid - 1] : null;
      // classificação automática da silhueta: dureza do material + importância da peça + luz (lado iluminado suaviza, sombra endurece)
      var h0 = pp ? 0.45 * (DUR[pp.mat] || 0.5) + 0.3 * Math.sqrt(cont[pid] / maxCont) + 0.25 * (1 - lf) : 0.5, fc = 1, perdidaM = 1;
      if (OPC.est.contornos.bordasSeletivas && pp) { var ov = pp.borda; if (ov) { fc = ov === 'dura' ? 1.2 : ov === 'suave' ? 0.78 : 1; if (ov === 'perdida') perdidaM = 0.4; } else { fc = 0.72 + 0.6 * h0; if (h0 < 0.3 && DL[j2] < 0.32) perdidaM = 0.4; } }
      var th = esp * (OPC.est.contornos.espessuraVariavel ? (1.25 - 0.85 * lf) : 0.8) * fc * (0.85 + 0.3 * tn(x / S * 0.12, y / S * 0.12));
      var cov = cl(th + 0.5 - dist, 0, 1); if (cov <= 0) continue;
      var perdida = perdidaM; // borda perdida: some dentro da sombra out[i * 4] = D[j2 * 4] / 255 * 0.3 + 0.025; out[i * 4 + 1] = D[j2 * 4 + 1] / 255 * 0.28 + 0.02; out[i * 4 + 2] = D[j2 * 4 + 2] / 255 * 0.34 + 0.05; out[i * 4 + 3] = cov * (0.95 - 0.4 * lf) * perdida;
    }
    // contorno interno seletivo e fino: só nas bordas de peças da frente, mais forte na sombra (peças minúsculas não têm)
    for (y = 1; y < Hh - 1; y++) for (x = 1; x < W - 1; x++) {
      i = y * W + x; var id = ID[i]; if (!id) continue;
      var nbI = -1, nbId = id; if (ID[i - 1] < nbId) { nbId = ID[i - 1]; nbI = i - 1; } if (ID[i + 1] < nbId) { nbId = ID[i + 1]; nbI = i + 1; } if (ID[i - W] < nbId) { nbId = ID[i - W]; nbI = i - W; } if (ID[i + W] < nbId) { nbId = ID[i + W]; nbI = i + W; }
      if (nbI < 0) continue; var pr = C.partes[id - 1]; if (pr.linha === false || (cont[id] < 700 && pr.mat !== 'cristal')) continue;
      var pb = nbId ? C.partes[nbId - 1] : pr, sh = 1 - DL[i], nbDL = nbId ? DL[nbI] : 0.5, st, h, tipo = 'material';
      if (!nbId && !(pr.mat === 'metal' || pr.mat === 'cristal')) continue; // silhueta visível: o contorno externo já a desenha (evita linha dupla)
      // classificação automática: material (dureza), contraste local, degrau de profundidade, orientação da superfície, luz
      var ov2 = OPC.est.contornos.bordasSeletivas ? pr.borda : 'media';
      var gap = nbId ? Math.abs(C.DP[i] - C.DP[nbI]) : 0, mesmaReg = pr.regiao && pr.regiao === pb.regiao;
      if (ov2) h = ov2 === 'dura' ? 0.85 : ov2 === 'suave' ? 0.2 : ov2 === 'perdida' ? -1 : 0.5;
      else if (nbId && mesmaReg) { h = 0.1; tipo = 'transicao'; } // mesma região (manga→antebraço→mão): transição suave, sem linha dura
      else {
        var contraste = nbId ? Math.min(1, Math.abs(LUM0[i] - LUM0[nbI]) * 4) : 1, dz = Math.min(1, Math.abs(C.ZD[i] - (nbId ? C.ZD[nbI] : 0)) / (2.4 * S)), nzI = Math.sqrt(Math.max(0, 1 - C.NX[i] * C.NX[i] - C.NY[i] * C.NY[i]));
        h = 0.34 * Math.max(DUR[pr.mat] || 0.5, DUR[pb.mat] || 0.5) + 0.26 * contraste + 0.22 * dz + 0.18 * (1 - nzI);
        if (DL[i] > 0.7) h *= 0.72;
        if (sh > 0.72 && nbDL < 0.35 && contraste < 0.3) h = -1; // aresta perdida na sombra
        // oclusão por ordem de camadas: camada muito à frente da vizinha = borda de oclusão (firme); camadas vizinhas e profundidade parecida = contato (linha fina + escurecimento do que está atrás)
        if (nbId) {
          if (gap >= 4 && dz > 0.15) { h = Math.max(h, 0.5 + 0.1 * Math.min(1, gap / 12)); tipo = 'oclusao'; }
          else if (gap <= 2 && dz < 0.35 && (DUR[pr.mat] || 0.5) < 0.6 && (DUR[pb.mat] || 0.5) < 0.6) { tipo = 'contato'; h = Math.min(h, 0.38); }
          if (pr.mat === pb.mat && contraste < 0.12) { h = Math.min(h, 0.15); tipo = 'transicao'; }
        }
      }
      var cls = h < 0.18 ? (h < 0 ? 'perdida' : 'suave') : h >= 0.62 ? 'dura' : h < 0.4 ? 'suave' : 'media'; C.spec.bordas = C.spec.bordas || {}; C.spec.bordas[tipo + ':' + cls] = (C.spec.bordas[tipo + ':' + cls] || 0) + 1;
      if (h < 0.18) { if (h < 0) st = 0.03; else st = 0.04 + 0.2 * sh * sh; }
      else if (h >= 0.62) { // aresta dura: no lado iluminado de metal/cristal vira brilho de quina
        if ((pr.mat === 'metal' || pr.mat === 'cristal') && DL[i] > 0.7) { var gl = 0.35 * (DL[i] - 0.7) / 0.3; D[i * 4] += (255 - D[i * 4]) * gl; D[i * 4 + 1] += (255 - D[i * 4 + 1]) * gl; D[i * 4 + 2] += (255 - D[i * 4 + 2]) * gl; continue; }
        st = 0.3 + 0.6 * sh;
      } else if (h < 0.4) st = 0.05 + 0.38 * sh * sh; else st = 0.1 + 0.55 * sh * sh;
      D[i * 4] *= (1 - 0.6 * st); D[i * 4 + 1] *= (1 - 0.58 * st); D[i * 4 + 2] *= (1 - 0.48 * st);
      if (tipo === 'contato' && nbId) { var oc = 0.1 + 0.1 * sh; D[nbI * 4] *= 1 - oc; D[nbI * 4 + 1] *= 1 - oc; D[nbI * 4 + 2] *= 1 - oc * 0.8; } // oclusão de contato na peça de trás
    }
    // arestas entre facetas de cristal: nítidas (lado mais iluminado clareia, o outro escurece)
    for (y = 1; y < Hh - 1; y++) for (x = 1; x < W - 1; x++) {
      i = y * W + x; var idc = ID[i]; if (!idc || C.partes[idc - 1].mat !== 'cristal' || !C.FAC[i]) continue;
      for (var dd2 = 0; dd2 < 2; dd2++) { var nj = dd2 ? i + W : i + 1; if (ID[nj] !== idc || !C.FAC[nj] || C.FAC[nj] === C.FAC[i]) continue; var cl2 = DL[i] >= DL[nj] ? i : nj, es = DL[i] >= DL[nj] ? nj : i, dif = Math.abs(DL[i] - DL[nj]); var gl2 = 0.18 + 0.4 * dif; D[cl2 * 4] += (255 - D[cl2 * 4]) * gl2; D[cl2 * 4 + 1] += (255 - D[cl2 * 4 + 1]) * gl2; D[cl2 * 4 + 2] += (255 - D[cl2 * 4 + 2]) * gl2; D[es * 4] *= 0.8; D[es * 4 + 1] *= 0.82; D[es * 4 + 2] *= 0.9; }
    }
    // gradação (tons divididos suaves) + composição
    var dr = rng(7);
    for (i = 0; i < N; i++) {
      var oa = out[i * 4 + 3], a0 = D[i * 4 + 3] / 255, r = D[i * 4] / 255, g = D[i * 4 + 1] / 255, b = D[i * 4 + 2] / 255, fa = a0;
      if (oa > 0) { var na = oa + a0 * (1 - oa); r = (out[i * 4] * oa + r * a0 * (1 - oa)) / na; g = (out[i * 4 + 1] * oa + g * a0 * (1 - oa)) / na; b = (out[i * 4 + 2] * oa + b * a0 * (1 - oa)) / na; fa = na; }
      if (fa <= 0) { D[i * 4 + 3] = 0; continue; }
      var lum = 0.3 * r + 0.59 * g + 0.11 * b, tl = 1 - sstep(0.1, 0.55, lum), th2 = sstep(0.5, 0.95, lum);
      r += -0.015 * tl + 0.04 * th2; b += 0.04 * tl - 0.025 * th2; g += 0.012 * th2;
      r = lum + (r - lum) * 1.06; g = lum + (g - lum) * 1.06; b = lum + (b - lum) * 1.06;
      r = (r - 0.5) * 1.05 + 0.5; g = (g - 0.5) * 1.05 + 0.5; b = (b - 0.5) * 1.05 + 0.5;
      var dn = (dr() - 0.5) * 0.008; D[i * 4] = cl((r + dn) * 255, 0, 255); D[i * 4 + 1] = cl((g + dn) * 255, 0, 255); D[i * 4 + 2] = cl((b + dn) * 255, 0, 255); D[i * 4 + 3] = fa * 255;
    }
    cx.putImageData(img, 0, 0);
  }
  return { renderizar: renderizar, forma: F, ruido: fbm, rng: rng, hex: hex, blur: blur };
})();
