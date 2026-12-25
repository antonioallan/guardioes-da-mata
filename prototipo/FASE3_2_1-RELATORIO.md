# Fase 3.2.1 — refinamento estrutural

Comparação: `comparacao_fase3_2_1.png` (topo: tamanho normal ≈1,1 px/unid. e 2,6 px/unid.; abaixo: recortes de fivela, rosto, cristais, mãos/contato; sempre fase 3.2 | fase 3.2.1). Baseline em `pintor_f32.js` (+ `pintor_partes_f32.js`, `lenhador_f32.js`, `iara_f32.js`). Personagem de referência: Lenhador (e Iara para cristais e mãos), pois não existe um arquivo "Golden Character". O jogo não foi alterado; sem animação; a fase 3.3 não foi iniciada.

## O que foi melhorado estruturalmente (representações novas, não só aparência)
1. **Profundidade 2D incremental** (src/pintor.js)
   - `prof` por peça (padrão = índice de camada; pode ser sobrescrito) e buffer `DP` com a profundidade da superfície visível em cada pixel. Não é 3D: é ordenação frente-trás.
   - **Sombra de contato separada do sombreamento**: buffer próprio `CS`, aplicado por último como multiplicação fria. Dois componentes: contato apertado (peças a poucas camadas de distância, medido com `DP`: `exp(-vão·0,35)`) e sombra projetada larga (peças afastadas). `DL` (usado por realces, arestas e traços) continua sendo só sombreamento.
   - **Superfícies ocultas**: pixels depois cobertos por uma peça opaca perdem a sombra de contato; peças translúcidas (`alfa<1`) não ocultam o que está atrás; o sombreamento de pixels ocultos é pulado (47.7 mil pixels no Lenhador) e traços, realces e arestas só nascem sobre pixels visíveis da própria peça (ID) e fora de sombra de contato (`CS`).
   - Arestas internas usam a diferença de `DP` entre as peças (antes: diferença de índice).
2. **Cristal com volume** (`Pintor.Cristal`): três camadas por cristal — núcleo escuro e saturado; facetas internas (faces de trás deslocadas = refração estilizada, normais espelhadas, cor clara = luz transmitida); faces da frente poligonais independentes e translúcidas (`alfa` 0,72). Cada face frontal mistura cor das vizinhas junto às arestas compartilhadas (transmissão), recebe foco de luz interna e leve dispersão perto da ponta. Silhueta original preservada. Suporte novo no motor: `alfa` por peça.
3. **Pele anatômica por geometria**: cavidade/convexidade em escala anatômica (altura menos sua versão suavizada) com relevo facial mais profundo; reentrâncias esfriam e escurecem, saliências esquentam e clareiam, planos altos iluminados ganham realce; extremidades de membros um pouco mais quentes (posição ao longo da guia). As manchas gaussianas fixas do rosto foram reduzidas a 40% (`tintaFixa`).
4. **Fivela**: aro externo plano em relevo (bisel), miolo **rebaixado** (bisel invertido: `plano.rebaixo`) e língua metálica; tom de latão claro, controlado.

## O que é apenas simulado visualmente
- Profundidade = ordem de camadas; "oclusão" não vem de geometria. Contato e projeção usam máscaras deslocadas e desfocadas.
- Refração do cristal = deslocamento fixo das faces internas e mistura de cor; não há raio nem refração por ângulo.
- Pele: geometria dá a forma, mas o relevo do rosto é desenhado à mão (parâmetros de `Rosto`), não derivado de anatomia real.
- Aço/latão: placa com chanfro + faixas de tom pintadas (não reflexo físico).

## Resultados observados
- Fivela: lê como pequeno objeto metálico com aro, miolo rebaixado e língua; em tamanho normal ainda é pequena e a língua pouco legível.
- Pele: menos aspecto de maquiagem; a diferença para a 3.2 é moderada em tamanho normal e mais clara a 2,6 px/unid.
- Cristais: profundidade interna e variação de cor entre faces perceptíveis, sem transparência exagerada; o ganho é maior ao zoom.
- Contato/oclusão: sombra de contato mais limpa nas mãos e na pérola; pouco visível em tamanho normal.

## Desempenho (Chrome em CPU, padrão, ms/imagem)
Lenhador ~258 → ~262; Iara ~392 → ~374 (variação de medição). Passes novos: sombra de contato final ≈ 36–45 ms; acabamento mais barato (bordas), partes ligeiramente mais caras (cristais com 3 camadas).

## Limitações
- Sem profundidade geométrica; peças com mesmo `prof` dependem da ordem de desenho.
- Cristais continuam em projeção frontal, sem reflexão do ambiente; faces internas são fixas.
- A diferença de pele em tamanho normal é discreta de propósito (sem manchas), logo difícil de perceber em sprites pequenos.
- Contato aplicado só entre peças pintadas pelo motor (não com cenário).
- `spec.profundidade` expõe estatísticas (pixels de contato, camadas, pixels ocultos pulados) para teste.

## Módulos alterados
`src/pintor.js` (DP/CS, alfa, rebaixo, pele geométrica, paramGuia, bordas por DP), `src/pintor_partes.js` (`Cristal` em 3 camadas, `tintaFixa`, relevo facial), `prototipo/lenhador.js` (fivela), `ferramentas/comparar-fase321.js`.
