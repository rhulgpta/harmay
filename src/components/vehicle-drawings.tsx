import type { ReactNode } from "react";

/**
 * Side views of the kinds of vehicle the kit can be fitted to, in one line weight. Sizes are in cm, the ground is y = 0 and up is
 * negative. They show types, not makes. The amber boxes, class "fit", mark where the kit would go.
 */

const round = (n: number) => Math.round(n * 100) / 100;
const spokes = (n: number, a: number, b: number, off = 0) =>
  Array.from({ length: n }, (_, k) => {
    const t = ((k + off) / n) * 2 * Math.PI, c = Math.cos(t), s = Math.sin(t);
    return `M${round(c * a)} ${round(s * a)} L${round(c * b)} ${round(s * b)}`;
  }).join(" ");

/** A road tyre on a bolted steel wheel. */
function Wheel({ x, r = 36, y = -r, bolts = 5 }: { x: number; r?: number; y?: number; bolts?: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r} fill="var(--ground)" />
      <circle r={r * 0.93} strokeOpacity=".55" />
      <path d={spokes(40, r * 0.86, r)} strokeOpacity=".7" />
      <circle r={r * 0.8} strokeOpacity=".55" />
      <circle r={r * 0.6} />
      <circle r={r * 0.54} strokeOpacity=".55" />
      <circle r={r * 0.22} />
      <circle r={r * 0.1} />
      {Array.from({ length: bolts }, (_, k) => (
        <circle key={k} r={r * 0.035} cx={round(Math.cos((k / bolts) * 6.283) * r * 0.31)} cy={round(Math.sin((k / bolts) * 6.283) * r * 0.31)} />
      ))}
      <path d={spokes(bolts, r * 0.42, r * 0.5, 0.5)} strokeWidth="3.2" strokeOpacity=".55" vectorEffect="none" />
    </g>
  );
}

/** A tank or carrier wheel. */
function RoadWheel({ x, y, r }: { x: number; y: number; r: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r} fill="var(--ground)" />
      <circle r={r * 0.84} />
      <circle r={r * 0.34} />
      <circle r={r * 0.16} />
      <path d={spokes(10, r * 0.44, r * 0.72)} strokeOpacity=".55" />
      <path d={spokes(8, r * 0.24, r * 0.27)} />
    </g>
  );
}

/** A track: two outlines with its links between them. */
function Track({ d, inner }: { d: string; inner: string }) {
  return (
    <>
      <path d={d} fill="var(--ground)" />
      <path d={d} strokeWidth="9" strokeDasharray="1.2 11" strokeOpacity=".8" vectorEffect="none" transform="translate(0 0)" />
      <path d={inner} />
    </>
  );
}

function Sprocket({ x, y, r, teeth = 12 }: { x: number; y: number; r: number; teeth?: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r} fill="var(--ground)" />
      <path d={spokes(teeth, r, r * 1.16)} />
      <circle r={r * 0.62} />
      <circle r={r * 0.22} />
      <path d={spokes(teeth, r * 0.72, r * 0.86, 0.5)} strokeOpacity=".6" />
    </g>
  );
}

function Drawing({ width, height, children }: { width: number; height: number; children: ReactNode }) {
  return (
    <svg viewBox={`-6 ${-height} ${width + 12} ${height + 3}`} className="drawing block h-auto w-full" fill="none" stroke="currentColor" strokeWidth="1" strokeLinejoin="round" strokeLinecap="round" aria-hidden>
      {children}
      <path d={`M-6 0.8 H${width + 6}`} strokeOpacity=".35" />
    </svg>
  );
}

const Fit = ({ x, y, w, h }: { x: number; y: number; w: number; h: number }) => <rect className="fit" x={x} y={y} width={w} height={h} />;

export function Light4x4() {
  return (
    <Drawing width={400} height={236}>
      <Wheel x={82} />
      <Wheel x={300} />
      {/* spare wheel, seen edge on */}
      <rect x="378" y="-128" width="18" height="66" rx="7" />
      <path d="M382 -126 V-64 M387 -128 V-62 M392 -126 V-64" strokeOpacity=".5" />
      {/* body */}
      <path d="M12 -52 V-86 Q12 -92 19 -93 L112 -103 L146 -106 L172 -168 Q174 -173 180 -173 L356 -178 Q368 -178 370 -167 L376 -104 V-54 H343 L338 -60 Q330 -84 300 -84 Q270 -84 262 -60 L256 -44 H126 L120 -60 Q112 -84 82 -84 Q52 -84 44 -60 L41 -52 Z" />
      <path d="M44 -60 Q52 -90 82 -90 Q112 -90 122 -60 M262 -60 Q270 -90 300 -90 Q330 -90 340 -60" />
      <path d="M4 -56 H42 V-42 H8 Q4 -42 4 -46 Z M342 -56 H384 V-42 H342 Z" />
      <path d="M12 -82 H46 M118 -82 H262 M338 -82 H376 M146 -106 H376 M22 -93 V-60" strokeOpacity=".6" />
      {/* door and glass */}
      <path d="M150 -106 V-50 H232 V-170 L181 -168 L156 -108" />
      <path d="M163 -110 L185 -162 L225 -163 V-110 Z" />
      <path d="M244 -166 L352 -170 Q358 -170 359 -165 L363 -112 H244 Z" />
      <path d="M250 -160 L351 -164 L356 -118 H250 Z M298 -162 V-118" strokeOpacity=".6" />
      <path d="M214 -98 H226 V-93 H214 Z M140 -101 H128 M140 -97 H128 M140 -93 H128 M146 -96 H154 V-90 H146 M146 -66 H154 V-60 H146" />
      <path d="M128 -44 H256 M132 -38 H252 M126 -44 L132 -38 M256 -44 L252 -38" />
      <path d="M12 -78 H5 V-66 H12 M376 -92 H380 V-76 H376 M24 -84 H34 V-79 H24 Z" />
      <path d="M172 -168 L166 -172 M178 -173 L358 -181 L370 -167" strokeOpacity=".6" />
      <path d="M118 -34 H264 M82 -36 H118 M264 -36 H300" strokeOpacity=".5" />
      <path d="M350 -181 V-190 M350 -190 L352 -232" />
      <Fit x={170} y={-194} w={46} h={18} />
      <Fit x={150} y={-134} w={17} h={36} />
      <Fit x={322} y={-196} w={34} h={14} />
      <Fit x={268} y={-130} w={56} h={28} />
      <Fit x={168} y={-92} w={40} h={34} />
    </Drawing>
  );
}

export function Truck6x6() {
  const bed = Array.from({ length: 6 }, (_, k) => 292 + k * 71);
  return (
    <Drawing width={760} height={348}>
      <path d="M40 -92 H730 V-78 H40 Z" />
      <path d="M200 -85 H720" strokeOpacity=".4" />
      <Wheel x={122} r={58} bolts={10} />
      <Wheel x={500} r={58} bolts={10} />
      <Wheel x={636} r={58} bolts={10} />
      {/* cab */}
      <path d="M24 -84 V-168 L30 -178 L58 -274 Q60 -282 69 -282 H206 Q214 -282 214 -274 V-96 H192 L186 -112 Q172 -128 122 -128 Q74 -128 60 -112 L52 -84 Z" />
      <path d="M44 -176 L68 -262 H132 V-168 H46 Z M142 -262 H204 V-206 H142 Z" />
      <path d="M52 -178 L73 -254 H124 V-178 Z" strokeOpacity=".55" />
      <path d="M38 -168 H136 V-128 M136 -274 V-128 M116 -158 H130 V-152 H116 Z M24 -140 H44 M24 -128 H52 M24 -116 H50" />
      <path d="M12 -106 H52 V-66 H20 Q12 -66 12 -74 Z M20 -98 H40 V-84 H20 Z M60 -84 L52 -66" />
      <path d="M54 -188 H34 V-236 H48 M34 -230 H28 V-196 H34" />
      <path d="M150 -120 V-60 H196 V-96 M156 -78 H190 M156 -66 H190" />
      {/* behind the cab: spare wheel, air intake, tanks */}
      <path d="M222 -96 V-262 H234 V-300 H248 V-262 H258 V-96" />
      <path d="M222 -240 H258 M222 -220 H258 M222 -200 H258 M222 -180 H258 M222 -160 H258 M222 -140 H258 M234 -292 H248" strokeOpacity=".55" />
      <path d="M210 -76 H306 V-32 H210 Z M218 -68 H298 V-40 H218 Z M322 -76 H408 V-36 H322 Z" />
      <path d="M242 -76 V-32 M274 -76 V-32 M344 -76 V-36 M366 -76 V-36 M388 -76 V-36" strokeOpacity=".5" />
      {/* load bed and cover */}
      <path d="M272 -100 H746 V-170 H272 Z M272 -108 H746 M272 -162 H746" />
      <path d="M276 -170 V-300 Q276 -316 292 -316 H726 Q742 -316 742 -300 V-170" />
      <path d={bed.map((x) => `M${x} -170 V-314`).join(" ")} strokeOpacity=".55" />
      <path d={bed.map((x) => `M${x} -108 V-162 M${x + 32} -170 V-156 H${x + 40} V-170`).join(" ")} />
      <path d="M276 -188 Q312 -180 326 -188 T397 -188 T468 -188 T539 -188 T610 -188 T681 -188 T742 -188" strokeOpacity=".5" />
      <path d="M430 -98 Q436 -128 500 -128 H636 Q700 -128 706 -98 M568 -92 V-58 M536 -58 H600 M556 -70 H580 V-46 H556 Z M722 -78 V-44 H738 V-78" />
      <path d="M180 -58 H440" strokeOpacity=".4" />
      <path d="M208 -282 V-344" />
      <Fit x={62} y={-304} w={66} h={20} />
      <Fit x={24} y={-242} w={24} h={52} />
      <Fit x={168} y={-298} w={34} h={14} />
      <Fit x={146} y={-198} w={60} h={34} />
      <Fit x={62} y={-166} w={56} h={34} />
    </Drawing>
  );
}

export function TrackedCarrier() {
  return (
    <Drawing width={670} height={282}>
      <Track
        d="M96 -4 H560 Q584 -4 600 -22 L640 -66 Q652 -84 640 -98 Q632 -106 618 -106 H60 Q36 -106 28 -88 Q22 -72 36 -56 L72 -18 Q82 -4 96 -4 Z"
        inner="M98 -14 H558 Q576 -14 592 -30 L628 -70 Q640 -90 618 -96 H62 Q44 -96 38 -84 Q34 -72 44 -62 L80 -24 Q88 -14 98 -14 Z"
      />
      <Sprocket x={62} y={-74} r={21} />
      <Sprocket x={612} y={-74} r={18} teeth={10} />
      {[128, 212, 296, 380, 464, 548].map((x) => (
        <RoadWheel key={x} x={x} y={-41} r={29} />
      ))}
      {[190, 330, 470].map((x) => (
        <circle key={x} cx={x} cy={-86} r={9} fill="var(--ground)" />
      ))}
      {/* hull */}
      <path d="M14 -112 L86 -166 L196 -190 H648 Q656 -190 656 -182 V-104 H606 V-92 H70 V-104 Z" fill="var(--ground)" />
      <path d="M22 -112 H656 M86 -166 H656 M196 -190 L176 -166 M70 -104 V-112" />
      <path d="M150 -92 V-112 M230 -92 V-112 M310 -92 V-112 M390 -92 V-112 M470 -92 V-112 M550 -92 V-112" />
      <path d="M392 -158 H470 V-122 H392 Z M400 -150 H462 V-130 H400 Z M492 -158 H570 V-122 H492 Z M500 -150 H562 V-130 H500 Z" />
      <path d="M590 -160 H644 V-118 H590 Z M600 -160 V-118 M634 -160 V-118 M120 -150 L150 -157 V-140 L112 -132 Z M176 -146 H262 V-124 H176 Z" />
      <path d="M184 -141 H254 M184 -135 H254 M184 -129 H254 M280 -150 V-118 M288 -150 V-118 M280 -140 H288 M280 -128 H288" strokeOpacity=".6" />
      <path d="M92 -168 V-178 H112 V-172 M200 -190 V-199 H236 V-190 M206 -199 V-205 H230 V-199" />
      {/* cupola */}
      <path d="M300 -190 L308 -206 H406 L414 -190 M318 -206 V-219 H396 V-206 M330 -219 Q356 -232 384 -219 M308 -200 H406" />
      <path d="M326 -216 H336 V-210 H326 Z M346 -216 H356 V-210 H346 Z M366 -216 H376 V-210 H366 Z" />
      <path d="M470 -190 V-197 H560 V-190 M480 -197 V-202 H550 V-197 M620 -190 V-200 M620 -200 L624 -276" />
      <Fit x={116} y={-208} w={58} h={22} />
      <Fit x={64} y={-152} w={38} h={26} />
      <Fit x={582} y={-206} w={46} h={14} />
      <Fit x={420} y={-186} w={64} h={24} />
      <Fit x={190} y={-184} w={66} h={32} />
    </Drawing>
  );
}

export function BattleTank() {
  return (
    <Drawing width={960} height={304}>
      <Track
        d="M326 -4 H836 Q858 -4 874 -20 L920 -62 Q934 -78 924 -94 Q916 -106 900 -106 H262 Q238 -106 232 -90 Q226 -74 240 -60 L298 -14 Q310 -4 326 -4 Z"
        inner="M328 -14 H834 Q850 -14 866 -28 L910 -68 Q924 -90 900 -96 H264 Q246 -96 242 -86 Q238 -74 248 -66 L304 -22 Q314 -14 328 -14 Z"
      />
      <Sprocket x={898} y={-76} r={21} teeth={13} />
      <Sprocket x={264} y={-78} r={18} teeth={10} />
      {[344, 424, 504, 584, 664, 744, 824].map((x) => (
        <RoadWheel key={x} x={x} y={-41} r={32} />
      ))}
      {/* hull and side skirts */}
      <path d="M206 -96 L232 -122 L330 -146 H932 L944 -132 V-108 L930 -96 V-78 H872 L856 -70 H300 L282 -80 H240 Z" fill="var(--ground)" />
      <path d="M232 -122 H944 M206 -96 L282 -100 H930" />
      <path d="M352 -122 V-70 M424 -122 V-70 M496 -122 V-70 M568 -122 V-70 M640 -122 V-70 M712 -122 V-70 M784 -122 V-70 M856 -122 V-70" />
      <path d="M366 -88 H410 M438 -88 H482 M510 -88 H554 M582 -88 H626 M654 -88 H698 M726 -88 H770 M798 -88 H842" strokeOpacity=".5" />
      <path d="M220 -110 H196 V-98 H208 M252 -127 V-138 H270 V-132 M720 -146 V-160 H926 V-146 M740 -160 V-146 M770 -160 V-146 M800 -160 V-146 M830 -160 V-146 M860 -160 V-146 M890 -160 V-146" />
      {/* turret */}
      <path d="M396 -146 L372 -168 L420 -214 L496 -228 H716 L730 -216 V-160 L706 -146 Z" fill="var(--ground)" />
      <path d="M372 -168 H480 L506 -228 M480 -168 L492 -146 M506 -206 H716 M566 -206 V-160 H716 M640 -206 V-160 M730 -214 H790 V-168 H730" />
      <path d="M738 -214 V-168 M756 -214 V-168 M774 -214 V-168 M730 -198 H790 M730 -184 H790" strokeOpacity=".55" />
      <path d="M514 -196 H552 M514 -186 H552 M514 -176 H552 M580 -196 H626 V-172 H580 Z M654 -196 H702 V-172 H654 Z" strokeOpacity=".7" />
      {/* gun */}
      <path d="M392 -188 L352 -192 V-168 H374 M352 -187 H196 V-190 H150 V-172 H196 V-174 H352 M150 -186 H10 V-176 H150 M10 -188 H22 V-174 H10 Z" />
      <path d="M190 -190 V-172 M158 -190 V-172 M290 -187 V-174 M240 -187 V-174" strokeOpacity=".6" />
      {/* roof */}
      <path d="M520 -228 V-244 H572 V-228 M526 -239 H544 V-232 H526 Z M600 -228 L606 -240 H668 L674 -228 M614 -240 V-250 H660 V-240 M632 -250 V-262 H566 M632 -257 H590 M712 -228 V-238 M712 -238 L718 -300" />
      <Fit x={436} y={-246} w={54} h={24} />
      <Fit x={214} y={-150} w={46} h={26} />
      <Fit x={676} y={-244} w={32} h={14} />
      <Fit x={760} y={-140} w={74} h={30} />
      <Fit x={330} y={-138} w={70} h={34} />
    </Drawing>
  );
}

export function Ratha() {
  return (
    <Drawing width={340} height={208}>
      <path d="M62 -46 L104 -66 M278 -46 L236 -66 M62 -46 L110 -52 M278 -46 L230 -52" />
      <path d="M84 -88 L92 -52 M256 -88 L248 -52" strokeWidth="8" strokeLinecap="butt" strokeDasharray="1.2 3.2" vectorEffect="none" />
      <path d="M81 -88 L89 -52 M87 -88 L95 -52 M253 -88 L245 -52 M259 -88 L251 -52" />
      <Wheel x={54} r={46} bolts={8} />
      <Wheel x={286} r={46} bolts={8} />
      {/* hull and flat deck */}
      <path d="M22 -108 L34 -100 H306 L318 -108 V-120 H22 Z" fill="var(--ground)" />
      <path d="M100 -100 L112 -44 H228 L240 -100 M106 -72 H234 M118 -92 H164 V-56 H122 Z M176 -92 H222 L218 -56 H176 Z" />
      <path d="M126 -86 H158 M126 -80 H158 M126 -74 H158 M126 -68 H158 M126 -62 H158" strokeOpacity=".55" />
      <path d="M190 -82 H208 V-66 H190 Z M22 -114 H318 M46 -120 V-114 M90 -120 V-114 M134 -120 V-114 M178 -120 V-114 M222 -120 V-114 M266 -120 V-114 M300 -120 V-114" />
      <path d="M22 -120 L12 -112 V-92 L22 -84 M318 -120 L328 -112 V-92 L318 -84 M8 -104 H14 V-94 H8 Z" />
      {/* a load module on the deck */}
      <path d="M126 -120 V-164 H282 V-120 M126 -156 H282 M126 -128 H282 M178 -156 V-128 M230 -156 V-128" />
      <path d="M142 -148 L162 -136 M162 -148 L142 -136 M194 -148 L214 -136 M214 -148 L194 -136 M246 -148 L266 -136 M266 -148 L246 -136" strokeOpacity=".4" />
      {/* sensor mast */}
      <path d="M58 -120 L62 -152 H82 L86 -120 M60 -136 H84 M294 -120 V-134 M294 -134 L298 -204" />
      <path d="M54 -152 H92 V-168 H60 Z M64 -168 V-172 H82 V-168 M62 -172 H84 V-184 H62 Z M62 -176 H84 M62 -180 H84" />
      <circle cx="64" cy="-160" r="3.4" />
      <Fit x={50} y={-188} w={46} h={40} />
      <Fit x={6} y={-110} w={18} h={22} />
      <Fit x={284} y={-138} w={20} h={18} />
      <Fit x={172} y={-96} w={54} h={44} />
      <Fit x={114} y={-96} w={54} h={44} />
    </Drawing>
  );
}
