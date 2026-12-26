// Ferramenta de desenvolvimento (fase 4.3): mede a continuidade tonal antebraço→mão nos dois punhos (cor média de uma faixa logo acima e logo abaixo do punho; ΔE aproximado em Lab).
const { chromium } = require(process.env.PW || 'playwright-core'); const fs = require('fs');
const ARQ = ['src/pintor.js', 'src/pintor_partes.js', 'src/anatomia.js', 'prototipo/lenhador.js', 'prototipo/lenhador_cabeca.js', 'prototipo/lenhador_tronco.js', 'prototipo/lenhador_bracos.js', 'prototipo/lenhador_maos.js', 'prototipo/lenhador_maos_f42e.js', 'prototipo/lenhador_composicao_f42e1.js', 'prototipo/lenhador_composicao_f42e2.js', 'prototipo/lenhador_composicao_f42e3.js', 'prototipo/lenhador_pernas.js', 'prototipo/lenhador_pernas_f42f1.js'].concat(process.env.EXTRA ? process.env.EXTRA.split(',') : []);
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] }); const p = await (await b.newContext()).newPage(); const erros = []; p.on('pageerror', e => erros.push(e.message)); await p.goto('about:blank'); for (const f of ARQ) await p.addScriptTag({ content: fs.readFileSync(__dirname + '/../' + f, 'utf8') });
  const res = await p.evaluate((FUN) => {
    const lab = (r, g, b) => { const f = v => { v /= 255; return v > 0.04045 ? Math.pow((v + 0.055) / 1.055, 2.4) : v / 12.92; }, R = f(r), G = f(g), B = f(b), X = (0.4124 * R + 0.3576 * G + 0.1805 * B) / 0.9505, Y = 0.2126 * R + 0.7152 * G + 0.0722 * B, Z = (0.0193 * R + 0.1192 * G + 0.9505 * B) / 1.089, h = t => t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116; return [116 * h(Y) - 16, 500 * (h(X) - h(Y)), 200 * (h(Y) - h(Z))]; };
    const s = window[FUN](0, { corpo: CORPOS_PERNAS42F.padrao }), cv = Pintor.renderizar(s, { qualidade: 'alta' }), e = cv.escala, d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data, W = cv.width;
    function faixa(x0, x1, y0, y1) { let n = 0, R = 0, G = 0, B = 0; for (let y = Math.round((y0 + s.oy) * e); y < Math.round((y1 + s.oy) * e); y++) for (let x = Math.round((x0 + s.ox) * e); x < Math.round((x1 + s.ox) * e); x++) { const i = (y * W + x) * 4; if (d[i + 3] > 230) { n++; R += d[i]; G += d[i + 1]; B += d[i + 2]; } } return n ? [R / n, G / n, B / n].map(Math.round) : null; }
    const dE = (a, b) => { const A = lab(...a), B = lab(...b); return +Math.hypot(A[0] - B[0], A[1] - B[1], A[2] - B[2]).toFixed(1); };
    const out = {}; const L = { livre: [[-37, -29.5, -45.5, -42.6], [-37, -29.5, -41.4, -38.5]], machado: [[18.5, 25, -56, -53.4], [21.5, 28, -52.6, -50]] };
    // mão livre: antebraço termina em y=-41,6 e a mão começa abaixo; mão do machado: antebraço→palma segue o eixo (ang 0,15)
    const a = faixa(...L.livre[0]), b2 = faixa(...L.livre[1]); out.livre = { antebraco: a, mao: b2, deltaE: a && b2 ? dE(a, b2) : null };
    const c = faixa(...L.machado[0]), d2 = faixa(...L.machado[1]); out.machado = { antebraco: c, mao: d2, deltaE: c && d2 ? dE(c, d2) : null };
    // referência: ΔE entre duas faixas vizinhas dentro do antebraço livre (variação natural da forma)
    const r1 = faixa(-37, -29.5, -50, -47.1), r2 = faixa(-37, -29.5, -46.9, -44); out.referencia_antebraco = { deltaE: dE(r1, r2) };
    return out;
  }, process.env.FUN || 'lenhadorPernas42F1');
  console.log(JSON.stringify(res)); console.log(erros.join('|') || 'sem erros'); await b.close();
})();
