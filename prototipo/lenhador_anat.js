// Lenhador ANATÔMICO (Fase 4.1): braços por Varredura+fundir, ombro construído, torso/cabeça como Contorno. Base: lenhador.js (fase 3.2.1). Lenhador v2: anatomia conectada (tubos orgânicos, mãos com dedos), dobras de tecido, barba em mechas, rosto detalhado.
function lenhadorAnat(fase) {
  var P = Pintor, f = P.forma, sw = Math.sin(fase * 6.2832) * 7, bob = -Math.abs(Math.sin(fase * 6.2832)) * 1.6, B = bob;
  var PELE = '#f0b88a', PELE_S = '#e6a374';
  function y(v) { return v + B; }
  function mao(x, yy, ang, k, lado, curl, reg) { return P.Mao({ x: x, y: yy, ang: ang, k: k, pele: PELE, pele2: PELE_S, lado: lado, curl: curl === undefined ? 0.85 : curl, regiao: reg }); }
  var xadrez = function (x, yy, al) { var s = Math.sin(x * 0.62) > 0.15 ? 1 : 0, t = Math.sin(yy * 0.62) > 0.15 ? 1 : 0, k = 1 - 0.28 * s - 0.28 * t + 0.24 * s * t; return [al[0] * k, al[1] * k * (1 - 0.12 * (s + t)), al[2] * k * (1 - 0.12 * (s + t))]; };
  var canelado = function (x, yy, al) { var k = 0.93 + 0.07 * Math.sin(x * 1.7); return [al[0] * k, al[1] * k, al[2] * k]; };

  // ===== Fase 4.1: construção anatômica (Anatomia.Contorno / Varredura / fundir / massas) =====
  var A = Anatomia, V0 = function (j) { return j.map(function (q) { return [q[0], y(q[1])]; }); };
  // um braço completo a partir de uma "ficha" anatômica. Retorna [pele (ombro->punho, contínuo), manga (ombro+braço fundidos), punho dobrado]
  function braco(c) {
    var J = V0(c.eixo), esq = A.Varredura({ eixo: J, secoes: c.secoes, abaulados: c.abaulados, juntas: c.juntas, cap: { ini: 0.55, fim: 0.4 } }), out = [];
    var up = esq.forma(0, 1.14, { capFim: 0 }), fo = esq.forma(1, 2, { capIni: 0 });
    out.push(A.parte({ mat: 'pele', cor: PELE, comps: [{ f: up, vol: 0.95 }, { f: fo, vol: 0.95 }], k: 1.2, massas: esq.massas(c.massas), sub: [{ nome: 'braco' }, { nome: 'antebraco' }], regiao: c.reg, vol: 0.9, fluxo: c.fluxoPele }));
    // manga arregaçada: acompanha o braço com folga; ombro = contorno Hermite construído em coordenadas anatômicas do braço
    var folga = c.manga, M = A.Varredura({ eixo: J, secoes: c.secoes.map(function (q) { return { u: q.u, e: q.e + folga, d: q.d + folga }; }), abaulados: (c.abaulados || []).map(function (b) { return { nome: b.nome, u: b.u, lado: b.lado, amp: b.amp * 0.5, larg: b.larg }; }), juntas: [], cap: { ini: 0, fim: 0 } });
    var P = function (u, v) { return esq.ponto(u, v); }, sw = c.ombro;
    var ombro = A.Contorno(sw.map(function (q) { var p = P(q[0], q[1]); return { p: p, tag: q[2] || null, tipo: q[3] || 'liso' }; }), { tens: 0.5 }).compilar();
    var man = M.forma(-0.1, c.fimManga, { capIni: 0, capFim: 0 });
    out.push(A.parte({ mat: 'tecido', cor: c.cor, textura: xadrez, comps: [{ f: man, vol: 0.9 }, { f: ombro, vol: 0.9 }], k: 1.4, massas: M.massas(c.massasManga), sub: [{ nome: 'manga', dobras: { ang: c.angManga, freq: 0.5, amp: 0.55 } }, { nome: 'ombro', dobras: { ang: c.angOmbro, freq: 0.45, amp: 0.5 } }], regiao: c.reg, vol: 0.9, fluxo: c.fluxoManga }));
    var Mc = A.Varredura({ eixo: J, secoes: c.secoes.map(function (q) { return { u: q.u, e: q.e + folga + 0.6, d: q.d + folga + 0.6 }; }), cap: { ini: 0.1, fim: 0.1 } });
    out.push({ mat: 'tecido', cor: c.corPunho, textura: xadrez, regiao: c.reg, forma: Mc.forma(c.fimManga - 0.16, c.fimManga + 0.04, { capIni: 0.12, capFim: 0.12 }), vol: 0.8, dobras: { ang: c.angManga + 1.4, freq: 0.9, amp: 0.5 }, fluxo: c.fluxoManga + 1.5707 });
    return out;
  }
  var FICHA_T = { // braço de trás (lado esquerdo da tela). 'e' = lado interno (torso), 'd' = lado externo
    reg: 'braco-t', eixo: [[-21.5, -68.5], [-31, -54], [-33, -41.5]], manga: 0.9, fimManga: 0.9, cor: '#c83f35', corPunho: '#a8352c', angManga: 0.35, angOmbro: 0.9, fluxoPele: 1.75, fluxoManga: 1.75,
    secoes: [{ u: 0, e: 6.8, d: 7.4 }, { u: 1, e: 4.9, d: 5.2 }, { u: 2, e: 3.5, d: 3.7 }],
    abaulados: [{ nome: 'deltoide', u: 0.08, lado: 'd', amp: 1.0, larg: 0.4 }, { nome: 'biceps', u: 0.55, lado: 'e', amp: 1.3, larg: 0.42, h: 1.6 }, { nome: 'triceps', u: 0.62, lado: 'd', amp: 0.9, larg: 0.45, h: 1.1 }, { nome: 'olecrano', u: 1.02, lado: 'd', amp: 0.9, larg: 0.14 }, { nome: 'braquiorradial', u: 1.3, lado: 'd', amp: 1.9, larg: 0.4, h: 1.5 }, { nome: 'flexores', u: 1.28, lado: 'e', amp: 1.1, larg: 0.4, h: 1.0 }, { nome: 'estiloide', u: 1.9, lado: 'd', amp: 0.4, larg: 0.1 }],
    juntas: [{ nome: 'cotovelo', u: 1.0, fator: 0.9, larg: 0.2 }, { nome: 'punho', u: 2.0, fator: 0.88, larg: 0.2 }],
    massas: [{ tipo: 'cupula', u: 0.05, v: -0.45, ru: 0.38, rv: 0.9, h: 2.2 }, { tipo: 'cupula', u: 1.0, v: -0.5, ru: 0.12, rv: 0.55, h: 0.9 }, { tipo: 'cupula', u: 1.0, v: 0.25, ru: 0.16, rv: 0.5, h: -0.8 }, { tipo: 'plano', u: 1.45, v: 0.1, ru: 0.45, rv: 0.8, ga: 0.0, gc: 0.12 }],
    massasManga: [{ tipo: 'cupula', u: 0.15, v: -0.3, ru: 0.5, rv: 0.95, h: 1.2 }, { tipo: 'cupula', u: 0.62, v: 0.4, ru: 0.3, rv: 0.6, h: 1.0 }],
    ombro: [[-0.42, 0.32, 'acromio'], [-0.3, -0.7], [-0.05, -1.15, 'deltoide'], [0.25, -1.08], [0.5, -0.1], [0.34, 1.0, 'axila'], [-0.1, 1.15]]
  };
  var FICHA_F = { // braço da frente (lado direito da tela): cotovelo para fora, antebraço desce até o cabo do machado
    reg: 'braco-f', eixo: [[20.5, -69.5], [32, -63], [27.5, -53.5]], manga: 0.9, fimManga: 0.64, cor: '#df4a3d', corPunho: '#b6392f', angManga: 0.9, angOmbro: 1.3, fluxoPele: 1.2, fluxoManga: 0.45,
    secoes: [{ u: 0, e: 7.4, d: 6.8 }, { u: 1, e: 5.2, d: 4.9 }, { u: 2, e: 3.9, d: 3.5 }],
    abaulados: [{ nome: 'deltoide', u: 0.08, lado: 'e', amp: 1.0, larg: 0.4 }, { nome: 'triceps', u: 0.55, lado: 'e', amp: 0.9, larg: 0.45, h: 1.1 }, { nome: 'biceps', u: 0.6, lado: 'd', amp: 1.3, larg: 0.42, h: 1.6 }, { nome: 'olecrano', u: 1.02, lado: 'e', amp: 0.9, larg: 0.14 }, { nome: 'braquiorradial', u: 1.3, lado: 'e', amp: 1.9, larg: 0.4, h: 1.5 }, { nome: 'flexores', u: 1.28, lado: 'd', amp: 1.1, larg: 0.4, h: 1.0 }, { nome: 'estiloide', u: 1.9, lado: 'e', amp: 0.4, larg: 0.1 }],
    juntas: [{ nome: 'cotovelo', u: 1.0, fator: 0.9, larg: 0.2 }, { nome: 'punho', u: 2.0, fator: 0.88, larg: 0.2 }],
    massas: [{ tipo: 'cupula', u: 0.05, v: 0.45, ru: 0.38, rv: 0.9, h: 2.2 }, { tipo: 'cupula', u: 1.0, v: 0.5, ru: 0.12, rv: 0.55, h: 0.9 }, { tipo: 'cupula', u: 1.0, v: -0.25, ru: 0.16, rv: 0.5, h: -0.8 }, { tipo: 'plano', u: 1.45, v: -0.1, ru: 0.45, rv: 0.8, ga: 0.0, gc: -0.12 }],
    massasManga: [{ tipo: 'cupula', u: 0.15, v: 0.3, ru: 0.5, rv: 0.95, h: 1.2 }, { tipo: 'cupula', u: 0.62, v: -0.4, ru: 0.3, rv: 0.6, h: 1.0 }],
    ombro: [[-0.42, -0.32, 'acromio'], [-0.3, 0.7], [-0.05, 1.12, 'deltoide'], [0.25, 1.05], [0.5, 0.1], [0.34, -1.0, 'axila'], [-0.1, -1.15]]
  };
  function bota(fx, cor) { return f.organica([[fx - 11, y(-9)], [fx - 7, y(-15)], [fx + 3, y(-14)], [fx + 8, y(-9)], [fx + 14, y(-4)], [fx + 14, y(3)], [fx - 10, y(3)]], 0.35); }
  var ROSTO = P.Rosto({ cx: 3, cy: y(-83), larg: 33, alt: 30, pele: PELE, pele2: PELE_S, dir: 0.3, expressao: 'bravo', iris: '#6a4222', sobr: '#4a2a14', olhoW: 0.225, olhoH: 0.14, olhoY: -0.1, narizY: 0.17, boca: { visivel: false }, sobrEsp: 0.05 });
  var TORSO = Anatomia.Contorno.deLista([[-23, y(-68)], [-12, y(-77)], [3, y(-79)], [17, y(-77)], [26, y(-68)], [28, y(-50)], [23, y(-36)], [15, y(-29.5)], [0, y(-28)], [-15, y(-29.5)], [-22, y(-37)], [-27, y(-50)]], 0.5, ['ombroE', 'trapezioE', 'pescoco', 'trapezioD', 'ombroD', 'costelaD', 'cinturaD', 'quadrilD', 'cintura', 'quadrilE', 'cinturaE', 'costelaE']);
  var CABECA = Anatomia.Contorno.deLista([[-15, y(-95)], [-18, y(-86)], [-14, y(-75)], [-4, y(-68.5)], [9, y(-68.5)], [18, y(-75)], [21.5, y(-87)], [17, y(-96)], [4, y(-100.5)]], 0.55, ['temporaE', 'zigomaE', 'goniE', 'queixoE', 'queixoD', 'goniD', 'zigomaD', 'temporaD', 'topo']);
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
  partes.push({ mat: 'tecido', cor: '#d8453a', textura: xadrez, forma: TORSO.compilar(), massas: [{ tipo: 'cupula', c: [-9, y(-62)], r: [9, 7], rot: 0.1, h: 1.6 }, { tipo: 'cupula', c: [12, y(-62)], r: [9, 7], rot: -0.1, h: 1.6 }, { tipo: 'plano', c: [2, y(-44)], r: [14, 10], rot: 0, g: [0, 0.05] }], vol: 1.05, dobras: { ang: 1.25, freq: 0.36, amp: 0.7 }, eixo: 1.5 });
  partes.push({ mat: 'tecido', cor: '#a83027', forma: f.organica([[-9, y(-78)], [3, y(-73)], [14, y(-78)], [10, y(-70)], [3, y(-66)], [-5, y(-70)]], 0.4), vol: 0.5, pinta: false });
  // --- braço de trás (sai da lateral do ombro, por cima do tronco) ---
  braco(FICHA_T).forEach(function (m) { partes.push(m); });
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
  partes.push({ mat: 'pele', usaRelevo: true, anatomia: ROSTO.anat, textura: ROSTO.tinta, cor: PELE, forma: CABECA.compilar(), vol: 1.1, eixo: 1.4 });
  partes.push.apply(partes, ROSTO.feicoes);
  partes.push({ mat: 'pele', cor: PELE, forma: f.elipse(-14, y(-85), 3.2, 5), vol: 0.9, pinta: false }); // orelha
  partes.push({ mat: 'cabelo', cor: '#8a5a2c', forma: f.organica([[-15, y(-84)], [-12, y(-71)], [-4, y(-62)], [8, y(-61)], [17, y(-69)], [20, y(-82)], [14, y(-78)], [6, y(-75)], [-4, y(-75)], [-10, y(-79)]], 0.55), vol: 1.0, fluxoF: function (xx, yy) { return Math.atan2(yy + 78, (xx - 3) * 0.5) + 0.0; }, pincel: 1.4, variacao: 1.4 });
  partes.push({ mat: 'cabelo', cor: '#7a4a22', forma: f.organica([[-4, y(-76)], [3, y(-77.5)], [11, y(-77)], [15, y(-74.5)], [9, y(-73)], [3, y(-74.4)], [-3, y(-73.4)]], 0.5), vol: 0.5, fluxo: 0.15, pinta: false, linha: false });
  partes.push({ mat: 'tecido', cor: '#f08a24', textura: canelado, forma: f.organica([[-17, y(-96)], [-15, y(-110)], [-2, y(-117)], [14, y(-115)], [21, y(-104)], [20, y(-96)], [8, y(-99)], [-6, y(-99)]], 0.5), vol: 1.0, dobras: { ang: 0.1, freq: 1.2, amp: 0.6 }, fluxo: -1.2 });
  partes.push({ mat: 'tecido', cor: '#f5a040', textura: canelado, forma: f.tubo([[-17, y(-97), 4.6], [2, y(-99), 4.8], [20, y(-97), 4.6]]), vol: 0.9, fluxo: 0.05 });
  // --- braço da frente + mão no cabo ---
  partes.push({ mat: 'madeira', cor: '#a8723a', forma: f.tubo([[31, y(-50), 2.9], [34, y(-61), 2.9]]), vol: 0.9, fluxo: -1.32, pinta: false });
  braco(FICHA_F).forEach(function (m) { partes.push(m); });
  // mão da frente: palma, depois o cabo (passa entre a palma e os dedos), depois os dedos que o envolvem
  var cabo = { mat: 'madeira', cor: '#a8723a', forma: f.tubo([[32.5, y(-46), 2.9], [37, y(-68), 2.8], [41, y(-84), 2.7]]), vol: 0.9, fluxo: -1.32, pinta: false, sombraForca: 0.4 };
  var mf = mao(29.4, y(-50), -0.35, 1.08, 1, 1.45, 'braco-f'); partes.push(mf[0]); partes.push(cabo); for (var i2 = 1; i2 < mf.length; i2++) partes.push(mf[i2]);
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
