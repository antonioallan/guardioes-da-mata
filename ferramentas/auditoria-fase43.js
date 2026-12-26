// Ferramenta de desenvolvimento (fase 4.3, etapa 1): auditoria visual SEM alterar nenhuma peça. Renderiza a composição efetiva (4.2F.1 padrão) e grava as 10 imagens de auditoria + comparação com os módulos aprovados.
const { chromium } = require(process.env.PW || 'playwright-core'); const fs = require('fs');
const ARQ = ['src/pintor.js', 'src/pintor_partes.js', 'src/anatomia.js', 'prototipo/lenhador.js', 'prototipo/lenhador_cabeca.js', 'prototipo/lenhador_tronco.js', 'prototipo/lenhador_bracos.js', 'prototipo/lenhador_maos.js', 'prototipo/lenhador_maos_f42e.js', 'prototipo/lenhador_composicao_f42e1.js', 'prototipo/lenhador_composicao_f42e2.js', 'prototipo/lenhador_composicao_f42e3.js', 'prototipo/lenhador_pernas.js', 'prototipo/lenhador_pernas_f42f1.js'].concat(process.env.EXTRA ? process.env.EXTRA.split(',') : []);
const FUN = process.env.FUN || 'lenhadorPernas42F1', PREF = process.env.PREF || 'auditoria_fase43_', OUT = process.env.OUT || (__dirname + '/../prototipo/');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const p = await (await b.newContext({ viewport: { width: 1800, height: 1000 } })).newPage(); const erros = []; p.on('pageerror', e => erros.push(e.message)); await p.goto('about:blank'); for (const f of ARQ) await p.addScriptTag({ content: fs.readFileSync(__dirname + '/../' + f, 'utf8') });
  const imagens = await p.evaluate(({ FUN }) => {
    const out = {}, BG = '#6fb55a', mk = (w, h) => { document.body.innerHTML = '<canvas id="f" width="' + w + '" height="' + h + '"></canvas>'; const cv = document.getElementById('f'), c = cv.getContext('2d'); c.fillStyle = BG; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = 'bold 15px sans-serif'; return [cv, c]; };
    const F = window[FUN], eff = () => F(0, { corpo: CORPOS_PERNAS42F.padrao }), q = { qualidade: 'alta' }, qn = { qualidade: 'padrao' };
    const crop = (c, s, cv, reg, k, x, y, nome) => { c.drawImage(cv, (reg[0] + s.ox) * cv.escala, (reg[1] + s.oy) * cv.escala, reg[2] * cv.escala, reg[3] * cv.escala, x, y, reg[2] * k, reg[3] * k); if (nome) c.fillText(nome, x + 2, y - 6); };
    const s0 = eff(), cvA = Pintor.renderizar(s0, q), cvN = Pintor.renderizar(eff(), qn), W = s0.w, H = s0.h;
    // 01 tamanho normal (1,4x como nas comparações, e 1x) em várias cópias lado a lado sobre fundo verde
    { const [cv, c] = mk(900, 330); [1, 1.4, 2].forEach((k, i) => { const x = 20 + [0, 160, 400][i]; c.drawImage(cvN, x, 40, cvN.width / cvN.escala * k, cvN.height / cvN.escala * k); c.fillText(k + 'x', x, 28); }); c.fillText('Lenhador 4.2F.1 (padrão) em tamanho normal', 560, 28); out['01_tamanho_normal'] = cv.toDataURL(); }
    // 02 ampliado
    { const [cv, c] = mk(900, 800); const k = 6; c.drawImage(cvA, 20, 10, cvA.width / cvA.escala * k, cvA.height / cvA.escala * k); out['02_ampliado'] = cv.toDataURL(); }
    const regs = { '03_cabeca_pescoco_ombros': [-30, -118, 90, 56, 9, 'Cabeça, pescoço e ombros'], '04_tronco_cintura': [-32, -80, 80, 54, 9, 'Tronco e cintura'], '05_ombros_bracos_maos': [-48, -82, 112, 62, 7.5, 'Ombros, braços e mãos'], '06_maos_machado': [10, -112, 62, 76, 10, 'Mãos e machado'], '07_pelve_pernas_botas': [-30, -42, 70, 48, 11, 'Pelve, pernas e botas'] };
    for (const k in regs) { const r = regs[k], [cv, c] = mk(r[2] * r[4] + 40, r[3] * r[4] + 50); crop(c, s0, cvA, r, r[4], 20, 30, r[5]); out[k] = cv.toDataURL(); }
    // 08 silhueta em uma cor
    { const [cv, c] = mk(900, 800); const k = 6, t = document.createElement('canvas'); t.width = cvA.width; t.height = cvA.height; const tc = t.getContext('2d'); tc.drawImage(cvA, 0, 0); tc.globalCompositeOperation = 'source-in'; tc.fillStyle = '#14202c'; tc.fillRect(0, 0, t.width, t.height); c.fillStyle = '#d9e4ec'; c.fillRect(0, 0, 900, 800); c.drawImage(t, 20, 10, t.width / cvA.escala * k, t.height / cvA.escala * k); c.fillStyle = '#14202c'; c.font = 'bold 15px sans-serif'; c.fillText('silhueta em uma cor', 700, 24); const sm = 1.4; c.drawImage(t, 700, 60, t.width / cvA.escala * sm, t.height / cvA.escala * sm); out['08_silhueta'] = cv.toDataURL(); }
    // 09 sem iluminação: formas e cores-base (material liso, sem massas/dobras/pinceladas)
    { const s = eff(); s.partes.forEach(q2 => { q2.mat = 'liso'; q2.pinta = false; q2.massas = undefined; q2.textura = undefined; q2.dobras = undefined; q2.geoSuave = undefined; q2.relevo = false; q2.pincelOpt = undefined; q2.sub = undefined; }); const cv2 = Pintor.renderizar(s, q), [cv, c] = mk(900, 800); c.drawImage(cv2, 20, 10, cv2.width / cv2.escala * 6, cv2.height / cv2.escala * 6); out['09_sem_iluminacao'] = cv.toDataURL(); }
    // 10 iluminação normal (completo, mesmo enquadramento) + ordem das peças
    { const [cv, c] = mk(900, 800); c.drawImage(cvA, 20, 10, cvA.width / cvA.escala * 6, cvA.height / cvA.escala * 6); out['10_com_iluminacao'] = cv.toDataURL(); }
    // 00 módulos aprovados lado a lado: original | 4.2E.3 | 4.2F | 4.2F.1
    { const [cv, c] = mk(1500, 520); [['original', () => lenhadorNovo(0)], ['4.2E.3 (ombro/barba/preensão)', () => lenhadorComposicao42E3(0, { corpo: CORPOS_COMP42E3.padrao })], ['4.2F (pernas)', () => lenhadorPernas42F(0, { corpo: CORPOS_PERNAS42F.padrao })], ['4.2F.1 (jeans) = efetiva', () => lenhadorPernas42F1(0, { corpo: CORPOS_PERNAS42F.padrao })]].forEach(([n, f], i) => { const s = f(), r = Pintor.renderizar(s, q); c.drawImage(r, 8 + i * 372, 30, r.width / r.escala * 2.9, r.height / r.escala * 2.9); c.fillText(n, 12 + i * 372, 20); }); out['00_modulos'] = cv.toDataURL(); }
    out.info = { pecas: s0.partes.length, w: W, h: H };
    return out;
  }, { FUN });
  const info = imagens.info; delete imagens.info; for (const k in imagens) fs.writeFileSync(OUT + PREF + k + '.png', Buffer.from(imagens[k].split(',')[1], 'base64'));
  console.log(JSON.stringify(info), Object.keys(imagens).length + ' imagens'); console.log(erros.join('|') || 'sem erros'); await b.close();
})();
