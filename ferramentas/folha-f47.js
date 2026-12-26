// Ferramenta de desenvolvimento (fase 4.7): folha com todos os personagens pintados (+ tempo de render por personagem). Uso: node ferramentas/folha-f47.js [grupo]
const { chromium } = require(process.env.PW || 'playwright-core'); const fs = require('fs'); const R = __dirname + '/../', OUT = process.env.OUT || '/tmp/shots/';
const ARQ = ['src/pintor.js', 'src/pintor_partes.js', 'src/anatomia.js', 'prototipo/acessorios_f46a.js', 'prototipo/personagens_f47.js', 'prototipo/personagens_f47b.js'];
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] }); const p = await (await b.newContext()).newPage(); const erros = []; p.on('pageerror', e => erros.push(e.message)); await p.goto('about:blank');
  for (const f of ARQ) await p.addScriptTag({ content: fs.readFileSync(R + f, 'utf8') });
  const g = process.argv[2] || 'todos';
  const o = await p.evaluate((g) => {
    const M = Pers47.META, ks = Object.keys(M).filter(k => g === 'todos' || (g === 'D' ? M[k].g === 'D' : g === 'UT' ? (M[k].g === 'U' || M[k].g === 'T') : k === g)), t = {};
    const cv = document.createElement('canvas'); cv.width = 1700; cv.height = 340 * Math.ceil(ks.length / 5); const c = cv.getContext('2d'); c.fillStyle = '#6fb55a'; c.fillRect(0, 0, cv.width, cv.height); c.fillStyle = '#fff'; c.font = 'bold 14px sans-serif';
    ks.forEach((k, i) => { try { const t0 = performance.now(), s = Pers47.X[k](0.2, {}), r = Pintor.renderizar(s, { qualidade: M[k].q }); t[k] = Math.round(performance.now() - t0); const sc = Math.min(1.6 * M[k].esc * 2, 300 / (s.h)) ; const x = (i % 5) * 340 + 10, y = Math.floor(i / 5) * 340; c.drawImage(r, x, y + 24, r.width / r.escala * sc, r.height / r.escala * sc); c.fillText(k + ' ' + t[k] + 'ms ' + s.partes.length + 'p', x, y + 16); } catch (e) { t[k] = 'ERRO ' + e.message; } });
    return { img: cv.toDataURL(), t: t };
  }, g);
  fs.writeFileSync(OUT + 'folha-f47-' + g + '.png', Buffer.from(o.img.split(',')[1], 'base64')); console.log(JSON.stringify(o.t), erros.join('|') || 'sem erros'); await b.close();
})();
