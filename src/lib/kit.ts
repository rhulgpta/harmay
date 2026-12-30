type V3 = [number, number, number];
/** Amber, unless it is `dark`: lenses, domes and antennas. */
type Shape = ({ box: V3; at: V3 } | { tube: [radius: number, height: number]; at: V3 }) & { dark?: boolean };

export type Part = {
  name: string;
  text: string;
  /** Simple solids in cm. x is the vehicle's left, y up from the ground, z towards the front; `at` is the centre. */
  shapes: Shape[];
  /** The word painted on the part: the middle of the text, which side it is on, and its cap height in cm. */
  mark: { word: string; at: V3; side: "left" | "front"; size: number };
  /** The angle the vehicle turns to when the part is picked. */
  yaw: number;
  /** Fitted inside, so the body turns to glass while it is being read about. */
  inside?: boolean;
};

/** The sarathi autonomy kit. Draft: parts, wording and positions to be confirmed. */
export const PARTS: Part[] = [
  {
    name: "perception",
    text: "lidar and cameras read the ground ahead.",
    shapes: [
      { box: [112, 13, 12], at: [0, 172, 58] },
      { tube: [10, 15], at: [0, 186, 57], dark: true },
      { box: [13, 10, 14], at: [-44, 183.5, 58], dark: true },
      { box: [13, 10, 14], at: [44, 183.5, 58], dark: true },
    ],
    mark: { word: "sensors", at: [0, 172, 64], side: "front", size: 7.5 },
    yaw: -0.5,
  },
  {
    name: "drive-by-wire",
    text: "steering, throttle, brake and gears, worked by the computer.",
    shapes: [{ box: [30, 24, 50], at: [20, 84, 74] }],
    mark: { word: "drive", at: [35, 84, 74], side: "left", size: 8.5 },
    yaw: -0.95,
    inside: true,
  },
  {
    name: "compute",
    text: "plans the route and drives, on board the vehicle.",
    shapes: [{ box: [60, 30, 72], at: [10, 86, -92] }],
    mark: { word: "compute", at: [40, 86, -92], side: "left", size: 9.5 },
    yaw: -1.05,
    inside: true,
  },
  {
    name: "navigation",
    text: "knows where the vehicle is, and which way it is facing.",
    shapes: [
      { box: [36, 13, 36], at: [22, 194, -62] },
      { tube: [12, 5], at: [22, 203, -62], dark: true },
    ],
    mark: { word: "nav", at: [40, 194, -62], side: "left", size: 7.5 },
    yaw: -0.9,
  },
  {
    name: "comms",
    text: "links the vehicle to its operator and to other machines.",
    shapes: [
      { box: [12, 20, 46], at: [79, 122, -148] },
      { tube: [1, 84], at: [79, 174, -164], dark: true },
    ],
    mark: { word: "comms", at: [85, 122, -148], side: "left", size: 7.5 },
    yaw: -1.1,
  },
];

/** Triangles for a part's solids. Each vertex is its place, its normal, its paint number and full light. */
export function partMesh(part: Part, amber: number, dark: number) {
  const out: number[] = [];
  let paint = amber;
  const point = (p: V3, n: V3) => out.push(...p, ...n, paint, 255);
  const quad = (a: V3, b: V3, c: V3, d: V3, na: V3, nb: V3) => {
    for (const [p, n] of [[a, na], [b, nb], [c, nb], [a, na], [c, nb], [d, na]]) point(p, n);
  };
  for (const s of part.shapes) {
    const [x, y, z] = s.at;
    paint = s.dark ? dark : amber;
    if ("box" in s) {
      const [w, h, l] = s.box.map((v) => v / 2);
      for (const e of [1, -1]) {
        quad([x + e * w, y - h, z - l], [x + e * w, y - h, z + l], [x + e * w, y + h, z + l], [x + e * w, y + h, z - l], [e, 0, 0], [e, 0, 0]);
        quad([x - w, y + e * h, z - l], [x + w, y + e * h, z - l], [x + w, y + e * h, z + l], [x - w, y + e * h, z + l], [0, e, 0], [0, e, 0]);
        quad([x - w, y - h, z + e * l], [x + w, y - h, z + e * l], [x + w, y + h, z + e * l], [x - w, y + h, z + e * l], [0, 0, e], [0, 0, e]);
      }
    } else {
      const [r, h] = [s.tube[0], s.tube[1] / 2], n = 28;
      const rim = (i: number): V3 => [Math.cos((i / n) * 2 * Math.PI), 0, Math.sin((i / n) * 2 * Math.PI)];
      for (let i = 0; i < n; i++) {
        const a = rim(i), b = rim(i + 1), at = (v: V3, up: number): V3 => [x + v[0] * r, y + up * h, z + v[2] * r];
        quad(at(a, -1), at(b, -1), at(b, 1), at(a, 1), a, b);
        for (const p of [[x, y + h, z] as V3, at(a, 1), at(b, 1)]) point(p, [0, 1, 0]);
      }
    }
  }
  return new Float32Array(out);
}
