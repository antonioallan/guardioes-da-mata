// Junta tudo de src/ em dist/index.html (um único arquivo). Uso: node build.js
const fs = require('fs'), path = require('path');
const dir = path.join(__dirname, 'src');
const ordem = ['util', 'dados', 'sim', 'salvar', 'audio', 'arte', 'arte2', 'arte3', 'arte4', 'cenario', 'render', 'ui', 'main'];
const js = ordem.map(n => '// ---- ' + n + '.js ----\n' + fs.readFileSync(path.join(dir, n + '.js'), 'utf8')).join('\n').replace(/<\/script/gi, '<\\/script');
const css = fs.readFileSync(path.join(dir, 'estilo.css'), 'utf8');
const html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8').replace('/*CSS*/', () => css).replace('/*JS*/', () => js);
fs.mkdirSync(path.join(__dirname, 'dist'), { recursive: true });
fs.writeFileSync(path.join(__dirname, 'dist', 'index.html'), html);
console.log('dist/index.html: ' + Math.round(html.length / 1024) + ' KB');
