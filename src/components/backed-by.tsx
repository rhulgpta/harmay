// Partner logos are still to come. Add only organisations that have agreed to be named here.
const SLOTS = 6;

export function BackedBy() {
  return (
    <section aria-labelledby="backed-by" className="te-page border-t border-[var(--rule)] py-[16vw] md:py-[6.5vw]">
      <h2 id="backed-by" className="light text-center text-[5.4vw] leading-[6.4vw] md:text-[min(2.45vw,40px)] md:leading-[min(3.1vw,51px)]">
        backed by
      </h2>
      <ul className="mt-[10vw] flex flex-wrap items-center justify-center gap-x-[9vw] gap-y-[9vw] md:mt-[4.5vw] md:flex-nowrap md:justify-between md:gap-x-[1.5vw]">
        {Array.from({ length: SLOTS }, (_, i) => (
          <li key={i} className="backer light flex shrink-0 items-center uppercase text-[3vw] text-[#5f5f5f] md:text-[min(0.9vw,13px)]" style={{ "--h": "4.6vw" } as React.CSSProperties}>
            [ partner logo ]
          </li>
        ))}
      </ul>
    </section>
  );
}
