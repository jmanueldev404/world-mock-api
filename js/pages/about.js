// Project information: authorship, status, roadmap, and catalog license.

import { renderIcon } from "../core/icons.js";
import { escapeHtml } from "../core/dom.js";

export function renderAboutView(container, catalog) {
  container.innerHTML = `
    <div class="page-header">
      <span class="eyebrow">ACERCA DEL PROYECTO</span>
      <h1>world-mock-api</h1>
      <p class="lead">Proyecto open-data mantenido por <strong>${escapeHtml(catalog.author)}</strong> para ofrecer datos estructurados y listos para usar en portafolios, pruebas y proyectos educativos.</p>
    </div>

    <div class="guide-grid">
      <article class="guide-card">
        <h2>Información general</h2>
        <table class="meta-table" style="margin-top:8px;">
          <tbody>
            <tr><th>Versión actual</th><td>v${escapeHtml(catalog.version)}</td></tr>
            <tr><th>Autor</th><td>${escapeHtml(catalog.author)}</td></tr>
            <tr><th>Licencia</th><td>${escapeHtml(catalog.license)}</td></tr>
            <tr><th>Última actualización</th><td>${escapeHtml(catalog.updated_at)}</td></tr>
            <tr><th>Formato</th><td>JSON UTF-8 Estático</td></tr>
          </tbody>
        </table>
      </article>

      <article class="guide-card">
        <h2>Roadmap</h2>
        <ul class="roadmap-list small">
          <li><span class="status-pill ok">Activo</span> <span>Catálogo <code>v1</code> con 7 países de Asia (Oriental y Sudeste Asiático)</span></li>
          <li><span class="status-pill meta">Próximo</span> <span>Agregar Europa y América Latina al catálogo</span></li>
          <li><span class="status-pill meta">Planificado</span> <span>Esquemas extendidos en <code>mock/v2-next/</code> con más filtros</span></li>
        </ul>
      </article>

      <article class="guide-card guide-span-2">
        <h2>Licencia y atribución</h2>
        <p class="muted small" style="margin-bottom:14px;">
          Distribuido bajo <strong>${escapeHtml(catalog.license)}</strong>: uso no comercial permitido con atribución obligatoria al autor (<code>jmanueldev404</code>).
        </p>
        <div class="actions" style="margin-bottom:0;">
          <a href="${escapeHtml(catalog.repository)}" target="_blank" rel="noopener noreferrer" class="btn-primary">${renderIcon("github", 16)} Ver en GitHub</a>
          <a href="${escapeHtml(catalog.repository)}/blob/main/LICENSE" target="_blank" rel="noopener noreferrer" class="btn-secondary">${renderIcon("external", 15)} Leer LICENSE completa</a>
        </div>
      </article>
    </div>
  `;
}
