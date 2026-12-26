// Ferramenta de desenvolvimento (fase 4.6A): mago renderizado PELO MOTOR — parte da composição anatômica efetiva do Lenhador (cabeça, tronco, braços, mãos, pernas, botas), recolore e troca
// só os acessórios (gorro → chapéu de mago calibrado, barba branca, lâmina do machado → cristal no cajado). Não altera nenhum arquivo do Lenhador. Grava prototipo/mago_motor_f46a.png.
const { chromium } = require(process.env.PW || 'playwright-core'); const fs = require('fs'); const R = __dirname + '/../';
const ARQ = ['src/pintor.js', 'src/pintor_partes.js', 'src/anatomia.js', 'prototipo/lenhador.js', 'prototipo/lenhador_cabeca.js', 'prototipo/lenhador_tronco.js', 'prototipo/lenhador_tronco_f42b.js', 'prototipo/lenhador_bracos.js', 'prototipo/lenhador_maos.js', 'prototipo/lenhador_maos_f42e.js', 'prototipo/lenhador_composicao_f42e1.js', 'prototipo/lenhador_composicao_f42e2.js', 'prototipo/lenhador_composicao_f42e3.js', 'prototipo/lenhador_pernas.js', 'prototipo/lenhador_pernas_f42f1.js', 'prototipo/lenhador_integrado_f43.js', 'prototipo/lenhador_botas_f44.js', 'prototipo/lenhador_botas_f44f1.js', 'prototipo/acessorios_f46a.js'];
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] }); const p = await (await b.newContext()).newPage(); const erros = []; p.on('pageerror', e => erros.push(e.message)); await p.goto('about:blank');
  for (const f of ARQ) await p.addScriptTag({ content: fs.readFileSync(R + f, 'utf8') });
  const img = await p.evaluate(() => {
    const P = Pintor, s = lenhadorBotas44F1(0, { corpo: CORPOS_PERNAS42F.padrao }), rec = { '#d8453a': '#4f54b0', '#a83027': '#383c8c', '#c83f35': '#5a60bc', '#a8352c': '#383c8c', '#b02e26': '#383c8c', '#df4a3d': '#5a60bc', '#b6392f': '#383c8c', '#34588a': '#2f3280', '#3c6199': '#383c8c', '#8a5a2c': '#e8e6f0', '#7a4a22': '#d8d5e4', '#4a2a14': '#d8d6e4', '#e0e0e0': '#e0e0e0' };
    const CAB = Anatomia.Cabeca({ cx: 3, cxC: 1.0, cy: -83, larg: 33, alt: 30, dir: 0.3, olhoW: 0.225, olhoH: 0.14, olhoY: -0.1, narizY: 0.17, expr: 'bravo', topo: -100.5, queixo: -68.5 }), ref = Acessorios.referenciaCabeca(CAB);
    let partes = s.partes.filter((x, i) => i !== 1 && i !== 2 && x.cor !== '#f08a24' && x.cor !== '#f5a040');
    partes.forEach(x => { if (rec[x.cor] && (x.mat === 'tecido' || x.mat === 'cabelo')) { x.cor = rec[x.cor]; if (x.mat === 'tecido') x.textura = undefined; } });
    const N = P.Cabelo, Rz = (x, yy, ang, len, larg) => ({ x: x, y: yy, ang: ang, len: len, larg: larg, curva: 0 });
    N.grupo([Rz(-8, -72, 1.75, 22, 6), Rz(-2, -70, 1.65, 28, 6.6), Rz(4, -70, 1.55, 30, 6.6), Rz(10, -72, 1.4, 22, 6)], { seed: 43, cores: ['#e8e6f0', '#f6f5fb', '#d8d6e4'], gravidade: 0.12, gancho: 0.5, passos: 7, pBrilho: 0.6 }).forEach(m => partes.push(m));
    const h = Acessorios.chapeuMago(ref, null); h.partes.forEach(m => partes.push(m));
    partes.push({ mat: 'cristal', facetas: false, cor: '#7fe3ff', forma: P.forma.elipse(46, -108, 4.8, 6.4), vol: 1, pinta: false, sombraForca: 0.3, linha: false });
    s.partes = partes; s.h = 170; s.oy = 158;
    const q = { qualidade: 'alta' }, r = Pintor.renderizar(s, q), c2 = document.createElement('canvas'); c2.width = 1500; c2.height = 640; const c = c2.getContext('2d'); c.fillStyle = '#6fb55a'; c.fillRect(0, 0, 1500, 640);
    const k = 3.6; c.drawImage(r, 20, 10, r.width / r.escala * k, r.height / r.escala * k);
    const kz = 9; c.drawImage(r, (-26 + s.ox) * r.escala, (-142 + s.oy) * r.escala, 60 * r.escala, 80 * r.escala, 520, 10, 60 * kz, 80 * kz);
    const rn = Pintor.renderizar(s, { qualidade: 'padrao' }); c.drawImage(rn, 1100, 330, rn.width / rn.escala * 1.4, rn.height / rn.escala * 1.4); c.drawImage(rn, 1100 + 210, 250, rn.width / rn.escala * 2, rn.height / rn.escala * 2); c.fillStyle = '#fff'; c.font = 'bold 14px sans-serif'; c.fillText('1,4x e 2x', 1100, 320);
    return c2.toDataURL();
  });
  fs.writeFileSync(R + 'prototipo/mago_motor_f46a.png', Buffer.from(img.split(',')[1], 'base64')); console.log(erros.join('|') || 'ok'); await b.close();
})();
