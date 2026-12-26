// Fase 4.7 — elenco do jogo desenhado com o motor Pintor (+ módulos anatômicos nos humanos): inimigos, unidades, torres e chefes. Cada função devolve um spec do Pintor (pés em y=0, y negativo para cima, olhando para a direita).
// Humanos e semi-humanos usam Anatomia.Cabeca/Tronco/Braco/Mao (parâmetros próprios por personagem); animais, máquinas e monstros usam as formas do Pintor (organica/tubo/elipse), cabelo/pelo em mechas, materiais próprios.
// META47: grupo, quadros, escala de desenho (px do sprite por unidade do jogo) e qualidade do render. Depende de pintor.js, pintor_partes.js, anatomia.js e acessorios_f46a.js (chapéu da Cuca).
var Pers47 = (function () {
  var P = Pintor, f = P.forma, TAU = 6.2832, X = {};
  function O(pts, t, o) { return Object.assign({ forma: f.organica(pts, t === undefined ? 0.5 : t) }, o); }
  function Tb(pts, o) { return Object.assign({ forma: f.tubo(pts) }, o); }
  function E(x, y, rx, ry, o) { return Object.assign({ forma: f.elipse(x, y, rx, ry) }, o); }
  function mix(a, b, t) { return P.cor.mix(a, b, t); }
  var NATIVO = { mat: 'liso', pinta: false, sombra: false, linha: false };
  // ---------------------------------------------------------------- humanos (quadro do Lenhador: topo da cabeça -100,5; pés +4)
  var CORPO0 = { larguraOmbros: 42, larguraTorax: 48, volumePeitoral: 0.8, larguraCintura: 38, volumeAbdomen: 0.8, larguraPelve: 35, volumeTrapezio: 0.9 };
  function cabeca(c) {
    var CP = Object.assign({ cx: 1.5, cxC: 0.5, cy: -84, larg: 33, alt: 30, dir: 0.2, olhoW: 0.225, olhoH: 0.14, olhoY: -0.1, narizY: 0.17, expr: 'serio', topo: -100.5, queixo: -68.5 }, c.cp), CAB = Anatomia.Cabeca(CP);
    var R = P.Rosto({ cx: CP.cx, cy: CP.cy, larg: CP.larg, alt: CP.alt, pele: c.pele, pele2: c.peleS, dir: CP.dir, expressao: CP.expr, iris: c.iris || '#5a3a22', sobr: c.sobr || '#3a2410', olhoW: CP.olhoW, olhoH: CP.olhoH, olhoY: CP.olhoY, narizY: CP.narizY, boca: { visivel: c.boca !== false }, sobrEsp: c.sobrEsp || 0.05, cilios: !!c.cilios, labio: c.labio, marcos: CAB.marcos, anatomico: true, tintaFixa: 0 });
    var out = [].concat(R.altura);
    out.push({ mat: 'pele', usaRelevo: true, anatomia: CAB.anat, textura: R.tinta, cor: c.pele, forma: CAB.forma, caixa: CAB.forma.caixa, massas: CAB.massas, geoSuave: { escala: 1.8, raio: 2.6, calor: 0.08, rubor: c.rubor === undefined ? 0.2 : c.rubor, sombra: 1 }, vol: 1.1, eixo: 1.4 });
    R.feicoes.forEach(function (m) { out.push(m); });
    if (c.orelha !== false) out.push({ mat: 'pele', cor: c.pele, forma: f.elipse(CAB.ponto('temporaE')[0] + 2.2, CP.cy - 1.5, 3.2, 5), vol: 0.9, pinta: false });
    return { partes: out, CAB: CAB, ref: Acessorios.referenciaCabeca(CAB) };
  }
  function humano(fase, c) {
    var sw = c.parado ? 0 : Math.sin(fase * TAU) * 6, B = c.parado ? 0 : -Math.abs(Math.sin(fase * TAU)) * 1.4, y = function (v) { return v + B; };
    var corpo = Object.assign({}, CORPO0, c.corpo), TR = Anatomia.Tronco({ par: corpo, oy: B }), dxs = (TR.par.larguraOmbros - 46) / 2;
    var CAB = cabeca(Object.assign({ pele: c.pele, peleS: c.peleS }, c.cab)), partes = [];
    function bota(fx) { return f.organica([[fx - 9, y(-9)], [fx - 6, y(-12)], [fx + 3, y(-11)], [fx + 7, y(-7)], [fx + 13, y(-3)], [fx + 13, y(3)], [fx - 10, y(3)]], 0.35); }
    function bracoAnat(sg, J, R, cfg, cor, cp, reg, dob, dobO) {
      var Bz = Anatomia.Braco({ sg: sg, J: J, R: R, par: corpo, cfg: cfg }), sh = TR.ombro(sg, J[0][0], J[0][1], R), out = [], rx = J[0][0], ry = J[0][1];
      function zonaM(x, yv) { return Math.hypot(x - rx, yv - ry) < 1.25 * R ? 99 : Bz.zona(x, yv); }
      out.push(Anatomia.parte({ mat: 'pele', cor: c.pele, comps: [Bz.formaPele], massas: Bz.massasPele, regiao: reg, vol: 0.9, fluxo: 1.5, geoSuave: { escala: 3, raio: 3, calor: 0.07, rubor: 0, sombra: 1 }, pincel: 0.6, pincelOpt: { len: 0.6, alfa: 0.7, jit: 0.4, dlTol: 0.18, zona: Bz.zona } }));
      out.push(Anatomia.parte({ mat: 'tecido', cor: cor, comps: [{ f: Bz.formaManga, vol: 0.9 }, { f: sh.forma, vol: 0.6 }], k: 1.4, massas: Bz.massasManga.concat(sh.massas), sub: [{ nome: 'manga', dobras: dob }, { nome: 'ombro', dobras: dobO }], regiao: reg, vol: 0.9, dobras: dob, fluxo: 1.5, borda: 'perdida', pincel: 0.6, sombraForca: 0.25, pincelOpt: { len: 0.55, alfa: 0.65, jit: 0.5, dlTol: 0.16, realceAlfa: 0.4, realceLen: 0.6, zona: zonaM } }));
      out.push({ mat: 'tecido', cor: cp, regiao: reg, forma: Bz.formaPunho, caixa: Bz.formaPunho.caixa, vol: 0.8, dobras: { ang: dob.ang + 1.4, freq: 0.9, amp: 0.5 }, fluxo: 3, pincel: 0.5, sombraForca: 0.3 });
      return out;
    }
    function mao(x, yy, ang, k, lado, curl, reg) {
      var M = Anatomia.Mao({ x: x, y: yy, ang: ang, k: k, lado: lado, curl: curl, par: Object.assign({}, corpo, c.mao) }), out = [], gs = { escala: 3, raio: 2.6, calor: 0.07, rubor: 0, sombra: 1 };
      out.push(Anatomia.parte({ mat: 'pele', cor: c.pele, comps: [M.palma.forma], massas: M.palma.massas, regiao: reg, vol: 0.85, pinta: false, linha: true, sombraForca: 0.4, geoSuave: gs }));
      for (var n = 3; n >= 0; n--) out.push(Anatomia.parte({ mat: 'pele', cor: n % 2 ? c.pele : mix(c.pele, '#ffffff', 0.04), comps: [M.dedos[n].forma], massas: M.dedos[n].massas, regiao: reg, vol: 0.9, pinta: false, linha: true, sombraForca: 0.5, blur: 0.5, geoSuave: gs }));
      out.push(Anatomia.parte({ mat: 'pele', cor: c.pele, comps: [M.polegar.forma], massas: M.polegar.massas, regiao: reg, vol: 0.95, pinta: false, linha: true, sombraForca: 0.5, blur: 0.5, geoSuave: gs })); return out;
    }
    if (c.atras) c.atras(partes, y, fase).forEach(function (m) { partes.push(m); });
    if (!c.semPernas) {
      partes.push({ mat: 'tecido', cor: c.calca, forma: f.tubo([[-9, y(-38), 8.2], [-9.5 - sw * 0.5, y(-23), 7], [-9.5 - sw, y(-10), 6.2]]), vol: 0.85, dobras: { ang: 0.1, freq: 0.5, amp: 0.6 }, fluxo: 1.57 });
      partes.push({ mat: 'couro', cor: c.bota, forma: bota(-9.5 - sw), vol: 0.8, linha: true });
      partes.push({ mat: 'tecido', cor: mix(c.calca, '#ffffff', 0.06), forma: f.tubo([[10, y(-38), 8.6], [10.5 + sw * 0.5, y(-23), 7.2], [10.5 + sw, y(-10), 6.4]]), vol: 0.85, dobras: { ang: -0.1, freq: 0.5, amp: 0.6 }, fluxo: 1.57 });
      partes.push({ mat: 'couro', cor: mix(c.bota, '#ffffff', 0.06), forma: bota(10.5 + sw), vol: 0.8, linha: true });
    }
    partes.push({ mat: 'tecido', cor: c.camisa, forma: TR.formaCamisa, caixa: TR.formaCamisa.caixa, pincel: 0.5, pincelOpt: { len: 0.55, alfa: 0.6, jit: 0.5, dlTol: 0.16, realceAlfa: 0.4, realceLen: 0.6, zona: TR.zonaCamisa }, massas: TR.massasCamisa, vol: 1.05, dobras: { ang: 1.25, freq: 0.36, amp: 0.3 }, eixo: 1.5 });
    partes.push({ mat: 'pele', cor: c.peleS, forma: TR.formaPescoco, caixa: TR.formaPescoco.caixa, massas: TR.massasPescoco, geoSuave: { escala: 3.2, raio: 3.4, calor: 0.07, rubor: 0, sombra: 1 }, vol: 0.8, pinta: false });
    TR.gola.forEach(function (g) { partes.push({ mat: 'tecido', cor: c.gola || mix(c.camisa, '#000000', 0.25), forma: g, caixa: g.caixa, vol: 0.5, pinta: false }); });
    var cuff = c.punho || mix(c.camisa, '#000000', 0.2);
    var bk = bracoAnat(-1, [[-23 - dxs, y(-67)], [-30 - dxs * 0.6, y(-54)], [-32 - dxs * 0.3, y(-41.6)]], 8.4, { ant: 'e', post: 'd', radial: 'd', mangaFim: c.mangaFim || 0.72 }, c.manga || c.camisa, cuff, 'bt', { ang: 0.3, freq: 0.45, amp: 0.5 }, { ang: 0.9, freq: 0.45, amp: 0.5 });
    bk.forEach(function (m) { partes.push(m); }); mao(-32 - dxs * 0.3, y(-35), 1.6, 1.0, -1, c.curlT === undefined ? 0.7 : c.curlT, 'bt').forEach(function (m) { partes.push(m); });
    partes.push({ mat: 'couro', cor: c.cinto || '#4a2e1c', forma: f.tubo([[-TR.par.larguraCintura / 2, y(-34), 3.4], [0, y(-33), 3.4], [TR.par.larguraCintura / 2, y(-34), 3.4]]), vol: 0.9, fluxo: 0, desgaste: 0.5 });
    if (c.corpoExtra) c.corpoExtra(partes, y, TR).forEach(function (m) { partes.push(m); });
    var iF0 = partes.length;
    var bf = bracoAnat(1, [[20 + dxs, y(-68)], [27 + dxs * 0.6, y(-56)], [29, y(-44)]], 8.6, { ant: 'd', post: 'e', radial: 'e', mangaFim: c.mangaFim || 0.72 }, c.manga || c.camisa, cuff, 'bf', { ang: 0.9, freq: 0.5, amp: 0.6 }, { ang: 1.3, freq: 0.45, amp: 0.5 });
    bf.forEach(function (m) { partes.push(m); });
    var iF1 = partes.length;
    CAB.partes.forEach(function (m) { partes.push(m); });
    if (c.cabecaExtra) c.cabecaExtra(partes, y, CAB).forEach(function (m) { partes.push(m); });
    if (c.itens) c.itens(partes, y, fase).forEach(function (m) { partes.push(m); });
    mao(c.maoF ? c.maoF[0] : 29.5, y(c.maoF ? c.maoF[1] : -38), c.maoF ? c.maoF[2] : 1.6, 1.0, 1, c.curlF === undefined ? 0.8 : c.curlF, 'bf').forEach(function (m) { partes.push(m); });
    if (c.frente) c.frente(partes, y, fase).forEach(function (m) { partes.push(m); });
    return partes;
  }
  function spec(w, h, ox, oy, partes, seed) { return { w: w, h: h, ox: ox, oy: oy, seed: seed || 5, contorno: 0.9, partes: partes }; }
  function base(n, r) { // base de pedra das torres
    r = r || 1;
    return [O([[-38 * r, 6], [-28 * r, 17], [0, 21], [28 * r, 17], [38 * r, 6], [28 * r, -4], [0, -8], [-28 * r, -4]], 0.5, { mat: 'pedra', cor: '#7a766e', vol: 0.6 }),
      O([[-32 * r, 2], [-22 * r, 11], [0, 14], [22 * r, 11], [32 * r, 2], [22 * r, -6], [0, -9], [-22 * r, -6]], 0.5, { mat: 'pedra', cor: '#d2cfc6', vol: 0.5 })];
  }
  // ---------------------------------------------------------------- inimigos comuns
  X.cacador = function (fase, o) {
    var ch = '#4f7a3a';
    var P1 = humano(fase, { pele: '#f2c08c', peleS: '#dca47a', camisa: '#c9a24a', manga: '#c9a24a', punho: '#7a5a2a', calca: '#6b4a2a', bota: '#4a2e1c', cinto: '#6b4a24', cab: { cp: { expr: 'bravo' }, iris: '#3a2a1a', sobr: '#3a2410', boca: false },
      atras: function () { return [Tb([[36, -52, 2.2], [43, -86, 2.1], [47, -104, 2.0]], { mat: 'madeira', cor: '#7a5424', vol: 0.9, fluxo: -1.3, desgaste: 0.3 })]; },
      cabecaExtra: function (p, y) { var b = []; var N = P.Cabelo, Rz = function (x, yy, a, l, w, cv) { return { x: x, y: yy, ang: a, len: l, larg: w, curva: cv || 0 }; };
        N.grupo([Rz(-5, -77, 1.9, 12, 3.6), Rz(-1, -75, 1.6, 12, 3.8), Rz(4, -76, 1.35, 12, 3.6)], { seed: 61, cores: ['#4a2e18', '#3a2410'], gravidade: 0.1, gancho: 0.3, passos: 5, pBrilho: 0.2 }).forEach(function (m) { b.push(m); });
        b.push(O([[-30, -98], [-22, -103], [0, -105], [22, -103], [30, -98], [22, -95], [0, -94], [-22, -95]], 0.5, { mat: 'tecido', cor: ch, vol: 0.8, dobras: { ang: 0, freq: 0.5, amp: 0.3 } }));
        b.push(O([[-14, -99], [-12, -112], [-4, -118], [8, -117], [15, -110], [15, -99], [0, -96]], 0.5, { mat: 'tecido', cor: mix(ch, '#ffffff', 0.08), vol: 1, dobras: { ang: 0.1, freq: 0.6, amp: 0.4 } }));
        b.push(Tb([[-14.5, -100, 2.4], [0, -97.5, 2.4], [15, -100, 2.4]], { mat: 'tecido', cor: '#2f4a22', vol: 0.8, pinta: false }));
        return b; },
      itens: function () { var r = []; r.push(Tb([[47, -112, 1.6], [53, -118, 1.6], [58, -112, 1.6], [54, -105, 1.6], [47, -106, 1.6], [41, -112, 1.6], [47, -112, 1.6]], { mat: 'madeira', cor: '#7a5424', vol: 0.8, pinta: false })); r.push(O([[41, -112], [47, -119], [54, -118], [58, -112], [54, -104], [47, -105]], 0.5, { mat: 'tecido', cor: '#e2efd8', vol: 0.3, pinta: false, sombraForca: 0.2, linha: false })); return r; } });
    return spec(112, 150, 50, 128, P1, 11);
  };
  X.mecanico = function (fase, o) {
    var az = '#3a7fd0';
    var P1 = humano(fase, { pele: '#f6c9a6', peleS: '#e0a982', camisa: az, manga: '#4a8de0', punho: '#2a5fa8', calca: '#2f68b8', bota: '#5a3a26', cinto: '#2a4a80', cab: { cp: { expr: 'doce', olhoW: 0.24, olhoH: 0.16 }, iris: '#4a3a2a', sobr: '#5a3a22', boca: true, rubor: 0.3 }, mangaFim: 0.6,
      corpoExtra: function (p, y) { return [O([[-9, y(-62)], [9, y(-62)], [10, y(-40)], [-10, y(-40)]], 0.3, { mat: 'tecido', cor: '#2a5fa8', vol: 0.6, pinta: false }), Tb([[-9, y(-66), 1.4], [-3, y(-62), 1.4]], { mat: 'tecido', cor: '#d9a63a', vol: 0.7, pinta: false }), Tb([[9, y(-66), 1.4], [3, y(-62), 1.4]], { mat: 'tecido', cor: '#d9a63a', vol: 0.7, pinta: false })]; },
      cabecaExtra: function () { return [O([[-20, -97], [-18, -112], [-6, -119], [10, -119], [19, -111], [20, -97], [8, -100], [-8, -100]], 0.5, { mat: 'couro', desgaste: 0, cor: '#f2c230', vol: 1, dobras: { ang: 0, freq: 0.4, amp: 0.2 } }), Tb([[-22, -98, 2.4], [0, -100.5, 2.4], [22, -98, 2.4]], { mat: 'couro', desgaste: 0, cor: '#e0aa20', vol: 0.8, pinta: false }), E(1, -113, 4, 2.6, { mat: 'cristal', facetas: false, cor: '#fff6c0', vol: 1, pinta: false, linha: false })]; },
      itens: function (p, y, fa) { return [Tb([[30, y(-34), 1.8], [44, y(-50), 1.9]], { mat: 'metal', plano: false, cor: '#aab4c0', vol: 0.9 }), O([[40, y(-47)], [47, y(-56)], [51, y(-52)], [47, y(-48)], [49, y(-44)], [44, y(-45)]], 0.3, { mat: 'metal', plano: false, cor: '#c0cad6', vol: 0.8 })]; } });
    return spec(112, 150, 50, 128, P1, 12);
  };
  X.motoqueiro = function (fase, o) {
    var r = fase * TAU, p = [], rb = '#d94a3a';
    function roda(cx) { var q = [E(cx, -10, 11, 11, { mat: 'couro', cor: '#2a2a2a', vol: 0.9 }), E(cx, -10, 6.5, 6.5, { mat: 'metal', plano: false, cor: '#8a8f98', vol: 0.5, pinta: false })]; for (var i = 0; i < 3; i++) { var a = r + i * 1.0472; q.push(Tb([[cx + Math.cos(a) * 6, -10 + Math.sin(a) * 6, 0.9], [cx - Math.cos(a) * 6, -10 - Math.sin(a) * 6, 0.9]], { mat: 'metal', plano: false, cor: '#c8ccd2', vol: 0.8, pinta: false })); } q.push(E(cx, -10, 2, 2, { mat: 'metal', plano: false, cor: '#555', vol: 0.8, pinta: false })); return q; }
    roda(-19).forEach(function (m) { p.push(m); }); roda(19).forEach(function (m) { p.push(m); });
    p.push(O([[-20, -26], [-8, -30], [10, -29], [24, -26], [24, -18], [8, -14], [-14, -15], [-22, -19]], 0.4, { mat: 'couro', desgaste: 0, cor: rb, vol: 1 }));
    p.push(O([[8, -27], [22, -32], [26, -24], [18, -17]], 0.4, { mat: 'couro', desgaste: 0, cor: mix(rb, '#000', 0.15), vol: 0.9 }));
    p.push(Tb([[19, -27, 1.6], [24, -40, 1.6]], { mat: 'metal', plano: false, cor: '#444', vol: 0.8 }));
    p.push(Tb([[-8, -16, 2.2], [-2, -10, 2.4], [6, -9, 2.4]], { mat: 'metal', plano: false, cor: '#3a3a40', vol: 0.8 }));
    p.push(Tb([[-4, -33, 5.4], [-3, -44, 5.6], [2, -51, 5.2]], { mat: 'tecido', cor: '#3a6fb0', vol: 0.9, dobras: { ang: 0.3, freq: 0.5, amp: 0.4 } }));
    p.push(Tb([[2, -35, 4], [12, -30, 3.6], [20, -22, 3.4]], { mat: 'tecido', cor: '#2f5f9a', vol: 0.85 }));
    p.push(Tb([[3, -49, 3.6], [14, -45, 3.2], [21, -41, 3.2]], { mat: 'tecido', cor: '#3a6fb0', vol: 0.85 }));
    p.push(E(22, -41, 3.4, 3.2, { mat: 'tecido', cor: '#2a2a2a', vol: 0.8, pinta: false }));
    p.push(E(3, -58, 9, 9.5, { mat: 'couro', desgaste: 0, cor: '#ffd23a', vol: 1 }));
    p.push(O([[4, -60], [12, -60.5], [13, -55], [6, -53.5]], 0.4, { mat: 'cristal', facetas: false, cor: '#3a5a78', vol: 0.8, pinta: false }));
    return spec(90, 86, 40, 80, p, 13);
  };
  X.drone = function (fase, o) {
    var b = Math.sin(fase * TAU) * 1.2, p = [], y = function (v) { return v + b; };
    [-1, 1].forEach(function (s) { p.push(Tb([[s * 9, y(-40), 1.4], [s * 20, y(-52), 1.8]], { mat: 'metal', plano: false, cor: '#555a64', vol: 0.8 })); p.push(E(s * 22, y(-54), 12, 2.6, { mat: 'cristal', facetas: false, cor: '#c8dce0', vol: 0.5, pinta: false, linha: false })); p.push(E(s * 20, y(-52), 3.2, 3.2, { mat: 'metal', plano: false, cor: '#444', vol: 0.9 })); });
    [-1, 1].forEach(function (s) { p.push(Tb([[s * 6, y(-26), 1.6], [s * 8, y(-16), 1.4]], { mat: 'metal', plano: false, cor: '#444a54', vol: 0.8 })); });
    p.push(E(0, y(-36), 16, 13, { mat: 'metal', plano: { bisel: 1.2, inclina: [0.02, 0.05], horizonte: 0.05 }, cor: '#8a97b0', vol: 1 }));
    p.push(E(0, y(-35), 8.5, 8.5, { mat: 'metal', plano: false, cor: '#2a2a30', vol: 0.9 }));
    p.push(E(0, y(-35), 5.2, 5.2, { mat: 'cristal', facetas: false, cor: '#e0302a', vol: 1, pinta: false, linha: false }));
    p.push(Tb([[0, y(-48), 1.4], [0, y(-58), 1.4]], { mat: 'metal', plano: false, cor: '#2a2a30', vol: 0.8 })); p.push(E(0, y(-59), 2.4, 2.4, { mat: 'cristal', facetas: false, cor: '#ff5a4a', vol: 1, pinta: false, linha: false }));
    return spec(80, 80, 40, 66, p, 14);
  };
  X.trator = function (fase, o) {
    var p = [], r = fase * TAU, am = '#f4b524';
    p.push(O([[-26, -2], [28, -2], [34, -9], [34, -17], [28, -22], [-26, -22], [-32, -14]], 0.3, { mat: 'metal', plano: false, cor: '#34343c', vol: 0.9 }));
    for (var i = 0; i < 6; i++) { var cx = -22 + i * 9.4; p.push(E(cx, -12, 4.8, 4.8, { mat: 'metal', plano: false, cor: '#8a8f98', vol: 0.9 })); p.push(E(cx + Math.cos(r + i) * 1.6, -12 + Math.sin(r + i) * 1.6, 1.2, 1.2, { mat: 'metal', plano: false, cor: '#333', vol: 0.8, pinta: false })); }
    p.push(O([[-22, -22], [24, -22], [30, -30], [30, -42], [22, -48], [-10, -48], [-22, -40]], 0.35, { mat: 'couro', desgaste: 0, cor: am, vol: 1.1 }));
    p.push(O([[-14, -38], [4, -38], [4, -32], [-14, -32]], 0.25, { mat: 'couro', desgaste: 0, cor: '#e09a14', vol: 0.8 }));
    p.push(O([[2, -46], [26, -46], [28, -62], [24, -76], [8, -76], [2, -62]], 0.3, { mat: 'couro', desgaste: 0, cor: am, vol: 1.1 }));
    p.push(O([[7, -58], [24, -58], [24, -71], [7, -71]], 0.25, { mat: 'cristal', facetas: false, cor: '#7ac0f0', vol: 0.8, pinta: false }));
    p.push(E(16, -64, 3.4, 3.4, { mat: 'liso', cor: '#2a1810', pinta: false, sombra: false, linha: false })); p.push(E(15.5, -65, 1.2, 1.2, { mat: 'liso', cor: '#fff', pinta: false, sombra: false, linha: false }));
    p.push(Tb([[-4, -48, 3], [-4, -66, 3.2]], { mat: 'metal', plano: false, cor: '#34343c', vol: 0.9 }));
    p.push(O([[-44, -20], [-34, -20], [-34, -48], [-44, -48]], 0.25, { mat: 'metal', plano: false, cor: '#aab0b8', vol: 1 }));
    [-26, -34, -42].forEach(function (yy, k) { p.push(O([[-44, yy], [-34, yy], [-34, yy - 5], [-44, yy - 5]], 0.2, { mat: 'couro', desgaste: 0, cor: '#f4c430', vol: 0.8, pinta: false })); });
    p.push(Tb([[-34, -32, 2.6], [-24, -30, 2.8]], { mat: 'metal', plano: false, cor: '#34343c', vol: 0.9 }));
    p.push(O([[32, -30], [38, -30], [38, -22], [32, -22]], 0.3, { mat: 'couro', desgaste: 0, cor: '#ffe080', vol: 0.6 }));
    return spec(110, 120, 56, 106, p, 15);
  };
  return { X: X, humano: humano, cabeca: cabeca, spec: spec, base: base, O: O, Tb: Tb, E: E, mix: mix, NATIVO: NATIVO, TAU: TAU };
})();
