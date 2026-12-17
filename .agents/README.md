# GP-Tycoon Agent Workspace (`.agents/`)

This directory contains the customized agent configurations, skills, runbooks, and persona definitions tailored specifically for the **GP-Tycoon** codebase.

Antigravity and other agentic developer tools automatically discover and leverage these instructions to ensure high-fidelity contributions, accurate simulation math, consistent UI lifecycle integration, and robust data schema updates.

---

## Directory Structure

```text
.agents/
├── README.md                      # This guide
├── rules/
│   └── AGENTS.md                  # Project rules & constraints (ESM, state, styles)
├── personas/                      # Specialized agent role definitions
│   ├── race-engineer.md           # Physics, simulation ticks, tire wear & race math
│   ├── tycoon-designer.md         # Game loops, economy balance, career progression
│   ├── frontend-developer.md      # Vanilla JS DOM lifecycle, CSS theming, modals
│   └── qa-auditor.md              # Testing edge cases, state migration, race balance
└── skills/                        # Multi-step procedures and runbooks
    ├── race-simulation-engineer/  # Race & qualifying simulation mechanics
    │   ├── SKILL.md
    │   └── references/simulation_engine.md
    ├── menu-lifecycle-architect/  # Creating and wiring topbar menus and screens
    │   ├── SKILL.md
    │   └── templates/menu-template.js
    ├── game-economy-balancer/     # Financial models, sponsor ROI, wage curves
    │   ├── SKILL.md
    │   └── references/economy_balance.md
    ├── data-curator/              # Database schemas (circuits, teams, drivers, seasons)
    │   ├── SKILL.md
    │   └── references/data_schemas.md
    ├── localization-manager/      # Multi-language string management
    │   ├── SKILL.md
    │   └── references/loc_guidelines.md
    └── git-committer/             # Git Flow (PR-first), Conventional Commits & push safety
        ├── SKILL.md
        └── references/git_flow.md
```

---

## Specialized Agent Personas (`personas/`)

When assigning tasks or invoking subagents, pin them to one of the domain personas:

| Persona | Focus Domain | Key Responsibilities |
| :--- | :--- | :--- |
| **Race Engineer** (`race-engineer.md`) | Physics & Race Sim | Calibrates lap times, tire degradation (`S`/`M`/`H`/`W`), fuel, safety cars, weather transitions, and telemetry. |
| **Tycoon Designer** (`tycoon-designer.md`) | Game Mechanics & Economy | Balances team budgets, sponsor rewards, driver wages, staff morale, contract negotiations, and career milestones. |
| **Frontend Developer** (`frontend-developer.md`) | Vanilla JS & CSS UI | Implements `initMenu*`/`updateMenu*` flows, manages dynamic CSS theming variables, SweetAlert2 modals, and Chart.js graphs. |
| **QA Auditor** (`qa-auditor.md`) | Stability & Game Integrity | Identifies race simulation desyncs, edge cases in season rollover (`YearUpdate`), save/load serialization bugs, and invalid data imports. |

---

## Skills & Runbooks (`skills/`)

Skills follow the standard `skills/<skill_name>/SKILL.md` format:
- **`race-simulation-engineer`**: Use when altering lap time formulas, tire degradation rates, qualifying spreads, or Safety Car behavior.
- **`menu-lifecycle-architect`**: Use when introducing a new topbar menu (e.g. `menu-tecnical-team.js`, `race-strategy`, `regulations`), modal dialog, or editor view.
- **`game-economy-balancer`**: Use when tweaking prize money, sponsor objectives, team bank loans, or driver development costs.
- **`data-curator`**: Use when updating F1 rosters, adding new circuits, introducing new teams, or generating new season presets (`db/*.json`).
- **`localization-manager`**: Use when adding new text strings, translating UI labels into English/Portuguese, and ensuring all DOM displays use `LOC()`.
- **`git-committer`**: Use when managing branches, slicing working-tree changes, crafting atomic English Conventional Commits, running GP-Tycoon pre-commit sanity checks, preparing GitHub PRs, or safely pushing changes.
