// Ferramenta de desenvolvimento (fase 4.2A): cabeça nua e com barba, original x anatômica, muito ampliada.
const { chromium } = require(process.env.PW || 'playwright-core'); const fs = require('fs');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const p = await (await b.newContext({ viewport: { width: 1500, height: 760 } })).newPage(); const erros = []; p.on('pageerror', e => erros.push(e.message));
  await p.goto('about:blank');
  for (const f of ['src/pintor.js', 'src/pintor_partes.js', 'src/anatomia.js', 'prototipo/lenhador.js', 'prototipo/lenhador_cabeca.js']) await p.addScriptTag({ content: fs.readFileSync(__dirname + '/../' + f, 'utf8') });
  await p.evaluate(({ extra, mod }) => {
    document.body.style.margin = 0; document.body.innerHTML = '<canvas id="f" width="1500" height="760"></canvas>'; const c = document.getElementById('f').getContext('2d'); c.fillStyle = '#6fb55a'; c.fillRect(0, 0, 1500, 760);
    const CORES = { '#8a5a2c': 1, '#7a4a22': 1, '#f08a24': 1, '#f5a040': 1 }, q = { qualidade: 'alta' };
    const sB = lenhadorNovo(0); sB.partes = sB.partes.filter(x => !CORES[x.cor]); const sC = lenhadorCabeca(0, Object.assign({ nu: true }, extra));
    const B = Pintor.renderizar(sB, q), C = Pintor.renderizar(sC, q), r = [-24, -104, 52, 40], k = 14.2;
    [[B, sB], [C, sC]].forEach(([cv, sp], i) => c.drawImage(cv, (r[0] + sp.ox) * cv.escala, (r[1] + sp.oy) * cv.escala, r[2] * cv.escala, r[3] * cv.escala, 10 + i * 750, 10, r[2] * k, r[3] * k));
  }, { extra: process.env.EXTRA ? JSON.parse(process.env.EXTRA) : {} });
  await p.screenshot({ path: '/tmp/shots/f42a-zoom.png' }); console.log(erros.join('|') || 'sem erros'); await b.close();
})();
