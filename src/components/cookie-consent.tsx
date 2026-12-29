"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useSyncExternalStore } from "react";

const STORAGE_KEY = "harmay-cookie-consent";
const OPEN_EVENT = "harmay-open-cookies";
const AMBER = "#f5b400";

type Choice = {
  performance: boolean;
  marketing: boolean;
};

const TRIANGLE =
  "M227.4 44.6 A26 26 0 0 1 272.6 44.6 L472.9 396.1 A26 26 0 0 1 450.3 435 L49.7 435 A26 26 0 0 1 27.1 396.1 Z";

let revision = 0;

function subscribe(onChange: () => void) {
  window.addEventListener(OPEN_EVENT, onChange);
  return () => window.removeEventListener(OPEN_EVENT, onChange);
}

function getSnapshot() {
  return `${revision}|${localStorage.getItem(STORAGE_KEY) ?? ""}`;
}

function notify() {
  window.dispatchEvent(new Event(OPEN_EVENT));
}

function choiceFrom(snapshot: string): Choice | null {
  const raw = snapshot.slice(snapshot.indexOf("|") + 1);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<Choice>;
    if (typeof parsed.performance !== "boolean" || typeof parsed.marketing !== "boolean") return null;
    return { performance: parsed.performance, marketing: parsed.marketing };
  } catch {
    return null;
  }
}

function writeChoice(choice: Choice) {
  revision = 0;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(choice));
  notify();
}

export function CookieSettingsLink() {
  return (
    <button
      type="button"
      className="fs-20 light mt-[6vw] cursor-pointer underline underline-offset-4 md:mt-[2vw]"
      onClick={() => {
        revision += 1;
        notify();
      }}
    >
      modify cookie settings
    </button>
  );
}

export function CookieConsent() {
  const pathname = usePathname();
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, () => "ssr");
  const stored = snapshot === "ssr" ? null : choiceFrom(snapshot);
  const forced = snapshot !== "ssr" && Number(snapshot.slice(0, snapshot.indexOf("|"))) > 0;
  const open = snapshot !== "ssr" && (stored == null || forced);
  const [panel, setPanel] = useState<{ key: string; mode: "main" | "settings" } | null>(null);
  const [draftState, setDraftState] = useState<{ key: string; choice: Choice } | null>(null);
  const settings = (panel?.key === snapshot ? panel.mode : forced ? "settings" : "main") === "settings";
  const draft =
    draftState?.key === snapshot ? draftState.choice : (stored ?? { performance: false, marketing: false });

  function acceptAll() {
    writeChoice({ performance: true, marketing: true });
  }

  function save() {
    writeChoice(draft);
  }

  // Staff pages are not part of the public site, so the notice stays out of the way there.
  if (!open || pathname.startsWith("/admin")) return null;

  return (
    <div className="@container pointer-events-none fixed bottom-3 left-3 z-[60] w-[min(80vw,19.2rem)] sm:bottom-5 sm:left-5">
      <div className="relative aspect-[500/440]" role="dialog" aria-label="Cookies">
        <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 500 440" aria-hidden>
          <path d={TRIANGLE} fill={AMBER} className="pointer-events-auto" />
        </svg>

        <div className="pointer-events-none absolute inset-x-[11%] top-[16%] bottom-[6.5%] flex flex-col items-center justify-end text-center text-black">
          <HandMark />

          {settings ? (
            <ul className="mt-[2.4cqw] flex w-full max-w-[58cqw] flex-col justify-center gap-[1.4cqw] text-left text-[min(14px,3.3cqw)] leading-none font-light">
              <li className="flex items-center justify-between">
                <span>required</span>
                <span>on</span>
              </li>
              <li>
                <button
                  type="button"
                  className="pointer-events-auto flex w-full cursor-pointer items-center justify-between"
                  aria-pressed={draft.performance}
                  onClick={() =>
                    setDraftState({
                      key: snapshot,
                      choice: { ...draft, performance: !draft.performance },
                    })
                  }
                >
                  <span>performance</span>
                  <span className={draft.performance ? "underline underline-offset-2" : undefined}>
                    {draft.performance ? "on" : "off"}
                  </span>
                </button>
              </li>
              <li>
                <button
                  type="button"
                  className="pointer-events-auto flex w-full cursor-pointer items-center justify-between"
                  aria-pressed={draft.marketing}
                  onClick={() =>
                    setDraftState({
                      key: snapshot,
                      choice: { ...draft, marketing: !draft.marketing },
                    })
                  }
                >
                  <span>marketing</span>
                  <span className={draft.marketing ? "underline underline-offset-2" : undefined}>
                    {draft.marketing ? "on" : "off"}
                  </span>
                </button>
              </li>
            </ul>
          ) : (
            <p className="mt-[2.4cqw] w-full max-w-[70cqw] text-[min(14px,3.15cqw)] leading-[1.35] font-light">
              we use required, performance
              <br />
              and marketing cookies to measure,
              <br />
              analyze and personalize your experience.
              <br />
              read more in our{" "}
              <Link href="/privacy" className="pointer-events-auto underline underline-offset-2">
                privacy policy
              </Link>
              .
              <br />
              modify your settings
            </p>
          )}

          <div className="pointer-events-auto mt-[3.2cqw] flex w-full gap-[1.8cqw]">
            {settings ? (
              <button type="button" className={ghostButton} onClick={() => setPanel({ key: snapshot, mode: "main" })}>
                back
              </button>
            ) : (
              <button type="button" className={ghostButton} onClick={() => setPanel({ key: snapshot, mode: "settings" })}>
                settings
              </button>
            )}
            <button type="button" className={solidButton} onClick={settings ? save : acceptAll}>
              {settings ? "save" : "accept all"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// Pill buttons: 'settings' outlined, the main action solid.
const buttonBase =
  "inline-flex h-[9.4cqw] flex-1 cursor-pointer items-center justify-center rounded-full border border-black px-[1.6cqw] text-[min(17px,4cqw)] leading-none font-light transition-colors";

const ghostButton = `${buttonBase} bg-transparent text-black hover:bg-black hover:text-[#f5b400]`;

const solidButton = `${buttonBase} bg-black text-[#f5b400] hover:bg-transparent hover:text-black`;

// The open-hand graphic supplied for the triangle, traced to a single outline.
const HAND =
  "M87.2 100.1 C87.2 100.0 82.8 94.2 75.6 84.9 C71.1 79.0 71.3 79.6 73.0 75.6 C75.5 69.9 77.1 62.8 77.7 55.2 C78.0 52.0 78.0 52.0 80.2 49.5 C81.1 48.4 83.3 45.9 85.1 43.8 C94.7 32.7 94.5 32.9 94.5 31.0 C94.5 28.5 92.8 26.7 90.3 26.7 C88.1 26.7 88.0 26.8 80.1 35.3 C78.0 37.5 76.1 39.7 75.8 40.1 C73.9 42.2 70.7 41.9 69.5 39.4 C69.0 38.2 69.0 37.5 69.8 34.8 C74.6 17.6 76.3 10.9 76.3 9.6 C76.4 3.5 68.4 2.0 65.9 7.6 C65.6 8.2 64.1 13.6 62.6 19.5 C58.5 35.6 58.8 34.6 57.3 35.7 C55.8 36.8 54.0 36.7 52.5 35.4 C51.3 34.3 51.3 34.1 51.1 22.2 C51.0 6.8 50.8 4.4 50.2 3.0 C47.7 -1.7 40.9 -0.7 39.9 4.6 C39.8 5.5 40.2 20.6 40.7 31.0 C40.9 35.5 40.0 36.8 36.7 36.6 C35.7 36.5 34.9 35.5 28.8 26.2 C22.1 16.0 21.5 15.2 20.0 14.5 C16.3 12.7 11.7 15.8 12.0 19.7 C12.2 21.7 12.6 22.3 20.6 34.3 C24.8 40.6 28.4 46.2 28.7 46.7 C29.2 48.1 29.3 58.9 28.8 59.9 C27.8 61.7 26.0 63.0 25.2 62.6 C25.0 62.5 23.5 61.0 21.9 59.2 C18.8 55.7 17.7 54.7 16.6 54.2 C15.6 53.8 7.6 51.5 6.2 51.2 C2.3 50.5 -0.8 53.7 0.2 57.4 C0.6 58.9 1.8 59.8 8.5 63.4 C15.8 67.5 14.1 66.0 23.0 76.6 C31.4 86.5 31.2 86.4 34.7 86.9 C42.2 88.0 44.9 89.6 50.0 96.0 C51.8 98.2 53.3 100.0 53.5 100.1 C54.0 100.2 87.2 100.2 87.2 100.1 Z";

function HandMark() {
  return (
    <svg viewBox="0 0 95 100" className="h-[25cqw] w-auto shrink-0 text-black" aria-hidden>
      <path d={HAND} fill="currentColor" />
    </svg>
  );
}
