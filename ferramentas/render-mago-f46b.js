// Ferramenta de desenvolvimento (fase 4.6B): renderiza o mago (completo, cabeça ampliada, mãos e 1x/1,4x/2x). Grava prototipo/mago_f46b*.png.
const { chromium } = require(process.env.PW || 'playwright-core'); const fs = require('fs'); const R = __dirname + '/../', OUT = process.env.OUT || R + 'prototipo/';
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] }); const p = await (await b.newContext()).newPage(); const erros = []; p.on('pageerror', e => erros.push(e.message)); await p.goto('about:blank');
  for (const f of ['src/pintor.js', 'src/pintor_partes.js', 'src/anatomia.js', 'prototipo/acessorios_f46a.js', 'prototipo/mago_f46b.js']) await p.addScriptTag({ content: fs.readFileSync(R + f, 'utf8') });
  const o = await p.evaluate(() => {
    const out = {}, q = { qualidade: 'alta' }, qn = { qualidade: 'padrao' }, s = magoNovo46B(0, {}), r = Pintor.renderizar(s, q), rn = Pintor.renderizar(magoNovo46B(0, {}), qn);
    const mk = (w, h) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const c = cv.getContext('2d'); c.fillStyle = '#6fb55a'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = 'bold 14px sans-serif'; return [cv, c]; };
    const crop = (c, cv, reg, k, x, y) => c.drawImage(cv, (reg[0] + s.ox) * cv.escala, (reg[1] + s.oy) * cv.escala, reg[2] * cv.escala, reg[3] * cv.escala, x, y, reg[2] * k, reg[3] * k);
    { const [cv, c] = mk(1480, 700); c.drawImage(r, 10, 10, r.width / r.escala * 3.9, r.height / r.escala * 3.9); crop(c, r, [-30, -145, 62, 82], 8.2, 560, 10);
      [[1, 1080, 40], [1.4, 1080, 190], [2, 1230, 120]].forEach(([k, x, y]) => c.drawImage(rn, x, y + (k === 2 ? 0 : 0), rn.width / rn.escala * k, rn.height / rn.escala * k)); c.fillText('1x / 1,4x / 2x', 1080, 24); out.completo = cv.toDataURL(); }
    { const [cv, c] = mk(1300, 560); crop(c, r, [-45, -80, 100, 60], 6.4, 10, 20); out.maos_tronco = cv.toDataURL(); }
    out.pecas = s.partes.length; return out;
  });
  fs.writeFileSync(OUT + 'mago_f46b.png', Buffer.from(o.completo.split(',')[1], 'base64')); fs.writeFileSync(OUT + 'mago_f46b_corpo.png', Buffer.from(o.maos_tronco.split(',')[1], 'base64'));
  console.log(o.pecas + ' peças', erros.join('|') || 'sem erros'); await b.close();
})();
