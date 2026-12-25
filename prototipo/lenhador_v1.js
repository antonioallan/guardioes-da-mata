// Protótipo: Lenhador desenhado pelo motor Pintor (não faz parte do jogo ainda).
function lenhadorV1(fase) {
  var P = PintorV1, f = P.forma, a = Math.sin(fase * 6.2832) * 7, bob = -Math.abs(Math.sin(fase * 6.2832)) * 1.6;
  function bota(fx) { return f.organica([[fx - 10, -7], [fx - 6, -13], [fx + 3, -12], [fx + 12, -4], [fx + 12, 3], [fx - 9, 3]]); }
  var xadrez = function (x, y, al) { var s = Math.sin(x * 0.62) > 0.2 ? 1 : 0, t = Math.sin(y * 0.62) > 0.2 ? 1 : 0, k = 1 - 0.26 * s - 0.26 * t + 0.22 * s * t; return [al[0] * k, al[1] * k * (1 - 0.1 * (s + t)), al[2] * k * (1 - 0.1 * (s + t))]; };
  var partes = [
    { mat: 'madeira', cor: '#9a6a36', forma: f.capsula(30, -50 + bob, 45, -102 + bob, 2.8, 2.8), vol: 0.9, fluxo: -1.28 },
    { mat: 'metal', cor: '#4f5b6c', forma: f.organica([[38, -100 + bob], [44, -110 + bob], [55, -115 + bob], [63, -109 + bob], [62, -94 + bob], [54, -82 + bob], [45, -80 + bob], [41, -88 + bob]], 0.42), vol: 0.55, eixo: -0.5, blur: 0.5 },
    { mat: 'metal', cor: '#a9b4c4', forma: f.organica([[56, -112 + bob], [63, -108 + bob], [62, -94 + bob], [55, -83 + bob], [53, -90 + bob], [58, -100 + bob]], 0.4), vol: 0.4, pinta: false, sombra: false },
    { mat: 'tecido', cor: '#34588a', forma: f.capsula(-6, -31 + bob, -6 - a, -8, 8.5, 7), vol: 0.9, fluxo: 1.57 },
    { mat: 'couro', cor: '#5a3a26', forma: bota(-6 - a), vol: 0.8 },
    { mat: 'tecido', cor: '#3a5e94', forma: f.capsula(9, -31 + bob, 9 + a, -8, 9, 7.5), vol: 0.9, fluxo: 1.57 },
    { mat: 'couro', cor: '#654230', forma: bota(9 + a), vol: 0.8 },
    { mat: 'pele', cor: '#f0b88a', forma: f.elipse(-28, -40 + bob, 6.4, 6.6), vol: 1 },
    { mat: 'tecido', cor: '#d8453a', textura: xadrez, forma: f.capsula(-21, -67 + bob, -28, -46 + bob, 8.5, 7), vol: 0.9, fluxo: 1.9 },
    { mat: 'tecido', cor: '#d8453a', textura: xadrez, forma: f.organica([[-22, -70 + bob], [-6, -79 + bob], [12, -78 + bob], [24, -67 + bob], [25, -45 + bob], [19, -28 + bob], [0, -23 + bob], [-18, -28 + bob], [-25, -47 + bob]]), vol: 1.1, eixo: 1.5 },
    { mat: 'couro', cor: '#4a2e1c', forma: f.capsula(-21, -31 + bob, 21, -31 + bob, 3.6, 3.6), vol: 0.9, fluxo: 0 },
    { mat: 'metal', cor: '#c9a85a', forma: f.elipse(2, -31 + bob, 5.2, 4.6), vol: 1 },
    { mat: 'pele', cor: '#f0b88a', forma: f.elipse(3, -87 + bob, 16.5, 17.5), vol: 1.1 },
    { mat: 'pele', cor: '#eaa878', forma: f.elipse(12, -84 + bob, 4.2, 3.8), vol: 1, pinta: false },
    { mat: 'couro', cor: '#8a5a2c', forma: f.organica([[-14, -82 + bob], [-10, -71 + bob], [-1, -62 + bob], [11, -63 + bob], [18, -72 + bob], [20, -83 + bob], [11, -76 + bob], [1, -74 + bob], [-8, -77 + bob]]), vol: 1.0, variacao: 1.6, eixo: 1.57, fluxo: 1.57 },
    { mat: 'tecido', cor: '#f08a24', forma: f.organica([[-18, -93 + bob], [-15, -108 + bob], [2, -114 + bob], [18, -108 + bob], [20, -93 + bob], [8, -97 + bob], [-6, -97 + bob]]), vol: 1.0, eixo: 0 },
    { mat: 'tecido', cor: '#f5a040', forma: f.capsula(-17, -94 + bob, 19, -94 + bob, 4.4, 4.4), vol: 0.9, fluxo: 0.05 },
    { mat: 'madeira', cor: '#9a6a36', forma: f.capsula(30, -50 + bob, 35, -64 + bob, 2.9, 2.9), vol: 0.9, fluxo: -1.28, pinta: false },
    { mat: 'tecido', cor: '#e0483c', textura: xadrez, forma: f.capsula(19, -68 + bob, 31, -53 + bob, 9, 7.6), vol: 0.95, fluxo: 0.9 },
    { mat: 'pele', cor: '#f0b88a', forma: f.elipse(33, -50 + bob, 7, 6.8), vol: 1 }
  ];
  return {
    w: 124, h: 128, ox: 52, oy: 118, seed: 5, contorno: 1.4, partes: partes,
    decalques: function (c) {
      c.save(); c.translate(0, bob);
      [[-3, -88], [10, -88.5]].forEach(function (e, i) {
        c.beginPath(); c.ellipse(e[0], e[1], 4.4, 5.2, 0, 0, 6.2832); var g = c.createLinearGradient(0, e[1] - 5, 0, e[1] + 5); g.addColorStop(0, '#d8d6d0'); g.addColorStop(0.4, '#fffefa'); g.addColorStop(1, '#efe6da'); c.fillStyle = g; c.fill(); c.lineWidth = 0.9; c.strokeStyle = 'rgba(40,20,10,0.6)'; c.stroke();
        c.beginPath(); c.ellipse(e[0] + 1.3, e[1] + 0.4, 2.7, 3.2, 0, 0, 6.2832); var g2 = c.createRadialGradient(e[0] + 1, e[1] - 1, 0.3, e[0] + 1.3, e[1] + 0.4, 3.2); g2.addColorStop(0, '#9a6a3c'); g2.addColorStop(0.6, '#5a3820'); g2.addColorStop(1, '#2a160a'); c.fillStyle = g2; c.fill();
        c.beginPath(); c.arc(e[0] + 1.5, e[1] + 0.6, 1.2, 0, 6.2832); c.fillStyle = '#120804'; c.fill();
        c.beginPath(); c.arc(e[0] + 0.3, e[1] - 1.2, 1.0, 0, 6.2832); c.fillStyle = 'rgba(255,255,255,0.95)'; c.fill();
        c.lineCap = 'round'; c.lineWidth = 1.9; c.strokeStyle = '#3a2010'; c.beginPath(); c.moveTo(e[0] - 4.6, e[1] - 1.8); c.quadraticCurveTo(e[0], e[1] - 6.2, e[0] + 4.6, e[1] - 2.2); c.stroke();
        c.lineWidth = 3; c.strokeStyle = '#4a2a12'; c.beginPath(); if (i === 0) { c.moveTo(e[0] - 5, e[1] - 6); c.lineTo(e[0] + 4.6, e[1] - 9.6); } else { c.moveTo(e[0] - 4.6, e[1] - 9.4); c.lineTo(e[0] + 5.4, e[1] - 6.4); } c.stroke();
      });
      c.restore();
    }
  };
}
