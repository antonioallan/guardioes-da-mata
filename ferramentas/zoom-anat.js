// Ferramenta de desenvolvimento (fase 4.1): recortes ampliados do Lenhador anatômico (qualidade alta) + silhueta (alfa) para avaliar contornos.
const { chromium } = require(process.env.PW || 'playwright-core'); const fs = require('fs');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const p = await (await b.newContext({ viewport: { width: 1560, height: 480 } })).newPage(); const erros = []; p.on('pageerror', e => erros.push(e.message));
  await p.goto('about:blank');
  for (const f of ['prototipo/pintor_f321.js', 'prototipo/pintor_partes_f321.js', 'prototipo/lenhador_f321.js', 'src/pintor.js', 'src/pintor_partes.js', 'src/anatomia.js', 'prototipo/lenhador.js', 'prototipo/lenhador_anat.js']) await p.addScriptTag({ content: fs.readFileSync(__dirname + '/../' + f, 'utf8') });
  await p.evaluate((q) => {
    document.body.style.margin = 0; document.body.innerHTML = '<canvas id="f" width="1560" height="480"></canvas>'; const c = document.getElementById('f').getContext('2d'); c.fillStyle = '#6fb55a'; c.fillRect(0, 0, 1560, 480);
    const sB = lenhadorNovo(0), sC = lenhadorAnat(0), B = Pintor.renderizar(sB, { qualidade: q }), C = Pintor.renderizar(sC, { qualidade: q });
    const cortes = [[-46, -86, 46, 56], [6, -86, 46, 56]], k = 8;
    cortes.forEach((r, i) => { [B, C].forEach((cv, j) => { const x = 10 + (i * 2 + j) * (r[2] * k + 12), y = 10; c.drawImage(cv, (r[0] + sB.ox) * cv.escala, (r[1] + sB.oy) * cv.escala, r[2] * cv.escala, r[3] * cv.escala, x, y, r[2] * k, r[3] * k); }); });
  }, process.env.Q || 'alta');
  await p.screenshot({ path: '/tmp/shots/anat-zoom.png' }); console.log(erros.join('|') || 'sem erros'); await b.close();
})();
