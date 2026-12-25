// Iara v2: pedra, água, cristais facetados, cabelo em mechas, tubos orgânicos, mãos e rosto detalhados.
function iaraF32(fase) {
  var P = PintorF32, f = P.forma, B = Math.sin(fase * 6.2832) * 1.2, PELE = '#f9d4ac', PELE_S = '#ecb88f';
  function y(v) { return v + B; }
  var semente = 3; function cristal(x, h, w, incl, cor) { return P.Cristal({ x: x, h: h, w: w, incl: incl, cor: cor, seed: semente++ }); }
  function mao(x, yy, ang, k, lado, reg) { return P.Mao({ x: x, y: yy, ang: ang, k: k, pele: PELE, pele2: PELE_S, lado: lado, curl: 0.3, regiao: reg }); }
  function flor(x, yy, cor, r) { var pet = []; for (var i = 0; i < 5; i++) { var a = i / 5 * 6.2832; pet.push(f.elipse(x + Math.cos(a) * r * 0.62, yy + Math.sin(a) * r * 0.62, r * 0.55, r * 0.4, a)); } return [{ mat: 'tecido', cor: cor, forma: f.uniao.apply(null, pet), vol: 1, pinta: false, sombraForca: 0.4 }, { mat: 'tecido', cor: '#ffd23a', forma: f.elipse(x, yy, r * 0.32, r * 0.32), vol: 1, pinta: false, sombra: false }]; }
  var escamas = function (x, yy, al) { var k = 0.8 + 0.28 * Math.abs(Math.sin(x * 0.85 + (Math.floor(yy / 3.4) % 2) * 1.57)) * Math.abs(Math.sin(yy * 0.92)); return [al[0] * k, al[1] * k, al[2] * k]; };
  var cabeloF = function (xx, yy) { return Math.atan2(1, xx * 0.07); };
  var partes = [
    { mat: 'pedra', cor: '#8a867e', forma: f.organica([[-44, 6], [-34, -9], [-12, -15], [14, -14], [36, -8], [44, 6], [32, 19], [6, 23], [-26, 19]], 0.5), vol: 0.5, blur: 0.5 },
    { mat: 'pedra', cor: '#9a968c', forma: f.organica([[-40, 8], [-34, -2], [-26, 1], [-27, 10], [-37, 13]], 0.5), vol: 0.9, pinta: false },
    { mat: 'pedra', cor: '#928e84', forma: f.organica([[28, 9], [34, -2], [43, 2], [41, 12], [32, 15]], 0.5), vol: 0.9, pinta: false },
    { mat: 'agua', cor: '#2f9fd6', forma: f.organica([[-33, 5], [-22, -6], [0, -9], [22, -6], [33, 5], [22, 13], [0, 16], [-22, 13]], 0.5), vol: 0.15, pinta: false, sombraForca: 0.3 },
    cristal(-35, 34, 5.6, -3, '#74d4ee'), cristal(36, 38, 6.2, 3, '#8ee0f6'), cristal(-21, 24, 4.6, -2, '#5fc4ea'), cristal(23, 28, 5, 2, '#9ae6f8'), cristal(-28, 18, 3.6, 1, '#b0eefc'),
    { mat: 'pedra', cor: '#8e8a80', forma: f.organica([[-42, 5], [-38, -2], [-30, -3], [-27, 4], [-31, 9], [-39, 9]], 0.5), vol: 0.9, pinta: false },
    { mat: 'pedra', cor: '#8e8a80', forma: f.organica([[28, 6], [32, -1], [41, -1], [45, 5], [40, 10], [31, 10]], 0.5), vol: 0.9, pinta: false },
    { mat: 'pedra', cor: '#9c988e', forma: f.organica([[-21, 3], [-15, -9], [3, -13], [19, -9], [24, 3], [12, 8], [-9, 8]], 0.5), vol: 0.85 },
    // massa de cabelo (miolo escuro, não define a silhueta)
    { mat: 'cabelo', cor: '#10265e', forma: f.organica([[-14, y(-64)], [-19, y(-48)], [-20, y(-30)], [-14, y(-16)], [0, y(-12)], [14, y(-16)], [20, y(-30)], [19, y(-48)], [14, y(-64)], [0, y(-70)]], 0.5), vol: 0.7, fluxoF: cabeloF, variacao: 1.0 },
    { mat: 'couro', cor: '#2cb8a4', textura: escamas, fluxoModo: 'guias', guias: [[-1, -17], [14, -11], [29, -15], [38, -28], [38, -41], [34, -50]].map(function (q) { return [q[0], q[1] + B]; }), forma: f.tubo([[-1, y(-17), 10], [14, y(-11), 9.2], [29, y(-15), 7.6], [38, y(-28), 6.2], [38, y(-41), 5], [34, y(-50), 3.8]]), vol: 0.95, fluxo: 0.9, desgaste: 0, variacao: 0.5 },
    { mat: 'tecido', cor: '#3fd8bf', forma: f.organica([[32, y(-49)], [40, y(-60)], [49, y(-66)], [45, y(-52)], [49, y(-40)], [40, y(-42)], [35, y(-44)]], 0.45), vol: 0.5, fluxo: -0.8, dobras: { ang: 0.6, freq: 1.0, amp: 0.4 } },
    // corpo
    { mat: 'pele', cor: PELE_S, forma: f.tubo([[0, y(-54), 5], [0, y(-45), 6.4]]), vol: 0.8, pinta: false },
    { mat: 'pele', cor: PELE, forma: f.organica([[-14, y(-45)], [-8, y(-49)], [0, y(-48)], [8, y(-49)], [14, y(-45)], [12, y(-38)], [-12, y(-38)]], 0.5), vol: 0.9, pinta: false },
    { mat: 'tecido', cor: '#25bfa6', forma: f.organica([[-12, y(-41)], [-6, y(-44)], [0, y(-40)], [6, y(-44)], [12, y(-41)], [13, y(-28)], [10, y(-15)], [0, y(-12)], [-10, y(-15)], [-13, y(-28)]], 0.5), vol: 1.0, dobras: { ang: 1.4, freq: 0.5, amp: 0.7 }, fluxo: 1.5 },
    { mat: 'pele', regiao: 'braco-e', cor: PELE, forma: f.tubo([[-12, y(-42), 4.8], [-17, y(-31), 4.3], [-8, y(-24), 3.8]]), vol: 0.85 },
    { mat: 'pele', regiao: 'braco-d', cor: PELE, forma: f.tubo([[12, y(-42), 4.8], [17, y(-31), 4.3], [8, y(-24), 3.8]]), vol: 0.85 },
  ];
  partes = [].concat.apply([], partes.map(function (q) { return Array.isArray(q) ? q : [q]; }));
  (function () {
    var N = P.Cabelo, R = function (x, yy, ang, len, larg, curva) { return { x: x, y: y(yy), ang: ang, len: len, larg: larg, curva: curva || 0 }; };
    var back = [R(-15, -57, 2.75, 50, 8.6, -0.02), R(-13.5, -65, 2.45, 58, 9.6, 0), R(-9, -71, 2.15, 60, 10), R(-4, -74, 1.9, 54, 8.5), R(4, -74, 1.25, 54, 8.5), R(9, -71, 1.0, 60, 10), R(13.5, -65, 0.7, 58, 9.6), R(15, -57, 0.4, 50, 8.6)];
    N.grupo(back, { seed: 3, cores: ['#14307a', '#183680'], gravidade: 0.32, gancho: 0.5, passos: 7, pBrilho: 0.3 }).forEach(function (m) { partes.push(m); });
    var mid = [R(-12, -67, 2.1, 46, 6.4, 0.01), R(-7, -72, 1.9, 42, 5.8), R(7, -72, 1.25, 44, 6.0), R(12, -67, 1.05, 48, 6.6, -0.01)];
    N.grupo(mid, { seed: 11, cores: ['#1c3b8c', '#204496'], gravidade: 0.34, gancho: 0.7, passos: 7, pBrilho: 0.6 }).forEach(function (m) { partes.push(m); });
  })();
  mao(-7.5, y(-19), -0.25, 0.9, -1, 'braco-e').forEach(function (m) { partes.push(m); }); mao(7.5, y(-19), 3.39, 0.9, 1, 'braco-d').forEach(function (m) { partes.push(m); });
  partes.push({ mat: 'cristal', facetas: false, cor: '#ffeef8', forma: f.elipse(0, y(-24.5), 4.6, 4.6), vol: 1, pinta: false, sombraForca: 0.3, linha: false });
  // cabeça
  var ROSTO = P.Rosto({ cx: 0, cy: y(-59.5), larg: 23, alt: 27, pele: PELE, pele2: PELE_S, expressao: 'doce', iris: '#2a78bd', cilios: true, olho: '#f7f2ea', sobr: '#2c2050', labio: '#d2606c', olhoW: 0.27, olhoH: 0.15, olhoY: 0, narizY: 0.2, bocaY: 0.36, boca: { visivel: true, larg: 0.3 }, sobrEsp: 0.03 });
  partes.push.apply(partes, ROSTO.altura);
  partes.push({ mat: 'pele', usaRelevo: true, anatomia: ROSTO.anat, textura: ROSTO.tinta, cor: PELE, forma: f.organica([[0, y(-73)], [-9.5, y(-70)], [-13, y(-62)], [-12, y(-54)], [-7, y(-47.5)], [0, y(-45.5)], [7, y(-47.5)], [12, y(-54)], [13, y(-62)], [9.5, y(-70)]], 0.55), vol: 1.1, eixo: 1.4 });
  partes.push.apply(partes, ROSTO.feicoes);
  (function () {
    var N = P.Cabelo, R = function (x, yy, ang, len, larg, curva) { return { x: x, y: y(yy), ang: ang, len: len, larg: larg, curva: curva || 0 }; };
    partes.push({ mat: 'cabelo', cor: '#264aa0', forma: f.organica([[-12.5, y(-63)], [-11, y(-72)], [0, y(-76)], [11, y(-72)], [12.5, y(-63)], [9.5, y(-66.5)], [4, y(-70.5)], [-4, y(-70.5)], [-9.5, y(-66.5)]], 0.5), vol: 1.0, fluxoF: function (xx, yy) { return Math.atan2(1.4, xx * 0.22); }, pincel: 1.3, sombraForca: 0.6 });
    var lados = [R(-14, -66, 2.0, 44, 5.4, 0), R(-12.5, -70, 2.1, 34, 4.2, 0.01), R(14, -66, 1.15, 44, 5.4, 0), R(12.5, -70, 1.05, 34, 4.2, -0.01)];
    N.grupo(lados, { seed: 21, cores: ['#2a50ad', '#2e56b4'], gravidade: 0.3, gancho: 1.0, passos: 7, pBrilho: 1, brilhoCor: '#a8c0ff' }).forEach(function (m) { partes.push(m); });
    var franja = [R(0, -76, 2.9, 14, 3.6, -0.05), R(1, -76, 0.25, 15, 3.6, 0.05), R(-4, -75, 2.4, 11, 2.8, -0.04)];
    N.grupo(franja, { seed: 33, cores: ['#2a50ad'], gravidade: 0.05, gancho: 0.4, passos: 5, pBrilho: 0.8, brilhoCor: '#a8c0ff' }).forEach(function (m) { partes.push(m); });
  })();
  [[-11, -74, '#ff7aa8'], [-4, -77.6, '#ffe14d'], [4, -77.6, '#fff4f4'], [11, -74, '#c58aff']].forEach(function (fl) { flor(fl[0], y(fl[1]), fl[2], 4.3).forEach(function (m) { partes.push(m); }); });
  partes.push({ mat: 'tecido', cor: '#3aa655', forma: f.organica([[-15, y(-71)], [-19, y(-76)], [-12, y(-75)]], 0.4), vol: 0.6, pinta: false }); partes.push({ mat: 'tecido', cor: '#3aa655', forma: f.organica([[15, y(-71)], [19, y(-76)], [12, y(-75)]], 0.4), vol: 0.6, pinta: false });
  return { w: 112, h: 124, ox: 54, oy: 96, seed: 9, contorno: 0.9, partes: partes,
    decalques: function (c) {
      c.save(); c.translate(0, B); c.lineCap = 'round'; c.lineJoin = 'round';
      c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = 0.8; [[-24, 6, 7], [22, 7, 6], [0, 13, 9], [-10, 9, 5]].forEach(function (r) { c.beginPath(); c.ellipse(r[0], r[1], r[2], r[2] * 0.36, 0, 0.3, 2.8); c.stroke(); });
      c.restore();
    } };
}
