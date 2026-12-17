---
name: git-committer
description: >-
  Use this skill when managing branches, slicing a dirty working tree, staging
  changes, creating atomic English Conventional Commits, running GP-Tycoon
  pre-commit sanity checks, preparing GitHub Pull Requests, or safely pushing
  changes in GP-Tycoon.
---

# Git Committer & Git Flow Skill

Use this skill whenever managing branches, recording commits, preparing GitHub Pull Requests, or pushing to `origin` in **GP-Tycoon**. For the full branch topology, hotfix protocol, and PR templates, read [git_flow.md](./references/git_flow.md).

---

## 1. Branch Guard & Clean Sync (Guided-Flexible Flow)

Always inspect the current branch and working tree before staging or committing:

```powershell
git branch --show-current
git status --short
```

Apply the branch policy strictly:
1. **`main` (Production / GitHub Pages) — HARD BLOCK:**
   - **Never commit directly to `main`.**
   - If the change is an urgent production fix, create `hotfix/<kebab-case-scope>` from `main`.
   - Otherwise, move the work to `new-version` or a short-lived branch created from `new-version`.
2. **`new-version` (Integration Branch) — GUIDED FLEXIBILITY:**
   - **Small, isolated tweaks** (e.g., 1–2 files, minor CSS/doc/typo fix): may be committed directly to `new-version` after sanity checks.
   - **Features, multi-file refactors, roadmap phases, or new modules:** propose creating a short-lived branch (`feat/*`, `fix/*`, `refactor/*`, `docs/*`, `chore/*`) from an up-to-date `new-version` before committing:
     ```powershell
     git fetch origin
     git switch -c feat/<short-scope>
     ```
3. **Clean Sync (avoid accidental pull-merge commits):**
   - When updating `new-version` or `main` from `origin`, always use fast-forward only:
     ```powershell
     git fetch origin
     git pull --ff-only
     ```
   - Never run a plain `git pull` that creates noisy commits like `Merge branch 'new-version' of https://... into new-version`. If branches diverged, stop and coordinate the resolution with the user (see [git_flow.md](./references/git_flow.md)).

---

## 2. Working Tree Slicing & Explicit Staging

1. Split work into small, coherent, verifiable, and reversible logical units. Do not mix unrelated concerns (e.g., race simulation math, UI layout, DB JSON updates, and `.agents/` docs) into a single commit.
2. If `git status --short` shows multiple unrelated domains modified or untracked at once, present a brief **slicing plan** (proposed commits and, if appropriate, branches) before running `git add`.
3. Inspect diffs before staging:
   ```powershell
   git diff
   ```
4. Stage files **explicitly** (`git add <file1> <file2>`) rather than running blind `git add .` or `git add -A`.
5. Confirm rigorously that:
   - No temporary files, secrets, tokens, `.env` files, credentials, or unintended debug artifacts are staged;
   - No out-of-scope edits are mixed into the current logical commit;
   - Every staged file matches what was reviewed and validated.

---

## 3. GP-Tycoon Pre-Commit Sanity Checks

GP-Tycoon is a pure-browser vanilla JavaScript (ES6+) project with **no bundler, no npm, and no Python `pre-commit` hooks**. Before committing staged files, run these lightweight project checks:

1. **Native ES6 Module Imports (`.js` files):**
   - Every relative import must explicitly include the `.js` extension (e.g., `import { game } from "./game.js";`).
   - Reject `require()`, Node.js built-ins (`fs`, `path`, etc.), and bundler-style CSS imports in JS (`import "./style.css"`).
2. **JSON Integrity (`db/*.json`, `localization/*.json`):**
   - Validate every staged `.json` file parses cleanly before committing:
     ```powershell
     Get-Content -Raw "<path-to-file.json>" | ConvertFrom-Json | Out-Null
     ```
3. **State, Storage & Debug Hygiene:**
   - Mutate properties on the `game` singleton cleanly (never reassign `game = ...`).
   - Wrap any `JSON.parse(localStorage.getItem(...))` in `try...catch`.
   - Remove unintended temporary `console.log` statements.
4. **UI & Theme Invariants (when editing `views/` or `styles/`):**
   - Submenus in `views/menus/` follow the `initMenu[Name]()` / `updateMenu[Name]()` lifecycle.
   - CSS rules use `:root` custom properties (`var(--bg)`, `var(--border)`, `var(--text)`, `var(--titles)`).

---

## 4. Commit Message Standard & Execution

1. Write concise, imperative **English** commit messages following **Conventional Commits** (target **<= 50 characters**, max 72 when needed for clarity), matching recent repository history:
   - `feat: add race strategy menu`
   - `fix: prevent NaN chassis stats on team init`
   - `refactor: simplify topbar menu switching`
   - `style: align standings table colors with theme`
   - `docs: update agent workspace skills guide`
   - `chore: remove unused CSS selectors`
2. If updating a short-lived branch from `origin/new-version` via merge (when requested), use the clean message format:
   - `Merge branch 'new-version' into <current-branch>`
3. Commit with standard Git using the real system clock—**never** override `GIT_AUTHOR_DATE` or `GIT_COMMITTER_DATE`:
   ```powershell
   git commit -m "<type>: <short description>"
   ```

---

## 5. Post-Commit Verification & Push Safety Lock

1. Immediately verify the recorded commit and working tree:
   ```powershell
   git log -n 5 --oneline
   git status --short
   ```
2. **Safety Lock (Inviolable):** Never execute `git push`, `git push --force`, `git commit --amend`, `git reset`, `git branch -D`, `gh pr create`, `gh pr merge`, or push tags without **explicit prior approval** from the user.
3. Before requesting push approval:
   - Inspect all pending commits to be pushed:
     ```powershell
     # Existing tracked branch:
     git log origin/<current-branch>..HEAD --oneline
     # New short-lived branch without upstream yet:
     git log origin/new-version..HEAD --oneline
     ```
   - Confirm all GP-Tycoon pre-commit sanity checks passed;
   - Present the exact commit list (`hash` and `message`) and target remote/branch (`origin/<current-branch>`) to the user;
   - Wait for explicit confirmation before running `git push` (or `git push -u origin <branch>` for a new branch).

---

## 6. PR-First Integration & Post-Merge Cleanup

1. **All integration merges happen via Pull Request on GitHub** (`feat/*`, `fix/*`, `refactor/*`, `docs/*`, `chore/*` -> `new-version`; `new-version` -> `main`; `hotfix/*` -> `main` and back to `new-version`). Do not run local `git merge` to integrate feature or release branches.
2. After a short-lived branch is pushed (or when `new-version` is ready to promote to `main`):
   - **If GitHub CLI (`gh`) is installed and authenticated** (`gh auth status`), offer to create the PR via `gh pr create` and—only after explicit user confirmation—merge it via `gh pr merge <pr> --merge --delete-branch` (see [git_flow.md](./references/git_flow.md) for Windows PowerShell commands).
   - **If `gh` is unavailable or unauthenticated**, fall back to providing a ready-to-paste **GitHub PR Summary** (base/compare branches, PR title, grouped changes, and verification checklist) using the templates in [git_flow.md](./references/git_flow.md).
3. After the PR is merged on GitHub (via `gh` or browser), run or offer safe local cleanup:
   ```powershell
   git switch new-version
   git fetch origin --prune
   git pull --ff-only
   git branch -d <merged-branch>
   ```
   Always use `-d` (safe delete of merged branches), never `-D` unless explicitly approved.
