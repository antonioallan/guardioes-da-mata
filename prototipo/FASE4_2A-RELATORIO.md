# Fase 4.2A — Cabeça anatômica orgânica

Sem torso, Iara, animação ou fase 4.2B. `prototipo/lenhador.js` não foi alterado; o protótipo novo é `prototipo/lenhador_cabeca.js` (`lenhadorCabeca(fase, {forma, expressaoMarcos, nu})`).

## Implementação
- **`Anatomia.Cabeca` (`src/anatomia.js`)**: um único contorno Hermite por marcos (topo, coroa, frontal, têmpora, frontotemporal, zigoma, malar, ângulo da mandíbula [junta], corpo da mandíbula, queixo lateral, mento). Parâmetros de forma (`cranio, zigoma, mandibula, queixo, testa`) e giro. Gera também os **marcos das feições** (olhos, sobrancelhas int/pico/ext, nariz radix/ponta/base, boca/comissuras) e **25 massas/planos**: planos e eminências da testa, arcada (cristas), glabela, órbitas côncavas, zigoma (crista), fossa da bochecha (côncava), maxila, corpo da mandíbula e masseter, queixo, sulco mentolabial, ponte/ponta/asas do nariz e planos laterais do nariz. A expressão é um deslocamento de marcos (`expressaoMarcos`).
- **`P.Rosto` aceita `marcos` + `anatomico`** (`src/pintor_partes.js`): posiciona olhos (por olho), pálpebras, sobrancelhas, nariz, narinas e boca a partir dos marcos; com `anatomico` não cria o relevo genérico (elipses de arcada/maçã/órbita/nariz/sulcos), que passa a vir das massas da cabeça; `palpebra`/`palpebraInt` permitem controlar a cobertura. Sem `marcos` o resultado é idêntico ao anterior.
- **Pipeline**: nenhuma mudança em `pintor.js` nesta fase; as massas entram pelo `massas` da fase 4.1 (altura → normais → iluminação/pincel). `tintaFixa: 0` remove as manchas decorativas de cor; o volume vem só da geometria.
- Cabelo, barba, chapéu, olhos e demais peças são os originais; a orelha é ancorada ao marco da têmpora.

## Validação (Lenhador original × cabeça anatômica)
- **Regressão:** o Lenhador original renderizado com o `Rosto` modificado é pixel-idêntico ao anterior (0 diferenças).
- **Testes:** `testar-anatomia.js` 44 ok/0 falhas (marcos, zigoma > mandíbula > queixo, ângulo da mandíbula como junta, olhos/nariz/boca contidos, massas côncavas/convexas/planos, parâmetros de forma, expressão por marcos); `testes.js --rapido` 26 ok.
- **Silhueta:** deixa de ser um oval; calota larga, têmpora, zigoma, malar, ângulo da mandíbula e queixo quadrado com 20 vértices e 8 inflexões. **Mandíbula:** visível na cabeça nua (corpo + ângulo), parcialmente coberta pela barba no personagem completo. **Zigoma/órbitas/nariz:** arcada e órbitas côncavas encaixam os olhos; ponte, ponta, asas e planos laterais; transição da bochecha.
- **Variações:** mandíbula/queixo/crânio e zigoma/rosto fino mudam a silhueta de verdade (`prototipo/cabeca_variantes_fase4_2a.png`); sobrancelhas levantadas por deslocamento de marcos.
- **Legibilidade em tamanho normal e compatibilidade:** identidade preservada (mesmo chapéu, barba, olhos, expressão); a barba continua ajustando.
- **Desempenho (ms/imagem):** desempenho 106→114, padrão 208→208, alta 347→357 (≤ +8%).

Imagens: `comparacao_fase4_2a.png`, `cabeca_zoom_fase4_2a.png`, `cabeca_variantes_fase4_2a.png`.

## Limitações
- Pele mais clara/amarelada que a original (sem as manchas fixas de cor); ajuste fino de tom e de calor fica para o material.
- Pequenas manchas frias (sob o nariz, mandíbula esquerda) vêm da concavidade das massas somada ao sombreamento de cavidade da pele; precisam de massas mais suaves ou de ajuste do `GEO`.
- Zigoma muito acentuado (parâmetro 1,06+) cria uma ponta na silhueta; os marcos adjacentes deveriam se adaptar.
- Vista de frente com giro pequeno; 3/4 completo exige oclusão do lado distante. A boca está invisível neste personagem (barba), então só foi validada por teste geométrico.
- Barba e cabelo ainda não derivam dos marcos da mandíbula.
