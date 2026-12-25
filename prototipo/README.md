# Pintor: motor procedural de ilustração (protótipo)

Código do motor: `src/pintor.js` (ainda **fora** do `build.js`; o jogo continua usando os desenhos atuais).
Protótipos: `lenhador.js` (tecido xadrez, pele, couro, madeira, metal) e `iara.js` (pedra, água, cristal, escamas, cabelo).
Ver ao vivo: abrir `prototipo/index.html` por um servidor local. Comparação estática: `comparacao.png`.

## Diagnóstico do desenho atual (`arte*.js`)
- Cada personagem é uma pilha de elipses/retângulos com contorno uniforme de 3 px e degradê vertical: não há noção de superfície, luz ou material.
- Contorno igual em todos os lados achata o volume ("clipart"). Iluminação é só um brilho e uma sombra fixos.
- Custo: redesenhado em vetor a cada quadro (cerca de 0,17 ms por inimigo em CPU), o que limita detalhe.

## Técnicas implementadas
1. Geometria: formas orgânicas por spline de Catmull-Rom→Bézier, cápsulas cônicas, elipses, polígonos; cada peça é uma camada (ordem de profundidade).
2. Altura/normais: máscara da peça → desfoque (≈gaussiano) → raiz quadrada = cúpula; normal por diferenças finitas. É uma aproximação de SDF suavizada (barata e geral para qualquer forma).
3. Iluminação por pixel: luz direcional quente, ambiente hemisférico frio, luz de recorte (rim), envoltura (wrap) para pele/tecido, tons em blocos suaves (pintura, não plástico), oclusão por altura.
4. Sombras: sombra de contato projetada de cada peça sobre as camadas de baixo.
5. Materiais: metal (reflexo de ambiente em faixas + brilho duro), couro (relevo de rugas), tecido (trama + brilho de borda), pele (subsuperficial + brilho suave), madeira (veios), pedra (relevo e rachaduras), cristal (facetas), água (ondulação + Fresnel).
6. Ruído multiescala: tabela periódica de ruído (3 oitavas) com consultas bilineares (barata).
7. Pinceladas (stroke-based rendering): curvas em duas escalas, orientadas pelo eixo da peça ou ao longo do contorno do volume, cor amostrada da imagem iluminada com variação controlada, confinadas à peça visível.
8. Bordas artísticas: contorno externo colorido (escurece a cor vizinha), mais grosso no lado em sombra e quase perdido no lado da luz; contorno interno só na borda de peças da frente e só no lado sombreado.
9. Acabamento: tons divididos (sombras frias, luzes quentes), saturação e contraste leves, granulado mínimo.

## Custo medido (Chrome, CPU)
~100 ms por imagem de ~110x130 unidades a 2 px/unidade (partes 29 ms, pinceladas 9 ms, acabamento 19 ms). Por isso o motor **assa** cada quadro uma vez num canvas e o jogo só desenha o bitmap (mais barato que o vetor atual em tempo de jogo).

# Fase 2: melhoria de qualidade (mesma arquitetura)
Comparação: `comparacao.png` (colunas: v1 | v2 só com o motor novo e as MESMAS formas | v2 com motor + formas melhoradas).
Versão anterior do motor preservada em `pintor_v1.js` (+ `lenhador_v1.js`, `iara_v1.js`).

## Causas do aspecto borrado/artificial e correções
| Problema | Causa | Correção |
|---|---|---|
| Aspecto "borracha/aerógrafo" | altura = só uma cúpula muito suavizada (blur grande) | altura em 2 escalas: cúpula suave + chanfro curto (borda definida) + dobras de tecido (sulcos em V); detalhes nítidos |
| Contorno em "brilho" | contorno vinha de alfa borrado | contorno por distância ao pixel de forma mais próximo, espessura variável, borda "perdida" no lado da luz; cor derivada da vizinhança |
| Pinceladas aleatórias | posição e direção uniformes, cor com ruído | direção vem das normais do volume, das dobras, da fibra ou do fluxo das mechas; o traço reforça a luz (clareia/esfria na sombra) e é confinado à peça e à mesma zona de luz |
| Todos os materiais com o mesmo ruído | um fbm único | cada material tem textura/relevo próprios: couro (vincos "ridged"), pedra (rachaduras), madeira (veios+fibra), tecido (trama+estrias), cabelo (mechas), cristal (facetas + cor interna) |
| Metal "plástico" | reflexo suave | faixas de reflexo duras e orientadas, brilho cortante (expoente 128), riscos localizados e lascas nas quinas |
| Formas como peças soltas | cápsulas e elipses independentes | `F.tubo` (contorno orgânico com raio variável), silhueta única tronco+ombros, mãos com dedos, cabelo em mechas, rosto com nariz/orelha/pálpebras |
| Serrilhado | 1 amostra por pixel | supersampling 3x com redução 2x por filtro de área (alfa pré-multiplicado); canvas final a 1,5 px/unidade |
Também: luz refletida do chão (quente-esverdeada), oclusão ambiente seletiva só em reentrâncias (curvatura da altura), sombra de contato mais curta.

## Desempenho (Chrome em CPU, 1 imagem de ~115x130 unidades)
v1 ≈ 60 ms | v2 ≈ 105–130 ms (supersampling custa ~2x pixels; o passe de sombreamento só roda em pixels visíveis, o que cortou ~30%).
Detalhe v2: máscaras ~21 ms, sombreamento/alturas ~72 ms, pinceladas ~4 ms, desgaste ~1 ms, contornos+cor ~21 ms, redução ~2 ms.
Como o resultado é assado uma vez e reutilizado como bitmap, o custo em partida é só `drawImage`.

# Fase 2.5: correção de defeitos (sem mudar a arquitetura)
Antes/depois: `antes-depois-fase2_5.png` (esquerda fase 2, direita fase 2.5). Inspeção em zoom: `ferramentas/zoom-pintor.js`.

## Defeitos encontrados, causa e correção (por prioridade)
**1. Geometria/anatomia**
- Lenhador: braço de trás era só uma "mão" sem manga (tubo escondido sob o tronco). Causa: ombro dentro da silhueta do tronco e desenhado antes dele. Correção: braço sai da lateral do ombro, desenhado depois do tronco, com punho de manga.
- Lenhador: pernas coladas, botas viravam uma massa, pernas curtas. Causa: pernas quase sobrepostas e tronco longo. Correção: pernas afastadas, tronco mais curto, botas com cano e solado.
- Iara: cauda nascia ao lado do tronco (parecia almofada). Causa: ponto inicial fora do eixo do quadril. Correção: cauda nasce sob o tronco e é coberta por ele.
- Iara: cabelo era um ovo simétrico e as mechas da frente terminavam em "orelhas de coelho". Correção: silhueta assimétrica com pontas; mechas afinam até a ponta em S; topo do cabelo sem "chifres".
**2. Silhueta/camadas**
- Cristais flutuavam sobre o anel de pedra com base reta: agora nascem de blocos de entulho.
- Narizes e miolos de flores tinham contorno interno em anel ("disco colado"). Causa: o contorno interno vale para qualquer peça da frente. Correção (motor): peças com menos de ~700 px a 3x não recebem contorno interno; `linha:false` no nariz.
**3. Iluminação/materiais**
- Fivela e metal plano ficavam todos brancos. Causa: normal de frente refletia o céu inteiro. Correção (motor): limiares de reflexo ajustados, superfície plana reflete o horizonte (tom médio).
- Facetas triangulares nas dobras da camisa. Causa: crista `1-|sin|` tem quina. Correção (motor): crista suave (função cúbica) e amplitude menor.
**4. Textura**
- Rachaduras da pedra grossas e pretas como rabiscos: limiar 0,016→0,011 e cor menos escura.
- Gorro com listras de alto contraste: amplitude 0,12→0,07.
- Costura e botões atravessavam a barba: movidos para abaixo dela.
- Olhos da Iara pareciam óculos (anel de pálpebra inferior + sobrancelha alta e distante): removido o anel e sobrancelha aproximada.

## Desempenho
Sem mudança perceptível: 105–138 ms por imagem (fase 2: 105–130 ms) na CPU desta máquina; o passe extra de contagem de pixels por peça é desprezível.

## Limitações restantes (base para a fase 3)
- Rostos ainda são "decalques" desenhados por cima; falta modelagem de pálpebra/boca no volume.
- Mãos e dedos são cápsulas rígidas (sem articulação nem sombras entre dedos).
- Cabelo da Iara ainda lê como massa; precisa de mechas sobrepostas com ordem de profundidade.
- Pinceladas ainda são amostras locais; falta um campo de direção contínuo por peça (fase 3, pintura à mão).
- Quadros de animação: o motor gera 1 pose por chamada; o ciclo de caminhada precisa de rig por peça.

# Fase 2.6: estrutura orgânica (rosto, mão, cabelo)
Antes/depois: `comparacao_fase2_6.png` (colunas: personagem inteiro 2.5 | 2.6, depois recortes de rosto, mão e cabelo 2.5 | 2.6).
Ao vivo: `prototipo/index.html`. Snapshot do motor da fase 2.5: `pintor_f25.js` (+ `lenhador_f25.js`, `iara_f25.js`).

## Novos construtores reutilizáveis (`src/pintor_partes.js`)
- `Pintor.Rosto(opções)` → `{altura, feicoes, tinta}`. `altura` (arcada, maçãs, órbitas, ponte/ponta/asas do nariz, filtro, sulco do queixo) só soma relevo; a cabeça-base (`usaRelevo:true`, `textura: tinta`) é sombreada depois com esse relevo. `feicoes` são geometria: globo ocular esférico, íris, pupila, brilho, pálpebra superior (crescente) com linha de cílios, pálpebra inferior, sobrancelhas, narinas, lábios com volume e linha de contato. `expressao` = 'doce' | 'serio' | 'bravo' muda lábios, sobrancelhas e pálpebras. `tinta` é um conjunto de gaussianas suaves (bochechas, olheiras, ponta do nariz) — sem bordas.
- `Pintor.Mao({x,y,ang,k,lado,curl,pele})`: palma + 4 dedos de 3 falanges conectadas (um tubo por dedo, raios decrescentes), articulações como relevo, unhas, polegar de 2 falanges com base carnuda saindo do lado do indicador, linha de sombra na articulação dos dedos. `curl` 0 (aberta) a 1,5 (punho). Contato entre dedos vem da sombra de contato do motor (cada dedo é uma camada).
- `Pintor.Cabelo`: `caminho` (linha central com gravidade, curvatura e gancho), `mecha` (tubo afinando até a ponta + realce fino do lado da luz) e `grupo(raízes)` (variação semeada de largura, comprimento e ponta; camadas por cor). A direção do pincel de cada mecha é a do seu próprio caminho (`fluxoF`). Camadas = ordem de desenho; a profundidade entre mechas vem da sombra de contato (força 0,75).

## Mudanças no motor (arquitetura mantida)
1. `relevo` / `soloAltura` / `usaRelevo`: altura aditiva. Peças só de altura vão para um buffer próprio (`ZR`) e são consumidas pela peça-base; peças `relevo` sombreadas usam o mapa global (`ZG`). Correção de dois erros descobertos na validação: (a) o perfil de cúpula tinha degrau na borda (anéis ao redor de narinas/órbitas) → perfil suavizado e chanfro desligado para relevo; (b) relevo somado ao `ZG` de camadas de trás gerava "rachaduras" no rosto → buffer separado.
2. `caixa`: caixa delimitadora opcional por peça; só se rasteriza/lê essa região (e só ela é limpa), o que compensa as ~3x mais peças.
3. Material `liso` (cor direta, sem altura): caminho rápido para olhos, cílios e linhas.
4. `blurR`: desfoque em meia resolução para raios grandes (cúpula e sombra de contato).
5. `F.tubo`: contorno orgânico de raio variável (usado por dedos, mechas, braços).
6. Correção de iluminação: oclusão ambiente usava altura/volume sem limite (ficava negativa em reentrâncias → pretos).

## Validação
- Rosto: pálpebras com geometria e cílios, globo esférico que fica sob as pálpebras, órbitas e nariz modelados pela luz, lábios com volume e sombra do queixo; expressão muda com 3 parâmetros. Sem decalques planos no rosto.
- Mão: dedos com falanges, nós e unhas, polegar integrado; mão aberta, mão em concha (Iara) e punho no cabo do machado (aproximado).
- Cabelo da Iara: 8 mechas de fundo + 4 intermediárias + 4 laterais + franja, larguras 3–10, pontas e ganchos diferentes, realces; silhueta geral mantida (ligeiramente mais estreita no topo).
- Desempenho (Chrome, CPU, 3x supersampling, por imagem): Lenhador 147–190 ms (fase 2.5: 140–157), Iara 180–200 ms (fase 2.5: 115–130); as peças passaram de ~45 para 113–153. O custo extra se paga uma vez (assado em bitmap).
- Limitações: cadeia do punho no cabo é aproximada; dedos da Iara em concha ainda ficam "ocupados" em tamanho pequeno; o sombreamento de rosto depende de gaussianas fixas de tinta (não segue a malha); sem rotação de cabeça além de `dir`.
