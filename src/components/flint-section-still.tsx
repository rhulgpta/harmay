"use client";

import Image from "next/image";
import { useState } from "react";
import { PARTS } from "@/lib/kit-still";
import { setDisplay } from "@/lib/lettering";

/** A word in the display letters, `size` high, with its cap top at y. Square ends close the outline of a hollow word. */
function Word({ text, x = 0, y, size, weight, gap, square }: { text: string; x?: number; y: number; size: number; weight: number; gap?: number; square?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size / 6})`} strokeWidth={weight} strokeLinecap={square ? "square" : "butt"}>
      {setDisplay(text, gap).letters.map((l, i) => (
        <path key={i} d={square ? l.d.replaceAll("6.4", "6").replaceAll("-0.4", "0").replaceAll("-0.3", "0").replaceAll("5.1", "4.8") : l.d} transform={`translate(${l.x} 0)`} />
      ))}
    </g>
  );
}

/** The product's name plate: hollow name and what it is, stacked between rules like the print on a machine. */
function NamePlate() {
  const W = 400, edge = 3.2;
  const name = setDisplay("flint", 1.9).width, kind = setDisplay("autonomy").width;
  // Letters are strokes, so half a stroke hangs over each side; the scale takes that in.
  const s1 = (W * 6) / (name + 1.44), s2 = (W * 6) / (kind + 0.8);
  const y1 = edge + (0.65 * s1) / 6, r1 = y1 + s1 + (0.65 * s1) / 6 + 15;
  const pad = 13, y2 = r1 + pad + (0.4 * s2) / 6, r2 = y2 + s2 + (0.4 * s2) / 6 + pad;
  const y3 = r2 + pad + (0.4 * s2) / 6, r3 = y3 + s2 + (0.4 * s2) / 6 + pad;
  const box = (0.4 * s2) / 6, disc = s2 / 2 + box;
  const kit = (setDisplay("kit").width * s2) / 6 + box * 2 + 16;
  return (
    <svg viewBox={`0 0 ${W} ${r3 + 1}`} className="block h-auto w-full" fill="none" stroke="currentColor" strokeLinejoin="miter" aria-hidden>
      <mask id="plate-hollow" maskUnits="userSpaceOnUse" x="0" y="0" width={W} height={r1}>
        <g stroke="#fff"><Word text="flint" x={(0.72 * s1) / 6} y={y1} size={s1} weight={1.3} gap={1.9} square /></g>
        <g stroke="#000"><Word text="flint" x={(0.72 * s1) / 6} y={y1} size={s1} weight={1.08} gap={1.9} square /></g>
      </mask>
      <rect width={W} height={r1} fill="currentColor" stroke="none" mask="url(#plate-hollow)" />
      {[r1, r2, r3].map((y) => (
        <path key={y} d={`M0 ${y} H${W}`} strokeWidth="1.4" />
      ))}
      <Word text="autonomy" x={box} y={y2} size={s2} weight={0.8} />
      <Word text="kit" x={box} y={y3} size={s2} weight={0.8} />
      <Word text="drives" x={kit} y={y3 - box + 1.5} size={s2 * 0.42} weight={0.62} />
      <Word text="itself" x={kit} y={y3 + s2 + box - 1.5 - s2 * 0.42} size={s2 * 0.42} weight={0.62} />
      {/* A steering wheel, cut out of a disc. */}
      <g transform={`translate(${W - disc} ${y3 + s2 / 2}) scale(${disc / 10})`} stroke="none" fill="currentColor">
        <path fillRule="evenodd" d="M0 -10 A10 10 0 1 1 0 10 A10 10 0 1 1 0 -10 Z M-7.6 -1.6 A7.8 7.8 0 0 1 7.6 -1.6 L2.9 -1.2 A3.4 3.4 0 0 0 -2.9 -1.2 Z M-7.7 1 L-3 1.4 A3.4 3.4 0 0 0 -1.2 3.2 L-1.2 7.7 A7.8 7.8 0 0 1 -7.7 1 Z M7.7 1 L3 1.4 A3.4 3.4 0 0 1 1.2 3.2 L1.2 7.7 A7.8 7.8 0 0 0 7.7 1 Z" />
      </g>
    </svg>
  );
}

// Which bars of a seven-segment digit are lit: top, top right, bottom right, bottom, bottom left, top left, middle.
const LIT = ["1111110", "0110000", "1101101", "1111001", "0110011", "1011011", "1011111", "1110000", "1111111", "1111011"];
const BARS = ["M1.5 1 H6.5", "M7 1.5 V6.5", "M7 7.5 V12.5", "M1.5 13 H6.5", "M1 7.5 V12.5", "M1 1.5 V6.5", "M1.5 7 H6.5"];

/** A two-digit number on a small lit display. */
function Digits({ n }: { n: number }) {
  return (
    <svg viewBox="-3.5 -3 28 20" className="h-full w-auto flex-none bg-[#0f0e12] text-[var(--te-yellow)]" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden>
      {[Math.floor(n / 10), n % 10].map((d, i) => (
        <g key={i} transform={`translate(${i * 12.4 + 1.4} 0) skewX(-6)`}>
          {BARS.map((b, k) => (
            <path key={k} d={b} opacity={LIT[d][k] === "1" ? 1 : 0.13} />
          ))}
        </g>
      ))}
    </svg>
  );
}

function Line({ text }: { text: string }) {
  const w = setDisplay(text).width;
  return (
    <svg viewBox={`-0.4 -0.4 ${w + 0.8} 6.8`} className="block h-[3.7vw] w-auto md:h-[max(1.25vw,12px)]" fill="none" stroke="currentColor" aria-hidden>
      <Word text={text} y={0} size={6} weight={0.62} />
    </svg>
  );
}

const ZOOM = 1.6;

/** The fitted vehicle. Choosing a part moves in on it; for parts inside, the body turns see-through. */
function Vehicle({ active, onPick }: { active: number | null; onPick: (i: number) => void }) {
  const part = active === null ? null : PARTS[active];
  // Moves the part towards the middle, but never past the edge of the picture.
  const shift = (v: number) => Math.max(1 - ZOOM, Math.min(0, 0.5 - v * ZOOM)) * 100;
  const size = "(min-width: 768px) 100vw, 160vw"; // enough for the close view
  return (
    <div className="vehicle relative aspect-[3/2] overflow-hidden">
      <div
        className="absolute inset-0 origin-top-left transition-transform duration-700 ease-[cubic-bezier(0.3,0,0.1,1)] motion-reduce:transition-none"
        style={{ transform: part ? `translate(${shift(part.at[0])}%, ${shift(part.at[1])}%) scale(${ZOOM})` : "none" }}
      >
        <Image src="/images/gypsy.webp" alt="a green Gypsy with the autonomy kit fitted, and nobody in the driver's seat" fill sizes={size} className={`transition-opacity duration-500 ${part?.inside ? "opacity-0" : ""}`} />
        <Image src="/images/gypsy-inside.webp" alt="" fill sizes={size} className={`transition-opacity duration-500 ${part?.inside ? "" : "opacity-0"}`} />
        {/* The list does the same job for keyboards and screen readers. */}
        {PARTS.map((p, i) => (
          <button
            key={p.name}
            type="button"
            tabIndex={-1}
            aria-hidden
            onClick={() => onPick(i)}
            className="absolute h-[14%] w-[16%] -translate-x-1/2 -translate-y-1/2 cursor-pointer"
            style={{ left: `${p.at[0] * 100}%`, top: `${p.at[1] * 100}%` }}
          />
        ))}
      </div>
    </div>
  );
}

/** The autonomy kit: its name plate and parts list on the left, the vehicle it is fitted to on the right. */
export function FlintSection() {
  const [hover, setHover] = useState<number | null>(null);
  const [picked, setPicked] = useState<number | null>(null);
  const active = hover ?? picked;

  return (
    <section
      id="flint"
      aria-labelledby="flint-title"
      className="relative flex flex-col px-[var(--margin)] pt-[14vw] pb-[16vw] md:grid md:grid-cols-[29vw_1fr] md:items-center md:gap-x-[2vw] md:py-[6vw] md:pr-0"
    >
      <h2 id="flint-title" className="sr-only">
        flint autonomy kit, drives itself
      </h2>
      <div className="contents md:block">
        <NamePlate />
        <ul aria-label="parts of the kit" className="order-3 mt-[6vw] md:mt-[2.6vw]">
          {PARTS.map((p, i) => (
            <li key={p.name} className="border-t border-black/70 last:border-b">
              <button
                type="button"
                aria-pressed={picked === i}
                onClick={() => setPicked(picked === i ? null : i)}
                onPointerEnter={(e) => e.pointerType === "mouse" && setHover(i)}
                onPointerLeave={() => setHover(null)}
                onFocus={(e) => e.currentTarget.matches(":focus-visible") && setHover(i)}
                onBlur={() => setHover(null)}
                className={`flex h-[10.6vw] w-full cursor-pointer items-center gap-[3vw] transition-opacity duration-150 md:h-[max(2.5vw,26px)] md:gap-[0.9vw] ${active === null || active === i ? "" : "opacity-40"}`}
              >
                <span className="h-[7.4vw] md:h-[max(1.8vw,19px)]">
                  <Digits n={i + 1} />
                </span>
                <span className="sr-only">{p.name}</span>
                <Line text={p.name} />
              </button>
            </li>
          ))}
        </ul>
        <p aria-live="polite" className="light order-4 mt-[4vw] min-h-[15vw] text-[4.6vw] leading-[6vw] md:mt-[1.4vw] md:min-h-[2.8em] md:text-[clamp(13px,1.32vw,19px)] md:leading-[1.4]">
          {active === null ? "a kit that fits the vehicle you already have, and drives it." : PARTS[active].text}
        </p>
      </div>
      <div className="order-2 -mx-[var(--margin)] md:mx-0">
        <Vehicle active={active} onPick={(i) => setPicked(picked === i ? null : i)} />
      </div>

      {/* The licence of the vehicle model asks for this credit. */}
      <p className="light order-5 mt-[4vw] text-[2.6vw] text-[#5f5f5f] md:absolute md:right-[var(--margin)] md:bottom-[1.4vw] md:mt-0 md:text-[max(0.7vw,10px)]">
        based on{" "}
        <a className="te-link" href="https://sketchfab.com/3d-models/suzuki-gypsy-90c46d6c3f6344d782191663b67f7a92">
          suzuki gypsy
        </a>{" "}
        by Nieve5677,{" "}
        <a className="te-link" href="https://creativecommons.org/licenses/by/4.0/">
          CC BY 4.0
        </a>
        , modified
      </p>
    </section>
  );
}
