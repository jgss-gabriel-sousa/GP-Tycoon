# Grand Prix Tycoon - Workspace Rules

> This file is automatically loaded by Antigravity and agent tools to enforce development standards across all subdirectories of GP-Tycoon.

## Essential Invariants
1. **Zero-Bundler Native ES Modules:**
   - Every file must run directly in the browser without compilation.
   - All relative imports must end with `.js` (e.g., `import { game } from "./game.js";`).
   - Do not add Node.js server dependencies or bundler-specific imports (`import style from "./style.css"` or `require()`).

2. **Central State Discipline (`game` singleton):**
   - Import `game` from `scripts/game.js`.
   - Mutate properties on `game` cleanly; do not reassign `game = ...`.
   - Use helper functions in `scripts/teams/`, `scripts/drivers/`, and `scripts/championship/` for domain modifications.

3. **Menu View Lifecycle:**
   - Submenus in `views/menus/` must export `initMenuX()` and `updateMenuX()`.
   - Never regenerate the entire container HTML on every frame/tick if updating existing element text or classes suffices.

4. **Dynamic Styling:**
   - Interface colors must adhere to `:root` variables (`var(--bg)`, `var(--border)`, `var(--text)`, `var(--titles)`).
   - Custom team styles are set in `setInterfaceColors()` (`views/gameMenus.js`).

5. **Simulation Math Integrity:**
   - Never introduce infinite loops or synchronous long blocking waits in race simulation (`scripts/championship/race-sim.js`).
   - Keep calculations deterministic where formulas apply, and use `rand()` or `rollDice()` from `scripts/utils.js` for controlled variance.
