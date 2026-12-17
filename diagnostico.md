# Diagnóstico Técnico e de Produto — GP-Tycoon

**Versão analisada:** `0.15 (Ocon)` (`index.html`)  
**Stack:** HTML5, CSS3, Vanilla JavaScript (ES6+ Modules sem bundler/build step), bibliotecas vendorizadas em `./lib/` (SweetAlert2, Chart.js, Tippy.js, Popper.js, Iconify).

---

## 1. Visão Geral & Estado Atual da Arquitetura

### 1.1 Pontos Fortes
- **Arquitetura Zero-Bundler Limpa:** Módulos ES6 nativos (`<script type="module">`) com dependências vendorizadas em `./lib/`, permitindo execução direta no navegador sem etapa de build.
- **Nova Interface Modular de Topbar:** Estrutura de 7 telas gerenciadas pelo `MENU_REGISTRY` com ciclo de vida explícito `init` / `update` em `views/gameMenus.js` e componentes compartilhados em `views/components/uiComponents.js` (`createCard`, `createProgressBar`, `createStatBarRow`, `createMetricBox`, `createSliderControl`, `createFlag`), já com refatoração ativa nos menus `menu-team.js`, `menu-car-development.js`, `menu-tecnical-team.js`, `menu-race-strategy.js`, `menu-standings.js`, `menu-finances.js` e `menu-regulations.js`.
- **Tematização Dinâmica por Equipe:** Uso consistente de CSS Custom Properties (`--bg`, `--border`, `--text`, `--titles`) atualizadas via `setInterfaceColors()` em `views/gameMenus.js`.
- **Base de Dados e Sistemas Tycoon Ricos:** Ecossistema estruturado em `data/*.js`, `db/F1 2023.json` e `db/2024.json`, incluindo reputação multifatorial (`scripts/teams/calcTeamsReputation.js`), categorias de acesso (`scripts/othersSeries.js`), finanças com gráficos (`views/viewFinancialReport.js`, `views/viewFinancialBalance.js`) e sistema bancário com empréstimos, juros e carência (`views/viewBank.js`).

### 1.2 Dívidas Estruturais & Código Legado
- **Código morto pré-refatoração:**
  - `views/mainMenu.js` mantém `genEngHTML()` referenciando `#engineering` (inexistente no novo layout) e `genTeamMainMenu()` quase vazio.
  - `scripts/events.js` (L21-26) ainda registra listeners em seletores obsoletos (`#btn-standings`, `#btn-team-standings`, `#btn-bank`, `#btn-sponsors`) que não existem mais em `index.html`.
  - `views/templates/mainMenu.html` é um arquivo vazio (`0` bytes).
  - `scripts/ui.js` (L136-261) duplica tabelas de classificação de pilotos (`seasonOverviewUI`) e construtores (`teamRankingUI`) já implementadas em `views/menus/menu-standings.js` (sendo `seasonOverviewUI("end")` ainda usado apenas no fim de temporada em `run-race-simulation.js`).
- **Mistura de padrões de renderização e HTML malformado:** Enquanto os 7 menus principais usam `uiComponents.js`, diversos modais SweetAlert2 antigos concatenam HTML manualmente e apresentam tags quebradas/não fechadas:
  - `views/viewGameOptions.js` L34-38 (`<span class="checkmark"></span></label></div>` soltos fora de `#game-options`).
  - `views/viewEng.js` L23, L27, L31 (`Aerodinâmica</h2>`, `Engenharia</h2>`, `Administração</h2>` sem `<h2>` de abertura).
  - `views/viewReputation.js` L8, L27, L45, L62, L78, L94 (`<h3>Reputação<h3>`, `<h4>Performance<h4>`, etc., sem barra de fechamento `</h3>`/`</h4>`).
- **Logs de depuração em produção:** `console.log` ativos em `scripts/championship/race-sim.js` (L189 comentado, mas presente em outros pontos), `scripts/drivers.js` (L267, L268, L279), `scripts/teams.js` (L102), `scripts/othersSeries.js` (L95), `views/viewNews.js` (L99) e `scripts/game.js` (L189, L206).
- **Dependências externas e caminhos absolutos:**
  - `views/selectDatabase.js` (L57) e `scripts/game.js` (L97, função `checkGameKey` comentada) apontam para `https://gp-tycoon-web-service.onrender.com`.
  - `views/viewNews.js` L92 gera caminho absoluto `/img/views/news/${news.image}.webp` com barra inicial, quebrando hospedagem em subdiretório (como GitHub Pages).

---

## 2. Bugs Críticos e Quebras de Gameplay (Bloqueadores)

1. **Simulação de Corrida troca piloto e carro a cada tick**
   - **Local:** `scripts/championship/race-sim.js` L63 (`const driverName = Championship.drivers[d];`) e L283 (`raceDrivers.sort(...)`).
   - **Impacto:** O loop itera sobre `raceDrivers` (que inicia na ordem do grid e é reordenado por `totalTime` a cada tick), mas lê os atributos de piloto e carro pelo índice `d` em `Championship.drivers[d]` (ordem fixa inicial). Pilotos correm com ritmo, constância, equipe, carro e confiabilidade de outros competidores.

2. **Desempenho do carro tem efeito ZERO no ritmo de corrida**
   - **Local:** `scripts/championship/race-sim.js` L85-87 (`const carFactor = cornersF * straightF;`) e L97 (`let lapTime = (base/(55+tireDivider)) + (Math.pow(driverF,1) / (base*3*rainF));`).
   - **Impacto:** `carFactor` é calculado mas nunca utilizado no cálculo de `lapTime`. Todo o investimento em P&D, chassi, motor e foco de desenvolvimento não altera o ritmo de corrida dos carros (afeta apenas `QualifySim` e quebras mecânicas).

3. **Impossibilidade de contratar pilotos (recusa garantida e `ReferenceError`)**
   - **Local:** `views/viewDriver.js` L270 (`contractApprobationCalc(driver.name)`), L284/L292 (`viewMarket(scrollPos)`), L304 (`contractApprobationCalc(driver.name)`) e L331 (`contractApprobationCalc(driver.name, driver.team, ...)`).
   - **Impacto:** Na confirmação da proposta (L270), `contractApprobationCalc` é chamado sem `(teamName, duration, salary, status)`, resultando em `NaN`; `(Math.random() * 100) < NaN` avalia sempre como `false` e toda proposta é recusada. Além disso, `scrollPos` não existe no escopo de `negotiate()` (`ReferenceError` ao finalizar/recusar com `returnToMarket`), e L331 passa `driver.team` em vez de `game.team`, quebrando o cálculo para pilotos sem equipe (`team === undefined`).

4. **Crash ao gerar novos pilotos e gênero sempre `"Female"`**
   - **Local:** `scripts/drivers.js` L34-38 e L69-70.
   - **Impacto:** Em `genDriver()`, `driver.hasOwnProperty("birthYear")` (L34) executa antes de `let driver = {}` (L38), disparando `ReferenceError: Cannot access 'driver' before initialization` (Temporal Dead Zone) sempre que `activeDrivers < 3 * teams * 2`. Além disso, L69-70 usa atribuição `=` dentro de `if`: `if(gender = "male") ... if(gender = "female") gender = "Female"`, sobrescrevendo todos os pilotos gerados para `"Female"`.

5. **Idade negativa e penalidade invertida em pilotos com `birthYear`**
   - **Local:** `scripts/drivers.js` L97-98 (`driver.age = driver.birthYear - game.year;`) e L104-106 (`ageReducer = Math.round(1.5 * (18 - driver.age))`).
   - **Impacto:** Subtrair `game.year` de `birthYear` produz idades negativas (ex.: `1999 - 2023 = -24`). E, quando `driver.age > driver.careerPeak`, a fórmula `18 - driver.age` gera um `ageReducer` negativo que **aumenta** os atributos ao subtrair um número negativo em L107-109.

6. **Crash no primeiro acesso ao abrir Novo Jogo (`localStorage` vazio) e upload quebrado**
   - **Local:** `views/selectDatabase.js` L9-11, L35, L45-53 e L143.
   - **Impacto:** `JSON.parse(localStorage.getItem("gpTycoon-game-databases"))` retorna `null` na primeira execução; `DBS[DEFAULT_DB]` lança `TypeError`. `CheckAndSetDefaultDB()` também é `async` e chamada sem `await` em `getDBsSaved()`. Já o upload de arquivo local (L35/L143) usa `fetch("./db/" + file.name)` em vez de ler o arquivo selecionado com `file.text()`, falhando para qualquer JSON externo fora da pasta `./db/`.

7. **Sistema de Load Game quebrado e crash quando não há saves**
   - **Local:** `views/start-load-save.js` L17, L33 e L58-59.
   - **Impacto:**
     - Sem saves no `localStorage`, `firstKey` permanece `""` e `savedGames[firstKey].year` (L33) lança `TypeError`.
     - Ao carregar um save, `game.championship = newGame.championship; Championship_Init();` (L58-59) substitui a referência em `game.championship` por um objeto desserializado diferente do singleton `Championship` importado diretamente por `race-sim.js`, `qualify-sim.js`, `run-race-simulation.js` e `end-season.js`, além de deixar `game.championship` sem os métodos (`CreateStandings`, `RaceSim`, etc.), perdidos no `JSON.stringify`.
     - Não restaura `game.circuits` nem `game.sponsors`, e faz `JSON.parse(localStorage[key])` sem `try...catch`.

8. **Poaching de engenheiros duplica profissional, inverte multa e corrompe sentinela**
   - **Local:** `views/viewEng.js` L200-262 e L366-373.
   - **Impacto:**
     - Ao contratar engenheiro empregado em outra equipe, o código não remove o engenheiro do cargo na equipe anterior nem credita a multa rescisória para o caixa rival — deixando o mesmo profissional ativo em duas equipes simultaneamente.
     - Em L259, `team.financialReport["Fines"] += fine` usa sinal positivo (receita), invertendo o padrão de despesa usado em `dismissEng()` (L164: `-fine`).
     - Em `changeEng()` (L366-373), se o cargo de destino estiver vazio (`demoted === ""`), o código grava `game.engineers[""].occupation = oldOccupation`, corrompendo o objeto sentinela `game.engineers[""]` definido em `scripts/engineers.js` L15.

---

## 3. Bugs Médios & Inconsistências de Simulação / Economia

### 3.1 Simulação de Corrida e Classificação (`scripts/championship/`)
- `race-sim.js` L214 & L217: `failureReason = "Motor"` (string) sofre indexação aleatória de caractere `failureReason[... % failureReason.length]`, registrando apenas `"M"`, `"o"`, `"t"` ou `"r"` nos abandonos de motor.
- `race-sim.js` L210: `Math.round(car.chassisReliability / (car.chassisReliability + engineReliability))` arredonda para `0` ou `1`, fazendo `failureRoll >= 1` ser verdadeiro em ~99% das quebras e tornando falhas de motor praticamente inexistentes.
- `race-sim.js` L111: `if (Math.random() * 100 == 1)` compara float exato e praticamente nunca dispara problemas de pit stop.
- `race-sim.js` L251: `Math.floor(Math.random() * 100) < 100` aciona Safety Car em 100% dos acidentes.
- `race-sim.js` L254: `raceDrivers[d] + " se acidentou..."` concatena o objeto inteiro, gravando `"[object Object]"` no `Championship.race.log`.
- `race-sim.js` L266 & L276: durante VSC/SC, referencia `raceDrivers[0]` sem garantir que o carro na posição `0` ainda está `racing` (e sem proteger ordem já reordenada).
- `race-sim.js` L169-198: bloco de ultrapassagem completamente comentado (`/* ... */`); posições mudam apenas por delta de tempo puro e pit stops.
- `visual-race-sim.js` L42 & `race-table.js` L75-77: handlers inline `onerror="Championship.onerror=null;Championship.src=..."` quebrados (artefato de substituição global de `this` por `Championship`).

### 3.2 Equipes, Categorias de Base, Finanças e Dados
- `scripts/teams.js` L281-297: typo `eng.nam` (em vez de `eng.name`) nas notícias de contratação de engenheiro pela IA, imprimindo `undefined`.
- `scripts/teams.js` L247: `predictedQuality` em `AI_HireEngineer` soma `eng.adm` duas vezes e ignora `eng.eng`.
- `scripts/teams.js` L390: `setBalance("Loan Interest", "expense", 0)` opera sobre chave não inicializada em `team.financialReport`, gerando `NaN`.
- `scripts/teams.js` L551-569: para a IA quando `engineContract == -1 && newEngine == ""`, define `team.newEngine` em vez de `team.engine` imediato (mantendo o motor antigo vencido por mais um ano), e não protege caso `possibles.length === 0`.
- `scripts/othersSeries.js` L124-131: `if (championship.tier == actualTier && ...)` dentro do bloco `tier <= actualTier` ignora tiers superiores (`tier < actualTier`), e quando `options` fica vazio retorna `undefined`, apagando `driver.currentSeries`.
- `scripts/utils.js` L61-89: `NumberF(negativo, "ext-short", 0)` não trata sinal negativo (cai no `else` e imprime o número bruto sem sufixo `K`/`M`).
- `scripts/game.js` L224-237: `YearUpdate()` incrementa `driver.titles++`, mas não atualiza `team.history.titles++` nem estatísticas históricas acumuladas da equipe; `initGameData()` L48 sobrescreve `game.engineers = engineersData`, descartando engenheiros vindos de uma DB customizada (além de `selectDatabase.js` L84-85 atribuir `game.engines = db.engines` duas vezes).
- `scripts/translation.js` L5-15: `LOC()` retorna `undefined` para chaves ausentes porque o `try` não lança exceção em acesso a propriedade faltante; `localization/base_PT.json` possui apenas 6 chaves.
- `views/viewEmployees.js` L184-214: permite reduzir fábrica até `0` ou valores negativos (`factories--` sem piso `> 1`) e expandir fábrica mesmo com caixa insuficiente.
- `views/viewFinancialBalance.js` L16 & L22: `<canvas id="chart-accumulated"></canvas>` duplicado no DOM.
- `views/viewReputation.js` L40-42 & L97: acessa `team.history.lastResults[game.year - 1..3]` sem checar existência (quebra se faltar histórico de 3 anos) e usa `remainingStars > 1` em vez de `>= 1`, ocultando 1 estrela na barra de Tradição.
- `data/sponsorsData.js` L114-153: patrocinadores antigos (`UBS`, `Tommy Hilfiger`, `Puma`, `Pirelli`, etc.) estão preenchidos em massa com `prestige: 100`, `country: "US"` e `type: "Oil"`.
- `data/enginesData.js` L42-49: motor de teste `"Testes FIA"` (`power: 10`, `cost: 0`) exposto na lista de negociação e seleção da IA.
- `scripts/teams/calcTeamsReputation.js` L145: typo `"Razóavel"`.

---

## 4. Mapeamento de Funcionalidades Incompletas, Stubs e Ausências

| Área / Módulo | Arquivos Principais | Status | Lacunas Identificadas |
| :--- | :--- | :--- | :--- |
| **IA das Equipes** | `scripts/iaActions.js`, `scripts/teams.js` | **Stub / Parcial** | `iaPlansForYear()` e `teamDirectorManagement()` não fazem nada (Falta import de `rand`, orçamento não é aplicado). IA contrata pilotos/engenheiros/motores, mas nunca ajusta P&D, foco temporada atual/próxima, fábrica ou empréstimos. |
| **Estratégia Pré-Corrida & Ao Vivo** | `views/menus/menu-race-strategy.js`, `scripts/championship/run-race-simulation.js` | **Placeholder / Desconectado** | Compostos iniciais são visuais estáticos; selects de estilo e acerto estão `disabled`; botões `#change-tire`, `#driving-style` e `#play-anthem` na corrida ao vivo não possuem event listeners. |
| **Regulamentos & Votações FIA** | `views/menus/menu-regulations.js` | **Placeholder** | Cards de votação desabilitados (`proposal-item disabled`). `politicalForce` e `politicalReputation` não influenciam nenhuma mudança de regra. |
| **Patrocinadores** | `views/viewSponsors.js`, `views/viewSelectSponsor.js` | **Stub** | `viewSelectSponsor()` abre modal vazio; cliques usam `alert('Test')` e `alert(JSON.stringify(...))`; seções `Metas` e `Bônus` vazias; sem negociação, vencimento ou troca de patrocinadores. |
| **Editor de Databases** | `views/viewEditor.js`, `scripts/editor.js` | **Stub** | `addDriver`, `editDriver`, `removeDriver`, `addTeam`, `editTeam`, `removeTeam` vazios; aba `Engineers` retorna `""`; inputs/botões renderizados sem binding de atualização do objeto `DB`. |
| **Localização (PT / EN)** | `scripts/translation.js`, `localization/base_PT.json` | **Embrionário** | Apenas 6 chaves traduzidas; `base_EN.json` inexistente; maior parte da UI hardcoded em português sem uso de `LOC()`. |
| **Ciclo de Engenheiros & Personalidades** | `scripts/engineers.js`, `views/viewEng.js` | **Incompleto** | Engenheiros só envelhecem (`eng.age++`): não há aposentadoria, evolução/declínio de atributos nem geração de novos engenheiros após o início; campo `personality` (17 traços) não tem efeito mecânico nem exibição ativa. |
| **Notícias de Aposentadoria** | `views/news/newsSchemas.js` | **Incompleto** | Templates `"Driver Retirement"` (L73-76) e `"Driver Last Season"` (L85-87) retornam título/conteúdo vazios. |
| **Economia Avançada & Diretoria** | `scripts/teams.js`, `views/menus/menu-finances.js` | **Ausente** | Sem penalidade por caixa negativo persistente (falência/resgate/demissão), sem objetivos da diretoria, sem custos de reparo de carro por acidente e sem evolução dinâmica de `team.supporters`. |
| **Qualidade de Vida / UX & Dados** | `views/start-load-save.js`, `views/selectDatabase.js`, `db/` | **Parcial** | Sem Autosave, sem Export/Import de save, sem retorno ao menu principal, seleção de DB não carrega `db/2024.json` nativamente no menu inicial, ausência de testes automatizados de simulação/schema. |
