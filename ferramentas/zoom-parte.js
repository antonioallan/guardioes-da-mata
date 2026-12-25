// Ferramenta de desenvolvimento: renderiza só um rosto e uma mão grandes para inspecionar os construtores.
const { chromium } = require(process.env.PW || 'playwright-core'); const fs = require('fs');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const p = await (await b.newContext({ viewport: { width: 1200, height: 560 } })).newPage(); const erros = []; p.on('pageerror', e => erros.push(e.message));
  await p.goto('about:blank');
  for (const f of ['src/pintor.js', 'src/pintor_partes.js']) await p.addScriptTag({ content: fs.readFileSync(__dirname + '/../' + f, 'utf8') });
  await p.evaluate(() => {
    document.body.style.margin = 0; document.body.innerHTML = '<canvas id="f" width="1200" height="560"></canvas>'; const c = document.getElementById('f').getContext('2d'); c.fillStyle = '#6fb55a'; c.fillRect(0, 0, 1200, 560);
    const f = Pintor.forma, PELE = '#f9d4ac', PS = '#ecb88f';
    function cara(cfg, x) {
      const R = Pintor.Rosto(Object.assign({ cx: 0, cy: -5, larg: 24, alt: 28, pele: cfg.pele, pele2: PS }, cfg.rosto));
      const partes = R.altura.concat([{ mat: 'pele', cor: cfg.pele, forma: f.organica([[0, -22], [-11, -17], [-13, -5], [-9, 6], [0, 11], [9, 6], [13, -5], [11, -17]], 0.55), vol: 1.1, eixo: 1.4, usaRelevo: true, textura: R.tinta }]).concat(R.feicoes);
      const cv = Pintor.renderizar({ w: 44, h: 46, ox: 22, oy: 28, seed: 4, contorno: 0.9, partes }); c.drawImage(cv, x, 10, cv.width / cv.escala * 8, cv.height / cv.escala * 8);
    }
    cara({ pele: PELE, rosto: { expressao: 'doce', iris: '#2a78bd', cilios: true, labio: '#d2606c', sobr: '#2c2050' } }, 10);
    cara({ pele: '#f0b88a', rosto: { expressao: 'bravo', iris: '#6a4222', sobr: '#4a2a14', boca: { visivel: true } } }, 400);
    [[0.0, 1, 0], [0.9, 1, 0], [0.9, -1, 0]].forEach((m, i) => {
      const partes = Pintor.Mao({ x: 0, y: 0, ang: -0.3, k: 1, pele: PELE, pele2: PS, curl: m[0], lado: m[1] });
      const cv = Pintor.renderizar({ w: 34, h: 34, ox: 12, oy: 20, seed: 6, contorno: 0.9, partes }); c.drawImage(cv, 800 + (i % 2) * 190, 10 + Math.floor(i / 2) * 270, cv.width / cv.escala * 5.5, cv.height / cv.escala * 5.5);
    });
  });
  await p.screenshot({ path: '/tmp/shots/partes.png' }); console.log(erros.join('|') || 'sem erros'); await b.close();
})();
