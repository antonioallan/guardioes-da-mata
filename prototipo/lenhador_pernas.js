// Lenhador 4.2F: PELVE E PERNAS ANATÔMICAS (Anatomia.Pelve/Anatomia.Perna): calça modelada por quadril, coxa (vasto lateral/medial, adutores), joelho (patela, côndilos, pregas), panturrilha (gastrocnêmio medial/lateral, sóleo, tíbia) e tornozelo (maléolos), pernas planejadas em conjunto; botas, pose, cabeça, tronco, braços, mãos e machado preservados. Base: lenhador_composicao_f42e3.js (preservado).
// Lenhador 4.2E.3: a PALMA fica ATRÁS do cabo do machado (o cabo cobre a palma; só os dedos e o polegar aparecem à frente, envolvendo o cabo). Mudança: o punho/mão da frente deslocado 3,5 para a direita (POSE_F42F.punho) para o cabo atravessar a palma; ordem de desenho já era palma → cabo → dedos/polegar. Base: lenhador_composicao_f42e2.js (preservado).
// Lenhador 4.2E.2: a mão do machado (mão DIREITA do personagem) com o POLEGAR PARA CIMA (lado = -1: o lado do polegar da mão vira para cima) e o dedo mínimo embaixo, alinhado à borda da palma. Base: lenhador_composicao_f42e1.js (preservado).
// Lenhador 4.2E.1: composição do ombro (ordem de profundidade em relação à cabeça/barba) e pose do braço/mão do machado. Base: lenhador_maos_f42e.js (preservado). opc.ombroAtras (padrão true), opc.poseF (juntas do braço da frente e pose da mão), opc.papeis (rotula as peças para o diagnóstico de camadas).
// Lenhador 4.2E: refinamento da PREENSÃO (mão do machado) e do acabamento das mãos. Base: lenhador_maos.js (4.2D, preservado). A mão livre mantém a composição e os parâmetros da 4.2D; a mão do machado usa PREENSAO_F (parâmetros locais de Anatomia.Mao) e peças em duas profundidades: falanges proximais à frente do cabo, distais atrás dele.
// Lenhador com MÃOS ANATÔMICAS (fase 4.2D): Anatomia.Mao (palma por contorno com marcos, 4 dedos de 3 falanges com proporções próprias, polegar de 2 falanges a partir do tenar), preensão do cabo com ordem de desenho controlada. Base: lenhador_bracos.js. opc.corpo: CORPOS_MAOS.*; opc.maoT / opc.maoF: parâmetros por mão; opc.vista: 'dorso'|'palma' (só para validar a geometria).
// Lenhador com BRAÇOS ANATÔMICOS (fase 4.2C): Anatomia.Braco (marcos, varredura assimétrica, bíceps/tríceps/braquiorradial/flexores/extensores, cotovelo), integrado ao ombro da 4.2B.1 e às mãos originais. Base: lenhador_tronco.js. opc.corpo: CORPOS_BRACOS.padrao/robusto/esguio.
// Lenhador com TRONCO, PESCOÇO E OMBROS ANATÔMICOS (fase 4.2B) + cabeça anatômica aprovada (4.2A.1). Braços, mãos, pernas e acessórios = originais. opc.corpo: parâmetros corporais (CORPOS_TRONCO.robusto/esguio).
// Lenhador com CABEÇA ANATÔMICA (fase 4.2A): crânio/mandíbula num contorno Hermite por marcos, massas e planos faciais, Rosto() guiado por marcos. Resto = lenhador.js original.
// Lenhador v2: anatomia conectada (tubos orgânicos, mãos com dedos), dobras de tecido, barba em mechas, rosto detalhado.
var CORPOS_TRONCO = { padrao: {}, robusto: { larguraOmbros: 52, larguraTorax: 60, volumePeitoral: 1.35, larguraCintura: 40, volumeAbdomen: 0.9, larguraPelve: 38, volumeTrapezio: 1.3 }, esguio: { larguraOmbros: 40, larguraTorax: 47, volumePeitoral: 0.6, larguraCintura: 36, volumeAbdomen: 0.6, larguraPelve: 33, volumeTrapezio: 0.7, comprimentoPescoco: 2.5 } };
var CORPOS_BRACOS = { padrao: {}, robusto: Object.assign({}, CORPOS_TRONCO.robusto, { volumeBraco: 1.3, volumeBiceps: 1.2, volumeTriceps: 1.2, volumeAntebraco: 1.2, larguraPunho: 1.1 }), esguio: Object.assign({}, CORPOS_TRONCO.esguio, { volumeBraco: 0.78, volumeBiceps: 0.7, volumeTriceps: 0.7, volumeAntebraco: 0.8, larguraPunho: 0.9 }) };
var CORPOS_PERNAS42F = { padrao: Object.assign({}, CORPOS_BRACOS.padrao), robusto: Object.assign({}, CORPOS_BRACOS.robusto, { volumeQuadril: 1.15, volumeCoxa: 1.2, volumeJoelho: 1.1, volumePanturrilha: 1.2, larguraTornozelo: 1.08, folga: 1.1, larguraPalma: 1.1, espessuraDedos: 1.12, volumeTenar: 1.2, volumeHipotenar: 1.15, volumeArticulacoes: 1.2, comprimentoDedos: 1.03 }), esguio: Object.assign({}, CORPOS_BRACOS.esguio, { volumeQuadril: 0.85, volumeCoxa: 0.8, volumeJoelho: 0.9, volumePanturrilha: 0.8, larguraTornozelo: 0.92, folga: 0.9, larguraPalma: 0.92, espessuraDedos: 0.88, volumeTenar: 0.8, volumeHipotenar: 0.8, volumeArticulacoes: 0.8, comprimentoDedos: 1.05 }) };
var PREENSAO_F = { comprimentoPalma: 0.88, espacamentoDedos: 1.18, curvaturaDedos: [0.85, 1.0, 1.1, 1.3], anguloDedos: [0.06, 0.0, -0.05, -0.1], comprimentoPolegar: 0.85, curvaturaPolegar: 1.0, anguloPolegar: 0.1 };
// mancha cinza do cotovelo da frente: nasce da soma local das massas do epicôndilo medial (3), flexores (5) e plano separador do antebraço (7) numa área pequena; atenuadas só neste braço
var AJUSTE_COTOVELO_F = { 2: 0.35, 3: 0, 5: 0.55 };
// pose do braço/mão do machado (4.2E.1): cotovelo recolhido à frente do tronco, antebraço chegando ao punho pelo lado proximal da palma (punho da mão = fim do antebraço) e eixo da mão quase contínuo ao antebraço
var POSE_F42F = { J: [[20, -68.5], [18, -58], [26.7, -53]], punho: [26.7, -53], mao: { ang: 0.15, lado: -1 } };
var MAO_F42F = { comprimentoPalma: 0.74, curvaturaDedos: [0.7, 0.85, 1.0, 1.25], comprimentoPolegar: 0.95, anguloPolegar: 0.6, curvaturaPolegar: 0.7, espacamentoDedos: 1.05, anguloDedos: [0.04, 0, -0.02, -0.04] };
function papelDe(q) { if (q.papel) return q.papel; if (q.mat === 'tecido' && q.sub) return 'ombro-manga'; if (q.mat === 'tecido' && q.dobras && !q.sub && q.cor !== '#d8453a') return q.regiao ? 'punho-manga' : 'outro'; if (q.mat === 'pele' && q.regiao && q.linha === true) return q.vol === 0.85 ? 'palma' : q.vol === 0.95 ? 'polegar' : 'dedos'; if (q.mat === 'pele' && q.regiao && q.vol === 0.9) return 'braco-pele'; if (q.mat === 'cabelo' && (q.cor === '#8a5a2c' || q.cor === '#7a4a22')) return 'barba'; if (q.mat === 'cabelo') return 'sobrancelha'; if (q.mat === 'tecido' && q.cor === '#d8453a') return 'tronco'; if (q.mat === 'tecido' && q.cor === '#a83027') return 'gola'; if (q.mat === 'pele' && q.vol === 0.8) return 'pescoco'; if (q.mat === 'pele') return 'pele'; if (q.mat === 'madeira') return 'cabo'; return 'outro'; }
function lenhadorPernas42F(fase, opc) {
  opc = opc || {};
  var P = Pintor, f = P.forma, sw = Math.sin(fase * 6.2832) * 7, bob = -Math.abs(Math.sin(fase * 6.2832)) * 1.6, B = bob;
  var PELE = '#f0b88a', PELE_S = '#e6a374';
  function y(v) { return v + B; }
  var TR = Anatomia.Tronco({ par: opc.corpo, oy: B }), KM = opc.kMassas === undefined ? 1 : opc.kMassas, esc = function (l) { if (opc.tipos) l = l.filter(function (m) { return opc.tipos.indexOf(m.tipo) >= 0; }); return l.map(function (m) { var n = Object.assign({}, m); ['h', 'h0', 'h1'].forEach(function (k) { if (n[k] !== undefined) n[k] *= KM; }); if (n.g) n.g = [n.g[0] * KM, n.g[1] * KM]; return n; }); }, dxs = (TR.par.larguraOmbros - 46) / 2;
  function yh(v) { return v + B + TR.dyCabeca; } // a cabeça só sobe pelo parâmetro comprimentoPescoco (marcos preservados)
  function tuboC(pts) { var t = f.tubo(pts), x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; pts.forEach(function (q) { x0 = Math.min(x0, q[0] - q[2]); x1 = Math.max(x1, q[0] + q[2]); y0 = Math.min(y0, q[1] - q[2]); y1 = Math.max(y1, q[1] + q[2]); }); t.caixa = [x0 - 2, y0 - 2, x1 + 2, y1 + 2]; return t; }
  function braco(sg, pts, props, dobOmbro) { var sh = TR.ombro(sg, pts[0][0], pts[0][1], pts[0][2]), p = {}, k; for (k in props) p[k] = props[k]; p.forma = Pintor.forma.fundir([{ f: tuboC(pts) }, { f: sh.forma, vol: 0.6 }], { k: 1.2 }); p.caixa = p.forma.caixa; p.massas = esc(sh.massas); p.sub = [{ nome: 'braco' }, { nome: 'ombro', dobras: dobOmbro }]; p.borda = opc.bordaOmbro || 'perdida'; p.mat = 'tecido'; if (opc.chanfroOmbro !== undefined) p.chanfro = opc.chanfroOmbro; p.pincel = 0.6; p.sombraForca = 0.25; if (opc.sombraOmbro === false) p.sombra = false; if (opc.linhaOmbro === false) p.linha = false; p.pincelOpt = opc.pincelOpt === false ? undefined : { len: 0.55, alfa: 0.65, jit: 0.5, dlTol: 0.16, realceAlfa: 0.5, realceLen: 0.6, zona: sh.zona }; return p; }
  function bracoAnat(sg, J, R, cfg, cor, corPunho, reg, dobMan, dobOmb, fluxoPele, fluxoManga) {
    var B = Anatomia.Braco({ sg: sg, J: J, R: R, par: opc.corpo, cfg: Object.assign({}, cfg, opc.mangaFim !== undefined ? { mangaFim: opc.mangaFim } : {}) }), sh = TR.ombro(sg, J[0][0], J[0][1], R), out = [], rx = J[0][0], ry = J[0][1];
    function zonaM(x, yv) { return Math.hypot(x - rx, yv - ry) < 1.25 * R ? 99 : B.zona(x, yv); }
    out.push(Anatomia.parte({ papel: 'braco-pele', mat: 'pele', cor: PELE, comps: [opc.pele2comp ? B.formaCima : B.formaPele], massas: esc(B.massasPele.map(function (m, i) { var f = (reg === 'braco-f' && opc.ajusteCotovelo !== false) ? AJUSTE_COTOVELO_F[i] : undefined; return f === undefined ? m : Object.assign({}, m, { h: m.h * f }); }).filter(function (m) { return !(m.h === 0); })), regiao: reg, vol: 0.9, fluxo: fluxoPele,
      geoSuave: { escala: 3.0, raio: 3.0, calor: 0.08, rubor: 0, sombra: 1 }, pincel: 0.6, pincelOpt: opc.pincelOpt === false ? undefined : { len: 0.6, alfa: 0.7, jit: 0.4, dlTol: 0.18, zona: B.zona }}));
    out.push(Anatomia.parte({ papel: 'ombro-manga', mat: 'tecido', cor: cor, textura: xadrez, comps: [{ f: B.formaManga, vol: 0.9 }, { f: sh.forma, vol: 0.6 }], k: 1.4, massas: esc(B.massasManga.concat(sh.massas)), sub: [{ nome: 'manga', dobras: dobMan }, { nome: 'ombro', dobras: dobOmb }], regiao: reg, vol: 0.9, dobras: dobMan, fluxo: fluxoManga,
      borda: opc.bordaOmbro || 'perdida', pincel: 0.6, sombraForca: 0.25, pincelOpt: opc.pincelOpt === false ? undefined : { len: 0.55, alfa: 0.65, jit: 0.5, dlTol: 0.16, realceAlfa: 0.5, realceLen: 0.6, zona: zonaM } }));
    out.push({ papel: 'punho-manga', mat: 'tecido', cor: corPunho, textura: xadrez, regiao: reg, forma: B.formaPunho, caixa: B.formaPunho.caixa, vol: 0.8, dobras: { ang: dobMan.ang + 1.4, freq: 0.9, amp: 0.5 }, fluxo: fluxoManga + 1.5707, pincel: 0.5, sombraForca: 0.3 });
    out.marcos = B.marcos; return out;
  }
  function maoAnat(x, yy, ang, k, lado, curl, reg, extra, dividir) {
    var par = Object.assign({}, opc.corpo, extra || {}), M = Anatomia.Mao({ x: x, y: yy, ang: ang, k: k, lado: lado, curl: curl, par: par, vista: opc.vista, divisao: dividir ? (opc.divisao || 2.5) : undefined }), tras = [], atras = [], frente = [];
    var gs = { escala: 3.0, raio: 2.6, calor: 0.08, rubor: 0, sombra: 1 }, gsU = { escala: 3.0, raio: 2.6, calor: 0.12, rubor: 0, sombra: 1.4 }, corU = P.cor.mix(PELE, '#ffd9bd', 0.5);
    function dedoPeca(d, n, forma, comMassas, destino, sombra) { destino.push(Anatomia.parte({ papel: 'dedos', mat: 'pele', cor: n % 2 ? PELE : P.cor.mix(PELE, '#ffffff', 0.04), comps: [forma], massas: comMassas ? esc(d.massas) : undefined, regiao: reg, vol: 0.9, pinta: false, linha: true, sombraForca: opc.sombraDedos === undefined ? 0.5 : opc.sombraDedos, sombra: sombra, blur: 0.5, geoSuave: gs })); }
    function unha(forma, destino) { if (opc.vista !== 'palma') destino.push(Anatomia.parte({ mat: 'pele', cor: corU, geoSuave: gsU, comps: [forma], regiao: reg, vol: 0.3, relevo: true, pinta: false, linha: false, sombra: false, blur: 0.8 })); }
    tras.push(Anatomia.parte({ papel: 'palma', mat: 'pele', cor: PELE, comps: [M.palma.forma], massas: esc(M.palma.massas), regiao: reg, vol: 0.85, pinta: false, linha: true, sombraForca: 0.4, geoSuave: gs }));
    for (var n = 3; n >= 0; n--) { var d = M.dedos[n]; // do mínimo ao indicador: o indicador fica por cima
      if (dividir) { dedoPeca(d, n, d.formaAtras, false, atras, false); unha(d.unha, atras); dedoPeca(d, n, d.formaFrente, true, frente); }
      else { dedoPeca(d, n, d.forma, true, frente); unha(d.unha, frente); } }
    frente.push(Anatomia.parte({ papel: 'polegar', mat: 'pele', cor: PELE, comps: [M.polegar.forma], massas: esc(M.polegar.massas), regiao: reg, vol: 0.95, pinta: false, linha: true, sombraForca: 0.5, blur: 0.5, geoSuave: gs }));
    unha(M.polegar.unha, frente);
    return { tras: tras, atras: atras, frente: frente, M: M };
  }
  var xadrez = function (x, yy, al) { var s = Math.sin(x * 0.62) > 0.15 ? 1 : 0, t = Math.sin(yy * 0.62) > 0.15 ? 1 : 0, k = 1 - 0.28 * s - 0.28 * t + 0.24 * s * t; return [al[0] * k, al[1] * k * (1 - 0.12 * (s + t)), al[2] * k * (1 - 0.12 * (s + t))]; };
  var canelado = function (x, yy, al) { var k = 0.93 + 0.07 * Math.sin(x * 1.7); return [al[0] * k, al[1] * k, al[2] * k]; };
  function bota(fx, cor) { return f.organica([[fx - 11, y(-9)], [fx - 7, y(-15)], [fx + 3, y(-14)], [fx + 8, y(-9)], [fx + 14, y(-4)], [fx + 14, y(3)], [fx - 10, y(3)]], 0.35); }
  var CAB = Anatomia.Cabeca({ cx: 3, cxC: 1.0, cy: yh(-83), larg: 33, alt: 30, dir: 0.3, olhoW: 0.225, olhoH: 0.14, olhoY: -0.1, narizY: 0.17, expr: 'bravo', topo: yh(-100.5), queixo: yh(-68.5), forma: opc.forma, expressaoMarcos: opc.expressaoMarcos });
  var ROSTO = P.Rosto({ cx: 3, cy: yh(-83), larg: 33, alt: 30, pele: PELE, pele2: PELE_S, dir: 0.3, expressao: 'bravo', iris: '#6a4222', sobr: '#4a2a14', olhoW: 0.225, olhoH: 0.14, olhoY: -0.1, narizY: 0.17, boca: { visivel: false }, sobrEsp: 0.05, marcos: CAB.marcos, anatomico: true, tintaFixa: 0 });
  var partes = [];
  // --- machado (atrás) ---
  partes.push({ mat: 'madeira', cor: '#a8723a', forma: f.tubo([[31, y(-50), 2.9], [38, y(-76), 2.7], [46, y(-104), 2.5]]), vol: 0.9, fluxo: -1.32, desgaste: 0.5 });
  partes.push({ mat: 'metal', plano: { bisel: 1.5, inclina: [0.02, 0.07], horizonte: 0.05 }, cor: '#58657a', forma: f.organica([[40, y(-101)], [44, y(-111)], [56, y(-117)], [65, y(-111)], [63, y(-95)], [56, y(-82)], [47, y(-79)], [43, y(-89)]], 0.32), vol: 0.5, blur: 0.4, fluxo: -0.7 });
  partes.push({ mat: 'metal', plano: false, cor: '#b4bfcf', forma: f.organica([[57, y(-114)], [65, y(-111)], [63, y(-95)], [56, y(-82)], [53, y(-86)], [59, y(-97)]], 0.3), vol: 0.35, pinta: false, sombra: false, desgaste: 1.4 });
  // --- pernas e botas (afastadas, com solado e cano) ---
  function par(fx, cor, solado) { return [{ mat: 'couro', cor: cor, forma: bota(fx), vol: 0.8, linha: true }, { mat: 'couro', cor: solado, forma: f.tubo([[fx - 10, y(2.2), 2.2], [fx + 13, y(2.2), 2.2]]), vol: 0.6, pinta: false, sombra: false, desgaste: 0 }, { mat: 'couro', cor: solado, forma: f.tubo([[fx - 7, y(-13.5), 1.5], [fx + 3, y(-13.5), 1.5]]), vol: 0.6, pinta: false, sombra: false }]; }
  // --- pelve + pernas (fase 4.2F): as duas pernas são planejadas JUNTAS (Anatomia.Pelve compartilha quadris, linha média e virilha); a calça é anatomia + folga; botas preservadas ---
  var QE = [-9, y(-38)], QD = [11, y(-38)], RPE = 8.6, RPD = 9, fxE = -10 - sw, fxD = 12 + sw; // ancoras do quadril e raios como no desenho original
  var PV = Anatomia.Pelve({ quadris: [QE, QD], R: [RPE, RPD], par: opc.corpo });
  var PE = Anatomia.Perna({ J: [QE, [-10 - sw * 0.5, y(-24)], [fxE - 1.6, y(-10)]], R: RPE, out: 'd', par: opc.corpo }), PD = Anatomia.Perna({ J: [QD, [12 + sw * 0.5, y(-24)], [fxD - 1.6, y(-10)]], R: RPD, out: 'e', par: opc.corpo }); // o tornozelo acompanha o cano da bota (centro do cano = fx - 2)
  function calca(PL, forma, cor, dob, massasP) { return Anatomia.parte({ papel: 'calca', mat: 'tecido', cor: cor, comps: [{ f: PL.forma }, { f: forma, vol: 0.6 }], k: 1.2, massas: esc(PL.massas.concat(massasP)), vol: 0.85, dobras: dob, fluxo: 1.57 }); }
  partes.push(calca(PE, PV.formaE, '#34588a', { ang: 0.1, freq: 0.5, amp: 0.7 }, PV.massasE));
  if (!opc.semBotas) par(fxE, '#5a3a26', '#2e1c10').forEach(function (m) { partes.push(m); });
  partes.push(calca(PD, PV.formaD, '#3c6199', { ang: -0.1, freq: 0.5, amp: 0.7 }, PV.massasD));
  if (!opc.semBotas) par(fxD, '#684430', '#2e1c10').forEach(function (m) { partes.push(m); });
  // --- tronco + pescoço + ombros: uma silhueta ---
  partes.push({ mat: 'tecido', cor: '#d8453a', textura: xadrez, forma: TR.formaCamisa, caixa: TR.formaCamisa.caixa, pinta: opc.pintaCamisa === false ? false : undefined, pincel: opc.pincelCamisa === undefined ? 0.55 : opc.pincelCamisa, pincelOpt: opc.pincelOpt === false ? undefined : { len: 0.55, alfa: 0.65, jit: 0.5, dlTol: 0.16, realceAlfa: 0.5, realceLen: 0.6, zona: TR.zonaCamisa }, realce: opc.realceCamisa === false ? false : undefined, massas: esc(TR.massasCamisa), vol: 1.05, dobras: { ang: 1.25, freq: 0.36, amp: opc.ampDobras === undefined ? 0.3 : opc.ampDobras }, eixo: 1.5 });
  // pescoço + V da gola (pele) com SCM/clavículas/fossas; gola em duas abas
  partes.push({ mat: 'pele', cor: PELE_S, forma: TR.formaPescoco, caixa: TR.formaPescoco.caixa, massas: opc.semMassasPescoco ? [] : (opc.filtroPescoco ? esc(TR.massasPescoco).filter(opc.filtroPescoco) : esc(TR.massasPescoco)), geoSuave: { escala: 3.2, raio: 3.4, calor: 0.08, rubor: 0, sombra: 1 }, vol: 0.8, pinta: false });
  TR.gola.forEach(function (g) { partes.push({ mat: 'tecido', cor: '#a83027', forma: g, caixa: g.caixa, vol: 0.5, pinta: false }); });
  // --- braço de trás (sai da lateral do ombro, por cima do tronco) ---
  var BT = bracoAnat(-1, [[-23 - dxs, y(-67)], [-31 - dxs * 0.6, y(-54)], [-33 - dxs * 0.3, y(-41.6)]], 8.6, { ant: 'e', post: 'd', radial: 'd', mangaFim: 0.72 }, '#c83f35', '#a8352c', 'braco-t', { ang: 0.3, freq: 0.45, amp: 0.5 }, { ang: 0.9, freq: 0.45, amp: 0.5 }, 1.75, 1.75); BT.forEach(function (m) { partes.push(m); });
  var HT = maoAnat(-33 - dxs * 0.3, y(-35), 1.6, 1.0, -1, 0.7, 'braco-t', opc.maoT, false); HT.tras.concat(HT.frente).forEach(function (m) { partes.push(m); });
  partes.push({ mat: 'couro', cor: '#4a2e1c', forma: f.tubo([[-TR.par.larguraCintura / 2, y(-34), 3.8], [0, y(-33), 3.8], [TR.par.larguraCintura / 2, y(-34), 3.8]]), vol: 0.9, fluxo: 0, desgaste: 1 });
  // fivela: aro externo em relevo, miolo rebaixado (bisel invertido) e língua metálica; tom claro de latão
  partes.push({ mat: 'metal', plano: { bisel: 1.0, inclina: [0.04, 0.04], horizonte: 0.1, brilho: 0.85 }, cor: '#d8c07c', forma: f.organica([[-3.8, y(-38.8)], [6.8, y(-38.8)], [6.8, y(-28.2)], [-3.8, y(-28.2)]], 0.16), vol: 0.5, desgaste: 1.2 });
  partes.push({ mat: 'metal', plano: { bisel: 0.7, rebaixo: true, inclina: [0.0, 0.02], horizonte: 0.0, brilho: 0.5 }, cor: '#b99d58', forma: f.organica([[-1.5, y(-36.5)], [4.5, y(-36.5)], [4.5, y(-30.5)], [-1.5, y(-30.5)]], 0.16), vol: 0.5, desgaste: 0.3 });
  partes.push({ mat: 'metal', plano: false, cor: '#eadbA8'.toLowerCase(), forma: f.tubo([[-1.3, y(-33.5), 0.85], [1.5, y(-33.7), 0.9], [4.3, y(-33.5), 0.85]]), vol: 0.9, pinta: false, desgaste: 0 });
  partes.push({ mat: 'tecido', cor: '#b02e26', forma: f.organica([[-18, y(-58)], [-9, y(-58)], [-9, y(-48)], [-18, y(-48)]], 0.15), vol: 0.5, pinta: false, sombraForca: 0.3 });
  // --- cabeça ---
  var iCab = partes.length;
  partes.push({ mat: 'pele', cor: PELE_S, forma: f.organica([[-14, yh(-88)], [-13, yh(-80)], [-10, yh(-72)]], 0.3), vol: 0.5, pinta: false, sombra: false });
  partes.push.apply(partes, ROSTO.altura);
  partes.push({ mat: 'pele', usaRelevo: true, anatomia: CAB.anat, textura: ROSTO.tinta, cor: opc.corPele || PELE, forma: CAB.forma, caixa: CAB.forma.caixa, massas: CAB.massas, geoSuave: opc.geo === false ? undefined : Object.assign({ escala: 1.8, raio: 2.6, calor: 0.08, rubor: 0.2, sombra: 1 }, opc.geo), vol: 1.1, eixo: 1.4 });
  partes.push.apply(partes, ROSTO.feicoes);
  partes.push({ mat: 'pele', cor: PELE, forma: f.elipse(CAB.ponto('temporaE')[0] + 2.2, yh(-85), 3.2, 5), vol: 0.9, pinta: false }); // orelha
  partes.push({ mat: 'cabelo', cor: '#8a5a2c', forma: f.organica([[-15, yh(-84)], [-12, yh(-71)], [-4, yh(-62)], [8, yh(-61)], [17, yh(-69)], [20, yh(-82)], [14, yh(-78)], [6, yh(-75)], [-4, yh(-75)], [-10, yh(-79)]], 0.55), vol: 1.0, fluxoF: function (xx, yy) { return Math.atan2(yy + 78, (xx - 3) * 0.5) + 0.0; }, pincel: 1.4, variacao: 1.4 });
  partes.push({ mat: 'cabelo', cor: '#7a4a22', forma: f.organica([[-4, yh(-76)], [3, yh(-77.5)], [11, yh(-77)], [15, yh(-74.5)], [9, yh(-73)], [3, yh(-74.4)], [-3, yh(-73.4)]], 0.5), vol: 0.5, fluxo: 0.15, pinta: false, linha: false });
  partes.push({ mat: 'tecido', cor: '#f08a24', textura: canelado, forma: f.organica([[-17, yh(-96)], [-15, yh(-110)], [-2, yh(-117)], [14, yh(-115)], [21, yh(-104)], [20, yh(-96)], [8, yh(-99)], [-6, yh(-99)]], 0.5), vol: 1.0, dobras: { ang: 0.1, freq: 1.2, amp: 0.6 }, fluxo: -1.2 });
  partes.push({ mat: 'tecido', cor: '#f5a040', textura: canelado, forma: f.tubo([[-17, yh(-97), 4.6], [2, yh(-99), 4.8], [20, yh(-97), 4.6]]), vol: 0.9, fluxo: 0.05 });
  if (opc.semCabeca) partes.splice(iCab, partes.length - iCab);
  // --- braço da frente + mão no cabo ---
  partes.push({ mat: 'madeira', cor: '#a8723a', forma: f.tubo([[31, y(-50), 2.9], [34, y(-61), 2.9]]), vol: 0.9, fluxo: -1.32, pinta: false });
  var anterior = opc.poseF === 'anterior', PF0 = anterior ? {} : (opc.poseF || POSE_F42F), JF = (PF0.J || [[20 + dxs, -68.5], [29.8 + dxs * 0.5, -61.5], [28.5, -54.5]]).map(function (q) { return q.slice(); }), MF = Object.assign({ x: 29.4, y: -50, ang: -0.35, k: 1.08, curl: 1.45 }, PF0.mao);
  if (PF0.punho) { // o punho da mão COINCIDE com o fim do antebraço: origem da mão = punho + 6,8·k ao longo do eixo da mão
    JF[2] = [PF0.punho[0] + Math.cos(MF.ang) * 1.8, PF0.punho[1] + Math.sin(MF.ang) * 1.8]; MF.x = PF0.punho[0] + Math.cos(MF.ang) * 6.8 * MF.k; MF.y = PF0.punho[1] + Math.sin(MF.ang) * 6.8 * MF.k; }
  var iFrente0 = partes.length;
  var BF = bracoAnat(1, JF.map(function (q) { return [q[0], y(q[1])]; }), 8.8, { ant: 'd', post: 'e', radial: 'e', mangaFim: 0.64 }, '#df4a3d', '#b6392f', 'braco-f', { ang: 0.9, freq: 0.5, amp: 0.6 }, { ang: 1.3, freq: 0.45, amp: 0.5 }, 1.2, 0.45); BF.forEach(function (m) { partes.push(m); });
  // mão da frente: palma, depois o cabo (passa entre a palma e os dedos), depois os dedos que o envolvem
  var iFrente1 = partes.length; // fim do bloco 'braço da frente' (cabo curto, pele, manga+ombro, punho da manga)
  var cabo = { papel: 'cabo', mat: 'madeira', cor: '#a8723a', forma: f.tubo([[32.5, y(-46), 2.9], [37, y(-68), 2.8], [41, y(-84), 2.7]]), vol: 0.9, fluxo: -1.32, pinta: false, sombraForca: 0.4 };
  var HF = maoAnat(MF.x, y(MF.y), MF.ang, MF.k, MF.lado || 1, MF.curl, 'braco-f', Object.assign({}, opc.preensao === false ? { comprimentoPolegar: 0.74 } : PREENSAO_F, anterior ? {} : MAO_F42F, opc.maoF), opc.preensao !== false); HF.tras.forEach(function (m) { partes.push(m); }); HF.atras.forEach(function (m) { partes.push(m); }); if (!opc.semCabo) partes.push(cabo); HF.frente.forEach(function (m) { partes.push(m); });
  if (opc.ombroAtras !== false) { var bloco = partes.splice(iFrente0 - 1, iFrente1 - iFrente0 + 1); var iC = opc.semCabeca ? iCab : iCab; partes.splice.apply(partes, [iC, 0].concat(bloco)); } // o ombro da frente fica ATRÁS da cabeça/barba (a barba cai na frente do ombro)
  if (opc.papeis) partes.forEach(function (q) { if (!q.papel) q.papel = papelDe(q); });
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
