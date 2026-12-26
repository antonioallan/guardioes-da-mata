# Fase 4.4 — Reconstrução das botas do Lenhador

Implementação independente: `prototipo/lenhador_botas_f44.js` (`lenhadorBotas44`), um envelope sobre `lenhadorIntegrado43` (a composição aprovada da 4.3). Ele troca só as 6 peças das botas por 10 peças novas; calças, pernas, jeans, pose e posição dos pés (`fx`) ficam como estão. `botas:false` devolve exatamente a 4.3 (0 pixels de diferença). Nenhum arquivo aprovado, `src/anatomia.js` ou `src/pintor*.js` foi alterado (conferido por `git diff` contra o HEAD na regressão).

## 1. Diagnóstico original
Imagens (antes de qualquer alteração): `prototipo/diagnostico_fase4_4_{1_completo,2_pernas_botas,3_bota_esquerda,4_bota_direita,5_silhueta}.png`; a 6ª, geometria atual × proposta, é `comparacao_fase4_4_silhueta.png`.
- **Geometria:** cada bota era um polígono de 7 pontos em forma de cunha (cano de 10 de largura que se abre num "monte" até uma face de biqueira quase vertical), um solado em cápsula de espessura constante (tubo r 2,2, de fx-10 a fx+13) e um colar em tubo escuro no topo do cano. Comprimento 25, altura 18 (de -15 a 3, solado até 4,4); toe a 7 unidades de altura.
- **Posição dos pés:** esquerdo em `fx=-10-sw`, direito em `fx=12+sw` (`sw`=0 na pose); cano centrado em `fx-2`, perna chegando em `fx-1,6`. Os pés se sobrepõem em ~3 unidades: o calcanhar da direita cobre a biqueira da esquerda (a esquerda só mostra calcanhar e cano).
- **Ordem de desenho:** calça E → bota E → solado E → colar E → calça D → bota D → solado D → colar D → tronco → … → cinto.
- **Proporção:** altura total do personagem 121, bota 18 (15%), pé 25 (21%); comprimento do pé ≈ 1,6× a perna visível (15, do cinto ao cano) — pé grande é coerente com a cabeça grande do estilo. A proporção em si **não foi o problema**: o problema era a falta de forma dentro do volume.
- **Classificação:**
  - *Geometria:* sem calcanhar, peito do pé, biqueira nem arco; biqueira em face vertical; solado de espessura única; colar é um tubo.
  - *Desenho:* silhueta de "pantufa"/bloco: as duas botas viram uma massa só; não se distingue frente/trás do pé.
  - *Pintura:* um único tom de couro; contorno escuro e pontilhado laranja de desgaste (`desgaste` padrão 0,6 do couro) por toda a borda; colar com aparência de pelo.
  - *Integração:* a calça entra por trás de um colar mais estreito que o pé; profundidade só pela cor (#5a3a26 × #684430).

## 2. Geometria e anatomia
Por bota, 5 peças em ordem: **corpo** (um contorno Hermite de 15 marcos que une cano, calcanhar, peito do pé e biqueira), **biqueira** (reforço), **calcanhar** (reforço), **barra do cano** e **sola**. Calcanhar com curvatura própria; peito do pé sobe em rampa até a frente do tornozelo; biqueira arredondada e baixa; sola com calcanhar mais grosso, arco elevado e ponta levantada (3,7–4,5 de espessura variável, contra 4,4 constante). Comprimento: ponta do pé direito idêntica (x=26,7); calcanhar do pé esquerdo 2 unidades mais curto.

## 3. Desenho e silhueta
`comparacao_fase4_4_silhueta.png`: antes (vermelho) um bloco único; depois (azul) duas botas legíveis: cano reto com barra, tornozelo, rampa do peito do pé, biqueira arredondada, sola com calcanhar e arco. Sobreposição: o novo contorno fica quase todo dentro do antigo (só a sola sai alguns décimos), perdendo o volume "extra" da cunha (diagonal do cano até a ponta) e ganhando o recorte do arco e do calcanhar. Em 1x e 1,4x (`comparacao_fase4_4_geral.png`) lê-se como bota de trabalho.

## 4. Pintura e materiais
Cores-base preservadas (#5a3a26, #684430); sola mais escura e fosca (`#3a2416`, antes #2e1c10), reforços em mistura 22% com `#2a1810`, barra 50% (couro, sem pelo). Massas suaves (exp 1,6–1,8, sem picos), duas dobras no tornozelo; realces pintados reduzidos como no jeans (`realceAlfa 0,3`, `realceLen 0,5`); desgaste do couro de 0,6 para 0,05 (corpo) e 0,12 (reforços): sem o pontilhado laranja; contorno do corpo `suave`. Costuras: tracejado fino e de baixa opacidade só na borda da biqueira e do calcanhar (as da bota esquerda cortadas atrás da direita). Luminância mediana: corpo E 42, corpo D 51 (a direita, mais próxima, é mais clara), sola 31; p5 do couro 21 (sem preto puro).

## 5. Integração com pernas e calças
A calça sai por dentro da barra: em y=-13,5, calça E de -16,3 a -6,5 contra barra de -19,3 a -6,0 (a calça nunca passa da barra); sem buracos no eixo de cada perna do joelho ao solo; os joelhos, panturrilhas e a silhueta da calça (3 pixels de diferença por RNG) ficaram iguais nos 3 presets. Ordem das camadas verificada: calça E < [corpo, biqueira, calcanhar, barra, sola] E < calça D < [...] D < tronco < cinto.

## 6. Alterações de proporção
Nenhuma imposta. Altura do conjunto das botas igual (-15,3 a 4,0, 19,3 em ambas), ponta direita igual; comprimento do conjunto 49,4 → 47,4 (o calcanhar esquerdo recuou 2). Não alterei pelve, coxas, joelhos, panturrilhas nem o comprimento das pernas, e não encolhi as botas: o peso visual caiu porque a cunha foi substituída por forma e sola, não por redução de escala. Se a avaliação visual indicar que as botas ficaram leves demais para o personagem, a alavanca é a altura da biqueira e do peito do pé (marcos 8–12 do contorno do corpo).

## 7. Arquivos
**Criados:** `prototipo/lenhador_botas_f44.js`, `prototipo/botas.html`, `ferramentas/diagnostico-botas.js`, `ferramentas/comparar-fase44.js`, `ferramentas/regressao-fase44.js`, `prototipo/diagnostico_fase4_4_*.png`, `prototipo/comparacao_fase4_4_{geral,pernas,bota_esquerda,bota_direita,silhueta,presets}.png`, este relatório. **Modificados:** nenhum.

## 8. Comparações visuais
`geral` (original × 4.3 × 4.4, ampliado e em 1,4x/1x), `pernas` (recorte pernas+botas), `bota_esquerda`/`bota_direita` (ampliadas), `silhueta` (com sobreposição) e `presets` (padrão/robusto/esguio completos, em tamanho normal e recorte). Avaliação visual em tamanho normal: as botas passam de "pantufa" a bota de trabalho, claramente mais legível; o ganho é visível mesmo em 1x. Em zoom, o couro ainda é um pouco manchado (limitação, seção 11).

## 9. Testes e regressões
`testar-anatomia.js` 203 ok; `testes.js --rapido` 26 ok; `regressao-fase44.js` **regressão ok**: arquivos aprovados sem diff; protótipos anteriores 0 px; `botas:false` = 4.3; as 10 peças novas com contorno sem auto-interseção; demais peças idênticas (mat, papel, cor e formas) nos 3 presets; ordem de camadas; continuidade calça→barra e sem buracos nos eixos; proporção (altura igual, comprimento ±2); machado, cabeça e ordem ombro/barba intactos; luminância do couro coerente.
- **Fora das botas:** silhueta 0–0,03% e cor média 1,2–7,3 (cabeça 7,3; tronco 4,3; braço+mão+machado 4,3; mão livre 2,5; calças 3,2; de 255). É a textura fina deslocada pelo gerador de números aleatórios, porque o número de peças antes do tronco passou de 83 para 87; já documentado nas fases 4.2E/4.2F. Não há mudança de forma ou cor-base fora das botas.

## 10. Desempenho
9 execuções intercaladas (mínimo, ms; padrão/robusto/esguio): desempenho 120/128/125 → 123/131/127; padrão 259/259/250 → 255/282/284; alta 491/515/495 → 581/499/512. Dentro do ruído (±10–15%), sem sinal consistente; peças 83 → 87.

## 11. Limitações restantes
- **Geometria:** a biqueira da bota esquerda continua escondida atrás do calcanhar da direita (a pose dos pés não foi mexida); só a direita mostra o pé inteiro.
- **Desenho:** as botas são retas no cano e simétricas entre si (sem cano mais ou menos aberto); a barra do cano é um bloco liso.
- **Pintura:** em ampliação o couro ainda tem manchas escuras nos reforços (biqueira e calcanhar parecem remendos escuros, não painéis costurados); as costuras são quase imperceptíveis em 1x (de propósito).
- **Integração:** nenhuma.

## 12. Recomendação da próxima fase
Depois das botas, a leitura do Lenhador é unificada. Antes da Iara, vale uma passada curta de **polimento do couro** (reforços e costuras, se a avaliação visual pedir) e, se aprovado, a **Fase 4.5: aplicar o mesmo pipeline (auditoria → módulos → integração) à Iara**. Não iniciei outra fase, não alterei a Iara e não implementei animação. Aguardo a avaliação.
