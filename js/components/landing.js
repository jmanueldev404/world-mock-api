export function renderLanding(container, catalog, { onOpenCountry, onOpenDocs }) {
  const totalEndpoints = catalog.countries.reduce((acc, c) => acc + c.endpoints.length, 0);

  const cardsHtml = catalog.countries
    .map(
      (c) => `
      <button type="button" class="country-card" data-country-id="${c.id}">
        <div class="country-card-cover" ${c.image ? `style="background-image:url('${c.image}')"` : ""}>
          <span class="country-card-flag">${c.flag}</span>
        </div>
        <div class="country-card-body">
          <div class="country-card-title">
            <h3>${c.name}</h3>
            <span class="muted mono small">${c.name_en}</span>
          </div>
          <p class="muted small">${c.description}</p>
          <div class="country-card-foot mono small">
            <span>${c.endpoints.length} endpoints</span>
            <span class="accent">Ver docs →</span>
          </div>
        </div>
      </button>
    `
    )
    .join("");

  container.innerHTML = `
    <section id="top" class="hero">
      <div class="hero-copy">
        <span class="eyebrow">STATIC JSON API · v${catalog.version}</span>
        <h1>Datos de <span class="gradient-text">países, cultura y anime</span> listos para fetch.</h1>
        <p class="lead">Hub público en JSON para portafolios, prototipos y aprendizaje. Sin API keys ni configuración.</p>
        <div class="actions">
          <button id="btn-start" class="btn-primary" type="button">Explorar Docs →</button>
          <a href="mock/v1/index.json" target="_blank" class="btn-secondary">index.json</a>
        </div>
        <div class="stats">
          <div><strong>${catalog.countries.length}</strong><span>Países</span></div>
          <div><strong>${totalEndpoints}</strong><span>Endpoints</span></div>
          <div><strong>0</strong><span>API Keys</span></div>
        </div>
      </div>

      <div class="code-card">
        <div class="code-card-head mono small muted">
          <span class="dots"><i></i><i></i><i></i></span>
          GET /mock/v1/countries/japon/overview.json
        </div>
        <pre><code>{
  <span class="k">"meta"</span>: { <span class="k">"status"</span>: <span class="s">"success"</span>, <span class="k">"code"</span>: <span class="n">200</span> },
  <span class="k">"data"</span>: {
    <span class="k">"country"</span>: {
      <span class="k">"name_es"</span>: <span class="s">"Japón"</span>,
      <span class="k">"capital"</span>: <span class="s">"Tokio"</span>,
      <span class="k">"currency"</span>: <span class="s">"JPY (¥)"</span>
    }
  }
}</code></pre>
      </div>
    </section>

    <section id="countries" class="section">
      <div class="section-head">
        <span class="eyebrow">CATÁLOGO</span>
        <h2>Explora por país</h2>
      </div>
      <div class="cards-grid">${cardsHtml}</div>
    </section>

    <section id="features" class="section">
      <div class="section-head">
        <span class="eyebrow">SIMPLE Y ESCALABLE</span>
        <h2>Pensado para devs</h2>
      </div>
      <div class="features-grid">
        <div class="feature-card">
          <div class="feature-head">
            <img class="icon-svg" src="assets/icons/zap.svg" alt="" />
            <h3>Cero fricción</h3>
          </div>
          <p class="muted small">Consúmelo directo con <code>fetch()</code>. Sin registro ni límites.</p>
        </div>
        <div class="feature-card">
          <div class="feature-head">
            <img class="icon-svg" src="assets/icons/folder.svg" alt="" />
            <h3>Estructura limpia</h3>
          </div>
          <p class="muted small">Todos los países siguen el mismo patrón <code>meta</code> + <code>data</code>.</p>
        </div>
        <div class="feature-card">
          <div class="feature-head">
            <img class="icon-svg" src="assets/icons/search.svg" alt="" />
            <h3>Explorer en vivo</h3>
          </div>
          <p class="muted small">Prueba respuestas y copia la URL o el JSON formateado al instante.</p>
        </div>
      </div>
    </section>

    <footer class="footer">
      <span><strong>ManuelDev</strong> (<code>jmanueldev404</code>) · ${catalog.license}</span>
      <span class="muted small">Uso no comercial con atribución obligatoria.</span>
    </footer>
  `;

  container.querySelector("#btn-start").addEventListener("click", onOpenDocs);
  container.querySelectorAll("[data-country-id]").forEach((btn) => {
    btn.addEventListener("click", () => onOpenCountry(btn.dataset.countryId));
  });
}
