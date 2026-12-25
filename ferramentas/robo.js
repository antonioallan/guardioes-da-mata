// Robô que joga as fases com estratégias simples (usado por testes.js).
const assert = require('assert');
function criar(M) {
  const { DADOS, Jogo, Salvar, maisProximoNoCaminho, pontoEm, dist } = M;
  const CICLO = (process.env.CICLO || 'saci,iara,caipora,saci,iara,boitata,saci').split(',');
  const ESP = { saci: 1, iara: 1, boitata: 0, caipora: 0 };

  function cobertura(g) {
    const am = [];
    g.caminhos.forEach(c => { for (let d = 0; d < c.len; d += 15) { const q = pontoEm(c, d); q.w = 1 + 2 * d / c.len; am.push(q); } });
    return g.pontos.map(p => am.reduce((s, a) => s + (dist(a.x, a.y, p.x, p.y) <= 160 ? a.w : 0), 0));
  }
  function estrategia(modo, tipos) {
    let cob = null, passo = 0;
    return function (g) {
      if (modo === 'nada') { if (g.estado === 'espera' || (g.estado === 'contagem' && g.cd < 19.5)) g.chamarOnda(); return; }
      if (!cob) {
        cob = cobertura(g); g.ordem = g.pontos.map((p, i) => i).sort((a, b) => cob[b] - cob[a]);
        const c0 = g.caminhos[0], q = pontoEm(c0, c0.len * 0.5); g.moverHeroi(q.x, q.y + 50);
      }
      passo++;
      // chamar ondas
      if (g.estado === 'espera' && g.t > 2) g.chamarOnda();
      else if (g.estado === 'contagem' && g.inimigos.length === 0 && g.cd < 16) g.chamarOnda();
      // construir / melhorar
      const meta = Math.min(g.pontos.length, +(process.env.BASE || 5) + Math.floor(g.ondaIdx * +(process.env.INC || 0)));
      for (let k = 0; k < 4; k++) {
        const nt = g.torres.length;
        if (nt < meta) {
          const tipo = tipos[nt % tipos.length];
          let livre = g.ordem.find(i => !g.pontos[i].torre);
          if (tipo === 'caipora' && g.torres.length) {
            let bs = -1;
            for (const i of g.ordem) {
              if (g.pontos[i].torre) continue;
              let r = null, bd = 1e9;
              for (const cam of g.caminhos) { const m = maisProximoNoCaminho(cam, g.pontos[i].x, g.pontos[i].y); if (m.dist < bd) { bd = m.dist; r = m; } }
              const sc = g.torres.filter(t => t.tipo !== 'caipora' && dist(t.x, t.y, r.x, r.y) <= 150).length - bd / 200;
              if (sc > bs) { bs = sc; livre = i; }
            }
          }
          if (g.moedas >= DADOS.torres[tipo].custo[0]) { g.construir(livre, tipo); continue; }
          break;
        }
        let melhor = null;
        for (const t of g.torres) if (t.nivel < 4 && (!melhor || t.nivel < melhor.nivel)) melhor = t;
        if (!melhor) break;
        const D = DADOS.torres[melhor.tipo];
        const custo = melhor.nivel === 3 ? D.esp[ESP[melhor.tipo]].custo : D.custo[melhor.nivel];
        if (g.moedas >= custo) { g.melhorar(melhor.id, ESP[melhor.tipo]); continue; }
        if (nt < g.pontos.length && g.moedas >= DADOS.torres[tipos[nt % tipos.length]].custo[0] + 40 && melhor.nivel >= 2) { g.construir(g.ordem.find(i => !g.pontos[i].torre), tipos[nt % tipos.length]); continue; }
        break;
      }
      if (passo % 2) return;
      // Cuca: desfazer sapos
      for (const t of g.torres) if (t.sapo > 0) { for (let k = 0; k < 4; k++) g.tocarSapo(t.id); }
      // magias e aliados
      const perto = g.inimigos.filter(e => !e.morto && e.d / e.len > 0.75);
      if (perto.length && g.cdMagia[0] <= 0) { const e = perto.reduce((a, b) => (b.d / b.len > a.d / a.len ? b : a)); g.usarMagia(0, e.x, e.y); }
      const terr = g.inimigos.filter(e => !e.ar);
      if (g.cdMagia[1] <= 0 && terr.length >= 8) g.usarMagia(1, 0, 0);
      const aperto = perto.length >= 3 || g.chefeAtivo && g.chefeAtivo.d / g.chefeAtivo.len > 0.5;
      if (aperto) {
        const alvo = g.chefeAtivo || perto[0];
        if (g.aliadosDisp.includes('mapinguari')) g.usarAliado('mapinguari');
        if (g.aliadosDisp.includes('minhocao')) g.usarAliado('minhocao', alvo.x, alvo.y);
        if (g.aliadosDisp.includes('lobisomem')) g.usarAliado('lobisomem', alvo.x, alvo.y);
      }
      // herói acompanha o inimigo mais perigoso perto do fim do primeiro trecho forte
      const alvoH = g.chefeAtivo || g.inimigos.filter(e => !e.ar).sort((a, b) => b.d / b.len - a.d / a.len)[0];
      if (alvoH && alvoH.d / alvoH.len > 0.35 && passo % 20 === 0) g.moverHeroi(alvoH.x, alvoH.y);
    };
  }
  function metaPorEstrelas(n) {
    const ordem = ['curupira', 'saci', 'iara', 'boitata', 'caipora', 'magias', 'curupira', 'saci', 'iara', 'boitata', 'caipora', 'magias', 'curupira', 'saci', 'iara', 'boitata', 'caipora', 'magias'];
    const est = Salvar.padrao(); for (let i = 0; i < 8; i++) if (n > i * 3) Salvar.registrarVitoria(est, i, Math.min(3, n - i * 3), 'normal');
    for (const id of ordem) Salvar.comprar(est, id);
    return est.gastos;
  }
  function jogar(idx, modo, tipos, meta, aliados, dif) {
    const g = new Jogo(idx, { dif: dif || 'normal', meta: meta, aliados: aliados, semEventos: true, seed: 7 });
    const est = estrategia(modo, tipos);
    let n = 0;
    while (g.status === 'jogando' && g.t < 1800) { g.passo(); if (++n % 30 === 0) est(g); }
    return { status: g.status, vidas: g.vidas, estrelas: g.status === 'vitoria' ? g.estrelasGanhas : 0, t: Math.round(g.t) };
  }
  return { jogar, metaPorEstrelas, CICLO, estrategia };
}
function rodar(M, t) {
  const R = criar(M), { Salvar } = M;
  console.log('Robô');
  const prog = []; let estrelas = 0; const aliadosPor = [];
  const est = Salvar.padrao();
  for (let i = 0; i < 8; i++) {
    const meta = R.metaPorEstrelas(estrelas), aliados = Salvar.aliadosDisponiveis(est, i);
    aliadosPor.push(aliados);
    const r = R.jogar(i, 'mista', R.CICLO, meta, aliados);
    prog.push({ meta, r });
    console.log('    fase ' + (i + 1) + ' mista: ' + r.status + ' vidas ' + r.vidas + ' estrelas ' + r.estrelas + ' (' + r.t + ' s)');
    if (r.estrelas > 0) { Salvar.registrarVitoria(est, i, r.estrelas, 'normal'); estrelas = Salvar.estrelasTotais(est); }
  }
  t('estratégia mista vence as 8 fases no Normal', () => { prog.forEach((p, i) => assert.strictEqual(p.r.status, 'vitoria', 'fase ' + (i + 1))); });
  t('não construir nada perde em todas as fases', () => {
    for (let i = 0; i < 8; i++) { const r = R.jogar(i, 'nada', R.CICLO, prog[i].meta, aliadosPor[i]); assert.notStrictEqual(r.status, 'vitoria', 'fase ' + (i + 1)); }
  });
  ['saci', 'iara', 'boitata', 'caipora'].forEach(tp => t('só ' + tp + ' não faz 3 estrelas da fase 3 em diante', () => {
    const res = [];
    for (let i = 2; i < 8; i++) { const r = R.jogar(i, 'mista', [tp], prog[i].meta, aliadosPor[i]); res.push(r.status + ':' + r.vidas); assert.ok(r.estrelas < 3, 'fase ' + (i + 1) + ' (' + r.vidas + ' vidas)'); }
    console.log('    só ' + tp + ': ' + res.join(' '));
  }));
}
module.exports = { rodar, criar };
