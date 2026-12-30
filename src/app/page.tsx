import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { SignStrip } from "@/components/sign-strip";
import { BackedBy } from "@/components/backed-by";
import { KitViewer } from "@/components/kit-viewer";
import { AllProjectsBar, WorkShowcase } from "@/components/work-showcase";

const heroLink = "light text-[4.6vw] text-[var(--te-orange)] te-link md:text-[min(1.75vw,26px)]";

export default function Home() {
  return (
    <div className="on-light relative flex min-h-screen flex-col bg-[var(--ground)] text-black">
      <SiteHeader />
      <main className="flex flex-1 flex-col">
        {/* The hero fills the first screen: heading at the top, the Gypsy with the autonomy kit, orange links at the bottom. */}
        <section className="relative flex min-h-[100svh] flex-col items-center justify-between pt-[34vw] pb-[16vw] text-center md:pt-[max(10vw,96px)] md:pb-[4vw]">
          <h1 className="te-page relative light text-[7.4vw] leading-[8.8vw] md:text-[min(3.3vw,40px)] md:leading-[min(3.9vw,47px)]">
            the physical layer of autonomous defence.
          </h1>

          <KitViewer />

          <nav aria-label="get started" className="te-page relative flex flex-wrap justify-center gap-x-[7vw] gap-y-[3vw] md:gap-x-[2.6vw]">
            <Link href="/contact" className={heroLink}>
              request a pilot
            </Link>
            <Link href="#work" className={heroLink}>
              see our work
            </Link>
          </nav>

          {/* The licence of the vehicle model asks for this credit. */}
          <p className="light relative mt-[8vw] text-[2.6vw] text-[#5f5f5f] md:absolute md:right-[var(--margin)] md:bottom-[1.4vw] md:mt-0 md:text-[max(0.7vw,10px)]">
            based on{" "}
            <a className="te-link" href="https://sketchfab.com/3d-models/suzuki-gypsy-90c46d6c3f6344d782191663b67f7a92">
              suzuki gypsy
            </a>{" "}
            by Nieve5677,{" "}
            <a className="te-link" href="https://creativecommons.org/licenses/by/4.0/">
              CC BY 4.0
            </a>
            , modified
          </p>
        </section>

        <SignStrip />
        <BackedBy />
        <WorkShowcase />
        <AllProjectsBar />
      </main>
      <SiteFooter />
    </div>
  );
}
