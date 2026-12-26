// Ferramenta de desenvolvimento (fase 4.2D): mãos originais x 4.2C x 4.2D (padrão/robusto/esguio): personagem completo, mão do machado, outra mão, preensão sem cabo, palma/dorso, punho; desempenho intercalado.
const { chromium } = require(process.env.PW || 'playwright-core'); const fs = require('fs');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const p = await (await b.newContext({ viewport: { width: 1800, height: 1300 } })).newPage(); const erros = []; p.on('pageerror', e => erros.push(e.message)); p.on('console', m => { if (m.type() === 'error') erros.push(m.text()); });
  await p.goto('about:blank');
  for (const f of ['src/pintor.js', 'src/pintor_partes.js', 'src/anatomia.js', 'prototipo/lenhador.js', 'prototipo/lenhador_cabeca.js', 'prototipo/lenhador_tronco.js', 'prototipo/lenhador_bracos.js', 'prototipo/lenhador_maos.js']) await p.addScriptTag({ content: fs.readFileSync(__dirname + '/../' + f, 'utf8') });
  const modo = process.env.MODO || 'geral', qual = process.env.Q || 'alta';
  const res = await p.evaluate(({ modo, qual }) => {
    document.body.style.margin = 0; document.body.innerHTML = '<canvas id="f" width="1800" height="1300"></canvas>'; const c = document.getElementById('f').getContext('2d'); c.fillStyle = '#6fb55a'; c.fillRect(0, 0, 1800, 1300); c.fillStyle = '#fff'; c.font = 'bold 15px sans-serif';
    const q = { qualidade: qual }, out = {};
    const V5 = (extra) => [['original', () => lenhadorNovo(0)], ['4.2C', () => lenhadorBracos(0, { corpo: CORPOS_BRACOS.padrao })], ['4.2D padrão', () => lenhadorMaos(0, Object.assign({ corpo: CORPOS_MAOS.padrao }, extra))], ['4.2D robusto', () => lenhadorMaos(0, Object.assign({ corpo: CORPOS_MAOS.robusto }, extra))], ['4.2D esguio', () => lenhadorMaos(0, Object.assign({ corpo: CORPOS_MAOS.esguio }, extra))]];
    function zoom(lista, reg, k, cols, y0) { lista.forEach(([n, fn], i) => { const s = fn(), cv = Pintor.renderizar(s, q), x = 6 + (i % cols) * (reg[2] * k + 10), y = (y0 || 24) + Math.floor(i / cols) * (reg[3] * k + 30); c.drawImage(cv, (reg[0] + s.ox) * cv.escala, (reg[1] + s.oy) * cv.escala, reg[2] * cv.escala, reg[3] * cv.escala, x, y, reg[2] * k, reg[3] * k); c.fillText(n, x + 2, y - 6); }); }
    if (modo === 'geral') { V5({}).forEach(([n, fn], i) => { const s = fn(), cv = Pintor.renderizar(s, q), k = 2.9, x = 4 + i * 355; c.drawImage(cv, x, 24, cv.width / cv.escala * k, cv.height / cv.escala * k); c.fillText(n, x + 4, 16); const cn = Pintor.renderizar(fn(), { qualidade: 'padrao' }); c.drawImage(cn, 8 + i * 200, 480, cn.width / cn.escala * 1.4, cn.height / cn.escala * 1.4); }); c.fillText('tamanho normal', 8, 474); }
    else if (modo === 'maoF') zoom(V5({}), [14, -64, 30, 26], 11, 5);
    else if (modo === 'maoT') zoom(V5({}), [-46, -52, 22, 26], 11, 5);
    else if (modo === 'semcabo') { zoom([['4.2D com cabo', () => lenhadorMaos(0, {})], ['4.2D sem cabo (preensão)', () => lenhadorMaos(0, { semCabo: true })], ['original com cabo', () => lenhadorNovo(0)]], [14, -64, 30, 26], 14, 3); }
    else if (modo === 'palma') { zoom([['dorso (pose oficial)', () => lenhadorMaos(0, {})], ['palma (só validação)', () => lenhadorMaos(0, { vista: 'palma' })]], [-46, -52, 22, 26], 16, 2); zoom([['dorso frente', () => lenhadorMaos(0, { semCabo: true })], ['palma frente (sem cabo)', () => lenhadorMaos(0, { vista: 'palma', semCabo: true })]], [14, -64, 30, 26], 12, 2, 470); }
    else if (modo === 'punho') zoom([['4.2C', () => lenhadorBracos(0, {})], ['4.2D', () => lenhadorMaos(0, {})], ['4.2D robusto', () => lenhadorMaos(0, { corpo: CORPOS_MAOS.robusto })], ['4.2D esguio', () => lenhadorMaos(0, { corpo: CORPOS_MAOS.esguio })]], [-42, -60, 20, 30], 14, 4);
    else if (modo === 'perf') {
      const V = V5({}), best = {}; ['desempenho', 'padrao', 'alta'].forEach(ql => { best[ql] = {}; V.forEach(([n, fn]) => { best[ql][n] = 1e9; Pintor.renderizar(fn(), { qualidade: ql }); }); for (let r = 0; r < 9; r++) V.forEach(([n, fn]) => { const t = performance.now(); Pintor.renderizar(fn(), { qualidade: ql }); best[ql][n] = Math.min(best[ql][n], performance.now() - t); }); V.forEach(([n]) => { best[ql][n] = Math.round(best[ql][n]); }); }); out.minimos = best; out.partes = { '4.2C': lenhadorBracos(0, {}).partes.length, '4.2D': lenhadorMaos(0, {}).partes.length };
    }
    return out;
  }, { modo, qual });
  await p.screenshot({ path: '/tmp/shots/f42d-' + modo + '.png' }); console.log(JSON.stringify(res)); console.log(erros.join('|') || 'sem erros'); await b.close();
})();
