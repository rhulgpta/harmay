import Link from "next/link";
import { LidarDrive } from "@/components/lidar-drive";

/** The first screen: a moving picture edge to edge, with the heading and two links at the bottom left. The film goes where LidarDrive is. */
export function Hero() {
  return (
    <section className="relative flex h-[100svh] min-h-[420px] flex-col justify-end overflow-hidden bg-[#0f0e12] text-white">
      <LidarDrive />
      {/* Darker behind the nav and the heading, so white text stays readable. */}
      <div aria-hidden className="absolute inset-0 bg-[linear-gradient(to_bottom,rgb(15_14_18/0.8),transparent_26%,transparent_55%,rgb(15_14_18/0.85))]" />
      <div className="te-page relative pb-[16vw] md:flex md:items-end md:justify-between md:pb-[4vw]">
        <div>
          <h1 className="light max-w-[84vw] text-[10.4vw] leading-[11.6vw] md:max-w-[52vw] md:text-[clamp(34px,4.6vw,88px)] md:leading-[1.1]">
            the physical layer of autonomous defence.
          </h1>
          <nav aria-label="get started" className="light mt-[8vw] flex items-center gap-[6vw] text-[4.6vw] md:mt-[2.6vw] md:gap-[2.2vw] md:text-[clamp(13px,1.45vw,24px)]">
            <Link href="/contact" className="flex h-[12.6vw] items-center bg-[#f5f5f5] px-[5vw] text-black md:h-[2.76em] md:px-[1.1em]">
              request a pilot
            </Link>
            <Link href="#work" className="te-link">
              see our work
            </Link>
          </nav>
        </div>
        <p className="light mt-[8vw] text-[2.9vw] text-white/70 md:mt-0 md:text-[max(0.8vw,11px)]">simulated lidar view</p>
      </div>
    </section>
  );
}
