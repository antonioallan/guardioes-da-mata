// Arte v2: torres e chefes.
(function () {
  var A = Arte, H = A.h3, C = A.C, D = A.D, T = A.T, U = A.U, gr = H.gr, noodle = H.noodle, blob = H.blob, pill = H.pill, rosto = H.rosto;
  function poly(c, p, a, b) { c.beginPath(); c.moveTo(p[0], p[1]); for (var i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.closePath(); c.fillStyle = b ? gr(c, 0, Math.min(p[1], p[3]), 0, Math.max(p[1], p[3]) + 10, a, b) : a; c.fill(); c.lineWidth = 3; c.strokeStyle = C; c.stroke(); }
  function estrelas(c, t, y, r) { A.helpers.estrelinhas(c, t, y, r); }
  function base(c, n) {
    blob(c, 0, 6, 35 + n * 1.5, 16, '#7a766e', '#55524c', false);
    blob(c, 0, 0, 31 + n * 1.5, 13.5, '#d2cfc6', '#a29e94', false);
    c.save(); c.lineWidth = 1.6; c.strokeStyle = 'rgba(40,30,20,0.45)'; for (var i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(i * 9, -12); c.lineTo(i * 10 + 3, 12); c.stroke(); } c.beginPath(); c.ellipse(0, 0, 18, 7.5, 0, 0, 6.2832); c.stroke(); c.restore();
  }
  function cabeloFogo(c, t, w, h, fase) {
    c.beginPath(); c.moveTo(-w, 2);
    var n = 4; for (var k = 0; k < n; k++) { var x0 = -w + k * (2 * w / n), x1 = -w + (k + 1) * (2 * w / n), sw = Math.sin(t * 8 + k * 1.7 + fase) * 3, tip = h * (k % 2 ? 0.78 : 1); c.bezierCurveTo(x0 - 2, -tip * 0.4, (x0 + x1) / 2 + sw - 3, -tip * 0.7, (x0 + x1) / 2 + sw, -tip); c.bezierCurveTo((x0 + x1) / 2 + sw + 3, -tip * 0.7, x1 + 2, -tip * 0.4, x1, 2); }
    c.closePath();
  }
  function chama(c, x, y, h, t, f) {
    c.save(); c.translate(x, y);
    var cols = [['#e0301e', '#ff8a1e', 1], ['#ffc23a', '#fff1a0', 0.55]];
    cols.forEach(function (k, i) { c.beginPath(); var w = h * 0.42 * k[2], hh = h * (i ? 0.62 : 1), sw = Math.sin(t * 9 + f) * 3 * k[2]; c.moveTo(-w, 0); c.bezierCurveTo(-w * 1.1, -hh * 0.45, sw - w * 0.4, -hh * 0.7, sw, -hh); c.bezierCurveTo(sw + w * 0.4, -hh * 0.7, w * 1.1, -hh * 0.45, w, 0); c.closePath(); c.fillStyle = gr(c, 0, -hh, 0, 0, k[1], k[0]); c.fill(); if (!i) { c.lineWidth = 2.5; c.stroke(); } });
    c.restore();
  }

  // ---------- torres ----------
  T.saci = function (c, nivel, esp, t, o) {
    base(c, nivel);
    var h = 30 + nivel * 11, w = 15 + nivel * 2.5, atk = o.atk || 0, esp0 = esp === 0;
    // redemoinho (atrás)
    c.save(); c.lineWidth = 2.5; c.lineCap = 'round'; c.strokeStyle = esp0 ? 'rgba(190,235,255,0.95)' : 'rgba(255,255,255,0.65)';
    var voltas = esp0 ? 6 : 3; for (var k = 0; k < voltas; k++) { var yy = -2 - k * (esp0 ? 11 : 9), rw = (esp0 ? 36 : 25) - k * 3; c.beginPath(); c.ellipse(0, yy, rw, rw * 0.26, t * 3 + k, 0, 4.4); c.stroke(); } c.restore();
    if (nivel >= 3) { blob(c, 0, -h - 20, 38, 17, '#4fb85a', '#2f8a3a', false); blob(c, -18, -h - 14, 20, 11, '#5fc868', '#2f8a3a', false); blob(c, 20, -h - 14, 20, 11, '#5fc868', '#2f8a3a', false); }
    // poste de madeira
    pill(c, -w / 2, -h, w, h - 2, 5, '#b98448', '#7a5028');
    c.save(); c.strokeStyle = 'rgba(60,30,10,0.45)'; c.lineWidth = 1.5; for (var i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-w / 4 + i * w / 4, -h + 6); c.lineTo(-w / 4 + i * w / 4 + 1, -8); c.stroke(); } c.restore();
    if (nivel >= 2) { noodle(c, w / 2 - 2, -h + 6, w / 2 + 14, -h - 8, 3, '#7a5424'); poly(c, [w / 2 + 14, -h - 8, w / 2 + 32, -h - 2, w / 2 + 14, -h + 6], '#f0453a', '#b02a20'); }
    pill(c, -24 - nivel, -h - 6, 48 + nivel * 2, 11, 5, '#d49a58', '#a8743a');
    var py = -h - 6;
    // Saci
    c.save(); c.translate(0, py);
    noodle(c, 0, -2, 0, -22, 8, '#9a5a30'); blob(c, 2, -1, 8, 3.5, '#4a3020', '#2a1810', false);
    pill(c, -11, -36, 22, 20, 9, esp === 1 ? '#a85ad8' : '#4a9ae0', esp === 1 ? '#6a2a9a' : '#2a62b0');
    noodle(c, -9, -30, -15, -22, 6, '#9a5a30');
    c.save(); c.translate(14, -26); c.rotate(-0.4); noodle(c, 0, 6, 0, -8, 3.5, '#8a5a2a'); noodle(c, 0, -8, -5, -15, 3.5, '#8a5a2a'); noodle(c, 0, -8, 5, -15, 3.5, '#8a5a2a'); c.lineWidth = 1.6; c.strokeStyle = '#3a2418'; c.beginPath(); c.moveTo(-5, -15); c.lineTo(5, -15 + atk * 9); c.lineTo(5, -15); c.stroke(); c.restore();
    noodle(c, 9, -30, 14, -26, 6, '#9a5a30');
    rosto(c, 0, -48, 14.5, { pele: '#b06a3c', pele2: '#8a4a22', olhar: 1, boca: atk > 0.2 ? 'aberta' : undefined });
    // gorro vermelho
    var cor1 = esp === 1 ? '#a85ad8' : '#f0453a', cor2 = esp === 1 ? '#6a2a9a' : '#b02a20';
    c.beginPath(); c.moveTo(-14, -54); c.quadraticCurveTo(-12, -72, 2, -70); c.quadraticCurveTo(20, -68, 26, -50 + Math.sin(t * 5) * 4); c.quadraticCurveTo(14, -60, 14, -54); c.closePath(); c.fillStyle = gr(c, 0, -72, 0, -52, cor1, cor2); c.fill(); c.lineWidth = 3; c.stroke();
    blob(c, 0, -55, 15, 4, cor2, null, false);
    if (esp === 1) { blob(c, 24, -48, 4.5, 4.5, '#ffe14d', '#d9a010', false); }
    c.restore();
    if (esp === 1) { blob(c, -30, 0, 10, 8, '#e8c458', '#b88a20', false); noodle(c, -33, -6, -27, -6, 2.5, '#6a4a10'); blob(c, -30, -10, 3.5, 3.5, '#ffe14d', null, false); }
    // redemoinho (frente)
    c.save(); c.lineWidth = 2.5; c.lineCap = 'round'; c.strokeStyle = esp0 ? 'rgba(210,245,255,0.9)' : 'rgba(255,255,255,0.7)'; for (var k2 = 0; k2 < voltas; k2++) { var yy2 = -2 - k2 * (esp0 ? 11 : 9), rw2 = (esp0 ? 36 : 25) - k2 * 3; c.beginPath(); c.ellipse(0, yy2, rw2, rw2 * 0.26, t * 3 + k2, 4.4, 6.28); c.stroke(); } c.restore();
  };
  T.iara = function (c, nivel, esp, t, o) {
    blob(c, 0, 6, 38, 18, '#7a766e', '#55524c', false);
    blob(c, 0, 1, 33, 14.5, '#58c2ec', '#2a8cc8', false);
    c.save(); c.lineWidth = 2; c.strokeStyle = 'rgba(255,255,255,0.8)'; for (var k = 0; k < 2; k++) { var r = ((t * 14 + k * 14) % 28) + 4; c.globalAlpha = 1 - r / 34; c.beginPath(); c.ellipse(0, 2, r, r * 0.42, 0, 0, 6.2832); c.stroke(); } c.restore();
    for (var i = 0; i < nivel + 2; i++) { var a = i / (nivel + 2) * 6.2832 + 0.4, px = Math.cos(a) * 31, py = Math.sin(a) * 12; poly(c, [px - 4.5, py + 3, px, py - 16 - nivel * 2.5, px + 4.5, py + 3], '#c8f4ff', '#6ac8ea'); }
    var sw = Math.sin(t * 2) * 2;
    c.save(); c.translate(sw, 0);
    // rocha
    blob(c, 0, -4, 17, 10, '#aaa69c', '#78746a', false);
    // cabelo atrás
    c.beginPath(); c.moveTo(-14, -56); c.bezierCurveTo(-30, -36, -24, -12, -10, -8); c.lineTo(10, -8); c.bezierCurveTo(24, -12, 30, -36, 14, -56); c.closePath(); c.fillStyle = gr(c, 0, -56, 0, -8, '#2a4aa0', '#14286a'); c.fill(); c.lineWidth = 3; c.stroke();
    // cauda
    c.beginPath(); c.moveTo(6, -8); c.bezierCurveTo(34, -10, 40, -30 + Math.sin(t * 4) * 3, 30, -44 + Math.sin(t * 4) * 4); c.bezierCurveTo(26, -28, 18, -22, 4, -22); c.closePath(); c.fillStyle = gr(c, 0, -44, 0, -8, '#5ae0c8', '#1f9a8a'); c.fill(); c.stroke();
    poly(c, [30, -44 + Math.sin(t * 4) * 4, 42, -52, 38, -38], '#5ae0c8', '#1f9a8a');
    pill(c, -10, -34, 20, 28, 9, '#3cc4ae', '#1f8a7a');
    noodle(c, -9, -28, -14, -16, 6, '#f6cfa0'); noodle(c, 9, -28, 12, -18, 6, '#f6cfa0'); blob(c, 0, -17, 5, 5, '#fff4f4', '#e8c8d8', false);
    rosto(c, 0, -48, 14.5, { pele: '#ffe0bc', pele2: '#eab890', iris: '#1a5a8a', boca: (o.atk || 0) > 0.2 ? 'aberta' : undefined });
    // franja e coroa de flores
    c.beginPath(); c.moveTo(-15, -50); c.quadraticCurveTo(-13, -66, 0, -64); c.quadraticCurveTo(13, -66, 15, -50); c.quadraticCurveTo(8, -58, 0, -56); c.quadraticCurveTo(-8, -58, -15, -50); c.fillStyle = gr(c, 0, -66, 0, -50, '#2a4aa0', '#14286a'); c.fill(); c.lineWidth = 3; c.stroke();
    var fl = ['#ff7aa8', '#ffe14d', '#7affd0', '#ff9a4a', '#c58aff']; for (var f = 0; f < 3 + (nivel > 1 ? 2 : 0); f++) blob(c, -11 + f * (22 / (2 + (nivel > 1 ? 2 : 0))), -62 + Math.abs(f - 2) * 1.5, 4, 4, fl[f % 5], null, false);
    c.restore();
    if ((o.atk || 0) > 0) { c.save(); c.globalAlpha = o.atk; blob(c, sw, -62, 8 + (1 - o.atk) * 16, 8 + (1 - o.atk) * 16, 'rgba(170,235,255,0.45)', null, false); c.restore(); }
    c.save(); c.lineWidth = 2.5; c.fillStyle = '#fff';
    if (esp === 0) for (var n = 0; n < 3; n++) { var ny = -76 - ((t * 20 + n * 14) % 30), nx = -22 + n * 22 + Math.sin(t * 3 + n) * 4; c.beginPath(); c.ellipse(nx, ny, 4.5, 3.4, -0.4, 0, 6.2832); c.fill(); c.stroke(); c.beginPath(); c.moveTo(nx + 3.5, ny); c.lineTo(nx + 3.5, ny - 11); c.stroke(); }
    if (esp === 1) { c.strokeStyle = 'rgba(120,225,255,0.95)'; c.lineWidth = 3.5; for (var m = 0; m < 3; m++) { c.beginPath(); c.arc(0, -32, 32 + m * 5, t * 2 + m * 2, t * 2 + m * 2 + 1.7); c.stroke(); } }
    c.restore();
  };
  T.boitata = function (c, nivel, esp, t, o) {
    base(c, nivel);
    if (esp === 0) for (var f = 0; f < 7; f++) { var fa = f / 7 * 6.2832 + t * 0.8; chama(c, Math.cos(fa) * 31, Math.sin(fa) * 11 + 3, 14 + Math.sin(t * 9 + f) * 3, t, f); }
    // corpo: uma serpente enrolada (segmentos grossos ordenados por profundidade)
    var N = 46, voltas = 1.7 + nivel * 0.45, alt = 34 + nivel * 10, segs = [], pts = [];
    for (var i = 0; i <= N; i++) { var u = i / N, ang = u * voltas * 6.2832 + 0.5 + Math.sin(t * 2) * 0.05, rad = 27 * (1 - u * 0.62); pts.push([Math.cos(ang) * rad, -6 - u * alt + Math.sin(ang) * rad * 0.4, 13 - u * 4.5, Math.sin(ang)]); }
    for (var k = 0; k < N; k++) segs.push([pts[k], pts[k + 1], k]);
    segs.sort(function (a, b) { return (a[0][3] + a[1][3]) - (b[0][3] + b[1][3]); });
    segs.forEach(function (sg) { var p0 = sg[0], p1 = sg[1], w = (p0[2] + p1[2]) * 0.95; c.lineCap = 'round'; c.strokeStyle = C; c.lineWidth = w + 5; c.beginPath(); c.moveTo(p0[0], p0[1]); c.lineTo(p1[0], p1[1]); c.stroke(); c.strokeStyle = (sg[2] >> 1) % 2 ? '#ff6a1e' : '#ffa42a'; c.lineWidth = w; c.stroke(); c.strokeStyle = 'rgba(255,240,150,0.7)'; c.lineWidth = w * 0.34; c.beginPath(); c.moveTo(p0[0], p0[1] - w * 0.18); c.lineTo(p1[0], p1[1] - w * 0.18); c.stroke(); });
    var top = pts[pts.length - 1];
    var hx = top[0], hy = top[1] - 8;
    c.save(); c.translate(hx, hy);
    chama(c, 0, -6, 24 + nivel * 3, t, 1);
    poly(c, [-13, -6, -18, -22, -7, -12], '#ffd23a', '#ff8a1e'); poly(c, [13, -6, 18, -22, 7, -12], '#ffd23a', '#ff8a1e');
    blob(c, 0, 0, 17, 14.5, '#ff7a2a', '#d8301a');
    var ol = esp === 1;
    if (ol) { blob(c, 0, -2, 11, 11, '#fff', '#e8e8e8', false); blob(c, 0, -2, 6.5, 6.5, '#e82222', '#901010', false); blob(c, 0, -2, 2.8, 2.8, '#1a0a0a', null, false); c.fillStyle = '#fff'; c.beginPath(); c.arc(-2, -4.5, 1.8, 0, 6.2832); c.fill(); }
    else for (var s = -1; s <= 1; s += 2) { blob(c, s * 7, -3, 5, 6.5, '#fff', '#eee', false); blob(c, s * 7 + 0.5, -2, 2.6, 3.6, '#1a0a0a', null, false); c.fillStyle = '#fff'; c.beginPath(); c.arc(s * 7 - 0.6, -4, 1.1, 0, 6.2832); c.fill(); noodle(c, s * 3, -10, s * 11, -12, 2.2, '#8a1a10'); }
    c.beginPath(); c.moveTo(-8, 5); c.quadraticCurveTo(0, 12 + (o.atk || 0) * 6, 8, 5); c.quadraticCurveTo(0, 7, -8, 5); c.fillStyle = '#5a0a08'; c.fill(); c.lineWidth = 2.4; c.stroke(); poly(c, [-5, 5.6, -3, 9, -1.5, 6], '#fff'); poly(c, [5, 5.6, 3, 9, 1.5, 6], '#fff');
    c.restore();
    c.save(); c.globalAlpha = 0.7; c.fillStyle = '#ffd23a'; for (var q = 0; q < 5; q++) { c.beginPath(); c.arc(Math.sin(t * 2 + q * 1.7) * 22, -24 - ((t * 24 + q * 15) % 70), 2, 0, 6.2832); c.fill(); } c.restore();
  };
  T.caipora = function (c, nivel, esp, t, o) {
    base(c, nivel);
    var hh = 34 + nivel * 3;
    noodle(c, -30, -2, -26, -hh, 6, '#8a5a2a'); noodle(c, 30, -2, 26, -hh, 6, '#8a5a2a');
    c.beginPath(); c.moveTo(-40, -hh + 8); c.lineTo(0, -hh - 26 - nivel * 3); c.lineTo(40, -hh + 8); c.quadraticCurveTo(0, -hh + 0, -40, -hh + 8); c.fillStyle = gr(c, 0, -hh - 26, 0, -hh + 8, '#e8c464', '#b88a34'); c.fill(); c.lineWidth = 3; c.stroke();
    c.save(); c.strokeStyle = 'rgba(100,60,10,0.55)'; c.lineWidth = 1.6; for (var k = -3; k <= 3; k++) { c.beginPath(); c.moveTo(k * 9, -hh + 5); c.lineTo(k * 3, -hh - 20 - nivel * 2); c.stroke(); } c.restore();
    var cores = ['#f0453a', '#35b85a', '#ffd23a', '#3a8ad8']; for (var f = 0; f < nivel + 1; f++) { var fx = -14 + f * (28 / (nivel + 1)); poly(c, [fx - 3.5, -hh - 22, fx, -hh - 40 - (f % 2) * 5, fx + 3.5, -hh - 22], cores[f % 4], cores[f % 4]); }
    var b = Math.sin(t * 3) * 1.2, atk = o.atk || 0;
    c.save(); c.translate(0, b + 6);
    noodle(c, -4, -2, -4, -12, 7, '#c07a4a'); noodle(c, 5, -2, 5, -12, 7, '#c07a4a');
    pill(c, -11, -36, 22, 26, 10, '#58c060', '#2f8a3a'); c.save(); c.fillStyle = '#fff'; for (var s = -1; s <= 1; s++) c.fillRect(s * 6 - 1, -30, 2.4, 9); c.restore();
    noodle(c, -10, -30, -17, -20, 6, '#c07a4a'); noodle(c, 10, -30, 17 + atk * 6, -34 - atk * 6, 6, '#c07a4a'); noodle(c, 17 + atk * 6, -32 - atk * 6, 20 + atk * 6, -52 - atk * 6, 3, '#7a5424');
    c.save(); c.translate(0, -48);
    c.beginPath(); c.moveTo(-16, 4); for (var h = 0; h < 6; h++) c.quadraticCurveTo(-16 + h * 6.4, -26 - (h % 2) * 8 - Math.sin(t * 6 + h) * 2, -13 + h * 6.4, -8 - (h % 2) * 6); c.lineTo(16, 4); c.closePath(); c.fillStyle = gr(c, 0, -34, 0, 4, '#ff6a2a', '#d8301a'); c.fill(); c.lineWidth = 3; c.stroke();
    c.restore();
    rosto(c, 0, -48, 14, { pele: '#d89060', pele2: '#a85e34', boca: atk > 0.2 ? 'aberta' : undefined });
    c.save(); c.strokeStyle = '#fff'; c.lineWidth = 2.2; c.lineCap = 'round'; for (var m = -1; m <= 1; m += 2) { c.beginPath(); c.moveTo(m * 9, -44); c.lineTo(m * 12, -41); c.moveTo(m * 8, -41); c.lineTo(m * 11, -38); c.stroke(); } c.restore();
    pill(c, -14, -61, 28, 6, 3, '#35b85a', '#1f7a3a'); poly(c, [8, -60, 13, -76, 16, -60], '#ffd23a', '#e8a010'); poly(c, [2, -60, 4, -74, 9, -60], '#f0453a', '#b02a20');
    c.restore();
    if (esp === 0) for (var q = 0; q < 3; q++) { var mx = -32 + q * 32; blob(c, mx, 2, 7, 6, '#efe6d2', '#c8b898', false); poly(c, [mx - 5, 0, mx - 9, -8, mx - 3, -2], '#fff', '#ddd'); poly(c, [mx + 5, 0, mx + 9, -8, mx + 3, -2], '#fff', '#ddd'); }
    if (esp === 1) { pill(c, 16, -14, 26, 18, 6, '#ffcc4a', '#e0961a'); c.fillStyle = C; for (var p = 0; p < 5; p++) { c.beginPath(); c.arc(22 + (p % 3) * 7, -8 + Math.floor(p / 3) * 8, 2.2, 0, 6.2832); c.fill(); } }
  };

  // ---------- chefes ----------
  function pelo(c, x, y, n, w, h, cor) { c.save(); c.strokeStyle = cor; c.lineWidth = 2.4; c.lineCap = 'round'; for (var i = 0; i < n; i++) { c.beginPath(); c.moveTo(x + i * w, y); c.quadraticCurveTo(x + i * w + 2, y + h * 0.5, x + i * w - 1, y + h); c.stroke(); } c.restore(); }
  D.mapinguari = function (c, t, o) {
    var bob = Math.sin(t * 5) * 2, atk = o.atk || 0;
    noodle(c, -16, -34, -18, -4, 15, '#8a3e1e'); noodle(c, 16, -34, 18, -4, 15, '#8a3e1e');
    blob(c, -20, -2, 14, 6.5, '#6a2a12', '#3a1608', false); blob(c, 20, -2, 14, 6.5, '#6a2a12', '#3a1608', false);
    c.save(); c.translate(0, bob);
    for (var s = -1; s <= 1; s += 2) { c.save(); c.translate(s * 34, -78); c.rotate(s * (0.35 - atk * 1.1)); noodle(c, 0, 0, 0, 38, 16, '#a8502a'); blob(c, 0, 42, 11, 9, '#b8603a', '#8a3e1e', false); for (var k = -1; k <= 1; k++) poly(c, [k * 5.5 - 2.5, 46, k * 5.5 + 2.5, 46, k * 5.5, 60], '#fffbe8', '#e8e0c8'); c.restore(); }
    blob(c, 0, -68, 42, 46, '#c0603a', '#8a3e1e');
    pelo(c, -28, -100, 10, 6, 14, '#6a2a12'); pelo(c, -24, -60, 9, 6, 12, 'rgba(90,30,10,0.6)');
    blob(c, 0, -56, 20, 15, '#4a1408', '#2a0a04', false); for (var q = -2; q <= 2; q++) poly(c, [q * 7 - 3, -66, q * 7, -57, q * 7 + 3, -66], '#fff', '#eee');
    blob(c, 0, -49, 9, 5, '#b83a3a', '#7a1a1a', false);
    blob(c, 0, -118, 29, 27, '#d0704a', '#a04a28');
    pelo(c, -20, -142, 8, 5, 10, '#6a2a12');
    poly(c, [-22, -134, -17, -150, -8, -138], '#c0603a', '#8a3e1e'); poly(c, [22, -134, 17, -150, 8, -138], '#c0603a', '#8a3e1e');
    blob(c, 0, -122, 15, 16, '#fff', '#e8e8e8', false); blob(c, 1, -121, 8.5, 9.5, o.stun ? '#aaa' : '#e83030', '#9a1010', false); blob(c, 1, -121, 4, 4.8, '#1a0808', null, false); c.fillStyle = '#fff'; c.beginPath(); c.arc(-1.5, -125, 2.6, 0, 6.2832); c.fill();
    noodle(c, -18, -140, 14, -134, 4, '#4a1408');
    c.beginPath(); c.moveTo(-13, -98); c.quadraticCurveTo(0, -92 - atk * 8, 13, -98); c.lineWidth = 3; c.stroke(); poly(c, [-6, -97, -4, -92, -2, -97], '#fff', '#eee'); poly(c, [2, -97, 4, -92, 6, -97], '#fff', '#eee');
    c.restore();
    if (o.stun) estrelas(c, t, -160, 22);
  };
  D.minhocao = function (c, t, o) {
    if (o.mergulho) { blob(c, 0, 2, 44, 12, '#6a4a30', '#3e2a1a', false); c.save(); c.fillStyle = '#7a5a3a'; for (var i = 0; i < 7; i++) { c.beginPath(); c.arc(Math.cos(t * 8 + i) * 44, -2 - Math.abs(Math.sin(t * 9 + i * 2)) * 16, 4.5, 0, 6.2832); c.fill(); } c.restore(); return; }
    blob(c, 0, 4, 44, 14, '#6a4a30', '#3e2a1a', false);
    var sway = Math.sin(t * 3) * 7;
    for (var k = 0; k < 7; k++) { var yy = -10 - k * 17, xx = sway * (k / 6) * (k / 6) * 1.2, r = 25 - k * 0.9; blob(c, xx, yy, r, 12.5, gr(c, 0, yy - 12, 0, yy + 12, k % 2 ? '#f0a0a8' : '#ffb8bc', k % 2 ? '#c86a78' : '#d88290'), null, false); c.save(); c.strokeStyle = 'rgba(120,30,50,0.4)'; c.lineWidth = 1.6; c.beginPath(); c.ellipse(xx, yy, r * 0.8, 10, 0, 0.3, 2.8); c.stroke(); c.restore(); }
    var hy = -10 - 7 * 17 + 4, hx = sway * 1.2;
    c.save(); c.translate(hx, hy); c.rotate(Math.sin(t * 2) * 0.1);
    blob(c, 0, 0, 29, 25, '#ffb0b6', '#d4707e');
    blob(c, 0, 8, 16, 13, '#6a1428', '#3a0814', false); for (var q = -1; q <= 1; q += 2) { poly(c, [q * 13, 2, q * 9, 17, q * 5, 4], '#fff', '#eee'); poly(c, [q * 5, 17, q * 2, 6, q * 8, 8], '#fff', '#eee'); }
    blob(c, 0, 17, 7, 4, '#e8606a', null, false);
    for (var s = -1; s <= 1; s += 2) { blob(c, s * 13, -10, 7.5, 9, '#fff', '#eee', false); blob(c, s * 13 + (o.stun ? 0 : 1), -9, 4, 5.4, o.stun ? '#999' : '#1a0a0a', null, false); c.fillStyle = '#fff'; c.beginPath(); c.arc(s * 13 - 1, -11.5, 1.8, 0, 6.2832); c.fill(); noodle(c, s * 5, -19, s * 21, -21, 3, '#6a1428'); }
    c.restore();
    if (o.stun) estrelas(c, t, hy - 36, 24);
  };
  D.lobisomem = function (c, t, o) {
    var b = o.andando ? Math.sin(t * 9) : 0, atk = o.atk || 0, f = o.furia, bob = o.andando ? Math.abs(Math.sin(t * 9)) * -2 : 0;
    var c1 = f ? '#7a4a64' : '#6a6c80', c2 = f ? '#4a2a40' : '#3e4054', cl = f ? '#9a6482' : '#8a8ca2';
    noodle(c, -12, -32, -12 + b * 7, -5, 13, c1); noodle(c, 13, -32, 13 - b * 7, -5, 13, c1);
    blob(c, -14 + b * 7, -2, 11, 5.5, c2, null, false); blob(c, 14 - b * 7, -2, 11, 5.5, c2, null, false);
    c.save(); c.translate(0, bob);
    for (var s = -1; s <= 1; s += 2) { c.save(); c.translate(s * 27, -72); c.rotate(s * (0.3 - atk * 1.1) + (o.andando ? Math.sin(t * 9 + s) * 0.18 : 0)); noodle(c, 0, 0, 0, 36, 13, c1); blob(c, 0, 40, 9, 8, cl, c1, false); for (var k = -1; k <= 1; k++) poly(c, [k * 4.5 - 2, 44, k * 4.5 + 2, 44, k * 4.5, 56], '#fffbe8', '#e0d8c0'); c.restore(); }
    blob(c, 0, -62, 30, 36, cl, c1); blob(c, 0, -52, 17, 22, f ? '#b88aa8' : '#aab0c4', null, false);
    pelo(c, -22, -92, 8, 6, 12, c2);
    c.save(); c.translate(0, -100);
    poly(c, [-24, -8, -20, -40, -8, -22], c1, c2); poly(c, [24, -8, 20, -40, 8, -22], c1, c2); poly(c, [-20, -12, -18, -32, -11, -20], '#e8a0b0', '#c87088'); poly(c, [20, -12, 18, -32, 11, -20], '#e8a0b0', '#c87088');
    blob(c, 0, 0, 26, 23, cl, c1);
    blob(c, 5, 8, 17, 12, f ? '#b88aa8' : '#aab0c4', '#8a90a8', false); blob(c, 12, 3, 5.5, 4, '#1a1418', null, false);
    c.beginPath(); c.moveTo(-6, 14); c.quadraticCurveTo(6, 22 + atk * 6, 18, 14); c.lineWidth = 2.8; c.stroke(); poly(c, [-2, 15, 0, 21, 3, 16], '#fff', '#eee'); poly(c, [9, 16, 11, 22, 14, 16], '#fff', '#eee');
    for (var e = -1; e <= 1; e += 2) { blob(c, e * 11, -6, 6.5, 7.5, o.stun ? '#ddd' : '#ffe96a', f ? '#ff6a3a' : '#ffc030', false); if (!o.stun) blob(c, e * 11 + 1, -5, 2.6, 4.8, '#1a0808', null, false); else { c.lineWidth = 2; c.beginPath(); c.moveTo(e * 11 - 3, -9); c.lineTo(e * 11 + 3, -3); c.moveTo(e * 11 + 3, -9); c.lineTo(e * 11 - 3, -3); c.stroke(); } noodle(c, e * 4, -15, e * 17, -17 - (f ? 3 : 0), 3.2, c2); }
    c.restore();
    c.restore();
    if (o.stun) estrelas(c, t, -134, 18);
  };
  D.cuca = function (c, t, o) {
    var b = Math.sin(t * 4) * 2, atk = o.atk || 0, falsa = o.falsa;
    c.save(); if (falsa) c.globalAlpha = 0.6 + Math.sin(t * 8) * 0.15;
    c.translate(0, b);
    var rob1 = falsa ? '#9a62c0' : '#7a3aa8', rob2 = falsa ? '#5a2a80' : '#3e1a5e';
    // manto
    c.beginPath(); c.moveTo(-34, 0); c.quadraticCurveTo(-26, -50, -18, -86); c.lineTo(18, -86); c.quadraticCurveTo(26, -50, 34, 0); c.quadraticCurveTo(0, 8, -34, 0); c.closePath(); c.fillStyle = gr(c, 0, -86, 0, 6, rob1, rob2); c.fill(); c.lineWidth = 3; c.stroke();
    c.save(); c.strokeStyle = '#d8a8ff'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(-30, -14); c.quadraticCurveTo(0, -6, 30, -14); c.moveTo(-26, -32); c.quadraticCurveTo(0, -24, 26, -32); c.stroke(); c.restore();
    for (var i = 0; i < 3; i++) { c.fillStyle = '#ffe14d'; c.beginPath(); c.arc(-14 + i * 14, -50 + (i % 2) * 8, 2.6, 0, 6.2832); c.fill(); }
    // cabelo
    c.save(); c.lineCap = 'round'; for (var h = -2; h <= 2; h++) { noodle(c, h * 8, -104, h * 14 + Math.sin(t * 3 + h) * 6, -62, 7, '#4a2a62', h * 16 + Math.sin(t * 3 + h) * 4, -86); } c.restore();
    // braços e cajado
    noodle(c, -18, -76, -33, -58, 9, '#4aa058'); blob(c, -35, -56, 6, 6, '#5ab868', '#3a8a48', false);
    c.save(); c.translate(-36, -60); c.rotate(0.25 - atk * 0.9); noodle(c, 0, 14, 0, -58, 4.5, '#8a5a2a'); blob(c, 0, -66, 11, 11, falsa ? '#9af0d0' : '#5af0b0', '#1ea878'); blob(c, 0, -66, 4.5, 4.5, '#fff', null, false); for (var r = 0; r < 4; r++) { var ra = t * 3 + r * 1.57; c.fillStyle = '#9affd8'; c.beginPath(); c.arc(Math.cos(ra) * 17, -66 + Math.sin(ra) * 17, 2, 0, 6.2832); c.fill(); } c.restore();
    noodle(c, 17, -76, 30, -52, 9, '#4aa058'); blob(c, 31, -49, 6, 6, '#5ab868', '#3a8a48', false);
    // cabeça de réptil (jacaré)
    c.save(); c.translate(0, -96);
    blob(c, 0, 0, 22, 19, '#64c070', '#348a48');
    c.beginPath(); c.moveTo(6, -6); c.quadraticCurveTo(30, -10, 42, 2); c.quadraticCurveTo(44, 12, 36, 14); c.quadraticCurveTo(20, 18, 6, 14); c.closePath(); c.fillStyle = gr(c, 0, -8, 0, 16, '#7ad486', '#3a9a52'); c.fill(); c.lineWidth = 3; c.stroke();
    c.beginPath(); c.moveTo(8, 7); c.quadraticCurveTo(24, 12 + atk * 5, 38, 7); c.lineWidth = 2.6; c.stroke();
    for (var q = 0; q < 5; q++) poly(c, [12 + q * 5.5, 7.5, 14.2 + q * 5.5, 13, 16.5 + q * 5.5, 7.5], '#fff', '#eee');
    blob(c, 38, -1, 2.4, 2.4, '#1a2a1a', null, false); blob(c, 33, -1, 2, 2, '#1a2a1a', null, false);
    for (var e = 0; e < 1; e++) { blob(c, -2, -8, 9, 9.5, '#ffe96a', '#f0b020', false); if (!o.stun) { blob(c, -1, -8, 2.8, 7, '#1a0a0a', null, false); } else { c.lineWidth = 2; c.beginPath(); c.moveTo(-5, -11); c.lineTo(1, -5); c.moveTo(1, -11); c.lineTo(-5, -5); c.stroke(); } noodle(c, -10, -18, 6, -15, 3.4, '#1a3a22'); }
    for (var sp = 0; sp < 3; sp++) poly(c, [-14 + sp * 7, -15, -11 + sp * 7, -23, -8 + sp * 7, -15], '#3a8a48', '#26663a');
    c.restore();
    // chapéu
    c.save(); c.translate(0, -121);
    blob(c, 0, 4, 30, 7, rob2, '#2a0e42', false);
    c.beginPath(); c.moveTo(-19, 2); c.quadraticCurveTo(-12, -22, -2, -36); c.quadraticCurveTo(16, -44, 24, -34 + Math.sin(t * 3) * 2); c.quadraticCurveTo(8, -28, 19, 2); c.closePath(); c.fillStyle = gr(c, 0, -44, 0, 2, rob1, rob2); c.fill(); c.lineWidth = 3; c.stroke();
    pill(c, -19, -6, 38, 8, 3, '#ffd84a', '#e0a010'); c.fillStyle = '#fff6c0'; c.beginPath(); c.arc(-3, -2, 3.8, 0.7, 5.6); c.arc(-1.2, -2, 3, 5.6, 0.7, true); c.fill();
    c.restore();
    c.restore();
    if (o.stun) estrelas(c, t, -160, 20);
  };
  D.cuca_falsa = function (c, t, o) { o.falsa = true; D.cuca(c, t, o); };
  U.lobisomem = function (c, t, o) {
    c.save(); c.scale(0.6, 0.6); D.lobisomem(c, t, { andando: o.andando, atk: o.atk, furia: false, stun: o.stun }); c.restore();
    c.save(); c.globalAlpha = 0.28; blob(c, 0, -36, 28, 40, '#9ad8ff', null, false); c.restore();
  };
  A.definirAltura({ mapinguari: 160, minhocao: 160, lobisomem: 128, cuca: 160, cuca_falsa: 160 });
})();
