# PROGRESSO

## Etapa 1-2 (feito): estrutura, simulação, torres, inimigos, herói, magias, chefes
- `src/` com dados, util, sim (sem DOM), salvar; `testes.js` + `ferramentas/robo.js` (robô).
## Etapa 3 (feito nos dados/sim): 8 fases, progressão, salvamento. Telas: ver abaixo.
## Decisões e ajustes de balanceamento (registrados porque mudam o documento original)
- Moedas por abate ×1,3 (Caçador 8, Motoqueiro 9, Lenhador 18, Drone 13, Mecânico 20, Trator 52): com os valores originais o robô não vencia as fases com chefe.
- Vida dos chefes: Minhocão 3500→2800, Lobisomem 4500→3500, Cuca 8000→6000.
- Boitatá +33% de dano (32/58/100; Queimada 125; Olho de Fogo 340).
- Cada fase tem `dureza` (multiplicador de vida dos inimigos comuns; chefes não): 1, 1, 1,5, 1,3, 1,7, 1,1, 1,1, 1,6. Ajustada pelo robô (`ferramentas/ajustar.js`) para que "só Saci"/"só Iara" não façam 3 estrelas.
- Inimigos aéreos seguem o mesmo caminho dos terrestres (ignoram bloqueio); voo reto longe das torres tornava as fases injustas.
- Mula sem Cabeça corre por todos os caminhos ao mesmo tempo; dano 120 é "puro" (ignora armadura).
- Atordoamento do Mapinguari aliado e do assobio valem metade em chefes.
## Etapas 3-5 (feito)
- Telas (início, mapa do Brasil, melhorias, almanaque, opções, pausa, introdução de chefe, libertação, vitória/derrota), HUD, menu radial com prévia/confirmação, tutorial da fase 1, áudio sintetizado (4 músicas), arte por código, cenários das 4 regiões.
- `node build.js` → `dist/index.html` (arquivo único, abre por duplo clique). `node testes.js` roda regras, dados das fases e o robô (~15 s).
- Verificação no navegador feita com Chrome headless + playwright-core 1.40 instalado fora do projeto (`ferramentas/capturas.js`, `jogar-fase1.js`, `galeria.js`, `verificar.js`; use `PW=/caminho/playwright-core`).
- Qualidade adaptativa: se a média de quadros passa de ~36 ms, a resolução interna do canvas cai em passos (mínimo 55%).
## Decisões adicionais
- Dificuldade (Fácil/Normal/Difícil) é escolhida no painel da fase e lembrada globalmente.
- Brasil do mapa é uma silhueta estilizada, não geográfica.
- Aliados libertados só aparecem como botões a partir da fase seguinte ao chefe.
- Sapo da Cuca: 4 toques desfazem; lógica do "tocar várias vezes" fica em `Jogo.tocarSapo`.
## Falta / não verificado
- Áudio verificado só quanto a erros (não houve como ouvir). Desempenho medido em Chrome sem GPU (software): ~30 fps a 1080p com ~56 inimigos, 60 fps em 844x390; com GPU deve ser melhor.
