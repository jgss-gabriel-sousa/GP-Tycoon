import { game } from "../../scripts/game.js";
import { starsRating } from "../../scripts/ui.js";
import { NumberF } from "../../scripts/utils.js";
import { createMetricBox } from "../components/uiComponents.js";

export function initMenuRegulations() {
    const container = document.querySelector("#menu-container");
    if (!container) return;

    container.insertAdjacentHTML("beforeend", `
    <div class="game-menu" id="menu-regulations">
        <section id="regulations-rules-panel" class="ui-card"></section>
        <section id="regulations-politics-panel" class="ui-card"></section>
    </div>
    `);
}

export function updateMenuRegulations() {
    const rulesPanel = document.querySelector("#regulations-rules-panel");
    const politicsPanel = document.querySelector("#regulations-politics-panel");
    if (!rulesPanel || !politicsPanel) return;

    const team = game.teams[game.team];
    if (!team) return;

    const pts = game.championship.pointsSystem || [];
    let ptsBadges = "";
    pts.forEach((p, idx) => {
        ptsBadges += `<div class="pts-pos-badge"><span>${idx + 1}º</span><strong>${p} pts</strong></div>`;
    });

    rulesPanel.innerHTML = `
        <header class="ui-card-header"><h1>Regulamento Desportivo & Financeiro (${game.year})</h1></header>
        <div class="card-body">
            <table class="modern-table">
                <tbody>
                    <tr>
                        <th>Teto Orçamentário (Cost Cap):</th>
                        <td><strong>${game.championship.budgetCap > 0 ? NumberF(game.championship.budgetCap * 1000, "ext", 0) : "Sem Limite"}</strong></td>
                    </tr>
                    <tr>
                        <th>Total de Etapas no Calendário:</th>
                        <td>${game.championship.tracks.length} Grandes Prêmios</td>
                    </tr>
                    <tr>
                        <th>Equipes Inscritas:</th>
                        <td>${game.championship.teams.length} Construtores (${game.championship.teams.length * 2} Carros)</td>
                    </tr>
                    <tr>
                        <th>Formato de Classificação:</th>
                        <td>Eliminatório em 3 Sessões (Q1, Q2 e Q3)</td>
                    </tr>
                    <tr>
                        <th>Compostos de Pneus Homologados:</th>
                        <td>Macio (S), Médio (M), Duro (H) e Chuva (W)</td>
                    </tr>
                </tbody>
            </table>

            <h2 class="section-subtitle">Sistema de Pontuação Oficial</h2>
            <div class="points-grid-row">
                ${ptsBadges}
            </div>
        </div>
    `;

    politicsPanel.innerHTML = `
        <header class="ui-card-header"><h1>Comissão da F1 & Votações</h1></header>
        <div class="card-body">
            <div class="stat-boxes-row">
                ${createMetricBox({ label: `Força Política (${game.team})`, valueHTML: `${team.politicalForce} / 10` })}
                <div class="stat-metric-box">
                    <span class="stat-metric-label">Influência na FIA</span>
                    <div class="stars-box">${starsRating(team.politicalReputation || 3)}</div>
                </div>
            </div>

            <div class="voting-placeholder-box">
                <h2>Sessão de Votação da Temporada</h2>
                <p>Nenhuma proposta de alteração técnica ou desportiva está aberta para votação na comissão neste momento.</p>
                <div class="voting-proposals-preview">
                    <div class="proposal-item disabled">
                        <span class="proposal-tag">Próxima Temporada</span>
                        <strong>Revisão do Teto de Gastos & Distribuição de Prêmios</strong>
                        <small>Aguardando abertura do conselho de equipes</small>
                    </div>
                    <div class="proposal-item disabled">
                        <span class="proposal-tag">Regulamento Técnico</span>
                        <strong>Padronização de Componentes & Pacote Aerodinâmico</strong>
                        <small>Aguardando abertura do conselho de equipes</small>
                    </div>
                </div>
            </div>
        </div>
    `;
}
