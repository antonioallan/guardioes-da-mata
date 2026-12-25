# Fase 4.2C — Reconstrução anatômica dos braços

Escopo respeitado: só braço superior, deltoide/integração com o ombro, bíceps, tríceps, cotovelo, braquiorradial, flexores/extensores, antebraço→punho e a conexão com as mãos existentes (mãos, pernas, Iara, animação, 3/4, materiais globais, fase 4.3: intocados). Preservados sem alteração: `lenhador.js`, `lenhador_cabeca.js`, `lenhador_tronco.js`, `lenhador_tronco_f42b.js`, `cabeca.html`, `tronco.html`, `tronco2.html`.

## Arquitetura
- **Criados:** `prototipo/lenhador_bracos.js` (`lenhadorBracos`, `CORPOS_BRACOS`), `prototipo/bracos.html`, `ferramentas/comparar-fase42c.js`, `ferramentas/regressao-fase42c.js`, imagens `prototipo/comparacao_fase4_2c_{geral,semcab,presets,bracos,cotovelo}.png`, este relatório.
- **Modificados:** `src/anatomia.js` (+`Anatomia.Braco`; `Varredura.contorno` desfaz laços do lado interno de curvas), `ferramentas/testar-anatomia.js` (+39 testes), `index.html` (link). `src/pintor.js`, `pintor_partes.js`: **sem mudança nesta fase** (diff vazio).
- **`Anatomia.Braco({sg, J:[ombro,cotovelo,punho], R, par, cfg:{ant,post,radial,mangaFim,folga}})`** reutiliza `Varredura`, `parte`, `F.fundir` e o `ombro` de `Tronco` (4.2B.1). Retorna marcos, formas, massas e uma zona anatômica para pinceladas. Mesma lógica para os dois braços; cada um recebe suas juntas, raio do ombro e lados anterior/posterior/radial.
- **Marcos (19), todos pontos (u, v) do eixo que orientam a geometria:** centro do ombro, inserção do deltoide, anterior/posterior do braço, centros do bíceps e do tríceps, distal do braço, epicôndilos lateral/medial, olécrano, centro da articulação, transição, origem do braquiorradial, flexores/extensores proximais e distais, maior volume do antebraço, centro do punho. Larguras assimétricas e abaulados nomeados nascem das mesmas coordenadas; as 9 massas/planos (bíceps, tríceps, olécrano, epicôndilo, braquiorradial em crista que afina até o punho, flexores, extensores, plano separador) são ancoradas nelas.

## Geometria
- **Braço superior:** deltoide = o ombro da 4.2B.1 (mesmo `Tronco.ombro`, fundido à manga com `F.fundir`, sem segundo ombro). Pele do ombro ao punho numa única varredura assimétrica: bíceps do lado anterior (central, reduz até o cotovelo), tríceps do lado posterior; manga arregaçada acompanha o mesmo eixo com folga, deltoide por cima e punho dobrado.
- **Cotovelo:** não é junção de peças. A pele é UMA silhueta (uma varredura com estreitamento em junta 0,9, olécrano e epicôndilos como abaulados/massas largas e baixas). Duas componentes fundidas geravam vinco escuro com manchas no cotovelo (testado e descartado). O lado interno de curvas fechadas desfaz laços (vinco).
- **Antebraço:** perfil com máximo interno (maior volume ≈ u 1,4), braquiorradial em crista lateral que afina até o punho, flexores e extensores como massas proximais e plano que os separa; punho = seção mais estreita; estilóide discreto.
- **Integração:** ombro↔braço pela mesma silhueta do ombro e `regiao`; antebraço↔punho↔mão: a pele termina sob a palma (mão original desenhada depois), `regiao` e material `pele` iguais ⇒ borda "transição" sem linha dura; sem buracos.
- **Parâmetros corporais:** os de 4.2B continuam; novos, todos limitados: `volumeBraco` 0,5–1,6, `volumeBiceps` 0,4–1,7, `volumeTriceps` 0,4–1,7, `volumeAntebraco` 0,5–1,6, `larguraPunho` 0,8–1,3, `proporcaoBraco` 0,42–0,58 (posição do cotovelo). Presets `CORPOS_BRACOS`: padrão, robusto (braço 1,3, bíceps/tríceps 1,2, antebraço 1,2, punho 1,1) e esguio (0,78/0,7/0,7/0,8/0,9) combinados com os presets de tronco.

## Desenho e silhueta (avaliação)
- Diferenças vs original: tubo de largura quase constante com manga até o punho → ombro, manga arregaçada com volume, cotovelo estreito com olécrano, antebraço com bojo radial e afinamento até o punho, mão ligada ao punho estreito. Em tamanho normal lê-se ombro / braço / cotovelo / antebraço / punho no braço de trás; o da frente lê melhor em qualidade alta.
- Presets: robusto tem bíceps/antebraço claramente maiores e silhueta em V com o tronco; esguio, membros finos sem perder o bojo do antebraço.
- **Decisão de desenho que muda o personagem:** manga arregaçada (antes: manga longa até o punho) para que a anatomia do antebraço exista visualmente; `mangaFim: 2` volta à manga longa.
- Ainda em tamanho normal: o braço da frente fica em grande parte atrás do cabo do machado e da barba (só aparece um pedaço do cotovelo/antebraço); a manga da frente lê como bloco volumoso; o antebraço do braço de trás tem bojo um pouco "balão" no lado radial.

## Pintura
Pele com `geoSuave` (sem cavidades azuladas), pinceladas curtas com zonas por compartimento muscular (braço anterior/posterior, cotovelo, antebraço proximal/distal) e manga com as opções da 4.2B.1. Sem linhas pretas entre músculos. Problemas: uma pequena mancha cinza-acastanhada sob a barra da manga no braço da frente (sombra de contato da manga sobre a pele); rubor pontual no cotovelo.
**Linha azul-escura delto-peitoral:** investigada. Era o aro de arredondamento (rim) da borda da peça sobreposta; testes mostram que ela aparece quando a altura da borda da peça é alta e **piora** se a altura for levada a zero na borda (`rampaBorda`, testado e removido), independe de `borda`/`sombra`/`linha`/`massas`. Na 4.2C a manga é mais estreita e termina antes, e a linha **não aparece**; a correção é, portanto, geométrica e localizada (sem tocar nas bordas globais).

## Testes e desempenho
- `testar-anatomia.js`: **132 ok / 0 falhas** (novos: 19 marcos, marcos orientam larguras/bíceps/tríceps/olécrano, contornos finitos e simples sem auto-interseção nos dois braços e presets, continuidade ombro→braço, braço→cotovelo (<15%), cotovelo→antebraço (sem degrau >8%/passo), antebraço→punho, assimetria, antebraço ≠ cone, cada parâmetro altera só o que deve, limites, `proporcaoBraco`, presets, dois braços independentes, zonas, massas finitas). `testes.js --rapido`: 26 ok.
- **Regressão visual:** `regressao-fase42c.js` renderiza original, cabeça 4.2A.1, tronco 4.2B e 4.2B.1 (padrão/robusto) com a Anatomia anterior (HEAD) e a atual: **0 pixels diferentes em todos**; original × motor antigo: 0.
- **Desempenho** (mínimo de 9 execuções intercaladas, mesmo processo; CPU compartilhada com outras aplicações, duas séries): original 107–114 / 4.2B.1 113–119 / 4.2C padrão 123 / robusto 119–122 / esguio 112–117 ms (desempenho); padrão 4.2B.1 306–350, 4.2C 237–296; alta 4.2B.1 412–535, 4.2C 411–492. Resumo: **4.2C ≈ 4.2B.1 (−10% a +9%)**; peças 104→107.

## Limitações
- Braço da frente parcialmente oculto (cabo, barba); a anatomia aparece melhor no de trás.
- Mão (original) não reconstruída; o punho é conectado por sobreposição, a palma original cobre o fim do antebraço.
- Vinco interno do cotovelo da frente é um canto (curvatura alta num ponto) escondido pela manga/cabo.
- Sombra de contato sob a manga e rubor pontual no cotovelo.
- Posição do cotovelo e juntas continuam autoradas à mão (marcos derivam das juntas); sem esqueleto/animação.
- Medição de desempenho sujeita a ruído da máquina.

Demonstração: `prototipo/bracos.html` (completo, sem cabeça, zoom do braço de trás/da frente, cotovelo/antebraço; padrão/alta). Não avancei de fase.
