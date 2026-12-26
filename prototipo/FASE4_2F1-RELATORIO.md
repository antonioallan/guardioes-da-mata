# Fase 4.2F.1 — Refinamento visual do jeans e da leitura anatômica das pernas

Implementação independente: `prototipo/lenhador_pernas_f42f1.js` (função `lenhadorPernas42F1`), que **chama a 4.2F sem alterá-la** e só reescreve as massas de sombreamento e as opções de pincelada das duas calças. `opc.refino === false` devolve exatamente a 4.2F (0 pixels de diferença). `lenhador_pernas.js`, `src/anatomia.js`, `src/pintor*.js` e todos os protótipos aprovados ficaram **sem nenhuma alteração** (conferido por `git diff` contra o HEAD na regressão).

## 1. Diagnóstico das manchas originais
`ferramentas/diagnostico-manchas.js` → `prototipo/diagnostico_fase4_2f1_manchas.png`. Separa (A) o sombreamento do campo de altura das massas (sem pinceladas) e (B) os realces pintados do tecido; atribui o clareamento a cada massa removendo-a uma a uma (3 presets).

| Fonte | padrão | robusto | esguio |
|---|---|---|---|
| (B) Realces pintados: % da calça clareada em >6/255 (máx.) | 12,6% (32,7) | 3,9% (27) | 15,9% (27,2) |
| (A) Maior massa isolada: gastrocnêmio medial (soma / máx.) | 684 / 20 | 808 / 21,8 | 555 / 18,7 |

## 2. Causas identificadas
Não são todas iguais:
1. **Pincelada com aparência de mancha muscular + realce excessivo (principal).** O Pintor desenha em tecido "realces mate": faixas largas (~6,5 de largura, ~16 de comprimento) sobre toda crista de relevo que receba luz. Sobre as massas anatômicas viram faixas claras alongadas sobre o vasto lateral, a panturrilha e o joelho. É a causa das manchas alongadas e a razão de o esguio parecer pior (as massas estreitas concentram a crista e produzem mais faixas: 19% da calça contra 5% no robusto).
2. **Concentração de iluminação em uma massa:** gastrocnêmio medial (maior contribuição isolada nos três presets, pico ~20/255 em área pequena), seguido do lateral.
3. **Realce excessivo/pico local:** patela (pico 25–27 em ~19 px): cúpula alta (h 1,15) com queda muito rápida (exp 2,4).
4. **Sobreposição de realces:** sóleo + gastrocnêmio, vasto medial + pregas do joelho (vizinhos com picos que se somam).
5. **Transição de luz abrupta:** todos os expoentes de queda eram 2,2–2,8 (cúpulas "pontudas").
O vasto lateral, já reduzido na 4.2F, não é uma fonte relevante de sombreamento (<6/255); as faixas sobre ele vêm do item 1.

## 3. Massas e planos ajustados (tabela `JEANS_F42F1.massas`: fator de altura / fator de raio / expoente)
vasto lateral 0,82/1,25/1,7 · adutores 0,9/1,2/1,8 · reto femoral 0,8/1,2/1,8 · vasto medial 0,72/1,3/1,7 · patela 0,68/1,35/1,7 · côndilos 0,8/1,2/1,9 · gastroc. medial 0,72/1,3/1,7 · gastroc. lateral 0,75/1,3/1,7 · sóleo 0,6/1,3/1,8 · borda da tíbia 0,7/1,3/1,8 · pregas do joelho 0,7/1,2/1,8 · trocânter e pelve inalterados. Menos altura, raio maior e queda mais suave: o volume continua existindo, sem picos. **Nova massa:** tecido acumulado acima do cano da bota (crista transversal em u=1,55, h 0,22), o que ajuda a transição panturrilha→bota. Não se reduziu a iluminação da calça inteira: cada massa recebeu o ajuste que o diagnóstico indicou.

## 4. Parâmetros alterados
- `pincelOpt.realceAlfa 0,3` e `realceLen 0,5` (realces mate mais fracos e curtos), `pincelOpt.zona` = zona anatômica da perna (os traços não cruzam regiões).
- `acumulo 0,22`. Todos têm efeito comprovado pelas métricas (seção 7). Sobrescrevíveis por `opc.jeans`. Nenhum parâmetro geométrico foi tocado; os presets continuam os mesmos.

## 5. Arquivos
**Criados:** `prototipo/lenhador_pernas_f42f1.js`, `prototipo/pernas2.html`, `ferramentas/comparar-fase42f1.js`, `ferramentas/regressao-fase42f1.js`, `ferramentas/diagnostico-manchas.js`, `prototipo/diagnostico_fase4_2f1_manchas.png`, `prototipo/comparacao_fase4_2f1_{geral,pelve,coxas,joelhos,panturrilhas,padroes}.png`, este relatório. **Modificados:** nenhum.

## 6. Comparações antes/depois
`comparacao_fase4_2f1_geral.png` (completo + tamanho normal, padrão e esguio), `_padroes` (os três presets, completo, tamanho normal e recortes), `_pelve`, `_coxas`, `_joelhos`, `_panturrilhas`; `pernas2.html` para ver ao vivo.

## 7. Resultados por preset (4.2F → 4.2F.1)
| | padrão | robusto | esguio |
|---|---|---|---|
| Realces pintados (% da calça >6) | 15,4 → 3,3 | 4,8 → 1,3 | 19,4 → 1,0 |
| Realce máximo (0–255) | 32,7 → 13,7 | 27 → 8,9 | 27,2 → 8,4 |
| Pico máximo de massa | 22,6 → 14,7 | 22,3 → 15,4 | 21,8 → 15,3 |
| Leitura de volume (|massas − calça lisa|) | 3,80 → 3,14 (83%) | 4,17 → 3,38 (81%) | 3,53 → 2,96 (84%) |

A leitura de volume cai ~17%, não a zero: a anatomia continua visível pela silhueta, pelo sombreamento largo e pelas dobras; não é uma calça plana. Na imagem, as faixas claras alongadas do esguio e do padrão desapareceram, e as dobras do joelho e as longitudinais foram mantidas.

## 8. Testes e regressão
- `testar-anatomia.js`: 203 ok / 0 falhas; `testes.js --rapido`: 26 ok (inalterados: nada foi alterado em `src/`).
- `regressao-fase42f1.js` (**regressão ok**): arquivos aprovados sem diff contra o HEAD; `refino:false` = 4.2F (0 px); silhueta das calças e das botas **idêntica** nos 3 presets (0 px); mesmas peças/ordem/formas; marcos de joelho e tornozelo e pontos originais dentro da silhueta; machado e cabeça idênticos; ombro atrás da barba e barba 0% coberta; metas de pintura por preset (realces ≤ 40% + margem, picos ≤ 80%, volume ≥ 70%) cumpridas.
- Fora das pernas: silhueta 0% em todas as regiões. Cor média (de 255): cabeça 3,7, tronco/ombros 2,7, mão livre 1,2, botas 2,3. É a textura fina deslocada pelo gerador de números aleatórios (as calças consomem sorteios diferentes), a mesma ocorrência documentada nas fases 4.2E/4.2F. Dentro das pernas, cor média 6,1 (intencional).

## 9. Desempenho
`comparar-fase42f1.js` modo `perf`, 9 execuções intercaladas (mínimo, ms): desempenho 153/159/154 → 155/156/159; padrão 322/352/321 → 322/317/316; alta 548/570/625 → 608/639/527 (padrão/robusto/esguio, 4.2F → 4.2F.1). Dentro do ruído (±10%), sem sinal; peças 83 → 83.

## 10. Limitações restantes
**Geometria e anatomia:** idêntica à 4.2F (comprovado). Continuam valendo as limitações da 4.2F: só ~15 unidades das pernas aparecem; quadril e maléolos ficam cobertos.
**Desenho e silhueta:** sem mudança; afinamento da coxa, joelho e panturrilha preservados.
**Pintura e materiais:** os realces do jeans ficaram discretos, mas o jeans continua com sombreamento pictórico (não é textura de denim). Os 17% de leitura de volume removidos eram os picos; se a calça parecer um pouco plana em tamanho normal, os fatores de `JEANS_F42F1` são o ajuste fino. O realce residual do padrão (3,3% da área) ainda é maior que o do robusto (1,3%) por causa da posição aleatória dos traços. O ajuste é feito nas massas passadas à 4.2F, não no Pintor (que continua global).
**Integração:** a calça combina com tronco, cinto e botas (cor-base e relação entre pernas preservadas); nenhuma peça fora das calças foi alterada.

Não iniciei a Fase 4.3. Aguardo a avaliação.
