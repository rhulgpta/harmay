import type { Metadata } from "next";
import { AdminShell } from "@/components/admin/shell";
import { LOG_DAYS, readVisits } from "@/lib/visits";

export const metadata: Metadata = { title: "Admin: visitor log", robots: { index: false, follow: false } };

const th = "light border-b border-black px-3 py-2 text-left text-xs uppercase tracking-wide text-[#767676]";
const td = "light border-b border-[var(--rule)] px-3 py-2 text-sm";

const dayLabel = (day: string) =>
  new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" }).format(new Date(`${day}T00:00:00Z`));
const timeLabel = (t: number) =>
  new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Kolkata" }).format(new Date(t));

async function Log() {
  const { days, recent } = await readVisits();
  const most = Math.max(1, ...days.map((d) => d.views));
  return (
    <div className="flex flex-col gap-12">
      <section>
        <h2 className="light mb-3 text-lg">last {LOG_DAYS} days</h2>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr>
                <th className={th}>day</th>
                <th className={th}>page views</th>
                <th className={th}>visitors</th>
                <th className={th}>most viewed page</th>
              </tr>
            </thead>
            <tbody>
              {days.map((d) => (
                <tr key={d.day}>
                  <td className={`${td} whitespace-nowrap`}>{dayLabel(d.day)}</td>
                  <td className={td}>
                    <span className="inline-block w-10 tabular-nums">{d.views}</span>
                    <span aria-hidden className="ml-2 inline-block h-2 bg-black align-middle" style={{ width: `${(d.views / most) * 9}rem` }} />
                  </td>
                  <td className={`${td} tabular-nums`}>{d.visitors}</td>
                  <td className={td}>{d.topPage || "none"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="light mt-3 text-sm text-[#767676]">
          days run on india time. each day is deleted once it is more than {LOG_DAYS} days old. a visitor is counted once per day; no
          ip addresses are kept.
        </p>
      </section>

      <section>
        <h2 className="light mb-3 text-lg">latest {recent.length} page views</h2>
        {recent.length === 0 ? (
          <p className="light border border-[var(--rule)] p-4 text-sm text-[#767676]">no visits logged yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr>
                  <th className={th}>time (india)</th>
                  <th className={th}>page</th>
                  <th className={th}>country</th>
                  <th className={th}>device</th>
                  <th className={th}>came from</th>
                </tr>
              </thead>
              <tbody>
                {recent.map((v, i) => (
                  <tr key={`${v.t}-${i}`}>
                    <td className={`${td} whitespace-nowrap`}>{timeLabel(v.t)}</td>
                    <td className={td}>{v.p}</td>
                    <td className={td}>{v.c || "unknown"}</td>
                    <td className={td}>{v.d}</td>
                    <td className={td}>{v.r || "direct"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

export default function VisitorsPage() {
  return (
    <AdminShell current="/admin/visitors" title="visitor log">
      <Log />
    </AdminShell>
  );
}
