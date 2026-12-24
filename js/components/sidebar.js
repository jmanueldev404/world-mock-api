// Persistent navigation: page links, countries, local filtering, and mobile drawer.

import { renderIcon } from "../core/icons.js";
import { escapeHtml, filterCountries, filterEndpoints } from "../core/dom.js";

const NAV_PAGES = [
  { id: "home", href: "index.html", label: "Inicio", icon: "home" },
  { id: "countries", href: "countries.html", label: "Países", icon: "grid" },
  { id: "endpoints", href: "endpoints.html", label: "Endpoints", icon: "code" },
  { id: "guide", href: "guide.html", label: "Guía API", icon: "terminal" },
  { id: "about", href: "about.html", label: "Acerca & Licencia", icon: "globe" },
];

export function countryHref(countryId, endpointPath = null) {
  const base = `docs.html?country=${encodeURIComponent(countryId)}`;
  return endpointPath ? `${base}&ep=${encodeURIComponent(endpointPath)}` : base;
}

// Select an SVG icon based on the endpoint type.
function endpointIcon(ep) {
  const key = `${ep.id || ""} ${ep.title || ""} ${ep.path || ""}`.toLowerCase();
  if (key.includes("overview")) return "globe";
  if (key.includes("blog")) return "layers";
  if (key.includes("anime")) return "zap";
  return "code";
}

export function renderSidebar(container, catalog, state, actions) {
  const { page, country, activeEndpointPath, isCollapsed, searchQuery } = state;
  const isDocsMode = page === "docs" && Boolean(country);

  const buildNavHtml = (query) => {
    if (isDocsMode) {
      const endpoints = filterEndpoints(country.endpoints, query);
      return `
        <div class="nav-group">
          <div class="nav-label">ENDPOINTS (${endpoints.length})</div>
          ${
            endpoints.length
              ? endpoints
                  .map(
                    (ep) => `
                  <button
                    type="button"
                    class="nav-btn ${ep.path === activeEndpointPath ? "active" : ""}"
                    data-ep="${escapeHtml(ep.path)}"
                    title="${escapeHtml(ep.title)}"
                  >
                    <span class="nav-icon">${renderIcon(endpointIcon(ep), 16)}</span>
                    <span class="nav-text">${escapeHtml(ep.title)}</span>
                  </button>
                `
                  )
                  .join("")
              : `<div class="muted xs" style="padding:8px 10px;">Sin coincidencias</div>`
          }
        </div>
      `;
    }

    const countries = filterCountries(catalog.countries, query);

    // Group countries by continent.
    const byContinent = new Map();
    countries.forEach((c) => {
      const group = c.continent || "Otros";
      if (!byContinent.has(group)) byContinent.set(group, []);
      byContinent.get(group).push(c);
    });

    const continentGroupsHtml = countries.length
      ? [...byContinent.entries()]
          .map(
            ([continent, list]) => `
            <div class="nav-group">
              <div class="nav-label">${escapeHtml(continent.toUpperCase())} (${list.length})</div>
              ${list
                .map(
                  (c) => `
                  <a href="${countryHref(c.id)}" class="nav-btn" title="${escapeHtml(c.name)}">
                    <span class="nav-icon"><img class="flag-img" src="${escapeHtml(c.flag)}" alt="${escapeHtml(c.name)}" loading="lazy" /></span>
                    <span class="nav-text">${escapeHtml(c.name)}</span>
                    <span class="nav-count">${c.endpoints.length}</span>
                  </a>
                `
                )
                .join("")}
            </div>
          `
          )
          .join("")
      : `<div class="nav-group"><div class="nav-label">PAÍSES</div><div class="muted xs" style="padding:8px 10px;">Sin resultados</div></div>`;

    return `
      <div class="nav-group">
        <div class="nav-label">PÁGINAS</div>
        ${NAV_PAGES.map(
          (item) => `
            <a
              href="${item.href}"
              class="nav-btn ${page === item.id ? "active" : ""}"
              title="${item.label}"
            >
              <span class="nav-icon">${renderIcon(item.icon, 16)}</span>
              <span class="nav-text">${item.label}</span>
            </a>
          `
        ).join("")}
      </div>
      ${continentGroupsHtml}
    `;
  };

  const brandHeaderHtml = isDocsMode
    ? `
      <div class="sidebar-brand-wrap">
        <a href="countries.html" class="back-btn" title="Volver a países">
          <span class="nav-icon">${renderIcon("arrowLeft", 15)}</span>
          <span class="nav-text">Todos los países</span>
        </a>
        <div class="sidebar-brand" title="${escapeHtml(country.name)}">
          <span class="nav-icon"><img class="flag-img" src="${escapeHtml(country.flag)}" alt="${escapeHtml(country.name)}" loading="lazy" /></span>
          <span class="nav-text">${escapeHtml(country.name)}</span>
        </div>
      </div>
    `
    : `
      <div class="sidebar-brand-wrap">
        <a href="index.html" class="sidebar-brand" title="world-mock-api">
          <span class="badge-dot"></span>
          <span class="nav-text">world-mock-api</span>
          <span class="version-pill">v${escapeHtml(catalog.version)}</span>
        </a>
      </div>
    `;

  container.innerHTML = `
    <header class="mobile-bar">
      <button id="mobile-toggle" class="icon-btn" type="button" aria-label="Abrir menú">
        ${renderIcon("menu", 18)}
      </button>
      <span class="mono mobile-title">
        ${
          isDocsMode
            ? `<img class="flag-img" src="${escapeHtml(country.flag)}" alt="${escapeHtml(country.name)}" /> ${escapeHtml(country.name)}`
            : "world-mock-api"
        }
      </span>
      ${
        isDocsMode
          ? `<a href="index.html" class="btn-ghost">Inicio</a>`
          : `<span class="version-pill">v${escapeHtml(catalog.version)}</span>`
      }
    </header>

    <aside id="sidebar" class="sidebar ${isCollapsed ? "collapsed" : ""}" aria-label="Barra lateral">
      <div class="sidebar-header">
        ${brandHeaderHtml}
        <button
          id="collapse-btn"
          class="collapse-btn"
          type="button"
          title="${isCollapsed ? "Expandir menú" : "Colapsar menú"}"
          aria-label="${isCollapsed ? "Expandir menú" : "Colapsar menú"}"
        >
          ${renderIcon(isCollapsed ? "chevronRight" : "chevronLeft", 15)}
        </button>
      </div>

      <div class="sidebar-search-wrap">
        <span class="sidebar-search-icon">${renderIcon("search", 14)}</span>
        <input
          id="sidebar-search"
          type="search"
          class="sidebar-search"
          placeholder="${isDocsMode ? "Filtrar endpoints..." : "Buscar país..."}"
          value="${escapeHtml(searchQuery)}"
          autocomplete="off"
        />
      </div>

      <nav class="sidebar-nav" id="sidebar-nav">${buildNavHtml(searchQuery)}</nav>

      <div class="sidebar-status">
        <span class="badge-dot"></span>
        <span>Static JSON · Online</span>
      </div>

      <div class="sidebar-footer">
        <a class="sidebar-footer-link" href="${escapeHtml(catalog.repository)}" target="_blank" rel="noopener noreferrer" title="Repositorio GitHub">
          <span class="nav-icon">${renderIcon("github", 15)}</span>
          <span class="nav-text">GitHub</span>
        </a>
        <a class="sidebar-footer-link nav-text" href="about.html" title="Licencia">NC-BY v1.3</a>
      </div>
    </aside>

    <div id="backdrop" class="backdrop"></div>
  `;

  const sidebarEl = container.querySelector("#sidebar");
  const backdropEl = container.querySelector("#backdrop");
  const navEl = container.querySelector("#sidebar-nav");
  const closeDrawer = () => {
    sidebarEl.classList.remove("open");
    backdropEl.classList.remove("open");
  };

  const bindEndpointButtons = () => {
    navEl.querySelectorAll("[data-ep]").forEach((btn) => {
      btn.addEventListener("click", () => {
        closeDrawer();
        actions.onSelectEndpoint?.(btn.dataset.ep);
      });
    });
  };
  bindEndpointButtons();

  container.querySelector("#collapse-btn")?.addEventListener("click", actions.onToggleCollapse);
  container.querySelector("#mobile-toggle")?.addEventListener("click", () => {
    sidebarEl.classList.toggle("open");
    backdropEl.classList.toggle("open");
  });
  backdropEl.addEventListener("click", closeDrawer);

  // Rebuild only <nav> so the search input keeps focus.
  container.querySelector("#sidebar-search")?.addEventListener("input", (e) => {
    const query = e.target.value;
    actions.onSearchChange?.(query);
    navEl.innerHTML = buildNavHtml(query);
    bindEndpointButtons();
  });
}
