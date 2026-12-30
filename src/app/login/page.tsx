import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/admin/login-form";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { isSignedIn } from "@/lib/auth";

export const metadata: Metadata = { title: "Log in", robots: { index: false, follow: false } };

// Anyone already signed in goes straight to the admin area.
async function SkipIfSignedIn() {
  if (await isSignedIn()) redirect("/admin");
  return null;
}

export default function LoginPage() {
  return (
    <div className="on-light relative flex min-h-screen flex-col bg-[var(--ground)] text-black">
      <SiteHeader />
      <main className="te-page flex flex-1 flex-col items-center pt-[34vw] pb-[20vw] text-center md:pt-[max(9.6vw,92px)] md:pb-[8vw]">
        <h1 className="light uppercase text-[5.4vw] leading-[6.4vw] md:text-[min(2.45vw,40px)] md:leading-[min(3.1vw,51px)]">log in</h1>
        <p className="light mt-3 mb-10 text-sm text-[#4d4d4d]">for harmay staff, to manage what the site shows.</p>
        <LoginForm />
        <Suspense fallback={null}>
          <SkipIfSignedIn />
        </Suspense>
      </main>
      <SiteFooter />
    </div>
  );
}
