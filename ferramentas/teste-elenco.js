// Ferramenta de desenvolvimento: carrega o jogo, espera os sprites pintados e desenha todo o elenco pelo caminho do jogo (Arte.inimigo/unidade/torre). Uso: PW=... node ferramentas/teste-elenco.js
const { chromium } = require(process.env.PW || 'playwright-core'); const out = process.env.OUT || '/tmp/shots';
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] }); const p = await (await b.newContext({ viewport: { width: 1600, height: 900 } })).newPage(); const erros = [], t0 = Date.now();
  p.on('console', m => { if (m.type() === 'error') erros.push(m.text()); }); p.on('pageerror', e => erros.push('EXC ' + e.message));
  await p.goto('file://' + __dirname + '/../dist/index.html'); await p.waitForFunction(() => ArtePintada.pronto() >= 1, null, { timeout: 180000 }); console.log('sprites prontos em', Date.now() - t0, 'ms');
  await p.evaluate(() => {
    document.body.innerHTML = '<canvas id="f" width="1600" height="900"></canvas>'; const c = document.getElementById('f').getContext('2d'); c.fillStyle = '#6fb55a'; c.fillRect(0, 0, 1600, 900);
    const E = ['cacador', 'motoqueiro', 'lenhador', 'drone', 'mecanico', 'trator', 'mapinguari', 'minhocao', 'lobisomem', 'cuca', 'cuca_falsa'], U = ['curupira', 'queixada', 'onca', 'lobisomem'], T = ['saci', 'iara', 'boitata', 'caipora'];
    E.forEach((k, i) => { c.save(); c.translate(90 + (i % 6) * 260, 230 + Math.floor(i / 6) * 300); c.scale(1.4, 1.4); Arte.helpers.sombra(c, 20, 7); Arte.inimigo(c, k, 0.3, { face: 1, andando: true }); c.restore(); });
    U.forEach((k, i) => { c.save(); c.translate(90 + i * 200, 660); c.scale(1.6, 1.6); Arte.unidade(c, k, 0.3, { face: 1, andando: true }); c.restore(); });
    T.forEach((k, i) => { c.save(); c.translate(1000 + i * 150, 700); c.scale(1.2, 1.2); Arte.torre(c, k, 3, null, 0.3, {}); c.restore(); });
  });
  await p.screenshot({ path: out + '/elenco-pintado.png' }); console.log('erros:', erros.length ? erros.join(' | ') : 'nenhum'); await b.close();
})();
