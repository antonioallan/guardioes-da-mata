# Fase 3 — pintura à mão estilizada (relatório)

Comparação: `comparacao_fase3.png` (A original vetor do jogo | B fase 2.6 | C fase 3, mais recortes de rosto/cabelo e torso).
Ao vivo (com seletor de qualidade): `prototipo/index.html`. O jogo ainda usa os desenhos vetoriais originais; o motor segue em `src/pintor.js` fora do `build.js`.

## 1. Algoritmos implementados
1. **Campo de direção contínuo (tensor de orientação cos2θ,sin2θ)** por superfície (`campoPeca`): modos `guia` (fluxoF/mechas), `guias` (poligonal-espinha: dedos, cauda), `fibra` (madeira), `dobra` (tecido com dobras), `contorno` (isolinhas da altura: pele, couro, pedra, cristal), `curvatura` (metal: eixo de menor curvatura a partir do tensor de estrutura das normais). Média por convolução normalizada dentro da peça; **regiões** (`regiao:`) compartilham o campo — pixels da peça anterior da mesma região entram como condição de contorno (manga→antebraço→mão).
2. **Textura ciente da superfície**: trama do tecido, vincos do couro (alongados ao longo do fluxo), veios da madeira e mechas do cabelo usam o ângulo local do campo (antes: ângulo fixo ou coordenadas de tela).
3. **Pinceladas direcionais**: sementes em grade com jitter; cada traço é uma poligonal que **segue o campo** (para quando muda a peça, a zona de luz ou a coerência), desenhada em pedaços de 2 segmentos com a cor amostrada ali (não borra o xadrez), afinando nas pontas; tom reforça a forma (luz quente/clara, sombra fria/escura). Densidade/comprimento/largura por material; clipado ao que já está pintado (`source-atop`), então a silhueta fica limpa.
4. **Realces pintados** (`realces`): toques de luz que seguem o campo só onde a forma recebe luz, com limiar e intensidade por material (metal e cristal fortes e finos; pele e tecido discretos).
5. **Categorias de borda**: `dura` (metal, cristal, pedra: linha firme + brilho de quina no lado da luz), `suave` (pele, tecido, cabelo: linha fina que some no lado iluminado), `media` (couro, madeira); **borda perdida** quando a região está em sombra profunda; espessura do contorno externo varia com a luz e com a categoria. Sobrescreve-se por peça com `borda:`.
6. **Estilo reutilizável** `Pintor.ESTILO` (mesma estrutura do pedido: luz, sombreamento, textura {intensidade 0,25}, contornos, render {supersampling 2, qualidade}) controla de fato: oclusão, luz de recorte, sombra de contato, cel controlado, intensidade de textura, pincel direcional, contornos variáveis/seletivos.
7. **Qualidade**: `desempenho` (1,0 px/unid.), `padrao` (1,5; padrão), `alta` (2,0), sempre com supersampling 2x e redução por filtro de área. `Pintor.renderizar(spec, {qualidade:'padrao'})`.
8. Mantidos da fase 2.6: relevo aditivo, rosto/mão/cabelo em geometria, caixas delimitadoras, caminho rápido `liso`, desfoque em meia resolução.

## 2. Arquivos
Modificados: `src/pintor.js` (campo, pinceladas, realces, bordas, estilo/qualidade), `src/pintor_partes.js` (mão: regiões e guias por dedo), `prototipo/lenhador.js`, `prototipo/iara.js` (regiões, guias, bordas), `prototipo/index.html`.
Novos: `ferramentas/comparar-fase3.js`, `prototipo/pintor_f26.js`, `prototipo/pintor_partes_f26.js`, `prototipo/lenhador_f26.js`, `prototipo/iara_f26.js`, `prototipo/comparacao_fase3.png`, este relatório.

## 3. Desempenho (Chrome em CPU, por imagem, ms)
| | B fase 2.6 | C desempenho | C padrão | C alta |
|---|---|---|---|---|
| Lenhador (113 peças) | ~154 | ~123 | ~218 | ~371 |
| Iara (153 peças) | ~173 | ~236 | ~319 | ~491 |
Detalhe C padrão (Lenhador): máscaras 24, sombreamento+campo 124, pinceladas+realces 31, acabamento 57. O custo extra vs. 2.6: +40% (Lenhador) e +85% (Iara) no padrão; no jogo o resultado é assado uma vez e reutilizado como bitmap.

## 4. Avaliação (B → C)
- **Pincelada**: B tinha traços locais pequenos; C tem traços longos que seguem barba, manga, bota e mechas, visíveis ao zoom e discretos em tamanho de jogo (intensidade 0,25).
- **Materiais**: couro com vincos alongados, madeira com veio contínuo, metal com realces finos; o xadrez continua legível.
- **Iluminação**: sem mudança estrutural (já coerente em 2.6); realces e sombras de forma pintados reforçam a direção da luz.
- **Silhueta**: preservada (traços recortados; contorno por categoria); ganho de definição nas quinas metálicas.
- **Anatomia/leitura**: iguais a 2.6 (o ganho da fase 3 é de acabamento, não de forma).
- **Honestidade**: em tamanho de jogo (~1,1 px/unidade) a diferença B→C é sutil; fica evidente em "alta"/zoom. O salto grande sobre o desenho original (A) vem das fases 2–2.6.

## 5. Limitações conhecidas
- Campo de contorno de peças de pele quase planas tem baixa coerência (cai para o eixo da peça).
- A direção de pincel de `cristal` usa contorno (não as arestas das facetas).
- Realce em tecido está quase desligado de propósito (parecia seda).
- Estilos de borda por peça são manuais (`borda:`); falta inferência automática por vizinhança de materiais.
- Sem animação: um quadro por chamada.

## 6. Próximos passos recomendados
1. Gerar o ciclo de caminhada por rig simples (poses de peças) assando 6–8 quadros e reaproveitando o campo (guias seguem o rig).
2. Portar os demais personagens com os construtores (humanoide base reaproveitável) e integrar ao jogo com fallback vetorial e barra de carregamento.
3. Cache em `ImageBitmap`/`OffscreenCanvas` em worker para não travar a interface ao assar.
4. Facetas do cristal por arestas; tensor bimodal para pedra.
5. Ajustar intensidade por distância de tela (menos pincelada quando o sprite é pequeno).
