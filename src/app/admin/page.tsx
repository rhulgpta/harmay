import type { Metadata } from "next";
import Link from "next/link";
import { AdminShell } from "@/components/admin/shell";
import { COLLECTION_NAMES, COLLECTIONS, getItems } from "@/lib/cms";
import { readVisits } from "@/lib/visits";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };

async function Overview() {
  const [counts, visits] = await Promise.all([Promise.all(COLLECTION_NAMES.map((n) => getItems(n))), readVisits()]);
  const today = visits.days[0];
  const tiles = [
    ...COLLECTION_NAMES.map((n, i) => ({
      href: `/admin/${n}`,
      label: COLLECTIONS[n].label,
      value: counts[i].length,
      note: `${counts[i].filter((item) => item.published).length} shown on the site`,
    })),
    { href: "/admin/visitors", label: "visitor log", value: today.views, note: `page views today, ${today.visitors} visitors` },
  ];
  return (
    <ul className="grid gap-px border border-[var(--rule)] bg-[var(--rule)] sm:grid-cols-2">
      {tiles.map((t) => (
        <li key={t.href} className="bg-white">
          <Link href={t.href} className="block p-6 hover:bg-[#f5f5f5]">
            <p className="light text-sm uppercase text-[#767676]">{t.label}</p>
            <p className="thin mt-2 text-5xl">{t.value}</p>
            <p className="light mt-2 text-sm text-[#4d4d4d]">{t.note}</p>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default function AdminHome() {
  return (
    <AdminShell current="/admin" title="manage the site">
      <Overview />
    </AdminShell>
  );
}
