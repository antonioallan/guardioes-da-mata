// Personagem de TESTE para o chapéu do mago (fase 4.6A): cabeça anatômica (Anatomia.Cabeca + Rosto, mesma construção do Lenhador), barba em mechas, túnica e cajado simples.
// O corpo é provisório (só serve de escala); o objeto da fase é o chapéu. opc.chapeu: 'original' (medidas do desenho de teste) | 'calibrado' | 'nenhum'.
function magoTeste46A(fase, opc) {
  opc = opc || {};
  var P = Pintor, f = P.forma, B = Math.sin(fase * 6.2832) * 0.8, PELE = '#f0b88a', PELE_S = '#e6a374', y = function (v) { return v + B; };
  var CAB = Anatomia.Cabeca({ cx: 0, cy: y(-83), larg: 33, alt: 30, olhoW: 0.225, olhoH: 0.14, olhoY: -0.1, narizY: 0.17, expr: 'serio', topo: y(-100.5), queixo: y(-68.5), forma: { mandibula: 0.95, queixo: 0.95 } });
  var ROSTO = P.Rosto({ cx: 0, cy: y(-83), larg: 33, alt: 30, pele: PELE, pele2: PELE_S, expressao: 'serio', iris: '#2b6c9e', sobr: '#d8d6e4', olhoW: 0.225, olhoH: 0.14, olhoY: -0.1, narizY: 0.17, boca: { visivel: false }, sobrEsp: 0.07, marcos: CAB.marcos, anatomico: true, tintaFixa: 0 });
  var partes = [];
  var ref = Acessorios.referenciaCabeca(CAB);
  partes.push({ mat: 'madeira', cor: '#8a5a30', forma: f.tubo([[-36, y(-96), 2.2], [-33, y(-50), 2.5], [-31, y(2), 2.5]]), vol: 0.9, fluxo: 1.5, desgaste: 0.3 });
  partes.push({ mat: 'cristal', facetas: false, cor: '#7fe3ff', forma: f.elipse(-36.5, y(-103), 4.6, 6), vol: 1, pinta: false, sombraForca: 0.3, linha: false });
  partes.push({ mat: 'tecido', cor: '#4f54b0', forma: f.organica([[-26, y(-62)], [-12, y(-70)], [0, y(-71)], [12, y(-70)], [26, y(-62)], [32, y(-36)], [36, y(-10)], [38, y(4)], [0, y(8)], [-38, y(4)], [-36, y(-10)], [-32, y(-36)]], 0.5), vol: 1.0, dobras: { ang: 1.45, freq: 0.4, amp: 0.7 }, fluxo: 1.5 });
  partes.push({ mat: 'couro', cor: '#d9a63a', forma: f.tubo([[-25, y(-34), 2.6], [0, y(-32), 2.6], [25, y(-34), 2.6]]), vol: 0.8, desgaste: 0.1, fluxo: 0 });
  partes.push({ mat: 'tecido', cor: '#5a60bc', regiao: 'braco-e', forma: f.tubo([[-24, y(-62), 6.8], [-32, y(-48), 6], [-36, y(-34), 5.2]]), vol: 0.85, dobras: { ang: 0.4, freq: 0.5, amp: 0.5 }, fluxo: 1.7 });
  partes.push({ mat: 'tecido', cor: '#4a4fa6', regiao: 'braco-d', forma: f.tubo([[24, y(-62), 6.8], [32, y(-50), 6], [38, y(-62), 5.2]]), vol: 0.85, dobras: { ang: -0.4, freq: 0.5, amp: 0.5 }, fluxo: -1.2 });
  partes.push({ mat: 'pele', cor: PELE, forma: f.elipse(-36, y(-33), 4.4, 4.2), vol: 0.9, pinta: false });
  partes.push({ mat: 'pele', cor: PELE, forma: f.elipse(38.5, y(-65), 4.2, 4), vol: 0.9, pinta: false });
  partes.push({ mat: 'couro', cor: '#4a2c1a', forma: f.organica([[-24, y(0)], [-8, y(0)], [-6, y(6)], [-26, y(6)]], 0.35), vol: 0.7 });
  partes.push({ mat: 'couro', cor: '#4a2c1a', forma: f.organica([[8, y(0)], [24, y(0)], [26, y(6)], [6, y(6)]], 0.35), vol: 0.7 });
  partes.push({ mat: 'pele', cor: PELE_S, forma: f.tubo([[0, y(-76), 6], [0, y(-68), 7]]), vol: 0.8, pinta: false });
  partes.push.apply(partes, ROSTO.altura);
  partes.push({ mat: 'pele', usaRelevo: true, anatomia: CAB.anat, textura: ROSTO.tinta, cor: PELE, forma: CAB.forma, caixa: CAB.forma.caixa, massas: CAB.massas, geoSuave: { escala: 1.8, raio: 2.6, calor: 0.08, rubor: 0.2, sombra: 1 }, vol: 1.1, eixo: 1.4 });
  partes.push.apply(partes, ROSTO.feicoes);
  // cabelo branco nas laterais e barba em mechas
  var N = P.Cabelo, Rz = function (x, yy, ang, len, larg, curva) { return { x: x, y: y(yy), ang: ang, len: len, larg: larg, curva: curva || 0 }; };
  N.grupo([Rz(-15, -88, 1.9, 22, 5), Rz(15, -88, 1.25, 22, 5)], { seed: 41, cores: ['#d8d6e4', '#e8e6f0'], gravidade: 0.3, gancho: 0.4, passos: 6, pBrilho: 0.5 }).forEach(function (m) { partes.push(m); });
  N.grupo([Rz(-12, -76, 1.8, 26, 6), Rz(-6, -72, 1.65, 34, 6.6), Rz(0, -70, 1.57, 40, 7), Rz(6, -72, 1.48, 34, 6.6), Rz(12, -76, 1.35, 26, 6), Rz(-3, -76, 1.6, 22, 5), Rz(4, -76, 1.55, 22, 5)], { seed: 43, cores: ['#e8e6f0', '#f6f5fb', '#d8d6e4'], gravidade: 0.12, gancho: 0.6, passos: 7, pBrilho: 0.6 }).forEach(function (m) { partes.push(m); });
  N.grupo([Rz(-2, -77, 2.9, 11, 3.6, -0.05), Rz(2, -77, 0.25, 11, 3.6, 0.05)], { seed: 47, cores: ['#f6f5fb'], gravidade: 0.05, gancho: 0.4, passos: 5, pBrilho: 0.4 }).forEach(function (m) { partes.push(m); });
  var chapeu = null;
  if (opc.chapeu !== 'nenhum') { chapeu = Acessorios.chapeuMago(ref, opc.chapeu === 'original' ? Acessorios.ORIGINAL : Object.assign({}, Acessorios.CALIBRADO, opc.chapeuParametros || {}), opc.estilo); chapeu.partes.forEach(function (m) { partes.push(m); }); }
  return { w: 150, h: 190, ox: 75, oy: 160, seed: 7, contorno: 0.9, partes: partes, chapeu: chapeu, referencia: ref, decalques: function (c) { c.save(); c.translate(0, B); c.fillStyle = '#ffe27a'; [[-8, -20], [10, -12], [-2, -4], [16, -24]].forEach(function (s) { c.beginPath(); c.arc(s[0], s[1], 0.9, 0, 6.2832); c.fill(); }); c.restore(); } };
}
