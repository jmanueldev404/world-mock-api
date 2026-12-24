// Static JSON access: fetch, HTTP validation, timing, and in-memory caching.

export const CATALOG_URL = "mock/v1/index.json";

const responseCache = new Map();

// Fetch JSON with metrics (force: true bypasses the cache).
export async function loadJson(path, { force = false } = {}) {
  if (!force && responseCache.has(path)) {
    return { ...responseCache.get(path), cached: true, elapsedMs: 0 };
  }

  const startTime = performance.now();
  const response = await fetch(path, { cache: force ? "no-store" : "default" });
  const elapsedMs = Math.max(1, Math.round(performance.now() - startTime));

  if (!response.ok) {
    throw new Error(`HTTP ${response.status} ${response.statusText || ""}`.trim());
  }

  const rawText = await response.text();
  const data = JSON.parse(rawText);
  const result = {
    data,
    rawText,
    status: response.status,
    statusText: response.statusText || "OK",
    bytes: new Blob([rawText]).size,
    contentType: response.headers.get("content-type") || "application/json",
    elapsedMs,
    cached: false,
  };

  responseCache.set(path, result);
  return result;
}
