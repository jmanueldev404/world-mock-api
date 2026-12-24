// Technical guide: explains the meta/data contract and shows HTTP usage examples.

import { renderIcon } from "../core/icons.js";
import { toAbsoluteUrl, escapeHtml, formatJsonHtml, createCodeSnippets, copyText } from "../core/dom.js";

export function renderGuideView(container, catalog) {
  const sampleUrl = toAbsoluteUrl("mock/v1/countries/japon/overview.json");
  const snippets = createCodeSnippets(sampleUrl);
  const schemaHtml = formatJsonHtml({
    meta: {
      api_version: catalog.version,
      status: "success",
      code: 200,
      endpoint: "/api/v1/japan/overview",
      timestamp: "2026-12-23T17:54:00-05:00",
    },
    data: {
      country: { name_es: "Japón", capital: "Tokio" },
    },
  }).html;

  container.innerHTML = `
    <div class="page-header">
      <span class="eyebrow">DOCUMENTACIÓN</span>
      <h1>Guía rápida de la API</h1>
      <p class="lead">Todo lo que necesitas saber para consumir <strong>world-mock-api</strong> desde cualquier frontend, script o prototipo sin autenticación.</p>
    </div>

    <div class="guide-grid">
      <article class="guide-card">
        <h2>1. URL base y método</h2>
        <p class="muted small">Todos los endpoints son archivos JSON estáticos accesibles mediante <code>GET</code>. No requieren headers ni API keys.</p>
        <div class="code-card" style="margin-top:12px;">
          <div class="code-card-head mono xs muted">
            <span>URL base</span>
            <button type="button" class="btn-small" id="guide-copy-base">${renderIcon("copy", 13)} Copiar</button>
          </div>
          <pre><code>${escapeHtml(toAbsoluteUrl("mock/v1/"))}</code></pre>
        </div>
      </article>

      <article class="guide-card">
        <h2>2. Estructura estándar (meta + data)</h2>
        <p class="muted small">Cada respuesta separa los metadatos de la petición (<code>meta</code>) del contenido principal (<code>data</code>).</p>
        <div class="code-card" style="margin-top:12px;">
          <div class="code-card-head mono xs muted"><span>Ejemplo de respuesta</span></div>
          <pre><code>${schemaHtml}</code></pre>
        </div>
      </article>

      <article class="guide-card guide-span-2">
        <div class="quickstart-head" style="margin:-20px -20px 14px;border-radius:12px 12px 0 0;">
          <h2 style="font-size:1.05rem;">3. Ejemplos de consumo</h2>
          <div class="quickstart-tabs">
            <button type="button" class="tab-btn active" data-guide-lang="fetch">JavaScript</button>
            <button type="button" class="tab-btn" data-guide-lang="curl">cURL</button>
            <button type="button" class="tab-btn" data-guide-lang="python">Python</button>
          </div>
        </div>
        <div class="code-card">
          <pre id="guide-snippet-code"><code>${escapeHtml(snippets.fetch)}</code></pre>
        </div>
      </article>

      <article class="guide-card guide-span-2">
        <h2>4. Cómo agregar un nuevo país o endpoint</h2>
        <p class="muted small" style="margin-bottom:10px;">El hub se alimenta dinámicamente desde <code>mock/v1/index.json</code>. Para ampliar el catálogo:</p>
        <ol class="guide-steps small soft">
          <li>Crea la carpeta del país en <code>mock/v1/countries/&lt;id&gt;/</code> y añade sus archivos <code>.json</code> siguiendo el formato <code>meta</code> + <code>data</code>.</li>
          <li>Agrega su bandera SVG en <code>assets/img/flags/&lt;id&gt;.svg</code>.</li>
          <li>Registra el país y sus endpoints dentro del arreglo <code>countries</code> en <code>mock/v1/index.json</code>.</li>
          <li>La landing, el sidebar, la tabla de endpoints y el explorador se actualizan automáticamente.</li>
        </ol>
      </article>
    </div>
  `;

  container.querySelector("#guide-copy-base")?.addEventListener("click", (e) => {
    copyText(toAbsoluteUrl("mock/v1/"), e.currentTarget, `${renderIcon("copy", 13)} Copiar`);
  });

  const codeEl = container.querySelector("#guide-snippet-code code");
  container.querySelectorAll("[data-guide-lang]").forEach((tab) => {
    tab.addEventListener("click", () => {
      container.querySelectorAll("[data-guide-lang]").forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
      codeEl.textContent = snippets[tab.dataset.guideLang];
    });
  });
}
