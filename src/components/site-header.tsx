"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { HarmayLogo } from "@/components/nav-icons";
import { Sheet, SheetClose, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { NAV, type NavItem } from "@/lib/nav";

/**
 * `dark` is for black pages; `rule` draws a hairline under the bar on plain white ones.
 * The bar shows only names. Each group's links appear below its name, all together, on hover or keyboard focus.
 */
export function SiteHeader({ dark = false, rule = false }: { dark?: boolean; rule?: boolean }) {
  return (
    <>
      <header
        className={`nav-bar desktop-only absolute inset-x-0 top-0 z-40 border-b ${rule ? "border-[var(--rule)]" : "border-transparent"} ${dark ? "text-[#f1f2f2]" : "text-black"}`}
        style={{ height: "var(--header-height)" }}
      >
        <nav aria-label="main" className="nav-head te-page relative grid h-full grid-cols-12 items-center">
          <Link href="/" aria-label="harmay industries, home" className="col-span-2 w-[max(8.4vw,84px)]">
            <HarmayLogo className="block h-auto w-full" />
          </Link>
          {NAV.map((g) => (
            <NavGroup key={g.label} group={g} />
          ))}
        </nav>
      </header>
      <MobileHeader dark={dark} />
    </>
  );
}

function NavGroup({ group: g }: { group: NavItem }) {
  return (
    <div className="col-span-2 flex h-full items-center text-[max(1.4vw,15px)]">
      {g.href ? (
        <Link href={g.href} className="te-link">
          {g.label}
        </Link>
      ) : (
        <span>{g.label}</span>
      )}
      <ul className="nav-links absolute top-full text-[max(0.9vw,11px)] leading-[1.5] whitespace-nowrap">
        {g.links.map((l) => (
          <li key={l.label}>
            {l.href ? (
              <Link href={l.href} className="te-link">
                {l.label}
              </Link>
            ) : (
              <span className="opacity-60">{l.label}</span>
            )}
            {l.note && <span className="opacity-60 max-lg:hidden"> {l.note}</span>}
          </li>
        ))}
      </ul>
    </div>
  );
}

function MobileHeader({ dark }: { dark: boolean }) {
  const [menu, setMenu] = useState(false);
  // "top": resting at the top of the page. "shown": overlaid while scrolling up. "hidden": faded out while scrolling down.
  const [mode, setMode] = useState<"top" | "shown" | "hidden">("top");

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (y < 8) setMode("top");
      else if (y < last - 4) setMode("shown");
      else if (y > last + 4) setMode("hidden");
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Always transparent: the logo and dots float over whatever is underneath.
  const tone = dark ? "text-[#e5e5e5]" : "text-black";

  return (
    <header
      className={`mobile-only fixed inset-x-0 top-0 z-40 transition-opacity duration-300 ${tone} ${mode === "hidden" ? "pointer-events-none opacity-0" : "opacity-100"}`}
      style={{ padding: "4.6vw 4.6vw 3.4vw" }}
    >
      <div className="flex items-start justify-between">
        <Link href="/" aria-label="harmay, home" style={{ width: "36vw", paddingTop: "1.6vw" }}>
          <HarmayLogo className="block h-auto w-full" />
        </Link>
        <button
          type="button"
          aria-label="menu"
          onClick={() => setMenu(true)}
          className="flex flex-col items-center justify-between"
          style={{ height: "9vw", width: "6vw", paddingTop: "0.6vw" }}
        >
          {[0, 1, 2].map((i) => (
            <span key={i} className="block rounded-full bg-current" style={{ width: "2.2vw", height: "2.2vw" }} />
          ))}
        </button>
      </div>

      <Sheet open={menu} onOpenChange={setMenu}>
        {/* Full screen up to the desktop layout, and it appears at once instead of sliding in. */}
        <SheetContent
          side="right"
          showCloseButton={false}
          className="w-full !max-w-none overflow-y-auto border-none bg-[#0f0e12] text-[#f5f5f5] !opacity-100 shadow-none ![translate:none] !transition-none data-[side=right]:w-full"
        >
          <SheetTitle className="sr-only">menu</SheetTitle>
          {/* A large, thin X in the same spot as the three dots that opened the menu. */}
          <SheetClose aria-label="close menu" className="absolute top-[3vw] right-[2.4vw] z-10 flex size-[12vw] cursor-pointer items-center justify-center text-white">
            <svg aria-hidden viewBox="0 0 24 24" className="size-[8vw]" fill="none" stroke="currentColor" strokeWidth="2.7" strokeLinecap="round">
              <path d="M1.5 1.5 L22.5 22.5 M22.5 1.5 L1.5 22.5" />
            </svg>
          </SheetClose>
          <nav aria-label="main" className="nav-head flex min-h-full flex-col justify-between" style={{ padding: "16vw 6vw 8vw" }}>
            {/* The list sits at the top, the logo at the bottom. */}
            <ul>
              {NAV.map((g) => (
                <li key={g.label} className="border-t border-[#272727]" style={{ paddingTop: "3vw", paddingBottom: "4vw" }}>
                  {g.href ? (
                    <Link href={g.href} onClick={() => setMenu(false)} className="block" style={{ fontSize: "9vw", lineHeight: 1.2 }}>
                      {g.label}
                    </Link>
                  ) : (
                    <span className="block" style={{ fontSize: "9vw", lineHeight: 1.2 }}>
                      {g.label}
                    </span>
                  )}
                  <div className="flex flex-col text-[4vw] text-[#a1a7af]" style={{ gap: "1vw", marginTop: "1.5vw" }}>
                    {g.links.map((l) =>
                      l.href ? (
                        <Link key={l.label} href={l.href} onClick={() => setMenu(false)}>
                          {l.label}
                          {l.note && <span className="text-[#767676]"> {l.note}</span>}
                        </Link>
                      ) : (
                        <span key={l.label} className="text-[#767676]">{l.label}</span>
                      ),
                    )}
                  </div>
                </li>
              ))}
            </ul>
            <HarmayLogo className="mx-auto mt-[10vw] w-[40vw] text-[#b2b2b2]" />
          </nav>
        </SheetContent>
      </Sheet>
    </header>
  );
}
