// Ajusta a "dureza" de cada fase com o robô (ferramenta de desenvolvimento).
const { execFile } = require('child_process'), fs = require('fs');
const rodar = (f, h, est, al) => new Promise(r => execFile('node', [__dirname + '/um.js', f, h, est, JSON.stringify(al)], (e, o) => r(JSON.parse(o))));
(async () => {
  let estrelas = 0; const dur = [1, 1];
  const grid = []; for (let h = 1.1; h <= 2.01; h += 0.1) grid.push(+h.toFixed(2));
  const AL = [[], [], ['mapinguari'], ['mapinguari'], ['mapinguari', 'minhocao'], ['mapinguari', 'minhocao'], ['mapinguari', 'minhocao', 'lobisomem'], ['mapinguari', 'minhocao', 'lobisomem']];
  // fases 1 e 2: estrelas assumidas pelo robô
  estrelas = 6;
  for (let f = 3; f <= 8; f++) {
    const rs = await Promise.all(grid.map(h => rodar(f, h, estrelas, AL[f - 1])));
    let esc = null;
    grid.forEach((h, i) => { const r = rs[i]; if (r.mista >= 3 && r.saci < 18 && r.iara < 18 && r.boitata < 18 && r.caipora < 18) esc = esc && rs[grid.indexOf(esc)].mista >= r.mista - 6 ? esc : esc || h; });
    // escolhe o maior h válido com mista >= 3
    let cand = grid.filter((h, i) => rs[i].mista >= 3 && rs[i].saci < 18 && rs[i].iara < 18);
    const h = cand.length ? cand[0] : null;
    console.log('fase', f, rs.map((r, i) => grid[i] + ':' + r.mista + '/' + r.saci + '/' + r.iara).join(' '), '=>', h);
    dur.push(h || 1.3);
    const r = rs[grid.indexOf(h || 1.3)] || { mista: 0 };
    const est = r.mista >= 18 ? 3 : r.mista >= 10 ? 2 : r.mista >= 1 ? 1 : 0;
    estrelas += est;
  }
  console.log(JSON.stringify(dur));
})();
