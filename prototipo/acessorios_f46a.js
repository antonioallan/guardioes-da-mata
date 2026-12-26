// Fase 4.6A — referências dimensionais reutilizáveis para acessórios + chapéu de mago calibrado (EXPERIMENTAL, independente; não altera o motor nem personagens).
// Hoje os acessórios são listas de coordenadas absolutas digitadas dentro de cada personagem (ver relatório). Aqui, cada CATEGORIA tem as suas referências:
//   chapéus/capacetes -> cabeça (largura W, altura HH, topo, queixo, linha das sobrancelhas)
//   (ombreiras -> ombros, luvas -> mão, cintos -> tronco, mochilas -> costas, armas -> corpo+empunhadura: previstas em Acessorios.REFERENCIAS, ainda sem implementação)
// Dimensões do chapéu são FRAÇÕES dessas referências, ajustáveis por parte (copa, aba, assento, inclinação, curvatura, faixa), não um fator único de escala.
var Acessorios = (function () {
  var TAU = 6.283185307;
  // ---- referências do corpo a partir de uma Anatomia.Cabeca (ou de um objeto equivalente {bbox, marcos}) ----
  function referenciaCabeca(CAB) {
    var bb = CAB.bbox || CAB.contorno.bbox(), M = CAB.marcos, W = bb[2] - bb[0], HH = bb[3] - bb[1], brow = (M.sobrPico[0][1] + M.sobrPico[1][1]) / 2;
    return { cx: (bb[0] + bb[2]) / 2, W: W, HH: HH, topo: bb[1], queixo: bb[3], yBrow: brow, yOlho: (M.olhoE[1] + M.olhoD[1]) / 2, fracBrow: (brow - bb[1]) / HH };
  }
  // ---- parâmetros do chapéu de mago (todos em frações das referências) ----
  // assento: posição do centro da aba em frações de HH abaixo do topo (0 = no topo do crânio); abaLarg: largura total da aba em W; abaPersp: razão altura/largura da elipse da aba;
  // abaCaida: quanto as pontas da aba descem (em HH); copaBase: largura da base da copa em W; copaAlt: altura da copa em HH; inclinacao: deslocamento horizontal da ponta (em W);
  // curvatura: quanto a ponta dobra/cai (0..1); faixa: espessura da faixa em HH.
  var ORIGINAL = { assento: 0.3, abaLarg: 2.5, abaPersp: 0.2, abaCaida: 0.05, copaBase: 1.95, copaAlt: 1.5, inclinacao: 0.9, curvatura: 0.9, faixa: 0.2 };   // as medidas do desenho de teste (o desproporcional)
  var CALIBRADO = { assento: 0.06, abaLarg: 1.75, abaPersp: 0.16, abaCaida: 0.07, copaBase: 1.2, copaAlt: 1.15, inclinacao: 0.55, curvatura: 0.6, faixa: 0.12 };
  function chapeuMago(ref, o, estilo) {
    var P = Pintor, f = P.forma, p = Object.assign({}, CALIBRADO, o || {}), e = Object.assign({ copa: '#4f54b0', aba: '#3d4090', faixa: '#d9a63a' }, estilo || {}), W = ref.W, HH = ref.HH, cx = ref.cx;
    var yb = ref.topo + p.assento * HH, rx = p.abaLarg * W / 2, ry = rx * p.abaPersp, cd = p.abaCaida * HH, k;
    // aba: elipse em perspectiva com as pontas caídas (organica de 12 pontos)
    var aba = []; for (k = 0; k < 12; k++) { var t = k / 12 * TAU, c = Math.cos(t), s = Math.sin(t); aba.push([cx + rx * c, yb + ry * s + cd * c * c * (s > -0.2 ? 1 : 0.5) + (s > 0 ? 0.15 * ry : 0)]); }
    // copa: eixo curvo da base até a ponta; largura afinando; a ponta cai conforme a curvatura
    var cb = p.copaBase * W / 2, altura = p.copaAlt * HH, tipX = cx + p.inclinacao * W * 0.6, tipY = yb - altura * (1 - 0.3 * p.curvatura), N = 6, L = [], Rr = [];
    for (k = 0; k <= N; k++) {
      var u = k / N, x = cx + (tipX - cx) * Math.pow(u, 2.1) + p.curvatura * W * 0.1 * Math.sin(u * 3.1416) * (p.inclinacao >= 0 ? 1 : -1), y = yb - (yb - tipY) * u - 0.02 * HH, w = cb * Math.pow(1 - u, 0.95) * (1 - 0.1 * Math.sin(u * 3.1416));
      L.push([x - w, y]); Rr.push([x + w, y]);
    }
    var pts = []; for (k = 0; k <= N; k++) pts.push(L[k]); for (k = N - 1; k >= 0; k--) pts.push(Rr[k]);
    var faixaH = p.faixa * HH, bandY = yb - faixaH * 0.15;
    var faixaPts = [[cx - cb * 1.02, bandY - faixaH * 0.15, faixaH * 0.5], [cx - cb * 0.5, bandY + faixaH * 0.28, faixaH * 0.5], [cx + cb * 0.5, bandY + faixaH * 0.28, faixaH * 0.5], [cx + cb * 1.02, bandY - faixaH * 0.15, faixaH * 0.5]];
    var ponta = { x: tipX, y: tipY };
    var partes = [
      { mat: 'tecido', cor: e.aba, forma: f.organica(aba, 0.5), vol: 0.8, dobras: { ang: 0.0, freq: 0.5, amp: 0.4 }, fluxo: 0, papel: 'chapeu-aba', geom: aba },
      { mat: 'tecido', cor: e.copa, forma: f.organica(pts, 0.35), vol: 1.0, dobras: { ang: 1.2, freq: 0.5, amp: 0.55 }, fluxo: -1.2, papel: 'chapeu-copa', geom: pts },
      { mat: 'tecido', cor: e.faixa, forma: f.tubo(faixaPts), vol: 0.8, pinta: false, fluxo: 0, papel: 'chapeu-faixa', geom: faixaPts },
      { mat: 'metal', plano: false, cor: '#f2cf6a', forma: f.organica([[cx - faixaH * 0.45, bandY + faixaH * 0.2], [cx + faixaH * 0.45, bandY + faixaH * 0.2], [cx + faixaH * 0.45, bandY + faixaH * 0.85], [cx - faixaH * 0.45, bandY + faixaH * 0.85]], 0.2), vol: 0.5, pinta: false, papel: 'chapeu-fivela', geom: [bandY, faixaH, cx] }
    ];
    return { partes: partes, medidas: { yAssento: yb, abaLargura: 2 * rx, copaBase: 2 * cb, copaAltura: altura, ponta: ponta, tipoTopo: tipY }, parametros: p };
  }
  return { referenciaCabeca: referenciaCabeca, chapeuMago: chapeuMago, ORIGINAL: ORIGINAL, CALIBRADO: CALIBRADO,
    REFERENCIAS: { chapeu: 'cabeça (W, HH, topo, sobrancelhas)', ombreira: 'largura dos ombros (Tronco: acrômios)', luva: 'mão (palma, dedos, punho)', cinto: 'largura do tronco na cintura', mochila: 'costas (largura e comprimento do tronco)', arma: 'altura do corpo + ponto de empunhadura da mão' } };
})();
