/**
 * Harmay's own lettering, drawn as strokes. y runs down from 0 (cap height) to 6 (baseline).
 * Add letters here before using new words.
 */

/** The warning-sign letters: cut corners, every letter 4 wide on a fixed step. Used on the sign and on the kit. */
export const SIGN: Record<string, string> = {
  A: "M0 6 V1.6 L1.6 0 H2.4 L4 1.6 V6 M0 3.6 H4",
  C: "M4 1.2 L2.8 0 H1.2 L0 1.2 V4.8 L1.2 6 H2.8 L4 4.8",
  D: "M0 0 H2.6 L4 1.4 V4.6 L2.6 6 H0 Z",
  E: "M4 0 H0 V6 H4 M0 3 H3.2",
  F: "M4 0 H0 V6 M0 3 H3.2",
  H: "M0 0 V6 M4 0 V6 M0 3 H4",
  I: "M2 0 V6",
  K: "M0 0 V6 M4 0 L0 3.4 M1.3 2.4 L4 6",
  L: "M0 0 V6 H4",
  M: "M0 6 V0 L2 2.6 L4 0 V6",
  N: "M0 6 V0 L4 6 V0",
  O: "M1.2 0 H2.8 L4 1.2 V4.8 L2.8 6 H1.2 L0 4.8 V1.2 Z",
  P: "M0 6 V0 H2.9 L4 1.1 V2.3 L2.9 3.4 H0",
  Q: "M1.2 0 H2.8 L4 1.2 V4.8 L2.8 6 H1.2 L0 4.8 V1.2 Z M2.5 4.3 L4.2 6.2",
  R: "M0 6 V0 H2.9 L4 1.1 V2.3 L2.9 3.4 H0 M2.2 3.4 L4 6",
  S: "M4 1 L3 0 H1 L0 1 V2 L1 3 H3 L4 4 V5 L3 6 H1 L0 5",
  T: "M0 0 H4 M2 0 V6",
  U: "M0 0 V4.8 L1.2 6 H2.8 L4 4.8 V0",
  V: "M0 0 V3.4 L2 6 L4 3.4 V0",
  "-": "M0.6 3 H3.4",
};
export const SIGN_STEP = 5.7;

/** The display letters: wide, with round corners. Each has its own width. */
const DISPLAY: Record<string, [width: number, path: string]> = {
  A: [5.2, "M0 6.4 L2.1 0 H3.1 L5.2 6.4 M0.8 4.2 H4.4"],
  B: [4.8, "M0 3 H3.3 A1.5 1.5 0 0 0 3.3 0 H0 V6 H3.3 A1.5 1.5 0 0 0 3.3 3"],
  C: [5, "M5 2 V1.9 A1.9 1.9 0 0 0 3.1 0 H1.9 A1.9 1.9 0 0 0 0 1.9 V4.1 A1.9 1.9 0 0 0 1.9 6 H3.1 A1.9 1.9 0 0 0 5 4.1 V4"],
  D: [5, "M0 0 H2.9 A2.1 2.1 0 0 1 5 2.1 V3.9 A2.1 2.1 0 0 1 2.9 6 H0 Z"],
  E: [4.2, "M4.4 0 H0 V6 H4.4 M0 3 H4"],
  F: [4.2, "M4.4 0 H0 V6.4 M0 3 H4"],
  G: [5, "M5 1.9 A1.9 1.9 0 0 0 3.1 0 H1.9 A1.9 1.9 0 0 0 0 1.9 V4.1 A1.9 1.9 0 0 0 1.9 6 H3.1 A1.9 1.9 0 0 0 5 4.1 V3.2 H2.9"],
  H: [4.8, "M0 -0.4 V6.4 M4.8 -0.4 V6.4 M0 3 H4.8"],
  I: [0, "M0 -0.4 V6.4"],
  K: [4.6, "M0 -0.4 V6.4 M4.7 -0.3 L1.2 3 H0 M1.2 3 L4.9 6.3"],
  L: [4, "M0 -0.4 V6 H4.3"],
  M: [5.6, "M0 6.4 V0 H0.3 L2.8 4.4 L5.3 0 H5.6 V6.4"],
  N: [4.9, "M0 6.4 V0 H0.4 L4.5 6 H4.9 V-0.4"],
  O: [5.2, "M2 0 H3.2 A2 2 0 0 1 5.2 2 V4 A2 2 0 0 1 3.2 6 H2 A2 2 0 0 1 0 4 V2 A2 2 0 0 1 2 0 Z"],
  P: [4.8, "M0 6.4 V0 H3.1 A1.7 1.7 0 0 1 3.1 3.4 H0"],
  R: [4.8, "M0 6.4 V0 H3.1 A1.7 1.7 0 0 1 3.1 3.4 H0 M3 3.8 L4.9 6.4"],
  S: [4.8, "M4.8 1.7 A1.7 1.7 0 0 0 3.1 0 H1.5 A1.5 1.5 0 0 0 1.5 3 H3.3 A1.5 1.5 0 0 1 3.3 6 H1.7 A1.7 1.7 0 0 1 0 4.3"],
  T: [4.8, "M-0.3 0 H5.1 M2.4 0 V6.4"],
  U: [4.9, "M0 -0.4 V4 A2 2 0 0 0 2 6 H2.9 A2 2 0 0 0 4.9 4 V-0.4"],
  V: [5, "M0 -0.4 L2.2 6 H2.8 L5 -0.4"],
  W: [7, "M0 -0.4 L1.7 6 H2 L3.5 0.4 L5 6 H5.3 L7 -0.4"],
  X: [5, "M0 -0.3 L5 6.3 M5 -0.3 L0 6.3"],
  Y: [5, "M-0.1 -0.4 L2.5 3.2 L5.1 -0.4 M2.5 3.2 V6.4"],
  "4": [5, "M3.8 6.4 V0 H3.4 L0.3 4.4 H5.2"],
  "6": [5, "M4.6 0 H1.9 A1.9 1.9 0 0 0 0 1.9 V4.1 A1.9 1.9 0 0 0 1.9 6 H3.1 A1.75 1.75 0 0 0 3.1 2.5 H0"],
  "-": [2, "M0 3 H2"],
};
const GAP = 1.55;

/** Where each display letter of a word goes, and how wide the word is. */
export function setDisplay(text: string, gap = GAP) {
  let x = 0;
  const letters: { d: string; x: number }[] = [];
  for (const c of text.toUpperCase()) {
    const g = DISPLAY[c];
    if (!g) {
      x += 2.4;
      continue;
    }
    letters.push({ d: g[1], x });
    x += g[0] + gap;
  }
  return { letters, width: x - gap };
}
