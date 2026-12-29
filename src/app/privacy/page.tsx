import type { Metadata } from "next";
import { CookieSettingsLink } from "@/components/cookie-consent";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { ADDRESS_LINES, EMAIL_TEXT, mailto } from "@/lib/site";

export const metadata: Metadata = {
  title: "privacy",
  description: "How Harmay Industries stores a cookie choice in this browser.",
};

export default function PrivacyPage() {
  return (
    <div className="relative min-h-screen bg-white text-black">
      <SiteHeader />
      <main className="te-page min-h-[80vh] pt-[30vw] pb-[16vw] md:pt-[12vw] md:pb-[8vw]">
        <h1 className="fs-40 thin">privacy</h1>
        <div className="fs-20 light mt-[6vw] max-w-[88vw] text-[#272727] md:mt-[2.4vw] md:max-w-[46vw]">
          <p>
            the amber triangle asks once. required storage stays on. performance and marketing stay off until you allow
            them.
          </p>
          <p className="mt-[4vw] md:mt-[1.4vw]">
            Harmay Industries keeps the choice on this device. the site does not sell personal information, and it
            does not load performance or marketing tags before you accept them.
          </p>
          <p className="mt-[4vw] md:mt-[1.4vw]">
            the site keeps a ten-day log of page views so we can see which pages are read: the page, the time, the
            country, whether it was a phone or a computer, and the site you came from. it uses no cookies, it does not
            keep your ip address, and each day is deleted after ten days.
          </p>
          <p className="mt-[4vw] md:mt-[1.4vw]">
            {ADDRESS_LINES.join(", ")}{" "}
            <a href={mailto()} className="underline underline-offset-4">
              {EMAIL_TEXT}
            </a>
          </p>
          <CookieSettingsLink />
          <p className="mt-[8vw] text-[#767676] md:mt-[3vw]">
            the vehicle drawing in the menu is based on{" "}
            <a href="https://sketchfab.com/3d-models/suzuki-gypsy-90c46d6c3f6344d782191663b67f7a92" className="underline underline-offset-4">
              Suzuki Gypsy
            </a>{" "}
            by Nieve5677, used and adapted under{" "}
            <a href="https://creativecommons.org/licenses/by/4.0/" className="underline underline-offset-4">
              CC BY 4.0
            </a>
            .
          </p>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
