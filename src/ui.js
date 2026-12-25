// Interface: telas em DOM, HUD, entrada (Pointer Events), menu radial e tutorial.
var UI = {
  est: null, jogo: null, idx: 0, dif: 'normal', vel: 1, pausado: false, bloqueio: 0, acc: 0, modo: null, menu: null, ptr: { x: 0, y: 0 },
  col: 70, topo: 52, base: 80, seguro: { t: 0, r: 0, b: 0, l: 0 }, storage: null, tut: null, tela: null, finalizado: false, introVista: {},

  iniciar: function (storage) {
    this.storage = storage; this.est = Salvar.carregar(storage);
    this.dif = this.est.dif || 'normal';
    this.app = document.getElementById('app'); this.cv = document.getElementById('tela');
    Render.iniciar(this.cv); Render.ui = { alcance: null, alcance2: null, heroiSel: false };
    Render.aoDesenharUI = function (c) { UI.desenharMenu(c); };
    this.aplicarOpcoes();
    this.montarHud();
    this.telas = document.getElementById('telas');
    var self = this;
    window.addEventListener('resize', function () { self.layout(); });
    window.addEventListener('orientationchange', function () { setTimeout(function () { self.layout(); }, 120); });
    this.cv.addEventListener('pointerdown', function (e) { e.preventDefault(); Som.iniciar(); self.toque(e.clientX, e.clientY); });
    this.cv.addEventListener('pointermove', function (e) { self.mover(e.clientX, e.clientY); });
    document.addEventListener('pointerdown', function () { Som.iniciar(); }, { passive: true });
    ['gesturestart', 'gesturechange', 'dblclick', 'contextmenu'].forEach(function (n) { document.addEventListener(n, function (e) { e.preventDefault(); }); });
    document.addEventListener('touchmove', function (e) { if (!e.target.closest('.rolagem,.tela')) e.preventDefault(); }, { passive: false });
    document.addEventListener('keydown', function (e) { self.tecla(e); });
    document.addEventListener('visibilitychange', function () { if (document.hidden) self.perdeuFoco(); });
    window.addEventListener('blur', function () { self.perdeuFoco(); });
    this.layout();
    this.telaInicio();
  },
  salvar: function () { this.est.dif = this.dif; Salvar.salvar(this.est, this.storage); },
  aplicarOpcoes: function () { var o = this.est.opcoes; Som.volumes(o.musica, o.efeitos); Render.tremor = !!o.tremor; },

  // ---------- layout ----------
  layout: function () {
    var W = window.innerWidth, H = window.innerHeight, dpr = Math.min(2, window.devicePixelRatio || 1) * Render.qual;
    var pr = document.getElementById('sonda'); if (!pr) { pr = document.createElement('div'); pr.id = 'sonda'; pr.style.cssText = 'position:fixed;left:0;top:0;visibility:hidden;pointer-events:none;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)'; document.body.appendChild(pr); }
    var cs = getComputedStyle(pr), sg = { t: parseFloat(cs.paddingTop) || 0, r: parseFloat(cs.paddingRight) || 0, b: parseFloat(cs.paddingBottom) || 0, l: parseFloat(cs.paddingLeft) || 0 };
    this.seguro = sg;
    var retrato = H > W, root = document.documentElement.style;
    root.setProperty('--sl', sg.l + 'px'); root.setProperty('--sr', sg.r + 'px'); root.setProperty('--st', sg.t + 'px'); root.setProperty('--sb', sg.b + 'px');
    this.col = 70; this.topo = 52; this.base = 80;
    root.setProperty('--col', this.col + 'px'); root.setProperty('--top', this.topo + 'px'); root.setProperty('--bot', this.base + 'px');
    this.app.className = retrato ? 'retrato' : 'paisagem';
    var area = retrato ? { x0: sg.l, x1: W - sg.r, y0: sg.t + this.topo, y1: H - sg.b - this.base } : { x0: sg.l + this.col, x1: W - sg.r - this.col, y0: sg.t, y1: H - sg.b };
    Render.ajustar(W, H, dpr, area, retrato);
    this.W = W; this.H = H; this.retrato = retrato;
  },

  // ---------- helpers de DOM ----------
  h: function (tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; },
  mini: function (w, hh, fn) { var c = document.createElement('canvas'), d = Math.min(2, window.devicePixelRatio || 1); c.width = Math.round(w * d); c.height = Math.round(hh * d); var x = c.getContext('2d'); x.scale(d, d); fn(x, w, hh); return c; },
  estrelasEl: function (n, tam) { var s = this.h('span', 'estrelas'); for (var i = 0; i < 3; i++) s.appendChild(this.mini(26, 26, function (c) { Arte.estrela(c, 13, 14, 11, i < n); })); if (tam) s.style.transform = 'scale(' + tam + ')'; return s; },
  botao: function (txt, cls, fn) { var b = this.h('button', 'bb ' + (cls || ''), txt); b.addEventListener('click', function () { Som.iniciar(); Som.sfx('clique'); fn(); }); return b; },
  abrir: function (el, subst) { if (subst !== false) this.limparTelas(); this.telas.appendChild(el); return el; },
  limparTelas: function () { this.telas.innerHTML = ''; this.bloqueio = 0; },
  fecharEl: function (el) { if (el && el.parentNode) el.parentNode.removeChild(el); },

  // ---------- telas ----------
  telaInicio: function () {
    var self = this; this.sairDaPartida(true);
    var t = this.h('div', 'tela fundo');
    t.appendChild(this.h('h1', 'titulo', 'Guardiões<br>da Mata'));
    t.appendChild(this.h('p', 'subtitulo', 'A Cuca enfeitiçou a floresta! Chame as lendas do folclore e defenda a mata.'));
    var herois = this.mini(300, 150, function (c) { c.save(); c.translate(50, 128); c.scale(1.5, 1.5); Arte.torre(c, 'saci', 2, null, 0.5, {}); c.restore(); c.save(); c.translate(150, 128); c.scale(1.7, 1.7); Arte.unidade(c, 'curupira', 0.3, { face: 1, andando: false }); c.restore(); c.save(); c.translate(250, 128); c.scale(1.5, 1.5); Arte.torre(c, 'boitata', 2, null, 0.5, {}); c.restore(); });
    herois.style.cssText = 'width:300px;height:150px;margin-bottom:4px'; t.appendChild(herois);
    var g = this.h('div', 'bg');
    g.appendChild(this.botao(Salvar.estrelasTotais(this.est) ? 'Continuar' : 'Jogar', 'verde', function () { self.telaMapa(); }));
    g.appendChild(this.botao('Melhorias', '', function () { self.telaMelhorias(); }));
    g.appendChild(this.botao('Almanaque', '', function () { self.telaAlmanaque(); }));
    g.appendChild(this.botao('Opções', 'cinza', function () { self.telaOpcoes(); }));
    t.appendChild(g); this.abrir(t); Som.musica(0);
  },
  topoVoltar: function (t, titulo, fn, extra) {
    var tp = this.h('div', 'topo'); tp.appendChild(this.botao('‹ Voltar', 'cinza', fn)); tp.lastChild.style.cssText = 'min-height:44px;font-size:16px;padding:4px 12px';
    if (titulo) { var ti = this.h('b', '', titulo); ti.style.cssText = 'color:#fff;font-size:20px;text-shadow:0 2px 0 #2a1810;flex:1;text-align:center'; tp.appendChild(ti); }
    if (extra) tp.appendChild(extra); else tp.appendChild(this.h('span')); t.appendChild(tp);
  },
  telaMapa: function (sel) {
    var self = this, est = this.est, t = this.h('div', 'tela fundo');
    if (sel === undefined) { sel = 0; for (var i = 0; i < DADOS.fases.length; i++) if (Salvar.faseDesbloqueada(est, i)) sel = i; }
    this.topoVoltar(t, '★ ' + Salvar.estrelasTotais(est) + ' / 24', function () { self.telaInicio(); });
    var box = this.h('div'); box.id = 'mapaBox'; box.style.marginTop = '36px';
    var cv = this.mini(500, 500, function (c) { self.desenharBrasil(c, 500); }); box.appendChild(cv);
    var POS = [[33, 27], [45, 36], [37, 62], [47, 69], [77, 36], [85, 47], [67, 76], [56, 87]];
    DADOS.fases.forEach(function (f, k) {
      var b = self.h('button', 'no' + (Salvar.faseDesbloqueada(est, k) ? '' : ' trancada') + (k === sel ? ' sel' : ''), Salvar.faseDesbloqueada(est, k) ? String(k + 1) : '🔒');
      b.style.left = POS[k][0] + '%'; b.style.top = POS[k][1] + '%';
      if (Salvar.faseDesbloqueada(est, k)) { var es = self.h('span', 'es'); for (var q = 0; q < 3; q++) es.appendChild(self.mini(16, 16, function (c) { Arte.estrela(c, 8, 9, 7, q < Salvar.estrelasDaFase(est, k)); })); b.appendChild(es); }
      b.addEventListener('click', function () { Som.iniciar(); Som.sfx('clique'); if (Salvar.faseDesbloqueada(est, k)) self.telaMapa(k); else Som.sfx('erro'); });
      box.appendChild(b);
    });
    t.appendChild(box);
    var f = DADOS.fases[sel], reg = DADOS.regioes[f.regiao];
    var p = this.h('div', 'painel'); p.style.marginTop = '14px'; p.style.padding = '10px 14px';
    p.innerHTML = '<h3 style="font-size:19px">' + (sel + 1) + '. ' + reg.nome + ': ' + f.nome + '</h3><div style="font-size:14px">' + f.ondas.length + ' ondas · ' + f.moedas + ' moedas · ' + f.novidade + '</div>';
    var ln = this.h('div', 'linha'); ln.style.marginTop = '8px';
    ln.appendChild(this.estrelasEl(Salvar.estrelasDaFase(est, sel)));
    ['facil', 'normal', 'dificil'].forEach(function (d) { var b = self.h('button', 'aba' + (self.dif === d ? ' on' : ''), DADOS.nomesDif[d]); b.addEventListener('click', function () { Som.sfx('clique'); self.dif = d; self.salvar(); self.telaMapa(sel); }); ln.appendChild(b); });
    ln.appendChild(this.botao('Jogar ▶', 'verde', function () { self.jogar(sel); })); ln.lastChild.style.cssText += ';min-height:48px;font-size:18px';
    p.appendChild(ln); t.appendChild(p); this.abrir(t); Som.musica(reg.musica);
  },
  desenharBrasil: function (c, S) {
    var P = [[44, 2], [52, 6], [58, 10], [62, 18], [72, 22], [80, 26], [88, 30], [95, 36], [98, 42], [96, 50], [92, 58], [88, 64], [84, 72], [78, 80], [72, 88], [66, 94], [60, 98], [56, 92], [54, 84], [50, 80], [46, 82], [42, 76], [36, 72], [32, 66], [28, 62], [22, 60], [18, 55], [14, 50], [10, 44], [6, 36], [10, 28], [18, 24], [22, 18], [30, 14], [36, 8]].map(function (p) { return [p[0] * S / 100, p[1] * S / 100]; });
    c.save(); c.lineJoin = 'round'; c.lineWidth = 6; c.strokeStyle = '#2a1810';
    var path = function () { c.beginPath(); P.forEach(function (p, i) { i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); }); c.closePath(); };
    path(); c.fillStyle = '#9ad06a'; c.fill();
    c.save(); path(); c.clip();
    var reg = [[30, 28, 24, '#3f9a48'], [40, 66, 18, '#a8c850'], [80, 42, 18, '#e8c070'], [62, 82, 18, '#7aaa8a']];
    reg.forEach(function (r) { var g = c.createRadialGradient(r[0] * S / 100, r[1] * S / 100, 5, r[0] * S / 100, r[1] * S / 100, r[2] * S / 100 * 1.4); g.addColorStop(0, r[3]); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, S, S); });
    c.restore(); path(); c.stroke();
    // rio
    c.strokeStyle = '#4aa0d0'; c.lineWidth = 8; c.beginPath(); c.moveTo(0.22 * S, 0.34 * S); c.bezierCurveTo(0.4 * S, 0.3 * S, 0.5 * S, 0.4 * S, 0.7 * S, 0.22 * S); c.stroke();
    // trilha
    var POS = [[33, 27], [45, 36], [37, 62], [47, 69], [77, 36], [85, 47], [67, 76], [56, 87]];
    c.setLineDash([10, 10]); c.strokeStyle = '#fff'; c.lineWidth = 4; c.beginPath(); POS.forEach(function (p, i) { i ? c.lineTo(p[0] * S / 100, p[1] * S / 100) : c.moveTo(p[0] * S / 100, p[1] * S / 100); }); c.stroke();
    c.restore();
  },
  telaMelhorias: function () {
    var self = this, est = this.est, t = this.h('div', 'tela fundo');
    var disp = Salvar.estrelasDisponiveis(est);
    this.topoVoltar(t, 'Melhorias', function () { self.telaInicio(); });
    var p = this.h('div', 'painel'); p.style.marginTop = '36px';
    var cab = this.h('div', 'linha', '<b style="font-size:20px">Estrelas disponíveis: ' + disp + ' ★</b>'); p.appendChild(cab);
    var gr = this.h('div', 'grade rolagem'); gr.style.marginTop = '8px'; gr.style.maxHeight = 'calc(100vh - 220px)';
    DADOS.melhorias.forEach(function (m) {
      var n = est.gastos[m.id] || 0, card = self.h('div', 'card');
      var ic = m.id === 'magias' ? 'pegadas' : null;
      card.appendChild(self.mini(72, 80, function (c) { c.translate(36, 70); if (ic) { c.translate(-36 + 4, -70 + 8); Arte.icone(c, 'pegadas', 64); } else if (m.id === 'curupira') { c.scale(1.4, 1.4); Arte.unidade(c, 'curupira', 0.3, { face: 1 }); } else { c.scale(0.9, 0.9); Arte.torre(c, m.id, 2, null, 0.3, {}); } }));
      var d = self.h('div'); d.innerHTML = '<h4>' + m.nome + '</h4><p>' + m.desc + (n ? ' · <b>+' + Math.round(m.niv[n - 1] * 100) + '%</b>' : '') + '</p>';
      var pips = self.h('div', 'pips'); for (var i = 0; i < 3; i++) pips.appendChild(self.h('i', i < n ? 'on' : '')); d.appendChild(pips);
      if (n < 3) { var b = self.botao('Comprar · ' + m.custo[n] + ' ★ (+' + Math.round(m.niv[n] * 100) + '%)', 'verde', function () { if (Salvar.comprar(est, m.id)) { Som.sfx('melhorar'); self.salvar(); self.telaMelhorias(); } else Som.sfx('erro'); }); b.style.cssText = 'min-height:44px;font-size:14px;padding:4px 10px'; if (disp < m.custo[n]) b.disabled = true; d.appendChild(b); } else d.appendChild(self.h('b', '', 'Nível máximo!'));
      card.appendChild(d); gr.appendChild(card);
    });
    p.appendChild(gr);
    var r = this.botao('Redistribuir estrelas (grátis)', 'cinza', function () { Salvar.redistribuir(est); self.salvar(); Som.sfx('vender'); self.telaMelhorias(); }); r.style.cssText += ';margin-top:10px;font-size:16px;min-height:46px';
    p.appendChild(r); t.appendChild(p); this.abrir(t);
  },
  telaAlmanaque: function (aba) {
    var self = this, est = this.est, t = this.h('div', 'tela fundo'); aba = aba || 'torres';
    this.topoVoltar(t, 'Almanaque', function () { self.telaInicio(); });
    var p = this.h('div', 'painel'); p.style.marginTop = '36px'; p.style.maxWidth = 'min(96vw,900px)';
    var abas = this.h('div', 'abas');
    [['torres', 'Lendas'], ['inimigos', 'Inimigos'], ['chefes', 'Chefes']].forEach(function (a) { var b = self.h('button', 'aba' + (aba === a[0] ? ' on' : ''), a[1]); b.addEventListener('click', function () { Som.sfx('clique'); self.telaAlmanaque(a[0]); }); abas.appendChild(b); });
    p.appendChild(abas);
    var gr = this.h('div', 'grade rolagem'); gr.style.maxHeight = 'calc(100vh - 230px)';
    var add = function (nome, texto, visto, desenho) { var cd = self.h('div', 'card' + (visto ? '' : ' nvisto')); cd.appendChild(self.mini(72, 80, desenho)); var d = self.h('div'); d.innerHTML = '<h4>' + (visto ? nome : '???') + '</h4><p>' + (visto ? texto : 'Ainda não encontrado. Jogue para descobrir!') + '</p>'; cd.appendChild(d); gr.appendChild(cd); };
    var V = est.vistos;
    if (aba === 'torres') {
      ['saci', 'iara', 'boitata', 'caipora'].forEach(function (k) { add(DADOS.torres[k].nome, DADOS.almanaque.torres[k], V['t_' + k], function (c) { c.translate(36, 66); c.scale(0.8, 0.8); Arte.torre(c, k, 2, null, 0.4, {}); }); });
      add('Curupira', DADOS.almanaque.heroi, true, function (c) { c.translate(36, 70); c.scale(1.3, 1.3); Arte.unidade(c, 'curupira', 0.3, { face: 1 }); });
      add('Pegadas Trocadas', DADOS.almanaque.magias.pegadas, true, function (c) { c.translate(4, 8); Arte.icone(c, 'pegadas', 64); });
      add('Mula sem Cabeça', DADOS.almanaque.magias.mula, true, function (c) { c.translate(4, 8); Arte.icone(c, 'mula', 64); });
    } else if (aba === 'inimigos') {
      ['cacador', 'motoqueiro', 'lenhador', 'drone', 'mecanico', 'trator'].forEach(function (k) { add(DADOS.inimigos[k].nome, DADOS.almanaque.inimigos[k], V[k], function (c) { c.translate(36, 72); var s = 62 / Arte.alturaInimigo(k); c.scale(s, s); Arte.inimigo(c, k, 0.3, { face: 1 }); }); });
    } else {
      ['mapinguari', 'minhocao', 'lobisomem', 'cuca'].forEach(function (k) { add(DADOS.inimigos[k].nome, DADOS.almanaque.chefes[k], V[k], function (c) { c.translate(36, 74); var s = 66 / Arte.alturaInimigo(k); c.scale(s, s); Arte.inimigo(c, k, 0.3, { face: 1 }); }); });
    }
    p.appendChild(gr); t.appendChild(p); this.abrir(t);
  },
  telaOpcoes: function () {
    var self = this, o = this.est.opcoes, t = this.h('div', 'tela fundo');
    this.topoVoltar(t, 'Opções', function () { self.salvar(); self.telaInicio(); });
    var p = this.h('div', 'painel'); p.style.marginTop = '36px';
    var slider = function (nome, chave) { var l = self.h('label', 'lin', nome); var s = self.h('input'); s.type = 'range'; s.min = 0; s.max = 100; s.value = Math.round(o[chave] * 100); s.style.width = '55%'; s.addEventListener('input', function () { o[chave] = s.value / 100; self.aplicarOpcoes(); }); s.addEventListener('change', function () { Som.sfx('moeda'); self.salvar(); }); l.appendChild(s); return l; };
    p.appendChild(slider('Música', 'musica')); p.appendChild(slider('Efeitos', 'efeitos'));
    var l = this.h('label', 'lin', 'Tremor de tela'); var ck = this.h('input'); ck.type = 'checkbox'; ck.checked = !!o.tremor; ck.style.cssText = 'width:30px;height:30px;accent-color:#3aa84a'; ck.addEventListener('change', function () { o.tremor = ck.checked; self.aplicarOpcoes(); self.salvar(); }); l.appendChild(ck); p.appendChild(l);
    var ap = this.botao('Apagar progresso', 'verm', function () {
      var m = self.h('div', 'tela veu'), pp = self.h('div', 'painel'); pp.style.maxWidth = '420px'; pp.innerHTML = '<h3>Apagar todo o progresso?</h3><p class="fala">Estrelas, melhorias e almanaque serão perdidos. Isso não pode ser desfeito.</p>';
      var ln = self.h('div', 'linha'); ln.appendChild(self.botao('Cancelar', 'cinza', function () { self.fecharEl(m); })); ln.appendChild(self.botao('Apagar', 'verm', function () { var op = self.est.opcoes; self.est = Salvar.padrao(); self.est.opcoes = op; self.dif = 'normal'; self.salvar(); self.fecharEl(m); self.telaOpcoes(); }));
      pp.appendChild(ln); m.appendChild(pp); self.abrir(m, false);
    }); ap.style.marginTop = '12px'; ap.style.width = '100%';
    p.appendChild(ap); t.appendChild(p); this.abrir(t);
  },

  // ---------- HUD ----------
  montarHud: function () {
    var self = this, hud = document.getElementById('hud'); this.hud = hud; hud.innerHTML = '';
    var chips = this.h('div', 'chips'); chips.id = 'chips';
    var mk = function (id, ic) { var c = self.h('span', 'chip'); c.id = id; c.appendChild(self.mini(22, 22, ic)); c.appendChild(self.h('b', '', '0')); chips.appendChild(c); return c.lastChild; };
    this.chVidas = mk('chVidas', function (c) { Arte.coracao(c, 11, 11, 8); }); this.chMoedas = mk('chMoedas', function (c) { Arte.moeda(c, 11, 11, 9); });
    var co = this.h('span', 'chip'); co.appendChild(this.h('b', '', '0/0')); chips.appendChild(co); this.chOnda = co.lastChild;
    hud.appendChild(chips);
    var ac = this.h('div', 'col'); ac.id = 'acoes';
    var ib = function (cls, ic, fn, title) { var b = self.h('button', 'btn ' + cls); b.title = title || ''; b.setAttribute('aria-label', title || ''); b.appendChild(self.mini(36, 36, function (c) { c.translate(2, 2); Arte.icone(c, ic, 32); })); b.addEventListener('click', function () { Som.iniciar(); Som.sfx('clique'); fn(); }); return b; };
    this.bPausa = ib('azul', 'pausa', function () { self.pausar(true); }, 'Pausa (espaço)');
    this.bVel = self.h('button', 'btn azul', '1x'); this.bVel.setAttribute('aria-label', 'Velocidade'); this.bVel.addEventListener('click', function () { Som.sfx('clique'); self.vel = self.vel === 1 ? 2 : 1; self.bVel.textContent = self.vel + 'x'; });
    this.bOnda = ib('verm', 'onda', function () { self.chamarOnda(); }, 'Próxima onda (N)'); this.txtOnda = this.h('span', 'cd'); this.txtOnda.style.cssText = 'position:absolute;bottom:0;left:0;right:0;font-size:11px;background:rgba(0,0,0,.45);color:#fff;text-align:center'; this.bOnda.appendChild(this.txtOnda);
    this.bMenu = ib('amar', 'menu', function () { self.pausar(true); }, 'Menu');
    [this.bPausa, this.bVel, this.bOnda, this.bMenu].forEach(function (b) { ac.appendChild(b); }); hud.appendChild(ac);
    var pn = this.h('div', 'col'); pn.id = 'painel'; this.painel = pn;
    this.bHeroi = this.botaoHab('curupira', 'H', function () { self.selecionarHeroi(); }); this.bHeroi.classList.add('amar');
    this.bM = [0, 1].map(function (i) { return self.botaoHab(i ? 'mula' : 'pegadas', String(i + 1), function () { self.usarMagiaBtn(i); }); });
    this.bA = ['mapinguari', 'minhocao', 'lobisomem'].map(function (id) { return self.botaoHab(id, '', function () { self.usarAliadoBtn(id); }); });
    [this.bHeroi].concat(this.bM, this.bA).forEach(function (b) { pn.appendChild(b); }); hud.appendChild(pn);
    this.aviso = this.h('div'); this.aviso.id = 'aviso'; this.aviso.hidden = true; hud.appendChild(this.aviso);
    hud.hidden = true;
  },
  botaoHab: function (ic, tecla, fn) {
    var b = this.h('button', 'btn'); b.setAttribute('aria-label', ic);
    b.appendChild(this.mini(40, 40, function (c) { c.translate(0, 0); if (ic === 'curupira') { c.translate(20, 37); c.scale(0.62, 0.62); Arte.unidade(c, 'curupira', 0.3, { face: 1 }); } else Arte.icone(c, ic, 40); }));
    if (tecla) { var k = this.h('span', 'tecla', tecla); b.appendChild(k); }
    var cd = this.h('span', 'cd'); cd.hidden = true; b.appendChild(cd); b.cdEl = cd;
    b.addEventListener('click', function () { Som.iniciar(); fn(); }); return b;
  },
  set: function (el, v) { v = String(v); if (el._v !== v) { el._v = v; el.innerHTML = v; } },
  mostrarAviso: function (txt, ms) { var self = this; this.set(this.aviso, txt); this.aviso.hidden = !txt; clearTimeout(this.avTimer); if (ms) this.avTimer = setTimeout(function () { self.aviso.hidden = true; }, ms); },
  banner: function (txt) { var b = this.h('div'); b.id = 'banner'; b.textContent = txt; this.hud.appendChild(b); setTimeout(function () { if (b.parentNode) b.parentNode.removeChild(b); }, 2100); },
  atualizarHud: function () {
    var j = this.jogo; if (!j) return;
    this.set(this.chVidas, j.vidas); this.chVidas.parentNode.classList.toggle('ruim', j.vidas <= 6);
    this.set(this.chMoedas, j.moedas); this.set(this.chOnda, '<span class="lg">Onda </span>' + Math.max(0, j.ondaIdx + 1) + '/' + j.totalOndas);
    var pode = j.estado === 'espera' || j.estado === 'contagem';
    this.bOnda.style.opacity = pode ? 1 : 0.4; this.set(this.txtOnda, j.estado === 'contagem' ? '+' + Math.ceil(j.cd) : (pode ? 'Chamar' : ''));
    var h = j.heroi, bh = this.bHeroi; bh.classList.toggle('sel', this.modo && this.modo.tipo === 'heroi');
    if (h.morto) { bh.cdEl.hidden = false; this.set(bh.cdEl, Math.ceil(h.resp)); bh.cdEl.style.top = '0'; } else bh.cdEl.hidden = true;
    var bar = bh.querySelector('.barra'); if (!bar) { bar = this.h('div', 'barra', '<i></i>'); bh.appendChild(bar); } bar.firstChild.style.width = (h.morto ? 0 : 100 * h.hp / h.maxhp) + '%';
    for (var i = 0; i < 2; i++) { var b = this.bM[i], cd = j.cdMagia[i]; b.cdEl.hidden = cd <= 0; if (cd > 0) { this.set(b.cdEl, Math.ceil(cd)); b.cdEl.style.top = (100 - 100 * cd / j.cdMagiaMax(i)) + '%'; b.cdEl.style.bottom = '0'; b.cdEl.style.height = ''; } b.classList.toggle('sel', !!(this.modo && this.modo.tipo === 'magia' && this.modo.i === i)); }
    var ids = ['mapinguari', 'minhocao', 'lobisomem'];
    for (i = 0; i < 3; i++) { var ba = this.bA[i], disp = j.aliadosDisp.indexOf(ids[i]) >= 0; ba.hidden = !disp; ba.classList.toggle('usado', !!j.aliadoUsado[ids[i]]); ba.classList.toggle('sel', !!(this.modo && this.modo.tipo === 'aliado' && this.modo.id === ids[i])); }
    this.atualizarTutorial();
  },
  tremerBtn: function (b) { b.classList.remove('tremer'); void b.offsetWidth; b.classList.add('tremer'); Som.sfx('erro'); },

  // ---------- partida ----------
  jogar: function (idx) {
    this.limparTelas(); this.idx = idx; this.finalizado = false;
    var est = this.est;
    this.jogo = new Jogo(idx, { dif: this.dif, meta: est.gastos, aliados: Salvar.aliadosDisponiveis(est, idx), seed: (Date.now() & 0xffff) + 1 });
    this.vel = 1; this.bVel.textContent = '1x'; this.pausado = false; this.bloqueio = 0; this.acc = 0; this.modo = null; this.menu = null; this.introVista = {};
    Render.ui.alcance = Render.ui.alcance2 = null; Render.ui.heroiSel = false;
    this.hud.hidden = false; this.hud.querySelectorAll('#banner').forEach(function (b) { b.remove(); });
    this.layout(); Render.definirJogo(this.jogo);
    Som.musica(DADOS.regioes[this.jogo.def.regiao].musica);
    this.tut = (idx === 0 && !est.tutorialFeito) ? { passo: 0, t: 0 } : null;
    if (!this.tut) this.mostrarAviso('Toque na bandeira vermelha ou em "Próxima onda" para começar.', 6000);
  },
  sairDaPartida: function (silencioso) {
    if (this.jogo) { this.mesclarVistos(); this.salvar(); }
    this.jogo = null; this.menu = null; this.modo = null; this.pausado = false; this.bloqueio = 0; Render.definirJogo(null);
    if (this.hud) this.hud.hidden = true;
    if (Render.ui) { Render.ui.alcance = Render.ui.alcance2 = null; Render.ui.heroiSel = false; }
  },
  mesclarVistos: function () { var v = this.jogo && this.jogo.vistos; if (v) for (var k in v) this.est.vistos[k] = 1; },
  chamarOnda: function () {
    var j = this.jogo; if (!j || this.pausado || this.bloqueio) return;
    if (!j.chamarOnda()) { this.tremerBtn(this.bOnda); }
  },
  pausar: function (p) {
    var self = this; if (!this.jogo || this.finalizado) return;
    if (p) {
      if (this.pausado) return; this.pausado = true; this.fecharMenu(); this.modo = null; Render.ui.heroiSel = false;
      var t = this.h('div', 'tela veu'), pp = this.h('div', 'painel'); pp.style.maxWidth = '360px'; pp.innerHTML = '<h2 style="text-align:center;font-size:28px">Pausado</h2>';
      var g = this.h('div', 'bg'); g.style.width = '100%';
      g.appendChild(this.botao('Continuar', 'verde', function () { self.pausar(false); }));
      g.appendChild(this.botao('Reiniciar', '', function () { self.fecharEl(t); self.jogar(self.idx); }));
      g.appendChild(this.botao('Sair para o mapa', 'verm', function () { self.sairDaPartida(); self.telaMapa(self.idx); }));
      pp.appendChild(g); t.appendChild(pp); this.pausaEl = t; this.abrir(t, false); Som.pausar(true);
    } else { this.pausado = false; this.fecharEl(this.pausaEl); this.pausaEl = null; Som.pausar(false); }
  },
  perdeuFoco: function () { if (this.jogo && !this.pausado && !this.finalizado && !this.bloqueio) this.pausar(true); },

  quadro: function (dt) {
    var j = this.jogo; if (!j) { Render.atualizar(dt); Render.desenhar(); return; }
    // qualidade adaptativa: se o aparelho não sustenta ~30 quadros/s, reduz a resolução interna do canvas
    if (!this.pausado && !this.bloqueio && !document.hidden) {
      this.mf = (this.mf || 0.016) * 0.96 + Math.min(dt, 0.1) * 0.04; this.tq = (this.tq || 0) + dt;
      if (this.mf > 0.036 && this.tq > 3 && Render.qual > 0.55) { Render.qual = Math.max(0.55, Render.qual - 0.15); this.tq = 0; this.mf = 0.016; this.layout(); }
    }
    if (!this.pausado && !this.bloqueio && !this.finalizado) {
      this.acc += dt * this.vel; var n = 0;
      while (this.acc >= DADOS.passo && n < 12 && j.status === 'jogando') { j.passo(); this.acc -= DADOS.passo; n++; }
      if (this.acc > DADOS.passo * 12) this.acc = 0;
    }
    this.eventos(j.ev);
    Render.processar(j.ev);
    if (!this.pausado && !this.bloqueio) Render.atualizar(dt);
    this.atualizarFeedback();
    this.atualizarHud();
    Render.desenhar();
    if (j.status !== 'jogando' && !this.finalizado) this.fim();
  },
  eventos: function (ev) {
    for (var i = 0; i < ev.length; i++) {
      var e = ev[i];
      if (e.t === 'onda') { this.banner('Onda ' + e.n + (e.n === this.jogo.totalOndas ? ' · Final!' : '')); this.tutEvento('onda'); }
      else if (e.t === 'chefe') this.introChefe(e.tipo);
      else if (e.t === 'construiu') this.tutEvento('construiu');
      else if (e.t === 'heroiVai') this.tutEvento('heroi');
      else if (e.t === 'pegadas' || e.t === 'mula') this.tutEvento('magia');
      else if (e.t === 'melhorou') this.tutEvento('melhorou');
      else if (e.t === 'etapa') this.banner('A Cuca está furiosa!');
      else if (e.t === 'sapo') this.mostrarAviso('Um sapo! Toque várias vezes na torre para desfazer o feitiço.', 3500);
      else if (e.t === 'furia') this.mostrarAviso('O Lobisomem ficou furioso!', 2500);
    }
  },
  atualizarFeedback: function () {
    var u = Render.ui, m = this.modo, j = this.jogo;
    u.heroiSel = !!(m && m.tipo === 'heroi');
    if (m && m.tipo === 'magia' && m.i === 0) u.alcance2 = { x: this.ptrM.x, y: this.ptrM.y, r: DADOS.magias[0].raio };
    else if (m && m.tipo === 'aliado' && m.id === 'minhocao') u.alcance2 = { x: this.ptrM.x, y: this.ptrM.y, r: DADOS.aliados.minhocao.raio };
    else if (m && m.tipo === 'aliado' && m.id === 'lobisomem') u.alcance2 = { x: this.ptrM.x, y: this.ptrM.y, r: 60 };
    else if (m && m.tipo === 'reuniao') { u.alcance = { x: m.torre.x, y: m.torre.y, r: DADOS.torres.caipora.reuniao }; u.alcance2 = null; }
    else if (!this.menu) { u.alcance = null; u.alcance2 = null; }
    if (m && m.tipo === 'heroi' && !this.tutPonto) this.mostrarAvisoModo('Toque no destino do Curupira');
    else if (m && m.tipo === 'magia' && m.i === 0) this.mostrarAvisoModo('Toque onde lançar as Pegadas Trocadas');
    else if (m && m.tipo === 'aliado') this.mostrarAvisoModo('Toque onde chamar ' + DADOS.aliados[m.id].nome);
    else if (m && m.tipo === 'reuniao') this.mostrarAvisoModo('Toque o novo ponto de reunião');
    else if (this.avModo) { this.avModo = false; if (!this.tut) this.aviso.hidden = true; }
  },
  mostrarAvisoModo: function (t) { this.avModo = true; this.set(this.aviso, t); this.aviso.hidden = false; },

  // ---------- entrada ----------
  ptrM: { x: 0, y: 0 },
  mover: function (px, py) { this.ptr.x = px; this.ptr.y = py; Render.telaParaMundo(px, py, this.ptrM); },
  perto: function (px, py, wx, wy, rw) { var q = Render.mundoParaTela(wx, wy); return Math.hypot(px - q.x, py - q.y) <= Math.max(rw * Render.s, 28); },
  toque: function (px, py) {
    var j = this.jogo; if (!j || this.pausado || this.bloqueio || this.finalizado) return;
    this.mover(px, py);
    var w = this.ptrM, i;
    if (this.menu && !this.modo) { var o0 = this.hitOpcao(px, py); if (o0 >= 0) { this.clicarOpcao(o0); return; } }
    if ((j.estado === 'espera' || j.estado === 'contagem') && Render.iconesEntrada) for (i = 0; i < Render.iconesEntrada.length; i++) { var ic = Render.iconesEntrada[i]; if (Math.hypot(px - ic.x, py - ic.y) < Math.max(ic.r, 30)) { this.fecharMenu(); this.chamarOnda(); return; } }
    if (this.modo) { this.aplicarModo(w.x, w.y); return; }
    if (this.menu) { var o = this.hitOpcao(px, py); if (o >= 0) { this.clicarOpcao(o); return; } this.fecharMenu(); }
    for (i = 0; i < j.torres.length; i++) { var tw = j.torres[i]; if (tw.sapo > 0 && this.perto(px, py, tw.x, tw.y - 20, 42)) { j.tocarSapo(tw.id); return; } }
    if (!j.heroi.morto && this.perto(px, py, j.heroi.x, j.heroi.y - 24, 26)) { this.selecionarHeroi(); return; }
    var melhor = null, md = 1e9;
    for (i = 0; i < j.torres.length; i++) { var t2 = j.torres[i]; if (this.perto(px, py, t2.x, t2.y - 18, 40)) { var d = Math.hypot(w.x - t2.x, w.y - t2.y); if (d < md) { md = d; melhor = t2; } } }
    if (melhor) { this.abrirMenuTorre(melhor); return; }
    for (i = 0; i < j.pontos.length; i++) { var pt = j.pontos[i]; if (!pt.torre && this.perto(px, py, pt.x, pt.y - 4, 40)) { this.abrirMenuConstruir(pt); this.tutEvento('menu'); return; } }
  },
  aplicarModo: function (x, y) {
    var j = this.jogo, m = this.modo; this.modo = null;
    if (m.tipo === 'heroi') { if (Math.hypot(x - j.heroi.x, y - j.heroi.y) > 24) j.moverHeroi(x, y); }
    else if (m.tipo === 'magia') { if (j.usarMagia(m.i, x, y)) this.tutEvento('magia'); else this.tremerBtn(this.bM[m.i]); }
    else if (m.tipo === 'aliado') { if (!j.usarAliado(m.id, x, y)) Som.sfx('erro'); }
    else if (m.tipo === 'reuniao') { j.moverReuniao(m.torre.id, x, y); }
    Render.ui.alcance = Render.ui.alcance2 = null;
  },
  selecionarHeroi: function () {
    var j = this.jogo; if (!j || this.pausado || this.bloqueio) return;
    if (j.heroi.morto) { this.tremerBtn(this.bHeroi); return; }
    this.fecharMenu();
    this.modo = (this.modo && this.modo.tipo === 'heroi') ? null : { tipo: 'heroi' };
    Som.sfx('clique');
  },
  usarMagiaBtn: function (i) {
    var j = this.jogo; if (!j || this.pausado || this.bloqueio) return; this.fecharMenu();
    if (j.cdMagia[i] > 0) { this.tremerBtn(this.bM[i]); return; }
    if (i === 1) { this.modo = null; if (j.usarMagia(1, 0, 0)) this.tutEvento('magia'); return; }
    this.modo = (this.modo && this.modo.tipo === 'magia' && this.modo.i === i) ? null : { tipo: 'magia', i: i }; Som.sfx('clique');
  },
  usarAliadoBtn: function (id) {
    var j = this.jogo; if (!j || this.pausado || this.bloqueio) return; this.fecharMenu();
    if (j.aliadoUsado[id]) { this.tremerBtn(this.bA[['mapinguari', 'minhocao', 'lobisomem'].indexOf(id)]); return; }
    if (id === 'mapinguari') { this.modo = null; j.usarAliado(id, 0, 0); return; }
    this.modo = (this.modo && this.modo.tipo === 'aliado' && this.modo.id === id) ? null : { tipo: 'aliado', id: id }; Som.sfx('clique');
  },
  tecla: function (e) {
    var k = e.key, j = this.jogo; if (!j) return;
    if (k === ' ' || k === 'Spacebar') { e.preventDefault(); if (!this.finalizado && !this.bloqueio) this.pausar(!this.pausado); }
    else if (k === 'Escape') { if (this.menu || this.modo) { this.fecharMenu(); this.modo = null; Render.ui.alcance = Render.ui.alcance2 = null; } else if (!this.finalizado && !this.bloqueio) this.pausar(!this.pausado); }
    else if (this.pausado || this.bloqueio) return;
    else if (k === '1') this.usarMagiaBtn(0); else if (k === '2') this.usarMagiaBtn(1);
    else if (k === 'h' || k === 'H') this.selecionarHeroi(); else if (k === 'n' || k === 'N') this.chamarOnda();
  },

  // ---------- menu radial ----------
  fecharMenu: function () { this.menu = null; if (Render.ui) { Render.ui.alcance = null; Render.ui.alcance2 = null; } },
  abrirMenuConstruir: function (pt) {
    var j = this.jogo, ops = [];
    var info = { saci: 'Estilingue rápido. Acerta aéreos. Dano físico.', iara: 'Canto mágico. Ignora armadura e acerta aéreos.', boitata: 'Bola de fogo em área. Não acerta aéreos.', caipora: 'Queixadas bloqueiam e lutam contra os inimigos.' };
    ['saci', 'iara', 'boitata', 'caipora'].forEach(function (k) { var D = DADOS.torres[k]; ops.push({ id: k, nome: D.nome, custo: D.custo[0], info: info[k], alc: k === 'caipora' ? D.reuniao : D.alc[0], desenho: function (c) { c.translate(0, 18); c.scale(0.56, 0.56); Arte.torre(c, k, 1, null, 0.3, {}); }, acao: function () { return j.construir(pt.i, k); } }); });
    this.menu = { x: pt.x, y: pt.y, ops: ops, sel: -1, ponto: pt }; this.layoutMenu(); Som.sfx('clique');
  },
  abrirMenuTorre: function (tw) {
    var j = this.jogo, D = DADOS.torres[tw.tipo], ops = [], self = this, st = j.statsTorre(tw);
    var nome = D.nome + ' nível ' + tw.nivel + (tw.esp !== null ? ' · ' + D.esp[tw.esp].nome : '');
    if (tw.nivel < 3) {
      var prox = tw.nivel + 1, i = prox - 1, alc = D.alc[i];
      ops.push({ id: 'melhorar', nome: 'Melhorar para nível ' + prox, custo: D.custo[tw.nivel], info: tw.tipo === 'caipora' ? 'Animais mais fortes: ' + D.vida[i] + ' de vida, ' + D.dps[i] + ' de dano/s.' : 'Dano ' + D.dano[i] + ', alcance ' + alc + '.', alc2: alc, desenho: function (c) { Arte.icone(c, 'jogar', 40); c.save(); c.rotate(-1.5708); c.restore(); }, seta: true, acao: function () { return j.melhorar(tw.id); } });
    } else if (tw.nivel === 3) {
      D.esp.forEach(function (e, k) { ops.push({ id: 'esp' + k, nome: e.nome, custo: e.custo, info: e.desc, alc2: e.alc, desenho: function (c) { c.translate(0, 18); c.scale(0.5, 0.5); Arte.torre(c, tw.tipo, 4, k, 0.3, {}); }, acao: function () { return j.melhorar(tw.id, k); } }); });
    }
    if (tw.tipo === 'caipora') ops.push({ id: 'reuniao', nome: 'Ponto de reunião', custo: 0, info: 'Mova onde os animais ficam de guarda (até 120 de distância).', gratis: true, texto: '⚑', acao: function () { self.modo = { tipo: 'reuniao', torre: tw }; self.fecharMenu(); return true; } });
    ops.push({ id: 'vender', nome: 'Vender', custo: -j.valorVenda(tw), info: 'Devolve 60% do total gasto: ' + j.valorVenda(tw) + ' moedas.', texto: '$', acao: function () { return j.vender(tw.id); } });
    this.menu = { x: tw.x, y: tw.y, ops: ops, sel: -1, torre: tw, titulo: nome }; Render.ui.alcance = { x: tw.x, y: tw.y, r: tw.tipo === 'caipora' ? D.reuniao : st.alc }; this.layoutMenu(); Som.sfx('clique');
  },
  layoutMenu: function () {
    var m = this.menu; if (!m) return; var q = Render.mundoParaTela(m.x, m.y - 14), a = Render.area, n = m.ops.length, R = 90, ang = 0.84, mar = 36;
    var x0 = Math.max(a.x0, 0) + mar, x1 = Math.min(a.x1, this.W) - mar, y0 = a.y0 + mar + 56, y1 = Math.min(a.y1, this.H) - mar - 14;
    var best = null, bp = 1e9;
    for (var d = 0; d < 24; d++) {
      var th = d / 24 * 6.2832, pos = [], pen = 0;
      for (var i = 0; i < n; i++) { var aa = th + (i - (n - 1) / 2) * ang, px = q.x + Math.cos(aa) * R, py = q.y + Math.sin(aa) * R; pen += Math.max(0, x0 - px) + Math.max(0, px - x1) + Math.max(0, y0 - py) + Math.max(0, py - y1); pos.push([px, py]); }
      pen += Math.abs(Math.sin(th - -1.5708 + 1.5708) * 0.001);
      if (pen < bp - 0.01 || (Math.abs(pen - bp) < 0.01 && Math.abs(th - 4.71) < Math.abs(best.th - 4.71))) { bp = pen; best = { pos: pos, th: th }; }
    }
    m.pos = best.pos.map(function (p) { return [clamp(p[0], x0, x1), clamp(p[1], y0, y1)]; });
    m.cx = q.x; m.cy = q.y;
  },
  hitOpcao: function (px, py) { var m = this.menu; if (!m) return -1; for (var i = 0; i < m.ops.length; i++) if (Math.hypot(px - m.pos[i][0], py - m.pos[i][1]) <= 32) return i; return -1; },
  clicarOpcao: function (i) {
    var m = this.menu, o = m.ops[i], j = this.jogo;
    if (m.sel !== i) {
      m.sel = i; Som.sfx('clique');
      var base = m.torre ? m.torre : m.ponto;
      Render.ui.alcance = o.alc ? { x: m.x, y: m.y, r: o.alc } : (m.torre ? Render.ui.alcance : null);
      Render.ui.alcance2 = o.alc2 ? { x: m.x, y: m.y, r: o.alc2 } : null;
      return;
    }
    if (o.custo > 0 && j.moedas < o.custo) { j.emit('semMoedas'); m.erro = 0.6; return; }
    var ok = o.acao();
    if (ok) { if (this.menu === m) this.fecharMenu(); } else m.erro = 0.6;
  },
  quebrar: function (txt, maxw, c) { var pal = txt.split(' '), ln = [], atual = ''; pal.forEach(function (p) { var t = atual ? atual + ' ' + p : p; if (c.measureText(t).width > maxw && atual) { ln.push(atual); atual = p; } else atual = t; }); if (atual) ln.push(atual); return ln; },
  desenharMenu: function (c) {
    var m = this.menu, j = this.jogo; if (!m || !j) return;
    this.layoutMenu(); if (m.erro > 0) m.erro -= 1 / 60;
    var self = this, d = Render.dpr; c.save(); c.setTransform(d, 0, 0, d, 0, 0);
    // anel do ponto
    c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 2; c.setLineDash([4, 4]); m.pos.forEach(function (p) { c.beginPath(); c.moveTo(m.cx, m.cy); c.lineTo(p[0], p[1]); c.stroke(); }); c.setLineDash([]);
    m.ops.forEach(function (o, i) {
      var p = m.pos[i], sel = m.sel === i, afford = o.custo <= 0 || j.moedas >= o.custo, r = sel ? 33 : 29;
      c.save(); c.translate(p[0], p[1]); if (sel && m.erro > 0) c.translate(Math.sin(m.erro * 60) * 3, 0);
      c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.arc(0, 3, r, 0, 6.2832); c.fill();
      c.lineWidth = 4; c.strokeStyle = sel ? '#fff' : '#2a1810'; c.fillStyle = afford ? (o.id === 'vender' ? '#ffd9b0' : '#fff4d8') : '#b8b0a8'; c.beginPath(); c.arc(0, 0, r, 0, 6.2832); c.fill(); c.stroke();
      if (sel) { c.lineWidth = 2; c.strokeStyle = '#2a1810'; c.beginPath(); c.arc(0, 0, r + 2, 0, 6.2832); c.stroke(); }
      c.save(); c.globalAlpha = afford ? 1 : 0.5;
      if (o.texto) { c.fillStyle = '#2a1810'; c.font = 'bold 28px system-ui,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(o.texto, 0, 1); }
      else if (o.seta) { c.translate(0, 0); Arte.helpers.ini(c); c.beginPath(); c.moveTo(0, -16); c.lineTo(15, 2); c.lineTo(6, 2); c.lineTo(6, 15); c.lineTo(-6, 15); c.lineTo(-6, 2); c.lineTo(-15, 2); c.closePath(); c.fillStyle = '#3ad060'; c.fill(); c.stroke(); }
      else if (o.desenho) { c.save(); c.translate(0, -2); o.desenho(c); c.restore(); }
      c.restore();
      if (!o.gratis) { var txt = (o.custo < 0 ? '+' : '') + Math.abs(o.custo); c.font = 'bold 14px system-ui,sans-serif'; var w = c.measureText(txt).width + 26; c.fillStyle = '#2a1810'; c.beginPath(); c.roundRect ? c.roundRect(-w / 2, r - 6, w, 22, 10) : c.rect(-w / 2, r - 6, w, 22); c.fill(); Arte.moeda(c, -w / 2 + 12, r + 5, 7); c.fillStyle = afford ? '#fff' : '#ff8a8a'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(txt, -w / 2 + 21, r + 6); }
      c.restore();
    });
    // caixa de informação
    var sel = m.sel >= 0 ? m.ops[m.sel] : null, a = Render.area;
    if (!sel && m.titulo) sel = { nome: m.titulo, info: 'Toque numa opção para ver detalhes.' };
    if (sel) {
      var w = Math.min(this.W - 20, 380), x = (this.W - w) / 2, y = a.y0 + (this.retrato ? 6 : 8);
      c.font = '14px system-ui,sans-serif'; var ln = this.quebrar(sel.info || '', w - 24, c), h = 38 + ln.length * 17 + (m.sel >= 0 ? 18 : 0);
      c.fillStyle = 'rgba(255,244,216,.97)'; c.strokeStyle = '#2a1810'; c.lineWidth = 3; c.beginPath(); c.roundRect ? c.roundRect(x, y, w, h, 12) : c.rect(x, y, w, h); c.fill(); c.stroke();
      c.fillStyle = '#2a1810'; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.font = 'bold 16px system-ui,sans-serif'; c.fillText(sel.nome, x + 12, y + 23);
      c.font = '14px system-ui,sans-serif'; ln.forEach(function (l, i) { c.fillText(l, x + 12, y + 42 + i * 17); });
      if (m.sel >= 0) { var ok = sel.custo <= 0 || j.moedas >= sel.custo; c.font = 'bold 13px system-ui,sans-serif'; c.fillStyle = ok ? '#2a7a2a' : '#c22a1e'; c.fillText(ok ? 'Toque de novo para confirmar' : 'Moedas insuficientes (' + sel.custo + ')', x + 12, y + h - 9); }
    }
    c.restore();
  },

  // ---------- tutorial ----------
  tutEvento: function (e) { var t = this.tut; if (!t) return; t.ev = t.ev || {}; t.ev[e] = true; },
  atualizarTutorial: function () {
    var t = this.tut, j = this.jogo; if (!t) return;
    var ev = t.ev || {}, P = [
      { txt: 'Toque num ponto marcado com + para escolher uma torre.', ok: ev.menu, dest: function () { var best = null, bd = 1e9; j.pontos.forEach(function (p) { var m = maisProximoNoCaminho(j.caminhos[0], p.x, p.y).dist; if (!p.torre && m < bd && p.x > 250) { bd = m; best = p; } }); return best; } },
      { txt: 'Toque numa torre para ver preço e alcance. Toque de novo para construir!', ok: ev.construiu, dest: null },
      { txt: 'Muito bem! Toque na bandeira vermelha para chamar a primeira onda.', ok: ev.onda, dest: null },
      { txt: 'Toque no Curupira e depois no chão para movê-lo. Ele bloqueia inimigos!', ok: ev.heroi, dest: function () { return j.heroi; } },
      { txt: 'Use as magias nos botões da lateral quando o perigo apertar. Boa sorte!', ok: ev.magia || j.t > 0 && t.t > 9, dest: null },
      { txt: 'Toque numa torre para melhorá-la ou vendê-la (devolve 60%).', ok: ev.melhorou || t.t > 8, dest: null }
    ];
    if (t.passo >= P.length) { this.tut = null; this.est.tutorialFeito = true; this.salvar(); Render.destaque = null; this.aviso.hidden = true; return; }
    t.t += 1 / 60; var p = P[t.passo];
    if (!this.avModo) { this.set(this.aviso, p.txt); this.aviso.hidden = false; }
    var d = p.dest ? p.dest() : null; Render.destaque = d ? { x: d.x, y: d.y, r: 38 } : null;
    if (p.ok) { t.passo++; t.t = 0; if (t.passo === 5 && j.torres.length === 0) t.passo = 6; }
    else if (t.passo === 5 && j.moedas < 100 && !ev.melhorou) { t.t = 0; }
  },

  // ---------- chefes e fim ----------
  introChefe: function (tipo) {
    if (this.introVista[tipo]) return; this.introVista[tipo] = 1;
    var self = this, d = DADOS.inimigos[tipo], t = this.h('div', 'tela veu'), p = this.h('div', 'painel'); p.style.cssText += ';text-align:center;max-width:460px';
    var s = 150 / Arte.alturaInimigo(tipo);
    var cv = this.mini(180, 200, function (c) { c.translate(90, 190); c.scale(s, s); Arte.inimigo(c, tipo, 0.4, { face: -1 }); }); cv.style.cssText = 'width:180px;height:200px';
    p.appendChild(cv); p.appendChild(this.h('h2', '', d.nome + ' apareceu!'));
    p.appendChild(this.h('p', 'fala', DADOS.almanaque.chefes[tipo]));
    p.appendChild(this.h('p', '', '<small>Toque para pular</small>'));
    t.appendChild(p); this.abrir(t, false); this.bloqueio++; Som.sfx('chefe');
    var fechar = function () { if (!t.parentNode) return; self.fecharEl(t); self.bloqueio = Math.max(0, self.bloqueio - 1); };
    t.addEventListener('pointerdown', fechar); setTimeout(fechar, 4500);
  },
  fim: function () {
    var j = this.jogo, self = this; this.finalizado = true; this.fecharMenu(); this.modo = null; Render.ui.heroiSel = false; Render.destaque = null; this.aviso.hidden = true;
    var venceu = j.status === 'vitoria';
    this.mesclarVistos();
    if (venceu) Salvar.registrarVitoria(this.est, this.idx, j.estrelasGanhas, this.dif);
    this.est.dif = this.dif; this.salvar();
    var mostrar = function () {
      var t = self.h('div', 'tela veu'), p = self.h('div', 'painel'); p.style.textAlign = 'center'; p.style.maxWidth = '420px';
      p.appendChild(self.h('h2', '', venceu ? 'Vitória!' : 'A mata caiu...'));
      if (venceu) { var re = self.h('div', 'res-estrelas'); for (var i = 0; i < 3; i++) re.appendChild(self.mini(58, 58, function (c) { Arte.estrela(c, 29, 31, 25, i < j.estrelasGanhas); })); p.appendChild(re); p.appendChild(self.h('p', 'fala', j.vidas + ' vidas restantes · ' + DADOS.nomesDif[self.dif])); }
      else p.appendChild(self.h('p', 'fala', 'Os invasores passaram! Tente outra combinação de torres.'));
      var g = self.h('div', 'bg'); g.style.width = '100%';
      if (venceu && self.idx < DADOS.fases.length - 1) g.appendChild(self.botao('Próxima fase ▶', 'verde', function () { self.jogar(self.idx + 1); }));
      g.appendChild(self.botao(venceu ? 'Jogar de novo' : 'Tentar de novo', venceu ? '' : 'verde', function () { self.jogar(self.idx); }));
      g.appendChild(self.botao('Mapa', 'cinza', function () { self.sairDaPartida(); self.telaMapa(self.idx); }));
      p.appendChild(g); t.appendChild(p); self.abrir(t);
    };
    if (venceu && j.def.chefe) setTimeout(function () { self.cenaLibertado(j.def.chefe, mostrar); }, 900); else setTimeout(mostrar, 900);
  },
  cenaLibertado: function (tipo, depois) {
    var self = this, t = this.h('div', 'tela veu'), p = this.h('div', 'painel'); p.style.cssText += ';text-align:center;max-width:460px'; p.id = 'libertado';
    var falas = { mapinguari: 'Ufa! O feitiço da Cuca quebrou. Grrrr... quer dizer: obrigado, guardiões! Conte com o meu rugido!', minhocao: 'Que sono! Eu só queria cavar em paz. Obrigado por me libertar. Sempre que precisar, eu apareço!', lobisomem: 'Auuuu! Voltei a ser eu mesmo. Prometo lutar ao seu lado nas noites de lua cheia!', cuca: 'Está bem, está bem, você venceu. Desfiz todos os feitiços. A mata está livre de novo!' };
    var s = 130 / Arte.alturaInimigo(tipo), cv = document.createElement('canvas'), dd = Math.min(2, window.devicePixelRatio || 1); cv.width = 200 * dd; cv.height = 210 * dd; cv.style.cssText = 'width:200px;height:210px'; var c = cv.getContext('2d'), t0 = performance.now(), vivo = true;
    var anim = function () { if (!vivo || !cv.isConnected && performance.now() - t0 > 200) return; var tt = (performance.now() - t0) / 1000; c.setTransform(dd, 0, 0, dd, 0, 0); c.clearRect(0, 0, 200, 210); c.save(); c.translate(100, 196); c.scale(s, s); Arte.inimigo(c, tipo, tt, { face: 1, andando: false }); c.restore(); for (var i = 0; i < 4; i++) { var a = tt * 1.5 + i * 1.6; Arte.coracao(c, 100 + Math.cos(a) * 70, 70 - ((tt * 30 + i * 25) % 70) + 30, 7); } requestAnimationFrame(anim); };
    p.appendChild(cv); p.appendChild(this.h('h2', '', (tipo === 'cuca' ? 'A Cuca desfez o feitiço!' : DADOS.inimigos[tipo].nome + ' foi libertado!')));
    p.appendChild(this.h('p', 'fala', '“' + falas[tipo] + '”'));
    if (tipo !== 'cuca') p.appendChild(this.h('p', '', '<b>' + DADOS.aliados[tipo].nome + ' agora ajuda você nas próximas fases!</b>'));
    else p.appendChild(this.h('p', '', '<b>Parabéns, Guardião da Mata! A floresta está salva.</b>'));
    p.appendChild(this.botao('Continuar', 'verde', function () { vivo = false; self.fecharEl(t); depois(); })); p.lastChild.style.marginTop = '8px';
    t.appendChild(p); this.abrir(t); Som.sfx('vitoria'); anim();
  }
};
