// Utilidades matemáticas e de caminhos (sem DOM)
var PI2 = Math.PI * 2;
function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
function dist(ax, ay, bx, by) { return Math.hypot(ax - bx, ay - by); }
function lerp(a, b, t) { return a + (b - a) * t; }
function criarRng(seed) {
  var s = (seed >>> 0) || 1;
  return function () {
    s |= 0; s = (s + 0x6D2B79F5) | 0;
    var t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Constrói um caminho denso com cantos arredondados a partir de pontos de passagem.
function construirCaminho(wp, raio) {
  raio = raio || 70;
  var pts = [{ x: wp[0][0], y: wp[0][1] }];
  for (var i = 1; i < wp.length - 1; i++) {
    var A = wp[i - 1], B = wp[i], C = wp[i + 1];
    var ab = dist(A[0], A[1], B[0], B[1]), bc = dist(B[0], B[1], C[0], C[1]);
    var r = Math.min(raio, ab / 2, bc / 2);
    var p1 = [B[0] + (A[0] - B[0]) / ab * r, B[1] + (A[1] - B[1]) / ab * r];
    var p2 = [B[0] + (C[0] - B[0]) / bc * r, B[1] + (C[1] - B[1]) / bc * r];
    for (var k = 0; k <= 10; k++) {
      var t = k / 10, u = 1 - t;
      var nx = u * u * p1[0] + 2 * u * t * B[0] + t * t * p2[0], ny = u * u * p1[1] + 2 * u * t * B[1] + t * t * p2[1], q = pts[pts.length - 1];
      if (dist(nx, ny, q.x, q.y) > 0.01) pts.push({ x: nx, y: ny });
    }
  }
  var L = wp[wp.length - 1];
  pts.push({ x: L[0], y: L[1] });
  var cum = [0];
  for (var j = 1; j < pts.length; j++) cum.push(cum[j - 1] + dist(pts[j].x, pts[j].y, pts[j - 1].x, pts[j - 1].y));
  return { pts: pts, cum: cum, len: cum[cum.length - 1] };
}

// Ponto à distância d do início do caminho.
function pontoEm(c, d, out) {
  out = out || {};
  var cum = c.cum, pts = c.pts;
  if (d <= 0) { out.x = pts[0].x; out.y = pts[0].y; out.ang = Math.atan2(pts[1].y - pts[0].y, pts[1].x - pts[0].x); return out; }
  if (d >= c.len) { var n = pts.length - 1; out.x = pts[n].x; out.y = pts[n].y; out.ang = Math.atan2(pts[n].y - pts[n - 1].y, pts[n].x - pts[n - 1].x); return out; }
  var lo = 0, hi = cum.length - 1;
  while (hi - lo > 1) { var m = (lo + hi) >> 1; if (cum[m] <= d) lo = m; else hi = m; }
  var seg = cum[hi] - cum[lo] || 1, t = (d - cum[lo]) / seg;
  out.x = lerp(pts[lo].x, pts[hi].x, t); out.y = lerp(pts[lo].y, pts[hi].y, t);
  out.ang = Math.atan2(pts[hi].y - pts[lo].y, pts[hi].x - pts[lo].x);
  return out;
}

// Ponto mais próximo do caminho: {dist, d, x, y}
function maisProximoNoCaminho(c, x, y) {
  var best = { dist: 1e9, d: 0, x: 0, y: 0 }, pts = c.pts;
  for (var i = 1; i < pts.length; i++) {
    var ax = pts[i - 1].x, ay = pts[i - 1].y, bx = pts[i].x, by = pts[i].y;
    var dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    var t = clamp(((x - ax) * dx + (y - ay) * dy) / l2, 0, 1);
    var px = ax + dx * t, py = ay + dy * t, dd = dist(x, y, px, py);
    if (dd < best.dist) { best.dist = dd; best.x = px; best.y = py; best.d = c.cum[i - 1] + Math.sqrt(l2) * t; }
  }
  return best;
}
