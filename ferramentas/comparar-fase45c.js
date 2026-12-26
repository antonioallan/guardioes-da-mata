// Ferramenta de desenvolvimento (fase 4.5C, gate do cabelo): compara 4.5B (original) × A × B × C. Modos: imagens | metricas | perf.
const { chromium } = require(process.env.PW || 'playwright-core'); const fs = require('fs'); const R = __dirname + '/../', MODO = process.argv[2] || 'imagens', OUT = process.env.OUT || R + 'prototipo/';
const ARQ = ['src/pintor.js', 'src/pintor_partes.js', 'src/anatomia.js', 'prototipo/iara.js', 'prototipo/iara_cabeca_f45b.js', 'prototipo/iara_cabelo_gate_f45c.js'];
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] }); const p = await (await b.newContext({ viewport: { width: 1800, height: 1000 } })).newPage(); const erros = []; p.on('pageerror', e => erros.push(e.message)); await p.goto('about:blank');
  for (const f of ARQ) await p.addScriptTag({ content: fs.readFileSync(R + f, 'utf8') });
  const res = await p.evaluate(({ MODO }) => {
    const out = {}, G = ['original', 'A', 'B', 'C'], NOME = { original: '4.5B (original)', A: 'A conservadora', B: 'B intermediária', C: 'C mais aberta' }, BG = '#6fb55a', q = { qualidade: 'alta' }, qn = { qualidade: 'padrao' };
    const mk = (w, h) => { document.body.innerHTML = '<canvas id="f" width="' + w + '" height="' + h + '"></canvas>'; const cv = document.getElementById('f'), c = cv.getContext('2d'); c.fillStyle = BG; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = 'bold 15px sans-serif'; return [cv, c]; };
    const S = g => iaraCabeloGate45C(0, { gate: g }), dados = cv => cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data;
    const crop = (c, s, cv, r, k, x, y, n) => { c.drawImage(cv, (r[0] + s.ox) * cv.escala, (r[1] + s.oy) * cv.escala, r[2] * cv.escala, r[3] * cv.escala, x, y, r[2] * k, r[3] * k); if (n) c.fillText(n, x + 2, y - 6); };
    if (MODO === 'imagens') {
      const sp = {}, ra = {}, rn = {}; G.forEach(g => { sp[g] = S(g); ra[g] = Pintor.renderizar(sp[g], q); rn[g] = Pintor.renderizar(S(g), qn); });
      { const [cv, c] = mk(1500, 830); G.forEach((g, i) => { const X = 10 + i * 370; c.fillText(NOME[g], X, 18); [[1, 0], [1.4, 130], [2, 330]].forEach(([k, y0]) => { const r = rn[g]; c.drawImage(r, X + (k === 2 ? 0 : 0), 30 + (k === 1 ? 0 : k === 1.4 ? 120 : 260) , r.width / r.escala * k, r.height / r.escala * k); }); }); out.geral = cv.toDataURL(); }
      { const [cv, c] = mk(1660, 560); G.forEach((g, i) => crop(c, sp[g], ra[g], [-44, -82, 88, 100], 4.5, 10 + i * 405, 30, NOME[g])); out.completo = cv.toDataURL(); }
      { const [cv, c] = mk(1660, 520); G.forEach((g, i) => crop(c, sp[g], ra[g], [-34, -80, 68, 44], 5.9, 10 + i * 405, 30, NOME[g])); out.cabelo = cv.toDataURL(); }
      { const [cv, c] = mk(1660, 470); G.forEach((g, i) => crop(c, sp[g], ra[g], [-26, -56, 52, 24], 7.7, 10 + i * 405, 30, NOME[g])); out.ombros_colo = cv.toDataURL(); }
      { const [cv, c] = mk(1660, 470); G.forEach((g, i) => crop(c, sp[g], ra[g], [-28, -50, 56, 30], 7.2, 10 + i * 405, 30, NOME[g])); out.bracos = cv.toDataURL(); }
      { const [cv, c] = mk(1660, 540); G.forEach((g, i) => { const t = document.createElement('canvas'); t.width = ra[g].width; t.height = ra[g].height; const tc = t.getContext('2d'); tc.drawImage(ra[g], 0, 0); tc.globalCompositeOperation = 'source-in'; tc.fillStyle = '#14202c'; tc.fillRect(0, 0, t.width, t.height); c.fillStyle = '#d9e4ec'; c.fillRect(i * 415, 0, 415, 540); const k = 3.6; c.drawImage(t, 10 + i * 415, 30, t.width / ra[g].escala * k, t.height / ra[g].escala * k); c.fillStyle = '#14202c'; c.fillText(NOME[g], 12 + i * 415, 20); }); out.silhueta = cv.toDataURL(); }
    }
    if (MODO === 'metricas') {
      const o = {}, base = Pintor.renderizar(S('original'), q), alfa = cv => { const d = dados(cv); let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 128) n++; return n; };
      const semCabelo = g => { const s = S(g); s.partes = s.partes.filter(x => !(x.mat === 'cabelo' && x.cor !== '#2c2050' && x.cor !== '#10265e')); return s; }; // mantém o miolo escuro
      const soCorpo = g => { const s = S(g); s.partes = s.partes.filter(x => (x.regiao === 'braco-e' || x.regiao === 'braco-d') && x.mat === 'pele' || (x.mat === 'tecido' && x.cor === '#25bfa6') || (x.mat === 'pele' && x.papel === 'iara-pescoco') || (x.mat === 'pele' && x.vol === 0.9 && !x.papel)); return s; };
      G.forEach(g => {
        const cv = Pintor.renderizar(S(g), q), nh = Pintor.renderizar(semCabelo(g), q), cb = Pintor.renderizar(soCorpo(g), q), d = dados(cv), dn = dados(nh), dc = dados(cb); let corpo = 0, exp = 0, cabelo = 0;
        for (let i = 0; i < d.length; i += 4) { if (d[i + 3] < 200) continue; const difH = Math.abs(d[i] - dn[i]) + Math.abs(d[i + 1] - dn[i + 1]) + Math.abs(d[i + 2] - dn[i + 2]); if (difH > 40) cabelo++; if (dc[i + 3] > 200) { corpo++; if (difH <= 40) exp++; } }
        const lar = (yy) => { const sc = cv.escala, py = Math.round((yy + S('original').oy) * sc), W = cv.width; let x0 = -1, x1 = -1; for (let x = 0; x < W; x++) if (d[(py * W + x) * 4 + 3] > 128) { if (x0 < 0) x0 = x; x1 = x; } return +((x1 - x0) / sc).toFixed(1); };
        o[g] = { silhueta_px: alfa(cv), cabelo_visivel_px: cabelo, corpo_px: corpo, corpo_exposto_pct: +(100 * exp / corpo).toFixed(1), largura_y: { '-62': lar(-62), '-46': lar(-46), '-34': lar(-34), '-22': lar(-22) } };
      });
      Object.keys(o).forEach(g => { o[g].silhueta_rel = +(o[g].silhueta_px / o.original.silhueta_px).toFixed(3); o[g].cabelo_rel = +(o[g].cabelo_visivel_px / o.original.cabelo_visivel_px).toFixed(3); }); out.m = o;
      out.pecas = G.map(g => S(g).partes.length); out.mechas = G.map(g => S(g).partes.filter(x => x.mat === 'cabelo').length);
    }
    if (MODO === 'perf') {
      const r = {}; G.forEach(g => r[g] = []); for (let k = 0; k < 7; k++) G.forEach(g => { const t0 = performance.now(); Pintor.renderizar(S(g), qn); r[g].push(performance.now() - t0); }); G.forEach(g => r[g] = Math.round(Math.min.apply(null, r[g]))); out.perf_padrao_ms_minimo = r;
    }
    return out;
  }, { MODO });
  if (MODO === 'imagens') { for (const k in res) fs.writeFileSync(OUT + 'comparacao_fase4_5c_' + k + '.png', Buffer.from(res[k].split(',')[1], 'base64')); console.log(Object.keys(res).length + ' imagens'); } else console.log(JSON.stringify(res, null, 1));
  console.log(erros.join('|') || 'sem erros'); await b.close();
})();
