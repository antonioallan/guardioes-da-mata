# Fase 4.2A.1 — Refinamento da cabeça anatômica

Sem fase 4.2B, Iara, animação ou mudança em `prototipo/lenhador.js`. Antes/depois: `comparacao_fase4_2a1.png`; variações: `cabeca_variantes_fase4_2a1.png`; cabeça nua ampliada: `cabeca_zoom_fase4_2a1.png`; ao vivo: `prototipo/cabeca.html`. Versões anteriores preservadas em `*_f42a.js`.

## 1. Continuidade do zigoma
Causa: a variação do zigoma só alterava um vértice e dois vizinhos, com tangentes automáticas (Catmull-Rom ponderado), o que gerava ponta/ondulação. Correção (`Anatomia.Cabeca`): a variação é uma ondulação gaussiana ao longo da altura (largura cresce com a intensidade) somada aos marcos vizinhos; o perfil de meia-largura é uma curva contínua (PCHIP, sem sobrepasso) e os vértices entre f=0,21 e 0,86 recebem **tangentes exatas** da curva (silhueta C1 que segue o perfil). Marcos ficam espaçados conforme a intensidade; zigoma é grampeado a [0,85; 1,35].
Medido (curvatura máxima na região zigomática, sem quinas em nenhum caso): 0,9→0,64; 1,0→0,50; 1,1→0,42; 1,2→0,44; 1,3→0,44. Antes, 1,2–1,3 gerava pontas visíveis.

## 2. Manchas frias
Diagnóstico (`pintor.js`): (a) o sombreamento de cavidade da pele (`GEO`) satura em 1 unidade e escurece/azula forte (−20% R, −15% G, quase sem perda de B); (b) a sombra da pele usa o tom frio (azul-acinzentado) do ambiente; (c) uma mancha era geométrica de fato: a **crista do zigoma terminava em y=−75** como uma bolha convexa com anel escuro, e a fossa da bochecha estava posicionada abaixo do queixo (erro de escala eh×4,2).
Correções, sem remover concavidades: geometria (zigoma termina sob o olho; fossa reposicionada; corpo da mandíbula virou uma **crista contínua** gônio→queixo em vez de uma cúpula) e material (opt-in `geoSuave` na peça: compressão suave da cavidade em vez de clamp, raio de suavização maior, cavidade mais avermelhada que azulada, sombra subsuperficial quente). Peças sem `geoSuave` não mudam.

## 3. Material da pele
Medição de cor média (cabeça nua): testa orig (196,144,88) × anat 4.2A (190,138,86); bochecha direita orig (238,131,90) × anat 4.2A (246,178,111): o original era mais rosado por causa das manchas fixas de cor, a anatômica ficou amarelada. Ajuste por material: calor no meio-tom (`calor`), rubor geométrico nas convexidades (maçãs, ponta do nariz; **sem manchas fixas**) e sombra quente. Resultado: testa (191,133,82), bochecha esquerda (254,149,94 × 251,161,98 orig). A bochecha direita iluminada continua mais clara que a original (247,170,106 × 238,131,90).

## 4. Teste anatômico isolado
`lenhadorCabeca(fase, {nu:true, forma:{...}, expressaoMarcos})` remove cabelo/barba/chapéu mantendo marcos e parâmetros. Mostrado lado a lado com o original nu em `cabeca_zoom_fase4_2a1.png` e com variações de zigoma (0,88; 1,12; 1,25; 1,35), mandíbula (0,85; 1,2), queixo (0,8; 1,3) e combinação.

## Validação
- Regressão: Lenhador original pixel-idêntico ao motor anterior (0 diferenças; 3 qualidades). `testes.js --rapido`: 26 ok. `testar-anatomia.js`: 52 ok (novos: zigoma 0,9–1,3 sem pontas/quinas, monotonicidade, grampeamento, vizinhos acompanham).
- Desempenho (ms/imagem, mesma execução, original → anatômica): desempenho 124→101, padrão 212→208, alta 352→380 (+8%; medições variam ±10% entre execuções). Antes (4.2A): 114/208/357.

### Avaliação separada
1. **Correção geométrica:** boa. Silhueta C1 com marcos estáveis; zigoma contínuo na faixa suportada; massas sem pontas/anéis; fora de 0,85–1,35 o contorno não é garantido.
2. **Silhueta e desenho:** boa na cabeça nua: crânio, testa→têmpora→zigoma, bochechas, mandíbula, queixo e órbitas legíveis; variações mudam o caráter do rosto (mandíbula/queixo ainda sutis). A barba esconde mandíbula/queixo no personagem completo.
3. **Pintura e materiais:** melhor, mas o menos resolvido: manchas frias desapareceram e a cor ficou próxima, porém surgem pequenas manchas rosadas nas laterais do nariz/bochechas (rubor geométrico em feições pequenas) e o lado iluminado ainda é mais claro que o original. O realce de pele continua dependendo do `GEO` e da luz; precisa de ajuste fino de materiais.

## Limitações restantes
Rubor geométrico ligeiramente mosqueado; zigoma >1,35 ou <0,85 não suportado; mandíbula/queixo pouco visíveis com barba; giro pequeno (sem 3/4 completo); boca só validada geometricamente; barba/cabelo ainda não derivam dos marcos.
