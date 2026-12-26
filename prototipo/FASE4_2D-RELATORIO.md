# Fase 4.2D — Reconstrução anatômica das mãos

Escopo: só as duas mãos (palma, dedos, polegar, ligação com o punho da 4.2C, preensão do cabo). Braços, pernas, Iara, animação, 3/4, materiais globais e fase 4.3 não foram tocados. Preservados sem alteração: `lenhador.js`, `lenhador_cabeca.js`, `lenhador_tronco.js`, `lenhador_tronco_f42b.js`, `lenhador_bracos.js`, `cabeca.html`, `tronco.html`, `tronco2.html`, `bracos.html`. **`pintor.js` e `pintor_partes.js` sem nenhuma mudança** (diff vazio).

## Inspeção inicial (mãos originais)
`P.Mao`: palma = 1 contorno de 9 pontos; 4 dedos = `F.tubo` de 3 pontos com raio quase constante + 3 elipses por dedo nas articulações + elipse de unha; polegar = tubo de 3 pontos + 2 elipses; linha de sombra = tubo. ≈ 30 peças por mão ("oval com tubos e círculos"). Referencial: (x, y, ang, k, lado); u = direção dos dedos, v = lado do polegar; dedos dobram no plano (curl). **Mão de trás**: (−33, −35), ang 1,6, lado −1, curl 0,7, k 1: punho cerrado pendente, dorso visível (unhas), fios dos dedos para baixo. **Mão da frente**: (29,4, −50), ang −0,35, lado +1, curl 1,45, k 1,08: ordem original palma → cabo → dedos/polegar; o cabo (tubo [32,5,−46]→[37,−68]→[41,−84], r≈2,9) passa pela linha dos nós. As mãos têm funções diferentes (livre × preensão).

## Arquitetura
- **Criados:** `prototipo/lenhador_maos.js` (`lenhadorMaos`, `CORPOS_MAOS`), `prototipo/maos.html`, `ferramentas/comparar-fase42d.js`, `ferramentas/regressao-fase42d.js`, `ferramentas/zoom-mao.js`, imagens `prototipo/comparacao_fase4_2d_{geral,maoF,maoT,semcabo,palma,punho}.png`.
- **Modificados:** `src/anatomia.js` (+`Anatomia.Mao`), `ferramentas/testar-anatomia.js` (+32 testes), `index.html`.
- **`Anatomia.Mao({x,y,ang,k,lado,curl,par,vista})`** no mesmo referencial da `P.Mao` (pose, escala e punho preservados). Reutiliza `Contorno`, `Varredura`, massas/planos e `parte`. Retorna palma (contorno + massas), 4 dedos, polegar e marcos.
- **Marcos:** palma — centro do punho, base da palma, centro da palma, tenar, hipotenar, linha dos metacarpos (4), base dos dedos (4), 2º e 5º metacarpos, centro do polegar, mais 12 marcos de contorno (punho radial/ulnar, 1º metacarpo, comissura do polegar, MCP2–5…). Dedos — raiz, MCF, IFP, IFD, ponta (5 por dedo). Polegar — base, CMC, MCF, IF, ponta.
- **Relação palma–dedos–polegar:** os dedos nascem de marcos da linha dos metacarpos (raiz dentro da palma), a forma e as massas da palma (tenar, hipotênar, arco dos nós, 4 cabeças de metacarpo) usam os mesmos marcos; o polegar nasce da região tenar (base dentro do contorno da palma), com orientação própria (abduzido em relação aos dedos).
- **Parâmetros (todos com efeito geométrico, limitados e testados):** `larguraPalma`, `comprimentoPalma`, `volumeTenar`, `volumeHipotenar`, `comprimentoDedos`, `espessuraDedos`, `volumeArticulacoes`, `comprimentoPolegar`, `aberturaDedos`, `curvaturaPreensao`, `orientacao` (gira a mão em torno do punho, que não se move). Cada mão aceita parâmetros independentes (`opc.maoT`, `opc.maoF`); a da preensão usa `comprimentoPolegar: 0,74` por padrão.

## Geometria
- **Palma:** contorno Hermite único de 12 vértices; larguras diferentes entre punho (≈7) e linha dos nós (≈9–10), tenar e hipotênar assimétricos, linha dos nós em arco (dedo médio mais avançado), comissura do polegar, transição para o punho; massas: tenar, hipotênar, dorso convexo (ou palma levemente côncava), arco dos metacarpos e 4 nós. Sem linhas na palma.
- **Dedos:** uma varredura por dedo (3 falanges, articulações IFP/IFD como abaulados suaves, ponta afinada e arredondada, não esférica). Comprimentos: médio 1,00 > anelar 0,995 ≥ indicador 0,97 > mínimo 0,72; espessuras diferentes (mínimo mais fino). Unha por varredura estreita na falange distal.
- **Polegar:** metacarpo → MCF → IF → ponta (2 falanges), mais grosso na base, massa tenar associada, leve abdução (≈0,5 rad na mão livre).
- **Integração com o punho:** o contorno da palma começa na largura do punho da 4.2C (centro do punho a <1,2 do fim do antebraço; larguras compatíveis ±1,6); a pele do antebraço termina sob a palma (mesma `regiao`, mesma pele ⇒ borda "transição"); varredura de buracos por amostras de alfa ao longo do punho→palma: 0.

## Preensão
- **Ordem de desenho (mão da frente):** antebraço/punho → palma (atrás) → **cabo** → dedos do mínimo ao indicador → polegar (por cima dos dedos). Mão livre: palma → dedos → polegar. Ordem verificada por teste no protótipo; sem regra global.
- Dedos cruzam a faixa do cabo (≥3 dedos com articulações dentro de r_cabo + r_dedo), a palma fica do lado oposto aos dedos e o polegar chega à faixa estendida do cabo. O cabo não foi deformado. A sombra de contato é a do motor, sem aumento (`sombraDedos` 0,5): sem escurecer a preensão.
- **Problemas restantes:** os dedos da mão da frente se agrupam como uma pilha de 4 segmentos curtos (a curvatura é no plano, herdada da pose original) em vez de quatro volumes bem separados; o polegar é curto; unhas com leve tom lilás.

## Desenho e silhueta
Em tamanho normal, a mão de trás deixa de ser um retângulo com traços e vira um punho com dorso arredondado, nós, quatro dedos curvados com tamanhos distintos e polegar lateral; a da frente lê como mão fechada em torno do cabo, com palma atrás, dedos por cima e polegar embaixo. Diferenças entre as mãos: livre (curl 0,7, dorso, polegar à vista) × preensão (curl 1,45, polegar encurtado e sob os dedos). Presets: robusto (palma +10%, dedos +12%, tenar +20%) e esguio (palma −8%, dedos −12%): perceptíveis em zoom, discretos em tamanho normal. Ainda em tamanho normal: a mão da frente é pequena e densa; separar os dedos exigiria mudar a pose.

## Pintura
Material `pele` do braço, `geoSuave` (cavidades sem azulado), sem pinceladas nas mãos (peças pequenas, como antes), contornos internos suaves (`linha`), nós e dedos com volume por massas. Sem manchas pretas por falange. Observações: pequena mancha cinza do cotovelo (4.2C) continua visível acima da mão da frente; nuances lilás nas unhas; sombras entre dedos discretas.

## Testes e desempenho
- `testar-anatomia.js`: **164 ok / 0 falhas** (novos: marcos, 5 dedos e falanges, comprimentos relativos, polegar, continuidade entre falanges, ponta, contornos finitos e simples, continuidade com o punho, 11 parâmetros, limites, presets, independência das mãos, preensão do cabo). `testes.js --rapido`: 26 ok.
- **Regressão** (`regressao-fase42d.js`): original, cabeça 4.2A.1, tronco 4.2B/4.2B.1 (padrão/robusto) e braços 4.2C (padrão/robusto/esguio) renderizados com a Anatomia anterior (HEAD) e a atual: **0 pixels diferentes**; ordem de desenho das mãos e buracos punho–palma: 0 falhas.
- **Desempenho** (mínimo de 9 execuções intercaladas, 2 séries; máquina compartilhada): desempenho 4.2C 112–117 / 4.2D 115–119; padrão 236–261 / 241–250; alta 441–464 / 422–478 ms ⇒ **4.2D ≈ 4.2C (−8% a +8%)**; peças 107 → 79 (menos peças por mão).

## Limitações
Dedos da preensão ainda aglomerados; polegar da preensão curto; palma/dorso só validados em pose de teste (`vista: 'palma'`), não na pose oficial; flexão dos dedos continua no plano da imagem (sem 3/4 nem vista traseira); unhas e rubor leves precisam de ajuste de material fino; medição de desempenho sujeita a ruído.

Demonstração: `prototipo/maos.html`. Não avancei de fase.
