# Fase 4.2E — Refinamento da pose de preensão e integração visual das mãos

Não é uma nova reconstrução: a arquitetura da 4.2D foi preservada. Preservados sem alteração: `lenhador*.js` anteriores (incl. `lenhador_maos.js`), `cabeca.html`, `tronco.html`, `tronco2.html`, `bracos.html`, `maos.html`; `pintor.js` e `pintor_partes.js` sem nenhuma mudança (diff vazio). A nova composição é aplicada **explicitamente** no protótipo da 4.2E; os padrões da 4.2D não mudam (teste: parâmetros novos no valor padrão reproduzem a 4.2D ponto a ponto).

## Diagnóstico (medido, não adivinhado)
- **Dedos agrupados.** (1) As raízes (MCF) dos quatro dedos caíam sobre o eixo do cabo (distâncias 0,0–1,6 ao eixo, raio do cabo 2,9): os dedos nasciam no meio do cabo e só a metade direita aparecia; (2) o espaçamento entre raízes (≈2,6) era menor que a soma dos raios (≈2,8): sobreposição já na base; (3) os quatro dedos usavam a mesma curvatura no plano (só escalada por 1,0–1,22), logo viravam arcos paralelos aninhados.
- **Polegar curto.** Na 4.2D a preensão usava `comprimentoPolegar` 0,74 (para não virar uma "barra") e não havia parâmetro de curvatura/ângulo do polegar: ficava horizontal, com base a 5,7 do eixo do cabo e ponta a 0,7: curto e sem pegar o cabo.
- **Mancha cinza do cotovelo.** Bisseção das 8 massas da pele do braço da frente: nenhuma sozinha a causa, mas a soma local de **epicôndilo medial (3) + flexores (5) + plano separador (7)** em poucos pixels cria uma faixa de iluminação que o *cel-shading* quantiza em degrau escuro (removendo qualquer par {3,5}, {5,7} a mancha some). Não é sombra de contato da manga, nem borda, nem material (testado: manga/cuff sem sombra, pele sem `geoSuave`, sem manga, sem cuff).
- **Unhas lilás.** As unhas eram `pele` clara (`#ffe8e0`) sem `geoSuave`: o termo de sombra fria do material (azulado) multiplica uma cor já pálida e ela vira lilás nas faixas de sombra.

## Geometria e parâmetros (`Anatomia.Mao`, só aditivos/opt-in)
Novos, todos com efeito real, limitados e testados: `espacamentoDedos` (0,8–1,5; afasta as raízes ao longo da linha dos nós), `curvaturaDedos` [4] (0–2; curvatura por dedo), `anguloDedos` [4] (±0,6 rad; direção inicial por dedo), `curvaturaPolegar` (0,3–1,8), `anguloPolegar` (±0,7 rad); mais `divisao` (opção de construção) que produz `formaFrente` (raiz→IFP) e `formaAtras` (IFP→ponta) de cada dedo. Já existiam: `comprimentoPalma`, `comprimentoPolegar`. **Mão de preensão (`PREENSAO_F`, só no protótipo 4.2E):** `comprimentoPalma 0,88`, `espacamentoDedos 1,18`, `curvaturaDedos [0,85; 1,0; 1,1; 1,3]`, `anguloDedos [0,06; 0; −0,05; −0,1]`, `comprimentoPolegar 0,85`, `curvaturaPolegar 1,0`, `anguloPolegar 0,1`. A mão livre mantém exatamente os parâmetros da 4.2D.

## Preensão
- **Dedos:** raízes agora na borda esquerda do cabo (3 de 4 nós a ≤3,9 do eixo; distâncias 0,3/0,6/2,1/4,1) e espaçadas ≥ soma dos raios; trajetórias diferentes (voltas totais distintas: mínimo mais fechado e mais curto, indicador menos fechado; hierarquia médio > anelar ≥ indicador > mínimo mantida). Cada dedo cruza a faixa do cabo.
- **Profundidade (a decisão de composição):** falanges proximais passam **à frente** do cabo; as distais e as unhas vão **atrás** dele (voltando para o lado da palma), o que faz o cabo realmente atravessar o espaço interno da mão e elimina a "pilha de pontas". Ordem (mão da frente): antebraço/punho → palma → dedos (parte de trás) → **cabo** → dedos (parte da frente, do mínimo ao indicador) → polegar. Mão livre: palma → dedos → polegar (como na 4.2D). A ordem não é global: cada mão tem a sua e é verificada por teste.
- **Polegar:** 15–25% mais longo que na 4.2D, com curvatura e ângulo próprios; base na eminência tenar, ponta na faixa estendida do cabo, desenhado por último (pressiona os dedos/cabo).
- **Palma–cabo:** palma mais curta (0,88) para que o arco dos metacarpos fique na borda esquerda do cabo; cabo e machado **inalterados** (teste compara a geometria). Sombra de contato: a do motor, sem aumento.

## Desenho e silhueta (avaliação)
Em tamanho normal, a mão da frente passa de "bloco com cluster de pontas" para um punho fechado em que se leem quatro dedos separados cruzando o cabo e o polegar por cima; a diferença é perceptível mas modesta em tamanho normal (a mão tem ~12 px) e clara em zoom (`comparacao_fase4_2e_preensao.png`, `_dedos.png`, `_polegar.png`). Mão livre: idêntica à 4.2D (1,24% dos pixels do recorte mudam, todos nas unhas). Limitações: a curvatura continua sendo no plano da imagem (sem 3D); a sensação de "ombro" do polegar ainda depende de poucos pixels; os dedos mínimos/anelar quase se encostam; o gesto é de punho fechado, não de uma mão relaxada sobre o cabo.

## Pintura
Unhas: cor `#ffd9bd` misturada à pele e `geoSuave` com sombra quente (somente as peças das unhas; as demais peças da mão não mudaram): sem nuances lilás. Mancha cinza: corrigida localmente no braço da frente (olécrano ×0,35, epicôndilo medial ×0, flexores ×0,55 no protótipo 4.2E; `Anatomia.Braco` e a 4.2C não foram alteradas): resta uma leve variação de tom, sem faixa escura. Sombras de contato globais inalteradas.

## Testes e desempenho
- `testar-anatomia.js`: **176 ok / 0 falhas** (+12: padrões inalterados, curvatura individual, trajetórias distintas, separação sem sobreposição, hierarquia/mínimo mais fechado, polegar, palma e punho, palma–cabo, divisão frente/atrás, contornos válidos, limites, independência). `testes.js --rapido`: 26 ok.
- `regressao-fase42e.js` (HEAD × atual, mesmo processo): original, cabeça, tronco 4.2B/4.2B.1, braços 4.2C (3 presets) e mãos 4.2D (padrão/robusto): **0 pixels diferentes**; ordem de desenho, machado inalterado, geometria da mão livre e buracos punho–palma: 0 falhas.
- **Desempenho** (mínimo de 9 execuções intercaladas; máquina compartilhada; 2 séries): desempenho 4.2D 129–143 × 4.2E 130–131; padrão 294–343 × 294–304; alta 548–574 × 486–495 ms ⇒ **4.2E ≈ 4.2D (−9% a +1%)**; peças 79 → 83.

## Pendências
Nenhuma da lista de critérios ficou aberta, mas: (a) a leitura em tamanho normal é discreta; (b) a curvatura 3D e o relaxamento da mão seguem fora de escopo; (c) a pequena variação de tom no cotovelo da frente é aceitável; (d) a medição de desempenho tem ruído da máquina.

Demonstração: `prototipo/maos2.html`. Não avancei de fase.
