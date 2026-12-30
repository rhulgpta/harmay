import { setDisplay } from "@/lib/lettering";

/** A word in the display letters, `size` high, with its cap top at y. Square ends close the outline of a hollow word. */
export function Word({ text, x = 0, y, size, weight, gap, square }: { text: string; x?: number; y: number; size: number; weight: number; gap?: number; square?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size / 6})`} strokeWidth={weight} strokeLinecap={square ? "square" : "butt"}>
      {setDisplay(text, gap).letters.map((l, i) => (
        <path key={i} d={square ? l.d.replaceAll("6.4", "6").replaceAll("-0.4", "0").replaceAll("-0.3", "0").replaceAll("5.1", "4.8") : l.d} transform={`translate(${l.x} 0)`} />
      ))}
    </g>
  );
}

/** One line in the display letters. Its height comes from className. Always give the same words to screen readers beside it. */
export function Line({ text, className = "h-[3.7vw] md:h-[max(1.25vw,12px)]", weight = 0.62 }: { text: string; className?: string; weight?: number }) {
  const w = setDisplay(text).width;
  return (
    <svg viewBox={`-0.4 -0.4 ${w + 0.8} 6.8`} className={`block w-auto flex-none overflow-visible ${className}`} fill="none" stroke="currentColor" aria-hidden>
      <Word text={text} y={0} size={6} weight={weight} />
    </svg>
  );
}

// Which bars of a seven-segment digit are lit: top, top right, bottom right, bottom, bottom left, top left, middle.
const LIT = ["1111110", "0110000", "1101101", "1111001", "0110011", "1011011", "1011111", "1110000", "1111111", "1111011"];
const BARS = ["M1.5 1 H6.5", "M7 1.5 V6.5", "M7 7.5 V12.5", "M1.5 13 H6.5", "M1 7.5 V12.5", "M1 1.5 V6.5", "M1.5 7 H6.5"];

/** A two-digit number on a small lit display. */
export function Digits({ n }: { n: number }) {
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
