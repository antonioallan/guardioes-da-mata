// Arte desenhada por código: inimigos e chefes. Origem = pés; y negativo = para cima.
var Arte = (function () {
  var C = '#2a1810', A = {};
  A.C = C;
  function ini(c) { c.lineWidth = 3; c.strokeStyle = C; c.lineJoin = 'round'; c.lineCap = 'round'; }
  function el(c, x, y, rx, ry, f, rot) {
    c.beginPath(); c.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot || 0, 0, 6.2832); if (f) { c.fillStyle = f; c.fill(); } c.stroke();
    if (f && rx > 5 && ry > 5 && !rot) { c.save(); c.fillStyle = 'rgba(255,255,255,0.22)'; c.beginPath(); c.ellipse(x - rx * 0.28, y - ry * 0.34, rx * 0.5, ry * 0.3, -0.5, 0, 6.2832); c.fill(); c.fillStyle = 'rgba(30,10,0,0.13)'; c.beginPath(); c.ellipse(x + rx * 0.1, y + ry * 0.55, rx * 0.8, ry * 0.32, 0, 0, 6.2832); c.fill(); c.restore(); }
  }
  function rr(c, x, y, w, h, r, f) { r = Math.min(r, w / 2, h / 2); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); if (f) { c.fillStyle = f; c.fill(); } c.stroke();
    if (f && w > 9 && h > 9) { c.save(); c.fillStyle = 'rgba(255,255,255,0.2)'; var q = Math.min(r, 6); c.beginPath(); c.moveTo(x + q, y + 2.5); c.lineTo(x + w - q, y + 2.5); c.lineTo(x + w - q, y + h * 0.3); c.lineTo(x + q, y + h * 0.3); c.closePath(); c.fill(); c.fillStyle = 'rgba(30,10,0,0.12)'; c.fillRect(x + 2, y + h * 0.72, w - 4, h * 0.22); c.restore(); }
  }
  function poly(c, p, f) { c.beginPath(); c.moveTo(p[0], p[1]); for (var i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.closePath(); if (f) { c.fillStyle = f; c.fill(); } c.stroke(); }
  function linha(c, x1, y1, x2, y2, w, cor) { c.save(); c.lineWidth = w || 3; if (cor) c.strokeStyle = cor; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); c.restore(); }
  function olhos(c, x, y, sep, r, stun, olhar) {
    for (var i = -1; i <= 1; i += 2) {
      if (stun) { c.save(); c.lineWidth = 2; c.beginPath(); c.moveTo(x + i * sep - 3, y - 3); c.lineTo(x + i * sep + 3, y + 3); c.moveTo(x + i * sep + 3, y - 3); c.lineTo(x + i * sep - 3, y + 3); c.stroke(); c.restore(); }
      else { c.beginPath(); c.arc(x + i * sep, y, r, 0, 6.2832); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 1.5; c.stroke(); c.lineWidth = 3; c.beginPath(); c.arc(x + i * sep + (olhar || 0), y + 0.5, r * 0.5, 0, 6.2832); c.fillStyle = C; c.fill(); }
    }
  }
  function estrelinhas(c, t, y, r) { for (var i = 0; i < 3; i++) { var a = t * 5 + i * 2.1; c.beginPath(); c.arc(Math.cos(a) * r, y + Math.sin(a) * r * 0.35, 3, 0, 6.2832); c.fillStyle = '#ffe14d'; c.fill(); c.lineWidth = 1.5; c.stroke(); } }
  function sombra(c, rx, ry) { c.save(); c.fillStyle = 'rgba(0,0,0,0.25)'; c.beginPath(); c.ellipse(0, 0, rx, ry, 0, 0, 6.2832); c.fill(); c.restore(); }
  A.helpers = { ini: ini, el: el, rr: rr, poly: poly, linha: linha, olhos: olhos, estrelinhas: estrelinhas, sombra: sombra };

  function perna(c, x, y, ang, len, cor, w) { c.save(); c.translate(x, y); c.rotate(ang); rr(c, -(w || 4), 0, (w || 4) * 2, len, 3, cor); c.restore(); }

  var D = {};
  D.cacador = function (c, t, o) {
    var b = o.andando ? Math.sin(t * 11) : 0, atk = o.atk || 0;
    perna(c, -5, -12, b * 0.6, 12, '#6b4a2a'); perna(c, 5, -12, -b * 0.6, 12, '#6b4a2a');
    // rede
    c.save(); c.translate(14, -22 + Math.abs(b) * -1); c.rotate(-0.5 + atk * 1.2);
    linha(c, 0, 8, 0, -22, 3, '#7a5424'); c.beginPath(); c.ellipse(0, -30, 10, 12, 0, 0, 6.2832); c.fillStyle = 'rgba(255,255,255,0.55)'; c.fill(); c.stroke(); c.restore();
    rr(c, -10, -34, 20, 24, 7, '#c9a24a');
    rr(c, -10, -22, 20, 5, 2, '#7a5a2a');
    el(c, 0, -42, 11, 11, '#f2c08c');
    olhos(c, 0, -42, 4, 2.6, o.stun);
    c.beginPath(); c.moveTo(-5, -36); c.quadraticCurveTo(0, -33, 5, -36); c.stroke();
    el(c, 0, -50, 15, 4.5, '#4f7a3a'); rr(c, -8, -60, 16, 12, 6, '#4f7a3a'); linha(c, -8, -52, 8, -52, 2.5, '#2f4a22');
    if (o.stun) estrelinhas(c, t, -66, 10);
  };
  D.motoqueiro = function (c, t, o) {
    var r = t * 18;
    for (var i = -1; i <= 1; i += 2) { c.save(); c.translate(i * 17, -9); c.beginPath(); c.arc(0, 0, 9, 0, 6.2832); c.fillStyle = '#333'; c.fill(); c.stroke(); c.rotate(r); linha(c, -6, 0, 6, 0, 2, '#bbb'); linha(c, 0, -6, 0, 6, 2, '#bbb'); c.restore(); }
    rr(c, -16, -26, 34, 12, 6, '#d94a3a'); poly(c, [10, -26, 22, -30, 24, -20, 14, -16], '#c23a2c');
    linha(c, 17, -26, 22, -38, 3);
    rr(c, -6, -42, 14, 18, 6, '#3a6fb0');
    el(c, 0, -50, 9, 9, '#f2c08c'); olhos(c, 1, -50, 3.5, 2.2, o.stun);
    c.beginPath(); c.arc(0, -52, 11, Math.PI, 0); c.closePath(); c.fillStyle = '#ffd23a'; c.fill(); c.stroke(); rr(c, 3, -53, 9, 5, 2, 'rgba(60,90,120,0.7)');
    if (o.andando) { c.fillStyle = 'rgba(200,200,200,0.5)'; for (var k = 0; k < 2; k++) { c.beginPath(); c.arc(-24 - k * 8 - (t * 30 % 8), -10 - k * 3, 4 - k, 0, 6.2832); c.fill(); } }
    if (o.stun) estrelinhas(c, t, -66, 10);
  };
  D.lenhador = function (c, t, o) {
    var b = o.andando ? Math.sin(t * 8) : 0, atk = o.atk || 0;
    perna(c, -7, -12, b * 0.5, 13, '#2f4a7a', 5); perna(c, 7, -12, -b * 0.5, 13, '#2f4a7a', 5);
    rr(c, -10, -3, 9, 5, 2, '#4a3020'); rr(c, 1, -3, 9, 5, 2, '#4a3020');
    rr(c, -14, -38, 28, 28, 8, '#c0392b');
    c.save(); c.lineWidth = 2; c.strokeStyle = '#7a1f16'; for (var i = -8; i <= 8; i += 8) { c.beginPath(); c.moveTo(i, -38); c.lineTo(i, -12); c.stroke(); } for (var j = -32; j <= -16; j += 8) { c.beginPath(); c.moveTo(-14, j); c.lineTo(14, j); c.stroke(); } c.restore();
    c.save(); c.translate(16, -30); c.rotate(-1.2 + atk * 2.2 + (o.andando ? 0 : 0)); linha(c, 0, 0, 0, -30, 4, '#7a5424'); poly(c, [-2, -30, 14, -34, 14, -18, -2, -22], '#aab4bd'); c.restore();
    el(c, 0, -48, 12, 12, '#f2c08c'); olhos(c, 0, -49, 4.5, 2.6, o.stun);
    c.beginPath(); c.moveTo(-10, -44); c.quadraticCurveTo(0, -30, 10, -44); c.fillStyle = '#7a4a1e'; c.fill(); c.stroke();
    rr(c, -13, -62, 26, 10, 5, '#ff8a1e'); rr(c, -16, -54, 32, 4, 2, '#e07410');
    if (o.stun) estrelinhas(c, t, -72, 11);
  };
  D.drone = function (c, t, o) {
    var y = -34 + Math.sin(t * 4) * 3;
    c.save(); c.translate(0, y);
    for (var i = -1; i <= 1; i += 2) { linha(c, i * 8, 0, i * 20, -6, 3, '#555'); c.save(); c.translate(i * 20, -8); c.scale(Math.cos(t * 40), 1); el(c, 0, 0, 12, 3, 'rgba(220,230,240,0.85)'); c.restore(); }
    rr(c, -14, -8, 28, 16, 8, o.pifando ? '#777' : '#8fa3b5'); el(c, 0, 1, 6, 6, '#ff4a4a'); el(c, 0, 1, 2.5, 2.5, '#fff');
    linha(c, -8, 8, -8, 13, 3); linha(c, 8, 8, 8, 13, 3);
    if (o.stun) estrelinhas(c, t, -18, 10);
    c.restore();
  };
  D.mecanico = function (c, t, o) {
    var b = o.andando ? Math.sin(t * 9) : 0, atk = o.atk || 0;
    perna(c, -6, -12, b * 0.6, 12, '#2a5aa0'); perna(c, 6, -12, -b * 0.6, 12, '#2a5aa0');
    rr(c, -11, -34, 22, 24, 7, '#2f6fc0'); rr(c, -7, -26, 14, 10, 3, '#2a5aa0');
    c.save(); c.translate(13, -28); c.rotate(-0.6 + atk * 1.5 + Math.sin(t * 6) * (o.curando ? 0.4 : 0)); linha(c, 0, 0, 0, -18, 4, '#7a7a7a'); c.beginPath(); c.arc(0, -20, 6, 0.4, 5.9); c.lineWidth = 4; c.strokeStyle = C; c.stroke(); c.lineWidth = 2; c.strokeStyle = '#c8c8c8'; c.stroke(); c.restore(); c.lineWidth = 3; c.strokeStyle = C;
    el(c, 0, -43, 10.5, 10.5, '#f2c08c'); olhos(c, 0, -43, 4, 2.4, o.stun);
    c.beginPath(); c.arc(0, -47, 12, Math.PI, 0); c.fillStyle = '#ffd23a'; c.fill(); c.stroke(); rr(c, -13, -48, 26, 4, 2, '#e0b000'); el(c, 0, -57, 3, 3, '#fffbe0');
    if (o.curando) { c.fillStyle = '#5be07a'; for (var i = 0; i < 3; i++) { var a = t * 4 + i * 2.1; c.fillRect(-14 + i * 14, -64 - ((t * 25 + i * 9) % 18), 5, 2); c.fillRect(-12.5 + i * 14, -65.5 - ((t * 25 + i * 9) % 18), 2, 5); } }
    if (o.stun) estrelinhas(c, t, -68, 10);
  };
  D.trator = function (c, t, o) {
    var tr = o.andando ? Math.sin(t * 20) * 0.8 : 0;
    rr(c, -34, -16, 66, 14, 6, '#555');
    for (var i = -26; i <= 24; i += 12) el(c, i, -9, 5.5, 5.5, '#777');
    c.save(); c.translate(0, tr); rr(c, -28, -40, 50, 26, 7, '#f2b01e'); rr(c, -6, -64, 28, 26, 6, '#f7c63a'); rr(c, -1, -59, 18, 14, 3, 'rgba(120,200,240,0.85)'); el(c, 8, -52, 3, 3, '#fff'); linha(c, -28, -34, -28, -22, 3); c.restore();
    c.save(); c.translate(-36, tr); poly(c, [-6, -40, 6, -40, 6, -6, -6, -6], '#888'); linha(c, 6, -30, 24, -30, 4, '#555'); c.restore();
    linha(c, 18, -64, 18, -76, 4, '#444'); c.fillStyle = 'rgba(80,80,80,0.55)'; for (var k = 0; k < 3; k++) { c.beginPath(); c.arc(18 + Math.sin(t * 3 + k) * 4, -80 - ((t * 20 + k * 10) % 24), 5 + k, 0, 6.2832); c.fill(); }
    if (o.stun) estrelinhas(c, t, -88, 16);
  };
  // chefes
  D.mapinguari = function (c, t, o) {
    var b = Math.sin(t * 5) * 2, atk = o.atk || 0;
    perna(c, -14, -18, 0, 18, '#8a3b1e', 8); perna(c, 14, -18, 0, 18, '#8a3b1e', 8);
    c.save(); c.translate(0, b);
    for (var s = -1; s <= 1; s += 2) { c.save(); c.translate(s * 30, -62); c.rotate(s * (0.5 - atk * 1.2)); rr(c, -9, 0, 18, 42, 9, '#a14a24'); for (var k = -1; k <= 1; k++) poly(c, [k * 5 - 2, 42, k * 5 + 2, 42, k * 5, 52], '#fff'); c.restore(); }
    el(c, 0, -52, 34, 38, '#a14a24');
    c.save(); c.strokeStyle = '#6a2c14'; c.lineWidth = 2; for (var i = -24; i <= 24; i += 8) { c.beginPath(); c.moveTo(i, -80); c.quadraticCurveTo(i + 4, -70, i, -62); c.stroke(); } c.restore();
    el(c, 0, -46, 16, 12, '#4a1a10'); poly(c, [-10, -50, -6, -42, -2, -50], '#fff'); poly(c, [2, -50, 6, -42, 10, -50], '#fff');
    el(c, 0, -96, 22, 22, '#b3562c');
    el(c, 0, -98, 11, 11, '#fff'); el(c, 0, -98, 5.5, 5.5, o.stun ? '#999' : '#e22'); c.beginPath(); c.arc(0, -98, 2, 0, 6.2832); c.fillStyle = C; c.fill();
    c.beginPath(); c.moveTo(-10, -84); c.quadraticCurveTo(0, -80 + atk * -6, 10, -84); c.stroke();
    poly(c, [-20, -114, -12, -122, -6, -112], '#a14a24'); poly(c, [20, -114, 12, -122, 6, -112], '#a14a24');
    c.restore();
    if (o.stun) estrelinhas(c, t, -128, 20);
  };
  D.minhocao = function (c, t, o) {
    var em = o.mergulho ? 0 : 1;
    el(c, 0, 0, 38, 10, '#4a3320');
    if (!em) { c.save(); c.fillStyle = '#6b4a2e'; for (var i = 0; i < 6; i++) { c.beginPath(); c.arc(Math.cos(t * 8 + i) * 40, -4 - Math.abs(Math.sin(t * 9 + i * 2)) * 14, 4, 0, 6.2832); c.fill(); } c.restore(); return; }
    var sway = Math.sin(t * 3) * 6;
    for (var k = 0; k < 6; k++) { var yy = -14 - k * 17, xx = sway * (k / 5) + (k > 3 ? -(k - 3) * 3 : 0), r = 22 - k * 1.2; el(c, xx, yy, r, 13, k % 2 ? '#c46a6a' : '#d98080'); }
    var hy = -14 - 6 * 17 + 6, hx = sway + -6;
    c.save(); c.translate(hx, hy); c.rotate(-0.15 + Math.sin(t * 2) * 0.1);
    el(c, 0, 0, 24, 20, '#e08a8a'); el(c, 0, 5, 14, 11, '#5a1520');
    for (var q = -1; q <= 1; q += 2) poly(c, [q * 12, 0, q * 8, 11, q * 4, 1], '#fff');
    olhos(c, 0, -10, 10, 4.5, o.stun); c.restore();
    if (o.stun) estrelinhas(c, t, hy - 30, 20);
  };
  D.lobisomem = function (c, t, o) {
    var b = o.andando ? Math.sin(t * 9) : 0, atk = o.atk || 0, f = o.furia;
    perna(c, -9, -22, b * 0.5, 22, '#5a5a6a', 7); perna(c, 9, -22, -b * 0.5, 22, '#5a5a6a', 7);
    rr(c, -20, -66, 40, 48, 14, f ? '#6a4a5a' : '#6a6a7a');
    for (var s = -1; s <= 1; s += 2) { c.save(); c.translate(s * 22, -58); c.rotate(s * (0.4 - atk * 1.3) + (o.andando ? Math.sin(t * 9 + s) * 0.2 : 0)); rr(c, -6, 0, 12, 34, 6, f ? '#6a4a5a' : '#6a6a7a'); for (var k = -1; k <= 1; k++) poly(c, [k * 4 - 1.5, 34, k * 4 + 1.5, 34, k * 4, 42], '#fff'); c.restore(); }
    poly(c, [-12, -66, -6, -76, 0, -66, 6, -76, 12, -66], f ? '#6a4a5a' : '#6a6a7a');
    el(c, 0, -80, 18, 17, f ? '#7a5466' : '#7a7a8c');
    poly(c, [-16, -92, -10, -108, -4, -94], '#7a7a8c'); poly(c, [16, -92, 10, -108, 4, -94], '#7a7a8c');
    el(c, 0, -74, 10, 8, '#9a9aac'); poly(c, [-6, -70, -3, -64, 0, -70], '#fff'); poly(c, [0, -70, 3, -64, 6, -70], '#fff'); el(c, 0, -78, 3, 2.2, '#222');
    olhos(c, 0, -86, 7, 3.3, o.stun); if (f && !o.stun) { c.fillStyle = '#f33'; c.fillRect(-9, -87, 4, 3); c.fillRect(5, -87, 4, 3); }
    if (o.stun) estrelinhas(c, t, -112, 16);
  };
  D.cuca = function (c, t, o) {
    var b = Math.sin(t * 4) * 2, atk = o.atk || 0, falsa = o.falsa;
    c.save(); if (falsa) c.globalAlpha = 0.65 + Math.sin(t * 8) * 0.15;
    c.translate(0, b);
    poly(c, [-26, 0, -18, -66, 18, -66, 26, 0], falsa ? '#7a4a9a' : '#5a2a7a');
    linha(c, -20, -30, 20, -30, 2.5, '#c58aff'); linha(c, -22, -14, 22, -14, 2.5, '#c58aff');
    // cabelo
    c.save(); c.strokeStyle = '#4a2a5a'; c.lineWidth = 4; for (var i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(i * 7, -92); c.quadraticCurveTo(i * 14 + Math.sin(t * 3 + i) * 5, -70, i * 12 + Math.sin(t * 3 + i) * 7, -52); c.stroke(); } c.restore();
    // braços e cajado
    c.save(); c.translate(24, -54); c.rotate(-0.3 + atk * 1.0); linha(c, 0, 8, 0, -52, 4, '#7a5424'); el(c, 0, -58, 9, 9, '#5be0a0'); el(c, 0, -58, 4, 4, '#fff'); c.restore();
    rr(c, -34, -58, 14, 10, 5, '#4a9a5a'); 
    // cabeça de réptil
    el(c, 0, -84, 17, 15, '#58b060');
    c.beginPath(); c.moveTo(-8, -80); c.quadraticCurveTo(0, -66, 22, -76); c.quadraticCurveTo(22, -86, 8, -90); c.closePath(); c.fillStyle = '#6cc470'; c.fill(); c.stroke();
    for (var k = 0; k < 4; k++) poly(c, [4 + k * 4.5, -78 + k * -0.3, 6 + k * 4.5, -73, 8 + k * 4.5, -78], '#fff');
    el(c, 14, -83, 1.6, 1.6, C);
    el(c, -3, -92, 6, 6, '#ffe14d'); el(c, -3, -92, 2, 4, C);
    // chapéu
    poly(c, [-22, -97, 22, -97, 6, -138, -6, -128, -12, -112], falsa ? '#7a4a9a' : '#3a1a52'); linha(c, -20, -99, 20, -99, 4, '#c58aff');
    c.restore();
    if (o.stun) estrelinhas(c, t, -144, 18);
  };
  D.cuca_falsa = function (c, t, o) { o.falsa = true; D.cuca(c, t, o); };

  A.D = D;
  var ALT = { cacador: 62, motoqueiro: 58, lenhador: 62, drone: 50, mecanico: 58, trator: 78, mapinguari: 120, minhocao: 130, lobisomem: 108, cuca: 140, cuca_falsa: 140 };
  A.alturaInimigo = function (tipo) { return ALT[tipo] || 60; };
  A.definirAltura = function (m) { for (var k in m) ALT[k] = m[k]; };
  // o: {face, andando, atk, stun, flash, fuga, curando, furia, mergulho, alpha}
  A.inimigo = function (c, tipo, t, o) {
    c.save(); ini(c);
    if (o.fuga) { c.scale(o.face, 1); c.translate(0, -Math.abs(Math.sin(t * 16)) * 5); }
    else c.scale(o.face, 1);
    if (o.flash > 0 && ((o.flash * 40) | 0) % 2) c.globalAlpha = 0.7;
    D[tipo](c, t, o);
    c.restore();
  };
  A.sombraDe = function (c, tipo) { var big = { trator: 38, mapinguari: 38, minhocao: 40, lobisomem: 30, cuca: 28, cuca_falsa: 26 }; sombra(c, big[tipo] || 16, (big[tipo] || 16) * 0.38); };
  return A;
})();
