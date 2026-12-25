// Ferramenta de desenvolvimento (fase 4.2B.1): zoom do ombro (frontal e traseiro) e do pescoço em várias configurações do protótipo do tronco.
const { chromium } = require(process.env.PW || 'playwright-core'); const fs = require('fs');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const p = await (await b.newContext({ viewport: { width: 1700, height: 860 } })).newPage(); const erros = []; p.on('pageerror', e => erros.push(e.message)); await p.goto('about:blank');
  for (const f of ['src/pintor.js', 'src/pintor_partes.js', 'src/anatomia.js', 'prototipo/lenhador.js', 'prototipo/lenhador_cabeca.js', 'prototipo/lenhador_tronco.js']) await p.addScriptTag({ content: fs.readFileSync(__dirname + '/../' + f, 'utf8') });
  const cfg = JSON.parse(process.env.CFG || '[{"n":"atual"}]'), reg = JSON.parse(process.env.REG || '[8,-90,44,44]'), k = +(process.env.K || 9);
  await p.evaluate(({ cfg, reg, k }) => {
    document.body.style.margin = 0; document.body.innerHTML = '<canvas id="f" width="1700" height="860"></canvas>'; const c = document.getElementById('f').getContext('2d'); c.fillStyle = '#6fb55a'; c.fillRect(0, 0, 1700, 860); c.fillStyle = '#fff'; c.font = 'bold 14px sans-serif';
    cfg.forEach((o, i) => { const opc = Object.assign({}, o); if (o.corpoN) opc.corpo = CORPOS_TRONCO[o.corpoN]; const s = o.orig ? lenhadorNovo(0) : lenhadorTronco(0, opc), cv = Pintor.renderizar(s, { qualidade: 'alta' }); const x = 6 + (i % 4) * 420, y = 24 + Math.floor(i / 4) * 420; c.drawImage(cv, (reg[0] + s.ox) * cv.escala, (reg[1] + s.oy) * cv.escala, reg[2] * cv.escala, reg[3] * cv.escala, x, y, reg[2] * k, reg[3] * k); c.fillText(o.n || '', x, y - 6); });
  }, { cfg, reg, k });
  await p.screenshot({ path: process.env.OUT || '/tmp/shots/ombro.png' }); console.log(erros.join('|') || 'sem erros'); await b.close();
})();
