# BLKOUT Companion

Step-by-step game companion + dice engine for the BLKOUT 32mm sci-fi tabletop wargame. Installable as a PWA on iPad / iPhone (or any browser).

The app handles **what happens at the dice** — Initiative, Skill Checks, Armor Checks, cover modifiers, damage application, Activation Markers, Ready / Engaged / Pinned tokens, Smoke Tokens with dissipation, Control Points, Battle Drills, Force Rules, and scoring. Players still handle Line of Sight, movement distances, and terrain at the table.

## Install on iPad / iPhone (test build)

The fastest path on the same Wi-Fi:

```bash
npm install
npm run build
npm run preview -- --host
```

The terminal will print a Network URL like `http://192.168.1.100:4173/`. On the iPad/iPhone open that URL in **Safari**, then **Share → Add to Home Screen**. The app installs with the BLKOUT icon and runs full-screen with no browser chrome. State persists in `localStorage` across launches; the service worker caches assets for offline play.

## Deploy publicly (GitHub Pages)

A workflow is included at [.github/workflows/deploy.yml](.github/workflows/deploy.yml):

1. Push the repo to GitHub (it's already wired to `rexmcintosh/blkout-dice-roller`).
2. In the repo on GitHub: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. Push to `main` — the workflow runs tests, builds the app with the right base path, and deploys.
4. Once live, the public URL will be `https://rexmcintosh.github.io/blkout-dice-roller/`. Open that on iPad and Add to Home Screen.

The workflow runs unit tests before deploying — if anything breaks, the deploy is blocked.

## Commands

```bash
npm run dev        # local dev server with HMR
npm test           # dice + reducer unit tests (currently 17 tests)
npm run build      # production build → dist/
npm run preview    # serve dist/ (use -- --host to expose on network)
npm run icons      # regenerate PNG icons from public/icons/icon-source.svg
```

## What's in the box

- [src/engine/](src/engine/) — pure TypeScript rules engine (dice, phase state machine, forces library, battle drills + force rule effects)
- [src/components/](src/components/) — React UI (phase walkthrough, shoot resolver, data attack flow, unit roster, dice tray, drill picker, update prompt)
- [src/engine/dice.test.ts](src/engine/dice.test.ts) + [src/engine/reducer.test.ts](src/engine/reducer.test.ts) — 17 tests covering dice math, the full shoot→damage flow, battle drill / force rule mechanics, smoke dissipation, and the Data Attack pipeline

## Status

Test build `0.2.0-test`. Implements:

- Core round loop: Operations → Initiative → Execution → end-of-round, 5-round game with scenario scoring controls
- Activation pipeline: Battle Drill picker → Reposition → Lean Out → per-Model Actions (Shoot / Ready / Sprint / Data Attack) → Activation Marker
- Six playable forces with canonical names + stats from the 2nd Edition Booster cards: HARLOW, MANTICOR, UN 3rd Battalion, UN Raid Force Alpha, Boone Recon Force, BLKLIST mercenaries
- Dusters expansion: four vehicle units (Caber, Topor, Mattis, Aveles) with dual Chassis + Mobility damage tracks
- Animated dice (tumble + settle), aces glow, color-coded per success/fail
- Battle Drills auto-applied where mechanically possible (Thorax Shields, Cross Fire, Overwhelming Fire, Tactical Positioning) — other drills surfaced as table reminders in the activation banner
- Force Rules auto-applied: UN Raid Force Alpha +1D10 UTG, UN 3rd Battalion B2B re-roll (with shooter B2B toggle), Manticor Borz Blast -1, Task Force Boone once-per-round Data Attack
- Smoke Tokens: drills that place smoke auto-add tokens; dissipation rolled at the next round's Pickup with full log entries
- PWA: installable to iPad / iPhone home screen, offline-capable via service worker, auto-update prompt when a new build deploys
