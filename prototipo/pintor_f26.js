// Pintor: motor procedural de ilustração "realismo estilizado".
// Passes: (1) silhueta e máscara por peça -> (2) altura/normais -> (3) iluminação por pixel e materiais ->
// (4) sombras de contato -> (5) pinceladas -> (6) decalques (rosto etc.) -> (7) contornos artísticos -> (8) correção de cor.
// Tudo é gerado por código e "assado" uma vez num canvas; o jogo só desenha o bitmap.
var PintorF26 = (function () {
  var TAU = 6.283185307;
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(a, b, t) { return a + (b - a) * t; }
  function sstep(a, b, x) { var t = cl((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
  function rng(seed) { var s = seed >>> 0 || 1; return function () { s = (s + 0x6D2B79F5) | 0; var t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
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
  function blurR(a, w, h, r, it) {
    if (r < 6) return blur(a, w, h, r, it);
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
    return F.organica(path, tens === undefined ? 0.5 : tens);
  };
  F.poligono = function (p) { return function (c) { c.beginPath(); c.moveTo(p[0][0], p[0][1]); for (var i = 1; i < p.length; i++) c.lineTo(p[i][0], p[i][1]); c.closePath(); c.fill(); }; };
  F.uniao = function () { var l = arguments; return function (c) { for (var i = 0; i < l.length; i++) l[i](c); }; };

  // ---- cores ----
  function hex(h) { return [parseInt(h.substr(1, 2), 16) / 255, parseInt(h.substr(3, 2), 16) / 255, parseInt(h.substr(5, 2), 16) / 255]; }
  var LX = -0.55, LY = -0.62, LZ = 0.56, ln = Math.hypot(LX, LY, LZ); LX /= ln; LY /= ln; LZ /= ln;
  var HX = LX, HY = LY, HZ = LZ + 1, hn = Math.hypot(HX, HY, HZ); HX /= hn; HY /= hn; HZ /= hn;
  var KEY = [1.0, 0.92, 0.78], SOMBRA = [0.46, 0.52, 0.80], RIM = [0.55, 0.78, 1.0];

  // parâmetros por material: variação de cor, envoltura da luz difusa
  var MAT = { pele: [0.05, 0.5], tecido: [0.05, 0.38], couro: [0.16, 0.18], metal: [0.03, 0.06], madeira: [0.1, 0.2], pedra: [0.2, 0.15], cristal: [0.06, 0.1], agua: [0.04, 0.2], cabelo: [0.08, 0.32] };
  var BOUNCE = [0.40, 0.52, 0.26];

  // Passe de superfície: cor de um pixel dado normal, albedo, material e concavidade (cav>0: reentrância).
  function sombrear(m, nx, ny, nz, al, px, py, S, part, hn2, cav, out) {
    if (m === 'liso') { out[0] = al[0]; out[1] = al[1]; out[2] = al[2]; out[3] = 0.6; return; }
    var mp = MAT[m] || MAT.couro, ux = px / S, uy = py / S, sm = part.sem * 0.37, q, d, r, g, b, spec = 0;
    var gr = al[0], gg = al[1], gb = al[2];
    var va = mp[0] * (part.variacao === undefined ? 1 : part.variacao), tex = tn(ux * 0.05 + sm, uy * 0.05 + sm * 0.7) - 0.5;
    var v = 1 + tex * va * 1.6; gr *= v; gg *= v * 0.99; gb *= v * 1.01;
    var ph = part.fluxo || 0, cph = Math.cos(ph), sph = Math.sin(ph), along = ux * cph + uy * sph, across = -ux * sph + uy * cph;
    // texturas e relevo ESPECÍFICOS de cada material
    if (m === 'couro') { // rugas e vincos: ruído "ridged" (cristas finas) + desgaste claro
      var c1 = 1 - Math.abs(2 * tn(ux * 0.34 + sm, uy * 0.34) - 1), c2 = 1 - Math.abs(2 * tn(ux * 0.8 + 4, uy * 0.7 + sm) - 1);
      var bx = (c1 - 0.5) * 0.28 + (c2 - 0.5) * 0.14, by = (tn(ux * 0.3 + sm, uy * 0.3 + 6) - 0.5) * 0.3; nx += bx; ny += by; q = Math.sqrt(nx * nx + ny * ny + nz * nz); nx /= q; ny /= q; nz /= q;
      var cr = c1 > 0.9 ? 0.82 : 1; gr *= cr * (0.95 + c2 * 0.08); gg *= cr * (0.95 + c2 * 0.08); gb *= cr * (0.95 + c2 * 0.08);
    } else if (m === 'pedra') {
      var sx = tn(ux * 0.1 + sm, uy * 0.1) - 0.5, sy = tn(ux * 0.1 + 9, uy * 0.1 + sm) - 0.5; nx += sx * 1.5; ny += sy * 1.5; q = Math.sqrt(nx * nx + ny * ny + nz * nz); nx /= q; ny /= q; nz /= q;
      var rg = Math.abs(tn(ux * 0.06 + sm, uy * 0.06 + 3) - 0.5); if (rg < 0.011) { gr *= 0.68; gg *= 0.68; gb *= 0.72; } var gran = tn(ux * 0.9, uy * 0.9) - 0.5; gr *= 1 + gran * 0.18; gg *= 1 + gran * 0.18; gb *= 1 + gran * 0.2;
    } else if (m === 'madeira') { // veios ao longo da fibra + anéis
      var w = along * 1.5 + tn(ux * 0.05 + sm, uy * 0.05) * 7 + across * 0.12, gk = Math.sin(w) * 0.5 + 0.5; gk = gk * gk * gk; var fib = tn(along * 0.15 + sm, across * 1.8);
      gr *= 0.8 + gk * 0.3 + (fib - 0.5) * 0.16; gg *= 0.79 + gk * 0.3 + (fib - 0.5) * 0.16; gb *= 0.82 + gk * 0.24 + (fib - 0.5) * 0.14;
    } else if (m === 'tecido') { // trama visível apenas em detalhe + estrias de dobra
      var wv = 1 + 0.03 * Math.sin(ux * 3.1) * Math.sin(uy * 3.1) + 0.012 * Math.sin(across * 2.2 + tex * 6); gr *= wv; gg *= wv; gb *= wv;
    } else if (m === 'pele') {
      var rub = tn(ux * 0.025 + sm, uy * 0.025 + 1) - 0.5; gr *= 1 + rub * 0.07; gg *= 1 - rub * 0.07; gb *= 1 - rub * 0.1; // variação rosada natural
    } else if (m === 'cabelo') { // mechas finas ao longo do fluxo
      var st = tn(across * 0.9 + sm, along * 0.05); var sk = 0.82 + st * 0.36; gr *= sk; gg *= sk; gb *= sk;
    } else if (m === 'agua') {
      nx += Math.sin(ux * 0.55 + uy * 0.35 + sm) * 0.14; ny += Math.sin(uy * 0.9 - ux * 0.2) * 0.14; q = Math.sqrt(nx * nx + ny * ny + nz * nz); nx /= q; ny /= q; nz /= q;
    } else if (m === 'cristal') { // facetas por setores + variação interna de cor
      var th = Math.atan2(ny, nx), ml = Math.sqrt(nx * nx + ny * ny), fq = Math.round(th / (TAU / 6)) * (TAU / 6); ml = ml < 0.3 ? 0.0 : (ml < 0.62 ? 0.5 : 0.86); nx = Math.cos(fq) * ml; ny = Math.sin(fq) * ml; nz = Math.sqrt(Math.max(0.02, 1 - ml * ml));
      var iv = tn(ux * 0.07 + sm, uy * 0.07) - 0.5; gr *= 1 - iv * 0.5; gg *= 1 + iv * 0.1; gb *= 1 + iv * 0.35;
    }
    var ndl = nx * LX + ny * LY + nz * LZ, wrap = mp[1];
    d = cl((ndl + wrap) / (1 + wrap), 0, 1);
    var xk = d * 4, ik = Math.floor(xk), dp = (ik + sstep(0.32, 0.68, xk - ik)) / 4; d = mix(d, dp, m === 'metal' || m === 'cristal' ? 0.0 : m === 'tecido' || m === 'pele' ? 0.3 : 0.4);
    var amb = 0.72 + 0.28 * (-ny * 0.5 + 0.5);
    var lr = mix(SOMBRA[0] * 0.66 * amb, KEY[0] * 1.1, d), lg = mix(SOMBRA[1] * 0.66 * amb, KEY[1] * 1.1, d), lb = mix(SOMBRA[2] * 0.66 * amb, KEY[2] * 1.1, d);
    r = gr * lr; g = gg * lg; b = gb * lb;
    // luz refletida do chão (quente-esverdeada) em superfícies voltadas para baixo
    var bo = Math.max(0, ny) * (1 - d) * 0.5; r += gr * BOUNCE[0] * bo; g += gg * BOUNCE[1] * bo; b += gb * BOUNCE[2] * bo;
    var ndh = Math.max(0, nx * HX + ny * HY + nz * HZ), om = 1 - nz, fres = om * om * (0.6 + 0.4 * om), rimw = Math.max(0, nx * 0.85 - ny * 0.25) * fres;
    if (m === 'pele') { var t = sstep(-0.15, 0.5, ndl) * (1 - sstep(0.5, 0.95, ndl)); r += gr * 0.3 * t; g += gg * 0.09 * t; b += gb * 0.05 * t; spec = pw(ndh, 24) * 0.11; }
    else if (m === 'tecido') { spec = fres * 0.14; r += gr * spec; g += gg * spec; b += gb * spec; spec = 0; }
    else if (m === 'couro') spec = pw(ndh, 10) * 0.16 * (0.5 + (tn(ux * 0.4 + 2, uy * 0.4) > 0.5 ? 0.5 : 0));
    else if (m === 'madeira') spec = pw(ndh, 20) * 0.08;
    else if (m === 'cabelo') { var strand = 0.6 + 0.8 * tn(across * 0.7 + sm, along * 0.04); spec = pw(ndh, 12) * 0.28 * strand; }
    else if (m === 'metal') { // reflexo de ambiente em faixas DURAS e orientadas + brilho cortante
      var ry = 2 * nz * ny, rx = 2 * nz * nx, tt2 = ry * 0.5 + 0.5 + rx * 0.08, band = tn(across * 0.12 + sm, along * 0.02) - 0.5;
      var sky = sstep(0.51, 0.55, 1 - tt2 + band * 0.1), ground = sstep(0.54, 0.58, tt2 + band * 0.1), horiz = 1 - Math.abs(tt2 - 0.5) * 6; horiz = horiz > 0 ? horiz : 0;
      var ev = 0.16 + sky * 0.62 + ground * 0.34 - horiz * 0.1, lum = 0.45 * gr + 0.4 * gg + 0.15 * gb;
      r = lum * (0.2 + d * 0.55) + ev * (0.78 + 0.22 * gr) * 0.6 * (0.55 + gr * 0.55); g = lum * (0.22 + d * 0.55) + ev * (0.84 + 0.16 * gg) * 0.6 * (0.55 + gg * 0.55); b = lum * (0.28 + d * 0.55) + ev * 0.95 * 0.64 * (0.55 + gb * 0.55);
      spec = pw(ndh, 128) * 1.3 + pw(ndh, 24) * 0.22;
    } else if (m === 'agua') { var ag = sstep(0.15, 0.85, 0.5 + ny); r *= 0.88 + ag * 0.4; g *= 0.94 + ag * 0.34; b *= 1 + ag * 0.2; r += fres * 0.3; g += fres * 0.42; b += fres * 0.5; spec = pw(ndh, 64) * 0.9; }
    else if (m === 'cristal') { // translucidez: mais luz onde a face é fina (borda), miolo colorido e vivo
      var thin = fres * 0.6 + (1 - nz) * 0.2, inner = nz * nz * 0.38; r += (gr * 0.8 + 0.1) * (inner + thin * 0.3); g += (gg * 0.8 + 0.15) * (inner + thin * 0.35); b += (gb * 0.8 + 0.2) * (inner + thin * 0.45);
      r += fres * 0.4; g += fres * 0.46; b += fres * 0.52; spec = pw(ndh, 128) * 1.5 + pw(ndh, 12) * 0.16;
    }
    var sk = m === 'metal' || m === 'cristal' ? 1 : 0.95; r += spec * sk; g += spec * (m === 'metal' || m === 'cristal' ? 1 : 0.92); b += spec * (m === 'metal' || m === 'cristal' ? 1 : 0.85);
    r += RIM[0] * rimw * 0.42; g += RIM[1] * rimw * 0.42; b += RIM[2] * rimw * 0.5;
    var ao = 1 - clamp01(cav) * 0.38; ao *= 0.9 + 0.1 * clamp01(hn2); out[0] = r * ao; out[1] = g * ao; out[2] = b * ao; out[3] = d;
  }
  function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }

  // ---- renderização principal ----
  // spec: { w, h, ox, oy, partes:[{mat,cor,forma,vol,blur,eixo,fluxo,dobras,sombra,pinta,linha,desgaste,textura,variacao}], decalques:fn(ctx,S) }
  // Renderiza com supersampling (S px/unidade) e reduz 2x com filtro de área: o canvas final tem escala S/2 px/unidade.
  function renderizar(spec, S) {
    S = S || spec.S || 3;
    var W = 2 * Math.round(spec.w * S / 2), Hh = 2 * Math.round(spec.h * S / 2), N = W * Hh, partes = spec.partes;
    var R = new Float32Array(N), G = new Float32Array(N), B = new Float32Array(N), A = new Float32Array(N), ID = new Uint8Array(N), DL = new Float32Array(N), NX = new Float32Array(N), NY = new Float32Array(N);
    var sc = document.createElement('canvas'); sc.width = W; sc.height = Hh; var sx = sc.getContext('2d', { willReadFrequently: true });
    var out = [0, 0, 0, 0], T0 = performance.now(), TT = spec.tempos = {};
    // passe 1: máscaras de todas as peças + mapa de oclusão (só sombreamos pixels que ficam visíveis)
    var sujo = null, masks = [], TOP = new Uint8Array(N), ZG = new Float32Array(N), ZR = new Float32Array(N);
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
      for (y = 0; y < rh; y++) { var iy = y + ry0 - gy0; if (iy < 0 || iy >= gh) continue; for (x = 0; x < rw; x++) { var ix = x + rx0 - gx0; if (ix < 0 || ix >= gw) continue; var av = im[(iy * gw + ix) * 4 + 3]; if (av) { M[y * rw + x] = av / 255; if (av > 247 && !pt.soloAltura) TOP[(y + ry0) * W + x + rx0] = pi + 1; } } }
      masks.push({ M: M, rx0: rx0, ry0: ry0, rw: rw, rh: rh, rad: rad, off: off, blr: blr });
    }
    TT.mascaras = performance.now() - T0; T0 = performance.now();
    for (pi = 0; pi < partes.length; pi++) {
      var mk = masks[pi]; if (!mk) continue; pt = partes[pi];
      if (pt.mat === 'liso') { // peça plana: cor direta, sem cálculo de altura
        var Ml = mk.M, lal = hex(pt.cor), lrx = mk.rx0, lry = mk.ry0, lrw = mk.rw, lrh = mk.rh;
        for (var yl = 0; yl < lrh; yl++) for (var xl = 0; xl < lrw; xl++) { var al2 = Ml[yl * lrw + xl]; if (al2 <= 0.01) continue; var gl = (yl + lry) * W + xl + lrx; if (TOP[gl] > pi + 1) continue; R[gl] = lal[0] * al2 + R[gl] * (1 - al2); G[gl] = lal[1] * al2 + G[gl] * (1 - al2); B[gl] = lal[2] * al2 + B[gl] * (1 - al2); DL[gl] = 0.6 * al2 + DL[gl] * (1 - al2); A[gl] = al2 + A[gl] * (1 - al2); if (al2 > 0.5) ID[gl] = pi + 1; }
        continue;
      }
      var M = mk.M, rx0 = mk.rx0, ry0 = mk.ry0, rw = mk.rw, rh = mk.rh, RN = rw * rh, rad = mk.rad, off = mk.off, blr = mk.blr, x, y, i;
      // sombra de contato (mais curta e nítida) sobre as camadas já pintadas
      if (pt.sombra !== false && pi > 0) {
        var SH = new Float32Array(RN), ko = off * 1.3;
        for (y = 0; y < rh; y++) for (x = 0; x < rw; x++) { var m0 = M[y * rw + x]; if (m0 > 0) { var tx = Math.round(x - LX * ko), ty = Math.round(y - LY * ko); if (tx >= 0 && tx < rw && ty >= 0 && ty < rh && SH[ty * rw + tx] < m0) SH[ty * rw + tx] = m0; } }
        blurR(SH, rw, rh, Math.max(1.5, rad * 0.14), rad < 9 ? 1 : 2);
        var ks = pt.sombraForca === undefined ? 0.55 : pt.sombraForca;
        for (y = 0; y < rh; y++) for (x = 0; x < rw; x++) { var sv = SH[y * rw + x], gi = (y + ry0) * W + x + rx0; if (sv > 0.02 && A[gi] > 0) { var f = 1 - ks * sv * A[gi] * (1 - M[y * rw + x]); R[gi] *= f * 0.96; G[gi] *= f * 0.98; B[gi] *= f; } }
      }
      // altura em duas escalas: cúpula suave (volume) + chanfro curto (borda definida, sem borrão)
      var Zb = Float32Array.from(M); blurR(Zb, rw, rh, blr, rad < 9 ? 1 : 2);
      var Zk = Float32Array.from(M); blur(Zk, rw, rh, Math.max(1, Math.round(S * 0.55)), 1);
      var vol = (pt.vol === undefined ? 1 : pt.vol) * rad * 0.95, hb = (pt.soloAltura || pt.relevo) ? 0 : Math.min(vol * 0.45, 2.4 * S), hmax = 0, q;
      for (q = 0; q < RN; q++) if (Zb[q] > hmax) hmax = Zb[q];
      var Z = new Float32Array(RN), dob = pt.dobras, cd = dob ? Math.cos(dob.ang) : 0, sd = dob ? Math.sin(dob.ang) : 0;
      for (q = 0; q < RN; q++) {
        var tz = Math.max(0, Zb[q] / (hmax || 1)), zb = (pt.soloAltura || pt.relevo) ? (function (t) { t = t < 0.5 ? 0 : (t - 0.5) * 2; return t * t * (3 - 2 * t); })(tz) : Math.sqrt(tz), zk = Math.min(1, Zk[q] / 0.75), zv = vol * 0.95 * zb + hb * zk * zk * (3 - 2 * zk);
        if (dob && M[q] > 0) { // dobras de tecido: sulcos em V ao longo de uma direção, modulados por ruído e pelo volume
          var gxq = (q % rw) + rx0, gyq = ((q / rw) | 0) + ry0, ph = (gxq * cd + gyq * sd) / S * dob.freq + (tn(gxq / S * 0.07, gyq / S * 0.07 + pt.sem) - 0.5) * 5;
          var sn = Math.sin(ph), ridge = 0.5 - 0.5 * sn * sn * sn, md = dob.amp * S * (0.2 + 0.8 * zb) * 0.8; zv += (ridge - 0.5) * md;
        }
        Z[q] = zv;
      }
      // peça só de altura (relevo de rosto/mão): soma ao mapa global e NÃO pinta; a peça-base (usaRelevo) é sombreada depois com esse relevo
      if (pt.soloAltura) { for (q = 0; q < RN; q++) { var ma = M[q]; if (ma > 0) ZG[(((q / rw) | 0) + ry0) * W + (q % rw) + rx0] += Z[q] * ma; } continue; }
      if (pt.usaRelevo) { for (q = 0; q < RN; q++) { var gz = (((q / rw) | 0) + ry0) * W + (q % rw) + rx0; if (M[q] > 0) { Z[q] += ZR[gz]; ZR[gz] = 0; } } }
      // altura global: peças "relevo" somam ao que já existe (olhos, nariz, lábios, nós dos dedos); as demais substituem
      for (q = 0; q < RN; q++) { var mq = M[q]; if (mq > 0) { var gq = ((q / rw) | 0) + ry0, gq2 = gq * W + (q % rw) + rx0; if (pt.relevo) ZG[gq2] += Z[q] * mq; else ZG[gq2] = Z[q] * mq + ZG[gq2] * (1 - mq); } }
      if (pt.relevo) { for (y = 0; y < rh; y++) for (x = 0; x < rw; x++) Z[y * rw + x] = ZG[(y + ry0) * W + x + rx0]; }
      var al = hex(pt.cor);
      for (var yp = 1; yp < rh - 1; yp++) for (var xp = 1; xp < rw - 1; xp++) {
        var ip = yp * rw + xp, a2 = M[ip]; if (a2 <= 0.01) continue;
        if (TOP[(yp + ry0) * W + xp + rx0] > pi + 1) continue;
        var gx = (Z[ip + 1] - Z[ip - 1]) * 0.5, gy = (Z[ip + rw] - Z[ip - rw]) * 0.5, nxx = -gx, nyy = -gy, nzz = 1, ql = Math.sqrt(nxx * nxx + nyy * nyy + 1); nxx /= ql; nyy /= ql; nzz /= ql;
        var cav = -(Z[ip + 1] + Z[ip - 1] + Z[ip + rw] + Z[ip - rw] - 4 * Z[ip]) * 0.9 / (S * 0.8);
        var gxp = xp + rx0, gyp = yp + ry0, gi2 = gyp * W + gxp, cor = al; if (pt.textura) cor = pt.textura(gxp / S - spec.ox, gyp / S - spec.oy, al);
        sombrear(pt.mat, nxx, nyy, nzz, cor, gxp, gyp, S, pt, Z[ip] / (vol || 1), cav, out);
        R[gi2] = out[0] * a2 + R[gi2] * (1 - a2); G[gi2] = out[1] * a2 + G[gi2] * (1 - a2); B[gi2] = out[2] * a2 + B[gi2] * (1 - a2); DL[gi2] = out[3] * a2 + DL[gi2] * (1 - a2);
        A[gi2] = a2 + A[gi2] * (1 - a2); if (a2 > 0.5) { ID[gi2] = pi + 1; NX[gi2] = nxx; NY[gi2] = nyy; }
      }
    }
    TT.partes = performance.now() - T0; T0 = performance.now();
    var cv = document.createElement('canvas'); cv.width = W; cv.height = Hh; var cx = cv.getContext('2d', { willReadFrequently: true });
    var img = cx.createImageData(W, Hh), D = img.data;
    for (var n = 0; n < N; n++) { D[n * 4] = cl(R[n] * 255, 0, 255); D[n * 4 + 1] = cl(G[n] * 255, 0, 255); D[n * 4 + 2] = cl(B[n] * 255, 0, 255); D[n * 4 + 3] = A[n] * 255; }
    cx.putImageData(img, 0, 0);
    var C = { cx: cx, spec: spec, partes: partes, ID: ID, R: R, G: G, B: B, DL: DL, NX: NX, NY: NY, W: W, H: Hh, S: S };
    pinceladas(C); TT.pinceladas = performance.now() - T0; T0 = performance.now();
    desgaste(C); TT.desgaste = performance.now() - T0; T0 = performance.now();
    if (spec.decalques) { cx.save(); cx.setTransform(S, 0, 0, S, spec.ox * S, spec.oy * S); spec.decalques(cx, S); cx.restore(); }
    acabamento(C); TT.acabamento = performance.now() - T0; T0 = performance.now();
    var fin = reduzir2(cx, W, Hh); fin.escala = S / 2; TT.reducao = performance.now() - T0; return fin;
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

  // ---- pinceladas DIRECIONAIS: seguem a forma (contorno do volume, dobras, fibra, mechas) e reforçam a luz ----
  function pinceladas(C) {
    var cx = C.cx, partes = C.partes, ID = C.ID, DL = C.DL, NX = C.NX, NY = C.NY, R = C.R, G = C.G, B = C.B, W = C.W, Hh = C.H, S = C.S;
    var rnd = rng((C.spec.seed || 1) * 977), idx = [], i, k = S / 3;
    for (i = 0; i < partes.length; i++) idx.push([]);
    for (i = 0; i < ID.length; i++) if (ID[i]) idx[ID[i] - 1].push(i);
    // [comprimento, largura, alfa, densidade] por material (unidades em px a S=3)
    var PAR = { tecido: [[14, 4.6, 0.26, 0.010]], pele: [[12, 5, 0.16, 0.006]], couro: [[7, 2.4, 0.3, 0.009]], metal: [[16, 1.6, 0.42, 0.006]], madeira: [[16, 2.2, 0.3, 0.010]], pedra: [[6, 3, 0.26, 0.009]], cristal: [[12, 1.8, 0.36, 0.005]], cabelo: [[18, 1.7, 0.42, 0.030]], agua: [[10, 2.4, 0.22, 0.006]] };
    cx.save(); cx.lineCap = 'round';
    for (var p = 0; p < partes.length; p++) {
      var pt = partes[p], L = idx[p]; if (pt.pinta === false || L.length < 40) continue;
      var esc = PAR[pt.mat] || PAR.couro, dob = pt.dobras;
      for (var e = 0; e < esc.length; e++) {
        var len = esc[e][0] * k, wd = esc[e][1] * k, alp = esc[e][2], cnt = Math.round(L.length * esc[e][3] * (pt.pincel || 1));
        for (var s = 0; s < cnt; s++) {
          var ii = L[(rnd() * L.length) | 0], x = ii % W, y = (ii / W) | 0, ang, nxv = NX[ii], nyv = NY[ii], nm = Math.sqrt(nxv * nxv + nyv * nyv);
          if (pt.fluxoF) ang = pt.fluxoF(x / S - C.spec.ox, y / S - C.spec.oy);
          else if (dob) ang = dob.ang + 1.5708;
          else if (pt.fluxo !== undefined && pt.fluxo !== null) ang = pt.fluxo;
          else if (nm > 0.1) ang = Math.atan2(nxv, -nyv); else ang = pt.eixo || 0.6;
          ang += (rnd() - 0.5) * 0.28;
          var l = len * (0.65 + rnd() * 0.7), dx = Math.cos(ang) * l / 2, dy = Math.sin(ang) * l / 2, ok = true, d0 = DL[ii];
          for (var t = -1; t <= 1; t += 1) { var qx = Math.round(x + dx * t), qy = Math.round(y + dy * t); if (qx < 0 || qy < 0 || qx >= W || qy >= Hh) { ok = false; break; } var qi = qy * W + qx; if (ID[qi] !== p + 1 || Math.abs(DL[qi] - d0) > 0.3) { ok = false; break; } }
          if (!ok) continue;
          // o traço reforça a forma: clareia no lado iluminado, escurece e esfria na sombra
          var tone = d0 > 0.6 ? 0.1 * (d0 - 0.6) / 0.4 : d0 < 0.4 ? -0.12 * (0.4 - d0) / 0.4 : (rnd() - 0.5) * 0.03, v = 1 + tone + (rnd() - 0.5) * 0.06;
          var rr = cl((R[ii] * v + (tone > 0 ? 0.02 : -0.01)) * 255, 0, 255), gg = cl((G[ii] * v + (tone > 0 ? 0.015 : 0)) * 255, 0, 255), bb = cl((B[ii] * v + (tone < 0 ? 0.02 : -0.01)) * 255, 0, 255);
          cx.strokeStyle = 'rgba(' + (rr | 0) + ',' + (gg | 0) + ',' + (bb | 0) + ',' + (alp * (0.75 + rnd() * 0.5)).toFixed(3) + ')'; cx.lineWidth = wd * (0.75 + rnd() * 0.5);
          cx.beginPath(); cx.moveTo(x - dx, y - dy); cx.quadraticCurveTo(x + (nm > 0.1 ? -nyv : 0) * l * 0.12, y + (nm > 0.1 ? nxv : 0) * l * 0.12, x + dx, y + dy); cx.stroke();
        }
      }
    }
    cx.restore();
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
    var out = new Float32Array(N * 4), esp = (spec.contorno || 1) * S / 2 * 1.0, R = Math.ceil(esp * 2.2) + 1, rn = rng(31);
    // contorno externo: distância ao pixel de forma mais próximo; espessura menor no lado iluminado (borda "perdida")
    for (y = R; y < Hh - R; y++) for (x = R; x < W - R; x++) {
      i = y * W + x; if (A[i] > 0.5) continue;
      if (A[i - 1] < 0.5 && A[i + 1] < 0.5 && A[i - W] < 0.5 && A[i + W] < 0.5 && A[i - W - 1] < 0.5 && A[i - W + 1] < 0.5 && A[i + W - 1] < 0.5 && A[i + W + 1] < 0.5 && R <= 1) continue;
      var best = 1e9, bx = 0, by = 0, sx = 0, sy = 0, cnt = 0;
      for (var dy = -R; dy <= R; dy++) for (var dx = -R; dx <= R; dx++) { var j = i + dy * W + dx; if (A[j] > 0.5) { var dd = dx * dx + dy * dy; sx += dx; sy += dy; cnt++; if (dd < best) { best = dd; bx = dx; by = dy; } } }
      if (!cnt) continue; var dist = Math.sqrt(best), sl = Math.sqrt(sx * sx + sy * sy) || 1, onx = -sx / sl, ony = -sy / sl;
      var lit = onx * LX + ony * LY, lf = sstep(-0.1, 0.8, lit), th = esp * (1.25 - 0.85 * lf) * (0.85 + 0.3 * tn(x / S * 0.12, y / S * 0.12));
      var cov = cl(th + 0.5 - dist, 0, 1); if (cov <= 0) continue;
      var j2 = i + by * W + bx; out[i * 4] = D[j2 * 4] / 255 * 0.3 + 0.025; out[i * 4 + 1] = D[j2 * 4 + 1] / 255 * 0.28 + 0.02; out[i * 4 + 2] = D[j2 * 4 + 2] / 255 * 0.34 + 0.05; out[i * 4 + 3] = cov * (0.95 - 0.4 * lf);
    }
    // contorno interno seletivo e fino: só nas bordas de peças da frente, mais forte na sombra (peças minúsculas não têm)
    var cont = new Int32Array(C.partes.length + 1); for (i = 0; i < N; i++) cont[ID[i]]++;
    for (y = 1; y < Hh - 1; y++) for (x = 1; x < W - 1; x++) {
      i = y * W + x; var id = ID[i]; if (!id) continue;
      var nb = Math.min(ID[i - 1], ID[i + 1], ID[i - W], ID[i + W]); if (nb === id || nb > id || nb === 0 && false) continue;
      if (C.partes[id - 1].linha === false || cont[id] < 700) continue;
      var sh = 1 - DL[i], st = 0.1 + 0.55 * sh * sh; D[i * 4] *= (1 - 0.6 * st); D[i * 4 + 1] *= (1 - 0.58 * st); D[i * 4 + 2] *= (1 - 0.48 * st);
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
