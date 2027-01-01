import fs from "fs";
import path from "path";
import crypto from "crypto";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.resolve(__dirname, "../data");

// In-memory cache keyed by collection name: { data, mtimeMs }
const cache = new Map();

const ensureDataDir = () => {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
};

export const generateId = () => crypto.randomBytes(12).toString("hex");

export const readCollection = (name, seedFactory) => {
  ensureDataDir();
  const filePath = path.join(DATA_DIR, `${name}.json`);

  if (!fs.existsSync(filePath)) {
    const initial = typeof seedFactory === "function" ? seedFactory() : [];
    fs.writeFileSync(filePath, JSON.stringify(initial, null, 2), "utf8");
    const stat = fs.statSync(filePath);
    cache.set(name, { data: initial, mtimeMs: stat.mtimeMs });
    return initial;
  }

  try {
    const stat = fs.statSync(filePath);
    const cached = cache.get(name);
    if (cached && cached.mtimeMs === stat.mtimeMs) {
      return cached.data;
    }

    const raw = fs.readFileSync(filePath, "utf8");
    const parsed = JSON.parse(raw);
    cache.set(name, { data: parsed, mtimeMs: stat.mtimeMs });
    return parsed;
  } catch {
    return [];
  }
};

export const writeCollection = (name, items) => {
  ensureDataDir();
  const filePath = path.join(DATA_DIR, `${name}.json`);
  const serialized = JSON.stringify(items, null, 2);
  fs.writeFileSync(filePath, serialized, "utf8");
  const stat = fs.statSync(filePath);
  cache.set(name, { data: items, mtimeMs: stat.mtimeMs });
};
