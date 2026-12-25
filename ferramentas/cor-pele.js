// Ferramenta de desenvolvimento (fase 4.2A.1): cor média da pele (testa, bochechas) original x anatômica, cabeça nua.
const { chromium } = require(process.env.PW || 'playwright-core'); const fs = require('fs');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const p = await (await b.newContext()).newPage(); await p.goto('about:blank');
  for (const f of ['src/pintor.js', 'src/pintor_partes.js', 'src/anatomia.js', 'prototipo/lenhador.js', 'prototipo/lenhador_cabeca.js']) await p.addScriptTag({ content: fs.readFileSync(__dirname + '/../' + f, 'utf8') });
  const r = await p.evaluate((extra) => {
    const CORES = { '#8a5a2c': 1, '#7a4a22': 1, '#f08a24': 1, '#f5a040': 1 }, q = { qualidade: 'padrao' };
    const sB = lenhadorNovo(0); sB.partes = sB.partes.filter(x => !CORES[x.cor]); const sC = lenhadorCabeca(0, Object.assign({ nu: true }, extra));
    const boxes = { testa: [-8, -97, 14, -92], bochechaE: [-13, -82, -6, -77], bochechaD: [7, -82, 15, -77], queixo: [-4, -73, 8, -70] }, out = {};
    [['orig', sB], ['anat', sC]].forEach(([n, s]) => { const cv = Pintor.renderizar(s, q), d = cv.getContext('2d'); out[n] = {}; for (const k in boxes) { const bx = boxes[k], x = Math.round((bx[0] + s.ox) * cv.escala), y = Math.round((bx[1] + s.oy) * cv.escala), w = Math.round((bx[2] - bx[0]) * cv.escala), h = Math.round((bx[3] - bx[1]) * cv.escala), im = d.getImageData(x, y, w, h).data; let r = 0, g = 0, b = 0, c = 0; for (let i = 0; i < im.length; i += 4) if (im[i + 3] > 250) { r += im[i]; g += im[i + 1]; b += im[i + 2]; c++; } out[n][k] = c ? [r / c, g / c, b / c].map(v => Math.round(v)) : null; } });
    return out;
  }, process.env.EXTRA ? JSON.parse(process.env.EXTRA) : {});
  console.log(JSON.stringify(r)); await b.close();
})();
