// Ferramenta de desenvolvimento (fase 4.2B.1): antes (4.2B, snapshot) x depois (4.2B.1): corpo, ombro, camisa, pescoço; métrica de faixas claras; desempenho.
const { chromium } = require(process.env.PW || 'playwright-core'); const fs = require('fs');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const p = await (await b.newContext({ viewport: { width: 1800, height: 1300 } })).newPage(); const erros = []; p.on('pageerror', e => erros.push(e.message)); p.on('console', m => { if (m.type() === 'error') erros.push(m.text()); });
  await p.goto('about:blank');
  for (const f of ['src/pintor.js', 'src/pintor_partes.js', 'src/anatomia.js', 'prototipo/anatomia_f42b.js', 'prototipo/lenhador.js', 'prototipo/lenhador_cabeca.js', 'prototipo/lenhador_tronco_f42b.js', 'prototipo/lenhador_tronco.js']) await p.addScriptTag({ content: fs.readFileSync(__dirname + '/../' + f, 'utf8') });
  const modo = process.env.MODO || 'geral', qual = process.env.Q || 'alta';
  const res = await p.evaluate(({ modo, qual }) => {
    document.body.style.margin = 0; document.body.innerHTML = '<canvas id="f" width="1800" height="1300"></canvas>'; const c = document.getElementById('f').getContext('2d'); c.fillStyle = '#6fb55a'; c.fillRect(0, 0, 1800, 1300); c.fillStyle = '#fff'; c.font = 'bold 15px sans-serif';
    const q = { qualidade: qual }, out = {};
    const mk = (nome, corpo, o) => [['4.2B ' + nome, () => lenhadorTronco42B(0, Object.assign({ corpo: CORPOS_TRONCO42B[corpo] }, o))], ['4.2B.1 ' + nome, () => lenhadorTronco(0, Object.assign({ corpo: CORPOS_TRONCO[corpo] }, o))]];
    function faixas(cvA, cvB, sp) { // luz acrescentada pelas pinceladas/realces na camisa (render completo - render sem pincel): média e percentil 99,5
      const r = [-24, -76, 52, 44], x = Math.round((r[0] + sp.ox) * cvA.escala), y = Math.round((r[1] + sp.oy) * cvA.escala), w = Math.round(r[2] * cvA.escala), h = Math.round(r[3] * cvA.escala), a = cvA.getContext('2d').getImageData(x, y, w, h).data, b = cvB.getContext('2d').getImageData(x, y, w, h).data, v = [];
      for (let i = 0; i < w * h; i++) { if (a[i * 4 + 3] < 250) continue; v.push(((0.3 * a[i * 4] + 0.59 * a[i * 4 + 1] + 0.11 * a[i * 4 + 2]) - (0.3 * b[i * 4] + 0.59 * b[i * 4 + 1] + 0.11 * b[i * 4 + 2])) / 255); }
      v.sort((m, n) => m - n); let pos = 0; v.forEach(t => { if (t > 0) pos += t; }); return { media: +(pos / v.length).toFixed(4), p995: +v[Math.floor(v.length * 0.995)].toFixed(3) };
    }
    if (modo === 'geral') {
      const L = [].concat(mk('padrão', 'padrao', {}), mk('robusto', 'robusto', {}), mk('esguio', 'esguio', {}));
      L.forEach(([n, fn], i) => { const s = fn(), cv = Pintor.renderizar(s, q), k = 2.9, x = 4 + i * 298; c.drawImage(cv, x, 24, cv.width / cv.escala * k, cv.height / cv.escala * k); c.fillText(n, x + 4, 16); });
      out.faixas = {}; [['4.2B', o => lenhadorTronco42B(0, o)], ['4.2B.1', o => lenhadorTronco(0, o)]].forEach(([n, fn]) => { const s = fn({}), cv = Pintor.renderizar(s, q), s2 = fn({ pintaCamisa: false, realceCamisa: false }), cv2 = Pintor.renderizar(s2, q); out.faixas[n] = faixas(cv, cv2, s); });
      const T = {}; function med(fn, n) { fn(); const t = performance.now(); for (let i = 0; i < n; i++) fn(); return (performance.now() - t) / n; }
      [['original', () => lenhadorNovo(0)], ['cabeça 4.2A.1', () => lenhadorCabeca(0)], ['4.2B padrão', () => lenhadorTronco42B(0, {})], ['4.2B.1 padrão', () => lenhadorTronco(0, {})], ['4.2B.1 robusto', () => lenhadorTronco(0, { corpo: CORPOS_TRONCO.robusto })], ['4.2B.1 esguio', () => lenhadorTronco(0, { corpo: CORPOS_TRONCO.esguio })]].forEach(([n, fn]) => { T[n] = Math.round(med(() => Pintor.renderizar(fn(), q), 3)); }); out.T = T;
      // tamanho normal
      L.forEach(([n, fn], i) => { const cv = Pintor.renderizar(fn(), { qualidade: 'padrao' }); c.drawImage(cv, 8 + i * 200, 500, cv.width / cv.escala * 1.4, cv.height / cv.escala * 1.4); }); c.fillText('tamanho normal (antes | depois por corpo)', 8, 494);
    } else if (modo === 'perf') {
      const V = [['original', () => lenhadorNovo(0)], ['cabeça 4.2A.1', () => lenhadorCabeca(0)], ['4.2B', () => lenhadorTronco42B(0, {})], ['4.2B.1 padrão', () => lenhadorTronco(0, {})], ['4.2B.1 robusto', () => lenhadorTronco(0, { corpo: CORPOS_TRONCO.robusto })], ['4.2B.1 esguio', () => lenhadorTronco(0, { corpo: CORPOS_TRONCO.esguio })]], best = {};
      ['desempenho', 'padrao', 'alta'].forEach(ql => { best[ql] = {}; V.forEach(([n, fn]) => { best[ql][n] = 1e9; Pintor.renderizar(fn(), { qualidade: ql }); }); for (let r = 0; r < 7; r++) V.forEach(([n, fn]) => { const t = performance.now(); Pintor.renderizar(fn(), { qualidade: ql }); best[ql][n] = Math.min(best[ql][n], performance.now() - t); }); V.forEach(([n]) => { best[ql][n] = Math.round(best[ql][n]); }); }); out.minimos = best;
    } else if (modo === 'ombro') {
      const reg = [[-46, -92, 46, 48, 'ombro de trás'], [6, -92, 46, 48, 'ombro frontal']], k = 8.6;
      reg.forEach((r, ri) => [mk('', 'padrao', {}), mk('', 'robusto', {})].forEach((pair, pi) => pair.forEach(([n, fn], i) => { const s = fn(), cv = Pintor.renderizar(s, q), x = 6 + (ri * 4 + pi * 2 + i) * 0 + (i + pi * 2) * 440 * 0.0, X = 6 + i * 420 + (pi ? 0 : 0), Y = 24 + (ri * 2 + pi) * 0; const col = ri * 2 + i, row = pi; c.drawImage(cv, (r[0] + s.ox) * cv.escala, (r[1] + s.oy) * cv.escala, r[2] * cv.escala, r[3] * cv.escala, 6 + col * 440 * 0.0 + (ri * 2 + i) * 440 * 0.0, 0, 0, 0); })));
      // layout simples: linha 1 = ombro frontal (antes/depois padrão, antes/depois robusto); linha 2 = ombro de trás
      let idx = 0; reg.slice().reverse().forEach((r, ri) => [mk('', 'padrao', {}), mk('', 'robusto', {})].flat().forEach(([n, fn], i) => { const s = fn(), cv = Pintor.renderizar(s, q), x = 6 + i * 440, y = 24 + ri * 470; c.drawImage(cv, (r[0] + s.ox) * cv.escala, (r[1] + s.oy) * cv.escala, r[2] * cv.escala, r[3] * cv.escala, x, y, r[2] * 9, r[3] * 9); c.fillText(n + ' – ' + r[4], x + 4, y - 6); }));
    } else if (modo === 'pescoco') {
      const r = [-26, -92, 58, 40], k = 7.4;
      [...mk('padrão', 'padrao', { semCabeca: true }), ...mk('robusto', 'robusto', { semCabeca: true }), ...mk('esguio', 'esguio', { semCabeca: true }), ...mk('padrão, pescoço +5 (nua)', 'padrao', { nu: true })].forEach(([n, fn], i) => { let s = fn(); if (n.indexOf('+5') >= 0) s = n.startsWith('4.2B.1') ? lenhadorTronco(0, { nu: true, corpo: { comprimentoPescoco: 5 } }) : lenhadorTronco42B(0, { nu: true, corpo: { comprimentoPescoco: 5 } }); const cv = Pintor.renderizar(s, q), x = 6 + (i % 4) * 440, y = 24 + Math.floor(i / 4) * 330; c.drawImage(cv, (r[0] + s.ox) * cv.escala, (r[1] + s.oy) * cv.escala, r[2] * cv.escala, r[3] * cv.escala, x, y, r[2] * 7.2, r[3] * 7.2); c.fillText(n, x + 4, y - 6); });
    } else if (modo === 'camisa') {
      const r = [-34, -80, 76, 56], k = 5.6; [...mk('padrão', 'padrao', {}), ...mk('robusto', 'robusto', {})].forEach(([n, fn], i) => { const s = fn(), cv = Pintor.renderizar(s, q), x = 6 + (i % 2) * 880, y = 24 + Math.floor(i / 2) * 440; c.drawImage(cv, (r[0] + s.ox) * cv.escala, (r[1] + s.oy) * cv.escala, r[2] * cv.escala, r[3] * cv.escala, x, y, r[2] * 11, r[3] * 7.6); c.fillText(n, x + 4, y - 6); });
    }
    return out;
  }, { modo, qual });
  await p.screenshot({ path: '/tmp/shots/f42b1-' + modo + '.png' }); console.log(JSON.stringify(res)); console.log(erros.join('|') || 'sem erros'); await b.close();
})();
