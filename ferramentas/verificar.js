// Ferramenta de desenvolvimento: rotação no meio da partida, desempenho, chefe, vitória e derrota.
const { chromium } = require(process.env.PW || 'playwright-core');
const out = process.env.OUT || '/tmp/shots';
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true });
  const p = await ctx.newPage(); const erros = [];
  p.on('console', m => { if (m.type() === 'error') erros.push(m.text()); }); p.on('pageerror', e => erros.push('EXC ' + e.message));
  await p.goto('file://' + __dirname + '/../dist/index.html'); await p.waitForTimeout(300);
  await p.evaluate(() => { for (let i = 0; i < 7; i++) Salvar.registrarVitoria(UI.est, i, 2, 'normal'); UI.est.tutorialFeito = true; UI.jogar(7); const j = UI.jogo; j.moedas = 900; j.construir(0, 'saci'); j.construir(1, 'iara'); j.chamarOnda(); });
  await sleep(4000);
  const antes = await p.evaluate(() => [UI.jogo.torres.length, UI.jogo.moedas, UI.jogo.ondaIdx, Render.retrato, UI.jogo.inimigos.length]);
  await p.setViewportSize({ width: 390, height: 844 }); await sleep(600); await p.screenshot({ path: out + '/rot-retrato.png' });
  const meio = await p.evaluate(() => [UI.jogo.torres.length, UI.jogo.moedas, UI.jogo.ondaIdx, Render.retrato, UI.jogo.inimigos.length]);
  await p.setViewportSize({ width: 844, height: 390 }); await sleep(500);
  const depois = await p.evaluate(() => [UI.jogo.torres.length, UI.jogo.moedas, UI.jogo.ondaIdx, Render.retrato, UI.jogo.inimigos.length]);
  console.log('rotação (torres, moedas, onda, retrato, inimigos):', JSON.stringify(antes), JSON.stringify(meio), JSON.stringify(depois));
  // desempenho: 70 inimigos
  for (const [nome, w, h] of [['pc', 1920, 1080], ['celular', 844, 390]]) {
    await p.setViewportSize({ width: w, height: h }); await sleep(300);
    await p.evaluate(() => { const j = UI.jogo; j.vidas = 999; j.inimigos.length = 0; const k = ['cacador', 'motoqueiro', 'lenhador', 'drone', 'mecanico', 'trator']; for (let i = 0; i < 70; i++) { const e = j.criarInimigo(k[i % 6], i % 2, 60 + i * 28); e.hp = e.maxhp = 1e6; } j.moedas = 3000; j.pontos.forEach((pt, i) => { if (!pt.torre) { j.construir(i, ['saci', 'iara', 'boitata', 'caipora'][i % 4]); } }); j.torres.forEach(t => { j.melhorar(t.id); j.melhorar(t.id); }); j.estado = 'fim'; });
    await sleep(500);
    for (const vel of [1, 2]) {
      await p.evaluate(v => { UI.vel = v; window.__q = 0; window.__t0 = performance.now(); (function f() { window.__q++; requestAnimationFrame(f); })(); window.__tempos = []; const o = UI.quadro.bind(UI); UI.quadro = function (dt) { const a = performance.now(); o(dt); window.__tempos.push(performance.now() - a); }; }, vel);
      await sleep(3000);
      const r = await p.evaluate(() => { const t = window.__tempos; t.sort((a, b) => a - b); return { fps: window.__q / ((performance.now() - window.__t0) / 1000), medio: t.reduce((a, c) => a + c, 0) / t.length, p95: t[Math.floor(t.length * 0.95)], vivos: UI.jogo.inimigos.length }; });
      console.log('desempenho', nome, vel + 'x', JSON.stringify(r));
    }
  }
  await p.setViewportSize({ width: 1280, height: 720 });
  // chefe: introdução, vitória com libertação, derrota
  await p.evaluate(() => { UI.est.tutorialFeito = true; UI.jogar(1); const j = UI.jogo; j.chamarOnda(); j.ondaIdx = 8; j.fila = []; j.estado = 'ativa'; j.criarInimigo('mapinguari', 0, 300); j.emit('chefe', { tipo: 'mapinguari' }); });
  await sleep(700); await p.screenshot({ path: out + '/chefe-intro.png' });
  await p.evaluate(() => { document.querySelectorAll('.tela.veu').forEach(e => e.dispatchEvent(new PointerEvent('pointerdown'))); });
  await sleep(300);
  await p.evaluate(() => { const j = UI.jogo; j.inimigos.forEach(e => j.dano(e, 1e9, 'puro')); j.estado = 'fim'; });
  await sleep(2500); await p.screenshot({ path: out + '/chefe-libertado.png' });
  await p.evaluate(() => { document.querySelector('#libertado .bb').click(); }); await sleep(600); await p.screenshot({ path: out + '/vitoria.png' });
  await p.evaluate(() => { UI.jogar(0); UI.jogo.vidas = 1; UI.jogo.criarInimigo('trator', 0, UI.jogo.caminhos[0].len - 2); });
  await sleep(2500); await p.screenshot({ path: out + '/derrota.png' });
  await p.evaluate(() => { UI.jogar(0); UI.pausar(true); }); await sleep(300); await p.screenshot({ path: out + '/pausa.png' });
  console.log('erros:', erros.length ? erros.join(' | ') : 'nenhum');
  await b.close();
})();
