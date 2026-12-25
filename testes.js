// Testes automáticos em Node: node testes.js  (use --rapido para pular o robô)
const fs = require('fs'), vm = require('vm'), assert = require('assert');
const src = ['util', 'dados', 'sim', 'salvar'].map(f => fs.readFileSync(__dirname + '/src/' + f + '.js', 'utf8')).join('\n');
const ctx = vm.createContext({ console: console });
const M = vm.runInContext(src + '\n;({DADOS, Jogo, Salvar, construirCaminho, maisProximoNoCaminho, pontoEm, dist, criarRng})', ctx);
const { DADOS, Jogo, Salvar, construirCaminho, maisProximoNoCaminho, pontoEm, dist } = M;

let ok = 0, falhas = 0;
function t(nome, fn) { try { fn(); ok++; console.log('  ok   ' + nome); } catch (e) { falhas++; console.log('  FALHOU ' + nome + '\n     ' + (e.message || e)); } }
function passos(g, s) { for (let i = 0; i < Math.round(s * 60); i++) { g.passo(); g.ev.length = 0; } }
const novo = (i, op) => new Jogo(i || 0, Object.assign({ semEventos: true }, op || {}));

console.log('Regras');
t('dano físico é reduzido por armadura', () => {
  const g = novo(); const e = g.criarInimigo('lenhador', 0); const h = e.hp;
  g.dano(e, 100, 'fisico'); assert.strictEqual(Math.round(h - e.hp), 50);
});
t('dano mágico é reduzido por resistência e ignora armadura', () => {
  const g = novo(); const e = g.criarInimigo('mecanico', 0); const h = e.hp;
  g.dano(e, 100, 'magico'); assert.strictEqual(Math.round(h - e.hp), 60);
  const l = g.criarInimigo('lenhador', 0); const h2 = l.hp; g.dano(l, 100, 'magico'); assert.strictEqual(Math.round(h2 - l.hp), 100);
});
t('dificuldade altera a vida dos inimigos', () => {
  assert.strictEqual(novo(0, { dif: 'facil' }).criarInimigo('cacador', 0).hp, 48);
  assert.strictEqual(novo(0, { dif: 'dificil' }).criarInimigo('cacador', 0).hp, 75);
});
t('inimigo terrestre é bloqueado por um bloqueador livre e só um por bloqueador', () => {
  const g = novo(); g.moedas = 1000;
  const h = g.heroi; const p = pontoEm(g.caminhos[0], 400);
  g.moverHeroi(p.x, p.y); h.x = p.x; h.y = p.y;
  const a = g.criarInimigo('cacador', 0, 380), b = g.criarInimigo('cacador', 0, 385);
  passos(g, 0.5);
  assert.ok(a.bl === h || b.bl === h, 'um dos inimigos deve estar bloqueado');
  assert.ok(!(a.bl === h && b.bl === h));
  const dA = a.d; passos(g, 1); if (a.bl === h) assert.strictEqual(a.d, dA);
});
t('aéreos ignoram bloqueio', () => {
  const g = novo(2); const d = g.criarInimigo('drone', 0, 300);
  const u = g.heroi; u.x = d.x; u.y = d.y; g.moverHeroi(d.x, d.y);
  const d0 = d.d; passos(g, 1); assert.ok(d.d > d0 && !d.bl);
});
t('chefes só são bloqueados pelo herói e pelo Lobisomem aliado', () => {
  const g = novo(1); g.moedas = 1000;
  const pt = g.pontos.find(p => maisProximoNoCaminho(g.caminhos[0], p.x, p.y).dist < 100);
  assert.ok(g.construir(pt.i, 'caipora'));
  const m = maisProximoNoCaminho(g.caminhos[0], pt.x, pt.y);
  const b = g.criarInimigo('mapinguari', 0, m.d); passos(g, 2);
  assert.ok(!b.bl || b.bl.heroi, 'queixada não bloqueia chefe');
  assert.ok(g.torres[0].unidades.every(u => b.bl !== u));
});
t('venda devolve 60% do total gasto', () => {
  const g = novo(); const m0 = g.moedas;
  g.construir(0, 'saci'); g.melhorar(g.torres[0].id); const gasto = 70 + 110;
  assert.strictEqual(g.torres[0].gasto, gasto);
  const antes = g.moedas; g.vender(g.torres[0].id);
  assert.strictEqual(g.moedas - antes, Math.floor(gasto * 0.6));
  assert.strictEqual(g.torres.length, 0); assert.strictEqual(g.pontos[0].torre, null);
});
t('construir sem moedas falha e níveis/especializações custam o previsto', () => {
  const g = novo(); g.moedas = 50; assert.ok(!g.construir(0, 'saci'));
  g.moedas = 2000; g.construir(0, 'iara'); g.melhorar(g.torres[0].id); g.melhorar(g.torres[0].id);
  assert.strictEqual(g.moedas, 2000 - 100 - 160 - 240);
  assert.ok(!g.melhorar(g.torres[0].id), 'nível 4 exige escolha');
  assert.ok(g.melhorar(g.torres[0].id, 1)); assert.strictEqual(g.torres[0].nivel, 4);
  assert.strictEqual(g.moedas, 2000 - 100 - 160 - 240 - 320);
});
t('torre atira no inimigo mais avançado', () => {
  const g = novo(); g.moedas = 500; const p = g.pontos[0];
  g.construir(0, 'saci'); const tw = g.torres[0];
  const m = maisProximoNoCaminho(g.caminhos[0], p.x, p.y);
  const a = g.criarInimigo('lenhador', 0, m.d - 20), b = g.criarInimigo('lenhador', 0, m.d + 20);
  passos(g, 1.5); assert.ok(b.hp < b.maxhp && a.hp === a.maxhp);
});
t('estrelas por vidas', () => {
  [[20, 3], [18, 3], [17, 2], [10, 2], [9, 1], [1, 1], [0, 0]].forEach(([v, e]) => assert.strictEqual(Jogo.estrelasPorVidas(v), e));
});
t('recarga das magias e bônus de melhoria', () => {
  const g = novo(0, { meta: { magias: 3 } }); assert.ok(g.usarMagia(0, 500, 300));
  assert.ok(Math.abs(g.cdMagia[0] - 45 * 0.85) < 1e-9); assert.ok(!g.usarMagia(0, 500, 300));
  passos(g, 40); assert.ok(g.usarMagia(0, 500, 300));
});
t('chamar a onda cedo dá 1 moeda por segundo restante', () => {
  const g = novo(); assert.ok(g.chamarOnda()); const m = g.moedas;
  passos(g, 20); assert.strictEqual(g.estado, 'contagem'); passos(g, 5);
  const m2 = g.moedas, cd = g.cd; g.chamarOnda(); assert.strictEqual(g.moedas - m2, Math.ceil(cd));
});
t('inimigo que chega ao fim tira vidas e 0 vidas é derrota', () => {
  const g = novo(); const e = g.criarInimigo('trator', 0, g.caminhos[0].len - 1); passos(g, 0.5);
  assert.strictEqual(g.vidas, 17);
  for (let i = 0; i < 6; i++) g.criarInimigo('trator', 0, g.caminhos[0].len - 1);
  passos(g, 0.5); assert.strictEqual(g.status, 'derrota');
});
t('aliados: uso único por fase', () => {
  const g = novo(2, { aliados: ['mapinguari'] }); assert.ok(g.usarAliado('mapinguari')); assert.ok(!g.usarAliado('mapinguari'));
  assert.ok(!g.usarAliado('lobisomem', 1, 1));
});
t('empurrão e paralisia valem metade em chefes (Redemoinho)', () => {
  const g = novo(1); g.moedas = 3000; const pt = g.pontos.find(p => maisProximoNoCaminho(g.caminhos[0], p.x, p.y).dist < 100);
  g.construir(pt.i, 'saci'); g.melhorar(g.torres[0].id); g.melhorar(g.torres[0].id); g.melhorar(g.torres[0].id, 0);
  const m = maisProximoNoCaminho(g.caminhos[0], pt.x, pt.y);
  const b = g.criarInimigo('mapinguari', 0, m.d + 100), c = g.criarInimigo('cacador', 0, m.d + 90);
  g.torres[0].cdEsp = 7.99; const db = b.d, dc = c.d; g.passo();
  assert.ok(Math.abs((db - b.d) - 45 - 22 / 60) < 3, 'chefe recua ~45');
  assert.ok(dc - c.d > 80, 'comum recua ~90');
});

console.log('Salvamento');
t('salvar e carregar; versão errada e armazenamento quebrado', () => {
  const mem = {}; const st = { getItem: k => mem[k] || null, setItem: (k, v) => { mem[k] = v; } };
  const est = Salvar.padrao(); Salvar.registrarVitoria(est, 0, 3, 'normal'); Salvar.salvar(est, st);
  assert.strictEqual(Salvar.estrelasDaFase(Salvar.carregar(st), 0), 3);
  mem[Salvar.CHAVE] = JSON.stringify({ v: 99 }); assert.strictEqual(Salvar.estrelasTotais(Salvar.carregar(st)), 0);
  mem[Salvar.CHAVE] = '{lixo'; assert.strictEqual(Salvar.estrelasTotais(Salvar.carregar(st)), 0);
  const ruim = { getItem() { throw new Error('x'); }, setItem() { throw new Error('y'); } };
  assert.strictEqual(Salvar.estrelasTotais(Salvar.carregar(ruim)), 0); assert.strictEqual(Salvar.salvar(est, ruim), false);
});
t('estrelas compram melhorias e redistribuição é gratuita', () => {
  const est = Salvar.padrao(); for (let i = 0; i < 4; i++) Salvar.registrarVitoria(est, i, 3, 'normal');
  assert.strictEqual(Salvar.estrelasDisponiveis(est), 12);
  assert.ok(Salvar.comprar(est, 'saci') && Salvar.comprar(est, 'saci') && Salvar.comprar(est, 'saci'));
  assert.ok(!Salvar.comprar(est, 'saci')); assert.strictEqual(Salvar.estrelasDisponiveis(est), 6);
  Salvar.redistribuir(est); assert.strictEqual(Salvar.estrelasDisponiveis(est), 12);
});
t('fases desbloqueiam em sequência e aliados após o chefe', () => {
  const est = Salvar.padrao(); assert.ok(Salvar.faseDesbloqueada(est, 0) && !Salvar.faseDesbloqueada(est, 1));
  Salvar.registrarVitoria(est, 0, 1, 'normal'); assert.ok(Salvar.faseDesbloqueada(est, 1));
  Salvar.registrarVitoria(est, 1, 1, 'normal');
  assert.strictEqual(JSON.stringify(Salvar.aliadosDisponiveis(est, 1)), '[]'); assert.strictEqual(JSON.stringify(Salvar.aliadosDisponiveis(est, 2)), '["mapinguari"]');
});

console.log('Dados das 8 fases');
DADOS.fases.forEach((f, i) => t('fase ' + (i + 1) + ' ' + f.nome, () => {
  const esperado = [7, 9, 9, 10, 10, 11, 12, 12][i], ondas = [8, 10, 10, 12, 12, 14, 14, 15][i], moedas = [240, 260, 280, 300, 320, 340, 360, 400][i];
  assert.strictEqual(f.pontos.length, esperado, 'pontos'); assert.strictEqual(f.ondas.length, ondas, 'ondas'); assert.strictEqual(f.moedas, moedas);
  const cams = f.caminhos.map(w => construirCaminho(w));
  cams.forEach(c => {
    for (let k = 1; k < c.pts.length; k++) assert.ok(dist(c.pts[k].x, c.pts[k].y, c.pts[k - 1].x, c.pts[k - 1].y) > 0.01, 'caminho com ponto repetido');
    const a = c.pts[0], b = c.pts[c.pts.length - 1];
    assert.ok(a.x <= 0 || a.y <= 0 || a.x >= 1280 || a.y >= 720, 'entrada deve ficar fora da tela');
  });
  f.pontos.forEach((p, k) => {
    assert.ok(p[0] >= 40 && p[0] <= 1240 && p[1] >= 70 && p[1] <= 680, 'ponto ' + k + ' fora dos limites');
    const md = Math.min(...cams.map(c => maisProximoNoCaminho(c, p[0], p[1]).dist));
    assert.ok(md >= 50, 'ponto ' + k + ' sobre o caminho (' + md.toFixed(0) + ')');
    assert.ok(md <= 150, 'ponto ' + k + ' sem alcance até o caminho (' + md.toFixed(0) + ')');
    f.pontos.forEach((q, j) => { if (j > k) assert.ok(dist(p[0], p[1], q[0], q[1]) >= 80, 'pontos ' + k + '/' + j + ' próximos'); });
  });
  const ult = f.ondas[f.ondas.length - 1];
  assert.strictEqual(ult.some(gr => DADOS.inimigos[gr.t].boss), !!f.chefe, 'chefe na última onda');
  f.ondas.forEach(o => o.forEach(gr => { assert.ok(DADOS.inimigos[gr.t]); assert.ok(gr.c < cams.length); }));
}));

module.exports = { M, novo };
if (require.main === module) {
  if (!process.argv.includes('--rapido')) require('./ferramentas/robo.js').rodar(M, t);
  console.log('\n' + ok + ' ok, ' + falhas + ' falhas'); process.exit(falhas ? 1 : 0);
}
