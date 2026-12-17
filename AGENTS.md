# Grand Prix Tycoon (GP-Tycoon) - Agent Guidelines & Rules

## 1. Project Overview & Architecture
GP-Tycoon is a browser-based Formula 1 and motorsport management simulation game built with pure vanilla JavaScript (ES6+ modules), CSS3, and HTML5. Players manage an F1 team, directing car development, hiring drivers and engineers, negotiating sponsor contracts, making financial decisions, and simulating race weekends.

### Core Stack & Constraints
- **Runtime Environment:** Pure Browser (Evergreen browsers).
- **Module System:** Native ES6 Modules (`<script type="module">`).
- **No Bundler / No Build Step:** There is NO Webpack, Vite, Rollup, or Babel. Do **NOT** install npm packages or rely on Node.js-specific modules (`fs`, `path`, etc.) in client code.
- **Explicit Extensions:** All relative imports in JavaScript files **must** explicitly include the `.js` extension (e.g., `import { game } from "./game.js";`).
- **Vendored Libraries:** Third-party libraries live in `./lib/` (Chart.js, SweetAlert2, Tippy.js, Popper.js, Iconify). Do not inject unvetted external CDN links without user consent.

---

## 2. State Management Guidelines
- **Global State Singleton:** The application state is maintained in the singleton `game` object exported from `scripts/game.js`.
- **Mutation Pattern:** Mutate properties on `game` (e.g., `game.year++`, `game.team = "Ferrari"`) or use dedicated updater functions (e.g., `YearUpdate()`). Never reassign the global `game` reference itself.
- **Championship State:** The season state lives in `Championship` exported from `scripts/championship.js`.
- **Persistence (`localStorage`):**
  - Settings: `"gp-tycoon-settings"`
  - License validation: `"gpTycoon-serial-key"`
  - Game saves: Handled through `views/start-load-save.js`.
  - Always wrap `JSON.parse(localStorage.getItem(...))` in `try...catch` blocks to prevent crash on corrupted storage.

---

## 3. UI & Menu Architecture
The UI follows a modular `init` and `update` lifecycle:

1. **`initMenu[Name]()`**:
   - Appends or injects the static structural HTML template into `#menu-container`.
   - Binds persistent static event listeners.
   - Called once during `initGameScreens()` in `views/gameMenus.js`.
2. **`updateMenu[Name]()`**:
   - Refreshes dynamic values, inner text, tables, and progress bars.
   - Called on screen switch, after races, or upon state mutation via `updateGameScreens()`.
3. **CSS Custom Properties & Theming:**
   - Always use CSS variables: `var(--bg)`, `var(--border)`, `var(--text)`, `var(--titles)`.
   - Team theming is dynamically managed by `setInterfaceColors()` based on `game.teams[game.team]`.
4. **Modals & Dialogs:**
   - Prefer `Swal.fire(...)` (SweetAlert2) for interactive prompts, confirmation dialogues, and financial/contract popups.

---

## 4. Simulation Engine Constraints
- **Simulation Ticks:** Race simulation (`scripts/championship/race-sim.js`) evaluates lap calculations in discrete ticks (`SIMULATION_TICKS = 3`).
- **Lap Time Calculations:**
  - Lap times depend on circuit characteristics (`baseLapTime`, `corners`, `straights`, `rainChance`), driver parameters (`pace`, `constancy`), car performance (`corners`, `straights`, `reliability`), and tire compound modifiers (`S`, `M`, `H`, `W`).
  - Maintain the mathematical balance: alterations to pace or car factors must remain calibrated so realistic F1 lap times (1m10s - 1m40s) are preserved.
- **Safety Car & Incidents:** Flag states (`green_flag`, `vsc_flag`, `sc_flag`) must properly compress delta times and pause overtakes.

---

## 5. Currency & Number Formatting
- Financial values in `team.cash` are represented in **thousands** (e.g., `100000` = $100,000,000).
- Always use `NumberF(value, format, precision)` from `scripts/utils.js`:
  - `NumberF(amount, "ext", 0)` -> "100 milhões" / "500 mil"
  - `NumberF(amount, "ext-short", 0)` -> "100M" / "500K"

---

## 6. Language & Localization
- The primary default language in UI templates is Portuguese (`PT-BR`).
- Multi-language support is underway in `localization/` and `scripts/translation.js`.
- Wrap new user-facing labels with `LOC("KEY")` or follow the established localization pattern to facilitate English and Portuguese translations.
