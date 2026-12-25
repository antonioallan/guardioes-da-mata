# Fase 3.1 — refinamento de materiais e superfícies

Comparação: `comparacao_fase3_1.png` (recortes ampliados, fase 3 | fase 3.1). Baseline preservado em `pintor_f3.js` (+ `pintor_partes_f3.js`, `lenhador_f3.js`, `iara_f3.js`). Nada de animação foi tocado; o jogo continua com os desenhos originais.

## O que foi implementado (src/pintor.js, src/pintor_partes.js)
1. **Campo anatômico da pele** (`modo 'anatomico'`, padrão para `pele`): soma de três tensores de orientação — (a) guia anatômica, (b) menor curvatura das normais, (c) contorno do volume — com média por convolução normalizada.
   - Membros: `F.tubo` agora expõe a espinha (`forma.guia`); a direção segue o eixo do membro com leve espiral muscular (desvio proporcional à distância ao eixo e máximo no meio do membro).
   - Rosto: `Rosto()` devolve `anat`; testa = arcos horizontais, bochechas = do nariz para a orelha e para baixo, mandíbula = tangente da elipse do rosto, com pesos suaves entre planos.
   - Variação quente/fria discreta ao longo dos traços e alfa um pouco maior (pele deixa de ficar "lisa de plástico" sem virar ruído).
2. **Cristal por facetas**: o sombreamento devolve um id de faceta (setor angular x nível de inclinação); um passe (`campoFacetas`) calcula o eixo dominante de cada faceta por PCA e grava o campo; traços e realces param nas arestas da faceta; cada faceta recebe um toque proporcional à luz que o plano recebe (planos claros: brilho fino quase branco; planos escuros: pincelada fria escura); variação de cor interna por faceta; arestas entre facetas nítidas (lado claro clareia, lado escuro escurece). `facetas:false` mantém superfícies lisas (pérola).
3. **Realce mate do tecido**: (a) banda de luz difusa larga no próprio sombreamento (nunca chega a branco); (b) pinceladas largas e suaves só nas cristas convexas das dobras (concavidade armazenada por pixel), seguindo o campo de dobras, com mistura para um tom quente (não branco) e dupla passada larga/estreita; sem brilho especular.
4. **Classificação automática de bordas** (`borda:` manual continua valendo como override):
   - Interna: pontuação = 0,34·dureza do material (metal/cristal 1 … pele 0,25) + 0,26·contraste local + 0,22·degrau de profundidade + 0,18·inclinação da superfície; lado iluminado suaviza (×0,72); sombra profunda com baixo contraste vira aresta perdida. ≥0,62 dura (linha firme ou brilho de quina em metal/cristal), <0,4 suave, <0,18 ou sombra = perdida.
   - Externa (silhueta): dureza do material + importância da peça (área) + lado da luz; espessura 0,72–1,32 e perda na sombra.
5. Métricas do campo por material (`spec.metricas`) para validar a coerência com números.

## Validação
Métricas de coerência do campo de direção (peças que pintam; 0–1, "baixa" = fração de pixels com coerência < 0,15):
| | fase 3 | fase 3.1 |
|---|---|---|
| pele (Lenhador) | 0,75 (10,2% baixa) | 0,88 (0%) |
| pele (Iara) | 0,84 (4,1% baixa) | 0,94 (0,1%) |
| cristal (Iara) | sem pincelada | 0,94 (0%) |
Visual (ver imagem): cristais com facetas, arestas e brilhos por plano claramente mais definidos; manga de tecido com volume por tom largo e sem brilho; arestas do metal/pedra mais firmes e as de pele mais discretas; a pele melhora de modo sutil (por projeto: sem ruído).

## Desempenho (Chrome em CPU, qualidade padrão, ms/imagem)
| | fase 3 | fase 3.1 |
|---|---|---|
| Lenhador | ~234 | ~262 (+12%) |
| Iara | ~310 | ~330 (+6%) |
O custo vem da classificação de bordas e do passe de facetas.

## Limitações
- Metal plano (fivela, cabeça do machado) continua com baixa coerência de campo (72% dos pixels): precisa de um modo para superfícies planas (direção do bisel/eixo da peça).
- A pele é anatômica mas o efeito é sutil em tamanho de jogo; aparece ao zoom.
- O rosto usa guias de planos fixos (testa/bochecha/mandíbula); não acompanha rotações da cabeça além de `dir`.
- Facetas são setores angulares de uma cúpula suavizada, não polígonos independentes; cristais muito finos têm poucas facetas.
- Classificação de borda não usa ainda oclusão real (apenas degrau de profundidade e luz).
- Sem animação (escopo desta fase).
