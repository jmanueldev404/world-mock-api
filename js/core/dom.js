// Pure formatting, filtering, and UI utility helpers.

// Resolve an absolute URL from a relative path.
export function toAbsoluteUrl(relativePath) {
  return new URL(relativePath, window.location.href).href;
}

// Format bytes as B, KB, or MB.
export function formatFileSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  return kb < 1024 ? `${kb.toFixed(1)} KB` : `${(kb / 1024).toFixed(2)} MB`;
}

// Escape HTML to prevent injection.
export function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// Filter countries by text.
export function filterCountries(countries, query) {
  const q = query.trim().toLowerCase();
  if (!q) return countries;
  return countries.filter(
    (c) =>
      c.name.toLowerCase().includes(q) ||
      c.name_en.toLowerCase().includes(q) ||
      c.id.toLowerCase().includes(q) ||
      c.description.toLowerCase().includes(q) ||
      c.endpoints.some(
        (ep) => ep.title.toLowerCase().includes(q) || ep.description.toLowerCase().includes(q)
      )
  );
}

// Filter endpoints by text.
export function filterEndpoints(endpoints, query) {
  const q = query.trim().toLowerCase();
  if (!q) return endpoints;
  return endpoints.filter(
    (ep) =>
      ep.title.toLowerCase().includes(q) ||
      ep.path.toLowerCase().includes(q) ||
      ep.description.toLowerCase().includes(q)
  );
}

// Highlight JSON syntax and search matches.
export function formatJsonHtml(input, searchTerm = "") {
  const jsonText = typeof input === "string" ? input : JSON.stringify(input, null, 2);
  const escaped = escapeHtml(jsonText);
  const tokenPattern =
    /("(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+-]?\d+)?)/g;

  let html = escaped.replace(tokenPattern, (token) => {
    let cls = "j-num";
    if (token.startsWith('"')) cls = token.endsWith(":") ? "j-key" : "j-str";
    else if (token === "true" || token === "false") cls = "j-bool";
    else if (token === "null") cls = "j-null";
    return `<span class="${cls}">${token}</span>`;
  });

  const query = searchTerm.trim();
  if (query.length < 2) return { html, matches: 0 };

  const safeQuery = escapeHtml(query).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const matchPattern = new RegExp(safeQuery, "gi");
  let matches = 0;

  html = html.replace(/(>[^<]+<)/g, (segment) => {
    const text = segment.slice(1, -1);
    const highlighted = text.replace(matchPattern, (hit) => {
      matches++;
      return `<mark class="j-hit">${hit}</mark>`;
    });
    return `>${highlighted}<`;
  });

  return { html, matches };
}

/** Build usage examples for JavaScript, cURL, and Python. */
export function createCodeSnippets(fullUrl) {
  return {
    fetch: `const res = await fetch("${fullUrl}");
if (!res.ok) throw new Error("HTTP " + res.status);
const { meta, data } = await res.json();
console.log(meta, data);`,
    curl: `curl -sS "${fullUrl}" | jq .`,
    python: `import requests

res = requests.get("${fullUrl}", timeout=10)
res.raise_for_status()
payload = res.json()
print(payload["meta"], payload["data"])`,
  };
}

/** Copy text to the clipboard (with fallback) and show button feedback. */
export async function copyText(text, buttonEl, restoreHtml) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const temp = document.createElement("textarea");
    temp.value = text;
    temp.style.cssText = "position:fixed;opacity:0";
    document.body.appendChild(temp);
    temp.select();
    document.execCommand("copy");
    temp.remove();
  }

  if (!buttonEl) return;
  const original = restoreHtml ?? buttonEl.innerHTML;
  buttonEl.classList.add("copied");
  buttonEl.textContent = "✓ Copiado";
  clearTimeout(buttonEl._resetTimer);
  buttonEl._resetTimer = setTimeout(() => {
    buttonEl.classList.remove("copied");
    buttonEl.innerHTML = original;
  }, 1500);
}

/** Download a JSON string as a local file. */
export function downloadJsonFile(filename, jsonText) {
  const blob = new Blob([jsonText], { type: "application/json;charset=utf-8" });
  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = objectUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(objectUrl);
}
