// Iara v2: pedra, água, cristais facetados, cabelo em mechas, tubos orgânicos, mãos e rosto detalhados.
function iaraF25(fase) {
  var P = PintorF25, f = P.forma, B = Math.sin(fase * 6.2832) * 1.2, PELE = '#f9d4ac', PELE_S = '#ecb88f';
  function y(v) { return v + B; }
  function cristal(x, h, w, incl, cor) { return { mat: 'cristal', cor: cor, forma: f.poligono([[x - w, 0], [x - w * 0.55 + incl, -h * 0.78], [x + incl * 0.6, -h], [x + w * 0.5 + incl, -h * 0.74], [x + w, 0]]), vol: 1.1, pinta: false, blur: 0.5 }; }
  function mao(x, yy, ang, k) { var o = [], c = Math.cos(ang), s = Math.sin(ang), px = -s, py = c; k = k || 1; o.push({ mat: 'pele', cor: PELE, forma: f.organica([[x - c * 4 * k - px * 3.4 * k, yy - s * 4 * k - py * 3.4 * k], [x + c * 1 * k - px * 3.8 * k, yy + s * 1 * k - py * 3.8 * k], [x + c * 4.6 * k, yy + s * 4.6 * k], [x + c * 1 * k + px * 3.8 * k, yy + s * 1 * k + py * 3.8 * k], [x - c * 4 * k + px * 3.4 * k, yy - s * 4 * k + py * 3.4 * k]], 0.6), vol: 1, pinta: false });
    for (var i = 0; i < 4; i++) { var o2 = (i - 1.5) * 2 * k, bx = x + c * 3 * k + px * o2, by = yy + s * 3 * k + py * o2; o.push({ mat: 'pele', cor: i % 2 ? PELE_S : PELE, forma: f.tubo([[bx, by, 1.3 * k], [bx + c * 2.8 * k, by + s * 2.8 * k, 1.25 * k], [bx + c * 3.6 * k - px * 1.2 * k, by + s * 3.6 * k - py * 1.2 * k, 1.1 * k]]), vol: 0.9, pinta: false, sombraForca: 0.3 }); }
    return o; }
  function flor(x, yy, cor, r) { var pet = []; for (var i = 0; i < 5; i++) { var a = i / 5 * 6.2832; pet.push(f.elipse(x + Math.cos(a) * r * 0.62, yy + Math.sin(a) * r * 0.62, r * 0.55, r * 0.4, a)); } return [{ mat: 'tecido', cor: cor, forma: f.uniao.apply(null, pet), vol: 1, pinta: false, sombraForca: 0.4 }, { mat: 'tecido', cor: '#ffd23a', forma: f.elipse(x, yy, r * 0.32, r * 0.32), vol: 1, pinta: false, sombra: false }]; }
  var escamas = function (x, yy, al) { var k = 0.8 + 0.28 * Math.abs(Math.sin(x * 0.85 + (Math.floor(yy / 3.4) % 2) * 1.57)) * Math.abs(Math.sin(yy * 0.92)); return [al[0] * k, al[1] * k, al[2] * k]; };
  var cabeloF = function (xx, yy) { return Math.atan2(1, xx * 0.07); };
  var partes = [
    { mat: 'pedra', cor: '#8a867e', forma: f.organica([[-44, 6], [-34, -9], [-12, -15], [14, -14], [36, -8], [44, 6], [32, 19], [6, 23], [-26, 19]], 0.5), vol: 0.5, blur: 0.5 },
    { mat: 'pedra', cor: '#9a968c', forma: f.organica([[-40, 8], [-34, -2], [-26, 1], [-27, 10], [-37, 13]], 0.5), vol: 0.9, pinta: false },
    { mat: 'pedra', cor: '#928e84', forma: f.organica([[28, 9], [34, -2], [43, 2], [41, 12], [32, 15]], 0.5), vol: 0.9, pinta: false },
    { mat: 'agua', cor: '#2f9fd6', forma: f.organica([[-33, 5], [-22, -6], [0, -9], [22, -6], [33, 5], [22, 13], [0, 16], [-22, 13]], 0.5), vol: 0.15, pinta: false, sombraForca: 0.3 },
    cristal(-35, 34, 5.6, -3, '#74d4ee'), cristal(36, 38, 6.2, 3, '#8ee0f6'), cristal(-21, 24, 4.6, -2, '#5fc4ea'), cristal(23, 28, 5, 2, '#9ae6f8'), cristal(-28, 18, 3.6, 1, '#b0eefc'),
    { mat: 'pedra', cor: '#8e8a80', forma: f.organica([[-42, 5], [-38, -2], [-30, -3], [-27, 4], [-31, 9], [-39, 9]], 0.5), vol: 0.9, pinta: false },
    { mat: 'pedra', cor: '#8e8a80', forma: f.organica([[28, 6], [32, -1], [41, -1], [45, 5], [40, 10], [31, 10]], 0.5), vol: 0.9, pinta: false },
    { mat: 'pedra', cor: '#9c988e', forma: f.organica([[-21, 3], [-15, -9], [3, -13], [19, -9], [24, 3], [12, 8], [-9, 8]], 0.5), vol: 0.85 },
    // cabelo atrás (volume) + cauda
    { mat: 'cabelo', cor: '#1e3c8c', forma: f.organica([[-16, y(-65)], [-24, y(-52)], [-28, y(-36)], [-27, y(-22)], [-21, y(-12)], [-17, y(-6)], [-12, y(-13)], [-6, y(-9)], [2, y(-17)], [10, y(-12)], [20, y(-18)], [24, y(-30)], [26, y(-44)], [22, y(-58)], [14, y(-66)], [0, y(-72)]], 0.42), vol: 1.0, fluxoF: cabeloF, pincel: 1.3, variacao: 1.3 },
    { mat: 'couro', cor: '#2cb8a4', textura: escamas, forma: f.tubo([[-1, y(-17), 10], [14, y(-11), 9.2], [29, y(-15), 7.6], [38, y(-28), 6.2], [38, y(-41), 5], [34, y(-50), 3.8]]), vol: 0.95, fluxo: 0.9, desgaste: 0, variacao: 0.5 },
    { mat: 'tecido', cor: '#3fd8bf', forma: f.organica([[32, y(-49)], [40, y(-60)], [49, y(-66)], [45, y(-52)], [49, y(-40)], [40, y(-42)], [35, y(-44)]], 0.45), vol: 0.5, fluxo: -0.8, dobras: { ang: 0.6, freq: 1.0, amp: 0.4 } },
    // corpo
    { mat: 'pele', cor: PELE_S, forma: f.tubo([[0, y(-54), 5], [0, y(-45), 6.4]]), vol: 0.8, pinta: false },
    { mat: 'pele', cor: PELE, forma: f.organica([[-14, y(-45)], [-8, y(-49)], [0, y(-48)], [8, y(-49)], [14, y(-45)], [12, y(-38)], [-12, y(-38)]], 0.5), vol: 0.9, pinta: false },
    { mat: 'tecido', cor: '#25bfa6', forma: f.organica([[-12, y(-41)], [-6, y(-44)], [0, y(-40)], [6, y(-44)], [12, y(-41)], [13, y(-28)], [10, y(-15)], [0, y(-12)], [-10, y(-15)], [-13, y(-28)]], 0.5), vol: 1.0, dobras: { ang: 1.4, freq: 0.5, amp: 0.7 }, fluxo: 1.5 },
    { mat: 'pele', cor: PELE, forma: f.tubo([[-12, y(-42), 4.8], [-17, y(-31), 4.3], [-8, y(-24), 3.8]]), vol: 0.85, pinta: false },
    { mat: 'pele', cor: PELE, forma: f.tubo([[12, y(-42), 4.8], [17, y(-31), 4.3], [8, y(-24), 3.8]]), vol: 0.85, pinta: false },
  ];
  mao(-6.5, y(-22), 0.4, 0.95).forEach(function (m) { partes.push(m); }); mao(6.5, y(-22), 2.74, 0.95).forEach(function (m) { partes.push(m); });
  partes.push({ mat: 'cristal', cor: '#ffeef8', forma: f.elipse(0, y(-24.5), 4.6, 4.6), vol: 1, pinta: false, sombraForca: 0.3, linha: false });
  // cabeça
  partes.push({ mat: 'pele', cor: PELE, forma: f.organica([[0, y(-73)], [-9.5, y(-70)], [-13, y(-62)], [-12, y(-54)], [-7, y(-47.5)], [0, y(-45.5)], [7, y(-47.5)], [12, y(-54)], [13, y(-62)], [9.5, y(-70)]], 0.55), vol: 1.1, eixo: 1.4 });
  partes.push({ mat: 'pele', cor: PELE_S, forma: f.organica([[0, y(-60)], [2.4, y(-56)], [1.6, y(-53.8)], [-1.6, y(-53.8)], [-2.4, y(-56)]], 0.5), vol: 0.7, pinta: false, sombraForca: 0.2, linha: false });
  [-1, 1].forEach(function (s) { partes.push({ mat: 'cabelo', cor: '#22449a', forma: f.tubo([[s * 10.5, y(-69), 3.6], [s * 15, y(-58), 4.8], [s * 17.5, y(-45), 4.6], [s * 14, y(-34), 3.4], [s * 12, y(-27), 1.3]]), vol: 1.0, fluxoF: cabeloF, variacao: 1.2, pincel: 1.4 }); });
  partes.push({ mat: 'cabelo', cor: '#264aa0', forma: f.organica([[-12.5, y(-62)], [-11, y(-72)], [0, y(-76)], [11, y(-72)], [12.5, y(-62)], [8, y(-66.5)], [3, y(-69)], [-3, y(-69)], [-8, y(-66.5)]], 0.5), vol: 1.0, fluxoF: function (xx, yy) { return Math.atan2(1.4, xx * 0.22); }, pincel: 1.3 });
  [[-11, -74, '#ff7aa8'], [-4, -77.6, '#ffe14d'], [4, -77.6, '#fff4f4'], [11, -74, '#c58aff']].forEach(function (fl) { flor(fl[0], y(fl[1]), fl[2], 4.3).forEach(function (m) { partes.push(m); }); });
  partes.push({ mat: 'tecido', cor: '#3aa655', forma: f.organica([[-15, y(-71)], [-19, y(-76)], [-12, y(-75)]], 0.4), vol: 0.6, pinta: false }); partes.push({ mat: 'tecido', cor: '#3aa655', forma: f.organica([[15, y(-71)], [19, y(-76)], [12, y(-75)]], 0.4), vol: 0.6, pinta: false });
  return { w: 112, h: 124, ox: 54, oy: 96, seed: 9, contorno: 0.9, partes: partes,
    decalques: function (c) {
      c.save(); c.translate(0, B); c.lineCap = 'round'; c.lineJoin = 'round';
      c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = 0.8; [[-24, 6, 7], [22, 7, 6], [0, 13, 9], [-10, 9, 5]].forEach(function (r) { c.beginPath(); c.ellipse(r[0], r[1], r[2], r[2] * 0.36, 0, 0.3, 2.8); c.stroke(); });
      [-5.4, 5.4].forEach(function (x, i) {
        var ex = x, ey = -59.4; c.beginPath(); c.moveTo(ex - 4.1, ey + 0.3); c.quadraticCurveTo(ex, ey - 4.6, ex + 4.1, ey + 0.3); c.quadraticCurveTo(ex, ey + 3.4, ex - 4.1, ey + 0.3); c.closePath(); var g = c.createLinearGradient(0, ey - 4, 0, ey + 3); g.addColorStop(0, '#d8d4d0'); g.addColorStop(0.4, '#fffefb'); g.addColorStop(1, '#efe6e0'); c.fillStyle = g; c.fill();
        c.save(); c.clip(); c.beginPath(); c.arc(ex + 0.3, ey - 0.2, 2.9, 0, 6.2832); var g2 = c.createRadialGradient(ex, ey - 1.4, 0.3, ex + 0.3, ey - 0.2, 3); g2.addColorStop(0, '#7ccaf4'); g2.addColorStop(0.55, '#2275b8'); g2.addColorStop(1, '#0a2e58'); c.fillStyle = g2; c.fill(); c.beginPath(); c.arc(ex + 0.4, ey - 0.1, 1.2, 0, 6.2832); c.fillStyle = '#04101c'; c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(ex - 0.8, ey - 1.5, 0.85, 0, 6.2832); c.fill(); c.beginPath(); c.arc(ex + 1.8, ey + 0.9, 0.4, 0, 6.2832); c.fill(); c.fillStyle = 'rgba(70,30,50,0.3)'; c.fillRect(ex - 5, ey - 5, 10, 2.4); c.restore();
        c.beginPath(); c.moveTo(ex - 4.3, ey + 0.5); c.quadraticCurveTo(ex, ey - 4.7, ex + 4.3, ey + 0.5); c.lineWidth = 1.15; c.strokeStyle = '#1a1030'; c.stroke();
        c.beginPath(); c.moveTo(ex + (i ? 3.8 : -3.8), ey - 1.4); c.lineTo(ex + (i ? 5.4 : -5.4), ey - 2.5); c.lineWidth = 0.7; c.stroke();
        c.lineWidth = 1.5; c.lineCap = 'round'; c.strokeStyle = '#2c2050'; c.beginPath(); c.moveTo(ex - 4.2, ey - 5.2 + (i ? 0.2 : -0.2)); c.quadraticCurveTo(ex + (i ? 0.8 : -0.8), ey - 7.4, ex + 4.2, ey - 5.6 + (i ? -0.2 : 0.2)); c.stroke();
      });
      c.fillStyle = 'rgba(255,110,120,0.2)'; c.beginPath(); c.ellipse(-8, -53.4, 3, 1.9, 0, 0, 6.2832); c.ellipse(8, -53.4, 3, 1.9, 0, 0, 6.2832); c.fill();
      c.beginPath(); c.moveTo(-3, -50.2); c.quadraticCurveTo(0, -48.4, 3, -50.2); c.quadraticCurveTo(0, -51.6, -3, -50.2); c.fillStyle = '#d2606c'; c.fill(); c.lineWidth = 0.7; c.strokeStyle = '#8a3040'; c.stroke();
      c.restore();
    } };
}
