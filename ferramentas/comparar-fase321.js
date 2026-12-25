// Ferramenta de desenvolvimento (fase 3.2): baseline (3.2) x fase 3.2.1, em tamanho normal de jogo e ampliado.
const { chromium } = require(process.env.PW || 'playwright-core'); const fs = require('fs');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const p = await (await b.newContext({ viewport: { width: 1800, height: 1900 } })).newPage(); const erros = []; p.on('pageerror', e => erros.push(e.message));
  await p.goto('about:blank');
  for (const f of ['prototipo/pintor_f32.js', 'prototipo/pintor_partes_f32.js', 'prototipo/lenhador_f32.js', 'prototipo/iara_f32.js', 'src/pintor.js', 'src/pintor_partes.js', 'prototipo/lenhador.js', 'prototipo/iara.js']) await p.addScriptTag({ content: fs.readFileSync(__dirname + '/../' + f, 'utf8') });
  const res = await p.evaluate(() => {
    document.body.style.margin = 0; document.body.innerHTML = '<canvas id="f" width="1800" height="1900"></canvas>'; const c = document.getElementById('f').getContext('2d'); c.fillStyle = '#6fb55a'; c.fillRect(0, 0, 1800, 1900);
    function medir(fn, n) { fn(); const t = performance.now(); for (let i = 0; i < n; i++) fn(); return (performance.now() - t) / n; }
    const q = { qualidade: 'padrao' }, sL1 = lenhadorF32(0), sL2 = lenhadorNovo(0), sI1 = iaraF32(0), sI2 = iaraNova(0);
    const L1 = PintorF32.renderizar(sL1, q), L2 = Pintor.renderizar(sL2, q), I1 = PintorF32.renderizar(sI1, q), I2 = Pintor.renderizar(sI2, q);
    // linha 1: tamanho normal (1,1 px/unidade) e 2x; linha 2..: recortes em tamanho normal x3
    function pers(cv, sp, x, y, k) { c.drawImage(cv, x - sp.ox * k, y - sp.oy * k, cv.width / cv.escala * k, cv.height / cv.escala * k); }
    [[L1, sL1, 90], [L2, sL2, 250], [I1, sI1, 470], [I2, sI2, 650]].forEach(([cv, sp, x]) => pers(cv, sp, x, 150, 1.1));
    [[L1, sL1, 1000], [L2, sL2, 1330]].forEach(([cv, sp, x]) => pers(cv, sp, x, 330, 2.6));
    c.fillStyle = '#fff'; c.font = 'bold 15px sans-serif'; c.fillText('tamanho normal: Lenhador 3.2 | 3.2.1 | Iara 3.2 | 3.2.1', 60, 20); c.fillText('2.6 px/unid.: 3.2 | 3.2.1', 1000, 20);
    const cortes = [['fivela (Lenhador)', L1, L2, sL1, [-8, -42, 22, 18]], ['rosto (Lenhador)', L1, L2, sL1, [-20, -106, 46, 36]], ['cristais (Iara)', I1, I2, sI1, [-44, -40, 30, 40]], ['rosto e mãos (Iara)', I1, I2, sI1, [-18, -80, 36, 66]], ['mão no cabo (contato/oclusão)', L1, L2, sL1, [18, -66, 28, 26]], ['braço e mão (Iara)', I1, I2, sI1, [-20, -36, 40, 24]]];
    cortes.forEach(([rot, A, B, sp, r], i) => { const x = 20 + (i % 2) * 900, y = 400 + Math.floor(i / 2) * 470, k = Math.min(430 / r[2], 400 / r[3]); [A, B].forEach((cv, j) => c.drawImage(cv, (r[0] + sp.ox) * cv.escala, (r[1] + sp.oy) * cv.escala, r[2] * cv.escala, r[3] * cv.escala, x + j * (r[2] * k + 10), y, r[2] * k, r[3] * k)); c.fillStyle = '#fff'; c.font = 'bold 16px sans-serif'; c.fillText(rot + '   [3.2 | 3.2.1]', x, y - 8); });
    const T = {}; [['lenhador', lenhadorF32, lenhadorNovo], ['iara', iaraF32, iaraNova]].forEach(([n, f1, f2]) => { T[n] = { f32: medir(() => PintorF32.renderizar(f1(0), q), 4), f321: medir(() => Pintor.renderizar(f2(0), q), 4) }; const sp = f2(0); Pintor.renderizar(sp, q); T[n].bordas = sp.bordas; T[n].prof = sp.profundidade; T[n].passes = Object.fromEntries(Object.entries(sp.tempos).map(([k, v]) => [k, Math.round(v)])); });
    return T;
  });
  await p.screenshot({ path: '/tmp/shots/f321-comp.png' }); console.log(JSON.stringify(res)); console.log(erros.join('|') || 'sem erros'); await b.close();
})();
