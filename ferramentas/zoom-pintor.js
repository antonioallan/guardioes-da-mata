// Ferramenta de desenvolvimento: renderiza um personagem do protótipo bem grande para inspeção de defeitos.
const { chromium } = require(process.env.PW || 'playwright-core'); const fs = require('fs');
(async () => {
  const nome = process.argv[2] || 'lenhador', fase = +(process.argv[3] || 0);
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const p = await (await b.newContext({ viewport: { width: 1100, height: 1000 } })).newPage(); const erros = [];
  p.on('pageerror', e => erros.push(e.message));
  await p.goto('about:blank');
  for (const f of ['src/pintor.js', 'src/pintor_partes.js', 'prototipo/lenhador.js', 'prototipo/iara.js']) await p.addScriptTag({ content: fs.readFileSync(__dirname + '/../' + f, 'utf8') });
  const t = await p.evaluate(([n, ph]) => {
    document.body.style.margin = 0; document.body.innerHTML = '<canvas id="f" width="1100" height="1000"></canvas>'; const c = document.getElementById('f').getContext('2d'); c.fillStyle = '#6fb55a'; c.fillRect(0, 0, 1100, 1000);
    const sp = n === 'lenhador' ? lenhadorNovo(ph) : iaraNova(ph), a = performance.now(), cv = Pintor.renderizar(sp), ms = performance.now() - a;
    const K = 7.2; c.imageSmoothingEnabled = true; c.drawImage(cv, 20, 20, cv.width / cv.escala * K, cv.height / cv.escala * K); return ms;
  }, [nome, fase]);
  await p.screenshot({ path: `/tmp/shots/zoom-${nome}-${fase}.png` }); console.log(t.toFixed(0) + ' ms', erros.join('|') || 'sem erros'); await b.close();
})();
