# Fase 4.2B — Tronco, pescoço e ombros anatômicos

Sem Iara, animação, reconstrução de braços/mãos/pernas, 3/4, novo sistema de materiais ou fase 4.3. `prototipo/lenhador.js`, `lenhador_cabeca.js` e as versões anteriores estão intactos. Página: `prototipo/tronco.html` (a da cabeça, `cabeca.html`, continua).

## 1. Arquivos
- **Criados:** `prototipo/lenhador_tronco.js` (`lenhadorTronco(fase, {corpo, semCabeca, nu, ...})`, `CORPOS_TRONCO`), `prototipo/tronco.html`, `ferramentas/comparar-fase42b.js`, este relatório, imagens `comparacao_fase4_2b_{geral,detalhe,pescoco}.png`.
- **Modificados:** `src/anatomia.js` (+`Tronco`), `src/pintor.js` (somente `pena` opcional no plano), `ferramentas/testar-anatomia.js` (+32 testes), `index.html` (link).

## 2. Arquitetura
`Anatomia.Tronco(par)` gera, a partir de marcos e parâmetros, regiões separadas mas planejadas em conjunto (marcos compartilhados):
- **Camisa/tronco:** um contorno Hermite único ombro→quadril (neck base, trapézio, acrômio, axila, costela, cintura [junta], crista ilíaca, quadril, barra) + 26 massas/planos: peitorais (corpo em leque + crista da borda inferior + sulco delto-peitoral), clavículas, fossa supraclavicular, incisura jugular, trapézio superior, plano superior do tórax, sulco esternal discreto, plano lateral do flanco (vira a caixa torácica), arco costal, reto abdominal, linha alba (côncava), abdômen inferior, oblíquos (planos), concavidade da cintura, cristas ilíacas.
- **Ombro (por lado):** contorno desenhado em torno da raiz do braço (trapézio → acrômio → deltoide → inserção; borda delto-peitoral sobre o tórax) + 5 massas (deltoide lateral/anterior, plano do acrômio, trapézio, sulco). O braço **original** (tubo) é fundido a ele com `F.fundir` na MESMA peça, com sub-regiões (`braço`/`ombro`, dobras próprias): a "bola" do topo do braço deixa de existir e a linha do ombro continua do pescoço ao braço.
- **Pescoço:** coluna com V da gola, SCM afinando até a fúrcula, fossas, inclinação do trapézio; gola em duas abas. Comprimento: `comprimentoPescoco` sobe só a cabeça aprovada (marcos intactos).
- **Renderer:** nenhum novo sombreamento. Usa massas/planos de 4.1, `geoSuave` de 4.2A.1 no pescoço e `regiao`/`borda:'suave'` para transições. Único ajuste de motor: `pena` (esmaecimento da borda de um plano), opcional.

## 3. Parâmetros corporais (todos mudam geometria)
`larguraOmbros` (36–56; desloca raízes dos braços e o ombro), `larguraTorax` (40–64), `volumePeitoral` (0,3–1,6; altura das massas), `larguraCintura` (32–54; também o cinto), `volumeAbdomen`, `larguraPelve` (28–46), `comprimentoPescoco` (−2…8), `volumeTrapezio` (0,5–1,6; altura da linha do pescoço e do trapézio). Presets: **padrão**, **robusto** (ombros 52, tórax 60, peitoral 1,35, cintura 40), **esguio** (ombros 40, tórax 47, peitoral 0,6, cintura 36, pescoço +2,5), mesmo código.

## 4. Testes
- `testar-anatomia.js`: **84 ok / 0 falhas** (novos: marcos, ordem de larguras, cada parâmetro altera geometria, V mais acentuado no robusto, áreas robusto>padrão>esguio, pescoço desloca só a cabeça, ombro começa exatamente no pescoço da camisa e cobre o topo/lado do braço, massas finitas, silhueta sem quinas).
- `testes.js --rapido`: 26 ok. Regressão: Lenhador original pixel-idêntico ao motor anterior (0 diferenças, 3 qualidades).
- Medições visuais usadas para depurar: cristas estreitas e planos de borda curta no tecido geravam riscos de luz (corrigido: cristas 1,6× mais largas, planos com borda longa, `pincel` baixo na camisa/ombros); cristas no pescoço geravam manchas cinza (cristas afinam até zero; clavícula virou volume baixo); fossas com raio maior e menos profundas.

## 5. Desempenho (ms/imagem, mesma execução)
| qualidade | original | cabeça 4.2A.1 | tronco padrão | robusto | esguio |
|---|---|---|---|---|---|
| desempenho | 129 | 129 | 159 | 145 | 151 |
| padrão | 234 | 227 | 243 | 246 | 235 |
| alta | 397 | 412 | 451 | 424 | 389 |
Tronco vs cabeça: +7% (padrão), +9% (alta), +12–23% (desempenho, imagem pequena; ±10% de ruído entre execuções). Dentro do limite de 20% exceto no preset de menor qualidade (fusões do ombro e 36 massas têm custo fixo).

## 6. Avaliação separada
**A. Geometria e anatomia — boa.** Silhueta única da camisa C1 (cintura marcada, crista ilíaca, tórax mais largo que a cintura); ombro nasce no pescoço, cobre o topo do braço e cai no braço (fusão); parâmetros alteram larguras, razão tórax/cintura e alturas das massas; ombros ainda têm cantos pontuais ao fechar o contorno no pescoço (escondido por cabeça/gola).
**B. Desenho e silhueta — razoável.** O topo do braço deixa de ser uma bola; o robusto ganha silhueta em V e o esguio é nitidamente mais estreito; porém, no tamanho normal as silhuetas dos três corpos são parecidas (braços, mãos e pernas originais dominam a leitura); o ombro da frente, sobre a barba, ainda lê como massa grande e arredondada; pescoço e clavículas ficam escondidos por cabeça/barba no chibi original (só aparecem com `comprimentoPescoco`>0 ou sem barba/cabeça: `comparacao_fase4_2b_pescoco.png`).
**C. Pintura e materiais — o menos resolvido.** Volumes do peito/abdômen/ombros aparecem, mas a camisa mostra faixas claras diagonais (pinceladas longas de tecido sobre as massas) e o realce na borda delto-peitoral; a pele do pescoço ficou lisa e quente, sem manchas, mas com pouca leitura de SCM.

## 7. Limitações
- Cabeça escondendo o pescoço (proporção chibi preservada); torso coberto por camisa: a anatomia fica como volumes amplos, não músculos.
- Braços e mãos originais: só a raiz foi integrada (mudar `larguraOmbros` desloca a raiz do braço, e o resto não se adapta).
- Faixas de pincel no tecido; pele/tecido só combinam via `regiao`/`borda`; zona de contato deltoide/torso ainda com linha leve.
- Sem teste em vista 3/4 ou com pose; costas/escápula não construídas.

Não avancei para outra fase.
