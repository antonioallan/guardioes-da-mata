// Lenhador 4.2F.1: refinamento da PINTURA do jeans (a geometria anatômica da 4.2F é a mesma, byte a byte: este arquivo só reescreve massas de sombreamento e opções de pincelada das duas calças). Opt-in: opc.refino === false devolve exatamente a 4.2F. Base: lenhador_pernas.js (preservado).
// Diagnóstico (ferramentas/diagnostico-manchas.js): as manchas claras alongadas vêm sobretudo dos REALCES PINTADOS do tecido (faixas mate nas cristas, 'realces' do Pintor) sobre as massas anatômicas, e secundariamente de picos de sombreamento concentrados (gastrocnêmio medial, patela, sóleo, vasto medial, pregas do joelho).
// Ajustes: massas mais largas, mais baixas e de queda mais suave (exp menor); realces pintados menores e mais discretos, restritos às zonas anatômicas da perna; acúmulo de tecido acima do cano da bota.
var JEANS_F42F1 = {
  // fator de altura (h), de raio (r) e expoente (exp) por massa da perna (ordem de Anatomia.Perna.massas); índices >= 14 (pelve) ficam como estão
  massas: { 0: [1, 1, 2.4], 1: [0.82, 1.25, 1.7], 2: [0.9, 1.2, 1.8], 3: [0.8, 1.2, 1.8], 4: [0.72, 1.3, 1.7], 5: [0.68, 1.35, 1.7], 6: [0.8, 1.2, 1.9], 7: [0.8, 1.2, 1.9], 8: [0.72, 1.3, 1.7], 9: [0.75, 1.3, 1.7], 10: [0.6, 1.3, 1.8], 11: [0.7, 1.3, 1.8], 12: [0.7, 1.2, 1.8], 13: [0.7, 1.2, 1.8] },
  realceAlfa: 0.3, realceLen: 0.5, acumulo: 0.22
};
function refinarMassa(m, f) {
  var o = Object.assign({}, m); if (!f) return o; var hf = f[0], rf = f[1], ex = f[2];
  if (o.tipo === 'crista') { o.h0 *= hf; o.h1 = o.h1 === undefined ? undefined : o.h1 * hf; o.r0 *= rf; o.r1 = o.r1 === undefined ? undefined : o.r1 * rf; } else if (o.tipo === 'cupula') { o.h *= hf; o.r = [o.r[0] * rf, o.r[1] * rf]; }
  o.exp = ex; return o;
}
function lenhadorPernas42F1(fase, opc) {
  opc = opc || {}; var s = lenhadorPernas42F(fase, opc); if (opc.refino === false) return s;
  var C = Object.assign({}, JEANS_F42F1, opc.jeans), sw = Math.sin(fase * 6.2832) * 7, B = -Math.abs(Math.sin(fase * 6.2832)) * 1.6, y = function (v) { return v + B; };
  var QE = [-9, y(-38)], QD = [11, y(-38)], fxE = -10 - sw, fxD = 12 + sw;
  var PL = [Anatomia.Perna({ J: [QE, [-10 - sw * 0.5, y(-24)], [fxE - 1.6, y(-10)]], R: 8.6, out: 'd', par: opc.corpo }), Anatomia.Perna({ J: [QD, [12 + sw * 0.5, y(-24)], [fxD - 1.6, y(-10)]], R: 9, out: 'e', par: opc.corpo })], k = 0;
  s.partes.forEach(function (q) {
    if (q.papel !== 'calca') return; var L = PL[k++], ms = q.massas.map(function (m, i) { return refinarMassa(m, i < 14 ? C.massas[i] : null); });
    if (C.acumulo) { var rs = L.R / 8.6; ms.push({ tipo: 'crista', a: L.V.ponto(1.55, -0.8), b: L.V.ponto(1.55, 0.8), r0: 1.3 * rs, r1: 1.3 * rs, h0: C.acumulo, h1: C.acumulo, exp: 1.8 }); } // tecido acumulado acima do cano
    q.massas = ms; q.pincelOpt = { zona: L.zona, realceAlfa: C.realceAlfa, realceLen: C.realceLen };
  });
  return s;
}
