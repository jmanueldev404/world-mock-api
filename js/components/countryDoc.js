import { getFullUrl, showCopied } from "../api.js";

export function renderCountryDoc(container, country, activeEpPath, { onSelectEndpoint }) {
  const bannerStyle = country.image ? `style="background-image:url('${country.image}')"` : "";

  container.innerHTML = `
    <div class="country-banner" ${bannerStyle}>
      <div class="country-banner-inner">
        <span class="banner-flag">${country.flag}</span>
        <div>
          <span class="eyebrow">${country.name_en.toUpperCase()}</span>
          <h1>${country.name}</h1>
        </div>
      </div>
    </div>

    <p class="lead">${country.description}</p>

    <div class="endpoint-list">
      ${country.endpoints
        .map(
          (ep) => `
          <div class="endpoint-row ${ep.path === activeEpPath ? "active" : ""}">
            <div class="endpoint-meta">
              <div class="endpoint-title">
                <span class="method-badge">${ep.method}</span>
                <strong>${ep.title}</strong>
              </div>
              <code class="mono small muted">${ep.path}</code>
              <span class="small muted">${ep.description}</span>
            </div>
            <div class="endpoint-btns">
              <button class="btn-small" data-preview="${ep.path}">Probar</button>
              <button class="btn-small" data-copy="${ep.path}">Copiar</button>
            </div>
          </div>
        `
        )
        .join("")}
    </div>
  `;

  container.querySelectorAll("[data-preview]").forEach((btn) => {
    btn.addEventListener("click", () => onSelectEndpoint(btn.dataset.preview));
  });

  container.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      await navigator.clipboard.writeText(getFullUrl(btn.dataset.copy));
      showCopied(btn, "Copiar");
    });
  });
}
