# Roadmap de Melhorias e Implementação — GP-Tycoon

Este roadmap organiza a evolução do **GP-Tycoon** a partir do diagnóstico técnico em [`diagnostico.md`](./diagnostico.md), respeitando integralmente as regras arquiteturais do projeto (`AGENTS.md`):
- **Zero-Bundler / ES6 Modules Nativos:** Todos os imports relativos terminam em `.js`, sem dependências Node.js no cliente.
- **Estado Centralizado:** Mutações limpas no singleton `game` (`scripts/game.js`) e `Championship` (`scripts/championship.js`), sem reatribuir as referências exportadas.
- **Ciclo de Menus:** Submenus em `views/menus/` exportando `initMenuX()` e `updateMenuX()` com componentes de `views/components/uiComponents.js`.
- **Consistência Visual e Monetária:** CSS Custom Properties (`--bg`, `--border`, `--text`, `--titles`), `NumberF()` para valores (`team.cash` em milhares) e `LOC()` para textos.

---

## Princípios & Critérios de Priorização

1. **Estabilidade antes de Escala:** Corrigir primeiro falhas que quebram o loop central (corrida, mercado, save/load, criação de jogo).
2. **Núcleo Jogável Real:** Dar controle estratégico ao jogador durante o fim de semana de corrida e calibrar a física para que desenvolvimento e pilotos realmente decidam posições.
3. **Profundidade Tycoon:** Tornar o ecossistema vivo — IA com gestão completa, patrocinadores com metas, votações da FIA e risco financeiro real.
4. **Ecossistema & Polimento:** Capacitar a comunidade (Editor + DBs), internacionalização (PT/EN), UX e verificação automatizada.

---

## Fase 0 — Hotfixes Críticos & Estabilização (Prioridade Máxima / P0)

Objetivo: eliminar todos os bloqueadores e bugs médios que impedem jogar temporadas completas com segurança.

### 0.1 Correção do Loop de Corrida (`scripts/championship/race-sim.js`)
- Substituir `Championship.drivers[d]` (L63) por `raceDrivers[d].name` para manter o vínculo piloto/carro após ordenações por `totalTime`.
- Integrar `carFactor` (corners/straights/motor) no cálculo de `lapTime` (L97), preservando tempos realistas de F1 (`1m10s–1m40s`).
- Corrigir seleção de motivo de quebra (L214/L217): transformar `"Motor"` em lista ou tratar string separada de array antes de sortear; recalibrar peso entre chassi e motor (L210) usando proporção real em vez de `Math.round(ratio)`.
- Corrigir probabilidade de problema de pit stop (L111) de `== 1` (float) para faixa inteira/percentual (ex.: `rand(0, 100) < 2`).
- Corrigir log de acidente (L254) para `raceDrivers[d].name`, ajustar chance realista de Safety Car (L251) e garantir que VSC/SC (L266/L276) use o líder ativo (`finalResult[0]` / primeiro `racing === true`).

### 0.2 Correção de Contratações & Ciclo de Pilotos (`views/viewDriver.js`, `scripts/drivers.js`)
- Em `views/viewDriver.js`:
  - Passar todos os parâmetros em `contractApprobationCalc(driver.name, game.team, duration, salary, status)` no submit da negociação (L270) e na inicialização da tela (L304).
  - Corrigir `driver.team` para `game.team` em `updateApprobation()` (L331) e corrigir o erro de escopo de `scrollPos` em `negotiate(driverName, returnToMarket, scrollPos)` (L210/L284/L292).
- Em `scripts/drivers.js`:
  - Declarar `let driver = {};` antes de ler propriedades em `genDriver()` (L34-38).
  - Corrigir `if (gender === "male") ... else if (gender === "female") ...` (L69-70).
  - Corrigir cálculo de idade por nascimento para `game.year - driver.birthYear` (L98) e penalidade por idade acima do auge para `Math.round(1.5 * (driver.age - driver.careerPeak))` (L105).

### 0.3 Correção de Save / Load & Seleção de Database (`views/start-load-save.js`, `views/selectDatabase.js`, `scripts/game.js`)
- Em `views/start-load-save.js`:
  - Tratar estado vazio (`Object.keys(savedGames).length === 0`) sem acessar `savedGames[firstKey].year` e envolver `JSON.parse` em `try...catch`.
  - No Load Game, copiar as chaves de `newGame.championship` para dentro do singleton `Championship` (`Object.assign(Championship, newGame.championship)` + `game.championship = Championship` + `Championship_Init()`), mantendo métodos e referência compartilhada com `race-sim.js`/`qualify-sim.js`.
  - Persistir e restaurar também `game.circuits` e `game.sponsors`.
- Em `views/selectDatabase.js`:
  - Tratar `localStorage` vazio inicializando `DBS = {}` e usando `await CheckAndSetDefaultDB()` (pré-registrando `F1 2023.json` e `2024.json`).
  - Ler upload de arquivo `.json` com `await file.text()` + `JSON.parse()` em vez de `fetch("./db/" + file.name)`.
- Em `scripts/game.js`:
  - Em `initGameData()`, só usar `engineersData` como fallback caso `game.engineers` esteja vazio (preservando engenheiros de DBs customizadas).

### 0.4 Correção de Engenheiros, UI e Utilitários
- `views/viewEng.js`: ao contratar engenheiro de rival, limpar o cargo na equipe anterior e creditar a multa no caixa da equipe vendedora; corrigir sinal de `team.financialReport["Fines"] -= fine` (L259); proteger `game.engineers[""]` ao trocar função com vaga vazia; fechar tags `<h2>` em L23/27/31.
- `scripts/teams.js`: corrigir typo `eng.nam` -> `eng.name` (L281-297), fórmula de `predictedQuality` (L247), inicializar `"Loan Interest"` em `financialReport` (L390) e corrigir renovação imediata de motor da IA quando `engineContract === -1` (L566).
- `scripts/championship/visual-race-sim.js` & `race-table.js`: restaurar `onerror="this.onerror=null;this.src=..."`.
- `scripts/utils.js`: suportar valores negativos em `NumberF(..., "ext-short", ...)`.
- `views/viewNews.js`: trocar `/img/views/news/` por `./img/views/news/`.
- `views/viewEmployees.js`: impedir `factories < 1` e bloquear expansão sem caixa (ou alertar necessidade de empréstimo).
- `views/viewFinancialBalance.js`: remover canvas `#chart-accumulated` duplicado (L22).
- `views/viewReputation.js`: proteger `lastResults[year - 1..3]` ausentes, corrigir `remainingStars >= 1` na Tradição e fechar tags `<h3>`/`<h4>`.
- `views/viewGameOptions.js`: remover HTML solto nas L34-38.
- `data/enginesData.js` & `scripts/teams/calcTeamsReputation.js`: remover ou filtrar `"Testes FIA"` da produção; corrigir `"Razóavel"` -> `"Razoável"`.
- Remover `console.log` residuais de depuração em todos os módulos.

### Critério de Conclusão da Fase 0 (Definition of Done)
- Criar um novo jogo em navegador limpo (`localStorage` vazio), escolher equipe, simular 2 temporadas completas, contratar piloto e engenheiro, salvar e recarregar o jogo mantendo estado íntegro e **0 erros no console**.

---

## Fase 1 — Núcleo de Corrida & Estratégia Real (P1)

Objetivo: transformar o fim de semana de corrida de um observador passivo para um loop tático interativo e fisicamente consistente.

1. **Estratégia Pré-Corrida Funcional (`views/menus/menu-race-strategy.js`)**
   - Persistir `team.raceStrategy = { driver1: { tire, paceMode, aeroSetup }, driver2: ... }`.
   - Habilitar seleção interativa de composto inicial (`S`, `M`, `H`, `W`), estilo de pilotagem (`Agressivo`, `Equilibrado`, `Conservador`) e acerto aerodinâmico (`Mais Reta`, `Equilibrado`, `Mais Curvas`), conectando os dois primeiros ao `RaceSim("start")` e o acerto ao balanço `corners`/`straights` na corrida e classificação.

2. **Comandos Ao Vivo na Corrida (`scripts/championship/run-race-simulation.js` + `race-sim.js`)**
   - Conectar os botões da barra `#buttons-raceSim`:
     - `#change-tire`: abrir seletor rápido por piloto para agendar pit stop na próxima volta e escolher o próximo composto (`S/M/H/W`).
     - `#driving-style`: alternar modo de ataque por piloto durante a corrida (impactando delta de volta, desgaste de pneu e risco de erro/acidente).
     - `#play-anthem` / controles de simulação: adicionar botão de **Pausar/Retomar** e seletor de velocidade (`1x`, `2x`, `4x`) ao vivo.

3. **Física, Clima Dinâmico, Ultrapassagens e Feed de Eventos (`race-sim.js`, `race-table.js`)**
   - Reativar e calibrar o sistema de ultrapassagens (L169-198) considerando diferença de ritmo, DRS/retas do circuito e defesa por experiência/constância.
   - Implementar curva de degradação progressiva real por composto (desgaste + "cliff" após vida útil ideal) e efeito de peso de combustível leve/pesado ao longo da corrida.
   - Implementar transição climática dinâmica (pista seca <-> chuva) durante a prova usando `circuit.rainChance`, gerando janelas estratégicas reais de troca para `W`.
   - Exibir o feed de eventos (`Championship.race.log`: pit stops lentos, acidentes, SC/VSC, mudanças de clima, abandonos) em painel ao vivo na interface de corrida.

4. **Telemetria Pós-Corrida e Histórico (`end-season.js`, `scripts/game.js`)**
   - Registrar volta mais rápida da corrida (com +1 ponto caso habilitado no regulamento) e exibir resumo pós-corrida completo (gráfico de posição por volta via Chart.js + status de estratégia).
   - Atualizar `team.history.titles` e `team.history.wins` corretamente no `YearUpdate()`.

---

## Fase 2 — Inteligência Artificial das Equipes & Economia Viva (P1/P2)

Objetivo: fazer as equipes rivais tomarem decisões reais e dar peso econômico a cada escolha do jogador.

1. **IA Estratégica Completa (`scripts/iaActions.js`)**
   - Integrar `iaActions()` e `iaPlansForYear()` ao ciclo pré-corrida e virada de temporada (importando `rand` e utilitários).
   - Criar perfis de gestão por caixa, reputação e posição no campeonato:
     - Ajuste dinâmico dos sliders de P&D (`aerodynamics`, `downforce`, `weight`, `reliability`) respeitando `budgetCap` (evitando estouro acidental de teto na IA ou assumindo risco calculado).
     - Transição progressiva de `devFocusActualSeason` -> `devFocusNextSeason` na segunda metade do campeonato para equipes sem chance de título/salto no campeonato.
     - Contratação/demissão de empregados e expansão de fábrica quando houver folga financeira, além de uso emergencial de empréstimos quando o caixa ficar crítico.

2. **Sistema Completo de Patrocinadores (`views/viewSponsors.js`, `views/viewSelectSponsor.js`, `data/sponsorsData.js`)**
   - Implementar `viewSelectSponsor()` para negociar Patrocinador Master e os 3 slots secundários com duração em anos, valor fixo por corrida e exigência mínima de `reputation`.
   - Implementar as abas **Metas** e **Bônus** (ex.: bônus por pontuação, pódio, corrida em casa pelo país do patrocinador, e meta anual de posição nos construtores com renovação/rescisão automática).
   - Limpar e corrigir os metadados de país/setor/prestígio dos patrocinadores legados em `data/sponsorsData.js`.

3. **Risco Financeiro, Reparos e Confiança da Diretoria (`scripts/teams.js`, `views/menus/menu-finances.js`)**
   - Adicionar custo de reparo em `"Fines"` / `"Constructions"` quando pilotos sofrem acidentes (`reason === "Acidente"`).
   - Criar sistema de **Expectativa da Diretoria** (meta mínima de construtores por temporada baseada na reputação) e consequência para caixa negativo recorrente (alerta, injeção com perda de reputação/confiança ou demissão/troca de equipe).
   - Tornar `team.supporters` dinâmico ao fim de cada temporada com base em vitórias, títulos e contratação de estrelas.

---

## Fase 3 — Política FIA, Regulamentos & Progressão de Carreira (P2)

Objetivo: aumentar a rejogabilidade em saves longos (5+ temporadas) com mudanças de era e renovação do grid.

1. **Comissão da F1 & Votações Reais (`views/menus/menu-regulations.js`, `scripts/game.js`)**
   - Ativar propostas votáveis (1–2 por temporada, ex.: na metade e no fim do ano) ponderadas por `team.politicalForce` + voto calculado de cada equipe da IA:
     - Alteração de Teto de Gastos (`budgetCap`).
     - Alteração de Sistema de Pontuação (ex.: Top 10 clássico, Top 12, ponto de Volta Mais Rápida).
     - **Reset Técnico de Regulamento** (reduz atributos de `newCar` no ano da virada para embaralhar a ordem de forças).
     - Rotação/entrada de circuitos no calendário.

2. **Ciclo de Vida de Engenheiros & Personalidades (`scripts/engineers.js`, `views/viewEng.js`)**
   - Implementar aposentadoria por faixa etária, progressão/declínio anual de `aero`/`eng`/`adm` e geração periódica de novos engenheiros no mercado.
   - Exibir a personalidade do engenheiro na interface (`viewEng.js`) e aplicar modificadores mecânicos reais às 17 personalidades (ex.: `"Inovador"` aumenta potencial de P&D; `"Metódico"` reduz falhas de chassi; `"Líder Nato"` eleva `teamMorale`).

3. **Mercado de Pilotos, Academia & Categorias de Base (`scripts/othersSeries.js`, `views/viewMarket.js`, `views/news/newsSchemas.js`)**
   - Corrigir a árvore de promoção entre categorias em `othersSeries.js` (L124-131) para permitir subida real entre tiers sem retornar `undefined`.
   - Conectar `marketHeat` (L278 de `scripts/drivers.js`) ao cálculo de aprovação contratual e adicionar filtros (por função, idade, faixa salarial, livres/academia) e ordenação por atributo no `viewMarket.js`.
   - Facilitar promoção de pilotos da Academia para Piloto de Testes / Titular.
   - Preencher os templates completos de `"Driver Retirement"` e `"Driver Last Season"` em `views/news/newsSchemas.js`.

---

## Fase 4 — Ferramentas da Comunidade, Localização & Polimento (P3)

Objetivo: consolidar UX, ferramentas de modificação e manutenibilidade do código.

1. **Editor de Databases Completo (`views/viewEditor.js`, `scripts/editor.js`)**
   - Implementar CRUD funcional de Pilotos, Equipes, Engenheiros (aba atualmente vazia), Regras do Campeonato e Circuitos/Motores, com importação via `FileReader`, validação de schema e exportação `.json`.

2. **Localização PT-BR / EN (`scripts/translation.js`, `localization/`)**
   - Corrigir `LOC(key)` com fallback seguro (`dict[fullKey] ?? key`) e suporte a interpolação de variáveis.
   - Extrair textos fixos da interface para `localization/base_PT.json` e criar `localization/base_EN.json`, adicionando seletor de idioma em `views/viewGameOptions.js`.

3. **Limpeza Arquitetural, UX & Persistência**
   - Remover código legado morto (`views/mainMenu.js` obsoleto, bindings mortos em `scripts/events.js`, `views/templates/mainMenu.html`, duplicações de `scripts/ui.js`).
   - Migrar os modais legados restantes (`viewDriver.js`, `viewEng.js`, `viewReputation.js`, `viewBank.js`, `viewSponsors.js`) para o estilo visual unificado de `uiComponents.js` e melhorar responsividade em telas menores.
   - Adicionar **Autosave** pós-corrida, **Exportar/Importar Save (.json)** e botão **"Voltar ao Menu Principal"** nas opções.
   - Curadoria de dados: incluir `db/2024.json` por padrão no seletor de DBs e preparar preset atualizado (`F1 2025/2026`).

4. **Verificação & Calibração Automatizada**
   - Criar scripts utilitários de verificação executáveis sob demanda (fora do runtime do navegador) para:
     - Validar integridade referencial de `db/*.json` (pilotos referenciados em equipes, países em `countryCodes.js`, engenheiros, circuitos).
     - Rodar benchmark estatístico de 100 corridas simuladas verificando distribuição de tempos de volta (`1m10s–1m40s`), taxa de abandonos por confiabilidade/acidente e balanço financeiro médio das equipes.

---

## Quadro Resumo de Entregas

| Fase | Foco Principal | Arquivos-Chave Impactados | Impacto para o Jogador |
| :--- | :--- | :--- | :--- |
| **Fase 0 (P0)** | Hotfixes bloqueadores | `race-sim.js`, `viewDriver.js`, `drivers.js`, `start-load-save.js`, `selectDatabase.js`, `viewEng.js`, `teams.js` | Jogo estável, carros afetam corrida, contratações e Save/Load funcionam sem crashes. |
| **Fase 1 (P1)** | Corrida & Estratégia | `menu-race-strategy.js`, `run-race-simulation.js`, `race-sim.js`, `race-table.js` | Controle tático de pneus, ritmo, pit stops ao vivo, clima e ultrapassagens reais. |
| **Fase 2 (P1/P2)** | IA & Economia Viva | `iaActions.js`, `viewSponsors.js`, `viewSelectSponsor.js`, `teams.js`, `sponsorsData.js` | Rivais competitivos, contratos de patrocínio com metas/bônus e risco financeiro real. |
| **Fase 3 (P2)** | Política FIA & Carreira | `menu-regulations.js`, `engineers.js`, `othersSeries.js`, `viewMarket.js`, `newsSchemas.js` | Saves longos dinâmicos com votações, resets de regulamento e renovação de talentos. |
| **Fase 4 (P3)** | Comunidade, i18n & UX | `viewEditor.js`, `editor.js`, `translation.js`, `localization/`, `viewGameOptions.js`, `db/` | Editor completo para mods, jogo bilíngue, autosave, UI limpa e DBs verificadas. |
