// Ferramenta de desenvolvimento (fase 4.2A.1): montagem antes/depois (4.2A x 4.2A.1) com cabeça nua e personagem completo.
const { chromium } = require(process.env.PW || 'playwright-core'); const fs = require('fs');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const p = await (await b.newContext({ viewport: { width: 1500, height: 1180 } })).newPage(); const erros = []; p.on('pageerror', e => erros.push(e.message)); await p.goto('about:blank');
  for (const f of ['src/pintor.js', 'src/pintor_partes.js', 'src/anatomia.js', 'prototipo/lenhador.js', 'prototipo/lenhador_cabeca.js']) await p.addScriptTag({ content: fs.readFileSync(__dirname + '/../' + f, 'utf8') });
  const antes = 'data:image/png;base64,' + fs.readFileSync(__dirname + '/../prototipo/cabeca_zoom_fase4_2a.png').toString('base64');
  await p.evaluate(async (antes) => {
    document.body.style.margin = 0; document.body.innerHTML = '<canvas id="f" width="1500" height="1180"></canvas>'; const c = document.getElementById('f').getContext('2d'); c.fillStyle = '#6fb55a'; c.fillRect(0, 0, 1500, 1180); c.fillStyle = '#fff'; c.font = 'bold 15px sans-serif';
    const im = new Image(); im.src = antes; await im.decode();
    c.drawImage(im, 750, 0, 750, 580, 0, 24, 750, 580); c.fillText('ANTES (4.2A): cabeça nua', 8, 18);
    const CORES = { '#8a5a2c': 1, '#7a4a22': 1, '#f08a24': 1, '#f5a040': 1 }, q = { qualidade: 'alta' }, sC = lenhadorCabeca(0, { nu: true }), C = Pintor.renderizar(sC, q), r = [-24, -104, 52, 40], k = 14.2;
    c.drawImage(C, (r[0] + sC.ox) * C.escala, (r[1] + sC.oy) * C.escala, r[2] * C.escala, r[3] * C.escala, 760, 24, r[2] * k, r[3] * k); c.fillText('DEPOIS (4.2A.1): cabeça nua', 768, 18);
    const sB = lenhadorNovo(0), sF = lenhadorCabeca(0, {}), B = Pintor.renderizar(sB, q), F = Pintor.renderizar(sF, q), rr = [-26, -118, 56, 60], kk = 7.2;
    [[B, sB, 'original (completo)'], [F, sF, 'anatômica 4.2A.1 (completo)']].forEach(([cv, sp, n], i) => { c.drawImage(cv, (rr[0] + sp.ox) * cv.escala, (rr[1] + sp.oy) * cv.escala, rr[2] * cv.escala, rr[3] * cv.escala, 10 + i * 430, 640, rr[2] * kk, rr[3] * kk); c.fillText(n, 10 + i * 430, 634); });
    // tamanho normal (1,1 px/unid.) lado a lado
    const qn = { qualidade: 'padrao' }, Bn = Pintor.renderizar(lenhadorNovo(0), qn), Fn = Pintor.renderizar(lenhadorCabeca(0, {}), qn), sp0 = lenhadorNovo(0);
    [[Bn, 0], [Fn, 1]].forEach(([cv, i]) => c.drawImage(cv, 900 + i * 220 - sp0.ox * 1.3, 700 - sp0.oy * 1.3, cv.width / cv.escala * 1.3, cv.height / cv.escala * 1.3)); c.fillText('tamanho normal (original | anatômica)', 900, 634);
  }, antes);
  await p.screenshot({ path: '/tmp/shots/f42a1-antesdepois.png' }); console.log(erros.join('|') || 'sem erros'); await b.close();
})();
