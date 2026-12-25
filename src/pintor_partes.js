// Pintor: construtores reutilizáveis de partes do corpo (rosto, mão, cabelo). Cada construtor devolve uma lista de
// peças do motor (com caixa delimitadora para acelerar a rasterização). Requer pintor.js.
(function () {
  var P = Pintor, f = P.forma;
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rr(seed) { return P.rng(seed || 1); }
  // ---- peças com caixa ----
  function bbPts(pts, m) { var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; pts.forEach(function (p) { var r = (p[2] || 0) + (m || 0); x0 = Math.min(x0, p[0] - r); y0 = Math.min(y0, p[1] - r); x1 = Math.max(x1, p[0] + r); y1 = Math.max(y1, p[1] + r); }); return [x0 - 1, y0 - 1, x1 + 1, y1 + 1]; }
  function tubo(pts, extra, tens) { return Object.assign({ forma: f.tubo(pts, tens), caixa: bbPts(pts, 1.5) }, extra); }
  function elip(x, y, rx, ry, extra, rot) { var m = Math.max(rx, ry) + 0.8; return Object.assign({ forma: f.elipse(x, y, rx, ry, rot), caixa: [x - m, y - m, x + m, y + m] }, extra); }
  function org(pts, extra, tens) { var b = bbPts(pts.map(function (p) { return [p[0], p[1], 0]; }), 0), w = b[2] - b[0], h = b[3] - b[1], m = Math.max(w, h) * 0.12 + 1; return Object.assign({ forma: f.organica(pts, tens), caixa: [b[0] - m, b[1] - m, b[2] + m, b[3] + m] }, extra); }
  function mixc(a, b, t) { var A = P.hex(a), B = P.hex(b); function h(v) { v = Math.round(clamp(v, 0, 1) * 255); return (v < 16 ? '0' : '') + v.toString(16); } return '#' + h(A[0] + (B[0] - A[0]) * t) + h(A[1] + (B[1] - A[1]) * t) + h(A[2] + (B[2] - A[2]) * t); }
  P.cor = { mix: mixc };

  // =================== ROSTO ===================
  // o: {cx,cy,larg,alt,pele,pele2,dir(-1..1),iris,expressao:'doce'|'serio'|'bravo',olho:'#f6f0e6',sobr,labio,boca:{visivel,aberta},cilios,nariz:{tam}}
  // Gera, sobre a cabeça já existente, relevo (sobrancelhas, maçãs, órbitas, nariz, lábios) e olhos com pálpebras em geometria.
  P.Rosto = function (o) {
    var cx = o.cx, cy = o.cy, W = o.larg, H = o.alt, d = (o.dir || 0) * W * 0.07, parts = [], pele = o.pele, pele2 = o.pele2 || P.cor.mix(pele, '#a05030', 0.35);
    var ew = W * (o.olhoW || 0.255), eh = W * (o.olhoH || 0.15), sep = W * 0.46, ey = cy + H * (o.olhoY === undefined ? -0.04 : o.olhoY), exs = [cx + d - sep / 2, cx + d + sep / 2], expr = o.expressao || 'serio';
    var MK = o.marcos || null, AN = !!(MK && o.anatomico), eys = [ey, ey];
    if (MK) { exs = [MK.olhoE[0], MK.olhoD[0]]; eys = [MK.olhoE[1], MK.olhoD[1]]; if (MK.olhoLarg) ew = MK.olhoLarg; if (MK.olhoAlt) eh = MK.olhoAlt; ey = (eys[0] + eys[1]) / 2; }
    var tintaRef = function (x, yy, al) { return tinta(x, yy, al); }, altura = [], socket = P.cor.mix(pele, '#b0603a', 0.28), corLabio = o.labio || P.cor.mix(pele, '#c04050', 0.55);
    // relevo geral: arcada superciliar e maçãs do rosto
    if (!AN) exs.forEach(function (ex, i) {
      var ey = eys[i], lado = i ? 1 : -1;
      altura.push(tubo([[ex - lado * ew * 0.62, ey - eh * 1.25, W * 0.05], [ex, ey - eh * 1.5, W * 0.06], [ex + lado * ew * 0.66, ey - eh * 1.2, W * 0.045]], { mat: 'pele', cor: pele, vol: 0.5, soloAltura: true, blur: 0.8 }));
      altura.push(elip(ex + lado * W * 0.03, ey + eh * 2.35, W * 0.13, W * 0.085, { mat: 'pele', cor: pele, vol: 0.5, soloAltura: true, blur: 0.9 }));
      // órbita: leve depressão ao redor do olho (dá profundidade sem escurecer à toa)
      altura.push(org([[ex - ew * 0.8, ey + eh * 0.1], [ex - ew * 0.4, ey - eh * 1.05], [ex + ew * 0.45, ey - eh * 1.05], [ex + ew * 0.82, ey + eh * 0.1], [ex + ew * 0.4, ey + eh * 1.05], [ex - ew * 0.4, ey + eh * 1.05]], { mat: 'pele', cor: socket, vol: -0.85, soloAltura: true, blur: 0.95 }));
    });
    // olhos: globo (esfera) + íris + pupila + brilho; as pálpebras (geometria) por cima recortam naturalmente
    exs.forEach(function (ex, i) {
      var ey = eys[i], lado = i ? 1 : -1, ix = ex + (o.olhar || 0.8) * ew * 0.12 * (o.dir ? Math.sign(o.dir) : 1) + d * 0.1, ir = eh * 0.6, iy = ey + eh * 0.04;
      parts.push(elip(ex, ey, ew / 2, eh / 2 + 0.4, { mat: 'pele', cor: o.olho || '#f4eee4', vol: 0.9, pinta: false, linha: false, sombra: false, blur: 0.9 }));
      parts.push(elip(ix, iy, ir * 0.98, ir * 1.04, { mat: 'pele', cor: o.iris || '#6a4222', vol: 0.5, pinta: false, linha: false, sombra: false, blur: 0.9 }));
      parts.push(elip(ix, iy, ir * 0.9, ir * 0.9, { mat: 'liso', cor: P.cor.mix(o.iris || '#6a4222', '#e8c890', 0.28), pinta: false, linha: false, sombra: false, vol: 0.2 }));
      parts.push(elip(ix + 0.1, iy + 0.1, ir * 0.5, ir * 0.55, { mat: 'liso', cor: '#0a0504', pinta: false, linha: false, sombra: false, vol: 0.2 }));
      // pálpebra superior: crescente que cobre o topo do globo (mais baixa na ponta interna se "bravo")
      var inner = lado * -1, cov = MK && MK.palpebra !== undefined ? MK.palpebra : expr === 'bravo' ? 0.34 : expr === 'doce' ? 0.2 : 0.27, bx = ex + lado * ew * 0.55 * (-0) ;
      var oc = [ex - ew * 0.58, ey + eh * 0.12], ic = [ex + ew * 0.58, ey + eh * 0.12];
      var brav = MK && MK.palpebraInt !== undefined ? eh * MK.palpebraInt : expr === 'bravo' ? eh * 0.22 : 0, doce = expr === 'doce' ? -eh * 0.1 : 0, ci = lado > 0 ? ic : oc, co = lado > 0 ? oc : ic; // ci = canto interno (perto do nariz)
      var edge = [[oc[0], oc[1] + (lado > 0 ? -brav * 0 : 0)], [ex - ew * 0.3, ey - eh * cov - (lado > 0 ? 0 : brav) * 0.6], [ex, ey - eh * (cov + 0.06) + doce], [ex + ew * 0.3, ey - eh * cov - (lado > 0 ? brav : 0) * 0.6], [ic[0], ic[1]]];
      var arco = [[oc[0] - 0.6, oc[1] - 0.3], [ex - ew * 0.34, ey - eh * 1.05], [ex, ey - eh * 1.28], [ex + ew * 0.34, ey - eh * 1.05], [ic[0] + 0.6, ic[1] - 0.3]];
      var lid = arco.concat(edge.slice().reverse().slice(1, 4));
      parts.push(org(lid, { mat: 'pele', cor: pele, vol: 0.45, relevo: true, pinta: false, linha: false, sombra: true, sombraForca: 0.55, blur: 0.6, textura: tintaRef }, 0.45));
      parts.push(tubo(edge.map(function (p, k) { return [p[0], p[1], (k === 0 || k === 4) ? 0.35 : 0.62]; }), { mat: 'liso', cor: '#2a140a', pinta: false, linha: false, sombra: false, vol: 0.2 }, 0.5));
      if (o.cilios) parts.push(tubo(lado < 0 ? [[edge[0][0] - 0.2, edge[0][1] - 0.4, 0.4], [edge[0][0] - 1.5, edge[0][1] - 1.5, 0.3]] : [[edge[4][0] + 0.2, edge[4][1] - 0.4, 0.4], [edge[4][0] + 1.5, edge[4][1] - 1.5, 0.3]], { mat: 'liso', cor: '#2a140a', pinta: false, linha: false, sombra: false, vol: 0.2 }));
      // pálpebra inferior: faixa fina com realce na borda
      var low = [[oc[0], oc[1] + 0.2], [ex - ew * 0.3, ey + eh * 0.62], [ex, ey + eh * 0.7], [ex + ew * 0.3, ey + eh * 0.62], [ic[0], ic[1] + 0.2], [ex + ew * 0.3, ey + eh * 1.15], [ex, ey + eh * 1.28], [ex - ew * 0.3, ey + eh * 1.15]];
      parts.push(org(low, { mat: 'pele', cor: pele, vol: 0.2, relevo: true, pinta: false, linha: false, sombra: false, blur: 0.95, textura: tintaRef }, 0.45));
      // brilho do olho (dentro do visível)
      parts.push(elip(ix - ir * 0.34, iy - ir * 0.4, ir * 0.3, ir * 0.3, { mat: 'liso', cor: '#ffffff', pinta: false, linha: false, sombra: false, vol: 0.2 }));
      parts.push(elip(ix + ir * 0.38, iy + ir * 0.34, ir * 0.14, ir * 0.14, { mat: 'liso', cor: '#fff8f0', pinta: false, linha: false, sombra: false, vol: 0.2 }));
    });
    // sobrancelhas: finas, seguindo a arcada; a ponta interna sobe (doce) ou desce (bravo)
    if (o.sobr !== false) exs.forEach(function (ex, i) {
      var ey = eys[i], lado = i ? 1 : -1, esp = (o.sobrEsp || 0.036) * W, by = ey - eh * (expr === 'doce' ? 1.5 : 1.4), tilt = expr === 'bravo' ? 1 : expr === 'doce' ? -0.7 : 0.1;
      var xi = ex - lado * ew * 0.62, xo = ex + lado * ew * 0.74, bI = [xi, by + tilt * eh * 0.5], bP = [ex - lado * ew * 0.05, by - eh * 0.22 + tilt * eh * 0.05], bO = [xo, by + eh * 0.12 - tilt * eh * 0.2];
      if (MK && MK.sobrInt) { bI = MK.sobrInt[i]; bP = MK.sobrPico[i]; bO = MK.sobrExt[i]; } // expressão = deslocamento dos marcos
      parts.push(tubo([[bI[0], bI[1], esp * 0.85], [bP[0], bP[1], esp], [bO[0], bO[1], esp * 0.45]], { mat: 'cabelo', cor: o.sobr || '#4a2a14', vol: 0.5, pinta: false, linha: false, sombraForca: 0.3, fluxo: -lado * 0.15, variacao: 0.5 }, 0.5));
    });
    // nariz: ponte + ponta + asas + narinas (relevo; a luz modela)
    var nt = (o.nariz && o.nariz.tam) || 1, nx = cx + d * 1.15, nTop = ey + eh * 0.35, nBot = cy + H * (o.narizY === undefined ? 0.2 : o.narizY), nw = W * 0.062 * nt;
    if (MK && MK.nariz) { nx = MK.nariz.x; nTop = MK.nariz.topo; nBot = MK.nariz.base; nw = MK.nariz.larg; }
    if (!AN) altura.push(tubo([[nx, nTop, nw * 0.52], [nx + d * 0.05, (nTop + nBot) / 2, nw * 0.7], [nx, nBot - nw * 0.55, nw * 0.95]], { mat: 'pele', cor: pele, vol: 0.75, soloAltura: true, blur: 0.8 }));
    if (!AN) [-1, 1].forEach(function (s) { altura.push(elip(nx + s * nw * 1.08, nBot - nw * 0.18, nw * 0.72, nw * 0.62, { mat: 'pele', cor: pele, vol: 0.5, soloAltura: true, blur: 0.8 })); });
    if (!AN) altura.push(elip(nx, nBot - nw * 0.05, nw * 1.0, nw * 0.88, { mat: 'pele', cor: pele, vol: 1.2, soloAltura: true, blur: 0.85 }));
    [-1, 1].forEach(function (s) { parts.push(elip(nx + s * nw * 0.52, nBot + nw * 0.32, nw * 0.3, nw * 0.2, { mat: 'liso', cor: P.cor.mix(pele2, '#2a0e06', 0.55), pinta: false, linha: false, sombra: false, vol: 0.2 })); });
    // boca: sulco, lábios com volume, linha de contato, cantos e queixo
    var b = o.boca || {}, my = cy + H * (o.bocaY === undefined ? 0.36 : o.bocaY), mw = W * (b.larg || 0.27), mx = cx + d * 1.1;
    if (MK && MK.boca) { mx = MK.boca[0]; my = MK.boca[1]; mw = MK.comissuraD[0] - MK.comissuraE[0]; }
    if (!AN) altura.push(elip(mx, my - H * 0.075, W * 0.032, H * 0.05, { mat: 'pele', cor: pele, vol: -0.4, soloAltura: true, blur: 0.9 })); // filtro
    if (!AN) altura.push(elip(mx, my + H * 0.115, W * 0.15, H * 0.05, { mat: 'pele', cor: pele, vol: -0.35, soloAltura: true, blur: 0.9 })); // sulco do queixo
    if (b.visivel !== false) {
      var sm = expr === 'doce' ? 0.34 : expr === 'bravo' ? -0.12 : 0, lh = H * 0.052; if (MK && MK.comissuraE) sm = (my - (MK.comissuraE[1] + MK.comissuraD[1]) / 2) / (H * 0.2);
      var lip = (b.aberta ? 0.1 : 0.0) * H;
      parts.push(org([[mx - mw / 2, my - sm * H * 0.2], [mx - mw * 0.2, my - lh * 1.05], [mx - mw * 0.05, my - lh * 0.82], [mx + mw * 0.05, my - lh * 0.82], [mx + mw * 0.2, my - lh * 1.05], [mx + mw / 2, my - sm * H * 0.2], [mx, my + lip * 0.05]], { mat: 'pele', cor: P.cor.mix(corLabio, '#6a2030', 0.2), vol: 0.55, relevo: true, pinta: false, linha: false, sombra: false, blur: 0.7 }, 0.45));
      if (b.aberta) parts.push(org([[mx - mw * 0.42, my + 0.2], [mx, my - lh * 0.3], [mx + mw * 0.42, my + 0.2], [mx, my + lh * 1.5]], { mat: 'liso', cor: '#4a0e14', pinta: false, linha: false, sombra: false, vol: 0.2 }, 0.5));
      parts.push(org([[mx - mw * 0.46, my + lip * 0.1], [mx - mw * 0.2, my + lh * 0.9 + lip], [mx, my + lh * 1.5 + lip], [mx + mw * 0.2, my + lh * 0.9 + lip], [mx + mw * 0.46, my + lip * 0.1], [mx, my + lh * 0.1]], { mat: 'pele', cor: corLabio, vol: 0.7, relevo: true, pinta: false, linha: false, sombra: true, sombraForca: 0.4, blur: 0.7 }, 0.45));
      parts.push(tubo([[mx - mw / 2, my - sm * H * 0.16, 0.3], [mx - mw * 0.22, my + lip * 0.02 + H * 0.004, 0.4], [mx + mw * 0.22, my + lip * 0.02 + H * 0.004, 0.4], [mx + mw / 2, my - sm * H * 0.16, 0.3]], { mat: 'liso', cor: P.cor.mix(corLabio, '#2a0a10', 0.7), pinta: false, linha: false, sombra: false, vol: 0.2 }, 0.5));
      if (!AN) [-1, 1].forEach(function (s) { altura.push(elip(mx + s * mw * 0.56, my - sm * H * 0.1, W * 0.022, H * 0.03, { mat: 'pele', cor: pele, vol: -0.3, soloAltura: true, blur: 0.9 })); });
    }
    // tinta contínua do rosto (gaussianas suaves): sem bordas, aplicada na textura da peça-base
    // guias de luz anatômicas: manchas suaves e largas de sombra fria / calor / realce que descrevem os planos do rosto (visíveis em tamanho normal)
    var TF = o.tintaFixa === undefined ? 0.4 : o.tintaFixa, tintas = [], FRIO = [0.9, 0.86, 1.0], QUENTE = [1.06, 0.86, 0.82], LUZ = [1.05, 1.04, 0.99];
    exs.forEach(function (ex, i) {
      var lado = i ? 1 : -1;
      tintas.push([ex + lado * W * 0.06, ey + eh * 2.8, W * 0.22, 0.2, QUENTE]);          // bochechas: calor
      tintas.push([ex, ey + eh * 0.15, ew * 1.15, 0.2, FRIO]);                              // órbita: sombra fria
      tintas.push([ex - lado * W * 0.02, ey - eh * 2.3, W * 0.2, 0.14, LUZ]);               // arcada/testa: luz
      tintas.push([nx - lado * nw * 2.3, (nTop + nBot) / 2, nw * 1.6, 0.18, FRIO]);          // lado do nariz: sombra fria
      tintas.push([cx + lado * W * 0.44, cy + H * 0.05, W * 0.16, 0.12, FRIO]);              // contorno do rosto no lado oposto à luz
    });
    tintas.push([nx, nBot - nw * 0.1, nw * 1.3, 0.2, QUENTE]);                              // ponta do nariz: calor
    tintas.push([mx, my + H * 0.02, mw * 1.0, 0.1, QUENTE]);                                 // entorno da boca
    tintas.push([mx, my + H * 0.2, mw * 0.9, 0.16, FRIO]);                                   // sob o lábio/queixo: sombra fria
    tintas.push([nx, nBot + nw * 1.5, nw * 1.4, 0.14, FRIO]);                                // sob o nariz
    function tinta(x, yy, al) { var r = al[0], g = al[1], b = al[2]; for (var i = 0; i < tintas.length; i++) { var t = tintas[i], dx = x - t[0], dy = yy - t[1], w = Math.exp(-(dx * dx + dy * dy) / (2 * t[2] * t[2] * 0.5)) * t[3] * 3.5 * TF; if (w > 0.004) { r += (r * t[4][0] - r) * w; g += (g * t[4][1] - g) * w; b += (b * t[4][2] - b) * w; } } return [r, g, b]; }
    return { altura: altura, feicoes: parts, tinta: tinta, anat: { tipo: 'rosto', cx: cx, cy: cy, larg: W, alt: H } };
  };

  // =================== CRISTAL (faces poligonais independentes + volume interno) ===================
  // Camadas (de trás para a frente): núcleo escuro e saturado; facetas internas (as faces de trás vistas através do cristal, deslocadas = refração
  // estilizada, com normais espelhadas e cor mais clara = luz transmitida); faces da frente translúcidas (alfa ~0,8) com normal, cor e luz próprias.
  // Cada face da frente recebe cor "transmitida" das vizinhas junto às arestas compartilhadas e um foco de luz interna. A silhueta é a original.
  P.Cristal = function (o) {
    var x = o.x, h = o.h, w = o.w, incl = o.incl || 0, rnd = P.rng(o.seed || 3), cor = o.cor || '#7ad8f0', hx = P.hex;
    var L0 = [x - w, 0], R0 = [x + w, 0], L1 = [x - w * 0.55 + incl, -h * 0.78], R1 = [x + w * 0.5 + incl, -h * 0.74], T = [x + incl * 0.6, -h];
    var n = o.n || Math.max(3, Math.min(5, Math.round(w / 1.9))), parts = [], cxm = x + incl * 0.3;
    function lp(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; }
    function distSeg(px, py, a, b) { var dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy || 1, t = clamp(((px - a[0]) * dx + (py - a[1]) * dy) / l2, 0, 1), qx = a[0] + dx * t - px, qy = a[1] + dy * t - py; return Math.sqrt(qx * qx + qy * qy); }
    var Bs = [], Ss = [], faces = [], k;
    for (k = 0; k <= n; k++) { Bs.push(lp(L0, R0, k / n)); Ss.push(lp(L1, R1, k / n)); }
    for (k = 0; k < n; k++) { var tt = (k + 0.5) / n; faces.push({ pts: [Bs[k], Bs[k + 1], Ss[k + 1], Ss[k]], nx: -0.82 + 1.64 * tt + (rnd() - 0.5) * 0.14, ny: 0.1 + (rnd() - 0.5) * 0.12, mc: rnd() < 0.5 ? '#ffffff' : '#4a8ad8', ma: 0.08 + rnd() * 0.12, tipo: 'corpo', k: k }); }
    for (k = 0; k < n; k++) { var t2 = (k + 0.5) / n; faces.push({ pts: [T, Ss[k], Ss[k + 1]], nx: -0.7 + 1.4 * t2 + (rnd() - 0.5) * 0.14, ny: -0.5 - rnd() * 0.18, mc: '#ffffff', ma: 0.14 + rnd() * 0.14, tipo: 'ponta', k: k }); }
    faces.forEach(function (f2) { f2.cor = P.cor.mix(cor, f2.mc, f2.ma); f2.rgb = hx(f2.cor); f2.edges = []; });
    function viz(f2, a, b, g) { if (g) f2.edges.push({ a: a, b: b, c: g.rgb }); }
    for (k = 0; k < n; k++) { // vizinhança: corpo k<->k±1, corpo k<->ponta k, ponta k<->k±1
      var cb = faces[k], pt2 = faces[n + k];
      viz(cb, Bs[k], Ss[k], faces[k - 1]); viz(cb, Bs[k + 1], Ss[k + 1], faces[k + 1] && k + 1 < n ? faces[k + 1] : null); viz(cb, Ss[k], Ss[k + 1], pt2);
      viz(pt2, T, Ss[k], k > 0 ? faces[n + k - 1] : null); viz(pt2, T, Ss[k + 1], k + 1 < n ? faces[n + k + 1] : null); viz(pt2, Ss[k], Ss[k + 1], cb);
    }
    function bb(pts) { return bbPts(pts.map(function (q) { return [q[0], q[1], 0]; }), 0.8); }
    function nz3(nx, ny) { return Math.sqrt(Math.max(0.05, 1 - nx * nx - ny * ny)); }
    // 1) núcleo: toda a silhueta, escuro e saturado (profundidade)
    var sil = [L0, L1, T, R1, R0];
    parts.push({ mat: 'cristal', facetas: false, normal: [0.05, 0.0, 0.998], cor: P.cor.mix(cor, '#1f5fb0', 0.4), forma: f.poligono(sil), caixa: bb(sil), vol: 0, sombra: false, pinta: false, linha: false });
    // 2) faces de trás vistas através: encolhidas, deslocadas (refração), normais espelhadas, mais claras
    var dxr = w * 0.3, dyr = h * 0.035, ccx = cxm, ccy = -h * 0.42;
    for (k = 0; k < n; k++) {
      var fb = faces[k], pin = fb.pts.map(function (q) { return [ccx + (q[0] - ccx) * 0.7 + dxr, ccy + (q[1] - ccy) * 0.78 + dyr]; });
      var nxb = -fb.nx * 0.85, nyb = 0.18;
      parts.push({ mat: 'cristal', facetas: false, normal: [nxb, nyb, nz3(nxb, nyb)], cor: P.cor.mix(P.cor.mix(cor, '#ffffff', 0.42), rnd() < 0.5 ? '#7affe8' : '#a8b8ff', 0.3), forma: f.poligono(pin), caixa: bb(pin), vol: 0, sombra: false, pinta: false, linha: false });
    }
    // 3) faces da frente: translúcidas, com transmissão de cor entre vizinhas e foco de luz interna
    faces.forEach(function (fc) {
      var nz = nz3(fc.nx, fc.ny), cx0 = 0, cy0 = 0; fc.pts.forEach(function (q) { cx0 += q[0]; cy0 += q[1]; }); cx0 /= fc.pts.length; cy0 /= fc.pts.length;
      var top = fc.pts.reduce(function (m, q) { return q[1] < m[1] ? q : m; }, fc.pts[0]), bot = fc.pts.reduce(function (m, q) { return q[1] > m[1] ? q : m; }, fc.pts[0]);
      var tex = function (ux, uy, al) {
        var r = al[0], g = al[1], b = al[2];
        for (var i = 0; i < fc.edges.length; i++) { var e = fc.edges[i], d = distSeg(ux, uy, e.a, e.b), wt = Math.exp(-(d * d) / (2 * 0.6 * 0.6)) * 0.4; r += (e.c[0] - r) * wt; g += (e.c[1] - g) * wt; b += (e.c[2] - b) * wt; }
        var gx = (ux - cxm) / (w * 1.3), gy = (uy + h * 0.28) / (h * 0.55), gl = Math.exp(-(gx * gx + gy * gy) * 0.9) * 0.3; r += (1 - r) * gl * 0.45; g += (1 - g) * gl * 0.6; b += (1 - b) * gl * 0.55; // luz interna
        var up = clamp(-uy / h, 0, 1); r *= 1 + 0.06 * up; g *= 1 + 0.04 * up; b *= 1 + 0.1 * up; // dispersão leve: mais frio/claro perto da ponta
        return [r, g, b];
      };
      parts.push({ mat: 'cristal', facetas: false, alfa: 0.72, normal: [fc.nx, fc.ny, nz], cor: fc.cor, textura: tex, forma: f.poligono(fc.pts), caixa: bb(fc.pts), vol: 0, sombra: false, pincel: 0.7, guias: [[cx0, cy0], [top[0] * 0.5 + cx0 * 0.5, top[1] * 0.5 + cy0 * 0.5], [bot[0] * 0.5 + cx0 * 0.5, bot[1] * 0.5 + cy0 * 0.5]], fluxoModo: 'guias', realceLimiar: 0.55 });
    });
    return parts;
  };

  // =================== MÃO ===================
  // o: {x,y,ang,k,pele,pele2,curl(0 aberta..1 punho),lado(+1/-1 polegar),polegarFrente,unhas}
  P.Mao = function (o) {
    var x = o.x, y = o.y, ang = o.ang || 0, regiao = o.regiao, k = o.k || 1, lado = o.lado || 1, curl = o.curl === undefined ? 0.8 : o.curl, pele = o.pele, pele2 = o.pele2 || P.cor.mix(pele, '#a05030', 0.3), parts = [];
    var c = Math.cos(ang), s = Math.sin(ang), px = -s * lado, py = c * lado; // u: direção dos dedos; v: lado do polegar
    function T(u, v) { return [x + c * u * k + px * v * k, y + s * u * k + py * v * k]; }
    function R(a) { return [Math.cos(ang + a * lado), Math.sin(ang + a * lado)]; }
    // palma: do pulso até a linha dos nós dos dedos (leve curva côncava no meio)
    var palm = [T(-6.4, -3.7), T(-6.8, 0), T(-6.2, 3.8), T(-1.5, 4.9), T(3.6, 5), T(4.6, 1.8), T(4.7, -1.8), T(3.9, -4.8), T(-1.5, -4.5)];
    parts.push(org(palm, { mat: 'pele', cor: pele, vol: 0.85, pinta: false, linha: true, sombraForca: 0.4 }, 0.55));
    // dedos: 3 falanges conectadas por articulações; indicador mais perto do polegar; mindinho menor
    var vs = [3.55, 1.2, -1.2, -3.5], L = [8.2, 9.2, 8.4, 6.6], rad = [1.32, 1.36, 1.28, 1.12], flex = [1.0, 1.08, 1.15, 1.22];
    for (var n = 3; n >= 0; n--) { // do mindinho ao indicador: o indicador (n=0) fica por cima
      var base = T(4.1, vs[n]), seg = [0.48, 0.3, 0.22], pts = [[base[0], base[1], rad[n] * k]], px0 = base[0], py0 = base[1], a = ang;
      for (var j = 0; j < 3; j++) { a += (-curl * flex[n] * [0.55, 0.85, 0.7][j]) * lado * -1; var len = L[n] * seg[j] * k; px0 += Math.cos(a) * len; py0 += Math.sin(a) * len; pts.push([px0, py0, rad[n] * k * (1 - (j + 1) * 0.1)]); }
      parts.push(tubo(pts, { mat: 'pele', cor: n % 2 ? pele : P.cor.mix(pele, '#ffffff', 0.04), vol: 0.9, pinta: false, linha: true, sombraForca: 0.65, blur: 0.5, guias: pts.map(function (q) { return [q[0], q[1]]; }) }, 0.45));
      // nós dos dedos (articulações) e unha
      for (var q = 0; q < 3; q++) parts.push(elip(pts[q][0], pts[q][1], pts[q][2] * (q ? 0.62 : 0.8), pts[q][2] * (q ? 0.55 : 0.7), { mat: 'pele', cor: P.cor.mix(pele, '#ffe0c8', 0.1), vol: 0.35, relevo: true, pinta: false, linha: false, sombra: false, blur: 0.8 }));
      if (o.unhas !== false) { var tp = pts[3], pp = pts[2]; parts.push(elip((tp[0] + pp[0]) / 2 * 0.4 + tp[0] * 0.6, (tp[1] + pp[1]) / 2 * 0.4 + tp[1] * 0.6, rad[n] * k * 0.55, rad[n] * k * 0.4, { mat: 'pele', cor: P.cor.mix(pele, '#ffe8e0', 0.45), vol: 0.3, relevo: true, pinta: false, linha: false, sombra: false, blur: 0.8 }, Math.atan2(tp[1] - pp[1], tp[0] - pp[0]))); }
    }
    // polegar: nasce do lado do indicador, abre para fora e volta para os dedos (2 falanges + base carnuda)
    var tb = T(-3.6, 4.4), ta = ang + lado * (0.75 - curl * 0.25), thumb = [[tb[0], tb[1], 2.35 * k]], tx = tb[0], ty = tb[1], tl = [5.2, 4.4];
    for (var m = 0; m < 2; m++) { ta -= lado * (m ? 0.55 : 0.2) * (0.4 + curl * 0.9); tx += Math.cos(ta) * tl[m] * k; ty += Math.sin(ta) * tl[m] * k; thumb.push([tx, ty, (m ? 1.25 : 1.55) * k]); }
    parts.push(tubo(thumb, { mat: 'pele', cor: pele, vol: 0.95, pinta: false, linha: true, sombraForca: 0.55, blur: 0.5 }, 0.45));
    parts.push(elip(thumb[1][0], thumb[1][1], 1.05 * k, 0.9 * k, { mat: 'pele', cor: P.cor.mix(pele, '#ffe0c8', 0.1), vol: 0.35, relevo: true, pinta: false, linha: false, sombra: false, blur: 0.8 }));
    if (o.unhas !== false) parts.push(elip(thumb[2][0], thumb[2][1], 0.95 * k, 0.72 * k, { mat: 'pele', cor: P.cor.mix(pele, '#ffe8e0', 0.45), vol: 0.3, relevo: true, pinta: false, linha: false, sombra: false, blur: 0.8 }, ta));
    // sombra de contato da palma sob os dedos (linha dos nós)
    parts.push(tubo([T(4.2, 4.6).concat([0.5 * k]), T(4.5, 0).concat([0.5 * k]), T(4.2, -4.6).concat([0.5 * k])], { mat: 'liso', cor: P.cor.mix(pele2, '#3a1a0a', 0.3), pinta: false, linha: false, sombra: false, vol: 0.2 }, 0.5));
    if (regiao) parts.forEach(function (q) { q.regiao = regiao; });
    return parts;
  };

  // =================== CABELO ===================
  // Mecha: tubo orgânico de largura variável com ponta, curvatura e gravidade; direção de pincel acompanha a própria mecha.
  var Cabelo = P.Cabelo = {};
  Cabelo.caminho = function (x, y, ang, len, o) {
    o = o || {}; var n = o.passos || 7, pts = [], a = ang, curv = o.curva || 0, grav = o.gravidade === undefined ? 0.16 : o.gravidade, ruido = o.ruido || 0, rnd = o.rnd || Math.random, w = o.larg || 5, tip = o.ponta === undefined ? 0.12 : o.ponta;
    for (var i = 0; i <= n; i++) {
      var t = i / n, r = w * Math.pow(1 - t, 0.75) * (1 - tip) + w * tip * (1 - t) + (i === n ? 0.25 : 0) + 0.2;
      pts.push([x, y, Math.max(0.35, r)]);
      var dn = Math.atan2(1, 0); var diff = dn - a; while (diff > Math.PI) diff -= 6.2832; while (diff < -Math.PI) diff += 6.2832;
      a += curv * (1 + t * 0.6) + diff * grav + (rnd() - 0.5) * ruido; if (i > n - 3 && o.gancho) a += o.gancho * 0.35;
      x += Math.cos(a) * len / n; y += Math.sin(a) * len / n;
    }
    return pts;
  };
  function nearestAngle(pts) { return function (xx, yy) { var best = 1e9, ang = 0; for (var i = 1; i < pts.length; i++) { var ax = pts[i - 1][0], ay = pts[i - 1][1], bx = pts[i][0], by = pts[i][1], dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1, t = clamp(((xx - ax) * dx + (yy - ay) * dy) / l2, 0, 1), qx = ax + dx * t - xx, qy = ay + dy * t - yy, dd = qx * qx + qy * qy; if (dd < best) { best = dd; ang = Math.atan2(dy, dx); } } return ang; }; }
  // uma mecha como peça(s): corpo + realce fino do lado da luz
  Cabelo.mecha = function (pts, o) {
    o = o || {}; var out = [], cor = o.cor || '#2a3a7a';
    out.push(tubo(pts, { mat: 'cabelo', cor: cor, vol: o.vol || 0.85, fluxoF: nearestAngle(pts), pincel: o.pincel || 0.9, variacao: o.variacao || 1.1, sombraForca: o.sombraForca === undefined ? 0.75 : o.sombraForca, blur: 0.5, linha: o.linha, desgaste: 0 }, 0.5));
    if (o.brilho) { // realce: faixa fina deslocada para o lado da luz (cima-esquerda), sem sombra própria
      var hp = pts.slice(0, -1).map(function (p, i) { var nx = pts[i + 1][0] - p[0], ny = pts[i + 1][1] - p[1], l = Math.sqrt(nx * nx + ny * ny) || 1, side = (-ny / l) * -0.55 + (nx / l) * -0.62 > 0 ? 1 : -1; return [p[0] + (-ny / l) * side * p[2] * 0.42, p[1] + (nx / l) * side * p[2] * 0.42, Math.max(0.3, p[2] * 0.2)]; });
      out.push(tubo(hp, { mat: 'cabelo', cor: o.brilhoCor || P.cor.mix(cor, '#9ab4ff', 0.45), vol: 0.3, pinta: false, linha: false, sombra: false, fluxoF: nearestAngle(pts), variacao: 0.3 }, 0.5));
    }
    return out;
  };
  // grupo de mechas: raízes [{x,y,ang,len,larg,curva}], variação de largura/comprimento/ponta por semente
  Cabelo.grupo = function (raizes, o) {
    o = o || {}; var rnd = P.rng(o.seed || 7), out = [], cores = o.cores || [o.cor || '#2a3a7a'];
    raizes.forEach(function (r, i) {
      var larg = r.larg * (0.85 + rnd() * 0.35), len = r.len * (0.88 + rnd() * 0.24), ang = r.ang + (rnd() - 0.5) * 0.14;
      var pts = Cabelo.caminho(r.x, r.y, ang, len, { larg: larg, curva: (r.curva || 0) + (rnd() - 0.5) * 0.05, gravidade: o.gravidade, ruido: 0.05, rnd: rnd, gancho: (rnd() - 0.5) * 2 * (o.gancho || 0), ponta: 0.1 + rnd() * 0.1, passos: o.passos });
      var cor = cores[Math.min(cores.length - 1, Math.floor(rnd() * cores.length))];
      Cabelo.mecha(pts, { cor: P.cor.mix(cor, rnd() < 0.5 ? '#ffffff' : '#000000', rnd() * 0.08), brilho: o.brilho !== false && rnd() < (o.pBrilho === undefined ? 0.7 : o.pBrilho), brilhoCor: o.brilhoCor, vol: o.vol, pincel: o.pincel }).forEach(function (m) { out.push(m); });
    });
    return out;
  };
})();
