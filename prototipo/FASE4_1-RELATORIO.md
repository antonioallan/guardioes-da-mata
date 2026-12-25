# Fase 4.1 — Fundação da construção anatômica orgânica

Não houve mudança de animação, de Iara, nem avanço para a fase 4.2. `prototipo/lenhador.js` não foi alterado.

## Arquitetura implementada
**Novo módulo `src/anatomia.js`** (geometria de construção; não pinta; fora do `build.js`):
- `Contorno`: contorno fechado Hermite→Bézier. Tangentes de entrada/saída por vértice (automáticas ponderadas pelo comprimento do segmento, ou explícitas, com escalas `ti`/`to`). Tipos `liso` (C1), `quina`, `junta`. Marcos (`tag`), `marco()`, `marcos()`, `bbox()`, `contem()`, `maisProximo()`, `area()`, `metricas()` (inflexões, curvatura, quinas), `compilar()` → `forma(ctx)` com `.caixa`.
- `Varredura`: generalização de `F.tubo`. Eixo Catmull-Rom pelas juntas (`u` = índice da junta); larguras esquerda/direita independentes; seções interpoladas por PCHIP (sem sobrepasso); abaulados nomeados por lado (deltoide, bíceps, tríceps, olécrano, braquiorradial, flexores, estiloide); estreitamento em juntas; tampas ajustáveis; sub-faixas `contorno(u0,u1)` que compartilham a mesma silhueta; coordenadas anatômicas `ponto(u,v)`; `massas()` converte volumes em coordenadas anatômicas (cúpula, crista, plano) para o mundo.
- `parte()`: monta o dicionário de peça (usa `F.fundir` quando há várias componentes).

**Mudanças em `src/pintor.js`** (aditivas; peças antigas não passam por elas):
- `F.fundir(comps,{k,p,empilhar})`: união suave raster (união → desfoque → limiar acima de 0,5, então preenche só reentrâncias e não erode bordas retas/convexas). Cada componente tem sua própria cúpula de volume (altura absoluta, máximo suave `p=4`); mapa de sub-região (dono por prioridade/área) em `forma.subMap`.
- `massas` na peça (`aplicarMassas`): somam altura com perfil `(1−d²)^e` (derivada nula na borda) e esmaecem perto da silhueta: sem degraus nem anéis. Tipos cúpula (convexa/côncava), crista e plano inclinado.
- Sub-regiões (`pt.sub`): cor, textura e dobras próprias por sub-região; a altura vem da cúpula por componente (`mk.alt`).

**Protótipo `prototipo/lenhador_anat.js`** (`lenhadorAnat`): braços (de trás e da frente) = pele ombro→punho contínua (`fundir` de 2 varreduras, com 7 abaulados, 2 juntas, 4 massas) + manga (varredura com folga fundida com contorno Hermite de ombro desenhado em coordenadas anatômicas) + punho arregaçado. Torso e cabeça agora são `Contorno` (mesmos pontos, marcos nomeados; torso com 3 massas) — prontos para a fase seguinte, sem reconstrução facial.

## Validação (Lenhador original × anatômico)
- **Regressão:** o Lenhador original renderizado no motor novo é **pixel-idêntico** ao do motor anterior (0 pixels diferentes, 3 qualidades).
- **Testes:** `node ferramentas/testar-anatomia.js` → 24 ok, 0 falhas (C1 nos lisos, quinas retas, larguras assimétricas, estreitamento, marcos, massas finitas, faixas compartilham contorno). `node testes.js --rapido` → 26 ok.
- **Silhueta:** braço antigo (`F.tubo`): 2 inflexões, 0 inversões de curvatura no perfil de largura. Varredura: 36 inflexões, 8 inversões. (Mais inflexões não é qualidade em si; indica silhueta desenhada e não monotônica.)
- **Emendas:** dentro do braço de pele (ombro→braço→cotovelo→antebraço→punho) e do ombro→manga não há contorno interno: um único ID, sub-regiões só para cor/dobras. Sobram as fronteiras intencionais (manga/pele/punho/mão).
- **Volume percebido:** antebraço com braquiorradial e flexores, cotovelo estreito com olécrano, bíceps/tríceps assimétricos, deltoide; no tamanho normal o braço de trás lê como "manga arregaçada + antebraço musculoso", não como tubo.
- **Legibilidade em tamanho normal:** mantida; resto do personagem idêntico.
- **Desempenho (ms/imagem, CPU):** desempenho 107→114, padrão 224→226, alta 364→375 (+2% a +7%).

Imagens: `prototipo/comparacao_fase4_1.png`; pré-visualização: `prototipo/anatomico.html`.

## Limitações restantes
- O ombro da manga ainda é um volume "bolhoso", principalmente no braço da frente (tampa do deltoide grande, sobreposta à barba); o braço da frente fica em parte escondido pelo cabo e pela mão.
- Material é por peça: sub-regiões mudam cor, textura e dobras, mas não o material (pele/tecido continuam peças separadas). A transição manga/pele é uma borda desenhada, não fundida.
- Torso e cabeça só mudaram de representação (massas sutis no torso); o rosto não foi reconstruído. Tronco/pescoço/ombro ainda não formam silhueta única.
- A ordem de fusão é por prioridade fixa; `empilhar` existe, mas só foi testado com `p=4`.
- Marcos e seções são autorados à mão; falta o conjunto de parâmetros de corpo/presets.

## Próximo passo recomendado
Fase 4.2: cabeça por marcos (crânio+mandíbula num contorno, massas faciais) e ombro/pescoço/torso na mesma varredura/fusão que os braços; depois presets de corpo.
