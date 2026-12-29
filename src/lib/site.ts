/**
 * Company details used across the site. Fill these in before launch.
 * While a value is empty the site shows a "to be added" marker in its place,
 * and the enquiry form stays off until there is an email to send to.
 */
export const COMPANY = "Harmay Industries Pvt. Ltd.";
export const EMAIL: string = "";
export const ADDRESS: string[] = [];

export const EMAIL_TEXT = EMAIL || "[ email, to be added ]";
export const ADDRESS_LINES = ADDRESS.length > 0 ? ADDRESS : ["[ address, to be added ]"];

/** A mailto link, or undefined while there is no email address. */
export function mailto(subject?: string): string | undefined {
  if (!EMAIL) return undefined;
  return `mailto:${EMAIL}${subject ? `?subject=${encodeURIComponent(subject)}` : ""}`;
}
