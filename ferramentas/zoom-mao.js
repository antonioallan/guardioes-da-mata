// Ferramenta de desenvolvimento (fase 4.2D): zoom das mãos em configurações escolhidas (CFG = lista de opções do protótipo e REG = recorte).
const { chromium } = require(process.env.PW || 'playwright-core'); const fs = require('fs');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const p = await (await b.newContext({ viewport: { width: 1700, height: 900 } })).newPage(); const erros = []; p.on('pageerror', e => erros.push(e.message)); await p.goto('about:blank');
  const arqs = (process.env.ARQ || 'src/pintor.js,src/pintor_partes.js,src/anatomia.js,prototipo/lenhador.js,prototipo/lenhador_cabeca.js,prototipo/lenhador_tronco.js,prototipo/lenhador_bracos.js').split(',');
  for (const f of arqs) await p.addScriptTag({ content: fs.readFileSync(__dirname + '/../' + f, 'utf8') });
  const cfg = JSON.parse(process.env.CFG || '[{"n":"atual","f":"lenhadorBracos","o":{}}]'), reg = JSON.parse(process.env.REG || '[14,-66,30,26]'), k = +(process.env.K || 11), q = process.env.Q || 'alta';
  await p.evaluate(({ cfg, reg, k, q }) => {
    document.body.style.margin = 0; document.body.innerHTML = '<canvas id="f" width="1700" height="900"></canvas>'; const c = document.getElementById('f').getContext('2d'); c.fillStyle = '#6fb55a'; c.fillRect(0, 0, 1700, 900); c.fillStyle = '#fff'; c.font = 'bold 14px sans-serif';
    cfg.forEach((o, i) => { const fn = window[o.f], opc = Object.assign({}, o.o); if (opc.corpoN) opc.corpo = window[opc.corpoN0 || 'CORPOS_BRACOS'][opc.corpoN]; const s = fn(0, opc); if (o.semCabeca) s.partes = s.partes; const cv = Pintor.renderizar(s, { qualidade: q }); const x = 6 + (i % 4) * (reg[2] * k + 10), y = 24 + Math.floor(i / 4) * (reg[3] * k + 30); c.drawImage(cv, (reg[0] + s.ox) * cv.escala, (reg[1] + s.oy) * cv.escala, reg[2] * cv.escala, reg[3] * cv.escala, x, y, reg[2] * k, reg[3] * k); c.fillText(o.n || '', x + 2, y - 6); });
  }, { cfg, reg, k, q });
  await p.screenshot({ path: process.env.OUT || '/tmp/shots/mao.png' }); console.log(erros.join('|') || 'sem erros'); await b.close();
})();
