# Preparação para a Fase 3 (pintura estilizada à mão): análise e plano

## Como o motor atual escolhe a direção do pincel (o que existe)
`pinceladas(C)` (src/pintor.js) sorteia pixels visíveis de cada peça e decide o ângulo ponto a ponto:
`fluxoF(x,y)` da peça → `dobras.ang+90°` → `fluxo` fixo → contorno do volume (perpendicular à normal `NX,NY` do pixel) → `eixo`.
Limitações para a fase 3: (1) o ângulo é recalculado a cada traço, sem campo contínuo (traços vizinhos discordam); (2) o contorno do volume vem de normais ruidosas; (3) cada peça é independente: nada garante continuidade entre peças conectadas (manga→antebraço→mão, mecha→mecha); (4) texturas (`sombrear`) usam coordenadas de tela (ux,uy), não coordenadas da superfície; (5) traços são curvas quadráticas curtas, sem comprimento adaptado ao campo.

## 1. Campos vetoriais direcionais contínuos por superfície
- Novo buffer `FLUXO` (Float32 x2 por pixel guardando `cos2θ, sin2θ`: tensor de orientação, que permite média e suavização sem o problema de ±180°) e `FORCA` (confiança 0..1).
- Cada peça declara **guias** (curvas-espinha opcionais: eixo de membro, linha da mecha, direção de dobra, veio da madeira). Sem guia, o campo vem da geometria: gradiente da altura rotacionado 90° (contorno) suavizado, ou o eixo principal da peça (PCA da máscara) para formas alongadas.
- Interpolação: para cada pixel da peça, soma ponderada (peso ∝ 1/d² à guia mais próxima, mais o campo geométrico com peso pela confiança), seguida de suavização gaussiana do tensor dentro da máscara (usar `blurR`, já existente) para remover ruído.
- Custo estimado: 1 passe por peça (região da `caixa`), ~+10–15 ms/imagem; reutiliza máscaras e `Z` já calculados.

## 2. Orientação do pincel ciente da geometria
Pinceladas deixam de ser retas curtas: cada traço é uma **poligonal que segue o campo** (passo de 1–2 px, 4–12 passos, parada se sair da peça ou se `FORCA` cair), largura e alfa variáveis ao longo do traço. O comprimento do traço escala com o raio local da peça (tubo = longo e fino, cúpula = curto e largo). O ponto inicial vem de uma grade com jitter (amostragem de Poisson) em vez de sorteio uniforme, para cobrir sem aglomerar. Profundidade: traços de uma peça são recortados pelo ID visível (já existe).

## 3. Direções por material
| Material | Direção do campo |
|---|---|
| tecido | perpendicular às dobras (`dobras.ang+90°`), curvando em torno do membro (tubo) |
| pele | contornos do volume (isolinhas de altura), forte nas curvas do rosto, fraca em planos |
| metal | direção de curvatura principal (autovetor do Hessiano de `Z`), traços finos e longos |
| couro | aleatória suave (baixa coerência) + vincos transversais ao eixo |
| madeira | ao longo da fibra (`fluxo`); anéis perpendiculares |
| cabelo | tangente da mecha (`fluxoF`, já existe) |
| pedra | blocos curtos em duas direções dominantes (campo bimodal com tensor de 2 autovalores) |
| cristal | paralelo às arestas da faceta (limite entre setores de normal quantizada) |

## 4. Textura ciente da superfície
Hoje `tn(ux,uy)` usa o espaço do desenho. Trocar por coordenadas de superfície `(s,t)`: `s` = comprimento de arco ao longo do campo, `t` = distância transversal ao eixo/guia da peça (já calculado de forma aproximada como `along/across` em madeira e cabelo). Implementar um passe que gera `S,T` por pixel (integração do campo a partir de pontos-semente por região, ou distância ao eixo + posição ao longo da guia). Assim: trama do tecido acompanha o membro, veios dobram com o tubo, escamas se alongam ao curvar a cauda, ruído estica na direção do fluxo (textura anisotrópica barata: amostrar `tn(s*f1, t*f2)` com f1<f2).

## 5. Fluxo consistente entre regiões conectadas
- Agrupar peças em **regiões de fluxo** (`regiao:'braco-esq'`): manga, antebraço, mão, e mecha com raiz no couro cabeludo. Todas compartilham guia e campo.
- Condição de contorno: nas bordas de contato entre regiões, o tensor da região filha é interpolado para casar com o da mãe numa faixa de ~3 unidades (média ponderada por distância à fronteira).
- Hierarquia: o `parent` define a orientação inicial; o `filho` herda a guia e só refina localmente.
- Teste de coerência automatizado: amostrar o campo em pares de pontos vizinhos e medir o desvio angular médio (meta: < 20° dentro da região, < 35° na junção).

## 6. Onde mexer no código
- `renderizar`: após o passe de sombreamento, novo `passeFluxo(C)` que preenche `FLUXO/FORCA/ST`; `pinceladas` e `sombrear` leem esses buffers.
- `partes` ganha: `guias:[[x,y],...]`, `regiao`, `fluxoModo:'contorno'|'guia'|'curvatura'|'fibra'|'bimodal'`.
- `pintor_partes.js`: Rosto/Mao/Cabelo passam a emitir guias (dedo = própria falange, mecha = própria linha central, sobrancelha = própria linha).
- Estrutura de dados e ordem de passes permanecem; é um passe novo entre sombreamento e pinceladas.

## 7. Riscos e decisões a tomar na fase 3
1. Custo: mirar +20–30% sobre o motor atual (campo em meia resolução, como `blurR`).
2. Coerência vs. variedade: tensor com ruído controlado por material.
3. Animação (fora do escopo agora): o campo deve ser calculado por pose; guias seguem o esqueleto simples quando existir.
