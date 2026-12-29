import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { Suspense } from "react";
import { CookieConsent } from "@/components/cookie-consent";
import { VisitBeacon } from "@/components/visit-beacon";
import "./globals.css";

// 100 for large type, 300 for small type, and 200 for the page names in the nav and footer.
const inter = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["100", "200", "300"],
});

export const metadata: Metadata = {
  title: { default: "Harmay Industries Pvt. Ltd.", template: "%s | Harmay Industries" },
  description:
    "Harmay Industries Pvt. Ltd. builds autonomous systems and robotics for defence.",
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} antialiased`}>
      <body className="min-h-screen overflow-x-hidden">
        {children}
        <Suspense fallback={null}>
          <CookieConsent />
          <VisitBeacon />
        </Suspense>
      </body>
    </html>
  );
}
