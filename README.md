# Harmay Industries Pvt. Ltd.

Company site for Harmay Industries Pvt. Ltd.: autonomous systems and robotics for defence. The design follows the Bramer site, without the hero video.

## Before launch

- `src/lib/site.ts`: add the email and address. The enquiry form stays off until there is an email.
- The iDEX logo in `src/components/hero.tsx`: add other backers beside it only once they are confirmed and agree to be shown.
- `src/components/ratha-section.tsx`: the pictures are a concept made by `scripts/ugv-render.py`, and the four loads are a draft. Confirm the loads, and swap in real pictures.
- `src/components/product-blocks.tsx`: check the draft text. The sutra map is made up, by `scripts/sutra-map.py`; swap in a real screen.
- `/autonomy`, `/platforms` and `/company` are linked but not built, so they show the page-not-found screen.
- The nav list is in `src/lib/nav.ts`. Working product names: flint (autonomy kit), ratha (high-mobility UGV), sutra (command software).

## Stack

Next.js 16 (App Router), TypeScript, Tailwind CSS v4 and the Inter typeface.

## Run locally

```bash
npm install
```

```bash
npm run dev
```

The dev server listens on port **4827**.

## Admin area

Staff sign in at `/login` to manage research entries, downloads and job roles, and to read the visitor log. On Vercel, connect an **Upstash Redis** database under the project's Storage tab, then set:

| Name | Purpose |
| --- | --- |
| `ADMIN_PASSWORD_HASH` | Required. `salt:hash` (hex) of the admin password, made with scrypt (32-byte key). |
| `ADMIN_USER` | The admin id. Defaults to `admin`. |
| `SESSION_SECRET` | Secret used to sign sessions. Defaults to the database token. |

To make a password hash:

```bash
node -e 'const c=require("crypto"),s=c.randomBytes(16);console.log(s.toString("hex")+":"+c.scryptSync(process.argv[1],s,32).toString("hex"))' 'your password'
```
- The hero is a simulated lidar drive, drawn live by `src/components/lidar-drive.tsx`. It stands in until there is real footage; the film goes in its place in `src/components/hero.tsx`.
- The vehicle in the flint section is a set of photographs in `public/images/kit`: 24 that it turns through and 5 close-ups. `scripts/gypsy-render.py` makes them with Blender from a Sketchfab model, and `scripts/gypsy-pack.py` copies them in and writes `src/lib/kit-outlines.json`, where the amber boxes get their places. The model is CC BY 4.0, so keep the credit in that section. The kit itself, its parts and their wording are drafts, in `src/lib/kit.ts` and the render script.
- The row under it, "one kit, many vehicles", is in `src/components/fits-section.tsx`, with its line drawings in `src/components/vehicle-drawings.tsx`. The types and wording are drafts too.
- The display and sign letters are drawn in `src/lib/lettering.ts`. A letter missing there shows as a gap.
