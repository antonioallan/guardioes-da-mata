// Testes de geometria da Fase 4.1 (Node, sem DOM): Contorno Hermite, Varredura anatômica e métricas de silhueta (antigo F.tubo x novo).
const A = require('../src/anatomia.js'); let ok = 0, falhas = 0;
function t(nome, cond, info) { if (cond) ok++; else { falhas++; console.log('FALHOU:', nome, info === undefined ? '' : info); } }
// ---- Contorno ----
const circ = A.Contorno(Array.from({ length: 12 }, (_, i) => ({ p: [10 * Math.cos(i / 12 * 6.2832), 10 * Math.sin(i / 12 * 6.2832)], tag: i === 0 ? 'direita' : null })));
const mc = circ.metricas(), bb = circ.bbox();
t('círculo: bbox ~ [-10,-10,10,10]', Math.abs(bb[0] + 10) < 0.4 && Math.abs(bb[2] - 10) < 0.4, bb); t('círculo: sem quinas', mc.quinas === 0, mc); t('círculo: sem inflexões', mc.inflexoes === 0, mc);
t('círculo: área ~ pi r²', Math.abs(mc.area - 314.16) < 4, mc.area); t('marco por tag', circ.marco('direita')[0] === 10); t('contem centro', circ.contem(0, 0) && !circ.contem(20, 0)); t('maisProximo', Math.abs(circ.maisProximo(20, 0).d - 10) < 0.3);
const quad = A.Contorno([[0, 0], [10, 0], [10, 10], [0, 10]].map(p => ({ p, tipo: 'quina' }))), mq = quad.metricas(); t('4 vértices quina: >=4 quinas e área 100', mq.quinas >= 4 && Math.abs(mq.area - 100) < 0.5, mq);
const sg = quad.segmentos()[0]; t('quina: segmento reto', Math.abs(sg[1][1]) < 1e-9 && Math.abs(sg[2][1]) < 1e-9);
// continuidade C1 em vértices lisos: tin ∥ tout
const org = A.Contorno.deLista([[0, 0], [8, -3], [14, 4], [6, 12], [-4, 8]]); let c1 = true; for (let i = 0; i < 5; i++) { const T = org._tang(i); if (Math.abs(T.tin[0] * T.tout[1] - T.tin[1] * T.tout[0]) > 1e-6) c1 = false; } t('liso: tangentes colineares (C1)', c1);
const exp = A.Contorno([{ p: [0, 0], tin: [0, 30], tout: [30, 0] }, { p: [10, 10] }, { p: [-10, 10] }]); t('tangentes explícitas respeitadas', Math.abs(exp.segmentos()[0][1][0] - 10) < 1e-9);
// ---- Varredura ----
const sec = [{ u: 0, e: 8, d: 6 }, { u: 1, e: 5, d: 5 }, { u: 2, e: 3.5, d: 3.5 }];
const V = A.Varredura({ eixo: [[0, 0], [0, 16], [0, 30]], secoes: sec, abaulados: [{ nome: 'biceps', u: 0.5, lado: 'e', amp: 1.5, larg: 0.4, h: 1.2 }], juntas: [{ nome: 'cotovelo', u: 1, fator: 0.85, larg: 0.2 }] });
t('larguras e/d independentes (assimetria)', Math.abs(V.largura(0).e - 8) < 1e-6 && Math.abs(V.largura(0).d - 6) < 1e-6);
t('abaulado nomeado só no lado pedido', V.largura(0.5).e > V.fe(0.5) + 1.4 && Math.abs(V.largura(0.5).d - V.fd(0.5)) < 1e-9);
t('estreitamento na junta', Math.abs(V.largura(1).e - 5 * 0.85) < 1e-6 && V.largura(1).e < V.largura(0.8).e);
t('interpolação monotônica (sem sobrepasso)', [0.2, 0.7, 1.3, 1.8].every(u => V.fe(u) <= 8.0001 && V.fe(u) >= 3.4999));
const cv = V.contorno(0, 2), mv = cv.metricas(), b2 = cv.bbox(); t('contorno da varredura: marcos de junta e abaulado', cv.marco('cotovelo.e') && cv.marco('biceps.e') && cv.marco('cotovelo.d'), Object.keys(cv.marcos()));
t('assimetria na silhueta (e>d em u=0)', Math.abs(V.ponto(0, 1)[0] - V.ponto(0, -1)[0]) > 13.5, [V.ponto(0, 1), V.ponto(0, -1)]);
t('ponto anatômico: v=0 está no eixo', Math.abs(V.ponto(1.0, 0)[0]) < 1e-9);
const ms = V.massas([{ tipo: 'cupula', u: 0.3, v: 0.2, ru: 0.3, rv: 0.8, h: 1 }, { tipo: 'plano', u: 1.4, v: 0, ru: 0.4, rv: 0.7, ga: 0, gc: 0.1 }, { tipo: 'crista', u0: 0.2, u1: 0.8, v: 0.3, r: 2, h0: 1 }]); t('massas finitas', ms.length >= 3 && JSON.stringify(ms).indexOf('null') < 0 && JSON.stringify(ms).indexOf('NaN') < 0);
t('massa automática de abaulado com h', V.massas([]).length === 1, V.massas([]).length);
t('forma compilada tem caixa e guia', (f => f.caixa && f.guia.length > 5 && typeof f === 'function')(V.forma(0, 2)));
// sub-faixas coincidem no ponto de corte (silhueta contínua): mesmas larguras
const sA = V.contorno(0, 1.14, { capFim: 0 }), sB = V.contorno(1, 2, { capIni: 0 }); const pa = sA.maisProximo(V.ponto(1.05, 1)[0], V.ponto(1.05, 1)[1]).d, pb = sB.maisProximo(V.ponto(1.05, 1)[0], V.ponto(1.05, 1)[1]).d; t('faixas sobrepostas compartilham o mesmo contorno', pa < 0.15 && pb < 0.15, [pa, pb]);
// ---- métricas: F.tubo antigo (braço de trás do Lenhador) x varredura anatômica equivalente ----
function tuboPath(pts) { const n = pts.length, L = [], R = []; for (let i = 0; i < n; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)]; let tx = b[0] - a[0], ty = b[1] - a[1]; const tl = Math.hypot(tx, ty) || 1; tx /= tl; ty /= tl; L.push([pts[i][0] - ty * pts[i][2], pts[i][1] + tx * pts[i][2]]); R.push([pts[i][0] + ty * pts[i][2], pts[i][1] - tx * pts[i][2]]); } const e = pts[n - 1], s0 = pts[0], ea = Math.atan2(e[1] - pts[n - 2][1], e[0] - pts[n - 2][0]), sa = Math.atan2(s0[1] - pts[1][1], s0[0] - pts[1][0]); return L.concat([[e[0] + Math.cos(ea) * e[2] * 0.95, e[1] + Math.sin(ea) * e[2] * 0.95]], R.reverse(), [[s0[0] + Math.cos(sa) * s0[2] * 0.95, s0[1] + Math.sin(sa) * s0[2] * 0.95]]); }
const antigo = A.Contorno.deLista(tuboPath([[-23, -68, 9], [-31, -55, 7.6], [-33, -43, 6.6]]), 0.5).metricas();
const Vn = A.Varredura({ eixo: [[-21.5, -68.5], [-31, -54], [-33, -41.5]], secoes: [{ u: 0, e: 6.8, d: 7.4 }, { u: 1, e: 4.9, d: 5.2 }, { u: 2, e: 3.5, d: 3.7 }], abaulados: [{ nome: 'deltoide', u: 0.08, lado: 'd', amp: 1.0, larg: 0.4 }, { nome: 'biceps', u: 0.55, lado: 'e', amp: 1.3, larg: 0.42 }, { nome: 'triceps', u: 0.62, lado: 'd', amp: 0.9, larg: 0.45 }, { nome: 'olecrano', u: 1.02, lado: 'd', amp: 0.9, larg: 0.14 }, { nome: 'braquiorradial', u: 1.3, lado: 'd', amp: 1.9, larg: 0.4 }, { nome: 'flexores', u: 1.28, lado: 'e', amp: 1.1, larg: 0.4 }, { nome: 'estiloide', u: 1.9, lado: 'd', amp: 0.4, larg: 0.1 }], juntas: [{ u: 1, fator: 0.9, larg: 0.2 }, { u: 2, fator: 0.88, larg: 0.2 }] });
const novo = Vn.contorno(0, 2).metricas();
console.log('silhueta do braço — F.tubo antigo:', JSON.stringify({ inflexoes: antigo.inflexoes, curvMax: +antigo.curvaturaMax.toFixed(3), quinas: antigo.quinas, vert: antigo.vertices }));
console.log('silhueta do braço — varredura:    ', JSON.stringify({ inflexoes: novo.inflexoes, curvMax: +novo.curvaturaMax.toFixed(3), quinas: novo.quinas, vert: novo.vertices }));
t('varredura: mais inflexões que o tubo (silhueta desenhada)', novo.inflexoes >= antigo.inflexoes + 4, [antigo.inflexoes, novo.inflexoes]);
// perfil de largura: cada abaulado/junta cria inversões de curvatura do perfil (o tubo antigo tem perfil quase linear)
function inversoes(Vv) { let n = 0, prev = 0; for (let u = 0.05; u < 1.95; u += 0.02) { const w = x => Vv.largura(x).e + Vv.largura(x).d, d2 = w(u + 0.02) - 2 * w(u) + w(u - 0.02), s = d2 > 0.004 ? 1 : d2 < -0.004 ? -1 : 0; if (s && prev && s !== prev) n++; if (s) prev = s; } return n; }
const Vt = A.Varredura({ eixo: [[-23, -68], [-31, -55], [-33, -43]], secoes: [{ u: 0, e: 9, d: 9 }, { u: 1, e: 7.6, d: 7.6 }, { u: 2, e: 6.6, d: 6.6 }] });
const iv = inversoes(Vn), iv0 = inversoes(Vt); console.log('inversões de curvatura do perfil de largura: tubo antigo', iv0, '| varredura anatômica', iv); t('>=8 inversões (volumes distintos) vs tubo', iv >= 8 && iv0 <= 1, [iv0, iv]);
// ---- Cabeca (fase 4.2A) ----
const cab = A.Cabeca({ cx: 3, cxC: 1, cy: -83, larg: 33, alt: 30, dir: 0.3, olhoW: 0.225, olhoH: 0.14, olhoY: -0.1, narizY: 0.17, expr: 'bravo', topo: -100.5, queixo: -68.5 }), mc2 = cab.contorno.metricas();
['topo', 'zigomaE', 'zigomaD', 'gonioE', 'gonioD', 'mentoLateralE', 'mentoLateralD', 'mento', 'temporaE', 'frontalD'].forEach(n => t('marco ' + n, !!cab.ponto(n)));
const hw = n => Math.abs(cab.ponto(n + 'D')[0] - cab.ponto(n + 'E')[0]);
t('zigoma mais largo que a mandíbula e que o queixo (não é oval)', hw('zigoma') > hw('gonio') && hw('gonio') > hw('mentoLateral') * 1.8, [hw('zigoma'), hw('gonio'), hw('mentoLateral')]);
t('crânio/têmpora mais largos que a testa e o topo', hw('tempora') > hw('frontal') && hw('frontal') > hw('coroa'));
t('ângulo da mandíbula é marco do tipo junta', cab.contorno.v.some(q => q.tag === 'gonioE' && q.tipo === 'junta'));
t('contorno unificado, sem pontas (quinas=0 salvo gônio)', mc2.quinas <= 6 && mc2.inflexoes >= 4, mc2);
t('olhos dentro da cabeça e das órbitas', cab.contorno.contem(cab.marcos.olhoE[0], cab.marcos.olhoE[1]) && cab.contorno.contem(cab.marcos.olhoD[0], cab.marcos.olhoD[1]));
t('nariz, boca e queixo dentro do contorno', cab.contorno.contem(cab.marcos.nariz.x, cab.marcos.nariz.ponta) && cab.contorno.contem(cab.marcos.boca[0], cab.marcos.boca[1]));
t('massas: côncavas (órbitas), convexas e planos presentes', cab.massas.some(m => m.h < 0) && cab.massas.some(m => m.h > 0) && cab.massas.filter(m => m.tipo === 'plano').length >= 3 && cab.massas.filter(m => m.tipo === 'crista').length >= 5, cab.massas.length);
t('massas finitas', JSON.stringify(cab.massas).indexOf('null') < 0 && JSON.stringify(cab.massas).indexOf('NaN') < 0);
const alt = A.Cabeca({ cx: 3, cxC: 1, cy: -83, larg: 33, alt: 30, dir: 0.3, olhoW: 0.225, olhoH: 0.14, olhoY: -0.1, narizY: 0.17, expr: 'bravo', topo: -100.5, queixo: -68.5, forma: { mandibula: 1.2, queixo: 1.3 } });
t('parâmetros de forma mudam a silhueta (mandíbula/queixo)', Math.abs(alt.ponto('gonioD')[0] - alt.ponto('gonioE')[0]) > hw('gonio') + 4, [hw('gonio')]);
const ex = A.Cabeca({ cx: 3, cy: -83, larg: 33, alt: 30, dir: 0.3, olhoW: 0.225, olhoH: 0.14, olhoY: -0.1, narizY: 0.17, expr: 'bravo', topo: -100.5, queixo: -68.5, expressaoMarcos: m => { m.sobrInt[0][1] -= 3; } });
t('expressão por deslocamento de marcos', Math.abs(ex.marcos.sobrInt[0][1] - cab.marcos.sobrInt[0][1] + 3) < 1e-9);
// ---- Fase 4.2A.1: continuidade do zigoma ----
function zona(c, y0, y1) { const P = c.contorno.pontos(6), n = P.length; let m = 0; for (let i = 0; i < n; i++) { const a = P[(i - 1 + n) % n], b = P[i], cc = P[(i + 1) % n]; if (b[1] < y0 || b[1] > y1) continue; let da = Math.atan2(cc[1] - b[1], cc[0] - b[0]) - Math.atan2(b[1] - a[1], b[0] - a[0]); while (da > Math.PI) da -= 6.2832; while (da < -Math.PI) da += 6.2832; m = Math.max(m, Math.abs(da) / (Math.hypot(cc[0] - b[0], cc[1] - b[1]) + 1e-6)); } return m; }
const base = { cx: 3, cxC: 1, cy: -83, larg: 33, alt: 30, dir: 0.3, olhoW: 0.225, olhoH: 0.14, olhoY: -0.1, narizY: 0.17, expr: 'bravo', topo: -100.5, queixo: -68.5 };
const curv = {}; [0.9, 1, 1.1, 1.2, 1.3].forEach(k => { const c = A.Cabeca(Object.assign({ forma: { zigoma: k } }, base)); curv[k] = zona(c, -91, -79); t('zigoma ' + k + ': sem pontas na região óssea (curvatura local <= 0,7) e sem quinas', curv[k] <= 0.7 && c.contorno.metricas().quinas === 0, [k, curv[k]]); });
console.log('curvatura máx. na região zigomática por intensidade:', JSON.stringify(Object.fromEntries(Object.entries(curv).map(([k, v]) => [k, +v.toFixed(2)]))));
const larg = k => { const c = A.Cabeca(Object.assign({ forma: { zigoma: k } }, base)); return c.ponto('zigomaD')[0] - c.ponto('zigomaE')[0]; };
t('zigoma maior => face mais larga no zigoma (monotônico)', larg(0.9) < larg(1) && larg(1) < larg(1.1) && larg(1.1) < larg(1.3));
t('zigoma é grampeado a [0,85;1,35]', Math.abs(larg(5) - larg(1.35)) < 1e-9 && Math.abs(larg(0) - larg(0.85)) < 1e-9);
const pm = k => { const c = A.Cabeca(Object.assign({ forma: { zigoma: k } }, base)); return c.ponto('malarD')[0] - 1; }; t('vizinhos absorvem a variação (malar acompanha o zigoma)', pm(1.25) > pm(1) + 1.5, [pm(1), pm(1.25)]);
// ---- Fase 4.2B: tronco, pescoço e ombros ----
const trP = par => A.Tronco({ par, oy: 0 }), tr0 = trP({}), trR = trP({ larguraOmbros: 52, larguraTorax: 60, volumePeitoral: 1.35, larguraCintura: 40, volumeAbdomen: 0.9, volumeTrapezio: 1.3 }), trE = trP({ larguraOmbros: 40, larguraTorax: 47, volumePeitoral: 0.6, larguraCintura: 36, volumeAbdomen: 0.6, larguraPelve: 33, volumeTrapezio: 0.7, comprimentoPescoco: 2.5 });
['pescocoD', 'trapezioD', 'acromioD', 'axilaD', 'costelaD', 'cinturaD', 'cristaIliacaD', 'quadrilD', 'barra', 'incisura'].forEach(n => t('tronco: marco ' + n, !!tr0.marcos[n]));
const wd = (T, n) => T.marcos[n + 'D'][0] - T.marcos[n + 'E'][0];
t('tronco padrão: perfil ombros > tórax > cintura < quadril/crista (cintura é o ponto mais estreito do flanco)', wd(tr0, 'costela') > wd(tr0, 'cintura') && wd(tr0, 'cristaIliaca') >= wd(tr0, 'cintura') && wd(tr0, 'acromio') > 40, [wd(tr0, 'acromio'), wd(tr0, 'costela'), wd(tr0, 'cintura'), wd(tr0, 'cristaIliaca')]);
t('parâmetros alteram a geometria: ombros', wd(trR, 'acromio') > wd(tr0, 'acromio') && wd(tr0, 'acromio') > wd(trE, 'acromio'));
t('parâmetros alteram a geometria: tórax', wd(trR, 'costela') > wd(tr0, 'costela') && wd(tr0, 'costela') > wd(trE, 'costela'));
t('parâmetros alteram a geometria: cintura', wd(tr0, 'cintura') > wd(trE, 'cintura') && Math.abs(wd(trR, 'cintura') - 40) < 1e-6);
t('parâmetros alteram a geometria: pelve', wd(tr0, 'cristaIliaca') > wd(trE, 'cristaIliaca'));
const razao = T => wd(T, 'costela') / wd(T, 'cintura'); t('robusto tem silhueta em V mais acentuada que o padrão (tórax/cintura)', razao(trR) > razao(tr0) && razao(tr0) > 1.1, [razao(trR), razao(tr0), razao(trE)]);
t('áreas: robusto > padrão > esguio', trR.camisa.area() > tr0.camisa.area() && tr0.camisa.area() > trE.camisa.area());
t('comprimentoPescoco desloca só a cabeça e estica o pescoço', tr0.dyCabeca === 0 && trE.dyCabeca === -2.5 && trE.pescoco.bbox()[1] < tr0.pescoco.bbox()[1] - 2);
t('volumePeitoral/Abdômen/Trapézio mudam alturas das massas', Math.max(...trR.massasCamisa.map(m => m.h || 0)) > Math.max(...trE.massasCamisa.map(m => m.h || 0)));
const mqc = tr0.camisa.metricas(); t('silhueta da camisa: sem quinas e curvatura limitada', mqc.quinas === 0 && mqc.curvaturaMax < 0.5, mqc);
[tr0, trR, trE].forEach((T, i) => { const J = JSON.stringify(T.massasCamisa.concat(T.massasPescoco)); t('massas finitas (' + i + ')', J.indexOf('null') < 0 && J.indexOf('NaN') < 0); });
// ombro: contorno começa exatamente no pescoço da camisa (continuidade) e cobre o topo do braço (sem "bola" aparente)
[[-1, -23, -68, 9], [1, 20, -70, 9.5], [-1, -26, -68, 9], [1, 23, -70, 9.5]].forEach(([sg, rx, ry, R], i) => { const o = tr0.ombro(sg, rx, ry, R), pD = sg < 0 ? tr0.marcos.pescocoE : tr0.marcos.pescocoD, pt = o.contorno.marco('pescoco');
  t('ombro ' + i + ': inicia sobre a linha do trapézio da camisa (continuidade da silhueta)', tr0.camisa.maisProximo(pt[0], pt[1]).d < 0.2 && Math.abs(pt[0]) < 14);
  t('ombro ' + i + ': cobre o topo e o lado externo do braço', o.contorno.contem(rx, ry - R - 0.3) && o.contorno.contem(rx + sg * (R * 0.7), ry - R * 0.62) && o.contorno.metricas().quinas <= 4); });
t('ombro mais largo (robusto) fica mais alto e largo que o esguio no acrômio', trR.marcos.acromioD[0] > trE.marcos.acromioD[0]);
// ---- Fase 4.2B.1: zonas de pincelada, ombro achatado, pescoço sem terminações abruptas ----
t('zonas da camisa: separam esterno, faixas e flancos', tr0.zonaCamisa(-8, -66) !== tr0.zonaCamisa(14, -66) && tr0.zonaCamisa(3 + 6, -66) !== tr0.zonaCamisa(3 + 6, -47) && tr0.zonaCamisa(3 + 6, -47) !== tr0.zonaCamisa(3 + 21, -47) && tr0.zonaCamisa(9, -66) === tr0.zonaCamisa(10, -65.5));
[[-1, -23, -67, 8.6], [1, 20, -68.5, 8.8]].forEach(([sg, rx, ry, R], i) => { const o = tr0.ombro(sg, rx, ry, R); t('ombro refinado ' + i + ': zona separa ombro e braço', o.zona(rx, ry) === 1 && o.zona(rx + sg * 4 * R, ry + 2 * R) === 2);
  const topo = o.contorno.marco('acromio'); t('ombro refinado ' + i + ': acrômio acima do círculo do braço (sem bola)', topo[1] < ry - R - 0.5);
  t('ombro refinado ' + i + ': linha do trapézio quase reta (queda < 3,5 unid. do pescoço ao acrômio)', Math.abs(topo[1] - o.contorno.marco('pescoco')[1]) < 3.5, [topo[1], o.contorno.marco('pescoco')[1]]); });
t('pescoço: cristas (SCM, clavícula) afinam até <= 30% da altura inicial', tr0.massasPescoco.filter(m => m.tipo === 'crista').every(m => m.h1 <= 0.3 * m.h0 + 1e-9) && tr0.massasPescoco.filter(m => m.tipo === 'crista').length >= 4);
t('gola não sobe acima da linha do ombro (sem bico)', tr0.gola.every(g => g.caixa[1] + 2 >= -79.3 - 0.5));
console.log(ok + ' ok / ' + falhas + ' falhas'); process.exit(falhas ? 1 : 0);
