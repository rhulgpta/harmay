import crypto from "node:crypto";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { serverSecret } from "@/lib/store";

/**
 * Admin sign-in. There is one account. Set ADMIN_PASSWORD_HASH (and
 * ADMIN_USER, if not "admin") in the hosting environment. There is no built-in
 * password: sign-in stays off until the hash is set.
 */
const ADMIN_USER = process.env.ADMIN_USER ?? "admin";
const ADMIN_PASSWORD_HASH = process.env.ADMIN_PASSWORD_HASH ?? "";

const COOKIE = "harmay_admin";
const SESSION_HOURS = 12;

function safeEqual(a: Buffer, b: Buffer) {
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export function checkCredentials(user: string, password: string): boolean {
  const [salt, hash] = ADMIN_PASSWORD_HASH.split(":");
  if (!salt || !hash) return false;
  const given = crypto.scryptSync(password, Buffer.from(salt, "hex"), 32);
  const userOk = safeEqual(Buffer.from(user), Buffer.from(ADMIN_USER));
  const passOk = safeEqual(given, Buffer.from(hash, "hex"));
  return userOk && passOk;
}

function sign(payload: string, secret: string) {
  return crypto.createHmac("sha256", secret).update(payload).digest("base64url");
}

/** True when sign-in can work at all (a password and a server secret are available). */
export function authReady(): boolean {
  return ADMIN_PASSWORD_HASH !== "" && serverSecret() !== null;
}

export async function startSession(): Promise<void> {
  const secret = serverSecret();
  if (!secret) throw new Error("sign-in is not set up");
  const payload = Buffer.from(JSON.stringify({ u: ADMIN_USER, exp: Date.now() + SESSION_HOURS * 3600_000 })).toString("base64url");
  (await cookies()).set(COOKIE, `${payload}.${sign(payload, secret)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_HOURS * 3600,
  });
}

export async function endSession(): Promise<void> {
  (await cookies()).delete(COOKIE);
}

export async function isSignedIn(): Promise<boolean> {
  const secret = serverSecret();
  const value = (await cookies()).get(COOKIE)?.value;
  if (!secret || !value) return false;
  const [payload, signature] = value.split(".");
  if (!payload || !signature || !safeEqual(Buffer.from(signature), Buffer.from(sign(payload, secret)))) return false;
  try {
    const { exp } = JSON.parse(Buffer.from(payload, "base64url").toString()) as { exp: number };
    return typeof exp === "number" && exp > Date.now();
  } catch {
    return false;
  }
}

/** Use at the top of every admin page and admin action. */
export async function requireAdmin(): Promise<void> {
  if (!(await isSignedIn())) redirect("/login");
}

/** A short, non-reversible id for the caller's address, for rate limiting and visitor counts. */
export async function callerId(extra = ""): Promise<string> {
  const h = await headers();
  const ip = (h.get("x-forwarded-for") ?? "").split(",")[0].trim() || h.get("x-real-ip") || "unknown";
  return crypto
    .createHash("sha256")
    .update(`${ip}|${extra}|${serverSecret() ?? ""}`)
    .digest("hex")
    .slice(0, 16);
}
