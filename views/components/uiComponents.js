import { accentsTidy } from "../../scripts/utils.js";
import { starsRating } from "../../scripts/ui.js";

/**
 * Creates a standardized UI Card HTML block.
 */
export function createCard({ id = "", title = "", bodyHTML = "", footerHTML = "", extraClass = "" }) {
    const idAttr = id ? `id="${id}"` : "";
    return `
    <section ${idAttr} class="ui-card ${extraClass}">
        ${title ? `<header class="ui-card-header"><h1>${title}</h1></header>` : ""}
        <div class="card-body">
            ${bodyHTML}
        </div>
        ${footerHTML ? `<footer class="card-footer-actions">${footerHTML}</footer>` : ""}
    </section>
    `;
}

/**
 * Renders a centered progress bar with non-clipping text overlay.
 */
export function createProgressBar(value, customLabel = null) {
    const pct = Math.max(0, Math.min(100, Math.round(Number(value) || 0)));
    const label = customLabel !== null ? customLabel : `${pct}%`;
    return `
    <div class="progress-bar-background">
        <div class="progress-bar" style="width: ${pct}%;"></div>
        <span class="progress-bar-label">${label}</span>
    </div>
    `;
}

/**
 * Renders a table row with a label and a progress bar.
 */
export function createStatBarRow(label, value, customLabel = null) {
    return `
    <tr>
        <td class="stat-row-label">${label}</td>
        <td class="stat-row-value">${createProgressBar(value, customLabel)}</td>
    </tr>
    `;
}

/**
 * Renders a table row with a label and text/HTML content.
 */
export function createKeyValueRow(label, contentHTML, valueClass = "") {
    return `
    <tr>
        <th>${label}</th>
        <td class="${valueClass}">${contentHTML}</td>
    </tr>
    `;
}

/**
 * Renders a compact metric box (label on top, highlighted value below).
 */
export function createMetricBox({ id = "", label = "", valueHTML = "", extraClass = "" }) {
    const idAttr = id ? `id="${id}"` : "";
    return `
    <div class="stat-metric-box ${extraClass}">
        <span class="stat-metric-label">${label}</span>
        <h2 ${idAttr}>${valueHTML}</h2>
    </div>
    `;
}

/**
 * Renders a country flag image tag.
 */
export function createFlag(countryCode) {
    if (!countryCode) return "";
    return `<img class="country-flag" src="img/flags/${accentsTidy(countryCode)}.webp" alt="${countryCode}">`;
}

/**
 * Renders a clickable entity button (driver, engineer, employees) that works with global handleClassClick.
 */
export function createEntityButton({ actionClass, value, label, country = "", extraClass = "" }) {
    return `
    <button type="button" class="${actionClass} ${extraClass}" value="${value}">
        ${country ? createFlag(country) : ""}
        <span>${label}</span>
    </button>
    `;
}

/**
 * Renders a range slider row for tables or cards.
 */
export function createSliderControl({ id, label, min, max, step, value, valueId, formattedValue }) {
    return `
    <div class="slider-control-group">
        <div class="slider-control-header">
            <span class="slider-control-label">${label}</span>
            <span class="slider-control-value" id="${valueId}">${formattedValue}</span>
        </div>
        <div class="slidercontainer">
            <input id="${id}" class="slider" type="range" min="${min}" max="${max}" step="${step}" value="${value}">
        </div>
    </div>
    `;
}

/**
 * Renders star ratings wrapper.
 */
export function createStarsBadge(rating) {
    return `<div class="stars-box">${starsRating(rating)}</div>`;
}
