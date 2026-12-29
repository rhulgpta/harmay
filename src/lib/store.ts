import fs from "node:fs";
import path from "node:path";

/**
 * Small key-value store for the admin area and visitor log.
 *
 * On the live site it talks to an Upstash Redis database over its REST API
 * (connected through Vercel, which provides the URL and token as environment
 * variables). On a developer's machine it falls back to a JSON file in .data/.
 * On Vercel with no database connected it reports "none" and stores nothing.
 */

const URL_ = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN;

export type StoreStatus = "redis" | "file" | "none";

export function storeStatus(): StoreStatus {
  if (URL_ && TOKEN) return "redis";
  return process.env.VERCEL ? "none" : "file";
}

/** A secret that only the server knows, for signing sessions and hashing visitor ids. */
export function serverSecret(): string | null {
  if (process.env.SESSION_SECRET) return process.env.SESSION_SECRET;
  if (TOKEN) return TOKEN;
  return process.env.VERCEL ? null : "local-development-only";
}

type Command = (string | number)[];

async function redis(commands: Command[]): Promise<unknown[]> {
  const res = await fetch(`${URL_}/pipeline`, {
    method: "POST",
    headers: { Authorization: `Bearer ${TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify(commands),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`store request failed: ${res.status}`);
  const out = (await res.json()) as { result?: unknown; error?: string }[];
  return out.map((r) => {
    if (r.error) throw new Error(r.error);
    return r.result;
  });
}

// --- local file fallback -------------------------------------------------

const FILE = path.join(process.cwd(), ".data", "store.json");
type FileData = { values: Record<string, string>; lists: Record<string, string[]>; counters: Record<string, { n: number; until: number }> };

function readFile(): FileData {
  try {
    return JSON.parse(fs.readFileSync(FILE, "utf8")) as FileData;
  } catch {
    return { values: {}, lists: {}, counters: {} };
  }
}

function writeFile(data: FileData) {
  fs.mkdirSync(path.dirname(FILE), { recursive: true });
  fs.writeFileSync(FILE, JSON.stringify(data, null, 2));
}

// --- public API ----------------------------------------------------------

export async function getJSON<T>(key: string): Promise<T | null> {
  const status = storeStatus();
  if (status === "none") return null;
  const raw = status === "redis" ? ((await redis([["GET", key]]))[0] as string | null) : (readFile().values[key] ?? null);
  return raw ? (JSON.parse(raw) as T) : null;
}

export async function setJSON(key: string, value: unknown): Promise<void> {
  const status = storeStatus();
  if (status === "none") throw new Error("no database is connected");
  const raw = JSON.stringify(value);
  if (status === "redis") {
    await redis([["SET", key, raw]]);
  } else {
    const data = readFile();
    data.values[key] = raw;
    writeFile(data);
  }
}

/** Add an entry to the front of a list, keep at most `max` entries, and let the list expire after `ttl` seconds. */
export async function pushList(key: string, value: unknown, max: number, ttl: number): Promise<void> {
  const status = storeStatus();
  if (status === "none") return;
  const raw = JSON.stringify(value);
  if (status === "redis") {
    await redis([
      ["LPUSH", key, raw],
      ["LTRIM", key, 0, max - 1],
      ["EXPIRE", key, ttl],
    ]);
  } else {
    const data = readFile();
    data.lists[key] = [raw, ...(data.lists[key] ?? [])].slice(0, max);
    writeFile(data);
  }
}

export async function getLists<T>(keys: string[]): Promise<T[][]> {
  const status = storeStatus();
  if (status === "none" || keys.length === 0) return keys.map(() => []);
  const lists =
    status === "redis"
      ? ((await redis(keys.map((k) => ["LRANGE", k, 0, -1]))) as string[][])
      : keys.map((k) => readFile().lists[k] ?? []);
  return lists.map((list) => (list ?? []).map((raw) => JSON.parse(raw) as T));
}

/** Count an event under `key` and return the running total within the `ttl`-second window. */
export async function bump(key: string, ttl: number): Promise<number> {
  const status = storeStatus();
  if (status === "none") return 0;
  if (status === "redis") {
    const [n] = await redis([
      ["INCR", key],
      ["EXPIRE", key, ttl, "NX"],
    ]);
    return Number(n);
  }
  const data = readFile();
  const now = Date.now();
  const current = data.counters[key];
  const next = current && current.until > now ? { n: current.n + 1, until: current.until } : { n: 1, until: now + ttl * 1000 };
  data.counters[key] = next;
  writeFile(data);
  return next.n;
}

export async function clearKey(key: string): Promise<void> {
  const status = storeStatus();
  if (status === "redis") await redis([["DEL", key]]);
  if (status === "file") {
    const data = readFile();
    delete data.counters[key];
    delete data.values[key];
    writeFile(data);
  }
}
