// Ferramenta de desenvolvimento (fase 4.2F): regressão das pernas anatômicas — protótipos anteriores (HEAD x atual), regiões fora das pernas (4.2E.3 x 4.2F), pés/botas, pose, ordem de desenho, silhuetas e integração pelve–coxa–joelho–tornozelo–bota.
const { chromium } = require(process.env.PW || 'playwright-core'); const fs = require('fs'), cp = require('child_process');
(async () => {
  const head = cp.execSync('git show HEAD:src/anatomia.js', { cwd: __dirname + '/..' }).toString().replace(/^var Anatomia = /m, 'var AnatomiaHEAD = ').replace(/^if \(typeof module.*$/m, '');
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const p = await (await b.newContext()).newPage(); const erros = []; p.on('pageerror', e => erros.push(e.message)); await p.goto('about:blank');
  for (const f of ['prototipo/pintor_f321.js', 'prototipo/pintor_partes_f321.js', 'prototipo/lenhador_f321.js', 'src/pintor.js', 'src/pintor_partes.js', 'src/anatomia.js']) await p.addScriptTag({ content: fs.readFileSync(__dirname + '/../' + f, 'utf8') });
  await p.addScriptTag({ content: head });
  for (const f of ['prototipo/anatomia_f42b.js', 'prototipo/lenhador.js', 'prototipo/lenhador_cabeca.js', 'prototipo/lenhador_tronco_f42b.js', 'prototipo/lenhador_tronco.js', 'prototipo/lenhador_bracos.js', 'prototipo/lenhador_maos.js', 'prototipo/lenhador_maos_f42e.js', 'prototipo/lenhador_composicao_f42e1.js', 'prototipo/lenhador_composicao_f42e2.js', 'prototipo/lenhador_composicao_f42e3.js', 'prototipo/lenhador_pernas.js']) await p.addScriptTag({ content: fs.readFileSync(__dirname + '/../' + f, 'utf8') });
  const res = await p.evaluate(() => {
    const dados = cv => cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data, dif = (A, B) => { if (A.length !== B.length) return -1; let n = 0; for (let i = 0; i < A.length; i++) if (A[i] !== B[i]) n++; return n; }, out = {}, atual = Anatomia, q = { qualidade: 'padrao' };
    // 1) protótipos anteriores: HEAD x atual (src/anatomia.js só ganhou Pelve/Perna)
    const casos = { original: () => lenhadorNovo(0), cabeca: () => lenhadorCabeca(0), tronco_f42b: () => lenhadorTronco42B(0, { corpo: CORPOS_TRONCO42B.robusto }), tronco_f42b1: () => lenhadorTronco(0, { corpo: CORPOS_TRONCO.padrao }), bracos_padrao: () => lenhadorBracos(0, { corpo: CORPOS_BRACOS.padrao }), maos_f42d: () => lenhadorMaos(0, { corpo: CORPOS_MAOS.padrao }), maos_f42e: () => lenhadorMaos42E(0, {}), comp_f42e1: () => lenhadorComposicao42E2(0, {}), comp_f42e3: () => lenhadorComposicao42E3(0, {}) };
    for (const k in casos) { window.Anatomia = atual; const a = dados(Pintor.renderizar(casos[k](), q)); window.Anatomia = AnatomiaHEAD; const bb = dados(Pintor.renderizar(casos[k](), q)); out[k] = dif(a, bb); }
    window.Anatomia = atual;
    const sA = lenhadorComposicao42E3(0, {}), sN = lenhadorPernas42F(0, {}), PA = sA.partes, PN = sN.partes, cvA = Pintor.renderizar(sA, q), cvN = Pintor.renderizar(sN, q);
    const alpha = (s, cv) => { const d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data; return (x, y) => d[(Math.round((y + s.oy) * cv.escala) * cv.width + Math.round((x + s.ox) * cv.escala)) * 4 + 3]; }, alN = alpha(sN, cvN), alA = alpha(sA, cvA);
    out.pecas_antes_depois = [PA.length, PN.length];
    // 2) regiões fora das pernas: silhueta e cor (a ordem do gerador de pinceladas pode mudar a textura fina, nunca a forma)
    const reg = (cv, s, r) => cv.getContext('2d').getImageData(Math.round((r[0] + s.ox) * cv.escala), Math.round((r[1] + s.oy) * cv.escala), Math.round(r[2] * cv.escala), Math.round(r[3] * cv.escala)).data;
    const drt = (r) => { const A = reg(cvA, sA, r), B = reg(cvN, sN, r); let na = 0, soma = 0, tot = 0, nv = 0; for (let i = 0; i < A.length; i += 4) { tot++; if (Math.abs(A[i + 3] - B[i + 3]) > 40) na++; if (A[i + 3] > 200 && B[i + 3] > 200) { nv++; soma += (Math.abs(A[i] - B[i]) + Math.abs(A[i + 1] - B[i + 1]) + Math.abs(A[i + 2] - B[i + 2])) / 3; } } return { silhueta_pct: +(100 * na / tot).toFixed(3), cor_media: +(soma / Math.max(1, nv)).toFixed(2) }; };
    out.reg_cabeca = drt([-24, -118, 40, 50]); out.reg_tronco_ombros = drt([-30, -82, 60, 44]); out.reg_braco_mao_machado = drt([8, -80, 60, 40]); out.reg_machado = drt([34, -124, 44, 60]); out.reg_mao_livre = drt([-46, -52, 22, 26]);
    out.reg_pernas = drt([-26, -32, 56, 36]);
    // 3) cabeça preservada, machado inalterado, ordem ombro/barba
    const hA = PA.find(x => x.mat === 'pele' && x.usaRelevo), hN = PN.find(x => x.mat === 'pele' && x.usaRelevo); out.cabeca_preservada = (JSON.stringify(hA.forma.contorno.v) === JSON.stringify(hN.forma.contorno.v) && JSON.stringify(hA.massas) === JSON.stringify(hN.massas)) ? 0 : 1;
    const gma = P => JSON.stringify(P.filter(x => x.mat === 'madeira').map(x => [x.forma.guia, x.cor, x.vol])), gme = P => JSON.stringify(P.filter(x => x.mat === 'metal').map(x => [x.cor, x.vol])); out.machado_inalterado = (gma(PA) === gma(PN) && gme(PA) === gme(PN)) ? 0 : 1;
    const soBarba = s => { s.partes = s.partes.filter(x => x.mat === 'cabelo' && (x.cor === '#8a5a2c' || x.cor === '#7a4a22')); return s; };
    out.barba_coberta_pct = (() => { const full = Pintor.renderizar(lenhadorPernas42F(0, {}), q), bb = Pintor.renderizar(soBarba(lenhadorPernas42F(0, {})), q), A = full.getContext('2d').getImageData(0, 0, full.width, full.height).data, B = bb.getContext('2d').getImageData(0, 0, bb.width, bb.height).data; let tot = 0, cob = 0; for (let i = 0; i < B.length; i += 4) if (B[i + 3] > 200) { tot++; if (Math.abs(A[i] - B[i]) + Math.abs(A[i + 1] - B[i + 1]) + Math.abs(A[i + 2] - B[i + 2]) > 140) cob++; } return +(100 * cob / tot).toFixed(2); })();
    const iBarba = PN.findIndex(x => x.mat === 'cabelo' && x.cor === '#8a5a2c'), iOmbro = PN.findIndex(x => x.mat === 'tecido' && x.sub && x.regiao === 'braco-f'), iCabeca = PN.findIndex(x => x.mat === 'pele' && x.usaRelevo); out.ordem_ombro_atras_da_barba = (iOmbro < iCabeca && iCabeca < iBarba) ? 0 : 1;
    // 4) pés/botas: as peças de couro têm as mesmas formas (silhueta idêntica quando renderizadas sozinhas, na mesma posição)
    const soCouro = (f) => { const s = f(0, {}); s.partes = s.partes.filter(x => x.mat === 'couro' && x.cor !== '#4a2e1c'); return s; }; const cA = Pintor.renderizar(soCouro(lenhadorComposicao42E3), q), cN = Pintor.renderizar(soCouro(lenhadorPernas42F), q), dA = dados(cA), dN = dados(cN); let nd = 0, tc = 0; for (let i = 3; i < dA.length; i += 4) { if (dA[i] > 40 || dN[i] > 40) tc++; if (Math.abs(dA[i] - dN[i]) > 40) nd++; } out.botas_silhueta_dif_pct = +(100 * nd / tc).toFixed(3); out.botas_pecas = PN.filter(x => x.mat === 'couro' && x.cor !== '#4a2e1c').length === PA.filter(x => x.mat === 'couro' && x.cor !== '#4a2e1c').length ? 0 : 1;
    // 5) ordem de desenho: pernas antes do tronco e do cinto; botas depois da calça do mesmo lado; calça E < bota E < calça D < bota D
    const iCalca = PN.map((x, i) => [x, i]).filter(([x]) => x.papel === 'calca').map(([, i]) => i), iTr = PN.findIndex(x => x.mat === 'tecido' && x.cor === '#d8453a'), iCinto = PN.findIndex(x => x.mat === 'couro' && x.cor === '#4a2e1c'), iBotaE = PN.findIndex(x => x.mat === 'couro' && x.cor === '#5a3a26'), iBotaD = PN.findIndex(x => x.mat === 'couro' && x.cor === '#684430');
    out.ordem_pernas = (iCalca.length === 2 && iCalca[0] < iBotaE && iBotaE < iCalca[1] && iCalca[1] < iBotaD && iCalca[1] < iTr && iBotaD < iTr && iTr < iCinto) ? 0 : 1;
    // 6) pose: o eixo de cada perna e os pontos das juntas originais continuam dentro da silhueta, sem buracos entre a virilha e a bota
    const caminho = (pts, al) => { let f = 0; for (let i = 0; i + 1 < pts.length; i++) for (let t = 0; t <= 1.001; t += 0.1) if (al(pts[i][0] + (pts[i + 1][0] - pts[i][0]) * t, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * t) < 240) f++; return f; };
    out.falhas_eixo_perna_E = caminho([[-9.5, -29], [-10, -24], [-11, -16]], alN); out.falhas_eixo_perna_D = caminho([[11.5, -29], [12, -24], [11, -16]], alN);
    out.falhas_arco_virilha = caminho([[-1.8, -33], [0.8, -33], [3.4, -33], [0.8, -30.6]], alN);
    out.juntas_originais_dentro = [[-10, -24], [12, -24], [-10, -17], [12, -17]].every(([x, y]) => alN(x, y) > 240) ? 0 : 1;
    // 7) silhueta da perna: largura da calça em y=-26 (coxa/joelho), -20 (panturrilha) e -16 (cano) — a 4.2F deve manter a mesma ordem de grandeza da 4.2E.3 (±3,5) e o tornozelo ficar dentro do cano (+1,6)
    const larguraEm = (al, x0, x1, y) => { let a = null, bq = null; for (let x = x0; x <= x1; x += 0.25) if (al(x, y) > 200) { if (a === null) a = x; bq = x; } return a === null ? 0 : bq - a; };
    const lA = [-26, -20, -16].map(y => larguraEm(alA, -22, -2, y)), lN = [-26, -20, -16].map(y => larguraEm(alN, -22, -2, y)); out.largura_perna_E_antes_depois = [lA, lN].map(a => a.map(v => +v.toFixed(1))); out.largura_perna_ok = lN.every((v, i) => Math.abs(v - lA[i]) <= 3.5) ? 0 : 1;
    const cano = (() => { const s = lenhadorPernas42F(0, {}); s.partes = s.partes.filter(x => x.papel === 'calca'); const cv = Pintor.renderizar(s, q), al = alpha(s, cv); return larguraEm(al, -22, -2, -16.2); })(); out.largura_calca_no_cano_E = +cano.toFixed(1); out.calca_no_cano_ok = cano <= 12.4 ? 0 : 1;
    // 8) desempenho e peças: ver ferramentas/comparar-fase42f.js (modo perf)
    return out;
  });
  console.log(JSON.stringify(res, null, 1)); console.log(erros.join('|') || 'sem erros'); await b.close();
  const ign = { pecas_antes_depois: 1, reg_cabeca: 1, reg_tronco_ombros: 1, reg_braco_mao_machado: 1, reg_machado: 1, reg_mao_livre: 1, reg_pernas: 1, largura_perna_E_antes_depois: 1, largura_calca_no_cano_E: 1, barba_coberta_pct: 1, botas_silhueta_dif_pct: 1 };
  let bad = Object.entries(res).some(([k, v]) => !ign[k] && v !== 0); ['reg_cabeca', 'reg_tronco_ombros', 'reg_braco_mao_machado', 'reg_machado', 'reg_mao_livre'].forEach(k => { if (res[k].silhueta_pct > 0.05 || res[k].cor_media > 6) bad = true; }); if (res.barba_coberta_pct > 1 || res.botas_silhueta_dif_pct > 1.5 || res.pecas_antes_depois[0] !== res.pecas_antes_depois[1]) bad = true;
  console.log(bad ? 'REGRESSÃO: falhas' : 'regressão ok'); process.exit(bad ? 1 : 0);
})();
