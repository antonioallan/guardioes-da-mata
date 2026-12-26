// Ferramenta de desenvolvimento (fase 4.2E): regressão visual. Renderiza os protótipos preservados com a Anatomia da fase anterior (HEAD) e com a atual; devem ser idênticos. Também confere o original contra o motor antigo.
const { chromium } = require(process.env.PW || 'playwright-core'); const fs = require('fs'), cp = require('child_process');
(async () => {
  const head = cp.execSync('git show HEAD:src/anatomia.js', { cwd: __dirname + '/..' }).toString().replace(/^var Anatomia = /m, 'var AnatomiaHEAD = ').replace(/^if \(typeof module.*$/m, '');
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const p = await (await b.newContext()).newPage(); const erros = []; p.on('pageerror', e => erros.push(e.message)); await p.goto('about:blank');
  for (const f of ['prototipo/pintor_f321.js', 'prototipo/pintor_partes_f321.js', 'prototipo/lenhador_f321.js', 'src/pintor.js', 'src/pintor_partes.js', 'src/anatomia.js']) await p.addScriptTag({ content: fs.readFileSync(__dirname + '/../' + f, 'utf8') });
  await p.addScriptTag({ content: head });
  for (const f of ['prototipo/anatomia_f42b.js', 'prototipo/lenhador.js', 'prototipo/lenhador_cabeca.js', 'prototipo/lenhador_tronco_f42b.js', 'prototipo/lenhador_tronco.js', 'prototipo/lenhador_bracos.js', 'prototipo/lenhador_maos.js', 'prototipo/lenhador_maos_f42e.js']) await p.addScriptTag({ content: fs.readFileSync(__dirname + '/../' + f, 'utf8') });
  const res = await p.evaluate(() => {
    const dados = cv => cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data, dif = (A, B) => { if (A.length !== B.length) return -1; let n = 0; for (let i = 0; i < A.length; i++) if (A[i] !== B[i]) n++; return n; }, out = {}, atual = Anatomia, q = { qualidade: 'padrao' };
    const casos = { original: () => lenhadorNovo(0), cabeca: () => lenhadorCabeca(0), tronco_f42b: () => lenhadorTronco42B(0, { corpo: CORPOS_TRONCO42B.robusto }), tronco_f42b1: () => lenhadorTronco(0, { corpo: CORPOS_TRONCO.padrao }), tronco_f42b1_robusto: () => lenhadorTronco(0, { corpo: CORPOS_TRONCO.robusto }), bracos_padrao: () => lenhadorBracos(0, { corpo: CORPOS_BRACOS.padrao }), bracos_robusto: () => lenhadorBracos(0, { corpo: CORPOS_BRACOS.robusto }), bracos_esguio: () => lenhadorBracos(0, { corpo: CORPOS_BRACOS.esguio }), maos_f42d: () => lenhadorMaos(0, { corpo: CORPOS_MAOS.padrao }), maos_f42d_robusto: () => lenhadorMaos(0, { corpo: CORPOS_MAOS.robusto }) };
    for (const k in casos) { window.Anatomia = atual; const a = dados(Pintor.renderizar(casos[k](), q)); window.Anatomia = AnatomiaHEAD; const b = dados(Pintor.renderizar(casos[k](), q)); out[k] = dif(a, b); }
    window.Anatomia = atual;
    // 4.2E: composição, mão livre, machado e buracos
    const sE = lenhadorMaos42E(0, {}), sD = lenhadorMaos(0, {}), PE = sE.partes, PD = sD.partes, iCaboE = PE.findIndex(q => q.mat === 'madeira' && q.sombraForca === 0.4), iCaboD = PD.findIndex(q => q.mat === 'madeira' && q.sombraForca === 0.4);
    const ix = (P, f) => P.map((q, i) => [q, i]).filter(([q, i]) => f(q, i)).map(([, i]) => i);
    const palmaF = ix(PE, q => q.mat === 'pele' && q.regiao === 'braco-f' && q.vol === 0.85), dedosAtras = ix(PE, (q, i) => q.mat === 'pele' && q.regiao === 'braco-f' && q.vol === 0.9 && q.linha === true && q.sombra === false && i < iCaboE), dedosFrente = ix(PE, (q, i) => q.mat === 'pele' && q.regiao === 'braco-f' && q.vol === 0.9 && q.linha === true && q.sombra !== false && i > iCaboE), poleF = ix(PE, (q, i) => q.mat === 'pele' && q.regiao === 'braco-f' && q.vol === 0.95 && i > iCaboE);
    out.ordem_palma_atras_cabo_frente_polegar = (palmaF.length === 1 && dedosAtras.length === 4 && Math.min(...dedosAtras) > palmaF[0] && Math.max(...dedosAtras) < iCaboE && dedosFrente.length === 4 && Math.min(...dedosFrente) > iCaboE && poleF.length === 1 && poleF[0] > Math.max(...dedosFrente)) ? 0 : 1;
    const palmaT = ix(PE, q => q.mat === 'pele' && q.regiao === 'braco-t' && q.vol === 0.85), dedosT = ix(PE, q => q.mat === 'pele' && q.regiao === 'braco-t' && q.vol === 0.9 && q.linha === true);
    out.ordem_mao_livre = (palmaT.length === 1 && dedosT.length === 4 && Math.min(...dedosT) > palmaT[0]) ? 0 : 1;
    const g = P => JSON.stringify(P[P.findIndex(q => q.mat === 'madeira' && q.sombraForca === 0.4)].forma.guia), gm = JSON.stringify(PD.filter(q => q.mat === 'madeira').map(q => q.forma.guia)) === JSON.stringify(PE.filter(q => q.mat === 'madeira').map(q => q.forma.guia));
    out.machado_inalterado = (g(PE) === g(PD) && gm && PE[iCaboE].cor === PD[iCaboD].cor) ? 0 : 1;
    // mão livre: a geometria (formas) é a mesma da 4.2D; só as unhas mudam de cor/sombra
    const livreE = PE.filter(q => q.regiao === 'braco-t' && q.mat === 'pele'), livreD = PD.filter(q => q.regiao === 'braco-t' && q.mat === 'pele');
    out.mao_livre_geometria = livreE.length === livreD.length && livreE.every((q, i) => (q.relevo ? true : (q.vol === livreD[i].vol && q.cor === livreD[i].cor))) ? 0 : 1;
    const rend = (s, r) => { const cv = Pintor.renderizar(s, { qualidade: 'padrao' }), d = cv.getContext('2d').getImageData(Math.round((r[0] + s.ox) * cv.escala), Math.round((r[1] + s.oy) * cv.escala), Math.round(r[2] * cv.escala), Math.round(r[3] * cv.escala)).data; return d; };
    const dLiv = (A, B) => { let n = 0, tot = 0; for (let i = 0; i < A.length; i += 4) { const dd = Math.abs(A[i] - B[i]) + Math.abs(A[i + 1] - B[i + 1]) + Math.abs(A[i + 2] - B[i + 2]) + Math.abs(A[i + 3] - B[i + 3]); if (dd > 6) n++; tot += dd; } return [n, A.length / 4]; };
    const [nL, tL] = dLiv(rend(sD, [-46, -52, 22, 26]), rend(sE, [-46, -52, 22, 26])); out.mao_livre_pixels_diferentes_pct = +(100 * nL / tL).toFixed(2);
    const cvm = Pintor.renderizar(sE, { qualidade: 'padrao' }), dm = cvm.getContext('2d').getImageData(0, 0, cvm.width, cvm.height).data, al = (x, y) => dm[(Math.round((y + sE.oy) * cvm.escala) * cvm.width + Math.round((x + sE.ox) * cvm.escala)) * 4 + 3];
    let buracos = 0; [[[-33, -42.5], [-33, -33]], [[28.2, -55], [29.4, -50]], [[27.5, -53], [25.5, -48.5]]].forEach(([a, b]) => { for (let t = 0; t <= 1.001; t += 0.1) if (al(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t) < 240) buracos++; }); out.buracos_punho_palma = buracos;
    window.Anatomia = atual; out.original_x_motor_antigo = dif(dados(PintorF321.renderizar(lenhadorF321(0), q)), dados(Pintor.renderizar(lenhadorNovo(0), q))); return out;
  });
  console.log(JSON.stringify(res)); console.log(erros.join('|') || 'sem erros'); await b.close(); process.exit(Object.entries(res).some(([k, v]) => k !== 'mao_livre_pixels_diferentes_pct' && v !== 0) ? 1 : 0);
})();
