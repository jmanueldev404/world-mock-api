export function renderSidebar(container, catalog, state, callbacks) {
  const { mode, country, activeEpPath, collapsed } = state;
  const { onToggleCollapse, onBackHome, onGoSection, onOpenCountry, onSelectEndpoint } = callbacks;

  const isDocs = mode === "docs" && country;

  const navContent = isDocs
    ? `
      <div class="nav-group">
        <div class="nav-label">ENDPOINTS</div>
        ${country.endpoints
          .map(
            (ep) => `
            <button
              type="button"
              class="nav-btn ${ep.path === activeEpPath ? "active" : ""}"
              data-ep="${ep.path}"
              title="${ep.title}"
            >
              <span class="nav-icon"><span class="method-dot"></span></span>
              <span class="nav-text">${ep.title}</span>
            </button>
          `
          )
          .join("")}
      </div>
    `
    : `
      <div class="nav-group">
        <div class="nav-label">EXPLORAR</div>
        <button type="button" class="nav-btn active" data-section="top" title="Inicio">
          <span class="nav-icon"><img class="icon-svg" src="assets/icons/home.svg" alt="" /></span>
          <span class="nav-text">Inicio</span>
        </button>
        <button type="button" class="nav-btn" data-section="countries" title="Países">
          <span class="nav-icon"><img class="icon-svg" src="assets/icons/grid.svg" alt="" /></span>
          <span class="nav-text">Países</span>
        </button>
        <button type="button" class="nav-btn" data-section="features" title="Características">
          <span class="nav-icon"><img class="icon-svg" src="assets/icons/zap.svg" alt="" /></span>
          <span class="nav-text">Características</span>
        </button>
      </div>
      <div class="nav-group">
        <div class="nav-label">PAÍSES</div>
        ${catalog.countries
          .map(
            (c) => `
            <button type="button" class="nav-btn" data-country-id="${c.id}" title="${c.name}">
              <span class="nav-icon">${c.flag}</span>
              <span class="nav-text">${c.name}</span>
            </button>
          `
          )
          .join("")}
      </div>
    `;

  const topTitle = isDocs
    ? `
      <button type="button" id="btn-home" class="back-btn" title="Volver al inicio">
        <span class="nav-icon"><img class="icon-svg" src="assets/icons/arrow-left.svg" alt="" /></span>
        <span class="nav-text">Volver al inicio</span>
      </button>
      <div class="sidebar-brand" title="${country.name}">
        <span class="nav-icon" style="font-size: 1.25rem;">${country.flag}</span>
        <span class="nav-text brand-title">${country.name}</span>
      </div>
    `
    : `
      <div class="sidebar-brand" title="world-mock-api">
        <span class="badge-dot"></span>
        <span class="nav-text brand-title">world-mock-api</span>
        <span class="nav-text version-pill">v${catalog.version}</span>
      </div>
    `;

  container.innerHTML = `
    <header class="mobile-bar">
      <button id="mobile-toggle" class="icon-btn" type="button" aria-label="Menú">
        <img class="icon-svg" src="assets/icons/menu.svg" alt="" />
      </button>
      <span class="mono" style="font-weight: 600;">${isDocs ? `${country.flag} ${country.name}` : "world-mock-api"}</span>
      ${isDocs ? `<button id="mobile-home" class="btn-ghost" type="button">← Inicio</button>` : `<span class="version-pill">v${catalog.version}</span>`}
    </header>

    <aside id="sidebar" class="sidebar ${collapsed ? "collapsed" : ""}">
      <div class="sidebar-header">
        ${topTitle}
        <button id="collapse-btn" class="collapse-btn" type="button" title="${collapsed ? "Expandir" : "Colapsar"}">
          <img class="icon-svg" src="assets/icons/${collapsed ? "chevron-right.svg" : "chevron-left.svg"}" alt="" />
        </button>
      </div>

      <nav class="sidebar-nav">${navContent}</nav>

      <div class="sidebar-footer">
        <a href="${catalog.repository}" target="_blank" rel="noopener noreferrer" title="GitHub">
          <span class="nav-icon"><img class="icon-svg" src="assets/icons/external.svg" alt="" /></span>
          <span class="nav-text">GitHub</span>
        </a>
        <a href="${catalog.repository}/blob/main/LICENSE" target="_blank" rel="noopener noreferrer" title="Licencia" class="nav-text">
          NC-BY v1.3
        </a>
      </div>
    </aside>

    <div id="backdrop" class="backdrop"></div>
  `;

  const sidebarEl = container.querySelector("#sidebar");
  const backdropEl = container.querySelector("#backdrop");
  const closeMobile = () => {
    sidebarEl.classList.remove("open");
    backdropEl.classList.remove("open");
  };

  container.querySelector("#collapse-btn").addEventListener("click", onToggleCollapse);
  container.querySelector("#mobile-toggle").addEventListener("click", () => {
    sidebarEl.classList.toggle("open");
    backdropEl.classList.toggle("open");
  });
  backdropEl.addEventListener("click", closeMobile);

  container.querySelector("#btn-home")?.addEventListener("click", () => {
    closeMobile();
    onBackHome();
  });
  container.querySelector("#mobile-home")?.addEventListener("click", onBackHome);

  container.querySelectorAll("[data-section]").forEach((btn) => {
    btn.addEventListener("click", () => {
      container.querySelectorAll("[data-section]").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      closeMobile();
      onGoSection(btn.dataset.section);
    });
  });

  container.querySelectorAll("[data-country-id]").forEach((btn) => {
    btn.addEventListener("click", () => {
      closeMobile();
      onOpenCountry(btn.dataset.countryId);
    });
  });

  container.querySelectorAll("[data-ep]").forEach((btn) => {
    btn.addEventListener("click", () => {
      closeMobile();
      onSelectEndpoint(btn.dataset.ep);
    });
  });
}
