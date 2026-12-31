"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { DialMark, HarmayLogo } from "@/components/nav-icons";
import { Sheet, SheetClose, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { NAV, type SubItem } from "@/lib/nav";

/**
 * Logo on the left, titles and the contact button together on the right.
 * `over` is for a page that opens with a dark picture: white, with no ground of its own.
 * Pointing at a title fades the others and shows its items below it, on the page's own grey.
 */
export function SiteHeader({ over = false }: { over?: boolean }) {
  const [open, setOpen] = useState<number | null>(null);

  return (
    <>
      <header
        onPointerLeave={(e) => e.pointerType === "mouse" && setOpen(null)}
        onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setOpen(null)}
        onKeyDown={(e) => e.key === "Escape" && setOpen(null)}
        className={`desktop-only absolute inset-x-0 top-0 z-40 ${over ? "text-white" : "text-black"}`}
        style={{ height: "var(--header-height)" }}
      >
        <nav aria-label="main" className="nav-head te-page relative z-10 flex h-full items-center text-[max(1.6vw,14px)] leading-none">
          <Link href="/" aria-label="harmay industries, home" onPointerEnter={() => setOpen(null)} className="mr-auto w-[max(9.93vw,96px)]">
            <HarmayLogo className="block h-auto w-full" />
          </Link>
          {NAV.map((g, i) => (
            <div
              key={g.label}
              onPointerEnter={(e) => e.pointerType === "mouse" && setOpen(i)}
              onFocus={(e) => e.target.matches(":focus-visible") && setOpen(i)}
              className="relative flex h-full items-center pr-[3.4vw]"
            >
              <Link
                href={g.href}
                // With no hover on touch screens, the first tap shows the items and the second follows the link.
                onClick={(e) => {
                  const touch = (e.nativeEvent as PointerEvent).pointerType === "touch";
                  if (touch && open !== i) {
                    e.preventDefault();
                    setOpen(i);
                  }
                }}
                className={`transition-opacity duration-150 ${open === null || open === i ? "" : "opacity-35"}`}
              >
                {g.label}
              </Link>
              <ul
                className={`absolute top-[82%] left-0 text-[max(0.95vw,11px)] leading-[1.55] whitespace-nowrap transition-opacity duration-150 ${open === i ? "opacity-100" : "invisible opacity-0"}`}
              >
                {g.items.map((s) => (
                  <li key={s.label}>
                    <Item item={s} noteClass={over ? "text-white/75" : undefined} />
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <Link
            href="/contact"
            onPointerEnter={() => setOpen(null)}
            className={`light flex h-[max(2.9vw,28px)] items-center gap-[0.7vw] pr-[1.1vw] pl-[0.6vw] text-[max(1.3vw,12px)] whitespace-nowrap ${over ? "bg-[#f5f5f5] text-black" : "bg-[#0f0e12] text-[#f5f5f5]"}`}
          >
            <DialMark className="size-[max(1.75vw,17px)] flex-none" />
            contact us
          </Link>
        </nav>
        {/* The bar's own ground, a little taller while items show, so nothing on the page runs behind them. */}
        {!over && <div aria-hidden className={`absolute inset-x-0 top-0 bg-[var(--ground)] ${open === null ? "h-full" : "h-[max(8.9vw,92px)]"}`} />}
      </header>
      <MobileHeader over={over} />
    </>
  );
}

function Item({ item: s, onClick, noteClass = "text-[#5f5f5f]" }: { item: SubItem; onClick?: () => void; noteClass?: string }) {
  const note = s.note && <span className={noteClass}> {s.note}</span>;
  return s.href ? (
    <Link href={s.href} onClick={onClick} className="group/item block">
      <span className="underline-offset-[0.2em] group-hover/item:underline">{s.label}</span>
      {note}
    </Link>
  ) : (
    <span>
      {s.label}
      {note}
    </span>
  );
}

function MobileHeader({ over }: { over: boolean }) {
  const [menu, setMenu] = useState(false);
  // "top": resting at the top of the page. "shown": overlaid while scrolling up. "hidden": faded out while scrolling down.
  const [mode, setMode] = useState<"top" | "shown" | "hidden">("top");
  const [light, setLight] = useState(over);

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (y < 8) setMode("top");
      else if (y < last - 4) setMode("shown");
      else if (y > last + 4) setMode("hidden");
      last = y;
      setLight(over && y < window.innerHeight - 50);
    };
    // The page may open part of the way down, from a link to a section.
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [over]);

  // Always transparent: the logo and dots float over whatever is underneath.
  return (
    <header
      className={`mobile-only fixed inset-x-0 top-0 z-40 transition-opacity duration-300 ${light ? "text-white" : "text-black"} ${mode === "hidden" ? "pointer-events-none opacity-0" : "opacity-100"}`}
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
          className="w-full !max-w-none overflow-y-auto border-none bg-[var(--ground)] text-black !opacity-100 shadow-none ![translate:none] !transition-none data-[side=right]:w-full"
        >
          <SheetTitle className="sr-only">menu</SheetTitle>
          {/* A large, thin X in the same spot as the three dots that opened the menu. */}
          <SheetClose aria-label="close menu" className="absolute top-[3vw] right-[2.4vw] z-10 flex size-[12vw] cursor-pointer items-center justify-center">
            <svg aria-hidden viewBox="0 0 24 24" className="size-[8vw]" fill="none" stroke="currentColor" strokeWidth="2.7" strokeLinecap="round">
              <path d="M1.5 1.5 L22.5 22.5 M22.5 1.5 L1.5 22.5" />
            </svg>
          </SheetClose>
          <nav aria-label="main" className="nav-head flex min-h-full flex-col justify-between" style={{ padding: "16vw 6vw 8vw" }}>
            {/* The list sits at the top, the logo at the bottom. */}
            <ul>
              {NAV.map((g) => (
                <li key={g.label} className="border-t border-[var(--rule)] pt-[3.4vw] pb-[4.4vw]">
                  <Link href={g.href} onClick={() => setMenu(false)} className="block text-[9vw] leading-[1.2]">
                    {g.label}
                  </Link>
                  <ul className="mt-[1.4vw] text-[4vw] leading-[1.7]">
                    {g.items.map((s) => (
                      <li key={s.label}>
                        <Item item={s} onClick={() => setMenu(false)} />
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
              <li className="border-t border-[var(--rule)] pt-[6vw]">
                <Link
                  href="/contact"
                  onClick={() => setMenu(false)}
                  className="light flex h-[16vw] items-center gap-[3.4vw] bg-[#0f0e12] px-[3.4vw] text-[6.4vw] text-[#f5f5f5]"
                >
                  <DialMark className="size-[9.4vw] flex-none" />
                  contact us
                </Link>
              </li>
            </ul>
            <HarmayLogo className="mx-auto mt-[10vw] w-[40vw]" />
          </nav>
        </SheetContent>
      </Sheet>
    </header>
  );
}
