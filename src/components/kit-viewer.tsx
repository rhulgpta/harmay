"use client";

import { useEffect, useRef, useState } from "react";
import { PARTS, partGeometry } from "@/lib/kit";

type V3 = [number, number, number];

const VERT = `
attribute vec3 p; uniform vec3 lo, size, move; uniform mat4 m; varying float vz; varying float vy;
void main() { vec3 q = lo + p * size + move; vz = q.z; gl_Position = m * vec4(q, 1.0); vy = gl_Position.w; }`;
// Lines further from the viewer are fainter; "sweep" draws the vehicle from front to back as it loads.
const FRAG = `
precision mediump float; uniform vec4 color; uniform float sweep, near; varying float vz; varying float vy;
void main() { if (vz < sweep) discard; float a = color.a * clamp(1.25 - (vy - near) / 620.0, 0.35, 1.0); gl_FragColor = vec4(color.rgb * a, a); }`;

const WHITE: V3 = [0.945, 0.949, 0.949];
const ORANGE: V3 = [0.941, 0.353, 0.141];
const CENTRE: V3 = [0, 98, 0];
const DIST = 900;
const PITCH = 0.2;
const REST_YAW = -0.72;
const LABEL_GAP = 30;

const ease = (t: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);

async function loadWire(signal: AbortSignal) {
  const res = await fetch("/models/gypsy.wire", { signal });
  if (!res.ok || !res.body) throw new Error(`gypsy.wire ${res.status}`);
  const buf = await new Response(res.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
  const [lv, li, mv, mi] = new Uint32Array(buf, 0, 4);
  const box = new Float32Array(buf, 16, 6);
  let at = 40;
  const take = (n: number) => {
    const a = new Uint16Array(buf, at, n);
    at += n * 2;
    return a;
  };
  return { lo: box.slice(0, 3), hi: box.slice(3, 6), lines: take(lv * 3), mesh: take(mv * 3), lineIx: take(li), meshIx: take(mi) };
}

/** View matrix (turn, tilt, step back) times a perspective that fits the vehicle in the stage. Column-major. */
function camera(yaw: number, w: number, h: number) {
  const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(PITCH), sp = Math.sin(PITCH);
  const r = [cy, 0, sy, sy * sp, cp, -cy * sp, -sy * cp, sp, cy * cp]; // rows
  const t = [0, 1, 2].map((i) => -(r[i * 3] * CENTRE[0] + r[i * 3 + 1] * CENTRE[1] + r[i * 3 + 2] * CENTRE[2]));
  // Half extents to keep in view, in cm. The width leaves room for the labels on wide screens.
  const f = DIST * Math.min(1 / 158, w / h / (w < 768 ? 225 : 330));
  const fx = (f * h) / w;
  const n = 200, far = 1800, a = (far + n) / (n - far), b = (2 * far * n) / (n - far);
  const m = new Float32Array(16);
  for (let c = 0; c < 4; c++) {
    const x = c < 3 ? r[c] : t[0], y = c < 3 ? r[3 + c] : t[1], z = c < 3 ? r[6 + c] : t[2] - DIST;
    m[c * 4] = fx * x;
    m[c * 4 + 1] = f * y;
    m[c * 4 + 2] = a * z + (c === 3 ? b : 0);
    m[c * 4 + 3] = -z;
  }
  return m;
}

/** A Gypsy drawn in lines with the autonomy kit fitted. Drag to turn it; point at or press a part to read about it. */
export function KitViewer() {
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const leaders = useRef<SVGSVGElement>(null);
  const labels = useRef<(HTMLButtonElement | null)[]>([]);
  const [ready, setReady] = useState(false);
  const [hover, setHover] = useState<number | null>(null);
  const [picked, setPicked] = useState<number | null>(null);
  const active = hover ?? picked;
  // The drawing loop reads these without restarting.
  const live = useRef({ active: null as number | null, picked: null as number | null });
  useEffect(() => {
    live.current = { active, picked };
  }, [active, picked]);

  useEffect(() => {
    const el = canvas.current!, host = stage.current!, svg = leaders.current!;
    const gl = el.getContext("webgl", { antialias: true, alpha: true });
    if (!gl) return;
    const abort = new AbortController();
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0, visible = true, cleanup = () => {};

    const start = (wire: Awaited<ReturnType<typeof loadWire>>) => {
      const prog = gl.createProgram()!;
      for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
        const s = gl.createShader(type)!;
        gl.shaderSource(s, src);
        gl.compileShader(s);
        gl.attachShader(prog, s);
      }
      gl.bindAttribLocation(prog, 0, "p");
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
      gl.useProgram(prog);
      const u = Object.fromEntries(["lo", "size", "move", "m", "color", "sweep", "near"].map((n) => [n, gl.getUniformLocation(prog, n)]));
      const buffer = (target: number, data: BufferSource) => {
        const b = gl.createBuffer();
        gl.bindBuffer(target, b);
        gl.bufferData(target, data, gl.STATIC_DRAW);
        return b;
      };
      const vLines = buffer(gl.ARRAY_BUFFER, wire.lines), vMesh = buffer(gl.ARRAY_BUFFER, wire.mesh);
      const iLines = buffer(gl.ELEMENT_ARRAY_BUFFER, wire.lineIx), iMesh = buffer(gl.ELEMENT_ARRAY_BUFFER, wire.meshIx);
      const kit = PARTS.map((part) => {
        const g = partGeometry(part);
        return { part, edges: buffer(gl.ARRAY_BUFFER, g.edges), faces: buffer(gl.ARRAY_BUFFER, g.faces), ne: g.edges.length / 3, nf: g.faces.length / 3 };
      });
      gl.enableVertexAttribArray(0);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      const span = wire.hi.map((v, i) => v - wire.lo[i]);

      let w = 0, h = 0;
      const resize = () => {
        const dpr = Math.min(devicePixelRatio || 1, 2);
        w = host.clientWidth;
        h = host.clientHeight;
        el.width = Math.round(w * dpr);
        el.height = Math.round(h * dpr);
      };
      const ro = new ResizeObserver(resize);
      ro.observe(host);
      resize();

      let yaw = REST_YAW, target = REST_YAW, drag: { x: number; yaw: number } | null = null, touched = still;
      const down = (e: PointerEvent) => {
        drag = { x: e.clientX, yaw: target };
        touched = true;
        el.setPointerCapture(e.pointerId);
      };
      const move = (e: PointerEvent) => {
        if (drag) target = drag.yaw + (e.clientX - drag.x) * (w < 768 ? 0.011 : 0.006);
      };
      const up = () => (drag = null);
      el.addEventListener("pointerdown", down);
      el.addEventListener("pointermove", move);
      el.addEventListener("pointerup", up);
      el.addEventListener("pointercancel", up);

      const pos = PARTS.map(() => ({ y: NaN, side: 0 }));
      const drawn = Array.from(svg.children) as SVGPolylineElement[];
      const t0 = performance.now();
      let last = t0, sway = 0, lastPick: number | null = null;
      setReady(true);

      const draw = (now: number) => {
        frame = visible ? requestAnimationFrame(draw) : 0;
        const dt = Math.min(0.05, (now - last) / 1000), t = still ? 99 : (now - t0) / 1000;
        last = now;
        const { active: on, picked: pick } = live.current;
        if (pick !== lastPick) {
          lastPick = pick;
          if (pick !== null) {
            touched = true;
            // Turn the short way round to the angle that shows this part best.
            const d = PARTS[pick].yaw - target;
            target += d - Math.round(d / (2 * Math.PI)) * 2 * Math.PI;
          }
        }
        // It sways gently until someone takes hold of it, and holds still while a part is being read.
        if (!touched && on === null) {
          sway += dt;
          target = REST_YAW + Math.sin(sway * 0.35) * 0.42;
        }
        yaw += (target - yaw) * (still ? 1 : 1 - Math.exp(-dt * 7));

        const m = camera(yaw, w, h);
        gl.viewport(0, 0, el.width, el.height);
        gl.clearColor(0, 0, 0, 0);
        gl.depthMask(true);
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        gl.uniformMatrix4fv(u.m, false, m);
        gl.uniform1f(u.near, DIST - 210);
        const sweep = wire.hi[2] + 2 - ease(t / 2.4) * (span[2] + 4);
        gl.uniform1f(u.sweep, sweep);
        gl.uniform3f(u.lo, wire.lo[0], wire.lo[1], wire.lo[2]);
        gl.uniform3f(u.size, span[0], span[1], span[2]);
        gl.uniform3f(u.move, 0, 0, 0);
        const paint = (c: V3, a: number) => gl.uniform4f(u.color, c[0], c[1], c[2], a);

        // The body first, as depth only, so lines behind it can be drawn fainter.
        gl.enable(gl.DEPTH_TEST);
        gl.depthFunc(gl.LEQUAL);
        gl.colorMask(false, false, false, false);
        gl.enable(gl.POLYGON_OFFSET_FILL);
        gl.polygonOffset(2, 6);
        gl.bindBuffer(gl.ARRAY_BUFFER, vMesh);
        gl.vertexAttribPointer(0, 3, gl.UNSIGNED_SHORT, true, 0, 0);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, iMesh);
        gl.drawElements(gl.TRIANGLES, wire.meshIx.length, gl.UNSIGNED_SHORT, 0);
        gl.disable(gl.POLYGON_OFFSET_FILL);
        gl.colorMask(true, true, true, true);
        gl.depthMask(false);

        const dim = on === null ? 1 : 0.55;
        gl.bindBuffer(gl.ARRAY_BUFFER, vLines);
        gl.vertexAttribPointer(0, 3, gl.UNSIGNED_SHORT, true, 0, 0);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, iLines);
        paint(WHITE, 0.72 * dim);
        gl.drawElements(gl.LINES, wire.lineIx.length, gl.UNSIGNED_SHORT, 0);
        gl.depthFunc(gl.GREATER);
        paint(WHITE, 0.13 * dim);
        gl.drawElements(gl.LINES, wire.lineIx.length, gl.UNSIGNED_SHORT, 0);

        // The kit, always visible through the body. Each part drops into place once the vehicle is drawn.
        gl.disable(gl.DEPTH_TEST);
        gl.uniform1f(u.sweep, -1e4);
        gl.uniform3f(u.lo, 0, 0, 0);
        gl.uniform3f(u.size, 1, 1, 1);
        const spots = kit.map(({ part, edges, faces, ne, nf }, i) => {
          const k = ease((t - 1.5 - i * 0.22) / 0.9), lift = (1 - k) * 60;
          const strong = on === null || on === i;
          gl.uniform3f(u.move, 0, lift, 0);
          gl.bindBuffer(gl.ARRAY_BUFFER, faces);
          gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
          paint(ORANGE, k * (on === i ? 0.3 : 0.07));
          gl.drawArrays(gl.TRIANGLES, 0, nf);
          gl.bindBuffer(gl.ARRAY_BUFFER, edges);
          gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
          paint(ORANGE, k * (strong ? 1 : 0.4));
          gl.drawArrays(gl.LINES, 0, ne);
          const [x, y, z] = part.anchor, q = (r: number) => m[r] * x + m[4 + r] * (y + lift) + m[8 + r] * z + m[12 + r];
          return { x: ((q(0) / q(3) + 1) / 2) * w, y: ((1 - q(1) / q(3)) / 2) * h, k };
        });

        if (w < 768) return; // On phones the names sit in a list below instead.
        // Names stand in two columns, left and right, each beside the part it points to.
        const reach = Math.min(w * 0.33, h * 0.95), mid = w / 2;
        spots.forEach((s, i) => {
          const d = s.x - mid;
          if (!pos[i].side || Math.abs(d) > 40) pos[i].side = d < 0 ? -1 : 1;
        });
        for (const side of [-1, 1]) {
          const col = spots.map((s, i) => ({ ...s, i })).filter((s) => pos[s.i].side === side).sort((a, b) => a.y - b.y);
          let floor = 0;
          for (const s of col) {
            const want = Math.max(floor, Math.min(s.y - 24, h - 40)), p = pos[s.i];
            floor = want + LABEL_GAP;
            p.y = Number.isNaN(p.y) || still ? want : p.y + (want - p.y) * (1 - Math.exp(-dt * 8));
            const x = mid + side * reach, b = labels.current[s.i];
            if (b) {
              b.style.transform = `translate(${x}px, ${p.y}px) translate(${side < 0 ? "-100%" : "0"}, -50%)`;
              b.style.opacity = String(s.k * (on === null || on === s.i ? 1 : 0.45));
            }
            drawn[s.i].setAttribute("points", `${x - side * 6},${p.y} ${x - side * 34},${p.y} ${s.x},${s.y}`);
            drawn[s.i].style.opacity = String(s.k * (on === s.i ? 1 : on === null ? 0.5 : 0.15));
          }
        }
      };

      const io = new IntersectionObserver(([e]) => {
        visible = e.isIntersecting;
        if (visible && !frame) {
          last = performance.now();
          frame = requestAnimationFrame(draw);
        }
      });
      io.observe(host);
      frame = requestAnimationFrame(draw);
      cleanup = () => {
        ro.disconnect();
        io.disconnect();
        el.removeEventListener("pointerdown", down);
        el.removeEventListener("pointermove", move);
        el.removeEventListener("pointerup", up);
        el.removeEventListener("pointercancel", up);
      };
    };

    // Without the drawing the hero still has its heading and links, so a failed load stays quiet.
    loadWire(abort.signal).then((d) => !abort.signal.aborted && start(d)).catch(() => {});
    return () => {
      abort.abort();
      cancelAnimationFrame(frame);
      cleanup();
    };
  }, []);

  return (
    <div className={`relative flex w-full flex-1 flex-col transition-opacity duration-500 ${ready ? "opacity-100" : "invisible opacity-0"}`}>
      <div ref={stage} className="relative min-h-[70vw] w-full flex-1 md:min-h-[300px]">
        <canvas ref={canvas} aria-hidden className="absolute inset-0 h-full w-full cursor-grab touch-pan-y select-none active:cursor-grabbing" />
        <svg ref={leaders} aria-hidden className="pointer-events-none absolute inset-0 hidden h-full w-full md:block" fill="none" stroke="var(--te-orange)" strokeWidth="1">
          {PARTS.map((p) => (
            <polyline key={p.name} opacity="0" />
          ))}
        </svg>
      </div>
      <ul aria-label="autonomy kit parts" className="nav-head relative flex flex-wrap justify-center gap-x-[5vw] gap-y-[1vw] px-[var(--margin)] text-[4vw] md:static md:block md:p-0 md:text-[clamp(13px,1.32vw,19px)]">
        {PARTS.map((p, i) => (
          <li key={p.name}>
            <button
              type="button"
              ref={(b) => {
                labels.current[i] = b;
              }}
              aria-pressed={picked === i}
              onClick={() => setPicked(picked === i ? null : i)}
              onPointerEnter={(e) => e.pointerType === "mouse" && setHover(i)}
              onPointerLeave={() => setHover(null)}
              onFocus={(e) => e.currentTarget.matches(":focus-visible") && setHover(i)}
              onBlur={() => setHover(null)}
              className={`cursor-pointer py-[1vw] whitespace-nowrap md:absolute md:top-0 md:left-0 md:py-[3px] ${active === i ? "text-[var(--te-orange)]" : "text-[#f1f2f2]"}`}
            >
              {p.name}
            </button>
          </li>
        ))}
      </ul>
      <p aria-live="polite" className="light mx-auto flex h-[13vw] max-w-[86vw] items-center justify-center text-[3.6vw] leading-[4.8vw] text-[#a1a7af] md:h-[44px] md:text-[clamp(13px,1.1vw,16px)] md:leading-[1.4]">
        {active === null ? "" : PARTS[active].text}
      </p>
    </div>
  );
}
