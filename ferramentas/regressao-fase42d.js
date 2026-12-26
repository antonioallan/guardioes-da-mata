// Ferramenta de desenvolvimento (fase 4.2D): regressão visual. Renderiza os protótipos preservados com a Anatomia da fase anterior (HEAD) e com a atual; devem ser idênticos. Também confere o original contra o motor antigo.
const { chromium } = require(process.env.PW || 'playwright-core'); const fs = require('fs'), cp = require('child_process');
(async () => {
  const head = cp.execSync('git show HEAD:src/anatomia.js', { cwd: __dirname + '/..' }).toString().replace(/^var Anatomia = /m, 'var AnatomiaHEAD = ').replace(/^if \(typeof module.*$/m, '');
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const p = await (await b.newContext()).newPage(); const erros = []; p.on('pageerror', e => erros.push(e.message)); await p.goto('about:blank');
  for (const f of ['prototipo/pintor_f321.js', 'prototipo/pintor_partes_f321.js', 'prototipo/lenhador_f321.js', 'src/pintor.js', 'src/pintor_partes.js', 'src/anatomia.js']) await p.addScriptTag({ content: fs.readFileSync(__dirname + '/../' + f, 'utf8') });
  await p.addScriptTag({ content: head });
  for (const f of ['prototipo/anatomia_f42b.js', 'prototipo/lenhador.js', 'prototipo/lenhador_cabeca.js', 'prototipo/lenhador_tronco_f42b.js', 'prototipo/lenhador_tronco.js', 'prototipo/lenhador_bracos.js', 'prototipo/lenhador_maos.js']) await p.addScriptTag({ content: fs.readFileSync(__dirname + '/../' + f, 'utf8') });
  const res = await p.evaluate(() => {
    const dados = cv => cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data, dif = (A, B) => { if (A.length !== B.length) return -1; let n = 0; for (let i = 0; i < A.length; i++) if (A[i] !== B[i]) n++; return n; }, out = {}, atual = Anatomia, q = { qualidade: 'padrao' };
    const casos = { original: () => lenhadorNovo(0), cabeca: () => lenhadorCabeca(0), tronco_f42b: () => lenhadorTronco42B(0, { corpo: CORPOS_TRONCO42B.robusto }), tronco_f42b1: () => lenhadorTronco(0, { corpo: CORPOS_TRONCO.padrao }), tronco_f42b1_robusto: () => lenhadorTronco(0, { corpo: CORPOS_TRONCO.robusto }), bracos_padrao: () => lenhadorBracos(0, { corpo: CORPOS_BRACOS.padrao }), bracos_robusto: () => lenhadorBracos(0, { corpo: CORPOS_BRACOS.robusto }), bracos_esguio: () => lenhadorBracos(0, { corpo: CORPOS_BRACOS.esguio }) };
    for (const k in casos) { window.Anatomia = atual; const a = dados(Pintor.renderizar(casos[k](), q)); window.Anatomia = AnatomiaHEAD; const b = dados(Pintor.renderizar(casos[k](), q)); out[k] = dif(a, b); }
    window.Anatomia = atual;
    // estrutura da composição das mãos (ordem de desenho) e ausência de buracos entre antebraço, punho e palma
    const sp = lenhadorMaos(0, {}), P = sp.partes, iCabo = P.findIndex(q => q.mat === 'madeira' && q.sombraForca === 0.4);
    const palmaF = P.map((q, i) => [q, i]).filter(([q, i]) => q.mat === 'pele' && q.regiao === 'braco-f' && q.vol === 0.85 && i < iCabo).map(([, i]) => i), dedosF = P.map((q, i) => [q, i]).filter(([q, i]) => q.mat === 'pele' && q.regiao === 'braco-f' && q.vol === 0.9 && q.linha === true && i > iCabo).map(([, i]) => i), poleF = P.map((q, i) => [q, i]).filter(([q, i]) => q.mat === 'pele' && q.regiao === 'braco-f' && q.vol === 0.95 && i > iCabo).map(([, i]) => i);
    out.ordem_palma_cabo_dedos_polegar = (palmaF.length === 1 && iCabo > palmaF[0] && dedosF.length === 4 && Math.min(...dedosF) > iCabo && poleF.length === 1 && poleF[0] > Math.max(...dedosF)) ? 0 : 1;
    const palmaT = P.map((q, i) => [q, i]).filter(([q]) => q.mat === 'pele' && q.regiao === 'braco-t' && q.vol === 0.85).map(([, i]) => i), dedosT = P.map((q, i) => [q, i]).filter(([q]) => q.mat === 'pele' && q.regiao === 'braco-t' && q.vol === 0.9 && q.linha === true).map(([, i]) => i);
    out.ordem_mao_livre = (palmaT.length === 1 && dedosT.length === 4 && Math.min(...dedosT) > palmaT[0]) ? 0 : 1;
    const cvm = Pintor.renderizar(sp, { qualidade: 'padrao' }), dm = cvm.getContext('2d').getImageData(0, 0, cvm.width, cvm.height).data, al = (x, y) => dm[(Math.round((y + sp.oy) * cvm.escala) * cvm.width + Math.round((x + sp.ox) * cvm.escala)) * 4 + 3];
    let buracos = 0; [[[-33, -42.5], [-33, -33]], [[28.2, -55], [29.4, -50]], [[27.5, -53], [25.5, -48.5]]].forEach(([a, b]) => { for (let t = 0; t <= 1.001; t += 0.1) if (al(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t) < 240) buracos++; }); out.buracos_punho_palma = buracos;
    window.Anatomia = atual; out.original_x_motor_antigo = dif(dados(PintorF321.renderizar(lenhadorF321(0), q)), dados(Pintor.renderizar(lenhadorNovo(0), q))); return out;
  });
  console.log(JSON.stringify(res)); console.log(erros.join('|') || 'sem erros'); await b.close(); process.exit(Object.values(res).some(v => v !== 0) ? 1 : 0);
})();
