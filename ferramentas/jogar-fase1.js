// Ferramenta de desenvolvimento: joga a fase 1 por toque/mouse simulados e tira capturas.
const { chromium } = require(process.env.PW || 'playwright-core');
const out = process.env.OUT || '/tmp/shots';
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const tam = (process.argv[2] || 'pc'), dims = { pc: [1920, 1080], pai: [844, 390], ret: [390, 844] }[tam];
  const ctx = await b.newContext({ viewport: { width: dims[0], height: dims[1] }, hasTouch: tam !== 'pc' });
  const p = await ctx.newPage(); const erros = [];
  p.on('console', m => { if (m.type() === 'error') erros.push(m.text()); }); p.on('pageerror', e => erros.push('EXC ' + e.message));
  await p.goto('file://' + __dirname + '/../dist/index.html'); await p.waitForTimeout(400);
  const toque = async (x, y) => { if (tam === 'pc') await p.mouse.click(x, y); else await p.touchscreen.tap(x, y); await p.waitForTimeout(120); };
  const tela = (wx, wy) => p.evaluate(([x, y]) => { const q = Render.mundoParaTela(x, y); return [q.x, q.y]; }, [wx, wy]);
  const snap = n => p.screenshot({ path: `${out}/${tam}-j-${n}.png` });
  await p.evaluate(() => { UI.est.tutorialFeito = true; UI.jogar(0); }); await p.waitForTimeout(500);
  const pts = await p.evaluate(() => UI.jogo.pontos.map(q => [q.x, q.y]));
  // 1. construir Saci (dois toques)
  let [sx, sy] = await tela(...pts[1]); await toque(sx, sy); await snap('1-menu');
  const op = await p.evaluate(() => UI.menu.pos.map(a => a.slice())); await toque(...op[0]); await snap('2-previa'); await toque(...op[0]);
  console.log('moedas após construir:', await p.evaluate(() => UI.jogo.moedas), 'torres:', await p.evaluate(() => UI.jogo.torres.length));
  // 2. construir Caipora num outro ponto
  [sx, sy] = await tela(...pts[4]); await toque(sx, sy); const op2 = await p.evaluate(() => UI.menu.pos.map(a => a.slice())); await toque(...op2[3]); await toque(...op2[3]);
  // 3. melhorar o Saci
  await p.evaluate(() => { UI.jogo.moedas += 200; });
  [sx, sy] = await tela(...pts[1]); await toque(sx, sy); await snap('3-torre'); const op3 = await p.evaluate(() => UI.menu.pos.map(a => a.slice())); await toque(...op3[0]); await toque(...op3[0]);
  console.log('nível do saci:', await p.evaluate(() => UI.jogo.torres[0].nivel));
  // 4. chamar onda pelo ícone
  const ic = await p.evaluate(() => Render.iconesEntrada && Render.iconesEntrada[0]); console.log('icone', JSON.stringify(ic)); if (ic) await toque(ic.x, ic.y);
  await p.waitForTimeout(500); console.log('estado:', await p.evaluate(() => UI.jogo.estado));
  // 5. mover herói
  const h = await p.evaluate(() => { const q = Render.mundoParaTela(UI.jogo.heroi.x, UI.jogo.heroi.y - 24); return [q.x, q.y]; }); await toque(...h);
  const d = await tela(600, 300); await toque(...d); await p.waitForTimeout(200);
  // 6. vender a Caipora
  [sx, sy] = await tela(...pts[4]); await toque(sx, sy); const op4 = await p.evaluate(() => UI.menu.ops.map((o, i) => o.id + ':' + JSON.stringify(UI.menu.pos[i]))); console.log(op4.join(' '));
  const vend = await p.evaluate(() => { const i = UI.menu.ops.findIndex(o => o.id === 'vender'); return UI.menu.pos[i]; }); await toque(...vend); await toque(...vend);
  console.log('torres após vender:', await p.evaluate(() => UI.jogo.torres.length));
  // 7. magia Pegadas
  await p.evaluate(() => { UI.jogo.heroi.hx = 640; });
  await p.keyboard.press('1'); const d2 = await tela(500, 170); await toque(...d2);
  console.log('cd magia:', await p.evaluate(() => UI.jogo.cdMagia[0].toFixed(1)));
  // 8. acelerar e vencer: dar moedas e vencer rapidamente
  await p.evaluate(() => { UI.jogo.moedas = 2000; const j = UI.jogo; const ord = j.pontos.map((_, i) => i); ord.forEach((i, k) => { if (!j.pontos[i].torre) { j.construir(i, ['saci', 'iara', 'boitata', 'caipora'][k % 4]); } }); j.torres.forEach(t => { j.melhorar(t.id); j.melhorar(t.id); j.melhorar(t.id, 0); }); UI.vel = 2; });
  await snap('4-torres'); 
  for (let i = 0; i < 200; i++) { await p.evaluate(() => { if (UI.jogo && (UI.jogo.estado === 'contagem' || UI.jogo.estado === 'espera')) UI.chamarOnda(); }); await sleep(500); if (await p.evaluate(() => UI.finalizado)) break; }
  await sleep(2500); await snap('5-fim');
  console.log('status:', await p.evaluate(() => UI.jogo.status), 'estrelas:', await p.evaluate(() => UI.jogo.estrelasGanhas));
  const antes = await p.evaluate(() => JSON.stringify(UI.est.fases));
  await p.reload(); await p.waitForTimeout(500);
  const depois = await p.evaluate(() => JSON.stringify(UI.est.fases));
  console.log('progresso salvo antes/depois do reload:', antes, depois);
  console.log('erros:', erros.length ? erros.join(' | ') : 'nenhum');
  await b.close();
})();
