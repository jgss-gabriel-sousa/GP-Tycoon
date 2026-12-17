import { game } from "../../scripts/game.js";
import { createFlag, createProgressBar } from "../components/uiComponents.js";

export function initMenuRaceStrategy() {
    const container = document.querySelector("#menu-container");
    if (!container) return;

    container.insertAdjacentHTML("beforeend", `
    <div class="game-menu" id="menu-race-strategy">
        <section id="strategy-circuit-panel" class="ui-card"></section>
        <section id="strategy-setup-panel" class="ui-card"></section>
        <section id="strategy-calendar-panel" class="ui-card"></section>
    </div>
    `);
}

function renderDriverStrategyBox(driver, defaultTire = "S") {
    const name = driver ? driver.name : "Piloto";
    const country = driver ? driver.country : "BR";
    const tires = ["S", "M", "H", "W"];

    const tireBadgesHTML = tires.map(t => `
        <span class="tire-badge tire-${t.toLowerCase()} ${t === defaultTire ? "active" : ""}">${t}</span>
    `).join("");

    return `
    <div class="strategy-driver-box">
        <h2>${createFlag(country)} <span>${name}</span></h2>
        <div class="strategy-field">
            <label>Composto Inicial:</label>
            <div class="tire-selector-group">
                ${tireBadgesHTML}
            </div>
        </div>
        <div class="strategy-field">
            <label>Estilo de Pilotagem:</label>
            <select class="modern-select" disabled>
                <option>Equilibrado (Padrão)</option>
                <option>Agressivo / Ataque</option>
                <option>Conservador / Pneus</option>
            </select>
        </div>
        <div class="strategy-field">
            <label>Acerto Aerodinâmico:</label>
            <select class="modern-select" disabled>
                <option>Automático (Engenheiro)</option>
            </select>
        </div>
    </div>
    `;
}

export function updateMenuRaceStrategy() {
    const circuitPanel = document.querySelector("#strategy-circuit-panel");
    const setupPanel = document.querySelector("#strategy-setup-panel");
    const calendarPanel = document.querySelector("#strategy-calendar-panel");
    if (!circuitPanel || !setupPanel || !calendarPanel) return;

    const team = game.teams[game.team];
    const tracks = game.championship.tracks;
    const round = game.championship.actualRound;

    if (round <= tracks.length) {
        const trackName = tracks[round - 1];
        const circuit = game.circuits[trackName];
        let trackStyle = "Equilibrado";
        if (circuit.straights > 60) trackStyle = "Alta Velocidade (Retas)";
        else if (circuit.straights < 40) trackStyle = "Alta Pressão Aerodinâmica (Curvas)";

        circuitPanel.innerHTML = `
            <header class="ui-card-header"><h1>GP Atual • Etapa ${round}/${tracks.length}</h1></header>
            <div class="card-body strategy-track-overview">
                <div class="track-header-badge">
                    ${createFlag(circuit.country)}
                    <h2>GP ${trackName}</h2>
                </div>
                <div class="track-visual-box">
                    <img class="track-map-lg" src="img/ui/tracks/${circuit.circuit.toLowerCase()}.png" alt="${circuit.circuit}">
                    <h3>${circuit.circuit}</h3>
                    <span class="badge-pill">${trackStyle}</span>
                </div>
                <table class="modern-table">
                    <tbody>
                        <tr>
                            <th>Voltas:</th>
                            <td><strong>${circuit.laps}</strong></td>
                        </tr>
                        <tr>
                            <th>Exigência em Retas:</th>
                            <td>${createProgressBar(circuit.straights)}</td>
                        </tr>
                        <tr>
                            <th>Exigência em Curvas:</th>
                            <td>${createProgressBar(circuit.corners)}</td>
                        </tr>
                        <tr>
                            <th>Chance de Chuva:</th>
                            <td><strong>${circuit.rainChance}%</strong></td>
                        </tr>
                    </tbody>
                </table>
            </div>
        `;
    } else {
        circuitPanel.innerHTML = `
            <header class="ui-card-header"><h1>Fim de Temporada</h1></header>
            <div class="card-body">
                <p class="empty-state">Todas as corridas da temporada ${game.year} foram concluídas.</p>
            </div>
        `;
    }

    const d1 = team ? game.drivers[team.driver1] : null;
    const d2 = team ? game.drivers[team.driver2] : null;

    setupPanel.innerHTML = `
        <header class="ui-card-header"><h1>Planejamento & Estratégia de Corrida</h1></header>
        <div class="card-body">
            <div class="strategy-drivers-grid">
                ${renderDriverStrategyBox(d1, "S")}
                ${renderDriverStrategyBox(d2, "M")}
            </div>
            <p class="info-note">As configurações estratégicas detalhadas pré-corrida são gerenciadas automaticamente pela equipe de engenharia ou durante a simulação ao vivo.</p>
        </div>
    `;

    let calendarRows = "";
    tracks.forEach((tName, idx) => {
        const c = game.circuits[tName];
        const isCurrent = idx + 1 === round;
        const isPast = idx + 1 < round;
        const winner = game.championship.results[tName] ? game.championship.results[tName][0] : (isCurrent ? "Próxima Etapa" : "A disputar");
        const statusClass = isCurrent ? "row-highlight-current" : (isPast ? "row-completed" : "");

        calendarRows += `
            <tr class="${statusClass}">
                <td>#${idx + 1}</td>
                <td style="text-align: start;">${createFlag(c.country)} GP ${tName}</td>
                <td>${c.circuit}</td>
                <td>${c.laps} vts</td>
                <td><strong>${winner}</strong></td>
            </tr>
        `;
    });

    calendarPanel.innerHTML = `
        <header class="ui-card-header"><h1>Calendário da Temporada ${game.year}</h1></header>
        <div class="card-body scrollable-panel">
            <table class="modern-table compact-table">
                <thead>
                    <tr>
                        <th>#</th>
                        <th>Grande Prêmio</th>
                        <th>Circuito</th>
                        <th>Voltas</th>
                        <th>Vencedor / Status</th>
                    </tr>
                </thead>
                <tbody>
                    ${calendarRows}
                </tbody>
            </table>
        </div>
    `;
}
