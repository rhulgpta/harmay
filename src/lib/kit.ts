import outlines from "@/lib/kit-outlines.json";

/** The eight corners of a box in a picture, as fractions of its width and height. Bit 0 of a corner's index is x, bit 1 is y, bit 2 is z. */
export type Corners = number[][];
type Boxes = Record<string, Corners>;

/** Where every part is, in every picture. Written by scripts/gypsy-pack.py. */
export const TURN = outlines.turn as Boxes[];
export const CLOSE = outlines.close as Record<string, Boxes>;
/** The picture the vehicle rests on. */
export const REST = 11;

export type Part = {
  name: string;
  text: string;
  /** The close-up photograph, in public/images/kit. */
  shot: string;
  /** What is boxed in the close-up. */
  close: { box: string; label?: string; below?: boolean }[];
  /** What is boxed on the whole vehicle, and any more boxes that share its label. */
  whole: { box: string; also?: string[]; below?: boolean };
};

/** The flint autonomy kit. Draft: parts, wording and positions to be confirmed. */
export const PARTS: Part[] = [
  { name: "perception", text: "cameras, lidar and radar read the ground ahead and to both sides.", shot: "perception", close: [{ box: "perception", label: "cameras" }, { box: "side-left", label: "lidar and radar" }], whole: { box: "perception", also: ["side-left", "side-right"] } },
  { name: "navigation", text: "two satellite aerials give position, and which way the vehicle is facing.", shot: "navigation", close: [{ box: "navigation", label: "aerial" }, { box: "navigation-2", label: "aerial" }], whole: { box: "satnav" } },
  { name: "comms", text: "links the vehicle to its operator and to other machines.", shot: "comms", close: [{ box: "comms", label: "radio" }], whole: { box: "comms" } },
  { name: "compute", text: "plans the route and drives, on board the vehicle.", shot: "compute", close: [{ box: "compute", label: "compute", below: true }], whole: { box: "compute", below: true } },
  { name: "drive-by-wire", text: "motors turn the steering, change gear and press the pedals. the seats, wheel and gear lever are gone.", shot: "drive-by-wire", close: [{ box: "steering", label: "steering" }, { box: "gears", label: "gears" }, { box: "pedals", label: "pedals", below: true }], whole: { box: "drive", below: true } },
  { name: "power", text: "its own battery, with one switch that cuts everything.", shot: "compute", close: [{ box: "power", label: "power" }], whole: { box: "power" } },
];
