export const INDEX_URL = "mock/v1/index.json";

export async function fetchJson(path) {
  const res = await fetch(path);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

export function getFullUrl(path) {
  return new URL(path, window.location.href).href;
}

export function showCopied(btn, originalText) {
  btn.textContent = "✓";
  setTimeout(() => (btn.textContent = originalText), 1400);
}
