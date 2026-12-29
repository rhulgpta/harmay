import type { DrawingName } from "@/lib/nav";

/**
 * Thin line drawings for the nav panel. White is the machine or the ground;
 * the accent colour is what Harmay adds. Shapes marked `ln` draw themselves in
 * when the panel opens (see globals.css); dashed ones (`fd`) fade in.
 */
const ln = { className: "ln", pathLength: 1 };
const accent = { className: "ln", pathLength: 1, stroke: "var(--te-orange)" };
const dashed = { className: "fd", stroke: "var(--te-orange)" };
const solid = { fill: "#000" };

function Wheel({ x, y, r }: { x: number; y: number; r: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r={r} {...ln} {...solid} />
      <circle cx={x} cy={y} r={r * 0.6} {...ln} />
      {/* The rim turns while the pointer is over the drawing. */}
      <g className="wheel" style={{ transformOrigin: `${x}px ${y}px` }}>
        <circle cx={x} cy={y} r={r * 0.17} {...ln} />
        {[0, 72, 144, 216, 288].map((a) => (
          <path key={a} d={`M${x} ${y - r * 0.27} V${y - r * 0.5}`} transform={`rotate(${a} ${x} ${y})`} {...ln} />
        ))}
      </g>
    </g>
  );
}

// Side view drawn over "Suzuki Gypsy" by Nieve5677 (CC BY 4.0); credited on the privacy page.
function Kit() {
  return (
    <>
      <path d="M0 701 H1480" {...ln} opacity={0.4} />
      {/* body, from the grille over the roof to the tail */}
      <path d="M48 470 L64 384 L78 378 L90 350 L305 313 L425 320 L527 125 L545 98 L815 32 Q1040 24 1270 28 Q1293 30 1302 60 L1370 310 L1376 480" {...ln} />
      <path d="M18 487 L108 484 L92 554 L20 540 Z" {...ln} />
      <path d="M1205 480 H1397 V526 H1216" {...ln} />
      <path d="M78 484 C100 372 318 360 372 486 Q384 520 398 545 H922 C930 360 1168 358 1226 480" {...ln} />
      <path d="M78 378 L430 370 L1371 352" {...ln} />
      <path d="M390 483 L928 480" {...ln} />
      <path d="M428 320 V543 M527 137 L787 135 L783 480 L768 543" {...ln} />
      <path d="M818 32 L848 360" {...ln} />
      {/* windows */}
      <path d="M460 303 L540 158 Q545 150 556 150 L758 147 Q768 147 768 157 L756 302 Z" {...ln} />
      <path d="M895 112 L1240 107 L1277 268 Q1280 291 1260 292 H946 Q929 291 924 274 Z" {...ln} />
      <rect x={692} y={388} width={62} height={24} rx={5} {...ln} />
      <rect x={85} y={394} width={42} height={18} rx={3} {...ln} />
      <rect x={1376} y={212} width={90} height={266} rx={18} {...ln} />
      <Wheel x={227} y={579} r={122} />
      <Wheel x={1078} y={579} r={122} />
      {/* the kit: roof sensors, drive-by-wire and compute */}
      <path d="M850 30 V-8 H990 V26 M880 -8 V-38 H960 V-8" {...accent} />
      <rect x={470} y={398} width={110} height={62} {...accent} />
      <rect x={800} y={398} width={110} height={62} {...accent} />
      <path d="M580 429 H800 M870 398 V26" {...dashed} strokeDasharray="14 12" />
    </>
  );
}

function Ugv() {
  return (
    <>
      <path d="M0 701 H1480" {...ln} opacity={0.4} />
      <path d="M150 420 L250 345 H1240 L1330 420 V490 L1260 530 H220 L150 490 Z" {...ln} />
      <path d="M150 420 H1330" {...ln} />
      <path d="M250 345 V420 M1240 345 V420" {...ln} />
      <Wheel x={300} y={571} r={130} />
      <Wheel x={740} y={571} r={130} />
      <Wheel x={1180} y={571} r={130} />
      {/* sensor mast */}
      <path d="M340 345 V205 M295 205 H385 V140 H295 Z" {...ln} />
      <circle cx={340} cy={172} r={17} {...ln} />
      {/* the swappable payload bay */}
      <path d="M500 345 V160 H1180 V345" {...dashed} strokeDasharray="14 12" />
      <path d="M560 330 V215 H810 V330 Z M870 330 V215 H1120 V330 Z" {...accent} />
    </>
  );
}

function Control() {
  return (
    <>
      <path d="M104 18 H376 Q386 18 386 28 V176 H94 V28 Q94 18 104 18 Z" {...ln} />
      <path d="M94 176 L62 214 Q60 222 70 222 H410 Q420 222 418 214 L386 176" {...ln} />
      <path d="M200 206 H280" {...ln} />
      <path d="M110 128 C150 92 176 150 214 116 S300 60 370 92 M110 154 C160 126 196 170 240 142 S320 96 370 122" {...ln} opacity={0.4} />
      <path d="M136 142 L188 84 L262 112 L334 52" {...accent} />
      {[[136, 142], [188, 84], [262, 112], [334, 52]].map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r={6} {...accent} {...solid} />
      ))}
    </>
  );
}

function Fusion() {
  return (
    <>
      {[176, 120].map((y) => (
        <path key={y} d={`M100 ${y} L240 ${y - 48} L380 ${y} L240 ${y + 48} Z`} {...ln} {...solid} />
      ))}
      <path d="M100 64 L240 16 L380 64 L240 112 Z" {...accent} {...solid} />
      <path d="M170 40 L310 88 M310 40 L170 88" {...accent} />
      <path d="M100 64 V176 M380 64 V176 M240 112 V224" {...dashed} strokeDasharray="4 4" />
    </>
  );
}

function Integrations() {
  const ends = [[84, 52], [84, 188], [396, 52], [396, 188]];
  return (
    <>
      {ends.map(([x, y]) => (
        <path key={`${x}-${y}`} d={`M240 120 L${x < 240 ? x + 60 : x - 60} ${y} H${x}`} {...ln} />
      ))}
      <rect x={206} y={86} width={68} height={68} {...accent} {...solid} />
      <rect x={224} y={104} width={32} height={32} {...accent} />
      {/* air, land, sea and people */}
      <path d="M52 52 L84 34 L116 52 L84 70 Z" {...ln} {...solid} />
      <rect x={56} y={170} width={56} height={36} rx={4} {...ln} {...solid} />
      <path d="M362 42 H430 L416 66 H376 Z" {...ln} {...solid} />
      <circle cx={396} cy={188} r={20} {...ln} {...solid} />
    </>
  );
}

function Logistics() {
  return (
    <>
      <path d="M36 214 H140 V146 L88 116 L36 146 Z M66 214 V170 H110 V214" {...ln} />
      <path d="M346 74 H400 V30 H346 Z M400 74 H454 V30 H400 Z M373 30 V-4 H427 V30" {...ln} />
      <path d="M140 196 C250 196 170 96 270 96 S330 74 346 60" {...dashed} strokeDasharray="7 6" />
      <rect x={196} y={122} width={40} height={24} rx={3} {...accent} {...solid} />
      <path d="M330 180 L372 130 L414 180 M392 154 L418 124 L456 180" {...ln} opacity={0.4} />
    </>
  );
}

function Patrol() {
  return (
    <>
      <path d="M150 66 L318 52 L352 142 L284 186 L136 168 Z" {...ln} />
      <path d="M196 96 H254 V136 H196 Z M274 92 H308 V124 H274 Z" {...ln} opacity={0.4} />
      <path d="M126 40 L336 22 L386 152 L294 216 L106 192 Z" {...dashed} strokeDasharray="7 6" />
      {[[126, 40], [336, 22], [386, 152], [294, 216], [106, 192]].map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r={6} {...accent} {...solid} />
      ))}
    </>
  );
}

function Clearance() {
  return (
    <>
      <path d="M60 224 L212 26 M420 224 L268 26 M20 26 H460" {...ln} />
      <path d="M158 224 L228 76 H252 L322 224" {...accent} />
      <path d="M240 224 V190 M240 170 V146 M240 130 V112" {...ln} />
      <rect x={222} y={52} width={36} height={24} rx={3} {...accent} {...solid} />
      {[[128, 180], [364, 196], [180, 104], [312, 118]].map(([x, y]) => (
        <path key={x} d={`M${x - 8} ${y - 8} L${x + 8} ${y + 8} M${x + 8} ${y - 8} L${x - 8} ${y + 8}`} {...ln} />
      ))}
    </>
  );
}

// `w` is the stroke in each drawing's own units, so every drawing shows the same hairline.
const drawings: Record<DrawingName, { box: string; w: number; Art: () => React.JSX.Element }> = {
  kit: { box: "0 -44 1480 750", w: 3.8, Art: Kit },
  ugv: { box: "0 -44 1480 750", w: 3.8, Art: Ugv },
  control: { box: "60 -8 480 243", w: 1.7, Art: Control },
  fusion: { box: "99 -8 480 243", w: 1.7, Art: Fusion },
  integrations: { box: "51 -8 480 243", w: 1.7, Art: Integrations },
  logistics: { box: "35 -8 480 243", w: 1.7, Art: Logistics },
  patrol: { box: "99 -8 480 243", w: 1.7, Art: Patrol },
  clearance: { box: "19 -8 480 243", w: 1.7, Art: Clearance },
};

export function NavDrawing({ name, className }: { name: DrawingName; className?: string }) {
  const { box, w, Art } = drawings[name];
  return (
    <svg viewBox={box} preserveAspectRatio="xMinYMax meet" className={className} fill="none" stroke="currentColor" strokeWidth={w} strokeLinejoin="round" aria-hidden>
      <Art />
    </svg>
  );
}
