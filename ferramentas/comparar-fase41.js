// Ferramenta de desenvolvimento (fase 4.1): Lenhador original x Lenhador anatômico, regressão de pixels, desempenho e recortes ampliados.
const { chromium } = require(process.env.PW || 'playwright-core'); const fs = require('fs');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const p = await (await b.newContext({ viewport: { width: 1800, height: 1500 } })).newPage(); const erros = []; p.on('pageerror', e => erros.push(e.message)); p.on('console', m => { if (m.type() === 'error') erros.push(m.text()); });
  await p.goto('about:blank');
  for (const f of ['prototipo/pintor_f321.js', 'prototipo/pintor_partes_f321.js', 'prototipo/lenhador_f321.js', 'src/pintor.js', 'src/pintor_partes.js', 'src/anatomia.js', 'prototipo/lenhador.js', 'prototipo/lenhador_anat.js']) await p.addScriptTag({ content: fs.readFileSync(__dirname + '/../' + f, 'utf8') });
  const res = await p.evaluate((qual) => {
    document.body.style.margin = 0; document.body.innerHTML = '<canvas id="f" width="1800" height="1500"></canvas>'; const c = document.getElementById('f').getContext('2d'); c.fillStyle = '#6fb55a'; c.fillRect(0, 0, 1800, 1500);
    function medir(fn, n) { fn(); const t = performance.now(); for (let i = 0; i < n; i++) fn(); return (performance.now() - t) / n; }
    const q = { qualidade: qual }, sA = lenhadorF321(0), sB = lenhadorNovo(0), sC = lenhadorAnat(0);
    const A = PintorF321.renderizar(sA, q), B = Pintor.renderizar(sB, q), C = Pintor.renderizar(sC, q);
    // regressão: original no motor novo x original no motor antigo
    const da = A.getContext('2d').getImageData(0, 0, A.width, A.height).data, db = B.getContext('2d').getImageData(0, 0, B.width, B.height).data; let dif = 0, mx = 0; for (let i = 0; i < da.length; i++) { const d = Math.abs(da[i] - db[i]); if (d) dif++; if (d > mx) mx = d; }
    function pers(cv, sp, x, y, k) { c.drawImage(cv, x - sp.ox * k, y - sp.oy * k, cv.width / cv.escala * k, cv.height / cv.escala * k); }
    pers(B, sB, 110, 150, 1.1); pers(C, sC, 290, 150, 1.1); pers(B, sB, 700, 380, 3.2); pers(C, sC, 1300, 380, 3.2);
    c.fillStyle = '#fff'; c.font = 'bold 15px sans-serif'; c.fillText('normal: original | anatômico', 40, 20); c.fillText('3.2x: original', 560, 20); c.fillText('3.2x: anatômico', 1160, 20);
    const cortes = [['braço de trás', [-46, -86, 46, 56]], ['braço da frente', [6, -86, 46, 56]]];
    cortes.forEach(([rot, r], i) => { const x = 20 + i * 880, y = 520, k = 8.4; [B, C].forEach((cv, j) => c.drawImage(cv, (r[0] + sB.ox) * cv.escala, (r[1] + sB.oy) * cv.escala, r[2] * cv.escala, r[3] * cv.escala, x + j * (r[2] * k * 0.5 + 8), y, r[2] * k * 0.5, r[3] * k * 0.5)); c.fillText(rot + ' (original | anatômico)', x, y - 6); });
    const T = { original: medir(() => Pintor.renderizar(lenhadorNovo(0), q), 4), anatomico: medir(() => Pintor.renderizar(lenhadorAnat(0), q), 4), antigoMotor: medir(() => PintorF321.renderizar(lenhadorF321(0), q), 4) };
    // métricas geométricas dos contornos de braço
    const mets = {}; const tmp = lenhadorAnat(0); Pintor.renderizar(tmp, q); mets.partes = tmp.partes.length; mets.fundidas = tmp.partes.filter(pt => pt.forma.subMap).map(pt => { const h = {}; const m = pt.forma.subMap; for (let i = 0; i < m.idx.length; i++) if (m.idx[i]) h[m.idx[i]] = (h[m.idx[i]] || 0) + 1; return { mat: pt.mat, sub: (pt.sub || []).map(x => x.nome).join('/'), pixels: h }; }); mets.massas = tmp.partes.reduce((n, pt) => n + (pt.massas ? pt.massas.length : 0), 0);
    return { dif, mx, T, mets, A: [A.width, A.height] };
  }, process.env.Q || 'padrao');
  await p.screenshot({ path: '/tmp/shots/f41-comp.png' }); console.log(JSON.stringify(res)); console.log(erros.join('|') || 'sem erros'); await b.close();
})();
