// MAGO (fase 4.6B): personagem NOVO, construído com os módulos anatômicos (Anatomia.Cabeca/Tronco/Braco/Mao/parte) com parâmetros e roupa próprios, não uma cópia do Lenhador.
// Idoso, alto e esguio, pescoço longo, nariz grande e pálpebras pesadas, sobrancelhas e barba brancas, mãos longas e ossudas (articulações marcadas), túnica longa de mangas largas,
// faixa na cintura, chinelos de bico, cajado com cristal e chapéu de mago calibrado pelo sistema de referências (acessorios_f46a.js).
// Depende de: src/pintor.js, src/pintor_partes.js, src/anatomia.js, prototipo/acessorios_f46a.js. Não altera nenhum arquivo existente.
var CORPO_MAGO = { larguraOmbros: 38, larguraTorax: 44, volumePeitoral: 0.5, larguraCintura: 34, volumeAbdomen: 0.55, larguraPelve: 32, volumeTrapezio: 0.7, comprimentoPescoco: 2.5,
  volumeBraco: 0.75, volumeBiceps: 0.65, volumeTriceps: 0.65, volumeAntebraco: 0.8, larguraPunho: 0.9,
  larguraPalma: 0.92, espessuraDedos: 0.85, volumeTenar: 0.8, volumeHipotenar: 0.8, volumeArticulacoes: 1.3, comprimentoDedos: 1.1 };
var PREENSAO_MAGO = { comprimentoPalma: 0.88, espacamentoDedos: 1.18, curvaturaDedos: [0.85, 1.0, 1.1, 1.3], anguloDedos: [0.06, 0.0, -0.05, -0.1], comprimentoPolegar: 0.85, curvaturaPolegar: 1.0, anguloPolegar: 0.1 };
var POSE_MAGO = { J: [[20, -68.5], [18, -58], [26.7, -53]], punho: [26.7, -53], mao: { ang: 0.15, lado: -1 }, maoPar: { comprimentoPalma: 0.74, curvaturaDedos: [0.7, 0.85, 1.0, 1.25], comprimentoPolegar: 0.95, anguloPolegar: 0.6, curvaturaPolegar: 0.7, espacamentoDedos: 1.05, anguloDedos: [0.04, 0, -0.02, -0.04] } };
function magoNovo46B(fase, opc) {
  opc = opc || {};
  var P = Pintor, f = P.forma, B = -Math.abs(Math.sin(fase * 6.2832)) * 0.8;
  var PELE = '#eab88f', PELE_S = '#d99f78', ROBE = '#4a4fa6', ROBE_S = '#383c8c', ROBE_L = '#5d63bd', OURO = '#d9a63a', BRANCO = ['#e8e6f0', '#f6f5fb', '#d8d6e4'];
  function y(v) { return v + B; }
  var corpo = Object.assign({}, CORPO_MAGO, opc.corpo);
  var TR = Anatomia.Tronco({ par: corpo, oy: B }), esc = function (l) { return l.map(function (m) { return Object.assign({}, m); }); };
  function yh(v) { return v + B + TR.dyCabeca; }
  // ---------- cabeça: idosa, rosto longo, queixo pontudo, nariz grande, pálpebras pesadas ----------
  var CP = { cx: 2, cxC: 0.5, cy: yh(-84), larg: 31, alt: 32, dir: 0.18, olhoW: 0.2, olhoH: 0.12, olhoY: -0.09, narizY: 0.2, bocaY: 0.4, expr: 'serio', topo: yh(-101.5), queixo: yh(-68.5), nariz: { tam: 1.55 }, forma: Object.assign({ cranio: 0.95, zigoma: 1.05, mandibula: 0.82, queixo: 1.08, testa: 1.05 }, opc.forma),
    expressaoMarcos: function (m) { m.palpebra = 0.3; m.sobrInt.forEach(function (p) { p[1] -= 0.6; }); m.sobrPico.forEach(function (p) { p[1] -= 0.9; }); } };
  var CAB = Anatomia.Cabeca(CP);
  var ROSTO = P.Rosto({ cx: CP.cx, cy: CP.cy, larg: CP.larg, alt: CP.alt, pele: PELE, pele2: PELE_S, dir: CP.dir, expressao: 'serio', iris: '#4f86b3', sobr: '#e4e2ee', olhoW: CP.olhoW, olhoH: CP.olhoH, olhoY: CP.olhoY, narizY: CP.narizY, boca: { visivel: false }, sobrEsp: 0.085, marcos: CAB.marcos, anatomico: true, tintaFixa: 0 });
  var ref = Acessorios.referenciaCabeca(CAB);
  // ---------- braços e mãos (mesma construção anatômica, outros parâmetros e outra pose) ----------
  function esc2(l) { return esc(l); }
  function bracoAnat(sg, J, R, cfg, cor, corPunho, reg, dobMan, dobOmb, fluxoPele, fluxoManga) {
    var Bz = Anatomia.Braco({ sg: sg, J: J, R: R, par: corpo, cfg: cfg }), sh = TR.ombro(sg, J[0][0], J[0][1], R), out = [], rx = J[0][0], ry = J[0][1];
    function zonaM(x, yv) { return Math.hypot(x - rx, yv - ry) < 1.25 * R ? 99 : Bz.zona(x, yv); }
    out.push(Anatomia.parte({ papel: 'braco-pele', mat: 'pele', cor: PELE, comps: [Bz.formaPele], massas: esc2(Bz.massasPele), regiao: reg, vol: 0.9, fluxo: fluxoPele, geoSuave: { escala: 3.0, raio: 3.0, calor: 0.06, rubor: 0, sombra: 1 }, pincel: 0.6, pincelOpt: { len: 0.6, alfa: 0.7, jit: 0.4, dlTol: 0.18, zona: Bz.zona } }));
    out.push(Anatomia.parte({ papel: 'ombro-manga', mat: 'tecido', cor: cor, comps: [{ f: Bz.formaManga, vol: 0.9 }, { f: sh.forma, vol: 0.6 }], k: 1.4, massas: esc2(Bz.massasManga.concat(sh.massas)), sub: [{ nome: 'manga', dobras: dobMan }, { nome: 'ombro', dobras: dobOmb }], regiao: reg, vol: 0.9, dobras: dobMan, fluxo: fluxoManga, borda: 'perdida', pincel: 0.6, sombraForca: 0.25, pincelOpt: { len: 0.55, alfa: 0.65, jit: 0.5, dlTol: 0.16, realceAlfa: 0.4, realceLen: 0.6, zona: zonaM } }));
    out.push({ papel: 'punho-manga', mat: 'tecido', cor: corPunho, regiao: reg, forma: Bz.formaPunho, caixa: Bz.formaPunho.caixa, vol: 0.8, dobras: { ang: dobMan.ang + 1.4, freq: 0.9, amp: 0.5 }, fluxo: fluxoManga + 1.5707, pincel: 0.5, sombraForca: 0.3 });
    return out;
  }
  function maoAnat(x, yy, ang, k, lado, curl, reg, extra, dividir) {
    var par = Object.assign({}, corpo, extra || {}), M = Anatomia.Mao({ x: x, y: yy, ang: ang, k: k, lado: lado, curl: curl, par: par, divisao: dividir ? 2.5 : undefined }), tras = [], atras = [], frente = [];
    var gs = { escala: 3.0, raio: 2.6, calor: 0.06, rubor: 0, sombra: 1 }, gsU = { escala: 3.0, raio: 2.6, calor: 0.1, rubor: 0, sombra: 1.4 }, corU = P.cor.mix(PELE, '#ffd9bd', 0.4);
    function dedoPeca(d, n, forma, comMassas, destino, sombra) { destino.push(Anatomia.parte({ papel: 'dedos', mat: 'pele', cor: n % 2 ? PELE : P.cor.mix(PELE, '#ffffff', 0.04), comps: [forma], massas: comMassas ? esc2(d.massas) : undefined, regiao: reg, vol: 0.9, pinta: false, linha: true, sombraForca: 0.5, sombra: sombra, blur: 0.5, geoSuave: gs })); }
    function unha(forma, destino) { destino.push(Anatomia.parte({ mat: 'pele', cor: corU, geoSuave: gsU, comps: [forma], regiao: reg, vol: 0.3, relevo: true, pinta: false, linha: false, sombra: false, blur: 0.8 })); }
    tras.push(Anatomia.parte({ papel: 'palma', mat: 'pele', cor: PELE, comps: [M.palma.forma], massas: esc2(M.palma.massas), regiao: reg, vol: 0.85, pinta: false, linha: true, sombraForca: 0.4, geoSuave: gs }));
    for (var n = 3; n >= 0; n--) { var d = M.dedos[n]; if (dividir) { dedoPeca(d, n, d.formaAtras, false, atras, false); unha(d.unha, atras); dedoPeca(d, n, d.formaFrente, true, frente); } else { dedoPeca(d, n, d.forma, true, frente); unha(d.unha, frente); } }
    frente.push(Anatomia.parte({ papel: 'polegar', mat: 'pele', cor: PELE, comps: [M.polegar.forma], massas: esc2(M.polegar.massas), regiao: reg, vol: 0.95, pinta: false, linha: true, sombraForca: 0.5, blur: 0.5, geoSuave: gs })); unha(M.polegar.unha, frente);
    return { tras: tras, atras: atras, frente: frente };
  }
  var partes = [];
  // ---------- parte de baixo da túnica (saia longa) e chinelos ----------
  function chinelo(x0, dir) { return f.organica([[x0 - 8 * dir, y(-1)], [x0 + 6 * dir, y(-2)], [x0 + 16 * dir, y(3)], [x0 + 20 * dir, y(5.4)], [x0 + 6 * dir, y(7)], [x0 - 9 * dir, y(6)]], 0.4); }
  partes.push({ mat: 'couro', cor: '#6a3f78', forma: chinelo(-11, -1), vol: 0.7, papel: 'chinelo' });
  partes.push({ mat: 'couro', cor: '#7a4a88', forma: chinelo(11, 1), vol: 0.7, papel: 'chinelo' });
  partes.push({ mat: 'tecido', cor: ROBE, forma: f.organica([[-14, y(-40)], [14, y(-40)], [18, y(-24)], [22, y(-8)], [26, y(2)], [14, y(4)], [0, y(4.6)], [-14, y(4)], [-26, y(2)], [-22, y(-8)], [-18, y(-24)]], 0.45), vol: 1.0, dobras: { ang: 1.5, freq: 0.34, amp: 0.8 }, fluxo: 1.57, papel: 'tunica-saia' });
  partes.push({ mat: 'tecido', cor: OURO, forma: f.tubo([[-14, y(3.6), 1.1], [-6, y(4.4), 1.1], [6, y(4.4), 1.1], [14, y(3.6), 1.1]]), vol: 0.7, pinta: false, papel: 'barra-ouro' });
  // ---------- tronco (túnica), pescoço e gola ----------
  partes.push({ mat: 'tecido', cor: ROBE, forma: TR.formaCamisa, caixa: TR.formaCamisa.caixa, pincel: 0.5, pincelOpt: { len: 0.55, alfa: 0.55, jit: 0.5, dlTol: 0.16, realceAlfa: 0.4, realceLen: 0.6, zona: TR.zonaCamisa }, massas: esc(TR.massasCamisa), vol: 1.05, dobras: { ang: 1.45, freq: 0.34, amp: 0.35 }, eixo: 1.5, papel: 'tunica-tronco' });
  partes.push({ mat: 'pele', cor: PELE_S, forma: TR.formaPescoco, caixa: TR.formaPescoco.caixa, massas: esc(TR.massasPescoco), geoSuave: { escala: 3.2, raio: 3.4, calor: 0.06, rubor: 0, sombra: 1 }, vol: 0.8, pinta: false, papel: 'pescoco' });
  TR.gola.forEach(function (g) { partes.push({ mat: 'tecido', cor: OURO, forma: g, caixa: g.caixa, vol: 0.5, pinta: false, papel: 'gola' }); });
  // ---------- braço de trás (relaxado, palma aberta) ----------
  var dxs = (TR.par.larguraOmbros - 46) / 2;
  bracoAnat(-1, [[-23 - dxs * 0.0 - 4 + 4, y(-67)], [-29.5, y(-52)], [-31, y(-38.5)]].map(function (q, i) { return i === 0 ? [-19.5, y(-67)] : q; }), 8, { ant: 'e', post: 'd', radial: 'd', mangaFim: 1.86, folga: 1.55 }, ROBE_L, OURO, 'braco-t', { ang: 0.3, freq: 0.45, amp: 0.6 }, { ang: 0.9, freq: 0.45, amp: 0.5 }, 1.75, 1.75).forEach(function (m) { partes.push(m); });
  var HT = maoAnat(-31.4, y(-32), 1.62, 1.0, -1, 0.35, 'braco-t', null, false); HT.tras.concat(HT.frente).forEach(function (m) { partes.push(m); });
  // faixa na cintura com nó e pontas
  partes.push({ mat: 'tecido', cor: OURO, forma: f.tubo([[-TR.par.larguraCintura / 2 + 0.5, y(-38.5), 2.2], [-8, y(-37), 2.2], [3, y(-36.4), 2.2], [TR.par.larguraCintura / 2 - 0.5, y(-38.5), 2.2]]), vol: 0.9, fluxo: 0, pinta: false, papel: 'faixa' });
  partes.push({ mat: 'tecido', cor: '#c4902a', forma: f.tubo([[4, y(-36.5), 2.0], [6.5, y(-28), 1.7], [5.5, y(-17), 1.3]]), vol: 0.8, pinta: false, fluxo: 1.57, papel: 'faixa-ponta' });
  partes.push({ mat: 'tecido', cor: '#b8821f', forma: f.tubo([[3, y(-36.5), 2.0], [0.5, y(-27), 1.7], [1.5, y(-14), 1.3]]), vol: 0.8, pinta: false, fluxo: 1.57, papel: 'faixa-ponta' });
  partes.push({ mat: 'tecido', cor: '#f0c860', forma: f.elipse(3.4, y(-36.6), 2.6, 2.6), vol: 0.9, pinta: false, papel: 'faixa-no' });
  // ---------- braço do cajado (ombro atrás da cabeça e da barba) ----------
  var PF = POSE_MAGO, JF = PF.J.map(function (q) { return q.slice(); }), MF = Object.assign({ x: 29.4, y: -50, ang: -0.35, k: 1.08, curl: 1.45 }, PF.mao);
  JF[2] = [PF.punho[0] + Math.cos(MF.ang) * 1.8, PF.punho[1] + Math.sin(MF.ang) * 1.8]; MF.x = PF.punho[0] + Math.cos(MF.ang) * 6.8 * MF.k; MF.y = PF.punho[1] + Math.sin(MF.ang) * 6.8 * MF.k;
  bracoAnat(1, JF.map(function (q) { return [q[0], y(q[1])]; }), 8, { ant: 'd', post: 'e', radial: 'e', mangaFim: 1.86, folga: 1.55 }, ROBE_L, OURO, 'braco-f', { ang: 0.9, freq: 0.5, amp: 0.6 }, { ang: 1.3, freq: 0.45, amp: 0.5 }, 1.2, 0.45).forEach(function (m) { partes.push(m); });
  // ---------- cabeça: cabelo branco atrás, orelha, relevo, rosto ----------
  var N = P.Cabelo, Rz = function (x, yy, ang, len, larg, curva) { return { x: x, y: yh(yy), ang: ang, len: len, larg: larg, curva: curva || 0 }; };
  N.grupo([Rz(-13, -92, 1.98, 34, 6.2), Rz(-14, -85, 1.9, 38, 6.4), Rz(-12, -78, 1.86, 30, 5.4), Rz(16, -92, 1.2, 30, 6), Rz(17, -84, 1.3, 34, 6.2), Rz(15, -77, 1.32, 26, 5)], { seed: 41, cores: BRANCO, gravidade: 0.22, gancho: 0.5, passos: 7, pBrilho: 0.5 }).forEach(function (m) { partes.push(m); });
  partes.push({ mat: 'pele', cor: PELE_S, forma: f.organica([[-9, yh(-82)], [-9, yh(-75)], [-7, yh(-70)]], 0.3), vol: 0.5, pinta: false, sombra: false });
  partes.push.apply(partes, ROSTO.altura);
  partes.push({ mat: 'pele', usaRelevo: true, anatomia: CAB.anat, textura: ROSTO.tinta, cor: PELE, forma: CAB.forma, caixa: CAB.forma.caixa, massas: CAB.massas, geoSuave: { escala: 1.8, raio: 2.6, calor: 0.06, rubor: 0.1, sombra: 1 }, vol: 1.1, eixo: 1.4, papel: 'cabeca' });
  partes.push.apply(partes, ROSTO.feicoes);
  partes.push({ mat: 'pele', cor: PELE, forma: f.elipse(CAB.ponto('temporaE')[0] + 2.0, yh(-86), 3.0, 5.4), vol: 0.9, pinta: false, papel: 'orelha' });
  // ---------- barba longa e bigode ----------
  var barba = [Rz(-11, -75, 1.78, 32, 6.4), Rz(-8, -71.5, 1.7, 42, 6.8), Rz(-4, -70, 1.62, 50, 7.2), Rz(0, -69.5, 1.57, 56, 7.6), Rz(4, -70, 1.5, 51, 7.2), Rz(8, -71.5, 1.44, 43, 6.8), Rz(12, -75, 1.36, 34, 6.4), Rz(-1, -73.5, 1.6, 30, 5.2), Rz(5, -73.5, 1.5, 33, 5.2)];
  N.grupo(barba, { seed: 43, cores: BRANCO, gravidade: 0.1, gancho: 0.6, passos: 8, pBrilho: 0.6 }).forEach(function (m) { m.papel = 'barba'; partes.push(m); });
  N.grupo([Rz(0.8, -75, 2.8, 15, 4.2, -0.06), Rz(3.4, -75, 0.34, 15, 4.2, 0.06)], { seed: 47, cores: [BRANCO[1], BRANCO[0]], gravidade: 0.35, gancho: 0.5, passos: 5, pBrilho: 0.4 }).forEach(function (m) { m.papel = 'bigode'; partes.push(m); });
  // ---------- chapéu (sistema de referências) ----------
  if (opc.chapeu !== false) { var H = Acessorios.chapeuMago(ref, Object.assign({}, Acessorios.CALIBRADO, { copaAlt: 1.25, inclinacao: 0.6, curvatura: 0.7 }, opc.chapeuParametros), { copa: '#3f44a0', aba: '#2f3280' }); H.partes.forEach(function (m) { partes.push(m); }); }
  // ---------- mão do cajado: palma, cajado (entre a palma e os dedos), dedos ----------
  var cajado = { papel: 'cajado', mat: 'madeira', cor: '#7a5230', forma: f.tubo([[20.5, y(4), 2.5], [26.5, y(-22), 2.3], [32.5, y(-46), 2.3], [37, y(-68), 2.2], [41, y(-84), 2.2], [45, y(-102), 2.4], [48, y(-115), 2.9]]), vol: 0.9, fluxo: -1.32, desgaste: 0.5, pinta: true, sombraForca: 0.4 };
  var HF = maoAnat(MF.x, y(MF.y), MF.ang, MF.k, MF.lado || 1, MF.curl, 'braco-f', PF.maoPar && Object.assign({}, PREENSAO_MAGO, PF.maoPar), true); HF.tras.forEach(function (m) { partes.push(m); }); HF.atras.forEach(function (m) { partes.push(m); }); partes.push(cajado); HF.frente.forEach(function (m) { partes.push(m); });
  // cristal na ponta do cajado
  partes.push({ mat: 'madeira', cor: '#5e3b1d', forma: f.organica([[43.2, y(-118)], [47, y(-121)], [51.5, y(-119)], [53.4, y(-114)], [49, y(-113.4)], [44, y(-113.6)]], 0.4), vol: 0.9, pinta: false, papel: 'cajado-garra' });
  partes.push({ mat: 'cristal', facetas: false, cor: '#7fe3ff', forma: f.elipse(48.4, y(-127), 4.6, 8.2), vol: 1, pinta: false, sombraForca: 0.3, linha: false, papel: 'cristal' });
  return { w: 132, h: 172, ox: 62, oy: 152, seed: 11, contorno: 0.9, partes: partes, referencia: ref, cabeca: CAB, corpo: TR,
    decalques: function (c) {
      c.save(); c.translate(0, B); c.lineCap = 'round'; c.lineJoin = 'round';
      c.fillStyle = 'rgba(255,226,122,0.9)'; [[-10, -22, 1.1], [9, -14, 0.9], [-6, -3, 1], [12, -28, 0.8], [-14, -30, 0.9], [-3, -26, 0.8]].forEach(function (s) { c.beginPath(); c.arc(s[0], s[1], s[2], 0, 6.2832); c.fill(); });
      c.strokeStyle = 'rgba(120,70,40,0.28)'; c.lineWidth = 0.4; [[-10.5, -84, -13.5, -85.5], [-10.5, -82.6, -13.4, -83.2], [11.5, -84, 14, -85.3], [11.4, -82.6, 14, -83]].forEach(function (l) { c.beginPath(); c.moveTo(l[0], l[1] + TR.dyCabeca); c.lineTo(l[2], l[3] + TR.dyCabeca); c.stroke(); });
      c.restore();
    } };
}
