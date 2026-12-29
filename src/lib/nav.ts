export type NavItem = {
  label: string;
  /** Left out while the section has nothing to open; it then shows as plain text. */
  href?: string;
  links: { label: string; note?: string; href?: string }[];
};

/** The nav bar and the phone menu. Product names are working names. */
export const NAV: NavItem[] = [
  {
    label: "land",
    href: "/land",
    links: [
      { label: "sarathi", note: "autonomy kit", href: "/land#sarathi" },
      { label: "ratha", note: "high-mobility ugv", href: "/land#ratha" },
    ],
  },
  { label: "air", links: [{ label: "coming soon" }] },
  { label: "sea", links: [{ label: "coming soon" }] },
  {
    label: "software",
    href: "/software",
    links: [{ label: "sutra", note: "command & control", href: "/software#sutra" }],
  },
  {
    label: "company",
    href: "/company",
    links: [
      { label: "contact", href: "/contact" },
      { label: "open roles", href: "/contact#work-with-us" },
    ],
  },
];
