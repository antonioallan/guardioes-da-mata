// Ferramenta de desenvolvimento (fase 4.2C): braço original x tronco 4.2B.1 x braços anatômicos (padrão/robusto/esguio); personagem completo, sem cabeça, zoom de braço, cotovelo e antebraço; desempenho.
const { chromium } = require(process.env.PW || 'playwright-core'); const fs = require('fs');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const p = await (await b.newContext({ viewport: { width: 1800, height: 1400 } })).newPage(); const erros = []; p.on('pageerror', e => erros.push(e.message)); p.on('console', m => { if (m.type() === 'error') erros.push(m.text()); });
  await p.goto('about:blank');
  for (const f of ['src/pintor.js', 'src/pintor_partes.js', 'src/anatomia.js', 'prototipo/lenhador.js', 'prototipo/lenhador_cabeca.js', 'prototipo/lenhador_tronco.js', 'prototipo/lenhador_bracos.js']) await p.addScriptTag({ content: fs.readFileSync(__dirname + '/../' + f, 'utf8') });
  const modo = process.env.MODO || 'geral', qual = process.env.Q || 'alta', extra = process.env.EXTRA ? JSON.parse(process.env.EXTRA) : {};
  const res = await p.evaluate(({ modo, qual, extra }) => {
    document.body.style.margin = 0; document.body.innerHTML = '<canvas id="f" width="1800" height="1400"></canvas>'; const c = document.getElementById('f').getContext('2d'); c.fillStyle = '#6fb55a'; c.fillRect(0, 0, 1800, 1400); c.fillStyle = '#fff'; c.font = 'bold 15px sans-serif';
    const q = { qualidade: qual }, out = {}, E = o => Object.assign({}, extra, o);
    const V3 = sc => [['original', () => lenhadorNovo(0)], ['4.2B.1', () => lenhadorTronco(0, { corpo: CORPOS_TRONCO.padrao, semCabeca: sc })], ['4.2C padrão', () => lenhadorBracos(0, E({ corpo: CORPOS_BRACOS.padrao, semCabeca: sc }))], ['4.2C robusto', () => lenhadorBracos(0, E({ corpo: CORPOS_BRACOS.robusto, semCabeca: sc }))], ['4.2C esguio', () => lenhadorBracos(0, E({ corpo: CORPOS_BRACOS.esguio, semCabeca: sc }))]];
    function zoom(lista, reg, k, cols) { lista.forEach(([n, fn], i) => { const s = fn(), cv = Pintor.renderizar(s, q), x = 6 + (i % cols) * (reg[2] * k + 12), y = 24 + Math.floor(i / cols) * (reg[3] * k + 30); c.drawImage(cv, (reg[0] + s.ox) * cv.escala, (reg[1] + s.oy) * cv.escala, reg[2] * cv.escala, reg[3] * cv.escala, x, y, reg[2] * k, reg[3] * k); c.fillText(n, x + 2, y - 6); }); }
    if (modo === 'geral' || modo === 'semcab') {
      const L = V3(modo === 'semcab').filter((_, i) => modo === 'geral' || i > 0);
      L.forEach(([n, fn], i) => { const s = fn(), cv = Pintor.renderizar(s, q), k = 2.9, x = 4 + i * 355; c.drawImage(cv, x, 24, cv.width / cv.escala * k, cv.height / cv.escala * k); c.fillText(n, x + 4, 16); });
      L.forEach(([n, fn], i) => { const cv = Pintor.renderizar(fn(), { qualidade: 'padrao' }); c.drawImage(cv, 8 + i * 200, 480, cv.width / cv.escala * 1.4, cv.height / cv.escala * 1.4); }); c.fillText('tamanho normal', 8, 474);
    } else if (modo === 'bracoT') zoom(V3(false), [-48, -90, 40, 60], 8.4, 5);
    else if (modo === 'bracoF') zoom(V3(false), [8, -90, 40, 60], 8.4, 5);
    else if (modo === 'cotovelo') zoom(V3(false).slice(1).concat([['4.2C padrão (sem cabeça)', () => lenhadorBracos(0, E({ semCabeca: true }))]]).slice(0, 5), [-42, -66, 24, 30], 14, 4);
    else if (modo === 'presets') zoom(V3(true).slice(2), [-50, -86, 108, 62], 5.4, 1);
    else if (modo === 'perf') {
      const V = [['original', () => lenhadorNovo(0)], ['4.2B.1', () => lenhadorTronco(0, {})], ['4.2C padrão', () => lenhadorBracos(0, { corpo: CORPOS_BRACOS.padrao })], ['4.2C robusto', () => lenhadorBracos(0, { corpo: CORPOS_BRACOS.robusto })], ['4.2C esguio', () => lenhadorBracos(0, { corpo: CORPOS_BRACOS.esguio })]], best = {};
      ['desempenho', 'padrao', 'alta'].forEach(ql => { best[ql] = {}; V.forEach(([n, fn]) => { best[ql][n] = 1e9; Pintor.renderizar(fn(), { qualidade: ql }); }); for (let r = 0; r < 9; r++) V.forEach(([n, fn]) => { const t = performance.now(); Pintor.renderizar(fn(), { qualidade: ql }); best[ql][n] = Math.min(best[ql][n], performance.now() - t); }); V.forEach(([n]) => { best[ql][n] = Math.round(best[ql][n]); }); }); out.minimos = best; out.partes = { '4.2B.1': lenhadorTronco(0, {}).partes.length, '4.2C': lenhadorBracos(0, {}).partes.length };
    }
    return out;
  }, { modo, qual, extra });
  await p.screenshot({ path: '/tmp/shots/f42c-' + modo + '.png' }); console.log(JSON.stringify(res)); console.log(erros.join('|') || 'sem erros'); await b.close();
})();
