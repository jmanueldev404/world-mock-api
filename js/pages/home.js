// Home page: presents the service, country carousel, catalog routes, and an
// interactive JSON sample. Visible data comes from the static catalog.

import { loadJson } from "../core/api.js";
import { renderIcon } from "../core/icons.js";
import { toAbsoluteUrl, escapeHtml, formatJsonHtml, copyText } from "../core/dom.js";

export function renderHomeView(container, catalog) {
  // The homepage projects catalog data; links and counts are not maintained separately.
  const allEndpoints = catalog.countries.flatMap((c) => c.endpoints);
  const sampleEndpoint = allEndpoints[0] || { title: "index.json", path: "mock/v1/index.json" };
  const featuredCountries = [...catalog.countries].sort((a, b) => b.endpoints.length - a.endpoints.length).slice(0, 4);
  const carouselCountries = catalog.countries;
  // Each country configures one photo through the catalog's "image" field.
  const countryCard = (country, index) => {
    const imagePath = country.image || `assets/img/countries/${country.id}.jpg`;
    return `<a class="destination-card destination-${index + 1}" data-destination-slot="${index}" href="docs.html?country=${encodeURIComponent(country.id)}" style="--country-image: url('${escapeHtml(imagePath)}'); --country-flag-image: url('${escapeHtml(country.flag)}')"><span class="destination-flag"><img class="flag-img" src="${escapeHtml(country.flag)}" alt="Bandera de ${escapeHtml(country.name)}" /></span><span class="destination-label"><strong>${escapeHtml(country.name)}</strong><small>${escapeHtml(country.continent || "Asia")}</small></span><span class="destination-count">${country.endpoints.length} endpoints disponibles</span></a>`;
  };
  const endpointEntries = catalog.countries.flatMap((country) => country.endpoints.map((endpoint) => ({ ...endpoint, country })));
  const animeEndpoint = endpointEntries.find((entry) => /anime/i.test(`${entry.title} ${entry.path}`));
  const availableEndpoints = [
    ...(animeEndpoint ? [animeEndpoint] : []),
    ...endpointEntries.filter((entry) => entry !== animeEndpoint),
  ].slice(0, 4);

  container.innerHTML = `
    <section class="hero home-hero">
      <div class="hero-copy">
        <div class="eyebrow-pill">
          <span class="badge-dot"></span>
          <span class="mono xs accent">STATIC JSON API · v${escapeHtml(catalog.version)}</span>
        </div>
        <h1 id="hero-country-title">Datos estructurados de <span class="gradient-text">Asia y el mundo</span> en JSON.</h1>
        <p id="hero-country-description" class="lead">
          Un hub público de datos por país, cultura y calendarios. Sin API keys ni registro: consulta los recursos directamente con <code>fetch()</code>.
        </p>
        <div class="actions">
          <a href="endpoints.html" class="btn-primary">Explorar docs ${renderIcon("arrowRight", 16)}</a>
          <a href="countries.html" class="btn-secondary">Ver ${catalog.countries.length} países</a>
          <a href="mock/v1/index.json" class="btn-secondary" target="_blank" rel="noopener">index.json ↗</a>
        </div>
        <div class="hero-metrics">
          <span>${catalog.countries.length} países</span><span>${allEndpoints.length} endpoints</span><span>v${escapeHtml(catalog.version)} estable</span><span>0 API keys</span>
        </div>
        <div id="hero-country-data" class="hero-country-data" aria-live="polite"><span class="country-data-item"><small>PAÍS ACTIVO</small><strong>${escapeHtml(carouselCountries[0]?.name || "Catálogo JSON")}</strong></span><span class="country-data-item"><small>DATOS</small><strong>Cargando JSON…</strong></span></div>
      </div>

      <div class="hero-visual home-hero-visual" aria-label="Paisaje de Asia al atardecer">
        <div class="destination-carousel" aria-live="polite">
          ${[0, 1, 2].map((offset) => { const country = carouselCountries[offset % Math.max(carouselCountries.length, 1)]; return country ? countryCard(country, offset) : ""; }).join("")}
        </div>
      </div>
    </section>

    <section class="section home-quick-section">
      <div class="section-head compact-section-head"><div><span class="eyebrow">CATÁLOGO JSON</span><h2>Endpoints disponibles</h2></div><a class="text-link" href="endpoints.html">Ver todos los endpoints ${renderIcon("arrowRight", 14)}</a></div>
      <div class="quick-endpoints">
        ${availableEndpoints.map(({ country, ...ep }) => `<a class="quick-endpoint" href="docs.html?country=${encodeURIComponent(country.id)}&ep=${encodeURIComponent(ep.path)}"><span class="quick-endpoint-main"><span class="quick-method">GET</span><strong>/${escapeHtml(ep.path.replace(/^mock\/v1\//, ""))}</strong><small>${escapeHtml(ep.description || `Datos de ${country.name}`)}</small></span><img class="flag-img" src="${escapeHtml(country.flag)}" alt="${escapeHtml(country.name)}" /></a>`).join("")}
      </div>
    </section>

    <section class="section home-featured-section">
      <div class="section-head compact-section-head"><div><span class="eyebrow">PAÍSES DESTACADOS</span><h2>Explora por país</h2></div><a class="text-link" href="countries.html">Ver catálogo ${renderIcon("arrowRight", 14)}</a></div>
      <div class="featured-countries">
        ${featuredCountries.map((c) => `<a class="featured-country" href="docs.html?country=${encodeURIComponent(c.id)}"><img class="flag-img-lg" src="${escapeHtml(c.flag)}" alt="${escapeHtml(c.name)}" /><span><strong>${escapeHtml(c.name)}</strong><small>${c.endpoints.length} endpoints</small></span>${renderIcon("arrowRight", 15)}</a>`).join("")}
      </div>
    </section>

    <section class="section home-live-section">
      <div class="section-head">
        <div>
          <span class="eyebrow">EJEMPLO EN VIVO</span>
          <h2>Respuesta estándar</h2>
        </div>
        <a href="docs.html?country=${encodeURIComponent(catalog.countries[0]?.id || "japon")}" class="btn-small">Abrir Explorer ${renderIcon("arrowRight", 13)}</a>
      </div>
      <div class="code-card">
        <div class="code-card-head">
          <div class="code-head-left mono xs muted truncate">
            <span class="dots"><i></i><i></i><i></i></span>
            <span class="method-badge">GET</span>
            <span class="truncate">/${escapeHtml(sampleEndpoint.path)}</span>
          </div>
          <button id="hero-copy-btn" class="btn-small" type="button">${renderIcon("copy", 13)} Copiar URL</button>
        </div>
        <pre id="hero-preview-code" class="hero-preview-pre"><code>Cargando muestra en vivo...</code></pre>
      </div>
    </section>

    <section class="section">
      <div class="section-head">
        <div>
          <span class="eyebrow">QUÉ OFRECE</span>
          <h2>Explora cada sección</h2>
        </div>
      </div>
      <div class="features-grid">
        <a href="countries.html" class="feature-card nav-card">
          <div class="feature-icon-box">${renderIcon("grid", 18)}</div>
          <h3>Países</h3>
          <p class="muted small">Catálogo organizado por país con acceso directo a sus datos, blog y calendarios.</p>
          <span class="card-cta small">Ir al catálogo ${renderIcon("arrowRight", 14)}</span>
        </a>
        <a href="endpoints.html" class="feature-card nav-card">
          <div class="feature-icon-box">${renderIcon("code", 18)}</div>
          <h3>Endpoints</h3>
          <p class="muted small">Tabla unificada con todas las rutas JSON públicas listas para copiar o probar.</p>
          <span class="card-cta small">Ver rutas ${renderIcon("arrowRight", 14)}</span>
        </a>
        <a href="guide.html" class="feature-card nav-card">
          <div class="feature-icon-box">${renderIcon("terminal", 18)}</div>
          <h3>Guía API</h3>
          <p class="muted small">Cómo funciona el esquema <code>meta</code> + <code>data</code> y ejemplos en JS, cURL y Python.</p>
          <span class="card-cta small">Leer guía ${renderIcon("arrowRight", 14)}</span>
        </a>
        <a href="about.html" class="feature-card nav-card">
          <div class="feature-icon-box">${renderIcon("globe", 18)}</div>
          <h3>Acerca & Licencia</h3>
          <p class="muted small">Roadmap del proyecto, autoría y términos de uso bajo ${escapeHtml(catalog.license)}.</p>
          <span class="card-cta small">Más info ${renderIcon("arrowRight", 14)}</span>
        </a>
      </div>
    </section>

    <footer class="footer">
      <div>
        <strong>${escapeHtml(catalog.author)}</strong> ·
        <span class="muted">${escapeHtml(catalog.license)}</span>
        <span class="muted xs"> · Actualizado ${escapeHtml(catalog.updated_at)}</span>
      </div>
      <div class="footer-links">
        <a href="countries.html">Países</a>
        <a href="endpoints.html">Endpoints</a>
        <a href="guide.html">Guía API</a>
        <a href="about.html">Acerca</a>
        <a href="${escapeHtml(catalog.repository)}" target="_blank" rel="noopener noreferrer">GitHub</a>
      </div>
    </footer>
  `;

  // The sample and active-country summary read actual JSON responses from the repository.
  const previewCodeEl = container.querySelector("#hero-preview-code code");
  loadJson(sampleEndpoint.path)
    .then((res) => {
      const lines = JSON.stringify(res.data, null, 2).split("\n");
      const { html } = formatJsonHtml(lines.slice(0, 18).join("\n"));
      previewCodeEl.innerHTML =
        lines.length > 18
          ? `${html}\n<span class="muted">  // ... abre el Explorer en Docs para ver todo</span>`
          : html;
    })
    .catch((err) => {
      previewCodeEl.textContent = `Error: ${err.message}`;
    });

  const copyBtn = container.querySelector("#hero-copy-btn");
  copyBtn?.addEventListener("click", () => {
    copyText(toAbsoluteUrl(sampleEndpoint.path), copyBtn, `${renderIcon("copy", 13)} Copiar URL`);
  });

  if (carouselCountries.length > 1) {
    let activeCountry = 0;
    let dataRequest = 0;
    let timer;
    const updateCountryDetails = async (country) => {
      const requestId = ++dataRequest;
      const title = container.querySelector("#hero-country-title");
      const description = container.querySelector("#hero-country-description");
      const details = container.querySelector("#hero-country-data");
      if (!title || !description || !details) return;

      const hero = container.querySelector(".home-hero");
      const imagePath = country.image || `assets/img/countries/${country.id}.jpg`;
      hero?.style.setProperty("--active-country-image", `url('${imagePath.replaceAll("'", "%27")}')`);
      hero?.style.setProperty("--active-country-flag", `url('${country.flag.replaceAll("'", "%27")}')`);

      title.innerHTML = `Datos estructurados de <span class="gradient-text">${escapeHtml(country.name)}</span> en JSON.`;
      description.textContent = country.description || `Explora datos de ${country.name} y consulta sus recursos estáticos directamente con fetch().`;
      details.innerHTML = `<span class="country-data-item"><small>PAÍS ACTIVO</small><strong>${escapeHtml(country.name)}</strong></span><span class="country-data-item"><small>DATOS</small><strong>Cargando JSON…</strong></span>`;

      const overview = country.endpoints.find((endpoint) => /overview/i.test(`${endpoint.id} ${endpoint.title} ${endpoint.path}`));
      if (!overview) return;
      try {
        const response = await loadJson(overview.path);
        if (requestId !== dataRequest) return;
        const data = response.data?.data || {};
        const countryData = data.country || {};
        const regions = Array.isArray(data.regions) ? data.regions.length : null;
        const population = Number(countryData.population);
        const fields = [
          ["CAPITAL", countryData.capital || "—"],
          ["POBLACIÓN", Number.isFinite(population) ? new Intl.NumberFormat("es-CO", { notation: "compact", maximumFractionDigits: 1 }).format(population) : "—"],
          ["ZONA HORARIA", countryData.utc_offset || countryData.timezone || "—"],
          ["REGIONES", regions === null ? "—" : String(regions)],
        ];
        details.innerHTML = fields.map(([label, value]) => `<span class="country-data-item"><small>${label}</small><strong>${escapeHtml(value)}</strong></span>`).join("");
      } catch {
        if (requestId === dataRequest) details.innerHTML = `<span class="country-data-item"><small>PAÍS ACTIVO</small><strong>${escapeHtml(country.name)}</strong></span><span class="country-data-item"><small>DATOS</small><strong>Consulta el endpoint JSON</strong></span>`;
      }
    };
    const showCountry = (index) => {
      activeCountry = (index + carouselCountries.length) % carouselCountries.length;
      updateCountryDetails(carouselCountries[activeCountry]);
      container.querySelectorAll("[data-destination-slot]").forEach((slot, offset) => {
        const country = carouselCountries[(activeCountry + offset) % carouselCountries.length];
        slot.outerHTML = countryCard(country, offset);
      });
    };
    const restart = () => {
      window.clearInterval(timer);
      if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        timer = window.setInterval(() => showCountry(activeCountry + 1), 5000);
      }
    };
    const pause = () => window.clearInterval(timer);
    const carousel = container.querySelector(".destination-carousel");
    const hero = container.querySelector(".home-hero");
    let dragStartX = null;
    let suppressClick = false;
    hero?.addEventListener("pointerdown", (event) => {
      if (!event.isPrimary) return;
      if (event.target.closest("a, button, input, select, textarea")) return;
      dragStartX = event.clientX;
      pause();
    });
    window.addEventListener("pointerup", (event) => {
      if (dragStartX === null) return;
      const distance = event.clientX - dragStartX;
      dragStartX = null;
      if (Math.abs(distance) < 45) {
        restart();
        return;
      }
      suppressClick = true;
      showCountry(activeCountry + (distance < 0 ? 1 : -1));
      restart();
      window.setTimeout(() => { suppressClick = false; }, 0);
    });
    hero?.addEventListener("pointercancel", () => { dragStartX = null; restart(); });
    hero?.addEventListener("click", (event) => {
      if (!suppressClick) return;
      event.preventDefault();
      event.stopPropagation();
    }, true);
    carousel?.addEventListener("mouseenter", pause);
    carousel?.addEventListener("mouseleave", restart);
    carousel?.addEventListener("focusin", pause);
    carousel?.addEventListener("focusout", (event) => {
      if (!carousel.contains(event.relatedTarget)) restart();
    });
    showCountry(0);
    restart();
  }
}
