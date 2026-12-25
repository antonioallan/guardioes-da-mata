// Cenário: elementos estáticos pintados uma vez em canvas fora da tela.
var Cenario = {
  criar: function (jogo, K) {
    var def = jogo.def, reg = DADOS.regioes[def.regiao], rng = criarRng(1000 + jogo.idx * 77);
    var cv = document.createElement('canvas'); cv.width = Math.round(1280 * K); cv.height = Math.round(720 * K);
    var c = cv.getContext('2d'); c.scale(K, K);
    c.fillStyle = reg.chao; c.fillRect(0, 0, 1280, 720);
    var distCam = function (x, y) { var m = 1e9; for (var i = 0; i < jogo.caminhos.length; i++) m = Math.min(m, maisProximoNoCaminho(jogo.caminhos[i], x, y).dist); return m; };
    var distPt = function (x, y) { var m = 1e9; for (var i = 0; i < jogo.pontos.length; i++) m = Math.min(m, dist(x, y, jogo.pontos[i].x, jogo.pontos[i].y)); return m; };
    // manchas suaves
    for (var i = 0; i < 40; i++) { c.fillStyle = reg.chao2; c.globalAlpha = 0.5; c.beginPath(); c.ellipse(rng() * 1280, rng() * 720, 60 + rng() * 120, 30 + rng() * 60, rng() * 3, 0, 6.2832); c.fill(); }
    c.globalAlpha = 1;
    // água
    var aguas = [];
    var nAg = def.regiao === 'pantanal' ? 7 : def.regiao === 'amazonia' ? 4 : def.regiao === 'serra' ? 2 : 1;
    for (i = 0; i < nAg * 6 && aguas.length < nAg; i++) {
      var ax = 60 + rng() * 1160, ay = 80 + rng() * 580, rx = 40 + rng() * 60, ry = 20 + rng() * 30;
      if (distCam(ax, ay) < 95 + rx * 0.6 || distPt(ax, ay) < 70 + rx * 0.6) continue;
      aguas.push({ x: ax, y: ay, rx: rx, ry: ry });
    }
    aguas.forEach(function (a) {
      c.fillStyle = reg.borda; c.globalAlpha = 0.55; c.beginPath(); c.ellipse(a.x, a.y + 3, a.rx + 7, a.ry + 6, 0, 0, 6.2832); c.fill(); c.globalAlpha = 1;
      c.fillStyle = reg.agua; c.beginPath(); c.ellipse(a.x, a.y, a.rx, a.ry, 0, 0, 6.2832); c.fill();
      c.strokeStyle = 'rgba(255,255,255,0.45)'; c.lineWidth = 2; c.beginPath(); c.ellipse(a.x - a.rx * 0.15, a.y - a.ry * 0.15, a.rx * 0.6, a.ry * 0.5, 0, 3.4, 5.2); c.stroke();
      if (def.regiao === 'amazonia') for (var k = 0; k < 4; k++) { var lx = a.x + (rng() - 0.5) * a.rx * 1.3, ly = a.y + (rng() - 0.5) * a.ry * 1.2; c.fillStyle = '#3a9a3a'; c.strokeStyle = '#2a1810'; c.lineWidth = 1.5; c.beginPath(); c.ellipse(lx, ly, 12, 6, 0, 0.3, 6.0); c.lineTo(lx, ly); c.fill(); c.stroke(); }
    });
    // rachaduras do sertão
    if (def.regiao === 'sertao') { c.strokeStyle = 'rgba(120,70,30,0.35)'; c.lineWidth = 2; for (i = 0; i < 40; i++) { var rx0 = rng() * 1280, ry0 = rng() * 720; c.beginPath(); c.moveTo(rx0, ry0); c.lineTo(rx0 + (rng() - 0.5) * 40, ry0 + (rng() - 0.5) * 20); c.lineTo(rx0 + (rng() - 0.5) * 70, ry0 + (rng() - 0.5) * 40); c.stroke(); } }
    // tufos
    c.strokeStyle = 'rgba(30,70,30,0.5)'; if (def.regiao === 'sertao') c.strokeStyle = 'rgba(150,100,40,0.6)'; c.lineWidth = 2;
    for (i = 0; i < 160; i++) { var tx = rng() * 1280, ty = rng() * 720; if (distCam(tx, ty) < 30) continue; c.beginPath(); c.moveTo(tx - 4, ty); c.lineTo(tx - 5, ty - 6); c.moveTo(tx, ty); c.lineTo(tx, ty - 8); c.moveTo(tx + 4, ty); c.lineTo(tx + 5, ty - 6); c.stroke(); }
    // caminho
    var tracar = function (w, cor) { c.strokeStyle = cor; c.lineWidth = w; c.lineJoin = 'round'; c.lineCap = 'round'; jogo.caminhos.forEach(function (cam) { c.beginPath(); cam.pts.forEach(function (p, k) { if (k) c.lineTo(p.x, p.y); else c.moveTo(p.x, p.y); }); c.stroke(); }); };
    tracar(58, 'rgba(0,0,0,0.18)'); tracar(52, '#2a1810'); tracar(46, reg.borda); tracar(38, reg.caminho);
    c.globalAlpha = 0.5; tracar(20, '#fff3d0'); c.globalAlpha = 1;
    c.fillStyle = reg.borda; c.globalAlpha = 0.6;
    jogo.caminhos.forEach(function (cam) { for (var d = 0; d < cam.len; d += 22) { var p = pontoEm(cam, d); c.beginPath(); c.ellipse(p.x + (rng() - 0.5) * 26, p.y + (rng() - 0.5) * 26, 2 + rng() * 2, 1.5 + rng() * 1.5, 0, 0, 6.2832); c.fill(); } });
    c.globalAlpha = 1;
    // flores, pedrinhas e sombras de copa (assadas no chão)
    for (i = 0; i < 90; i++) {
      var fx = 20 + rng() * 1240, fy = 50 + rng() * 650; if (distCam(fx, fy) < 36 || distPt(fx, fy) < 40) continue;
      if (def.regiao === 'sertao') { c.fillStyle = 'rgba(110,70,40,0.55)'; c.beginPath(); c.ellipse(fx, fy, 3 + rng() * 4, 2 + rng() * 2, 0, 0, 6.2832); c.fill(); }
      else if (def.regiao === 'serra') { c.fillStyle = rng() < 0.5 ? 'rgba(255,255,255,0.55)' : 'rgba(120,140,150,0.5)'; c.beginPath(); c.ellipse(fx, fy, 3 + rng() * 4, 2 + rng() * 2, 0, 0, 6.2832); c.fill(); }
      else { var cores = ['#ffe14d', '#ff7aa8', '#ffffff', '#c58aff']; var cf = cores[Math.floor(rng() * 4)]; c.fillStyle = cf; for (var q = 0; q < 5; q++) { var aa = q / 5 * 6.2832; c.beginPath(); c.arc(fx + Math.cos(aa) * 3, fy + Math.sin(aa) * 3, 2.2, 0, 6.2832); c.fill(); } c.fillStyle = '#e8a020'; c.beginPath(); c.arc(fx, fy, 1.8, 0, 6.2832); c.fill(); }
    }
    for (i = 0; i < 14; i++) { c.fillStyle = 'rgba(0,40,0,0.10)'; c.beginPath(); c.ellipse(rng() * 1280, rng() * 720, 50 + rng() * 60, 22 + rng() * 25, 0, 0, 6.2832); c.fill(); }
    // franja de grama nas bordas do caminho
    c.strokeStyle = 'rgba(30,90,30,0.55)'; c.lineWidth = 2;
    jogo.caminhos.forEach(function (cam) { for (var d2 = 0; d2 < cam.len; d2 += 16) { var pp = pontoEm(cam, d2), nx = -Math.sin(pp.ang), ny = Math.cos(pp.ang), sd = rng() < 0.5 ? 1 : -1, bx = pp.x + nx * 27 * sd, by = pp.y + ny * 27 * sd; c.beginPath(); c.moveTo(bx - 3, by); c.lineTo(bx - 4, by - 7); c.moveTo(bx, by); c.lineTo(bx, by - 9); c.moveTo(bx + 3, by); c.lineTo(bx + 4, by - 7); c.stroke(); } });
    // decoração
    var tipos = { amazonia: ['arvore', 'arvore', 'palmeira', 'arbusto'], pantanal: ['arbusto', 'junco', 'junco', 'palmeira', 'tuiuiu', 'cerca'], sertao: ['mandacaru', 'pedra', 'seco', 'seco', 'arbusto'], serra: ['araucaria', 'pinheiro', 'pedra', 'pinheiro'] }[def.regiao];
    var decor = [];
    for (i = 0; i < 400 && decor.length < 58; i++) {
      var x = 30 + rng() * 1220, y = 60 + rng() * 650;
      if (distCam(x, y) < 52 || distPt(x, y) < 54) continue;
      if (decor.some(function (d) { return dist(d.x, d.y, x, y) < 52; })) continue;
      if (aguas.some(function (a) { return Math.pow((x - a.x) / (a.rx + 14), 2) + Math.pow((y - a.y) / (a.ry + 12), 2) < 1; })) continue;
      var tp = tipos[Math.floor(rng() * tipos.length)];
      if (def.regiao === 'sertao' && tp === 'arbusto') tp = 'seco';
      decor.push({ tipo: tp, v: rng() < 0.5 ? 1 : 0, x: x, y: y, fase: rng() * 6 });
    }
    return { canvas: cv, K: K, decor: decor, aguas: aguas, reg: reg };
  }
};
