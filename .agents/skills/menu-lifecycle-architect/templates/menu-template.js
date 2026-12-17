import { game } from "../../scripts/game.js";
import { LOC } from "../../scripts/translation.js";
import { NumberF } from "../../scripts/utils.js";

/**
 * Initializes the static DOM structure of the menu.
 * Appends into #menu-container once on game launch.
 */
export function initMenuExample() {
    const container = document.querySelector("#menu-container");
    if (!container) return;

    container.innerHTML += `
    <div class="game-menu" id="menu-example" style="display: none;">
        <div class="menu-header">
            <h1 id="menu-example-title">${LOC("EXEMPLO_TITULO") || "Exemplo de Menu"}</h1>
        </div>
        <div class="menu-content" id="menu-example-content">
            <!-- Dynamic elements populated by updateMenuExample() -->
        </div>
    </div>
    `;

    bindStaticEvents();
}

/**
 * Binds static event listeners for buttons inside this menu.
 */
function bindStaticEvents() {
    // Example:
    // const btn = document.querySelector("#btn-example-action");
    // if (btn) btn.addEventListener("click", handleExampleAction);
}

/**
 * Updates dynamic values, labels, progress bars, and states.
 * Called on screen switch or after state changes.
 */
export function updateMenuExample() {
    const content = document.querySelector("#menu-example-content");
    if (!content) return;

    const team = game.teams[game.team];
    if (!team) return;

    // Render / update dynamic elements
    content.innerHTML = `
        <p>Status da Equipe: <strong>${team.name || game.team}</strong></p>
        <p>Orçamento Atual: <strong>${NumberF(team.cash * 1000, "ext", 0)}</strong></p>
    `;
}
