# Fase 4.5C — Gate artístico de abertura do cabelo da Iara

Experimental e comparativo. `prototipo/iara_cabelo_gate_f45c.js` (`iaraCabeloGate45C(fase, {gate})`) é um envelope sobre `iaraCabeca45B` (4.5B ativa). `gate:'original'` ou `experimento:false` devolve a 4.5B com **0 pixels** de diferença (3 qualidades, 2 outras fases). `iara.js`, `iara_cabeca_f45b.js`, `src/` e o Lenhador ficaram sem diff contra o HEAD. Não toquei no corpo, na cauda, na pose, nas flores nem na cabeça; não iniciei a 4.5D.

## 1. As três alternativas
Só os três grupos de mechas que cobrem os ombros e o corpo são regenerados (traseiras: 8, do meio: 4, laterais: 4), com **as mesmas sementes, cores, larguras e brilhos de `iara.js`** (a contagem das 33 mechas e das 198 peças é igual; a regeneração com as raízes originais reproduz a 4.5B em 0 px). Mudam raiz, ângulo, comprimento, gravidade e, nas B e C, a ordem de desenho. As raízes são levemente diferentes entre o lado esquerdo e o direito (sem simetria).
- **A, conservadora:** as 4 laterais saem ~1,5 unidade para fora, ficam 3–6 mais curtas e abrem 0,1–0,15 rad. Nada mais.
- **B, intermediária:** traseiras externas e do meio mais para fora; as 4 do meio passam por trás do corpo (desenhadas antes do pescoço e da túnica); laterais mais para fora (gravidade 0,22).
- **C, mais aberta:** traseiras **e** do meio por trás do corpo; laterais caem por fora dos ombros e braços (gravidade 0,2, ângulos 2,5–2,6 / 0,55–0,68, comprimentos diferentes por lado). O volume das mechas, a cor, o fluxo e o brilho são os mesmos.

## 2. Comparações visuais
`comparacao_fase4_5c_geral.png` (1x, 1,4x e 2x das quatro versões), `_completo`, `_cabelo`, `_ombros_colo`, `_bracos` (ampliações), `_silhueta`; página `prototipo/iara3.html` (alternativa, vista e qualidade selecionáveis; original ao lado).

## 3. Silhueta (qualidade alta)
Área: A 1,000, B 1,009, C 1,015 da 4.5B. Largura da silhueta em y −46: 77 → 77 / 79,5 / 79; em y −34: 76,5 → 76,5 / 79 / 77,5. Nenhuma alternativa estreita a silhueta; B e C a alargam ~1–2% (as mechas externas se afastam). A silhueta continua dominada pelo cabelo; os ombros não aparecem no contorno (o cabelo ainda cai por fora deles).

## 4. Alterações nas mechas
Nenhuma mecha eliminada (33/33), nenhuma cor trocada. Área visível de cabelo (px, estimada pela diferença com a versão sem cabelo): A 99,3%, B 100,4%, C **83,7%** da 4.5B (em C o cabelo atrás do corpo some atrás da túnica e dos braços; é a perda de volume visível, não de mechas).

## 5. Impacto na identidade visual
- **A:** praticamente igual à 4.5B (diferença só vista em zoom). Identidade intacta, mas não revela o corpo.
- **B:** igual em 1x e 1,4x; com zoom, os ombros e as laterais do tronco aparecem um pouco mais e o cabelo fica ligeiramente mais "caído para os lados". Identidade intacta. Os braços continuam cobertos.
- **C:** a Iara ainda é a Iara: cabelo longo, azul, volumoso, com a mesma franja e coroa de flores, e a cabeça e a pose não mudam. A leitura muda: agora há ombros, colo e antebraços, e o conjunto parece uma menina sentada com o cabelo caído para trás e para os lados. Não virou "moldura": o volume externo se mantém, as mechas têm comprimentos e ângulos diferentes e uma delas ainda cruza o ombro.

## 6. Leitura do corpo (a pergunta principal)
Medida grosseira (fração dos pixels de corpo, pele e túnica, que não são alterados pelo cabelo; não é prova de qualidade): 4.5B 48,2%; A 48,7%; B 47,9%; **C 92,5%**. Visualmente, A e B **não** revelam o corpo de forma que justifique uma reconstrução (diferença quase imperceptível em 1x). A C o revela: ombros, colo e braços aparecem por inteiro.

O que o gate também revelou, e é importante: **o corpo atual, uma vez visível, é fraco.** Em C os braços são dois tubos largos e uniformes (grossos demais para a túnica), com ombros sem deltoide nem trapézio, contorno mole e pele lisa; o colo e a transição ombro–peito são o barril antigo. Em 1x já se nota que os braços parecem pesados. Ou seja: a abertura de C só funciona se o corpo for reconstruído. Sem a reconstrução, C é **pior** que a 4.5B; com ela, C é a única que entrega o ganho.

## 7. Recomendação
Respondendo à pergunta: **sim, a abertura C revela o suficiente para justificar a reconstrução anatômica do tronco, braços e mãos, e só ela.** A e B são seguras mas inúteis para esse fim (não revelam nada que justifique o trabalho). Recomendo **C** para a 4.5D, com estas condições:
1. a 4.5D reconstrói ombros, tronco, braços e mãos **antes** de adotar C (C é um experimento que depende dessa reconstrução para ficar bom);
2. manter `gate:'C'` opt-in e reversível; se a reconstrução não ficar à altura, voltar à 4.5B ou usar B (que é neutra);
3. rever depois da 4.5D os ajustes finos da C (alguns fios na região da cintura e a perda de ~16% de cabelo visível), porque o corpo novo muda o que o cabelo precisa cobrir (mãos, pérola, cauda ficam como estão).
Se a decisão for não reconstruir o corpo, a recomendação é **manter o cabelo da 4.5B** (A/B não trazem ganho e C pioraria a leitura).

## 8. Arquivos
**Criados:** `prototipo/iara_cabelo_gate_f45c.js`, `prototipo/iara3.html`, `ferramentas/comparar-fase45c.js`, `ferramentas/regressao-fase45c.js`, `prototipo/comparacao_fase4_5c_{geral,completo,cabelo,ombros_colo,bracos,silhueta}.png`, este relatório. **Modificados:** nenhum.

## Testes e limitações
`regressao-fase45c.js`: **regressão ok** (arquivos aprovados sem diff; original = 4.5B em 0 px; regeneração = 0 px; mesma contagem de peças e mesmas cores de mechas em A/B/C; as peças que não são mechas têm mat/cor/vol/geometria idênticos; silhueta 0,97–1,06; olhos/nariz, base, cristais, pérola e flores com 0 px de alfa). Desempenho (padrão, mínimo de 7 execuções, ms): 4.5B 459, A 410, B 440, C 402 (ruído). **Limites:** a cor média em regiões sem alteração geométrica tem diferença residual de 3–5 (de 255) no rosto e até 8 nos cristais e ponta da cauda em B/C (textura fina; causa não isolada, provavelmente a reordenação e a sombra de contato). Perto do cabelo as diferenças são esperadas (mechas mudam de lugar). Ajustes finos de B e C foram feitos à vista.
