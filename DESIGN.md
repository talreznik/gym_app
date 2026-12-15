---
name: אמא חזקה
description: A calm Hebrew gym log for one person, where every personal record is issued as a postage stamp.
colors:
  ink: "oklch(0.46 0.085 168)"
  ink-press: "oklch(0.40 0.085 168)"
  ink-text: "oklch(0.42 0.085 168)"
  ink-tint: "oklch(0.955 0.024 168)"
  ink-tint-strong: "oklch(0.915 0.038 168)"
  ink-wash: "oklch(0.80 0.051 168)"
  on-ink: "oklch(0.99 0.004 168)"
  paper-ground: "oklch(0.972 0.006 168)"
  paper-surface: "oklch(0.997 0.002 168)"
  paper-sunk: "oklch(0.955 0.006 168)"
  text: "oklch(0.24 0.014 168)"
  text-muted: "oklch(0.46 0.016 168)"
  text-faint: "oklch(0.545 0.012 168)"
  hairline: "oklch(0.905 0.008 168)"
  hairline-strong: "oklch(0.82 0.01 168)"
  figure: "oklch(0.885 0.01 168)"
  danger: "oklch(0.52 0.18 25)"
  stamp-paper: "oklch(0.99 0.006 168)"
  album-ground: "oklch(0.165 0.006 168)"
  album-surface: "oklch(0.215 0.008 168)"
  album-band: "oklch(0.34 0.06 168)"
  ink-night: "oklch(0.76 0.072 168)"
typography:
  display:
    fontFamily: "Rubik Variable, -apple-system, system-ui, sans-serif"
    fontSize: "1.875rem"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "-0.015em"
  headline:
    fontFamily: "Rubik Variable, -apple-system, system-ui, sans-serif"
    fontSize: "1.625rem"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "-0.01em"
  title:
    fontFamily: "Rubik Variable, -apple-system, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 600
    lineHeight: 1.25
  body:
    fontFamily: "Rubik Variable, -apple-system, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.45
  label:
    fontFamily: "Rubik Variable, -apple-system, system-ui, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 600
    lineHeight: 1.2
  numeral:
    fontFamily: "Rubik Variable, -apple-system, system-ui, sans-serif"
    fontSize: "2.875rem"
    fontWeight: 600
    lineHeight: 1.1
    fontFeature: "tnum"
  stamp-denomination:
    fontFamily: "Frank Ruhl Libre Variable, Georgia, serif"
    fontSize: "1.875rem"
    fontWeight: 800
    lineHeight: 1
rounded:
  sm: "10px"
  md: "14px"
  card: "18px"
  lg: "20px"
  sheet: "26px"
  pill: "999px"
spacing:
  "1": "4px"
  "2": "8px"
  "3": "12px"
  "4": "16px"
  "5": "20px"
  "6": "24px"
  "8": "32px"
  "10": "40px"
components:
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.on-ink}"
    typography: "{typography.title}"
    rounded: "16px"
    height: "58px"
  button-primary-pressed:
    backgroundColor: "{colors.ink-press}"
  button-quiet:
    backgroundColor: "{colors.paper-surface}"
    textColor: "{colors.ink-text}"
    rounded: "{rounded.md}"
    height: "48px"
  exercise-card:
    backgroundColor: "{colors.paper-surface}"
    rounded: "{rounded.card}"
    padding: "9px 12px 9px 14px"
  set-cell:
    backgroundColor: "{colors.paper-sunk}"
    textColor: "{colors.text}"
    rounded: "12px"
    height: "50px"
  set-cell-next:
    backgroundColor: "{colors.ink-tint}"
  stepper-button:
    backgroundColor: "{colors.paper-sunk}"
    textColor: "{colors.ink-text}"
    rounded: "22px"
    size: "68px"
  tab-bar:
    backgroundColor: "{colors.paper-surface}"
    textColor: "{colors.text-faint}"
    height: "64px"
---

# Design System: אמא חזקה

## Overview

**Creative North Star: "The Stamp Album"**

The app is a plain, fast logging tool laid on stamp paper. One ink colour, the one she chooses, carries the shell: the workout band, the primary buttons, the working muscles, the next set. Everything else stays quiet paper and hairlines, so the numbers she needs between sets are the loudest thing on screen.

The world shows up in one place only: when she beats a record, the record is issued as an Israeli-style postage stamp, perforated edges and a tab underneath, with "אמא חזקה" as the country and her weight as the denomination. The home screen collects them like an album. In dark mode the album page is black and the stamps stay paper-white.

It refuses the neon dark gym tracker, the pastel wellness app, and the flexed-arm poster.

**Key Characteristics:**
- One ink, user-chosen from 18; every other colour is tinted toward it.
- Hebrew, right to left, addressed to her in the feminine.
- Big targets for one hand mid-workout: 58px primary buttons, 68px steppers.
- Numbers always say where they came from ("באימון הקודם, סט 3 · יום ו׳ 11.12").
- Records are stamps; nothing else is decorated.

## Colors

Restrained: tinted paper neutrals plus one committed ink that does every real job.

### Primary
- **Stamp Ink** (oklch(0.46 0.085 168), cypress green by default): shell band, primary buttons, selected state, working muscles, record cells. Swapped at runtime by setting `--ink-h`, `--ink-c`, `--ink-l`, `--ink-l-dark` on `<html>`; 18 inks are defined in `src/data/types.ts`.
- **Ink Tint** (oklch(0.955 0.024 168)): the next set's column, record pills, date chips, the done check.
- **Ink Wash** (oklch(0.80 0.051 168)): secondary muscles in the figures.

### Neutral
- **Paper Ground** (oklch(0.972 0.006 168)): the page.
- **Paper Surface** (oklch(0.997 0.002 168)): cards, sheets, tab bar.
- **Paper Sunk** (oklch(0.955 0.006 168)): today's set cells, stepper buttons, segmented control track.
- **Text / Muted / Faint** (oklch(0.24…), oklch(0.46…), oklch(0.545…)): faint is the floor for any text (4.5:1 on surface).
- **Album Ground / Surface / Band** (dark theme): black stock-book page, raised cards, and a deep ink band so the workout header is calm at night.
- **Danger** (oklch(0.52 0.18 25)): delete and cancel only.

### Named Rules
**The One Ink Rule.** Colour does a job or it is not there. A second accent is never added; state colour beyond danger is not used. The one exception, asked for by the owner: the small record mark is a gold trophy (`--gold`, `--gold-edge` rim so it holds its shape on white paper), the same in both themes and whatever ink she picks. The big record stamps stay in her ink.

**The Paper Stamp Rule.** Stamps keep light paper and the light-mode ink in both themes; they are physical objects on the page, not themed surfaces.

## Typography

**UI Font:** Rubik (self-hosted variable, Hebrew subset), one family for everything she reads or taps.
**Stamp Font:** Frank Ruhl Libre (self-hosted), used only inside stamps for the country line and the denomination.

### Hierarchy
- **Display** (600, 1.875rem, 1.2, -0.015em): the home greeting.
- **Headline** (600, 1.625rem, 1.2): page titles.
- **Title** (600, 1.0625rem–1.25rem): exercise names, sheet titles, button labels.
- **Body** (400, 1.0625rem, 1.45): copy and notes.
- **Label** (600, 0.8125rem): section titles, set-grid headers, row labels. Never below 0.6875rem (11px), stamps included.
- **Numeral** (600, 2.875rem, tabular): the stepper value, rolling with NumberFlow.

## Layout

Single column, max 520px, centred; 16px gutters. Screens pad for the safe areas and the 64px tab bar. Sets are always laid out in fixed columns (set N under set N) with the weight over the reps, so nothing wraps into ragged rows. Lists are grouped cards with hairline separators. Primary actions sit in thumb reach: the home "start" button is docked above the tab bar, and "עשיתי סט" closes each open exercise card.

## Elevation & Depth

Mostly flat with soft ambient lift.
- **shadow-1** (`0 1px 2px oklch(0.3 0.02 h / .06), 0 2px 8px oklch(0.3 0.02 h / .05)`): cards, rows, swatches.
- **shadow-2** (`0 2px 6px … / .08, 0 12px 32px … / .12`): sheets, dialogs, dragged rows.
- Stamps use a drop-shadow filter so the shadow follows the perforated edge.

## Shapes

Rounded, friendly corners: 18px cards, 26px sheet tops, 26px bottom corners on the workout band, 16px primary buttons, 22px squircle steppers, full pills for chips and segmented options. The only non-rounded shape is the stamp: square corners cut by half-round perforations every 8px.

## Components

**Primary button:** ink fill, on-ink label, 58px, scales to 0.97 on press, ink-press while held.
**Quiet button:** surface with a 1px strong hairline, ink label.
**Exercise card:** muscle tile, Hebrew name, English machine name, note, three set squares or a done check. The whole card scales to 0.985 on press; the open card gets a 2px ink outline and expands with a height animation (300ms strong ease-out).
**Set grid:** fixed columns per set; today's row on sunk paper, last time's row plain, the next set's column tinted with ink; record cells in ink with a small gold trophy in the corner; a freshly logged cell settles in after the sheet closes.
**Stepper:** 68px +/− squircles; hold repeats and accelerates; the number rolls; tapping it opens the numeric keypad.
**Sheet:** Base UI Drawer from the bottom, iOS drawer curve, swipe to dismiss.
**Stamp (signature):** perforated paper, ink frame, muscle figure, exercise name, denomination; sizes sm / md / lg; the celebration presses a large one onto the screen with a short spring.
**Tab bar:** three tabs, surface background, ink for the current tab; an exercise page keeps the tab it was opened from (history or workout). It stays still during screen transitions: its transition picture is pinned to the bottom of the screen, because Safari on iPhone misplaces fixed elements in view transitions on a scrolled page.
**Exercise motion:** at the top of the exercise page, beside the muscle map in one card: a jointed figure in figure grey doing the movement on its machine, drawn in line. The working muscles are ink, the helping ones ink wash, the far-side limbs a darker grey, and a near limb gets a thin page-coloured outline where it crosses the body. One rep loops slowly (out 42%, hold, back 42%, hold, eased); with reduced motion the start and end poses sit side by side. Drawn from joint angles and two-bone IK in `src/data/motion/` (rig plus one file per body area); review every frame at `#/dev/motion?strip=` on the dev server.

## Do's and Don'ts

### Do:
- **Do** take every colour from the ink tokens, so all 18 inks and both themes keep working.
- **Do** show where a default came from, in words, next to the number.
- **Do** keep targets at 48px or more, primary actions at 58px.
- **Do** lay out sets in fixed columns, weight over reps.
- **Do** keep motion short and purposeful: 140–160ms presses, 300ms card reveal, 340ms screen push, springs only for the record stamp.

### Don't:
- **Don't** add a second accent colour, gradients, glass, or decorative textures.
- **Don't** use the stamp anywhere except records and their history.
- **Don't** set text below 11px or use the stamp font in UI.
- **Don't** animate tab switches or anything she does many times a minute beyond press feedback.
- **Don't** let sets wrap 2-and-1 across rows.
