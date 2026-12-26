// Lenhador 4.3: INTEGRAÇÃO. Envelope fino sobre lenhadorPernas42F1 (a composição efetiva: 4.2E.3 + pernas 4.2F + jeans 4.2F.1): a geometria, a ordem das peças e todas as massas aprovadas ficam como estão; só duas correções pontuais de pintura, ambas opt-in e desligáveis (opc.integracao === false devolve exatamente a 4.2F.1).
// C1 (relevante): costura tonal no punho da mão livre — a palma/os dedos eram bem mais claros e amarelados que o antebraço (ΔE 27 contra ~5 nas demais junções); a cor-base da mão livre é aproximada do tom do antebraço.
// C2 (cosmético): mancha rosada no cotovelo do braço livre — vem da massa do olécrano (pico pequeno e forte); mesmo ajuste já aplicado ao braço da frente na 4.2C/4.2E.
var INTEGRACAO_F43 = { maoLivre: { cor: '#e0804c', mistura: 0.5 }, olecrano: 0.3 };
function lenhadorIntegrado43(fase, opc) {
  opc = opc || {}; var s = lenhadorPernas42F1(fase, opc); if (opc.integracao === false) return s;
  var C = Object.assign({}, INTEGRACAO_F43, opc.ajustes);
  s.partes.forEach(function (x) {
    if (C.maoLivre && x.regiao === 'braco-t' && x.mat === 'pele' && x.linha === true) x.cor = Pintor.cor.mix(x.cor, C.maoLivre.cor, C.maoLivre.mistura);
    if (C.olecrano !== undefined && x.papel === 'braco-pele' && x.regiao === 'braco-t' && x.massas) x.massas = x.massas.map(function (m, i) { return i === 2 ? Object.assign({}, m, { h: m.h * C.olecrano }) : m; });
  });
  return s;
}
