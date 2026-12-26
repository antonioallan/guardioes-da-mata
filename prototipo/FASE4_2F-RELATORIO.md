# Fase 4.2F — Reconstrução anatômica das pernas

Base: composição 4.2E.3 (preservada). Implementação independente em `prototipo/lenhador_pernas.js`; nenhuma alteração em `src/pintor.js`, `src/pintor_partes.js`, nem nos protótipos aprovados. A única mudança em `src/` é **aditiva**: `Anatomia.Pelve` e `Anatomia.Perna` em `src/anatomia.js` (mesmo caminho das fases 4.2C/4.2D para `Braco`/`Mao`); a regressão confirma 0 pixels de diferença em todos os protótipos anteriores.

## 1. Diagnóstico da implementação anterior
(`prototipo/diagnostico_fase4_2f_pernas.png`, gerada por `ferramentas/diagnostico-pernas.js` **antes** de qualquer alteração)

- **Peças (8 no total):** 2 calças (`F.tubo` de 3 seções: E `(-9,-38,r8,6)→(-10,-24,7,4)→(-10-sw,-10,6,4)`; D `(11,-38,9)→(12,-24,7,8)→(12+sw,-10,6,8)`), 2 botas (polígono orgânico), 2 solados (tubo) e 2 colares do cano (tubo). Ordem de desenho: calça E → bota E → calça D → bota D → (depois) tronco → pescoço/gola → braço de trás → **cinto** → …
- **Forma:** cada calça é um tubo cônico liso (largura 17→13). Não há coxa, joelho, panturrilha ou tornozelo individualizados, nem pelve: as duas calças simplesmente "penduram" sob a camisa. As regiões **não estão individualizadas**; foi preciso construí-las.
- **Quadril:** centros em `(-9,-38)` e `(11,-38)`; ficam **escondidos** sob a camisa e o cinto (borda inferior do cinto em y=-30,2). Joelhos em y=-24, tornozelos em y=-10 (comprimento coxa:perna = 1:1). Pernas verticais (fase 0); `sw` só afeta a animação.
- **Parte visível:** do cinto (y≈-30) à borda do cano da bota (y≈-15): ~15 unidades — metade inferior da coxa, joelho e panturrilha alta. Quadril, trocânter, virilha alta e tornozelo (maléolos) estão cobertos por roupa/bota.
- **Assimetria:** a perna D é maior (r 9 × 8,6) e mais clara (`#3c6199` × `#34588a`), indicando profundidade; botas com `fx=-10-sw` e `12+sw`.
- **Roupa:** as pernas são sempre calça jeans (tecido); não há pele exposta. A anatomia determina volume e silhueta da calça.
- **Pés:** o cano da bota é centrado em `fx-2`, 2 unidades à esquerda do eixo da perna (tornozelo em `fx`); a calça aparecia ao lado do cano.

## 2. Arquitetura adotada
- `Anatomia.Pelve({quadris, R, par})`: **planejamento compartilhado** das duas pernas — centros do quadril, trocânteres, linha média, virilha (arco elíptico) e uma forma por metade (quadril → coxa → arco), mais massas (trocânter, pregas da virilha e do cós).
- `Anatomia.Perna({J, R, out, par})`: `Varredura` de 3 juntas com seções assimétricas (lado externo × interno), abaulados nomeados (trocânter, vasto lateral/medial, adutores, côndilos, gastrocnêmio medial/lateral, tíbia, maléolos), juntas (joelho, tornozelo), massas ancoradas a marcos e `zona` de pinceladas. As formas descrevem a **calça** (anatomia + folga).
- Composição: cada calça = `Anatomia.parte` fundindo (`F.fundir`) `perna.forma` + `pelve.formaE|D`, com `massas` da perna e da pelve. Mesmo material, cores, dobras e fluxo do original (identidade da roupa preservada). Botas, solados e colares **reaproveitados sem alteração**; mesma contagem de peças (83).

## 3. Arquivos
**Criados:** `prototipo/lenhador_pernas.js`, `prototipo/pernas.html`, `ferramentas/comparar-fase42f.js`, `ferramentas/regressao-fase42f.js`, `ferramentas/diagnostico-pernas.js`, `prototipo/comparacao_fase4_2f_{geral,pelve,coxas,joelhos,pernas,tornozelos,regioes,presets}.png`, `prototipo/diagnostico_fase4_2f_pernas.png`, este relatório.
**Modificados:** `src/anatomia.js` (apenas adição de `Pelve`/`Perna`), `ferramentas/testar-anatomia.js` (+16 testes).

## 4. Regiões reconstruídas
- **Pelve/quadril:** trocânter, linha média, prega do cós, virilha em arco, continuidade quadril→coxa (sob o cinto).
- **Coxas:** adutores, reto femoral, vasto lateral (maior, externo), vasto medial (gota acima do joelho), afinamento até o joelho.
- **Joelhos:** patela, côndilos lateral (menor) e medial (maior), estreitamento da junta, duas pregas do tecido; sem bulbo circular.
- **Pernas inferiores:** gastrocnêmio medial (maior e mais baixo) e lateral, sóleo, borda da tíbia, afinamento até o tornozelo.
- **Tornozelos:** maléolos (medial mais alto/maior), afinamento até o cano; ver "ajuste local" abaixo.
(`comparacao_fase4_2f_regioes.png`: cada faixa/lado colorido e os marcos.)

## 5. Parâmetros e presets
`larguraPelve` (28–46), `volumeQuadril` (0,5–1,5), `volumeCoxa` (0,6–1,5), `proporcaoCoxa` (0,4–0,6: posição do joelho), `volumeJoelho` (0,5–1,6), `volumePanturrilha` (0,5–1,6), `proporcaoPerna` (0,35–0,65: posição do ventre da panturrilha), `larguraTornozelo` (0,8–1,3), `folga` (0,6–1,6). Todos limitados e testados (cada um altera largura/posição na sua região). Presets `CORPOS_PERNAS42F.padrao/robusto/esguio` (estendem os presets de braços/mãos; as juntas da pose não mudam). Padrão = parâmetros neutros; nada foi alterado nas fases anteriores.

## 6. Comparações visuais
`comparacao_fase4_2f_geral.png` (completo + tamanho normal), `_pelve`, `_coxas`, `_joelhos`, `_pernas` (panturrilhas), `_tornozelos`, `_regioes`, `_presets`; página `prototipo/pernas.html`.

## 7. Testes
- `testar-anatomia.js`: **203 ok / 0 falhas** (+16): contornos válidos, limites dos parâmetros, continuidade de largura e das massas, integração pelve–coxa (quadris coincidentes, trocânter na borda, virilha entre as coxas, metades sobrepostas, bordas contínuas), coxa↔joelho↔perna, joelho não circular (côndilo medial > lateral, patela no eixo), panturrilha assimétrica, afinamento da coxa e do tornozelo ao cano, assimetria controlada (espelho exato), efeito real de cada parâmetro, pose preservada, presets ordenados.
- `testes.js --rapido`: **26 ok**.
- `regressao-fase42f.js`: **regressão ok** — protótipos anteriores 0 pixels (HEAD × atual, incl. 4.2E.1/4.2E.3); fora das pernas, silhueta 0% (cabeça, tronco/ombros, braço+mão+machado, machado, mão livre); machado e cabeça idênticos; ombro atrás da barba (barba coberta 0,0%); botas: silhueta 0% e mesmas peças; ordem de desenho; sem falhas no eixo das pernas nem no arco da virilha; juntas originais dentro da silhueta.

## 8. Regressões / diferenças fora das pernas
- Silhueta fora das pernas: **0 diferença**. Cor média: cabeça 5,8, tronco/ombros 3,7, braço/mão/machado 2,2, mão livre 1,1, machado 0 (de 255). Causa: um único gerador de números aleatórios percorre as peças em ordem; as calças consomem sorteios diferentes e a textura fina (pinceladas) das peças seguintes muda; forma e cor base não. É o mesmo efeito já documentado nas fases 4.2E/4.2E.1.
- Pré-existente (não causado pela 4.2F): no preset esguio a calça aparece um pouco ao lado direito do cinto, acima dele — já ocorria na 4.2E.3.

## 9. Desempenho
`comparar-fase42f.js` modo `perf` (9 execuções **intercaladas**, mínimo): em desempenho/padrão/alta, os tempos da 4.2F e da 4.2E.3 ficaram dentro do ruído (±10–15%, sem sinal consistente: padrão 320→371 ms mas robusto 360→333 e esguio 299→360). Peças: 83 → 83. Montagem do spec ≈ 5–6 ms nas duas. Renderizando só as calças (fusão pelve+perna e ~15 massas por perna): 73 → 66 ms. Conclusão: sem custo mensurável; não otimizei.

## 10. Limitações
**Geometria e anatomia**
- Só ~15 unidades das pernas aparecem (cinto/camisa e cano da bota cobrem o resto); quadril, trocânter, virilha e maléolos existem na geometria, mas ficam escondidos. Pelve e maléolos estão testados, não visíveis.
- Pose frontal e pernas retas: a patela e a tíbia não têm silhueta própria; leem-se por luz e pregas.
- Ajuste local no pé (permitido): o tornozelo da calça foi deslocado 1,6 para o eixo do cano da bota (`fx-2`) e a calça afina até caber nele (≤ 12,4 de largura em y≈-15; cano = 10). A geometria das botas não foi tocada.

**Desenho e silhueta**
- A silhueta ganhou afinamento da coxa, joelho, bojo da panturrilha (medial maior) e afunilamento no cano. Em tamanho normal a mudança é **sutil**: legível, mas pequena, por ser jeans folgado em personagem estilizado.

**Pintura e materiais**
- Material e cor da calça preservados. Algumas manchas claras alongadas (vasto lateral/gastrocnêmio) aparecem, mais no preset esguio; vêm da luz sobre as massas e não de ruído, mas podem ser lidas como brilho excessivo para jeans. Não compensei com geometria; fica para avaliação.

**Integração**
- Conexão com o tronco por baixo do cinto; arco da virilha parcialmente atrás da fivela. Pés existentes preservados. Nada além das pernas foi alterado.

Não iniciei a Fase 4.3. Aguardo a avaliação.
