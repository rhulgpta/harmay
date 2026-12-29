type V3 = [number, number, number];
type Shape = { box: V3; at: V3 } | { tube: [radius: number, height: number]; at: V3 };

export type Part = {
  name: string;
  text: string;
  /** Simple solids in cm. x is the vehicle's left, y up from the ground, z towards the front; `at` is the centre. */
  shapes: Shape[];
  /** The point its label leads to. */
  anchor: V3;
  /** The angle the vehicle turns to when the part is picked. */
  yaw: number;
};

/** The autonomy kit shown on the hero vehicle. Draft: names, wording and positions to be confirmed. */
export const PARTS: Part[] = [
  {
    name: "perception",
    text: "lidar and cameras read the ground ahead.",
    shapes: [
      { box: [104, 7, 10], at: [0, 164, 52] },
      { tube: [8, 13], at: [0, 174, 52] },
      { box: [9, 8, 12], at: [-40, 171.5, 54] },
      { box: [9, 8, 12], at: [40, 171.5, 54] },
    ],
    anchor: [0, 181, 52],
    yaw: -0.45,
  },
  {
    name: "drive-by-wire",
    text: "steering, throttle, brake and gears, worked by the computer.",
    shapes: [
      { box: [20, 16, 30], at: [-33, 94, 32] },
      { box: [24, 8, 16], at: [-33, 52, 58] },
    ],
    anchor: [-33, 94, 32],
    yaw: 0.75,
  },
  {
    name: "compute",
    text: "plans the route and drives, on board the vehicle.",
    shapes: [{ box: [52, 22, 38], at: [0, 84, -95] }],
    anchor: [0, 84, -95],
    yaw: -1.35,
  },
  {
    name: "navigation",
    text: "knows where the vehicle is, and which way it is facing.",
    shapes: [{ tube: [9, 6], at: [0, 180, -70] }],
    anchor: [0, 183, -70],
    yaw: -0.9,
  },
  {
    name: "comms",
    text: "links the vehicle to its operator and to other machines.",
    shapes: [
      { box: [16, 24, 12], at: [62, 116, -180] },
      { tube: [1, 90], at: [62, 173, -180] },
    ],
    anchor: [62, 190, -180],
    yaw: -2.2,
  },
];

/** Line and triangle vertices for a part's solids. */
export function partGeometry(part: Part) {
  const edges: number[] = [], faces: number[] = [];
  for (const s of part.shapes) {
    const sides = "box" in s ? 4 : 20;
    const h = "box" in s ? s.box[1] : s.tube[1];
    const ring = (y: number) =>
      Array.from({ length: sides }, (_, i): V3 => {
        if ("box" in s) return [s.at[0] + ([1, 1, -1, -1][i] * s.box[0]) / 2, y, s.at[2] + ([1, -1, -1, 1][i] * s.box[2]) / 2];
        const a = (i / sides) * 2 * Math.PI;
        return [s.at[0] + Math.cos(a) * s.tube[0], y, s.at[2] + Math.sin(a) * s.tube[0]];
      });
    const lo = ring(s.at[1] - h / 2), hi = ring(s.at[1] + h / 2);
    for (let i = 0; i < sides; i++) {
      const n = (i + 1) % sides;
      edges.push(...lo[i], ...lo[n], ...hi[i], ...hi[n]);
      if (sides === 4 || i % 5 === 0) edges.push(...lo[i], ...hi[i]);
      faces.push(...lo[i], ...lo[n], ...hi[n], ...lo[i], ...hi[n], ...hi[i], ...hi[0], ...hi[i], ...hi[n], ...lo[0], ...lo[i], ...lo[n]);
    }
  }
  return { edges: new Float32Array(edges), faces: new Float32Array(faces) };
}
