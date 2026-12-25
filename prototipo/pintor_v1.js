// Pintor: motor procedural de ilustração "realismo estilizado".
// Passes: (1) silhueta e máscara por peça -> (2) altura/normais -> (3) iluminação por pixel e materiais ->
// (4) sombras de contato -> (5) pinceladas -> (6) decalques (rosto etc.) -> (7) contornos artísticos -> (8) correção de cor.
// Tudo é gerado por código e "assado" uma vez num canvas; o jogo só desenha o bitmap.
var PintorV1 = (function () {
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
  // ---- construtores de forma (geometria orgânica) ----
  var F = {};
  F.elipse = function (cx, cy, rx, ry, rot) { return function (c) { c.beginPath(); c.ellipse(cx, cy, rx, ry, rot || 0, 0, TAU); c.fill(); }; };
  F.capsula = function (x1, y1, x2, y2, r1, r2) { return function (c) { var a = Math.atan2(y2 - y1, x2 - x1) + 1.5708, ca = Math.cos(a), sa = Math.sin(a); c.beginPath(); c.arc(x1, y1, r1, 0, TAU); c.fill(); c.beginPath(); c.arc(x2, y2, r2, 0, TAU); c.fill(); c.beginPath(); c.moveTo(x1 + ca * r1, y1 + sa * r1); c.lineTo(x2 + ca * r2, y2 + sa * r2); c.lineTo(x2 - ca * r2, y2 - sa * r2); c.lineTo(x1 - ca * r1, y1 - sa * r1); c.closePath(); c.fill(); }; };
  // spline fechada de Catmull-Rom -> Bézier: formas orgânicas a partir de poucos pontos
  F.organica = function (p, tens) {
    tens = tens === undefined ? 0.5 : tens;
    return function (c) { var n = p.length; c.beginPath(); c.moveTo(p[0][0], p[0][1]); for (var i = 0; i < n; i++) { var p0 = p[(i - 1 + n) % n], p1 = p[i], p2 = p[(i + 1) % n], p3 = p[(i + 2) % n]; c.bezierCurveTo(p1[0] + (p2[0] - p0[0]) * tens / 3, p1[1] + (p2[1] - p0[1]) * tens / 3, p2[0] - (p3[0] - p1[0]) * tens / 3, p2[1] - (p3[1] - p1[1]) * tens / 3, p2[0], p2[1]); } c.closePath(); c.fill(); };
  };
  F.poligono = function (p) { return function (c) { c.beginPath(); c.moveTo(p[0][0], p[0][1]); for (var i = 1; i < p.length; i++) c.lineTo(p[i][0], p[i][1]); c.closePath(); c.fill(); }; };
  F.uniao = function () { var l = arguments; return function (c) { for (var i = 0; i < l.length; i++) l[i](c); }; };

  // ---- cores ----
  function hex(h) { return [parseInt(h.substr(1, 2), 16) / 255, parseInt(h.substr(3, 2), 16) / 255, parseInt(h.substr(5, 2), 16) / 255]; }
  var LX = -0.55, LY = -0.62, LZ = 0.56, ln = Math.hypot(LX, LY, LZ); LX /= ln; LY /= ln; LZ /= ln;
  var HX = LX, HY = LY, HZ = LZ + 1, hn = Math.hypot(HX, HY, HZ); HX /= hn; HY /= hn; HZ /= hn;
  var KEY = [1.0, 0.92, 0.78], SOMBRA = [0.46, 0.52, 0.80], RIM = [0.55, 0.78, 1.0];

  // Um passe de superfície: devolve a cor [r,g,b] de um pixel dado normal, albedo e material.
  function sombrear(m, nx, ny, nz, al, px, py, S, part, hn2, out) {
    var ndl = nx * LX + ny * LY + nz * LZ, d, r, g, b, spec = 0, wrap, sm = part.sem * 0.37, ux = px / S, uy = py / S;
    var gr = al[0], gg = al[1], gb = al[2], q;
    var textura = tn(ux * 0.06 + sm, uy * 0.06 + sm * 0.7);
    var v = 0.9 + (textura - 0.5) * 0.9 * (part.variacao === undefined ? 1 : part.variacao) * 0.3; gr *= v; gg *= v * 0.99; gb *= v * 1.01;
    wrap = m === 'pele' ? 0.55 : m === 'tecido' ? 0.42 : m === 'metal' ? 0.1 : 0.2;
    if (m === 'couro') { var bx = tn(ux * 0.14 + sm + 3, uy * 0.14) - 0.5, by = tn(ux * 0.14, uy * 0.14 + sm + 5) - 0.5; nx += bx * 0.9; ny += by * 0.9; q = Math.sqrt(nx * nx + ny * ny + nz * nz); nx /= q; ny /= q; nz /= q; ndl = nx * LX + ny * LY + nz * LZ; var kk = 0.8 + bx * 0.6; gr *= kk; gg *= kk; gb *= kk; }
    else if (m === 'pedra') { var sx = tn(ux * 0.09 + sm, uy * 0.09) - 0.5, sy = tn(ux * 0.09 + 9, uy * 0.09 + sm) - 0.5; nx += sx * 1.6; ny += sy * 1.6; q = Math.sqrt(nx * nx + ny * ny + nz * nz); nx /= q; ny /= q; nz /= q; ndl = nx * LX + ny * LY + nz * LZ; var rg = Math.abs(tn(ux * 0.05 + sm, uy * 0.05 + 3) - 0.5); if (rg < 0.02) { gr *= 0.55; gg *= 0.55; gb *= 0.58; } var tt = 0.85 + sx * 0.7; gr *= tt; gg *= tt; gb *= tt; }
    else if (m === 'madeira') { var ph = part.fluxo || 0, u = ux * Math.cos(ph) + uy * Math.sin(ph), w = u * 1.9 + tn(ux * 0.04 + sm, uy * 0.04) * 6, gk = Math.sin(w) * 0.5 + 0.5; gk *= gk; gr *= 0.78 + gk * 0.38; gg *= 0.78 + gk * 0.36; gb *= 0.8 + gk * 0.3; var fine = tn(u * 1.2 + sm, (ux * -Math.sin(ph) + uy * Math.cos(ph)) * 0.1); gr *= 0.9 + fine * 0.2; gg *= 0.9 + fine * 0.2; gb *= 0.9 + fine * 0.2; }
    else if (m === 'tecido') { var wv = 1 + 0.045 * Math.sin(ux * 2.6) * Math.sin(uy * 2.6); gr *= wv; gg *= wv; gb *= wv; }
    else if (m === 'pele') { var rub = tn(ux * 0.03 + sm, uy * 0.03 + 1); gr *= 1 + (rub - 0.5) * 0.12; gg *= 1 - (rub - 0.5) * 0.08; gb *= 1 - (rub - 0.5) * 0.1; }
    else if (m === 'agua') { nx += Math.sin(ux * 0.55 + uy * 0.35 + sm) * 0.16; ny += Math.sin(uy * 0.9 - ux * 0.2) * 0.16; q = Math.sqrt(nx * nx + ny * ny + nz * nz); nx /= q; ny /= q; nz /= q; ndl = nx * LX + ny * LY + nz * LZ; }
    else if (m === 'cristal') { var th = Math.atan2(ny, nx), ml = Math.sqrt(nx * nx + ny * ny), fq = Math.round(th / (TAU / 7)) * (TAU / 7); ml = ml < 0.35 ? 0.0 : (ml < 0.7 ? 0.55 : 0.9); nx = Math.cos(fq) * ml; ny = Math.sin(fq) * ml; nz = Math.sqrt(Math.max(0.02, 1 - ml * ml)); ndl = nx * LX + ny * LY + nz * LZ; }
    d = cl((ndl + wrap) / (1 + wrap), 0, 1);
    var xk = d * 3.6, ik = Math.floor(xk), dp = (ik + sstep(0.3, 0.7, xk - ik)) / 3.6; d = mix(d, dp, m === 'metal' || m === 'cristal' ? 0.15 : 0.5);
    var amb = 0.7 + 0.3 * (-ny * 0.5 + 0.5);
    r = gr * mix(SOMBRA[0] * 0.64 * amb, KEY[0] * 1.12, d); g = gg * mix(SOMBRA[1] * 0.64 * amb, KEY[1] * 1.12, d); b = gb * mix(SOMBRA[2] * 0.64 * amb, KEY[2] * 1.12, d);
    var ndh = Math.max(0, nx * HX + ny * HY + nz * HZ), om = 1 - nz, fres = om * om * (0.6 + 0.4 * om), rimw = Math.max(0, nx * 0.85 - ny * 0.25) * fres;
    if (m === 'pele') { var t = sstep(-0.15, 0.5, ndl) * (1 - sstep(0.5, 0.95, ndl)); r += gr * 0.34 * t; g += gg * 0.1 * t; b += gb * 0.06 * t; spec = pw(ndh, 16) * 0.13; }
    else if (m === 'tecido') { spec = fres * 0.16; r += gr * spec; g += gg * spec; b += gb * spec; spec = 0; }
    else if (m === 'couro') spec = pw(ndh, 8) * 0.2;
    else if (m === 'madeira') spec = pw(ndh, 16) * 0.1;
    else if (m === 'metal') {
      var ry = 2 * nz * ny, tt2 = ry * 0.5 + 0.5, sky = sstep(0.34, 0.5, 1 - tt2), ground = sstep(0.5, 0.68, tt2), streak = (tn(ux * 0.1 + ry * 1.5 + sm, uy * 0.04) - 0.5) * 0.3;
      var ev = 0.1 + sky * 0.62 + ground * 0.36 + streak, lum = 0.45 * gr + 0.4 * gg + 0.15 * gb;
      r = lum * (0.22 + d * 0.5) + ev * (0.8 + 0.2 * gr) * 0.62 * (0.6 + gr * 0.5); g = lum * (0.24 + d * 0.5) + ev * (0.85 + 0.15 * gg) * 0.62 * (0.6 + gg * 0.5); b = lum * (0.3 + d * 0.5) + ev * 0.95 * 0.66 * (0.6 + gb * 0.5);
      spec = pw(ndh, 64) * 1.0 + pw(ndh, 12) * 0.2;
    } else if (m === 'agua') {
      var ag = 0.5 + 0.5 * ny * 2, rf = sstep(0.2, 0.8, ag); r *= 0.9 + rf * 0.4; g *= 0.95 + rf * 0.35; b *= 1 + rf * 0.2; r += fres * 0.35; g += fres * 0.45; b += fres * 0.5; spec = pw(ndh, 40) * 0.9;
    } else if (m === 'cristal') {
      var inner = nz * nz * 0.4; r += (gr * 0.7 + 0.15) * inner; g += (gg * 0.7 + 0.18) * inner; b += (gb * 0.7 + 0.2) * inner;
      r += fres * 0.45; g += fres * 0.5; b += fres * 0.55; spec = pw(ndh, 64) * 1.3 + pw(ndh, 10) * 0.18;
    }
    var sk = m === 'metal' ? 1 : 0.95; r += spec * sk; g += spec * (m === 'metal' ? 1 : 0.92); b += spec * (m === 'metal' ? 1 : 0.85);
    r += RIM[0] * rimw * 0.5; g += RIM[1] * rimw * 0.5; b += RIM[2] * rimw * 0.55;
    var ao = 0.82 + 0.18 * hn2; out[0] = r * ao; out[1] = g * ao; out[2] = b * ao; out[3] = d;
  }

  // ---- renderização principal ----
  // spec: { w, h, ox, oy, partes:[{id,mat,cor,forma,vol,blur,eixo,fluxo,sombra,pinta,linha,sem}], decalques:fn(ctx,S), seed }
  function renderizar(spec, S) {
    S = S || 2;
    var W = Math.round(spec.w * S), Hh = Math.round(spec.h * S), N = W * Hh, partes = spec.partes;
    var R = new Float32Array(N), G = new Float32Array(N), B = new Float32Array(N), A = new Float32Array(N), ID = new Uint8Array(N), DL = new Float32Array(N);
    var sc = document.createElement('canvas'); sc.width = W; sc.height = Hh; var sx = sc.getContext('2d', { willReadFrequently: true });
    var out = [0, 0, 0, 0], T0 = performance.now(), TT = spec.tempos = {};
    for (var pi = 0; pi < partes.length; pi++) {
      var pt = partes[pi]; pt.sem = pt.sem || (pi * 13 + (spec.seed || 1));
      sx.setTransform(1, 0, 0, 1, 0, 0); sx.clearRect(0, 0, W, Hh); sx.setTransform(S, 0, 0, S, spec.ox * S, spec.oy * S); sx.fillStyle = '#fff'; sx.strokeStyle = '#fff';
      pt.forma(sx);
      var im = sx.getImageData(0, 0, W, Hh).data, x0 = W, x1 = 0, y0 = Hh, y1 = 0, area = 0, i, x, y;
      for (i = 0, y = 0; y < Hh; y++) for (x = 0; x < W; x++, i++) { if (im[i * 4 + 3] > 0) { area++; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } }
      if (area < 4) continue;
      var rad = Math.min(x1 - x0, y1 - y0) / 2 + 1, off = Math.max(1.5, rad * 0.22), pad = Math.ceil(Math.max(rad * (pt.blur || 0.55) * 1.6, off * 1.6 + rad * 0.5)) + 3;
      var rx0 = Math.max(0, x0 - pad), ry0 = Math.max(0, y0 - pad), rx1 = Math.min(W - 1, x1 + pad), ry1 = Math.min(Hh - 1, y1 + pad), rw = rx1 - rx0 + 1, rh = ry1 - ry0 + 1, RN = rw * rh;
      var M = new Float32Array(RN);
      for (y = 0; y < rh; y++) for (x = 0; x < rw; x++) M[y * rw + x] = im[((y + ry0) * W + x + rx0) * 4 + 3] / 255;
      // sombra de contato/oclusão sobre o que já foi pintado
      if (pt.sombra !== false && pi > 0) {
        var SH = new Float32Array(RN), ko = off * 1.6;
        for (y = 0; y < rh; y++) for (x = 0; x < rw; x++) { var m0 = M[y * rw + x]; if (m0 > 0) { var tx = Math.round(x - LX * ko), ty = Math.round(y - LY * ko); if (tx >= 0 && tx < rw && ty >= 0 && ty < rh && SH[ty * rw + tx] < m0) SH[ty * rw + tx] = m0; } }
        blur(SH, rw, rh, Math.max(2, rad * 0.3), 2);
        var ks = pt.sombraForca === undefined ? 0.5 : pt.sombraForca;
        for (y = 0; y < rh; y++) for (x = 0; x < rw; x++) { var sv = SH[y * rw + x], gi = (y + ry0) * W + x + rx0; if (sv > 0.01 && A[gi] > 0) { var f = 1 - ks * sv * A[gi] * (1 - M[y * rw + x]); R[gi] *= f * 0.97; G[gi] *= f * 0.985; B[gi] *= f; } }
      }
      // altura (cúpula) a partir da máscara
      var Z = Float32Array.from(M); blur(Z, rw, rh, Math.max(2, rad * (pt.blur || 0.55)), 2);
      var vol = (pt.vol === undefined ? 1 : pt.vol) * rad * 0.95, hmax = 0, q;
      for (q = 0; q < RN; q++) if (Z[q] > hmax) hmax = Z[q];
      for (q = 0; q < RN; q++) Z[q] = Math.sqrt(Math.max(0, Z[q] / (hmax || 1))) * vol;
      var al = hex(pt.cor);
      for (var yp = 1; yp < rh - 1; yp++) for (var xp = 1; xp < rw - 1; xp++) {
        var ip = yp * rw + xp, a2 = M[ip]; if (a2 <= 0.01) continue;
        var gx = (Z[ip + 1] - Z[ip - 1]) * 0.5, gy = (Z[ip + rw] - Z[ip - rw]) * 0.5, nxx = -gx, nyy = -gy, nzz = 1, ql = Math.hypot(nxx, nyy, nzz); nxx /= ql; nyy /= ql; nzz /= ql;
        var gxp = xp + rx0, gyp = yp + ry0, gi2 = gyp * W + gxp, cor = al; if (pt.textura) cor = pt.textura(gxp / S - spec.ox, gyp / S - spec.oy, al);
        sombrear(pt.mat, nxx, nyy, nzz, cor, gxp, gyp, S, pt, Z[ip] / (vol || 1), out);
        R[gi2] = out[0] * a2 + R[gi2] * (1 - a2); G[gi2] = out[1] * a2 + G[gi2] * (1 - a2); B[gi2] = out[2] * a2 + B[gi2] * (1 - a2); DL[gi2] = out[3] * a2 + DL[gi2] * (1 - a2);
        A[gi2] = a2 + A[gi2] * (1 - a2); if (a2 > 0.5) ID[gi2] = pi + 1;
      }
    }
    TT.partes = performance.now() - T0; T0 = performance.now();
    // ---- imagem iluminada ----
    var cv = document.createElement('canvas'); cv.width = W; cv.height = Hh; var cx = cv.getContext('2d', { willReadFrequently: true });
    var img = cx.createImageData(W, Hh), D = img.data;
    for (var n = 0; n < N; n++) { var aa = A[n]; D[n * 4] = cl(R[n] * 255, 0, 255); D[n * 4 + 1] = cl(G[n] * 255, 0, 255); D[n * 4 + 2] = cl(B[n] * 255, 0, 255); D[n * 4 + 3] = aa * 255; }
    cx.putImageData(img, 0, 0);
    TT.imagem = performance.now() - T0; T0 = performance.now();
    pinceladas(cx, spec, partes, ID, R, G, B, DL, W, Hh, S);
    TT.pinceladas = performance.now() - T0; T0 = performance.now();
    if (spec.decalques) { cx.save(); cx.setTransform(S, 0, 0, S, spec.ox * S, spec.oy * S); spec.decalques(cx, S); cx.restore(); }
    acabamento(cx, spec, ID, DL, W, Hh, S);
    TT.acabamento = performance.now() - T0;
    return cv;
  }

  // ---- pinceladas: curvas que seguem a superfície ----
  function pinceladas(cx, spec, partes, ID, R, G, B, DL, W, Hh, S) {
    var rnd = rng((spec.seed || 1) * 977), idx = [], i;
    for (i = 0; i < partes.length; i++) idx.push([]);
    for (i = 0; i < ID.length; i++) if (ID[i]) idx[ID[i] - 1].push(i);
    cx.save(); cx.lineCap = 'round';
    for (var p = 0; p < partes.length; p++) {
      var pt = partes[p], L = idx[p]; if (pt.pinta === false || L.length < 30) continue;
      var escalas = [[11, 5.5, 0.22, 0.016], [5, 2.6, 0.38, 0.03]];
      if (pt.mat === 'metal' || pt.mat === 'cristal') escalas = [[7, 2.2, 0.3, 0.012]];
      if (pt.mat === 'pele') escalas = [[11, 6, 0.2, 0.012], [5, 2.6, 0.26, 0.016]];
      for (var e = 0; e < escalas.length; e++) {
        var len = escalas[e][0] * S / 2.5, wd = escalas[e][1] * S / 2.5, alp = escalas[e][2], dens = escalas[e][3] * (pt.pincel || 1), cnt = Math.round(L.length * dens * (2.5 / S) * (2.5 / S) * 3);
        for (var s = 0; s < cnt; s++) {
          var ii = L[Math.floor(rnd() * L.length)], x = ii % W, y = (ii / W) | 0, ang;
          // direção: ao longo do eixo da peça, ou contornando o volume
          var gx = DL[Math.min(ii + 1, ID.length - 1)] - DL[Math.max(ii - 1, 0)], gy = DL[Math.min(ii + W, ID.length - 1)] - DL[Math.max(ii - W, 0)];
          if (pt.fluxo !== undefined && pt.fluxo !== null) ang = pt.fluxo + (rnd() - 0.5) * 0.5;
          else if (Math.hypot(gx, gy) > 0.02) ang = Math.atan2(gx, -gy) + (rnd() - 0.5) * 0.5; else ang = (pt.eixo || 0.6) + (rnd() - 0.5) * 0.8;
          var l = len * (0.6 + rnd() * 0.8), dx = Math.cos(ang) * l / 2, dy = Math.sin(ang) * l / 2, ok = true;
          for (var t = -1; t <= 1; t += 1) { var qx = Math.round(x + dx * t), qy = Math.round(y + dy * t); if (qx < 0 || qy < 0 || qx >= W || qy >= Hh || ID[qy * W + qx] !== p + 1) { ok = false; break; } }
          if (!ok) continue;
          var v = 1 + (rnd() - 0.5) * 0.22, tone = (rnd() - 0.5) * 0.05;
          var rr = cl((R[ii] * v + tone) * 255, 0, 255), gg = cl((G[ii] * v + tone * 0.8) * 255, 0, 255), bb = cl((B[ii] * v - tone * 0.5) * 255, 0, 255);
          cx.strokeStyle = 'rgba(' + (rr | 0) + ',' + (gg | 0) + ',' + (bb | 0) + ',' + (alp * (0.7 + rnd() * 0.6)).toFixed(3) + ')'; cx.lineWidth = wd * (0.7 + rnd() * 0.6);
          cx.beginPath(); cx.moveTo(x - dx, y - dy); cx.quadraticCurveTo(x + (rnd() - 0.5) * l * 0.35, y + (rnd() - 0.5) * l * 0.35, x + dx, y + dy); cx.stroke();
        }
      }
    }
    cx.restore();
  }

  // ---- contornos artísticos + correção final de cor ----
  function acabamento(cx, spec, ID, DL, W, Hh, S) {
    var img = cx.getImageData(0, 0, W, Hh), D = img.data, N = W * Hh, i;
    var A = new Float32Array(N), Cr = new Float32Array(N), Cg = new Float32Array(N), Cb = new Float32Array(N);
    for (i = 0; i < N; i++) { var a = D[i * 4 + 3] / 255; A[i] = a; Cr[i] = D[i * 4] / 255 * a; Cg[i] = D[i * 4 + 1] / 255 * a; Cb[i] = D[i * 4 + 2] / 255 * a; }
    var rb = Math.max(2, Math.round((spec.contorno || 1.5) * S)), Bl = Float32Array.from(A); blur(Bl, W, Hh, rb, 2);
    blur(Cr, W, Hh, rb, 1); blur(Cg, W, Hh, rb, 1); blur(Cb, W, Hh, rb, 1);
    var out = new Float32Array(N * 4), rn = rng(31);
    // contorno externo: espessura e força variam com a luz (lado iluminado = linha fina/perdida)
    for (var y = 1; y < Hh - 1; y++) for (var x = 1; x < W - 1; x++) {
      i = y * W + x; if (A[i] > 0.97) continue;
      var bgx = Bl[i + 1] - Bl[i - 1], bgy = Bl[i + W] - Bl[i - W], gl = Math.hypot(bgx, bgy); if (gl < 1e-5) continue;
      var onx = -bgx / gl * -1, ony = -bgy / gl * -1; // aponta para fora da forma
      onx = bgx / gl; ony = bgy / gl; onx = -onx; ony = -ony;
      var lit = onx * LX + ony * LY, lf = sstep(-0.2, 0.85, lit), thr = 0.10 + 0.20 * lf + (tn(x / S * 0.08, y / S * 0.08) - 0.5) * 0.12;
      var s = sstep(thr, thr + 0.1, Bl[i]) * (1 - A[i]); if (s <= 0) continue;
      var ba = Bl[i] || 1e-4; var cr = Cr[i] / ba, cg = Cg[i] / ba, cb = Cb[i] / ba;
      out[i * 4] = cr * 0.3 + 0.02; out[i * 4 + 1] = cg * 0.28 + 0.015; out[i * 4 + 2] = cb * 0.34 + 0.05; out[i * 4 + 3] = s * (0.95 - 0.35 * lf);
    }
    // contorno interno seletivo: só na borda de peças da frente, mais forte no lado em sombra
    for (y = 1; y < Hh - 1; y++) for (x = 1; x < W - 1; x++) {
      i = y * W + x; var id = ID[i]; if (!id) continue;
      var nb = Math.min(ID[i - 1] || 255, ID[i + 1] || 255, ID[i - W] || 255, ID[i + W] || 255); var nbm = Math.min(ID[i - 1], ID[i + 1], ID[i - W], ID[i + W]);
      if (nbm === id || nbm === 0 && false) continue; if (nbm > id) continue;
      if (spec.partes[id - 1].linha === false) continue;
      var sh = 1 - DL[i], st = 0.25 + 0.7 * sh * sh; D[i * 4] *= (1 - 0.62 * st); D[i * 4 + 1] *= (1 - 0.6 * st); D[i * 4 + 2] *= (1 - 0.5 * st);
    }
    // composição final + gradação (tons divididos: sombras frias, luzes quentes)
    var dr = rng(7);
    for (i = 0; i < N; i++) {
      var oa = out[i * 4 + 3], a0 = D[i * 4 + 3] / 255, r = D[i * 4] / 255, g = D[i * 4 + 1] / 255, b = D[i * 4 + 2] / 255, fa = a0;
      if (oa > 0) { var na = oa + a0 * (1 - oa); r = (out[i * 4] * oa + r * a0 * (1 - oa)) / na; g = (out[i * 4 + 1] * oa + g * a0 * (1 - oa)) / na; b = (out[i * 4 + 2] * oa + b * a0 * (1 - oa)) / na; fa = na; }
      if (fa <= 0) { D[i * 4 + 3] = 0; continue; }
      var lum = 0.3 * r + 0.59 * g + 0.11 * b, c2 = sstep(0, 1, lum); r = mix(r, mix(r, r * 1.0, 0) , 0);
      var tl = 1 - sstep(0.1, 0.55, lum), th = sstep(0.5, 0.95, lum);
      r += -0.02 * tl + 0.05 * th; g += 0.0 * tl + 0.02 * th; b += 0.05 * tl - 0.03 * th;
      var sat = 1.1; r = lum + (r - lum) * sat; g = lum + (g - lum) * sat; b = lum + (b - lum) * sat;
      r = (r - 0.5) * 1.07 + 0.5; g = (g - 0.5) * 1.07 + 0.5; b = (b - 0.5) * 1.07 + 0.5;
      var dn = (dr() - 0.5) * 0.012; D[i * 4] = cl((r + dn) * 255, 0, 255); D[i * 4 + 1] = cl((g + dn) * 255, 0, 255); D[i * 4 + 2] = cl((b + dn) * 255, 0, 255); D[i * 4 + 3] = fa * 255;
    }
    cx.putImageData(img, 0, 0);
  }
  return { renderizar: renderizar, forma: F, ruido: fbm, rng: rng, hex: hex, blur: blur };
})();
