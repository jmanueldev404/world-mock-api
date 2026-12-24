# world-mock-api

Hub público de APIs JSON estáticas con información organizada por país (cultura, datos generales, blogs y calendarios de anime). Listo para consumir con `fetch()`, sin API keys ni configuración.

## Características

- **Cero fricción**: archivos JSON estáticos UTF-8 servidos directamente por CDN.
- **Esquema consistente**: cada respuesta sigue la estructura `meta` + `data`.
- **Explorer interactivo en vivo**:
  - Resaltado de sintaxis JSON y buscador interno con conteo de coincidencias.
  - Inspección de metadatos (`HTTP status`, latencia, tamaño en bytes, `meta.*`).
  - Snippets listos para copiar (`JavaScript fetch`, `cURL`, `Python`).
  - Descarga directa `.json`, copia de URL/JSON y botón de re-ejecución.
- **Navegación moderna**:
  - Sidebar colapsable y persistente con buscador integrado.
  - Enrutamiento por hash (`#/docs/japon?ep=...`) para compartir enlaces directos.
  - Diseño responsive adaptable a escritorio y móvil.

## Estructura del proyecto

```text
world-mock-api/
├── index.html                  # Landing explicativa de la API
├── countries.html              # Catálogo completo de países
├── endpoints.html              # Tabla unificada de endpoints
├── guide.html                  # Guía API y esquema meta + data
├── about.html                  # Acerca del proyecto, roadmap y licencia
├── docs.html                   # Documentación por país + JSON Explorer (?country=...)
├── css/
│   ├── main.css                # Entrada única de estilos (@import)
│   ├── tokens.css              # Variables, reset, tipografía y utilidades
│   ├── layout.css              # Shell, sidebar, barra móvil y botones
│   ├── pages.css               # Home, catálogo, guía, endpoints y acerca
│   └── explorer.css            # Vista de país, JSON Explorer y sintaxis
├── js/
│   ├── app.js                  # Bootstrap compartido según data-page
│   ├── core/
│   │   ├── api.js              # Cliente HTTP JSON con caché y métricas
│   │   ├── icons.js            # Iconos SVG inline
│   │   └── dom.js              # Helpers puros (escape, filtros, highlight, copia)
│   ├── components/
│   │   ├── sidebar.js          # Barra lateral colapsable y header móvil
│   │   ├── countryCards.js     # Tarjetas reutilizables de países
│   │   └── explorer.js         # JSON Explorer interactivo
│   └── pages/
│       ├── home.js             # Landing explicativa
│       ├── countries.js        # Catálogo completo
│       ├── endpoints.js        # Referencia de endpoints
│       ├── guide.js            # Guía API y esquema
│       ├── about.js            # Acerca, roadmap y licencia
│       └── country.js          # Documentación por país
├── assets/
│   └── img/flags/              # Banderas SVG locales
└── mock/
    └── v1/
        ├── index.json          # Catálogo maestro de países y endpoints
        └── countries/
            └── japon/
                ├── overview.json
                ├── blog.json
                └── anime/winter-2027.json
```

## Endpoints disponibles (`v1`)

| País | Endpoint | Descripción |
| --- | --- | --- |
| Catálogo | `GET /mock/v1/index.json` | Lista completa de países y sus endpoints. |
| Japón | `GET /mock/v1/countries/japon/overview.json` | Datos del país, regiones, visas, transporte y etiqueta cultural. |
| Japón | `GET /mock/v1/countries/japon/blog.json` | Artículos sobre costo de vida en Tokio y cultura diaria. |
| Japón | `GET /mock/v1/countries/japon/anime/winter-2027.json` | Calendario de estrenos de anime, horarios JST/COT y plataformas. |

## Uso rápido

```js
const res = await fetch("mock/v1/countries/japon/overview.json");
const { meta, data } = await res.json();
console.log(meta.status, data.country.capital);
```

## Ejecutar localmente

Como la aplicación usa módulos ES (`type="module"`) y `fetch()`, ábrela con cualquier servidor estático local:

```bash
python3 -m http.server 8080
# o
npx serve .
```

Luego visita `http://localhost:8080`.

## Licencia

**ManuelDev NC-BY v1.3** — Uso no comercial con atribución obligatoria. Consulta [LICENSE](LICENSE) para más detalles.
