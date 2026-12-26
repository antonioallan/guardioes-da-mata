// Ferramenta de desenvolvimento (fase 4.5B): regressão da cabeça/pescoço anatômicos da Iara — arquivos aprovados intactos, reconstrucao:false = iaraNova (0 px),
// feições/cabelo/flores preservados (geometria), nada muda fora de cabeça e pescoço, contorno e marcos válidos, pescoço contínuo, Lenhador intacto.
const { chromium } = require(process.env.PW || 'playwright-core'); const fs = require('fs'), cp = require('child_process'); const cwd = __dirname + '/..';
(async () => {
  const intactos = ['prototipo/iara.js', 'prototipo/iara_f32.js', 'prototipo/lenhador.js', 'prototipo/lenhador_cabeca.js', 'prototipo/lenhador_tronco.js', 'prototipo/lenhador_tronco_f42b.js', 'prototipo/lenhador_bracos.js', 'prototipo/lenhador_maos.js', 'prototipo/lenhador_maos_f42e.js', 'prototipo/lenhador_composicao_f42e1.js', 'prototipo/lenhador_composicao_f42e2.js', 'prototipo/lenhador_composicao_f42e3.js', 'prototipo/lenhador_pernas.js', 'prototipo/lenhador_pernas_f42f1.js', 'prototipo/lenhador_integrado_f43.js', 'prototipo/lenhador_botas_f44.js', 'prototipo/lenhador_botas_f44f1.js', 'src/anatomia.js', 'src/pintor.js', 'src/pintor_partes.js'];
  const arquivos = {}; intactos.forEach(f => { try { cp.execSync('git diff --quiet HEAD -- ' + f, { cwd }); arquivos[f] = 0; } catch (e) { arquivos[f] = 1; } });
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] }); const p = await (await b.newContext()).newPage(); const erros = []; p.on('pageerror', e => erros.push(e.message)); await p.goto('about:blank');
  for (const f of ['src/pintor.js', 'src/pintor_partes.js', 'src/anatomia.js', 'prototipo/lenhador.js', 'prototipo/lenhador_cabeca.js', 'prototipo/lenhador_tronco.js', 'prototipo/lenhador_bracos.js', 'prototipo/lenhador_maos.js', 'prototipo/lenhador_maos_f42e.js', 'prototipo/lenhador_composicao_f42e1.js', 'prototipo/lenhador_composicao_f42e2.js', 'prototipo/lenhador_composicao_f42e3.js', 'prototipo/lenhador_pernas.js', 'prototipo/lenhador_pernas_f42f1.js', 'prototipo/lenhador_integrado_f43.js', 'prototipo/lenhador_botas_f44.js', 'prototipo/lenhador_botas_f44f1.js', 'prototipo/iara.js', 'prototipo/iara_cabeca_f45b.js']) await p.addScriptTag({ content: fs.readFileSync(cwd + '/' + f, 'utf8') });
  const res = await p.evaluate(() => {
    const dados = cv => cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data, dif = (A, B) => { if (A.length !== B.length) return -1; let n = 0; for (let i = 0; i < A.length; i++) if (A[i] !== B[i]) n++; return n; }, alfaDif = (A, B) => { if (A.length !== B.length) return -1; let n = 0; for (let i = 3; i < A.length; i += 4) if (A[i] !== B[i]) n++; return n; }, out = {}, q = { qualidade: 'padrao' }, qa = { qualidade: 'alta' };
    const sA = iaraNova(0), sN = iaraCabeca45B(0, {}), I = sN.cabeca45B.indices, cvA = Pintor.renderizar(sA, qa), cvN = Pintor.renderizar(sN, qa);
    // 1. desativada = original
    out.reconstrucao_false_igual_original = [q, qa, { qualidade: 'desempenho' }].map(qq => dif(dados(Pintor.renderizar(iaraNova(0), qq)), dados(Pintor.renderizar(iaraCabeca45B(0, { reconstrucao: false }), qq)))).reduce((a, v) => a + v, 0) + [0.3, 0.7].map(fs => dif(dados(Pintor.renderizar(iaraNova(fs), q)), dados(Pintor.renderizar(iaraCabeca45B(fs, { reconstrucao: false }), q)))).reduce((a, v) => a + v, 0);
    // 2. peças: o que mudou é só o que devia (14 de relevo + pescoço + colo fundidos + base da cabeça); o resto é idêntico (mat, cor, vol, geometria)
    const sub = new Set([I.pesc, I.colo]); for (let k = I.alt0; k <= I.cab + I.feicoesAntigas; k++) sub.add(k);
    const g = x => JSON.stringify([x.mat, x.cor, x.vol, x.sombraForca, x.fluxo, x.fluxoF && x.fluxoF.toString(), x.forma.caixa, x.forma.guia]);
    out.pecas = { antes: sA.partes.length, depois: sN.partes.length, substituidas: sub.size, relevo_rosto_antigo_trocado_por_inertes: I.alturaAntiga };
    out.mesma_contagem = sA.partes.length === sN.partes.length && I.feicoesAntigas === I.feicoesNovas ? 0 : 1;
    out.restante_identico = sA.partes.every((x, i) => sub.has(i) || g(x) === g(sN.partes[i])) ? 0 : 1; out.restante_n = sA.partes.length - sub.size;
    // 3. feições (olhos, cílios, sobrancelhas, boca, nariz): geometria idêntica ao Rosto original
    const iCn = sN.partes.findIndex(x => x.papel === 'iara-cabeca'), fA = sA.partes.slice(I.cab + 1, I.cab + 1 + I.feicoesAntigas), fN = sN.partes.slice(iCn + 1, iCn + 1 + I.feicoesNovas);
    out.feicoes_geometria_igual = fA.length === fN.length && fA.every((x, i) => x.mat === fN[i].mat && JSON.stringify(x.forma.caixa) === JSON.stringify(fN[i].forma.caixa) && JSON.stringify(x.forma.guia) === JSON.stringify(fN[i].forma.guia) && x.cor === fN[i].cor) ? 0 : 1;
    const so = (s, i0, i1) => { const t = Object.assign({}, s); t.partes = s.partes.slice(i0, i1); t.decalques = undefined; return t; }, iC = sN.partes.findIndex(x => x.papel === 'iara-cabeca');
    out.feicoes_alfa_dif_px = alfaDif(dados(Pintor.renderizar(so(sA, I.cab + 1, I.cab + 1 + I.feicoesAntigas), qa)), dados(Pintor.renderizar(so(sN, iC + 1, iC + 1 + I.feicoesNovas), qa)));
    // 4. silhueta total e fora da cabeça/pescoço
    const reg = (cv, s, r) => cv.getContext('2d').getImageData(Math.round((r[0] + s.ox) * cv.escala), Math.round((r[1] + s.oy) * cv.escala), Math.round(r[2] * cv.escala), Math.round(r[3] * cv.escala)).data;
    const drt = r => { const A = reg(cvA, sA, r), B = reg(cvN, sN, r); let n = 0, soma = 0, nv = 0; for (let i = 0; i < A.length; i += 4) { if (A[i + 3] !== B[i + 3]) n++; if (A[i + 3] > 200 && B[i + 3] > 200) { nv++; soma += (Math.abs(A[i] - B[i]) + Math.abs(A[i + 1] - B[i + 1]) + Math.abs(A[i + 2] - B[i + 2])) / 3; } } return { alfa_diff_px: n, cor_media: +(soma / Math.max(1, nv)).toFixed(2) }; };
    out.silhueta_total_alfa_dif = alfaDif(dados(cvA), dados(cvN)); out.silhueta_total_alfa_dif_padrao = alfaDif(dados(Pintor.renderizar(iaraNova(0), q)), dados(Pintor.renderizar(iaraCabeca45B(0, {}), q)));
    out.reg_cauda = drt([20, -70, 36, 56]); out.reg_base_rocha_agua = drt([-48, -8, 100, 34]); out.reg_cristais_esq = drt([-48, -48, 14, 46]); out.reg_cristais_dir = drt([34, -48, 14, 46]); out.reg_maos_perola = drt([-14, -36, 28, 20]); out.reg_cabelo_esq = drt([-28, -64, 10, 36]); out.reg_cabelo_dir = drt([18, -64, 10, 36]); out.reg_flores = drt([-20, -84, 40, 11]); out.reg_tunica = drt([-12, -42, 24, 14]);
    out.reg_cabeca_ALTERADA = drt([-14, -73, 28, 28]); out.reg_pescoco_ALTERADA = drt([-8, -52, 16, 12]);
    // 5. contorno e marcos
    const c = sN.cabeca45B, m = c.contorno.metricas(), bb = c.contorno.bbox(), MK = c.marcos;
    out.contorno = { quinas: m.quinas, inflexoes: m.inflexoes, curvaturaMax: +m.curvaturaMax.toFixed(3), bbox: bb.map(v => +v.toFixed(2)) };
    out.contorno_ok = (m.quinas === 0 && m.curvaturaMax < 0.6 && Math.abs(bb[1] - (-73)) < 0.05 && Math.abs(bb[3] - (-45.5)) < 0.05 && bb[2] > 11 && bb[2] < 14) ? 0 : 1;
    out.marcos_dentro = [MK.olhoE, MK.olhoD, MK.boca, [MK.nariz.x, MK.nariz.ponta]].every(pt => c.contorno.contem(pt[0], pt[1])) ? 0 : 1;
    // marcos das feições iguais à fórmula original do Rosto (olho: cx±larg*0.46/2, cy+alt*olhoY; boca: cy+alt*0.36)
    out.marcos_iguais_rosto_original = (Math.abs(MK.olhoE[0] + 23 * 0.46 / 2) < 1e-6 && Math.abs(MK.olhoD[0] - 23 * 0.46 / 2) < 1e-6 && Math.abs(MK.olhoE[1] - -59.5) < 1e-6 && Math.abs(MK.boca[1] - (-59.5 + 27 * 0.36)) < 1e-6 && Math.abs(MK.comissuraD[0] - MK.comissuraE[0] - 23 * 0.3) < 1e-6) ? 0 : 1;
    // 6. pescoço contínuo: sem buracos na faixa queixo→decote (alfa opaco), em 3 qualidades
    const furos = qq => { const cv = Pintor.renderizar(sN, qq), s = cv.escala, d = dados(cv), W = cv.width; let n = 0; for (let yy = -50; yy <= -43; yy += 0.5) for (let xx = -3.5; xx <= 3.5; xx += 0.5) { const px = Math.round((xx + sN.ox) * s), py = Math.round((yy + sN.oy) * s); if (d[(py * W + px) * 4 + 3] < 250) n++; } return n; };
    out.pescoco_furos = furos(q) + furos(qa) + furos({ qualidade: 'desempenho' });
    // 7. o relevo não gera picos/anéis: altura máxima das massas ≤ 2.5 (suave) e nenhum raio < 0,5
    out.massas_suaves = c.massas.every(mm => (mm.h === undefined || Math.abs(mm.h) <= 2.5) && (mm.h0 === undefined || (Math.abs(mm.h0) <= 2.5 && Math.abs(mm.h1) <= 2.5))) ? 0 : 1;
    // 8. Lenhador intacto e sem estado compartilhado
    const L0 = dados(Pintor.renderizar(lenhadorBotas44F1(0, { corpo: CORPOS_PERNAS42F.padrao }), q)); iaraCabeca45B(0, {}); const L1 = dados(Pintor.renderizar(lenhadorBotas44F1(0, { corpo: CORPOS_PERNAS42F.padrao }), q)); out.lenhador_igual_apos_iara = dif(L0, L1);
    // 9. animação (fase): a reconstrução funciona em outras fases do ciclo e o spec mantém as dimensões
    out.fases_ok = [0.25, 0.5, 0.75].every(fs => { const s = iaraCabeca45B(fs, {}), o = iaraNova(fs); return s.w === o.w && s.h === o.h && s.ox === o.ox && s.oy === o.oy && s.partes.length === sN.partes.length; }) ? 0 : 1;
    return out;
  });
  console.log(JSON.stringify({ arquivos_alterados_vs_HEAD: arquivos, ...res }, null, 1)); console.log(erros.join('|') || 'sem erros'); await b.close();
  let bad = false; Object.values(arquivos).forEach(v => { if (v) bad = true; }); ['reconstrucao_false_igual_original', 'mesma_contagem', 'restante_identico', 'feicoes_geometria_igual', 'feicoes_alfa_dif_px', 'contorno_ok', 'marcos_dentro', 'marcos_iguais_rosto_original', 'pescoco_furos', 'massas_suaves', 'lenhador_igual_apos_iara', 'fases_ok'].forEach(k => { if (res[k] !== 0) bad = true; });
  if (res.silhueta_total_alfa_dif > 40) bad = true;
  ['reg_cauda', 'reg_base_rocha_agua', 'reg_cristais_esq', 'reg_cristais_dir', 'reg_maos_perola', 'reg_tunica'].forEach(k => { if (res[k].alfa_diff_px !== 0 || res[k].cor_media > 3) bad = true; });
  ['reg_cabelo_esq', 'reg_cabelo_dir', 'reg_flores'].forEach(k => { if (res[k].cor_media > 6) bad = true; });
  console.log(bad ? 'REGRESSÃO: falhas' : 'regressão ok'); process.exit(bad ? 1 : 0);
})();
