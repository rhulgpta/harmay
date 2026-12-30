"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { SIGN, SIGN_STEP } from "@/lib/lettering";

function Sign({ text, className }: { text: string; className: string }) {
  const chars = text.toUpperCase().split("");
  return (
    <svg
      viewBox={`-0.6 -0.6 ${chars.length * SIGN_STEP - SIGN_STEP + 5.2} 7.2`}
      className={`block w-auto ${className}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="0.62"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {chars.map((c, i) => SIGN[c] && <path key={i} d={SIGN[c]} transform={`translate(${i * SIGN_STEP} 0)`} />)}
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
