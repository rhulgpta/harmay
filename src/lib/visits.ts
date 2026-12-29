import { getLists, pushList } from "@/lib/store";

/** One page view. No IP address is kept, only a short one-way id that changes every day. */
export type Visit = {
  t: number; // time, ms
  p: string; // page path
  r: string; // referring site, or ""
  c: string; // country code, or ""
  d: "phone" | "desktop";
  v: string; // visitor id for the day
};

export const LOG_DAYS = 10;
const MAX_PER_DAY = 5000;

/** Calendar day in India, as YYYY-MM-DD. */
export function dayOf(time: number): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date(time));
}

const keyFor = (day: string) => `visits:${day}`;

export async function recordVisit(visit: Visit): Promise<void> {
  // Each day's list deletes itself a day after it leaves the ten-day window.
  await pushList(keyFor(dayOf(visit.t)), visit, MAX_PER_DAY, (LOG_DAYS + 1) * 86400);
}

export type DaySummary = { day: string; views: number; visitors: number; topPage: string };

export async function readVisits(): Promise<{ days: DaySummary[]; recent: Visit[] }> {
  const now = Date.now();
  const days = Array.from({ length: LOG_DAYS }, (_, i) => dayOf(now - i * 86400_000));
  const lists = await getLists<Visit>(days.map(keyFor));
  const summaries = days.map((day, i) => {
    const visits = lists[i];
    const pages = new Map<string, number>();
    for (const v of visits) pages.set(v.p, (pages.get(v.p) ?? 0) + 1);
    const top = [...pages.entries()].sort((a, b) => b[1] - a[1])[0];
    return { day, views: visits.length, visitors: new Set(visits.map((v) => v.v)).size, topPage: top ? top[0] : "" };
  });
  const recent = lists
    .flat()
    .sort((a, b) => b.t - a.t)
    .slice(0, 100);
  return { days: summaries, recent };
}
