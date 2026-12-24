import { fetchJson, INDEX_URL } from "./api.js";
import { renderSidebar } from "./components/sidebar.js";
import { renderLanding } from "./components/landing.js";
import { renderCountryDoc } from "./components/countryDoc.js";
import { renderExplorer } from "./components/explorer.js";

const app = document.getElementById("app");
let catalog = null;
let collapsed = false;
let currentMode = "landing";
let currentCountryId = null;
let currentEpPath = null;

function renderLayout() {
  const country =
    currentMode === "docs"
      ? catalog.countries.find((c) => c.id === currentCountryId) || catalog.countries[0]
      : null;

  const activeEp = country
    ? country.endpoints.find((ep) => ep.path === currentEpPath) || country.endpoints[0]
    : null;

  app.innerHTML = `
    <div class="shell">
      <div id="sidebar-slot"></div>
      <main class="workspace">
        <div id="content-slot"></div>
        ${country ? `<div id="explorer-slot"></div>` : ""}
      </main>
    </div>
  `;

  renderSidebar(
    app.querySelector("#sidebar-slot"),
    catalog,
    { mode: currentMode, country, activeEpPath: activeEp?.path, collapsed },
    {
      onToggleCollapse: () => {
        collapsed = !collapsed;
        const sidebarEl = app.querySelector("#sidebar");
        const btn = app.querySelector("#collapse-btn");
        sidebarEl.classList.toggle("collapsed", collapsed);
        btn.title = collapsed ? "Expandir" : "Colapsar";
        btn.innerHTML = `<img class="icon-svg" src="assets/icons/${collapsed ? "chevron-right.svg" : "chevron-left.svg"}" alt="" />`;
      },
      onBackHome: () => {
        currentMode = "landing";
        renderLayout();
        window.scrollTo({ top: 0 });
      },
      onGoSection: (sectionId) => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: "smooth" });
      },
      onOpenCountry: (cid) => {
        currentMode = "docs";
        currentCountryId = cid;
        currentEpPath = null;
        renderLayout();
        window.scrollTo({ top: 0 });
      },
      onSelectEndpoint: (epPath) => {
        currentEpPath = epPath;
        renderLayout();
        app.querySelector("#explorer-slot")?.scrollIntoView({ behavior: "smooth" });
      },
    }
  );

  const contentSlot = app.querySelector("#content-slot");

  if (currentMode === "landing") {
    renderLanding(contentSlot, catalog, {
      onOpenCountry: (cid) => {
        currentMode = "docs";
        currentCountryId = cid;
        currentEpPath = null;
        renderLayout();
        window.scrollTo({ top: 0 });
      },
      onOpenDocs: () => {
        currentMode = "docs";
        currentCountryId = catalog.countries[0]?.id;
        currentEpPath = null;
        renderLayout();
        window.scrollTo({ top: 0 });
      },
    });
  } else if (country) {
    renderCountryDoc(contentSlot, country, activeEp?.path, {
      onSelectEndpoint: (epPath) => {
        currentEpPath = epPath;
        renderLayout();
        app.querySelector("#explorer-slot")?.scrollIntoView({ behavior: "smooth" });
      },
    });
    if (activeEp) {
      renderExplorer(
        app.querySelector("#explorer-slot"),
        activeEp.path,
        `${country.name} · ${activeEp.title}`
      );
    }
  }
}

async function init() {
  try {
    catalog = await fetchJson(INDEX_URL);
    renderLayout();
  } catch (err) {
    app.innerHTML = `<div style="padding:48px"><h2>Error cargando <code>${INDEX_URL}</code></h2><p class="muted">${err.message}</p></div>`;
  }
}

init();
