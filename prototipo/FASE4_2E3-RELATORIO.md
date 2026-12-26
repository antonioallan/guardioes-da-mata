# Fase 4.2E.3 — Palma atrás do cabo, dedos e polegar à frente

Pedido: na mão direita que segura o machado, a palma aparecia ao lado/sobre o cabo; o correto é a palma ficar **atrás** do cabo (não se vê a palma), vendo-se só os dedos (e o polegar) envolvendo o cabo pela frente.

## Causa
A ordem de desenho já era palma → cabo → dedos/polegar, mas a palma ficava inteira à esquerda do cabo (o cabo só tocava a sua borda), então nada a escondia: parecia uma mão ao lado do cabo, não atrás dele.

## Correção (isolada em `prototipo/lenhador_composicao_f42e3.js`; 4.2E.2 preservada, `src/` sem alteração)
- O punho/mão da frente foi deslocado **3,5 para a direita** (`POSE_F42E3.punho` 23,2 → 26,7; a junta final do antebraço acompanha, pois o punho continua coincidindo com o fim do antebraço). O cabo passa a atravessar a palma: ~65% da palma fica coberta por ele.
- Resultado visível: só uma nesga da palma aparece à esquerda do cabo; os quatro dedos e o polegar passam por cima do cabo. Mão livre, cabeça, ombro, barba, tronco e machado não mudaram.

## Verificação
- `testar-anatomia.js`: 187 ok / 0 falhas; `testes.js --rapido`: 26 ok.
- `ferramentas/regressao-fase42e3.js` (E.2 × E.3 + composição): protótipos anteriores 0 pixels; barba coberta 0,10%; ombro atrás da barba, cabeça, ordem de desenho, machado, silhuetas (pescoço, ombro–braço, antebraço–punho–palma, mão livre) com 0 falhas; novos: ordem palma < cabo < dedos/polegar e palma coberta pelo cabo (65,3%, faixa aceita 12–70%).
- Imagens: `comparacao_fase42e3_{geral,mao,punho}.png`; página `prototipo/composicao3.html`.

## Limitações
- Os dedos continuam em escorço 2D (pilha curva na lateral do cabo); o cabo aparece um pouco abaixo da mão. Não iniciei outra fase.
