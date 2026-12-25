// Uso: node ferramentas/depurar.js <fase> [estrelas] [modo] — mostra evolução da partida do robô.
const fs = require('fs'), vm = require('vm');
const src = ['util', 'dados', 'sim', 'salvar'].map(f => fs.readFileSync(__dirname + '/../src/' + f + '.js', 'utf8')).join('\n');
const M = vm.runInContext(src + '\n;({DADOS, Jogo, Salvar, construirCaminho, maisProximoNoCaminho, pontoEm, dist})', vm.createContext({ console }));
const R = require('./robo.js').criar(M);
const fase = +process.argv[2] - 1, est = +process.argv[3] || 0, tipos = process.argv[4] ? process.argv[4].split(',') : R.CICLO;
const g = new M.Jogo(fase, { semEventos: true, meta: R.metaPorEstrelas(est), seed: 7 });
const e = R.estrategia('mista', tipos);
let n = 0, ult = -1;
while (g.status === 'jogando' && g.t < 1800) {
  g.passo(); if (++n % 30 === 0) e(g);
  if (g.ondaIdx !== ult) { ult = g.ondaIdx; console.log('onda', g.ondaIdx + 1, 't', Math.round(g.t), 'vidas', g.vidas, 'moedas', g.moedas, 'torres', g.torres.map(t => t.tipo[0] + t.nivel).join(' '), 'vivos', g.inimigos.length); }
}
console.log(g.status, 'vidas', g.vidas, 'estrelas', g.estrelasGanhas);
