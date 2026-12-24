// Shared bootstrap for all HTML pages.
// The data-page attribute and index.json catalog select the view mounted in #app.
// The shell, navigation, and Explorer are shared across pages.

import { CATALOG_URL, loadJson } from "./core/api.js";
import { renderIcon } from "./core/icons.js";
import { escapeHtml } from "./core/dom.js";
import { renderSidebar } from "./components/sidebar.js";
import { renderJsonExplorer } from "./components/explorer.js";
import { renderHomeView } from "./pages/home.js";
import { renderCountriesView } from "./pages/countries.js";
import { renderEndpointsView } from "./pages/endpoints.js";
import { renderGuideView } from "./pages/guide.js";
import { renderAboutView } from "./pages/about.js";
import { renderCountryView } from "./pages/country.js";

const appRoot = document.getElementById("app");
const currentPage = document.body.dataset.page || "home";
const COLLAPSED_KEY = "wma:sidebar-collapsed";

const state = {
  catalog: null,
  country: null,
  endpointPath: null,
  searchQuery: "",
  // Start collapsed; users can persist the expanded state from other pages.
  isCollapsed: localStorage.getItem(COLLAPSED_KEY) !== "0",
};

function resolveDocsParams(catalog) {
  const params = new URLSearchParams(window.location.search);
  const countryId = params.get("country");
  const requestedEp = params.get("ep");

  const country =
    catalog.countries.find((c) => c.id === countryId) || catalog.countries[0] || null;
  const endpointPath =
    country?.endpoints.find((ep) => ep.path === requestedEp)?.path ||
    country?.endpoints[0]?.path ||
    null;

  return { country, endpointPath };
}

function selectEndpoint(endpointPath) {
  const country = state.country;
  if (!country) return;

  state.endpointPath = endpointPath;

  // Update the URL without reloading the page.
  const nextUrl = `docs.html?country=${encodeURIComponent(country.id)}&ep=${encodeURIComponent(endpointPath)}`;
  history.replaceState(null, "", nextUrl);

  appRoot.querySelectorAll("[data-ep]").forEach((el) => {
    el.classList.toggle("active", el.dataset.ep === endpointPath);
  });
  appRoot.querySelectorAll("[data-ep-row]").forEach((row) => {
    row.classList.toggle("active", row.dataset.epRow === endpointPath);
  });

  const activeEndpoint =
    country.endpoints.find((ep) => ep.path === endpointPath) || country.endpoints[0];
  const explorerSlot = appRoot.querySelector("#explorer-slot");
  if (explorerSlot && activeEndpoint) {
    renderJsonExplorer(explorerSlot, activeEndpoint, country);
    explorerSlot.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

function toggleSidebarCollapse() {
  state.isCollapsed = !state.isCollapsed;
  localStorage.setItem(COLLAPSED_KEY, state.isCollapsed ? "1" : "0");

  const sidebarEl = appRoot.querySelector("#sidebar");
  const toggleBtn = appRoot.querySelector("#collapse-btn");
  sidebarEl?.classList.toggle("collapsed", state.isCollapsed);

  if (toggleBtn) {
    const label = state.isCollapsed ? "Expandir menú" : "Colapsar menú";
    toggleBtn.title = label;
    toggleBtn.setAttribute("aria-label", label);
    toggleBtn.innerHTML = renderIcon(state.isCollapsed ? "chevronRight" : "chevronLeft", 15);
  }
}

function renderApp() {
  // Build the shared structure first; each renderer then fills content-slot.
  const isDocs = currentPage === "docs" && Boolean(state.country);

  appRoot.innerHTML = `
    <div class="shell">
      <div id="sidebar-slot"></div>
      <main class="workspace">
        <div id="content-slot"></div>
        ${isDocs ? `<div id="explorer-slot"></div>` : ""}
      </main>
    </div>
  `;

  renderSidebar(
    appRoot.querySelector("#sidebar-slot"),
    state.catalog,
    {
      page: currentPage,
      country: state.country,
      activeEndpointPath: state.endpointPath,
      isCollapsed: state.isCollapsed,
      searchQuery: state.searchQuery,
    },
    {
      onToggleCollapse: toggleSidebarCollapse,
      onSelectEndpoint: selectEndpoint,
      onSearchChange: (val) => {
        state.searchQuery = val;
      },
    }
  );

  const contentSlot = appRoot.querySelector("#content-slot");

  switch (currentPage) {
    case "countries":
      renderCountriesView(contentSlot, state.catalog);
      break;
    case "endpoints":
      renderEndpointsView(contentSlot, state.catalog);
      break;
    case "guide":
      renderGuideView(contentSlot, state.catalog);
      break;
    case "about":
      renderAboutView(contentSlot, state.catalog);
      break;
    case "docs": {
      if (!state.country) {
        contentSlot.innerHTML = `<div class="empty-card">No se encontró el país solicitado.</div>`;
        break;
      }
      document.title = `${state.country.name} — world-mock-api`;
      renderCountryView(contentSlot, state.country, state.endpointPath, {
        onSelectEndpoint: selectEndpoint,
      });
      const activeEp =
        state.country.endpoints.find((ep) => ep.path === state.endpointPath) ||
        state.country.endpoints[0];
      if (activeEp) {
        renderJsonExplorer(appRoot.querySelector("#explorer-slot"), activeEp, state.country);
      }
      break;
    }
    default:
      renderHomeView(contentSlot, state.catalog);
      break;
  }
}

async function bootstrap() {
  try {
    const result = await loadJson(CATALOG_URL);
    state.catalog = result.data;

    if (currentPage === "docs") {
      const { country, endpointPath } = resolveDocsParams(state.catalog);
      state.country = country;
      state.endpointPath = endpointPath;
    }

    renderApp();
  } catch (err) {
    appRoot.innerHTML = `
      <div class="error-state">
        <h2>Error cargando el catálogo</h2>
        <p class="muted small">No se pudo leer <code>${escapeHtml(CATALOG_URL)}</code>: ${escapeHtml(err.message)}</p>
        <button type="button" class="btn-primary" id="retry-boot">Reintentar</button>
      </div>
    `;
    appRoot.querySelector("#retry-boot")?.addEventListener("click", () => {
      appRoot.innerHTML = `<div class="boot-screen"><div class="spinner"></div><span class="mono muted small">Reintentando...</span></div>`;
      bootstrap();
    });
  }
}

bootstrap();
