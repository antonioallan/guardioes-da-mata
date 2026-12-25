// Ferramenta de desenvolvimento (não faz parte do jogo): capturas com Chrome headless.
// Uso: PW=/caminho/para/playwright-core node ferramentas/capturas.js [prefixo]
const { chromium } = require(process.env.PW || 'playwright-core');
const out = process.env.OUT || '/tmp/shots';
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'] });
  const tamanhos = [['pc', 1920, 1080], ['cel-pai', 844, 390], ['cel-ret', 390, 844]];
  for (const [nome, w, h] of tamanhos) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, hasTouch: nome !== 'pc' });
    const p = await ctx.newPage(); const erros = [];
    p.on('console', m => { if (m.type() === 'error') erros.push(m.text()); }); p.on('pageerror', e => erros.push('EXC ' + e.message));
    await p.goto('file://' + __dirname + '/../dist/index.html'); await p.waitForTimeout(500);
    await p.screenshot({ path: `${out}/${nome}-1menu.png` });
    await p.evaluate(() => UI.telaMapa()); await p.waitForTimeout(200); await p.screenshot({ path: `${out}/${nome}-2mapa.png` });
    await p.evaluate(() => UI.jogar(0)); await p.waitForTimeout(600); await p.screenshot({ path: `${out}/${nome}-3partida.png` });
    console.log(nome, 'erros:', erros.length ? erros.join(' | ') : 'nenhum');
    await ctx.close();
  }
  await b.close();
})();
