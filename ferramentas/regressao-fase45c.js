// Ferramenta de desenvolvimento (fase 4.5C, gate do cabelo): gate 'original' e experimento:false = 4.5B (0 px); regenerar os grupos com as raízes originais = 4.5B (0 px);
// A/B/C mudam só mechas (mesmo número, mesmas cores/brilhos); cabeça, pescoço, flores, túnica, braços, mãos, cauda, base e Lenhador inalterados; volume do cabelo preservado.
const { chromium } = require(process.env.PW || 'playwright-core'); const fs = require('fs'), cp = require('child_process'); const cwd = __dirname + '/..';
(async () => {
  const intactos = ['prototipo/iara.js', 'prototipo/iara_cabeca_f45b.js', 'prototipo/lenhador.js', 'prototipo/lenhador_botas_f44f1.js', 'src/anatomia.js', 'src/pintor.js', 'src/pintor_partes.js'];
  const arquivos = {}; intactos.forEach(f => { try { cp.execSync('git diff --quiet HEAD -- ' + f, { cwd }); arquivos[f] = 0; } catch (e) { arquivos[f] = 1; } });
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] }); const p = await (await b.newContext()).newPage(); const erros = []; p.on('pageerror', e => erros.push(e.message)); await p.goto('about:blank');
  for (const f of ['src/pintor.js', 'src/pintor_partes.js', 'src/anatomia.js', 'prototipo/lenhador.js', 'prototipo/lenhador_cabeca.js', 'prototipo/lenhador_tronco.js', 'prototipo/lenhador_bracos.js', 'prototipo/lenhador_maos.js', 'prototipo/lenhador_maos_f42e.js', 'prototipo/lenhador_composicao_f42e1.js', 'prototipo/lenhador_composicao_f42e2.js', 'prototipo/lenhador_composicao_f42e3.js', 'prototipo/lenhador_pernas.js', 'prototipo/lenhador_pernas_f42f1.js', 'prototipo/lenhador_integrado_f43.js', 'prototipo/lenhador_botas_f44.js', 'prototipo/lenhador_botas_f44f1.js', 'prototipo/iara.js', 'prototipo/iara_cabeca_f45b.js', 'prototipo/iara_cabelo_gate_f45c.js']) await p.addScriptTag({ content: fs.readFileSync(cwd + '/' + f, 'utf8') });
  const res = await p.evaluate(() => {
    const dados = cv => cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data, dif = (A, B) => { if (A.length !== B.length) return -1; let n = 0; for (let i = 0; i < A.length; i++) if (A[i] !== B[i]) n++; return n; }, out = {}, q = { qualidade: 'padrao' }, qa = { qualidade: 'alta' };
    const base = () => iaraCabeca45B(0, {});
    out.original_igual_4_5B = [q, qa, { qualidade: 'desempenho' }].map(qq => dif(dados(Pintor.renderizar(base(), qq)), dados(Pintor.renderizar(iaraCabeloGate45C(0, { gate: 'original' }), qq)))).reduce((a, v) => a + v, 0) + [0.3, 0.6].map(fs => dif(dados(Pintor.renderizar(iaraCabeca45B(fs, {}), q)), dados(Pintor.renderizar(iaraCabeloGate45C(fs, { experimento: false }), q)))).reduce((a, v) => a + v, 0);
    // regenerar com as raízes originais (identidade): atesta que o gerador do envelope reproduz iara.js
    const ajId = { ID: GATE_F45C.original }; out.regeneracao_identica = dif(dados(Pintor.renderizar(base(), q)), dados(Pintor.renderizar(iaraCabeloGate45C(0, { gate: 'ID', ajustes: ajId }), q)));
    const cvB = Pintor.renderizar(base(), qa), sB = base(), reg = (cv, s, r) => cv.getContext('2d').getImageData(Math.round((r[0] + s.ox) * cv.escala), Math.round((r[1] + s.oy) * cv.escala), Math.round(r[2] * cv.escala), Math.round(r[3] * cv.escala)).data;
    const g = x => JSON.stringify([x.mat, x.cor, x.vol, x.forma.caixa, x.forma.guia]);
    ['A', 'B', 'C'].forEach(G => {
      const s = iaraCabeloGate45C(0, { gate: G }), cv = Pintor.renderizar(s, qa), I = s.gate45C; let n = 0;
      out['pecas_' + G] = s.partes.length === sB.partes.length ? 0 : 1;
      // só mechas mudam: o multiconjunto das peças que NÃO são mechas das três grupos é idêntico (mat/cor/geometria)
      const ehMecha = (x, i, arr) => (i >= I.iA && i < I.iA + I.nA) || (i >= I.iL && i < I.iL + I.nL);
      const ids = (arr, ref) => arr.filter((x, i) => !ehMecha(x, i)).map(g).sort();
      const sGate = s.partes.filter(x => !(x.mat === 'cabelo' && x.cor !== '#2c2050' && x.cor !== '#10265e' && x.cor !== '#264aa0')), sRef = sB.partes.filter(x => !(x.mat === 'cabelo' && x.cor !== '#2c2050' && x.cor !== '#10265e' && x.cor !== '#264aa0'));
      out['naomechas_iguais_' + G] = JSON.stringify(sGate.map(g).sort()) === JSON.stringify(sRef.map(g).sort()) ? 0 : 1;
      out['mechas_mesma_cor_' + G] = JSON.stringify(s.partes.filter(x => x.mat === 'cabelo').map(x => x.cor).sort()) === JSON.stringify(sB.partes.filter(x => x.mat === 'cabelo').map(x => x.cor).sort()) ? 0 : 1;
      const dr = r => { const A = reg(cvB, sB, r), Bq = reg(cv, s, r); let nn = 0, soma = 0, nv = 0; for (let i = 0; i < A.length; i += 4) { if (A[i + 3] !== Bq[i + 3]) nn++; if (A[i + 3] > 200 && Bq[i + 3] > 200) { nv++; soma += (Math.abs(A[i] - Bq[i]) + Math.abs(A[i + 1] - Bq[i + 1]) + Math.abs(A[i + 2] - Bq[i + 2])) / 3; } } return { alfa_diff_px: nn, cor_media: +(soma / Math.max(1, nv)).toFixed(2) }; };
      out['reg_' + G] = { rosto_olhos_nariz: dr([-6, -64, 12, 9]), cauda_ponta: dr([40, -72, 14, 34]), base_rocha_agua: dr([-48, -8, 100, 34]), cristais_esq: dr([-48, -48, 7, 46]), cristais_dir: dr([45, -48, 5, 46]), maos_perola: dr([-6, -26, 12, 9]), flores: dr([-12, -80, 24, 7]), junto_ao_cabelo_ALTERADA_cauda: dr([22, -66, 12, 40]), junto_ao_cabelo_ALTERADA_cristais: dr([-40, -48, 8, 46]) };
      // silhueta e volume do cabelo
      const alfa = c => { const d = dados(c); let k = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 128) k++; return k; };
      out['silhueta_rel_' + G] = +(alfa(cv) / alfa(cvB)).toFixed(3);
    });
    return out;
  });
  console.log(JSON.stringify({ arquivos_alterados_vs_HEAD: arquivos, ...res }, null, 1)); console.log(erros.join('|') || 'sem erros'); await b.close();
  let bad = false; Object.values(arquivos).forEach(v => { if (v) bad = true; }); ['original_igual_4_5B', 'regeneracao_identica'].forEach(k => { if (res[k] !== 0) bad = true; });
  ['A', 'B', 'C'].forEach(G => { ['pecas_', 'naomechas_iguais_', 'mechas_mesma_cor_'].forEach(k => { if (res[k + G] !== 0) bad = true; }); if (res['silhueta_rel_' + G] < 0.97 || res['silhueta_rel_' + G] > 1.06) bad = true; const r = res['reg_' + G]; ['rosto_olhos_nariz', 'cauda_ponta', 'base_rocha_agua', 'cristais_esq', 'cristais_dir', 'maos_perola', 'flores'].forEach(k => { if ((k !== 'base_rocha_agua' && r[k].alfa_diff_px > 0) || r[k].alfa_diff_px > 3 || r[k].cor_media > (G === 'A' ? (k === 'rosto_olhos_nariz' ? 6 : 3) : 10)) bad = true; }); });
  console.log(bad ? 'REGRESSÃO: falhas' : 'regressão ok'); process.exit(bad ? 1 : 0);
})();
