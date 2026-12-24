export function renderLandingSidebar(container, catalog, { onOpenCountry, onGoSection }) {
  const countriesHtml = catalog.countries
    .map(
      (c) => `
      <button type="button" class="nav-item" data-country-id="${c.id}">
        <span>${c.flag}</span>
        <span>${c.name}</span>
      </button>
    `
    )
    .join("");

  container.innerHTML = `
    <header class="mobile-header">
      <button id="landing-menu-toggle" class="icon-btn" type="button" aria-label="Abrir menú">☰</button>
      <span class="mono" style="font-weight: 600;">world-mock-api</span>
      <span class="version-pill">v${catalog.version}</span>
    </header>

    <aside id="landing-sidebar" class="sidebar">
      <div class="sidebar-top">
        <div class="brand">
          <span class="badge-dot"></span>
          <span>world-mock-api</span>
          <span class="version-pill">v${catalog.version}</span>
        </div>
        <p class="sidebar-tagline">Static JSON Mock API</p>
      </div>

      <nav class="sidebar-nav" aria-label="Navegación principal">
        <div class="nav-section-title">EXPLORAR</div>
        <button type="button" class="nav-item active" data-section="top">
          <span>◈</span><span>Inicio</span>
        </button>
        <button type="button" class="nav-item" data-section="countries">
          <span>⊞</span><span>Países</span>
        </button>
        <button type="button" class="nav-item" data-section="features">
          <span>⚡</span><span>Características</span>
        </button>

        <div class="nav-section-title" style="margin-top: 18px;">PAÍSES</div>
        <div class="countries-nav">${countriesHtml}</div>
      </nav>

      <div class="sidebar-footer">
        <a href="${catalog.repository}" target="_blank" rel="noopener noreferrer">GitHub ↗</a>
        <span>·</span>
        <a href="${catalog.repository}/blob/main/LICENSE" target="_blank" rel="noopener noreferrer">NC-BY v1.3</a>
      </div>
    </aside>

    <div id="landing-backdrop" class="sidebar-backdrop"></div>
  `;

  const sidebarEl = container.querySelector("#landing-sidebar");
  const backdropEl = container.querySelector("#landing-backdrop");
  const closeMenu = () => {
    sidebarEl.classList.remove("open");
    backdropEl.classList.remove("open");
  };

  container.querySelectorAll("[data-section]").forEach((btn) => {
    btn.addEventListener("click", () => {
      container.querySelectorAll("[data-section]").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      closeMenu();
      onGoSection(btn.dataset.section);
    });
  });

  container.querySelectorAll("[data-country-id]").forEach((btn) => {
    btn.addEventListener("click", () => {
      closeMenu();
      onOpenCountry(btn.dataset.countryId);
    });
  });

  container.querySelector("#landing-menu-toggle").addEventListener("click", () => {
    sidebarEl.classList.toggle("open");
    backdropEl.classList.toggle("open");
  });
  backdropEl.addEventListener("click", closeMenu);
}
