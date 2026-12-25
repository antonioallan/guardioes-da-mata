// Ferramenta de desenvolvimento (fase 3.1): baseline da fase 3 x fase 3.1 — pele, cristais, tecido mate, bordas.
const { chromium } = require(process.env.PW || 'playwright-core'); const fs = require('fs');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const p = await (await b.newContext({ viewport: { width: 1800, height: 1300 } })).newPage(); const erros = []; p.on('pageerror', e => erros.push(e.message));
  await p.goto('about:blank');
  for (const f of ['prototipo/pintor_f3.js', 'prototipo/pintor_partes_f3.js', 'prototipo/lenhador_f3.js', 'prototipo/iara_f3.js', 'src/pintor.js', 'src/pintor_partes.js', 'prototipo/lenhador.js', 'prototipo/iara.js']) await p.addScriptTag({ content: fs.readFileSync(__dirname + '/../' + f, 'utf8') });
  const res = await p.evaluate(() => {
    document.body.style.margin = 0; document.body.innerHTML = '<canvas id="f" width="1800" height="1300"></canvas>'; const c = document.getElementById('f').getContext('2d'); c.fillStyle = '#6fb55a'; c.fillRect(0, 0, 1800, 1300);
    function medir(fn, n) { fn(); const t = performance.now(); for (let i = 0; i < n; i++) fn(); return (performance.now() - t) / n; }
    const lq = { qualidade: 'alta' };
    const sL3 = lenhadorF3(0), sL31 = lenhadorNovo(0), sI3 = iaraF3(0), sI31 = iaraNova(0);
    const L3 = PintorF3.renderizar(sL3, lq), L31 = Pintor.renderizar(sL31, lq), I3 = PintorF3.renderizar(sI3, lq), I31 = Pintor.renderizar(sI31, lq);
    // recortes [personagem, rect em unidades, destino]
    const cortes = [
      ['pele: braço e mão (Iara)', I3, I31, sI3, [-20, -34, 26, 16], 'pele'], ['pele: rosto (Lenhador)', L3, L31, sL3, [-12, -100, 28, 26], 'pele'],
      ['cristais (Iara)', I3, I31, sI3, [-42, -36, 20, 36], 'cristal'], ['tecido mate: manga (Lenhador)', L3, L31, sL3, [-40, -80, 30, 36], 'tecido'],
      ['bordas: machado (Lenhador)', L3, L31, sL3, [34, -118, 34, 40], 'borda'], ['bordas: pedra e água (Iara)', I3, I31, sI3, [-46, -12, 50, 30], 'borda']];
    cortes.forEach(([rot, A, B, sp, r, k], i) => {
      const col = i % 2, row = Math.floor(i / 2), w = 420, h = Math.min(400, w * r[3] / r[2]) * 1, x = col * 900 + 20, y = row * 430 + 40;
      [A, B].forEach((cv, j) => c.drawImage(cv, (r[0] + sp.ox) * cv.escala, (r[1] + sp.oy) * cv.escala, r[2] * cv.escala, r[3] * cv.escala, x + j * 440, y, w, h));
      c.fillStyle = '#fff'; c.font = 'bold 17px sans-serif'; c.fillText(rot + '   [fase 3 | fase 3.1]', x, y - 10);
    });
    const T = {}; [['lenhador', lenhadorF3, lenhadorNovo], ['iara', iaraF3, iaraNova]].forEach(([n, f3, f31]) => { T[n] = { f3: medir(() => PintorF3.renderizar(f3(0), { qualidade: 'padrao' }), 4), f31: medir(() => Pintor.renderizar(f31(0), { qualidade: 'padrao' }), 4) }; const sp = f31(0); Pintor.renderizar(sp, { qualidade: 'padrao' }); const s3 = f3(0); PintorF3.renderizar(s3, { qualidade: 'padrao' }); T[n].metricas3 = s3.metricas; T[n].metricas31 = sp.metricas; T[n].passes = Object.fromEntries(Object.entries(sp.tempos).map(([k, v]) => [k, Math.round(v)])); });
    return T;
  });
  await p.screenshot({ path: '/tmp/shots/f31-comp.png' }); await p.screenshot({ path: __dirname + '/../prototipo/comparacao_fase3_1.png' }); console.log(JSON.stringify(res)); console.log(erros.join('|') || 'sem erros'); await b.close();
})();
