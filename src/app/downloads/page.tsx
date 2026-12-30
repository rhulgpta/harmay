import type { Metadata } from "next";
import { ItemList } from "@/components/item-list";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { getPublished } from "@/lib/cms";

export const metadata: Metadata = {
  title: "Downloads",
  description: "Brochures, datasheets and other files from Harmay Industries Pvt. Ltd.",
};

export default async function DownloadsPage() {
  const items = await getPublished("downloads");
  return (
    <div className="on-light relative flex min-h-screen flex-col bg-[var(--ground)] text-black">
      <SiteHeader />
      <main className="te-page flex-1 pt-[34vw] pb-[20vw] md:pt-[max(9.6vw,92px)] md:pb-[8vw]">
        <h1 className="light mb-[14vw] uppercase text-[5.4vw] leading-[6.4vw] md:mb-[5vw] md:text-[min(2.45vw,40px)] md:leading-[min(3.1vw,51px)]">downloads</h1>
        <ItemList items={items} linkLabel="download" empty="no downloads listed yet." />
      </main>
      <SiteFooter />
    </div>
  );
}
