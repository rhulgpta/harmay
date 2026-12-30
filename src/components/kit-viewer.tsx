"use client";

import { useEffect, useRef, useState } from "react";
import { PARTS, partMesh } from "@/lib/kit";
import { SIGN, SIGN_STEP } from "@/lib/lettering";

type V3 = [number, number, number];

// Paint numbers match scripts/gypsy-solid.py. The last one is the kit.
const PAINT: V3[] = [
  [0.3, 0.335, 0.25], // body, army green
  [0.375, 0.4, 0.315], // top, a paler canvas green
  [0.105, 0.11, 0.105], // trim
  [0.125, 0.125, 0.12], // tyres
  [0.2, 0.205, 0.185], // cabin
  [0.47, 0.485, 0.455], // wheels and metal
  [0.72, 0.74, 0.7], // lamps
  [0.62, 0.42, 0.2], // indicators
  [0.42, 0.16, 0.13], // tail lamps
  [0.12, 0.15, 0.135], // windows
  [0.88, 0.63, 0.13], // kit, the amber of the warning sign
];
const KIT = 10;
const TRIM = 2;

const SOLID_VERT = `
attribute vec3 p, n; attribute vec2 k; uniform vec3 lo, size, move, pal[11]; uniform mat4 m;
varying vec3 vn, vq, vc; varying float vl, vg;
void main() {
  vec3 q = lo + p * size + move; vq = q; vn = n; vl = k.y / 255.0; vc = pal[int(k.x + 0.5)];
  vg = k.x > 8.5 && k.x < 9.5 ? 0.55 : k.x > 4.5 && k.x < 6.5 ? 0.5 : k.x > 1.5 && k.x < 4.5 ? 0.0 : 0.16;
  gl_Position = m * vec4(q, 1.0);
}`;
// One soft light from above the viewer's left, sky from above, ground glow from below. "flat" is for parts seen through the body.
const SOLID_FRAG = `
precision highp float; uniform vec3 eye, sun; uniform float sweep, alpha, flat_; varying vec3 vn, vq, vc; varying float vl, vg;
void main() {
  if (vq.z < sweep) discard;
  vec3 n = normalize(vn), v = normalize(eye - vq);
  if (flat_ > 0.5) { if (dot(n, v) < 0.0) discard; gl_FragColor = vec4(vc * alpha, alpha); return; }
  if (dot(n, v) < 0.0) n = -n;
  vec3 base = pow(vc, vec3(2.2));
  float sky = 0.5 + 0.5 * n.y, key = max(dot(n, sun), 0.0), open = vl * vl;
  vec3 c = base * (mix(vec3(0.42, 0.41, 0.4), vec3(1.0, 1.0, 1.02), sky) * open * 0.95 + key * mix(0.35, 1.0, vl) * 1.35);
  vec3 r = reflect(-v, n); float rim = pow(1.0 - max(dot(n, v), 0.0), 4.0);
  c += vg * (smoothstep(0.05, 0.75, r.y) * 0.16 + rim * 0.2 + pow(max(dot(r, sun), 0.0), 28.0) * 0.5) * vl;
  gl_FragColor = vec4(pow(c, vec3(1.0 / 2.2)) * alpha, alpha);
}`;
const LINE_VERT = `
attribute vec3 p; uniform vec3 lo, size; uniform mat4 m; varying float vz;
void main() { vec3 q = lo + p * size; vz = q.z; gl_Position = m * vec4(q, 1.0); gl_Position.z -= 0.0006 * gl_Position.w; }`;
const LINE_FRAG = `
precision mediump float; uniform float sweep, alpha; varying float vz;
void main() { if (vz < sweep) discard; gl_FragColor = vec4(vec3(0.04, 0.045, 0.035) * alpha, alpha); }`;
// Flat pictures in the scene: the ground shadow and the words on the kit.
const CARD_VERT = `
attribute vec2 p; uniform vec3 at, across, up; uniform mat4 m; varying vec2 uv;
void main() { uv = p * 0.5 + 0.5; gl_Position = m * vec4(at + across * p.x + up * p.y, 1.0); }`;
const CARD_FRAG = `
precision mediump float; uniform sampler2D tex; uniform float alpha; varying vec2 uv;
void main() { float a = texture2D(tex, uv).a * alpha; gl_FragColor = vec4(vec3(0.05, 0.05, 0.055) * a, a); }`;

const CENTRE: V3 = [0, 86, 0];
const DIST = 1000;
const PITCH = 0.17;
const REST_YAW = -0.74;
// It turns only as far as the words on the kit stay readable.
const TURN = [-1.12, -0.32];

const ease = (t: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);

async function loadModel(signal: AbortSignal) {
  const res = await fetch("/models/gypsy.solid", { signal });
  if (!res.ok || !res.body) throw new Error(`gypsy.solid ${res.status}`);
  const buf = await new Response(res.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
  const [nv, ns, ng, nl, nli] = new Uint32Array(buf, 0, 5);
  const box = new Float32Array(buf, 20, 6);
  let at = 44;
  const next = (bytes: number) => (at += bytes) - bytes;
  const pos = new Uint16Array(buf, next(nv * 6), nv * 3);
  const linePos = new Uint16Array(buf, next(nl * 6), nl * 3);
  const normal = new Int8Array(buf, next(nv * 3), nv * 3);
  const paint = new Uint8Array(buf, next(nv), nv);
  const light = new Uint8Array(buf, next(nv), nv);
  at += -at & 3;
  // Indices are stored as steps from the one before.
  const steps = (n: number) => {
    const a = new Int32Array(buf, next(n * 4), n), out = new Uint32Array(n);
    for (let i = 0, v = 0; i < n; i++) out[i] = v += a[i];
    return out;
  };
  const index = steps(ns + ng), lineIndex = steps(nli);
  const extra = new Uint8Array(nv * 2);
  for (let i = 0; i < nv; i++) {
    extra[i * 2] = paint[i];
    extra[i * 2 + 1] = light[i];
  }
  return { lo: box.slice(0, 3), hi: box.slice(3, 6), pos, linePos, normal, extra, index, solid: ns, glass: ng, lineIndex, shadow: new Uint8Array(buf, at, 64 * 96) };
}

/** View matrix (turn, tilt, step back) times a perspective that fits the vehicle in the stage. Column-major. */
function camera(yaw: number, w: number, h: number) {
  const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(PITCH), sp = Math.sin(PITCH);
  const r = [cy, 0, sy, sy * sp, cp, -cy * sp, -sy * cp, sp, cy * cp]; // rows
  const t = [0, 1, 2].map((i) => -(r[i * 3] * CENTRE[0] + r[i * 3 + 1] * CENTRE[1] + r[i * 3 + 2] * CENTRE[2]));
  // Half extents to keep in view, in cm.
  const f = DIST * Math.min(1 / 142, w / h / 224);
  const fx = (f * h) / w;
  const n = 300, far = 1900, a = (far + n) / (n - far), b = (2 * far * n) / (n - far);
  const m = new Float32Array(16);
  for (let c = 0; c < 4; c++) {
    const x = c < 3 ? r[c] : t[0], y = c < 3 ? r[3 + c] : t[1], z = c < 3 ? r[6 + c] : t[2] - DIST;
    m[c * 4] = fx * x;
    m[c * 4 + 1] = f * y;
    m[c * 4 + 2] = a * z + (c === 3 ? b : 0);
    m[c * 4 + 3] = -z;
  }
  const world = (x: number, y: number, z: number): V3 => [0, 1, 2].map((i) => r[i] * x + r[3 + i] * y + r[6 + i] * z) as V3;
  const back = world(0, 0, DIST), s = world(-0.42, 0.78, 0.46);
  return { m, eye: back.map((v, i) => v + CENTRE[i]) as V3, sun: s };
}

/** The word on a part, drawn as strokes into a picture. */
function wordPicture(word: string) {
  const chars = word.toUpperCase().split(""), units = (chars.length - 1) * SIGN_STEP + 4, s = 256 / 8;
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 256;
  const g = c.getContext("2d")!;
  g.scale(1024 / (units + 2), s);
  g.translate(1, 1);
  g.lineWidth = 0.95;
  g.lineCap = g.lineJoin = "round";
  chars.forEach((ch) => {
    g.stroke(new Path2D(SIGN[ch]));
    g.translate(SIGN_STEP, 0);
  });
  return { canvas: c, wide: (units + 2) / 6, tall: 8 / 6 }; // in cap heights
}

type Props = { active: number | null; picked: number | null; onHover: (i: number | null) => void; onPick: (i: number | null) => void };

/** The Gypsy in army green with the autonomy kit fitted, its parts named on the parts themselves. Drag to turn it. */
export function KitViewer({ active, picked, onHover, onPick }: Props) {
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);
  // The drawing loop reads these without restarting.
  const live = useRef({ active, picked, onHover, onPick });
  useEffect(() => {
    live.current = { active, picked, onHover, onPick };
  });

  useEffect(() => {
    const el = canvas.current!, host = stage.current!;
    const gl = el.getContext("webgl", { antialias: true, alpha: true });
    if (!gl || !gl.getExtension("OES_element_index_uint")) return;
    const abort = new AbortController();
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0, visible = false, asked = false, run = () => {}, cleanup = () => {};

    const start = (model: Awaited<ReturnType<typeof loadModel>>) => {
      const program = (vert: string, frag: string, attribs: string[]) => {
        const prog = gl.createProgram()!;
        for (const [type, src] of [[gl.VERTEX_SHADER, vert], [gl.FRAGMENT_SHADER, frag]] as const) {
          const s = gl.createShader(type)!;
          gl.shaderSource(s, src);
          gl.compileShader(s);
          gl.attachShader(prog, s);
        }
        attribs.forEach((a, i) => gl.bindAttribLocation(prog, i, a));
        gl.linkProgram(prog);
        if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error("shader");
        const at: Record<string, WebGLUniformLocation | null> = {};
        for (let i = 0; i < gl.getProgramParameter(prog, gl.ACTIVE_UNIFORMS); i++) {
          const name = gl.getActiveUniform(prog, i)!.name;
          at[name.replace("[0]", "")] = gl.getUniformLocation(prog, name);
        }
        return { prog, at };
      };
      const solid = program(SOLID_VERT, SOLID_FRAG, ["p", "n", "k"]);
      const line = program(LINE_VERT, LINE_FRAG, ["p"]);
      const card = program(CARD_VERT, CARD_FRAG, ["p"]);
      const buffer = (target: number, data: BufferSource) => {
        const b = gl.createBuffer();
        gl.bindBuffer(target, b);
        gl.bufferData(target, data, gl.STATIC_DRAW);
        return b;
      };
      const vPos = buffer(gl.ARRAY_BUFFER, model.pos), vNormal = buffer(gl.ARRAY_BUFFER, padded(model.normal)), vExtra = buffer(gl.ARRAY_BUFFER, model.extra);
      const vLine = buffer(gl.ARRAY_BUFFER, model.linePos), vCard = buffer(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]));
      const iSolid = buffer(gl.ELEMENT_ARRAY_BUFFER, model.index), iLine = buffer(gl.ELEMENT_ARRAY_BUFFER, model.lineIndex);
      const mips = gl.getExtension("EXT_texture_filter_anisotropic");
      const texture = (fill: () => void, wordy: boolean) => {
        const t = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, t);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, wordy);
        fill();
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        if (wordy) {
          gl.generateMipmap(gl.TEXTURE_2D);
          if (mips) gl.texParameterf(gl.TEXTURE_2D, mips.TEXTURE_MAX_ANISOTROPY_EXT, 8);
        } else gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        return t;
      };
      const shadow = texture(() => gl.texImage2D(gl.TEXTURE_2D, 0, gl.ALPHA, 64, 96, 0, gl.ALPHA, gl.UNSIGNED_BYTE, model.shadow), false);
      const kit = PARTS.map((part) => {
        const mesh = partMesh(part, KIT, TRIM), pic = wordPicture(part.mark.word), { at, side, size } = part.mark;
        const half = (pic.wide * size) / 2, left = side === "left";
        return {
          part,
          mesh: buffer(gl.ARRAY_BUFFER, mesh),
          count: mesh.length / 8,
          word: texture(() => gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, pic.canvas), true),
          at: [at[0] + (left ? 0.5 : 0), at[1], at[2] + (left ? 0 : 0.5)] as V3,
          across: (left ? [0, 0, -half] : [half, 0, 0]) as V3,
          up: [0, (pic.tall * size) / 2, 0] as V3,
        };
      });
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      const span = model.hi.map((v, i) => (v - model.lo[i]) / 4095);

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

      let yaw = REST_YAW, target = REST_YAW, drag: { x: number; yaw: number; moved: boolean } | null = null, touched = still;
      const spots = PARTS.map(() => ({ x: -999, y: -999 }));
      const nearest = (e: PointerEvent) => {
        const b = el.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top;
        const d = spots.map((s) => Math.hypot((s.x - x) * 0.6, s.y - y)), i = d.indexOf(Math.min(...d));
        return d[i] < Math.max(24, w * 0.035) ? i : null;
      };
      const down = (e: PointerEvent) => {
        drag = { x: e.clientX, yaw: target, moved: false };
        el.setPointerCapture(e.pointerId);
      };
      const move = (e: PointerEvent) => {
        if (drag) {
          if (Math.abs(e.clientX - drag.x) > 5) drag.moved = touched = true;
          if (drag.moved) target = Math.min(TURN[1], Math.max(TURN[0], drag.yaw + (e.clientX - drag.x) * (w < 768 ? 0.007 : 0.004)));
        } else if (e.pointerType === "mouse") {
          const i = nearest(e);
          if (i !== live.current.active || i === null) live.current.onHover(i);
          el.style.cursor = i === null ? "" : "pointer";
        }
      };
      const up = (e: PointerEvent) => {
        if (drag && !drag.moved && e.type === "pointerup") {
          const i = nearest(e);
          live.current.onPick(i === live.current.picked ? null : i);
        }
        drag = null;
      };
      const leave = () => live.current.onHover(null);
      const events = { pointerdown: down, pointermove: move, pointerup: up, pointercancel: up, pointerleave: leave };
      for (const [k, f] of Object.entries(events)) el.addEventListener(k, f as EventListener);

      let last = performance.now(), t = still ? 99 : 0, sway = 0, lastPick: number | null = null, glassy = 0;
      setReady(true);

      const setProgram = (p: typeof solid, m: Float32Array) => {
        gl.useProgram(p.prog);
        gl.uniformMatrix4fv(p.at.m, false, m);
      };
      const drawCard = (at: V3, across: V3, up: V3, tex: WebGLTexture | null, alpha: number) => {
        gl.uniform3fv(card.at.at, at);
        gl.uniform3fv(card.at.across, across);
        gl.uniform3fv(card.at.up, up);
        gl.uniform1f(card.at.alpha, alpha);
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      };
      const cards = (m: Float32Array) => {
        setProgram(card, m);
        gl.disableVertexAttribArray(1);
        gl.disableVertexAttribArray(2);
        gl.enableVertexAttribArray(0);
        gl.bindBuffer(gl.ARRAY_BUFFER, vCard);
        gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      };

      const draw = (now: number) => {
        frame = visible ? requestAnimationFrame(draw) : 0;
        const dt = Math.min(0.05, (now - last) / 1000);
        last = now;
        t += dt;
        const { active: on, picked: pick } = live.current;
        if (pick !== lastPick) {
          lastPick = pick;
          if (pick !== null) {
            touched = true;
            target = PARTS[pick].yaw;
          }
        }
        // It sways gently until someone takes hold of it, and holds still while a part is being read.
        if (!touched && on === null) {
          sway += dt;
          target = REST_YAW + Math.sin(sway * 0.35) * 0.24;
        }
        yaw += (target - yaw) * (still ? 1 : 1 - Math.exp(-dt * 6));
        const want = on !== null && PARTS[on].inside ? 1 : 0;
        glassy += (want - glassy) * (still ? 1 : 1 - Math.exp(-dt * 9));

        const { m, eye, sun } = camera(yaw, w, h);
        const sweep = model.hi[2] + 2 - ease(t / 1.8) * (model.hi[2] - model.lo[2] + 4), body = 1 - 0.72 * glassy;
        gl.viewport(0, 0, el.width, el.height);
        gl.clearColor(0, 0, 0, 0);
        gl.depthMask(true);
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        gl.disable(gl.DEPTH_TEST);
        cards(m);
        drawCard([0, 0, 0], [170, 0, 0], [0, 0, 270], shadow, 0.62 * ease((t - 0.6) / 1.4));

        gl.enable(gl.DEPTH_TEST);
        gl.depthFunc(gl.LEQUAL);
        setProgram(solid, m);
        gl.uniform3fv(solid.at.pal, PAINT.flat());
        gl.uniform3fv(solid.at.eye, eye);
        gl.uniform3fv(solid.at.sun, sun);
        gl.uniform1f(solid.at.sweep, sweep);
        gl.uniform1f(solid.at.flat_, 0);
        gl.uniform3fv(solid.at.lo, model.lo);
        gl.uniform3fv(solid.at.size, span);
        gl.uniform3f(solid.at.move, 0, 0, 0);
        [0, 1, 2].forEach((i) => gl.enableVertexAttribArray(i));
        gl.bindBuffer(gl.ARRAY_BUFFER, vPos);
        gl.vertexAttribPointer(0, 3, gl.UNSIGNED_SHORT, false, 0, 0);
        gl.bindBuffer(gl.ARRAY_BUFFER, vNormal);
        gl.vertexAttribPointer(1, 4, gl.BYTE, true, 0, 0);
        gl.bindBuffer(gl.ARRAY_BUFFER, vExtra);
        gl.vertexAttribPointer(2, 2, gl.UNSIGNED_BYTE, false, 0, 0);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, iSolid);
        // While it is see-through, depth goes first so only the nearest surface shows.
        if (body < 0.995) {
          gl.colorMask(false, false, false, false);
          gl.drawElements(gl.TRIANGLES, model.solid, gl.UNSIGNED_INT, 0);
          gl.colorMask(true, true, true, true);
        }
        gl.uniform1f(solid.at.alpha, body);
        gl.drawElements(gl.TRIANGLES, model.solid, gl.UNSIGNED_INT, 0);
        gl.uniform1f(solid.at.alpha, 0.72 * body);
        gl.drawElements(gl.TRIANGLES, model.glass, gl.UNSIGNED_INT, model.solid * 4);

        setProgram(line, m);
        gl.disableVertexAttribArray(1);
        gl.disableVertexAttribArray(2);
        gl.uniform3fv(line.at.lo, model.lo);
        gl.uniform3fv(line.at.size, span);
        gl.uniform1f(line.at.sweep, sweep);
        gl.uniform1f(line.at.alpha, 0.4);
        gl.bindBuffer(gl.ARRAY_BUFFER, vLine);
        gl.vertexAttribPointer(0, 3, gl.UNSIGNED_SHORT, false, 0, 0);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, iLine);
        gl.drawElements(gl.LINES, model.lineIndex.length, gl.UNSIGNED_INT, 0);

        // The kit: first faintly where the body hides it, then solid where it shows.
        const drop = PARTS.map((_, i) => ease((t - 1.3 - i * 0.18) / 0.8));
        const pass = (through: boolean) => {
          gl.depthFunc(through ? gl.GREATER : gl.LEQUAL);
          gl.depthMask(!through);
          const seen = kit.map((k, i) => {
            const a = drop[i] * (on === null || on === i ? 1 : 0.55);
            if (!through) return k.part.inside ? 0 : a;
            return k.part.inside ? a * (0.5 + 0.5 * (on === i ? glassy : 0)) : 0;
          });
          setProgram(solid, m);
          [0, 1, 2].forEach((i) => gl.enableVertexAttribArray(i));
          gl.uniform1f(solid.at.sweep, -1e4);
          gl.uniform1f(solid.at.flat_, through ? 1 : 0);
          gl.uniform3f(solid.at.lo, 0, 0, 0);
          gl.uniform3f(solid.at.size, 1, 1, 1);
          kit.forEach((k, i) => {
            if (!seen[i]) return;
            gl.uniform3f(solid.at.move, 0, (1 - drop[i]) * 60, 0);
            gl.uniform1f(solid.at.alpha, through ? seen[i] * 0.8 : drop[i]);
            gl.bindBuffer(gl.ARRAY_BUFFER, k.mesh);
            gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 32, 0);
            gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 32, 12);
            gl.vertexAttribPointer(2, 2, gl.FLOAT, false, 32, 24);
            gl.drawArrays(gl.TRIANGLES, 0, k.count);
          });
          gl.depthMask(false);
          cards(m);
          kit.forEach((k, i) => seen[i] && drawCard([k.at[0], k.at[1] + (1 - drop[i]) * 60, k.at[2]], k.across, k.up, k.word, drop[i] * (through && on !== null && on !== i ? 0.3 : 1)));
        };
        pass(true);
        pass(false);

        kit.forEach(({ at: [x, y, z] }, i) => {
          const q = (r: number) => m[r] * x + m[4 + r] * y + m[8 + r] * z + m[12 + r];
          spots[i] = { x: ((q(0) / q(3) + 1) / 2) * w, y: ((1 - q(1) / q(3)) / 2) * h };
        });
      };

      run = () => {
        last = performance.now();
        frame = requestAnimationFrame(draw);
      };
      if (visible) run();
      cleanup = () => {
        ro.disconnect();
        for (const [k, f] of Object.entries(events)) el.removeEventListener(k, f as EventListener);
      };
    };

    // The model loads as the section comes near, and nothing is drawn while it is off screen.
    // Without it the section still has its words, so a failed load stays quiet.
    const near = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting || asked) return;
        asked = true;
        near.disconnect();
        loadModel(abort.signal).then((d) => !abort.signal.aborted && start(d)).catch(() => {});
      },
      { rootMargin: "100% 0px" },
    );
    const seen = new IntersectionObserver(
      ([e]) => {
        visible = e.isIntersecting;
        if (visible && !frame) run();
      },
      { threshold: 0.15 },
    );
    near.observe(host);
    seen.observe(host);
    return () => {
      abort.abort();
      near.disconnect();
      seen.disconnect();
      cancelAnimationFrame(frame);
      cleanup();
    };
  }, []);

  return (
    <div ref={stage} className={`relative h-full w-full transition-opacity duration-500 ${ready ? "opacity-100" : "opacity-0"}`}>
      <canvas ref={canvas} aria-hidden className="absolute inset-0 h-full w-full cursor-grab touch-pan-y select-none active:cursor-grabbing" />
    </div>
  );
}

/** Three bytes per normal become four, which graphics chips read faster. */
function padded(n: Int8Array) {
  const out = new Int8Array((n.length / 3) * 4);
  for (let i = 0, k = 0; i < n.length; i += 3, k += 4) out.set(n.subarray(i, i + 3), k);
  return out;
}
