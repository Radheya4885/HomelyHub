import zlib from "zlib";

// Pre-serialized + pre-gzipped response cache for hot read endpoints
const entryCache = new Map();

export const invalidateResponseCache = (prefix = "") => {
  if (!prefix) {
    entryCache.clear();
    return;
  }
  for (const key of entryCache.keys()) {
    if (key.startsWith(prefix)) {
      entryCache.delete(key);
    }
  }
};

export const getCachedEntry = (key) => entryCache.get(key) || null;

export const setCachedEntry = (key, payload) => {
  const json = JSON.stringify(payload);
  const raw = Buffer.from(json, "utf8");
  const gzipped = raw.length >= 1024 ? zlib.gzipSync(raw) : null;
  const entry = { raw, gzipped, ts: Date.now() };
  entryCache.set(key, entry);

  // Keep memory bounded (max 150 cached responses)
  if (entryCache.size > 150) {
    const oldest = entryCache.keys().next().value;
    entryCache.delete(oldest);
  }
  return entry;
};

export const sendCachedJson = (req, res, entry, cacheControl = null) => {
  if (cacheControl) {
    res.setHeader("Cache-Control", cacheControl);
  }
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("X-Cache", "HIT");

  const accept = String(req.headers["accept-encoding"] || "");
  if (entry.gzipped && accept.includes("gzip")) {
    res.setHeader("Content-Encoding", "gzip");
    res.setHeader("Vary", "Accept-Encoding");
    res.setHeader("Content-Length", entry.gzipped.length);
    return res.end(entry.gzipped);
  }

  res.setHeader("Content-Length", entry.raw.length);
  return res.end(entry.raw);
};
