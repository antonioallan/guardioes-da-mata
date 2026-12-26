// Iara com CABEÇA E PESCOÇO ANATÔMICOS (fase 4.5B). Envelope independente sobre iaraNova (prototipo/iara.js, não alterado).
// Troca só: (1) a base da cabeça (spline oval + peças de relevo `soloAltura` do Rosto) por Anatomia.Cabeca (um contorno Hermite por marcos + massas faciais),
// (2) o pescoço (tubo de 2 pontos) + o colo de pele por UMA silhueta fundida com volume cervical, e (3) refaz o Rosto() guiado pelos marcos com os MESMOS parâmetros.
// Olhos, cílios, sobrancelhas, boca, cabelo, flores e folhas são as peças originais de `iaraNova` (cabelo e flores nem são recriadas).
// opc.reconstrucao === false devolve a Iara original (0 pixels de diferença).
//
// Escala: Anatomia.Cabeca tem larguras absolutas (calibradas para o Lenhador, larg 33). A Iara é chibi (larg 23) e as proporções vêm de parâmetros;
// por isso a cabeça é construída num espaço de referência (larg 33, escalas exatas da Iara) e levada à Iara por uma afinidade (x*sx, y*sy), aplicada
// aos vértices/tangentes do contorno e às massas. Os marcos das feições vêm de uma segunda chamada de Cabeca com os parâmetros reais da Iara.
var PARAMETROS_IARA45B = {
  // espaço real da Iara (mesmos números do Rosto de iara.js: cy -59.5, larg 23, alt 27; contorno antigo de y -73 a -45.5)
  topo: -73, queixo: -45.5, cy: -59.5, larg: 23, alt: 27, ref: { larg: 33, topo: -100.5, queixo: -68.5 },
  forma: { cranio: 0.92, zigoma: 0.95, mandibula: 0.8, queixo: 0.82, testa: 0.96 },
  massaK: 0.6, planoK: 0.25, // massas bem mais suaves que no Lenhador (cabeça menor, rosto infantil); planos de normal ainda mais fracos // altura/raio das massas em relação ao espaço de referência (cabeça menor: relevo mais suave)
  // peso de cada massa facial (0 = sem; 1 = como no espaço de referência, já multiplicado por massaK)
  pesos: { zigoma: 0.3, testaPlano: 0, narizPlano: 0, ponta: 0.6, asa: 0.6, arcada: 0.3, mandibula: 0.7, masseter: 0.6, maxila: 0.6, sulcoMento: 0.6 }, // a crista do zigoma do Lenhador vira uma faixa clara/escura diagonal na bochecha da Iara; testa e nariz sem facetas
  geo: { escala: 3, raio: 3.2, calor: 0.06, rubor: 0.06, sombra: 1 },
  tintaFixa: 0, // gaussianas fixas de calor/sombra fria do Rosto (como no Lenhador: nenhuma; o rubor vem da geometria)
  pescoco: { largTopo: 4.5, largMeio: 4.0, largBase: 5.4, yTopo: -53, yMeio: -47.2, yBase: -43.2 }
};
function iaraCabeca45B(fase, opc) {
  opc = opc || {};
  var spec = iaraNova(fase);
  if (opc.reconstrucao === false) return spec;
  var P = Pintor, f = P.forma, C = Object.assign({}, PARAMETROS_IARA45B, opc.ajustes || {}), B = Math.sin(fase * 6.2832) * 1.2, PELE = '#f9d4ac', PELE_S = '#ecb88f';
  function y(v) { return v + B; }
  var partes = spec.partes;
  // ---- 1. localizar o que a cabeça antiga é (sem depender de índices fixos) ----
  var iCab = -1, i; for (i = 0; i < partes.length; i++) if (partes[i].usaRelevo && partes[i].anatomia) { iCab = i; break; }
  var iFim = -1; for (i = iCab + 1; i < partes.length; i++) if (partes[i].cor === '#264aa0' && partes[i].mat === 'cabelo') { iFim = i; break; } // primeira peça de cabelo depois das feições (a cálota)
  var iAlt0 = iCab; while (iAlt0 > 0 && partes[iAlt0 - 1].soloAltura === true) iAlt0--;
  var iPesc = -1; for (i = 0; i < partes.length; i++) if (partes[i].mat === 'pele' && partes[i].cor === PELE_S && partes[i].pinta === false && partes[i].vol === 0.8) { iPesc = i; break; }
  var iColo = iPesc + 1;
  if (iCab < 0 || iFim < 0 || iPesc < 0 || !(partes[iColo].mat === 'pele' && partes[iColo].cor === PELE && partes[iColo].pinta === false)) throw new Error('iaraCabeca45B: estrutura de iaraNova não reconhecida');
  // ---- 2. espaço de referência e afinidade ----
  var R = C.ref, sx = C.larg / R.larg, HHi = C.queixo - C.topo, HHr = R.queixo - R.topo, sy = HHi / HHr, sm = C.massaK;
  var topoI = y(C.topo), cyI = y(C.cy);
  function T(p) { return [p[0] * sx, topoI + (p[1] - R.topo) * sy]; }
  function Tv(v) { return [v[0] * sx, v[1] * sy]; }
  var cyR = R.topo + (C.cy - C.topo) / sy, altR = C.alt / sy;
  var CAB_R = Anatomia.Cabeca({ cx: 0, cy: cyR, larg: R.larg, alt: altR, olhoW: 0.27, olhoH: 0.15, olhoY: 0, narizY: 0.2, bocaY: 0.36, expr: 'doce', topo: R.topo, queixo: R.queixo, forma: C.forma });
  // contorno: vértices e tangentes pela afinidade
  var vs = CAB_R.contorno.v.map(function (v) { var tin = v.tin, tout = v.tout, c = CAB_R.contorno, k = c.v.indexOf(v), tg = c._tang(k); return { p: T(v.p), tipo: v.tipo, tag: v.tag, tin: Tv(tg.tin), tout: Tv(tg.tout), ti: 1, to: 1 }; });
  var contorno = new Anatomia.Contorno(vs, { tens: 0.5 }), forma = contorno.compilar();
  // massas: centros/extremos pela afinidade; raios e alturas por sx/sy e pelo fator de suavização
  var POR_LADO = ['arcada', 'orbita', 'zigoma', 'fossa', 'mandibula', 'masseter', 'narizPlano'], FIM = ['glabela', 'maxila', 'queixo', 'sulcoMento', 'ponte', 'ponta', 'asa', 'asa'], NOMES; // ordem de Anatomia.Cabeca: 3 da testa, 7 por lado (E, D), depois as centrais
  NOMES = ['testa', 'testa', 'testaPlano']; [0, 1].forEach(function () { POR_LADO.forEach(function (n) { NOMES.push(n); }); }); FIM.forEach(function (n) { NOMES.push(n); });
  var massas = CAB_R.massas.map(function (m, im) {
    var o = Object.assign({}, m), wt = C.pesos[NOMES[im]] === undefined ? 1 : C.pesos[NOMES[im]];
    if (m.c) o.c = T(m.c); if (m.a) o.a = T(m.a); if (m.b) o.b = T(m.b);
    if (m.r && m.r.length) o.r = [m.r[0] * sx, m.r[1] * sy]; if (m.r0 !== undefined) { o.r0 = m.r0 * Math.sqrt(sx * sy); o.r1 = m.r1 * Math.sqrt(sx * sy); }
    if (m.tipo === 'plano' && m.g) o.g = [m.g[0] * C.planoK, m.g[1] * C.planoK];
    if (m.h !== undefined) o.h = m.h * sm * wt; if (m.h0 !== undefined) { o.h0 = m.h0 * sm * wt; o.h1 = m.h1 * sm * wt; }
    if (m.tipo === 'plano' && m.g) o.g = [o.g[0] * wt, o.g[1] * wt];
    return o;
  });
  // ---- 3. marcos das feições com os parâmetros reais da Iara (e a largura de boca 0,3 original) ----
  var CAB_I = Anatomia.Cabeca({ cx: 0, cy: cyI, larg: C.larg, alt: C.alt, olhoW: 0.27, olhoH: 0.15, olhoY: 0, narizY: 0.2, bocaY: 0.36, expr: 'doce', topo: topoI, queixo: y(C.queixo), forma: C.forma });
  var MK = CAB_I.marcos, mw = C.larg * 0.3, mx = MK.boca[0]; MK.comissuraE = [mx - mw / 2, MK.comissuraE[1]]; MK.comissuraD = [mx + mw / 2, MK.comissuraD[1]];
  var ROSTO = P.Rosto({ cx: 0, cy: cyI, larg: C.larg, alt: C.alt, pele: PELE, pele2: PELE_S, expressao: 'doce', iris: '#2a78bd', cilios: true, olho: '#f7f2ea', sobr: '#2c2050', labio: '#d2606c', olhoW: 0.27, olhoH: 0.15, olhoY: 0, narizY: 0.2, bocaY: 0.36, boca: { visivel: true, larg: 0.3 }, sobrEsp: 0.03, marcos: MK, anatomico: true, tintaFixa: C.tintaFixa });
  var cabeca = { mat: 'pele', usaRelevo: true, anatomia: { tipo: 'rosto', cx: 0, cy: cyI, larg: C.larg, alt: C.alt }, textura: ROSTO.tinta, cor: PELE, forma: forma, caixa: forma.caixa, massas: massas,
    geoSuave: opc.geo === false ? undefined : Object.assign({}, C.geo, opc.geo), vol: 1.1, eixo: 1.4, papel: 'iara-cabeca' };
  // ---- 4. pescoço + colo: uma silhueta (pescoço fundido ao colo de pele original), com volume cervical ----
  var N = C.pescoco, xc = 0, pv = [];
  var lado = [['nuca', N.largTopo, N.yTopo], ['pescoco', N.largMeio, N.yMeio], ['trapezio', N.largBase, N.yBase]];
  var nv = [{ p: [xc, y(N.yTopo - 0.4)], tag: 'topo' }]; lado.forEach(function (t) { nv.push({ p: [xc + t[1], y(t[2])], tag: t[0] + 'D' }); });
  nv.push({ p: [xc, y(N.yBase + 2.0)], tag: 'base' }); lado.slice().reverse().forEach(function (t) { nv.push({ p: [xc - t[1], y(t[2])], tag: t[0] + 'E' }); });
  var formaPescoco = new Anatomia.Contorno(nv, { tens: 0.5 }).compilar();
  var Ms = [];
  [-1, 1].forEach(function (s) {
    Ms.push({ tipo: 'crista', a: [xc + s * 3.7, y(-51.8)], b: [xc + s * 2.0, y(-45.0)], r0: 2.0, r1: 1.7, h0: 0.2, h1: 0.2, exp: 2 }); // esternocleidomastoideo (sutil)
    Ms.push({ tipo: 'crista', a: [xc + s * 2.6, y(-43.9)], b: [xc + s * 10.5, y(-45.8)], r0: 1.5, r1: 1.4, h0: 0.18, h1: 0.14, exp: 2 }); // clavícula (sutil)
    Ms.push({ tipo: 'crista', a: [xc + s * 4.8, y(-48.0)], b: [xc + s * 12.5, y(-45.4)], r0: 2.4, r1: 2.0, h0: 0.3, h1: 0.2, exp: 2 }); // trapézio superior
  });
  var pescoco = Anatomia.parte({ mat: 'pele', cor: PELE, comps: [formaPescoco, partes[iColo].forma], k: 1.2, vol: 0.85, massas: Ms, geoSuave: opc.geo === false ? undefined : { escala: 2.6, raio: 3.0, calor: 0.015, rubor: 0, sombra: 1 }, pinta: false, papel: 'iara-pescoco' });
  // ---- 5. montagem: mesma ordem das peças, substituindo só o necessário ----
  var feicoes = partes.slice(iCab + 1, iFim);
  // A contagem e a posição das peças se mantêm: o Pintor semeia por índice de peça e usa UM gerador de números aleatórios nas pinceladas/desgaste, então remover peças
  // deslocaria a textura fina de tudo que vem depois (tecido, braços, mechas). As peças removidas viram marcadores inertes (altura 0, sem pintura, sem sombra).
  function inerte() { return { mat: 'pele', cor: PELE, forma: f.elipse(0, y(-60), 0.4, 0.4), vol: 0.0001, soloAltura: true, pinta: false, sombra: false, linha: false, papel: 'iara-inerte' }; }
  var nova = []; partes.slice(0, iAlt0).forEach(function (q, k) { if (k === iPesc) nova.push(inerte()); else if (k === iColo) nova.push(pescoco); else nova.push(q); });
  for (i = 0; i < iCab - iAlt0; i++) nova.push(inerte()); // no lugar das peças de relevo do Rosto antigo (o relevo vem das massas)
  nova.push(cabeca); ROSTO.feicoes.forEach(function (q) { nova.push(q); });
  if (!opc.nu) partes.slice(iFim).forEach(function (q) { nova.push(q); }); // nu: sem cálota, mechas da frente, flores e folhas
  if (opc.nu) nova = nova.filter(function (q) { return !(q.mat === 'cabelo' && q.cor !== '#2c2050'); }); // e sem as mechas de trás (diagnóstico da cabeça nua)
  spec.partes = nova; spec.cabeca45B = { marcos: MK, contorno: contorno, massas: massas, sx: sx, sy: sy, indices: { cab: iCab, fim: iFim, alt0: iAlt0, pesc: iPesc, colo: iColo, feicoesAntigas: feicoes.length, feicoesNovas: ROSTO.feicoes.length, alturaAntiga: iCab - iAlt0 } };
  return spec;
}
