// Ferramenta de desenvolvimento: capturas de telas, fases e chefes.
const { chromium } = require(process.env.PW || 'playwright-core');
const out = process.env.OUT || '/tmp/shots';
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const tam = process.argv[2] || 'pc', dims = { pc: [1920, 1080], pai: [844, 390], ret: [390, 844] }[tam];
  const ctx = await b.newContext({ viewport: { width: dims[0], height: dims[1] }, hasTouch: tam !== 'pc' });
  const p = await ctx.newPage(); const erros = [];
  p.on('console', m => { if (m.type() === 'error') erros.push(m.text()); }); p.on('pageerror', e => erros.push('EXC ' + e.message));
  await p.goto('file://' + __dirname + '/../dist/index.html'); await p.waitForTimeout(400);
  const snap = n => p.screenshot({ path: `${out}/${tam}-g-${n}.png` });
  await p.evaluate(() => { for (let i = 0; i < 5; i++) Salvar.registrarVitoria(UI.est, i, 3, 'normal'); UI.est.vistos = { t_saci: 1, t_iara: 1, cacador: 1, lenhador: 1, mapinguari: 1 }; UI.est.tutorialFeito = true; });
  await p.evaluate(() => UI.telaMapa(4)); await sleep(200); await snap('mapa');
  await p.evaluate(() => UI.telaMelhorias()); await sleep(200); await snap('melhorias');
  await p.evaluate(() => UI.telaAlmanaque('torres')); await sleep(200); await snap('alm-torres');
  await p.evaluate(() => UI.telaAlmanaque('inimigos')); await sleep(200); await snap('alm-inimigos');
  await p.evaluate(() => UI.telaAlmanaque('chefes')); await sleep(200); await snap('alm-chefes');
  await p.evaluate(() => UI.telaOpcoes()); await sleep(200); await snap('opcoes');
  const chefes = { 1: 'mapinguari', 3: 'minhocao', 5: 'lobisomem', 7: 'cuca' };
  for (let f = 0; f < 8; f++) {
    await p.evaluate(f => {
      UI.jogar(f); const j = UI.jogo; j.moedas = 5000; const tp = ['saci', 'iara', 'boitata', 'caipora'];
      j.pontos.forEach((pt, i) => { j.construir(i, tp[i % 4]); const t = j.torres[j.torres.length - 1]; if (i % 3 === 0) { j.melhorar(t.id); j.melhorar(t.id); } if (i % 3 === 1) { j.melhorar(t.id); j.melhorar(t.id); j.melhorar(t.id, i % 2); } });
      const kinds = ['cacador', 'motoqueiro', 'lenhador', 'drone', 'mecanico', 'trator'];
      j.caminhos.forEach((c, ci) => kinds.forEach((k, ki) => { const e = j.criarInimigo(k, ci, 150 + ki * 70 + ci * 40); }));
      j.estado = 'ativa'; j.fila = [];
      const ch = { 1: 'mapinguari', 3: 'minhocao', 5: 'lobisomem', 7: 'cuca' }[f]; if (ch) { j.criarInimigo(ch, f === 7 ? 1 : 0, 700); }
      UI.introVista = { mapinguari: 1, minhocao: 1, lobisomem: 1, cuca: 1 };
      UI.vel = 1; j.chamarOnda && 0;
    }, f);
    await sleep(900); await snap('fase' + (f + 1));
  }
  console.log(tam, 'erros:', erros.length ? erros.join(' | ') : 'nenhum');
  await b.close();
})();
