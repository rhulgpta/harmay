import { HARMAY_LETTERS, HARMAY_MARK } from "@/components/harmay-logo-paths";

/**
 * outline: thin white line drawings, for the black pages.
 * line:    thin black line drawings, for light pages such as the grey contact page.
 * fill:    solid black shapes, for the white pages.
 * solid:   solid white shapes, an alternative for the black pages.
 */
export type NavVariant = "outline" | "line" | "fill" | "solid";
type IconProps = { variant: NavVariant; className?: string };

const isLine = (variant: NavVariant) => variant === "outline" || variant === "line";

// Colour of the page behind the icon. On light pages it is read from --nav-ground (white unless the page says otherwise).
const ground = (variant: NavVariant) => (variant === "fill" || variant === "line" ? "var(--nav-ground, #fff)" : "#000");

const hairline = { stroke: "currentColor", strokeWidth: 1, vectorEffect: "non-scaling-stroke" as const };

// A body shape. Outlined shapes are filled with the page colour so later shapes cover earlier ones cleanly.
const body = (variant: NavVariant) =>
  isLine(variant) ? { fill: ground(variant), ...hairline } : { fill: "currentColor", stroke: "none" };

// A detail on top of a body: cut out of solid shapes, drawn as a line on outlined ones.
const mark = (variant: NavVariant) =>
  isLine(variant) ? { fill: "none", ...hairline } : { fill: ground(variant), stroke: "none" };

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

/**
 * Products: an industrial robot arm. A bolted base plate, a stepped housing, a slotted column
 * holding a ring joint, one tapered arm link and a two-finger gripper. The arm swings on the
 * ring joint while the nav animation runs.
 */
export function ArmIcon({ variant, className }: IconProps) {
  const b = body(variant);
  const m = mark(variant);
  return (
    <svg viewBox="0 0 49 62" className={className} style={{ overflow: "visible" }} aria-hidden>
      {/* base plate with two bolts */}
      <rect x="11.8" y="58.2" width="2.5" height="2.4" {...b} />
      <rect x="44.4" y="58.2" width="2.5" height="2.4" {...b} />
      <rect x="9.7" y="60.1" width="39.2" height="1.9" rx="0.2" {...b} />
      <rect x="16.3" y="53.5" width="26.1" height="6.9" {...b} />
      {/* stepped housing */}
      <path d="M24.2 39.9 H34.6 L42.4 47.7 V50.3 H39.8 V52.2 H19 V50.3 H16.3 V47.7 Z" {...b} />
      {/* column with a slot for the joint's stem */}
      <path d="M24.2 24.6 H26.7 V30.8 H32 V24.6 H34.6 V37.9 H24.2 Z" {...b} />
      <rect x="27.4" y="23.6" width="3.9" height="6.4" {...b} />
      {/* arm link and gripper, pivoting on the ring joint */}
      <g transform="translate(29.4 19.6)">
        <g className="arm-a">
          <path d="M-1.7 -6.4 H1.7 L3.3 -11.5 V-22.1 A3.3 3.3 0 0 0 -3.3 -22.1 V-11.5 Z" {...b} />
          <circle cy="-22.1" r="1.3" {...m} />
          <g transform="translate(0 -22.1) rotate(45)">
            <rect x="-6.5" y="-1.2" width="2.6" height="2.4" {...b} />
            <path d="M-8.35 -3.8 L-6.5 -2.1 V2.1 L-8.35 3.8 Z" {...b} />
            <rect className="arm-f1" x="-13.6" y="-3.9" width="4.5" height="1.9" rx="0.2" {...b} />
            <rect className="arm-f2" x="-13.6" y="2" width="4.5" height="1.9" rx="0.2" {...b} />
          </g>
        </g>
        <circle r="5.2" {...b} />
        <circle r="3.3" {...m} />
        <circle r="2" {...b} />
      </g>
    </svg>
  );
}

/**
 * Research: a bow compass, after a classic spring-bow design: a grip on a thin stem, a ring around
 * it, a hinge hub between the two legs' tops, a threaded bar across the legs with end caps, rivets
 * and a centre thumb wheel, a small thumb screw on each leg, and short points.
 */
export function CompassIcon({ variant, className }: IconProps) {
  const b = body(variant);
  const m = mark(variant);
  const line = isLine(variant);
  const ring = line ? { fill: "none", ...hairline } : { fill: "none", stroke: "currentColor", strokeWidth: 1.5 };
  return (
    <svg viewBox="0 0 40 62" className={className} aria-hidden>
      {/* ring, stem and grip */}
      <circle cx="20" cy="11.6" r="7.4" {...ring} />
      <rect x="19.25" y="5" width="1.5" height="9" {...b} />
      <rect x="17.5" y="0.5" width="5" height="5.6" rx="1" {...b} />
      {/* legs, with their tops showing either side of the hub, and short points */}
      <path d="M16.58 12.96 L21.42 14.24 L10.42 56.14 L6.47 61.5 L5.58 54.86 Z" {...b} />
      <path d="M23.42 12.96 L18.58 14.24 L29.58 56.14 L33.53 61.5 L34.42 54.86 Z" {...b} />
      {/* threaded bar with end caps, rivets on the legs and the thumb wheel */}
      <rect x="3" y="29.7" width="34" height="1.6" {...b} />
      <rect x="0.8" y="28.9" width="3.4" height="3.2" rx="0.8" {...b} />
      <rect x="35.8" y="28.9" width="3.4" height="3.2" rx="0.8" {...b} />
      <rect x="18.5" y="26.6" width="3" height="7.8" rx="1.2" {...b} />
      <circle cx="14.6" cy="30.5" r="1.1" {...m} />
      <circle cx="25.4" cy="30.5" r="1.1" {...m} />
      {/* thumb screws near the points */}
      <circle cx="6.3" cy="50.4" r="2.3" {...b} />
      <circle cx="33.7" cy="50.4" r="2.3" {...b} />
      {/* hinge hub */}
      <circle cx="20" cy="16.4" r="3.3" {...b} />
    </svg>
  );
}

/**
 * Work: a vernier caliper standing upright, like the compass. The beam and
 * fixed jaws are one piece; the slider carries the moving jaws, a lock screw and a thumb wheel.
 * Scale marks are cut into the beam and the slider.
 */
export function CaliperIcon({ variant, className }: IconProps) {
  const b = body(variant);
  const line = isLine(variant);
  const tick = line
    ? { stroke: "currentColor", strokeWidth: 1, vectorEffect: "non-scaling-stroke" as const }
    : { stroke: ground(variant), strokeWidth: 1.3 };
  const mainScale = [39, 42, 45, 48, 51, 54, 57, 60, 63, 66, 69, 72, 75];
  const vernier = [24.5, 26.5, 28.5, 30.5, 32.5];
  return (
    <svg viewBox="0 0 30 62" className={className} aria-hidden>
      {/* Drawn lying down (80 long, jaws below), then stood up with the jaws at the top facing left. */}
      <g transform="translate(28.7 0) scale(-0.775 0.775) matrix(0 1 1 0 0 0)">
        {/* beam, with the fixed outside jaw below it and the fixed inside jaw above */}
        <path d="M0 0 H2.2 L6 6 H80 V16 H11 V36 H8 L0 27 Z" {...b} />
        {mainScale.map((x, i) => (
          <path key={x} d={`M${x} 16 V${i % 2 ? 13.4 : 11.4}`} fill="none" {...tick} />
        ))}
        {/* slider, carrying the moving jaws, a lock screw and a thumb wheel */}
        <rect x="26" y="1" width="4" height="2" {...b} />
        <path d="M14 3 L17.6 -1 H19.4 V3 H35 V19 H23 V29 L17 36 H14 Z" {...b} />
        {vernier.map((x, i) => (
          <path key={x} d={`M${x} 19 V${i % 2 ? 16.8 : 15.4}`} fill="none" {...tick} />
        ))}
        <circle cx="32" cy="22.2" r="2.8" {...b} />
      </g>
    </svg>
  );
}

/** Company: arrow, note, briefcase and dial in a 2 x 2 block with a narrow gap between the quarters. */
export function CompanyIcon({ variant, className }: IconProps) {
  const b = body(variant);
  const m = mark(variant);
  const line = isLine(variant);
  const g = ground(variant);
  // Ten finger holes, leaving the lower right free for the finger stop. Same dial as the contact page.
  const holes = Array.from({ length: 10 }, (_, i) => {
    const a = ((-15 - i * 30) * Math.PI) / 180;
    return [47.1 + Math.cos(a) * 10.7, 47.1 + Math.sin(a) * 10.7];
  });
  return (
    <svg viewBox="0 0 62 62" className={className} aria-hidden>
      {/* arrow running into a corner */}
      <path d="M3.4 0.6 L25.75 22.95 V0 H29.75 V29.75 H0 V25.75 H22.95 L0.6 3.4 Z" {...b} />

      {/* note with a turned-up corner */}
      <path d="M33 0 H61.25 Q62 0 62 0.75 V16.4 L48.3 29.75 H33 Q32.25 29.75 32.25 29 V0.75 Q32.25 0 33 0 Z" {...b} />
      {/* the turned-up corner: cut out of the solid note, solid on the outlined one */}
      <path d="M49.2 27.4 V19.6 Q49.2 17.4 51.4 17.4 H59.5 Z" fill={line ? "currentColor" : g} />

      {/* briefcase: handle, upper half, lower half, with a clasp notched into the seam */}
      <path d="M8.8 38.5 A6.1 6.1 0 0 1 21 38.5 H18.4 A3.5 3.5 0 0 0 11.4 38.5 Z" {...b} />
      <path d="M0 39.4 H29.75 V47.6 H16.6 V45.6 H13.15 V47.6 H0 Z" {...b} />
      <path d="M0 48.6 H13.15 V50.6 H16.6 V48.6 H29.75 V62 H0 Z" {...b} />

      {/* rotary dial */}
      <circle cx="47.1" cy="47.1" r="14.9" {...b} />
      {holes.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="2.55" {...m} />
      ))}
      <circle cx="47.1" cy="47.1" r="2.55" {...m} />
      {/* finger stop: a notch cut into the rim. On outlined dials the notch's edge is drawn as a line. */}
      <g transform="translate(47.1 47.1) scale(0.3104) translate(-50 -50)">
        <path
          d="M71.8 68.6 C75 74 80 77 85 76.3 C87 76 88.5 75 90.5 76.5 L99 83 L88 94 L83.9 83.6 C76.5 82 71.5 77 69.3 71 C68.6 68.8 70.8 67.4 71.8 68.6 Z"
          fill={g}
        />
        {line && (
          <path
            d="M90.5 76.5 C88.5 75 87 76 85 76.3 C80 77 75 74 71.8 68.6 C70.8 67.4 68.6 68.8 69.3 71 C71.5 77 76.5 82 83.9 83.6"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
            {...hairline}
          />
        )}
      </g>
    </svg>
  );
}

/** Console: a joystick, for the contact tile in the nav bar. Outlined on outlined navs, solid otherwise. */
export function ConsoleIcon({ variant, className, style }: IconProps & { style?: React.CSSProperties }) {
  const b = isLine(variant) ? { fill: "none", ...hairline } : { fill: "currentColor", stroke: "none" };
  return (
    <svg viewBox="0 0 26 40" className={className} style={{ overflow: "visible", ...style }} aria-hidden>
      <rect x="11.3" y="12" width="3.4" height="12.5" {...b} />
      <circle cx="13" cy="6" r="6" {...b} />
      <path d="M5.5 32 L8.8 24.5 H17.2 L20.5 32 Z" {...b} />
      <rect x="0" y="33.5" width="26" height="6.5" rx="0.8" {...b} />
    </svg>
  );
}

/** A large rotary dial for the contact page: ten finger holes, a centre hole and a finger stop. */
export function DialMark({ className }: { className?: string }) {
  const holes = Array.from({ length: 10 }, (_, i) => {
    const a = ((-15 - i * 30) * Math.PI) / 180;
    return [50 + Math.cos(a) * 34.5, 50 + Math.sin(a) * 34.5];
  });
  return (
    <svg viewBox="0 0 100 100" className={className} role="img" aria-label="telephone dial">
      <mask id="dial-holes">
        <rect width="100" height="100" fill="#fff" />
        {holes.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="8.2" fill="#000" />
        ))}
        <circle cx="50" cy="50" r="8.2" fill="#000" />
        <path d="M71.8 68.6 C75 74 80 77 85 76.3 C87 76 88.5 75 90.5 76.5 L98 82 L87 92 L83.9 83.6 C76.5 82 71.5 77 69.3 71 C68.6 68.8 70.8 67.4 71.8 68.6 Z" fill="#000" />
      </mask>
      <circle cx="50" cy="50" r="48" fill="currentColor" mask="url(#dial-holes)" />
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
