"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { Digits, Line } from "@/components/words";
import { CLOSE, PARTS, REST, TURN, type Corners } from "@/lib/kit";
import { setDisplay } from "@/lib/lettering";

const EDGES = [0, 1, 2, 3, 4, 5, 6, 7].flatMap((a) => [1, 2, 4].filter((bit) => !(a & bit)).map((bit) => [a, a | bit]));
const SHOTS = [...new Set(PARTS.map((p) => p.shot))];
const LAST = TURN.length - 1;

/** The box outline round a part, drawn over a picture. */
function Box({ corners }: { corners: Corners }) {
  return (
    <path
      d={EDGES.map(([a, b]) => `M${corners[a][0] * 300} ${corners[a][1] * 200} L${corners[b][0] * 300} ${corners[b][1] * 200}`).join(" ")}
      vectorEffect="non-scaling-stroke"
      className="[stroke-width:1.1] md:[stroke-width:1.8]"
      strokeLinecap="round"
    />
  );
}

type Label = { corners: Corners; text: string; below?: boolean };

/** Puts each label on its box, at the left. Where two would touch, the later one moves further out. */
function placeLabels(labels: Label[]) {
  // Sizes as fractions of the picture, at the width of a desktop page, with some room to spare.
  const high = 0.043;
  const set: { left: number; top: number; wide: number }[] = [];
  return labels.map(({ corners, text, below }) => {
    const xs = corners.map((p) => p[0]), ys = corners.map((p) => p[1]);
    const wide = 0.021 + setDisplay(text).width * 0.0021;
    const left = Math.min(0.8, Math.max(0.03, Math.min(...xs)));
    let top = Math.min(0.87, Math.max(0.09, below ? Math.max(...ys) : Math.min(...ys) - high * 0.84));
    const hit = () => set.find((s) => left < s.left + s.wide && s.left < left + wide && Math.abs(top - s.top) < high);
    for (let h = hit(), k = 0; h && k < 6; h = hit(), k++) top = below ? h.top + high : h.top - high;
    set.push({ left, top, wide });
    return { left: `${left * 100}%`, top: `${top * 100}%` };
  });
}

function Tag({ text, n, style, onClick }: { text: string; n?: number; style: { left: string; top: string }; onClick?: () => void }) {
  const word = (
    <span className={`bg-[var(--te-yellow)] px-[1.6vw] py-[1.2vw] text-black md:px-[0.55vw] md:py-[0.42vw] ${n ? "hidden lg:block" : "block"}`}>
      <Line text={text} weight={0.78} className="h-[2vw] md:h-[max(0.68vw,8px)]" />
    </span>
  );
  if (!onClick) return <span aria-hidden className="absolute z-10" style={style}>{word}</span>;
  // The parts list does the same job for keyboards and screen readers. Small screens show the part's number in that list.
  return (
    <button type="button" tabIndex={-1} aria-hidden onClick={onClick} className="absolute z-10 cursor-pointer" style={style}>
      {word}
      {n && (
        <span className="block h-[3.5vw] md:h-[1.9vw] lg:hidden">
          <Digits n={n} />
        </span>
      )}
    </button>
  );
}

/** The fitted vehicle, as photographs: drag to turn it, choose a part to see it close. */
export function KitViewer({ active, onPick }: { active: number | null; onPick: (i: number) => void }) {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const frames = useRef<HTMLImageElement[]>([]);
  const drag = useRef<{ x: number; from: number } | null>(null);
  const sweep = useRef(0);
  const [near, setNear] = useState(false);
  const [ready, setReady] = useState(false);
  const [frame, setFrame] = useState(REST);

  // The pictures load when the section comes close, not with the page.
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (setNear(true), io.disconnect()), { rootMargin: "60% 0px" });
    io.observe(root.current!);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!near) return;
    let live = true;
    const small = root.current!.clientWidth * Math.min(devicePixelRatio, 2) <= 1000 ? "-s" : "";
    let left = TURN.length;
    frames.current = TURN.map((_, k) => {
      const img = new window.Image();
      // If any fails, the still picture stays and the vehicle does not turn.
      img.onload = () => --left === 0 && live && setReady(true);
      img.src = `/images/kit/turn-${k}${small}.webp`;
      return img;
    });
    return () => {
      live = false;
    };
  }, [near]);

  useEffect(() => {
    const img = frames.current[frame], c = canvas.current;
    if (!ready || !c || !img) return;
    if (c.width !== img.naturalWidth) [c.width, c.height] = [img.naturalWidth, img.naturalHeight];
    c.getContext("2d")!.drawImage(img, 0, 0);
  }, [ready, frame]);

  const stop = useCallback(() => cancelAnimationFrame(sweep.current), []);

  // Turns once into place the first time it is seen, which also shows that it can turn.
  useEffect(() => {
    if (!ready || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        const start = performance.now();
        const step = (now: number) => {
          const t = Math.min(1, (now - start) / 2200), ease = 1 - (1 - t) ** 3;
          setFrame(Math.round(LAST + (REST - LAST) * ease));
          if (t < 1) sweep.current = requestAnimationFrame(step);
        };
        sweep.current = requestAnimationFrame(step);
      },
      { threshold: 0.5 },
    );
    io.observe(root.current!);
    return () => {
      io.disconnect();
      stop();
    };
  }, [ready, stop]);

  const part = active === null ? null : PARTS[active];
  const boxes = TURN[frame];
  const spots = placeLabels(PARTS.map((p) => ({ corners: boxes[p.whole.box], text: p.name, below: p.whole.below })));
  const closeSpots = part ? placeLabels(part.close.map((c) => ({ corners: CLOSE[part.shot][c.box], text: c.label, below: c.below }))) : [];
  const size = "(min-width: 768px) 66vw, 100vw";

  return (
    <div ref={root}>
      <div
        className={`vehicle relative aspect-[3/2] touch-pan-y overflow-hidden select-none ${part ? "" : "cursor-ew-resize"}`}
        onPointerDown={(e) => {
          if (part || !ready || (e.target as Element).closest("button")) return;
          stop();
          drag.current = { x: e.clientX, from: frame };
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (d) setFrame(Math.max(0, Math.min(LAST, Math.round(d.from - ((e.clientX - d.x) / e.currentTarget.clientWidth) * 34))));
        }}
        onPointerUp={() => (drag.current = null)}
        onPointerCancel={() => (drag.current = null)}
      >
        <div className={`absolute inset-0 transition-opacity duration-300 ${part ? "opacity-0" : ""}`} inert={!!part}>
          <Image src={`/images/kit/turn-${REST}.webp`} alt="a green Gypsy with the flint autonomy kit fitted, and nobody inside" fill sizes={size} draggable={false} />
          <canvas ref={canvas} className="absolute inset-0 h-full w-full" aria-hidden />
          <svg viewBox="0 0 300 200" className="absolute inset-0 h-full w-full text-[var(--te-yellow)]" fill="none" stroke="currentColor" aria-hidden>
            {PARTS.map((p) => (
              <g key={p.name}>
                <Box corners={boxes[p.whole.box]} />
                {p.whole.also?.map((b) => <Box key={b} corners={boxes[b]} />)}
              </g>
            ))}
          </svg>
          {PARTS.map((p, i) => (
            <Tag key={p.name} text={p.name} n={i + 1} style={spots[i]} onClick={() => onPick(i)} />
          ))}
        </div>
        {near &&
          SHOTS.map((shot) => (
            <div key={shot} className={`pointer-events-none absolute inset-0 transition-opacity duration-300 ${part?.shot === shot ? "" : "opacity-0"}`}>
              <Image src={`/images/kit/${shot}.webp`} alt="" fill sizes={size} loading="eager" />
              {part?.shot === shot && (
                <>
                  <svg viewBox="0 0 300 200" className="absolute inset-0 h-full w-full text-[var(--te-yellow)]" fill="none" stroke="currentColor" aria-hidden>
                    {part.close.map((c) => (
                      <Box key={c.box} corners={CLOSE[shot][c.box]} />
                    ))}
                  </svg>
                  {part.close.map((c, i) => <Tag key={c.box} text={c.label} style={closeSpots[i]} />)}
                </>
              )}
            </div>
          ))}
      </div>
      <label className={`mx-auto mt-[2vw] flex w-[60%] items-center gap-[3vw] transition-opacity duration-200 md:mt-0 md:w-[24vw] md:gap-[1vw] ${part || !ready ? "pointer-events-none opacity-0" : ""}`}>
        <span className="light text-[3.4vw] md:text-[max(0.95vw,12px)]">turn</span>
        <input
          type="range"
          aria-label="turn the vehicle"
          min={0}
          max={LAST}
          value={LAST - frame}
          disabled={!!part || !ready}
          onChange={(e) => {
            stop();
            setFrame(LAST - Number(e.target.value));
          }}
          className="turn-slider"
        />
      </label>
    </div>
  );
}
