# Fase 4.3 — Integração anatômica e artística do Lenhador

**Resultado em uma frase:** a auditoria encontrou o personagem coerente; só duas falhas reais de integração (uma relevante, uma cosmética), ambas de pintura na mão/braço livre, foram corrigidas num envelope independente. Todo o resto foi aprovado e ficou intocado. Não houve reconstrução de módulo.

## 1. Arquitetura encontrada e arquivos utilizados
A composição efetiva é `lenhadorPernas42F1(fase, {corpo: CORPOS_PERNAS42F.padrao})`, uma cadeia de **envelopes/cópias independentes**, nenhuma sobrescrita: `lenhador.js` (original) → `lenhador_cabeca.js` / `lenhador_tronco*.js` / `lenhador_bracos.js` / `lenhador_maos*.js` → `lenhador_composicao_f42e1/e2/e3.js` (ombro atrás da barba, pose, preensão, palma atrás do cabo) → `lenhador_pernas.js` (4.2F, cópia da 4.2E.3 com `Anatomia.Pelve/Perna`) → `lenhador_pernas_f42f1.js` (4.2F.1, só massas/pincelada do jeans, ou seja, o mesmo conjunto de 83 peças). `src/anatomia.js` fornece `Cabeca, Tronco, Braco, Mao, Pelve, Perna`. A 4.3 é `prototipo/lenhador_integrado_f43.js` (`lenhadorIntegrado43`), que chama a 4.2F.1 e aplica dois ajustes opt-in; `integracao:false` devolve exatamente a 4.2F.1.

## 2. Diagnóstico de geometria e anatomia
Auditoria com 12 imagens (`prototipo/auditoria_fase43_*.png`: normal, ampliado, cabeça/ombros, tronco, braços/mãos, mãos+machado, pelve/pernas/botas, silhueta, sem iluminação, com iluminação, módulos lado a lado, e o conjunto `auditoria_fase43_depois_*`).
- **Aprovado, intocado:** proporções cabeça/tronco/membros (estilizadas, coerentes com a direção artística); pescoço–ombros–tronco; deltoide–braço–antebraço; relação cintura–pelve–coxas; pernas e joelhos (4.2F); equilíbrio dos dois lados.
- **Observação (cosmética, sem ação):** o antebraço da frente parece mais fino que o de trás; é a perspectiva da pose aprovada (cotovelo atrás da barba, antebraço curto e escorçado), não um defeito de módulo.
- **Observação (cosmética, sem ação):** o cinto (±24,7) é mais largo que a camisa (-21,3…22): 2–3 unidades de cada lado, que é a espessura do cinto sobre o tecido — lê-se como cinto grosso, não como peça flutuando.
- **Limitação registrada, não corrigida:** pernas curtas e finas contra botas grandes. Vem do desenho original; resolver exige redesenhar as botas e a proporção da perna, um módulo inteiro (ver seção 13).

## 3. Diagnóstico de desenho e silhueta
Silhueta em uma cor (`..._08_silhueta.png`): lê-se bem em tamanho normal: gorro, ombros largos, braço com machado, perna e bota. Sem junções visíveis de módulo na silhueta (ombro–braço, punho–mão, pelve–coxa, calça–bota contínuos). Pontos menos orgânicos: botas em bloco (herdadas, fora do que a 4.3 deve reconstruir) e dedos da mão livre ainda um pouco "esboçados" (aprovados nas fases 4.2D/E).

## 4. Diagnóstico de pintura e materiais
Medido por módulo (`ferramentas/auditoria-cor-fase43.js`):
- **Pele coerente:** matiz 23–27°, saturação 0,57–0,64, luminância mediana 178–192 em rosto, braços, mãos e pescoço. A impressão de rosto mais vermelho é o rubor localizado, não diferença de tom da pele.
- **Direção da luz coerente:** todos os módulos mais claros à esquerda e em cima (esq−dir +0,08…+0,41, e 1,08 no cabo, um cilindro fino; cinto ≈ 0 por ser tubo horizontal). Sombras quentes na pele, frias no jeans, escuras no couro: consistentes por material.
- **Falha 1 (relevante):** costura tonal no punho da mão livre.
- **Falha 2 (cosmética):** mancha rosada no cotovelo do braço livre.
- Cinto/botas/machado têm contorno mais escuro e "pontilhado de desgaste" que a pele e a camisa; é a linguagem dos materiais couro e metal, não incoerência de iluminação. Mantido.

## 5. Diagnóstico de integração e composição
Aprovado: ombro e barba na ordem correta (barba coberta 0%); preensão do machado convincente (palma atrás do cabo, dedos e polegar à frente, ΔE do punho 6,1, igual ao das demais junções); a mão efetivamente segura o cabo; ordem de desenho coerente (calças → tronco → cinto → braços); camisa e calça vestem o corpo. Nada reaberto.

## 6. Matriz de problemas
| Região | Dimensão | Problema | Evidência | Gravidade | Causa provável | Correção | Risco |
|---|---|---|---|---|---|---|---|
| Punho/mão livre | Pintura/integração | Palma e dedos (254,200,120) bem mais claros e amarelados que o antebraço (250,147,91): ΔE 27 contra ~5 nas outras junções | `auditoria_fase43_05…`, zoom `comparacao_fase43_maolivre.png`, `auditoria-punhos-fase43.js` | **Relevante** | iluminação: a palma plana recebe luz direta, o antebraço estreitando-se no punho cai em sombra quente; cor-base igual nos dois | aproximar a cor-base das peças da mão livre do tom do antebraço (mistura 50% com `#e0804c`) | só a mão livre; mão do machado e rosto não usam essas peças |
| Cotovelo do braço livre | Pintura | Mancha rosada pequena | zoom `comparacao_fase43_cotovelo.png`; removendo só a massa do olécrano ela some | Cosmético | massa do olécrano (pico pequeno e forte), já corrigida no braço da frente na 4.2C/4.2E | olécrano ×0,3 | só o pele do braço livre |
| Antebraço da frente | Desenho | Parece mais fino | `auditoria_fase43_05…` | Cosmético | escorço da pose aprovada | nenhuma | — |
| Cinto | Desenho | Mais largo que a camisa | medição: 2–3 unid. por lado | Cosmético | espessura do cinto | nenhuma | — |
| Botas / proporção das pernas | Desenho/geometria | Botas em bloco; pernas curtas | `auditoria_fase43_07…`, silhueta | Relevante | desenho original | **não corrigido: exige reconstruir as botas** | alto |
| Cabeça, barba, pescoço, tronco, ombros, braços, mão do machado, machado, jeans | todas | — | — | **Aprovados, intocados** | — | — | — |

## 7. Correções executadas
Duas, ambas opt-in (`INTEGRACAO_F43`, sobrescrevível em `opc.ajustes`): C1 cor-base da palma, dedos e polegar da mão livre misturada 50% com `#e0804c`; C2 altura da massa do olécrano do braço livre ×0,3. Nenhuma geometria, ordem de peças, massa do jeans ou código do Pintor foi alterado.
- Punho livre (ΔE antebraço→mão, padrão/robusto/esguio): 26,9→12,1 / 27,8→14,5 / 27,9→12,8 (alvo ≤15; as demais junções: ~5–6; permanece uma aresta legítima do punho, mas sem degrau de tom).
- Mancha do cotovelo (pico de vermelhidão, 3 presets): 43→22, 28→24, 35→30. No padrão a mancha fica bem menos perceptível; nos outros presets a melhora é pequena (mantive para não achatar o volume).

## 8. Arquivos
**Criados:** `prototipo/lenhador_integrado_f43.js`, `prototipo/integracao43.html`, `ferramentas/auditoria-fase43.js`, `ferramentas/auditoria-cor-fase43.js`, `ferramentas/auditoria-punhos-fase43.js`, `ferramentas/comparar-fase43.js`, `ferramentas/regressao-fase43.js`, imagens `prototipo/auditoria_fase43_*.png` e `prototipo/comparacao_fase43_*.png`, este relatório. **Modificados:** nenhum.

## 9. Comparações visuais
`comparacao_fase43_geral.png` (original × 4.2F.1 × 4.3, ampliado e em 1,4x/1x), `_maolivre`, `_cotovelo`, `_bracos`, `_presets` (padrão/robusto/esguio). **Avaliação visual em tamanho normal:** a diferença entre 4.2F.1 e 4.3 é **quase imperceptível** em 1x e 1,4x (como esperado de ajustes pequenos num personagem que já estava coerente). Ela se vê a 2x ou mais: a mão livre deixa de parecer uma luva mais clara presa ao antebraço, e o ponto rosado some do cotovelo.

## 10. Testes e regressões
- `testar-anatomia.js`: 203 ok / 0 falhas; `testes.js --rapido`: 26 ok.
- `regressao-fase43.js`: **regressão ok**. Arquivos aprovados sem diff contra o HEAD; todos os protótipos anteriores 0 px (HEAD × atual); `integracao:false` = 4.2F.1 (0 px); silhueta total e peças idênticas nos 3 presets; **fora da mão livre e do cotovelo, cor média 0** (cabeça, tronco/ombros, braço da frente + mão + machado, machado) — o RNG não deslocou nada, porque nenhuma peça mudou de contagem; machado, cabeça, ordem ombro/barba, barba (0%), jeans e mão do machado inalterados. Mudança restrita à região esperada (cor média 7,0 só ali).

## 11. Desempenho
`comparar-fase43.js` modo `perf`, 9 execuções intercaladas (mínimo, ms; padrão/robusto/esguio): desempenho 142/149/148 → 154/155/154; padrão 328/361/318 → 343/333/329; alta 589/592/590 → 579/601/532. Dentro do ruído; 83 peças nas duas.

## 12. Limitações restantes
**Geometria:** sem mudança; botas e proporção das pernas (acima). **Desenho:** dedos da mão livre ainda esboçados. **Pintura:** o cotovelo dos presets robusto/esguio ainda tem uma leve vermelhidão; o realce de pele é pictórico e não foi tocado. **Integração:** nenhuma regressão encontrada.

## 13. Avaliação final e recomendação
Critérios da fase: leitura unificada, proporções coerentes, sem junções artificiais evidentes (a única era o tom do punho livre, corrigido), silhueta orgânica, luz e materiais coerentes, jeans 4.2F.1 preservado, preensão e composição ombro/barba preservadas, sem regressões. **Atende, com a ressalva das botas.**
Próxima etapa sugerida (não iniciada): **reconstruir as botas e reproporcionar o conjunto pernas+botas** (única região que ainda parece "peça" e não desenho), antes de reaplicar a mesma disciplina de auditoria à Iara. A Fase 4.4, a Iara e animações não foram iniciadas. Aguardo a avaliação.
