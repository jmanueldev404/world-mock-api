// Landing explicativa de la API (index.html)

import { loadJson } from "../core/api.js";
import { renderIcon } from "../core/icons.js";
import { toAbsoluteUrl, escapeHtml, formatJsonHtml, copyText } from "../core/dom.js";

export function renderHomeView(container, catalog) {
  const allEndpoints = catalog.countries.flatMap((c) => c.endpoints);
  const sampleEndpoint = allEndpoints[0] || { title: "index.json", path: "mock/v1/index.json" };

  container.innerHTML = `
    <section class="hero">
      <div class="hero-copy">
        <div class="eyebrow-pill">
          <span class="badge-dot"></span>
          <span class="mono xs accent">STATIC JSON API · v${escapeHtml(catalog.version)}</span>
        </div>
        <h1>Datos de <span class="gradient-text">todo el mundo</span> listos para fetch.</h1>
        <p class="lead">
          <strong>world-mock-api</strong> es un hub público de archivos JSON estáticos organizados por país para portafolios, prototipos y aprendizaje. Sin API keys, sin registro y con estructura escalable <code>meta</code> + <code>data</code>.
        </p>
        <div class="actions">
          <a href="countries.html" class="btn-primary">Explorar Países ${renderIcon("arrowRight", 16)}</a>
          <a href="guide.html" class="btn-secondary">${renderIcon("terminal", 16)} Leer Guía API</a>
        </div>
        <div class="stats">
          <div class="stat-item"><strong>${catalog.countries.length}</strong><span>${catalog.countries.length === 1 ? "País" : "Países"}</span></div>
          <div class="stat-item"><strong>${allEndpoints.length}</strong><span>Endpoints</span></div>
          <div class="stat-item"><strong>0</strong><span>API Keys</span></div>
          <div class="stat-item"><strong>JSON</strong><span>UTF-8 Estático</span></div>
        </div>
      </div>

      <div class="hero-visual">
        <img class="hero-globe-img" src="assets/img/ui/hero-world.jpg" alt="Red global de datos world-mock-api" />
        <div class="hero-flags-bar">
          ${catalog.countries
            .map(
              (c) => `
              <a href="docs.html?country=${encodeURIComponent(c.id)}" class="hero-flag-chip" title="${escapeHtml(c.name)}">
                <img class="flag-img" src="${escapeHtml(c.flag)}" alt="${escapeHtml(c.name)}" />
                <span>${escapeHtml(c.name)}</span>
              </a>
            `
            )
            .join("")}
        </div>
      </div>
    </section>

    <section class="section">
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
}
