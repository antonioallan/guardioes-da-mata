// Ferramenta de desenvolvimento (fase 4.2E.3): regressão e verificações de composição (ombro×barba, punho–palma, ordem de desenho, machado, mão livre, cabeça).
const { chromium } = require(process.env.PW || 'playwright-core'); const fs = require('fs'), cp = require('child_process');
(async () => {
  const head = cp.execSync('git show HEAD:src/anatomia.js', { cwd: __dirname + '/..' }).toString().replace(/^var Anatomia = /m, 'var AnatomiaHEAD = ').replace(/^if \(typeof module.*$/m, '');
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const p = await (await b.newContext()).newPage(); const erros = []; p.on('pageerror', e => erros.push(e.message)); await p.goto('about:blank');
  for (const f of ['prototipo/pintor_f321.js', 'prototipo/pintor_partes_f321.js', 'prototipo/lenhador_f321.js', 'src/pintor.js', 'src/pintor_partes.js', 'src/anatomia.js']) await p.addScriptTag({ content: fs.readFileSync(__dirname + '/../' + f, 'utf8') });
  await p.addScriptTag({ content: head });
  for (const f of ['prototipo/anatomia_f42b.js', 'prototipo/lenhador.js', 'prototipo/lenhador_cabeca.js', 'prototipo/lenhador_tronco_f42b.js', 'prototipo/lenhador_tronco.js', 'prototipo/lenhador_bracos.js', 'prototipo/lenhador_maos.js', 'prototipo/lenhador_maos_f42e.js', 'prototipo/lenhador_composicao_f42e1.js', 'prototipo/lenhador_composicao_f42e2.js', 'prototipo/lenhador_composicao_f42e3.js']) await p.addScriptTag({ content: fs.readFileSync(__dirname + '/../' + f, 'utf8') });
  const res = await p.evaluate(() => {
    const dados = cv => cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data, dif = (A, B) => { if (A.length !== B.length) return -1; let n = 0; for (let i = 0; i < A.length; i++) if (A[i] !== B[i]) n++; return n; }, out = {}, atual = Anatomia, q = { qualidade: 'padrao' };
    const casos = { original: () => lenhadorNovo(0), cabeca: () => lenhadorCabeca(0), tronco_f42b: () => lenhadorTronco42B(0, { corpo: CORPOS_TRONCO42B.robusto }), tronco_f42b1: () => lenhadorTronco(0, { corpo: CORPOS_TRONCO.padrao }), bracos_padrao: () => lenhadorBracos(0, { corpo: CORPOS_BRACOS.padrao }), maos_f42d: () => lenhadorMaos(0, { corpo: CORPOS_MAOS.padrao }), maos_f42e: () => lenhadorMaos42E(0, {}), maos_f42e_robusto: () => lenhadorMaos42E(0, { corpo: CORPOS_MAOS42E.robusto }), comp_f42e1: () => lenhadorComposicao42E2(0, {}) };
    for (const k in casos) { window.Anatomia = atual; const a = dados(Pintor.renderizar(casos[k](), q)); window.Anatomia = AnatomiaHEAD; const bb = dados(Pintor.renderizar(casos[k](), q)); out[k] = dif(a, bb); }
    window.Anatomia = atual;
    const sA = lenhadorComposicao42E2(0, {}), sN = lenhadorComposicao42E3(0, {}), PA = sA.partes, PN = sN.partes;
    const alpha = (s, cv) => { const d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data; return (x, y) => d[(Math.round((y + s.oy) * cv.escala) * cv.width + Math.round((x + s.ox) * cv.escala)) * 4 + 3]; };
    const cvN = Pintor.renderizar(sN, q), alN = alpha(sN, cvN);
    // ---- ombro × barba: onde só a barba existe (render apenas da barba), o render completo precisa mostrar a barba (nada pintado por cima)
    const soBarba = s => { s.partes = s.partes.filter(x => x.mat === 'cabelo' && (x.cor === '#8a5a2c' || x.cor === '#7a4a22')); return s; };
    const barbaTeste = (spec) => { const full = Pintor.renderizar(spec(), q), bb = Pintor.renderizar(soBarba(spec()), q), A = full.getContext('2d').getImageData(0, 0, full.width, full.height).data, B = bb.getContext('2d').getImageData(0, 0, bb.width, bb.height).data; let n = 0, ruim = 0; for (let i = 0; i < B.length; i += 4) { if (B[i + 3] > 250) { n++; const dd = Math.abs(A[i] - B[i]) + Math.abs(A[i + 1] - B[i + 1]) + Math.abs(A[i + 2] - B[i + 2]); if (dd > 90) ruim++; } } return +(100 * ruim / n).toFixed(2); };
    out.barba_coberta_pct_4_2E = barbaTeste(() => lenhadorMaos42E(0, {})); out.barba_coberta_pct_4_2E1 = barbaTeste(() => lenhadorComposicao42E3(0, {}));
    const iBarba = PN.findIndex(x => x.mat === 'cabelo' && x.cor === '#8a5a2c'), iOmbro = PN.findIndex(x => x.mat === 'tecido' && x.sub && x.regiao === 'braco-f'), iPescoco = PN.findIndex(x => x.mat === 'pele' && x.vol === 0.8 && x.pinta === false), iTronco = PN.findIndex(x => x.mat === 'tecido' && x.cor === '#d8453a'), iCabeca = PN.findIndex(x => x.mat === 'pele' && x.usaRelevo);
    out.ordem_ombro_atras_da_barba = (iTronco < iPescoco && iPescoco < iOmbro && iOmbro < iCabeca && iCabeca < iBarba) ? 0 : 1;
    // cabeça preservada: contorno e massas idênticos aos da 4.2E
    const hA = PA.find(x => x.mat === 'pele' && x.usaRelevo), hN = PN.find(x => x.mat === 'pele' && x.usaRelevo); out.cabeca_preservada = (JSON.stringify(hA.forma.contorno.v) === JSON.stringify(hN.forma.contorno.v) && JSON.stringify(hA.massas) === JSON.stringify(hN.massas)) ? 0 : 1;
    // pescoço–tronco e ombro–braço sem falhas na silhueta (amostras de alfa ao longo de caminhos que devem estar sólidos)
    const caminho = (pts) => { let falhas = 0; for (let i = 0; i + 1 < pts.length; i++) for (let t = 0; t <= 1.001; t += 0.1) if (alN(pts[i][0] + (pts[i + 1][0] - pts[i][0]) * t, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * t) < 240) falhas++; return falhas; };
    out.falhas_pescoco_tronco = caminho([[3, -76], [3, -66], [3, -56]]); out.falhas_ombro_braco = caminho([[24, -74], [22, -66], [19.5, -60], [21, -56], [22, -53]]);
    // punho–palma: do fim do antebraço ao centro da palma e pelos dedos
    out.falhas_antebraco_punho_palma = caminho([[18.5, -58], [22.5, -54.8], [26.7, -53], [30.5, -52.4], [33.5, -51.6]]);
    // ordem de desenho da mão da frente e da mão livre
    const ix = (P, f) => P.map((x, i) => [x, i]).filter(([x, i]) => f(x, i)).map(([, i]) => i), iCabo = PN.findIndex(x => x.mat === 'madeira' && x.sombraForca === 0.4);
    const palmaF = ix(PN, x => x.papel === 'palma' && x.regiao === 'braco-f'), atras = ix(PN, (x, i) => x.papel === 'dedos' && x.regiao === 'braco-f' && i < iCabo), frente = ix(PN, (x, i) => x.papel === 'dedos' && x.regiao === 'braco-f' && i > iCabo), pole = ix(PN, x => x.papel === 'polegar' && x.regiao === 'braco-f'), punhoM = ix(PN, x => x.papel === 'punho-manga' && x.regiao === 'braco-f'), pele = ix(PN, x => x.papel === 'braco-pele' && x.regiao === 'braco-f');
    out.ordem_mao_preensao = (pele.length === 1 && punhoM.length === 1 && palmaF.length === 1 && pele[0] < palmaF[0] && atras.length === 4 && Math.min(...atras) > palmaF[0] && Math.max(...atras) < iCabo && frente.length === 4 && Math.min(...frente) > iCabo && pole.length === 1 && pole[0] > Math.max(...frente)) ? 0 : 1;
    const palmaT = ix(PN, x => x.papel === 'palma' && x.regiao === 'braco-t'), dedosT = ix(PN, x => x.papel === 'dedos' && x.regiao === 'braco-t'); out.ordem_mao_livre = (palmaT.length === 1 && dedosT.length === 4 && Math.min(...dedosT) > palmaT[0]) ? 0 : 1;
    // machado inalterado
    const gma = P => JSON.stringify(P.filter(x => x.mat === 'madeira').map(x => [x.forma.guia, x.cor, x.vol])), gme = P => JSON.stringify(P.filter(x => x.mat === 'metal').map(x => [x.cor, x.vol])); out.machado_inalterado = (gma(PA) === gma(PN) && gme(PA) === gme(PN)) ? 0 : 1;
    // mão livre e regiões não envolvidas idênticas à 4.2E (pixels)
    const cvA = Pintor.renderizar(sA, q), reg = (cv, s, r) => cv.getContext('2d').getImageData(Math.round((r[0] + s.ox) * cv.escala), Math.round((r[1] + s.oy) * cv.escala), Math.round(r[2] * cv.escala), Math.round(r[3] * cv.escala)).data, dr = (r) => dif(reg(cvA, sA, r), reg(cvN, sN, r));
    // a reordenação muda a sequência do gerador de pinceladas (um único rng percorre as peças em ordem): fora da região editada só se espera diferença de textura fina, nunca de forma/cor
    // 4.2E.3: palma ATRÁS do cabo. O cabo atravessa a palma (sobreposição) e é desenhado depois dela; dedos e polegar vêm depois do cabo
    const iPalma = PN.findIndex(x => x.papel === 'palma' && x.regiao === 'braco-f'), iCaboF = PN.findIndex(x => x.mat === 'madeira' && x.sombraForca === 0.4), iPolegar = PN.findIndex(x => x.papel === 'polegar' && x.regiao === 'braco-f'), dedosFr = PN.map((x, i) => [x, i]).filter(([x, i]) => x.papel === 'dedos' && x.regiao === 'braco-f' && i > iCaboF).map(([, i]) => i);
    out.ordem_palma_cabo_dedos = (iPalma >= 0 && iPalma < iCaboF && iPolegar > iCaboF && dedosFr.length >= 4 && Math.min(...dedosFr) > iCaboF) ? 0 : 1;
    const soPartes = f => { const s = lenhadorComposicao42E3(0, {}); s.partes = s.partes.filter(f); return Pintor.renderizar(s, q); }, aP = soPartes(x => x.papel === 'palma' && x.regiao === 'braco-f'), aC = soPartes(x => x.mat === 'madeira' && x.sombraForca === 0.4), dP = aP.getContext('2d').getImageData(0, 0, aP.width, aP.height).data, dC = aC.getContext('2d').getImageData(0, 0, aC.width, aC.height).data; let nP = 0, nPC = 0; for (let i = 3; i < dP.length; i += 4) if (dP[i] > 128) { nP++; if (dC[i] > 128) nPC++; }
    out.palma_coberta_pelo_cabo_pct = +(100 * nPC / nP).toFixed(1); out.palma_coberta_ok = (nPC / nP > 0.12 && nPC / nP < 0.7) ? 0 : 1;
    const drt = (r) => { const A = reg(cvA, sA, r), B = reg(cvN, sN, r); let na = 0, soma = 0, tot = 0; for (let i = 0; i < A.length; i += 4) { tot++; if (Math.abs(A[i + 3] - B[i + 3]) > 40) na++; soma += (Math.abs(A[i] - B[i]) + Math.abs(A[i + 1] - B[i + 1]) + Math.abs(A[i + 2] - B[i + 2])) / 3; } return { silhueta_pct: +(100 * na / tot).toFixed(2), cor_media: +(soma / tot).toFixed(2) }; };
    out.reg_mao_livre = drt([-46, -52, 22, 26]); out.reg_pernas = drt([-26, -42, 52, 46]); out.reg_cabeca = drt([-24, -118, 20, 50]); out.reg_machado = drt([34, -124, 44, 60]);
    // buracos (alfa) ao longo da mão livre
    out.falhas_mao_livre = (() => { let f = 0; [[-33, -42.5], [-33, -33]].forEach((a, i, arr) => { if (i === 0) for (let t = 0; t <= 1.001; t += 0.1) if (alN(a[0], a[1] + (arr[1][1] - a[1]) * t) < 240) f++; }); return f; })();
    out.original_x_motor_antigo = dif(dados(PintorF321.renderizar(lenhadorF321(0), q)), dados(Pintor.renderizar(lenhadorNovo(0), q)));
    return out;
  });
  console.log(JSON.stringify(res)); console.log(erros.join('|') || 'sem erros'); await b.close();
  const ign = { palma_coberta_pelo_cabo_pct: 1, barba_coberta_pct_4_2E: 1, barba_coberta_pct_4_2E1: 1, reg_mao_livre: 1, reg_pernas: 1, reg_cabeca: 1, reg_machado: 1 }; let bad = Object.entries(res).some(([k, v]) => !ign[k] && v !== 0) || res.barba_coberta_pct_4_2E1 > 3 || ['reg_mao_livre', 'reg_pernas', 'reg_cabeca', 'reg_machado'].some(k => res[k].silhueta_pct > 0.5 || res[k].cor_media > 8); process.exit(bad ? 1 : 0);
})();
