"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { HARMAY_MARK } from "@/components/harmay-logo-paths";
import { HarmayLogo } from "@/components/nav-icons";
import { Sheet, SheetClose, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { NAV } from "@/lib/nav";

/**
 * At the top of a page the whole menu is laid out in columns, with nothing hidden.
 * Once it scrolls away, a slim bar with the main names takes over.
 */
export function SiteHeader() {
  const top = useRef<HTMLElement>(null);
  const [slim, setSlim] = useState(false);

  useEffect(() => {
    const el = top.current;
    if (!el) return;
    // On phones this header is not displayed, and the slim bar is hidden with it.
    const seen = new IntersectionObserver(([entry]) => setSlim(!entry.isIntersecting));
    seen.observe(el);
    return () => seen.disconnect();
  }, []);

  return (
    <>
      <header ref={top} className="desktop-only relative overflow-hidden bg-[var(--ground)] text-[#1a1a1a]">
        {/* The mark again, oversized and cropped by the edge of the bar. */}
        <svg aria-hidden viewBox="28 162 98 54" className="nav-mark pointer-events-none absolute top-[-30%] left-[77vw] h-[190%] max-lg:hidden" fill="none" stroke="#c9c9c9" strokeWidth="1">
          <path d={HARMAY_MARK} vectorEffect="non-scaling-stroke" />
        </svg>
        <nav aria-label="main" className="nav-columns te-page relative">
          <Link href="/" aria-label="Harmay, home" className="w-[clamp(104px,10vw,156px)] self-start">
            <HarmayLogo className="block h-auto w-full" />
          </Link>
          {NAV.map((g) => (
            <div key={g.label}>
              <Link href={g.href} className="nav-title te-link">
                {g.label}
              </Link>
              <ul>
                {g.links.map((l) => (
                  <li key={l.label}>
                    <Link href={l.href} className="nav-link">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </header>

      <div
        inert={!slim}
        className={`desktop-only fixed inset-x-0 top-0 z-40 bg-[var(--ground)] text-[#1a1a1a] transition-transform duration-300 ease-out motion-reduce:transition-none ${slim ? "" : "-translate-y-full"}`}
      >
        <nav aria-label="main, short" className="te-page grid h-[68px] grid-cols-[1fr_auto_1fr] items-center">
          <Link href="/" aria-label="Harmay, home" className="w-[clamp(104px,10vw,140px)]">
            <HarmayLogo className="block h-auto w-full" />
          </Link>
          <div className="flex gap-[clamp(22px,3.4vw,52px)]">
            {NAV.map((g) => (
              <Link key={g.label} href={g.href} className="nav-link">
                {g.label}
              </Link>
            ))}
          </div>
          <Link href="/contact" className="light justify-self-end rounded-full bg-white px-[1.5em] py-[0.6em] text-[clamp(14px,1.15vw,17px)] transition-colors hover:bg-[#1a1a1a] hover:text-white">
            Contact
          </Link>
        </nav>
      </div>
      <MobileHeader />
    </>
  );
}

function MobileHeader() {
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

  return (
    <header
      className={`mobile-only fixed inset-x-0 top-0 z-40 transition-opacity duration-300 bg-[var(--ground)] text-[#1a1a1a] ${mode === "hidden" ? "pointer-events-none opacity-0" : "opacity-100"}`}
      style={{ padding: "4.6vw 4.6vw 3.4vw" }}
    >
      <div className="flex items-start justify-between">
        <Link href="/" aria-label="Harmay, home" style={{ width: "36vw", paddingTop: "1.6vw" }}>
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
          className="w-full !max-w-none overflow-y-auto border-none bg-[var(--ground)] text-[#1a1a1a] !opacity-100 shadow-none ![translate:none] !transition-none data-[side=right]:w-full"
        >
          <SheetTitle className="sr-only">menu</SheetTitle>
          {/* A large, thin X in the same spot as the three dots that opened the menu. */}
          <SheetClose aria-label="close menu" className="absolute top-[3vw] right-[2.4vw] z-10 flex size-[12vw] cursor-pointer items-center justify-center">
            <svg aria-hidden viewBox="0 0 24 24" className="size-[8vw]" fill="none" stroke="currentColor" strokeWidth="2.7" strokeLinecap="round">
              <path d="M1.5 1.5 L22.5 22.5 M22.5 1.5 L1.5 22.5" />
            </svg>
          </SheetClose>
          <nav className="flex min-h-full flex-col justify-between" style={{ padding: "16vw 6vw 8vw" }}>
            {/* The list and the contact button stay together at the top; the logo sits at the bottom. */}
            <div>
            <ul>
              {NAV.map((g) => (
                <li key={g.label} className="border-t border-[#d4d4d4]" style={{ paddingTop: "3vw", paddingBottom: "4vw" }}>
                  <Link href={g.href} onClick={() => setMenu(false)} className="nav-head block" style={{ fontSize: "9vw", lineHeight: 1.2 }}>
                    {g.label}
                  </Link>
                  <div className="flex flex-wrap" style={{ gap: "1vw 4vw", marginTop: "1.5vw" }}>
                    {g.links.map((l) => (
                      <Link key={l.label} href={l.href} onClick={() => setMenu(false)} className="light text-[#5f5f5f]" style={{ fontSize: "4vw" }}>
                        {l.label}
                      </Link>
                    ))}
                  </div>
                </li>
              ))}
            </ul>
            <Link
              href="/contact"
              onClick={() => setMenu(false)}
              className="light mt-[6vw] flex h-[14vw] w-full items-center justify-center rounded-[2vw] bg-white text-[5.4vw]"
            >
              Contact
            </Link>
            </div>
            <HarmayLogo className="mx-auto mt-[10vw] w-[40vw] text-[#1a1a1a]" />
          </nav>
        </SheetContent>
      </Sheet>
    </header>
  );
}
