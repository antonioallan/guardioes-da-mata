# Fase 3.2 — geometria de superfície e iluminação

Comparação: `comparacao_fase3_2.png` (topo: tamanho normal de jogo ≈1,1 px/unidade e 2,6 px/unidade; abaixo: recortes). Baseline preservado em `pintor_f31.js` (+ `pintor_partes_f31.js`, `lenhador_f31.js`, `iara_f31.js`). "Personagem de referência" = Lenhador (benchmark principal) e Iara (cristais); não encontrei um arquivo chamado "Golden Character", então assumi esses dois, que são os personagens de teste do projeto. O jogo continua com os desenhos originais; sem animação.

## 1. Metal plano (src/pintor.js)
- **Distinção plano × curvo**: `plano` por peça (auto: metal com `vol ≤ 0,6`; `plano:false/objeto` sobrescreve). É uma heurística declarativa, não uma análise de curvatura (a altura de peças curvas vem de uma cúpula, que sempre é curva).
- **Geometria**: platô com chanfro (altura = bisel·tp, com `tp` suavizado) + inclinação linear do plano (`inclina`). O chanfro gera normais próprias: lado da luz claro, lado oposto escuro (planos de sombra).
- **Sombreamento**: tom por plano (lado da luz claro → lado oposto escuro) com "linha de horizonte" pintada (`horizonte`), grão de escovado, faixa de brilho controlada (limite de luminância 0,88–0,92, sem cromo) e especular reduzido; chanfros usam o metal curvo (bandas de reflexo). Riscos e lascas vêm do passe de desgaste existente.
- Aplicado à cabeça do machado e à fivela; a faixa de corte do machado fica curva (`plano:false`).

## 2. Volume anatômico da pele
- Guias de luz do rosto (`Rosto().tinta`): bochechas/ponta do nariz quentes; órbitas, lado do nariz, sob o lábio/queixo e contorno oposto à luz frios; testa/arcada com realce. Mais amplas e fortes (visíveis em tamanho normal), com limite para não virarem manchas.
- Shader de pele: envoltura maior (0,6), sombra de núcleo (faixa escura sutil entre luz e sombra), sombra fria nas partes mais escuras, calor no meio-tom e subsuperficial um pouco maior.
- Resultado: a face do Lenhador ganha cheia de volume em 2,6 px/unid.; em ≈1,1 px/unid. a diferença é perceptível, mas moderada (bochechas mais quentes, olhos mais encaixados).

## 3. Facetas de cristal independentes
- `Pintor.Cristal({x,h,w,incl,cor})` (src/pintor_partes.js): a silhueta original (base, ombros, ponta) é dividida em **faces poligonais**, cada uma uma peça própria: faixas do corpo + faces triangulares da ponta (2n faces, n≥3, então cristais estreitos têm ≥6 faces).
- Cada face tem polígono, **normal constante** (`pt.normal`), cor e iluminação independentes (ex.: esquerda escura, direita clara/fria, ponta inclinada para cima), jitter de normal e matiz por face. Antes: setores angulares sobre uma cúpula suavizada.
- Arestas entre faces: contorno interno duro (cristal tem dureza 1; peças pequenas de cristal já não são puladas), brilho de quina no lado iluminado; realces e traços seguem o eixo de cada face (`guias`).
- Mantida a versão por setores (`facetas`) para usos antigos; `facetas:false` para superfícies lisas (pérola).

## 4. Classificação de bordas com oclusão
O que o motor realmente tem: ordem de camadas (pintura de trás para a frente), mapa de altura por peça e luz — **não há profundidade geométrica real**. Foi introduzida uma representação de oclusão incremental baseada nisso:
- *Silhueta visível*: contra o fundo; só o contorno externo desenha (removida a linha interna dupla em materiais não duros).
- *Fronteira interna de material*: pontuação por dureza, contraste, degrau de altura, inclinação e luz (como na 3.1).
- *Borda de oclusão*: peça da frente separada da vizinha por ≥4 camadas e degrau de altura relevante → firme.
- *Contato*: camadas adjacentes (≤2), alturas parecidas e materiais moles → linha fina + escurecimento (oclusão de contato) na peça de trás.
- *Transição suave*: mesma `regiao`, ou mesmo material com baixo contraste → sem linha dura.
- Contagens por tipo ficam em `spec.bordas` (ex.: Lenhador: transição 373, oclusão 745, material 817, contato 28).

## Desempenho (Chrome em CPU, qualidade padrão, ms/imagem)
| | 3.1 | 3.2 |
|---|---|---|
| Lenhador | ~248 | ~249 |
| Iara | ~382 | ~399 (+4%) |
As faces de cristal são peças pequenas com caixa delimitadora (baratas); o classificador de bordas adiciona pouco.

## Avaliação (o que foi e o que não foi atingido)
1. **Metal plano**: lê como placa de aço pintada (lado claro, horizonte, chanfros); a fivela ficou escura demais em tamanho normal (limitação de tom).
2. **Pele**: perceptível em tamanho normal, mas é o item mais fraco; risco de "bochecha vermelha" se aumentar mais os pesos.
3. **Cristais**: facetas genuinamente independentes e legíveis em tamanho normal e ampliado.
4. **Bordas**: melhor controle sem linhas artificiais novas; classificação por ordem de camadas, não oclusão geométrica.

## Limitações
- Sem profundidade geométrica real: "oclusão" = ordem de camadas + altura relativa.
- Planicidade do metal é declarada/heurística (não medida na geometria).
- Faces de cristal são planas e frontais (projeção 2D); sem refração entre faces.
- Pele ainda depende de manchas gaussianas fixas por rosto; membros usam só o campo anatômico e o shader.
- Fivela: precisa de tom mais claro e de um relevo interno (aro + miolo).
