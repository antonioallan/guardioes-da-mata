# Fase 4.5A — Auditoria estrutural e artística da Iara

Somente diagnóstico. Nenhum arquivo existente foi modificado (`git status`: só arquivos novos). Criados: este relatório, `ferramentas/auditoria-fase45a.js` (renderiza as imagens) e `prototipo/auditoria_fase45a_*.png` (11 imagens). Não toquei no Lenhador, em `src/` nem na animação.

**Resumo em uma frase:** a Iara é uma personagem simpática e bem legível em tamanho normal, mas é a **única** das duas feita 100% com o método antigo (lista plana de elipses, tubos e splines digitadas à mão, sem `Anatomia`, sem massas). O cabelo, que ocupa 52% da área da silhueta, esconde um corpo que, sem ele, é um manequim (cabeça esférica, tronco barril, braços salsicha). Não há achado crítico; há seis relevantes, todos ligados a essa mesma causa.

---

## 1. Arquitetura atual da Iara

**Arquivo efetivo:** `prototipo/iara.js` (`iaraNova(fase)`, 61 linhas, 198 peças). `iara_f32.js` é cópia idêntica (só troca `Pintor` por `PintorF32`); `iara_f25/f26/f3/f31.js` e `iara_v1.js` são baselines congelados de fases antigas (regressão), não evoluem. Não existe nenhum envelope de fase 4.x para a Iara.

**Como é montada:** uma lista plana `partes[]`, de trás para frente, de dicionários `{mat, cor, forma, vol, ...}`. Não há esqueleto, juntas, hierarquia nem parâmetros de corpo/preset (a única entrada é `fase`, que só faz a respiração `B`). Todas as coordenadas são digitadas à mão dentro da função.

**Ordem real de desenho (resumo):** rocha/base → água → 5 cristais + 51 peças de cristal → massa de cabelo (miolo) → cauda (tubo de 6 pontos) + nadadeira → pescoço (tubo 2 pontos) → peito (spline 7 pt) → túnica (spline 10 pt) → braços (tubo 3 pt, `regiao braco-e/d`) → mechas de trás e do meio → mãos (`P.Mao`) → pérola → cabeça (spline 10 pt + `P.Rosto`) → cabelo da frente (cálota, 4 mechas laterais, franja) → flores e folhas.

**Formas, volumes e encaixes:** `F.organica` (spline fechada com 7–10 pontos), `F.tubo` (poligonal com raio), `F.elipse`, `P.Cristal` (polígonos) e `P.Cabelo.grupo` (mechas). Volume vem só da silhueta (cúpula da máscara), mais `vol`/`dobras`/`fluxo`. **Nenhuma peça tem `massas`** (Lenhador: 27 peças com massas). Encaixes são por sobreposição: o pescoço entra "por baixo" da cabeça, a túnica cobre o início do braço, o cabelo cobre ombros e braços. Não há fusão suave (`F.fundir`) nem sub-regiões. Máscaras, alturas, normais, sombras, contornos e campo de pincel são todos do motor compartilhado, derivados da máscara, como no resto do jogo.

**Compartilhado com o Lenhador:** `src/pintor.js` e `src/pintor_partes.js` (`Rosto`, `Mao`, `Cabelo`, `Cristal`, materiais). **Independente:** `iara.js`. **Não usado pela Iara:** `src/anatomia.js` (`Contorno, Varredura, Tronco, Braco, Mao, Cabeca, Pelve, Perna, parte`), que o Lenhador usa em ~50 pontos.

**Presets/variações:** nenhum. Cores de pele, cabelo e túnica são constantes locais.

**Fora do protótipo:** o jogo (`src/arte4.js`, `T.iara`) ainda desenha a torre em Canvas vetorial; nem a Iara nem o Lenhador do Pintor estão integrados ao jogo. Integração é assunto de outra etapa.

```
Lenhador (efetivo)                                   Iara (efetiva)
lenhador.js (base, 62 linhas)                         iara.js  (único arquivo, 198 peças)
 └ lenhador_cabeca/tronco(_f42b)/bracos/maos(_f42e)    │
    └ composicao_f42e1 → e2 → e3                       │  (nenhum envelope 4.x)
       └ pernas (4.2F) → pernas_f42f1                  │
          └ integrado_f43 → botas_f44 → botas_f44f1    │
                 │  usa Anatomia.{Cabeca,Tronco,       │
                 │   Braco,Mao,Pelve,Perna,Contorno,   │
                 │   parte}                            │
                 ▼                                     ▼
          src/anatomia.js  ◄──── NÃO usado ────  (só Pintor.forma, P.Rosto, P.Mao, P.Cabelo, P.Cristal)
                 ▼
          src/pintor.js + src/pintor_partes.js   ◄── compartilhado (motor de pintura)
```

---

## 2. Diagnóstico anatômico por região

Imagens: `auditoria_fase45a_02` (ampliada), `_03` (cabeça), `_04` (tronco/mãos), `_05` (cauda/base), `_09` (silhueta), `_10` (sem iluminação), **`_11` (sem cabelo, a mais reveladora)**.

| Região | Construção | Leitura em 1x | Leitura ampliada | Parece forma anatômica ou peça artificial? |
|---|---|---|---|---|
| **Cabeça/rosto** | 1 spline de 10 pontos (oval) + `P.Rosto` (elipses de olho, relevo gaussiano) | Boa: olhos grandes, cílios, sobrancelhas e sorriso dão carisma | Oval liso sem mandíbula, queixo, zigoma nem têmpora; testa grande e plana; nariz é um ponto; bochechas só com um traço fino | **Peça**: esfera com feições aplicadas (visível em `_11`) |
| **Pescoço** | `tubo` de 2 pontos (raio 5→6,4) | Quase invisível | Cilindro curto sem transição para trapézio/clavícula | Peça |
| **Ombros e tronco** | Peito: spline 7 pt; túnica: spline 10 pt. Sem caixa torácica, cintura nem peito | Lê-se como "blusa" verde | Barril reto de ~25 de largura; ombros sem deltoide; a túnica termina em borda plana escondida atrás das mãos | Peça (barril) |
| **Braços/cotovelos/antebraços** | `tubo` de 3 pontos (raios 4,8→4,3→3,8), 52 peças de `regiao braco-*` contando mãos | Só as mãos aparecem; o resto fica sob o cabelo | Em `_11` são salsichas curvas sem deltoide, cotovelo ou punho | Peça (tubo) |
| **Mãos** | `P.Mao` antigo (dedos como tubos, nós em elipses), `curl 0,3`, duas mãos em concha sobre a pérola | Legíveis como "mãos segurando algo" | Dedos "inchados", sem articulação clara; linhas finas cruzando entre a pérola e as palmas parecem fios, não dedos; a pegada da pérola é ambígua | Peça/esboço (módulo anterior à 4.2D) |
| **Pelve / transição para a cauda** | **Não existe.** Cauda é `tubo` de 6 pontos que nasce atrás da borda inferior da túnica | A cauda "sai de baixo" do colo, escondida por mãos e cabelo | Em `_11` a túnica fica sentada sobre a cauda em vez de continuar nela; sem cintura, quadril ou fusão | Peça |
| **Cauda** | Tubo (raios 10→3,8) com textura de escamas (`couro`) + nadadeira (`tecido`) | Boa: curva simpática, escamas legíveis, nadadeira com listras | Silhueta orgânica; as escamas continuam sobre a curva; o raio é simétrico (sem dorso/ventre) | **Em parte anatômica** (forma do tubo é convincente); a fusão com o tronco não |
| **Pernas/pés** | Não se aplicam (sereia) | — | — | — |
| **Cabelo** | 33 peças: miolo + 8 mechas de trás + 4 do meio + 4 laterais + franja + cálota | Excelente: volume, brilho azul, direção do fluxo | Mechas orgânicas e com variação de largura | **Anatômico/orgânico** (o melhor módulo) |
| **Base (rocha, água, cristais)** | Splines + `P.Cristal` (51 peças) | Boa | Cristais facetados e coerentes; pedra com veios | Orgânico/estruturado, adequado ao material |

**Proporções:** cabeça ~38% da altura visível (chibi), a mesma linguagem do Lenhador (cabeça grande, mãos grandes). Aprovada. **Profundidade:** o cabelo cobre ombros e braços por ordem de desenho, o que é plausível (cabelo sobre o ombro), mas esconde todo o corpo (ver §3). **Silhueta:** em `_09` é um "monólito" de cabelo do alto da cabeça até a rocha; só a nadadeira e as pontas dos cristais quebram o contorno. Não há ombros, cintura nem braços na silhueta.

---

## 3. Diagnóstico artístico e pictórico

- **Contornos:** naturais nos módulos que se apoiam em `Cabelo`, `Cristal`, cauda e rocha; **artificiais** onde o desenho é a spline de poucos pontos (cabeça, túnica, braços): cantos suaves demais e sem variação de curvatura.
- **Identidade e personalidade:** forte. Olhos azuis grandes, cílios, sobrancelhas arqueadas, sorriso discreto e coroa de flores dão personalidade imediata. É o ponto mais bem resolvido da personagem e deve ser preservado.
- **Leitura em tamanho normal (1x/1,4x/2x, `_01`):** boa. Cabelo azul, rosto, coroa, cauda verde e base de cristais se distinguem. A leitura é de "sereia sentada numa rocha".
- **Luz:** consistente com o resto (luz global do Pintor, vinda de cima à esquerda): cristais, pedra, cabelo e cauda concordam. Sem conflito de direção.
- **Materiais:** pedra, água, cristal, cabelo, escamas e túnica se diferenciam bem. **Pele é o ponto fraco:** a cabeça tem `pinta:false`; o rosto sai com degradê liso (parece vetorial em `_10`/`_03`) sem o rubor localizado, pinceladas e relevo do Lenhador. As mãos têm sombreamento melhor que o rosto.
- **Ruído/manchas/realces:** sem manchas escuras nem realces excessivos. Cosmético: o realce branco da pérola é chapado.
- **Integração anatomia × acabamento:** inexistente, porque não há anatomia por baixo. A pintura é boa sobre formas simples; o que falta é forma.
- **Efeito do cabelo (medido, não só visto):** área da silhueta 16.429 px (qualidade padrão); sem cabelo 12.872 (o cabelo acrescenta 22% da silhueta); só cabelo 8.582 (52%); corpo visível (pele + túnica) 4.005 (24%). A métrica só confirma o que `_11` mostra: **sem o cabelo o corpo não se sustenta**. Não a uso como prova de qualidade.

---

## 4. Comparação com o Lenhador consolidado

| Dimensão | Lenhador (4.4.1) | Iara (atual) | Diferença real |
|---|---|---|---|
| Construção anatômica | `Anatomia.Cabeca/Tronco/Braco/Mao/Pelve/Perna`; 27 peças com massas | Sem `Anatomia`; 0 massas | Grande |
| Silhueta | Orgânica em todas as regiões (ombro, cotovelo, joelho, bota) | Orgânica só em cabelo/cauda/base; resto é oval, barril e tubo | Grande, mas **encoberta pelo cabelo** |
| Transições | Ombro/braço/punho/pelve/coxa fundidos (`F.fundir`) | Sem fusão; encaixes por sobreposição | Grande |
| Rosto | `Cabeca` com zigoma, mandíbula, queixo, expressão por marcos | Oval + `P.Rosto` antigo | Relevante; **mas a Iara ganha em carisma** (olhos e cílios) |
| Materiais | Camisa xadrez, couro, metal, barba; pele pintada | Pedra, água, cristal, cabelo e escamas excelentes; pele lisa | Pele atrás; resto à altura ou melhor |
| Iluminação | Coerente | Coerente | Nenhuma |
| Acabamento pictórico | Pele com rubor, pinceladas, relevo; sem manchas | Cabelo/cauda/cristais ricos; rosto liso | Moderada, concentrada na pele |
| Peças | 87 | 198 (cristal 51, cabelo 33, pele 77) | A Iara é mais pesada de renderizar (~374 ms contra ~262 ms, medidas na Fase 3.2.1; não remedi) |

Não forço simetria: a Iara não tem pernas, botas nem roupa estruturada, e tem de ter cabelo muito mais volumoso que o Lenhador. O que a distingue é que **o Lenhador mostra a anatomia que construiu e a Iara a esconde**. A anatomia da Iara só vale o investimento se a abertura do cabelo a revelar (ver proposta).

---

## 5. Problemas classificados

Nenhum item **crítico**: a personagem lê-se bem e não há erro de integridade (buracos, emendas visíveis, manchas). Os relevantes têm a mesma causa-raiz (corpo montado por primitivas).

| # | Gravid. | Região | Evidência | Causa provável | Consequência visual | Correção recomendada | Dependências / riscos |
|---|---|---|---|---|---|---|---|
| 1 | Relevante | Cabeça/rosto | `_03`, `_07`, `_11` | Spline oval de 10 pts + `P.Rosto` antigo, sem `Cabeca` | Rosto "esfera com feições"; sem queixo/mandíbula/zigoma; menos personalidade volumétrica que o Lenhador | Módulo de cabeça com `Anatomia.Cabeca` (parâmetros femininos, queixo pequeno, zigoma suave), reaproveitando as feições atuais (olhos, cílios, boca) | Cabelo e flores se ancoram em coordenadas da cabeça; manter olhos/cílios (identidade); RNG desloca texturas das peças seguintes |
| 2 | Relevante | Tronco e pescoço | `_04`, `_11` | Barril de 2 splines + tubo de 2 pts | Ombros inexistentes, pescoço-cilindro, sem cintura | `Anatomia.Tronco` feminino (ombros estreitos, caixa e cintura) com pescoço e trapézio | Pode exigir parâmetros novos em `anatomia.js` (aditivo) |
| 3 | Relevante | Braços e mãos | `_04`, `_08`, `_11` | Tubos de 3 pts; `P.Mao` antigo | Braços invisíveis ou salsichas; mãos esboçadas; pegada da pérola ambígua | `Anatomia.Braco` + `Anatomia.Mao` com pose de concha, pérola entre as palmas | Mão do Lenhador é uma pegada de cabo; a concha é pose nova |
| 4 | Relevante | Cintura → cauda | `_11`, `_05` | Não há pelve; a cauda nasce atrás da túnica | Tronco parece sentado sobre a cauda, não contínuo | Varredura de cauda partindo da cintura (usa `Varredura`/`F.fundir` existentes) com dorso/ventre assimétricos e transição humano→cauda sob a túnica | Escamas e nadadeira atuais devem ser mantidas; ordem de camadas com mãos e cabelo |
| 5 | Relevante | Silhueta/leitura corporal | `_09`, `_11` | Cabelo (52% da área) cobre ombros, braços e tronco | Corpo não aparece na silhueta; perde-se tudo que se reconstruir | Reposicionar mechas laterais/frente (uma de cada lado sobre o ombro, abrindo o colo), sem alterar o estilo do cabelo | Decisão artística; mexe em 33 peças; é o gatilho para valer a pena os itens 2–4 |
| 6 | Relevante | Pele (pintura) | `_10`, `_03` | `pinta:false` na cabeça e no pescoço; sem `massas` | Degradê liso, parece vetor ao lado do Lenhador | Pintar pele como no Lenhador (rubor, relevo por massas, pinceladas controladas) | Só depois da forma nova; senão muda a cada fase |
| 7 | Cosmético | Mãos | `_08` | `curl 0,3` com dedos curtos | Linhas cruzadas parecem fios entre a pérola e as palmas | Ajuste local de dedos/contraste na fase das mãos | Dentro da fase 3 |
| 8 | Cosmético | Pérola | `_04` | Elipse chapada com realce branco | Mais plana que os cristais | Realce menos chapado, sombra de contato nas palmas | — |
| 9 | Cosmético | Peso de renderização | 198 peças | 51 cristais + 33 mechas | ~40% mais lento que o Lenhador | Só se for necessário; não é problema artístico | Nenhum (nada a fazer agora) |
| A | **Aprovado** | Cabelo (mechas, fluxo, brilho) | `_06` | `P.Cabelo.grupo` | — | Nenhuma | Preservar (ver risco da cabeça) |
| B | **Aprovado** | Cauda: forma, escamas, nadadeira | `_05` | tubo + textura | — | Manter geometria externa da cauda | A fusão com o tronco (item 4) deve preservar essa curva |
| C | **Aprovado** | Base: rocha, água, cristais | `_05` | `P.Cristal`, pedra, água | — | Nenhuma | Não tocar |
| D | **Aprovado** | Olhos, cílios, sobrancelhas, boca; coroa de flores | `_03`, `_07` | `P.Rosto`, flores | — | Preservar a identidade | Item 1 deve mantê-los |
| E | **Aprovado** | Proporção chibi, iluminação global | `_01` | — | — | Nenhuma | — |

---

## 6. Proposta de fases de reconstrução

Não repito o roteiro do Lenhador. O Lenhador construiu primeiro a cabeça, depois o tronco, braços, mãos, pernas e botas, porque a anatomia aparecia. Na Iara o que decide a ordem é **o que o cabelo revela** e **o que não existe** (cauda e transição). Cada fase é um envelope opt-in (`iara_*_f45x.js`) que chama o anterior e devolve o anterior com `opc.<flag> === false`, comparável pixel a pixel, como nas fases 4.x.

| Fase | Objetivo | Por que nessa ordem |
|---|---|---|
| **4.5B — Cabeça e pescoço** | `Anatomia.Cabeca` feminina com marcos, preservando olhos, cílios, boca e flores; pescoço com transição ao trapézio; pele da cabeça pintada com massas | É o item de maior leitura em 1x e o de menor risco; não depende do corpo |
| **4.5C — Corpo aberto (gate artístico + tronco/braços/mãos)** | (1) **Gate:** mockup curto reposicionando as mechas da frente (sem mudar o estilo) e ver se o corpo aparece; (2) se aprovado, `Anatomia.Tronco` feminino, `Braco` e `Mao` com a pose de concha e a pérola | Sem a abertura do cabelo, o tronco novo seria invisível; o gate evita trabalho perdido |
| **4.5D — Cintura e cauda** | Varredura da cauda com dorso/ventre, fusão suave com o tronco sob a túnica, mantendo curva, escamas e nadadeira atuais | Depende do tronco final (cintura) e das mãos (ordem de camadas) |
| **4.5E — Pintura e integração** | Pele (rubor, relevo, pinceladas), pérola, mãos, tons entre túnica/pele/cauda; regressão e comparação final com o Lenhador | Só depois que a forma deixa de mudar |

Não propus mexer em cabelo (além do gate), cristais, rocha, água nem em `src/pintor*.js`. Não há necessidade demonstrada de nova arquitetura: `Anatomia` já tem `Cabeca`, `Tronco`, `Braco`, `Mao`, `Varredura` e `parte`; `Pelve/Perna` não se aplicam. A única extensão possível é **aditiva** em `src/anatomia.js` (preset ou parâmetros femininos), como nas fases 4.2C/4.2D/4.2F, e só se os parâmetros atuais não alcançarem.

---

## 7. Arquivos que provavelmente mudarão em cada fase

| Fase | Novos | Possível mudança aditiva | Intocados |
|---|---|---|---|
| 4.5B | `prototipo/iara_cabeca_f45b.js`, `iara2.html`, `ferramentas/comparar-fase45b.js`, `regressao-fase45b.js` | `src/anatomia.js` (só se faltar parâmetro de `Cabeca`) | `iara.js`, `src/pintor*.js` |
| 4.5C | `iara_corpo_f45c.js`, `iara_cabelo_f45c.js` (só reordena/reposiciona mechas) | `src/anatomia.js` (preset feminino do `Tronco`, se preciso); testes em `testar-anatomia.js` | `iara.js`, `src/pintor*.js` |
| 4.5D | `iara_cauda_f45d.js` | Nenhuma esperada | idem |
| 4.5E | `iara_pintura_f45e.js` | Nenhuma | idem |
| Todas | `prototipo/FASE4_5x-RELATORIO.md`, imagens, ferramentas de comparação e regressão | | `lenhador*.js`, `iara.js` (referência de comparação) |

---

## 8. Riscos e critérios de aprovação

**Riscos**
- **RNG único:** mudar a contagem de peças desloca a textura fina das peças seguintes (já visto em 4.2E/4.2F/4.4). Mitigar mantendo a contagem quando possível e documentando.
- **Perder a identidade:** o rosto atual é o maior trunfo da Iara. Reconstruir a cabeça não pode trocar a expressão, os olhos nem os cílios (critério abaixo).
- **Esconder o trabalho:** o cabelo cobre 52% da silhueta; sem o gate da 4.5C, o corpo novo não aparece.
- **Peso de renderização:** a Iara já é ~40% mais pesada; cada fase mede com execuções intercaladas.
- **Alteração aditiva em `anatomia.js`:** exige rodar `testar-anatomia.js` (203 ok) e a regressão do Lenhador (0 px) a cada fase.

**Critérios de aprovação por fase**
- Opt-in e reversível: flag `false` devolve a fase anterior (0 px).
- Silhueta do que não mudou e peças fora da região: 0 px (exceto RNG documentado).
- Comparação visual antes/depois em 1x, 1,4x e ampliada; juízo visual **primeiro**, métricas só de apoio.
- Rosto: olhos, cílios, boca e flores mantêm identidade (comparação lado a lado).
- Nenhuma emenda visível em ombro, pescoço e cintura; sem manchas escuras nem realces em faixa.
- Cabelo, cauda, cristais, rocha e água sem regressão visual.
- Lenhador idêntico (regressão 0 px) e testes existentes verdes.

**Menor sequência capaz de igualar o nível do Lenhador:** 4.5B, 4.5C (com gate), 4.5D e 4.5E. Se o gate da 4.5C mostrar que o cabelo não pode abrir sem perder o estilo, a 4.5C e a 4.5D deixam de valer a pena em tamanho normal, e a sequência cai para **4.5B + 4.5E** (cabeça e pele), mantendo corpo e cauda como estão. Essa é a decisão que preciso que você tome.

Não iniciei nenhuma reconstrução nem animação. Aguardo a avaliação.
