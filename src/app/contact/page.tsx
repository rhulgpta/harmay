import type { Metadata } from "next";
import { ContactForm } from "@/components/contact-form";
import { BriefcaseMark, DialMark } from "@/components/nav-icons";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { getPublished } from "@/lib/cms";
import { ADDRESS_LINES, COMPANY, EMAIL_TEXT, mailto } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact",
  description: "Contact Harmay Industries, request a pilot, or ask about working with us.",
};

// The page sits on one flat grey with no rules between its parts.
const GROUND = "#e5e5e5";

const heading = "light text-[9vw] leading-[10vw] md:text-[3.2vw] md:leading-[3.7vw]";
const lead = "thin text-[6.4vw] leading-[7.6vw] md:text-[min(2.6vw,40px)] md:leading-[min(3.1vw,48px)]";
const blue = "text-[var(--te-blue)] te-link";

export default async function ContactPage() {
  const roles = await getPublished("jobs");
  return (
    <div className="on-light relative flex min-h-screen flex-col text-black" style={{ background: GROUND }}>
      <SiteHeader variant="line" ground={GROUND} />
      <main className="flex flex-1 flex-col">
        <section className="te-page flex flex-col items-center pt-[34vw] text-center md:pt-[13vw]">
          <DialMark className="w-[42vw] text-[var(--te-blue)] md:w-[13vw]" />
          <h1 className={`${heading} mt-[9vw] md:mt-[3.4vw]`}>contact us.</h1>
        </section>

        <section className="te-page grid gap-[14vw] pt-[20vw] md:grid-cols-[1fr_2fr] md:gap-[6vw] md:pt-[7vw]">
          <div className="light text-[4.6vw] leading-[6.4vw] md:text-[min(1.4vw,19px)] md:leading-[min(2vw,27px)]">
            <p>{COMPANY}</p>
            <p className="mt-[4vw] md:mt-[1.2vw]">
              {ADDRESS_LINES.map((line) => (
                <span key={line} className="block">
                  {line}
                </span>
              ))}
            </p>
            <p className="mt-[4vw] md:mt-[1.2vw]">
              <a href={mailto()} className={blue}>
                {EMAIL_TEXT}
              </a>
            </p>
          </div>
          <ContactForm />
        </section>

        <section id="work-with-us" className="te-page flex scroll-mt-[10vw] flex-col items-center pt-[30vw] pb-[26vw] text-center md:pt-[12vw] md:pb-[10vw]">
          <BriefcaseMark className="w-[42vw] text-[var(--te-orange)] md:w-[13vw]" />
          <h2 className={`${heading} mt-[9vw] md:mt-[3.4vw]`}>work with us.</h2>
          {roles.length === 0 ? (
            <>
              <p className={`${lead} mt-[10vw] md:mt-[4vw]`}>
                no open roles
                <br />
                listed right now.
              </p>
              <p className="light mt-[6vw] max-w-[80vw] text-[3.8vw] leading-[5.4vw] text-[#4d4d4d] md:mt-[1.6vw] md:max-w-[34vw] md:text-[min(1.05vw,19px)] md:leading-[min(1.55vw,28px)]">
                if you would like to build robots with us anyway, write to{" "}
                <a href={mailto("Working with Harmay")} className={blue}>
                  {EMAIL_TEXT}
                </a>
                .
              </p>
            </>
          ) : (
            <ul className="mt-[10vw] flex w-full max-w-[88vw] flex-col gap-[10vw] md:mt-[4vw] md:max-w-[46vw] md:gap-[3vw]">
              {roles.map((role) => (
                <li key={role.id}>
                  <h3 className={lead}>{role.title}</h3>
                  {(role.location || role.kind) && (
                    <p className="light mt-[1.6vw] text-[3.4vw] uppercase text-[#767676] md:mt-[0.5vw] md:text-[min(0.95vw,19px)]">
                      {[role.location, role.kind].filter(Boolean).join(" · ")}
                    </p>
                  )}
                  {role.summary && (
                    <p className="light mt-[3vw] whitespace-pre-line text-[3.8vw] leading-[5.4vw] text-[#4d4d4d] md:mt-[1vw] md:text-[min(1.05vw,19px)] md:leading-[min(1.55vw,28px)]">
                      {role.summary}
                    </p>
                  )}
                  <a
                    href={role.link || mailto(`Application: ${role.title}`)}
                    className={`${blue} light mt-[3vw] inline-block uppercase text-[3.8vw] md:mt-[1vw] md:text-[1.05vw]`}
                  >
                    apply
                  </a>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
      <SiteFooter ground={GROUND} />
    </div>
  );
}
