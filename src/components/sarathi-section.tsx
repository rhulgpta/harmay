"use client";

import { useState } from "react";
import { KitViewer } from "@/components/kit-viewer";
import { PARTS } from "@/lib/kit";
import { setDisplay } from "@/lib/lettering";

// "सारथी", sarathi: the charioteer. Outlines from Noto Sans Devanagari (SIL Open Font License), 1000 units to the em.
const DEVANAGARI = "M281 20Q201 -60 146 -127Q91 -194 65 -240Q50 -267 43 -289Q36 -311 36 -331Q36 -360 54 -378Q71 -396 103 -396Q137 -396 164 -374Q192 -352 219 -320L150 -329Q190 -348 205 -380Q220 -411 220 -450Q220 -482 212 -508Q205 -535 193 -551L252 -526H0V-622H438V-526H287L314 -550Q325 -526 332 -498Q338 -471 338 -437Q338 -397 325 -365Q312 -333 290 -309L280 -297Q261 -277 236 -262Q212 -246 178 -233V-248Q202 -217 232 -185Q262 -153 296 -120Q331 -87 368 -53ZM419 -228Q377 -228 330 -238Q283 -248 238 -273L272 -353Q313 -338 346 -332Q379 -325 419 -325Q459 -325 496 -332Q533 -339 571 -356V-254Q538 -241 500 -234Q462 -228 419 -228ZM516 0V-526H410V-622H729V-526H633V0ZM914 -526V0H797V-526H715V-622H1010V-526ZM1317 -526 1340 -549Q1350 -525 1356 -499Q1362 -473 1362 -438Q1362 -386 1340 -346Q1318 -307 1278 -278Q1238 -250 1184 -230L1183 -250Q1213 -219 1246 -186Q1280 -154 1318 -122Q1355 -90 1394 -58L1312 18Q1232 -51 1174 -111Q1115 -171 1078 -224Q1054 -257 1043 -283Q1032 -309 1032 -333Q1032 -361 1050 -378Q1068 -396 1099 -396Q1131 -396 1159 -376Q1187 -356 1217 -320L1153 -335Q1201 -354 1223 -383Q1245 -412 1245 -454Q1245 -483 1238 -510Q1231 -536 1218 -550L1267 -526H996V-622H1440V-526ZM1910 -208 1936 -166Q1902 -138 1856 -122Q1811 -106 1753 -106Q1686 -106 1632 -128Q1579 -151 1540 -198Q1502 -246 1482 -319Q1562 -332 1609 -354Q1656 -375 1676 -406Q1696 -436 1696 -473Q1696 -507 1680 -526Q1665 -546 1636 -546Q1612 -546 1599 -534Q1586 -522 1586 -500Q1586 -481 1600 -467Q1613 -453 1638 -444L1580 -376Q1526 -396 1502 -429Q1478 -462 1478 -502Q1478 -562 1519 -597Q1560 -632 1633 -632Q1718 -632 1762 -586Q1807 -539 1807 -464Q1807 -387 1758 -334Q1709 -281 1602 -256L1616 -305Q1636 -251 1669 -226Q1702 -202 1753 -202Q1791 -202 1825 -215Q1859 -228 1886 -252Q1914 -277 1931 -310L1910 -233V-526H1844V-622H2123V-526H2027V0H1910ZM1898 -615Q1882 -647 1874 -679Q1866 -711 1866 -740Q1866 -810 1911 -853Q1956 -896 2037 -896Q2116 -896 2166 -862Q2217 -827 2248 -764Q2280 -701 2299 -615H2191Q2171 -707 2138 -754Q2106 -800 2057 -800Q2019 -800 2001 -778Q1983 -757 1983 -720Q1983 -694 1992 -668Q2000 -641 2013 -615ZM2308 -526V0H2191V-526H2109V-622H2404V-526Z";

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

/** The product's name plate: hollow name, what it is, and the name in Hindi, stacked between rules like the print on a machine. */
function NamePlate() {
  const W = 400, edge = 3.2;
  const name = setDisplay("sarathi", 1.9).width, kind = setDisplay("autonomy").width;
  // Letters are strokes, so half a stroke hangs over each side; the scale takes that in.
  const s1 = (W * 6) / (name + 1.44), s2 = (W * 6) / (kind + 0.8);
  const y1 = edge + (0.65 * s1) / 6, r1 = y1 + s1 + (0.65 * s1) / 6 + 15;
  const pad = 13, y2 = r1 + pad + (0.4 * s2) / 6, r2 = y2 + s2 + (0.4 * s2) / 6 + pad;
  const y3 = r2 + pad + (0.4 * s2) / 6, r3 = y3 + s2 + (0.4 * s2) / 6 + pad;
  const s3 = 47, r4 = r3 + 78;
  const box = (0.4 * s2) / 6, disc = s2 / 2 + box;
  const kit = (setDisplay("kit").width * s2) / 6 + box * 2 + 16;
  return (
    <svg viewBox={`0 0 ${W} ${r4 + 1}`} className="block h-auto w-full" fill="none" stroke="currentColor" strokeLinejoin="miter" aria-hidden>
      <mask id="plate-hollow" maskUnits="userSpaceOnUse" x="0" y="0" width={W} height={r1}>
        <g stroke="#fff"><Word text="sarathi" x={(0.72 * s1) / 6} y={y1} size={s1} weight={1.3} gap={1.9} square /></g>
        <g stroke="#000"><Word text="sarathi" x={(0.72 * s1) / 6} y={y1} size={s1} weight={1.08} gap={1.9} square /></g>
      </mask>
      <rect width={W} height={r1} fill="currentColor" stroke="none" mask="url(#plate-hollow)" />
      {[r1, r2, r3, r4].map((y) => (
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
      <path d={DEVANAGARI} transform={`translate(0 ${r3 + 65}) scale(${s3 / 700})`} fill="currentColor" stroke="none" />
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

/** The autonomy kit: its name plate and parts list on the left, the vehicle it is fitted to on the right. */
export function SarathiSection() {
  const [hover, setHover] = useState<number | null>(null);
  const [picked, setPicked] = useState<number | null>(null);
  const active = hover ?? picked;

  return (
    <section
      id="sarathi"
      aria-labelledby="sarathi-title"
      className="relative flex flex-col px-[var(--margin)] pt-[14vw] pb-[16vw] md:grid md:grid-cols-[29vw_1fr] md:items-center md:gap-x-[2vw] md:py-[6vw] md:pr-0"
    >
      <h2 id="sarathi-title" className="sr-only">
        sarathi autonomy kit, drives itself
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
      <div className="order-2 -mx-[var(--margin)] h-[74vw] md:mx-0 md:h-[max(43vw,300px)]">
        <KitViewer active={active} picked={picked} onHover={setHover} onPick={setPicked} />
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
