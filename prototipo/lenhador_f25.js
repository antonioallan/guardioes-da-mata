// Lenhador v2: anatomia conectada (tubos orgânicos, mãos com dedos), dobras de tecido, barba em mechas, rosto detalhado.
function lenhadorF25(fase) {
  var P = PintorF25, f = P.forma, sw = Math.sin(fase * 6.2832) * 7, bob = -Math.abs(Math.sin(fase * 6.2832)) * 1.6, B = bob;
  var PELE = '#f0b88a', PELE_S = '#e6a374';
  function y(v) { return v + B; }
  function mao(x, yy, ang, k) { // punho com polegar e quatro dedos curvos
    var o = [], c = Math.cos(ang), s = Math.sin(ang), px = -s, py = c; k = k || 1;
    o.push({ mat: 'pele', cor: PELE, forma: f.organica([[x - c * 5 * k - px * 4.6 * k, yy - s * 5 * k - py * 4.6 * k], [x + c * 2 * k - px * 5 * k, yy + s * 2 * k - py * 5 * k], [x + c * 6 * k, yy + s * 6 * k], [x + c * 2 * k + px * 5 * k, yy + s * 2 * k + py * 5 * k], [x - c * 5 * k + px * 4.6 * k, yy - s * 5 * k + py * 4.6 * k]], 0.6), vol: 1, pinta: false });
    for (var i = 0; i < 4; i++) { var o2 = (i - 1.5) * 2.7 * k, bx = x + c * 3.5 * k + px * o2, by = yy + s * 3.5 * k + py * o2; o.push({ mat: 'pele', cor: i % 2 ? PELE_S : PELE, forma: f.tubo([[bx, by, 1.75 * k], [bx + c * 3.2 * k - px * 0.6 * k, by + s * 3.2 * k - py * 0.6 * k, 1.7 * k], [bx + c * 3.8 * k - px * 3.3 * k, by + s * 3.8 * k - py * 3.3 * k, 1.5 * k]]), vol: 0.9, pinta: false, sombraForca: 0.35 }); }
    o.push({ mat: 'pele', cor: PELE, forma: f.tubo([[x - c * 1 * k + px * 4 * k * -1, yy - s * 1 * k - py * 4 * k], [x + c * 3.5 * k - px * 5.6 * k, yy + s * 3.5 * k - py * 5.6 * k], [x + c * 6 * k - px * 3.2 * k, yy + s * 6 * k - py * 3.2 * k]]), vol: 0.9, pinta: false });
    return o;
  }
  var xadrez = function (x, yy, al) { var s = Math.sin(x * 0.62) > 0.15 ? 1 : 0, t = Math.sin(yy * 0.62) > 0.15 ? 1 : 0, k = 1 - 0.28 * s - 0.28 * t + 0.24 * s * t; return [al[0] * k, al[1] * k * (1 - 0.12 * (s + t)), al[2] * k * (1 - 0.12 * (s + t))]; };
  var canelado = function (x, yy, al) { var k = 0.93 + 0.07 * Math.sin(x * 1.7); return [al[0] * k, al[1] * k, al[2] * k]; };
  function bota(fx, cor) { return f.organica([[fx - 11, y(-9)], [fx - 7, y(-15)], [fx + 3, y(-14)], [fx + 8, y(-9)], [fx + 14, y(-4)], [fx + 14, y(3)], [fx - 10, y(3)]], 0.35); }
  var partes = [];
  // --- machado (atrás) ---
  partes.push({ mat: 'madeira', cor: '#a8723a', forma: f.tubo([[31, y(-50), 2.9], [38, y(-76), 2.7], [46, y(-104), 2.5]]), vol: 0.9, fluxo: -1.32, desgaste: 0.5 });
  partes.push({ mat: 'metal', cor: '#58657a', forma: f.organica([[40, y(-101)], [44, y(-111)], [56, y(-117)], [65, y(-111)], [63, y(-95)], [56, y(-82)], [47, y(-79)], [43, y(-89)]], 0.32), vol: 0.5, blur: 0.4, fluxo: -0.7 });
  partes.push({ mat: 'metal', cor: '#b4bfcf', forma: f.organica([[57, y(-114)], [65, y(-111)], [63, y(-95)], [56, y(-82)], [53, y(-86)], [59, y(-97)]], 0.3), vol: 0.35, pinta: false, sombra: false, desgaste: 1.4 });
  // --- pernas e botas (afastadas, com solado e cano) ---
  function par(fx, cor, solado) { return [{ mat: 'couro', cor: cor, forma: bota(fx), vol: 0.8, linha: true }, { mat: 'couro', cor: solado, forma: f.tubo([[fx - 10, y(2.2), 2.2], [fx + 13, y(2.2), 2.2]]), vol: 0.6, pinta: false, sombra: false, desgaste: 0 }, { mat: 'couro', cor: solado, forma: f.tubo([[fx - 7, y(-13.5), 1.5], [fx + 3, y(-13.5), 1.5]]), vol: 0.6, pinta: false, sombra: false }]; }
  partes.push({ mat: 'tecido', cor: '#34588a', forma: f.tubo([[-9, y(-38), 8.6], [-10 - sw * 0.5, y(-24), 7.4], [-10 - sw, y(-10), 6.4]]), vol: 0.85, dobras: { ang: 0.1, freq: 0.5, amp: 0.7 }, fluxo: 1.57 });
  par(-10 - sw, '#5a3a26', '#2e1c10').forEach(function (m) { partes.push(m); });
  partes.push({ mat: 'tecido', cor: '#3c6199', forma: f.tubo([[11, y(-38), 9], [12 + sw * 0.5, y(-24), 7.8], [12 + sw, y(-10), 6.8]]), vol: 0.85, dobras: { ang: -0.1, freq: 0.5, amp: 0.7 }, fluxo: 1.57 });
  par(12 + sw, '#684430', '#2e1c10').forEach(function (m) { partes.push(m); });
  // --- tronco + pescoço + ombros: uma silhueta ---
  partes.push({ mat: 'pele', cor: PELE_S, forma: f.tubo([[2, y(-80), 7.5], [3, y(-72), 8]]), vol: 0.8, pinta: false });
  partes.push({ mat: 'tecido', cor: '#d8453a', textura: xadrez, forma: f.organica([[-23, y(-68)], [-12, y(-77)], [3, y(-79)], [17, y(-77)], [26, y(-68)], [28, y(-50)], [23, y(-36)], [15, y(-29.5)], [0, y(-28)], [-15, y(-29.5)], [-22, y(-37)], [-27, y(-50)]], 0.5), vol: 1.05, dobras: { ang: 1.25, freq: 0.36, amp: 0.7 }, eixo: 1.5 });
  partes.push({ mat: 'tecido', cor: '#a83027', forma: f.organica([[-9, y(-78)], [3, y(-73)], [14, y(-78)], [10, y(-70)], [3, y(-66)], [-5, y(-70)]], 0.4), vol: 0.5, pinta: false });
  // --- braço de trás (sai da lateral do ombro, por cima do tronco) ---
  partes.push({ mat: 'tecido', cor: '#c83f35', textura: xadrez, forma: f.tubo([[-23, y(-68), 9], [-31, y(-55), 7.6], [-33, y(-43), 6.6]]), vol: 0.85, dobras: { ang: 0.3, freq: 0.45, amp: 0.5 }, fluxo: 1.75 });
  partes.push({ mat: 'tecido', cor: '#a8352c', forma: f.tubo([[-33.4, y(-45), 7.0], [-33, y(-42.4), 7.0]]), vol: 0.5, pinta: false });
  mao(-33, y(-37), 1.65, 0.95).forEach(function (m) { partes.push(m); });
  partes.push({ mat: 'couro', cor: '#4a2e1c', forma: f.tubo([[-22, y(-34), 3.8], [0, y(-33), 3.8], [22, y(-34), 3.8]]), vol: 0.9, fluxo: 0, desgaste: 1 });
  partes.push({ mat: 'metal', cor: '#a88438', forma: f.organica([[-3.6, y(-38.5)], [6.6, y(-38.5)], [6.6, y(-28.5)], [-3.6, y(-28.5)]], 0.2), vol: 0.7, desgaste: 1.2 });
  partes.push({ mat: 'tecido', cor: '#b02e26', forma: f.organica([[-18, y(-58)], [-9, y(-58)], [-9, y(-48)], [-18, y(-48)]], 0.15), vol: 0.5, pinta: false, sombraForca: 0.3 });
  // --- cabeça ---
  partes.push({ mat: 'pele', cor: PELE_S, forma: f.organica([[-14, y(-88)], [-13, y(-80)], [-10, y(-72)]], 0.3), vol: 0.5, pinta: false, sombra: false });
  partes.push({ mat: 'pele', cor: PELE, forma: f.organica([[-15, y(-95)], [-18, y(-86)], [-14, y(-75)], [-4, y(-68.5)], [9, y(-68.5)], [18, y(-75)], [21.5, y(-87)], [17, y(-96)], [4, y(-100.5)]], 0.55), vol: 1.1, eixo: 1.4 });
  partes.push({ mat: 'pele', cor: PELE_S, forma: f.organica([[8.6, y(-88)], [11.4, y(-85.6)], [12.2, y(-82.6)], [10.4, y(-80.6)], [8, y(-82)]], 0.5), vol: 0.8, pinta: false, sombraForca: 0.2, linha: false }); // nariz
  partes.push({ mat: 'pele', cor: PELE, forma: f.elipse(-14, y(-85), 3.2, 5), vol: 0.9, pinta: false }); // orelha
  partes.push({ mat: 'cabelo', cor: '#8a5a2c', forma: f.organica([[-15, y(-84)], [-12, y(-71)], [-4, y(-62)], [8, y(-61)], [17, y(-69)], [20, y(-82)], [14, y(-78)], [6, y(-75)], [-4, y(-75)], [-10, y(-79)]], 0.55), vol: 1.0, fluxoF: function (xx, yy) { return Math.atan2(yy + 78, (xx - 3) * 0.5) + 0.0; }, pincel: 1.4, variacao: 1.4 });
  partes.push({ mat: 'cabelo', cor: '#7a4a22', forma: f.organica([[-4, y(-76)], [3, y(-77.5)], [11, y(-77)], [15, y(-74.5)], [9, y(-73)], [3, y(-74.4)], [-3, y(-73.4)]], 0.5), vol: 0.5, fluxo: 0.15, pinta: false, linha: false });
  partes.push({ mat: 'tecido', cor: '#f08a24', textura: canelado, forma: f.organica([[-17, y(-96)], [-15, y(-110)], [-2, y(-117)], [14, y(-115)], [21, y(-104)], [20, y(-96)], [8, y(-99)], [-6, y(-99)]], 0.5), vol: 1.0, dobras: { ang: 0.1, freq: 1.2, amp: 0.6 }, fluxo: -1.2 });
  partes.push({ mat: 'tecido', cor: '#f5a040', textura: canelado, forma: f.tubo([[-17, y(-97), 4.6], [2, y(-99), 4.8], [20, y(-97), 4.6]]), vol: 0.9, fluxo: 0.05 });
  // --- braço da frente + mão no cabo ---
  partes.push({ mat: 'madeira', cor: '#a8723a', forma: f.tubo([[31, y(-50), 2.9], [34, y(-61), 2.9]]), vol: 0.9, fluxo: -1.32, pinta: false });
  partes.push({ mat: 'tecido', cor: '#df4a3d', textura: xadrez, forma: f.tubo([[20, y(-70), 9.5], [30, y(-63), 8.2], [31, y(-53), 7.4]]), vol: 0.9, dobras: { ang: 0.9, freq: 0.5, amp: 0.6 }, fluxo: 1.2 });
  partes.push({ mat: 'madeira', cor: '#a8723a', forma: f.tubo([[32, y(-50), 2.9], [37, y(-70), 2.8], [41, y(-84), 2.7]]), vol: 0.9, fluxo: -1.32, pinta: false, sombraForca: 0.4 });
  mao(32, y(-49), -1.3, 1.05).forEach(function (m) { partes.push(m); });
  return {
    w: 124, h: 130, ox: 52, oy: 120, seed: 5, contorno: 0.9, partes: partes,
    decalques: function (c) {
      c.save(); c.translate(0, B); c.lineCap = 'round'; c.lineJoin = 'round';
      function olho(ex, ey, dir) {
        c.beginPath(); c.moveTo(ex - 4.6, ey + 0.2); c.quadraticCurveTo(ex, ey - 5.4, ex + 4.6, ey + 0.4); c.quadraticCurveTo(ex, ey + 3.9, ex - 4.6, ey + 0.2); c.closePath();
        var g = c.createLinearGradient(0, ey - 4, 0, ey + 3.5); g.addColorStop(0, '#cfc9c0'); g.addColorStop(0.35, '#fffdf8'); g.addColorStop(1, '#ece3d6'); c.fillStyle = g; c.fill();
        c.save(); c.clip(); c.beginPath(); c.arc(ex + 0.9, ey - 0.3, 3.1, 0, 6.2832); var g2 = c.createRadialGradient(ex + 0.4, ey - 1.5, 0.3, ex + 0.9, ey - 0.3, 3.2); g2.addColorStop(0, '#b0804a'); g2.addColorStop(0.55, '#68401f'); g2.addColorStop(1, '#2c180a'); c.fillStyle = g2; c.fill();
        c.beginPath(); c.arc(ex + 1.1, ey - 0.2, 1.35, 0, 6.2832); c.fillStyle = '#0c0603'; c.fill(); c.fillStyle = 'rgba(255,255,255,0.95)'; c.beginPath(); c.arc(ex - 0.2, ey - 1.5, 0.95, 0, 6.2832); c.fill(); c.beginPath(); c.arc(ex + 2.2, ey + 1, 0.45, 0, 6.2832); c.fill();
        c.fillStyle = 'rgba(90,40,20,0.35)'; c.fillRect(ex - 5, ey - 5, 10, 2.6); c.restore();
        c.beginPath(); c.moveTo(ex - 4.8, ey + 0.3); c.quadraticCurveTo(ex, ey - 5.6, ex + 4.8, ey + 0.5); c.lineWidth = 1.5; c.strokeStyle = '#2a140a'; c.stroke();
        c.beginPath(); c.moveTo(ex - 4, ey + 2.4); c.quadraticCurveTo(ex, ey + 4.4, ex + 4, ey + 2.6); c.lineWidth = 0.7; c.strokeStyle = 'rgba(80,40,30,0.55)'; c.stroke();
      }
      olho(-2.5, -88.5, 1); olho(10.5, -88, 1);
      c.lineWidth = 3.1; c.strokeStyle = '#4a2a12'; c.beginPath(); c.moveTo(-7.4, -94.8); c.quadraticCurveTo(-2, -97.4, 3.6, -93.4); c.stroke(); c.beginPath(); c.moveTo(7, -93.6); c.quadraticCurveTo(12, -96.8, 16.2, -93.8); c.stroke();
      c.lineWidth = 0.9; c.strokeStyle = 'rgba(80,40,20,0.45)'; c.beginPath(); c.moveTo(-6.2, -92.4); c.quadraticCurveTo(-2, -94.4, 2, -91.4); c.moveTo(8, -91.6); c.quadraticCurveTo(12, -93.6, 15, -91.8); c.stroke();
      c.fillStyle = 'rgba(255,110,100,0.18)'; c.beginPath(); c.ellipse(-7, -79, 3.6, 2.2, 0, 0, 6.2832); c.ellipse(15, -79, 3.2, 2.2, 0, 0, 6.2832); c.fill();
      c.strokeStyle = '#3a1c0c'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(1.6, -71.6); c.quadraticCurveTo(6, -69.8, 10.4, -71.8); c.stroke(); // boca na barba
      // botões e linhas de costura
      c.fillStyle = '#f0e6d0'; for (var k = 0; k < 3; k++) { c.beginPath(); c.arc(3, -56 + k * 9, 1.25, 0, 6.2832); c.fill(); c.lineWidth = 0.5; c.strokeStyle = 'rgba(50,20,10,0.6)'; c.stroke(); }
      c.strokeStyle = 'rgba(90,15,10,0.55)'; c.lineWidth = 0.9; c.beginPath(); c.moveTo(3, -59); c.lineTo(3, -38.5); c.stroke();
      c.strokeStyle = 'rgba(30,18,10,0.5)'; c.lineWidth = 0.8; 
      c.strokeStyle = 'rgba(30,18,6,0.7)'; c.lineWidth = 0.9; c.strokeRect(-1.2, -36, 5.6, 5.6);
      c.restore();
    }
  };
}
