import { cacheLife, cacheTag } from "next/cache";
import { getJSON, setJSON } from "@/lib/store";

/** The three lists an admin can manage, and the fields each entry has. */
export type Field = {
  name: string;
  label: string;
  required?: boolean;
  multiline?: boolean;
  options?: string[];
  kind?: "url" | "url-or-email";
  hint?: string;
};

export const COLLECTIONS = {
  research: {
    label: "research",
    one: "research entry",
    fields: [
      { name: "title", label: "title", required: true },
      { name: "kind", label: "type", required: true, options: ["publication", "patent", "whitepaper"] },
      { name: "year", label: "year" },
      { name: "authors", label: "authors" },
      { name: "summary", label: "summary", multiline: true },
      { name: "link", label: "link", kind: "url", hint: "a web address where it can be read" },
    ],
  },
  downloads: {
    label: "downloads",
    one: "download",
    fields: [
      { name: "title", label: "title", required: true },
      { name: "summary", label: "description", multiline: true },
      { name: "link", label: "file link", required: true, kind: "url", hint: "a web address for the file" },
      { name: "note", label: "file note", hint: "for example: PDF, 2 MB" },
    ],
  },
  jobs: {
    label: "job roles",
    one: "job role",
    fields: [
      { name: "title", label: "title", required: true },
      { name: "location", label: "location" },
      { name: "kind", label: "type", options: ["full-time", "part-time", "internship", "contract"] },
      { name: "summary", label: "description", multiline: true },
      { name: "link", label: "how to apply", kind: "url-or-email", hint: "a web address or an email address" },
    ],
  },
} satisfies Record<string, { label: string; one: string; fields: Field[] }>;

export type CollectionName = keyof typeof COLLECTIONS;
export const COLLECTION_NAMES = Object.keys(COLLECTIONS) as CollectionName[];

export type Item = {
  id: string;
  published: boolean;
  createdAt: number;
  title: string;
  kind?: string;
  year?: string;
  authors?: string;
  summary?: string;
  link?: string;
  note?: string;
  location?: string;
};

const key = (name: CollectionName) => `cms:${name}`;
export const tagFor = (name: CollectionName) => `cms-${name}`;

/** Every entry, in the admin's order. For the admin area only. */
export async function getItems(name: CollectionName): Promise<Item[]> {
  return (await getJSON<Item[]>(key(name))) ?? [];
}

export async function saveItems(name: CollectionName, items: Item[]): Promise<void> {
  await setJSON(key(name), items);
}

/** The visible entries, cached for the public pages until an admin changes the list. */
export async function getPublished(name: CollectionName): Promise<Item[]> {
  "use cache";
  cacheTag(tagFor(name));
  cacheLife("hours");
  try {
    return (await getItems(name)).filter((i) => i.published);
  } catch {
    return [];
  }
}

/** Turn what was typed into a safe link: http(s) addresses, or an email address where allowed. */
export function cleanLink(value: string, allowEmail: boolean): string | null {
  const v = value.trim();
  if (!v) return "";
  if (allowEmail && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return `mailto:${v}`;
  if (allowEmail && /^mailto:[^\s@]+@[^\s@]+\.[^\s@]+$/i.test(v)) return v;
  try {
    const url = new URL(/^https?:\/\//i.test(v) ? v : `https://${v}`);
    return url.protocol === "http:" || url.protocol === "https:" ? url.toString() : null;
  } catch {
    return null;
  }
}
