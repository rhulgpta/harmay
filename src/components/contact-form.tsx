"use client";

import { useState } from "react";
import { EMAIL } from "@/lib/site";

const interests = ["a pilot", "unmanned systems", "surveillance", "sensors", "research", "open roles", "something else"];

// On desktop: white boxes with a hairline border and square corners. On phones: soft pale boxes with
// rounded corners and no border (--radius-te is rounded on phones and zero on desktop).
// The label sits in the box as grey text and shrinks to the top edge once the field is in use;
// the border turns black while the field has focus.
const box =
  "relative block w-full rounded-[var(--radius-te)] border border-transparent bg-[#f5f5f5] text-black md:border-[#cccccc] md:bg-white focus-within:border-black focus-within:shadow-[inset_0_0_0_1px_#000]";
const control =
  "peer light block w-full bg-transparent px-[4vw] pt-[5.4vw] pb-[1.6vw] text-[4.6vw] leading-[6vw] outline-none md:px-[1.5vw] md:pt-[1.75vw] md:pb-[0.45vw] md:text-[min(1.5vw,19px)] md:leading-[min(2vw,25px)]";
const floating =
  "light pointer-events-none absolute left-[4vw] top-[4vw] text-[4.6vw] leading-[6vw] text-[#767676] transition-all duration-150 md:left-[1.5vw] md:top-[1.3vw] md:text-[min(1.5vw,19px)] md:leading-[min(2vw,25px)] " +
  "peer-focus:top-[1.4vw] peer-focus:text-[2.8vw] peer-focus:leading-[3.6vw] md:peer-focus:top-[0.4vw] md:peer-focus:text-[0.85vw] md:peer-focus:leading-[1.2vw] " +
  "peer-[:not(:placeholder-shown)]:top-[1.4vw] peer-[:not(:placeholder-shown)]:text-[2.8vw] peer-[:not(:placeholder-shown)]:leading-[3.6vw] md:peer-[:not(:placeholder-shown)]:top-[0.4vw] md:peer-[:not(:placeholder-shown)]:text-[0.85vw] md:peer-[:not(:placeholder-shown)]:leading-[1.2vw]";
const small = "light block text-[2.8vw] leading-[3.6vw] text-[#767676] md:text-[min(0.85vw,13px)] md:leading-[min(1.2vw,18px)]";

function Field({ label, multiline, ...props }: { label: string; multiline?: boolean; name: string; type?: string; required?: boolean; autoComplete?: string }) {
  return (
    <label className={box}>
      {/* The single space placeholder lets the label know when the field is empty. */}
      {multiline ? <textarea {...props} rows={5} placeholder=" " className={`${control} resize-y`} /> : <input {...props} placeholder=" " className={control} />}
      <span className={floating}>{label}</span>
    </label>
  );
}

/**
 * There is no mail server behind the site, so the form writes the message into
 * the visitor's own email app, addressed to Harmay, and they press send there.
 */
export function ContactForm() {
  const [opened, setOpened] = useState(false);

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const get = (k: string) => String(data.get(k) ?? "").trim();
    const subject = `Enquiry about ${get("interest")} from ${get("name")}`;
    const lines = [get("message"), "", `Name: ${get("name")}`];
    if (get("organisation")) lines.push(`Organisation: ${get("organisation")}`);
    lines.push(`Email: ${get("email")}`);
    const body = lines.join("\n");
    window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setOpened(true);
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-[4vw] md:gap-[1.5vw]">
      <div className="grid gap-[4vw] md:grid-cols-2 md:gap-[1.5vw]">
        <Field name="name" label="name" required autoComplete="name" />
        <Field name="organisation" label="organisation (optional)" autoComplete="organization" />
      </div>
      <div className="grid gap-[4vw] md:grid-cols-2 md:gap-[1.5vw]">
        <Field name="email" label="email" type="email" required autoComplete="email" />
        <label className={`${box} cursor-pointer px-[4vw] pt-[1.4vw] pb-[1.6vw] md:px-[1.5vw] md:pt-[0.4vw] md:pb-[0.45vw]`}>
          <span className={small}>i am asking about</span>
          <select
            name="interest"
            defaultValue={interests[0]}
            className="light block w-full cursor-pointer appearance-none bg-transparent text-[4.6vw] leading-[6vw] outline-none md:text-[min(1.5vw,19px)] md:leading-[min(2.15vw,27px)]"
          >
            {interests.map((i) => (
              <option key={i} value={i}>
                {i}
              </option>
            ))}
          </select>
          <svg aria-hidden viewBox="0 0 16 9" className="pointer-events-none absolute top-1/2 right-[4vw] w-[4vw] -translate-y-1/2 md:right-[1.5vw] md:w-[1.3vw]">
            <path d="M1 1 L8 8 L15 1" fill="none" stroke="currentColor" strokeWidth="1" vectorEffect="non-scaling-stroke" />
          </svg>
        </label>
      </div>
      <Field name="message" label="message" multiline required />
      <button
        type="submit"
        disabled={!EMAIL}
        className="light h-[16vw] w-full cursor-pointer rounded-[var(--radius-te)] bg-[#0f0e12] text-[5.4vw] text-white transition-colors hover:bg-[#272727] disabled:cursor-not-allowed disabled:opacity-50 md:h-[5.6vw] md:text-[min(1.9vw,26px)]"
      >
        send request
      </button>
      <p role="status" className="light text-[3.4vw] leading-[4.6vw] text-[#4d4d4d] md:text-[min(0.95vw,19px)] md:leading-[min(1.35vw,27px)]">
        {!EMAIL
          ? "this form opens once the contact email is added."
          : opened
          ? `your email app should now be open with the message ready. press send there, or write to ${EMAIL} directly.`
          : "this opens your email app with the message filled in. nothing is sent until you press send there."}
      </p>
    </form>
  );
}
