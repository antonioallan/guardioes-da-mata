// Ferramenta de desenvolvimento (fase 4.2F, parte A): diagnóstico das pernas da composição 4.2E.3 — imagem de referência e peças existentes coloridas por região, com marcos (quadril, joelho, tornozelo).
const { chromium } = require(process.env.PW || 'playwright-core'); const fs = require('fs');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const p = await (await b.newContext({ viewport: { width: 1800, height: 1000 } })).newPage(); const erros = []; p.on('pageerror', e => erros.push(e.message)); await p.goto('about:blank');
  for (const f of ['src/pintor.js', 'src/pintor_partes.js', 'src/anatomia.js', 'prototipo/lenhador.js', 'prototipo/lenhador_cabeca.js', 'prototipo/lenhador_tronco.js', 'prototipo/lenhador_bracos.js', 'prototipo/lenhador_maos.js', 'prototipo/lenhador_maos_f42e.js', 'prototipo/lenhador_composicao_f42e1.js', 'prototipo/lenhador_composicao_f42e2.js', 'prototipo/lenhador_composicao_f42e3.js']) await p.addScriptTag({ content: fs.readFileSync(__dirname + '/../' + f, 'utf8') });
  const info = await p.evaluate(() => {
    document.body.style.margin = 0; document.body.innerHTML = '<canvas id="f" width="1800" height="760"></canvas>'; const c = document.getElementById('f').getContext('2d'); c.fillStyle = '#6fb55a'; c.fillRect(0, 0, 1800, 760); c.font = 'bold 15px sans-serif';
    const q = { qualidade: 'alta' }, reg = [-34, -50, 70, 56], k = 8.4, out = {};
    const base = lenhadorComposicao42E3(0, { corpo: CORPOS_COMP42E3.padrao }), P = base.partes;
    const ico = P.findIndex(x => x.mat === 'tecido' && x.cor === '#34588a'), idxLeg = [];
    P.forEach((x, i) => { if (i >= ico - 1 && i <= ico + 8) idxLeg.push([i, x.mat, x.cor]); }); out.pecasPernas = idxLeg;
    out.totalPartes = P.length; out.iniPernas = ico;
    // coluna 1: render atual
    const cv = Pintor.renderizar(base, q), x0 = 6;
    c.drawImage(cv, (reg[0] + base.ox) * cv.escala, (reg[1] + base.oy) * cv.escala, reg[2] * cv.escala, reg[3] * cv.escala, x0, 24, reg[2] * k, reg[3] * k); c.fillStyle = '#fff'; c.fillText('composição atual (4.2E.3)', x0, 16);
    // coluna 2: peças das pernas coloridas (tudo o mais em cinza), cada peça em cor distinta
    const COR = { '#34588a': '#ef4444', '#3c6199': '#3b82f6' }, spec = lenhadorComposicao42E3(0, { corpo: CORPOS_COMP42E3.padrao });
    let nBota = 0; spec.partes.forEach((x, i) => { let cor = '#9ca3af'; if (i >= ico && i <= ico + 3) cor = ['#ef4444', '#92400e', '#fbbf24', '#fde68a'][i - ico]; else if (i >= ico + 4 && i <= ico + 7) cor = ['#3b82f6', '#92400e', '#fbbf24', '#fde68a'][i - ico - 4]; else if (x.mat === 'couro' && x.cor === '#4a2e1c') cor = '#7c3aed'; x.mat = 'liso'; x.cor = cor; x.pinta = false; x.massas = undefined; x.textura = undefined; x.dobras = undefined; x.geoSuave = undefined; x.relevo = false; });
    const c2 = Pintor.renderizar(spec, q), x1 = 6 + reg[2] * k + 20;
    c.drawImage(c2, (reg[0] + spec.ox) * c2.escala, (reg[1] + spec.oy) * c2.escala, reg[2] * c2.escala, reg[3] * c2.escala, x1, 24, reg[2] * k, reg[3] * k); c.fillStyle = '#fff'; c.fillText('peças existentes (vermelho: calça E; azul: calça D; marrom/amarelo: bota, solado, cano; roxo: cinto)', x1, 16);
    // marcos da pose (fase 0): quadril (y -38), joelho (y -24), tornozelo (y -10), eixos das duas pernas
    const mapx = x => x1 + (x - reg[0]) * k, mapy = y => 24 + (y - reg[1]) * k + 0; const oyB = 0;
    const J = { E: [[-9, -38], [-10, -24], [-10, -10]], D: [[11, -38], [12, -24], [12, -10]] };
    for (const l of ['E', 'D']) { c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); J[l].forEach((pt, i) => { const X = mapx(pt[0]), Y = mapy(pt[1]); i ? c.lineTo(X, Y) : c.moveTo(X, Y); }); c.stroke(); J[l].forEach((pt, i) => { c.fillStyle = ['#22c55e', '#facc15', '#f97316'][i]; c.beginPath(); c.arc(mapx(pt[0]), mapy(pt[1]), 6, 0, 6.2832); c.fill(); c.strokeStyle = '#000'; c.lineWidth = 1; c.stroke(); c.fillStyle = '#fff'; c.fillText((l === 'E' ? 'E ' : 'D ') + ['quadril', 'joelho', 'tornozelo'][i], mapx(pt[0]) + (l === 'E' ? -88 : 10), mapy(pt[1]) + 4); }); }
    // faixa mostrada na cena: onde a roupa cobre (cinto/camisa escondem y < -30)
    c.strokeStyle = '#fde047'; c.setLineDash([6, 4]); c.beginPath(); c.moveTo(x1, mapy(-30.2)); c.lineTo(x1 + reg[2] * k, mapy(-30.2)); c.stroke(); c.setLineDash([]); c.fillStyle = '#fde047'; c.fillText('borda inferior do cinto (y=-30,2): acima disso as pernas estão cobertas', x1 + 10, mapy(-30.2) - 6);
    return out;
  });
  const j = await p.evaluate(() => document.getElementById('f').toDataURL('image/png')); fs.writeFileSync(__dirname + '/../prototipo/diagnostico_fase4_2f_pernas.png', Buffer.from(j.split(',')[1], 'base64'));
  console.log(JSON.stringify(info)); console.log(erros.join('|') || 'sem erros'); await b.close();
})();
