# Fase 4.5B — Cabeça e pescoço anatômicos da Iara

Implementação independente: `prototipo/iara_cabeca_f45b.js` (`iaraCabeca45B(fase, opc)`), um envelope que chama `iaraNova` (`prototipo/iara.js`, **não alterado**) e troca só as peças da cabeça e do pescoço. `opc.reconstrucao === false` devolve exatamente a Iara anterior (0 pixels, três qualidades e outras fases do ciclo). `src/anatomia.js`, `src/pintor*.js` e todos os arquivos do Lenhador ficaram sem diff contra o HEAD (conferido na regressão). Nota: o enunciado da fase chegou cortado na última restrição ("Não alterar `src/pintor…"); segui o padrão das fases anteriores (motor compartilhado intocado, relatório estruturado, sem iniciar a próxima fase).

## 1. Diagnóstico e preservação
Construção antiga (em `iara.js`): pescoço = `tubo` de 2 pontos (PELE_S, raio 5→6,4, `pinta:false`); colo = spline de 7 pontos (PELE, `pinta:false`); cabeça = 14 peças de relevo `soloAltura` do `Rosto()` (arcada, maçã, órbita, nariz, filtro, sulco) + 1 spline de 10 pontos (y −73 a −45,5, meia-largura máxima ≈13) com `usaRelevo` e tinta fixa. **Dependências do contorno antigo:** nenhuma das feições. Olhos, cílios, sobrancelhas, boca e narinas (27 peças, `ROSTO.feicoes`) são posicionados só por `cx, cy, larg, alt` do `Rosto`. Cabelo (cálota, 4 mechas laterais, franja), flores e folhas têm coordenadas próprias e não leem o contorno da cabeça. A ordem de desenho (feita à mão) é: ...pescoço → colo → túnica → braços → mechas de trás e do meio → mãos → pérola → relevo do rosto → **cabeça** → **feições** → cálota → mechas laterais e franja → flores → folhas. Mantida integralmente.

## 2. Nova construção anatômica
**Os parâmetros atuais de `Anatomia.Cabeca` não bastam sozinhos:** as larguras do contorno e o tamanho das massas são absolutos (calibrados para a cabeça do Lenhador, larg 33; a 0,85–1,35 do zigoma só se chega a ±3 unidades). Com `larg: 23` as feições se posicionam certo, mas o crânio sairia 40% largo demais e o zigoma ficaria mais largo que a têmpora. Em vez de mexer em `anatomia.js`, o envelope constrói a cabeça num **espaço de referência** (larg 33) e leva tudo à Iara por uma **afinidade** (x·0,697, y·0,859): vértices e tangentes do contorno, centros, extremos, raios e alturas das massas. As feições da Iara caem exatamente onde estavam, porque a razão 23/33 é a mesma das fórmulas de `Cabeca`.
- Contorno Hermite de 42 vértices por marcos (coroa, frontal, têmpora, zigoma, malar, gônio, corpo da mandíbula, mento). Parâmetros femininos/infantis: `cranio 0,92, zigoma 0,95, mandibula 0,8, queixo 0,82, testa 0,96`. Medido: 0 quinas, 12 inflexões, curvatura máxima 0,434, bbox −12,25…12,25 × −73…−45,5 (mesmo topo, mesmo queixo e largura próxima à antiga: 13).
- 25 massas faciais (testa, arcada, órbita, zigoma, fossa, mandíbula, masseter, queixo, maxila, nariz). **Mais suaves que no Lenhador:** `massaK 0,6` (altura/raio), planos da testa e do nariz desligados (`pesos`), zigoma 0,3, arcada 0,3, mandíbula 0,7, masseter/maxila/sulco 0,6, ponta e asas do nariz 0,6. Cada ajuste veio de um defeito visto na imagem (faixa diagonal clara/escura na bochecha com o zigoma cheio, facetas na testa e nariz, "segunda sobrancelha" pela arcada).
- Feições: o mesmo `P.Rosto` com os **mesmos parâmetros** de `iara.js` (olho .27×.15, íris `#2a78bd`, cílios, boca larga 0,3, sorriso doce, `sobrEsp .03`), agora guiado pelos marcos de `Cabeca`; só a largura da boca foi forçada nos marcos para 0,3·larg, como era.

## 3. Pescoço e transição
Pescoço e colo são **uma peça fundida** (`F.fundir`, k 1,2): varredura do pescoço (meia-largura 4,5 → 4,0 → 5,4) fundida à spline original do colo, que fica como estava. Massas muito baixas (≤0,2): esternocleidomastoideo, clavículas e trapézio superior; incisura jugular removida (virava uma marca no 1x). Sem tocar em ombros, tronco, túnica ou braços. A sombra sob o queixo vem do contato com a cabeça. Sem furos na faixa queixo→decote em 3 qualidades.

## 4. Pintura da pele
`geoSuave` da cabeça (escala 3, raio 3,2, calor 0,06, rubor 0,06, sombra quente 1): cavidade comprimida em vez de recortada, rubor só nas convexidades (maçãs, ponta do nariz), nada de manchas fixas (`tintaFixa 0`, como no Lenhador). Pinceladas da pele da cabeça mantidas (a peça continua pintada). Pescoço/colo continuam `pinta:false`, como antes (ver seção 9).

## 5. Cabelo e flores
**Não toquei.** As peças de cabelo, flores e folhas são as de `iaraNova` (mesmos objetos, mesma ordem). Verificado: geometria, cor, vol, fluxo e brilho idênticos nas 154 peças que não foram substituídas. Nenhum encaixe exigiu mudança no cabelo (o contorno novo tem o mesmo topo, queixo e largura quase igual).

## 6. Arquivos
**Criados:** `prototipo/iara_cabeca_f45b.js`, `prototipo/iara2.html`, `ferramentas/comparar-fase45b.js`, `ferramentas/regressao-fase45b.js`, `prototipo/comparacao_fase4_5b_{geral,cabeca,pescoco,nua,silhueta,feicoes,completo}.png`, este relatório. **Modificados:** nenhum.

## 7. Comparações visuais
`geral` (1x/1,4x/2x e ampliado), `cabeca` e `completo` (cabeça + cabelo, 8–10x), `pescoco`, `nua` (cabeça sem cabelo nem flores), `silhueta` (contorno antigo vermelho × novo azul), `feicoes` (olhos, cílios, sobrancelhas e boca antes e depois, isolados). **Avaliação visual:** a cabeça deixou de ser uma esfera com feições; há queixo definido, mandíbula delicada, maçãs levemente salientes, ponte e ponta do nariz, testa integrada; o pescoço passa de cilindro liso a coluna com sombra do queixo. Em 1x e 1,4x a diferença é discreta (o cabelo cobre as laterais); em 2x e acima se lê bem. `feicoes`: indistinguíveis (0 px de diferença de silhueta).

## 8. Testes e regressões
`testar-anatomia.js` 203 ok; `testes.js --rapido` 26 ok; `regressao-fase45b.js` **regressão ok**: 20 arquivos aprovados sem diff; `reconstrucao:false` = original (0 px, 3 qualidades, 2 outras fases); mesma contagem de peças (198) e 154 não substituídas idênticas; geometria das 27 feições idêntica e **silhueta das feições 0 px**; marcos idênticos às fórmulas do Rosto; contorno sem quinas, olhos/boca/nariz dentro; pescoço sem furos; massas ≤2,5; Lenhador idêntico depois de chamar a Iara; fases 0,25/0,5/0,75 ok.
- **Fora da cabeça e do pescoço:** silhueta 0 px nas regiões da cauda, base, cristais, mãos/pérola, cabelo, flores e túnica; no total 19 px de alfa (5 em qualidade padrão), todos na borda do pescoço. Cor média (0–255): cauda 0,2; base e cristais 0; mãos/pérola 0,6; flores 0,7; cabelo 1,1–1,7; túnica 1,4 (vizinha ao pescoço: sombra de contato nova). Cabeça 11,3 e pescoço 13,3 (esperado, é a mudança).
- Para não deslocar a textura de tudo que vem depois (o Pintor semeia por índice e usa um gerador único), as 14 peças de relevo do Rosto antigo e uma das duas do pescoço viraram **marcadores inertes** (altura ≈0, sem pintura nem sombra). Sem isso a cor média de cauda, mãos, cabelo e túnica subia para 3–8.

## 9. Desempenho
`comparar-fase45b.js perf`, 9 execuções intercaladas (mínimo, ms): duas rodadas, desempenho 157→171 e 177→188; padrão 325→327 e 394→434; alta 583→600 e 638→687. O custo é pequeno, cerca de +3 a +10%, no limite do ruído da máquina (que varia 20% entre rodadas); montagem do spec 0,2→0,4 ms. Peças: 198 nas duas.

## 10. Limitações restantes
- Em ampliação (≥8x) a pele ainda tem um leve mosqueado (laranja) perto do nariz e do canto da boca, e a bochecha direita fica mais escura que a esquerda (luz da esquerda). Em 1x–2x não aparece.
- O pescoço e o colo estão com `pinta:false` (como antes) para preservar a sequência do gerador aleatório; por isso não têm pinceladas, só sombreamento.
- O pescoço quase não aparece: o queixo (y −45,5) fica a 1,5–5 unidades da gola da túnica. Trapézio e clavículas são sutis de propósito e só aparecem em zoom.
- O contorno vem da afinidade de uma cabeça de referência: o ganho de naturalidade é real, mas os parâmetros femininos foram ajustados à vista. Se a avaliação visual pedir mais ou menos queixo, as alavancas são `forma.queixo`/`forma.mandibula` e `pesos`.
- A orelha continua escondida pelo cabelo; o corpo (ombros, tronco, braços, mãos) e a cauda não foram tocados e seguem como no relatório 4.5A (itens 2–4).
- A textura fina das peças desenhadas depois da cabeça (cálota, mechas laterais, franja, flores) muda um pouco (cor média ≤1,7) porque a pele nova consome números aleatórios diferentes; forma, cor e brilho das mechas são idênticos.

Não iniciei a Fase 4.5C (corpo aberto) nem alterei o cabelo, o corpo, a cauda ou o Lenhador. Aguardo a avaliação.
