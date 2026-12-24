// Reusable country catalog cards with links to their documentation views.

import { renderIcon } from "../core/icons.js";
import { escapeHtml } from "../core/dom.js";

export function buildCountryCardsHtml(countries, ctaLabel = "Ver docs") {
  if (!countries.length) {
    return `<div class="empty-card">No se encontraron países que coincidan con tu búsqueda.</div>`;
  }

  return countries
    .map(
      (c) => `
      <a href="docs.html?country=${encodeURIComponent(c.id)}" class="country-card">
        <div class="country-card-cover" ${c.image ? `style="background-image:url('${escapeHtml(c.image)}')"` : ""}>
          <img class="flag-img-lg" src="${escapeHtml(c.flag)}" alt="Bandera de ${escapeHtml(c.name)}" loading="lazy" />
          ${c.name_native ? `<span class="native-badge">${escapeHtml(c.name_native)}</span>` : ""}
        </div>
        <div class="country-card-body">
          <div class="country-card-title">
            <h3>${escapeHtml(c.name)}</h3>
            <span class="muted mono small">${escapeHtml(c.name_en)}</span>
          </div>
          <p class="muted small">${escapeHtml(c.description)}</p>
          <div class="endpoint-pills">
            ${c.endpoints.map((ep) => `<span class="ep-pill">${escapeHtml(ep.title)}</span>`).join("")}
          </div>
          <div class="country-card-foot mono small">
            <span>${c.endpoints.length} endpoints GET</span>
            <span class="card-cta">${escapeHtml(ctaLabel)} ${renderIcon("arrowRight", 14)}</span>
          </div>
        </div>
      </a>
    `
    )
    .join("");
}
