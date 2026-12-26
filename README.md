# Noushad Alam — Portfolio Website

One website, **7 designs**, one button. Every press of the design button
(bottom-right, with a 1/7 counter) cycles to the next design. No date/day
rotation, no light/dark toggle — each design has one fixed look:

1. Swiss Grid (red/white/black) · 2. Brutalist (black/white) ·
3. Retro Terminal (dark green phosphor) · 4. Paper Collage (zine) ·
5. Cream Editorial (light) · 6. Bento Pop (light) ·
7. Cinematic Navy (dark navy / cobalt / chartreuse)

The site opens on design 1 (Swiss Grid) on every load — there is no
remembered-design restore. Stats in every design: 6 selected projects,
3 fields, 21 smart contracts, 152 passing tests (KUCIP separately has
152 satellite-checked planting points). Download CV is always visible:
an uploaded CV from Admin > Site Content wins, otherwise a generated
CV PDF is served from `/api/cv`.

> Local dev note: the small Next.js dev-tools button at the bottom-left
> only exists in `npm run dev`. It disappears in the production build
> (`npm run build` + `npm run start`) and on the deployed site.

All content — projects, skills, experience, education, certifications,
about/hero text, photo, CV, contact details — lives in **one database** and
is edited from the **admin panel**. Change it once, all 7 designs update.
No Firebase, no code edits for content.

Every selected project has a **code-rendered animated diagram** of how it
works (escrow flow, satellite → tree, cross-chain transfer, pipeline flows).
Uploading a screenshot or video in the admin panel replaces the animation.

## Stack (all free)

- **Next.js 15** (App Router, TypeScript) + **Tailwind CSS 4**
- **Prisma + SQLite** locally (zero setup). Schema is portable to Postgres
  for deployment (free Supabase/Neon) — see below.
- **Admin auth:** one password from an env variable + signed httpOnly
  session cookie. No third-party auth service.
- **Email:** contact form always saves to the database + admin inbox.
  With the old portfolio's free **EmailJS** keys (or a free Resend key) it also emails you. Without a key, no
  email is sent and none is faked (inbox shows "inbox only").

## Run it locally

```bash
npm install
cp .env.example .env        # then edit .env (see below)
npm run db:setup            # create SQLite DB + seed all content
npm run dev                 # http://localhost:3000
```

Production check:

```bash
npm run build
npm run start
```

## Environment variables (.env)

| Variable | What it is |
|---|---|
| `DATABASE_URL` | `file:./dev.db` locally; Postgres URL when deployed |
| `ADMIN_PASSWORD` | **Change this.** The admin panel password |
| `SESSION_SECRET` | **Change this.** Long random string signing the session cookie |
| `RESEND_API_KEY` | Optional free key from https://resend.com — enables email |
| `CONTACT_EMAIL_TO` | Where contact emails land (`alamnoushad081@gmail.com`) |
| `CONTACT_EMAIL_FROM` | Sender; keep `onboarding@resend.dev` until you verify a domain in Resend |

### Turning email on (2 minutes, free)

1. Sign up at https://resend.com (free tier is plenty for a portfolio).
2. Create an API key, paste it into `.env` as `RESEND_API_KEY="re_..."`.
3. Restart the server. New contact messages now arrive by email **and**
   stay in the admin inbox (marked "emailed").
4. Optional later: verify your own domain in Resend and change
   `CONTACT_EMAIL_FROM` to e.g. `Portfolio <hello@yourdomain>`.

## Admin panel

Go to **`/admin`** and log in with `ADMIN_PASSWORD`.

- **Dashboard** — counts + latest messages
- **Projects** — add/edit/delete; title, field, description, tech stack,
  live/code links, **screenshot upload**, **video upload or YouTube/Vimeo
  link**, Featured (Selected Work) vs archive, order
- **Skills / Experience / Education / Certifications** — full CRUD
- **Site Content** — name, tagline, hero intro, about + bullets, email,
  socials, availability, **photo upload**, **CV PDF upload/replace**
  (uploaded CV wins; otherwise the generated CV at /api/cv downloads)
- **Inbox** — read/unread, reply by email, delete; shows whether an email
  copy was actually sent

Uploads are validated (images ≤ 8 MB, videos ≤ 100 MB, CV PDF ≤ 10 MB)
and stored in `public/uploads/`, served by `app/uploads/[file]/route.ts`.

## How the 7-design performance works

The site does **not** load 7 websites. Content is fetched once from the
database on the server and shared. Each design is a separate
dynamically-imported JavaScript chunk (`next/dynamic` in
`components/DesignSwitcher.tsx`): only the **active** design's code is
downloaded and rendered; pressing the button loads the next chunk on
demand (small, cached after first view) with no data refetch.  The site always opens on design 1 (Swiss Grid). Animated project diagrams are pure SVG/CSS, pause when
off-screen, and respect `prefers-reduced-motion`.

## Deploy free (Vercel + Supabase) — when you decide

Nothing is deployed yet; this is the path when you say go:

1. **Database:** create a free Postgres project at https://supabase.com,
   copy its connection string.
2. In `prisma/schema.prisma` change `provider = "sqlite"` to
   `provider = "postgresql"`. Set `DATABASE_URL` to the Supabase string.
   Run `npx prisma db push && npm run db:seed` once against it.
3. **Uploads:** Vercel's filesystem is read-only, so switch
   `app/api/admin/upload/route.ts` to a free cloud store (Vercel Blob
   free tier, Cloudinary free, or Supabase Storage). The route is the
   only file that changes; URLs stored in the DB stay the same shape.
4. **Vercel:** import the repo at https://vercel.com, add the env vars
   above (real `ADMIN_PASSWORD`, `SESSION_SECRET`, `RESEND_API_KEY`),
   deploy. Build command is already `prisma generate && next build`.
5. Point your domain at the Vercel project.

## Project structure

```
app/page.tsx                  Homepage (server-rendered from DB)
components/DesignSwitcher.tsx 7-design button + lazy design chunks
components/designs/           The 7 designs + shared pieces
components/designs/ProjectAnimation.tsx  Animated diagram per project
app/admin/                    Admin panel (login, CRUD, inbox, content)
app/api/contact/              Contact form (save + optional email)
app/api/admin/                Login, generic CRUD, settings, upload
lib/                          db, auth, email, data, types
prisma/schema.prisma          Database models
prisma/seed.ts                All starting content
```

## Content rules baked in

No location anywhere, no public phone number, no final-year/freelancing
claims, FUUAST, hero is identity-only (no single project's numbers),
6 selected projects up front with the rest in a More Builds archive,
balanced bullet About/Experience.


## Final v3 notes

- Design 7 (Cinematic) is a faithful port of the approved jaw-dropping
  preview: preloader count, split-letter hero entry replaying on every
  switch into it, canvas waves, scramble role, sticky sideways work
  stage, boxes and motion exactly as previewed. Fixed dark navy.
- Every design: project hover/tap/focus reveals the animated picture
  (scale + clip shine + badge), entry animation on switch, preview
  strip at the bottom auto-scrolls and click-switches.
- Email: EmailJS first (old portfolio keys), Resend fallback; messages
  always saved to the admin inbox either way.
- SEO: metadata, Open Graph, Twitter card, favicon, robots, sitemap.
