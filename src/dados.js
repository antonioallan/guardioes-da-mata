// Todos os números de balanceamento e conteúdo do jogo.
var CA = 'cacador', MO = 'motoqueiro', LE = 'lenhador', DR = 'drone', ME = 'mecanico', TR = 'trator';
function g(t, n, i, a, c) { return { t: t, n: n, i: i, a: a || 0, c: c || 0 }; }

var DADOS = {
  passo: 1 / 60,
  vidas: 20,
  contagemOnda: 20,
  vendaPct: 0.6,
  dificuldades: { facil: 0.8, normal: 1, dificil: 1.25 },
  nomesDif: { facil: 'Fácil', normal: 'Normal', dificil: 'Difícil' },

  torres: {
    saci: {
      nome: 'Saci', tipoDano: 'fisico', ar: true, custo: [70, 110, 160], dano: [8, 14, 22], int: [0.7, 0.7, 0.7], alc: [150, 165, 180],
      vproj: 520,
      esp: [
        { id: 'redemoinho', nome: 'Redemoinho', custo: 250, dano: 30, int: 0.7, alc: 190, cd: 8, alvos: 4, empurrao: 90, desc: 'Dano 30. A cada 8 s empurra até 4 inimigos 90 px para trás.' },
        { id: 'trapaceiro', nome: 'Trapaceiro', custo: 250, dano: 34, int: 0.7, alc: 190, chance: 0.2, moedas: 2, desc: 'Dano 34. 20% de chance por acerto de roubar 2 moedas.' }
      ]
    },
    iara: {
      nome: 'Iara', tipoDano: 'magico', ar: true, custo: [100, 160, 240], dano: [20, 38, 64], int: [1.5, 1.5, 1.5], alc: [140, 155, 170],
      vproj: 420,
      esp: [
        { id: 'canto', nome: 'Canto', custo: 320, dano: 80, int: 1.5, alc: 180, cd: 9, alvos: 4, para: 2.5, desc: 'Dano 80. A cada 9 s paralisa até 4 inimigos por 2,5 s.' },
        { id: 'correnteza', nome: 'Correnteza', custo: 320, dano: 75, int: 1.5, alc: 180, saltos: 3, perda: 0.25, desc: 'Dano 75. Salta para mais 3 alvos, perdendo 25% por salto.' }
      ]
    },
    boitata: {
      nome: 'Boitatá', tipoDano: 'fisico', ar: false, custo: [125, 200, 300], dano: [32, 58, 100], int: [2.6, 2.6, 2.6], alc: [160, 175, 190],
      raio: 55, vproj: 380,
      esp: [
        { id: 'queimada', nome: 'Queimada', custo: 380, dano: 125, int: 2.6, alc: 200, raio: 55, fogoT: 4, fogoDps: 20, desc: 'Dano 125 em área e fogo no chão por 4 s (20 por s).' },
        { id: 'olho', nome: 'Olho de Fogo', custo: 380, dano: 340, int: 3, alc: 210, raio: 0, bonusChefe: 0.5, desc: 'Alvo único. 340 de dano a cada 3 s, +50% em chefes.' }
      ]
    },
    caipora: {
      nome: 'Caipora', tipoDano: 'fisico', ar: false, custo: [70, 110, 160], n: [3, 3, 3], vida: [50, 90, 150], dps: [4, 7, 11],
      reuniao: 120, volta: 10, alc: [120, 120, 120],
      esp: [
        { id: 'manada', nome: 'Manada', custo: 250, n: 5, vida: 170, dps: 12, alc: 120, desc: '5 queixadas com 170 de vida e 12 de dano por s.' },
        { id: 'onca', nome: 'Onça', custo: 250, n: 2, vida: 420, dps: 32, alc: 120, desc: '2 onças com 420 de vida e 32 de dano por s.' }
      ]
    }
  },

  heroi: { nome: 'Curupira', vida: 350, dps: 22, vel: 110, volta: 15, bonusNivel: 0.15, xp: [0, 80, 200, 380, 600], assobioCd: 12, assobioRaio: 120, assobioAtord: 1.5, regen: 10, raioCaca: 80 },

  magias: [
    { id: 'pegadas', nome: 'Pegadas Trocadas', cd: 45, raio: 110, tempo: 4, tempoChefe: 1.5, desc: 'Inimigos num raio de 110 andam para trás por 4 s (chefes: 1,5 s).' },
    { id: 'mula', nome: 'Mula sem Cabeça', cd: 60, dano: 120, vel: 420, desc: 'Corre pelo caminho, do fim para o início, causando 120 de dano em cada inimigo terrestre.' }
  ],

  aliados: {
    mapinguari: { nome: 'Mapinguari', chefeFase: 1, atord: 4, desc: 'Rugido que atordoa todos os inimigos por 4 s.' },
    minhocao: { nome: 'Minhocão', chefeFase: 3, dano: 400, raio: 100, desc: 'Surge no ponto escolhido e causa 400 de dano num raio de 100.' },
    lobisomem: { nome: 'Lobisomem', chefeFase: 5, vida: 800, dps: 60, tempo: 15, desc: 'Luta no ponto escolhido por 15 s, com 800 de vida e 60 de dano por s.' }
  },

  inimigos: {
    cacador:    { nome: 'Caçador',    vida: 60,  vel: 45, arm: 0,    res: 0,    moedas: 8,  vidas: 1, dps: 4,  ar: false },
    motoqueiro: { nome: 'Motoqueiro', vida: 45,  vel: 90, arm: 0,    res: 0,    moedas: 9,  vidas: 1, dps: 3,  ar: false },
    lenhador:   { nome: 'Lenhador',   vida: 160, vel: 38, arm: 0.5,  res: 0,    moedas: 18, vidas: 1, dps: 9,  ar: false },
    drone:      { nome: 'Drone',      vida: 70,  vel: 60, arm: 0,    res: 0.2,  moedas: 13, vidas: 1, dps: 0,  ar: true },
    mecanico:   { nome: 'Mecânico',   vida: 110, vel: 42, arm: 0,    res: 0.4,  moedas: 20, vidas: 1, dps: 4,  ar: false, cura: 12, curaRaio: 90 },
    trator:     { nome: 'Trator',     vida: 600, vel: 25, arm: 0.3,  res: 0,    moedas: 52, vidas: 3, dps: 25, ar: false },
    // Chefes
    mapinguari: { nome: 'Mapinguari', boss: true, vida: 2200, vel: 22, arm: 0, res: 0, moedas: 100, vidas: 20, dps: 30, ar: false, rugidoCd: 10, rugidoRaio: 200, silencio: 3 },
    minhocao:   { nome: 'Minhocão',   boss: true, vida: 2800, vel: 24, arm: 0, res: 0, moedas: 150, vidas: 20, dps: 35, ar: false, mergulhoCd: 9, mergulhoT: 2, pulo: 150 },
    lobisomem:  { nome: 'Lobisomem',  boss: true, vida: 3500, vel: 30, arm: 0, res: 0, moedas: 200, vidas: 20, dps: 45, ar: false, furia: 0.4, cura: 30 },
    cuca:       { nome: 'Cuca',       boss: true, vida: 6000, vel: 20, arm: 0, res: 0, moedas: 400, vidas: 20, dps: 50, ar: false, sapoCd: 12, sapoT: 5, sapoToques: 4, invocaCd: 15, copiasCd: 14 },
    cuca_falsa: { nome: 'Cuca falsa', vida: 120, vel: 26, arm: 0, res: 0, moedas: 0, vidas: 1, dps: 5, ar: false, falsa: true }
  },

  melhorias: [
    { id: 'saci', nome: 'Estilingue Afiado', desc: 'Dano das torres Saci', niv: [0.08, 0.12, 0.15], custo: [1, 2, 3] },
    { id: 'iara', nome: 'Canto Cristalino', desc: 'Dano das torres Iara', niv: [0.08, 0.12, 0.15], custo: [1, 2, 3] },
    { id: 'boitata', nome: 'Brasa Viva', desc: 'Dano das torres Boitatá', niv: [0.08, 0.12, 0.15], custo: [1, 2, 3] },
    { id: 'caipora', nome: 'Queixadas Valentes', desc: 'Vida e dano dos animais da Caipora', niv: [0.08, 0.12, 0.15], custo: [1, 2, 3] },
    { id: 'curupira', nome: 'Pés Virados', desc: 'Vida e dano do Curupira', niv: [0.08, 0.12, 0.15], custo: [1, 2, 3] },
    { id: 'magias', nome: 'Encantos Rápidos', desc: 'Reduz a recarga das magias', niv: [0.08, 0.12, 0.15], custo: [1, 2, 3] }
  ],

  regioes: {
    amazonia: { nome: 'Amazônia', chao: '#43a047', chao2: '#4fb653', caminho: '#c99a5b', borda: '#7a5424', agua: '#3aa0c4', musica: 0 },
    pantanal: { nome: 'Pantanal', chao: '#9bbf4a', chao2: '#a9cc58', caminho: '#d8bd7a', borda: '#8a6d34', agua: '#3f9fb8', musica: 1 },
    sertao:   { nome: 'Sertão', chao: '#dfb560', chao2: '#e8c373', caminho: '#c47a45', borda: '#7d4724', agua: '#4a9bb0', musica: 2 },
    serra:    { nome: 'Serra', chao: '#6fa583', chao2: '#7bb38f', caminho: '#a9a79a', borda: '#5a5a52', agua: '#5aa6c4', musica: 3 }
  },

  fases: [
    { nome: 'Beira do Igarapé', dureza: 1, regiao: 'amazonia', moedas: 240, novidade: 'Caçador e Motoqueiro',
      caminhos: [[[-30, 170], [1040, 170], [1040, 360], [240, 360], [240, 550], [1310, 550]]],
      pontos: [[60, 90], [60, 230], [170, 580], [180, 480], [300, 440], [900, 260], [1100, 290]],
      ondas: [
        [g(CA, 5, 1.6)],
        [g(CA, 7, 1.4)],
        [g(CA, 6, 1.2), g(MO, 3, 1, 8)],
        [g(MO, 8, 0.9)],
        [g(CA, 10, 1), g(MO, 4, 1.2, 6)],
        [g(CA, 8, 0.9), g(MO, 6, 0.8, 10), g(CA, 6, 1, 18)],
        [g(MO, 10, 0.7), g(CA, 12, 0.8, 8)],
        [g(CA, 14, 0.8), g(MO, 10, 0.8, 4), g(CA, 10, 0.7, 20)]
      ] },
    { nome: 'Clareira Antiga', dureza: 1, regiao: 'amazonia', moedas: 260, novidade: 'Lenhador; chefe Mapinguari', chefe: 'mapinguari',
      caminhos: [[[-30, 560], [180, 560], [180, 200], [480, 200], [480, 520], [780, 520], [780, 160], [1080, 160], [1080, 600], [1310, 600]]],
      pontos: [[60, 460], [110, 620], [330, 270], [540, 380], [630, 450], [710, 370], [930, 230], [1000, 600], [1010, 100]],
      ondas: [
        [g(CA, 6, 1.5)],
        [g(CA, 5, 1.3), g(MO, 4, 1, 6)],
        [g(LE, 3, 2.5), g(CA, 6, 1.2, 4)],
        [g(MO, 10, 0.8)],
        [g(LE, 5, 2), g(CA, 8, 1, 3)],
        [g(CA, 10, 0.8), g(MO, 6, 0.9, 9), g(LE, 3, 2, 12)],
        [g(LE, 8, 1.8), g(MO, 6, 0.8, 12)],
        [g(CA, 14, 0.7), g(LE, 5, 1.6, 8), g(MO, 8, 0.7, 16)],
        [g(LE, 10, 1.5), g(CA, 12, 0.7, 6), g(MO, 8, 0.7, 22)],
        [g('mapinguari', 1, 0, 2), g(LE, 6, 1.6, 4), g(CA, 14, 0.7, 6), g(MO, 8, 0.8, 14)]
      ] },
    { nome: 'Campo Alagado', dureza: 1.5, regiao: 'pantanal', moedas: 280, novidade: 'Drone',
      caminhos: [
        [[-30, 150], [420, 150], [420, 400], [760, 400], [760, 200], [1100, 200], [1100, 520], [1310, 520]],
        [[-30, 620], [420, 620], [420, 400], [760, 400], [760, 200], [1100, 200], [1100, 520], [1310, 520]]],
      pontos: [[60, 90], [60, 520], [360, 470], [480, 260], [480, 530], [690, 250], [820, 330], [950, 270], [1160, 380]],
      ondas: [
        [g(CA, 5, 1.6, 0, 0), g(CA, 5, 1.6, 0.8, 1)],
        [g(MO, 4, 1.2, 0, 0), g(CA, 6, 1.2, 2, 1)],
        [g(DR, 3, 1.5, 0, 0), g(DR, 3, 1.5, 0.7, 1)],
        [g(LE, 3, 2, 0, 0), g(LE, 3, 2, 1, 1), g(CA, 6, 1, 5, 0)],
        [g(DR, 5, 1, 0, 0), g(MO, 6, 0.9, 2, 1), g(CA, 6, 1, 6, 0)],
        [g(LE, 5, 1.6, 0, 0), g(DR, 6, 1, 3, 1), g(CA, 8, 0.8, 8, 1)],
        [g(MO, 8, 0.8, 0, 0), g(MO, 8, 0.8, 0.4, 1), g(DR, 6, 0.9, 8, 0)],
        [g(LE, 6, 1.5, 0, 1), g(LE, 6, 1.5, 0.7, 0), g(DR, 8, 0.9, 6, 1), g(CA, 8, 0.7, 12, 0)],
        [g(DR, 10, 0.8, 0, 0), g(DR, 8, 0.8, 1, 1), g(LE, 6, 1.4, 8, 0), g(MO, 8, 0.7, 14, 1)],
        [g(LE, 8, 1.3, 0, 0), g(LE, 8, 1.3, 0.6, 1), g(DR, 10, 0.7, 5, 0), g(MO, 10, 0.7, 12, 1), g(CA, 10, 0.6, 18, 0)]
      ] },
    { nome: 'Baía do Minhocão', dureza: 1.3, regiao: 'pantanal', moedas: 300, novidade: 'Mecânico; chefe Minhocão', chefe: 'minhocao',
      caminhos: [[[-30, 400], [700, 400], [700, 180], [1020, 180], [1020, 580], [480, 580], [480, 300], [-30, 300]]],
      pontos: [[60, 460], [410, 240], [560, 300], [590, 460], [760, 310], [870, 250], [870, 510], [950, 430], [950, 120], [950, 640]],
      ondas: [
        [g(CA, 8, 1.2)],
        [g(MO, 8, 0.9), g(CA, 6, 1.1, 8)],
        [g(LE, 5, 2), g(ME, 2, 3, 6)],
        [g(DR, 6, 1.1), g(CA, 8, 1, 8)],
        [g(ME, 3, 2.5), g(LE, 5, 1.8, 4), g(CA, 8, 0.9, 12)],
        [g(MO, 12, 0.6), g(DR, 6, 1, 10)],
        [g(LE, 8, 1.5), g(ME, 4, 2.2, 6), g(DR, 6, 1, 12)],
        [g(CA, 16, 0.6), g(ME, 4, 2, 8), g(MO, 8, 0.7, 14)],
        [g(DR, 12, 0.7), g(LE, 8, 1.4, 5), g(ME, 4, 2, 10)],
        [g(LE, 10, 1.3), g(MO, 10, 0.7, 8), g(ME, 6, 1.8, 12), g(DR, 8, 0.8, 16)],
        [g(CA, 20, 0.55), g(LE, 10, 1.2, 4), g(ME, 6, 1.6, 10), g(DR, 10, 0.7, 16)],
        [g('minhocao', 1, 0, 3), g(LE, 10, 1.2, 2), g(ME, 6, 1.6, 8), g(DR, 10, 0.7, 10), g(MO, 10, 0.6, 16)]
      ] },
    { nome: 'Estrada de Mandacaru', dureza: 1.7, regiao: 'sertao', moedas: 320, novidade: 'Trator',
      caminhos: [
        [[300, -30], [300, 170], [860, 170], [860, 400], [420, 400], [420, 540], [-30, 540]],
        [[1310, 620], [860, 620], [860, 400], [420, 400], [420, 540], [-30, 540]]],
      pontos: [[240, 100], [280, 480], [340, 400], [360, 90], [470, 530], [790, 320], [800, 530], [920, 470], [920, 330], [1180, 550]],
      ondas: [
        [g(CA, 6, 1.5, 0, 0), g(CA, 6, 1.5, 0.7, 1)],
        [g(MO, 6, 0.9, 0, 0), g(MO, 6, 0.9, 0.4, 1)],
        [g(LE, 4, 2, 0, 0), g(LE, 4, 2, 1, 1), g(CA, 8, 1, 6, 0)],
        [g(TR, 1, 0, 0, 0), g(CA, 10, 1, 3, 1)],
        [g(DR, 6, 1, 0, 0), g(ME, 3, 2.2, 2, 1), g(LE, 5, 1.6, 8, 0)],
        [g(MO, 10, 0.7, 0, 0), g(LE, 6, 1.6, 2, 1), g(TR, 1, 0, 12, 0)],
        [g(TR, 2, 6, 0, 1), g(CA, 12, 0.8, 2, 0), g(DR, 6, 1, 10, 1)],
        [g(LE, 8, 1.3, 0, 0), g(LE, 8, 1.3, 0.5, 1), g(ME, 4, 2, 8, 0), g(MO, 8, 0.7, 12, 1)],
        [g(TR, 2, 5, 0, 0), g(DR, 10, 0.8, 3, 1), g(ME, 4, 2, 10, 0), g(CA, 12, 0.7, 12, 1)],
        [g(TR, 3, 5, 0, 1), g(LE, 10, 1.2, 2, 0), g(MO, 10, 0.7, 8, 1), g(DR, 8, 0.8, 14, 0)],
        [g(TR, 2, 4, 0, 0), g(TR, 2, 4, 1, 1), g(ME, 6, 1.6, 6, 0), g(DR, 12, 0.7, 6, 1), g(LE, 8, 1.2, 18, 0)],
        [g(TR, 4, 4, 0, 1), g(TR, 3, 4, 2, 0), g(LE, 12, 1.1, 6, 0), g(ME, 6, 1.6, 8, 1), g(DR, 12, 0.6, 14, 1), g(MO, 12, 0.5, 20, 0)]
      ] },
    { nome: 'Noite de Lua Cheia', dureza: 1.1, regiao: 'sertao', noite: true, moedas: 340, novidade: 'Chefe Lobisomem', chefe: 'lobisomem',
      caminhos: [
        [[-30, 360], [300, 360], [300, 170], [800, 170], [800, 360], [1040, 360], [1040, 200], [1310, 200]],
        [[-30, 360], [300, 360], [300, 560], [800, 560], [800, 360], [1040, 360], [1040, 200], [1310, 200]]],
      pontos: [[100, 290], [100, 420], [240, 240], [240, 490], [360, 300], [360, 420], [730, 410], [730, 310], [970, 250], [1020, 160], [1100, 290]],
      ondas: [
        [g(CA, 6, 1.3, 0, 0), g(CA, 6, 1.3, 0.6, 1)],
        [g(MO, 6, 0.9, 0, 0), g(MO, 6, 0.9, 0.4, 1)],
        [g(LE, 4, 2, 0, 0), g(LE, 4, 2, 1, 1)],
        [g(DR, 6, 1, 0, 0), g(CA, 10, 0.9, 2, 1)],
        [g(ME, 3, 2, 0, 0), g(LE, 5, 1.6, 2, 1), g(CA, 8, 0.9, 8, 0)],
        [g(TR, 1, 0, 0, 0), g(MO, 10, 0.6, 3, 1), g(CA, 8, 0.9, 10, 0)],
        [g(DR, 8, 0.8, 0, 0), g(DR, 6, 0.8, 0.5, 1), g(LE, 6, 1.5, 6, 0)],
        [g(LE, 8, 1.3, 0, 0), g(LE, 8, 1.3, 0.5, 1), g(ME, 4, 2, 8, 0)],
        [g(TR, 2, 4, 0, 1), g(MO, 12, 0.55, 2, 0), g(DR, 8, 0.8, 10, 1)],
        [g(CA, 16, 0.6, 0, 0), g(CA, 16, 0.6, 0.3, 1), g(ME, 6, 1.6, 10, 0)],
        [g(TR, 3, 4, 0, 0), g(LE, 10, 1.2, 2, 1), g(DR, 10, 0.7, 8, 0), g(ME, 4, 2, 14, 1)],
        [g(MO, 14, 0.5, 0, 0), g(MO, 14, 0.5, 0.3, 1), g(TR, 2, 4, 8, 0), g(LE, 8, 1.2, 10, 1)],
        [g(TR, 3, 3.5, 0, 0), g(TR, 3, 3.5, 1, 1), g(DR, 14, 0.6, 4, 0), g(ME, 8, 1.4, 10, 1), g(LE, 10, 1.1, 14, 0)],
        [g('lobisomem', 1, 0, 3, 0), g(TR, 3, 4, 0, 1), g(LE, 10, 1.1, 4, 1), g(DR, 12, 0.6, 6, 0), g(ME, 6, 1.5, 12, 0), g(MO, 12, 0.5, 18, 1)]
      ] },
    { nome: 'Neblina', dureza: 1.1, regiao: 'serra', moedas: 360, novidade: 'Todos os inimigos',
      caminhos: [
        [[-30, 160], [500, 160], [500, 300], [1310, 300]],
        [[1310, 600], [760, 600], [760, 440], [-30, 440]]],
      pontos: [[60, 90], [60, 220], [420, 300], [510, 350], [550, 160], [610, 360], [610, 240], [690, 550], [760, 380], [820, 460], [1180, 530], [1180, 660]],
      ondas: [
        [g(CA, 8, 1.2, 0, 0), g(MO, 8, 1, 0.5, 1)],
        [g(LE, 5, 1.8, 0, 0), g(CA, 8, 1, 1, 1)],
        [g(DR, 8, 0.9, 0, 0), g(DR, 6, 0.9, 0.5, 1)],
        [g(TR, 1, 0, 0, 0), g(ME, 3, 2, 0, 1), g(CA, 8, 0.9, 6, 0)],
        [g(MO, 12, 0.6, 0, 0), g(LE, 6, 1.5, 0, 1)],
        [g(TR, 2, 5, 0, 1), g(DR, 8, 0.8, 2, 0), g(CA, 10, 0.7, 8, 0)],
        [g(ME, 5, 1.8, 0, 0), g(LE, 8, 1.3, 0, 1), g(MO, 8, 0.7, 10, 0)],
        [g(TR, 2, 4, 0, 0), g(DR, 10, 0.7, 3, 1), g(CA, 14, 0.6, 8, 0)],
        [g(LE, 10, 1.2, 0, 0), g(ME, 6, 1.6, 0.5, 1), g(DR, 8, 0.8, 10, 0), g(MO, 10, 0.6, 14, 1)],
        [g(TR, 3, 4, 0, 1), g(TR, 2, 4, 2, 0), g(CA, 16, 0.5, 8, 0), g(MO, 10, 0.6, 10, 1)],
        [g(DR, 14, 0.6, 0, 0), g(DR, 12, 0.6, 0.4, 1), g(LE, 8, 1.2, 8, 0), g(ME, 6, 1.6, 12, 1)],
        [g(TR, 3, 3.5, 0, 0), g(TR, 3, 3.5, 0.5, 1), g(LE, 10, 1.1, 6, 0), g(MO, 12, 0.5, 10, 1)],
        [g(ME, 8, 1.3, 0, 0), g(LE, 10, 1.1, 0.5, 1), g(TR, 3, 3.5, 8, 0), g(DR, 12, 0.6, 10, 1), g(CA, 16, 0.5, 16, 0)],
        [g(TR, 4, 3, 0, 0), g(TR, 4, 3, 0.5, 1), g(DR, 16, 0.5, 4, 0), g(LE, 12, 1, 6, 1), g(ME, 8, 1.3, 10, 0), g(MO, 14, 0.45, 16, 1), g(CA, 14, 0.5, 22, 0)]
      ] },
    { nome: 'Toca da Cuca', dureza: 1.6, regiao: 'serra', moedas: 400, novidade: 'Chefe Cuca', chefe: 'cuca',
      caminhos: [
        [[-30, 130], [1180, 130], [1180, 610], [160, 610], [160, 260], [1040, 260], [1040, 480], [320, 480], [320, 380], [640, 380]],
        [[1310, 380], [1040, 380], [1040, 480], [320, 480], [320, 380], [640, 380]]],
      pontos: [[90, 210], [90, 310], [230, 410], [280, 500], [310, 330], [930, 540], [940, 380], [1030, 540], [1090, 270], [1110, 460], [1170, 660], [1190, 90]],
      ondas: [
        [g(CA, 8, 1.2, 0, 0), g(CA, 6, 1.2, 0.5, 1)],
        [g(MO, 8, 0.8, 0, 0), g(MO, 6, 0.8, 0.4, 1)],
        [g(LE, 6, 1.6, 0, 0), g(LE, 4, 1.6, 0.8, 1)],
        [g(DR, 8, 0.9, 0, 0), g(DR, 6, 0.9, 0.5, 1), g(CA, 8, 0.8, 6, 0)],
        [g(ME, 4, 2, 0, 0), g(LE, 6, 1.4, 1, 1), g(CA, 10, 0.8, 8, 0)],
        [g(TR, 2, 5, 0, 0), g(MO, 12, 0.55, 2, 1)],
        [g(DR, 10, 0.7, 0, 0), g(DR, 8, 0.7, 0.4, 1), g(ME, 5, 1.8, 6, 0)],
        [g(LE, 10, 1.2, 0, 0), g(CA, 14, 0.6, 1, 1), g(TR, 2, 4, 10, 1)],
        [g(TR, 3, 4, 0, 0), g(ME, 6, 1.6, 2, 1), g(DR, 10, 0.7, 10, 0)],
        [g(MO, 14, 0.5, 0, 0), g(MO, 12, 0.5, 0.3, 1), g(LE, 8, 1.2, 8, 0)],
        [g(TR, 3, 3.5, 0, 1), g(TR, 2, 3.5, 1, 0), g(DR, 12, 0.6, 6, 0), g(ME, 6, 1.5, 10, 1)],
        [g(LE, 12, 1, 0, 0), g(LE, 10, 1, 0.5, 1), g(ME, 8, 1.3, 8, 0), g(CA, 16, 0.5, 14, 1)],
        [g(TR, 4, 3, 0, 0), g(TR, 3, 3, 0.5, 1), g(DR, 14, 0.55, 6, 0), g(DR, 10, 0.55, 6.4, 1), g(MO, 10, 0.5, 16, 0)],
        [g(TR, 3, 3, 0, 0), g(TR, 3, 3, 0.5, 1), g(LE, 12, 1, 6, 0), g(ME, 8, 1.3, 8, 1), g(DR, 14, 0.55, 12, 1), g(CA, 16, 0.45, 18, 0)],
        [g('cuca', 1, 0, 3, 1), g(TR, 3, 3, 0, 1), g(LE, 10, 1.1, 6, 1), g(DR, 14, 0.55, 8, 0), g(ME, 8, 1.3, 12, 1), g(MO, 12, 0.5, 20, 0)]
      ] }
  ],

  // Almanaque: duas frases sobre a lenda real
  almanaque: {
    torres: {
      saci: 'O Saci-Pererê é um personagem do folclore brasileiro com uma perna só e gorro vermelho. Diz a lenda que ele viaja dentro de redemoinhos e adora aprontar travessuras.',
      iara: 'A Iara, também chamada de mãe-d\'água, é uma figura das lendas dos rios brasileiros. Seu canto encantaria quem o ouvisse.',
      boitata: 'Boitatá vem do tupi e significa "cobra de fogo". Na lenda, é uma serpente flamejante que protege os campos contra quem os incendeia.',
      caipora: 'A Caipora (ou Caapora) é a protetora dos animais e das matas na tradição indígena e popular. Dizem que ela cavalga um porco-do-mato e cobra respeito de quem caça.'
    },
    heroi: 'O Curupira é o guardião das florestas, com os pés virados para trás. Segundo a lenda, ele confunde caçadores e madeireiros, que seguem pegadas na direção errada.',
    magias: {
      pegadas: 'Os pés virados para trás do Curupira deixam pegadas que enganam quem tenta segui-las. É a base desta magia.',
      mula: 'A Mula sem Cabeça é uma lenda muito contada no Brasil: uma mula que galopa envolta em chamas, assustando quem a encontra.'
    },
    inimigos: {
      cacador: 'Neste jogo, o caçador invade a mata para capturar os bichos. A caça ilegal ameaça muitas espécies brasileiras.',
      motoqueiro: 'Rápido e barulhento, ele corta trilhas em alta velocidade. Fuga rápida é o seu forte, mas não resiste a um bloqueio.',
      lenhador: 'Seu casaco grosso protege dos golpes comuns. O desmatamento é uma das maiores ameaças às florestas.',
      drone: 'Máquina voadora que sobrevoa a mata sem tocar o chão. Só torres que alcançam o céu podem derrubá-lo.',
      mecanico: 'Conserta os amigos no meio da batalha. Dizem que o encanto da floresta atrapalha seus aparelhos.',
      trator: 'Pesadão e lento, abre clareiras por onde passa. Precisa de muito esforço para ser parado.'
    },
    chefes: {
      mapinguari: 'O Mapinguari é uma criatura gigante da Amazônia, peluda e com um olho só na testa. A lenda diz que ele tem um cheiro fortíssimo e um grito de arrepiar.',
      minhocao: 'O Minhocão é um monstro das lendas brasileiras, parecido com uma enorme minhoca ou cobra que vive em rios e barrancos. Diz-se que ele provoca desmoronamentos e vira barcos.',
      lobisomem: 'No Brasil, conta a lenda que o sétimo filho homem de uma família vira lobisomem nas noites de lua cheia. É uma das histórias mais conhecidas do folclore.',
      cuca: 'A Cuca é uma personagem do folclore brasileiro, ligada à cantiga de ninar que diz que ela vem pegar quem não dorme. É descrita como uma velha com cabeça de jacaré.'
    }
  }
};
