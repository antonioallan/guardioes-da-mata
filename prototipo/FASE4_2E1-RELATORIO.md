# Fase 4.2E.1 — Composição do ombro e preensão do machado

Escopo: (A) ombro do lado do machado sobrepondo a barba; (B) preensão da mão do machado. Sem reconstruir nada: `src/anatomia.js`, `src/pintor.js` e `src/pintor_partes.js` **sem nenhuma mudança** (`git diff -- src/` vazio). Tudo é isolado e opt-in em `prototipo/lenhador_composicao_f42e1.js` (base: `lenhador_maos_f42e.js`, preservado como todos os protótipos e páginas anteriores). `opc.poseF: 'anterior'` reproduz a 4.2E.

## 1. Diagnóstico e causa técnica
**Ombro × barba.** Imagem de camadas (`comparacao_fase42e1_camadas.png`) com as peças coloridas e a ordem de desenho: no 4.2E a peça fundida *trapézio + deltoide + manga* do braço da frente tinha índice **65**; a barba, **59–60**. O bloco "braço da frente" era empilhado depois da cabeça (junto da mão, que vem depois do cabo), enquanto o braço de trás já ficava antes da cabeça. Não é geometria nem fusão de máscaras: as peças fundidas (manga + contorno do ombro; `F.fundir`) estão corretas entre si e a anatomia do ombro não tem erro de contorno; é **ordem de profundidade**. Pescoço (12), tronco (11) e cabeça (35) já estavam atrás.
**Mão do machado.** Medido na 4.2E: o antebraço terminava a ~9 unidades do punho da palma e **entrava pelo topo da palma** (antebraço descendo à esquerda e eixo da mão apontando para a direita: ≈135° de desvio, uma torção impossível); o punho da mão (borda proximal da palma) não coincidia com o fim do braço, o que dava a leitura de "mão encaixada"/fechada com cabo sobreposto. Não era (só) comprimento de dedos.

## 2. Correções
- **Ombro:** o bloco do braço da frente (cabo curto, pele, manga + deltoide + trapézio fundidos, punho da manga) passa a ser desenhado **antes** da cabeça; a mão e o cabo continuam depois. Ordem agora: tronco 11 → pescoço 12 → braço/ombro 15–17 → cabeça 39 → barba 63–64 → cabo/mão. A anatomia do ombro (contorno, massas, fusão com o braço) não foi tocada, e a cabeça, a barba, o braço de trás e o machado também não. Medida objetiva: pixels da barba cobertos por outra peça — 4.2E **15,17%** → 4.2E.1 **0,10%**.
- **Mão:** nova pose do braço da frente (opt-in, `POSE_F42E1`): cotovelo recolhido à frente do tronco (18, −58), antebraço chegando ao **lado proximal da palma** e o **punho da mão = fim do antebraço** (origem da mão calculada a partir do punho; antebraço entra 1,8 sob a palma); eixo da mão com desvio de **≈30°** (antes ≈135°). Palma 22% mais curta que a original (para os nós ficarem na borda esquerda do cabo), dedos com curvaturas [0,7; 0,85; 1,0; 1,25], polegar 0,95 com ângulo +0,2. Estrutura de camadas da 4.2E (dedos distais atrás do cabo, proximais e polegar à frente) mantida; o cabo e o machado inalterados (verificado por teste). A pose do braço da frente é a única mudança de pose, **documentada**: o cotovelo deixa de apontar para fora.

## 3. Comparação visual (julgar na composição inteira)
`comparacao_fase42e1_geral.png` (completo + tamanho normal), `_ombro.png`, `_mao.png`, `_punho.png`, `_camadas.png`. Em tamanho normal: a barba aparece inteira, sem o ombro por cima; o personagem lê como segurando o machado à frente do corpo, com antebraço contínuo até a mão e polegar sobre os dedos. Em ampliação: palma, dedos, polegar e passagem do cabo se identificam; o antebraço entra na palma sem degrau.

## 4. Testes
- `testar-anatomia.js` **182 ok / 0 falhas** (+6: punho = fim do antebraço, desvio <55°, proporção antebraço/braço, nós/dedos/palma × cabo, polegar em oposição, trajetórias, antebraço sem laços). `testes.js --rapido` **26 ok**.
- `regressao-fase42e1.js` (HEAD × atual + checagens de composição): original, cabeça, tronco 4.2B/4.2B.1, braços 4.2C, mãos 4.2D/4.2E (padrão/robusto): **0 pixels**; ordem ombro atrás da barba, cabeça preservada (contorno e massas idênticos), falhas de silhueta pescoço–tronco / ombro–braço / antebraço–punho–palma / mão livre: **0**; ordem de desenho das duas mãos: 0 falhas; machado inalterado (guias, cor, volume, metal): 0; **barba coberta ≤ 3%** (0,10%). Regiões não editadas (mão livre, pernas, cabeça, machado) × 4.2E: silhueta idêntica (≤0,02%) e cor média dentro de 0,9–5 (de 255): o gerador de pinceladas é sequencial e muda a textura fina quando a ordem das peças muda (sem mudança de forma).

## 5. Desempenho
Mínimo de 9 execuções intercaladas, 2 séries: desempenho 4.2E 146–148 × 4.2E.1 141–150; padrão 335–348 × 334–350; alta 523–619 × 524–606 ms ⇒ **igual (−2% a +1%)**; 83 peças nas duas.

## 6. Avaliação separada
- **Geometria e anatomia: boa.** Ombro e deltoide intactos; punho coincide com o fim do antebraço; antebraço sem laços; oposição do polegar medida.
- **Desenho e silhueta: boa, com ressalvas.** A silhueta do ombro está natural (sem recorte); a leitura da pegada funciona em tamanho normal; o antebraço fica curto (razão 0,6–0,7 do braço) por estar em escorço, e o cotovelo recolhido sobre o tronco muda a silhueta do braço da frente em relação ao original.
- **Pintura e materiais: sem mudança** além da ordem; a mancha cinza do cotovelo (4.2E) não reaparece.
- **Composição e profundidade: corrigida.** Barba na frente do ombro; dedos distais atrás do cabo, proximais e polegar à frente.

## 7. Limitações
(a) os quatro dedos ainda formam uma pilha sobre o cabo em tamanho normal (pequenas diferenças de curvatura, não uma "mão aberta"); (b) a pose do braço da frente mudou (cotovelo recolhido): é a única forma, com o machado fixo, de o antebraço chegar ao punho sem torção; se o cotovelo para fora for preferido, é preciso reposicionar a pegada ou aceitar a torção; (c) a textura fina (pinceladas) das regiões não editadas varia levemente por causa da ordem; (d) medição de desempenho com ruído da máquina.

Demonstração: `prototipo/composicao.html`. Não iniciei a 4.2F.
