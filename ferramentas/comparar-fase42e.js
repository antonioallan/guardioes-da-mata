// Ferramenta de desenvolvimento (fase 4.2E): 4.2D x 4.2E (personagem completo, mão de preensão, polegar, dedos, palma–cabo, mão livre, unhas e punho); desempenho intercalado.
const { chromium } = require(process.env.PW || 'playwright-core'); const fs = require('fs');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const p = await (await b.newContext({ viewport: { width: 1800, height: 1000 } })).newPage(); const erros = []; p.on('pageerror', e => erros.push(e.message)); p.on('console', m => { if (m.type() === 'error') erros.push(m.text()); });
  await p.goto('about:blank');
  for (const f of ['src/pintor.js', 'src/pintor_partes.js', 'src/anatomia.js', 'prototipo/lenhador.js', 'prototipo/lenhador_cabeca.js', 'prototipo/lenhador_tronco.js', 'prototipo/lenhador_bracos.js', 'prototipo/lenhador_maos.js', 'prototipo/lenhador_maos_f42e.js']) await p.addScriptTag({ content: fs.readFileSync(__dirname + '/../' + f, 'utf8') });
  const modo = process.env.MODO || 'geral', qual = process.env.Q || 'alta';
  const res = await p.evaluate(({ modo, qual }) => {
    document.body.style.margin = 0; document.body.innerHTML = '<canvas id="f" width="1800" height="1000"></canvas>'; const c = document.getElementById('f').getContext('2d'); c.fillStyle = '#6fb55a'; c.fillRect(0, 0, 1800, 1000); c.fillStyle = '#fff'; c.font = 'bold 15px sans-serif';
    const q = { qualidade: qual }, out = {};
    const D = o => () => lenhadorMaos(0, Object.assign({ corpo: CORPOS_MAOS.padrao }, o)), E = o => () => lenhadorMaos42E(0, Object.assign({ corpo: CORPOS_MAOS42E.padrao }, o));
    function zoom(lista, reg, k, cols, y0) { lista.forEach(([n, fn], i) => { const s = fn(), cv = Pintor.renderizar(s, q), x = 6 + (i % cols) * (reg[2] * k + 10), y = (y0 || 24) + Math.floor(i / cols) * (reg[3] * k + 30); c.drawImage(cv, (reg[0] + s.ox) * cv.escala, (reg[1] + s.oy) * cv.escala, reg[2] * cv.escala, reg[3] * cv.escala, x, y, reg[2] * k, reg[3] * k); c.fillText(n, x + 2, y - 6); }); }
    if (modo === 'geral') [['original', () => lenhadorNovo(0)], ['4.2D', D({})], ['4.2E', E({})], ['4.2E robusto', E({ corpo: CORPOS_MAOS42E.robusto })], ['4.2E esguio', E({ corpo: CORPOS_MAOS42E.esguio })]].forEach(([n, fn], i) => { const s = fn(), cv = Pintor.renderizar(s, q), k = 2.9, x = 4 + i * 355; c.drawImage(cv, x, 24, cv.width / cv.escala * k, cv.height / cv.escala * k); c.fillText(n, x + 4, 16); const cn = Pintor.renderizar(fn(), { qualidade: 'padrao' }); c.drawImage(cn, 8 + i * 200, 480, cn.width / cn.escala * 1.4, cn.height / cn.escala * 1.4); c.fillText(n === 'original' ? 'tamanho normal' : '', 8, 474); });
    else if (modo === 'preensao') zoom([['original', () => lenhadorNovo(0)], ['4.2D', D({})], ['4.2E', E({})], ['4.2E robusto', E({ corpo: CORPOS_MAOS42E.robusto })], ['4.2E esguio', E({ corpo: CORPOS_MAOS42E.esguio })]], [14, -64, 30, 26], 11, 5);
    else if (modo === 'polegar') zoom([['4.2D', D({})], ['4.2E polegar (cabo)', E({})], ['4.2E sem cabo', E({ semCabo: true })]], [20, -58, 20, 18], 26, 3);
    else if (modo === 'dedos') zoom([['4.2D', D({})], ['4.2E (4 dedos separados)', E({})], ['4.2E sem polegar (dedos)', E({ maoF: { comprimentoPolegar: 0.7, anguloPolegar: 0.7 } })]], [24, -58, 16, 18], 28, 3);
    else if (modo === 'palmacabo') zoom([['4.2D', D({})], ['4.2E', E({})], ['4.2E sem cabo', E({ semCabo: true })], ['4.2E sem massas', E({ kMassas: 0 })]], [14, -64, 30, 26], 11, 4);
    else if (modo === 'livre') zoom([['original', () => lenhadorNovo(0)], ['4.2D', D({})], ['4.2E', E({})]], [-46, -52, 22, 26], 16, 3);
    else if (modo === 'unhas') { zoom([['4.2D unhas (livre)', D({})], ['4.2E unhas (livre)', E({})]], [-42, -44, 16, 12], 28, 2); zoom([['4.2D punho/dedos (frente)', D({})], ['4.2E punho/dedos (frente)', E({})]], [22, -58, 18, 16], 28, 2, 440); }
    else if (modo === 'perf') {
      const V = [['original', () => lenhadorNovo(0)], ['4.2D', D({})], ['4.2E', E({})]], best = {}; ['desempenho', 'padrao', 'alta'].forEach(ql => { best[ql] = {}; V.forEach(([n, fn]) => { best[ql][n] = 1e9; Pintor.renderizar(fn(), { qualidade: ql }); }); for (let r = 0; r < 9; r++) V.forEach(([n, fn]) => { const t = performance.now(); Pintor.renderizar(fn(), { qualidade: ql }); best[ql][n] = Math.min(best[ql][n], performance.now() - t); }); V.forEach(([n]) => { best[ql][n] = Math.round(best[ql][n]); }); }); out.minimos = best; out.partes = { '4.2D': lenhadorMaos(0, {}).partes.length, '4.2E': lenhadorMaos42E(0, {}).partes.length };
    }
    return out;
  }, { modo, qual });
  await p.screenshot({ path: '/tmp/shots/f42e-' + modo + '.png' }); console.log(JSON.stringify(res)); console.log(erros.join('|') || 'sem erros'); await b.close();
})();
