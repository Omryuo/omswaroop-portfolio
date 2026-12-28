# Maintaining this portfolio

A practical guide for updating the site after it's deployed. It's built with
**Next.js 16 (App Router), React 19, TypeScript, Tailwind v4, Framer Motion**,
deployed on **Vercel**.

---

## The everyday loop

1. Edit files.
2. Preview locally: `npm run dev` → http://localhost:3000
3. Commit and push:
   ```bash
   git add -A
   git commit -m "describe the change"
   git push
   ```
4. Vercel auto-deploys the `main` branch to production. Any other branch gets its own
   preview URL, which is handy for trying something before it goes live.

Commands you'll use:

| Command | When |
| --- | --- |
| `npm install` | After pulling changes or adding a dependency |
| `npm run dev` | Local development with hot reload |
| `npm run build` | **Always run before deploying** — it's your safety net |
| `npm start` | Run the production build (Node hosts only) |

> If `npm run build` fails locally, the Vercel deploy will fail too — and your live site
> just stays on the last good version. So building locally first is the guardrail.

---

## Where content lives (edit data, not layout)

Almost every content change is a small edit to one of these:

| I want to change... | Edit this |
| --- | --- |
| Projects (cards + case-study pages) | `src/lib/data.ts` → `projects` |
| Research / publications | `src/lib/data.ts` → `research` |
| Skills | `src/lib/data.ts` → `skillGroups` |
| Certifications (after a renewal, update `expires`) | `src/lib/certifications.ts` |
| Timeline milestones | `src/components/timeline.tsx` → the `milestones` array (inline at the top) |
| Name, role, email, social links, resume path, contact form ID | `src/lib/site.ts` |
| Resume PDF | replace `public/Omswaroop_TM_Resume.pdf` (keep the filename) |
| Colors, fonts, spacing tokens | `src/app/globals.css` → the `@theme` block |
| Share/preview image | replace `public/og-image.png` (1200×630) |
| Site domain (canonical + OG + schema) | `src/lib/site.ts` → `url` |

Note: the timeline section carries `id="experience"`, so the nav's "Experience" link
(`/#experience`) scrolls to it — keep that id if you rename things.

---

## Environment variables

Set these in Vercel → Project → Settings → Environment Variables (Production), or in a
local `.env` file for development. See `.env.example` for the full notes.

| Variable | Required? | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_FORMSPREE_ID` | Optional | Overrides the contact form's Formspree ID (`formspreeId` in `src/lib/site.ts`). |

After adding or changing any env var on Vercel, you must **redeploy** for it to apply.

---

## Updating dependencies

Every month or two:

```bash
npm outdated          # see what's behind
npm update            # safe minor/patch bumps
npm run build         # verify nothing broke
```

Bump major versions deliberately (read the changelog), and always finish with a local
build before pushing.

---

## Troubleshooting

| Symptom | Fix |
| --- | --- |
| Vercel deploy fails | Run `npm run build` locally and read the error; fix, then push again. |
| Wrong link/image when sharing on LinkedIn | Set `site.url` in `src/lib/site.ts` to the live domain, then redeploy. |
| Contact form shows "Something went wrong" | Check the form at formspree.io: the monthly limit, spam settings, or whether it was deleted. |
| Contact form opens an email client instead of submitting | That's the fallback — set `formspreeId` in `src/lib/site.ts`. |

---

## Project map

```
src/
  app/
    page.tsx                 Landing page composition
    layout.tsx               Metadata, fonts, analytics, background
    globals.css              Design tokens (@theme), animations
    projects/                /projects and /projects/[slug]
    research/                /research and /research/[slug]
    certifications/          /certifications (the home page shows tiles linking here)
  components/                Hero, timeline, cards, button, etc.
  lib/
    data.ts                  Projects, research, skills
    certifications.ts        Certifications (shown in the order listed) and expiry logic
    site.ts                  Identity, links, site.url
    og.tsx                   Dynamic OG image card
  og-fonts/                  Fonts bundled for OG generation
public/                      Resume PDF, og-image.png, static assets
.env.example                 Documented environment variables
```
