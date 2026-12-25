// Simulação do jogo: sem DOM e sem Canvas. Passo fixo de 1/60 s.
class Jogo {
  constructor(idx, op) {
    op = op || {};
    this.idx = idx;
    this.def = DADOS.fases[idx];
    this.dif = op.dif || 'normal';
    this.mult = DADOS.dificuldades[this.dif];
    this.meta = Object.assign({ saci: 0, iara: 0, boitata: 0, caipora: 0, curupira: 0, magias: 0 }, op.meta || {});
    this.bonus = {};
    for (const m of DADOS.melhorias) this.bonus[m.id] = this.meta[m.id] > 0 ? m.niv[this.meta[m.id] - 1] : 0;
    this.aliadosDisp = op.aliados || [];
    this.aliadoUsado = {};
    this.rng = criarRng(op.seed || 1234);
    this.semEventos = !!op.semEventos;
    this.ev = [];
    this.caminhos = this.def.caminhos.map(w => construirCaminho(w));
    this.entradas = [];
    this.caminhos.forEach((c, i) => {
      let e = this.entradas.find(x => dist(x.x, x.y, c.pts[0].x, c.pts[0].y) < 8);
      if (!e) { e = { x: c.pts[0].x, y: c.pts[0].y, caminhos: [] }; this.entradas.push(e); }
      e.caminhos.push(i);
    });
    this.pontos = this.def.pontos.map((p, i) => ({ i: i, x: p[0], y: p[1], torre: null }));
    this.vidas = DADOS.vidas;
    this.moedas = this.def.moedas;
    this.t = 0; this.nid = 0;
    this.torres = []; this.inimigos = []; this.unidades = []; this.proj = []; this.zonas = []; this.mulas = [];
    this.vistos = {};
    this.fila = []; this.ondaIdx = -1; this.estado = 'espera'; this.cd = 0;
    this.status = 'jogando'; this.estrelasGanhas = 0;
    this.cdMagia = [0, 0];
    this.tremor = 0; this.chefeAtivo = null;
    const ini = pontoEm(this.caminhos[0], this.caminhos[0].len * 0.4);
    this.heroi = this.novaUnidade({ heroi: true, tipo: 'curupira', x: ini.x, y: ini.y + 60, hx: ini.x, hy: ini.y + 60, podeBoss: true, raioCaca: DADOS.heroi.raioCaca, vel: DADOS.heroi.vel });
    this.heroi.nivel = 1; this.heroi.xp = 0; this.heroi.cdAss = DADOS.heroi.assobioCd; this.heroi.emCombate = 0;
    this.aplicarStatsHeroi(true);
    this.unidades.push(this.heroi);
    this.totalOndas = this.def.ondas.length;
  }

  emit(t, d) { if (this.semEventos) return; d = d || {}; d.t = t; this.ev.push(d); }

  // ---------- Dano ----------
  dano(e, v, tipo) {
    if (e.morto || e.intoc > 0) return 0;
    if (tipo === 'fisico') v *= (1 - e.arm); else if (tipo === 'magico') v *= (1 - e.res);
    e.hp -= v; e.flash = 0.1;
    if (e.hp <= 0) this.morrer(e);
    return v;
  }
  morrer(e) {
    if (e.morto) return;
    e.morto = true; e.hp = 0;
    this.moedas += e.moedas;
    if (e.moedas) this.emit('moeda', { x: e.x, y: e.y, v: e.moedas });
    this.emit('morte', { x: e.x, y: e.y, tipo: e.tipo, boss: e.boss, ar: e.ar, face: e.face });
    if (e.boss) { this.emit('chefeCaiu', { tipo: e.tipo, x: e.x, y: e.y }); this.tremor = 0.5; }
    const h = this.heroi;
    if (!h.morto && h.nivel < 5) {
      h.xp += Math.ceil(e.maxhp / 12);
      while (h.nivel < 5 && h.xp >= DADOS.heroi.xp[h.nivel]) { h.nivel++; this.aplicarStatsHeroi(false); this.emit('nivelHeroi', { nivel: h.nivel }); }
    }
    if (e.bl) { e.bl.alvo = null; e.bl = null; }
  }
  danoUnidade(u, v) {
    if (u.morto) return;
    u.hp -= v; u.flash = 0.1; u.emCombate = 1.5;
    if (u.hp <= 0) {
      u.hp = 0; u.morto = true; u.alvo = null;
      for (const e of this.inimigos) if (e.bl === u) e.bl = null;
      if (u.heroi) { u.resp = DADOS.heroi.volta; this.emit('heroiCaiu', { x: u.x, y: u.y }); }
      else if (u.dono) u.resp = DADOS.torres.caipora.volta;
      this.emit('unidadeCaiu', { x: u.x, y: u.y, tipo: u.tipo });
    }
  }

  // ---------- Unidades ----------
  novaUnidade(o) {
    return Object.assign({ id: ++this.nid, x: 0, y: 0, hx: 0, hy: 0, hp: 1, maxhp: 1, dps: 0, vel: 90, alvo: null, morto: false, podeBoss: false, raioCaca: 90, ttl: null, tipo: '', dono: null, resp: 0, anim: 0, flash: 0, face: 1, atord: 0, emCombate: 0, heroi: false }, o);
  }
  aplicarStatsHeroi(cheio) {
    const h = this.heroi, H = DADOS.heroi;
    const f = (1 + H.bonusNivel * (h.nivel - 1)) * (1 + this.bonus.curupira);
    const razao = h.maxhp > 1 ? h.hp / h.maxhp : 1;
    h.maxhp = H.vida * f; h.dps = H.dps * f;
    h.hp = cheio ? h.maxhp : Math.min(h.maxhp, h.hp + h.maxhp * H.bonusNivel);
    void razao;
  }
  atualizarUnidade(u, dt) {
    u.anim += dt;
    if (u.flash > 0) u.flash -= dt;
    if (u.emCombate > 0) u.emCombate -= dt;
    if (u.ttl !== null) { u.ttl -= dt; if (u.ttl <= 0) { u.removida = true; for (const e of this.inimigos) if (e.bl === u) e.bl = null; this.emit('unidadeSumiu', { x: u.x, y: u.y, tipo: u.tipo }); return; } }
    if (u.morto) {
      if (u.heroi || u.dono) {
        u.resp -= dt;
        if (u.resp <= 0) {
          u.morto = false; u.hp = u.maxhp; u.emCombate = 0;
          if (u.dono) { u.x = u.dono.x; u.y = u.dono.y; }
          this.emit('renasceu', { x: u.x, y: u.y, tipo: u.tipo });
        }
      }
      return;
    }
    if (u.heroi) {
      u.cdAss -= dt;
      if (u.cdAss <= 0) {
        let ach = false; const H = DADOS.heroi;
        for (const e of this.inimigos) if (!e.morto && dist(e.x, e.y, u.x, u.y) <= H.assobioRaio) { ach = true; break; }
        if (ach) {
          u.cdAss = H.assobioCd;
          for (const e of this.inimigos) if (!e.morto && dist(e.x, e.y, u.x, u.y) <= H.assobioRaio) e.atord = Math.max(e.atord, H.assobioAtord * (e.boss ? 0.5 : 1));
          this.emit('assobio', { x: u.x, y: u.y });
        } else u.cdAss = 0;
      }
    }
    if (u.atord > 0) { u.atord -= dt; return; }
    let e = u.alvo;
    if (e && (e.morto || e.intoc > 0 || (e.bl && e.bl !== u))) { u.alvo = null; e = null; }
    if (!e) {
      let md = 1e9;
      for (const x of this.inimigos) {
        if (x.morto || x.ar || x.bl || x.intoc > 0) continue;
        if (x.boss && !u.podeBoss) continue;
        const dh = dist(x.x, x.y, u.hx, u.hy);
        if (dh > u.raioCaca) continue;
        if (dh < md) { md = dh; e = x; }
      }
      u.alvo = e;
    }
    if (e) {
      const dd = dist(u.x, u.y, e.x, e.y);
      if (e.bl === u) {
        if (dd > 20) this.mover(u, e.x, e.y, dt, 18);
        this.dano(e, u.dps * dt, 'fisico'); u.emCombate = 1.5;
        if (u.heroi) u.emCombate = 1.5;
      } else if (dd <= 26) { e.bl = u; this.emit('bloqueio', { x: e.x, y: e.y }); }
      else this.mover(u, e.x, e.y, dt, 0);
    } else {
      if (dist(u.x, u.y, u.hx, u.hy) > 2) this.mover(u, u.hx, u.hy, dt, 0);
      if (u.heroi && u.emCombate <= 0 && u.hp < u.maxhp) u.hp = Math.min(u.maxhp, u.hp + DADOS.heroi.regen * dt);
    }
  }
  mover(u, tx, ty, dt, parar) {
    const d = dist(u.x, u.y, tx, ty);
    if (d <= parar) return;
    const p = Math.min(u.vel * dt, d - parar);
    u.x += (tx - u.x) / d * p; u.y += (ty - u.y) / d * p;
    if (Math.abs(tx - u.x) > 1) u.face = tx > u.x ? 1 : -1;
  }

  // ---------- Inimigos ----------
  criarInimigo(tipo, c, d0) {
    const def = DADOS.inimigos[tipo], cam = this.caminhos[c];
    const e = {
      id: ++this.nid, tipo: tipo, def: def, boss: !!def.boss, ar: !!def.ar, c: c, d: d0 || 0, x: 0, y: 0,
      hp: def.vida * this.mult * (def.boss ? 1 : (this.def.dureza || 1)), maxhp: def.vida * this.mult * (def.boss ? 1 : (this.def.dureza || 1)), vel: def.vel, arm: def.arm, res: def.res, dps: def.dps, vidas: def.vidas, moedas: def.moedas,
      atord: 0, para: 0, recua: 0, intoc: 0, flash: 0, bl: null, morto: false, face: 1, anim: this.rng() * 6, cdA: 0, extra: 0, mergulho: 0, furia: false, etapa: 1, cdB: 0, cdC: 0
    };
    e.len = cam.len;
    if (def.rugidoCd) e.cdA = def.rugidoCd * 0.6;
    if (def.mergulhoCd) e.cdA = def.mergulhoCd * 0.7;
    if (def.sapoCd) { e.cdA = 6; e.cdB = 12; e.cdC = 10; }
    this.posInimigo(e);
    this.inimigos.push(e);
    this.vistos[tipo] = 1;
    return e;
  }
  posInimigo(e) {
    const cam = this.caminhos[e.c];
    const ox = e.x;
    if (!e._o) e._o = {}; pontoEm(cam, e.d, e._o); e.x = e._o.x; e.y = e._o.y;
    if (Math.abs(e.x - ox) > 0.01) e.face = e.x > ox ? 1 : -1;
  }
  velEfetiva(e) { return e.vel * (e.furia ? 1 + DADOS.inimigos.lobisomem.furia : 1); }
  atualizarInimigo(e, dt) {
    e.anim += dt;
    if (e.flash > 0) e.flash -= dt;
    if (e.intoc > 0) e.intoc -= dt;
    if (e.atord > 0) e.atord -= dt;
    if (e.para > 0) e.para -= dt;
    if (e.def.cura) this.curarAliado(e, dt);
    if (e.boss) this.atualizarChefe(e, dt);
    if (e.bl && (e.bl.morto || e.bl.removida || e.bl.alvo !== e)) e.bl = null;
    if (e.recua > 0) {
      e.recua -= dt; e.bl = null;
      e.d = Math.max(0, e.d - e.vel * dt);
    } else if (e.atord > 0 || e.para > 0) {
      // parado
    } else if (e.bl) {
      this.danoUnidade(e.bl, e.dps * dt);
    } else {
      e.d += this.velEfetiva(e) * dt;
    }
    this.posInimigo(e);
    if (e.d >= e.len && !e.morto) {
      e.morto = true; e.vazou = true;
      this.vidas -= e.vidas;
      this.emit('vazou', { x: e.x, y: e.y, vidas: e.vidas, tipo: e.tipo });
      this.tremor = 0.3;
      if (e.bl) { e.bl.alvo = null; e.bl = null; }
      if (e.boss || this.vidas <= 0) { this.vidas = Math.max(0, e.boss ? 0 : this.vidas); }
    }
  }
  curarAliado(e, dt) {
    let alvo = null, pior = 1;
    for (const x of this.inimigos) {
      if (x === e || x.morto || x.hp >= x.maxhp) continue;
      if (dist(x.x, x.y, e.x, e.y) > e.def.curaRaio) continue;
      const r = x.hp / x.maxhp; if (r < pior) { pior = r; alvo = x; }
    }
    if (alvo) { alvo.hp = Math.min(alvo.maxhp, alvo.hp + e.def.cura * dt); e.curando = 0.2; } else if (e.curando > 0) e.curando -= dt;
    e.alvoCura = alvo;
  }
  atualizarChefe(e, dt) {
    const D = e.def;
    switch (e.tipo) {
      case 'mapinguari':
        e.cdA -= dt;
        if (e.cdA <= 0) {
          e.cdA = D.rugidoCd;
          for (const t of this.torres) if (dist(t.x, t.y, e.x, e.y) <= D.rugidoRaio) t.silenc = D.silencio;
          this.emit('rugidoChefe', { x: e.x, y: e.y, r: D.rugidoRaio }); this.tremor = 0.4;
        }
        break;
      case 'minhocao':
        if (e.mergulho > 0) {
          e.mergulho -= dt;
          if (e.mergulho <= 0) { e.d += D.pulo; e.intoc = 0; this.posInimigo(e); this.emit('emerge', { x: e.x, y: e.y }); }
        } else {
          e.cdA -= dt;
          if (e.cdA <= 0) { e.cdA = D.mergulhoCd; e.mergulho = D.mergulhoT; e.intoc = D.mergulhoT; e.bl && (e.bl.alvo = null); e.bl = null; this.emit('mergulho', { x: e.x, y: e.y }); }
        }
        break;
      case 'lobisomem':
        if (e.hp < e.maxhp * 0.5) {
          if (!e.furia) { e.furia = true; this.emit('furia', { x: e.x, y: e.y }); }
          e.hp = Math.min(e.maxhp, e.hp + D.cura * dt);
        }
        break;
      case 'cuca': {
        const f = e.hp / e.maxhp, et = f > 2 / 3 ? 1 : f > 1 / 3 ? 2 : 3;
        if (et !== e.etapa) { e.etapa = et; this.emit('etapa', { etapa: et, x: e.x, y: e.y }); this.tremor = 0.4; }
        e.cdA -= dt;
        if (e.cdA <= 0) {
          e.cdA = D.sapoCd;
          const livres = this.torres.filter(t => !(t.sapo > 0));
          for (let k = 0; k < (et === 3 ? 2 : 1) && livres.length; k++) {
            const t = livres.splice(Math.floor(this.rng() * livres.length), 1)[0];
            t.sapo = D.sapoT; t.sapoToques = 0; this.emit('sapo', { x: t.x, y: t.y, id: t.id });
          }
        }
        if (et >= 2) {
          e.cdB -= dt;
          if (e.cdB <= 0) {
            e.cdB = D.invocaCd;
            const ts = ['cacador', 'lenhador', 'mecanico'];
            for (let k = 0; k < 3; k++) this.criarInimigo(ts[k], e.c, Math.max(0, e.d - 25 - k * 22));
            this.emit('invoca', { x: e.x, y: e.y });
          }
        }
        if (et >= 3) {
          e.cdC -= dt;
          if (e.cdC <= 0) {
            e.cdC = D.copiasCd;
            for (let k = 0; k < 2; k++) { const f2 = this.criarInimigo('cuca_falsa', e.c, Math.max(0, e.d + (k ? 35 : -35))); f2.hp = f2.maxhp = 120; }
            this.emit('copias', { x: e.x, y: e.y });
          }
        }
        break;
      }
    }
  }

  // ---------- Ondas ----------
  chamarOnda() {
    if (this.status !== 'jogando') return false;
    if (this.estado !== 'espera' && this.estado !== 'contagem') return false;
    if (this.estado === 'contagem') { const b = Math.ceil(this.cd); this.moedas += b; this.emit('moeda', { x: 640, y: 60, v: b, hud: true }); }
    this.iniciarOnda();
    return true;
  }
  iniciarOnda() {
    this.ondaIdx++;
    const onda = this.def.ondas[this.ondaIdx];
    this.fila = [];
    for (const gr of onda) for (let k = 0; k < gr.n; k++) this.fila.push({ t: this.t + gr.a + k * gr.i, tipo: gr.t, c: gr.c });
    this.fila.sort((a, b) => b.t - a.t); // pop do fim
    this.estado = 'ativa';
    this.emit('onda', { n: this.ondaIdx + 1 });
  }
  previewOnda(idx, entrada) {
    const onda = this.def.ondas[idx]; if (!onda) return null;
    const cont = {};
    for (const gr of onda) { if (!this.entradas[entrada].caminhos.includes(gr.c)) continue; cont[gr.t] = (cont[gr.t] || 0) + gr.n; }
    return cont;
  }
  atualizarOndas(dt) {
    if (this.estado === 'ativa') {
      while (this.fila.length && this.fila[this.fila.length - 1].t <= this.t) {
        const s = this.fila.pop(); const e = this.criarInimigo(s.tipo, s.c);
        if (e.boss) { this.chefeAtivo = e; this.emit('chefe', { tipo: e.tipo }); }
      }
      if (!this.fila.length) {
        if (this.ondaIdx + 1 < this.totalOndas) { this.estado = 'contagem'; this.cd = DADOS.contagemOnda; } else this.estado = 'fim';
      }
    } else if (this.estado === 'contagem') {
      this.cd -= dt;
      if (this.cd <= 0) this.iniciarOnda();
    }
  }

  // ---------- Torres ----------
  statsTorre(t) {
    const D = DADOS.torres[t.tipo], i = t.nivel - 1;
    let s;
    if (t.nivel === 4) s = Object.assign({}, D.esp[t.esp]);
    else s = { dano: D.dano ? D.dano[i] : 0, int: D.int ? D.int[i] : 1, alc: D.alc[i], raio: D.raio || 0 };
    if (t.tipo !== 'caipora') s.dano *= 1 + this.bonus[t.tipo];
    s.tipoDano = D.tipoDano; s.ar = D.ar;
    return s;
  }
  custoNivel(tipo, nivel) { return DADOS.torres[tipo].custo[nivel - 1]; }
  construir(pi, tipo) {
    const p = this.pontos[pi];
    if (this.status !== 'jogando' || !p || p.torre || !DADOS.torres[tipo]) return false;
    const c = DADOS.torres[tipo].custo[0];
    if (this.moedas < c) { this.emit('semMoedas'); return false; }
    this.moedas -= c;
    const t = { id: ++this.nid, pi: pi, tipo: tipo, nivel: 1, esp: null, x: p.x, y: p.y, gasto: c, cd: 0.3, cdEsp: 0, silenc: 0, sapo: 0, sapoToques: 0, unidades: [], anim: 0, flash: 0, ang: 0 };
    p.torre = t; this.torres.push(t);
    this.vistos['t_' + tipo] = 1;
    if (tipo === 'caipora') {
      let r = { x: p.x, y: p.y + 40 }, bd = 1e9;
      for (const cam of this.caminhos) { const m = maisProximoNoCaminho(cam, p.x, p.y); if (m.dist < bd) { bd = m.dist; r = { x: m.x, y: m.y }; } }
      t.rally = { x: r.x, y: r.y }; this.limitarRally(t);
      this.sincronizarUnidades(t);
    }
    this.emit('construiu', { x: p.x, y: p.y, tipo: tipo });
    return true;
  }
  limitarRally(t) {
    const R = DADOS.torres.caipora.reuniao, d = dist(t.x, t.y, t.rally.x, t.rally.y);
    if (d > R) { t.rally.x = t.x + (t.rally.x - t.x) / d * R; t.rally.y = t.y + (t.rally.y - t.y) / d * R; }
  }
  statsCaipora(t) {
    const D = DADOS.torres.caipora, f = 1 + this.bonus.caipora;
    if (t.nivel === 4) { const e = D.esp[t.esp]; return { n: e.n, vida: e.vida * f, dps: e.dps * f, onca: t.esp === 1 }; }
    return { n: D.n[t.nivel - 1], vida: D.vida[t.nivel - 1] * f, dps: D.dps[t.nivel - 1] * f, onca: false };
  }
  sincronizarUnidades(t) {
    const s = this.statsCaipora(t);
    while (t.unidades.length > s.n) { const u = t.unidades.pop(); u.removida = true; for (const e of this.inimigos) if (e.bl === u) e.bl = null; }
    for (let k = 0; k < s.n; k++) {
      let u = t.unidades[k];
      const ang = k / s.n * PI2 + 0.5, hx = t.rally.x + Math.cos(ang) * (s.n > 1 ? 15 : 0), hy = t.rally.y + Math.sin(ang) * (s.n > 1 ? 11 : 0);
      if (!u) {
        u = this.novaUnidade({ tipo: 'queixada', dono: t, x: t.x, y: t.y + 20, raioCaca: 95, vel: 95 });
        t.unidades.push(u); this.unidades.push(u);
      }
      u.tipo = s.onca ? 'onca' : 'queixada';
      u.maxhp = s.vida; u.dps = s.dps; u.hx = hx; u.hy = hy;
      if (!u.morto) u.hp = u.maxhp;
    }
  }
  melhorar(tid, esp) {
    const t = this.torres.find(x => x.id === tid);
    if (this.status !== 'jogando' || !t || t.nivel >= 4) return false;
    const D = DADOS.torres[t.tipo];
    let c;
    if (t.nivel === 3) { if (esp !== 0 && esp !== 1) return false; c = D.esp[esp].custo; } else c = D.custo[t.nivel];
    if (this.moedas < c) { this.emit('semMoedas'); return false; }
    this.moedas -= c; t.gasto += c; t.nivel++;
    if (t.nivel === 4) t.esp = esp;
    t.flash = 0.4; t.cdEsp = 0;
    if (t.tipo === 'caipora') this.sincronizarUnidades(t);
    this.emit('melhorou', { x: t.x, y: t.y, nivel: t.nivel });
    return true;
  }
  valorVenda(t) { return Math.floor(t.gasto * DADOS.vendaPct); }
  vender(tid) {
    const t = this.torres.find(x => x.id === tid);
    if (this.status !== 'jogando' || !t) return false;
    this.moedas += this.valorVenda(t);
    for (const u of t.unidades) { u.removida = true; for (const e of this.inimigos) if (e.bl === u) e.bl = null; }
    this.torres.splice(this.torres.indexOf(t), 1);
    this.pontos[t.pi].torre = null;
    this.emit('vendeu', { x: t.x, y: t.y });
    return true;
  }
  moverReuniao(tid, x, y) {
    const t = this.torres.find(z => z.id === tid);
    if (!t || t.tipo !== 'caipora') return false;
    t.rally = { x: x, y: y }; this.limitarRally(t); this.sincronizarUnidades(t);
    this.emit('reuniao', { x: t.rally.x, y: t.rally.y });
    return true;
  }
  tocarSapo(tid) {
    const t = this.torres.find(z => z.id === tid);
    if (!t || !(t.sapo > 0)) return false;
    t.sapoToques++;
    this.emit('sapoToque', { x: t.x, y: t.y });
    if (t.sapoToques >= DADOS.inimigos.cuca.sapoToques) { t.sapo = 0; this.emit('sapoFim', { x: t.x, y: t.y }); }
    return true;
  }
  alvoTorre(t, st, exclui) {
    let melhor = null, mp = -1;
    for (const e of this.inimigos) {
      if (e.morto || e.intoc > 0) continue;
      if (e.ar && !st.ar) continue;
      if (exclui && exclui.includes(e)) continue;
      if (dist(e.x, e.y, t.x, t.y) > st.alc) continue;
      const p = e.d / e.len;
      if (p > mp) { mp = p; melhor = e; }
    }
    return melhor;
  }
  inimigosNoAlcance(t, st) {
    const r = [];
    for (const e of this.inimigos) {
      if (e.morto || e.intoc > 0) continue;
      if (e.ar && !st.ar) continue;
      if (dist(e.x, e.y, t.x, t.y) <= st.alc) r.push(e);
    }
    r.sort((a, b) => b.d / b.len - a.d / a.len);
    return r;
  }
  atualizarTorre(t, dt) {
    t.anim += dt; if (t.flash > 0) t.flash -= dt;
    if (t.silenc > 0) t.silenc -= dt;
    if (t.sapo > 0) { t.sapo -= dt; if (t.sapo <= 0) { t.sapo = 0; this.emit('sapoFim', { x: t.x, y: t.y }); } return; }
    if (t.tipo === 'caipora') return;
    if (t.silenc > 0) return;
    const D = DADOS.torres[t.tipo], st = this.statsTorre(t);
    // habilidades periódicas
    if (t.nivel === 4 && st.cd) {
      t.cdEsp += dt;
      if (t.cdEsp >= st.cd) {
        const alvos = this.inimigosNoAlcance(t, st).slice(0, st.alvos);
        if (alvos.length) {
          t.cdEsp = 0;
          for (const e of alvos) {
            const m = e.boss ? 0.5 : 1;
            if (st.empurrao) { e.d = Math.max(0, e.d - st.empurrao * m); e.bl = null; this.posInimigo(e); }
            if (st.para) e.para = Math.max(e.para, st.para * m);
          }
          this.emit(st.empurrao ? 'empurrao' : 'canto', { x: t.x, y: t.y, r: st.alc, alvos: alvos.map(e => ({ x: e.x, y: e.y })) });
        }
      }
    }
    t.cd -= dt;
    if (t.cd > 0) return;
    const e = this.alvoTorre(t, st);
    if (!e) { t.cd = 0; return; }
    t.cd += st.int; t.ultimoTiro = this.t;
    t.ang = Math.atan2(e.y - t.y, e.x - t.x);
    let dano = st.dano;
    if (t.esp === 1 && t.tipo === 'boitata' && e.boss) dano *= 1 + st.bonusChefe;
    this.proj.push({ x: t.x, y: t.y - 20, alvo: e, tx: e.x, ty: e.y, vel: D.vproj, dano: dano, tipoDano: D.tipoDano, tipo: t.tipo, raio: st.raio || 0, st: st, torre: t });
    this.emit('tiro', { x: t.x, y: t.y, tipo: t.tipo });
  }
  atualizarProj(dt) {
    for (const p of this.proj) {
      if (p.alvo && !p.alvo.morto && p.alvo.intoc <= 0) { p.tx = p.alvo.x; p.ty = p.alvo.y; }
      const d = dist(p.x, p.y, p.tx, p.ty), passo = p.vel * dt;
      p.ang = Math.atan2(p.ty - p.y, p.tx - p.x);
      if (d <= passo) { p.fim = true; this.impacto(p); } else { p.x += (p.tx - p.x) / d * passo; p.y += (p.ty - p.y) / d * passo; }
    }
    this.proj = this.proj.filter(p => !p.fim);
  }
  impacto(p) {
    const st = p.st;
    this.emit('impacto', { x: p.tx, y: p.ty, tipo: p.tipo, raio: p.raio });
    if (p.raio > 0) {
      for (const e of this.inimigos) if (!e.morto && !e.ar && dist(e.x, e.y, p.tx, p.ty) <= p.raio) this.dano(e, p.dano, p.tipoDano);
      if (st.fogoT) this.zonas.push({ x: p.tx, y: p.ty, r: st.raio, t: st.fogoT, tt: st.fogoT, dps: st.fogoDps });
      this.tremor = Math.max(this.tremor, 0.08);
    } else {
      const e = p.alvo;
      if (e && !e.morto) {
        this.dano(e, p.dano, p.tipoDano);
        if (st.chance && this.rng() < st.chance) { this.moedas += st.moedas; this.emit('moeda', { x: e.x, y: e.y, v: st.moedas }); }
        if (st.saltos) {
          let ult = e, d = p.dano; const usados = [e];
          for (let k = 0; k < st.saltos; k++) {
            let prox = null, md = 130;
            for (const x of this.inimigos) { if (x.morto || x.intoc > 0 || usados.includes(x)) continue; const dd = dist(x.x, x.y, ult.x, ult.y); if (dd < md) { md = dd; prox = x; } }
            if (!prox) break;
            d *= 1 - st.perda; this.emit('raio', { x1: ult.x, y1: ult.y, x2: prox.x, y2: prox.y });
            this.dano(prox, d, 'magico'); usados.push(prox); ult = prox;
          }
        }
      }
    }
  }

  // ---------- Magias, herói e aliados ----------
  cdMagiaMax(i) { return DADOS.magias[i].cd * (1 - this.bonus.magias); }
  moverHeroi(x, y) {
    const h = this.heroi;
    h.hx = clamp(x, 10, 1270); h.hy = clamp(y, 10, 710); h.alvo = null;
    this.emit('heroiVai', { x: h.hx, y: h.hy });
    return true;
  }
  usarMagia(i, x, y) {
    if (this.status !== 'jogando' || this.cdMagia[i] > 0) return false;
    const M = DADOS.magias[i];
    if (i === 0) {
      for (const e of this.inimigos) if (!e.morto && dist(e.x, e.y, x, y) <= M.raio) { e.recua = e.boss ? M.tempoChefe : M.tempo; e.bl = null; }
      this.emit('pegadas', { x: x, y: y, r: M.raio });
    } else {
      this.caminhos.forEach((c, ci) => this.mulas.push({ c: ci, d: c.len, vel: M.vel, hit: {}, x: 0, y: 0 }));
      this.emit('mula', {});
    }
    this.cdMagia[i] = this.cdMagiaMax(i);
    return true;
  }
  atualizarMulas(dt) {
    for (const m of this.mulas) {
      m.d -= m.vel * dt;
      const p = pontoEm(this.caminhos[m.c], Math.max(0, m.d)); m.x = p.x; m.y = p.y; m.ang = p.ang + Math.PI;
      for (const e of this.inimigos) {
        if (e.morto || e.ar || e.c !== m.c || m.hit[e.id] || e.intoc > 0) continue;
        if (Math.abs(e.d - m.d) < 35) { m.hit[e.id] = 1; this.dano(e, DADOS.magias[1].dano, 'puro'); this.emit('impacto', { x: e.x, y: e.y, tipo: 'mula', raio: 0 }); }
      }
      if (m.d <= -40) m.fim = true;
    }
    this.mulas = this.mulas.filter(m => !m.fim);
  }
  usarAliado(id, x, y) {
    const A = DADOS.aliados[id];
    if (this.status !== 'jogando' || !A || !this.aliadosDisp.includes(id) || this.aliadoUsado[id]) return false;
    this.aliadoUsado[id] = true;
    if (id === 'mapinguari') {
      for (const e of this.inimigos) if (!e.morto) e.atord = Math.max(e.atord, A.atord * (e.boss ? 0.5 : 1));
      this.emit('rugido', {}); this.tremor = 0.5;
    } else if (id === 'minhocao') {
      for (const e of this.inimigos) if (!e.morto && !e.ar && dist(e.x, e.y, x, y) <= A.raio) this.dano(e, A.dano, 'puro');
      this.emit('minhocao', { x: x, y: y, r: A.raio }); this.tremor = 0.5;
    } else {
      const u = this.novaUnidade({ tipo: 'lobisomem', x: x, y: y + 30, hx: x, hy: y, hp: A.vida, maxhp: A.vida, dps: A.dps, ttl: A.tempo, podeBoss: true, raioCaca: 140, vel: 130 });
      this.unidades.push(u); this.emit('lobisomemAliado', { x: x, y: y });
    }
    return true;
  }

  // ---------- Passo ----------
  passo() {
    if (this.status !== 'jogando') return;
    const dt = DADOS.passo;
    this.t += dt;
    if (this.tremor > 0) this.tremor -= dt;
    for (let i = 0; i < 2; i++) if (this.cdMagia[i] > 0) this.cdMagia[i] = Math.max(0, this.cdMagia[i] - dt);
    this.atualizarOndas(dt);
    for (const e of this.inimigos) if (!e.morto) this.atualizarInimigo(e, dt);
    for (const u of this.unidades) this.atualizarUnidade(u, dt);
    for (const t of this.torres) this.atualizarTorre(t, dt);
    this.atualizarProj(dt);
    this.atualizarMulas(dt);
    for (const z of this.zonas) {
      z.t -= dt;
      for (const e of this.inimigos) if (!e.morto && !e.ar && dist(e.x, e.y, z.x, z.y) <= z.r) this.dano(e, z.dps * dt, 'fisico');
    }
    this.zonas = this.zonas.filter(z => z.t > 0);
    this.inimigos = this.inimigos.filter(e => !e.morto);
    this.unidades = this.unidades.filter(u => !u.removida);
    if (this.chefeAtivo && this.chefeAtivo.morto) this.chefeAtivo = null;
    if (this.vidas <= 0) { this.status = 'derrota'; this.emit('derrota'); return; }
    if (this.estado === 'fim' && !this.inimigos.length) {
      this.status = 'vitoria'; this.estrelasGanhas = Jogo.estrelasPorVidas(this.vidas); this.emit('vitoria');
    }
  }
  static estrelasPorVidas(v) { return v >= 18 ? 3 : v >= 10 ? 2 : v >= 1 ? 1 : 0; }
}
