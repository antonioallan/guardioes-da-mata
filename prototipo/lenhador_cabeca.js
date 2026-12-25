// Lenhador com CABEÇA ANATÔMICA (fase 4.2A): crânio/mandíbula num contorno Hermite por marcos, massas e planos faciais, Rosto() guiado por marcos. Resto = lenhador.js original.
// Lenhador v2: anatomia conectada (tubos orgânicos, mãos com dedos), dobras de tecido, barba em mechas, rosto detalhado.
function lenhadorCabeca(fase, opc) {
  opc = opc || {};
  var P = Pintor, f = P.forma, sw = Math.sin(fase * 6.2832) * 7, bob = -Math.abs(Math.sin(fase * 6.2832)) * 1.6, B = bob;
  var PELE = '#f0b88a', PELE_S = '#e6a374';
  function y(v) { return v + B; }
  function mao(x, yy, ang, k, lado, curl, reg) { return P.Mao({ x: x, y: yy, ang: ang, k: k, pele: PELE, pele2: PELE_S, lado: lado, curl: curl === undefined ? 0.85 : curl, regiao: reg }); }
  var xadrez = function (x, yy, al) { var s = Math.sin(x * 0.62) > 0.15 ? 1 : 0, t = Math.sin(yy * 0.62) > 0.15 ? 1 : 0, k = 1 - 0.28 * s - 0.28 * t + 0.24 * s * t; return [al[0] * k, al[1] * k * (1 - 0.12 * (s + t)), al[2] * k * (1 - 0.12 * (s + t))]; };
  var canelado = function (x, yy, al) { var k = 0.93 + 0.07 * Math.sin(x * 1.7); return [al[0] * k, al[1] * k, al[2] * k]; };
  function bota(fx, cor) { return f.organica([[fx - 11, y(-9)], [fx - 7, y(-15)], [fx + 3, y(-14)], [fx + 8, y(-9)], [fx + 14, y(-4)], [fx + 14, y(3)], [fx - 10, y(3)]], 0.35); }
  var CAB = Anatomia.Cabeca({ cx: 3, cxC: 1.0, cy: y(-83), larg: 33, alt: 30, dir: 0.3, olhoW: 0.225, olhoH: 0.14, olhoY: -0.1, narizY: 0.17, expr: 'bravo', topo: y(-100.5), queixo: y(-68.5), forma: opc.forma, expressaoMarcos: opc.expressaoMarcos });
  var ROSTO = P.Rosto({ cx: 3, cy: y(-83), larg: 33, alt: 30, pele: PELE, pele2: PELE_S, dir: 0.3, expressao: 'bravo', iris: '#6a4222', sobr: '#4a2a14', olhoW: 0.225, olhoH: 0.14, olhoY: -0.1, narizY: 0.17, boca: { visivel: false }, sobrEsp: 0.05, marcos: CAB.marcos, anatomico: true, tintaFixa: 0 });
  var partes = [];
  // --- machado (atrás) ---
  partes.push({ mat: 'madeira', cor: '#a8723a', forma: f.tubo([[31, y(-50), 2.9], [38, y(-76), 2.7], [46, y(-104), 2.5]]), vol: 0.9, fluxo: -1.32, desgaste: 0.5 });
  partes.push({ mat: 'metal', plano: { bisel: 1.5, inclina: [0.02, 0.07], horizonte: 0.05 }, cor: '#58657a', forma: f.organica([[40, y(-101)], [44, y(-111)], [56, y(-117)], [65, y(-111)], [63, y(-95)], [56, y(-82)], [47, y(-79)], [43, y(-89)]], 0.32), vol: 0.5, blur: 0.4, fluxo: -0.7 });
  partes.push({ mat: 'metal', plano: false, cor: '#b4bfcf', forma: f.organica([[57, y(-114)], [65, y(-111)], [63, y(-95)], [56, y(-82)], [53, y(-86)], [59, y(-97)]], 0.3), vol: 0.35, pinta: false, sombra: false, desgaste: 1.4 });
  // --- pernas e botas (afastadas, com solado e cano) ---
  function par(fx, cor, solado) { return [{ mat: 'couro', cor: cor, forma: bota(fx), vol: 0.8, linha: true }, { mat: 'couro', cor: solado, forma: f.tubo([[fx - 10, y(2.2), 2.2], [fx + 13, y(2.2), 2.2]]), vol: 0.6, pinta: false, sombra: false, desgaste: 0 }, { mat: 'couro', cor: solado, forma: f.tubo([[fx - 7, y(-13.5), 1.5], [fx + 3, y(-13.5), 1.5]]), vol: 0.6, pinta: false, sombra: false }]; }
  partes.push({ mat: 'tecido', cor: '#34588a', forma: f.tubo([[-9, y(-38), 8.6], [-10 - sw * 0.5, y(-24), 7.4], [-10 - sw, y(-10), 6.4]]), vol: 0.85, dobras: { ang: 0.1, freq: 0.5, amp: 0.7 }, fluxo: 1.57 });
  par(-10 - sw, '#5a3a26', '#2e1c10').forEach(function (m) { partes.push(m); });
  partes.push({ mat: 'tecido', cor: '#3c6199', forma: f.tubo([[11, y(-38), 9], [12 + sw * 0.5, y(-24), 7.8], [12 + sw, y(-10), 6.8]]), vol: 0.85, dobras: { ang: -0.1, freq: 0.5, amp: 0.7 }, fluxo: 1.57 });
  par(12 + sw, '#684430', '#2e1c10').forEach(function (m) { partes.push(m); });
  // --- tronco + pescoço + ombros: uma silhueta ---
  partes.push({ mat: 'pele', cor: PELE_S, forma: f.tubo([[2, y(-80), 7.5], [3, y(-72), 8]]), vol: 0.8, pinta: false });
  partes.push({ mat: 'tecido', cor: '#d8453a', textura: xadrez, forma: f.organica([[-23, y(-68)], [-12, y(-77)], [3, y(-79)], [17, y(-77)], [26, y(-68)], [28, y(-50)], [23, y(-36)], [15, y(-29.5)], [0, y(-28)], [-15, y(-29.5)], [-22, y(-37)], [-27, y(-50)]], 0.5), vol: 1.05, dobras: { ang: 1.25, freq: 0.36, amp: 0.7 }, eixo: 1.5 });
  partes.push({ mat: 'tecido', cor: '#a83027', forma: f.organica([[-9, y(-78)], [3, y(-73)], [14, y(-78)], [10, y(-70)], [3, y(-66)], [-5, y(-70)]], 0.4), vol: 0.5, pinta: false });
  // --- braço de trás (sai da lateral do ombro, por cima do tronco) ---
  partes.push({ mat: 'tecido', cor: '#c83f35', textura: xadrez, regiao: 'braco-t', forma: f.tubo([[-23, y(-68), 9], [-31, y(-55), 7.6], [-33, y(-43), 6.6]]), vol: 0.85, dobras: { ang: 0.3, freq: 0.45, amp: 0.5 }, fluxo: 1.75 });
  partes.push({ mat: 'tecido', cor: '#a8352c', regiao: 'braco-t', forma: f.tubo([[-33.4, y(-45), 7.0], [-33, y(-42.4), 7.0]]), vol: 0.5, pinta: false });
  mao(-33, y(-35), 1.6, 1.0, -1, 0.7, 'braco-t').forEach(function (m) { partes.push(m); });
  partes.push({ mat: 'couro', cor: '#4a2e1c', forma: f.tubo([[-22, y(-34), 3.8], [0, y(-33), 3.8], [22, y(-34), 3.8]]), vol: 0.9, fluxo: 0, desgaste: 1 });
  // fivela: aro externo em relevo, miolo rebaixado (bisel invertido) e língua metálica; tom claro de latão
  partes.push({ mat: 'metal', plano: { bisel: 1.0, inclina: [0.04, 0.04], horizonte: 0.1, brilho: 0.85 }, cor: '#d8c07c', forma: f.organica([[-3.8, y(-38.8)], [6.8, y(-38.8)], [6.8, y(-28.2)], [-3.8, y(-28.2)]], 0.16), vol: 0.5, desgaste: 1.2 });
  partes.push({ mat: 'metal', plano: { bisel: 0.7, rebaixo: true, inclina: [0.0, 0.02], horizonte: 0.0, brilho: 0.5 }, cor: '#b99d58', forma: f.organica([[-1.5, y(-36.5)], [4.5, y(-36.5)], [4.5, y(-30.5)], [-1.5, y(-30.5)]], 0.16), vol: 0.5, desgaste: 0.3 });
  partes.push({ mat: 'metal', plano: false, cor: '#eadbA8'.toLowerCase(), forma: f.tubo([[-1.3, y(-33.5), 0.85], [1.5, y(-33.7), 0.9], [4.3, y(-33.5), 0.85]]), vol: 0.9, pinta: false, desgaste: 0 });
  partes.push({ mat: 'tecido', cor: '#b02e26', forma: f.organica([[-18, y(-58)], [-9, y(-58)], [-9, y(-48)], [-18, y(-48)]], 0.15), vol: 0.5, pinta: false, sombraForca: 0.3 });
  // --- cabeça ---
  partes.push({ mat: 'pele', cor: PELE_S, forma: f.organica([[-14, y(-88)], [-13, y(-80)], [-10, y(-72)]], 0.3), vol: 0.5, pinta: false, sombra: false });
  partes.push.apply(partes, ROSTO.altura);
  partes.push({ mat: 'pele', usaRelevo: true, anatomia: CAB.anat, textura: ROSTO.tinta, cor: opc.corPele || PELE, forma: CAB.forma, caixa: CAB.forma.caixa, massas: CAB.massas, geoSuave: opc.geo === false ? undefined : Object.assign({ escala: 1.8, raio: 2.6, calor: 0.08, rubor: 0.2, sombra: 1 }, opc.geo), vol: 1.1, eixo: 1.4 });
  partes.push.apply(partes, ROSTO.feicoes);
  partes.push({ mat: 'pele', cor: PELE, forma: f.elipse(CAB.ponto('temporaE')[0] + 2.2, y(-85), 3.2, 5), vol: 0.9, pinta: false }); // orelha
  partes.push({ mat: 'cabelo', cor: '#8a5a2c', forma: f.organica([[-15, y(-84)], [-12, y(-71)], [-4, y(-62)], [8, y(-61)], [17, y(-69)], [20, y(-82)], [14, y(-78)], [6, y(-75)], [-4, y(-75)], [-10, y(-79)]], 0.55), vol: 1.0, fluxoF: function (xx, yy) { return Math.atan2(yy + 78, (xx - 3) * 0.5) + 0.0; }, pincel: 1.4, variacao: 1.4 });
  partes.push({ mat: 'cabelo', cor: '#7a4a22', forma: f.organica([[-4, y(-76)], [3, y(-77.5)], [11, y(-77)], [15, y(-74.5)], [9, y(-73)], [3, y(-74.4)], [-3, y(-73.4)]], 0.5), vol: 0.5, fluxo: 0.15, pinta: false, linha: false });
  partes.push({ mat: 'tecido', cor: '#f08a24', textura: canelado, forma: f.organica([[-17, y(-96)], [-15, y(-110)], [-2, y(-117)], [14, y(-115)], [21, y(-104)], [20, y(-96)], [8, y(-99)], [-6, y(-99)]], 0.5), vol: 1.0, dobras: { ang: 0.1, freq: 1.2, amp: 0.6 }, fluxo: -1.2 });
  partes.push({ mat: 'tecido', cor: '#f5a040', textura: canelado, forma: f.tubo([[-17, y(-97), 4.6], [2, y(-99), 4.8], [20, y(-97), 4.6]]), vol: 0.9, fluxo: 0.05 });
  // --- braço da frente + mão no cabo ---
  partes.push({ mat: 'madeira', cor: '#a8723a', forma: f.tubo([[31, y(-50), 2.9], [34, y(-61), 2.9]]), vol: 0.9, fluxo: -1.32, pinta: false });
  partes.push({ mat: 'tecido', cor: '#df4a3d', textura: xadrez, regiao: 'braco-f', forma: f.tubo([[20, y(-70), 9.5], [30, y(-63), 8.2], [31, y(-53), 7.4]]), vol: 0.9, dobras: { ang: 0.9, freq: 0.5, amp: 0.6 }, fluxo: 1.2 });
  // mão da frente: palma, depois o cabo (passa entre a palma e os dedos), depois os dedos que o envolvem
  var cabo = { mat: 'madeira', cor: '#a8723a', forma: f.tubo([[32.5, y(-46), 2.9], [37, y(-68), 2.8], [41, y(-84), 2.7]]), vol: 0.9, fluxo: -1.32, pinta: false, sombraForca: 0.4 };
  var mf = mao(29.4, y(-50), -0.35, 1.08, 1, 1.45, 'braco-f'); partes.push(mf[0]); partes.push(cabo); for (var i2 = 1; i2 < mf.length; i2++) partes.push(mf[i2]);
  if (opc.nu) { var CORES = { '#8a5a2c': 1, '#7a4a22': 1, '#f08a24': 1, '#f5a040': 1 }; partes = partes.filter(function (q) { return !CORES[q.cor]; }); }
  return {
    w: 124, h: 130, ox: 52, oy: 120, seed: 5, contorno: 0.9, partes: partes,
    decalques: function (c) {
      c.save(); c.translate(0, B); c.lineCap = 'round'; c.lineJoin = 'round';
      c.fillStyle = '#f0e6d0'; for (var k = 0; k < 3; k++) { c.beginPath(); c.arc(3, -56 + k * 9, 1.25, 0, 6.2832); c.fill(); c.lineWidth = 0.5; c.strokeStyle = 'rgba(50,20,10,0.6)'; c.stroke(); }
      c.strokeStyle = 'rgba(90,15,10,0.55)'; c.lineWidth = 0.9; c.beginPath(); c.moveTo(3, -59); c.lineTo(3, -38.5); c.stroke();
      c.strokeStyle = 'rgba(30,18,10,0.5)'; c.lineWidth = 0.8; 
      c.restore();
    }
  };
}
