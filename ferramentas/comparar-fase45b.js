// Ferramenta de desenvolvimento (fase 4.5B): comparações visuais Iara original × cabeça/pescoço anatômicos + métricas e desempenho.
// Uso: node ferramentas/comparar-fase45b.js [imagens|metricas|perf]   (imagens grava prototipo/comparacao_fase4_5b_*.png)
const { chromium } = require(process.env.PW || 'playwright-core'); const fs = require('fs'); const R = __dirname + '/../', MODO = process.argv[2] || 'imagens', OUT = process.env.OUT || R + 'prototipo/';
const ARQ = ['src/pintor.js', 'src/pintor_partes.js', 'src/anatomia.js', 'prototipo/iara.js', 'prototipo/iara_cabeca_f45b.js'];
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] }); const p = await (await b.newContext({ viewport: { width: 1800, height: 1000 } })).newPage(); const erros = []; p.on('pageerror', e => erros.push(e.message)); await p.goto('about:blank');
  for (const f of ARQ) await p.addScriptTag({ content: fs.readFileSync(R + f, 'utf8') });
  const res = await p.evaluate(({ MODO }) => {
    const out = {}, BG = '#6fb55a', q = { qualidade: 'alta' }, qn = { qualidade: 'padrao' };
    const mk = (w, h) => { document.body.innerHTML = '<canvas id="f" width="' + w + '" height="' + h + '"></canvas>'; const cv = document.getElementById('f'), c = cv.getContext('2d'); c.fillStyle = BG; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = 'bold 15px sans-serif'; return [cv, c]; };
    const A = () => iaraNova(0), N = () => iaraCabeca45B(0, {}), crop = (c, s, cv, r, k, x, y, n) => { c.drawImage(cv, (r[0] + s.ox) * cv.escala, (r[1] + s.oy) * cv.escala, r[2] * cv.escala, r[3] * cv.escala, x, y, r[2] * k, r[3] * k); if (n) c.fillText(n, x + 2, y - 6); };
    if (MODO === 'imagens') {
      const sA = A(), sN = N(), rA = Pintor.renderizar(sA, q), rN = Pintor.renderizar(sN, q), nA = Pintor.renderizar(A(), qn), nN = Pintor.renderizar(N(), qn);
      { const [cv, c] = mk(1500, 800); [1, 1.4, 2].forEach((k, i) => { const x = 20 + [0, 190, 470][i]; c.drawImage(nA, x, 40, nA.width / nA.escala * k, nA.height / nA.escala * k); c.drawImage(nN, x + 750 - 20, 40, nN.width / nN.escala * k, nN.height / nN.escala * k); c.fillText(k + 'x', x, 28); }); c.fillText('antes (esq.) | depois (dir.): tamanho normal', 520, 18); c.drawImage(rA, 20, 330, rA.width / rA.escala * 3.4, rA.height / rA.escala * 3.4); c.drawImage(rN, 780, 330, rN.width / rN.escala * 3.4, rN.height / rN.escala * 3.4); out.geral = cv.toDataURL(); }
      { const [cv, c] = mk(1060, 540); const reg = [-24, -82, 48, 44]; crop(c, sA, rA, reg, 10.4, 20, 40, 'antes'); crop(c, sN, rN, reg, 10.4, 540, 40, 'depois (cabeça anatômica)'); out.cabeca = cv.toDataURL(); }
      { const [cv, c] = mk(1060, 440); const reg = [-16, -56, 32, 20]; crop(c, sA, rA, reg, 15.5, 20, 40, 'antes'); crop(c, sN, rN, reg, 15.5, 540, 40, 'depois (pescoço e colo)'); out.pescoco = cv.toDataURL(); }
      { const nuA = A(); nuA.partes = nuA.partes.filter(x => !(x.mat === 'cabelo' && x.cor !== '#2c2050')); const nuN = iaraCabeca45B(0, { nu: true }), a = Pintor.renderizar(nuA, q), n = Pintor.renderizar(nuN, q), [cv, c] = mk(1060, 640); const reg = [-24, -80, 48, 42]; nuA.partes = nuA.partes.filter(x => x.mat !== 'tecido' || x.cor === '#25bfa6' || x.cor === '#3fd8bf'); crop(c, sA, Pintor.renderizar(nuA, q), reg, 10.4, 20, 40, 'antes, cabeça nua'); crop(c, nuN, n, reg, 10.4, 540, 40, 'depois, cabeça nua'); out.nua = cv.toDataURL(); }
      { // silhueta da cabeça: contorno antigo (vermelho) × novo (azul), peças isoladas em cor lisa
        const so = (s, f, cor) => { s.partes = s.partes.filter(f); s.partes.forEach(x => { x.mat = 'liso'; x.cor = cor; x.pinta = false; x.massas = undefined; x.textura = undefined; x.sombra = false; x.linha = false; x.geoSuave = undefined; }); s.decalques = undefined; return s; };
        const a = so(A(), x => x.usaRelevo && x.anatomia, '#ff2020'), n = so(N(), x => x.papel === 'iara-cabeca', '#2060ff'), ra = Pintor.renderizar(a, q), rn = Pintor.renderizar(n, q), [cv, c] = mk(1060, 640); const reg = [-20, -78, 40, 36], k = 14;
        c.save(); c.globalAlpha = 0.55; crop(c, a, ra, reg, k, 20, 40); crop(c, n, rn, reg, k, 20, 40); c.restore(); c.fillStyle = '#fff'; c.fillText('contorno antigo (vermelho) × novo (azul)', 20, 28);
        crop(c, a, ra, reg, 7, 600, 40, 'antigo'); crop(c, n, rn, reg, 7, 600, 330, 'novo'); out.silhueta = cv.toDataURL(); }
      { // elementos preservados: olhos, cílios, sobrancelhas, boca — só as feições, antes e depois, sobre fundo liso
        const so = (s) => { const i0 = s.partes.findIndex(x => x.usaRelevo && x.anatomia), i1 = s.partes.findIndex((x, i) => i > i0 && x.cor === '#264aa0'); s.partes = s.partes.slice(i0 + 1, i1); s.decalques = undefined; return s; };
        const a = so(A()), n = so(N()), ra = Pintor.renderizar(a, q), rn = Pintor.renderizar(n, q), [cv, c] = mk(1060, 440); const reg = [-14, -68, 28, 24], k = 18; crop(c, a, ra, reg, k, 20, 40, 'antes: só as feições'); crop(c, n, rn, reg, k, 540, 40, 'depois: só as feições'); out.feicoes = cv.toDataURL(); }
      { const [cv, c] = mk(1060, 700); crop(c, sA, rA, [-30, -82, 60, 60], 8, 10, 40, 'antes'); crop(c, sN, rN, [-30, -82, 60, 60], 8, 540, 40, 'depois'); c.fillText('cabeça + cabelo + flores, 8x', 10, 20); out.completo = cv.toDataURL(); }
    }
    if (MODO === 'metricas') {
      const s = N(), c = s.cabeca45B, m = c.contorno.metricas(), bb = c.contorno.bbox();
      out.contorno = { vertices: m.vertices, inflexoes: m.inflexoes, quinas: m.quinas, curvaturaMax: +m.curvaturaMax.toFixed(3), curvaturaMedia: +m.curvaturaMedia.toFixed(3), bbox: bb.map(v => +v.toFixed(2)) };
      out.marcos = { olhoE: c.marcos.olhoE.map(v => +v.toFixed(2)), olhoD: c.marcos.olhoD.map(v => +v.toFixed(2)), boca: c.marcos.boca.map(v => +v.toFixed(2)), comissuras: [c.marcos.comissuraE, c.marcos.comissuraD].map(a => a.map(v => +v.toFixed(2))), nariz: c.marcos.nariz };
      out.dentro = { olhoE: c.contorno.contem(c.marcos.olhoE[0], c.marcos.olhoE[1]), olhoD: c.contorno.contem(c.marcos.olhoD[0], c.marcos.olhoD[1]), boca: c.contorno.contem(c.marcos.boca[0], c.marcos.boca[1]), narizPonta: c.contorno.contem(c.marcos.nariz.x, c.marcos.nariz.ponta) };
      out.massas = c.massas.length; out.pecas = { antes: A().partes.length, depois: s.partes.length }; out.sxsy = [c.sx, c.sy].map(v => +v.toFixed(3)); out.indices = c.indices;
    }
    if (MODO === 'perf') {
      const med = (f, n) => { const t = []; for (let i = 0; i < n; i++) { const t0 = performance.now(); f(); t.push(performance.now() - t0); } return Math.min.apply(null, t); };
      const cfg = { desempenho: { qualidade: 'desempenho' }, padrao: qn, alta: q }, r = {}; for (const k in cfg) { r[k] = { antes: [], depois: [] }; for (let i = 0; i < 9; i++) { r[k].antes.push(med(() => Pintor.renderizar(A(), cfg[k]), 1)); r[k].depois.push(med(() => Pintor.renderizar(N(), cfg[k]), 1)); } r[k] = { antes: Math.round(Math.min.apply(null, r[k].antes)), depois: Math.round(Math.min.apply(null, r[k].depois)) }; }
      out.perf_ms_minimo = r; out.montagem_spec_ms = { antes: +(med(() => A(), 20)).toFixed(2), depois: +(med(() => N(), 20)).toFixed(2) };
    }
    return out;
  }, { MODO });
  if (MODO === 'imagens') { for (const k in res) fs.writeFileSync(OUT + 'comparacao_fase4_5b_' + k + '.png', Buffer.from(res[k].split(',')[1], 'base64')); console.log(Object.keys(res).length + ' imagens'); } else console.log(JSON.stringify(res, null, 1));
  console.log(erros.join('|') || 'sem erros'); await b.close();
})();
