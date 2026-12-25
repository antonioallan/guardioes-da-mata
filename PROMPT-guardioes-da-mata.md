# Guardiões da Mata: tower defense em HTML

Implemente este jogo completo, do início ao fim, nesta pasta. Trabalhe com autonomia: não faça perguntas; em caso de dúvida, escolha a opção mais simples que respeite este documento e registre a decisão em `PROGRESSO.md`. Só termine quando todos os critérios da seção 12 estiverem atendidos. Nada de "TODO", fase vazia ou botão sem função.

## 1. Visão

Tower defense 2D cartunesco, com mecânicas do gênero popularizado por Kingdom Rush: caminho fixo, pontos de construção marcados, tropas que bloqueiam, herói, magias e estrelas. Nomes, arte, mapas, interface e sons devem ser 100% originais.

**História:** a Cuca enfeitiçou criaturas e juntou caçadores e máquinas para tomar a mata. O jogador comanda as lendas do folclore brasileiro que a defendem.

**Tom:** bem-humorado e para todas as idades. Ninguém morre: inimigos derrotados largam o equipamento e fogem assustados; máquinas pifam soltando fumaça e peças. Sem sangue. Todo texto em português do Brasil.

## 2. Técnica

- HTML, CSS e JavaScript puros, Canvas 2D. Sem bibliotecas, CDN, imagens, fontes ou áudios externos.
- Código em `src/`, em arquivos pequenos por responsabilidade. `build.js` (Node, sem dependências) junta tudo em `dist/index.html`, um único arquivo que abre com duplo clique (`file://`) e offline.
- Separe **simulação** (sem DOM nem Canvas, roda no Node), **renderização** e **interface**.
- Simulação em passo fixo de 1/60 s. A velocidade 2x executa mais passos por quadro, nunca passos maiores.
- Todos os números de balanceamento ficam em `src/dados.js`.
- Salvamento em `localStorage`, com versão e `try/catch`; se falhar, o jogo continua funcionando em memória.

## 3. Tela: PC e celular

O mundo lógico tem 1280x720. A simulação sempre usa essas coordenadas.

- **Paisagem:** mapa inteiro visível, controles nas bordas.
- **Retrato:** transponha o mapa **só na renderização e na entrada**, (x, y) → (y, x), formando 720x1280, para o caminho aproveitar a tela em pé. Personagens, torres e textos continuam desenhados na vertical normal, nunca deitados. Painel de torres, herói e magias embaixo.
- Girar o aparelho no meio da partida reorganiza tudo sem perder o estado.
- Mouse e toque via Pointer Events. Alvos de toque com no mínimo 44 px CSS. Nada pode depender de hover.
- Respeite `devicePixelRatio` (máximo 2) e `safe-area-inset`. Bloqueie zoom e rolagem acidentais durante a partida.
- Atalhos no PC: espaço pausa, 1 e 2 magias, H herói, N próxima onda, Esc cancela.

## 4. Partida

- 20 vidas. Inimigo que chega ao fim tira vidas; com 0, derrota.
- Tocar num ponto vazio abre menu radial com as 4 torres, preço e alcance. O primeiro toque mostra a prévia; o segundo confirma.
- Tocar numa torre abre: melhorar, vender (60% do total gasto) e, na Caipora, mover o ponto de reunião.
- O menu nunca pode sair da tela, nem nos pontos próximos às bordas.
- A primeira onda começa quando o jogador mandar. Entre as ondas há contagem de 20 s; chamar antes dá 1 moeda por segundo restante.
- Antes de cada onda, um ícone na entrada mostra os tipos e as quantidades de inimigos.
- As torres miram o inimigo mais avançado no caminho dentro do alcance.
- Estrelas: 18 a 20 vidas = 3; 10 a 17 = 2; 1 a 9 = 1.
- Pausa, 1x/2x, reiniciar e sair. Pausa automática ao perder o foco da aba.

**Bloqueio:** um inimigo terrestre para ao encontrar um bloqueador livre, e os dois lutam. Cada bloqueador segura 1 inimigo. Aéreos ignoram bloqueio. Chefes só são bloqueados pelo herói e pelo Lobisomem aliado.

**Dano:** físico é reduzido por armadura, mágico por resistência. Fogo do Boitatá conta como físico.

## 5. Torres

Valores por nível 1 / 2 / 3.

| Torre | Custo | Dano | Intervalo | Alcance | Papel |
|---|---|---|---|---|---|
| Saci | 70 / 110 / 160 | 8 / 14 / 22 físico | 0,7 s | 150 / 165 / 180 | Estilingue, alvo único, acerta aéreos |
| Iara | 100 / 160 / 240 | 20 / 38 / 64 mágico | 1,5 s | 140 / 155 / 170 | Ignora armadura, acerta aéreos |
| Boitatá | 125 / 200 / 300 | 24 / 44 / 75 físico, raio 55 | 2,6 s | 160 / 175 / 190 | Área, não acerta aéreos |
| Caipora | 70 / 110 / 160 | 4 / 7 / 11 por s, por animal | corpo a corpo | reunião até 120 | 3 queixadas com 50 / 90 / 150 de vida, retorno em 10 s |

No nível 4, o jogador escolhe uma especialização:

| Torre | Opção A | Opção B |
|---|---|---|
| Saci (250) | **Redemoinho:** dano 30; a cada 8 s empurra até 4 inimigos 90 px para trás | **Trapaceiro:** dano 34; 20% de chance por acerto de roubar 2 moedas |
| Iara (320) | **Canto:** dano 80; a cada 9 s paralisa até 4 inimigos por 2,5 s | **Correnteza:** dano 75, salta para mais 3 alvos perdendo 25% por salto |
| Boitatá (380) | **Queimada:** dano 95 e fogo no chão por 4 s, 20 por s | **Olho de Fogo:** alvo único, 260 de dano a cada 3 s, +50% em chefes |
| Caipora (250) | **Manada:** 5 queixadas, 170 de vida, 12 por s | **Onça:** 2 onças, 420 de vida, 32 por s |

Empurrão e paralisia têm metade do efeito em chefes. Cada nível e especialização muda visivelmente o desenho da torre.

## 6. Herói e magias

**Curupira** (cabelo de fogo, pés virados para trás): 350 de vida, 22 de dano por s, 110 px/s. Toque nele e depois no destino; ele anda por qualquer lugar do mapa e bloqueia 1 inimigo. Regenera fora de combate e volta 15 s depois de cair. Ganha experiência na partida, até o nível 5 (+15% de vida e dano por nível). Habilidade automática a cada 12 s: assobio que atordoa inimigos próximos por 1,5 s.

| Magia | Recarga | Efeito |
|---|---|---|
| Pegadas Trocadas | 45 s | Inimigos num raio de 110 andam para trás por 4 s (chefes: 1,5 s) |
| Mula sem Cabeça | 60 s | Corre pelo caminho do fim para o início, com 120 de dano em cada inimigo terrestre |

**Aliados libertados** (cada um uma vez por fase, a partir da fase seguinte à do chefe):

- **Mapinguari:** rugido que atordoa todos os inimigos por 4 s.
- **Minhocão:** surge no ponto escolhido e causa 400 de dano num raio de 100.
- **Lobisomem:** luta no ponto escolhido por 15 s, com 800 de vida e 60 de dano por s.

## 7. Inimigos

| Inimigo | Vida | Vel. px/s | Armadura | Res. mágica | Moedas | Vidas | Dano/s | Especial |
|---|---|---|---|---|---|---|---|---|
| Caçador | 60 | 45 | 0 | 0 | 6 | 1 | 4 | |
| Motoqueiro | 45 | 90 | 0 | 0 | 7 | 1 | 3 | |
| Lenhador | 160 | 38 | 50% | 0 | 14 | 1 | 9 | |
| Drone | 70 | 60 | 0 | 20% | 10 | 1 | 0 | Aéreo |
| Mecânico | 110 | 42 | 0 | 40% | 15 | 1 | 4 | Cura 12/s de um aliado num raio de 90 |
| Trator | 600 | 25 | 30% | 0 | 40 | 3 | 25 | |

**Chefes** (chegar ao fim é derrota; entram na última onda, com barra de vida grande e apresentação curta que pode ser pulada):

| Chefe | Vida | Vel. | Habilidades |
|---|---|---|---|
| Mapinguari | 2200 | 22 | Rugido que silencia por 3 s as torres próximas |
| Minhocão | 3500 | 24 | Mergulha e reaparece 150 px à frente; intocável por 2 s |
| Lobisomem | 4500 | 30 | Com menos de 50% de vida, corre 40% mais rápido e se cura aos poucos |
| Cuca | 8000 | 20 | 3 etapas: transforma uma torre em sapo por 5 s (tocar várias vezes desfaz antes), invoca inimigos, cria cópias falsas com pouca vida |

Os três primeiros são libertados do feitiço ao perder, com uma cena curta de agradecimento.

## 8. Fases

Seleção num mapa ilustrado do Brasil, em caminho linear.

| # | Fase | Ondas | Moedas | Novidade | Traçado |
|---|---|---|---|---|---|
| 1 | Amazônia: Beira do Igarapé | 8 | 240 | Caçador, Motoqueiro; tutorial | Um caminho em S, 7 pontos |
| 2 | Amazônia: Clareira Antiga | 10 | 260 | Lenhador; **Mapinguari** | Um caminho longo, 9 pontos |
| 3 | Pantanal: Campo Alagado | 10 | 280 | Drone | Duas entradas que se juntam, 9 pontos |
| 4 | Pantanal: Baía do Minhocão | 12 | 300 | Mecânico; **Minhocão** | Um caminho com laço, 10 pontos |
| 5 | Sertão: Estrada de Mandacaru | 12 | 320 | Trator | Duas entradas, uma saída, 10 pontos |
| 6 | Sertão: Noite de Lua Cheia | 14 | 340 | **Lobisomem**; cenário noturno | Caminho que bifurca e reencontra, 11 pontos |
| 7 | Serra: Neblina | 14 | 360 | Todos misturados | Duas entradas e duas saídas, 12 pontos |
| 8 | Serra: Toca da Cuca | 15 | 400 | **Cuca** | Espiral com duas entradas, 12 pontos |

Monte cada onda manualmente em `dados.js`, com composição e ritmo variados: ondas de velocidade, de blindados, aéreas e mistas. Cada fase deve exigir uma combinação diferente de torres. Os pontos não podem ficar sobre o caminho e precisam alcançá-lo.

Cada região tem paleta, vegetação e pequenos elementos animados próprios: vitórias-régias e araras; tuiuiús e água; mandacarus e poeira; araucárias e neblina.

## 9. Progressão

- As estrelas (24 no total) compram melhorias permanentes em 6 linhas: Saci, Iara, Boitatá, Caipora, Curupira e Magias. Cada linha tem 3 níveis, com custo 1, 2 e 3 e efeitos modestos (+8% a +15%). Redistribuição gratuita a qualquer momento.
- Dificuldade por fase: Fácil, Normal, Difícil (vida dos inimigos x0,8 / x1 / x1,25).
- **Almanaque** com torres, inimigos e chefes já vistos, trazendo 2 frases sobre a lenda real. Use só fatos conhecidos do folclore.
- Opções: volume de música e efeitos, tremor de tela, apagar progresso (com confirmação).

## 10. Arte e som

- Tudo desenhado por código: contorno grosso escuro, formas arredondadas, cores vivas, cabeças grandes, sombra no chão.
- Cada personagem precisa ser reconhecível pela silhueta em tamanho de celular. Animações: andar, atacar, atordoado, fugir.
- Saci: menino esperto de gorro vermelho, uma perna só, sobre um redemoinho; retrate com respeito, como herói, sem caricatura racial. Cuca: bruxa-réptil de desenho próprio, sem copiar versões de TV ou livros.
- Guarde os elementos estáticos do cenário em canvas fora da tela, para manter o desempenho.
- Retorno visual: projéteis, partículas, números de moedas, clarão ao acertar, tremor leve nos impactos grandes.
- Web Audio: efeitos sintetizados para cada ação e música simples em loop, uma variação por região, com percussão e melodia de inspiração brasileira original. O áudio só começa após o primeiro toque.

## 11. Ordem de trabalho

1. Estrutura, build, simulação e fase 1 jogável com formas simples.
2. Todas as torres, inimigos, herói, magias e chefes.
3. As 8 fases, progressão, salvamento e telas.
4. Arte final, animações, som e tutorial.
5. Balanceamento, testes e correções.

Atualize `PROGRESSO.md` ao fim de cada etapa (feito, falta, decisões), em poucas linhas. Se o arquivo já existir, continue de onde ele parou. Economize contexto: não reimprima arquivos inteiros nem escreva resumos longos entre as etapas.

## 12. Pronto quando

**Testes automáticos em Node (`node testes.js`):**

- Regras de dano, bloqueio, venda, estrelas, salvamento e recarga.
- Dados das 8 fases válidos: caminhos contínuos, pontos fora do caminho e com alcance até ele.
- Robô que joga as 8 fases com estratégias simples, usando só as melhorias que as estrelas anteriores permitiriam:
  - uma estratégia mista razoável vence todas no Normal;
  - não construir nada perde em todas;
  - usar só um tipo de torre não consegue 3 estrelas da fase 3 em diante.
- Ajuste os números deste documento quando o robô mostrar desequilíbrio e registre as mudanças.

**Verificação no navegador** (Playwright ou equivalente; instale como ferramenta de desenvolvimento se for possível, sem incluir no jogo):

- Abra `dist/index.html` em 1920x1080, 844x390 e 390x844. Olhe de verdade as capturas do menu, mapa, partida, menu de torre, chefe e vitória. Corrija textos cortados, sobreposições e personagens irreconhecíveis.
- Jogue a fase 1 por toque simulado: construir, melhorar, vender, usar magia, vencer, recarregar a página e confirmar o progresso salvo.
- Gire a tela no meio da partida.
- Nenhum erro no console. Meta de 60 quadros por segundo com 60 inimigos na tela; nunca abaixo de 30.

Se o navegador automatizado não estiver disponível, diga isso claramente e liste o que ficou sem verificar.

**Ao terminar**, responda em poucas linhas: como abrir, o que foi testado e o que mudou em relação a este documento.
