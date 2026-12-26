// Lenhador 4.4: BOTAS RECONSTRUÍDAS. Envelope sobre lenhadorIntegrado43 (composição aprovada da 4.3): troca as 6 peças das botas (2 × [corpo em cunha, solado em cápsula, colar em tubo]) por 2 × 5 peças orgânicas — corpo único (cano, calcanhar, peito do pé, biqueira) em um contorno Hermite, barra do cano em couro (no lugar do "pelo" escuro), reforços de biqueira e de calcanhar, e sola com calcanhar, arco e elevação da ponta —, com massas suaves (sem picos), desgaste localizado e costuras discretas. Calças, pernas, jeans, pose e posição dos pés (fx) ficam como estão. opc.botas === false devolve exatamente a 4.3.
var BOTAS_F44 = { corE: '#5a3a26', corD: '#684430', corSola: '#3a2416', barra: 0.5, reforco: 0.22, desgasteCorpo: 0.05, desgasteReforco: 0.12, realceAlfa: 0.3, realceLen: 0.5 };
function lenhadorBotas44(fase, opc) {
  opc = opc || {}; var s = lenhadorIntegrado43(fase, opc); if (opc.botas === false) return s;
  var C = Object.assign({}, BOTAS_F44, opc.botasCfg), P = Pintor, mix = P.cor.mix, sw = Math.sin(fase * 6.2832) * 7, B = -Math.abs(Math.sin(fase * 6.2832)) * 1.6, y = function (v) { return v + B; };
  function contorno(fx, pts, tens, tags) { return Anatomia.Contorno(pts.map(function (p, i) { return { p: [fx + p[0], y(p[1])], tag: tags && tags[i] || null }; }), { tens: tens }).compilar(); }
  function pc(fx, forma, cor, extra) { return Object.assign({ mat: 'couro', cor: cor, forma: forma, vol: 0.8, pincelOpt: { realceAlfa: C.realceAlfa, realceLen: C.realceLen } }, extra); }
  function bota(fx, cor) {
    var corpo = contorno(fx, [[-7.6, -14.6], [-8.2, -11], [-9.2, -7], [-10.1, -3.8], [-10.6, -0.4], [-10, 1.9], [-3, 2.4], [6, 2.4], [13.2, 2.2], [15, -0.2], [13.5, -4], [9.2, -5.7], [4.6, -7.8], [3.4, -10.2], [3.6, -14.6]], 0.5);
    var ms = [{ tipo: 'cupula', c: [fx + 9.6, y(-0.9)], r: [5.8, 3.9], rot: 0.12, h: 0.95, exp: 1.8 }, { tipo: 'cupula', c: [fx + 4.6, y(-6.2)], r: [4.6, 3.4], rot: 0.5, h: 0.8, exp: 1.8 }, { tipo: 'cupula', c: [fx - 8.2, y(-3)], r: [3.2, 5.2], rot: 0, h: 0.6, exp: 1.8 }, { tipo: 'cupula', c: [fx - 2.3, y(-11)], r: [6, 6.4], rot: 0, h: 0.9, exp: 1.6 },
      { tipo: 'crista', a: [fx - 0.5, y(-8.9)], b: [fx + 3.2, y(-7.8)], r0: 1.0, r1: 1.0, h0: 0.3, h1: 0.3, exp: 1.8 }, { tipo: 'crista', a: [fx - 1.5, y(-10.6)], b: [fx + 3.3, y(-10.2)], r0: 1.0, r1: 1.0, h0: 0.22, h1: 0.22, exp: 1.8 }];
    var esc = mix(cor, '#2a1810', C.reforco), barraCor = mix(cor, '#2a1810', C.barra);
    var sola = contorno(fx, [[-10.9, 0.7], [-10.4, 4.5], [-4.4, 4.5], [-3, 3.7], [4, 3.7], [6.6, 4.4], [13.5, 4.2], [15.7, 2.7], [15.4, 0.9], [8, 1.3], [0, 1.4], [-6, 1.2]], 0.35);
    var bico = contorno(fx, [[8.4, -5.0], [12.6, -3.8], [14.5, -0.3], [13.1, 1.9], [8.4, 2], [7.6, -1.4]], 0.5), calc = contorno(fx, [[-10, -5], [-8.4, -5.9], [-6, -4.4], [-5.2, -1.8], [-5.8, 0.9], [-10.2, 1], [-10.5, -1.8]], 0.5), barra = contorno(fx, [[-8.6, -14.4], [-7.4, -15.3], [3.2, -15.3], [4.6, -14.4], [4.8, -12.4], [4.2, -11.4], [-8.4, -11.4], [-9, -12.4]], 0.45);
    return [pc(fx, corpo, cor, { papel: 'bota-corpo', linha: true, borda: 'suave', massas: ms, desgaste: C.desgasteCorpo }), pc(fx, bico, esc, { papel: 'bota-biqueira', linha: false, vol: 0.7, desgaste: C.desgasteReforco, massas: [{ tipo: 'cupula', c: [fx + 11, y(-0.8)], r: [3.2, 2.6], rot: 0, h: 0.4, exp: 1.8 }] }), pc(fx, calc, esc, { papel: 'bota-calcanhar', linha: false, vol: 0.7, desgaste: C.desgasteReforco }),
      pc(fx, barra, barraCor, { papel: 'bota-barra', linha: true, borda: 'suave', vol: 0.7, desgaste: 0.1, massas: [{ tipo: 'crista', a: [fx - 7.6, y(-13.9)], b: [fx + 3.8, y(-13.9)], r0: 1.2, r1: 1.2, h0: 0.35, h1: 0.35, exp: 1.8 }] }), pc(fx, sola, C.corSola, { papel: 'bota-sola', vol: 0.6, desgaste: 0.15, borda: 'media' })];
  }
  var iC = []; s.partes.forEach(function (q, i) { if (q.papel === 'calca') iC.push(i); });
  var antigas = s.partes.slice(iC[0] + 1, iC[0] + 4).concat(s.partes.slice(iC[1] + 1, iC[1] + 4)); if (!antigas.every(function (q) { return q.mat === 'couro'; }) || iC.length !== 2) throw new Error('lenhadorBotas44: peças das botas não encontradas');
  var fxE = -10 - sw, fxD = 12 + sw, nD = bota(fxD, C.corD), nE = bota(fxE, C.corE); s.partes.splice.apply(s.partes, [iC[1] + 1, 3].concat(nD)); s.partes.splice.apply(s.partes, [iC[0] + 1, 3].concat(nE));
  // costuras discretas (tracejado fino) na borda dos reforços, na gáspea e na sola; as da bota esquerda ficam atrás da direita
  var dec = s.decalques; s.decalques = function (c) { dec(c); if (C.costuras === false) return; c.save(); c.translate(0, B); c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = 'rgba(226,184,132,0.3)'; c.lineWidth = 0.35; c.setLineDash([0.9, 1.3]);
    function costura(fx, clip) { c.save(); if (clip !== undefined) { c.beginPath(); c.rect(-100, -100, clip + 100, 200); c.clip(); } c.beginPath(); c.moveTo(fx + 7.5, -4.2); c.quadraticCurveTo(fx + 12.4, -4.1, fx + 14, -0.4); c.stroke(); c.beginPath(); c.moveTo(fx - 5.9, -4.3); c.quadraticCurveTo(fx - 5, -1.8, fx - 5.6, 0.5); c.stroke(); c.restore(); }
    costura(fxE, fxD - 10.2); costura(fxD); c.restore(); };
  return s;
}
