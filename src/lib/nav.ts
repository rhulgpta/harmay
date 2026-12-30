export type SubItem = { label: string; note?: string; href?: string };

/** The nav bar and the phone menu. The contact button is separate. Items without a link show as plain text. */
export const NAV: { label: string; href: string; items: SubItem[] }[] = [
  {
    label: "autonomy",
    href: "/autonomy",
    items: [
      { label: "sarathi", note: "autonomy kit", href: "/autonomy#sarathi" },
      { label: "sutra", note: "command software", href: "/autonomy#sutra" },
    ],
  },
  {
    label: "platforms",
    href: "/platforms",
    items: [
      { label: "ratha", note: "high-mobility ugv", href: "/platforms#ratha" },
      { label: "air", note: "coming soon" },
      { label: "sea", note: "coming soon" },
    ],
  },
  {
    label: "company",
    href: "/company",
    items: [
      { label: "open roles", href: "/contact#work-with-us" },
      { label: "research", href: "/research" },
      { label: "downloads", href: "/downloads" },
    ],
  },
];
