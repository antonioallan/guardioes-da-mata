// Ferramenta de desenvolvimento (fase 4.3): antes (4.2F.1) × depois (4.3) — geral, mão livre/punho, cotovelo, braços e desempenho. IMG=1 grava prototipo/comparacao_fase43_*.png.
const { chromium } = require(process.env.PW || 'playwright-core'); const fs = require('fs');
const ARQ = ['src/pintor.js', 'src/pintor_partes.js', 'src/anatomia.js', 'prototipo/lenhador.js', 'prototipo/lenhador_cabeca.js', 'prototipo/lenhador_tronco.js', 'prototipo/lenhador_bracos.js', 'prototipo/lenhador_maos.js', 'prototipo/lenhador_maos_f42e.js', 'prototipo/lenhador_composicao_f42e1.js', 'prototipo/lenhador_composicao_f42e2.js', 'prototipo/lenhador_composicao_f42e3.js', 'prototipo/lenhador_pernas.js', 'prototipo/lenhador_pernas_f42f1.js', 'prototipo/lenhador_integrado_f43.js'];
(async () => {
  const modos = (process.env.MODO || 'geral,maolivre,cotovelo,bracos,presets').split(',');
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const p = await (await b.newContext({ viewport: { width: 1800, height: 1000 } })).newPage(); const erros = []; p.on('pageerror', e => erros.push(e.message)); await p.goto('about:blank'); for (const f of ARQ) await p.addScriptTag({ content: fs.readFileSync(__dirname + '/../' + f, 'utf8') });
  for (const modo of modos) {
    const res = await p.evaluate(({ modo }) => {
      document.body.style.margin = 0; document.body.innerHTML = '<canvas id="f" width="1800" height="1000"></canvas>'; const c = document.getElementById('f').getContext('2d'); c.fillStyle = '#6fb55a'; c.fillRect(0, 0, 1800, 1000); c.fillStyle = '#fff'; c.font = 'bold 15px sans-serif';
      const q = { qualidade: 'alta' }, out = {}, PR = ['padrao', 'robusto', 'esguio'];
      const A = pr => () => lenhadorPernas42F1(0, { corpo: CORPOS_PERNAS42F[pr || 'padrao'] }), N = pr => () => lenhadorIntegrado43(0, { corpo: CORPOS_PERNAS42F[pr || 'padrao'] });
      function zoom(lista, reg, k, cols, y0) { lista.forEach(([n, fn], i) => { const s = fn(), cv = Pintor.renderizar(s, q), x = 6 + (i % cols) * (reg[2] * k + 10), y = (y0 || 24) + Math.floor(i / cols) * (reg[3] * k + 30); c.drawImage(cv, (reg[0] + s.ox) * cv.escala, (reg[1] + s.oy) * cv.escala, reg[2] * cv.escala, reg[3] * cv.escala, x, y, reg[2] * k, reg[3] * k); c.fillText(n, x + 2, y - 6); }); }
      const AD = [['4.2F.1 (antes)', A()], ['4.3 (depois)', N()]];
      if (modo === 'geral') { [['original', () => lenhadorNovo(0)]].concat(AD).forEach(([n, fn], i) => { const s = fn(), cv = Pintor.renderizar(s, q), k = 3.4, x = 4 + i * 420; c.drawImage(cv, x, 24, cv.width / cv.escala * k, cv.height / cv.escala * k); c.fillText(n, x + 4, 16); const cn = Pintor.renderizar(fn(), { qualidade: 'padrao' }); c.drawImage(cn, 8 + i * 200, 500, cn.width / cn.escala * 1.4, cn.height / cn.escala * 1.4); c.drawImage(cn, 8 + i * 200 + 600, 500, cn.width / cn.escala, cn.height / cn.escala); }); c.fillText('tamanho normal (1,4x e 1x)', 8, 494); }
      else if (modo === 'maolivre') zoom(AD, [-46, -62, 24, 28], 16, 2, 24);
      else if (modo === 'cotovelo') zoom(AD, [-42, -64, 22, 26], 14, 2, 24);
      else if (modo === 'bracos') zoom(AD, [-48, -82, 112, 62], 7.2, 1, 24);
      else if (modo === 'presets') PR.forEach((pr, i) => { [['4.2F.1', A(pr)], ['4.3', N(pr)]].forEach(([n, fn], j) => { const s = fn(), cv = Pintor.renderizar(s, q), k = 2.3, x = 4 + (i * 2 + j) * 296; c.drawImage(cv, x, 24, cv.width / cv.escala * k, cv.height / cv.escala * k); c.fillText(n + ' ' + pr, x + 4, 16); const cn = Pintor.renderizar(fn(), { qualidade: 'padrao' }); c.drawImage(cn, 8 + (i * 2 + j) * 150, 420, cn.width / cn.escala * 1.1, cn.height / cn.escala * 1.1); }); });
      else if (modo === 'perf') { const V = []; PR.forEach(pr => { V.push(['4.2F.1 ' + pr, A(pr)]); V.push(['4.3 ' + pr, N(pr)]); }); const best = {}; ['desempenho', 'padrao', 'alta'].forEach(ql => { best[ql] = {}; V.forEach(([n, fn]) => { best[ql][n] = 1e9; Pintor.renderizar(fn(), { qualidade: ql }); }); for (let r = 0; r < 9; r++) V.forEach(([n, fn]) => { const t = performance.now(); Pintor.renderizar(fn(), { qualidade: ql }); best[ql][n] = Math.min(best[ql][n], performance.now() - t); }); V.forEach(([n]) => { best[ql][n] = Math.round(best[ql][n]); }); }); out.minimos_render_ms = best; out.partes = { '4.2F.1': lenhadorPernas42F1(0, {}).partes.length, '4.3': lenhadorIntegrado43(0, {}).partes.length }; }
      return out;
    }, { modo });
    const j = await p.evaluate(() => document.getElementById('f').toDataURL('image/png')), dest = process.env.IMG ? __dirname + '/../prototipo/comparacao_fase43_' + modo + '.png' : '/tmp/shots/f43-' + modo + '.png';
    fs.writeFileSync(dest, Buffer.from(j.split(',')[1], 'base64')); console.log(modo, JSON.stringify(res));
  }
  console.log(erros.join('|') || 'sem erros'); await b.close();
})();
