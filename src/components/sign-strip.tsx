"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

/**
 * Lettering for the warning sign: one rounded stroke per line, like the signs on unmanned vehicles.
 * Each letter is 4 wide and 6 tall, with y down from the top. Add letters here before using new words.
 */
const LETTERS: Record<string, string> = {
  A: "M0 6 V1.6 L1.6 0 H2.4 L4 1.6 V6 M0 3.6 H4",
  C: "M4 1.2 L2.8 0 H1.2 L0 1.2 V4.8 L1.2 6 H2.8 L4 4.8",
  D: "M0 0 H2.6 L4 1.4 V4.6 L2.6 6 H0 Z",
  E: "M4 0 H0 V6 H4 M0 3 H3.2",
  H: "M0 0 V6 M4 0 V6 M0 3 H4",
  I: "M2 0 V6",
  K: "M0 0 V6 M4 0 L0 3.4 M1.3 2.4 L4 6",
  L: "M0 0 V6 H4",
  M: "M0 6 V0 L2 2.6 L4 0 V6",
  N: "M0 6 V0 L4 6 V0",
  O: "M1.2 0 H2.8 L4 1.2 V4.8 L2.8 6 H1.2 L0 4.8 V1.2 Z",
  P: "M0 6 V0 H2.9 L4 1.1 V2.3 L2.9 3.4 H0",
  Q: "M1.2 0 H2.8 L4 1.2 V4.8 L2.8 6 H1.2 L0 4.8 V1.2 Z M2.5 4.3 L4.2 6.2",
  R: "M0 6 V0 H2.9 L4 1.1 V2.3 L2.9 3.4 H0 M2.2 3.4 L4 6",
  S: "M4 1 L3 0 H1 L0 1 V2 L1 3 H3 L4 4 V5 L3 6 H1 L0 5",
  T: "M0 0 H4 M2 0 V6",
  U: "M0 0 V4.8 L1.2 6 H2.8 L4 4.8 V0",
  "-": "M0.6 3 H3.4",
};
const STEP = 5.7;

function Sign({ text, className }: { text: string; className: string }) {
  const chars = text.toUpperCase().split("");
  return (
    <svg
      viewBox={`-0.6 -0.6 ${chars.length * STEP - STEP + 5.2} 7.2`}
      className={`block w-auto ${className}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="0.62"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {chars.map((c, i) => LETTERS[c] && <path key={i} d={LETTERS[c]} transform={`translate(${i * STEP} 0)`} />)}
    </svg>
  );
}

/** A black strip with a lit amber warning sign. It switches on once, when it first scrolls into view. */
export function SignStrip() {
  const strip = useRef<HTMLElement>(null);
  const [lit, setLit] = useState(false);

  useEffect(() => {
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        setLit(true);
        io.disconnect();
      },
      { threshold: 1 },
    );
    io.observe(strip.current!);
    return () => io.disconnect();
  }, []);

  return (
    <aside
      ref={strip}
      aria-label="vehicle sign"
      className={`sign-strip ${lit ? "is-lit" : ""} te-page flex h-[13vw] items-center justify-center bg-[#0f0e12] text-[var(--te-yellow)] md:grid md:h-[max(3.4vw,40px)] md:grid-cols-[1fr_auto_1fr]`}
    >
      <span className="hidden opacity-70 md:block">
        <span className="sr-only">sarathi</span>
        <Sign text="sarathi" className="h-[max(0.75vw,9px)]" />
      </span>
      <p className="sign-main">
        <span className="sr-only">unmanned, keep clear</span>
        <Sign text="unmanned - keep clear" className="h-[4.4vw] md:h-[max(1.35vw,15px)]" />
      </p>
      <Link href="/contact" className="hidden h-full items-center justify-self-end opacity-70 transition-opacity hover:opacity-100 md:flex">
        <span className="sr-only">request a pilot</span>
        <Sign text="request a pilot" className="h-[max(0.75vw,9px)]" />
      </Link>
    </aside>
  );
}
