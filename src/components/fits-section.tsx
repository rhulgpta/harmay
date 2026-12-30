"use client";

import { useEffect, useRef, useState } from "react";
import { BattleTank, Light4x4, Ratha, TrackedCarrier, Truck6x6 } from "@/components/vehicle-drawings";
import { Line } from "@/components/words";

/** Draft: the types and their wording are to be confirmed. */
const VEHICLES = [
  { name: "light 4x4", tag: "can be fitted", text: "patrols, liaison and light loads. the vehicle in the pictures above.", Art: Light4x4 },
  { name: "6x6 truck", tag: "can be fitted", text: "stores, fuel and water, moved in convoy with fewer people on the road.", Art: Truck6x6 },
  { name: "tracked carrier", tag: "can be fitted", text: "people and loads, over ground that wheels can't cross.", Art: TrackedCarrier },
  { name: "battle tank", tag: "can be fitted", text: "the heaviest fit. the same parts, with stronger motors.", Art: BattleTank },
  { name: "ratha", tag: "built in", text: "our own high-mobility ugv, with the kit inside from the start.", Art: Ratha },
];

function Arrow({ back, off, onClick }: { back?: boolean; off: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-label={back ? "previous vehicles" : "next vehicles"}
      disabled={off}
      onClick={onClick}
      className="grid h-[11vw] w-[11vw] cursor-pointer place-items-center border border-black/70 transition-colors hover:bg-[var(--te-yellow)] disabled:cursor-default disabled:bg-transparent disabled:opacity-30 md:h-[max(2.8vw,30px)] md:w-[max(2.8vw,30px)]"
    >
      <svg viewBox="0 0 20 20" className={`w-[45%] ${back ? "rotate-180" : ""}`} fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden>
        <path d="M2 10 H18 M11 3 L18 10 L11 17" />
      </svg>
    </button>
  );
}

/** The kinds of vehicle the kit can go on: one row of side views, moved by arrows or a swipe. */
export function FitsSection() {
  const row = useRef<HTMLUListElement>(null);
  const [ends, setEnds] = useState({ start: true, end: false });

  useEffect(() => {
    const el = row.current!;
    const look = () => setEnds({ start: el.scrollLeft < 4, end: el.scrollLeft > el.scrollWidth - el.clientWidth - 4 });
    look();
    el.addEventListener("scroll", look, { passive: true });
    const ro = new ResizeObserver(look);
    ro.observe(el);
    return () => {
      el.removeEventListener("scroll", look);
      ro.disconnect();
    };
  }, []);

  const move = (by: number) => {
    const el = row.current!;
    el.scrollBy({ left: by * el.children[0].clientWidth, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };

  return (
    <section aria-labelledby="fits-title" className="pb-[14vw] md:pb-[6vw]">
      <div className="flex items-end justify-between px-[var(--margin)] pb-[5vw] md:pb-[1.8vw]">
        <h2 id="fits-title">
          <span className="sr-only">one kit, many vehicles</span>
          <Line text="one kit" className="h-[5vw] md:h-[max(2.3vw,20px)]" weight={0.8} />
          <Line text="many vehicles" className="mt-[2.6vw] h-[5vw] md:mt-[0.9vw] md:h-[max(2.3vw,20px)]" weight={0.8} />
        </h2>
        <div className="flex gap-[2vw] md:gap-[0.5vw]">
          <Arrow back off={ends.start} onClick={() => move(-1)} />
          <Arrow off={ends.end} onClick={() => move(1)} />
        </div>
      </div>
      <ul ref={row} tabIndex={0} aria-label="vehicles the kit can go on" className="fits-row relative flex snap-x snap-mandatory overflow-x-auto border-y border-black/70">
        {VEHICLES.map(({ name, tag, text, Art }) => (
          <li key={name} className="fits-cell flex w-[82vw] flex-none snap-start flex-col border-r border-black/70 px-[var(--margin)] pt-[5vw] pb-[6vw] last:border-r-0 md:w-[30.4vw] md:px-[1.6vw] md:pt-[1.5vw] md:pb-[1.9vw] md:first:pl-[var(--margin)]">
            <p className="light text-[3.2vw] text-[#5f5f5f] md:text-[max(0.85vw,11px)]">[ {tag} ]</p>
            <h3 className="mt-[3vw] md:mt-[0.9vw]">
              <span className="sr-only">{name}</span>
              <Line text={name} className="h-[4.6vw] md:h-[max(1.4vw,13px)]" weight={0.7} />
            </h3>
            <p className="light mt-[3vw] min-h-[12vw] max-w-[66vw] text-[4vw] leading-[5.4vw] md:mt-[1vw] md:min-h-[2.8em] md:max-w-[24vw] md:text-[clamp(12px,1.1vw,17px)] md:leading-[1.4]">{text}</p>
            <div className="mt-auto pt-[5vw] md:pt-[2vw]">
              <Art />
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
