"use client";

import { useEffect, useRef } from "react";

// Desert ground in metres, driving towards -z: a smooth track that winds, rough ground beside it, hills further out.
const LAND = `
precision highp float;
uniform float t, aspect, dpr; varying vec4 c;
const float SPEED = 7.0;
float hash(vec2 p) { p = fract(p * vec2(0.1031, 0.1137)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x * 7.13); }
float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
float track(float s) { return sin(s * 0.021) * 11.0 + sin(s * 0.047 + 1.3) * 3.2; }
float land(float x, float s) {
  float d = abs(x - track(s)), rough = smoothstep(2.6, 9.0, d);
  float h = noise(vec2(x, s) * 0.06) * 1.6 + sin(s * 0.05) * 0.5;
  h += rough * (noise(vec2(x, s) * 0.42) * 0.75 + noise(vec2(x, s) * 1.3) * 0.2 + 0.25);
  return h + smoothstep(14.0, 95.0, d) * (6.0 + 26.0 * noise(vec2(x, s) * 0.028));
}
// x across, s along the drive, y up, seen from the vehicle's roof.
void place(float x, float y, float s, float size) {
  float s0 = t * SPEED, x0 = track(s0), y0 = land(x0, s0) * 0.5 + land(track(s0 + 8.0), s0 + 8.0) * 0.5 + 3.1;
  float turn = atan(track(s0 + 16.0) - x0, 16.0), ct = cos(turn), st = sin(turn);
  vec3 q = vec3(x - x0, y - y0, s - s0); q = vec3(q.x * ct - q.z * st, q.y, q.x * st + q.z * ct);
  float tilt = 0.09; q = vec3(q.x, q.y * cos(tilt) + q.z * sin(tilt), q.z * cos(tilt) - q.y * sin(tilt));
  float f = aspect > 1.0 ? 1.5 : 1.75, right = aspect > 1.0 ? 0.3 : 0.0; // clear of the heading on wide screens
  gl_Position = vec4(q.x * f / aspect + right * q.z, q.y * f, q.z - 1.0, q.z);
  gl_PointSize = clamp(size * dpr * 26.0 / max(q.z, 1.0), 1.0 * dpr, 4.0 * dpr);
}`;
// The rings a spinning lidar draws on the ground. They keep their distance while the land moves through them.
const RINGS = `${LAND}
attribute vec2 p;
void main() {
  float s0 = t * SPEED, r = 3.2 * pow(52.0, p.x), a = (p.y - 0.5) * 2.5;
  a += atan(track(s0 + 16.0) - track(s0), 16.0);
  float x = track(s0) + sin(a) * r, s = s0 + cos(a) * r, h = land(x, s);
  float grain = 0.55 + 0.45 * hash(floor(vec2(x, s) * 3.0));
  float sweep = pow(fract(p.y * 0.8 - t * 0.35), 5.0);
  float bump = clamp((h - land(x, s - 0.6)) * 1.6, 0.0, 1.0);
  c = vec4(vec3(0.80, 0.83, 0.80), min(1.0, (0.36 + 0.8 * bump + 0.45 * sweep) * grain * (1.0 - 0.55 * p.x)));
  place(x, h, s, 1.0);
}`;
// Scrub and thin trees beside the track, each a loose cloud of points. p: which plant, then a place inside it.
const PLANTS = `${LAND}
attribute vec4 p;
void main() {
  float s0 = t * SPEED, gap = 1.7, n = floor(s0 / gap) + p.x, s = n * gap;
  float side = hash(vec2(n, 3.0)) > 0.5 ? 1.0 : -1.0, far = hash(vec2(n, 7.0));
  float x = track(s) + side * (5.0 + far * far * 42.0), tall = 0.7 + 4.2 * pow(hash(vec2(n, 11.0)), 2.5);
  float crown = tall > 1.8 ? smoothstep(0.35, 0.6, p.z) * sin(clamp((p.z - 0.3) / 0.7, 0.0, 1.0) * 3.14159) : 0.0;
  float wide = max(crown * tall * 0.36, 0.06) * (0.55 + 0.45 * p.w), up = p.z * tall;
  if (tall < 1.8) { up = p.z * p.z * tall * 0.55; wide = (1.0 - p.z * p.z) * (0.35 + tall * 0.5) * sqrt(p.w); }
  x += cos(p.y * 6.2832) * wide; float sp = s + sin(p.y * 6.2832) * wide;
  float d = s - s0;
  c = vec4(vec3(0.86, 0.88, 0.85), 0.75 * smoothstep(1.0, 6.0, d) * (1.0 - smoothstep(60.0, 135.0, d)) * (0.5 + 0.5 * p.w));
  place(x, land(x, s) + up, sp, 1.1);
}`;
// The route the computer has chosen, in the kit's amber. p: how far ahead, then which side.
const ROUTE = `${LAND}
attribute vec2 p;
void main() {
  float s0 = t * SPEED, s = s0 + 4.0 + p.x * 62.0, x = track(s) + p.y * 1.05;
  float beat = 0.45 + 0.55 * smoothstep(0.55, 0.95, sin((s - t * SPEED * 2.2) * 0.5));
  c = vec4(0.98, 0.706, 0.075, beat * (1.0 - p.x) * smoothstep(0.0, 0.05, p.x));
  place(x, land(x, s) + 0.05, s, 1.7);
}`;
const DOT = `
precision mediump float; varying vec4 c;
void main() { vec2 d = gl_PointCoord - 0.5; if (dot(d, d) > 0.25) discard; gl_FragColor = vec4(c.rgb * c.a, c.a); }`;

/** A drive along a desert track as the vehicle's lidar would see it. Drawn live, so there is no film to load. */
export function LidarDrive() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = ref.current!, gl = el.getContext("webgl", { antialias: false, alpha: false });
    if (!gl) return;
    const small = innerWidth < 768, still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const [rings, turns, plants, dots] = small ? [110, 420, 78, 150] : [150, 760, 78, 330];

    const land = new Float32Array(rings * turns * 2);
    for (let i = 0, k = 0; i < rings; i++) for (let j = 0; j < turns; j++) land.set([i / rings, (j + (i % 2) / 2) / turns], (k += 2) - 2);
    const scrub = new Float32Array(plants * dots * 4);
    for (let i = 0, k = 0; i < plants; i++) for (let j = 0; j < dots; j++) scrub.set([i, Math.random(), Math.random(), Math.random()], (k += 4) - 4);
    const route = new Float32Array(2 * 320 * 2);
    for (let i = 0; i < 640; i++) route.set([((i >> 1) / 320) ** 1.5, i % 2 ? 1 : -1], i * 2);

    const layers = [[RINGS, land, 2], [PLANTS, scrub, 4], [ROUTE, route, 2]].map((l) => {
      const [vert, data, size] = l as [string, Float32Array<ArrayBuffer>, number];
      const prog = gl.createProgram()!;
      for (const [type, src] of [[gl.VERTEX_SHADER, vert], [gl.FRAGMENT_SHADER, DOT]] as const) {
        const s = gl.createShader(type)!;
        gl.shaderSource(s, src);
        gl.compileShader(s);
        gl.attachShader(prog, s);
      }
      gl.bindAttribLocation(prog, 0, "p");
      gl.linkProgram(prog);
      const buffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
      const u = (n: string) => gl.getUniformLocation(prog, n);
      return { prog, buffer, size, count: data.length / size, ok: gl.getProgramParameter(prog, gl.LINK_STATUS), t: u("t"), aspect: u("aspect"), dpr: u("dpr") };
    });
    if (layers.some((l) => !l.ok)) return;
    gl.enableVertexAttribArray(0);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.clearColor(0.059, 0.055, 0.071, 1);

    let frame = 0, visible = true, clock = 14, last = performance.now();
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const paint = () => {
      gl.viewport(0, 0, el.width, el.height);
      gl.clear(gl.COLOR_BUFFER_BIT);
      for (const l of layers) {
        gl.useProgram(l.prog);
        gl.uniform1f(l.t, clock);
        gl.uniform1f(l.aspect, el.width / el.height);
        gl.uniform1f(l.dpr, dpr);
        gl.bindBuffer(gl.ARRAY_BUFFER, l.buffer);
        gl.vertexAttribPointer(0, l.size, gl.FLOAT, false, 0, 0);
        gl.drawArrays(gl.POINTS, 0, l.count);
      }
    };
    const draw = (now: number) => {
      frame = visible ? requestAnimationFrame(draw) : 0;
      // Starts again after ten minutes, before the numbers grow too large for phones to place points finely.
      clock = 14 + ((clock - 14 + Math.min(0.05, (now - last) / 1000)) % 600);
      last = now;
      paint();
    };
    const ro = new ResizeObserver(() => {
      el.width = Math.round(el.clientWidth * dpr);
      el.height = Math.round(el.clientHeight * dpr);
      paint();
    });
    ro.observe(el);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !frame && !still) {
        last = performance.now();
        frame = requestAnimationFrame(draw);
      }
    });
    io.observe(el);
    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      io.disconnect();
    };
  }, []);

  return <canvas ref={ref} aria-hidden className="absolute inset-0 h-full w-full" />;
}
