import Link from "next/link";
import { Suspense } from "react";
import { logout } from "@/app/admin/actions";
import { HarmayLogo } from "@/components/nav-icons";
import { requireAdmin } from "@/lib/auth";
import { storeStatus } from "@/lib/store";

const menu = [
  { label: "research", href: "/admin/research" },
  { label: "downloads", href: "/admin/downloads" },
  { label: "job roles", href: "/admin/jobs" },
  { label: "visitor log", href: "/admin/visitors" },
];

// Checks the session before any admin content is produced, then renders it.
async function Gate({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return (
    <>
      {storeStatus() === "none" && (
        <p className="light mb-8 border border-[#c2410c] p-4 text-sm text-[#c2410c]">
          no database is connected to the site yet, so nothing can be saved and no visits are being logged. in vercel, open
          the project, go to storage, and add an upstash redis database.
        </p>
      )}
      {storeStatus() === "file" && (
        <p className="light mb-8 border border-[var(--rule)] p-4 text-sm text-[#4d4d4d]">
          development mode: changes are saved to a file on this computer, not to the live site.
        </p>
      )}
      {children}
    </>
  );
}

export function AdminShell({ current, title, children }: { current: string; title: string; children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-white text-black">
      <header className="flex flex-wrap items-center gap-x-8 gap-y-3 border-b border-[var(--rule)] px-6 py-4">
        <Link href="/" aria-label="harmay, home" className="w-32 shrink-0">
          <HarmayLogo className="block h-auto w-full" />
        </Link>
        <nav aria-label="admin" className="flex flex-1 flex-wrap gap-x-6 gap-y-2">
          {menu.map((m) => (
            <Link
              key={m.href}
              href={m.href}
              aria-current={m.href === current ? "page" : undefined}
              className={`light text-base te-link ${m.href === current ? "underline underline-offset-4" : "text-[#4d4d4d]"}`}
            >
              {m.label}
            </Link>
          ))}
        </nav>
        <form action={logout}>
          <button type="submit" className="light cursor-pointer text-base text-[#4d4d4d] te-link">
            log out
          </button>
        </form>
      </header>
      <main className="mx-auto w-full max-w-5xl px-6 py-10">
        <h1 className="light mb-8 text-3xl uppercase">{title}</h1>
        <Suspense fallback={<p className="light text-sm text-[#767676]">loading</p>}>
          <Gate>{children}</Gate>
        </Suspense>
      </main>
    </div>
  );
}
