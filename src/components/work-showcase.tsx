import Link from "next/link";

// Featured projects, laid out as a row of square image tiles over a dark band of text.
// Draft text; images are still to come.
const projects = [
  {
    title: "patrol",
    accent: "#fab413",
    body: "a tracked ground vehicle for perimeters, yards and forward roads. it holds a waypoint loop on its own, and hands back the sticks the moment an operator takes the link.",
    href: "/work#patrol",
  },
  {
    title: "reconnaissance",
    accent: "#3fb46b",
    body: "survey from the air for ground that is poorly mapped. the quadcopter flies a grid with the camera pointed straight down, and brings back a map the unit can plan on.",
    href: "/work#reconnaissance",
  },
  {
    title: "engineering",
    accent: "#f05a24",
    body: "unmanned machines for route clearance, digging and the heavy repetitive loop. the person stays off the hazard; the machine keeps the cycle.",
    href: "/work#engineering",
  },
];

export function WorkShowcase() {
  return (
    // On desktop: tiles in the first row, text in the second. On phones each tile sits above its own text.
    <section id="work" aria-label="selected work" className="grid scroll-mt-[4vw] md:grid-cols-3">
      {projects.map((p, i) => (
        <div
          key={`${p.href}-image`}
          role="img"
          aria-label={`${p.title} project image, to be added`}
          className="flex aspect-square items-center justify-center bg-[#e5e5e5] [order:var(--o)] md:[order:0]"
          style={{ "--o": i * 2 } as React.CSSProperties}
        >
          <span className="light uppercase text-[3vw] text-[#767676] md:text-[min(0.9vw,13px)]">[ project image ]</span>
        </div>
      ))}
      {projects.map((p, i) => (
        <article
          key={p.href}
          className="flex flex-col bg-[#0f0e12] px-[var(--margin)] pt-[8vw] pb-[12vw] [order:var(--o)] md:[order:0] md:px-[3.4vw] md:pt-[2.6vw] md:pb-[3.2vw]"
          style={{ "--o": i * 2 + 1 } as React.CSSProperties}
        >
          <h3 className="light text-[5.4vw] leading-[6.6vw] md:text-[min(1.32vw,19px)] md:leading-[min(1.85vw,27px)]" style={{ color: p.accent }}>
            {p.title}
          </h3>
          <p className="light mt-[1vw] text-[5vw] leading-[6.6vw] text-[#e5e5e5] md:mt-[0.2vw] md:text-[min(1.32vw,19px)] md:leading-[min(1.85vw,27px)]">{p.body}</p>
          <Link href={p.href} className="light mt-[8vw] text-[5vw] text-[#8a8a8f] te-link md:mt-auto md:pt-[3.2vw] md:text-[min(1.32vw,19px)]">
            view case study
          </Link>
        </article>
      ))}
    </section>
  );
}

/** A full-width black bar linking to all projects. */
export function AllProjectsBar() {
  return (
    <Link
      href="/work"
      className="light flex h-[20vw] w-full items-center justify-center border-t border-[#272727] bg-[#0f0e12] text-center text-[5.4vw] text-[#f6f8f7] md:h-[7.4vw] md:text-[min(2.45vw,40px)]"
    >
      view all projects
    </Link>
  );
}
