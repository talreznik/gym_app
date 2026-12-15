# אמא חזקה: project notes for Claude

- **Product spec:** `PRODUCT.md` holds every confirmed product decision. Read it before changing behaviour, and keep it current when the owner confirms a change.
- **Design system:** `DESIGN.md` (+ `.impeccable/design.json`) and the design skills in `.claude/skills/` (Impeccable, Emil Kowalski's skills). Use them for any UI work.
- **Talk to the owner in Hebrew.** The app UI is Hebrew only, RTL, and addresses the user (the owner's mother) in the feminine.
- **Workflow:** large changes go on a branch; Cloudflare builds a preview URL for it, the owner checks it, then it is merged to `main`. Small fixes may go straight to `main`. Every push to `main` deploys to her phone.
- **Data safety:** her workout history lives in IndexedDB on her phone (zustand `persist`, key `ima-hazaka`, `version` in `src/data/store.ts`). Any schema change needs a `migrate` step that keeps existing data; never ship a change that could wipe it. Backups go to the Worker (`worker/index.ts`) keyed by her recovery code.
- **Demo data** (`src/dev/fixtures.ts`) loads only on the dev server with `?demo=` or in a `VITE_DEMO` build, and is never persisted.

## Production

- Live at https://gym-app.tal-schedule.workers.dev (Cloudflare Worker `gym-app`, KV namespace `gym-app-backups`). Cloudflare Workers Builds deploys every push to `main`.
- `wrangler.jsonc` runs `npm run build` on deploy (and `wrangler dev` reruns it on changes): don't run a separate build while `wrangler dev` is running, they collide.
- Don't add a `.node-version`: Cloudflare then downloads Node during build init and the build timed out. The preinstalled default works.

## Map

- `src/data/` store, logic (defaults, records), backup client, formatting, exercise bank and muscles
- `src/screens/` one file per screen or sheet; `src/components/` shared pieces (MuscleFigure, Stamp, SetGrid, Stepper, Sheet)
- `src/ui/nav.ts` hash router with View Transition push/pop; `src/ui/haptics.ts`
- `src/styles/` tokens (one ink set at runtime via `--ink-*`), base, app
- `worker/` Cloudflare Worker: static assets + `/api/backup/:code` on KV

## Commands

- `npm run dev`, `npm run preview` (build + local Worker), `npm run typecheck`, `npm run format`, `npm run e2e` (against `npm run preview`, 48 checks in three suites)
