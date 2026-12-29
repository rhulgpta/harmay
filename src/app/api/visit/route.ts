import { callerId } from "@/lib/auth";
import { dayOf, recordVisit } from "@/lib/visits";

const BOT = /bot|crawl|spider|slurp|preview|monitor|headless|lighthouse|curl|wget|python|scrapy/i;

/** Called by the page itself on each page view. Stores one line in the ten-day visitor log. */
export async function POST(request: Request) {
  const ua = request.headers.get("user-agent") ?? "";
  if (!ua || BOT.test(ua)) return new Response(null, { status: 204 });

  let body: { path?: unknown; referrer?: unknown } = {};
  try {
    body = await request.json();
  } catch {
    return new Response(null, { status: 400 });
  }
  const path = typeof body.path === "string" && body.path.startsWith("/") ? body.path.slice(0, 200) : null;
  if (!path || path.startsWith("/admin") || path.startsWith("/login") || path.startsWith("/api")) {
    return new Response(null, { status: 204 });
  }

  let referrer = "";
  if (typeof body.referrer === "string" && body.referrer) {
    try {
      const host = new URL(body.referrer).hostname;
      if (host !== new URL(request.url).hostname) referrer = host.slice(0, 100);
    } catch {
      // not a web address; leave it empty
    }
  }

  const now = Date.now();
  try {
    await recordVisit({
      t: now,
      p: path,
      r: referrer,
      c: (request.headers.get("x-vercel-ip-country") ?? "").slice(0, 2),
      d: /mobi|android|iphone|ipad/i.test(ua) ? "phone" : "desktop",
      v: (await callerId(`${ua}|${dayOf(now)}`)).slice(0, 10),
    });
  } catch {
    // A logging failure must never affect the visitor.
  }
  return new Response(null, { status: 204 });
}
