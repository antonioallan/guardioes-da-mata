// Ferramenta de desenvolvimento (fase 4.2A): mesma cabeça com parâmetros de forma e expressão por deslocamento de marcos.
const { chromium } = require(process.env.PW || 'playwright-core'); const fs = require('fs');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const p = await (await b.newContext({ viewport: { width: 1500, height: 480 } })).newPage(); const erros = []; p.on('pageerror', e => erros.push(e.message));
  await p.goto('about:blank');
  for (const f of ['src/pintor.js', 'src/pintor_partes.js', 'src/anatomia.js', 'prototipo/lenhador.js', 'prototipo/lenhador_cabeca.js']) await p.addScriptTag({ content: fs.readFileSync(__dirname + '/../' + f, 'utf8') });
  await p.evaluate(() => {
    document.body.style.margin = 0; document.body.innerHTML = '<canvas id="f" width="1500" height="480"></canvas>'; const c = document.getElementById('f').getContext('2d'); c.fillStyle = '#6fb55a'; c.fillRect(0, 0, 1500, 480);
    const V = [['base', {}], ['zigoma 0,88', { forma: { zigoma: 0.88 } }], ['zigoma 1,12', { forma: { zigoma: 1.12 } }], ['zigoma 1,25', { forma: { zigoma: 1.25 } }], ['zigoma 1,35', { forma: { zigoma: 1.35 } }],
      ['mandíbula 0,85', { forma: { mandibula: 0.85 } }], ['mandíbula 1,2', { forma: { mandibula: 1.2 } }], ['queixo 0,8', { forma: { queixo: 0.8 } }], ['queixo 1,3', { forma: { queixo: 1.3 } }], ['crânio 0,93 + mand. 1,18 + queixo 1,2', { forma: { cranio: 0.93, mandibula: 1.18, queixo: 1.2 } }]];
    const r = [-24, -104, 52, 40], k = 4.0; c.fillStyle = '#fff'; c.font = 'bold 13px sans-serif';
    V.forEach(([n, o], i) => { const s = lenhadorCabeca(0, Object.assign({ nu: true }, o)), cv = Pintor.renderizar(s, { qualidade: 'alta' }); const x = 8 + (i % 5) * 300, y0 = 30 + Math.floor(i / 5) * 230; c.drawImage(cv, (r[0] + s.ox) * cv.escala, (r[1] + s.oy) * cv.escala, r[2] * cv.escala, r[3] * cv.escala, x, y0, r[2] * k * 1.4, r[3] * k * 1.4); c.fillText(n, x, y0 - 4); });
  });
  await p.screenshot({ path: '/tmp/shots/f42a-variantes.png' }); console.log(erros.join('|') || 'sem erros'); await b.close();
})();
