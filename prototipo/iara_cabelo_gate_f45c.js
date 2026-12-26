// Iara 4.5C — GATE ARTÍSTICO de abertura do cabelo. Experimental e comparativo: não reconstrói o corpo, não mexe na anatomia nem na cauda.
// Envelope sobre iaraCabeca45B (4.5B ativa; iara.js e iara_cabeca_f45b.js não são alterados). Só regenera os três grupos de mechas que cobrem os ombros e o corpo
// (traseiras, do meio e laterais), com as MESMAS sementes, cores, número de mechas, larguras e brilhos de iara.js, mudando apenas raiz, ângulo, comprimento, curvatura e gravidade.
// opc.gate: 'original' (= 4.5B, 0 px) | 'A' conservadora | 'B' intermediária | 'C' mais aberta. opc.experimento === false também devolve a 4.5B.
// Cada raiz: [x, y, ang, len, larg, curva] (como R() de iara.js). Os valores de 'original' são os de iara.js.
var GATE_F45C = {
  original: {
    atras: false,
    back: { g: { seed: 3, cores: ['#14307a', '#183680'], gravidade: 0.32, gancho: 0.5, passos: 7, pBrilho: 0.3 }, r: [[-15, -57, 2.75, 50, 8.6, -0.02], [-13.5, -65, 2.45, 58, 9.6, 0], [-9, -71, 2.15, 60, 10, 0], [-4, -74, 1.9, 54, 8.5, 0], [4, -74, 1.25, 54, 8.5, 0], [9, -71, 1.0, 60, 10, 0], [13.5, -65, 0.7, 58, 9.6, 0], [15, -57, 0.4, 50, 8.6, 0]] },
    mid: { g: { seed: 11, cores: ['#1c3b8c', '#204496'], gravidade: 0.34, gancho: 0.7, passos: 7, pBrilho: 0.6 }, r: [[-12, -67, 2.1, 46, 6.4, 0.01], [-7, -72, 1.9, 42, 5.8, 0], [7, -72, 1.25, 44, 6.0, 0], [12, -67, 1.05, 48, 6.6, -0.01]] },
    lados: { g: { seed: 21, cores: ['#2a50ad', '#2e56b4'], gravidade: 0.3, gancho: 1.0, passos: 7, pBrilho: 1, brilhoCor: '#a8c0ff' }, r: [[-14, -66, 2.0, 44, 5.4, 0], [-12.5, -70, 2.1, 34, 4.2, 0.01], [14, -66, 1.15, 44, 5.4, 0], [12.5, -70, 1.05, 34, 4.2, -0.01]] }
  },
  // A — conservadora: só as 4 mechas laterais saem um pouco para fora e encurtam (ombros e colo aparecem mais); o resto idêntico. Raízes levemente assimétricas.
  A: { lados: { g: { seed: 21, cores: ['#2a50ad', '#2e56b4'], gravidade: 0.3, gancho: 1.0, passos: 7, pBrilho: 1, brilhoCor: '#a8c0ff' }, r: [[-15.5, -66, 2.15, 38, 5.4, 0], [-13.5, -70, 2.25, 31, 4.2, 0.01], [15, -66, 1.05, 40, 5.4, 0], [13.8, -70, 0.88, 28, 4.2, -0.01]] } },
  // B — intermediária: mechas traseiras externas, do meio e laterais mais para fora; as do meio passam por trás do corpo; as traseiras seguem por cima (ombros e parte do tronco aparecem, braços ainda cobertos em parte).
  B: { atras: 'mid',
    back: { g: { seed: 3, cores: ['#14307a', '#183680'], gravidade: 0.3, gancho: 0.5, passos: 7, pBrilho: 0.3 }, r: [[-15, -57, 2.86, 50, 8.6, -0.02], [-13.5, -65, 2.6, 56, 9.6, 0], [-9, -71, 2.2, 60, 10, 0], [-4, -74, 1.9, 54, 8.5, 0], [4, -74, 1.25, 54, 8.5, 0], [9, -71, 0.98, 60, 10, 0], [13.5, -65, 0.55, 58, 9.6, 0], [15, -57, 0.3, 48, 8.6, 0]] },
    mid: { g: { seed: 11, cores: ['#1c3b8c', '#204496'], gravidade: 0.34, gancho: 0.7, passos: 7, pBrilho: 0.6 }, r: [[-14, -67, 2.4, 46, 6.4, 0.01], [-9, -72, 2.2, 40, 5.8, 0], [9.5, -72, 0.98, 44, 6.0, 0], [13.5, -67, 0.8, 50, 6.6, -0.01]] },
    lados: { g: { seed: 21, cores: ['#2a50ad', '#2e56b4'], gravidade: 0.22, gancho: 1.0, passos: 7, pBrilho: 1, brilhoCor: '#a8c0ff' }, r: [[-17, -66, 2.45, 41, 5.4, 0], [-15.2, -70, 2.55, 30, 4.2, 0.01], [16.3, -66, 0.75, 41, 5.4, 0], [15.5, -70, 0.62, 33, 4.2, -0.01]] } },
  // C — mais aberta: traseiras e do meio passam por trás do corpo; laterais caem por fora dos ombros e dos braços, com comprimentos e ângulos diferentes de um lado para o outro.
  C: { atras: true,
    mid: { g: { seed: 11, cores: ['#1c3b8c', '#204496'], gravidade: 0.34, gancho: 0.7, passos: 7, pBrilho: 0.6 }, r: [[-14.5, -67, 2.45, 46, 6.4, 0.01], [-9, -72, 2.2, 42, 5.8, 0], [9, -72, 0.95, 45, 6.0, 0], [14, -67, 0.72, 47, 6.6, -0.01]] },
    lados: { g: { seed: 21, cores: ['#2a50ad', '#2e56b4'], gravidade: 0.2, gancho: 1.0, passos: 7, pBrilho: 1, brilhoCor: '#a8c0ff' }, r: [[-17.5, -66, 2.5, 43, 5.4, 0], [-15.5, -70, 2.6, 31, 4.2, 0.01], [16.5, -66, 0.68, 40, 5.4, 0], [15.8, -70, 0.55, 34, 4.2, -0.01]] } }
};
function iaraCabeloGate45C(fase, opc) {
  opc = opc || {};
  var spec = iaraCabeca45B(fase, opc.cabeca || {});
  var gate = opc.experimento === false ? 'original' : (opc.gate || 'B');
  if (gate === 'original') return spec;
  var P = Pintor, B = Math.sin(fase * 6.2832) * 1.2, V = (opc.ajustes && opc.ajustes[gate]) || GATE_F45C[gate], O = GATE_F45C.original;
  if (!V) throw new Error('iaraCabeloGate45C: alternativa desconhecida ' + gate);
  function R(r) { return { x: r[0], y: r[1] + B, ang: r[2], len: r[3], larg: r[4], curva: r[5] || 0 }; }
  function grupo(d) { return P.Cabelo.grupo(d.r.map(R), d.g); }
  var partes = spec.partes, i;
  // localizar os trechos (e conferir contra os grupos originais regenerados: mesma contagem e mesmas cores, peça a peça)
  var oBack = grupo(O.back), oMid = grupo(O.mid), oLados = grupo(O.lados), nA = oBack.length + oMid.length;
  var iA = -1; for (i = 0; i < partes.length; i++) if (partes[i].mat === 'cabelo' && partes[i].cor !== '#10265e') { iA = i; break; }
  var iCal = -1; for (i = iA; i < partes.length; i++) if (partes[i].mat === 'cabelo' && partes[i].cor === '#264aa0') { iCal = i; break; }
  var iL = iCal + 1;
  function confere(ini, lst) { return lst.every(function (m, k) { return partes[ini + k] && partes[ini + k].cor === m.cor && partes[ini + k].mat === m.mat; }); }
  if (iA < 0 || iCal < 0 || !confere(iA, oBack.concat(oMid)) || !confere(iL, oLados)) throw new Error('iaraCabeloGate45C: trechos de cabelo de iaraNova não reconhecidos');
  var nBack = grupo(V.back || O.back), nMid = grupo(V.mid || O.mid), nLados = grupo(V.lados || O.lados);
  if (nBack.length !== oBack.length || nMid.length !== oMid.length || nLados.length !== oLados.length) throw new Error('iaraCabeloGate45C: contagem de peças das mechas mudou');
  var novas = partes.slice();
  var atras = nBack.concat(nMid);
  for (i = 0; i < nA; i++) novas[iA + i] = atras[i]; // no mesmo lugar (por cima do tronco e dos braços)…
  for (i = 0; i < nLados.length; i++) novas[iL + i] = nLados[i];
  if (V.atras) { // …ou por trás do corpo: mechas traseiras e/ou do meio passam a ser desenhadas logo após a rocha/cauda, antes do pescoço e da túnica
    var iCorpo = -1; for (i = 0; i < novas.length; i++) if (novas[i].papel === 'iara-inerte') { iCorpo = i; break; }
    var nb = oBack.length, ini = V.atras === 'mid' ? iA + nb : iA, n = V.atras === 'mid' ? oMid.length : (V.atras === 'back' ? nb : nA);
    var fora = novas.splice(ini, n); novas.splice.apply(novas, [iCorpo, 0].concat(fora));
  }
  spec.partes = novas; spec.gate45C = { gate: gate, iA: iA, nA: nA, iL: iL, nL: nLados.length };
  return spec;
}
