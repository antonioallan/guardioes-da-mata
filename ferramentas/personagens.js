// Ferramenta de desenvolvimento: folha grande com todos os personagens para revisar a arte.
const { chromium } = require(process.env.PW || 'playwright-core');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const p = await (await b.newContext({ viewport: { width: 1600, height: 900 } })).newPage();
  const erros = []; p.on('pageerror', e => erros.push(e.message));
  await p.goto('file://' + __dirname + '/../dist/index.html'); await p.waitForTimeout(300);
  const grupo = process.argv[2] || 'inimigos';
  await p.evaluate(g => {
    document.body.innerHTML = '<canvas id="f" width="1600" height="900"></canvas>'; const c = document.getElementById('f').getContext('2d');
    c.fillStyle = '#6fb55a'; c.fillRect(0, 0, 1600, 900);
    const lista = { inimigos: ['cacador', 'motoqueiro', 'lenhador', 'drone', 'mecanico', 'trator'], chefes: ['mapinguari', 'minhocao', 'lobisomem', 'cuca'], unidades: ['curupira', 'queixada', 'onca', 'lobisomem'], torres: ['saci', 'iara', 'boitata', 'caipora'] }[g];
    const S = g === 'chefes' ? 2.2 : 3;
    lista.forEach((k, i) => {
      c.save(); c.translate(130 + (i % 4) * 380, 330 + Math.floor(i / 4) * 420); c.scale(S, S);
      if (g === 'inimigos' || g === 'chefes') { Arte.helpers.sombra(c, 20, 7); Arte.inimigo(c, k, 0.3, { face: 1, andando: true }); }
      else if (g === 'unidades') { Arte.unidade(c, k, 0.3, { face: 1, andando: true }); }
      else { Arte.torre(c, k, 3, null, 0.3, {}); }
      c.restore();
    });
  }, grupo);
  await p.screenshot({ path: `/tmp/shots/pers-${grupo}.png` }); console.log(erros.join('|') || 'ok'); await b.close();
})();
