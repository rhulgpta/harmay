// Stands in until the photographs for flint-section.tsx are rendered. Remove it then, with src/lib/kit-still.ts.
export type Part = {
  name: string;
  text: string;
  /** Where the part is in the picture, as fractions of its width and height. scripts/gypsy-render.py prints these. */
  at: [x: number, y: number];
  /** Fitted inside, so the picture changes to the see-through one. */
  inside?: boolean;
};

/** The flint autonomy kit. Draft: parts, wording and positions to be confirmed. */
export const PARTS: Part[] = [
  { name: "perception", text: "lidar and cameras read the ground ahead.", at: [0.401, 0.229] },
  { name: "drive-by-wire", text: "steering, throttle, brake and gears, worked by the computer.", at: [0.451, 0.56], inside: true },
  { name: "compute", text: "plans the route and drives, on board the vehicle.", at: [0.687, 0.504], inside: true },
  { name: "navigation", text: "knows where the vehicle is, and which way it is facing.", at: [0.653, 0.178] },
  { name: "comms", text: "links the vehicle to its operator and to other machines.", at: [0.826, 0.379] },
];
