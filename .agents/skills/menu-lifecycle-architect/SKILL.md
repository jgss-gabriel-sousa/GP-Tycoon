---
name: menu-lifecycle-architect
description: >-
  Use this skill when creating, updating, or debugging topbar menu interfaces, screens, or submenus
  in GP-Tycoon (e.g. implementing menu-tecnical-team, race-strategy, or regulations).
---

# Menu Lifecycle Architect Skill

This skill explains how to build and integrate game screens and submenus into GP-Tycoon, adhering strictly to the project's view lifecycle.

## The 4-Step Menu Pattern

Every topbar menu follows this standard architecture:

1. **Create the Menu Module** in `views/menus/menu-[name].js`.
   - Export `initMenu[Name]()`: Injects the initial HTML template into `#menu-container`.
   - Export `updateMenu[Name]()`: Updates dynamic labels, statistics, progress bars, and lists.
   - Use the template in [menu-template.js](./templates/menu-template.js).

2. **Register in `views/gameMenus.js`:**
   - Import `initMenu[Name]` and `updateMenu[Name]`.
   - Call `initMenu[Name]()` inside `initGameScreens()`.
   - Call `updateMenu[Name]()` inside `updateGameScreens()`.
   - Add entry in `gameMenuChange(changeTo)` dictionary mapping the button ID (e.g., `"btn-menu-[name]": "[name]"`).

3. **Verify HTML Shell in `index.html`:**
   - Ensure the topbar button exists under `<div id="topbar-buttons">`:
     ```html
     <button type="button" id="btn-menu-[name]"><img src="./img/ui/[icon].png"> [Title]</button>
     ```

4. **Style with CSS in `styles/interfaces/menus/`:**
   - Create `styles/interfaces/menus/[name].css` if styling requires dedicated layout.
   - Link the stylesheet in `index.html` or import into `styles/styles.css`.
   - Always reference `:root` CSS variables (`var(--bg)`, `var(--border)`, `var(--text)`, `var(--titles)`).

---

## Example: Activating `menu-tecnical-team.js`
The file `views/menus/menu-tecnical-team.js` is currently a placeholder. To complete it:
1. Copy structure from [menu-template.js](./templates/menu-template.js).
2. Wire team engineers (`game.engineers`), hiring actions, and technical department stats.
3. Test button `#btn-menu-tecnical-team` in browser to confirm active state switching.
