import type { Metadata } from "next";
import { ItemList } from "@/components/item-list";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { getPublished } from "@/lib/cms";

export const metadata: Metadata = {
  title: "Research",
  description: "Publications, patents and whitepapers from Harmay Industries Pvt. Ltd.",
};

const groups = [
  { id: "publications", kind: "publication", title: "publications" },
  { id: "patents", kind: "patent", title: "patents" },
  { id: "whitepapers", kind: "whitepaper", title: "whitepapers" },
];

export default async function ResearchPage() {
  const items = await getPublished("research");
  return (
    <div className="on-light relative flex min-h-screen flex-col bg-[var(--ground)] text-black">
      <SiteHeader />
      <main className="te-page flex-1 pt-[34vw] pb-[20vw] md:pt-[max(9.6vw,92px)] md:pb-[8vw]">
        <h1 className="light uppercase text-[5.4vw] leading-[6.4vw] md:text-[min(2.45vw,40px)] md:leading-[min(3.1vw,51px)]">research</h1>
        {groups.map((g) => (
          <section key={g.id} id={g.id} className="scroll-mt-[6vw] pt-[14vw] md:pt-[5vw]">
            <h2 className="light mb-[5vw] uppercase text-[3.6vw] text-[#5f5f5f] md:mb-[1.6vw] md:text-[min(1.1vw,19px)]">{g.title}</h2>
            <ItemList
              items={items.filter((i) => i.kind === g.kind).map((i) => ({ ...i, kind: undefined }))}
              linkLabel="read"
              empty={`no ${g.title} listed yet.`}
            />
          </section>
        ))}
      </main>
      <SiteFooter />
    </div>
  );
}
