// Fase 4.7 (parte 2): unidades, torres e chefes. Estende Pers47.X (ver personagens_f47.js). Pés/base em y=0, olhando para a direita.
(function () {
  var Q = Pers47, X = Q.X, P = Pintor, f = P.forma, O = Q.O, Tb = Q.Tb, E = Q.E, mix = Q.mix, TAU = Q.TAU, spec = Q.spec;
  var N = P.Cabelo, Rz = function (x, y, a, l, w, cv) { return { x: x, y: y, ang: a, len: l, larg: w, curva: cv || 0 }; };
  function mechas(raizes, o, dest, papel) { N.grupo(raizes, o).forEach(function (m) { dest.push(m); }); }
  function chama(cx, cy, h, w, cores, fase, seed) { // línguas de fogo em camadas (planas, brilhantes)
    var out = [];
    cores.forEach(function (cor, L) {
      var hh = h * (1 - L * 0.3), ww = w * (1 - L * 0.32), n = 4, pts = [[cx - ww, cy]];
      for (var k = 0; k < n; k++) { var x0 = cx - ww + k * (2 * ww / n), x1 = cx - ww + (k + 1) * (2 * ww / n), sw = Math.sin(fase * TAU + k * 1.7 + L) * 2.5, tip = hh * (k % 2 ? 0.78 : 1) + Math.sin(fase * TAU * 2 + k) * 2; pts.push([(x0 + x1) / 2 + sw, cy - tip]); pts.push([x1, cy - tip * 0.25]); }
      pts.push([cx + ww, cy]); out.push(O(pts, 0.45, { mat: 'liso', cor: cor, pinta: false, sombra: false, linha: L < 2, vol: 0.5 }));
    });
    return out;
  }
  // ---------------------------------------------------------------- unidades
  function chibi(fase, c) { // cabeça grande (módulo Cabeca) + corpo pequeno; frame com topo da cabeça em -100,5
    var sw = c.parado ? 0 : Math.sin(fase * TAU) * 5, B = c.parado ? 0 : -Math.abs(Math.sin(fase * TAU)) * 1.4, oy = c.oy || 0, y = function (v) { return v + B + oy; }, p = [];
    if (c.atras) c.atras(p, y, fase).forEach(function (m) { p.push(m); });
    c.pernas(p, y, sw);
    p.push(O([[-12, y(-66)], [-5, y(-69)], [5, y(-69)], [12, y(-66)], [14, y(-50)], [12, y(-34)], [0, y(-31)], [-12, y(-34)], [-14, y(-50)]], 0.5, { mat: 'tecido', cor: c.camisa, vol: 1, dobras: { ang: 1.4, freq: 0.5, amp: 0.5 }, fluxo: 1.5 }));
    if (c.corpoExtra) c.corpoExtra(p, y).forEach(function (m) { p.push(m); });
    p.push(Tb([[-12, y(-62), 4.4], [-18, y(-50), 3.8], [-17 - sw * 0.3, y(-38), 3.4]], { mat: 'pele', cor: c.pele, vol: 0.85, regiao: 'a1' })); p.push(E(-17 - sw * 0.3, y(-35), 3.6, 3.6, { mat: 'pele', cor: c.pele, vol: 0.9, pinta: false }));
    var cab0 = Object.assign({}, c.cab); cab0.cp = Object.assign({ cy: -84 + oy, topo: -100.5 + oy, queixo: -68.5 + oy }, cab0.cp); var CAB = Q.cabeca(Object.assign({ pele: c.pele, peleS: c.peleS }, cab0)); CAB.partes.forEach(function (m) { p.push(m); });
    if (c.cabecaExtra) c.cabecaExtra(p, y, CAB).forEach(function (m) { p.push(m); });
    p.push(Tb([[12, y(-62), 4.4], [19, y(-52), 3.8], [(c.braco ? c.braco[0] : 21) + sw * 0.0, y(c.braco ? c.braco[1] : -42), 3.4]], { mat: 'pele', cor: c.pele, vol: 0.85, regiao: 'a2' })); p.push(E(c.braco ? c.braco[0] : 21, y(c.braco ? c.braco[1] + 3 : -39), 3.6, 3.6, { mat: 'pele', cor: c.pele, vol: 0.9, pinta: false }));
    if (c.frente) c.frente(p, y, fase).forEach(function (m) { p.push(m); });
    return p;
  }
  X.curupira = function (fase, o) {
    var pele = '#e8a470', p = chibi(fase, { pele: pele, peleS: '#c8804a', camisa: '#4fb860', cab: { cp: { expr: 'doce', olhoW: 0.25, olhoH: 0.17, larg: 31 }, iris: '#4a2a18', sobr: '#5a2a10', boca: true, rubor: 0.3 },
      atras: function (p0, y) { return chama(1, y(-92), 40, 22, ['#e0301e', '#ff8a1e', '#ffd84a'], fase, 1).slice(0, 2); },
      pernas: function (p0, y, sw) { p0.push(Tb([[-6, y(-36), 5], [-6 - sw * 0.5, y(-20), 4.4], [-6 - sw, y(-6), 4]], { mat: 'pele', cor: pele, vol: 0.85 })); p0.push(Tb([[7, y(-36), 5], [7 + sw * 0.5, y(-20), 4.4], [7 + sw, y(-6), 4]], { mat: 'pele', cor: pele, vol: 0.85 }));
        p0.push(O([[-6 - sw + 8, y(-8)], [-6 - sw - 1, y(-9)], [-6 - sw - 12, y(-4)], [-6 - sw - 12, y(3)], [-6 - sw + 8, y(3)]], 0.4, { mat: 'couro', cor: '#8a5a34', vol: 0.8, linha: true })); p0.push(O([[7 + sw + 8, y(-8)], [7 + sw - 1, y(-9)], [7 + sw - 12, y(-4)], [7 + sw - 12, y(3)], [7 + sw + 8, y(3)]], 0.4, { mat: 'couro', cor: '#9a6a44', vol: 0.8, linha: true })); },
      corpoExtra: function (p0, y) { return [Tb([[-12, y(-36), 1.6], [-6, y(-30), 1.8], [0, y(-34), 1.6], [6, y(-30), 1.8], [12, y(-36), 1.6]], { mat: 'tecido', cor: '#2f8a3a', vol: 0.8, pinta: false })]; },
      cabecaExtra: function (p0, y) { return chama(1, y(-97), 36, 20, ['#e0301e', '#ff8a1e', '#ffd84a'], fase, 2).slice(1); } });
    return spec(80, 150, 36, 136, p, 21);
  };
  X.queixada = function (fase, o) {
    var b = Math.sin(fase * TAU) * 3, p = [], cor = '#6a5648', cor2 = '#8a7260';
    [[-14, -1], [-6, 1], [8, 1], [16, -1]].forEach(function (L, i) { var s = (i % 2 ? -1 : 1) * b; p.push(Tb([[L[0], -12, 3.2], [L[0] + s, -5, 2.8], [L[0] + s * 1.2, -0.5, 2.8]], { mat: 'couro', cor: '#4a3a30', vol: 0.8, desgaste: 0 })); });
    p.push(O([[-24, -18], [-16, -28], [2, -31], [18, -27], [24, -19], [20, -10], [4, -8], [-16, -10]], 0.5, { mat: 'cabelo', cor: cor, vol: 1, fluxo: 0.2, variacao: 1.4 }));
    mechas([Rz(-18, -26, 4.4, 10, 3), Rz(-12, -29, 4.5, 11, 3), Rz(-5, -30, 4.6, 12, 3), Rz(2, -30, 4.65, 12, 3), Rz(9, -29, 4.7, 11, 3), Rz(15, -27, 4.8, 10, 3)], { seed: 71, cores: ['#3a2a20', '#4a382c'], gravidade: 0.02, gancho: 0.2, passos: 4, pBrilho: 0 }, p);
    p.push(E(18, -18, 10, 9, { mat: 'cabelo', cor: cor2, vol: 1, variacao: 1.2 })); p.push(E(27, -15, 6, 5, { mat: 'pele', cor: '#f0a8a0', vol: 1, pinta: false })); p.push(E(25.5, -15, 1, 1.2, { mat: 'liso', cor: '#3a1a18', pinta: false, sombra: false, linha: false })); p.push(E(28.5, -15, 1, 1.2, { mat: 'liso', cor: '#3a1a18', pinta: false, sombra: false, linha: false }));
    p.push(O([[24, -12], [27, -5], [29, -12]], 0.2, { mat: 'liso', cor: '#fff8e8', pinta: false, sombra: false })); p.push(O([[15, -26], [17, -33], [22, -26]], 0.3, { mat: 'cabelo', cor: cor, vol: 0.8 }));
    p.push(E(18, -21, 2.6, 3.2, { mat: 'liso', cor: '#fff', pinta: false, sombra: false, linha: false })); p.push(E(18.8, -21, 1.4, 1.8, { mat: 'liso', cor: '#1a1008', pinta: false, sombra: false, linha: false }));
    return spec(64, 54, 30, 46, p, 22);
  };
  X.onca = function (fase, o) {
    var b = Math.sin(fase * TAU) * 4, p = [], cor = '#ffcc4a', cor2 = '#e8a020';
    p.push(Tb([[-24, -20, 3.2], [-36, -26, 2.8], [-34, -36, 2.6], [-28, -36 + Math.sin(fase * TAU * 2) * 3, 2.2]], { mat: 'cabelo', cor: cor, vol: 0.8, fluxo: -0.5 }));
    [[-14, 0], [-4, 0], [12, 0], [20, 0]].forEach(function (L, i) { var s = (i % 2 ? -1 : 1) * b; p.push(Tb([[L[0], -13, 3.6], [L[0] + s, -6, 3.2], [L[0] + s * 1.2, -0.5, 3.4]], { mat: 'cabelo', cor: cor, vol: 0.85, variacao: 0.6 })); });
    p.push(O([[-28, -21], [-18, -32], [0, -34], [18, -31], [26, -22], [20, -12], [2, -9], [-18, -11]], 0.5, { mat: 'cabelo', cor: cor, vol: 1, fluxo: 0, variacao: 0.8 }));
    [[-20, -22], [-14, -27], [-8, -20], [-2, -27], [4, -19], [9, -26], [14, -20], [-12, -15], [0, -14], [-22, -17]].forEach(function (s, i) { p.push(E(s[0], s[1], 2.4, 2, { mat: 'cabelo', cor: '#3a2410', vol: 0.4, pinta: false, sombra: false, linha: false })); });
    p.push(E(24, -26, 12, 11, { mat: 'cabelo', cor: '#ffd662', vol: 1, variacao: 0.6 })); p.push(O([[15, -34], [18, -44], [23, -35]], 0.25, { mat: 'cabelo', cor: cor2, vol: 0.8 })); p.push(O([[26, -36], [31, -44], [34, -34]], 0.25, { mat: 'cabelo', cor: cor2, vol: 0.8 }));
    p.push(E(33, -22, 5, 4, { mat: 'cabelo', cor: '#fff0c8', vol: 1, pinta: false })); p.push(E(37, -23, 1.8, 1.4, { mat: 'liso', cor: '#e08080', pinta: false, sombra: false, linha: false }));
    p.push(E(28, -29, 3.4, 4.2, { mat: 'liso', cor: '#fff', pinta: false, sombra: false, linha: false })); p.push(E(29, -29, 2, 2.6, { mat: 'liso', cor: '#2a1a08', pinta: false, sombra: false, linha: false }));
    return spec(96, 64, 48, 56, p, 23);
  };
  // ---------------------------------------------------------------- torres
  function pilar(h) { return [Tb([[0, -2, 8], [0, -h * 0.5, 7.4], [0, -h, 7]], { mat: 'madeira', cor: '#a8723a', vol: 1, fluxo: 1.57, desgaste: 0.4 })]; }
  X.saci = function (fase, o) {
    var p = Q.base(0), sw = Math.sin(fase * TAU), oy = -26;
    pilar(24).forEach(function (m) { p.push(m); });
    p.push(O([[-30, -22], [-14, -29], [14, -29], [30, -22], [16, -15], [-16, -15]], 0.5, { mat: 'madeira', cor: '#b8823a', vol: 0.9 }));
    p.push(O([[-36, -28], [-20, -42], [0, -46], [20, -42], [36, -28], [20, -22], [-20, -22]], 0.5, { mat: 'tecido', cor: '#3fa856', vol: 1, dobras: { ang: 0.2, freq: 0.8, amp: 0.6 }, fluxo: 0.2 }));
    chibi(fase, { parado: true, oy: oy, pele: '#a8643a', peleS: '#7a4524', camisa: '#4a9ae0', cab: { cp: { expr: 'doce', olhoW: 0.25, olhoH: 0.16 }, iris: '#2a1a10', sobr: '#2a1008', boca: true, rubor: 0.15 },
      pernas: function (p0, y) { p0.push(Tb([[2, y(-36), 5], [2, y(-20), 4.4], [2, y(-4), 4]], { mat: 'pele', cor: '#a8643a', vol: 0.85 })); p0.push(O([[-6, y(-5)], [10, y(-6)], [12, y(3)], [-6, y(3)]], 0.4, { mat: 'couro', cor: '#4a2e1c', vol: 0.8 })); },
      cabecaExtra: function (p0, y) { return [O([[-17, y(-90)], [-15, y(-106)], [-2, y(-114)], [14, y(-108)], [20, y(-96)], [8, y(-94)], [-6, y(-93)]], 0.5, { mat: 'tecido', cor: '#d8342a', vol: 1, dobras: { ang: 0.1, freq: 0.9, amp: 0.5 } }), Tb([[16, y(-104), 3.2], [26, y(-98), 2.8], [30, y(-90), 2.2]], { mat: 'tecido', cor: '#b02a20', vol: 0.9 }), Tb([[-16, y(-92), 2.4], [0, y(-94), 2.4], [18, y(-92), 2.4]], { mat: 'tecido', cor: '#e84a3a', vol: 0.8, pinta: false })]; },
      braco: [24, -48], frente: function (p0, y) { return [Tb([[22, y(-26), 1.6], [30, y(-70), 1.6], [34, y(-98), 1.4]], { mat: 'madeira', cor: '#7a5230', vol: 0.9, fluxo: -1.4 }), O([[32, y(-96)], [34.5, y(-110)], [37, y(-96)]], 0.2, { mat: 'couro', desgaste: 0, cor: '#d83a2a', vol: 0.8 })]; } }).forEach(function (m) { p.push(m); });
    return spec(110, 190, 52, 152, p, 24);
  };
  X.boitata = function (fase, o) {
    var p = Q.base(0), sw = Math.sin(fase * TAU), B = [['#ff6a1e', 36, 22, 0], ['#ff8a22', 30, 19, -2], ['#ffa028', 25, 17, 2], ['#ffb830', 20, 14, -2], ['#ffcc40', 15, 11, 1]];
    p.push(E(0, -6, 30, 13, { mat: 'tecido', cor: '#d8501a', vol: 1, dobras: { ang: 1.4, freq: 0.5, amp: 0.3 } }));
    B.forEach(function (s, i) { var yy = -14 - i * 14; p.push(E(s[3] + sw * (i * 0.5), yy, s[1] * 0.78, s[2] * 0.62, { mat: 'tecido', cor: s[0], vol: 1.1, dobras: { ang: 1.57, freq: 0.5, amp: 0.3 }, fluxo: 0 })); p.push(E(s[3] + sw * (i * 0.5) - s[1] * 0.2, yy - s[2] * 0.2, s[1] * 0.35, s[2] * 0.2, { mat: 'liso', cor: mix(s[0], '#ffffff', 0.45), pinta: false, sombra: false, linha: false, vol: 0.2 })); });
    var hx = 6 + sw, hy = -90;
    p.push(O([[hx - 12, hy - 4], [hx - 8, hy - 18], [hx, hy - 10], [hx + 8, hy - 18], [hx + 12, hy - 4], [hx + 10, hy + 8], [hx, hy + 14], [hx - 10, hy + 8]], 0.4, { mat: 'tecido', cor: '#e0481e', vol: 1.1, dobras: { ang: 1.4, freq: 0.5, amp: 0.3 } }));
    p.push(E(hx - 5, hy - 1, 2.2, 3, { mat: 'liso', cor: '#ffe14d', pinta: false, sombra: false, linha: false })); p.push(E(hx + 5, hy - 1, 2.2, 3, { mat: 'liso', cor: '#ffe14d', pinta: false, sombra: false, linha: false })); p.push(E(hx - 5, hy - 1, 1, 2.2, { mat: 'liso', cor: '#2a0a04', pinta: false, sombra: false, linha: false })); p.push(E(hx + 5, hy - 1, 1, 2.2, { mat: 'liso', cor: '#2a0a04', pinta: false, sombra: false, linha: false }));
    chama(hx, hy - 12, 26, 11, ['#ff8a1e', '#ffd23a'], fase, 3).forEach(function (m) { p.push(m); });
    return spec(100, 150, 50, 126, p, 25);
  };
  X.caipora = function (fase, o) {
    var p = Q.base(0), cs = ['#e03a3a', '#3aa855', '#ffd23a', '#3a7fe0', '#e03a3a'];
    [[-30, 0], [30, 0]].forEach(function (s) { p.push(Tb([[s[0], -1, 3.4], [s[0] * 0.95, -34, 3], [s[0] * 0.9, -62, 3]], { mat: 'madeira', cor: '#8a5a2a', vol: 1, fluxo: 1.57, desgaste: 0.3 })); });
    p.push(O([[-48, -52], [-4, -98], [4, -98], [48, -52], [24, -56], [0, -66], [-24, -56]], 0.3, { mat: 'tecido', cor: '#c8a24a', vol: 0.9, dobras: { ang: 0.9, freq: 1.2, amp: 0.7 }, fluxo: 1.0 }));
    var h = chibi(fase, { parado: true, pele: '#c8804a', peleS: '#9a5a30', camisa: '#4fb860', cab: { cp: { expr: 'doce', olhoW: 0.25, olhoH: 0.16, larg: 30 }, iris: '#2a1a10', sobr: '#1a0e08', boca: true, rubor: 0.2 },
      pernas: function (p0, y) { p0.push(Tb([[-5, y(-36), 5], [-5, y(-20), 4.4], [-5, y(-5), 4]], { mat: 'pele', cor: '#c8804a', vol: 0.85 })); p0.push(Tb([[6, y(-36), 5], [6, y(-20), 4.4], [6, y(-5), 4]], { mat: 'pele', cor: '#d08c54', vol: 0.85 })); p0.push(E(-6, y(1), 7, 3, { mat: 'pele', cor: '#b0703c', vol: 0.8, pinta: false })); p0.push(E(7, y(1), 7, 3, { mat: 'pele', cor: '#b0703c', vol: 0.8, pinta: false })); },
      corpoExtra: function (p0, y) { return [-5, 0, 5].map(function (x) { return Tb([[x, y(-62), 1.2], [x, y(-42), 1.2]], { mat: 'tecido', cor: '#e8f4e0', vol: 0.5, pinta: false }); }); },
      cabecaExtra: function (p0, y) { var o2 = [O([[-18, -92], [-16, -104], [-4, -110], [12, -108], [19, -100], [18, -90], [4, -96], [-8, -96]], 0.5, { mat: 'cabelo', cor: '#1e140c', vol: 1, variacao: 1.2 }), Tb([[-18, -97, 2.4], [0, -99, 2.4], [19, -97, 2.4]], { mat: 'tecido', cor: '#3aa855', vol: 0.8, pinta: false })]; cs.forEach(function (c, i) { var a = -2.3 + i * 0.5, bx = -10 + i * 5, bt = -104; o2.push(O([[bx - 2, bt], [bx + Math.cos(a) * 3 - 3, bt - 12], [bx + Math.cos(a) * 7, bt - 26 - (i % 2) * 4], [bx + 3, bt - 10], [bx + 2, bt]], 0.45, { mat: 'tecido', cor: c, vol: 0.9, linha: true })); }); return o2; },
      braco: [24, -52], frente: function (p0, y) { return [Tb([[24, y(-30), 2.4], [26, y(-52), 2.2], [28, y(-70), 2]], { mat: 'madeira', cor: '#7a5230', vol: 0.9, fluxo: -1.5 }), E(28, y(-72), 4, 5, { mat: 'madeira', cor: '#6a4220', vol: 0.9 })]; } });
    h.forEach(function (m) { p.push(m); });
    return spec(110, 170, 52, 134, p, 26);
  };
  // ---------------------------------------------------------------- chefes
  X.lobisomem = function (fase, o) {
    var b = Math.sin(fase * TAU) * 3, B = -Math.abs(b) * 0.5, y = function (v) { return v + B; }, p = [], pel = '#8c93a8', pel2 = '#6f768c', ven = '#b4bad0';
    [[-14, -1], [14, 1]].forEach(function (L) { var s = L[1] * b; p.push(Tb([[L[0], y(-44), 10], [L[0] + s * 0.5, y(-26), 8.4], [L[0] + s, y(-9), 7.6]], { mat: 'cabelo', cor: pel2, vol: 0.9, variacao: 1.2, fluxo: 1.57 })); p.push(O([[L[0] + s - 9, y(-6)], [L[0] + s + 12, y(-6)], [L[0] + s + 14, y(1)], [L[0] + s - 9, y(1)]], 0.4, { mat: 'cabelo', cor: '#4a5066', vol: 0.9 })); });
    p.push(O([[-30, y(-86)], [-16, y(-98)], [0, y(-100)], [16, y(-98)], [30, y(-86)], [32, y(-62)], [24, y(-40)], [0, y(-34)], [-24, y(-40)], [-32, y(-62)]], 0.5, { mat: 'cabelo', cor: pel, vol: 1.1, fluxo: 1.57, variacao: 1.4 }));
    p.push(E(0, y(-62), 16, 22, { mat: 'cabelo', cor: ven, vol: 0.9, variacao: 0.8 }));
    mechas([Rz(-26, y(-90), 2.2, 18, 7), Rz(-14, y(-96), 2.0, 16, 7), Rz(14, y(-96), 1.1, 16, 7), Rz(26, y(-90), 0.9, 18, 7), Rz(-30, y(-72), 2.5, 16, 6), Rz(30, y(-72), 0.6, 16, 6)], { seed: 81, cores: [pel2, '#7a8198'], gravidade: 0.3, gancho: 0.6, passos: 5, pBrilho: 0.2 }, p);
    [[-1, -34, -62], [1, 34, -62]].forEach(function (A) { var s = A[0], ax = s * 30; p.push(Tb([[ax, y(-88), 8], [ax + s * 4, y(-70), 7], [ax + s * 2, y(-50), 6]], { mat: 'cabelo', cor: pel, vol: 0.9, variacao: 1.2, fluxo: 1.57 })); p.push(E(ax + s * 2, y(-46), 6.5, 6, { mat: 'cabelo', cor: pel2, vol: 0.9 })); [-3, 0, 3].forEach(function (dx) { p.push(O([[ax + s * 2 + dx - 1.2, y(-44)], [ax + s * 2 + dx + 1.2, y(-44)], [ax + s * 2 + dx + 0.4, y(-36)]], 0.1, { mat: 'liso', cor: '#f4efe4', pinta: false, sombra: false, linha: true })); }); });
    p.push(O([[-15, y(-108)], [-12, y(-128)], [-5, y(-114)]], 0.2, { mat: 'cabelo', cor: pel2, vol: 0.9 })); p.push(O([[15, y(-108)], [12, y(-128)], [5, y(-114)]], 0.2, { mat: 'cabelo', cor: pel2, vol: 0.9 }));
    p.push(E(0, y(-102), 21, 19, { mat: 'cabelo', cor: pel, vol: 1.1, variacao: 1 }));
    p.push(E(6, y(-93), 13, 9, { mat: 'cabelo', cor: ven, vol: 1, variacao: 0.6 })); p.push(E(11, y(-98), 4.4, 3.2, { mat: 'liso', cor: '#22222a', pinta: false, sombra: true, vol: 0.8 }));
    p.push(O([[-3, y(-87)], [6, y(-85)], [15, y(-88)], [8, y(-83)]], 0.2, { mat: 'liso', cor: '#3a1218', pinta: false, sombra: false, linha: false }));
    [-8, 9].forEach(function (ex) { p.push(E(ex, y(-106), 5, 4.4, { mat: 'liso', cor: '#ffd23a', pinta: false, sombra: false, linha: false })); p.push(E(ex + 0.6, y(-106), 1.4, 3.6, { mat: 'liso', cor: '#1a0a04', pinta: false, sombra: false, linha: false })); });
    p.push(Tb([[-14, y(-114), 1.8], [-5, y(-110), 2]], { mat: 'cabelo', cor: '#2a2a3a', vol: 0.8, pinta: false })); p.push(Tb([[14, y(-114), 1.8], [5, y(-110), 2]], { mat: 'cabelo', cor: '#2a2a3a', vol: 0.8, pinta: false }));
    return spec(100, 150, 50, 134, p, 31);
  };
  X.mapinguari = function (fase, o) {
    var b = Math.sin(fase * TAU) * 3, B = -Math.abs(b) * 0.6, y = function (v) { return v + B; }, p = [], pel = '#b8623a', pel2 = '#8a4426';
    [[-20, 1], [20, -1]].forEach(function (L) { var s = L[1] * b; p.push(Tb([[L[0], y(-50), 13], [L[0] + s * 0.4, y(-28), 11], [L[0] + s, y(-9), 10]], { mat: 'cabelo', cor: pel2, vol: 0.9, variacao: 1.2, fluxo: 1.57 })); p.push(O([[L[0] + s - 14, y(-9)], [L[0] + s + 14, y(-9)], [L[0] + s + 15, y(1)], [L[0] + s - 14, y(1)]], 0.4, { mat: 'couro', cor: '#5a2a14', vol: 0.9 })); });
    p.push(O([[-44, y(-92)], [-30, y(-122)], [0, y(-132)], [30, y(-122)], [44, y(-92)], [46, y(-66)], [34, y(-40)], [0, y(-32)], [-34, y(-40)], [-46, y(-66)]], 0.5, { mat: 'cabelo', cor: pel, vol: 1.2, fluxo: 1.57, variacao: 1.6 }));
    var mm = []; for (var i = 0; i < 16; i++) { var xx = -40 + i * 5.4; mm.push(Rz(xx, y(-120 + Math.abs(xx) * 0.3 + (i % 3) * 8), 1.57 + (xx / 80) * 0.5, 22 + (i % 4) * 5, 5.6)); }
    mechas(mm, { seed: 91, cores: ['#a8522e', '#c8703c', '#8a4426'], gravidade: 0.1, gancho: 0.6, passos: 5, pBrilho: 0.3 }, p);
    p.push(O([[-18, y(-80)], [-8, y(-88)], [8, y(-88)], [18, y(-80)], [18, y(-62)], [8, y(-54)], [-8, y(-54)], [-18, y(-62)]], 0.5, { mat: 'liso', cor: '#3a0e10', pinta: false, sombraForca: 0.2, vol: 0.4 }));
    for (var k = 0; k < 6; k++) { var tx = -13 + k * 5.2; p.push(O([[tx - 2, y(-87)], [tx + 2, y(-87)], [tx, y(-79)]], 0.1, { mat: 'liso', cor: '#f4efe4', pinta: false, sombra: false, linha: false })); p.push(O([[tx - 2, y(-54.5)], [tx + 2, y(-54.5)], [tx, y(-62)]], 0.1, { mat: 'liso', cor: '#f4efe4', pinta: false, sombra: false, linha: false })); }
    p.push(E(0, y(-62), 8, 4, { mat: 'liso', cor: '#d8404a', pinta: false, sombra: false }));
    p.push(O([[-34, y(-132)], [-28, y(-152)], [-18, y(-138)]], 0.2, { mat: 'cabelo', cor: pel2, vol: 0.9 })); p.push(O([[34, y(-132)], [28, y(-152)], [18, y(-138)]], 0.2, { mat: 'cabelo', cor: pel2, vol: 0.9 }));
    p.push(E(0, y(-128), 32, 26, { mat: 'cabelo', cor: pel, vol: 1.2, variacao: 1.2 }));
    p.push(E(0, y(-128), 15, 15, { mat: 'liso', cor: '#fffaf0', pinta: false, sombra: true, vol: 0.9 })); p.push(E(1, y(-127), 9, 9, { mat: 'liso', cor: '#c8201c', pinta: false, sombra: false })); p.push(E(1.5, y(-127), 4.4, 4.4, { mat: 'liso', cor: '#1a0606', pinta: false, sombra: false, linha: false })); p.push(E(-1, y(-131), 2, 2, { mat: 'liso', cor: '#fff', pinta: false, sombra: false, linha: false }));
    p.push(Tb([[-20, y(-146), 2.6], [-4, y(-142), 2.4]], { mat: 'cabelo', cor: '#4a1810', vol: 0.8, pinta: false })); p.push(Tb([[20, y(-146), 2.6], [4, y(-142), 2.4]], { mat: 'cabelo', cor: '#4a1810', vol: 0.8, pinta: false }));
    [-1, 1].forEach(function (s) { p.push(Tb([[s * 44, y(-96), 9], [s * 54, y(-76), 7.6], [s * 52, y(-58), 6.6]], { mat: 'cabelo', cor: pel2, vol: 0.9, variacao: 1.2, fluxo: 1.57 })); p.push(E(s * 52, y(-54), 7, 6.4, { mat: 'cabelo', cor: pel2, vol: 0.9 })); });
    return spec(150, 190, 75, 172, p, 32);
  };
  X.minhocao = function (fase, o) {
    var p = [], sw = Math.sin(fase * TAU);
    p.push(O([[-50, -4], [-36, -14], [0, -18], [36, -14], [50, -4], [34, 8], [0, 12], [-34, 8]], 0.5, { mat: 'pedra', cor: '#6a4a30', vol: 0.8 }));
    for (var i = 0; i < 8; i++) { var yy = -10 - i * 15.5, w = 25 - i * 0.6, xo = sw * i * 0.7; p.push(E(xo, yy, w, 11.5, { mat: 'tecido', cor: i % 2 ? '#e69aa4' : '#f0aab4', vol: 1.1, dobras: { ang: 1.57, freq: 0.5, amp: 0.3 }, fluxo: 0 })); p.push(E(xo - w * 0.3, yy - 3.5, w * 0.45, 3.2, { mat: 'liso', cor: '#ffd0d6', pinta: false, sombra: false, linha: false, vol: 0.2 })); }
    var hx = sw * 5.5, hy = -140;
    p.push(E(hx, hy, 30, 27, { mat: 'tecido', cor: '#f0a0aa', vol: 1.2, dobras: { ang: 1.4, freq: 0.5, amp: 0.2 } }));
    p.push(E(hx, hy + 6, 16, 12, { mat: 'liso', cor: '#4a0e18', pinta: false, sombra: true, vol: 0.5 }));
    for (var k = 0; k < 5; k++) { var tx = hx - 11 + k * 5.5; p.push(O([[tx - 2, hy - 1], [tx + 2, hy - 1], [tx, hy + 6]], 0.1, { mat: 'liso', cor: '#f4efe4', pinta: false, sombra: false, linha: false })); }
    p.push(E(hx, hy + 14, 7, 3.6, { mat: 'liso', cor: '#e8505a', pinta: false, sombra: false }));
    [-1, 1].forEach(function (s) { p.push(E(hx + s * 12, hy - 11, 6.4, 6.8, { mat: 'liso', cor: '#fff', pinta: false, sombra: true })); p.push(E(hx + s * 12.6, hy - 10.5, 3.2, 3.4, { mat: 'liso', cor: '#1a0a0c', pinta: false, sombra: false, linha: false })); p.push(Tb([[hx + s * 20, hy - 22, 2.4], [hx + s * 6, hy - 17, 2.4]], { mat: 'tecido', cor: '#6a1a24', vol: 0.8, pinta: false })); });
    return spec(120, 190, 60, 172, p, 33);
  };
  X.minhocao_m = function (fase, o) { var p = [O([[-50, -4], [-36, -14], [0, -18], [36, -14], [50, -4], [34, 8], [0, 12], [-34, 8]], 0.5, { mat: 'pedra', cor: '#6a4a30', vol: 0.8 })]; for (var i = 0; i < 7; i++) p.push(E(-30 + i * 10, -18 + Math.sin(i * 2) * 2, 5, 3, { mat: 'pedra', cor: '#7a5a3a', vol: 0.8 })); return spec(120, 50, 60, 36, p, 34); };
  function cuca(fase, falsa) {
    var b = Math.sin(fase * TAU) * 2, y = function (v) { return v + b * 0.5; }, p = [], rob = falsa ? '#7a4a9a' : '#4a2a70', rob2 = falsa ? '#c8a0e8' : '#a878e0', ver = falsa ? '#7ec88a' : '#4aa860';
    p.push(Tb([[-34, 0, 2.6], [-38, y(-60), 2.6], [-40, y(-118), 2.6]], { mat: 'madeira', cor: '#8a5a30', vol: 0.9, fluxo: 1.57 })); p.push(E(-41, y(-126), 7, 7, { mat: 'cristal', facetas: false, cor: '#5adfae', vol: 1, pinta: false, linha: false }));
    p.push(O([[-24, y(-92)], [-8, y(-100)], [10, y(-98)], [26, y(-90)], [32, y(-50)], [38, y(0)], [0, y(3)], [-38, y(0)], [-32, y(-50)]], 0.45, { mat: 'tecido', cor: rob, vol: 1.1, dobras: { ang: 1.5, freq: 0.34, amp: 0.8 }, fluxo: 1.57 }));
    [[-20, 'c'], [-8, 'c']].forEach(function () { }); [[-26, -22], [-30, -10]].forEach(function (s) { p.push(Tb([[s[0] + 2, y(s[1]), 1.5], [0, y(s[1] + 3), 1.5], [-s[0] - 2, y(s[1]), 1.5]], { mat: 'tecido', cor: rob2, vol: 0.7, pinta: false })); });
    [[-12, -40], [8, -30], [-4, -12], [16, -52], [-18, -60]].forEach(function (s) { p.push(E(s[0], y(s[1]), 1.4, 1.4, { mat: 'liso', cor: '#ffe27a', pinta: false, sombra: false, linha: false })); });
    p.push(Tb([[-20, y(-90), 5.6], [-30, y(-74), 5], [-36, y(-62), 4.6]], { mat: 'couro', cor: ver, vol: 0.9, variacao: 0.6, desgaste: 0 })); p.push(Tb([[22, y(-90), 5.6], [32, y(-76), 5], [34, y(-62), 4.6]], { mat: 'couro', cor: mix(ver, '#000000', 0.12), vol: 0.9, desgaste: 0 }));
    p.push(E(-37, y(-58), 5, 5, { mat: 'couro', cor: ver, vol: 0.9, desgaste: 0 })); p.push(E(35, y(-58), 5, 5, { mat: 'couro', cor: ver, vol: 0.9, desgaste: 0 }));
    p.push(O([[-8, y(-100)], [10, y(-100)], [8, y(-88)], [-8, y(-88)]], 0.4, { mat: 'tecido', cor: mix(rob, '#000', 0.2), vol: 0.7 }));
    p.push(E(-2, y(-110), 17, 15, { mat: 'couro', cor: ver, vol: 1.1, desgaste: 0 }));
    p.push(O([[8, y(-116)], [30, y(-116)], [42, y(-110)], [42, y(-102)], [30, y(-99)], [8, y(-103)]], 0.35, { mat: 'couro', cor: mix(ver, '#ffffff', 0.08), vol: 1, desgaste: 0 })); p.push(E(40, y(-111), 1.2, 1.2, { mat: 'liso', cor: '#1a2a10', pinta: false, sombra: false, linha: false }));
    for (var k = 0; k < 5; k++) { p.push(O([[12 + k * 6, y(-104)], [15 + k * 6, y(-104)], [13.5 + k * 6, y(-99.5)]], 0.1, { mat: 'liso', cor: '#f4efe4', pinta: false, sombra: false, linha: false })); }
    p.push(E(4, y(-117), 5.4, 5.8, { mat: 'liso', cor: '#ffe14d', pinta: false, sombra: true })); p.push(E(4.6, y(-117), 1.6, 5, { mat: 'liso', cor: '#1a1008', pinta: false, sombra: false, linha: false }));
    p.push(Tb([[-4, y(-127), 2], [12, y(-124), 2.2]], { mat: 'couro', cor: mix(ver, '#000', 0.4), vol: 0.8, pinta: false }));
    var H = Acessorios.chapeuMago({ cx: -2, W: 33, HH: 28, topo: y(-122), yBrow: y(-121) }, { assento: 0.12, abaLarg: 1.9, copaAlt: 1.5, inclinacao: 0.5 }, { copa: falsa ? '#7a4a9a' : '#3a1a52', aba: falsa ? '#5a3a7a' : '#2a1040', faixa: '#d9a63a' });
    H.partes.forEach(function (m) { p.push(m); });
    return spec(120, 190, 62, 172, p, falsa ? 36 : 35);
  }
  X.cuca = function (fase) { return cuca(fase, false); }; X.cuca_falsa = function (fase) { return cuca(fase, true); };
  // ---------------------------------------------------------------- registro: grupo, quadros, escala (unidade de jogo por unidade de desenho), qualidade
  Q.META = {
    cacador: { g: 'D', n: 6, esc: 0.76, q: 'padrao', andar: 9 }, mecanico: { g: 'D', n: 6, esc: 0.78, q: 'padrao', andar: 9 }, motoqueiro: { g: 'D', n: 6, esc: 1, q: 'padrao', andar: 16 }, drone: { g: 'D', n: 5, esc: 1, q: 'padrao', andar: 3 }, trator: { g: 'D', n: 4, esc: 1, q: 'padrao', andar: 6 },
    mapinguari: { g: 'D', n: 4, esc: 1, q: 'desempenho', andar: 5 }, minhocao: { g: 'D', n: 4, esc: 1, q: 'desempenho', andar: 5 }, minhocao_m: { g: null, n: 1, esc: 1, q: 'desempenho' }, lobisomem: { g: 'D', n: 5, esc: 1, q: 'padrao', andar: 9 }, cuca: { g: 'D', n: 4, esc: 1, q: 'desempenho', andar: 4 }, cuca_falsa: { g: 'D', n: 4, esc: 1, q: 'desempenho', andar: 4 },
    curupira: { g: 'U', n: 6, esc: 0.72, q: 'padrao', andar: 12 }, queixada: { g: 'U', n: 6, esc: 1, q: 'padrao', andar: 14 }, onca: { g: 'U', n: 6, esc: 1, q: 'padrao', andar: 12 },
    saci: { g: 'T', n: 4, esc: 0.8, q: 'padrao' }, boitata: { g: 'T', n: 4, esc: 1, q: 'padrao' }, caipora: { g: 'T', n: 1, esc: 0.8, q: 'padrao' }
  };
})();
