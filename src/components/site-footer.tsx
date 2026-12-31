import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { HarmayLogo } from "@/components/nav-icons";
import { ADDRESS_LINES } from "@/lib/site";

const links = [
  { label: "autonomy", href: "/autonomy" },
  { label: "platforms", href: "/platforms" },
  { label: "research", href: "/research" },
  { label: "products", href: "/#products" },
  { label: "open roles", href: "/contact#work-with-us" },
  { label: "privacy", href: "/privacy" },
  { label: "contact", href: "/contact" },
];

export function SiteFooter() {
  return (
    <>
      <footer
        className="desktop-only whitespace-nowrap border-t border-[var(--rule)] text-black"
        style={{ height: "var(--footer-height)", padding: "0 var(--space-xl)" }}
      >
        <div className="grid h-full grid-cols-12 items-center">
          <div className="col-span-3" />
          <ul className="col-span-6 flex justify-center" style={{ gap: "var(--space-md)" }}>
            {links.map((l) => (
              <li key={l.label}>
                <Link href={l.href} className="fs-15 nav-head te-link">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
          <p className="fs-15 nav-head col-span-3 text-right">©2026 harmay industries pvt. ltd.</p>
        </div>
      </footer>

      <footer className="mobile-only border-t border-[var(--rule)] text-black" style={{ padding: "var(--space-xl) var(--margin)" }}>
        <Link
          href="/contact"
          className="fs-20 light block w-full bg-[#0f0e12] text-center text-[#f5f5f5]"
          style={{ padding: "var(--space-sm) 0", marginBottom: "var(--space-lg)" }}
        >
          contact us
        </Link>
        <ul>
          {links.map((l) => (
            <li key={l.label} className="border-t border-[var(--rule)] last:border-b">
              <Link href={l.href} className="flex items-center justify-between" style={{ height: "10.7vw" }}>
                <span className="fs-20 light">{l.label}</span>
                <ChevronRight className="size-[4vw]" strokeWidth={1} />
              </Link>
            </li>
          ))}
        </ul>
        <div className="flex justify-center" style={{ margin: "var(--space-xl) 0" }}>
          <HarmayLogo className="w-[40vw]" />
        </div>
        <div className="grid grid-cols-3 items-start text-[#5f5f5f]">
          <div className="fs-15 light">
            <p>copyright ©</p>
            <p>harmay industries pvt. ltd.</p>
            <p>all rights reserved</p>
          </div>
          <div />
          <div className="fs-15 light text-right">
            {ADDRESS_LINES.map((line) => (
              <p key={line}>{line}</p>
            ))}
          </div>
        </div>
      </footer>
    </>
  );
}
