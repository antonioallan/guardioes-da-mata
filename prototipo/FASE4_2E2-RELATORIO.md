# Fase 4.2E.2 — Polegar para cima e dedo mínimo alinhado à palma

Pedido: a mão que ergue o machado é a mão direita do personagem; o polegar estava embaixo; colocar o polegar para cima e ajustar o dedo mínimo com o resto da palma.

## Causa
A mão da frente era construída com `lado = +1`, que põe o lado do polegar (v>0) **para baixo** na pose usada (eixo da mão para a direita): o indicador ficava embaixo, perto do polegar, e o mínimo em cima, solto no topo da palma. Para uma mão direita segurando um cabo vertical, o polegar fica no lado de cima e o mínimo embaixo.

## Correção (isolada em `prototipo/lenhador_composicao_f42e2.js`, base da 4.2E.1 preservada)
- A mão da frente passa a `lado = -1` (espelha a construção): polegar para cima, indicador no topo e **mínimo embaixo**, junto da borda inferior da palma; o resto das regras (ordem de desenho: palma → dedos distais atrás → cabo → dedos proximais → polegar) não mudou.
- Parâmetros locais (todos já existentes em `Anatomia.Mao`; `src/` sem alteração): `comprimentoPalma 0,74` (nós na borda do cabo e sem vazio entre polegar e cabo), `espacamentoDedos 1,05`, `anguloDedos [0,04; 0; −0,02; −0,04]`, `curvaturaDedos [0,7; 0,85; 1,0; 1,25]` (mínimo mais fechado), polegar `comprimento 0,95`, `anguloPolegar 0,6`, `curvaturaPolegar 0,7` (o polegar atravessa o cabo por cima). Punho em (23,2, −53), coincidindo com o fim do antebraço; mão livre, cabeça, ombro, machado e demais protótipos inalterados.

## Verificação
- `testar-anatomia.js`: **187 ok / 0 falhas** (+5: polegar acima do centro da palma e de todos os dedos, indicador no topo e mínimo na base, mínimo alinhado à palma, dedos cruzando o cabo e polegar sobre o cabo, contornos sem auto-interseção, 4.2E.1 preservada com o polegar embaixo). `testes.js --rapido`: 26 ok.
- `regressao-fase42e2.js` (HEAD × atual + composição): protótipos anteriores 0 pixels; 4.2E.1 igual a ela mesma; ombro atrás da barba (barba coberta 0,10%), cabeça preservada, ordem de desenho, machado inalterado, falhas de silhueta (pescoço–tronco, ombro–braço, antebraço–punho–palma, mão livre): 0.
- Desempenho (mínimo de 9 execuções intercaladas): 4.2E 169/341/644 × 4.2E.2 160/336/615 ms (desempenho/padrão/alta) ≈ igual; 83 peças.
- Imagens: `comparacao_fase42e2_{geral,mao,punho}.png`; página `prototipo/composicao2.html`.

## Avaliação
Geometria: contornos válidos, punho contínuo, oposição do polegar sobre o cabo. Desenho: em tamanho normal, o polegar aparece por cima do cabo e os quatro dedos descem pelo lado direito do cabo com o mínimo na base, alinhado à palma. Limitações: os dedos continuam em escorço bidimensional (uma pilha curva na lateral do cabo); o cabo aparece abaixo da mão (a mão agarra um pouco acima da ponta). Não iniciei outra fase.
