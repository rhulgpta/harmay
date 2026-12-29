"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  ArmIcon,
  HarmayLogo,
  CompanyIcon,
  CompassIcon,
  ConsoleIcon,
  CaliperIcon,
  type NavVariant,
} from "@/components/nav-icons";
import { Sheet, SheetClose, SheetContent, SheetTitle } from "@/components/ui/sheet";

const groups = [
  {
    label: "products",
    href: "/products",
    links: [
      { label: "unmanned systems", href: "/products#unmanned-systems" },
      { label: "surveillance", href: "/products#surveillance" },
      { label: "sensors", href: "/products#sensors" },
    ],
  },
  {
    label: "research",
    href: "/research",
    links: [
      { label: "publications", href: "/research#publications" },
      { label: "patents", href: "/research#patents" },
      { label: "whitepapers", href: "/research#whitepapers" },
    ],
  },
  {
    label: "work",
    href: "/work",
    links: [
      { label: "projects", href: "/work#projects" },
      { label: "systems developed", href: "/work#systems" },
      { label: "software developed", href: "/work#software" },
    ],
  },
  {
    label: "company",
    href: "/company",
    links: [
      { label: "about & contact", href: "/contact" },
      { label: "open roles", href: "/contact#work-with-us" },
      { label: "downloads", href: "/downloads" },
    ],
  },
];

// Icons run from the top of the heading letters to the baseline of the third sub-link.
const ICON_TOP = "1.28vw";
const ICON_H = "5.66vw";

// Horizontal offsets in vw, measured against the 980px design grid.
const X = {
  brand: 4.59,
  icon: [16.2, 33.2, 49.48, 65.63],
  text: [21.12, 37.35, 52.72, 71.79],
};

export function SiteHeader({ variant = "fill", ground }: { variant?: NavVariant; ground?: string }) {
  // "fill" and "line" are for light pages; `ground` is the page colour when it is not white.
  const light = variant === "fill" || variant === "line";
  const color = light ? "text-black" : "text-[#f1f2f2]";

  // The icon animations start when the cursor enters the bar and always finish
  // their current cycle, even if the cursor has already left.
  const [running, setRunning] = useState(false);
  const hovering = useRef(false);

  return (
    <>
      <header
        onMouseEnter={() => {
          hovering.current = true;
          setRunning(true);
        }}
        onMouseLeave={() => {
          hovering.current = false;
        }}
        onAnimationIteration={(e) => {
          if (e.animationName === "arm-a" && !hovering.current) setRunning(false);
        }}
        className={`${running ? "nav-run " : ""}desktop-only absolute inset-x-0 top-0 z-40 border-b ${variant === "fill" && !ground ? "border-[var(--rule)]" : "border-transparent"} ${color}`}
        style={{ height: "var(--header-height)", "--nav-ground": ground ?? "#fff" } as React.CSSProperties}
      >
        <nav aria-label="main" className="relative h-full w-full">
          <Link href="/" aria-label="harmay, home" className="absolute" style={{ left: `${X.brand}vw`, top: "3.35vw", width: "9.93vw" }}>
            <HarmayLogo className="block h-auto w-full" />
          </Link>

          <Link href="/products" aria-label="products" tabIndex={-1} className="absolute" style={{ left: `${X.icon[0]}vw`, top: ICON_TOP, height: ICON_H, width: "4.47vw" }}>
            <ArmIcon variant={variant} className="h-full w-full" />
          </Link>
          <Link href="/research" aria-label="research" tabIndex={-1} className="absolute" style={{ left: `${X.icon[1]}vw`, top: ICON_TOP, height: ICON_H, width: "3.65vw" }}>
            <CompassIcon variant={variant} className="h-full w-full" />
          </Link>
          <Link href="/work" aria-label="work" tabIndex={-1} className="absolute" style={{ left: `${X.icon[2]}vw`, top: ICON_TOP, height: ICON_H, width: "2.74vw" }}>
            <CaliperIcon variant={variant} className="h-full w-full" />
          </Link>
          {/* The company block links as a whole to /company; the briefcase and dial have their own targets. */}
          <div className="absolute" style={{ left: `${X.icon[3]}vw`, top: ICON_TOP, height: ICON_H, width: "5.66vw" }}>
            <Link href="/company" aria-label="company" tabIndex={-1} className="block h-full w-full">
              <CompanyIcon variant={variant} className="h-full w-full" />
            </Link>
            <Link href="/contact#work-with-us" aria-label="open roles" tabIndex={-1} className="absolute bottom-0 left-0 h-[48%] w-[48%]" />
            <Link href="/contact" aria-label="contact" tabIndex={-1} className="absolute right-0 bottom-0 h-[48%] w-[48%]" />
          </div>

          {groups.map((g, i) => (
            <div key={g.label} className="absolute" style={{ left: `${X.text[i]}vw`, top: "0.95vw" }}>
              <Link href={g.href} className="block nav-head te-link" style={{ fontSize: "1.84vw", lineHeight: "2.1vw" }}>
                {g.label}
              </Link>
              <ul style={{ marginTop: "0.95vw" }}>
                {g.links.map((l) => (
                  <li key={l.label}>
                    <Link href={l.href} className="block te-link light" style={{ fontSize: "0.86vw", lineHeight: "1.05vw" }}>
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          {/* One compact button to the contact page, centred on the icons like the logo. Desktop only. */}
          <Link
            href="/contact"
            className={`nav-tile nav-tile-${variant} absolute`}
            style={{ right: "4.59vw", top: "2.76vw", height: "2.7vw" }}
          >
            <ConsoleIcon variant={variant} style={{ height: "1.65vw", width: "auto", flex: "none" }} />
            <span className="nav-head whitespace-nowrap" style={{ fontSize: "1.6vw", lineHeight: 1, paddingBottom: "0.1vw" }}>
              contact
            </span>
          </Link>
        </nav>
      </header>
      <MobileHeader dark={!light} />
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
          <nav className="flex min-h-full flex-col justify-between" style={{ padding: "16vw 6vw 8vw" }}>
            {/* The list and the contact button stay together at the top; the logo sits at the bottom. */}
            <div>
            <ul>
              {groups.map((g) => (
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
              className="light mt-[6vw] flex h-[14vw] w-full items-center justify-center gap-[3vw] rounded-[2vw] bg-[#b2b2b2] text-[6.4vw] text-[#0f0e12]"
            >
              <ConsoleIcon variant="fill" style={{ height: "6vw", width: "auto" }} />
              contact
            </Link>
            </div>
            <HarmayLogo className="mx-auto mt-[10vw] w-[40vw] text-[#b2b2b2]" />
          </nav>
        </SheetContent>
      </Sheet>
    </header>
  );
}
