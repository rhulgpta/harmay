import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { BackedBy } from "@/components/backed-by";
import { AllProjectsBar, WorkShowcase } from "@/components/work-showcase";

const heroLink = "light text-[4.6vw] text-[#1a1a1a] underline decoration-1 underline-offset-[0.25em] hover:text-[#c43c0b] md:text-[min(1.75vw,26px)]";

export default function Home() {
  return (
    <div className="on-light relative flex min-h-screen flex-col bg-white text-black">
      <SiteHeader />
      <main className="flex flex-1 flex-col">
        {/* The hero shares the nav bar grey, so the two read as one surface and fill the first screen together. */}
        <section className="relative flex min-h-[100svh] md:min-h-0 md:flex-none md:h-[calc(100svh-clamp(130px,12vw,200px))] flex-col items-center justify-between bg-[var(--ground)] pt-[34vw] pb-[16vw] text-center md:pt-[5vw] md:pb-[4vw]">
          <h1 className="te-page relative light text-[7.4vw] leading-[8.8vw] text-[#1a1a1a] md:text-[min(3.3vw,40px)] md:leading-[min(3.9vw,47px)]">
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
