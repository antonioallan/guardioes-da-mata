// Ferramenta de desenvolvimento: retrato do Lenhador (original x acabamento atual 4.2E) em alta qualidade.
const { chromium } = require(process.env.PW || 'playwright-core'); const fs = require('fs');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const p = await (await b.newContext({ viewport: { width: 1400, height: 760 } })).newPage(); await p.goto('about:blank');
  for (const f of ['src/pintor.js', 'src/pintor_partes.js', 'src/anatomia.js', 'prototipo/lenhador.js', 'prototipo/lenhador_cabeca.js', 'prototipo/lenhador_tronco.js', 'prototipo/lenhador_bracos.js', 'prototipo/lenhador_maos.js', 'prototipo/lenhador_maos_f42e.js']) await p.addScriptTag({ content: fs.readFileSync(__dirname + '/../' + f, 'utf8') });
  await p.evaluate(() => { document.body.style.margin = 0; document.body.innerHTML = '<canvas id="f" width="1400" height="760"></canvas>'; const c = document.getElementById('f').getContext('2d'), g = c.createLinearGradient(0, 0, 0, 760); g.addColorStop(0, '#8fcf7a'); g.addColorStop(1, '#5aa04a'); c.fillStyle = g; c.fillRect(0, 0, 1400, 760); c.fillStyle = '#fff'; c.font = 'bold 22px sans-serif';
    const q = { qualidade: 'alta' }, k = 5.2, so = lenhadorNovo(0), sn = lenhadorMaos42E(0, { corpo: CORPOS_MAOS42E.padrao }), O = Pintor.renderizar(so, q), N = Pintor.renderizar(sn, q);
    c.drawImage(O, 60, 70, O.width / O.escala * 3.4, O.height / O.escala * 3.4); c.fillText('Original', 60, 50);
    c.drawImage(N, 560, 10, N.width / N.escala * k, N.height / N.escala * k); c.fillText('Acabamento atual (fase 4.2E)', 560, 40); });
  await p.screenshot({ path: '/home/allan/projetos/pessoal/guardioes-da-mata/prototipo/lenhador_atual_4_2e.png' }); await b.close();
})();
