// Ferramenta de desenvolvimento (fase 4.2A): cabeça original x cabeça anatômica (com barba/chapéu e "nua"), regressão, desempenho.
const { chromium } = require(process.env.PW || 'playwright-core'); const fs = require('fs');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const p = await (await b.newContext({ viewport: { width: 1800, height: 1250 } })).newPage(); const erros = []; p.on('pageerror', e => erros.push(e.message)); p.on('console', m => { if (m.type() === 'error') erros.push(m.text()); });
  await p.goto('about:blank');
  for (const f of ['prototipo/pintor_f321.js', 'prototipo/pintor_partes_f321.js', 'prototipo/lenhador_f321.js', 'src/pintor.js', 'src/pintor_partes.js', 'src/anatomia.js', 'prototipo/lenhador.js', 'prototipo/lenhador_cabeca.js']) await p.addScriptTag({ content: fs.readFileSync(__dirname + '/../' + f, 'utf8') });
  const res = await p.evaluate(({ qual, extra }) => {
    document.body.style.margin = 0; document.body.innerHTML = '<canvas id="f" width="1800" height="1250"></canvas>'; const c = document.getElementById('f').getContext('2d'); c.fillStyle = '#6fb55a'; c.fillRect(0, 0, 1800, 1250);
    function medir(fn, n) { fn(); const t = performance.now(); for (let i = 0; i < n; i++) fn(); return (performance.now() - t) / n; }
    const q = { qualidade: qual }, CORES = { '#8a5a2c': 1, '#7a4a22': 1, '#f08a24': 1, '#f5a040': 1 };
    function nu(s) { s.partes = s.partes.filter(x => !CORES[x.cor]); return s; }
    const sA = lenhadorF321(0), sB = lenhadorNovo(0), sC = lenhadorCabeca(0, extra), sBn = nu(lenhadorNovo(0)), sCn = lenhadorCabeca(0, Object.assign({ nu: true }, extra));
    const A = PintorF321.renderizar(sA, q), B = Pintor.renderizar(sB, q), C = Pintor.renderizar(sC, q), Bn = Pintor.renderizar(sBn, q), Cn = Pintor.renderizar(sCn, q);
    const da = A.getContext('2d').getImageData(0, 0, A.width, A.height).data, db = B.getContext('2d').getImageData(0, 0, B.width, B.height).data; let dif = 0; for (let i = 0; i < da.length; i++) if (da[i] !== db[i]) dif++;
    function pers(cv, sp, x, y, k) { c.drawImage(cv, x - sp.ox * k, y - sp.oy * k, cv.width / cv.escala * k, cv.height / cv.escala * k); }
    pers(B, sB, 100, 150, 1.1); pers(C, sC, 280, 150, 1.1);
    c.fillStyle = '#fff'; c.font = 'bold 15px sans-serif'; c.fillText('normal: original | anatômico', 40, 20);
    const r = [-24, -118, 52, 54], k = 8.2; // recorte da cabeça
    [[B, sB, 'original (com barba/chapéu)'], [C, sC, 'anatômica (com barba/chapéu)'], [Bn, sBn, 'original nua'], [Cn, sCn, 'anatômica nua']].forEach(([cv, sp, rot], i) => { const x = 20 + (i % 2) * 450, y = 60 + Math.floor(i / 2) * 470; c.drawImage(cv, (r[0] + sp.ox) * cv.escala, (r[1] + sp.oy) * cv.escala, r[2] * cv.escala, r[3] * cv.escala, x, y, r[2] * k, r[3] * k); c.fillText(rot, x, y - 6); });
    [[B, sB], [C, sC]].forEach(([cv, sp], i) => pers(cv, sp, 1130 + i * 330, 460, 3.0));
    const T = { original: medir(() => Pintor.renderizar(lenhadorNovo(0), q), 4), cabeca: medir(() => Pintor.renderizar(lenhadorCabeca(0, extra), q), 4) };
    const hd = lenhadorCabeca(0, extra).partes.filter(x => x.massas && x.anatomia); return { dif, T, massas: hd.length ? hd[0].massas.length : 0 };
  }, { qual: process.env.Q || 'alta', extra: process.env.EXTRA ? JSON.parse(process.env.EXTRA) : {} });
  await p.screenshot({ path: '/tmp/shots/f42a-comp.png' }); console.log(JSON.stringify(res)); console.log(erros.join('|') || 'sem erros'); await b.close();
})();
