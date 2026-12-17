import { game } from "../../scripts/game.js";
import { NumberF } from "../../scripts/utils.js";
import { viewFinancialReport } from "../viewFinancialReport.js";
import { viewFinancialBalance } from "../viewFinancialBalance.js";
import { viewBank } from "../viewBank.js";
import { viewSponsors } from "../viewSponsors.js";
import { createMetricBox } from "../components/uiComponents.js";

export function initMenuFinances() {
    const container = document.querySelector("#menu-container");
    if (!container) return;

    container.insertAdjacentHTML("beforeend", `
    <div class="game-menu" id="menu-finances">
        <section id="finances-summary-panel" class="ui-card"></section>
        <section id="finances-sponsors-panel" class="ui-card"></section>
        <section id="finances-bank-panel" class="ui-card"></section>
    </div>
    `);
}

export function updateMenuFinances() {
    const summaryPanel = document.querySelector("#finances-summary-panel");
    const sponsorsPanel = document.querySelector("#finances-sponsors-panel");
    const bankPanel = document.querySelector("#finances-bank-panel");
    if (!summaryPanel || !sponsorsPanel || !bankPanel) return;

    const team = game.teams[game.team];
    if (!team) return;

    const profitsList = ["Prize per Point", "Prize per Place", "Major Sponsor", "Sponsors", "Factory Sponsor"];
    let profits = 0;
    profitsList.forEach(k => { profits += (team.financialReport[k] || 0); });

    const expensesList = ["Drivers", "Drivers Academy", "Engineers", "Employees", "Development Investments", "Engine", "Fines", "Constructions", "Loan Payment"];
    let expenses = 0;
    expensesList.forEach(k => { expenses += (team.financialReport[k] || 0); });

    const balance = team.financialReport["Balance"] || 0;

    summaryPanel.innerHTML = `
        <header class="ui-card-header"><h1>Resumo Financeiro (${game.year})</h1></header>
        <div class="card-body">
            <div class="stat-boxes-row">
                ${createMetricBox({ label: "Caixa Atual", valueHTML: NumberF(team.cash * 1000, "ext", 0) })}
                ${createMetricBox({
                    label: "Balanço da Temporada",
                    valueHTML: `<span style="color: ${balance >= 0 ? '#2e7d32' : '#c62828'};">${NumberF(balance * 1000, "ext", 0)}</span>`
                })}
            </div>

            <table class="modern-table">
                <tbody>
                    <tr>
                        <th>Receitas Acumuladas:</th>
                        <td style="color: #2e7d32; font-weight: bold;">+ ${NumberF(profits * 1000, "ext", 0)}</td>
                    </tr>
                    <tr>
                        <th>Despesas Acumuladas:</th>
                        <td style="color: #c62828; font-weight: bold;">- ${NumberF(Math.abs(expenses) * 1000, "ext", 0)}</td>
                    </tr>
                    <tr>
                        <th>Gastos c/ Desenvolvimento:</th>
                        <td><strong>${NumberF(team.totalInvestments * 1000, "ext-short", 0)} / ${NumberF(game.championship.budgetCap * 1000, "ext-short", 0)}</strong></td>
                    </tr>
                </tbody>
            </table>
        </div>
        <footer class="card-footer-actions">
            <button type="button" id="btn-fin-report-open" class="btn-primary-action">
                <img src="./img/ui/money.png"> Relatório Detalhado
            </button>
            <button type="button" id="btn-fin-balance-open" class="btn-primary-action">
                <img src="./img/ui/standings.png"> Gráficos de Balanço
            </button>
        </footer>
    `;

    const totalSponsorsRace = (team.sponsor_value * team.sponsors.length) + team.majorSponsor_value + team.factorySponsor_value;

    let secondarySponsorsHTML = "";
    for (let i = 0; i < 3; i++) {
        const sp = team.sponsors[i];
        if (sp) {
            secondarySponsorsHTML += `
                <div class="mini-sponsor-card">
                    <img src="./img/sponsors/${sp}.webp" alt="${sp}">
                    <span>${sp}</span>
                </div>
            `;
        } else {
            secondarySponsorsHTML += `
                <div class="mini-sponsor-card empty">
                    <img src="./img/sponsors/no_sponsor.webp" alt="Vazio">
                    <span>Vago</span>
                </div>
            `;
        }
    }

    sponsorsPanel.innerHTML = `
        <header class="ui-card-header"><h1>Patrocinadores & Receitas</h1></header>
        <div class="card-body">
            <div class="major-sponsor-banner">
                <span class="stat-metric-label">Patrocinador Master</span>
                ${team.majorSponsor ? `
                    <img src="./img/sponsors/${team.majorSponsor}.webp" alt="${team.majorSponsor}">
                    <h3>${team.majorSponsor}</h3>
                    <p>${NumberF(team.majorSponsor_value * 1000, "ext", 0)} / corrida</p>
                ` : `<p class="empty-state">Sem Patrocinador Master</p>`}
            </div>

            <div class="secondary-sponsors-row">
                ${secondarySponsorsHTML}
            </div>

            <table class="modern-table">
                <tbody>
                    <tr>
                        <th>Receita Total por Corrida:</th>
                        <td><strong>${NumberF(totalSponsorsRace * 1000, "ext", 0)}</strong></td>
                    </tr>
                    <tr>
                        <th>Apoio de Fábrica:</th>
                        <td>${NumberF(team.factorySponsor_value * 1000, "ext", 0)}</td>
                    </tr>
                </tbody>
            </table>
        </div>
        <footer class="card-footer-actions">
            <button type="button" id="btn-fin-sponsors-open" class="btn-primary-action">
                <img src="./img/ui/advertising.png"> Gerenciar Patrocinadores
            </button>
        </footer>
    `;

    let loanTotal = 0;
    let installmentsTotal = 0;
    if (team.bank && team.bank.loans) {
        team.bank.loans.forEach(l => {
            loanTotal += l.value;
            installmentsTotal += l.installmentsValue;
        });
    }

    bankPanel.innerHTML = `
        <header class="ui-card-header"><h1>Banco & Crédito</h1></header>
        <div class="card-body">
            <table class="modern-table">
                <tbody>
                    <tr>
                        <th>Linha de Crédito Disponível:</th>
                        <td><strong>${NumberF((team.bank ? team.bank.credit : 0) * 1000, "ext-short", 0)}</strong></td>
                    </tr>
                    <tr>
                        <th>Taxa de Juros:</th>
                        <td>${team.bank ? team.bank.loanInterestRate : 1.5}% por corrida</td>
                    </tr>
                    <tr>
                        <th>Dívida Ativa Total:</th>
                        <td><strong>${NumberF(loanTotal, "ext-short", 0)}</strong></td>
                    </tr>
                    <tr>
                        <th>Parcela por Corrida:</th>
                        <td>${NumberF(installmentsTotal * 1000, "ext-short", 0)}</td>
                    </tr>
                    <tr>
                        <th>Empréstimos Ativos:</th>
                        <td>${team.bank && team.bank.loans ? team.bank.loans.length : 0} contrato(s)</td>
                    </tr>
                </tbody>
            </table>
        </div>
        <footer class="card-footer-actions">
            <button type="button" id="btn-fin-bank-open" class="btn-primary-action">
                <img src="./img/ui/loan.png"> Acessar Banco & Empréstimos
            </button>
        </footer>
    `;

    const btnReport = document.querySelector("#btn-fin-report-open");
    if (btnReport) btnReport.addEventListener("click", () => viewFinancialReport(game.team));

    const btnBalance = document.querySelector("#btn-fin-balance-open");
    if (btnBalance) btnBalance.addEventListener("click", () => viewFinancialBalance(game.team, false));

    const btnSponsors = document.querySelector("#btn-fin-sponsors-open");
    if (btnSponsors) btnSponsors.addEventListener("click", () => viewSponsors());

    const btnBank = document.querySelector("#btn-fin-bank-open");
    if (btnBank) btnBank.addEventListener("click", () => viewBank());
}
