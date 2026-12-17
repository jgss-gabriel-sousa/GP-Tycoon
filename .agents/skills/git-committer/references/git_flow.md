# GP-Tycoon Git Flow Reference (PR-First)

This reference defines the branching topology, clean synchronization rules, hotfix workflow, GitHub Pull Request templates, and optional release tagging for **GP-Tycoon**.

---

## 1. Branch Topology & Naming

```mermaid
flowchart LR
    main["main (Production / GitHub Pages)"]
    nv["new-version (Integration)"]
    feat["feat/* · fix/* · refactor/* · docs/* · chore/*"]
    hotfix["hotfix/* (Emergency Fix)"]

    nv -->|"create short-lived branch"| feat
    feat -->|"PR on GitHub"| nv
    nv -->|"Release PR on GitHub"| main
    main -->|"branch for urgent fix"| hotfix
    hotfix -->|"Urgent PR on GitHub"| main
    hotfix -.->|"Sync PR on GitHub"| nv
```

| Branch Pattern | Origin Branch | PR Target | Policy & Examples |
| :--- | :--- | :--- | :--- |
| `main` | — | — | **Production / GitHub Pages.** Protected; never commit directly. Receives release PRs from `new-version` and urgent PRs from `hotfix/*`. |
| `new-version` | `main` | `main` (via Release PR) | **Integration branch.** Small, isolated tweaks (1–2 files) may be committed directly; larger work uses short-lived branches. |
| `feat/<kebab-case>` | `new-version` | `new-version` | New gameplay features, menus, or mechanics (e.g., `feat/race-strategy-menu`, `feat/fia-regulations`). |
| `fix/<kebab-case>` | `new-version` | `new-version` | Bug fixes in simulation, save/load, economy, or UI (e.g., `fix/race-sim-driver-mapping`, `fix/save-load-championship`). |
| `refactor/<kebab-case>` | `new-version` | `new-version` | Structural or CSS/JS cleanups with no behavior change (e.g., `refactor/topbar-menus`). |
| `docs/<kebab-case>` | `new-version` | `new-version` | Documentation, roadmap, or localization notes (e.g., `docs/update-roadmap`). |
| `chore/<kebab-case>` | `new-version` | `new-version` | Workspace/agent configuration or asset maintenance (e.g., `chore/agent-git-committer`). |
| `hotfix/<kebab-case>` | `main` | `main` (then sync to `new-version`) | Emergency fixes for production regressions on `main` (e.g., `hotfix/save-load-crash`). |

### Naming Rules
- Use lowercase `kebab-case` after the prefix (`type/short-topic`).
- Keep branch names concise (2–5 words).
- Avoid generic names like `test`, `wip`, or `updates`.

---

## 2. Clean Sync & Divergence Protocol

1. **Fast-forward updates for `new-version` or `main`:**
   ```powershell
   git fetch origin
   git pull --ff-only
   ```
   Using `--ff-only` prevents accidental merge commits when the remote moved ahead.

2. **Checking branch divergence before pulling or pushing:**
   ```powershell
   git rev-list --left-right --count origin/<current-branch>...HEAD
   ```
   Output `<behind>\t<ahead>` indicates how many commits exist only on `origin` vs. only locally.

3. **Updating a short-lived branch with latest `new-version`:**
   - **If the short-lived branch is already pushed to `origin`:**
     ```powershell
     git fetch origin
     git merge origin/new-version -m "Merge branch 'new-version' into <current-branch>"
     ```
   - **If the short-lived branch is local-only (not pushed yet):** you may propose `git rebase origin/new-version`, proceeding only after user approval (since rebase rewrites local history).

---

## 3. Hotfix Dual-PR Protocol

When a critical bug must be fixed directly in production (`main`):

1. Ensure `main` is up to date:
   ```powershell
   git switch main
   git fetch origin
   git pull --ff-only
   ```
2. Create the hotfix branch from `main`:
   ```powershell
   git switch -c hotfix/<kebab-case-scope>
   ```
3. Commit the minimal fix using standard Conventional Commits (`fix: ...`), run GP-Tycoon sanity checks, and push with user approval:
   ```powershell
   git push -u origin hotfix/<kebab-case-scope>
   ```
4. Open **PR #1** on GitHub: `hotfix/<kebab-case-scope>` -> `main`.
5. After **PR #1** is merged into `main`, ensure `new-version` receives the same fix via **PR #2** (`main` -> `new-version` or `hotfix/<kebab-case-scope>` -> `new-version`) so the fix never regresses in future releases.
6. Clean up locally once both targets contain the fix:
   ```powershell
   git switch new-version
   git fetch origin
   git pull --ff-only
   git branch -d hotfix/<kebab-case-scope>
   ```

---

## 4. GitHub Pull Request Templates

### Template A: Feature / Fix / Refactor PR (`<branch>` -> `new-version`)

```markdown
**Base:** `new-version` <- **Compare:** `<type>/<kebab-case>`
**Title:** `<type>: <concise imperative summary>`

## Summary
- Briefly describe what problem this PR solves or what feature it introduces.

## Changes
- **UI / Menus:** ...
- **Simulation / Logic:** ...
- **Economy / DB / Localization:** ...
- **Docs / Workspace:** ...

## Verification
- [ ] All relative JS imports end with `.js` (no bundler or Node.js APIs)
- [ ] Modified `.json` files in `db/` or `localization/` parse cleanly
- [ ] Tested in browser with zero unexpected console errors
- [ ] Theme uses `:root` CSS variables (`--bg`, `--border`, `--text`, `--titles`)
```

### Template B: Release Promotion PR (`new-version` -> `main`)

```markdown
**Base:** `main` <- **Compare:** `new-version`
**Title:** `release: <milestone name or vX.Y.Z>`

## Summary
Promote validated changes from `new-version` into production (`main`).

## Highlights
### Features
- ...
### Fixes
- ...
### Refactors & Chores
- ...

## Production Readiness Checklist
- [ ] New game starts cleanly with empty `localStorage`
- [ ] Race simulation, driver/engineer hiring, and season rollover verified
- [ ] Save/Load preserves `game` and `Championship` integrity
- [ ] Zero console errors in browser verification
```

---

## 5. Optional SemVer Release Tagging (Post-Merge on `main`)

After a `new-version` -> `main` release PR is merged on GitHub, you may optionally offer to tag the release on `main` using Semantic Versioning (`vMAJOR.MINOR.PATCH`):

1. Sync local `main` cleanly:
   ```powershell
   git switch main
   git fetch origin
   git pull --ff-only
   ```
2. Create an annotated tag (never create or push tags without explicit user approval):
   ```powershell
   git tag -a vX.Y.Z -m "Release vX.Y.Z"
   ```
3. Push the tag only after explicit user confirmation:
   ```powershell
   git push origin vX.Y.Z
   ```
