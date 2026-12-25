// Ferramenta de desenvolvimento: antes (fase 2.5) x depois (fase 2.6): personagem inteiro, rosto, mão e cabelo.
const { chromium } = require(process.env.PW || 'playwright-core'); const fs = require('fs');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const p = await (await b.newContext({ viewport: { width: 1700, height: 1500 } })).newPage(); const erros = []; p.on('pageerror', e => erros.push(e.message));
  await p.goto('about:blank');
  for (const f of ['prototipo/pintor_f25.js', 'src/pintor.js', 'src/pintor_partes.js', 'prototipo/lenhador_f25.js', 'prototipo/iara_f25.js', 'prototipo/lenhador.js', 'prototipo/iara.js']) await p.addScriptTag({ content: fs.readFileSync(__dirname + '/../' + f, 'utf8') });
  const res = await p.evaluate(() => {
    document.body.style.margin = 0; document.body.innerHTML = '<canvas id="f" width="1700" height="1500"></canvas>'; const c = document.getElementById('f').getContext('2d'); c.fillStyle = '#6fb55a'; c.fillRect(0, 0, 1700, 1500);
    function tempo(fn) { fn(); const t = performance.now(); for (let i = 0; i < 4; i++) fn(); return (performance.now() - t) / 4; }
    const T = {};
    const ch = [['lenhador', lenhadorF25, lenhadorNovo, PintorF25, 52, 120, { face: [-20, -106, 48, 40], mao: [18, -64, 30, 30], cab: [-34, -118, 70, 60] }], ['iara', iaraF25, iaraNova, PintorF25, 54, 96, { face: [-16, -82, 32, 40], mao: [-20, -34, 40, 28], cab: [-34, -82, 68, 84] }]];
    function recorte(cv, ox, oy, r, x, y, w, h) { const e = cv.escala, sw = r[2] * e, sh = r[3] * e; c.drawImage(cv, (r[0] + ox) * e, (r[1] + oy) * e, sw, sh, x, y, w, h); }
    ch.forEach(([nome, antes, depois, motorAntes, ox, oy, R], row) => {
      const A = motorAntes.renderizar(antes(0), 3), Dp = Pintor.renderizar(depois(0), 3); A.escala = A.escala || 1.5;
      T[nome] = { antes: tempo(() => motorAntes.renderizar(antes(0), 3)), depois: tempo(() => Pintor.renderizar(depois(0), 3)), partes: depois(0).partes.length, partesAntes: antes(0).partes.length };
      const y0 = row * 750, K = 3.1;
      c.drawImage(A, 10, y0 + 30, A.width / A.escala * K, A.height / A.escala * K); c.drawImage(Dp, 380, y0 + 30, Dp.width / Dp.escala * K, Dp.height / Dp.escala * K);
      [['face', 'rosto'], ['mao', 'mão'], ['cab', 'cabelo']].forEach(([k, rot], j) => { const r = R[k], sc = Math.min(330 / r[2], 220 / r[3]), w = r[2] * sc, h = r[3] * sc, yy = y0 + 30 + j * 238; recorte(A, ox, oy, r, 770, yy, w, h); recorte(Dp, ox, oy, r, 1240, yy, w, h); c.fillStyle = '#fff'; c.font = 'bold 18px sans-serif'; c.fillText(rot, 770, yy + 16); });
    });
    c.fillStyle = '#fff'; c.font = 'bold 22px sans-serif'; c.fillText('fase 2.5', 120, 22); c.fillText('fase 2.6', 500, 22); c.fillText('antes (2.5)', 900, 22); c.fillText('depois (2.6)', 1370, 22);
    return T;
  });
  await p.screenshot({ path: '/tmp/shots/f26-comp.png' }); await p.screenshot({ path: __dirname + '/../prototipo/comparacao_fase2_6.png' }); console.log(JSON.stringify(res), erros.join('|') || 'sem erros'); await b.close();
})();
