// Ferramenta de desenvolvimento (fase 3.2): baseline (3.1) x fase 3.2, em tamanho normal de jogo e ampliado.
const { chromium } = require(process.env.PW || 'playwright-core'); const fs = require('fs');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const p = await (await b.newContext({ viewport: { width: 1800, height: 1500 } })).newPage(); const erros = []; p.on('pageerror', e => erros.push(e.message));
  await p.goto('about:blank');
  for (const f of ['prototipo/pintor_f31.js', 'prototipo/pintor_partes_f31.js', 'prototipo/lenhador_f31.js', 'prototipo/iara_f31.js', 'src/pintor.js', 'src/pintor_partes.js', 'prototipo/lenhador.js', 'prototipo/iara.js']) await p.addScriptTag({ content: fs.readFileSync(__dirname + '/../' + f, 'utf8') });
  const res = await p.evaluate(() => {
    document.body.style.margin = 0; document.body.innerHTML = '<canvas id="f" width="1800" height="1500"></canvas>'; const c = document.getElementById('f').getContext('2d'); c.fillStyle = '#6fb55a'; c.fillRect(0, 0, 1800, 1500);
    function medir(fn, n) { fn(); const t = performance.now(); for (let i = 0; i < n; i++) fn(); return (performance.now() - t) / n; }
    const q = { qualidade: 'padrao' }, sL1 = lenhadorF31(0), sL2 = lenhadorNovo(0), sI1 = iaraF31(0), sI2 = iaraNova(0);
    const L1 = PintorF31.renderizar(sL1, q), L2 = Pintor.renderizar(sL2, q), I1 = PintorF31.renderizar(sI1, q), I2 = Pintor.renderizar(sI2, q);
    // linha 1: tamanho normal (1,1 px/unidade) e 2x; linha 2..: recortes em tamanho normal x3
    function pers(cv, sp, x, y, k) { c.drawImage(cv, x - sp.ox * k, y - sp.oy * k, cv.width / cv.escala * k, cv.height / cv.escala * k); }
    [[L1, sL1, 90], [L2, sL2, 250], [I1, sI1, 470], [I2, sI2, 650]].forEach(([cv, sp, x]) => pers(cv, sp, x, 150, 1.1));
    [[L1, sL1, 1000], [L2, sL2, 1330]].forEach(([cv, sp, x]) => pers(cv, sp, x, 330, 2.6));
    c.fillStyle = '#fff'; c.font = 'bold 15px sans-serif'; c.fillText('tamanho normal: Lenhador 3.1 | 3.2 | Iara 3.1 | 3.2', 60, 20); c.fillText('2.6 px/unid.: 3.1 | 3.2', 1000, 20);
    const cortes = [['fivela e machado (Lenhador)', L1, L2, sL1, [-8, -118, 80, 100]], ['rosto (Lenhador)', L1, L2, sL1, [-20, -106, 46, 36]], ['cristais (Iara)', I1, I2, sI1, [-44, -40, 30, 40]], ['rosto e mãos (Iara)', I1, I2, sI1, [-18, -80, 36, 66]]];
    cortes.forEach(([rot, A, B, sp, r], i) => { const x = 20 + (i % 2) * 900, y = 400 + Math.floor(i / 2) * 560, k = Math.min(430 / r[2], 500 / r[3]); [A, B].forEach((cv, j) => c.drawImage(cv, (r[0] + sp.ox) * cv.escala, (r[1] + sp.oy) * cv.escala, r[2] * cv.escala, r[3] * cv.escala, x + j * (r[2] * k + 10), y, r[2] * k, r[3] * k)); c.fillStyle = '#fff'; c.font = 'bold 16px sans-serif'; c.fillText(rot + '   [3.1 | 3.2]', x, y - 8); });
    const T = {}; [['lenhador', lenhadorF31, lenhadorNovo], ['iara', iaraF31, iaraNova]].forEach(([n, f1, f2]) => { T[n] = { f31: medir(() => PintorF31.renderizar(f1(0), q), 4), f32: medir(() => Pintor.renderizar(f2(0), q), 4) }; const sp = f2(0); Pintor.renderizar(sp, q); T[n].bordas = sp.bordas; T[n].passes = Object.fromEntries(Object.entries(sp.tempos).map(([k, v]) => [k, Math.round(v)])); });
    return T;
  });
  await p.screenshot({ path: '/tmp/shots/f32-comp.png' }); console.log(JSON.stringify(res)); console.log(erros.join('|') || 'sem erros'); await b.close();
})();
