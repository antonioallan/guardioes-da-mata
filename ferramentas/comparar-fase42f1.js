// Ferramenta de desenvolvimento (fase 4.2F.1): 4.2F x 4.2F.1 (pintura do jeans) — geral, pelve, coxas, joelhos, panturrilhas, padrões (presets), métricas de manchas e desempenho. IMG=1 grava prototipo/comparacao_fase4_2f1_*.png.
const { chromium } = require(process.env.PW || 'playwright-core'); const fs = require('fs');
const ARQ = ['src/pintor.js', 'src/pintor_partes.js', 'src/anatomia.js', 'prototipo/lenhador.js', 'prototipo/lenhador_cabeca.js', 'prototipo/lenhador_tronco.js', 'prototipo/lenhador_bracos.js', 'prototipo/lenhador_maos.js', 'prototipo/lenhador_maos_f42e.js', 'prototipo/lenhador_composicao_f42e1.js', 'prototipo/lenhador_composicao_f42e2.js', 'prototipo/lenhador_composicao_f42e3.js', 'prototipo/lenhador_pernas.js', 'prototipo/lenhador_pernas_f42f1.js'];
(async () => {
  const modos = (process.env.MODO || 'geral,pelve,coxas,joelhos,panturrilhas,padroes').split(',');
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const p = await (await b.newContext({ viewport: { width: 1800, height: 1000 } })).newPage(); const erros = []; p.on('pageerror', e => erros.push(e.message)); await p.goto('about:blank'); for (const f of ARQ) await p.addScriptTag({ content: fs.readFileSync(__dirname + '/../' + f, 'utf8') });
  for (const modo of modos) {
    const res = await p.evaluate(({ modo, jeans }) => {
      document.body.style.margin = 0; document.body.innerHTML = '<canvas id="f" width="1800" height="1000"></canvas>'; const c = document.getElementById('f').getContext('2d'); c.fillStyle = '#6fb55a'; c.fillRect(0, 0, 1800, 1000); c.fillStyle = '#fff'; c.font = 'bold 15px sans-serif';
      const q = { qualidade: 'alta' }, out = {}, PR = ['padrao', 'robusto', 'esguio'];
      const A = pr => () => lenhadorPernas42F(0, { corpo: CORPOS_PERNAS42F[pr] }), N = pr => () => lenhadorPernas42F1(0, { corpo: CORPOS_PERNAS42F[pr], jeans });
      function zoom(lista, reg, k, cols, y0) { lista.forEach(([n, fn], i) => { const s = fn(), cv = Pintor.renderizar(s, q), x = 6 + (i % cols) * (reg[2] * k + 10), y = (y0 || 24) + Math.floor(i / cols) * (reg[3] * k + 30); c.drawImage(cv, (reg[0] + s.ox) * cv.escala, (reg[1] + s.oy) * cv.escala, reg[2] * cv.escala, reg[3] * cv.escala, x, y, reg[2] * k, reg[3] * k); c.fillText(n, x + 2, y - 6); }); }
      const pares = reg => { const L = []; PR.forEach(pr => { L.push(['4.2F ' + pr, A(pr)]); L.push(['4.2F.1 ' + pr, N(pr)]); }); return L; };
      if (modo === 'geral') { const L = []; ['padrao', 'esguio'].forEach(pr => { L.push(['4.2F ' + pr, A(pr)]); L.push(['4.2F.1 ' + pr, N(pr)]); }); L.forEach(([n, fn], i) => { const s = fn(), cv = Pintor.renderizar(s, q), k = 2.9, x = 4 + i * 355; c.drawImage(cv, x, 24, cv.width / cv.escala * k, cv.height / cv.escala * k); c.fillText(n, x + 4, 16); const cn = Pintor.renderizar(fn(), { qualidade: 'padrao' }); c.drawImage(cn, 8 + i * 200, 480, cn.width / cn.escala * 1.4, cn.height / cn.escala * 1.4); }); c.fillText('tamanho normal (padrão)', 8, 474); }
      else if (modo === 'pelve') { zoom(pares().filter((_, i) => i < 4), [-24, -46, 52, 22], 8.2, 2, 24); c.fillText('Pelve e quadril: sob o cinto; aparecem o arco da virilha e o início das coxas', 6, 560); const L = [['4.2F', A('padrao')], ['4.2F.1', N('padrao')]]; L.forEach(([n, fn], i) => { const s = fn(), cv = Pintor.renderizar(s, q); c.drawImage(cv, 6 + i * 340, 580, cv.width / cv.escala * 2.4, cv.height / cv.escala * 2.4); c.fillText(n, 10 + i * 340, 576); }); }
      else if (modo === 'coxas') zoom(pares(), [-24, -38, 48, 18], 8.2, 2, 24);
      else if (modo === 'joelhos') zoom(pares(), [-22, -30, 46, 14], 8.2, 2, 24);
      else if (modo === 'panturrilhas') zoom(pares(), [-22, -26, 46, 16], 8.2, 2, 24);
      else if (modo === 'padroes') { PR.forEach((pr, i) => { [['4.2F', A(pr)], ['4.2F.1', N(pr)]].forEach(([n, fn], j) => { const s = fn(), cv = Pintor.renderizar(s, q), k = 2.3, x = 4 + (i * 2 + j) * 296; c.drawImage(cv, x, 24, cv.width / cv.escala * k, cv.height / cv.escala * k); c.fillText(n + ' ' + pr, x + 4, 16); const cn = Pintor.renderizar(fn(), { qualidade: 'padrao' }); c.drawImage(cn, 8 + (i * 2 + j) * 150, 420, cn.width / cn.escala * 1.1, cn.height / cn.escala * 1.1); }); }); c.fillText('tamanho normal (padrão)', 8, 414); zoom(pares().filter((_, i) => i % 2 === 0).concat(pares().filter((_, i) => i % 2 === 1)).slice(0, 6), [-24, -30, 48, 22], 5.2, 6, 600); }
      else if (modo === 'metricas') {
        const lum = (d, i) => 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2], reg = [-24, -32, 48, 20];
        function crop(fn, f) { const s = fn(); const cal = s.partes.filter(x => x.papel === 'calca'); f(cal, s); const cv = Pintor.renderizar(s, { qualidade: 'padrao' }), e = cv.escala, W = Math.round(reg[2] * e), H = Math.round(reg[3] * e); return { d: cv.getContext('2d').getImageData(Math.round((reg[0] + s.ox) * e), Math.round((reg[1] + s.oy) * e), W, H).data, W, H }; }
        function metr(fn) { const mk = crop(fn, (cal, s) => { s.partes = s.partes.filter(x => x.papel === 'calca'); }), M = []; for (let i = 3; i < mk.d.length; i += 4) M.push(mk.d[i] > 200 ? 1 : 0);
          const full = crop(fn, () => {}), semR = crop(fn, cal => cal.forEach(x => { x.realce = false; })), shade = crop(fn, cal => cal.forEach(x => { x.pinta = false; })), plano = crop(fn, cal => cal.forEach(x => { x.pinta = false; x.massas = []; }));
          let n = 0, nR = 0, sR = 0, mR = 0, nS = 0, mS = 0, vol = 0;
          for (let i = 0; i < M.length; i++) { if (!M[i]) continue; n++; const o = i * 4, dr = lum(full.d, o) - lum(semR.d, o); if (dr > 6) { nR++; sR += dr; if (dr > mR) mR = dr; } const ds = lum(shade.d, o) - lum(plano.d, o); if (ds > 6) { nS++; if (ds > mS) mS = ds; } vol += Math.abs(ds); }
          return { realces_pintados_acima_de_6_pct: +(100 * nR / n).toFixed(2), realces_max: +mR.toFixed(1), picos_de_massa_acima_de_6_pct: +(100 * nS / n).toFixed(2), pico_de_massa_max: +mS.toFixed(1), leitura_de_volume: +(vol / n).toFixed(2) }; }
        PR.forEach(pr => { out[pr] = { '4.2F': metr(A(pr)), '4.2F.1': metr(N(pr)) }; });
      } else if (modo === 'perf') {
        const V = []; PR.forEach(pr => { V.push(['4.2F ' + pr, A(pr)]); V.push(['4.2F.1 ' + pr, N(pr)]); }); const best = {};
        ['desempenho', 'padrao', 'alta'].forEach(ql => { best[ql] = {}; V.forEach(([n, fn]) => { best[ql][n] = 1e9; Pintor.renderizar(fn(), { qualidade: ql }); }); for (let r = 0; r < 9; r++) V.forEach(([n, fn]) => { const t = performance.now(); Pintor.renderizar(fn(), { qualidade: ql }); best[ql][n] = Math.min(best[ql][n], performance.now() - t); }); V.forEach(([n]) => { best[ql][n] = Math.round(best[ql][n]); }); }); out.minimos_render_ms = best; out.partes = { '4.2F': lenhadorPernas42F(0, {}).partes.length, '4.2F.1': lenhadorPernas42F1(0, {}).partes.length };
      }
      return out;
    }, { modo, jeans: process.env.JEANS ? JSON.parse(process.env.JEANS) : undefined });
    const j = await p.evaluate(() => document.getElementById('f').toDataURL('image/png')), dest = process.env.IMG ? __dirname + '/../prototipo/comparacao_fase4_2f1_' + modo + '.png' : '/tmp/shots/f42f1-' + modo + '.png';
    fs.writeFileSync(dest, Buffer.from(j.split(',')[1], 'base64')); console.log(modo, JSON.stringify(res));
  }
  console.log(erros.join('|') || 'sem erros'); await b.close();
})();
