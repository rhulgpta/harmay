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
    <svg viewBox={`-0.4 -0.4 ${w + 0.8} 6.8`} className={`block w-auto flex-none ${className}`} fill="none" stroke="currentColor" aria-hidden>
      <Word text={text} y={0} size={6} weight={weight} />
    </svg>
  );
}
