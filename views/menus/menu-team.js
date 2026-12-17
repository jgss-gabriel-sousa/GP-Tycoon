import { game } from "../../scripts/game.js";
import { LOC } from "../../scripts/translation.js";
import { starsRating } from "../../scripts/ui.js";
import { accentsTidy, NumberF } from "../../scripts/utils.js";
import { createFlag, createStatBarRow } from "../components/uiComponents.js";

function getCareerStage(driver) {
    if (driver.age < driver.careerPeak - 1 && driver.experience < 5) return "Novato";
    if (driver.age < driver.careerPeak - 1) return "Em Ascensão";
    if (driver.age <= driver.careerPeak + 1) return "Ápice";
    return "Veterano";
}

export function initMenuTeam() {
    const container = document.querySelector("#menu-container");
    if (!container) return;

    container.insertAdjacentHTML("beforeend", `
    <div class="game-menu" id="menu-team">
        <div id="sidebar-infos">
            <section id="info" class="ui-card">    
                <header class="ui-card-header"><h1 id="year"></h1></header>
                <div id="team" class="card-body">
                    <div class="team-brand-box">
                        <img id="team-logo" class="logo" alt="Team Logo">
                        <h2 id="name" class="team-title-badge"></h2>
                    </div>
                    <div id="reputation" class="no-select team-stat-pill" title="Reputação da Equipe"></div>
                    <div id="money" class="view-financial-report no-select team-stat-pill" title="Relatório Financeiro"></div>
                    <div id="supporters" class="no-select team-stat-pill" title="Torcedores"></div>
                </div>
            </section>

            <section id="next-race" class="ui-card">
                <header class="ui-card-header"><h1>Próxima Corrida</h1></header>
                <div id="next-race-name" class="card-body"></div>
                <footer class="card-footer-actions">
                    <button type="button" id="btn-play"><span>Ir para Corrida 🏁</span></button>
                </footer>
            </section>
        </div>

        <div id="drivers-section">
            <div id="principal-drivers"></div>
            <div id="secundary-drivers">
                <div id="test-drivers-container"></div>
            </div>
        </div>

        <section id="menu-buttons" class="ui-card">
            <header class="ui-card-header"><h1>Central & Ações</h1></header>
            <div class="quick-actions-list card-body">
                <button type="button" class="market"><img src="./img/ui/market.png"> Mercado de Pilotos</button>
                <button type="button" id="btn-news"><img src="./img/ui/news.png"> Notícias <span class="no-news">0</span></button>
                <button type="button" id="btn-historic"><img src="./img/ui/past.png"> Histórico de Campeões</button>
                <hr class="menu-divider">
                <button type="button" id="btn-save-game"><img src="./img/ui/save.png"> Salvar Jogo</button>
                <button type="button" id="btn-quick-options"><img src="./img/ui/settings.png"> Opções</button>
            </div>
        </section>
    </div>
    `);
}

export function updateMenuTeam() {
    genPrincipalDriversHTML();
    genSecondaryDriversHTML();
    genTeamInfosHTML();
    genNextRaceHTML();
    updateNewsBadge();
}

function updateNewsBadge() {
    const badge = document.querySelector("#btn-news span");
    if (!badge) return;
    let newNews = 0;
    if (game.news) {
        game.news.forEach(e => {
            if (!e.viewed) newNews++;
        });
    }
    badge.innerHTML = newNews;
    badge.classList.toggle("no-news", newNews === 0);
}

function genNextRaceHTML() {
    const el = document.querySelector("#next-race-name");
    if (!el) return;

    if (game.championship.actualRound <= game.championship.tracks.length) {
        const nextRace = game.championship.tracks[game.championship.actualRound - 1];
        const circuit = game.circuits[nextRace];
        let trackStyle = "Equilibrado";

        if (circuit.straights > 60) trackStyle = "Retas";
        else if (circuit.straights < 40) trackStyle = "Curvas";

        el.innerHTML = `
            <h2>${createFlag(circuit.country)} GP ${nextRace}</h2>
            <img id="next-race-track-img" src="img/ui/tracks/${circuit.circuit.toLowerCase()}.png" alt="${circuit.circuit}">
            <h2>${circuit.circuit}</h2>
            <small class="badge-pill">${trackStyle} • ${circuit.laps} voltas</small>
        `;
    } else {
        el.innerHTML = `<p class="empty-state">Resumo da Temporada</p>`;
    }
}

function genTeamInfosHTML() {
    const team = game.teams[game.team];
    if (!team) return;

    const logoEl = document.querySelector("#team-logo");
    if (logoEl) logoEl.src = `./img/teams/${game.team}.png`;

    const yearEl = document.querySelector("#year");
    if (yearEl) yearEl.innerText = `Temporada ${game.year}`;

    const nameEl = document.querySelector("#name");
    if (nameEl) nameEl.innerHTML = `${createFlag(team.country)} <span>${game.team}</span>`;

    const moneyEl = document.querySelector("#money");
    if (moneyEl) moneyEl.innerHTML = `<p><img class="icon" src="img/ui/money.png"> ${NumberF(team.cash * 1000, "ext", 0)}</p>`;

    const supportersEl = document.querySelector("#supporters");
    if (supportersEl) supportersEl.innerHTML = `<p><img class="icon" src="img/ui/supporters.png"> ${NumberF(team.supporters * 1000000, "ext-short", 0)}</p>`;

    const repEl = document.querySelector("#reputation");
    if (repEl) repEl.innerHTML = starsRating(team.reputation);
}

function renderPrincipalDriverCard(driver, index) {
    const title = index === 0 ? (LOC("1st_driver") || "1º Piloto") : (LOC("2nd_driver") || "2º Piloto");
    const speedLabel = LOC("speed") || "Velocidade";
    const isExpiring = driver.contractRemainingYears === 0 && driver.newTeam === "";

    return `
    <article class="driver-card ui-card">
        <header class="ui-card-header"><h1>${title}</h1></header>
        <div class="card-body driver-card-body">
            <img class="driver-card-portrait" src="img/drivers/${driver.image}.webp" onerror="this.onerror=null;this.src='img/drivers/generic.webp';" alt="${driver.name}">
            <button type="button" class="btn-driver-name view-driver" value="${driver.name}">
                ${createFlag(driver.country)} <span>${driver.name}</span>
            </button>
            <table class="bars-table">
                <tbody>
                    ${createStatBarRow(`${speedLabel}:`, driver.speed)}
                    ${createStatBarRow("Ritmo:", driver.pace)}
                    ${createStatBarRow("Constância:", driver.constancy)}
                    ${createStatBarRow("Experiência:", driver.experience)}
                    <tr>
                        <td class="stat-row-label">Condição:</td>
                        <td class="stat-row-value"><span class="badge-pill">${getCareerStage(driver)}</span></td>
                    </tr>
                </tbody>
            </table>
            ${isExpiring ? `<div class="contract-warning-pill">Contrato encerrando</div>` : ""}
        </div>
    </article>
    `;
}

function genPrincipalDriversHTML() {
    const el = document.querySelector("#principal-drivers");
    const team = game.teams[game.team];
    if (!el || !team) return;

    let html = "";
    [team.driver1, team.driver2].forEach((id, index) => {
        const driver = game.drivers[id];
        if (driver) {
            html += renderPrincipalDriverCard(driver, index);
        }
    });

    el.innerHTML = html;
}

function genSecondaryDriversHTML() {
    const el = document.querySelector("#test-drivers-container");
    const team = game.teams[game.team];
    if (!el || !team) return;

    const testDriver = game.drivers[team.test_driver];
    const testAbility = testDriver ? Math.round((testDriver.speed + testDriver.pace) / 2) : 0;
    const testTitle = LOC("test_driver") || "Piloto de Testes";

    let html = "";
    if (testDriver) {
        html += `
        <article id="test-driver" class="driver-card ui-card">
            <header class="ui-card-header"><h1>${testTitle}</h1></header>
            <div class="card-body driver-card-body">
                <img class="driver-card-portrait" src="img/drivers/${testDriver.image}.webp" onerror="this.onerror=null;this.src='img/drivers/generic.webp';" alt="${testDriver.name}">
                <button type="button" class="btn-driver-name view-driver" value="${testDriver.name}">
                    ${createFlag(testDriver.country)} <span>${testDriver.name}</span>
                </button>
                <table class="bars-table">
                    <tbody>
                        ${createStatBarRow("Hab. Média:", testAbility)}
                        ${createStatBarRow("Constância:", testDriver.constancy)}
                        ${createStatBarRow("Experiência:", testDriver.experience)}
                        <tr>
                            <td class="stat-row-label">Condição:</td>
                            <td class="stat-row-value"><span class="badge-pill">${getCareerStage(testDriver)}</span></td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </article>
        `;
    }

    let academyButtonsHTML = "";
    if (!team.driversAcademy || team.driversAcademy.length === 0) {
        academyButtonsHTML = `<p class="empty-state">Nenhum piloto na academia</p>`;
    } else {
        team.driversAcademy.forEach(id => {
            const driver = game.drivers[id];
            if (!driver) return;
            academyButtonsHTML += `
                <button type="button" class="btn-driver-name view-driver" value="${driver.name}">
                    ${createFlag(driver.country)} <span>${driver.name}</span>
                </button>
            `;
        });
    }

    html += `
        <article id="academy-drivers" class="driver-card ui-card">
            <header class="ui-card-header"><h1>Academia de Pilotos (${team.driversAcademy ? team.driversAcademy.length : 0})</h1></header>
            <div class="card-body academy-drivers-list">
                ${academyButtonsHTML}
            </div>
        </article>
    `;

    el.innerHTML = html;
}
