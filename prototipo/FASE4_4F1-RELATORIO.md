# Fase 4.4.1 — Polimento artístico dos materiais e reforços das botas

Implementação independente: `prototipo/lenhador_botas_f44f1.js` (`lenhadorBotas44F1`), um envelope sobre `lenhadorBotas44` (aprovada). Mexe só em cor, relevo de borda e sombra de contato dos painéis de biqueira e de calcanhar, e nas costuras. `polimento:false` devolve exatamente a 4.4 (0 pixels). Nenhum arquivo aprovado, `src/anatomia.js` nem `src/pintor*.js` foi alterado (`git diff` contra o HEAD na regressão).

## 1. Diagnóstico
Recortes ampliados (`comparacao_fase4_4f1_{botas,biqueira,calcanhar}.png`) e em 1x/1,4x (`_geral.png`).
- **Corpo principal:** funciona (volume, luz, desgaste discreto); não foi tocado.
- **Geometria dos painéis:** correta (contornos orgânicos, dentro do corpo, sem auto-interseção); não foi tocada.
- **Contraste tonal:** o problema. Os painéis eram o couro misturado 22% com quase-preto (#2a1810). Mesmo com luminância média parecida com a do corpo (48–54 contra 48–49), eram chapados e tinham manchas escuras (mínimo de luminância 12–22 de 255).
- **Iluminação/bordas:** o painel herdava a sombra de contato padrão (força 0,55) e não tinha contorno, então a borda era um degrau tonal sem relevo; no calcanhar (lado iluminado) isso virava um remendo escuro.
- **Costuras:** tracejado fixo da 4.4, em posições escolhidas à mão, e que ficavam coladas na borda externa da bota, onde se liam como pontilhado.
- **Textura/desgaste:** já discreto desde a 4.4 (0,05/0,12); mantido.
- **Barra do cano, dobras do tornozelo, transição couro/sola:** funcionam; mantidas.

## 2. Correções executadas
- **Painéis:** em vez de escurecer o couro, cada painel recebe um tom de couro **mais quente e um pouco mais claro** que o corpo (mistura de 28% da biqueira e 36% do calcanhar com `#9a6038`), como um reforço sobreposto que pega luz. Sem nenhum preto.
- **Relevo de borda:** `chanfro` 2,0 (padrão 1,0): luz no lado iluminado, sombra no oposto; `borda: 'suave'` (sem linha de contorno, para não escurecer e não ampliar a silhueta).
- **Sombra de contato discreta:** 0,25 na biqueira e 0,10 no calcanhar (antes 0,55), e `vol` 0,5 no calcanhar.
- **Costuras:** substituí as da 4.4 por costuras que **acompanham o contorno real de cada painel**, recuado 0,85 para dentro, só nos trechos a mais de 1,3 da borda externa da bota; traços de comprimento variável ([1,1; 1,3; 0,8; 1,4; 1,0; 1,2]), cor `rgba(228,190,140,0,4)`, largura 0,38. As da bota esquerda ficam cortadas atrás da direita.

## 3. Geometria e silhueta preservadas
Provas (3 presets): silhueta do personagem **idêntica pixel a pixel** (diferença exata de alfa = 0, em qualidade padrão e alta); contornos (vértices, guias, caixas) e a ordem das 87 peças idênticos; nas peças que não são painéis, cor, vol, chanfro, sombra e massas idênticos; calças, jeans, pernas, solas, canos e tudo fora das botas com 0 pixel de alfa diferente. Cor fora das botas: 0 de diferença na cabeça, tronco, braços, mão e machado (a contagem de peças não mudou, então a textura aleatória não se deslocou); 0,6 nas calças (vizinhança da barra) e 3,6 na região das botas (esperada, é a mudança).

## 4. Pintura e materiais
Mantidos: cor-base do corpo (#5a3a26 / #684430), luz geral, aparência fosca, desgaste discreto, sombras quentes e a relação entre as botas (luminância mediana E/D: 40/45 → 42/48; a direita segue mais clara). Painéis (luminância de 0–255): mediana 46 → 60, p5 21 → 29, mínimo 12 → 18: painéis um pouco mais claros que o corpo (+14 a +16), sem mancha escura. Degrau de borda: 8,6–10,2 → 12,3–13,1: a borda ficou **mais definida de propósito** (relevo), não mais abrupta em cor.

## 5. Comparações visuais
`comparacao_fase4_4f1_geral.png` (completo e em 1,4x/1x), `_botas` (as duas botas), `_biqueira`, `_calcanhar` (ampliações), `_presets` (padrão/robusto/esguio completos e recortes); página `prototipo/botas2.html`.
**Avaliação visual:** a biqueira passa de mancha escura a capa de couro sobreposta, com borda com luz e sombra e costura interna; o calcanhar passa de remendo escuro a reforço quente e integrado, com a costura visível só em zoom. Em 1x e 1,4x a diferença é discreta (a bota já lia como bota desde a 4.4) mas as manchas escuras sumiram.

## 6. Arquivos
**Criados:** `prototipo/lenhador_botas_f44f1.js`, `prototipo/botas2.html`, `ferramentas/comparar-fase44f1.js`, `ferramentas/regressao-fase44f1.js`, `prototipo/comparacao_fase4_4f1_*.png`, este relatório. **Modificados:** nenhum.

## 7. Testes e regressões
`testar-anatomia.js` 203 ok; `testes.js --rapido` 26 ok; `regressao-fase44f1.js` **regressão ok** (itens da seção 3, `polimento:false` = 4.4, painéis sem preto e mais claros que antes, relação E/D preservada).

## 8. Desempenho
9 execuções intercaladas (mínimo, ms; padrão/robusto/esguio, 4.4 → 4.4.1): desempenho 130/126/122 → 126/130/122; padrão 262/255/266 → 257/265/264; alta 521/485/490 → 477/521/482. Dentro do ruído; 87 peças nas duas.

## 9. Limitações restantes
- A parte visível da biqueira da bota esquerda (entre as botas) é um recorte pequeno do painel e lê-se como uma mancha clara; vem de a pose esconder esse pé atrás do direito, não do polimento.
- Em 1x as costuras praticamente não se leem: foram integradas em vez de engrossadas, como pedido; só aparecem em zoom.
- O painel agora é mais claro que o corpo; se a avaliação visual preferir um painel quase do mesmo tom, a alavanca é `painelMistura` (0,28 biqueira / 0,36 calcanhar).
- A barra do cano continua um bloco liso (não fazia parte do problema).

Não iniciei a Fase 4.5 nem toquei na Iara. Aguardo a avaliação.
