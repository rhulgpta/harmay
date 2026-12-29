/** The site menu, shared by the header, the phone menu and the footer. */
export type NavGroup = { label: string; href: string; links: { label: string; href: string }[] };

// To add a domain such as Air or Sea, add a group here once it has a product to show.
export const NAV: NavGroup[] = [
  {
    label: "Land",
    href: "/land",
    links: [
      { label: "Autonomy kit", href: "/land#autonomy-kit" },
      { label: "UGV", href: "/land#ugv" },
    ],
  },
  {
    label: "Software",
    href: "/software",
    links: [
      { label: "Mission control", href: "/software#mission-control" },
      { label: "Data fusion", href: "/software#data-fusion" },
      { label: "Integrations", href: "/software#integrations" },
    ],
  },
  {
    label: "Resources",
    href: "/research",
    links: [
      { label: "Research", href: "/research" },
      { label: "Downloads", href: "/downloads" },
    ],
  },
  {
    label: "Company",
    href: "/company",
    links: [
      { label: "About", href: "/company" },
      { label: "Careers", href: "/contact#work-with-us" },
      { label: "Contact", href: "/contact" },
    ],
  },
];
