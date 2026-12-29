"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { HarmayLogo } from "@/components/nav-icons";
import { NavDrawing } from "@/components/nav-drawings";
import { Sheet, SheetClose, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { NAV } from "@/lib/nav";

/**
 * A plain text bar. Each name opens a full-width black panel that holds the drawings.
 * `dark` is for pages that start black; elsewhere the bar is clear until a panel opens.
 */
export function SiteHeader({ dark = false }: { dark?: boolean }) {
  const [open, setOpen] = useState<string | null>(null);
  const pinned = useRef(false); // opened by a click or key, so the same button closes it again
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const root = useRef<HTMLElement>(null);
  const group = NAV.find((g) => g.id === open);

  const close = () => {
    clearTimeout(timer.current);
    pinned.current = false;
    setOpen(null);
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (root.current?.contains(document.activeElement)) document.getElementById(`nav-${open}`)?.focus();
      close();
    };
    const onPress = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) close();
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onPress);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onPress);
    };
  }, [open]);

  useEffect(() => () => clearTimeout(timer.current), []);

  return (
    <>
      <header
        ref={root}
        onPointerEnter={() => clearTimeout(timer.current)}
        onPointerLeave={(e) => {
          if (e.pointerType === "mouse") timer.current = setTimeout(close, 180);
        }}
        onBlur={(e) => {
          if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) close();
        }}
        className={`desktop-only absolute inset-x-0 top-0 z-40 transition-colors duration-200 ${open ? "bg-black" : ""} ${open || dark ? "text-[#f1f2f2]" : "text-black"}`}
      >
        <div className="nav-grid te-page h-[var(--header-height)] items-center">
          <Link href="/" aria-label="Harmay, home" onClick={close} className="w-[clamp(120px,11vw,168px)]">
            <HarmayLogo className="block h-auto w-full" />
          </Link>
          <div className="flex items-center justify-between">
            <nav aria-label="main" className="flex h-[var(--header-height)] items-stretch gap-[clamp(20px,2.8vw,44px)]">
              {NAV.map((g) => (
                <button
                  key={g.id}
                  id={`nav-${g.id}`}
                  type="button"
                  aria-expanded={open === g.id}
                  aria-controls="nav-panel"
                  onPointerEnter={(e) => {
                    if (e.pointerType !== "mouse" || open === g.id) return;
                    pinned.current = false;
                    setOpen(g.id);
                  }}
                  onClick={() => {
                    if (open === g.id && pinned.current) return close();
                    pinned.current = true;
                    setOpen(g.id);
                  }}
                  className={`nav-item light cursor-pointer transition-opacity duration-200 ${open && open !== g.id ? "opacity-50" : ""}`}
                >
                  {g.label}
                </button>
              ))}
            </nav>
            <Link href="/contact" onClick={close} className="nav-contact light">
              Contact
            </Link>
          </div>
        </div>

        <div id="nav-panel" className="absolute inset-x-0 top-full">
          {group && (
            <div className="nav-panel border-b border-[#272727] bg-black text-[#f1f2f2]">
              {/* A new key replays the drawing when moving from one name to the next. */}
              <div key={group.id} className="nav-grid nav-panel-in te-page items-start pt-[clamp(20px,2.6vw,44px)] pb-[clamp(32px,3.6vw,60px)]">
                <div>
                  <p className="light max-w-[17ch] text-[clamp(18px,1.75vw,26px)] leading-[1.3]">{group.intro}</p>
                  {group.links[0].drawing && (
                    <Link href={group.href} onClick={close} className="te-link light mt-[1.4em] inline-block text-[clamp(14px,1.1vw,17px)] text-[var(--te-grey-500)]">
                      View all
                    </Link>
                  )}
                </div>
                {group.links[0].drawing ? (
                  <ul className={`grid ${group.links.length === 2 ? "grid-cols-2" : "grid-cols-3"} gap-[clamp(20px,2.8vw,44px)]`}>
                    {group.links.map((l) => (
                      <li key={l.label}>
                        <Link href={l.href} onClick={close} className="nav-card group flex h-full flex-col">
                          {l.drawing && <NavDrawing name={l.drawing} className="h-[clamp(120px,13.6vw,220px)] w-full" />}
                          <span className="light mt-[1em] text-[clamp(16px,1.4vw,21px)] leading-tight underline-offset-4 group-hover:underline">{l.label}</span>
                          <span className="light mt-[0.4em] text-[clamp(13px,1vw,15px)] leading-snug text-[var(--te-grey-500)]">{l.note}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <ul className="flex flex-col items-start gap-[0.5em] text-[clamp(22px,2.45vw,36px)] leading-tight">
                    {group.links.map((l) => (
                      <li key={l.label}>
                        <Link href={l.href} onClick={close} className="te-link nav-head">
                          {l.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          )}
        </div>
      </header>
      <MobileHeader dark={dark} />
    </>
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
          className="w-full !max-w-none overflow-y-auto border-none bg-[#0f0e12] text-[#f5f5f5] !opacity-100 shadow-none ![translate:none] !transition-none data-[side=right]:w-full"
        >
          <SheetTitle className="sr-only">menu</SheetTitle>
          {/* A large, thin X in the same spot as the three dots that opened the menu. */}
          <SheetClose aria-label="close menu" className="absolute top-[3vw] right-[2.4vw] z-10 flex size-[12vw] cursor-pointer items-center justify-center text-white">
            <svg aria-hidden viewBox="0 0 24 24" className="size-[8vw]" fill="none" stroke="currentColor" strokeWidth="2.7" strokeLinecap="round">
              <path d="M1.5 1.5 L22.5 22.5 M22.5 1.5 L1.5 22.5" />
            </svg>
          </SheetClose>
          <nav className="flex min-h-full flex-col justify-between" style={{ padding: "16vw 6vw 8vw" }}>
            {/* The list and the contact button stay together at the top; the logo sits at the bottom. */}
            <div>
            <ul>
              {NAV.map((g) => (
                <li key={g.label} className="border-t border-[#272727]" style={{ paddingTop: "3vw", paddingBottom: "4vw" }}>
                  <Link href={g.href} onClick={() => setMenu(false)} className="nav-head block" style={{ fontSize: "9vw", lineHeight: 1.2 }}>
                    {g.label}
                  </Link>
                  <div className="flex flex-wrap" style={{ gap: "1vw 4vw", marginTop: "1.5vw" }}>
                    {g.links.map((l) => (
                      <Link key={l.label} href={l.href} onClick={() => setMenu(false)} className="light text-[#a1a7af]" style={{ fontSize: "4vw" }}>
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
              className="light mt-[6vw] flex h-[14vw] w-full items-center justify-center rounded-[2vw] bg-[#f1f2f2] text-[5.4vw] text-[#0f0e12]"
            >
              Contact
            </Link>
            </div>
            <HarmayLogo className="mx-auto mt-[10vw] w-[40vw] text-[#b2b2b2]" />
          </nav>
        </SheetContent>
      </Sheet>
    </header>
  );
}
