"use client";

import { useState } from "react";
import { KitViewer } from "@/components/kit-viewer";
import { Digits, Line, Word } from "@/components/words";
import { PARTS } from "@/lib/kit";
import { setDisplay } from "@/lib/lettering";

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
        <p aria-live="polite" className="light order-4 mt-[4vw] min-h-[15vw] text-[4.6vw] leading-[6vw] md:mt-[1.4vw] md:min-h-[4.2em] md:text-[clamp(13px,1.32vw,19px)] md:leading-[1.4]">
          {active === null ? "a kit that fits the vehicle you already have, and drives it." : PARTS[active].text}
        </p>
      </div>
      <div className="order-2 -mx-[var(--margin)] md:mx-0">
        <KitViewer active={active} onPick={(i) => setPicked(picked === i ? null : i)} />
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
