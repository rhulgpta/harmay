import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { HarmayLogo } from "@/components/nav-icons";
import { ADDRESS_LINES } from "@/lib/site";

const links = [
  { label: "land", href: "/land" },
  { label: "software", href: "/software" },
  { label: "research", href: "/research" },
  { label: "work", href: "/work" },
  { label: "open roles", href: "/contact#work-with-us" },
  { label: "privacy", href: "/privacy" },
  { label: "contact", href: "/contact" },
];

export function SiteFooter({ dark = false, ground }: { dark?: boolean; ground?: string }) {
  // `ground` paints the desktop footer in the page's own colour, with no rule above it.
  const tone = dark ? "border-[#272727] bg-[#0f0e12] text-[#e5e5e5]" : ground ? "border-transparent text-black" : "border-[var(--rule)] bg-white text-black";
  return (
    <>
      <footer
        className={`desktop-only whitespace-nowrap border-t ${tone}`}
        style={{ height: "var(--footer-height)", padding: "0 var(--space-xl)", background: dark ? undefined : ground }}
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

      <footer className="mobile-only bg-[#0f0e12] text-[#f5f5f5]" style={{ padding: "var(--space-xl) var(--margin)" }}>
        <Link
          href="/contact"
          className="fs-20 light block w-full rounded-[2vw] bg-[#b2b2b2] text-center text-[#0f0e12]"
          style={{ padding: "var(--space-sm) 0", marginBottom: "var(--space-lg)" }}
        >
          contact us
        </Link>
        <ul>
          {links.map((l) => (
            <li key={l.label} className="border-t-[0.3vw] border-[#272727] last:border-b-[0.3vw]">
              <Link href={l.href} className="flex items-center justify-between" style={{ height: "10.7vw" }}>
                <span className="fs-20 light">{l.label}</span>
                <ChevronRight className="size-[4vw]" strokeWidth={1} />
              </Link>
            </li>
          ))}
        </ul>
        <div className="flex justify-center" style={{ margin: "var(--space-xl) 0" }}>
          <HarmayLogo className="w-[40vw] text-[#b2b2b2]" />
        </div>
        <div className="grid grid-cols-3 items-start text-[#a1a7af]">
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
