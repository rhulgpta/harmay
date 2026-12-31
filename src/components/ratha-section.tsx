"use client";

import Image from "next/image";
import { useState } from "react";
import { Digits, Line, Word } from "@/components/words";
import { setDisplay } from "@/lib/lettering";

/** Draft: the vehicle in the pictures is a concept, and the loads are to be confirmed. Pictures come from scripts/ugv-render.py. */
const LOADS = [
  { name: "open deck", src: "/images/ugv/open.webp", text: "flat and clear, ready for the next job." },
  { name: "supply", src: "/images/ugv/supply.webp", text: "food, water and stores, carried forward." },
  { name: "casualty", src: "/images/ugv/casualty.webp", text: "two stretchers, for the way back." },
  { name: "watch", src: "/images/ugv/watch.webp", text: "a camera on a mast, to see over cover." },
];

const NAME = setDisplay("ratha").width;

/** The high-mobility UGV, parked in front of its own name. Picking a load changes what is on the deck. */
export function RathaSection() {
  const [on, setOn] = useState(1);

  return (
    <section id="ratha" aria-labelledby="ratha-title" className="scroll-mt-[17vw] overflow-hidden pt-[4vw] pb-[14vw] md:scroll-mt-0 md:pt-[1vw] md:pb-[6vw]">
      <h2 id="ratha-title" className="sr-only">
        ratha, high-mobility ugv
      </h2>
      <div className="relative px-[var(--margin)]">
        <svg viewBox={`-0.45 -0.45 ${NAME + 0.9} 6.9`} className="block h-auto w-full" fill="none" stroke="currentColor" aria-hidden>
          <Word text="ratha" y={0} size={6} weight={0.9} />
        </svg>
        <div className="relative -mx-[var(--margin)] -mt-[13vw] aspect-[1.6] md:mr-0 md:ml-[19vw] md:-mt-[17vw] md:w-[76vw]">
          {LOADS.map((l, i) => (
            <Image
              key={l.name}
              src={l.src}
              alt={i === on ? `concept picture of ratha, a four-wheeled unmanned vehicle. on its deck: ${l.name}` : ""}
              aria-hidden={i !== on}
              fill
              sizes="(width >= 768px) 66vw, 100vw"
              // The new picture comes in on top before the old one goes, so the vehicle itself never flickers.
              className={`object-contain transition-opacity duration-200 motion-reduce:transition-none ${i === on ? "z-10 opacity-100" : "opacity-0 delay-200"}`}
            />
          ))}
        </div>
        <div className="mt-[2vw] md:absolute md:bottom-[1vw] md:left-[var(--margin)] md:mt-0 md:w-[21vw]">
          <Line text="high-mobility" className="h-[5vw] md:h-[max(1.7vw,15px)]" weight={0.8} />
          <Line text="ugv" className="mt-[2.6vw] h-[5vw] md:mt-[0.75vw] md:h-[max(1.7vw,15px)]" weight={0.8} />
          <p className="light mt-[4vw] text-[4.6vw] leading-[6vw] md:mt-[1.4vw] md:text-[clamp(13px,1.32vw,19px)] md:leading-[1.4]">
            our own unmanned vehicle for rough ground. the base stays the same, and the deck changes with the job.
          </p>
        </div>
      </div>
      <ul aria-label="loads for the deck" className="mt-[7vw] grid grid-cols-2 border-t border-black/70 max-md:border-b md:mt-[2vw] md:grid-cols-4 md:border-b">
        {LOADS.map((l, i) => (
          <li key={l.name} className="border-black/70 max-md:odd:border-r max-md:nth-[-n+2]:border-b md:not-last:border-r">
            <button
              type="button"
              aria-pressed={i === on}
              onClick={() => setOn(i)}
              onPointerEnter={(e) => e.pointerType === "mouse" && setOn(i)}
              className={`flex h-full w-full cursor-pointer flex-col items-start px-[var(--margin)] pt-[4vw] pb-[5vw] text-left transition-colors duration-150 md:px-[1.6vw] md:pt-[1.3vw] md:pb-[1.6vw] ${i === 0 ? "md:pl-[var(--margin)]" : ""} ${i === on ? "bg-[var(--te-yellow)]" : ""}`}
            >
              <span className="flex items-center gap-[2.4vw] md:gap-[0.9vw]">
                <span className="h-[6.4vw] md:h-[max(1.8vw,19px)]">
                  <Digits n={i + 1} />
                </span>
                <span className="sr-only">{l.name}</span>
                <Line text={l.name} className="h-[3.1vw] md:h-[max(1.25vw,12px)]" />
              </span>
              <span className="light mt-[3vw] text-[3.6vw] leading-[4.9vw] md:mt-[1vw] md:text-[clamp(12px,1.1vw,17px)] md:leading-[1.4]">{l.text}</span>
            </button>
          </li>
        ))}
      </ul>
      <p className="light mt-[4vw] px-[var(--margin)] text-[2.6vw] text-[#5f5f5f] md:mt-[1.2vw] md:text-right md:text-[max(0.7vw,10px)]">concept pictures. the final vehicle may differ.</p>
    </section>
  );
}
