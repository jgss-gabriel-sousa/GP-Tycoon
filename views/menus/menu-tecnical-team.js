import { game } from "../../scripts/game.js";
import { NumberF } from "../../scripts/utils.js";
import { createFlag, createProgressBar, createMetricBox } from "../components/uiComponents.js";

export function initMenuTechnicalTeam() {
    const container = document.querySelector("#menu-container");
    if (!container) return;

    container.insertAdjacentHTML("beforeend", `
    <div class="game-menu" id="menu-tecnical-team">
        <section id="tech-staff-panel" class="ui-card"></section>
        <section id="tech-dept-panel" class="ui-card"></section>
    </div>
    `);
}

export function updateMenuTechnicalTeam() {
    const staffPanel = document.querySelector("#tech-staff-panel");
    const deptPanel = document.querySelector("#tech-dept-panel");
    if (!staffPanel || !deptPanel) return;

    const team = game.teams[game.team];
    if (!team) return;

    const roles = [
        { key: "teamPrincipal", label: "Chefe de Equipe", isDirect: true },
        { key: "technicalDirector", label: "Diretor Técnico", isDirect: false },
        { key: "chiefDesigner", label: "Designer Chefe", isDirect: false },
        { key: "chiefAerodynamicist", label: "Aerodinamicista Chefe", isDirect: false },
        { key: "chiefEngineering", label: "Engenheiro Chefe", isDirect: false }
    ];

    let staffRowsHTML = "";
    roles.forEach(role => {
        const engName = role.isDirect ? team.teamPrincipal : team.engineers[role.key];
        const engObj = engName ? game.engineers[engName] : null;

        if (engName && engObj) {
            staffRowsHTML += `
            <tr>
                <th>${role.label}:</th>
                <td>
                    <button type="button" class="btn-eng-name view-eng" value="${engName}">
                        ${createFlag(engObj.country)} <span>${engName}</span>
                    </button>
                </td>
                <td>
                    <div class="eng-mini-stats">
                        <span title="Aerodinâmica">AERO <strong>${engObj.aero}</strong></span>
                        <span title="Engenharia">ENG <strong>${engObj.eng}</strong></span>
                        <span title="Administração">ADM <strong>${engObj.adm}</strong></span>
                    </div>
                </td>
            </tr>`;
        } else {
            staffRowsHTML += `
            <tr>
                <th>${role.label}:</th>
                <td colspan="2">
                    <button type="button" class="market-eng btn-action-sm">Contratar</button>
                </td>
            </tr>`;
        }
    });

    staffPanel.innerHTML = `
        <header class="ui-card-header"><h1>Corpo Técnico & Liderança</h1></header>
        <div class="card-body">
            <table id="engineers-name" class="modern-table">
                <tbody>
                    ${staffRowsHTML}
                </tbody>
            </table>
        </div>
        <footer class="card-footer-actions">
            <button type="button" class="market-eng btn-primary-action">
                <img src="./img/ui/market-eng.png"> Mercado de Engenheiros
            </button>
        </footer>
    `;

    const capacity = team.factories * 250;
    const capacityPct = Math.min(100, Math.round((team.employees / capacity) * 100));

    deptPanel.innerHTML = `
        <header class="ui-card-header"><h1>Infraestrutura & Capacidade</h1></header>
        <div class="card-body">
            <div id="dev-pts" class="stat-boxes-row">
                ${createMetricBox({ id: "aero-pts-value", label: "Pontos de Aerodinâmica", valueHTML: team.aeroPts })}
                ${createMetricBox({ id: "eng-pts-value", label: "Pontos de Engenharia", valueHTML: team.engPts })}
            </div>

            <table class="modern-table">
                <tbody>
                    <tr>
                        <th>Empregados Ativos:</th>
                        <td>
                            <button type="button" class="btn-eng-name view-employees" value="${team.name}">
                                <span>${NumberF(team.employees, "", 0)} / ${capacity} (Nível ${team.factories})</span>
                            </button>
                        </td>
                    </tr>
                    <tr>
                        <th>Ocupação da Fábrica:</th>
                        <td>${createProgressBar(capacityPct)}</td>
                    </tr>
                    <tr>
                        <th>Moral da Equipe:</th>
                        <td>${createProgressBar(team.teamMorale)}</td>
                    </tr>
                </tbody>
            </table>
        </div>
        <footer class="card-footer-actions">
            <button type="button" class="view-employees btn-primary-action" value="${team.name}">
                Gerenciar Fábrica & Empregados
            </button>
        </footer>
    `;
}
