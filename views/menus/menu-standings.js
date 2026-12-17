import { game } from "../../scripts/game.js";
import { createFlag } from "../components/uiComponents.js";

export function initMenuStandings() {
    game.championship.CreateStandings();

    const container = document.querySelector("#menu-container");
    if (!container) return;

    container.insertAdjacentHTML("beforeend", `
    <div class="game-menu" id="menu-standings">
        <section id="drivers-standings-container" class="ui-card"></section>
        <section id="teams-standings-container" class="ui-card"></section>
    </div>
    `);
}

export function updateMenuStandings() {
    game.championship.CreateStandings();

    const driverStandingsElement = document.querySelector("#drivers-standings-container");
    const teamStandingsElement = document.querySelector("#teams-standings-container");
    if (!driverStandingsElement || !teamStandingsElement) return;

    let trackHeadersHTML = "";
    game.championship.tracks.forEach(circuit => {
        const c = game.circuits[circuit];
        trackHeadersHTML += `<th>${createFlag(c.country)}<br>${c.abbrev}</th>`;
    });

    let driverRowsHTML = "";
    let pos = 1;
    game.championship.standings.forEach(e => {
        const driverName = e[0];
        const points = e[1];
        const driverObj = game.drivers[driverName];
        const teamName = driverObj.team;
        const teamObj = game.teams[teamName];

        driverRowsHTML += `
        <tr>
            <td>${pos}º</td>
            <td>${driverName}</td>
            <td>${createFlag(driverObj.country)}</td> 
            <td style="background-color: ${teamObj.result_bg_color}; color: ${teamObj.result_font_color}; font-weight: 700;">${teamName}</td>
        `;

        game.championship.tracks.forEach(track => {
            let finishPos = "Ret";

            if (game.championship.results[track]) {
                for (let i = 0; i < game.championship.results[track].length; i++) {
                    if (game.championship.results[track][i] === driverName) {
                        finishPos = (i + 1).toString();
                        break;
                    }
                }
                if (finishPos === "1") driverRowsHTML += `<td class="first-position">${finishPos}</td>`;
                else if (finishPos === "2") driverRowsHTML += `<td class="second-position">${finishPos}</td>`;
                else if (finishPos === "3") driverRowsHTML += `<td class="third-position">${finishPos}</td>`;
                else if (finishPos === "Ret") driverRowsHTML += `<td class="retired-position">${finishPos}</td>`;
                else if (Number(finishPos) <= game.championship.pointsSystem.length)
                    driverRowsHTML += `<td class="scorer-position">${finishPos}</td>`;
                else driverRowsHTML += `<td class="non-scorer-position">${finishPos}</td>`;
            } else {
                driverRowsHTML += `<td></td>`;
            }
        });

        if (pos === 1) driverRowsHTML += `<td class="first-position">${points}</td>`;
        else if (pos === 2) driverRowsHTML += `<td class="second-position">${points}</td>`;
        else if (pos === 3) driverRowsHTML += `<td class="third-position">${points}</td>`;
        else driverRowsHTML += `<td>${points}</td>`;

        driverRowsHTML += `</tr>`;
        pos++;
    });

    driverStandingsElement.innerHTML = `
        <header class="ui-card-header"><h1>Campeonato de Pilotos (${game.year})</h1></header>
        <div id="season-overview" class="card-body scrollable-x">
            <table>
                <thead>
                    <tr>
                        <th>Pos</th>
                        <th>Piloto</th>
                        <th>País</th>
                        <th>Equipe</th>
                        ${trackHeadersHTML}
                        <th>Pts</th>
                    </tr>
                </thead>
                <tbody>
                    ${driverRowsHTML}
                </tbody>
            </table>
        </div>
    `;

    let teamRowsHTML = "";
    pos = 1;
    game.championship.teamStandings.forEach(e => {
        const teamName = e[0];
        const teamObj = game.teams[teamName];
        teamRowsHTML += `
        <tr>
            <td>${pos++}º</td>  
            <td style="background-color: ${teamObj.result_bg_color}; color: ${teamObj.result_font_color}; font-weight: 700;">${teamName}</td>
            <td>${createFlag(teamObj.country)}</td>  
            <td>${teamObj.engine}</td>
            <td><strong>${e[1]}</strong></td>
            <td>${e[2]}</td>
            <td>${e[3]}</td>
        </tr>`;
    });

    teamStandingsElement.innerHTML = `
        <header class="ui-card-header"><h1>Campeonato de Construtores (${game.year})</h1></header>
        <div class="card-body">
            <table id="team-standings">
                <thead>
                    <tr>
                        <th>Pos</th>
                        <th>Equipe</th>
                        <th>País</th>
                        <th>Motor</th>
                        <th>Pontos</th>
                        <th>Vitórias</th>
                        <th>Pódios</th>
                    </tr>
                </thead>
                <tbody>
                    ${teamRowsHTML}
                </tbody>
            </table>
        </div>
    `;
}
