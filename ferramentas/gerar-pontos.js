// Ferramenta de desenvolvimento: sugere pontos de construção para cada fase.
const fs = require('fs'), vm = require('vm');
vm.runInThisContext(fs.readFileSync('src/util.js', 'utf8') + fs.readFileSync('src/dados.js', 'utf8') + ';globalThis.D=DADOS;globalThis.U={construirCaminho,maisProximoNoCaminho,dist};');
const N = [7, 9, 9, 10, 10, 11, 12, 12];
const out = [];
D.fases.forEach((f, fi) => {
  const cams = f.caminhos.map(w => U.construirCaminho(w));
  const amostras = [];
  cams.forEach((c, ci) => { for (let d = 0; d < c.len; d += 12) { const p = (function () { const o = {}; const r = require; return null; })(); } });
  // amostras
  const am = [];
  cams.forEach(c => { for (let d = 0; d < c.len; d += 12) { let lo = 0, hi = c.cum.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (c.cum[m] <= d) lo = m; else hi = m; } am.push([c.pts[lo].x, c.pts[lo].y]); } });
  const cand = [];
  for (let x = 60; x <= 1220; x += 10) for (let y = 90; y <= 665; y += 10) {
    let md = 1e9; cams.forEach(c => { md = Math.min(md, U.maisProximoNoCaminho(c, x, y).dist); });
    if (md >= 60 && md <= 105) cand.push([x, y]);
  }
  const cobre = new Array(am.length).fill(0), esc = [];
  while (esc.length < N[fi]) {
    let best = null, bs = -1;
    for (const c of cand) {
      if (esc.some(e => U.dist(e[0], e[1], c[0], c[1]) < 100)) continue;
      let s = 0; am.forEach((a, i) => { if (U.dist(a[0], a[1], c[0], c[1]) <= 150) s += 1 / (1 + cobre[i] * 1.5); });
      if (s > bs) { bs = s; best = c; }
    }
    esc.push(best);
    am.forEach((a, i) => { if (U.dist(a[0], a[1], best[0], best[1]) <= 150) cobre[i]++; });
  }
  esc.sort((a, b) => a[0] - b[0]);
  out.push(esc);
});
// escreve no dados.js
let src = fs.readFileSync('src/dados.js', 'utf8'), k = 0;
src = src.replace(/pontos: \[[^\n]*\],/g, () => 'pontos: ' + JSON.stringify(out[k++]).replace(/,/g, ', ').replace(/\], \[/g, '], [') + ',');
fs.writeFileSync('src/dados.js', src);
console.log(out.map(o => o.length));
