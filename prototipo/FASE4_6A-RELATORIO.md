# Fase 4.6A — Proporção de acessórios: auditoria e calibração do chapéu do mago

Experimental e reversível. **Nenhum arquivo existente foi modificado** (nem `src/`, nem Lenhador, nem Iara; confirmado por `git diff` na regressão). Criados: `prototipo/acessorios_f46a.js` (referências + chapéu), `prototipo/mago_teste_f46a.js` (personagem de teste), `prototipo/mago.html`, `ferramentas/comparar-fase46a.js`, `ferramentas/regressao-fase46a.js`, `prototipo/comparacao_fase4_6a_{geral,cabeca,completo,silhueta}.png`, este relatório.

## 1. Diagnóstico (auditoria)
- **Não existe mago nem sistema de acessórios no motor.** O mago em que o problema apareceu foi o desenho de teste no chat (SVG feito à mão), não uma peça do Pintor. Para tornar o problema testável, criei o `mago_teste_f46a.js` (cabeça `Anatomia.Cabeca` + `Rosto`, barba em mechas, túnica e cajado provisórios) e reproduzi nele, como `Acessorios.ORIGINAL`, as medidas do desenho.
- **Como acessórios existem hoje:** listas de coordenadas absolutas dentro de cada personagem: gorro do Lenhador (`lenhador_cabeca.js`: `organica` de 8 pontos e um `tubo` de aba), cinto (`tubo` de 3 pontos), machado, botas, coroa de flores da Iara. Todas são medidas digitadas em unidades do mundo, calibradas à vista para aquela cabeça. Não há escala, encaixe nem referência: `Anatomia.Cabeca` devolve `bbox` e `marcos`, mas nada os usa para acessórios. A interação com cabeça/cabelo é só por ordem de desenho e sobreposição.
- **Medidas absolutas ou relativas:** 100% absolutas. Trocar a cabeça obriga a reescrever o acessório.

## 2. Causa exata da desproporção
Medidas absolutas escolhidas sem referência à cabeça, e de forma **acumulada**, não por um único número:
| Parte | Original | Em relação à cabeça |
|---|---|---|
| Largura da aba | 2,5 × W | quase o dobro do que um chapéu de mago precisa para ler como tal |
| Base da copa | 1,95 × W | a copa engole a cabeça (um chapéu usa ~1,2 × W) |
| Altura da copa | 1,5 × HH | alta demais junto da base larga: vira "montanha" |
| Assento da aba | 0,30 × HH abaixo do topo | cai sobre os olhos |
| Inclinação / curvatura | 0,9 / 0,9 | ponta quase horizontal |
Resultado medido: chapéu = 26% da área do personagem (largura igual à do corpo inteiro), **olhos totalmente cobertos** (0 px de branco do olho contra 12 sem chapéu). O gorro do Lenhador, aprovado, mede 1,26 × W de largura e 0,78 × HH de altura (é um gorro; serve de régua de assento e encaixe, não de proporção de mago).

## 3. Calibração do chapéu (parte a parte, não escala única)
Cada parâmetro foi ajustado separadamente, a olho, em 1x e ampliado: aba 2,5 → **1,75 × W** (ainda grande: é um chapéu de mago, o exagero é intencional); espessura em perspectiva 0,2 → 0,16; caída das pontas 0,05 → 0,07 (a aba pesa); base da copa 1,95 → **1,2 × W**; altura 1,5 → **1,15 × HH**; inclinação 0,9 → 0,55; curvatura 0,9 → 0,6 (ponta dobra sem tombar); assento 0,30 → **0,06 × HH** (aba na testa, sobrancelhas à mostra); faixa 0,2 → 0,12. O chapéu fica com silhueta clara de chapéu de mago, 13,8% da área, e a cabeça e o rosto voltam a ler.

## 4. Sistema proporcional
`Acessorios.referenciaCabeca(CAB)` devolve `{cx, W, HH, topo, queixo, yBrow, yOlho}` a partir do `bbox` e dos `marcos` da `Cabeca`; `Acessorios.chapeuMago(ref, params)` calcula tudo em frações dessas medidas (testado: cabeça 1,5× maior → chapéu 1,5× maior). Cada categoria tem referência própria, **não** há fator universal (`Acessorios.REFERENCIAS`): chapéu/capacete → cabeça; ombreira → largura dos ombros (acrômios do `Tronco`); luva → mão (palma, punho); cinto → largura da cintura do tronco; mochila → largura e comprimento das costas; arma → altura do corpo + ponto de empunhadura. **Só o chapéu está implementado** e validado; as demais são previsão de contrato, sem código (não quis generalizar antes de validar o primeiro caso).

## 5. Implementação e reversibilidade
`magoTeste46A(fase, {chapeu:'original'|'calibrado'|'nenhum', chapeuParametros})`. O chapéu são 4 peças (aba, copa, faixa, fivela) sempre **no fim** da lista, então não deslocam a contagem nem o RNG das peças anteriores, e a contagem é a mesma nas duas versões. `chapeu:'original'` reproduz as medidas problemáticas; `'nenhum'` remove só as 4 peças. Nada do motor foi tocado.

## 6. Comparação visual
`comparacao_fase4_6a_geral.png` (1x/1,4x/2x), `_cabeca` (ampliação), `_completo`, `_silhueta` (originais e sobreposição). `prototipo/mago.html` alterna original/calibrado/sem chapéu e tem um controle deslizante por parâmetro do chapéu. **Avaliação em 1x:** o original esconde a cabeça e parece um chapéu maior que o mago; o calibrado mantém a leitura de "chapéu de mago" e deixa os olhos e a barba à vista. Em 1x a barba e as laterais brancas (provisórias) ainda dominam o rosto, o que não é do chapéu.

## 7. Testes e regressões
`regressao-fase46a.js`: **regressão ok**. Arquivos aprovados (Lenhador, Iara, `src/`) sem diff; Lenhador e Iara renderizam igual antes e depois de carregar os módulos novos; mesma contagem de peças; as peças que não são chapéu são idênticas nas três versões (mat, cor, geometria); independência das partes (cada parâmetro só altera as peças que lhe cabem: aba, copa, faixa, fivela); escala com a cabeça; largura da aba por qualidade (desempenho/padrão/alta) 1,73/1,75/1,76 × W; faixa de proporções do calibrado; olhos visíveis (original 0, calibrado 12 = sem chapéu 12). Fora do chapéu a diferença residual é ≤4,2/255 de cor e ≤7 px de alfa nas bordas (passes globais do Pintor e sombra de contato). `testes.js --rapido` 26 ok; `testar-anatomia.js` 203 ok.

## 8. Limitações
- Personagem de teste e corpo são provisórios; o conjunto cabelo-barba-sobrancelhas não foi calibrado.
- A aba usa uma elipse com pontas caídas, não uma aba orgânica com ondulações e dobras (limite do desenho, não das proporções).
- Os valores calibrados foram ajustados à vista para esta cabeça; só foi validado um personagem. O sistema escala com a cabeça, mas não foi testado em cabeças de proporção diferente (por exemplo a da Iara).
- O sombreamento do chapéu sobre a testa vem da sombra de contato do Pintor, sem controle fino.
- O jogo não foi alterado; nada está integrado.

## 9. Recomendação
Validar este chapéu no mago de teste (esta fase); em seguida aplicar o **mesmo padrão** a um acessório de cada vez: (1) o gorro do Lenhador como segundo caso de chapéu (só leitura primeiro: expressar as medidas atuais em frações de `Cabeca` e conferir 0 px; só depois qualquer ajuste), (2) cinto (referência: largura da cintura do `Tronco`), (3) ombreiras e luvas (`Tronco`, `Mao`), (4) mochila e armas por último (dependem de empunhadura e de costas). Cada passo opt-in e com regressão como esta. Não recomendo mexer no Lenhador aprovado sem essa leitura prévia.
