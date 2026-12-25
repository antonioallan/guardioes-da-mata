// Ferramenta de desenvolvimento (fase 4.2B): original x cabeça anatômica x tronco anatômico (padrão/robusto/esguio), detalhes, silhuetas e desempenho.
const { chromium } = require(process.env.PW || 'playwright-core'); const fs = require('fs');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const p = await (await b.newContext({ viewport: { width: 1800, height: 1500 } })).newPage(); const erros = []; p.on('pageerror', e => erros.push(e.message)); p.on('console', m => { if (m.type() === 'error') erros.push(m.text()); });
  await p.goto('about:blank');
  for (const f of ['prototipo/pintor_f321.js', 'prototipo/pintor_partes_f321.js', 'prototipo/lenhador_f321.js', 'src/pintor.js', 'src/pintor_partes.js', 'src/anatomia.js', 'prototipo/lenhador.js', 'prototipo/lenhador_cabeca.js', 'prototipo/lenhador_tronco.js']) await p.addScriptTag({ content: fs.readFileSync(__dirname + '/../' + f, 'utf8') });
  const modo = process.env.MODO || 'geral', qual = process.env.Q || 'alta';
  const res = await p.evaluate(({ modo, qual, KM, TIPOS, PC, RC }) => {
    document.body.style.margin = 0; document.body.innerHTML = '<canvas id="f" width="1800" height="1500"></canvas>'; const c = document.getElementById('f').getContext('2d'); c.fillStyle = '#6fb55a'; c.fillRect(0, 0, 1800, 1500); c.fillStyle = '#fff'; c.font = 'bold 15px sans-serif';
    function medir(fn, n) { fn(); const t = performance.now(); for (let i = 0; i < n; i++) fn(); return (performance.now() - t) / n; }
    const q = { qualidade: qual }, out = {};
    const V = [['original', () => lenhadorNovo(0)], ['cabeça 4.2A.1', () => lenhadorCabeca(0)], ['tronco 4.2B padrão', () => lenhadorTronco(0, { corpo: CORPOS_TRONCO.padrao, kMassas: KM, tipos: TIPOS, pintaCamisa: PC, realceCamisa: RC })], ['robusto', () => lenhadorTronco(0, { corpo: CORPOS_TRONCO.robusto, kMassas: KM, tipos: TIPOS, pintaCamisa: PC, realceCamisa: RC })], ['esguio', () => lenhadorTronco(0, { corpo: CORPOS_TRONCO.esguio, kMassas: KM, tipos: TIPOS, pintaCamisa: PC, realceCamisa: RC })]];
    const R = V.map(([n, fn]) => { const s = fn(), cv = Pintor.renderizar(s, q); return { n, s, cv }; });
    if (modo === 'geral') {
      R.forEach(({ n, s, cv }, i) => { const k = 3.2, x = 8 + i * 355; c.drawImage(cv, x, 28, cv.width / cv.escala * k, cv.height / cv.escala * k); c.fillText(n, x, 20); });
      // tamanho normal
      R.forEach(({ s, cv }, i) => c.drawImage(cv, 60 + i * 200, 480, cv.width / cv.escala * 1.3, cv.height / cv.escala * 1.3)); c.fillText('tamanho normal', 8, 476);
      // silhuetas (alfa -> preto)
      R.forEach(({ s, cv }, i) => { const t = document.createElement('canvas'); t.width = cv.width; t.height = cv.height; const x = t.getContext('2d'); x.drawImage(cv, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#10201a'; x.fillRect(0, 0, t.width, t.height); c.drawImage(t, 30 + i * 355, 700, cv.width / cv.escala * 2.4, cv.height / cv.escala * 2.4); }); c.fillText('silhuetas (sem luz nem textura)', 8, 696);
      out.dif = 0;
    } else if (modo === 'detalhe') {
      const r = [-34, -90, 76, 68], k = 5.4;
      R.slice(1).forEach(({ n, s, cv }, i) => { const x = 8 + (i % 2) * 440, y0 = 30 + Math.floor(i / 2) * 400; c.drawImage(cv, (r[0] + s.ox) * cv.escala, (r[1] + s.oy) * cv.escala, r[2] * cv.escala, r[3] * cv.escala, x, y0, r[2] * k, r[3] * k); c.fillText(n, x, y0 - 4); });
    } else if (modo === 'pescoco') {
      const cfg = [['cabeça+pescoço (nua, pescoço +5)', { nu: true, corpo: { comprimentoPescoco: 5 } }], ['sem cabeça: pescoço, clavículas, ombros', { semCabeca: true }], ['sem cabeça: robusto', { semCabeca: true, corpo: CORPOS_TRONCO.robusto }], ['sem cabeça: esguio', { semCabeca: true, corpo: CORPOS_TRONCO.esguio }]];
      const r = [-38, -92, 84, 70], k = 5.2;
      cfg.forEach(([n, o], i) => { const s = lenhadorTronco(0, o), cv = Pintor.renderizar(s, q), x = 8 + (i % 2) * 450, y0 = 30 + Math.floor(i / 2) * 400; c.drawImage(cv, (r[0] + s.ox) * cv.escala, (r[1] + s.oy) * cv.escala, r[2] * cv.escala, r[3] * cv.escala, x, y0, r[2] * k, r[3] * k); c.fillText(n, x, y0 - 4); });
    }
    if (modo === 'geral') { out.T = {}; V.forEach(([n, fn]) => { out.T[n] = Math.round(medir(() => Pintor.renderizar(fn(), q), 3)); }); }
    return out;
  }, { modo, qual, KM: process.env.KM ? +process.env.KM : 1, TIPOS: process.env.TIPOS ? process.env.TIPOS.split(',') : undefined, PC: process.env.PC === '0' ? false : undefined, RC: process.env.RC === '0' ? false : undefined });
  await p.screenshot({ path: '/tmp/shots/f42b-' + modo + '.png' }); console.log(JSON.stringify(res)); console.log(erros.join('|') || 'sem erros'); await b.close();
})();
