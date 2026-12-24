// Endpoint reference: normalizes catalog routes and filters the table locally.

import { renderIcon } from "../core/icons.js";
import { toAbsoluteUrl, escapeHtml, copyText } from "../core/dom.js";

import { countryHref } from "../components/sidebar.js";

export function renderEndpointsView(container, catalog) {
  const allEndpoints = [
    {
      countryId: null,
      countryName: "Global",
      flag: null,
      method: "GET",
      title: "Catálogo maestro (index.json)",
      path: "mock/v1/index.json",
      description: "Índice general con versión, licencia, repositorio, países y lista de endpoints.",
    },
    ...catalog.countries.flatMap((c) =>
      c.endpoints.map((ep) => ({ ...ep, countryId: c.id, countryName: c.name, flag: c.flag }))
    ),
  ];

  const countryFilters = [
    { id: "all", label: "Todos" },
    ...catalog.countries.map((c) => ({ id: c.id, label: c.name })),
  ];

  let activeFilter = "all";
  let searchQuery = "";

  const getFiltered = () => {
    const q = searchQuery.trim().toLowerCase();
    return allEndpoints.filter((ep) => {
      if (activeFilter !== "all" && ep.countryId !== activeFilter) return false;
      if (!q) return true;
      return (
        ep.title.toLowerCase().includes(q) ||
        ep.path.toLowerCase().includes(q) ||
        ep.description.toLowerCase().includes(q) ||
        ep.countryName.toLowerCase().includes(q)
      );
    });
  };

  const buildRowsHtml = (list) => {
    if (!list.length) {
      return `<div class="empty-card">No hay endpoints que coincidan con tu búsqueda.</div>`;
    }
    return list
      .map(
        (ep) => `
        <div class="endpoint-row">
          <div class="endpoint-meta">
            <div class="endpoint-title">
              <span class="method-badge">${escapeHtml(ep.method || "GET")}</span>
              <strong>${escapeHtml(ep.title)}</strong>
              <span class="ep-pill">
                ${ep.flag ? `<img class="flag-inline" src="${escapeHtml(ep.flag)}" alt="" />` : ""}${escapeHtml(ep.countryName)}
              </span>
            </div>
            <code class="mono xs accent truncate">${escapeHtml(ep.path)}</code>
            <span class="small muted">${escapeHtml(ep.description)}</span>
          </div>
          <div class="endpoint-btns">
            ${
              ep.countryId
                ? `<a href="${countryHref(ep.countryId, ep.path)}" class="btn-small">${renderIcon("zap", 13)} Probar</a>`
                : ""
            }
            <button type="button" class="btn-small" data-copy-ep="${escapeHtml(ep.path)}">${renderIcon("copy", 13)} URL</button>
            <a class="btn-small" href="${escapeHtml(ep.path)}" target="_blank" rel="noopener noreferrer" title="Abrir JSON crudo">${renderIcon("external", 13)}</a>
          </div>
        </div>
      `
      )
      .join("");
  };

  container.innerHTML = `
    <div class="page-header">
      <span class="eyebrow">REFERENCIA COMPLETA</span>
      <h1>Todos los endpoints</h1>
      <p class="lead">Lista unificada de todas las rutas JSON públicas disponibles en la versión <code>v${escapeHtml(catalog.version)}</code>.</p>
    </div>

    <div class="page-toolbar">
      <div class="catalog-search" style="flex:1;max-width:360px;">
        <span class="sidebar-search-icon">${renderIcon("search", 14)}</span>
        <input id="all-ep-search" type="search" class="sidebar-search" placeholder="Filtrar por ruta, título o país..." autocomplete="off" />
      </div>
      <div class="filter-chips">
        ${countryFilters
          .map(
            (f) => `<button type="button" class="tab-btn ${f.id === "all" ? "active" : ""}" data-filter-id="${escapeHtml(f.id)}">${escapeHtml(f.label)}</button>`
          )
          .join("")}
      </div>
    </div>

    <div id="all-ep-list" class="endpoint-list">${buildRowsHtml(allEndpoints)}</div>
  `;

  const listEl = container.querySelector("#all-ep-list");
  const refreshList = () => {
    listEl.innerHTML = buildRowsHtml(getFiltered());
    listEl.querySelectorAll("[data-copy-ep]").forEach((btn) => {
      btn.addEventListener("click", () => {
        copyText(toAbsoluteUrl(btn.dataset.copyEp), btn, `${renderIcon("copy", 13)} URL`);
      });
    });
  };
  refreshList();

  container.querySelector("#all-ep-search")?.addEventListener("input", (e) => {
    searchQuery = e.target.value;
    refreshList();
  });

  container.querySelectorAll("[data-filter-id]").forEach((chip) => {
    chip.addEventListener("click", () => {
      activeFilter = chip.dataset.filterId;
      container.querySelectorAll("[data-filter-id]").forEach((c) => c.classList.remove("active"));
      chip.classList.add("active");
      refreshList();
    });
  });
}
