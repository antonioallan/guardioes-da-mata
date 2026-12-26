// Ferramenta de desenvolvimento (fase 4.2F.1, parte A): diagnóstico das manchas claras do jeans. Separa (A) o sombreamento das massas (campo de altura, sem pinceladas) e (B) os realces pintados (faixas mate nas cristas), por massa e por preset.
const { chromium } = require(process.env.PW || 'playwright-core'); const fs = require('fs');
const ARQ = ['src/pintor.js', 'src/pintor_partes.js', 'src/anatomia.js', 'prototipo/lenhador.js', 'prototipo/lenhador_cabeca.js', 'prototipo/lenhador_tronco.js', 'prototipo/lenhador_bracos.js', 'prototipo/lenhador_maos.js', 'prototipo/lenhador_maos_f42e.js', 'prototipo/lenhador_composicao_f42e1.js', 'prototipo/lenhador_composicao_f42e2.js', 'prototipo/lenhador_composicao_f42e3.js', 'prototipo/lenhador_pernas.js'];
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const p = await (await b.newContext({ viewport: { width: 1800, height: 1000 } })).newPage(); const erros = []; p.on('pageerror', e => erros.push(e.message)); await p.goto('about:blank'); for (const f of ARQ) await p.addScriptTag({ content: fs.readFileSync(__dirname + '/../' + f, 'utf8') });
  const res = await p.evaluate(() => {
    document.body.style.margin = 0; document.body.innerHTML = '<canvas id="f" width="1800" height="1000"></canvas>'; const c = document.getElementById('f').getContext('2d'); c.fillStyle = '#6fb55a'; c.fillRect(0, 0, 1800, 1000); c.font = 'bold 14px sans-serif'; c.fillStyle = '#fff';
    const NOMES = ['trocânter', 'vasto lateral', 'adutores', 'reto femoral', 'vasto medial', 'patela', 'côndilo lat.', 'côndilo med.', 'gastroc. medial', 'gastroc. lateral', 'sóleo', 'borda da tíbia', 'prega joelho 1', 'prega joelho 2', 'pelve: trocânter', 'pelve: prega virilha', 'pelve: prega cós'];
    const COR = ['#94a3b8', '#ef4444', '#f97316', '#eab308', '#84cc16', '#22c55e', '#14b8a6', '#06b6d4', '#3b82f6', '#8b5cf6', '#d946ef', '#f43f5e', '#a3e635', '#fde047', '#fb923c', '#e879f9', '#67e8f9'];
    const reg = [-24, -34, 48, 26], q = { qualidade: 'padrao' }, out = {}, k = 8.6, esc = 1;
    const lum = (d, i) => 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
    function render(preset, f) { const s = lenhadorPernas42F(0, { corpo: CORPOS_PERNAS42F[preset] }); const cal = s.partes.filter(x => x.papel === 'calca'); f(s, cal); const cv = Pintor.renderizar(s, q); return { s, cv, cal }; }
    function crop(r) { const cv = r.cv, e = cv.escala; return cv.getContext('2d').getImageData(Math.round((reg[0] + r.s.ox) * e), Math.round((reg[1] + r.s.oy) * e), Math.round(reg[2] * e), Math.round(reg[3] * e)); }
    ['padrao', 'robusto', 'esguio'].forEach((preset, pi) => {
      const sem = (s, cal) => cal.forEach(x => { x.pinta = false; });
      const base = render(preset, sem), idat = crop(base), W = idat.width, H = idat.height, dB = idat.data, e = base.cv.escala;
      const nM = base.cal[0].massas.length, nE = base.cal[1].massas.length; const alvos = [];
      // máscara da calça (alfa da própria renderização das calças sozinhas)
      const masc = render(preset, (s, cal) => { s.partes = s.partes.filter(x => x.papel === 'calca'); cal.forEach(x => { x.pinta = false; }); }); const dm = crop(masc).data;
      const stat = []; const melhor = new Int16Array(W * H).fill(-1), melhorV = new Float32Array(W * H);
      for (let leg = 0; leg < 2; leg++) { const n = base.cal[leg].massas.length; for (let i = 0; i < n; i++) {
        const r = render(preset, (s, cal) => { cal.forEach(x => { x.pinta = false; }); cal[leg].massas = cal[leg].massas.filter((_, j) => j !== i); }); const d = crop(r).data; let soma = 0, mx = 0, area = 0;
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const ii = (y * W + x) * 4; if (dm[ii + 3] < 200) continue; const dl = lum(dB, ii) - lum(d, ii); if (dl > 3) { area++; soma += dl; if (dl > mx) mx = dl; if (dl > melhorV[y * W + x]) { melhorV[y * W + x] = dl; melhor[y * W + x] = leg * 100 + i; } } }
        stat.push({ leg: leg ? 'D' : 'E', i, nome: i < 14 ? NOMES[i] : NOMES[14 + ((i - 14) % 3)], area_px: area, soma: Math.round(soma), max: +mx.toFixed(1) }); } }
      out[preset] = stat.sort((a, b) => b.soma - a.soma).slice(0, 8);
      // (B) realces pintados: render completo com e sem realce
      const comP = render(preset, (s, cal) => {}), semR = render(preset, (s, cal) => cal.forEach(x => { x.realce = false; })), dA = crop(comP).data, dR = crop(semR).data; let nPix = 0, somaR = 0, mxR = 0; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const ii = (y * W + x) * 4; if (dm[ii + 3] < 200) continue; const dl = lum(dA, ii) - lum(dR, ii); if (dl > 6) { nPix++; somaR += dl; if (dl > mxR) mxR = dl; } } out[preset + '_realces'] = { pixels_com_realce_acima_de_6: nPix, soma: Math.round(somaR), max: +mxR.toFixed(1), pixels_calca: (() => { let n = 0; for (let ii = 3; ii < dm.length; ii += 4) if (dm[ii] > 200) n++; return n; })() };
      // imagem: coluna por preset — completo, só sombreamento (sem pinceladas), sem realces pintados, mapa de contribuição
      const x0 = 6 + pi * 590, cw = reg[2] * 5.2, ch = reg[3] * 5.2, linhas = [['completo (pinceladas + realces)', comP], ['só sombreamento das massas (sem pinceladas)', base], ['sem realces pintados', semR]];
      linhas.forEach(([n, r], li) => { const cv = r.cv, ee = cv.escala; c.drawImage(cv, (reg[0] + r.s.ox) * ee, (reg[1] + r.s.oy) * ee, reg[2] * ee, reg[3] * ee, x0, 40 + li * (ch + 24), cw, ch); c.fillStyle = '#fff'; c.fillText(preset + ' — ' + n, x0, 34 + li * (ch + 24)); });
      // mapa: onde cada massa é a maior fonte de luz (delta > 6)
      const my = 40 + 3 * (ch + 24); c.fillStyle = '#222'; c.fillRect(x0, my, cw, ch); const px = cw / W, py = ch / H; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const ii = (y * W + x) * 4; if (dm[ii + 3] < 200) continue; const m = melhor[y * W + x], v = melhorV[y * W + x]; c.fillStyle = m < 0 || v < 6 ? '#475569' : COR[m % 100]; c.fillRect(x0 + x * px, my + y * py, px + 0.6, py + 0.6); }
      c.fillStyle = '#fff'; c.fillText(preset + ' — massa que mais clareia cada pixel (cinza: < 6)', x0, my - 6);
    });
    c.font = '12px sans-serif'; NOMES.forEach((n, i) => { c.fillStyle = COR[i]; c.fillRect(6 + (i % 6) * 160, 960 + Math.floor(i / 6) * 16 - 4, 12, 12); c.fillStyle = '#fff'; c.fillText(n, 22 + (i % 6) * 160, 962 + Math.floor(i / 6) * 16 + 6); });
    return out;
  });
  const j = await p.evaluate(() => document.getElementById('f').toDataURL('image/png')); fs.writeFileSync(__dirname + '/../prototipo/diagnostico_fase4_2f1_manchas.png', Buffer.from(j.split(',')[1], 'base64'));
  console.log(JSON.stringify(res, null, 1)); console.log(erros.join('|') || 'sem erros'); await b.close();
})();
