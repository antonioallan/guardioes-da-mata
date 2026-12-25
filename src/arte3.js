// Arte v2: personagens "chibi" com cabeças grandes, volume por degradê, membros arredondados e rostos expressivos.
(function () {
  var A = Arte, H = A.helpers, C = A.C, D = A.D, U = A.U, T = A.T;
  function gr(c, x0, y0, x1, y1, a, b) { var g = c.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, a); g.addColorStop(1, b); return g; }
  function noodle(c, x1, y1, x2, y2, w, cor, cx, cy) {
    c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
    for (var k = 0; k < 2; k++) { c.strokeStyle = k ? cor : C; c.lineWidth = k ? w : w + 5; c.beginPath(); c.moveTo(x1, y1); if (cx !== undefined) c.quadraticCurveTo(cx, cy, x2, y2); else c.lineTo(x2, y2); c.stroke(); }
    c.restore();
  }
  function blob(c, x, y, rx, ry, a, b, hl) {
    c.beginPath(); c.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), 0, 0, 6.2832); c.fillStyle = b ? gr(c, x, y - ry, x, y + ry, a, b) : a; c.fill(); c.lineWidth = 3; c.strokeStyle = C; c.stroke();
    if (hl !== false && rx > 5) { c.save(); c.fillStyle = 'rgba(255,255,255,0.28)'; c.beginPath(); c.ellipse(x - rx * 0.3, y - ry * 0.42, rx * 0.38, ry * 0.2, -0.4, 0, 6.2832); c.fill(); c.restore(); }
  }
  function pill(c, x, y, w, h, r, a, b) {
    r = Math.min(r, w / 2, h / 2); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
    c.fillStyle = b ? gr(c, x, y, x, y + h, a, b) : a; c.fill(); c.lineWidth = 3; c.strokeStyle = C; c.stroke();
    c.save(); c.fillStyle = 'rgba(255,255,255,0.18)'; c.fillRect(x + r * 0.6, y + 3, Math.max(0, w - r * 1.2), Math.max(1, h * 0.14)); c.restore();
  }
  function rosto(c, x, y, r, o) {
    o = o || {};
    blob(c, x, y, r, r * 0.96, o.pele || '#ffd6a8', o.pele2 || '#e9a874');
    c.save(); c.fillStyle = 'rgba(255,100,100,0.34)'; c.beginPath(); c.ellipse(x - r * 0.6, y + r * 0.32, r * 0.2, r * 0.12, 0, 0, 6.2832); c.ellipse(x + r * 0.6, y + r * 0.32, r * 0.2, r * 0.12, 0, 0, 6.2832); c.fill(); c.restore();
    var ey = y + r * 0.02, sep = r * 0.42;
    for (var s = -1; s <= 1; s += 2) {
      var ex = x + s * sep;
      if (o.stun) { c.save(); c.lineWidth = 2.4; c.lineCap = 'round'; c.beginPath(); c.moveTo(ex - 3.5, ey - 3.5); c.lineTo(ex + 3.5, ey + 3.5); c.moveTo(ex + 3.5, ey - 3.5); c.lineTo(ex - 3.5, ey + 3.5); c.stroke(); c.restore(); }
      else {
        c.beginPath(); c.ellipse(ex, ey, r * 0.22, r * 0.3, 0, 0, 6.2832); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 1.8; c.strokeStyle = C; c.stroke();
        c.beginPath(); c.ellipse(ex + (o.olhar || 0) * r * 0.05 + r * 0.03, ey + r * 0.04, r * 0.13, r * 0.18, 0, 0, 6.2832); c.fillStyle = o.iris || '#2a1810'; c.fill();
        c.fillStyle = '#fff'; c.beginPath(); c.arc(ex + r * 0.01, ey - r * 0.06, r * 0.055, 0, 6.2832); c.fill();
      }
      if (o.sobr !== false) {
        c.save(); c.lineCap = 'round'; c.strokeStyle = o.corSobr || C; c.lineWidth = 2.6; c.beginPath();
        if (o.bravo) { c.moveTo(x + s * sep * 0.25, ey - r * 0.22); c.lineTo(x + s * sep * 1.55, ey - r * 0.56); }
        else { c.moveTo(ex - r * 0.2, ey - r * 0.46); c.quadraticCurveTo(ex, ey - r * 0.58, ex + r * 0.2, ey - r * 0.46); }
        c.stroke(); c.restore();
      }
    }
    blob(c, x, y + r * 0.3, r * 0.1, r * 0.08, o.pele2 || '#e9a874', null, false);
    c.save(); c.lineCap = 'round'; c.lineWidth = 2.4; c.strokeStyle = C; c.beginPath();
    var my = y + r * 0.58;
    if (o.boca === 'aberta') { c.ellipse(x, my, r * 0.2, r * 0.17, 0, 0, 6.2832); c.fillStyle = '#7a1a1a'; c.fill(); c.stroke(); }
    else if (o.bravo || o.boca === 'bravo') { c.moveTo(x - r * 0.22, my + r * 0.08); c.quadraticCurveTo(x, my - r * 0.1, x + r * 0.22, my + r * 0.08); c.stroke(); }
    else { c.moveTo(x - r * 0.22, my - r * 0.04); c.quadraticCurveTo(x, my + r * 0.2, x + r * 0.22, my - r * 0.04); c.stroke(); }
    c.restore();
  }
  A.h3 = { gr: gr, noodle: noodle, blob: blob, pill: pill, rosto: rosto };
  function estrelas(c, t, y, r) { H.estrelinhas(c, t, y, r); }
  function bota(c, x, y, w) { blob(c, x, y, w, w * 0.55, '#6a4530', '#3a2418', false); }

  // ---------- inimigos comuns ----------
  D.cacador = function (c, t, o) {
    var b = o.andando ? Math.sin(t * 11) : 0, atk = o.atk || 0, bob = o.andando ? Math.abs(Math.sin(t * 11)) * -1.5 : 0;
    noodle(c, -5, -22, -5 + b * 6, -4, 7, '#8a5c34'); noodle(c, 6, -22, 6 - b * 6, -4, 7, '#8a5c34');
    bota(c, -5 + b * 6, -2, 7); bota(c, 6 - b * 6, -2, 7);
    c.save(); c.translate(0, bob);
    // vara com rede (atrás)
    var hx = 20 + atk * 8, hy = -36 - atk * 12;
    noodle(c, hx - 4, hy + 10, hx + 8, hy - 38, 3, '#9a6a34');
    c.save(); c.translate(hx + 8, hy - 46); c.beginPath(); c.ellipse(0, 0, 11, 13, 0.2, 0, 6.2832); c.fillStyle = 'rgba(255,255,255,0.5)'; c.fill(); c.lineWidth = 3; c.stroke(); c.lineWidth = 1; c.beginPath(); c.moveTo(-8, -8); c.lineTo(8, 8); c.moveTo(8, -8); c.lineTo(-8, 8); c.moveTo(0, -12); c.lineTo(0, 12); c.stroke(); c.restore();
    pill(c, -13, -48, 26, 30, 11, '#e0bd62', '#b98f3a');
    c.save(); c.lineWidth = 2; c.strokeStyle = C; c.beginPath(); c.moveTo(0, -47); c.lineTo(0, -19); c.stroke(); c.restore();
    pill(c, -14, -28, 28, 6, 2, '#5a3a20', '#3a2418'); pill(c, -10, -42, 8, 8, 2, '#c9a24e', '#a88434'); pill(c, 2, -42, 8, 8, 2, '#c9a24e', '#a88434');
    noodle(c, -12, -42, -19, -30 + b * 2, 7, '#e0bd62'); blob(c, -19, -28 + b * 2, 4.5, 4.5, '#ffd6a8', '#e9a874', false);
    noodle(c, 12, -42, hx - 3, hy + 8, 7, '#e0bd62'); blob(c, hx - 3, hy + 8, 4.5, 4.5, '#ffd6a8', '#e9a874', false);
    rosto(c, 0, -62, 16, { bravo: true, stun: o.stun, olhar: 1, boca: 'bravo' });
    noodle(c, -9, -55, 9, -55, 3, '#5a3a20', 0, -50);
    blob(c, 0, -78, 23, 6, '#6f9a4a', '#4a7430', false); pill(c, -12, -92, 24, 16, 9, '#7aa856', '#4f7a34'); pill(c, -12, -83, 24, 5, 2, '#5a3a20', '#3a2418');
    c.restore();
    if (o.stun) estrelas(c, t, -96, 12);
  };
  D.motoqueiro = function (c, t, o) {
    var r = t * 18, tr = o.andando ? Math.sin(t * 30) * 0.6 : 0;
    c.save(); c.translate(0, tr);
    for (var i = -1; i <= 1; i += 2) { c.save(); c.translate(i * 19, -10); blob(c, 0, 0, 10.5, 10.5, '#4a4a4a', '#222', false); c.rotate(r); blob(c, 0, 0, 5.5, 5.5, '#e0e0e0', '#9a9a9a', false); c.lineWidth = 1.8; c.beginPath(); c.moveTo(-5, 0); c.lineTo(5, 0); c.moveTo(0, -5); c.lineTo(0, 5); c.stroke(); c.restore(); }
    noodle(c, 19, -10, 14, -30, 4, '#9a9a9a'); noodle(c, 14, -30, 22, -36, 4, '#555');
    pill(c, -22, -30, 40, 14, 7, '#ff5a46', '#c8301f'); c.save(); c.fillStyle = '#ffd23a'; c.fillRect(-14, -26, 22, 3); c.restore();
    blob(c, 21, -29, 5, 4, '#fff6b0', '#ffd23a', false);
    pill(c, -8, -50, 17, 24, 8, '#4a8ad8', '#2c5fb0');
    noodle(c, 4, -44, 18, -36, 6, '#4a8ad8'); blob(c, 19, -35, 4, 4, '#ffd6a8', '#e9a874', false);
    noodle(c, -2, -28, 10, -14, 6, '#2c4f80');
    c.save(); c.translate(3, -62); blob(c, 0, 0, 15, 14, '#ffd23a', '#e8a500'); c.beginPath(); c.ellipse(6, 2, 10, 6.5, 0, 0, 6.2832); c.fillStyle = gr(c, 0, -5, 0, 8, '#4a6a8a', '#1a2a3a'); c.fill(); c.lineWidth = 2; c.stroke(); c.fillStyle = 'rgba(255,255,255,0.6)'; c.fillRect(3, -1.5, 7, 2); c.restore();
    c.restore();
    if (o.andando) { c.save(); c.strokeStyle = 'rgba(255,255,255,0.55)'; c.lineWidth = 2.5; c.lineCap = 'round'; for (var k = 0; k < 3; k++) { var o2 = (t * 60 + k * 14) % 30; c.beginPath(); c.moveTo(-26 - o2, -20 - k * 12); c.lineTo(-38 - o2, -20 - k * 12); c.stroke(); } c.restore(); }
    if (o.stun) estrelas(c, t, -84, 12);
  };
  D.lenhador = function (c, t, o) {
    var b = o.andando ? Math.sin(t * 8) : 0, atk = o.atk || 0, bob = o.andando ? Math.abs(Math.sin(t * 8)) * -2 : 0;
    noodle(c, -8, -22, -8 + b * 5, -4, 9, '#34578a'); noodle(c, 9, -22, 9 - b * 5, -4, 9, '#34578a');
    bota(c, -8 + b * 5, -2, 9); bota(c, 9 - b * 5, -2, 9);
    c.save(); c.translate(0, bob);
    // machado
    c.save(); c.translate(22, -46); c.rotate(-1.0 + atk * 2.4); noodle(c, 0, 14, 0, -30, 4, '#a5733a'); blob(c, 6, -30, 10, 12, '#d8e0e8', '#8a98a8'); c.restore();
    pill(c, -19, -56, 38, 38, 15, '#e0453a', '#a82a22');
    c.save(); c.beginPath(); c.rect(-19, -56, 38, 38); c.clip(); c.strokeStyle = 'rgba(70,0,0,0.5)'; c.lineWidth = 3; for (var i = -14; i <= 14; i += 9) { c.beginPath(); c.moveTo(i, -56); c.lineTo(i, -18); c.stroke(); } for (var j = -48; j <= -22; j += 9) { c.beginPath(); c.moveTo(-19, j); c.lineTo(19, j); c.stroke(); } c.restore();
    pill(c, -20, -29, 40, 7, 3, '#4a3020', '#2a1810');
    noodle(c, -17, -50, -24, -34 + b * 2, 10, '#e0453a'); blob(c, -24, -31 + b * 2, 5.5, 5.5, '#ffd6a8', '#e9a874', false);
    noodle(c, 17, -50, 24, -42, 10, '#e0453a'); blob(c, 25, -41, 5.5, 5.5, '#ffd6a8', '#e9a874', false);
    rosto(c, 0, -68, 17, { bravo: true, stun: o.stun, boca: 'bravo' });
    c.beginPath(); c.moveTo(-15, -62); c.quadraticCurveTo(-16, -40, 0, -42); c.quadraticCurveTo(16, -40, 15, -62); c.quadraticCurveTo(0, -52, -15, -62); c.fillStyle = gr(c, 0, -60, 0, -40, '#a0642a', '#6a3e16'); c.fill(); c.lineWidth = 3; c.stroke();
    blob(c, 0, -62, 8, 3.5, '#c98a46', null, false);
    pill(c, -16, -95, 32, 20, 10, '#ff9a2e', '#e66a10'); pill(c, -18, -81, 36, 7, 3, '#ffb85a', '#e8892a');
    c.restore();
    if (o.stun) estrelas(c, t, -100, 13);
  };
  D.drone = function (c, t, o) {
    var y = -42 + Math.sin(t * 4) * 3;
    c.save(); c.translate(0, y);
    for (var i = -1; i <= 1; i += 2) {
      noodle(c, i * 9, 2, i * 24, -8, 4, '#6a7a8a');
      c.save(); c.translate(i * 25, -11); c.beginPath(); c.ellipse(0, 0, 15, 3.5 + Math.abs(Math.cos(t * 40)) * 1.5, 0, 0, 6.2832); c.fillStyle = 'rgba(215,230,245,0.8)'; c.fill(); c.lineWidth = 2; c.stroke(); blob(c, 0, 1, 3, 3, '#444', null, false); c.restore();
    }
    blob(c, 0, 0, 17, 13, '#b8c6d4', '#6f8296');
    c.save(); c.beginPath(); c.ellipse(0, 1, 9.5, 8.5, 0, 0, 6.2832); c.fillStyle = '#1a1f2a'; c.fill(); c.lineWidth = 2.5; c.stroke(); c.restore();
    var pu = 0.8 + Math.sin(t * 6) * 0.2; blob(c, 0, 1, 6 * pu, 6 * pu, '#ff4a4a', '#b01010', false); c.fillStyle = '#fff'; c.beginPath(); c.arc(-1.8, -1, 1.6, 0, 6.2832); c.fill();
    noodle(c, 0, -12, 0, -22, 2, '#555'); blob(c, 0, -24, 2.6, 2.6, Math.sin(t * 8) > 0 ? '#ff4a4a' : '#7a2020', null, false);
    noodle(c, -8, 12, -10, 18, 3, '#444'); noodle(c, 8, 12, 10, 18, 3, '#444');
    if (o.stun) estrelas(c, t, -26, 12);
    c.restore();
  };
  D.mecanico = function (c, t, o) {
    var b = o.andando ? Math.sin(t * 9) : 0, atk = o.atk || 0, bob = o.andando ? Math.abs(Math.sin(t * 9)) * -1.5 : 0;
    noodle(c, -5, -22, -5 + b * 6, -4, 7, '#2f6fc0'); noodle(c, 6, -22, 6 - b * 6, -4, 7, '#2f6fc0');
    bota(c, -5 + b * 6, -2, 7); bota(c, 6 - b * 6, -2, 7);
    c.save(); c.translate(0, bob);
    pill(c, -13, -48, 26, 30, 11, '#3a85e0', '#2358a8'); pill(c, -8, -40, 16, 14, 4, '#2f6fc0', '#1f4a90');
    pill(c, -14, -29, 28, 5, 2, '#6a4a2a', '#3a2418'); c.fillStyle = '#ffd23a'; c.fillRect(-2, -29, 4, 5);
    noodle(c, -11, -42, -18, -30, 7, '#3a85e0'); blob(c, -18, -28, 4.5, 4.5, '#ffd6a8', '#e9a874', false);
    c.save(); c.translate(16, -38); c.rotate(-0.6 + atk * 1.6 + (o.curando ? Math.sin(t * 8) * 0.4 : 0)); noodle(c, 0, 0, 0, 3, 7, '#3a85e0'); noodle(c, 0, 0, 0, -24, 4, '#c8ccd2'); c.beginPath(); c.arc(0, -28, 8, 0.5, 5.8); c.lineWidth = 7; c.strokeStyle = C; c.stroke(); c.lineWidth = 3.5; c.strokeStyle = '#e8ecf0'; c.stroke(); c.restore();
    rosto(c, 0, -62, 16, { stun: o.stun, sobr: false });
    // óculos na testa
    c.save(); c.fillStyle = 'rgba(120,200,255,0.8)'; for (var s = -1; s <= 1; s += 2) { c.beginPath(); c.ellipse(s * 7, -76, 7, 5, 0, 0, 6.2832); c.fill(); c.lineWidth = 2.5; c.stroke(); } c.beginPath(); c.moveTo(-1, -76); c.lineTo(1, -76); c.stroke(); c.restore();
    c.beginPath(); c.moveTo(-18, -72); c.quadraticCurveTo(-16, -92, 0, -92); c.quadraticCurveTo(16, -92, 18, -72); c.closePath(); c.fillStyle = gr(c, 0, -92, 0, -72, '#ffe36a', '#f0b400'); c.fill(); c.lineWidth = 3; c.stroke();
    pill(c, -20, -76, 40, 6, 3, '#f0b400', '#c88a00'); blob(c, 0, -85, 4.5, 3.5, '#fffbe0', '#ffe14d', false);
    c.restore();
    if (o.curando) { c.fillStyle = '#5be07a'; for (var i = 0; i < 3; i++) { var yy = -100 - ((t * 25 + i * 9) % 18); c.fillRect(-14 + i * 14, yy, 6, 2.4); c.fillRect(-12 + i * 14, yy - 1.8, 2.4, 6); } }
    if (o.stun) estrelas(c, t, -102, 12);
  };
  D.trator = function (c, t, o) {
    var tr = o.andando ? Math.sin(t * 20) * 0.9 : 0;
    // esteiras
    pill(c, -42, -22, 78, 22, 11, '#5a5a62', '#2e2e34'); for (var i = -32; i <= 28; i += 12) blob(c, i, -11, 6, 6, '#9a9aa4', '#5a5a64', false);
    c.save(); c.translate(0, tr);
    // lâmina
    c.save(); c.translate(-48, 0); pill(c, -8, -44, 16, 38, 5, '#b8b8c4', '#6e6e7c'); c.fillStyle = '#ffd23a'; for (var k = 0; k < 3; k++) c.fillRect(-7, -42 + k * 12, 14, 5); c.restore();
    noodle(c, -42, -30, -28, -30, 5, '#555');
    pill(c, -36, -50, 70, 32, 12, '#ffcf3a', '#e8a010');
    pill(c, 2, -80, 36, 34, 10, '#ffd95a', '#eaa818');
    pill(c, 7, -75, 26, 18, 6, '#9ad6f0', '#5aa6d0'); blob(c, 20, -68, 5, 5, '#ff9a6a', '#d06a3a', false); blob(c, 20, -70, 3.5, 3.5, '#ffd6a8', null, false);
    pill(c, -34, -42, 18, 8, 3, '#2a1810', '#1a0e08'); c.fillStyle = '#ffd23a'; c.fillRect(-32, -40, 14, 4);
    pill(c, 40, -34, 8, 10, 3, '#fff6b0', '#ffd23a');
    noodle(c, 28, -80, 28, -96, 5, '#444'); c.fillStyle = 'rgba(90,90,96,0.55)'; for (var q = 0; q < 3; q++) { c.beginPath(); c.arc(28 + Math.sin(t * 3 + q) * 5, -100 - ((t * 22 + q * 10) % 26), 5 + q * 1.6, 0, 6.2832); c.fill(); }
    c.restore();
    if (o.stun) estrelas(c, t, -112, 18);
  };
  A.definirAltura({ cacador: 92, motoqueiro: 76, lenhador: 98, drone: 70, mecanico: 94, trator: 100 });

  // ---------- unidades ----------
  U.curupira = function (c, t, o) {
    var b = o.andando ? Math.sin(t * 12) : 0, atk = o.atk || 0, bob = o.andando ? Math.abs(Math.sin(t * 12)) * -1.5 : 0;
    // pés virados para trás (dedos apontam para a esquerda)
    noodle(c, -4, -20, -4 + b * 5, -5, 7, '#b8764a'); noodle(c, 6, -20, 6 - b * 5, -5, 7, '#b8764a');
    blob(c, -9 + b * 5, -3, 7, 3.8, '#8a5a34', '#5a3820', false); blob(c, 1 - b * 5, -3, 7, 3.8, '#8a5a34', '#5a3820', false);
    c.save(); c.translate(0, bob);
    pill(c, -12, -46, 24, 28, 11, '#5fc062', '#2f8a3a'); c.save(); c.strokeStyle = '#1f5a28'; c.lineWidth = 2; for (var i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-9 + i * 9, -22); c.lineTo(-6 + i * 9, -17); c.stroke(); } c.restore();
    noodle(c, -11, -40, -18, -28 + b * 3, 7, '#d8905a'); noodle(c, 11, -40, 17 + atk * 10, -30 - atk * 10, 7, '#d8905a');
    blob(c, 18 + atk * 10, -30 - atk * 10, 4.5, 4.5, '#e8a470', '#c8804a', false);
    // cabelo de fogo (línguas suaves)
    c.save(); c.translate(0, -66);
    for (var L = 0; L < 3; L++) {
      var cols = [['#e0301e', '#ff7a1e'], ['#ff8a1e', '#ffc23a'], ['#ffd84a', '#fff4b0']][L], hh = [34, 26, 17][L], ww = [19, 14, 8][L], n = 4 - (L > 1 ? 1 : 0);
      c.beginPath(); c.moveTo(-ww, 2);
      for (var k = 0; k < n; k++) { var x0 = -ww + k * (2 * ww / n), x1 = -ww + (k + 1) * (2 * ww / n), sw = Math.sin(t * 8 + k * 1.7 + L) * 3, tip = hh * (k % 2 ? 0.8 : 1) + Math.sin(t * 9 + k) * 2; c.bezierCurveTo(x0 - 2, -tip * 0.4, (x0 + x1) / 2 + sw - 3, -tip * 0.7, (x0 + x1) / 2 + sw, -tip); c.bezierCurveTo((x0 + x1) / 2 + sw + 3, -tip * 0.7, x1 + 2, -tip * 0.4, x1, 2); }
      c.closePath(); c.fillStyle = gr(c, 0, -hh, 0, 2, cols[1], cols[0]); c.fill(); c.lineWidth = L < 2 ? 3 : 0; if (L < 2) c.stroke();
    }
    c.restore();
    rosto(c, 0, -62, 15, { pele: '#f0b684', pele2: '#d8905a', stun: o.stun, boca: 'aberta' });
    c.restore();
    if (o.stun) estrelas(c, t, -98, 12);
  };
  U.queixada = function (c, t, o) {
    var b = o.andando ? Math.sin(t * 14) : 0, atk = o.atk || 0;
    noodle(c, -10, -9, -10 + b * 4, -1, 5, '#5a4638'); noodle(c, -2, -9, -2 - b * 4, -1, 5, '#5a4638'); noodle(c, 8, -9, 8 + b * 4, -1, 5, '#5a4638'); noodle(c, 15, -9, 15 - b * 4, -1, 5, '#5a4638');
    c.save(); c.translate(atk * 3, 0);
    blob(c, -2, -17, 20, 12, '#8a7260', '#5a4638');
    c.save(); c.fillStyle = '#3a2a20'; c.beginPath(); for (var k = 0; k < 6; k++) { c.moveTo(-14 + k * 5, -27); c.lineTo(-12 + k * 5, -33); c.lineTo(-10 + k * 5, -27); } c.fill(); c.restore();
    blob(c, 16, -17, 11, 10, '#9a8270', '#6a5648');
    blob(c, 25, -15, 6, 5, '#f0a8a0', '#d07a78', false); c.fillStyle = C; c.beginPath(); c.arc(24, -15, 1, 0, 6.2832); c.arc(27, -15, 1, 0, 6.2832); c.fill();
    poly2(c, [22, -11, 26, -4, 28, -11], '#fff'); poly2(c, [18, -26, 20, -32, 24, -26], '#6a5648');
    c.beginPath(); c.ellipse(15, -21, 3.2, 4, 0, 0, 6.2832); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 1.6; c.stroke(); c.fillStyle = C; c.beginPath(); c.arc(16, -21, 1.8, 0, 6.2832); c.fill();
    c.restore();
  };
  function poly2(c, p, f) { c.beginPath(); c.moveTo(p[0], p[1]); for (var i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.closePath(); c.fillStyle = f; c.fill(); c.lineWidth = 2; c.stroke(); }
  U.onca = function (c, t, o) {
    var b = o.andando ? Math.sin(t * 12) : 0, atk = o.atk || 0;
    noodle(c, -14, -11, -14 + b * 5, -1, 6, '#f2b83e'); noodle(c, -4, -11, -4 - b * 5, -1, 6, '#f2b83e'); noodle(c, 12, -11, 12 + b * 5, -1, 6, '#f2b83e'); noodle(c, 20, -11, 20 - b * 5, -1, 6, '#f2b83e');
    noodle(c, -24, -20, -36, -26, 5, '#f2b83e', -32, -14 + Math.sin(t * 5) * 5);
    c.save(); c.translate(atk * 4, 0);
    blob(c, -2, -20, 25, 13, '#ffcc4a', '#e8a020');
    c.fillStyle = C; for (var k = 0; k < 7; k++) { c.beginPath(); c.arc(-18 + k * 6, -20 + ((k * 7) % 9) - 4, 2.4, 0, 6.2832); c.fill(); }
    blob(c, 22, -24, 13, 12, '#ffd662', '#eaa826');
    poly2(c, [13, -33, 16, -42, 21, -33], '#eaa826'); poly2(c, [24, -34, 29, -42, 32, -32], '#eaa826');
    c.beginPath(); c.ellipse(26, -26, 3.6, 4.4, 0, 0, 6.2832); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 1.6; c.stroke(); c.fillStyle = C; c.beginPath(); c.arc(27, -26, 2, 0, 6.2832); c.fill();
    blob(c, 31, -20, 4, 3, '#f0a0a0', '#c87070', false); c.beginPath(); c.moveTo(27, -16); c.quadraticCurveTo(30, -13, 33, -16); c.stroke();
    c.save(); c.lineWidth = 1.2; c.beginPath(); c.moveTo(33, -21); c.lineTo(41, -23); c.moveTo(33, -19); c.lineTo(41, -18); c.stroke(); c.restore();
    c.restore();
  };
})();
