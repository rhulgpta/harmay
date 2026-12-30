import Image from "next/image";

/** Turn on once every organisation below is confirmed as backing Harmay itself, and has agreed to its logo being shown. */
const SHOWN: boolean = false;

// Black versions of each logo. Heights are set one by one, so that wide and tall logos look the same size in the row.
const BACKERS = [
  { name: "iDEX, Innovations for Defence Excellence", src: "/marks/idex.png", w: 869, h: 176, high: "h-[5.4vw] md:h-[2.3vw]" },
  { name: "SIDBI, Small Industries Development Bank of India", src: "/marks/sidbi.png", w: 1067, h: 391, high: "h-[7.6vw] md:h-[3.3vw]" },
  { name: "BRO, Border Roads Organisation", src: "/marks/bro.png", w: 500, h: 389, high: "h-[8.8vw] md:h-[3.7vw]" },
];

/** One slim row, between the hero and the amber strip. */
export function BackedBy() {
  if (!SHOWN) return null;
  return (
    <section aria-labelledby="backed-by" className="te-page flex flex-col gap-[5vw] py-[7vw] md:h-[max(7.6vw,76px)] md:flex-row md:items-center md:gap-[7vw] md:py-0">
      <h2 id="backed-by" className="light flex-none text-[4.4vw] leading-none md:text-[clamp(14px,1.5vw,26px)]">
        backed by
      </h2>
      <ul className="flex flex-1 items-center justify-between md:justify-around">
        {BACKERS.map((b) => (
          <li key={b.src}>
            <Image src={b.src} alt={b.name} width={b.w} height={b.h} className={`w-auto ${b.high}`} />
          </li>
        ))}
      </ul>
    </section>
  );
}
