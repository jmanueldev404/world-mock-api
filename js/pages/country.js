// Country view: presents metadata and connects route selection to the Explorer.

import { renderIcon } from "../core/icons.js";
import { toAbsoluteUrl, escapeHtml, copyText } from "../core/dom.js";

export function renderCountryView(container, country, activeEndpointPath, actions) {
  const bannerStyle = country.image
    ? `style="background-image:linear-gradient(to right, rgba(7,9,14,0.92), rgba(7,9,14,0.55)), url('${escapeHtml(country.image)}')"`
    : "";

  container.innerHTML = `
    <nav class="breadcrumb" aria-label="Breadcrumb">
      <a href="index.html" class="breadcrumb-btn">Inicio</a>
      <span aria-hidden="true">/</span>
      <a href="countries.html" class="breadcrumb-btn">Países</a>
      <span aria-hidden="true">/</span>
      <span class="soft">${escapeHtml(country.name)}</span>
    </nav>

    <div class="country-banner" ${bannerStyle}>
      <div class="country-banner-inner">
        <div class="banner-left">
          <img class="flag-img-xl" src="${escapeHtml(country.flag)}" alt="Bandera de ${escapeHtml(country.name)}" loading="lazy" />
          <div>
            <span class="eyebrow" style="margin-bottom:4px;">
              ${escapeHtml(country.name_en)}${country.name_native ? ` · ${escapeHtml(country.name_native)}` : ""}
            </span>
            <h1>${escapeHtml(country.name)}</h1>
            <p class="muted small" style="max-width:560px;">${escapeHtml(country.description)}</p>
          </div>
        </div>
        <div class="banner-stat">
          <span class="status-pill ok">${country.endpoints.length} endpoints GET</span>
          <span class="mono xs muted">/mock/v1/countries/${escapeHtml(country.id)}/</span>
        </div>
      </div>
    </div>

    <div class="doc-section-title">
      <h2>Endpoints disponibles</h2>
      <span class="muted xs mono">Haz clic en cualquiera para probarlo abajo</span>
    </div>

    <div class="endpoint-list">
      ${country.endpoints
        .map(
          (ep) => `
          <div class="endpoint-row ${ep.path === activeEndpointPath ? "active" : ""}" data-ep-row="${escapeHtml(ep.path)}">
            <div class="endpoint-meta">
              <div class="endpoint-title">
                <span class="method-badge">${escapeHtml(ep.method)}</span>
                <strong>${escapeHtml(ep.title)}</strong>
              </div>
              <code class="mono xs accent truncate">${escapeHtml(ep.path)}</code>
              <span class="small muted">${escapeHtml(ep.description)}</span>
            </div>
            <div class="endpoint-btns">
              <button type="button" class="btn-small" data-preview="${escapeHtml(ep.path)}">${renderIcon("zap", 13)} Probar</button>
              <button type="button" class="btn-small" data-copy="${escapeHtml(ep.path)}">${renderIcon("copy", 13)} URL</button>
              <a class="btn-small" href="${escapeHtml(ep.path)}" target="_blank" rel="noopener noreferrer" title="Abrir JSON crudo">${renderIcon("external", 13)}</a>
            </div>
          </div>
        `
        )
        .join("")}
    </div>
  `;

  container.querySelectorAll(".endpoint-row").forEach((row) => {
    row.addEventListener("click", (e) => {
      if (e.target.closest("button, a")) return;
      actions.onSelectEndpoint(row.dataset.epRow);
    });
  });

  container.querySelectorAll("[data-preview]").forEach((btn) => {
    btn.addEventListener("click", () => actions.onSelectEndpoint(btn.dataset.preview));
  });

  container.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", () => {
      copyText(toAbsoluteUrl(btn.dataset.copy), btn, `${renderIcon("copy", 13)} URL`);
    });
  });
}
