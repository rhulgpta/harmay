import Link from "next/link";
import { MissingPageMark } from "@/components/nav-icons";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

const GROUND = "#e5e5e5";

export default function NotFound() {
  return (
    <div className="on-light relative flex min-h-screen flex-col text-black" style={{ background: GROUND }}>
      <SiteHeader variant="fill" ground={GROUND} />
      <main className="te-page flex flex-1 flex-col items-center justify-center pt-[34vw] pb-[20vw] text-center md:pt-[13vw] md:pb-[8vw]">
        <MissingPageMark ground={GROUND} className="w-[36vw] text-[var(--te-yellow)] md:w-[13.5vw]" />
        <h1 className="light mt-[9vw] text-[7vw] leading-[8.4vw] md:mt-[3.4vw] md:text-[min(2.6vw,40px)] md:leading-[min(3.1vw,48px)]">
          sorry, we can&apos;t find the page you
          <br className="hidden md:block" /> are looking for
        </h1>
        <Link href="/" className="light mt-[6vw] text-[4.6vw] underline underline-offset-[0.2em] md:mt-[2vw] md:text-[min(1.75vw,26px)]">
          return to the home page
        </Link>
      </main>
      <SiteFooter ground={GROUND} />
    </div>
  );
}
