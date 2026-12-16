# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

delegated: React + TypeScript + Vite, shipped as an installable PWA (Add to Home Screen from Safari, full screen, works offline). Data lives on the phone in IndexedDB; every change is also backed up automatically to a small Cloudflare Worker (KV storage) under a random recovery code, with no login. The app itself is hosted on Cloudflare and deploys on every push to `main`. Chosen because the only user is one person on one iPhone, the gym has good reception but the app must still feel instant, and the owner already has a Cloudflare account.

## Users

One person: the owner's mother, a recent gym beginner, training on her own (no trainer) at a commercial gym full of Precor machines. She uses an iPhone 14 with Safari, standard text size, and rates herself 4/5 on comfort with technology. She opens the app between sets, standing next to a machine, phone in one hand, often a little out of breath. Her job: record each set (weight and reps) in seconds, see what she lifted last time and her best ever, and over weeks see that she is getting stronger.

Secondary: the owner (her child) builds and maintains the app, but does not need access to her data.

## Product Purpose

A personal training log that replaces memory and paper. It knows her one fixed program, pre-fills each set with what she did in the same set last time, shows her all-time record while she logs, celebrates when she beats it, and keeps an archive of every workout so progress is visible. Success: she logs every workout without help, never wonders "what did I do last time?", and enjoys watching the numbers climb.

## Positioning

Built for one person and one program: no accounts, no social feed, no plans to buy, no coaching. It speaks to her in Hebrew, in the feminine, by name of the app "אמא חזקה" (Strong Mom). Every number shown says exactly where it came from ("last workout, set 2").

## Operating Context

- Used mid-workout at the gym, under bright overhead lighting, in short bursts between sets; she picks exercises in whatever order the machines are free.
- Machines carry English names on their signs (Precor). Some have station numbers (e.g. leg press 8, seated row 19, cable station 23).
- After the workout she rates how strong she felt and may write a note; later, at home, she browses the archive and progress graphs.

## Capabilities and Constraints

Workout flow
- Explicit "start workout" and "finish workout" buttons. A workout left open is offered for closing the next time she opens the app. An accidental workout can be cancelled (with confirmation).
- One fixed program, currently 16 exercises (list below), each with a goal of 3 sets. Reps target is "close to failure" and is NOT tracked as a goal.
- She chooses the exercise freely; the chosen one becomes "now" and is clearly highlighted.
- "עשיתי סט" (I did a set) opens weight + reps entry: big +/− buttons in steps of 1, plus direct keyboard entry (decimals such as 2.5 allowed). Reps default to 0.
- Default weight for set N = weight of set N in the most recent earlier workout that included this exercise (skipping workouts where she did not do it). If that workout had no set N, use her previous set from today. First time ever: 0.
- While entering a set, show "last workout, set N: reps × weight (date)" — the source must be explicit — and "your record: weight × reps".
- Record = highest weight ever across all sets; ties broken by most reps at that weight. Beating it triggers a small celebration.
- Weight 0 shows as "משקל גוף" (bodyweight). Dumbbell weight is per single dumbbell. Units: kg only.
- Any set logged in the current workout can be edited or deleted without entering an edit mode. Once a workout is finished its sets are read-only (its rating and note can still be changed, and the whole workout can be deleted). One-off exercises can be added to the current workout only. Doing more than 3 sets is allowed.
- Finish: rate "how strong did I feel" (חלשה מאוד, חלשה, רגיל, חזקה, חזקה מאוד), optional free note, and an automatic summary (duration, exercises, sets, records broken). No other ratings.

Program editing
- An "edit" mode to add, remove, and reorder exercises. Add from a built-in bank of ~40 common exercises grouped by muscle, or create a custom one by name.
- Each exercise has a persistent personal note (e.g. "מושב בגובה 4"), editable any time.

Archive and progress
- All workouts by date (duration, sets, rating, note), each openable; the sets are shown read-only, the rating and note can be changed, and the workout can be deleted.
- Per-exercise page: at the top, a small looping animation of how the exercise is done (on the machine, the working muscles highlighted) beside the muscle map; then history, a graph of the heaviest weight per workout over time, and the record. Every built-in exercise has an animation; a custom exercise shows the muscle map alone.

Exercises (Hebrew name first, English as on the machine sign second)
1. כפיפת מרפקים עם משקולות — Dumbbell Bicep Curl
2. הרחקת כתפיים — Dumbbell Lateral Raise
3. קירוב ירכיים — Hip Adduction ("good girl")
4. הרחקת ירכיים — Hip Abduction ("bad girl")
5. פשיטת מרפקים בפולי — Cable Tricep Pushdown
6. פולי עליון — Lat Pulldown
7. לחיצת רגליים — Leg Press
8. סיבובי גו — Abdominal Rotation
9. פשיטת ברכיים — Leg Extension
10. כפיפת ברכיים — Leg Curl (seated)
11. לחיצת כתפיים במכונה — Shoulder Press (machine)
12. חתירה בישיבה — Seated Row (machine)
13. לחיצת חזה במכונה — Chest Press (machine)
14. פשיטת גב — Back Extension (currently bodyweight)
15. כפיפות בטן במכונה — Abdominal Crunch (machine: seated, hands on the handles in front of the chin)
16. פשיטת מרפקים עם משקולות — Dumbbell Overhead Tricep Extension (standing, a dumbbell in each hand, lowered behind the head and pressed back up)

The last two were added after she started using the app; a phone that saved the 14-exercise program gets them at the end of it (store v2 migration, also applied when an older backup is restored), unless she already added them.

Explicitly not wanted: rest timer, reps targets, accounts/login, data access for anyone else.

## Brand Commitments

- Name: "אמא חזקה". Hebrew only, right-to-left, addressing her in the feminine.
- Feel: calm and clean, one primary colour. She can change the accent colour and light/dark/system theme in settings (default follows the phone).
- Every exercise shows its name and a small illustration of the muscles it works (body figure with the working muscles highlighted). Not photos.
- Home-screen icon: gym-related, warm, something she will like.

## Evidence on Hand

- Exercise list from the owner (above).
- Photos of the gym's machine signs (Precor: Abdominal, Leg Curl, Shoulder Press, Multi-Station Lat Pulldown, Leg Extension, Seated Row #19, cable station #23, Leg Press #8). Reference only; not shipped.
- No real workout history yet; mockups use clearly synthetic sample data.

## Product Principles

1. Logging a set takes seconds and one hand: big targets, smart defaults, no modes.
2. Every number explains itself: where it came from and when.
3. Progress is the reward: records and trends are visible and celebrated, quietly.
4. Nothing to set up, nothing to lose: works offline, backs itself up.
5. One person's tool: her program, her language, her pace.

## Accessibility & Inclusion

- Large touch targets (≥ 48 px, primary actions larger) for use mid-exercise.
- WCAG AA contrast in both light and dark themes; respects Dynamic Type-style text scaling and reduced-motion settings.
