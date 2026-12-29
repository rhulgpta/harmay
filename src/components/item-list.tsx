import type { Item } from "@/lib/cms";

const blue = "text-[var(--te-blue)] te-link";

/** Public list of entries: title, a line of details, a summary and a link. */
export function ItemList({ items, linkLabel, empty }: { items: Item[]; linkLabel: string; empty: string }) {
  if (items.length === 0) {
    return <p className="light text-[4.2vw] leading-[5.8vw] text-[#767676] md:text-[min(1.4vw,19px)] md:leading-[min(1.95vw,26px)]">{empty}</p>;
  }
  return (
    <ul className="border-t border-[var(--rule)]">
      {items.map((item) => {
        const details = [item.kind, item.year, item.authors, item.location, item.note].filter(Boolean).join(" · ");
        return (
          <li key={item.id} className="grid gap-[3vw] border-b border-[var(--rule)] py-[7vw] md:grid-cols-[2fr_3fr_auto] md:gap-[3vw] md:py-[2.2vw]">
            <div>
              <h3 className="light uppercase text-[4.8vw] leading-[6vw] md:text-[min(1.5vw,19px)] md:leading-[min(1.95vw,25px)]">{item.title}</h3>
              {details && <p className="light mt-[1.4vw] text-[3.4vw] leading-[4.6vw] text-[#767676] md:mt-[0.4vw] md:text-[min(0.95vw,19px)] md:leading-[min(1.35vw,27px)]">{details}</p>}
            </div>
            <p className="light whitespace-pre-line text-[3.8vw] leading-[5.4vw] text-[#272727] md:text-[min(1.05vw,19px)] md:leading-[min(1.55vw,28px)]">{item.summary}</p>
            {item.link ? (
              <a
                href={item.link}
                className={`${blue} light self-start whitespace-nowrap uppercase text-[3.8vw] md:text-[1.05vw]`}
                {...(item.link.startsWith("mailto:") ? {} : { target: "_blank", rel: "noopener noreferrer" })}
              >
                {linkLabel}
              </a>
            ) : (
              <span />
            )}
          </li>
        );
      })}
    </ul>
  );
}
