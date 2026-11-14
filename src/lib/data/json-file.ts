import fs from "node:fs";
import path from "node:path";

interface CacheEntry {
  mtimeMs: number;
  value: unknown;
}

const cache = new Map<string, CacheEntry>();

export function dataFile(name: string): string {
  return path.join(process.cwd(), "src", "data", name);
}

export function readJsonFile<T>(file: string, fallback: T): T {
  try {
    const stat = fs.statSync(file);
    const cached = cache.get(file);
    if (cached && cached.mtimeMs === stat.mtimeMs) {
      return cached.value as T;
    }
    const parsed = JSON.parse(fs.readFileSync(file, "utf8")) as T;
    cache.set(file, { mtimeMs: stat.mtimeMs, value: parsed });
    return parsed;
  } catch {
    return fallback;
  }
}

export function writeJsonFile(file: string, value: unknown): void {
  const tmp = `${file}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, `${JSON.stringify(value, null, 2)}\n`, "utf8");
  fs.renameSync(tmp, file);
  cache.delete(file);
}
