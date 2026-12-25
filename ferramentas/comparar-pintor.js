// Ferramenta de desenvolvimento: motor v1 (fase 1) x motor v2 com as mesmas formas x motor v2 com formas melhoradas.
const { chromium } = require(process.env.PW || 'playwright-core'); const fs = require('fs');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const p = await (await b.newContext({ viewport: { width: 1800, height: 1000 } })).newPage(); const erros = [];
  p.on('pageerror', e => erros.push(e.message)); p.on('console', m => { if (m.type() === 'error') erros.push(m.text()); });
  await p.goto('file://' + __dirname + '/../dist/index.html'); await p.waitForTimeout(300);
  for (const f of ['prototipo/pintor_v1.js', 'src/pintor.js', 'prototipo/lenhador_v1.js', 'prototipo/iara_v1.js', 'prototipo/lenhador.js', 'prototipo/iara.js']) await p.addScriptTag({ content: fs.readFileSync(__dirname + '/../' + f, 'utf8') });
  const r = await p.evaluate(() => {
    document.body.innerHTML = '<canvas id="f" width="1800" height="1000"></canvas>'; const c = document.getElementById('f').getContext('2d'); c.fillStyle = '#6fb55a'; c.fillRect(0, 0, 1800, 1000);
    function tempo(fn, n) { fn(); const t = performance.now(); for (let i = 0; i < n; i++) fn(); return (performance.now() - t) / n; }
    const K = 3.6, res = {};
    const itens = [['lenhador', lenhadorV1, lenhadorNovo, 110], ['iara', iaraV1, iaraNova, 100]];
    itens.forEach(([nome, v1, v2, base], row) => {
      const s1 = v1(0), cv1 = PintorV1.renderizar(s1, 2), s2 = v1(0), cv2 = Pintor.renderizar(s2), s3 = v2(0), cv3 = Pintor.renderizar(s3);
      res[nome] = { v1: tempo(() => PintorV1.renderizar(v1(0), 2), 3), v2mesmas: tempo(() => Pintor.renderizar(v1(0)), 3), v2novas: tempo(() => Pintor.renderizar(v2(0)), 3) };
      const y0 = 80 + row * 470;
      [[cv1, 2, s1, 20], [cv2, cv2.escala, s2, 400], [cv3, cv3.escala, s3, 780]].forEach(([cv, esc, sp, x]) => { c.drawImage(cv, x, y0 + sp.oy * K - sp.oy * K + (base ? 0 : 0) + 20, cv.width / esc * K * 0.62, cv.height / esc * K * 0.62); });
      // tamanho de jogo (≈1.1 px/unidade): três versões lado a lado
      [[cv1, 2], [cv2, cv2.escala], [cv3, cv3.escala]].forEach(([cv, esc], k) => c.drawImage(cv, 1180 + k * 190, y0 + 20, cv.width / esc * 1.15, cv.height / esc * 1.15));
    });
    c.fillStyle = '#fff'; c.font = 'bold 20px sans-serif'; c.fillText('v1 (atual)', 120, 40); c.fillText('v2 — mesmas formas (só o motor)', 440, 40); c.fillText('v2 — motor + formas melhoradas', 830, 40); c.fillText('tamanho de jogo: v1 | v2 mesmas formas | v2 novas', 1180, 40);
    return res;
  });
  await p.screenshot({ path: '/tmp/shots/pintor-comparacao.png' }); console.log(JSON.stringify(r), erros.join('|') || 'sem erros'); await b.close();
})();
