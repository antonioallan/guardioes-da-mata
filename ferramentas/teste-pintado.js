// Ferramenta de desenvolvimento: abre dist/index.html, espera os sprites pintados, põe uma Iara e Lenhadores na fase 1 e tira capturas. Uso: PW=... node ferramentas/teste-pintado.js [vetor]
const { chromium } = require(process.env.PW || 'playwright-core'); const out = process.env.OUT || '/tmp/shots', vetor = process.argv[2] === 'vetor';
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] }); const p = await (await b.newContext({ viewport: { width: 1280, height: 720 } })).newPage(); const erros = [], t0 = Date.now();
  p.on('console', m => { if (m.type() === 'error') erros.push(m.text()); }); p.on('pageerror', e => erros.push('EXC ' + e.message));
  await p.goto('file://' + __dirname + '/../dist/index.html' + (vetor ? '?vetor=1' : '')); 
  if (!vetor) await p.waitForFunction(() => ArtePintada.pronto() >= 1, null, { timeout: 120000 });
  console.log('sprites prontos em', Date.now() - t0, 'ms');
  await p.evaluate(() => { UI.jogar(0); const g = UI.jogo; g.moedas = 9999; const livres = g.pontos.filter(q => !q.torre); g.construir(g.pontos.indexOf(livres[0]), 'iara'); g.construir(g.pontos.indexOf(livres[1]), 'saci'); for (let i = 0; i < 4; i++) { const e = g.criarInimigo('lenhador', 0); e.dist = 60 + i * 55; g.inimigos.push(e); } });
  await p.waitForTimeout(1500); await p.screenshot({ path: out + '/jogo' + (vetor ? '-vetor' : '-pintado') + '.png' });
  console.log('erros:', erros.length ? erros.join(' | ') : 'nenhum'); await b.close();
})();
