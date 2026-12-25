# Auditoria de arquitetura — construção anatômica orgânica

Somente auditoria: nenhum código do motor foi alterado. Base: `src/pintor.js` (593 linhas), `src/pintor_partes.js` (215), `prototipo/lenhador.js` (62), `prototipo/iara.js` (61). Não existe arquivo "Golden Character"; usei Lenhador e Iara, que são os personagens de teste.

## 1. Como os personagens são construídos hoje
- Um personagem é `spec.partes`: lista plana, de trás para a frente, de dicionários `{forma, mat, cor, vol, guias, regiao, relevo, ...}`. Não há esqueleto, hierarquia, juntas nem parâmetros de corpo.
- `forma` é uma função que só **pinta uma máscara branca** num canvas. O motor lê essa máscara e deduz tudo dela: altura = máscara borrada (cúpula, perfil raiz-quadrada) + chanfro curto; normais = gradiente da altura; campo do pincel; contornos.
- A única forma de dar volume que a máscara não implica é por adições: peças de relevo (`soloAltura`/`relevo`/`usaRelevo`), `plano` (metal), `normal` constante (facetas), `dobras` (tecido).
- Conexões entre peças são só sobreposição e coordenadas digitadas à mão nos protótipos. `regiao` compartilha apenas o campo do pincel.
- Medido (instrumentando os construtores): Lenhador = 115 peças, Iara = 198. Construtores usados: elipse 58 / 84, `organica` 57 / 80, `tubo` 35 / 55, polígono 0 / 50 (cristais). Material pele: 72 / 77 peças (a maioria são rosto, mãos e relevos).

## 2. Onde há círculos, elipses, cápsulas e polígonos independentes
- **Cabeça**: base = 1 spline de 9 pontos (um oval levemente achatado). Mandíbula, queixo, bochecha e testa não existem como estruturas; o rosto é montado por `Rosto()` com ~18 chamadas de elipse (globos, íris, pupilas, brilhos, narinas, sulcos, maçãs) e relevo em blobs gaussianos.
- **Tronco**: 1 spline de 12 pontos (um barril) + bolso. Sem caixa torácica, cintura, pelve ou transição para o pescoço (o pescoço é um `tubo` de 2 pontos).
- **Braços e pernas**: `tubo` de 3 pontos com raios 9→7,6→6,6: uma salsicha cônica. Sem deltoide, bíceps, cotovelo, panturrilha, simetria quebrada ou músculo.
- **Mãos**: palma = spline de 9 pontos; dedos = 4 `tubo` + polegar `tubo`; nós e unhas = elipses.
- **Cabelo**: `tubo`s (mechas), o que funciona bem. **Cristais**: polígonos (adequados, é geometria rígida).
- `F.capsula` existe mas já não é usado; a lógica "primitiva sobreposta" continua nas elipses e nos tubos.

## 3. O que já é orgânico
- `F.organica`: spline fechada de Catmull-Rom → Bézier, com tensão global, por pontos escritos à mão (7–16 pontos). Contornos suaves, mas sem tangentes por ponto, sem tipos de vértice e sem metadados.
- `F.tubo`: contorno como deslocamento de uma poligonal com raio variável: é a ferramenta mais próxima de "anatomia", mas a silhueta é sempre simétrica em torno do eixo e o volume só varia pelo raio.
- Cabelo (mechas) e cauda da Iara: orgânicos o bastante.

## 4. Dá para separar anatomia de renderização?
**Parcialmente, e a fronteira já existe**: o renderizador só consome (a) uma máscara (`forma(ctx)`), (b) metadados opcionais (`guias`, `regiao`, relevo, `normal`, `plano`). Qualquer camada nova que emita os mesmos dicionários passa por todo o pipeline de pintura sem mudanças.
**Dois bloqueios reais**:
1. `forma` é uma closure opaca: o motor não consegue perguntar vértices, tangentes, curvatura, distância a uma junta ou qual região anatômica contém um pixel.
2. O volume é derivado só da silhueta. Planos anatômicos (têmpora, zigomático, ângulo da mandíbula, caixa torácica) não podem ser expressos, a não ser como relevos pequenos somados depois (foi o que fizemos no rosto) — daí o aspecto de "manequim com detalhes colados".

## 5. Como trocar primitivas sobrepostas por silhuetas contínuas
- **Contorno por marcos** (landmarks) com tangentes e tipo por vértice (`liso`, `quina`, `junta`), em vez de pontos livres.
- **Varredura por seções** para cadeias (braço, perna, pescoço): em cada posição do eixo há seções com meia-largura esquerda e direita independentes, abaulamentos nomeados (deltoide, bíceps, panturrilha) e estreitamentos em juntas. Generaliza `tubo` (que é o caso simétrico).
- **União suave no domínio raster** (o motor já trabalha em máscaras): regiões vizinhas são renderizadas como máscaras, combinadas por união suave (campo de distância aproximado, `smin`) e entregues como **uma silhueta** com um mapa de ID de sub-região. Isso remove as emendas (ombro/tronco, pescoço/cabeça, antebraço/mão).

## 6. Como planos anatômicos conduzem luz e sombra
- Hoje: altura = cúpula(máscara). Proposta: altura = cúpula **mais massas anatômicas**. Uma `Massa` é uma primitiva de altura com perfil (elipsoide, cunha, crista) definida em coordenadas da região (crânio, zigomático, mandíbula, queixo, peitoral, caixa torácica, deltoide…). O motor já soma altura de peças `soloAltura` antes da peça-base (`ZR`); basta permitir que a própria peça-base carregue `massas`.
- Planos com normal definida (como os cristais já fazem com `normal`) viram `Plano {polígono, normal, suavização}`: a normal é misturada com a da cúpula só na fronteira entre planos (suavização seletiva em vez de desfoque global).
- Os mesmos objetos alimentam: cavidade/convexidade (hoje diferença de gaussianas em `GEO`), campo do pincel (planos têm direção própria), sombra de contato entre massas e classificação de bordas (aresta entre planos = transição suave; entre massas = contato).

## 7. Como preservar pintura, materiais e pinceladas
Tudo a jusante lê buffers que continuam existindo (`ID`, `Z`, normais, `DL`, campo, `CS`, `DP`). Manter o contrato "dicionário de peça" garante a compatibilidade: `sombrear`, `campoPeca`, `pinceladas`, `realces`, `desgaste`, `aplicarContato`, `acabamento`, supersampling e `ESTILO` não mudam. A única alteração: `ID` passa a poder ter sub-regiões dentro de uma silhueta única (para materiais, campo e arestas internas).

## 8. O que falta para cabeças, proporções e silhuetas realmente diferentes
Hoje mudar uma cabeça significa reescrever coordenadas (cada personagem é uma cópia manual). É preciso:
- **Parâmetros de corpo** (alturas em "cabeças", largura do crânio, largura/ângulo da mandíbula, projeção do queixo, volume da bochecha, altura da testa, ombro, cintura, comprimento e espessura dos membros, tamanho da mão) e **presets** (bruto, jovem, esguio, infantil).
- **Marcos anatômicos derivados dos parâmetros** (não digitados), com guias de simetria e de 3/4 (deslocamento dos marcos).
- Expressão como deslocamento de marcos (sobrancelha, comissura da boca, pálpebras), não como outro desenho.
Sem isso, o motor produz o mesmo manequim com cores diferentes.

## 9. Menor mudança arquitetural que mostra melhoria real
Três ganchos pequenos, nenhum no pipeline de pintura:
1. `massas` na peça-base (altura anatômica somada antes das normais; reaproveita a mecânica de `ZR`/`usaRelevo`).
2. `F.fundir`: união suave raster de máscaras → uma silhueta + mapa de sub-região.
3. `Contorno` Hermite com tangentes por marco e metadados consultáveis (vértices, bbox, ponto mais próximo).
Com isso se constroem cabeça, braço e tronco de uma prova de conceito sem tocar em materiais, pincel, luz ou bordas.

---

# Proposta: Motor de Construção Anatômica Orgânica ("Anatomia")

## Estruturas de dados principais
```
Corpo      { proporcoes:{cabecas, ombro, cintura, ...}, cabeca:ParamCabeca, tronco:ParamTronco, membros:{...}, pose:Pose2D }
Esqueleto2D{ juntas:{cranio, pescoco, ombroE/D, cotoveloE/D, punhoE/D, quadril, joelhoE/D, tornozeloE/D}, segmentos:[{a,b,id}] }   // estrutura de construção, sem animação
Contorno   { vertices:[{p, tanIn, tanOut, tipo:'liso'|'quina'|'junta', tag}], fechado }   // Hermite→Bézier; consultável; compila para forma(ctx)
Secao      { t, esq, dir, tipoEsq:'liso'|'abaulado', abaulados:[{nome, pos, amp, largura}] }
Varredura  { eixo:[ponto|junta], secoes:[Secao], juncoes:[{em, raio}] }  // gera Contorno
Massa      { id, tipo:'elipsoide'|'cunha'|'crista', centro, eixos, rot, altura, perfil, regiao }
Plano      { id, poligono, normal, suavizacao, regiao }
Regiao     { id, contorno, massas:[Massa], planos:[Plano], material, campo:{modo, guias}, regiaoPincel }
Juncao     { a, b, raio, tipo:'ombro'|'pescoco'|'punho'|'quadril'|..., massasDeTransicao:[Massa] }
```
Saída de `Anatomia.compilar(Corpo)`: `spec.partes` no formato atual (+ `massas`, `subregioes`), de modo que o renderizador existente a consome.

## Representação geométrica
Hermite/Bézier cúbico por segmento com tangentes por marco; metadados (tag, tipo, região) preservados. Operações vetoriais ficam no contorno (varredura, offset para roupa, espelhamento, deformação por expressão/3-4). Operações booleanas (união suave, interseção para recorte de roupa) ficam no raster, onde o motor já opera.

## Construção da silhueta
Por cadeia: marcos → contorno por região → varredura (membros, pescoço) → **fusão suave** das regiões adjacentes → silhueta única por cadeia (ex.: ombro+braço+antebraço; crânio+mandíbula+pescoço) e mapa de sub-região. Roupa = offset do corpo + dobras (as regras de `dobras` existentes), com recorte por interseção.

## Volume anatômico
Altura final = cúpula(silhueta) + Σ massas + planos mesclados nas fronteiras. Massas e planos em coordenadas da região (portanto acompanham proporções e pose).
- **Cabeça**: crânio, glabela/arcada, órbitas (côncavas), zigomáticos, maxilar, corpo e ângulo da mandíbula, queixo, dorso/ponta/asas do nariz, lábios, orelhas.
- **Tronco**: trapézio/pescoço, clavículas, peitorais (2 planos), caixa torácica (cunha), abdômen, crista ilíaca/pelve.
- **Membros**: deltoide, bíceps/tríceps, cotovelo, braquiorradial/antebraço, punho; coxa, joelho, panturrilha, tornozelo.
- **Mão**: metacarpo (plano dorsal), cabeça dos metacarpos (nós), falanges por varredura.

## Construção do rosto
`Cabeca(param)` gera marcos (topo do crânio, têmpora, arcada, glabela, zigoma, gônio, mento, radix, ponta do nariz, comissuras, filtro), o contorno único crânio+mandíbula, as massas faciais e as posições das feições. `Rosto()` atual (globo, íris, pálpebras, lábios) continua, mas passa a receber os marcos como entrada (olhos encaixados nas órbitas côncavas; boca sobre o bloco maxilar). Expressão = deltas de marcos; 3/4 = deslocamento e oclusão do lado distante.

## Conexões entre regiões
`Juncao` define raio de fusão, massas de transição (deltoide sobre o ombro, esternocleidomastoideo no pescoço, carpo no punho) e marca as fronteiras como `transicao` para o classificador de bordas (sem contorno duro). Compartilha `regiaoPincel` para o fluxo contínuo.

## Integração com o pipeline existente
```
Corpo → Anatomia.compilar → spec.partes (+massas, subregioes)
       → [renderizador atual] máscaras → altura(cúpula + massas) → normais → campo → sombreamento → traços/realces
         → contato → bordas → grade → redução 2x
```
Ganchos no motor: (1) soma de `massas`/`planos` à altura; (2) `forma` com metadados; (3) `subregioes` no mapa `ID`. Nada mais.

## O que reaproveitar e o que substituir
| Reaproveitar sem mudança | Adaptar | Substituir |
|---|---|---|
| `blur/blurR`, `sombrear` e materiais, `campoPeca`, `pinceladas`, `realces`, `desgaste`, `aplicarContato`, `acabamento`, `reduzir2`, `ESTILO/QUAL`, `Cabelo`, `Cristal`, `F.organica/F.tubo` (baixo nível) | `Rosto` (recebe marcos), `Mao` (palma e dedos por varredura), `campoPeca/dirRosto/dirMembro` (lêem marcos/esqueleto), geração de `ID` (sub-regiões), `usaRelevo` | protótipos `lenhador.js`/`iara.js` (coordenadas à mão), base da cabeça, "barril" do tronco, braços/pernas como `tubo` de 3 pontos, manchas gaussianas fixas de `tinta` |

## Prova de conceito proposta (Lenhador)
1. **Cabeça**: ~14 marcos com tangentes → crânio+mandíbula num contorno só, com ângulo de mandíbula e queixo desenhados; 7 massas (frontal/arcada, 2 zigomáticos, bloco maxilar, 2 ângulos mandibulares, queixo). O restante (olhos, lábios, cabelo/barba) reaproveita as peças atuais posicionadas pelos marcos.
2. **Tronco**: varredura com seções (base do pescoço, ombros, tórax, cintura, pelve) com meia-largura esquerda/direita independentes; massas: 2 peitorais, caixa torácica (cunha), abdômen, crista ilíaca; camisa como offset com as dobras atuais.
3. **Braço**: varredura com seções deltoide/bíceps/cotovelo/antebraço/punho, assimétricas, fundida ao tronco no ombro por união suave.
**Critérios de sucesso** (mensuráveis): (a) nº de emendas visíveis (pixels de contorno interno nas juntas ombro/pescoço) cai a ~0; (b) variação de curvatura do contorno (pontos de inflexão e histograma) ≥ 2x a atual; (c) ≥ 4 planos distintos legíveis no tronco e ≥ 5 no rosto em tamanho normal; (d) leitura em A/B cego: "desenho 2D deliberado" vs "manequim"; (e) custo ≤ +20% por imagem.

## Plano de implementação priorizado
| # | Item | Complexidade | Risco |
|---|---|---|---|
| 1 | `Contorno` Hermite + metadados + compilação para `forma` | M | Autoria dos marcos e curva de aprendizado |
| 2 | Gancho `massas`/`planos` na altura (+ testes contra degraus/anéis) | M | Repetir o bug de "falésia" na borda das massas; descontinuidade de normais |
| 3 | `F.fundir` (união suave raster) + mapa de sub-região | M | Custo; semântica de `ID` (contorno interno, campo, material) |
| 4 | Varredura de membros + junção do ombro (braço da PoC) | M | Dobras/roupa sobre silhueta assimétrica |
| 5 | Cabeça por marcos + adaptação do `Rosto` | L | Rosto é o ponto mais sensível (vale do estranho), expressão e 3/4 |
| 6 | Tronco por seções + planos | L | Roupa por offset e recorte |
| 7 | Mão: palma por planos + dedos por varredura | M/L | Pose de preensão (cabo) |
| 8 | Parâmetros de corpo e presets + métricas automatizadas de silhueta | M | Combinações inválidas; escopo |
| 9 | Migrar Iara (cabelo preso ao crânio, cauda por varredura) | M | Compatibilidade com cabelo e cristais |
Esforço relativo: itens 1–4 formam a PoC mínima (~M+M+M+M); 5–6 são o grosso (L cada). A migração total é um trabalho de várias etapas, não uma fase curta.

## Riscos técnicos
- **Autoria**: marcos e seções exigem critério de desenho; sem presets bons, o resultado é pior que o atual.
- **Desempenho**: união suave e massas somam passes; mitigação por caixas delimitadoras (já usadas) e meia resolução.
- **Regressão do pincel/bordas**: depende de `ID` por peça; sub-regiões exigem rever contorno interno e classificação.
- **Artefatos de altura**: massas mal perfiladas voltam a gerar anéis/cliffs (já visto em `soloAltura`).
- **Ilusão de progresso**: sem os ganchos 2 e 3, trocar elipses por mais Béziers reproduz o mesmo manequim.
- **Escopo**: animação ficou fora; o `Esqueleto2D` é só estrutura de construção, mas deve ser projetado para não impedi-la depois.
