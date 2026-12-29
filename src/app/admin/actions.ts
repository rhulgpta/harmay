"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { authReady, callerId, checkCredentials, endSession, requireAdmin, startSession } from "@/lib/auth";
import { cleanLink, COLLECTIONS, getItems, saveItems, tagFor, type CollectionName, type Field, type Item } from "@/lib/cms";
import { bump, clearKey } from "@/lib/store";

export type LoginState = { error?: string };

const MAX_ATTEMPTS = 8;
const WINDOW_SECONDS = 15 * 60;

export async function login(_prev: LoginState, form: FormData): Promise<LoginState> {
  if (!authReady()) return { error: "sign-in is not set up yet. connect a database and set the admin password first." };
  const attemptsKey = `login:${await callerId()}`;
  const attempts = await bump(attemptsKey, WINDOW_SECONDS);
  if (attempts > MAX_ATTEMPTS) return { error: "too many attempts. wait fifteen minutes and try again." };

  const user = String(form.get("user") ?? "").trim();
  const password = String(form.get("password") ?? "");
  if (!checkCredentials(user, password)) return { error: "that id and password do not match." };

  await clearKey(attemptsKey);
  await startSession();
  redirect("/admin");
}

export async function logout(): Promise<void> {
  await endSession();
  redirect("/login");
}

function path(name: CollectionName) {
  return `/admin/${name}`;
}

async function change(name: CollectionName, edit: (items: Item[]) => Item[]): Promise<void> {
  await requireAdmin();
  await saveItems(name, edit(await getItems(name)));
  updateTag(tagFor(name));
}

/** Add a new entry, or update the one with `id`. */
export async function saveItem(name: CollectionName, id: string | null, form: FormData): Promise<void> {
  await requireAdmin();
  const values: Record<string, string> = {};
  for (const field of COLLECTIONS[name].fields as Field[]) {
    let value = String(form.get(field.name) ?? "").trim();
    if (field.options && value && !field.options.includes(value)) value = "";
    if (field.kind) {
      const link = cleanLink(value, field.kind === "url-or-email");
      if (link === null) redirect(`${path(name)}?error=${encodeURIComponent(`"${field.label}" is not a valid link`)}`);
      value = link;
    }
    if (field.required && !value) redirect(`${path(name)}?error=${encodeURIComponent(`"${field.label}" is required`)}`);
    values[field.name] = value.slice(0, field.multiline ? 2000 : 300);
  }
  await change(name, (items) =>
    id
      ? items.map((item) => (item.id === id ? { ...item, ...values } : item))
      : [{ id: crypto.randomUUID(), published: true, createdAt: Date.now(), title: "", ...values }, ...items],
  );
  redirect(path(name));
}

export async function deleteItem(name: CollectionName, id: string): Promise<void> {
  await change(name, (items) => items.filter((item) => item.id !== id));
  redirect(path(name));
}

/** Show or hide an entry on the public site without deleting it. */
export async function togglePublished(name: CollectionName, id: string): Promise<void> {
  await change(name, (items) => items.map((item) => (item.id === id ? { ...item, published: !item.published } : item)));
  redirect(path(name));
}

export async function moveItem(name: CollectionName, id: string, by: -1 | 1): Promise<void> {
  await change(name, (items) => {
    const from = items.findIndex((item) => item.id === id);
    const to = from + by;
    if (from < 0 || to < 0 || to >= items.length) return items;
    const next = [...items];
    [next[from], next[to]] = [next[to], next[from]];
    return next;
  });
  redirect(path(name));
}

export async function sortItems(name: CollectionName, order: "title" | "newest" | "year"): Promise<void> {
  await change(name, (items) => {
    const next = [...items];
    if (order === "title") next.sort((a, b) => a.title.localeCompare(b.title));
    if (order === "newest") next.sort((a, b) => b.createdAt - a.createdAt);
    if (order === "year") next.sort((a, b) => (b.year ?? "").localeCompare(a.year ?? "") || a.title.localeCompare(b.title));
    return next;
  });
  redirect(path(name));
}
