/** The site menu, shared by the header, the phone menu and the footer. */
export type NavLink = { label: string; href: string; note?: string; drawing?: DrawingName };
export type NavGroup = { id: string; label: string; href: string; intro: string; links: NavLink[] };
export type DrawingName = "kit" | "ugv" | "control" | "fusion" | "integrations" | "logistics" | "patrol" | "clearance";

// To add a domain such as Air or Sea, add a group here once it has a product to show.
export const NAV: NavGroup[] = [
  {
    id: "land",
    label: "Land",
    href: "/land",
    intro: "Unmanned ground systems, new and converted.",
    links: [
      { label: "Autonomy kit", note: "Makes the vehicles you already own unmanned", href: "/land#autonomy-kit", drawing: "kit" },
      { label: "UGV", note: "Modular, high-mobility ground vehicle", href: "/land#ugv", drawing: "ugv" },
    ],
  },
  {
    id: "software",
    label: "Software",
    href: "/software",
    intro: "One backbone that connects every system.",
    links: [
      { label: "Mission control", note: "Plan, task and take over", href: "/software#mission-control", drawing: "control" },
      { label: "Data fusion", note: "Every sensor in one picture", href: "/software#data-fusion", drawing: "fusion" },
      { label: "Integrations", note: "Connects systems across domains", href: "/software#integrations", drawing: "integrations" },
    ],
  },
  {
    id: "missions",
    label: "Missions",
    href: "/missions",
    intro: "The work we take people out of.",
    links: [
      { label: "Logistics", note: "Resupply without a driver", href: "/missions#logistics", drawing: "logistics" },
      { label: "Patrol", note: "Hold a perimeter on a loop", href: "/missions#patrol", drawing: "patrol" },
      { label: "Route clearance", note: "Machines go first", href: "/missions#route-clearance", drawing: "clearance" },
    ],
  },
  {
    id: "company",
    label: "Company",
    href: "/company",
    intro: "Who we are and how to reach us.",
    links: [
      { label: "About", href: "/company" },
      { label: "Research", href: "/research" },
      { label: "Careers", href: "/contact#work-with-us" },
      { label: "Downloads", href: "/downloads" },
    ],
  },
];
