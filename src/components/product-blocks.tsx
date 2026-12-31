import Image from "next/image";
import Link from "next/link";
import { Line } from "@/components/words";

/** Draft text. The buttons go to the sections above until each product has its own page. */
const PRODUCTS = [
  {
    name: "flint",
    text: "the kit that makes the vehicle you already have drive itself.",
    button: "see flint",
    href: "/#flint",
    look: "bg-[var(--ground)] text-black",
    src: "/images/kit/perception.webp",
    alt: "sensors on the roof and door of an army jeep",
    top: "top-[34%]",
    fit: "object-cover object-[32%_100%]",
  },
  {
    name: "ratha",
    text: "our own unmanned vehicle, for rough ground.",
    button: "see ratha",
    href: "/#ratha",
    look: "bg-[var(--te-yellow)] text-black",
    src: "/images/ugv/front.webp",
    alt: "concept picture of ratha from the front, with a camera on a mast",
    top: "top-0",
    fit: "object-contain object-bottom",
  },
  {
    name: "sutra",
    text: "one screen for every machine in the field.",
    button: "ask about sutra",
    href: "/contact",
    look: "bg-[#0f0e12] text-white",
    src: "/images/sutra-map.svg",
    alt: "a map with a planned route and three units on it, simulated",
    top: "top-0",
    fit: "object-cover",
  },
];

/** The three products as flat blocks of colour, side by side, or stacked on phones. */
export function ProductBlocks() {
  return (
    <section id="products" aria-label="products" className="grid border-t border-black/70 md:grid-cols-3">
      {PRODUCTS.map((p) => (
        <Link key={p.name} href={p.href} className={`group relative flex aspect-[0.85] flex-col overflow-hidden px-[var(--margin)] py-[7vw] md:px-[2.2vw] md:py-[2.2vw] ${p.look}`}>
          <span className={`absolute inset-x-0 bottom-0 ${p.top}`}>
            <Image src={p.src} alt={p.alt} fill unoptimized={p.src.endsWith(".svg")} sizes="(width >= 768px) 40vw, 110vw" className={p.fit} />
          </span>
          <h2 className="relative">
            <span className="sr-only">{p.name}</span>
            <Line text={p.name} className="h-[11vw] md:h-[4vw]" weight={0.8} />
          </h2>
          <p className="light relative mt-[4.5vw] text-balance max-w-[72vw] text-[4.6vw] leading-[6vw] md:mt-[1.5vw] md:max-w-[23vw] md:text-[clamp(13px,1.32vw,19px)] md:leading-[1.4]">{p.text}</p>
          <span
            className={`light relative mt-auto flex h-[11vw] items-center self-start px-[4.4vw] text-[4.2vw] transition-colors md:h-[2.76em] md:px-[1.1em] md:text-[clamp(12px,1.2vw,20px)] ${p.name === "sutra" ? "bg-[#f5f5f5] text-black group-hover:bg-[var(--te-yellow)]" : "bg-[#0f0e12] text-white group-hover:bg-[#f5f5f5] group-hover:text-black"}`}
          >
            {p.button}
          </span>
        </Link>
      ))}
    </section>
  );
}

/** A full-width bar at the end of the page. */
export function DemoBar() {
  return (
    <Link href="/contact" className="light flex h-[20vw] w-full items-center justify-center text-center text-[5.4vw] transition-colors hover:bg-[var(--te-yellow)] md:h-[7.4vw] md:text-[min(2.45vw,40px)]">
      book a demo
    </Link>
  );
}
