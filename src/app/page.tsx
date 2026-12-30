import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { SignStrip } from "@/components/sign-strip";
import { BackedBy } from "@/components/backed-by";
import { Hero } from "@/components/hero";
import { SarathiSection } from "@/components/sarathi-section";
import { AllProjectsBar, WorkShowcase } from "@/components/work-showcase";

export default function Home() {
  return (
    <div className="on-light relative flex min-h-screen flex-col bg-[var(--ground)] text-black">
      <SiteHeader over />
      <main className="flex flex-1 flex-col">
        <Hero />
        <SignStrip />
        <SarathiSection />
        <BackedBy />
        <WorkShowcase />
        <AllProjectsBar />
      </main>
      <SiteFooter />
    </div>
  );
}
