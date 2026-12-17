import { game } from "../../scripts/game.js";
import { NumberF } from "../../scripts/utils.js";
import { UpdateDataInfo } from "../../scripts/ui.js";
import { createStatBarRow, createSliderControl } from "../components/uiComponents.js";

export function initMenuCarDevelopment() {
    const container = document.querySelector("#menu-container");
    if (!container) return;

    container.insertAdjacentHTML("beforeend", `
    <div class="game-menu" id="menu-car-development">
        <div id="car-dev-left-col">
            <div id="car">
                <section id="car-info" class="ui-card"></section>
                <section id="chassis" class="ui-card"></section>
                <section id="engine" class="ui-card"></section>
            </div>
            <section id="new-car-container" class="ui-card"></section>
        </div>
        <section id="development" class="ui-card"></section>
    </div>
    `);
}

export function updateMenuCarDevelopment() {
    genCarHTML();
    genNewCarHTML();
    genDevelopmentHTML();
    bindDevelopmentSliders();
}

function genCarHTML() {
    const elCarInfo = document.querySelector("#car-info");
    const elChassis = document.querySelector("#chassis");
    const elEngine = document.querySelector("#engine");
    if (!elCarInfo || !elChassis || !elEngine) return;

    const team = game.teams[game.team];
    if (!team) return;
    const car = team.car;
    const engine = game.engines[team.engine];

    elCarInfo.innerHTML = `
        <header class="ui-card-header"><h1>Desempenho Geral</h1></header>
        <div class="card-body">
            <table class="bars-table">
                <tbody>
                    ${createStatBarRow("Curvas:", car.corners)}
                    ${createStatBarRow("Retas:", car.straights)}
                    ${createStatBarRow("Confiabilidade:", car.reliability)}
                </tbody>
            </table>
        </div>
    `;

    elChassis.innerHTML = `
        <header class="ui-card-header"><h1>Chassis</h1></header>
        <div class="card-body">
            <table class="bars-table">
                <tbody>
                    ${createStatBarRow("Aerodinâmica:", car.aerodynamic)}
                    ${createStatBarRow("Downforce:", car.downforce)}
                    ${createStatBarRow("Peso:", car.weight)}
                    ${createStatBarRow("Confiabilidade:", car.chassisReliability)}
                </tbody>
            </table>
        </div>
    `;

    elEngine.innerHTML = `
        <header class="ui-card-header"><h1>Motor</h1></header>
        <div class="card-body">
            <div class="engine-badge-header">
                <span class="badge-pill">${team.engine}</span>
            </div>
            <table class="bars-table">
                <tbody>
                    ${createStatBarRow("Potência:", engine.power)}
                    ${createStatBarRow("Dirigibilidade:", engine.drivability)}
                    ${createStatBarRow("Confiabilidade:", engine.reliability)}
                </tbody>
            </table>
        </div>
    `;
}

function genNewCarHTML() {
    const el = document.querySelector("#new-car-container");
    if (!el) return;

    const team = game.teams[game.team];
    if (!team) return;
    const newCar = team.newCar;

    let engineContractHTML = "";
    if ((team.engineContract >= 1 || team.newEngine) && team.newEngine) {
        engineContractHTML = `<span class="badge-value">${team.newEngine} (${team.newEngineContract} ${team.newEngineContract > 1 ? "Anos" : "Ano"})</span>`;
    } else if (team.engineContract >= 1) {
        engineContractHTML = `<span class="badge-value">${team.engine} (${team.engineContract} ${team.engineContract > 1 ? "Anos" : "Ano"})</span>`;
    } else if (team.engineContract < 0) {
        engineContractHTML = `<span class="badge-value">${team.engine} (Equipe de Fábrica)</span>`;
    } else {
        engineContractHTML = `<button type="button" class="select-engine btn-action-sm">Negociar Motor</button>`;
    }

    el.innerHTML = `
        <header class="ui-card-header"><h1>Projeto do Carro (${game.year + 1})</h1></header>
        <div class="card-body new-car-grid">
            <table id="new-car" class="bars-table">
                <tbody>
                    ${createStatBarRow("Aerodinâmica:", newCar.aerodynamic)}
                    ${createStatBarRow("Downforce:", newCar.downforce)}
                    ${createStatBarRow("Peso:", newCar.weight)}
                    ${createStatBarRow("Confiabilidade:", newCar.chassisReliability)}
                </tbody>
            </table>
            <div class="next-engine-box">
                <span class="next-engine-label">Fornecedor de Motor (${game.year + 1})</span>
                <div class="next-engine-action">${engineContractHTML}</div>
            </div>
        </div>
    `;
}

function genDevelopmentHTML() {
    const el = document.querySelector("#development");
    if (!el) return;

    const team = game.teams[game.team];
    if (!team) return;

    const nextRaceCost = (team.investments.aerodynamics + team.investments.downforce + team.investments.weight + team.investments.reliability) * 1000;

    let budgetCapRowsHTML = "";
    if (game.championship.budgetCap > 0) {
        const totalRaces = game.championship.tracks.length;
        const pastRaces = game.championship.actualRound - 1;
        const rawPrediction = pastRaces > 0 ? (team.totalInvestments / pastRaces) * totalRaces : 0;
        const safePrediction = Number.isFinite(rawPrediction) ? Math.round(rawPrediction) : 0;

        budgetCapRowsHTML = `
            <tr>
                <th class="total-investments">Previsão de Gastos:</th>
                <td id="budget-prediction"><strong>${NumberF(safePrediction * 1000, "ext-short", 0)}</strong></td>
            </tr>
            <tr>
                <th class="total-investments">Restante para o Teto:</th>
                <td id="budget-remaining"><strong>${NumberF((game.championship.budgetCap - team.totalInvestments) * 1000, "ext-short", 0)}</strong></td>
            </tr>
            <tr>
                <th class="total-investments">Teto de Gastos:</th>
                <td id="budget-cap"><strong>${NumberF(game.championship.budgetCap * 1000, "ext-short", 0)}</strong></td>
            </tr>
        `;
    }

    el.innerHTML = `
        <header class="ui-card-header"><h1>Foco & Investimentos de P&D</h1></header>
        <div class="card-body">
            <div class="dev-section-block">
                <h2 class="section-subtitle">Foco de Desenvolvimento</h2>
                ${createSliderControl({
                    id: "slider-dev-focus-actual-season",
                    label: "Temporada Atual",
                    min: 30,
                    max: 70,
                    step: 5,
                    value: team.devFocusActualSeason,
                    valueId: "dev-focus-actual",
                    formattedValue: `${team.devFocusActualSeason}%`
                })}
                ${createSliderControl({
                    id: "slider-dev-focus-next-season",
                    label: "Próxima Temporada",
                    min: 30,
                    max: 70,
                    step: 5,
                    value: team.devFocusNextSeason,
                    valueId: "dev-focus-next",
                    formattedValue: `${team.devFocusNextSeason}%`
                })}
            </div>

            <div class="dev-section-block" id="investments">
                <h2 class="section-subtitle">Investimentos por Corrida</h2>
                ${createSliderControl({
                    id: "slider-investment-aerodynamics",
                    label: "Aerodinâmica",
                    min: 500,
                    max: 5000,
                    step: 250,
                    value: team.investments.aerodynamics,
                    valueId: "investment-aerodynamics",
                    formattedValue: NumberF(team.investments.aerodynamics * 1000, "ext-short", 0)
                })}
                ${createSliderControl({
                    id: "slider-investment-downforce",
                    label: "Downforce",
                    min: 500,
                    max: 5000,
                    step: 250,
                    value: team.investments.downforce,
                    valueId: "investment-downforce",
                    formattedValue: NumberF(team.investments.downforce * 1000, "ext-short", 0)
                })}
                ${createSliderControl({
                    id: "slider-investment-weight",
                    label: "Redução de Peso",
                    min: 500,
                    max: 5000,
                    step: 250,
                    value: team.investments.weight,
                    valueId: "investment-weight",
                    formattedValue: NumberF(team.investments.weight * 1000, "ext-short", 0)
                })}
                ${createSliderControl({
                    id: "slider-investment-reliability",
                    label: "Confiabilidade",
                    min: 500,
                    max: 5000,
                    step: 250,
                    value: team.investments.reliability,
                    valueId: "investment-reliability",
                    formattedValue: NumberF(team.investments.reliability * 1000, "ext-short", 0)
                })}
            </div>

            <table class="modern-table dev-summary-table">
                <tbody>
                    <tr>
                        <th class="total-investments">Custo na Próxima Corrida:</th>
                        <td id="race-total-investment"><strong>${NumberF(nextRaceCost, "ext-short", 0)}</strong></td>
                    </tr>
                    <tr>
                        <th class="total-investments">Gasto Acumulado no Ano:</th>
                        <td id="total-investment"><strong>${NumberF(team.totalInvestments * 1000, "ext-short", 0)}</strong></td>
                    </tr>
                    ${budgetCapRowsHTML}
                </tbody>
            </table>
        </div>
    `;
}

function bindDevelopmentSliders() {
    document.querySelectorAll("#menu-car-development .slider").forEach(slider => {
        slider.addEventListener("input", () => {
            UpdateDataInfo(slider.id);
        });
    });
}
