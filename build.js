// Junta tudo de src/ em dist/index.html (um único arquivo). Uso: node build.js
const fs = require('fs'), path = require('path');
const dir = path.join(__dirname, 'src');
const ordem = ['util', 'dados', 'sim', 'salvar', 'audio', 'arte', 'arte2', 'arte3', 'arte4', 'cenario', 'render', 'ui', 'main'];
// Sprites pintados (motor Pintor + módulos anatômicos dos protótipos): carregados depois da arte vetorial, antes de cenario/render. Sem eles o jogo continua 100% vetorial.
const pintados = ['src/pintor.js', 'src/pintor_partes.js', 'src/anatomia.js', 'prototipo/lenhador.js', 'prototipo/lenhador_cabeca.js', 'prototipo/lenhador_tronco.js', 'prototipo/lenhador_bracos.js', 'prototipo/lenhador_maos.js', 'prototipo/lenhador_maos_f42e.js', 'prototipo/lenhador_composicao_f42e1.js', 'prototipo/lenhador_composicao_f42e2.js', 'prototipo/lenhador_composicao_f42e3.js', 'prototipo/lenhador_pernas.js', 'prototipo/lenhador_pernas_f42f1.js', 'prototipo/lenhador_integrado_f43.js', 'prototipo/lenhador_botas_f44.js', 'prototipo/lenhador_botas_f44f1.js', 'prototipo/iara.js', 'prototipo/iara_cabeca_f45b.js', 'prototipo/acessorios_f46a.js', 'prototipo/personagens_f47.js', 'prototipo/personagens_f47b.js', 'src/arte_pintada.js'];
const lerp = f => '// ---- ' + f + ' ----\n' + fs.readFileSync(path.join(__dirname, f), 'utf8');
const pos = ordem.indexOf('cenario');
const js = ordem.slice(0, pos).map(n => '// ---- ' + n + '.js ----\n' + fs.readFileSync(path.join(dir, n + '.js'), 'utf8')).concat(pintados.map(lerp), ordem.slice(pos).map(n => '// ---- ' + n + '.js ----\n' + fs.readFileSync(path.join(dir, n + '.js'), 'utf8'))).join('\n').replace(/<\/script/gi, '<\\/script');
const css = fs.readFileSync(path.join(dir, 'estilo.css'), 'utf8');
const html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8').replace('/*CSS*/', () => css).replace('/*JS*/', () => js);
fs.mkdirSync(path.join(__dirname, 'dist'), { recursive: true });
fs.writeFileSync(path.join(__dirname, 'dist', 'index.html'), html);
console.log('dist/index.html: ' + Math.round(html.length / 1024) + ' KB');
