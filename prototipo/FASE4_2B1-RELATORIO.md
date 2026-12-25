# Fase 4.2B.1 — Refinamento visual do tronco, pescoço e ombros

Sem reconstruir o tronco, sem braços/mãos/pernas anatômicos, sem 3/4, Iara, animação ou fase 4.3. Preservados: `lenhador.js`, `lenhador_cabeca.js`, `cabeca.html`, `tronco.html` (agora usa snapshots `anatomia_f42b.js` + `lenhador_tronco_f42b.js`, ou seja, exatamente a 4.2B) e o novo `tronco2.html` (antes × depois). O texto do pedido chegou cortado no item 3 ("As estruturas precisam participar dos…"); assumi o sentido natural: participar dos volumes e da iluminação, sem linhas escuras nem manchas.

## Arquivos
- **Criados:** `prototipo/tronco2.html`, `prototipo/anatomia_f42b.js`, `prototipo/lenhador_tronco_f42b.js`, `ferramentas/comparar-fase42b1.js`, `ferramentas/zoom-ombro.js`, imagens `comparacao_fase4_2b1_{geral,ombro,pescoco,camisa}.png`.
- **Modificados:** `src/anatomia.js` (ombro, zonas, pescoço), `src/pintor.js` (opções opt-in `pincelOpt` e `chanfro`; sem efeito em peças que não as usam), `prototipo/lenhador_tronco.js`, `ferramentas/testar-anatomia.js`.

## 1. Ombro frontal
Causas: (a) o contorno do ombro subia acima do círculo da raiz do braço e fechava no pescoço em ponta (vértice interno abaixo da base do pescoço: "bico" visível sobre a barba); (b) a cúpula do ombro era tão volumosa quanto a do braço e as massas eram cúpulas dominantes; (c) a raiz do braço (círculo de raio 9–9,5) definia a silhueta do topo.
Ajustes: trapézio quase reto (com leve elevação), **acrômio como junta** (canto definido, não curva contínua), deltoide em dois planos (topo/trapézio e face lateral, por planos inclinados com borda longa) + deltoide lateral/anterior baixos e alongados, inserção do deltoide abaixo da lateral; início do contorno **sobre a linha do trapézio da camisa** (continuidade de silhueta) e vértice interno recuado (sem bico); cúpula do ombro com `vol` 0,6; transição delto-peitoral por contorno + rampa larga quase imperceptível (sem vala); raiz do braço levemente reposicionada (frontal y −68,5/r 8,8; traseira y −67/r 8,6), integração com o braço original mantida (`F.fundir`). Gola: aba limitada à linha do ombro (era uma ponta acima dela).

## 2. Pinceladas da camisa
Causa medida: pinceladas longas + realces mate largos (`realces`: 6,5×16 unid.) seguiam o campo sobre massas diferentes como se fosse uma superfície só, com brilho parecido, formando faixas.
Solução específica do tecido (`pt.pincelOpt`, opt-in): comprimento ×0,55, alfa ×0,65 (pinceladas) e ×0,5 (realces mate), comprimento do realce ×0,6, tolerância de luz 0,16 (o traço quebra quando a iluminação muda), **zonas anatômicas** (o traço para ao mudar de lado do esterno, faixa vertical — tórax alto/peito/costelas/abdômen/quadril — ou flanco; no ombro, ombro × braço) e rotação aleatória pequena por traço (±0,25 rad). Mantidas a densidade, a textura xadrez e as variações tonais (nenhum ruído foi adicionado; nenhuma cor chapada).
Métrica (luz acrescentada pelas pinceladas/realces na camisa = render completo − render sem pincel): média 0,0171 → 0,0080 (−53%), percentil 99,5: 0,152 → 0,070 (−54%).

## 3. Pescoço e clavículas
SCM mais longo e largo (altura 1,9 na base, afinando até 0,2 na fúrcula), clavículas como cristas baixas que saem do esterno e se perdem no ombro (h 0,8→0,2, raio 3,0→3,4), fossa supraclavicular um pouco mais larga/rasa, fúrcula esternal discreta, plano de inclinação do trapézio, plano anterior do pescoço. Todas as cristas afinam até quase zero (cristas com fim abrupto geravam manchas cinza por causa das faixas de cel-shading). Resultado: três planos verticais claros (SCM / pescoço anterior / SCM) e clavículas legíveis como sombras suaves; sem manchas.

## Validação
- `testar-anatomia.js`: **93 ok / 0 falhas** (+9: zonas, ombro com zona, acrômio acima do círculo do braço, queda do trapézio, cristas do pescoço afinam, gola sem bico). `testes.js --rapido`: 26 ok. Lenhador original pixel-idêntico ao motor anterior (0 diferenças, 3 qualidades).
- **Desempenho:** máquina com carga irregular durante as medições (outras aplicações); números absolutos variaram 2×. Na mesma execução: 4.2B.1 padrão 644 ms × 4.2B 781 ms × cabeça 4.2A.1 621 ms (alta). Menos traços/realces custam menos (4.2B.1 ≈ −18% vs 4.2B, +4% vs cabeça). Sem custo extra para peças que não usam `pincelOpt`.

## Avaliação separada
**A. Geometria — boa.** Silhueta do ombro contínua desde a camisa, sem ponta, cobre o topo do braço; zonas e parâmetros testados.
**B. Desenho — melhor, não resolvido.** Em tamanho normal o ombro deixou de ser uma bola e tem plano superior, acrômio e face lateral; no zoom o ombro frontal, sobre a barba, ainda é uma massa larga porque o braço original e a barba determinam boa parte da leitura.
**C. Pintura — bem melhor.** Camisa com xadrez pintado, sem faixas; pescoço sem manchas. Resta uma linha fina azul-escura na borda interna do ombro (borda de arredondamento padrão do motor em qualquer peça sobreposta; `borda`, `sombra`, `linha` e `chanfro` não a removem) e a textura ficou mais "calma" que a original.

## Limitações
- Linha fina na borda delto-peitoral (rim do motor); ombro frontal ainda grande; clavículas só aparecem sem cabeça/barba ou com `comprimentoPescoco`>0.
- Raízes dos braços foram reposicionadas em ~1–1,5 unid.; braços e mãos continuam originais.
- Medição de desempenho sujeita a ruído da máquina.
