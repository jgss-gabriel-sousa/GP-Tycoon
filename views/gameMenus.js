import { blankSpaceRmv, accentsTidy, NumberF } from "../scripts/utils.js";
import { game } from "../scripts/game.js";
import { UpdateDataInfo, historicUI } from "../scripts/ui.js";
import { tooltips } from "../scripts/tooltips.js";
import { display } from "../scripts/display.js";
import { CreateStandings } from "../scripts/championship/create-standings.js";
import { LOC } from "../scripts/translation.js";
import { initMenuTeam, updateMenuTeam } from "./menus/menu-team.js";
import { initMenuCarDevelopment, updateMenuCarDevelopment } from "./menus/menu-car-development.js";
import { initMenuTechnicalTeam, updateMenuTechnicalTeam } from "./menus/menu-tecnical-team.js";
import { initMenuRaceStrategy, updateMenuRaceStrategy } from "./menus/menu-race-strategy.js";
import { initMenuStandings, updateMenuStandings } from "./menus/menu-standings.js";
import { initMenuFinances, updateMenuFinances } from "./menus/menu-finances.js";
import { initMenuRegulations, updateMenuRegulations } from "./menus/menu-regulations.js";
import { viewGameOptions } from "./viewGameOptions.js";
import { saveGame } from "./start-load-save.js";
import { RunRaceSimulation } from "../scripts/championship/run-race-simulation.js";
import { viewFinancialReport } from "./viewFinancialReport.js";
import { viewReputation } from "./viewReputation.js";
import { viewNews } from "./viewNews.js";
import { addButtonEvent } from "../scripts/events.js";
import { genTeamMainMenu } from "./mainMenu.js";

const MENU_REGISTRY = {
    "btn-menu-team": {
        id: "team",
        init: initMenuTeam,
        update: updateMenuTeam,
    },
    "btn-menu-car-development": {
        id: "car-development",
        init: initMenuCarDevelopment,
        update: updateMenuCarDevelopment,
    },
    "btn-menu-tecnical-team": {
        id: "tecnical-team",
        init: initMenuTechnicalTeam,
        update: updateMenuTechnicalTeam,
    },
    "btn-menu-race-strategy": {
        id: "race-strategy",
        init: initMenuRaceStrategy,
        update: updateMenuRaceStrategy,
    },
    "btn-menu-standings": {
        id: "standings",
        init: initMenuStandings,
        update: updateMenuStandings,
    },
    "btn-menu-finances": {
        id: "finances",
        init: initMenuFinances,
        update: updateMenuFinances,
    },
    "btn-menu-regulations": {
        id: "regulations",
        init: initMenuRegulations,
        update: updateMenuRegulations,
    },
};

export function initGameScreens() {
    setInterfaceColors();

    const container = document.querySelector("#menu-container");
    if (!container) return;
    container.innerHTML = "";

    Object.values(MENU_REGISTRY).forEach(menu => {
        menu.init();
    });

    gameMenuChange("btn-menu-team");

    addButtonEvent("#btn-play", () => RunRaceSimulation());
    addButtonEvent("#btn-save-game", saveGame);
    addButtonEvent("#btn-news", viewNews);
    addButtonEvent("#btn-historic", historicUI);
    addButtonEvent("#btn-quick-options", viewGameOptions);
    addButtonEvent("#money", () => viewFinancialReport(game.team));
    addButtonEvent("#reputation", () => viewReputation(game.team));

    tooltips();
}

export function updateGameScreens() {
    Object.values(MENU_REGISTRY).forEach(menu => {
        menu.update();
    });

    setInterfaceColors();
    genTeamMainMenu();
}

function setInterfaceColors() {
    const teams = game.teams;
    const team = teams[game.team];

    if (team && game.settings["ui-team-colors"]) {
        document.querySelector(":root").style.setProperty("--bg", team.bg_color);
        document.querySelector(":root").style.setProperty("--border", team.border_color);
        document.querySelector(":root").style.setProperty("--text", team.font_color);
        document.querySelector(":root").style.setProperty("--titles", team.titles_color);
    } else {
        document.querySelector(":root").style.setProperty("--bg", "#afafaf");
        document.querySelector(":root").style.setProperty("--border", "#222");
        document.querySelector(":root").style.setProperty("--text", "#000");
        document.querySelector(":root").style.setProperty("--titles", "#f0f0f0");
    }
}

function gameMenuManager() {
    const topbarOptionsBtn = document.querySelector("#btn-options");
    if (topbarOptionsBtn) {
        topbarOptionsBtn.addEventListener("click", viewGameOptions);
    }

    const els = document.querySelectorAll("#topbar-buttons button");
    els.forEach(el => {
        el.addEventListener("click", (e) => {
            const button = e.target.closest("button");
            if (button && MENU_REGISTRY[button.id]) {
                gameMenuChange(button.id);
            }
        });
    });
}
gameMenuManager();

function gameMenuChange(changeTo) {
    const targetMenu = MENU_REGISTRY[changeTo];
    if (!targetMenu) return;

    const els = document.querySelectorAll("#topbar-buttons button");
    els.forEach(el => {
        el.classList.toggle("topbar-active", el.id === changeTo);
    });

    document.querySelectorAll(".game-menu").forEach(menuEl => {
        menuEl.classList.remove("is-active");
    });

    const activeMenuEl = document.querySelector(`#menu-${targetMenu.id}`);
    if (activeMenuEl) {
        activeMenuEl.classList.add("is-active");
    }

    game.activeMenu = targetMenu.id;
}
