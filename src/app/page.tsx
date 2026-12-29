import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { BackedBy } from "@/components/backed-by";
import { AllProjectsBar, WorkShowcase } from "@/components/work-showcase";

const heroLink = "light text-[4.6vw] text-[var(--te-orange)] te-link md:text-[min(1.75vw,26px)]";

export default function Home() {
  return (
    <div className="on-light relative flex min-h-screen flex-col bg-white text-black">
      <SiteHeader dark />
      <main className="flex flex-1 flex-col">
        {/* The hero fills the first screen in plain black: white heading at the top, orange links at the bottom. */}
        <section className="relative flex min-h-[100svh] flex-col items-center justify-between bg-black pt-[34vw] pb-[16vw] text-center md:pt-[max(8.6vw,92px)] md:pb-[4vw]">
          <h1 className="te-page relative light text-[7.4vw] leading-[8.8vw] text-[#f6f8f7] md:text-[min(3.3vw,40px)] md:leading-[min(3.9vw,47px)]">
            the physical layer of autonomous defence.
          </h1>

          <nav aria-label="get started" className="te-page relative flex flex-wrap justify-center gap-x-[7vw] gap-y-[3vw] md:gap-x-[2.6vw]">
            <Link href="/contact" className={heroLink}>
              request a pilot
            </Link>
            <Link href="#work" className={heroLink}>
              see our work
            </Link>
          </nav>
        </section>

        <BackedBy />
        <WorkShowcase />
        <AllProjectsBar />
      </main>
      <SiteFooter dark />
    </div>
  );
}
