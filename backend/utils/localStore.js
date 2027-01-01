import fs from "fs";
import path from "path";
import crypto from "crypto";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const BUNDLED_DATA_DIR = path.resolve(__dirname, "../data");
const IS_SERVERLESS = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);
const WRITABLE_DATA_DIR = IS_SERVERLESS
  ? path.join("/tmp", "homelyhub-data")
  : BUNDLED_DATA_DIR;

// In-memory cache keyed by collection name: { data, mtimeMs }
const cache = new Map();

const ensureDataDir = (dir) => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
};

export const generateId = () => crypto.randomBytes(12).toString("hex");

export const readCollection = (name, seedFactory) => {
  ensureDataDir(WRITABLE_DATA_DIR);
  const writablePath = path.join(WRITABLE_DATA_DIR, `${name}.json`);
  const bundledPath = path.join(BUNDLED_DATA_DIR, `${name}.json`);

  // On serverless cold start, seed /tmp from the bundled data/*.json snapshot
  if (!fs.existsSync(writablePath)) {
    if (IS_SERVERLESS && fs.existsSync(bundledPath)) {
      try {
        const bundledRaw = fs.readFileSync(bundledPath, "utf8");
        const parsed = JSON.parse(bundledRaw);
        fs.writeFileSync(writablePath, bundledRaw, "utf8");
        const stat = fs.statSync(writablePath);
        cache.set(name, { data: parsed, mtimeMs: stat.mtimeMs });
        return parsed;
      } catch {
        // fall through to seedFactory
      }
    }
    const initial = typeof seedFactory === "function" ? seedFactory() : [];
    fs.writeFileSync(writablePath, JSON.stringify(initial, null, 2), "utf8");
    const stat = fs.statSync(writablePath);
    cache.set(name, { data: initial, mtimeMs: stat.mtimeMs });
    return initial;
  }

  try {
    const stat = fs.statSync(writablePath);
    const cached = cache.get(name);
    if (cached && cached.mtimeMs === stat.mtimeMs) {
      return cached.data;
    }

    const raw = fs.readFileSync(writablePath, "utf8");
    const parsed = JSON.parse(raw);
    cache.set(name, { data: parsed, mtimeMs: stat.mtimeMs });
    return parsed;
  } catch {
    return [];
  }
};

export const writeCollection = (name, items) => {
  ensureDataDir(WRITABLE_DATA_DIR);
  const filePath = path.join(WRITABLE_DATA_DIR, `${name}.json`);
  const serialized = JSON.stringify(items, null, 2);
  fs.writeFileSync(filePath, serialized, "utf8");
  const stat = fs.statSync(filePath);
  cache.set(name, { data: items, mtimeMs: stat.mtimeMs });
};
