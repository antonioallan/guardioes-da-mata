// Renderização em Canvas 2D. Lê o estado da simulação, nunca o altera.
var Render = {
  cv: null, c: null, dpr: 1, W: 0, H: 0, retrato: false, s: 1, ox: 0, oy: 0, ks: 1, area: null,
  qual: 1, jogo: null, cen: null, t: 0, part: [], textos: [], fugas: [], raios: [], aneis: [], flashVida: 0, aves: [], neblina: [],
  destaque: null, aoDesenharUI: null, tremor: true, shake: 0, chefeVisto: {},

  iniciar: function (cv) { this.cv = cv; this.c = cv.getContext('2d'); },
  // area: {x0,y0,x1,y1} em px CSS onde o mapa deve caber
  ajustar: function (W, H, dpr, area, retrato) {
    this.W = W; this.H = H; this.dpr = dpr; this.area = area; this.retrato = retrato;
    this.cv.width = Math.round(W * dpr); this.cv.height = Math.round(H * dpr);
    this.cv.style.width = W + 'px'; this.cv.style.height = H + 'px';
    var aw = area.x1 - area.x0, ah = area.y1 - area.y0, mw = retrato ? 720 : 1280, mh = retrato ? 1280 : 720;
    this.s = Math.min(aw / mw, ah / mh);
    this.ox = area.x0 + (aw - mw * this.s) / 2; this.oy = area.y0 + (ah - mh * this.s) / 2;
    this.ks = this.s * (1 + Math.max(0, 0.85 - this.s) * 0.9); this.dc = {};
    if (this.jogo) { var K = clamp(Math.round(this.s * dpr * 4) / 4, 0.75, 2); if (!this.cen || Math.abs(this.cen.K - K) > 0.01) this.cen = Cenario.criar(this.jogo, K); }
  },
  mundoParaTela: function (x, y, o) { o = o || {}; if (this.retrato) { o.x = this.ox + y * this.s; o.y = this.oy + x * this.s; } else { o.x = this.ox + x * this.s; o.y = this.oy + y * this.s; } return o; },
  telaParaMundo: function (px, py, o) { o = o || {}; if (this.retrato) { o.x = (py - this.oy) / this.s; o.y = (px - this.ox) / this.s; } else { o.x = (px - this.ox) / this.s; o.y = (py - this.oy) / this.s; } return o; },
  definirJogo: function (jogo) {
    this.jogo = jogo; this.part = []; this.textos = []; this.fugas = []; this.raios = []; this.aneis = []; this.destaque = null; this.chefeVisto = {};
    if (jogo) { this.cen = null; if (this.area) this.ajustar(this.W, this.H, this.dpr, this.area, this.retrato); this.aves = []; this.neblina = []; var r = criarRng(5); for (var i = 0; i < 7; i++) this.neblina.push({ x: r() * 1400 - 60, y: r() * 720, v: 6 + r() * 10, r: 90 + r() * 110 }); }
  },

  // ---------- eventos ----------
  P: function (x, y, vx, vy, vida, cor, tam, g, tipo) { if (this.part.length < 500) this.part.push({ x: x, y: y, vx: vx, vy: vy, t: 0, max: vida, cor: cor, tam: tam, g: g || 0, tipo: tipo || 'c' }); },
  burst: function (x, y, n, cor, vel, vida, tam, g) { for (var i = 0; i < n; i++) { var a = Math.random() * 6.2832, v = (0.3 + Math.random()) * vel; this.P(x, y, Math.cos(a) * v, Math.sin(a) * v, vida * (0.6 + Math.random() * 0.6), cor, tam * (0.6 + Math.random() * 0.8), g); } },
  texto: function (x, y, txt, cor, tam) { this.textos.push({ x: x, y: y, txt: txt, cor: cor || '#ffd23a', t: 0, tam: tam || 1 }); },
  processar: function (ev) {
    for (var i = 0; i < ev.length; i++) {
      var e = ev[i], j = this.jogo;
      switch (e.t) {
        case 'tiro': Som.sfx(e.tipo); this.burst(e.x, e.y - 24, 3, e.tipo === 'boitata' ? '#ff9a2e' : e.tipo === 'iara' ? '#9ae0ff' : '#ddd', 40, 0.25, 3); break;
        case 'impacto':
          if (e.tipo === 'boitata') { Som.sfx('explosao'); this.burst(e.x, e.y, 14, '#ff8a1e', 90, 0.5, 4); this.burst(e.x, e.y, 6, '#ffe14d', 60, 0.4, 3); this.aneis.push({ x: e.x, y: e.y, r: e.raio || 40, t: 0, cor: '#ff9a2e', max: 0.35 }); }
          else if (e.tipo === 'iara') { Som.sfx('impacto'); this.burst(e.x, e.y - 10, 8, '#bff0ff', 70, 0.4, 3); }
          else if (e.tipo === 'mula') { Som.sfx('impacto'); this.burst(e.x, e.y - 10, 8, '#ff8a1e', 90, 0.4, 3); }
          else { Som.sfx('impacto'); this.burst(e.x, e.y - 14, 5, '#fff', 60, 0.25, 2.5); } break;
        case 'morte': this.morte(e); break;
        case 'moeda': if (!e.hud) { Som.sfx('moeda'); this.texto(e.x, e.y - 30, '+' + e.v, '#ffd23a'); } else Som.sfx('moeda'); break;
        case 'vazou': Som.sfx('vazou'); this.flashVida = 0.5; this.texto(e.x, e.y - 30, '-' + e.vidas, '#ff4a5a', 1.4); break;
        case 'construiu': Som.sfx('construir'); this.burst(e.x, e.y, 14, '#d8c8a0', 70, 0.5, 4, 120); break;
        case 'melhorou': Som.sfx('melhorar'); this.burst(e.x, e.y - 20, 14, '#ffe14d', 80, 0.7, 3.5, -40); this.aneis.push({ x: e.x, y: e.y, r: 45, t: 0, cor: '#ffe14d', max: 0.5 }); break;
        case 'vendeu': Som.sfx('vender'); this.burst(e.x, e.y - 10, 12, '#ffd23a', 80, 0.6, 3.5, 160); break;
        case 'semMoedas': Som.sfx('erro'); break;
        case 'onda': Som.sfx('onda'); break;
        case 'bloqueio': Som.sfx('bloqueio'); this.burst(e.x, e.y - 14, 4, '#fff', 40, 0.2, 2); break;
        case 'assobio': Som.sfx('assobio'); this.aneis.push({ x: e.x, y: e.y, r: DADOS.heroi.assobioRaio, t: 0, cor: '#9aff9a', max: 0.6 }); break;
        case 'pegadas': Som.sfx('magia'); this.aneis.push({ x: e.x, y: e.y, r: e.r, t: 0, cor: '#c8a060', max: 0.8 }); this.burst(e.x, e.y, 20, '#8a5a30', 90, 0.8, 4); break;
        case 'mula': Som.sfx('mula'); break;
        case 'rugido': Som.sfx('rugido'); this.flashTela = 0.4; break;
        case 'rugidoChefe': Som.sfx('rugido'); this.aneis.push({ x: e.x, y: e.y, r: e.r, t: 0, cor: '#b06a3a', max: 0.8 }); break;
        case 'minhocao': Som.sfx('explosao'); this.aneis.push({ x: e.x, y: e.y, r: e.r, t: 0, cor: '#c46a6a', max: 0.5 }); this.burst(e.x, e.y, 24, '#6b4a2e', 130, 0.7, 5, 200); break;
        case 'mergulho': case 'emerge': Som.sfx('impacto'); this.burst(e.x, e.y, 14, '#6b4a2e', 90, 0.6, 4, 200); break;
        case 'empurrao': Som.sfx('assobio'); this.aneis.push({ x: e.x, y: e.y, r: e.r, t: 0, cor: '#dff4ff', max: 0.5 }); break;
        case 'canto': Som.sfx('iara'); this.aneis.push({ x: e.x, y: e.y, r: e.r, t: 0, cor: '#9ae0ff', max: 0.7 }); break;
        case 'raio': this.raios.push({ x1: e.x1, y1: e.y1, x2: e.x2, y2: e.y2, t: 0 }); break;
        case 'chefe': Som.sfx('chefe'); break;
        case 'furia': Som.sfx('rugido'); this.aneis.push({ x: e.x, y: e.y, r: 90, t: 0, cor: '#ff3a3a', max: 0.6 }); break;
        case 'etapa': Som.sfx('chefe'); this.aneis.push({ x: e.x, y: e.y, r: 130, t: 0, cor: '#c58aff', max: 0.8 }); break;
        case 'sapo': Som.sfx('sapo'); this.burst(e.x, e.y - 20, 16, '#6ad05a', 90, 0.6, 4); break;
        case 'sapoToque': Som.sfx('sapo'); this.burst(e.x, e.y - 20, 4, '#6ad05a', 50, 0.3, 3); break;
        case 'sapoFim': Som.sfx('magia'); this.burst(e.x, e.y - 20, 14, '#fff', 90, 0.5, 3); break;
        case 'invoca': case 'copias': Som.sfx('magia'); this.burst(e.x, e.y - 30, 18, '#c58aff', 100, 0.7, 4); break;
        case 'nivelHeroi': Som.sfx('nivel'); this.burst(this.jogo.heroi.x, this.jogo.heroi.y - 30, 14, '#ffe14d', 80, 0.7, 3.5, -40); this.texto(this.jogo.heroi.x, this.jogo.heroi.y - 70, 'Nível ' + e.nivel + '!', '#9aff9a', 1.3); break;
        case 'heroiCaiu': Som.sfx('erro'); this.burst(e.x, e.y - 20, 12, '#ffd23a', 70, 0.6, 3); break;
        case 'heroiVai': this.aneis.push({ x: e.x, y: e.y, r: 24, t: 0, cor: '#9aff9a', max: 0.4 }); break;
        case 'reuniao': this.aneis.push({ x: e.x, y: e.y, r: 20, t: 0, cor: '#ffd23a', max: 0.4 }); break;
        case 'lobisomemAliado': Som.sfx('rugido'); this.burst(e.x, e.y, 18, '#7ad0ff', 100, 0.7, 4); break;
        case 'chefeCaiu': Som.sfx('explosao'); this.burst(e.x, e.y - 40, 40, '#ffe14d', 200, 1.2, 5, 100); break;
        case 'vitoria': Som.sfx('vitoria'); break;
        case 'derrota': Som.sfx('derrota'); break;
      }
    }
    ev.length = 0;
  },
  morte: function (e) {
    var maq = e.tipo === 'drone' || e.tipo === 'trator';
    if (maq) {
      Som.sfx('explosao'); this.burst(e.x, e.y - 20, 10, '#888', 80, 0.9, 6, -30); this.burst(e.x, e.y - 20, 8, '#444', 110, 0.8, 4, 260); this.burst(e.x, e.y - 10, 5, '#ffd23a', 90, 0.5, 3, 200);
      this.fugas.push({ x: e.x, y: e.y, tipo: e.tipo, t: 0, max: 1.2, quebrado: true, face: e.face });
    } else {
      Som.sfx('morte'); this.burst(e.x, e.y - 20, 6, '#fff', 70, 0.4, 4);
      var j = this.jogo, cam = j.caminhos[0], dir = e.face ? -e.face : -1;
      this.fugas.push({ x: e.x, y: e.y, tipo: e.tipo, t: 0, max: e.boss ? 2.2 : 1.3, face: e.face, vx: dir * 70, boss: e.boss });
    }
  },

  atualizar: function (dt) {
    this.t += dt;
    var P = this.part, i;
    for (i = P.length - 1; i >= 0; i--) { var p = P[i]; p.t += dt; if (p.t >= p.max) { P.splice(i, 1); continue; } p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; }
    var T = this.textos; for (i = T.length - 1; i >= 0; i--) { T[i].t += dt; if (T[i].t > 1.1) T.splice(i, 1); }
    var F = this.fugas; for (i = F.length - 1; i >= 0; i--) { F[i].t += dt; if (F[i].vx) F[i].x += F[i].vx * dt; if (F[i].t > F[i].max) F.splice(i, 1); }
    var R = this.raios; for (i = R.length - 1; i >= 0; i--) { R[i].t += dt; if (R[i].t > 0.25) R.splice(i, 1); }
    var A = this.aneis; for (i = A.length - 1; i >= 0; i--) { A[i].t += dt; if (A[i].t > A[i].max) A.splice(i, 1); }
    if (this.flashVida > 0) this.flashVida -= dt; if (this.flashTela > 0) this.flashTela -= dt;
    this.neblina.forEach(function (n) { n.x += n.v * dt; if (n.x > 1400) n.x = -140; });
    var j = this.jogo;
    if (j) for (i = 0; i < j.proj.length; i++) { var pr = j.proj[i]; if (Math.random() < 0.8) { if (pr.tipo === 'boitata') this.P(pr.x, pr.y, (Math.random() - 0.5) * 30, -20 - Math.random() * 20, 0.35, Math.random() < 0.5 ? '#ff7a1e' : '#ffd23a', 4, -20, 'f'); else if (pr.tipo === 'iara') this.P(pr.x, pr.y, (Math.random() - 0.5) * 20, (Math.random() - 0.5) * 20, 0.4, '#d8f6ff', 2.5, 0); else this.P(pr.x, pr.y, 0, 0, 0.18, 'rgba(255,255,255,0.7)', 2, 0); } }
    if (j && !j.def.noite && j.def.regiao !== 'serra' && this.part.length < 120 && Math.random() < dt * 3) this.P(Math.random() * 1280, -10, 15 + Math.random() * 25, 25 + Math.random() * 20, 7, ['#7ac84a', '#e8c840', '#c89a3a'][Math.floor(Math.random() * 3)], 2.4, 0, 'folha');
    if (j && j.def.regiao === 'amazonia') { if (Math.random() < dt * 0.15 && this.aves.length < 3) this.aves.push({ x: -40, y: 60 + Math.random() * 500, v: 90 + Math.random() * 40, cor: Math.random() < 0.5 ? '#e23b2e' : '#2a8ad0', t: Math.random() * 5 }); }
    this.aves.forEach(function (a) { a.x += a.v * dt; a.t += dt; a.y += Math.sin(a.t * 2) * 12 * dt; }); this.aves = this.aves.filter(function (a) { return a.x < 1340; });
    if (j && j.def.regiao === 'sertao' && !j.def.noite && Math.random() < dt * 8) this.P(-10, Math.random() * 720, 120 + Math.random() * 60, -5 + Math.random() * 10, 9, 'rgba(230,200,150,0.5)', 2.5);
  },

  // ---------- desenho ----------
  sp: function (sx, sy, k) { var d = this.dpr * k; this.c.setTransform(d, 0, 0, d, this.dpr * sx, this.dpr * sy); },
  desenhar: function () {
    var c = this.c, j = this.jogo, d = this.dpr;
    c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#17321f'; c.fillRect(0, 0, this.cv.width, this.cv.height);
    if (!j || !this.cen) return;
    var sh = (this.tremor && j.tremor > 0) ? Math.min(6, j.tremor * 14) : 0, shx = sh ? (Math.random() - 0.5) * sh : 0, shy = sh ? (Math.random() - 0.5) * sh : 0;
    c.save(); c.translate(shx * d, shy * d);
    var k = this.s / this.cen.K;
    if (this.retrato) c.setTransform(0, k * d, k * d, 0, (this.ox + shx) * d, (this.oy + shy) * d); else c.setTransform(k * d, 0, 0, k * d, (this.ox + shx) * d, (this.oy + shy) * d);
    c.drawImage(this.cen.canvas, 0, 0);
    this.camadaAgua(c, j);
    // zonas de fogo
    this.sp(0, 0, 1); c.setTransform(d, 0, 0, d, shx * d, shy * d);
    var p = {}, ks = this.ks, t = this.t, i, e;
    for (i = 0; i < j.zonas.length; i++) { var z = j.zonas[i]; this.mundoParaTela(z.x, z.y, p); c.save(); c.globalAlpha = Math.min(1, z.t) * 0.55; c.fillStyle = '#ff7a1e'; c.beginPath(); c.ellipse(p.x * d, p.y * d, z.r * this.s * d, z.r * this.s * d * 0.7, 0, 0, 6.2832); c.fill(); c.restore(); }
    // anéis
    for (i = 0; i < this.aneis.length; i++) { var a = this.aneis[i], f = a.t / a.max; this.mundoParaTela(a.x, a.y, p); c.save(); c.globalAlpha = 1 - f; c.strokeStyle = a.cor; c.lineWidth = 4 * d; c.beginPath(); c.arc(p.x * d, p.y * d, a.r * this.s * d * (0.3 + 0.7 * f), 0, 6.2832); c.stroke(); c.restore(); }
    this.alcances(c, j);
    // lista de desenháveis
    var L = [];
    var self = this;
    this.cen.decor.forEach(function (o) { L.push({ y: self.sy(o.x, o.y), f: function () { var q = self.mundoParaTela(o.x, o.y); self.sp(q.x, q.y, 1); var sp = self.decorSprite(o.tipo, o.v); c.drawImage(sp.cv, -sp.ax, -sp.ay, sp.w, sp.h); } }); });
    j.caminhos.forEach(function (cam, ci) { var fim = cam.pts[cam.pts.length - 1], q = pontoEm(cam, cam.len - (fim.x > 1280 || fim.x < 0 || fim.y < 0 || fim.y > 720 ? 50 : 0)); L.push({ y: self.sy(q.x, q.y), f: function () { var w = self.mundoParaTela(q.x, q.y); self.sp(w.x, w.y, ks); self.portal(c); } }); });
    j.pontos.forEach(function (pt) { if (pt.torre) return; L.push({ y: self.sy(pt.x, pt.y) - 5, f: function () { var q = self.mundoParaTela(pt.x, pt.y); self.sp(q.x, q.y, ks); self.pontoVazio(c, pt, j); } }); });
    j.torres.forEach(function (tw) { L.push({ y: self.sy(tw.x, tw.y), f: function () { var q = self.mundoParaTela(tw.x, tw.y); self.sp(q.x, q.y, ks); Arte.torre(c, tw.tipo, tw.nivel, tw.esp, t + tw.id, { atk: Math.max(0, 1 - (j.t - (tw.ultimoTiro || -9)) * 6), sapo: tw.sapo > 0, flash: tw.flash, silenc: tw.silenc > 0 }); self.estadoTorre(c, tw); } }); });
    j.unidades.forEach(function (u) { if (u.morto) return; L.push({ y: self.sy(u.x, u.y), f: function () { self.unidade(c, u, j); } }); });
    j.inimigos.forEach(function (en) { if (en.morto) return; L.push({ y: self.sy(en.x, en.y), f: function () { self.inimigo(c, en, j); } }); });
    this.fugas.forEach(function (fu) { L.push({ y: self.sy(fu.x, fu.y), f: function () { self.fuga(c, fu); } }); });
    j.mulas.forEach(function (m) { L.push({ y: self.sy(m.x, m.y), f: function () { var q = self.mundoParaTela(m.x, m.y); self.sp(q.x, q.y, ks * 1.2); c.save(); c.scale(m.ang > 1.57 || m.ang < -1.57 ? -1 : 1, 1); c.translate(0, -10); Arte.icone(c, 'mula', 64); c.restore(); c.fillStyle = 'rgba(255,150,40,0.5)'; for (var q2 = 0; q2 < 4; q2++) { c.beginPath(); c.arc(-20 - q2 * 12, -10 + Math.sin(t * 20 + q2) * 4, 8 - q2, 0, 6.2832); c.fill(); } } }); });
    L.sort(function (a, b) { return a.y - b.y; });
    for (i = 0; i < L.length; i++) { c.save(); L[i].f(); c.restore(); }
    // projéteis e raios
    c.setTransform(d, 0, 0, d, shx * d, shy * d);
    for (i = 0; i < j.proj.length; i++) this.projetil(c, j.proj[i]);
    for (i = 0; i < this.raios.length; i++) { var r = this.raios[i], q1 = this.mundoParaTela(r.x1, r.y1 - 20), q2 = this.mundoParaTela(r.x2, r.y2 - 20); c.strokeStyle = '#bff0ff'; c.lineWidth = 4 * d; c.beginPath(); c.moveTo(q1.x * d, q1.y * d); c.lineTo(q2.x * d, q2.y * d); c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = 1.5 * d; c.stroke(); }
    // aves
    this.aves.forEach(function (a) { var q = self.mundoParaTela(a.x, a.y); self.sp(q.x, q.y - 60 * ks, ks * 1.2); Arte.ave(c, a.cor, a.t); });
    // partículas
    c.setTransform(d, 0, 0, d, shx * d, shy * d);
    for (i = 0; i < this.part.length; i++) { var pp = this.part[i], q = this.mundoParaTela(pp.x, pp.y), al = 1 - pp.t / pp.max; c.globalAlpha = Math.max(0, al) * (pp.tipo === 'f' ? 0.8 : 1); c.fillStyle = pp.cor; if (pp.tipo === 'folha') { pp.x += Math.sin(pp.t * 3 + pp.max) * 0.4; } c.beginPath(); c.arc(q.x * d, q.y * d, Math.max(1, pp.tam * ks * d * (pp.tipo === 'f' ? 1 + (1 - al) : 1)), 0, 6.2832); c.fill(); }
    c.globalAlpha = 1;
    this.neblinaENoite(c, j, d, shx, shy);
    c.setTransform(d, 0, 0, d, 0, 0);
    var a0 = this.area, gx = a0.x0 + (a0.x1 - a0.x0) * 0.2, gy = a0.y0 + (a0.y1 - a0.y0) * 0.1;
    if (!j.def.noite) { var lg = c.createRadialGradient(gx, gy, 10, gx, gy, Math.max(this.W, this.H) * 0.7); lg.addColorStop(0, 'rgba(255,240,170,0.16)'); lg.addColorStop(1, 'rgba(255,240,170,0)'); c.fillStyle = lg; c.fillRect(a0.x0, a0.y0, a0.x1 - a0.x0, a0.y1 - a0.y0); }
    var cxm = (a0.x0 + a0.x1) / 2, cym = (a0.y0 + a0.y1) / 2, vg = c.createRadialGradient(cxm, cym, Math.min(a0.x1 - a0.x0, a0.y1 - a0.y0) * 0.45, cxm, cym, Math.max(a0.x1 - a0.x0, a0.y1 - a0.y0) * 0.75); vg.addColorStop(0, 'rgba(0,20,0,0)'); vg.addColorStop(1, 'rgba(0,20,0,0.32)'); c.fillStyle = vg; c.fillRect(a0.x0, a0.y0, a0.x1 - a0.x0, a0.y1 - a0.y0);
    // textos
    c.textAlign = 'center'; c.lineJoin = 'round';
    for (i = 0; i < this.textos.length; i++) { var tx = this.textos[i], qq = this.mundoParaTela(tx.x, tx.y); c.font = 'bold ' + Math.round((13 + 5 * tx.tam) * Math.max(0.85, Math.min(1.4, ks + 0.4)) * d) + 'px system-ui,sans-serif'; c.globalAlpha = 1 - tx.t / 1.1; c.lineWidth = 4 * d; c.strokeStyle = '#2a1810'; c.fillStyle = tx.cor; var yy = (qq.y - tx.t * 30) * d; c.strokeText(tx.txt, qq.x * d, yy); c.fillText(tx.txt, qq.x * d, yy); }
    c.globalAlpha = 1;
    this.icones(c, j, d);
    c.restore();
    c.setTransform(d, 0, 0, d, 0, 0);
    if (this.flashVida > 0) { var g = c.createRadialGradient(this.W / 2, this.H / 2, Math.min(this.W, this.H) * 0.35, this.W / 2, this.H / 2, Math.max(this.W, this.H) * 0.75); g.addColorStop(0, 'rgba(255,0,0,0)'); g.addColorStop(1, 'rgba(255,30,30,' + this.flashVida * 0.9 + ')'); c.fillStyle = g; c.fillRect(0, 0, this.W, this.H); }
    if (this.flashTela > 0) { c.fillStyle = 'rgba(255,255,255,' + this.flashTela * 0.6 + ')'; c.fillRect(0, 0, this.W, this.H); }
    this.barraChefe(c, j);
    if (this.aoDesenharUI) this.aoDesenharUI(c, this);
  },
  decorSprite: function (tipo, v) {
    var key = tipo + v, sp = this.dc[key];
    if (!sp) {
      var k = this.ks * this.dpr, W = Math.ceil(120 * k), H = Math.ceil(150 * k), cv = document.createElement('canvas'); cv.width = W; cv.height = H;
      var x = cv.getContext('2d'); x.translate(W / 2, H - 8 * k); x.scale(k, k); Arte.decor(x, tipo, v, 0);
      sp = this.dc[key] = { cv: cv, w: W / this.dpr, h: H / this.dpr, ax: W / 2 / this.dpr, ay: (H - 8 * k) / this.dpr };
    }
    return sp;
  },
  sy: function (x, y) { return this.retrato ? x : y; },
  camadaAgua: function (c, j) {
    var t = this.t; c.save(); c.strokeStyle = 'rgba(255,255,255,0.55)'; c.lineWidth = 2;
    for (var i = 0; i < this.cen.aguas.length; i++) { var a = this.cen.aguas[i]; for (var k = 0; k < 2; k++) { var r = ((t * 0.4 + k * 0.5 + i * 0.3) % 1); c.globalAlpha = 1 - r; c.beginPath(); c.ellipse(a.x + Math.sin(i) * a.rx * 0.3, a.y, a.rx * 0.2 + a.rx * 0.5 * r, a.ry * 0.2 + a.ry * 0.5 * r, 0, 0, 6.2832); c.stroke(); } }
    c.restore();
  },
  portal: function (c) {
    Arte.helpers.ini(c); Arte.helpers.sombra(c, 30, 10);
    Arte.helpers.rr(c, -30, -50, 10, 50, 4, '#7a5030'); Arte.helpers.rr(c, 20, -50, 10, 50, 4, '#7a5030');
    c.beginPath(); c.moveTo(-34, -46); c.quadraticCurveTo(0, -78, 34, -46); c.lineWidth = 8; c.stroke(); c.strokeStyle = '#3a9a44'; c.lineWidth = 5; c.stroke();
    Arte.coracao(c, 0, -62, 8);
  },
  pontoVazio: function (c, pt, j) {
    var H = Arte.helpers; H.ini(c); var pulso = 1 + Math.sin(this.t * 3 + pt.i) * 0.04;
    c.scale(pulso, pulso);
    H.el(c, 0, 5, 30, 15, '#6e6a64'); H.el(c, 0, 0, 26, 12, '#a9a6a0'); H.el(c, 0, -1, 17, 7, '#8d8a85');
    c.save(); c.lineWidth = 4; c.strokeStyle = '#fff'; c.beginPath(); c.moveTo(-7, -1); c.lineTo(7, -1); c.moveTo(0, -6); c.lineTo(0, 4); c.stroke(); c.restore();
  },
  estadoTorre: function (c, tw) {
    if (tw.silenc > 0) { c.save(); c.fillStyle = 'rgba(80,60,40,0.4)'; c.beginPath(); c.arc(0, -30, 30, 0, 6.2832); c.fill(); c.restore(); }
    if (tw.sapo > 0) { var f = tw.sapo / DADOS.inimigos.cuca.sapoT; c.save(); c.fillStyle = '#2a1810'; c.fillRect(-20, 12, 40, 6); c.fillStyle = '#6ad05a'; c.fillRect(-19, 13, 38 * f, 4); c.restore(); }
  },
  unidade: function (c, u, j) {
    var q = this.mundoParaTela(u.x, u.y), ks = this.ks;
    this.sp(q.x, q.y, ks * (u.tipo === 'onca' || u.tipo === 'queixada' ? 1.05 : 1.1));
    var moving = Math.hypot(u.hx - u.x, u.hy - u.y) > 3 || (u.alvo && !u.alvo.bl);
    if (moving) { var us = Math.sin(this.t * 12 + u.id); c.translate(0, -Math.abs(us) * 2); c.scale(1 - us * 0.02, 1 + us * 0.03); }
    Arte.unidade(c, u.tipo, this.t + u.id, { face: u.face, andando: moving && u.atord <= 0, atk: u.emCombate > 0 ? 0.5 + Math.sin(this.t * 14) * 0.5 : 0, flash: u.flash, stun: u.atord > 0 });
    var w = u.heroi || u.tipo === 'lobisomem' ? 34 : 24, y = u.heroi ? -78 : u.tipo === 'lobisomem' ? -70 : -34;
    if (u.hp < u.maxhp || u.heroi) { c.fillStyle = '#2a1810'; c.fillRect(-w / 2 - 1, y - 1, w + 2, 7); c.fillStyle = '#3ad060'; c.fillRect(-w / 2, y, w * u.hp / u.maxhp, 5); }
    if (u.heroi) { c.fillStyle = '#ffd23a'; c.font = 'bold 11px system-ui,sans-serif'; c.textAlign = 'center'; c.lineWidth = 3; c.strokeStyle = '#2a1810'; c.strokeText('Nv ' + u.nivel, 0, y - 4); c.fillText('Nv ' + u.nivel, 0, y - 4); }
  },
  inimigo: function (c, e, j) {
    var q = this.mundoParaTela(e.x, e.y), ks = this.ks, esc = e.boss ? ks * 1.0 : ks * 1.05;
    this.sp(q.x, q.y, esc);
    if (e.intoc > 0 && e.tipo === 'minhocao') { c.globalAlpha = 0.9; }
    Arte.sombraDe(c, e.tipo);
    var andando = !e.bl && e.atord <= 0 && e.para <= 0;
    if (andando && !e.boss && e.tipo !== 'drone') { var sq = Math.sin(e.anim * (e.tipo === 'motoqueiro' ? 16 : 9)); c.translate(0, -Math.abs(sq) * 2.5); c.scale(1 - sq * 0.025, 1 + sq * 0.035); }
    else if (e.bl && !e.boss) { var ba = Math.sin(e.anim * 12); c.translate(ba * 1.5 * e.face, 0); }
    Arte.inimigo(c, e.tipo, e.anim, { face: e.recua > 0 ? -e.face : e.face, andando: andando, atk: e.bl ? 0.5 + Math.sin(e.anim * 12) * 0.5 : 0, stun: e.atord > 0 || e.para > 0, flash: e.flash, curando: e.curando > 0, furia: e.furia, mergulho: e.mergulho > 0, falsa: e.def.falsa });
    if (e.para > 0) { c.save(); c.globalAlpha = 0.35; c.fillStyle = '#6ad0ff'; c.beginPath(); c.ellipse(0, -30, 24, 34, 0, 0, 6.2832); c.fill(); c.restore(); }
    if (e.hp < e.maxhp && !e.boss) { var h = Arte.alturaInimigo(e.tipo) + 8, w = e.tipo === 'trator' ? 40 : 28; c.fillStyle = '#2a1810'; c.fillRect(-w / 2 - 1, -h - 1, w + 2, 7); c.fillStyle = e.hp / e.maxhp > 0.5 ? '#3ad060' : '#e8b030'; c.fillRect(-w / 2, -h, w * Math.max(0, e.hp) / e.maxhp, 5); }
  },
  fuga: function (c, f) {
    var q = this.mundoParaTela(f.x, f.y), ks = this.ks, p = f.t / f.max;
    this.sp(q.x, q.y, ks * (f.boss ? 1 : 1.05));
    if (f.quebrado) { c.globalAlpha = 1 - p; Arte.sombraDe(c, f.tipo); c.save(); c.rotate(Math.sin(f.t * 30) * 0.08 * (1 - p)); Arte.inimigo(c, f.tipo, f.t, { face: f.face, pifando: true, stun: false }); c.restore(); c.globalAlpha = 1; c.fillStyle = 'rgba(70,70,70,' + (0.6 * (1 - p)) + ')'; for (var i = 0; i < 4; i++) { c.beginPath(); c.arc(Math.sin(f.t * 4 + i) * 10, -30 - p * 50 - i * 8, 8 + i * 2, 0, 6.2832); c.fill(); } return; }
    c.globalAlpha = Math.min(1, 2 * (1 - p));
    var fa = f.vx < 0 ? -1 : 1;
    Arte.sombraDe(c, f.tipo);
    Arte.inimigo(c, f.tipo, f.t * 1.5, { face: fa, andando: true, fuga: true, stun: false, furia: false });
    c.save(); c.translate(0, -Arte.alturaInimigo(f.tipo) - 10); c.font = 'bold 18px system-ui,sans-serif'; c.textAlign = 'center'; c.lineWidth = 4; c.strokeStyle = '#2a1810'; c.fillStyle = '#fff'; c.strokeText('!', 0, 0); c.fillText('!', 0, 0); c.restore();
    c.globalAlpha = 1;
    if (f.t < 0.9) { c.save(); c.translate(-fa * 24, 0); c.globalAlpha = 1 - f.t / 0.9 * 0.3; Arte.item(c, f.tipo, f.t); c.restore(); }
  },
  projetil: function (c, p) {
    var q = this.mundoParaTela(p.x, p.y), d = this.dpr, r = this.ks * d;
    c.save(); c.translate(q.x * d, q.y * d);
    if (p.tipo === 'saci') { c.fillStyle = '#9a9a9a'; c.strokeStyle = '#2a1810'; c.lineWidth = 2 * d; c.beginPath(); c.arc(0, 0, 4 * r, 0, 6.2832); c.fill(); c.stroke(); }
    else if (p.tipo === 'iara') { c.fillStyle = 'rgba(160,230,255,0.85)'; c.strokeStyle = '#fff'; c.lineWidth = 2 * d; c.beginPath(); c.arc(0, 0, 7 * r, 0, 6.2832); c.fill(); c.stroke(); c.fillStyle = '#fff'; c.beginPath(); c.arc(-2 * r, -2 * r, 2 * r, 0, 6.2832); c.fill(); }
    else { c.fillStyle = '#ff7a1e'; c.strokeStyle = '#2a1810'; c.lineWidth = 2 * d; c.beginPath(); c.arc(0, 0, 8 * r, 0, 6.2832); c.fill(); c.stroke(); c.fillStyle = '#ffe14d'; c.beginPath(); c.arc(0, 0, 4 * r, 0, 6.2832); c.fill(); }
    c.restore();
  },
  alcances: function (c, j) {
    var d = this.dpr, p = {};
    var cir = function (R, x, y, r, cor, fill) { R.mundoParaTela(x, y, p); c.save(); c.lineWidth = 3 * d; c.strokeStyle = cor; c.fillStyle = fill; c.beginPath(); c.arc(p.x * d, p.y * d, r * R.s * d, 0, 6.2832); c.fill(); c.stroke(); c.restore(); };
    var u = this.ui; if (!u) return;
    if (u.alcance) cir(this, u.alcance.x, u.alcance.y, u.alcance.r, u.alcance.cor || 'rgba(255,255,255,0.9)', 'rgba(255,255,255,0.15)');
    if (u.alcance2) cir(this, u.alcance2.x, u.alcance2.y, u.alcance2.r, 'rgba(255,210,60,0.95)', 'rgba(255,210,60,0.18)');
    if (u.heroiSel) { cir(this, j.heroi.x, j.heroi.y, 28, 'rgba(154,255,154,0.95)', 'rgba(154,255,154,0.2)'); }
    if (this.destaque) { var pu = 1 + Math.sin(this.t * 6) * 0.15; cir(this, this.destaque.x, this.destaque.y, (this.destaque.r || 40) * pu, 'rgba(255,230,60,0.95)', 'rgba(255,230,60,0.18)'); }
  },
  icones: function (c, j, d) {
    // ícones de entrada com prévia da próxima onda
    if (j.estado !== 'espera' && j.estado !== 'contagem') return;
    var idx = j.ondaIdx + 1, self = this, ks = this.ks;
    this.iconesEntrada = [];
    j.entradas.forEach(function (en, ei) {
      if (en.iconeD === undefined) { var cam0 = j.caminhos[en.caminhos[0]], bd = -1; en.iconeD = 70; for (var dd = 50; dd < 260; dd += 15) { var qq = pontoEm(cam0, dd), mn = 1e9; j.pontos.forEach(function (pt) { mn = Math.min(mn, dist(pt.x, pt.y, qq.x, qq.y)); }); if (mn > bd + 0.5) { bd = mn; en.iconeD = dd; } if (mn >= 100) { en.iconeD = dd; break; } } }
      var cam = j.caminhos[en.caminhos[0]], q0 = pontoEm(cam, en.iconeD), q = self.mundoParaTela(q0.x, q0.y);
      var cont = j.previewOnda(idx, ei); var tipos = Object.keys(cont || {});
      var cx = clamp(q.x, 28, self.W - 28), cy = clamp(q.y, self.area.y0 + 28, self.area.y1 - 28), pulso = 1 + Math.sin(self.t * 5) * 0.06;
      self.iconesEntrada.push({ x: cx, y: cy, r: 34, ei: ei });
      c.save(); c.setTransform(d, 0, 0, d, 0, 0); c.translate(cx, cy); c.scale(pulso, pulso);
      Arte.helpers.ini(c); c.beginPath(); c.arc(0, 0, 25, 0, 6.2832); c.fillStyle = '#e23b2e'; c.fill(); c.stroke();
      if (j.estado === 'contagem') { c.strokeStyle = '#ffe14d'; c.lineWidth = 5; c.beginPath(); c.arc(0, 0, 21, -1.5708, -1.5708 + 6.2832 * (j.cd / DADOS.contagemOnda)); c.stroke(); }
      c.save(); c.translate(-2, 2); c.scale(0.45, 0.45); Arte.icone(c, 'onda', 64); c.restore();
      c.restore();
      if (!tipos.length) return;
      // balão com tipos e quantidades
      var w = tipos.length * 46 + 8, h = 46, bx = clamp(cx - w / 2, 4, self.W - w - 4), by = cy + 30; if (by + h > self.H - 4 || cy > (self.area.y0 + self.area.y1) / 2) by = cy - 30 - h;
      c.save(); c.setTransform(d, 0, 0, d, 0, 0); c.globalAlpha = 0.92; Arte.helpers.ini(c); c.lineWidth = 2; Arte.helpers.rr(c, bx, by, w, h, 10, '#fff4d8'); c.globalAlpha = 1;
      tipos.forEach(function (tp, k) { c.save(); c.translate(bx + 23 + k * 46, by + h - 8); var sc = 0.36; c.scale(sc, sc); Arte.inimigo(c, tp, self.t, { face: 1, andando: true }); c.restore(); c.fillStyle = '#2a1810'; c.font = 'bold 13px system-ui,sans-serif'; c.textAlign = 'center'; c.fillText('×' + cont[tp], bx + 23 + k * 46 + 8, by + 14); });
      c.restore();
    });
  },
  neblinaENoite: function (c, j, d, shx, shy) {
    var self = this;
    if (j.def.regiao === 'serra') { c.save(); this.neblina.forEach(function (n) { var q = self.mundoParaTela(n.x, n.y), r = n.r * self.s * d; c.save(); c.translate(q.x * d, q.y * d); c.scale(1, 0.5); var g = c.createRadialGradient(0, 0, r * 0.1, 0, 0, r); g.addColorStop(0, 'rgba(255,255,255,0.32)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, r, 0, 6.2832); c.fill(); c.restore(); }); c.restore(); }
    if (j.def.noite) {
      c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'multiply'; c.fillStyle = 'rgb(120,130,190)'; c.fillRect(0, 0, this.cv.width, this.cv.height); c.restore();
      var lua = this.mundoParaTela(1120, 90); c.save(); c.setTransform(d, 0, 0, d, 0, 0); var g = c.createRadialGradient(lua.x, lua.y, 5, lua.x, lua.y, 60 * this.s + 20); g.addColorStop(0, 'rgba(255,250,200,0.9)'); g.addColorStop(1, 'rgba(255,250,200,0)'); c.fillStyle = g; c.fillRect(lua.x - 120, lua.y - 120, 240, 240); c.fillStyle = '#fffbe0'; c.beginPath(); c.arc(lua.x, lua.y, 26 * this.s + 8, 0, 6.2832); c.fill(); c.restore();
      c.save(); c.setTransform(d, 0, 0, d, 0, 0); c.fillStyle = '#ffe96a'; for (var i = 0; i < 14; i++) { var fx = (i * 97 + Math.sin(this.t * 0.6 + i) * 30) % 1280, fy = (i * 61 + Math.cos(this.t * 0.5 + i * 2) * 30 + 40) % 720, q = this.mundoParaTela(fx, fy); c.globalAlpha = 0.5 + 0.5 * Math.sin(this.t * 3 + i); c.beginPath(); c.arc(q.x, q.y, 2.2, 0, 6.2832); c.fill(); } c.restore();
    }
  },
  barraChefe: function (c, j) {
    var b = j.chefeAtivo; if (!b || b.morto) return;
    var w = Math.min(this.W - 120, 420), x = (this.W - w) / 2, y = this.area.y0 + (this.retrato ? 6 : 8);
    c.save(); Arte.helpers.ini(c); c.fillStyle = '#2a1810'; Arte.helpers.rr(c, x - 4, y - 4, w + 8, 30, 10, '#2a1810'); c.fillStyle = '#6a1a1a'; c.fillRect(x, y + 14, w, 8);
    c.fillStyle = b.tipo === 'cuca' ? '#a24ad8' : '#e8402e'; c.fillRect(x, y + 14, w * Math.max(0, b.hp / b.maxhp), 8);
    c.fillStyle = '#fff'; c.font = 'bold 13px system-ui,sans-serif'; c.textAlign = 'center'; c.fillText(b.def.nome + (b.tipo === 'cuca' ? ' · etapa ' + b.etapa : ''), this.W / 2, y + 10); c.restore();
  }
};
