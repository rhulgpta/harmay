import { useId } from "react";
import { HARMAY_LETTERS, HARMAY_MARK } from "@/components/harmay-logo-paths";

/** Harmay logo in a horizontal lockup: mark, then wordmark. Always solid. */
export function HarmayLogo({ className }: { className?: string }) {
  return (
    <svg viewBox="30 164 320 50" className={className} role="img" aria-label="Harmay" fill="currentColor">
      <path d={HARMAY_MARK} />
      {HARMAY_LETTERS.map((l, i) => (
        <path key={i} d={l.d} transform={`translate(${l.dx} 0)`} />
      ))}
    </svg>
  );
}

/** A large rotary dial for the contact page: ten finger holes, a centre hole and a finger stop. */
export function DialMark({ className }: { className?: string }) {
  // Each dial needs its own mask name, because a page can hold several.
  const mask = useId();
  const holes = Array.from({ length: 10 }, (_, i) => {
    const a = ((-15 - i * 30) * Math.PI) / 180;
    return [50 + Math.cos(a) * 34.5, 50 + Math.sin(a) * 34.5];
  });
  return (
    <svg viewBox="0 0 100 100" className={className} role="img" aria-label="telephone dial">
      <mask id={mask}>
        <rect width="100" height="100" fill="#fff" />
        {holes.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="8.2" fill="#000" />
        ))}
        <circle cx="50" cy="50" r="8.2" fill="#000" />
        <path d="M71.8 68.6 C75 74 80 77 85 76.3 C87 76 88.5 75 90.5 76.5 L98 82 L87 92 L83.9 83.6 C76.5 82 71.5 77 69.3 71 C68.6 68.8 70.8 67.4 71.8 68.6 Z" fill="#000" />
      </mask>
      <circle cx="50" cy="50" r="48" fill="currentColor" mask={`url(#${mask})`} />
    </svg>
  );
}

/** A briefcase for the work-with-us section: a handle, a body, a seam and a clasp. */
export function BriefcaseMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 86" className={className} role="img" aria-label="briefcase" fill="currentColor">
      <path d="M29.5 20.5 A20.5 20.5 0 0 1 70.5 20.5 H61.7 A11.7 11.7 0 0 0 38.3 20.5 Z" />
      <path d="M0 22.5 H100 V49 H55.4 V42.5 H44.6 V49 H0 Z" />
      <path d="M0 51.4 H44.6 V58 H55.4 V51.4 H100 V86 H0 Z" />
    </svg>
  );
}

/** A sheet with a folded corner and a question mark, for the page-not-found screen. */
export function MissingPageMark({ className, ground }: { className?: string; ground: string }) {
  return (
    <svg viewBox="0 0 70 100" className={className} role="img" aria-label="missing page">
      <path d="M0 0 H36 V36 H70 V100 H0 Z" fill="currentColor" />
      <path d="M38.5 0.5 L69.5 33.5 H38.5 Z" fill="currentColor" />
      <g fill="none" stroke={ground} strokeWidth="2.2">
        <path d="M20 36 A16 16 0 0 1 36 20" />
        <path d="M50 36 C50 47 35 52 35 66" />
        <path d="M35 76 V81.5" />
      </g>
    </svg>
  );
}
