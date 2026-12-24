// JSON inspection panel: request, HTTP metadata, formatting, snippets, and copy actions.

import { loadJson } from "../core/api.js";
import { renderIcon } from "../core/icons.js";
import {
  toAbsoluteUrl,
  formatFileSize,
  escapeHtml,
  formatJsonHtml,
  createCodeSnippets,
  copyText,
  downloadJsonFile,
} from "../core/dom.js";

// Find nested image references without changing the original JSON response.
function collectImageRefs(value, path = [], output = []) {
  if (Array.isArray(value)) {
    value.forEach((item, index) => collectImageRefs(item, [...path, String(index)], output));
  } else if (value && typeof value === "object") {
    Object.entries(value).forEach(([key, item]) => {
      const isImageField = /^(image|image_url|cover_image|cover_url|banner_url|thumbnail_url)$/i.test(key);
      if (isImageField && typeof item === "string" && item.trim()) {
        output.push({ label: [...path, key].filter((part) => !/^\d+$/.test(part)).join(" · "), url: item.trim() });
      }
      if (item && typeof item === "object") collectImageRefs(item, [...path, key], output);
    });
  }
  return output;
}

export async function renderJsonExplorer(container, endpoint, country) {
  const fullUrl = toAbsoluteUrl(endpoint.path);
  const snippets = createCodeSnippets(fullUrl);
  const filename = endpoint.path.split("/").pop() || "response.json";

  container.innerHTML = `
    <section class="explorer" id="json-explorer">
      <div class="explorer-head">
        <h2>${renderIcon("terminal", 18)} JSON Explorer</h2>
        <span class="mono xs muted">${escapeHtml(country.name)} · ${escapeHtml(endpoint.title)}</span>
      </div>

      <div class="code-card">
        <div class="explorer-bar">
          <div class="explorer-url">
            <span class="method-badge">${escapeHtml(endpoint.method || "GET")}</span>
            <code class="mono small truncate">${escapeHtml(endpoint.path)}</code>
          </div>
          <div class="endpoint-btns">
            <button id="exp-refresh" class="btn-small" type="button" title="Volver a consultar">${renderIcon("refresh", 13)} Re-ejecutar</button>
            <button id="exp-copy-url" class="btn-small" type="button">${renderIcon("copy", 13)} URL</button>
            <button id="exp-copy-json" class="btn-small" type="button">${renderIcon("copy", 13)} JSON</button>
            <button id="exp-download" class="btn-small" type="button" title="Descargar archivo JSON">${renderIcon("download", 13)} .json</button>
            <a class="btn-small" href="${escapeHtml(endpoint.path)}" target="_blank" rel="noopener noreferrer" title="Abrir JSON crudo">${renderIcon("external", 13)}</a>
          </div>
        </div>

        <div class="explorer-meta-bar">
          <div class="explorer-tabs" role="tablist">
            <button type="button" role="tab" class="tab-btn active" data-exp-tab="response">Response</button>
            <button type="button" role="tab" class="tab-btn" data-exp-tab="meta">Meta</button>
            <button type="button" role="tab" class="tab-btn" data-exp-tab="code">Código</button>
          </div>
          <div class="explorer-badges" id="exp-badges">
            <span class="status-pill meta">Consultando...</span>
          </div>
        </div>

        <div id="exp-toolbar"></div>
        <div id="exp-body">
          <pre class="json-out muted">Cargando ${escapeHtml(endpoint.path)}...</pre>
        </div>
      </div>
    </section>
  `;

  const badgesEl = container.querySelector("#exp-badges");
  const toolbarEl = container.querySelector("#exp-toolbar");
  const bodyEl = container.querySelector("#exp-body");

  let response = null;
  let formattedJson = "";
  let activeTab = "response";
  let activeSnippetLang = "fetch";
  let searchQuery = "";

  const renderBadges = () => {
    const lines = formattedJson.split("\n").length;
    badgesEl.innerHTML = `
      <span class="status-pill ok">${response.status} ${escapeHtml(response.statusText)}</span>
      <span class="status-pill meta">${response.cached ? "cache" : `${response.elapsedMs} ms`}</span>
      <span class="status-pill meta">${formatFileSize(response.bytes)}</span>
      <span class="status-pill meta">${lines} líneas</span>
    `;
  };

  const renderResponseTab = () => {
    toolbarEl.innerHTML = `
      <div class="explorer-filter">
        ${renderIcon("search", 14, "muted")}
        <input id="exp-search" type="search" class="sidebar-search" placeholder="Buscar clave o valor en el JSON..." value="${escapeHtml(searchQuery)}" autocomplete="off" />
        <span id="exp-hits" class="mono xs muted"></span>
      </div>
    `;

    const pre = document.createElement("pre");
    pre.className = "json-out";
    const imageRefs = collectImageRefs(response?.data).slice(0, 24);
    if (imageRefs.length) {
      const gallery = document.createElement("div");
      gallery.className = "json-image-gallery";
      gallery.setAttribute("aria-label", "Imágenes incluidas en la respuesta JSON");
      const galleryTitle = document.createElement("h3");
      galleryTitle.textContent = "Imágenes de la respuesta";
      gallery.append(galleryTitle);
      imageRefs.forEach(({ label, url }) => {
        const figure = document.createElement("figure");
        figure.className = "json-image-item";
        const image = document.createElement("img");
        image.loading = "lazy";
        image.alt = label || "Imagen del recurso";
        image.src = url;
        image.addEventListener("error", () => {
          figure.remove();
          if (!gallery.querySelector("figure")) gallery.remove();
        }, { once: true });
        const caption = document.createElement("figcaption");
        caption.textContent = label || "Imagen";
        figure.append(image, caption);
        gallery.append(figure);
      });
      bodyEl.replaceChildren(gallery, pre);
    } else {
      bodyEl.replaceChildren(pre);
    }

    const hitsEl = toolbarEl.querySelector("#exp-hits");
    const updateHighlight = () => {
      const { html, matches } = formatJsonHtml(formattedJson, searchQuery);
      pre.innerHTML = html;
      hitsEl.textContent =
        searchQuery.trim().length >= 2
          ? matches
            ? `${matches} ${matches === 1 ? "coincidencia" : "coincidencias"}`
            : "Sin coincidencias"
          : "";
    };

    updateHighlight();
    toolbarEl.querySelector("#exp-search")?.addEventListener("input", (e) => {
      searchQuery = e.target.value;
      updateHighlight();
    });
  };

  const renderMetaTab = () => {
    toolbarEl.innerHTML = "";
    const meta = response?.data?.meta || {};
    const rows = [
      ["URL completa", fullUrl],
      ["Método", endpoint.method || "GET"],
      ["HTTP Status", `${response.status} ${response.statusText}`],
      ["Content-Type", response.contentType],
      ["Tamaño", `${formatFileSize(response.bytes)} (${response.bytes} bytes)`],
      ["Origen", response.cached ? "Memoria (caché local)" : `Red (${response.elapsedMs} ms)`],
      ...Object.entries(meta).map(([key, value]) => [
        `meta.${key}`,
        typeof value === "object" ? JSON.stringify(value) : String(value),
      ]),
    ];

    bodyEl.innerHTML = `
      <table class="meta-table">
        <tbody>
          ${rows.map(([k, v]) => `<tr><th>${escapeHtml(k)}</th><td>${escapeHtml(v)}</td></tr>`).join("")}
        </tbody>
      </table>
    `;
  };

  const renderCodeTab = () => {
    toolbarEl.innerHTML = `
      <div class="explorer-snippet-bar">
        <button type="button" class="tab-btn ${activeSnippetLang === "fetch" ? "active" : ""}" data-snip="fetch">JavaScript</button>
        <button type="button" class="tab-btn ${activeSnippetLang === "curl" ? "active" : ""}" data-snip="curl">cURL</button>
        <button type="button" class="tab-btn ${activeSnippetLang === "python" ? "active" : ""}" data-snip="python">Python</button>
        <button type="button" class="btn-small" id="exp-copy-snip" style="margin-left:auto;">${renderIcon("copy", 13)} Copiar código</button>
      </div>
    `;

    bodyEl.innerHTML = `<pre class="json-out"><code>${escapeHtml(snippets[activeSnippetLang])}</code></pre>`;

    toolbarEl.querySelectorAll("[data-snip]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeSnippetLang = btn.dataset.snip;
        renderCodeTab();
      });
    });

    toolbarEl.querySelector("#exp-copy-snip")?.addEventListener("click", (e) => {
      copyText(snippets[activeSnippetLang], e.currentTarget, `${renderIcon("copy", 13)} Copiar código`);
    });
  };

  const renderActiveTab = () => {
    if (!response) return;
    if (activeTab === "response") renderResponseTab();
    else if (activeTab === "meta") renderMetaTab();
    else renderCodeTab();
  };

  const fetchEndpoint = async (force = false) => {
    badgesEl.innerHTML = `<span class="status-pill meta">Consultando...</span>`;
    bodyEl.innerHTML = `<pre class="json-out muted">Cargando ${escapeHtml(endpoint.path)}...</pre>`;
    try {
      response = await loadJson(endpoint.path, { force });
      formattedJson = JSON.stringify(response.data, null, 2);
      renderBadges();
      renderActiveTab();
    } catch (err) {
      response = null;
      badgesEl.innerHTML = `<span class="status-pill err">Error</span>`;
      toolbarEl.innerHTML = "";
      bodyEl.innerHTML = `
        <div style="padding:24px;text-align:center;">
          <p class="small" style="color:var(--red);margin-bottom:10px;">
            Error al cargar <code>${escapeHtml(endpoint.path)}</code>: ${escapeHtml(err.message)}
          </p>
          <button type="button" class="btn-small" id="exp-retry">Reintentar</button>
        </div>
      `;
      bodyEl.querySelector("#exp-retry")?.addEventListener("click", () => fetchEndpoint(true));
    }
  };

  container.querySelectorAll("[data-exp-tab]").forEach((tab) => {
    tab.addEventListener("click", () => {
      activeTab = tab.dataset.expTab;
      container.querySelectorAll("[data-exp-tab]").forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
      renderActiveTab();
    });
  });

  container.querySelector("#exp-refresh")?.addEventListener("click", () => fetchEndpoint(true));
  container.querySelector("#exp-copy-url")?.addEventListener("click", (e) => {
    copyText(fullUrl, e.currentTarget, `${renderIcon("copy", 13)} URL`);
  });
  container.querySelector("#exp-copy-json")?.addEventListener("click", (e) => {
    if (formattedJson) copyText(formattedJson, e.currentTarget, `${renderIcon("copy", 13)} JSON`);
  });
  container.querySelector("#exp-download")?.addEventListener("click", () => {
    if (formattedJson) downloadJsonFile(filename, formattedJson);
  });

  fetchEndpoint(false);
}
