// Uso: node um.js <fase> <dureza> <estrelasAcumuladas> -> JSON com resultado das estratégias
const fs = require('fs'), vm = require('vm');
const dir = __dirname + '/../';
const src = ['util', 'dados', 'sim', 'salvar'].map(f => fs.readFileSync(dir + 'src/' + f + '.js', 'utf8')).join('\n');
const M = vm.runInContext(src + '\n;({DADOS, Jogo, Salvar, maisProximoNoCaminho, pontoEm, dist})', vm.createContext({ console }));
const R = require('./robo.js').criar(M);
const fi = +process.argv[2] - 1, h = +process.argv[3], est = +process.argv[4];
const aliados = fs.existsSync('/dev/null') ? JSON.parse(process.argv[5] || '[]') : [];
M.DADOS.fases[fi].dureza = h;
const meta = R.metaPorEstrelas(est), out = {};
for (const [k, tp] of [['mista', R.CICLO], ['saci', ['saci']], ['iara', ['iara']], ['boitata', ['boitata']], ['caipora', ['caipora']]]) { const r = R.jogar(fi, 'mista', tp, meta, aliados); out[k] = r.status === 'vitoria' ? r.vidas : 0; }
console.log(JSON.stringify(out));
