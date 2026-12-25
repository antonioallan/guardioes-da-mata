// Ferramenta de desenvolvimento (fase 3): A original (vetor do jogo) | B fase 2.6 | C fase 3 (pintura à mão) + desempenho.
const { chromium } = require(process.env.PW || 'playwright-core'); const fs = require('fs');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const p = await (await b.newContext({ viewport: { width: 1800, height: 1500 } })).newPage(); const erros = []; p.on('pageerror', e => erros.push(e.message));
  await p.goto('about:blank');
  const arq = ['src/arte.js', 'src/arte2.js', 'src/arte3.js', 'src/arte4.js', 'prototipo/pintor_f26.js', 'prototipo/pintor_partes_f26.js', 'prototipo/lenhador_f26.js', 'prototipo/iara_f26.js', 'src/pintor.js', 'src/pintor_partes.js', 'prototipo/lenhador.js', 'prototipo/iara.js'];
  for (const f of arq) await p.addScriptTag({ content: fs.readFileSync(__dirname + '/../' + f, 'utf8') });
  const res = await p.evaluate(() => {
    document.body.style.margin = 0; document.body.innerHTML = '<canvas id="f" width="1800" height="1500"></canvas>'; const c = document.getElementById('f').getContext('2d'); c.fillStyle = '#6fb55a'; c.fillRect(0, 0, 1800, 1500);
    function medir(fn, n) { fn(); const t = performance.now(); for (let i = 0; i < n; i++) fn(); return (performance.now() - t) / n; }
    const T = {}, K = 4.2, P = { desempenho: 'desempenho', padrao: 'padrao', alta: 'alta' };
    const itens = [['lenhador', (c, x, y) => { c.save(); c.translate(x, y); c.scale(K * 0.8, K * 0.8); Arte.inimigo(c, 'lenhador', 0.3, { face: 1, andando: false }); c.restore(); }, lenhadorF26, lenhadorNovo], ['iara', (c, x, y) => { c.save(); c.translate(x, y); c.scale(K * 0.8, K * 0.8); Arte.torre(c, 'iara', 3, null, 0.3, {}); c.restore(); }, iaraF26, iaraNova]];
    itens.forEach(([nome, A, f26, f3], row) => {
      const y0 = row * 740, base = y0 + 600;
      A(c, 190, base);
      const sB = f26(0), cvB = PintorF26.renderizar(sB, 3), sC = f3(0), cvC = Pintor.renderizar(sC, { qualidade: 'padrao' });
      c.drawImage(cvB, 520 - sB.ox * K, base - sB.oy * K, cvB.width / cvB.escala * K, cvB.height / cvB.escala * K);
      c.drawImage(cvC, 950 - sC.ox * K, base - sC.oy * K, cvC.width / cvC.escala * K, cvC.height / cvC.escala * K);
      // recortes de pincelada/rosto: B e C
      const r = nome === 'lenhador' ? [-22, -108, 56, 50] : [-18, -80, 36, 40], sc = 6;
      [[cvB, sB, 1300], [cvC, sC, 1560]].forEach(([cv, sp, x]) => c.drawImage(cv, (r[0] + sp.ox) * cv.escala, (r[1] + sp.oy) * cv.escala, r[2] * cv.escala, r[3] * cv.escala, x, y0 + 30, 240, 240 * r[3] / r[2]));
      const r2 = nome === 'lenhador' ? [-36, -78, 50, 46] : [-30, -50, 60, 44];
      [[cvB, sB, 1300], [cvC, sC, 1560]].forEach(([cv, sp, x]) => c.drawImage(cv, (r2[0] + sp.ox) * cv.escala, (r2[1] + sp.oy) * cv.escala, r2[2] * cv.escala, r2[3] * cv.escala, x, y0 + 330, 240, 240 * r2[3] / r2[2]));
      const tt = {}; tt.original = medir(() => { c.save(); c.beginPath(); c.restore(); }, 1);
      tt.f26 = medir(() => PintorF26.renderizar(f26(0), 3), 3);
      ['desempenho', 'padrao', 'alta'].forEach(q => { tt[q] = medir(() => Pintor.renderizar(f3(0), { qualidade: q }), 3); });
      const sp = f3(0); Pintor.renderizar(sp, { qualidade: 'padrao' }); tt.passes = Object.fromEntries(Object.entries(sp.tempos).map(([k, v]) => [k, Math.round(v)])); tt.partes = sp.partes.length;
      T[nome] = tt;
    });
    c.fillStyle = '#fff'; c.font = 'bold 24px sans-serif'; c.fillText('A original (vetor)', 80, 30); c.fillText('B fase 2.6', 440, 30); c.fillText('C fase 3 (pintura à mão)', 830, 30); c.fillText('B', 1380, 30); c.fillText('C', 1640, 30);
    return T;
  });
  await p.screenshot({ path: '/tmp/shots/f3-comp.png' }); await p.screenshot({ path: __dirname + '/../prototipo/comparacao_fase3.png' }); console.log(JSON.stringify(res, (k, v) => typeof v === 'number' ? Math.round(v * 10) / 10 : v)); console.log(erros.join('|') || 'sem erros'); await b.close();
})();
