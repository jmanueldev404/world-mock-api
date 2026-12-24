import { fetchJson, getFullUrl, showCopied } from "../api.js";

export async function renderExplorer(container, path, label) {
  container.innerHTML = `
    <section class="explorer">
      <div class="explorer-head">
        <h2>JSON Explorer</h2>
        <span class="mono small muted">${label}</span>
      </div>
      <div class="code-card">
        <div class="explorer-bar">
          <div class="explorer-url">
            <span class="method-badge">GET</span>
            <code class="mono small">${path}</code>
          </div>
          <div class="endpoint-btns">
            <button id="copy-url" class="btn-small" type="button">URL</button>
            <button id="copy-json" class="btn-small" type="button">JSON</button>
          </div>
        </div>
        <pre id="json-out" class="json-out">Cargando...</pre>
      </div>
    </section>
  `;

  const outEl = container.querySelector("#json-out");
  let jsonText = "";

  container.querySelector("#copy-url").addEventListener("click", async (e) => {
    await navigator.clipboard.writeText(getFullUrl(path));
    showCopied(e.currentTarget, "URL");
  });

  container.querySelector("#copy-json").addEventListener("click", async (e) => {
    if (!jsonText) return;
    await navigator.clipboard.writeText(jsonText);
    showCopied(e.currentTarget, "JSON");
  });

  try {
    const data = await fetchJson(path);
    jsonText = JSON.stringify(data, null, 2);
    outEl.textContent = jsonText;
  } catch (err) {
    outEl.textContent = `Error al cargar ${path}: ${err.message}`;
  }
}
