// Protótipo: torre da Iara (pedra, água, cristal, pele, cabelo, tecido) no motor Pintor.
function iaraV1(fase) {
  var P = PintorV1, f = P.forma, bob = Math.sin(fase * 6.2832) * 1.2;
  function cristal(x, h, w, incl) { return f.poligono([[x - w, 0], [x - w * 0.5 + incl, -h * 0.82], [x + incl, -h], [x + w * 0.55 + incl, -h * 0.8], [x + w, 0]]); }
  var escamas = function (x, y, al) { var k = 0.86 + 0.2 * Math.abs(Math.sin(x * 0.9 + (Math.floor(y / 3.5) % 2) * 1.57)) * Math.abs(Math.sin(y * 0.9)); return [al[0] * k, al[1] * k, al[2] * k]; };
  var partes = [
    { mat: 'pedra', cor: '#8c8880', forma: f.organica([[-42, 6], [-30, -8], [0, -13], [30, -8], [42, 6], [30, 18], [0, 22], [-30, 18]]), vol: 0.55, blur: 0.6 },
    { mat: 'agua', cor: '#2f9fd6', forma: f.organica([[-33, 5], [-22, -5], [0, -8], [22, -5], [33, 5], [22, 13], [0, 16], [-22, 13]]), vol: 0.18, pinta: false, sombraForca: 0.3 },
    { mat: 'cristal', cor: '#7ad8f0', forma: cristal(-34, 30, 5.5, -2), vol: 1, pinta: false },
    { mat: 'cristal', cor: '#8ee0f6', forma: cristal(34, 34, 6, 2), vol: 1, pinta: false },
    { mat: 'cristal', cor: '#6ac8ea', forma: cristal(-18, 22, 5, -2), vol: 1, pinta: false },
    { mat: 'cristal', cor: '#9ae6f8', forma: cristal(20, 26, 5, 2), vol: 1, pinta: false },
    { mat: 'pedra', cor: '#9a968c', forma: f.organica([[-20, 2], [-14, -9], [2, -12], [18, -8], [22, 2], [10, 7], [-8, 7]]), vol: 0.8 },
    { mat: 'tecido', cor: '#1d3a8a', forma: f.organica([[-15, -64 + bob], [-27, -42], [-24, -18], [-12, -8], [12, -8], [24, -18], [27, -42], [15, -64 + bob]]), vol: 1.0, fluxo: 1.45 },
    { mat: 'couro', cor: '#2fb8a2', textura: escamas, forma: f.organica([[6, -10], [24, -12], [38, -28 + bob], [36, -48 + bob], [30, -56 + bob], [29, -40 + bob], [22, -26], [6, -22]]), vol: 0.9, fluxo: 0.9 },
    { mat: 'cristal', cor: '#58e0c8', forma: f.poligono([[34, -52 + bob], [47, -64 + bob], [43, -46 + bob], [37, -40 + bob]]), vol: 1, pinta: false },
    { mat: 'tecido', cor: '#25c0a8', forma: f.organica([[-11, -39], [0, -43], [11, -39], [12, -16], [0, -10], [-12, -16]]), vol: 1.0, eixo: 1.5 },
    { mat: 'pele', cor: '#f8d2aa', forma: f.capsula(-9, -34, -14, -19, 5.2, 4.5), vol: 1 },
    { mat: 'pele', cor: '#f8d2aa', forma: f.capsula(9, -34, 13, -20, 5.2, 4.5), vol: 1 },
    { mat: 'cristal', cor: '#ffeef8', forma: f.elipse(0, -18, 5.2, 5.2), vol: 1, pinta: false, sombraForca: 0.2 },
    { mat: 'pele', cor: '#fbd9b4', forma: f.elipse(0, -50 + bob, 14, 15), vol: 1.1 },
    { mat: 'tecido', cor: '#26479e', forma: f.organica([[-16, -52 + bob], [-14, -68 + bob], [0, -72 + bob], [14, -68 + bob], [16, -52 + bob], [8, -60 + bob], [0, -62 + bob], [-8, -60 + bob]]), vol: 0.9, fluxo: 1.57 },
    { mat: 'tecido', cor: '#ff7aa8', forma: f.elipse(-11, -65 + bob, 4.2, 4.2), vol: 1, pinta: false },
    { mat: 'tecido', cor: '#ffe14d', forma: f.elipse(-3, -69 + bob, 4, 4), vol: 1, pinta: false },
    { mat: 'tecido', cor: '#8affd8', forma: f.elipse(6, -69 + bob, 4, 4), vol: 1, pinta: false },
    { mat: 'tecido', cor: '#c58aff', forma: f.elipse(13, -64 + bob, 4, 4), vol: 1, pinta: false }
  ];
  return { w: 100, h: 124, ox: 50, oy: 96, seed: 9, contorno: 1.4, partes: partes,
    decalques: function (c) {
      c.save(); c.translate(0, bob);
      [-5.6, 5.6].forEach(function (x) {
        c.beginPath(); c.ellipse(x, -51, 3.7, 4.5, 0, 0, 6.2832); c.fillStyle = '#fffdf8'; c.fill(); c.lineWidth = 0.8; c.strokeStyle = 'rgba(40,20,20,0.55)'; c.stroke();
        c.beginPath(); c.ellipse(x + 0.5, -50.6, 2.5, 3.1, 0, 0, 6.2832); var g = c.createRadialGradient(x, -52, 0.3, x + 0.5, -50.6, 3.1); g.addColorStop(0, '#6ac0ee'); g.addColorStop(0.6, '#1f6aa8'); g.addColorStop(1, '#0a2a50'); c.fillStyle = g; c.fill();
        c.beginPath(); c.arc(x + 0.7, -50.4, 1.1, 0, 6.2832); c.fillStyle = '#05101c'; c.fill(); c.beginPath(); c.arc(x - 0.4, -52, 0.9, 0, 6.2832); c.fillStyle = '#fff'; c.fill();
        c.lineCap = 'round'; c.lineWidth = 1.6; c.strokeStyle = '#1a1030'; c.beginPath(); c.moveTo(x - 4, -53.6); c.quadraticCurveTo(x, -57, x + 4, -54); c.stroke();
        c.lineWidth = 1.1; c.strokeStyle = '#3a2418'; c.beginPath(); c.moveTo(x - 3.6, -58); c.quadraticCurveTo(x, -60, x + 3.8, -57.6); c.stroke();
      });
      c.lineCap = 'round'; c.strokeStyle = '#b8505a'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-3.2, -41); c.quadraticCurveTo(0, -38.6, 3.2, -41); c.stroke();
      c.fillStyle = 'rgba(255,120,120,0.28)'; c.beginPath(); c.ellipse(-8.4, -44, 3, 2, 0, 0, 6.2832); c.ellipse(8.4, -44, 3, 2, 0, 0, 6.2832); c.fill();
      c.restore();
    } };
}
