// Arte: torres, unidades, herói, ícones e elementos de cenário.
(function () {
  var H = Arte.helpers, ini = H.ini, el = H.el, rr = H.rr, poly = H.poly, linha = H.linha, olhos = H.olhos, C = Arte.C;
  var T = {};

  function base(c, nivel) {
    el(c, 0, 4, 32 + nivel * 1.5, 15, '#8d8a85'); el(c, 0, 0, 28 + nivel * 1.5, 12, '#a9a6a0');
    c.save(); c.lineWidth = 1.5; for (var i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(i * 10, -10); c.lineTo(i * 10 + 3, 10); c.stroke(); } c.restore();
  }
  T.saci = function (c, nivel, esp, t, o) {
    base(c, nivel);
    var h = 26 + nivel * 9, w = 14 + nivel * 2, atk = o.atk || 0;
    // redemoinho
    c.save(); c.lineWidth = 2; c.strokeStyle = esp === 0 ? 'rgba(200,240,255,0.95)' : 'rgba(255,255,255,0.7)';
    var voltas = esp === 0 ? 5 : 3;
    for (var k = 0; k < voltas; k++) { var yy = -4 - k * (esp === 0 ? 11 : 8), rw = (esp === 0 ? 34 : 24) - k * 3; c.beginPath(); c.ellipse(0, yy, rw, rw * 0.28, t * 3 + k, 0, 4.7); c.stroke(); }
    c.restore();
    rr(c, -w / 2, -h, w, h - 2, 4, '#9a6a3a'); linha(c, -w / 4, -h + 4, -w / 4, -6, 1.5, '#6a4222');
    if (nivel >= 2) { linha(c, w / 2, -h + 4, w / 2 + 12, -h - 6, 3, '#7a5424'); poly(c, [w / 2 + 12, -h - 6, w / 2 + 28, -h - 2, w / 2 + 12, -h + 6], '#e23b2e'); }
    var py = -h;
    rr(c, -22 - nivel, py - 4, 44 + nivel * 2, 9, 4, '#b98448');
    if (nivel >= 3) { poly(c, [-26, py - 30, 0, py - 52, 26, py - 30], '#3f9a4a'); linha(c, -22, py - 30, 22, py - 30, 3, '#2a6a32'); linha(c, -20, py - 4, -20, py - 30, 3, '#7a5424'); linha(c, 20, py - 4, 20, py - 30, 3, '#7a5424'); }
    // Saci
    c.save(); c.translate(0, py - 4);
    rr(c, -3, -10, 6, 12, 3, '#9a5a30'); rr(c, -6, -2, 12, 4, 2, '#4a3020');
    rr(c, -10, -26, 20, 18, 7, esp === 1 ? '#7a3aa0' : '#5a9ad0');
    el(c, 0, -34, 11, 11, '#a8643a'); olhos(c, 0, -34, 4, 2.4, false, o.atk ? 1 : 0);
    c.beginPath(); c.moveTo(-3, -29); c.quadraticCurveTo(0, -26, 3, -29); c.stroke();
    var cor = esp === 1 ? '#8a3ac0' : '#e23b2e';
    c.beginPath(); c.moveTo(-11, -38); c.quadraticCurveTo(-4, -50, 8, -44); c.quadraticCurveTo(22, -40, 18, -26 + Math.sin(t * 5) * 3); c.quadraticCurveTo(10, -38, 11, -38); c.closePath(); c.fillStyle = cor; c.fill(); c.stroke();
    if (esp === 1) { el(c, 20, -22, 4, 4, '#ffd23a'); }
    // estilingue
    c.save(); c.translate(12, -20); c.rotate(-0.5); linha(c, 0, 8, 0, -6, 3, '#7a5424'); linha(c, 0, -6, -4, -12, 3, '#7a5424'); linha(c, 0, -6, 4, -12, 3, '#7a5424'); linha(c, -4, -12, 4, -12 + atk * 8, 1.5, '#222'); c.restore();
    c.restore();
    if (esp === 1) { el(c, -28, py + 2, 9, 7, '#c9a24a'); linha(c, -32, py - 3, -24, py - 3, 2); el(c, -28, py - 6, 3, 3, '#ffd23a'); }
  };
  T.iara = function (c, nivel, esp, t, o) {
    el(c, 0, 4, 36, 17, '#8d8a85'); el(c, 0, 2, 31, 13, '#3aa0d0');
    c.save(); c.lineWidth = 1.5; c.strokeStyle = 'rgba(255,255,255,0.8)'; for (var k = 0; k < 2; k++) { var r = ((t * 14 + k * 14) % 28) + 4; c.beginPath(); c.ellipse(0, 2, r, r * 0.4, 0, 0, 6.2832); c.stroke(); } c.restore();
    for (var i = 0; i < nivel + 1; i++) { var a = i / (nivel + 1) * 6.2832 + 0.4; var px = Math.cos(a) * 29, py = Math.sin(a) * 11; poly(c, [px - 4, py + 2, px, py - 14 - nivel * 2, px + 4, py + 2], esp === 1 ? '#6ad0e8' : '#9ae0f0'); }
    var sw = Math.sin(t * 2) * 2;
    c.save(); c.translate(sw, 0);
    c.beginPath(); c.moveTo(-9, 0); c.quadraticCurveTo(-18, -14, -6, -26); c.quadraticCurveTo(0, -30, 6, -26); c.quadraticCurveTo(18, -14, 9, 0); c.closePath(); c.fillStyle = '#2f9a8a'; c.fill(); c.stroke();
    // cauda
    c.beginPath(); c.moveTo(8, -2); c.quadraticCurveTo(34, -8, 30, -28 + Math.sin(t * 4) * 3); c.quadraticCurveTo(26, -14, 12, -10); c.closePath(); c.fillStyle = '#4ac0b0'; c.fill(); c.stroke();
    rr(c, -8, -38, 16, 14, 5, '#e8b88a'); 
    c.beginPath(); c.moveTo(-14, -52); c.quadraticCurveTo(-20, -30, -12, -10); c.lineTo(-8, -14); c.quadraticCurveTo(-12, -32, -6, -48); c.closePath(); c.fillStyle = '#1f3f7a'; c.fill(); c.stroke();
    c.beginPath(); c.moveTo(14, -52); c.quadraticCurveTo(20, -30, 12, -10); c.lineTo(8, -14); c.quadraticCurveTo(12, -32, 6, -48); c.closePath(); c.fillStyle = '#1f3f7a'; c.fill(); c.stroke();
    el(c, 0, -46, 11, 11, '#f0c49a'); olhos(c, 0, -46, 4, 2.4);
    c.beginPath(); c.arc(0, -42, 3, 0.2, 2.9); c.stroke();
    c.beginPath(); c.arc(0, -52, 12, 3.5, 6.0); c.fillStyle = '#1f3f7a'; c.fill(); c.stroke();
    el(c, 0, -57, 4, 4, '#ff7aa8'); if (nivel >= 2) el(c, 7, -55, 3, 3, '#ffe14d'); if (nivel >= 3) el(c, -7, -55, 3, 3, '#7affd0');
    c.restore();
    if ((o.atk || 0) > 0) { c.save(); c.globalAlpha = o.atk; el(c, 0, -62, 8 + (1 - o.atk) * 14, 8 + (1 - o.atk) * 14, 'rgba(160,230,255,0.4)'); c.restore(); }
    if (esp === 0) { c.save(); c.fillStyle = '#fff'; c.lineWidth = 2; for (var n = 0; n < 3; n++) { var ny = -70 - ((t * 20 + n * 14) % 30), nx = -20 + n * 20 + Math.sin(t * 3 + n) * 4; c.beginPath(); c.ellipse(nx, ny, 4, 3, -0.4, 0, 6.2832); c.fill(); c.stroke(); linha(c, nx + 3, ny, nx + 3, ny - 10, 2); } c.restore(); }
    if (esp === 1) { c.save(); c.strokeStyle = 'rgba(120,220,255,0.9)'; c.lineWidth = 3; for (var m = 0; m < 3; m++) { c.beginPath(); c.arc(0, -30, 30 + m * 5, t * 2 + m * 2, t * 2 + m * 2 + 1.6); c.stroke(); } c.restore(); }
  };
  T.boitata = function (c, nivel, esp, t, o) {
    base(c, nivel);
    var n = nivel + 1, fogo = esp === 0 ? 1.5 : 1;
    if (esp === 0) { c.save(); for (var f = 0; f < 6; f++) { var fa = f / 6 * 6.2832 + t, fx = Math.cos(fa) * 30, fy = Math.sin(fa) * 11; chama(c, fx, fy + 2, 10 + Math.sin(t * 9 + f) * 3, t + f); } c.restore(); }
    for (var i = n; i >= 0; i--) {
      var a = i * 0.9 + Math.sin(t * 2) * 0.12, r = 17 - i * 1.4 + (esp === 1 ? -2 : 0), x = Math.cos(a * 1.6) * (16 - i * 1.3), y = -6 - i * 9;
      el(c, x, y, r, r * 0.65, i % 2 ? '#ff7a1e' : '#ffb02e');
      c.save(); c.lineWidth = 1.5; c.beginPath(); c.moveTo(x - r * 0.6, y - 2); c.lineTo(x + r * 0.6, y - 2); c.stroke(); c.restore();
    }
    var hy = -10 - n * 9, hx = Math.cos((n * 0.9) * 1.6) * (16 - n * 1.3);
    c.save(); c.translate(hx, hy - 6);
    el(c, 0, 0, 15, 12, '#ff5a1e');
    c.beginPath(); c.moveTo(-6, 2); c.quadraticCurveTo(0, 12 + (o.atk || 0) * 5, 6, 2); c.fillStyle = '#7a1008'; c.fill(); c.stroke();
    if (esp === 1) { el(c, 0, -2, 9, 9, '#fff'); el(c, 0, -2, 5, 5, '#e22'); el(c, 0, -2, 2, 2, C); }
    else olhos(c, 0, -3, 5, 3.2);
    poly(c, [-9, -9, -6, -18, -2, -10], '#ffd23a'); poly(c, [9, -9, 6, -18, 2, -10], '#ffd23a');
    chama(c, 0, -10, 12 * fogo, t); c.restore();
    c.save(); c.globalAlpha = 0.5; c.fillStyle = '#ffd23a'; for (var s = 0; s < 4; s++) { c.beginPath(); c.arc(Math.sin(t * 2 + s * 1.7) * 18, -20 - ((t * 24 + s * 18) % 60), 2, 0, 6.2832); c.fill(); } c.restore();
  };
  function chama(c, x, y, h, t) {
    c.save(); c.translate(x, y);
    c.beginPath(); c.moveTo(-h * 0.45, 0); c.quadraticCurveTo(-h * 0.5, -h * 0.6, Math.sin(t * 9) * 3, -h); c.quadraticCurveTo(h * 0.5, -h * 0.6, h * 0.45, 0); c.closePath(); c.fillStyle = '#ff7a1e'; c.fill(); c.lineWidth = 2; c.stroke();
    c.beginPath(); c.moveTo(-h * 0.22, 0); c.quadraticCurveTo(-h * 0.25, -h * 0.35, Math.sin(t * 9) * 2, -h * 0.6); c.quadraticCurveTo(h * 0.25, -h * 0.35, h * 0.22, 0); c.closePath(); c.fillStyle = '#ffe14d'; c.fill();
    c.restore();
  }
  T.caipora = function (c, nivel, esp, t, o) {
    base(c, nivel);
    for (var i = -1; i <= 1; i += 2) linha(c, i * 24, 0, i * 20, -34 - nivel * 4, 5, '#7a5424');
    var hh = 34 + nivel * 4;
    poly(c, [-32, -hh + 2, 0, -hh - 26 - nivel * 3, 32, -hh + 2], '#c9a24a'); c.save(); c.lineWidth = 1.5; for (var k = -2; k <= 2; k++) { c.beginPath(); c.moveTo(k * 9, -hh + 2); c.lineTo(k * 3, -hh - 20); c.stroke(); } c.restore();
    for (var f = 0; f < nivel + 1; f++) { var fx = -14 + f * (28 / (nivel + 1)); poly(c, [fx - 3, -hh - 18, fx, -hh - 34 - f % 2 * 4, fx + 3, -hh - 18], ['#e23b2e', '#2fa84f', '#ffd23a', '#2a8ad0'][f % 4]); }
    // Caipora
    var b = Math.sin(t * 3) * 1.5, atk = o.atk || 0;
    c.save(); c.translate(0, b);
    rr(c, -9, -hh + 4, 18, 22, 7, '#b5612f'); for (var s = -1; s <= 1; s++) linha(c, s * 6 - 1, -hh + 8, s * 6 + 1, -hh + 18, 2, '#fff');
    el(c, 0, -hh - 4, 11, 11, '#b5612f'); olhos(c, 0, -hh - 4, 4, 2.4);
    c.beginPath(); c.arc(0, -hh - 1, 4, 0.2, 2.9); c.stroke();
    // cabelo ruivo
    c.save(); c.fillStyle = '#e8501e'; c.beginPath(); c.moveTo(-12, -hh - 6); for (var h = 0; h < 6; h++) c.lineTo(-12 + h * 4.8 + 2.4, -hh - 20 - (h % 2) * 7 - Math.sin(t * 6 + h) * 2); c.lineTo(12, -hh - 6); c.closePath(); c.fill(); c.stroke(); c.restore();
    rr(c, -11, -hh - 12, 22, 4, 2, '#2fa84f'); poly(c, [8, -hh - 12, 14, -hh - 24, 12, -hh - 10], '#ffd23a');
    c.restore();
    if (esp === 0) { for (var m = 0; m < 3; m++) { var mx = -30 + m * 30; poly(c, [mx - 5, 6, mx, -8, mx + 5, 6], '#7a5a44'); linha(c, mx - 3, -5, mx - 7, -9, 2, '#fff'); linha(c, mx + 3, -5, mx + 7, -9, 2, '#fff'); } }
    if (esp === 1) { c.save(); c.fillStyle = '#e8b030'; rr(c, 14, -4, 24, 16, 5, '#e8b030'); c.fillStyle = C; for (var p = 0; p < 4; p++) { c.beginPath(); c.arc(20 + (p % 2) * 10, 1 + Math.floor(p / 2) * 7, 2, 0, 6.2832); c.fill(); } c.restore(); }
    if (nivel >= 3) { el(c, -34, -6, 5, 5, '#fff'); }
  };
  Arte.T = T;
  var ORD = { saci: 'Saci', iara: 'Iara', boitata: 'Boitatá', caipora: 'Caipora' };
  // o: {atk, sapo, silenc}
  Arte.torre = function (c, tipo, nivel, esp, t, o) {
    c.save(); ini(c);
    H.sombra(c, 38, 15);
    T[tipo](c, nivel, esp === null || esp === undefined ? -1 : esp, t, o || {});
    c.restore();
    if (o && o.sapo) Arte.sapo(c, t);
  };
  Arte.sapo = function (c, t) {
    c.save(); ini(c); c.translate(0, -26);
    el(c, 0, 0, 30, 24, 'rgba(60,150,50,0.97)'); el(c, -16, -22, 10, 10, '#5cc04a'); el(c, 16, -22, 10, 10, '#5cc04a');
    el(c, -16, -23, 4, 5, '#fff'); el(c, 16, -23, 4, 5, '#fff'); el(c, -16, -22, 1.8, 3, C); el(c, 16, -22, 1.8, 3, C);
    c.beginPath(); c.arc(0, -4, 17, 0.15, 3.0); c.lineWidth = 3; c.stroke();
    el(c, -14, 8, 10, 6, '#4aa83c'); el(c, 14, 8, 10, 6, '#4aa83c'); el(c, -9, 0, 3, 3, '#3a8a2e'); el(c, 11, -4, 3.5, 3.5, '#3a8a2e');
    c.restore();
  };

  // ---------- unidades ----------
  var U = {};
  U.queixada = function (c, t, o) {
    var b = o.andando ? Math.sin(t * 14) : 0;
    for (var i = -1; i <= 1; i += 2) { perna(c, i * 9 - 2, -7, b * i * 0.7, 8, '#4a3a30'); perna(c, i * 9 + 8, -7, -b * i * 0.7, 8, '#4a3a30'); }
    el(c, 0, -14, 17, 10, '#6a5648'); c.save(); c.lineWidth = 1.5; for (var k = -2; k <= 2; k++) { c.beginPath(); c.moveTo(k * 5, -22); c.lineTo(k * 5 + 1, -18); c.stroke(); } c.restore();
    el(c, 15, -13, 8, 7, '#7a6658'); el(c, 21, -12, 4, 3.5, '#d49a8a'); poly(c, [17, -9, 20, -4, 21, -9], '#fff'); el(c, 14, -16, 1.8, 1.8, C); poly(c, [10, -21, 12, -27, 15, -21], '#6a5648');
    if (o.atk) { c.save(); c.globalAlpha = o.atk; linha(c, 24, -16, 32, -20, 2, '#fff'); c.restore(); }
  };
  function perna(c, x, y, ang, len, cor) { c.save(); c.translate(x, y); c.rotate(ang); rr(c, -2.5, 0, 5, len, 2, cor); c.restore(); }
  U.onca = function (c, t, o) {
    var b = o.andando ? Math.sin(t * 12) : 0;
    for (var i = -1; i <= 1; i += 2) { perna(c, i * 12 - 3, -9, b * i * 0.7, 10, '#e8a82e'); perna(c, i * 12 + 9, -9, -b * i * 0.7, 10, '#e8a82e'); }
    el(c, 0, -17, 22, 11, '#f0b43a'); c.fillStyle = C; for (var k = 0; k < 6; k++) { c.beginPath(); c.arc(-12 + k * 5, -17 + ((k * 7) % 5) - 2, 2.2, 0, 6.2832); c.fill(); }
    c.beginPath(); c.moveTo(-20, -20); c.quadraticCurveTo(-34, -30, -30, -14 + Math.sin(t * 5) * 4); c.lineWidth = 4; c.stroke(); c.lineWidth = 3;
    el(c, 20, -20, 10, 9, '#f0b43a'); poly(c, [14, -27, 16, -33, 20, -27], '#f0b43a'); poly(c, [22, -27, 25, -33, 27, -26], '#f0b43a');
    el(c, 27, -17, 4, 3, '#fff'); el(c, 28, -18, 1.8, 1.4, C); el(c, 20, -22, 1.8, 1.8, C);
    if (o.atk) { c.save(); c.globalAlpha = o.atk; linha(c, 30, -16, 38, -20, 3, '#fff'); c.restore(); }
  };
  U.curupira = function (c, t, o) {
    var b = o.andando ? Math.sin(t * 12) : 0, atk = o.atk || 0;
    // pés virados para trás
    for (var i = -1; i <= 1; i += 2) { perna(c, i * 5, -12, b * i * 0.6, 10, '#6a8a3a'); el(c, i * 5 - 5, -2 + (b * i > 0 ? -1 : 0), 6, 3.5, '#6a4a2a'); }
    rr(c, -9, -32, 18, 22, 7, '#4aa04a'); linha(c, -6, -22, 6, -22, 2, '#2a6a2a');
    c.save(); c.translate(11, -28); c.rotate(-0.3 - atk * 1.2); rr(c, -3, 0, 6, 16, 3, '#d8a070'); c.restore();
    el(c, 0, -42, 11, 11, '#d8a070'); olhos(c, 0, -42, 4, 2.5, o.stun); c.beginPath(); c.arc(0, -39, 3.5, 0.2, 2.9); c.stroke();
    // cabelo de fogo
    c.save(); c.beginPath(); c.moveTo(-12, -44);
    for (var k = 0; k < 7; k++) c.lineTo(-12 + k * 4 + 2, -54 - (k % 2 ? 6 : 14) - Math.sin(t * 9 + k) * 4);
    c.lineTo(12, -44); c.closePath(); c.fillStyle = '#ff6a1e'; c.fill(); c.stroke();
    c.beginPath(); c.moveTo(-6, -46); for (var q = 0; q < 4; q++) c.lineTo(-6 + q * 4 + 2, -52 - (q % 2 ? 4 : 10) - Math.sin(t * 11 + q) * 3); c.lineTo(6, -46); c.closePath(); c.fillStyle = '#ffd23a'; c.fill(); c.restore();
    if (o.stun) H.estrelinhas(c, t, -70, 10);
  };
  U.lobisomem = function (c, t, o) {
    c.save(); c.scale(0.55, 0.55); c.filter = 'none'; Arte.inimigo(c, 'lobisomem', t, { face: 1, andando: o.andando, atk: o.atk, furia: true }); c.restore();
    c.save(); c.globalAlpha = 0.35; el(c, 0, -30, 26, 36, '#7ad0ff'); c.restore();
  };
  Arte.U = U;
  // o: {face, andando, atk, stun, flash, morto}
  Arte.unidade = function (c, tipo, t, o) {
    c.save(); ini(c); H.sombra(c, tipo === 'onca' ? 22 : 14, 5);
    c.scale(o.face || 1, 1);
    if (o.flash > 0 && ((o.flash * 40) | 0) % 2) c.globalAlpha = 0.7;
    U[tipo](c, t, o);
    c.restore();
  };

  // ---------- ícones ----------
  Arte.icone = function (c, nome, w) {
    c.save(); ini(c); c.translate(w / 2, w / 2); c.scale(w / 64, w / 64); c.lineWidth = 3.5;
    switch (nome) {
      case 'pegadas': for (var i = 0; i < 3; i++) { c.save(); c.translate(-14 + i * 14, 12 - i * 14); c.rotate(0.4 - i * 0.1 + 3.14); el(c, 0, 0, 6, 9, '#8a5a30'); for (var k = -1; k <= 1; k++) el(c, k * 4, -12, 2.2, 2.8, '#8a5a30'); c.restore(); } break;
      case 'mula': c.translate(0, 6); el(c, 0, 4, 20, 12, '#8a7a6a'); linha(c, -10, 12, -12, 24, 4, '#6a5a4a'); linha(c, 10, 12, 12, 24, 4, '#6a5a4a'); poly(c, [14, -4, 26, -18, 28, -4], '#8a7a6a'); c.save(); c.translate(26, -20); for (var f = 0; f < 3; f++) poly(c, [-6 + f * 6, 0, -3 + f * 6, -12 - f % 2 * 5, 0 + f * 6, 0], ['#e22', '#ff7a1e', '#ffd23a'][f]); c.restore(); break;
      case 'mapinguari': el(c, 0, 2, 22, 24, '#a14a24'); el(c, 0, -4, 9, 9, '#fff'); el(c, 0, -4, 4.5, 4.5, '#e22'); c.beginPath(); c.arc(0, 12, 8, 0.2, 2.9); c.stroke(); break;
      case 'minhocao': for (var s = 0; s < 4; s++) el(c, Math.sin(s) * 4, 20 - s * 14, 14 - s, 8, s % 2 ? '#c46a6a' : '#d98080'); el(c, 0, -28, 12, 10, '#e08a8a'); el(c, 0, -26, 6, 5, '#5a1520'); break;
      case 'lobisomem': el(c, 0, 4, 20, 20, '#6a6a7a'); poly(c, [-18, -10, -12, -28, -5, -12], '#6a6a7a'); poly(c, [18, -10, 12, -28, 5, -12], '#6a6a7a'); el(c, 0, 12, 9, 7, '#9a9aac'); el(c, -7, 0, 3, 3, '#ff0'); el(c, 7, 0, 3, 3, '#ff0'); break;
      case 'curupira': c.translate(0, 18); c.scale(1.5, 1.5); U.curupira(c, 0, {}); break;
      case 'pausa': rr(c, -14, -16, 10, 32, 3, '#fff'); rr(c, 4, -16, 10, 32, 3, '#fff'); break;
      case 'jogar': poly(c, [-10, -16, 16, 0, -10, 16], '#fff'); break;
      case 'onda': poly(c, [-14, -18, 16, -2, -14, 14], '#fff'); linha(c, -14, -20, -14, 22, 5, '#fff'); break;
      case 'menu': for (var m = -1; m <= 1; m++) rr(c, -16, m * 11 - 3, 32, 6, 3, '#fff'); break;
    }
    c.restore();
  };
  Arte.moeda = function (c, x, y, r) { c.save(); ini(c); c.lineWidth = Math.max(1, r / 4); c.beginPath(); c.arc(x, y, r, 0, 6.2832); c.fillStyle = '#ffd23a'; c.fill(); c.stroke(); c.beginPath(); c.arc(x, y, r * 0.6, 0, 6.2832); c.strokeStyle = '#c9961a'; c.stroke(); c.restore(); };
  Arte.coracao = function (c, x, y, r) { c.save(); ini(c); c.lineWidth = Math.max(1, r / 4); c.beginPath(); c.moveTo(x, y + r); c.bezierCurveTo(x - r * 1.6, y - r * 0.2, x - r * 0.7, y - r * 1.3, x, y - r * 0.4); c.bezierCurveTo(x + r * 0.7, y - r * 1.3, x + r * 1.6, y - r * 0.2, x, y + r); c.fillStyle = '#ee3a4a'; c.fill(); c.stroke(); c.restore(); };
  Arte.estrela = function (c, x, y, r, cheia) { c.save(); ini(c); c.lineWidth = Math.max(1, r / 5); c.beginPath(); for (var i = 0; i < 10; i++) { var a = -1.5708 + i * 0.6283, rr2 = i % 2 ? r * 0.45 : r; c.lineTo(x + Math.cos(a) * rr2, y + Math.sin(a) * rr2); } c.closePath(); c.fillStyle = cheia ? '#ffd23a' : '#6a5a50'; c.fill(); c.stroke(); c.restore(); };
  // item largado por inimigo derrotado
  Arte.item = function (c, tipo, t) {
    c.save(); ini(c);
    if (tipo === 'cacador') { el(c, 0, -3, 12, 4, '#4f7a3a'); rr(c, -7, -12, 14, 9, 5, '#4f7a3a'); }
    else if (tipo === 'lenhador') { linha(c, -8, -2, 8, -8, 4, '#7a5424'); poly(c, [4, -14, 14, -10, 10, -2, 4, -6], '#aab4bd'); }
    else if (tipo === 'motoqueiro') { c.beginPath(); c.arc(0, -6, 9, Math.PI, 0); c.fillStyle = '#ffd23a'; c.fill(); c.stroke(); }
    else if (tipo === 'mecanico') { c.beginPath(); c.arc(0, -5, 8, 0.4, 5.9); c.lineWidth = 5; c.stroke(); c.lineWidth = 2.5; c.strokeStyle = '#ccc'; c.stroke(); }
    else { el(c, 0, -4, 7, 5, '#999'); linha(c, -3, -8, 3, -2, 2); }
    c.restore();
  };

  // ---------- cenário ----------
  var DEC = {};
  DEC.arvore = function (c, v) { H.sombra(c, 22, 8); rr(c, -6, -30, 12, 32, 4, '#7a5030'); el(c, 0, -52, 26, 24, v ? '#2f8a3a' : '#3a9a44'); el(c, -14, -42, 16, 15, '#3a9a44'); el(c, 14, -44, 16, 15, '#2f8a3a'); };
  DEC.palmeira = function (c) { H.sombra(c, 16, 6); c.beginPath(); c.moveTo(-3, 0); c.quadraticCurveTo(5, -30, 0, -58); c.lineWidth = 7; c.stroke(); c.lineWidth = 3; c.strokeStyle = '#8a5a30'; c.lineWidth = 4; c.stroke(); c.strokeStyle = C; c.lineWidth = 3; for (var i = 0; i < 6; i++) { var a = -2.9 + i * 0.52; c.beginPath(); c.moveTo(0, -58); c.quadraticCurveTo(Math.cos(a) * 16, -58 + Math.sin(a) * 16 - 10, Math.cos(a) * 30, -58 + Math.sin(a) * 22 + 8); c.lineWidth = 6; c.stroke(); c.lineWidth = 3.5; c.strokeStyle = '#3aaa4a'; c.stroke(); c.strokeStyle = C; c.lineWidth = 3; } };
  DEC.arbusto = function (c, v) { el(c, 0, -8, 16, 11, v ? '#4aa84a' : '#3a9a3a'); el(c, -10, -5, 10, 8, '#3a9a3a'); el(c, 10, -5, 10, 8, '#4aa84a'); };
  DEC.pedra = function (c) { H.sombra(c, 16, 5); poly(c, [-16, 0, -12, -16, 0, -22, 12, -14, 16, 0], '#9a9890'); linha(c, -4, -18, -2, -8, 2, '#7a7870'); };
  DEC.mandacaru = function (c) { H.sombra(c, 12, 4); rr(c, -6, -46, 12, 46, 6, '#4a9a4a'); rr(c, -22, -34, 10, 22, 5, '#4a9a4a'); rr(c, -22, -16, 24, 8, 4, '#4a9a4a'); rr(c, 12, -40, 10, 20, 5, '#4a9a4a'); rr(c, -2, -26, 22, 8, 4, '#4a9a4a'); c.save(); c.lineWidth = 1.3; for (var i = 0; i < 4; i++) { c.beginPath(); c.moveTo(0, -42 + i * 9); c.lineTo(0, -38 + i * 9); c.stroke(); } c.restore(); el(c, 0, -48, 3, 3, '#ff7aa8'); };
  DEC.seco = function (c) { c.lineWidth = 3; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -22); c.moveTo(0, -12); c.lineTo(-10, -22); c.moveTo(0, -16); c.lineTo(9, -26); c.stroke(); };
  DEC.araucaria = function (c) { H.sombra(c, 18, 6); rr(c, -4, -40, 8, 40, 3, '#6a4a30'); for (var i = 0; i < 4; i++) { var y = -30 - i * 14, w = 28 - i * 4; poly(c, [-w, y + 10, 0, y, w, y + 10, 0, y + 4], '#2a7a4a'); } };
  DEC.pinheiro = function (c) { H.sombra(c, 16, 5); rr(c, -3, -10, 6, 10, 2, '#6a4a30'); poly(c, [-18, -8, 0, -38, 18, -8], '#2f8a5a'); poly(c, [-14, -26, 0, -54, 14, -26], '#3a9a64'); };
  DEC.tuiuiu = function (c, t) { H.sombra(c, 10, 4); linha(c, -3, 0, -3, -22, 3); linha(c, 3, 0, 3, -22, 3); el(c, 0, -30, 11, 9, '#f4f4f4'); c.beginPath(); c.moveTo(6, -36); c.quadraticCurveTo(10, -50 + Math.sin(t) * 2, 8, -60); c.lineWidth = 6; c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = 3; c.stroke(); c.strokeStyle = C; c.lineWidth = 3; el(c, 9, -62, 5, 5, '#222'); poly(c, [12, -64, 24, -60, 12, -58], '#333'); rr(c, 4, -58, 8, 6, 3, '#e23b2e'); };
  DEC.junco = function (c) { c.lineWidth = 2.5; for (var i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(i * 4, 0); c.quadraticCurveTo(i * 6, -14, i * 9, -24 + Math.abs(i) * 2); c.stroke(); } };
  DEC.cerca = function (c) { rr(c, -4, -24, 8, 24, 2, '#8a6a40'); rr(c, -16, -20, 32, 5, 2, '#a07a4a'); };
  Arte.decor = function (c, tipo, v, t) { c.save(); ini(c); DEC[tipo](c, v, t || 0); c.restore(); };
  Arte.ave = function (c, cor, t) { c.save(); ini(c); c.lineWidth = 2; var f = Math.sin(t * 14) * 10; c.fillStyle = cor; c.beginPath(); c.moveTo(-14, f); c.quadraticCurveTo(-6, -4, 0, 0); c.quadraticCurveTo(6, -4, 14, f); c.quadraticCurveTo(6, 4, 0, 4); c.quadraticCurveTo(-6, 4, -14, f); c.fill(); c.stroke(); el(c, 0, 1, 5, 4, cor); poly(c, [3, 0, 9, 2, 3, 3], '#ffd23a'); c.restore(); };
})();
