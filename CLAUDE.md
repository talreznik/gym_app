# אמא חזקה: project notes for Claude

- **Product spec:** `PRODUCT.md` holds every confirmed product decision. Read it before changing behaviour, and keep it current when the owner confirms a change.
- **Design system:** `DESIGN.md` (once written) and the design skills in `.claude/skills/` (Impeccable, Emil Kowalski's skills). Use them for any UI work.
- **Talk to the owner in Hebrew.** The app UI is Hebrew only, RTL, and addresses the user (the owner's mother) in the feminine.
- **Workflow:** large changes go on a branch with a Cloudflare preview link for the owner to check before merging to `main`; small fixes may go straight to `main`. Every push to `main` deploys to her phone.
- **Data safety:** her workout history lives in IndexedDB on her phone. Any change to the data schema needs a migration that keeps existing data; never ship a change that could wipe it.
