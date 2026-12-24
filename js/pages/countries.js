// Country catalog view: combines index data with cards and client-side filters.

import { renderIcon } from "../core/icons.js";
import { filterCountries } from "../core/dom.js";
import { buildCountryCardsHtml } from "../components/countryCards.js";

export function renderCountriesView(container, catalog) {
  const totalEndpoints = catalog.countries.reduce((acc, c) => acc + c.endpoints.length, 0);

  container.innerHTML = `
    <div class="page-header">
      <span class="eyebrow">CATÁLOGO</span>
      <h1>Países disponibles</h1>
      <p class="lead">Explora cada colección por país. Actualmente hay <strong>${catalog.countries.length}</strong> ${catalog.countries.length === 1 ? "país activo" : "países activos"} con <strong>${totalEndpoints}</strong> endpoints públicos en JSON.</p>
    </div>

    <div class="page-toolbar">
      <div class="catalog-search" style="flex:1;max-width:380px;">
        <span class="sidebar-search-icon">${renderIcon("search", 14)}</span>
        <input id="page-countries-search" type="search" class="sidebar-search" placeholder="Buscar por país, idioma o endpoint..." autocomplete="off" />
      </div>
      <span id="countries-count-pill" class="status-pill meta">${catalog.countries.length} ${catalog.countries.length === 1 ? "resultado" : "resultados"}</span>
    </div>

    <div id="page-countries-grid" class="cards-grid">${buildCountryCardsHtml(catalog.countries)}</div>

    <div class="info-banner" style="margin-top:28px;">
      <div>
        <h3>¿Quieres ver todos los endpoints en una sola lista?</h3>
        <p class="muted small">Consulta la tabla unificada para buscar y copiar cualquier URL al instante.</p>
      </div>
      <a href="endpoints.html" class="btn-secondary">${renderIcon("code", 15)} Ver todos los endpoints</a>
    </div>
  `;

  const gridEl = container.querySelector("#page-countries-grid");
  const countPill = container.querySelector("#countries-count-pill");

  container.querySelector("#page-countries-search")?.addEventListener("input", (e) => {
    const filtered = filterCountries(catalog.countries, e.target.value);
    gridEl.innerHTML = buildCountryCardsHtml(filtered);
    countPill.textContent = `${filtered.length} ${filtered.length === 1 ? "resultado" : "resultados"}`;
  });
}
