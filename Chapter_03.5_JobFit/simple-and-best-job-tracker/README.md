# Simple and Best Job Tracker

A local-first job search tracker with a Kanban board — works fully offline, installs as an app, and stores everything in your browser.

## Live demo

**[https://simple-and-best-job-tracker.vercel.app/](https://simple-and-best-job-tracker.vercel.app/)**

## Features

### Board & Cards
- [x] Six-column Kanban board: Wishlist, Applied, Follow-up, Interview, Offer, Rejected
- [x] Drag cards between columns (changes status) and reorder within a column
- [x] Pointer, touch and keyboard drag sensors, with a visible drop indicator
- [x] Add and edit jobs in a focus-trapped modal (Esc to close, first field autofocused)
- [x] Inline validation for required company/role and valid http(s) posting URLs
- [x] Warning (not a block) when the same company + role already exists
- [x] Delete with a confirmation dialog and a 5-second **Undo** toast
- [x] Cards show company, role, resume tag, days-since-applied, and a source-aware posting link
- [x] Each column scrolls independently; Rejected is visually muted
- [x] Per-column card counts that reflect the active search
- [x] Friendly empty states per column and for an empty board
- [x] Error boundary with a "your data is safe" reload screen

### Search, Sort & Stats
- [x] Live, case-insensitive search by company or role with a clear button
- [x] "No matches" empty state
- [x] Sort by Manual / Newest / Oldest (applied date, falling back to created date)
- [x] Stats bar: Total · Applied · Interviews · Offers · Rejected · Interview rate

### Job-Search Workflow
- [x] Applied date auto-set the first time a card leaves Wishlist; always editable
- [x] Follow-up date defaults to 7 days after applying
- [x] Follow-up reminders: "Follow up today", "Follow up in N days", or a red "Overdue" badge
- [x] "Stale" hint on Applied cards untouched for 14+ days
- [x] Source field: LinkedIn / Naukri / Referral / Careers page / Other
- [x] Posting link icon and label follow the Source (LinkedIn, Naukri, careers, referral or generic)
- [x] Pasting a linkedin.com or naukri.com URL auto-selects the matching Source
- [x] Resume as a combobox (pick a previous name or type a new one)
- [x] Card detail drawer with every field, editable notes, and a status timeline

### Insights
- [x] Funnel: Applied → Interview → Offer
- [x] Applications per week
- [x] Interview rate by resume name
- [x] Interview rate by source
- [x] Built with CSS/SVG bars — no charting library

### Data & Privacy
- [x] Local-first: all data lives in IndexedDB (`job-tracker`), nothing is sent anywhere
- [x] Optimistic UI updates that roll back with an error toast if a write fails
- [x] Clear banner if IndexedDB is unavailable (e.g. private mode)
- [x] `navigator.storage.persist()` requested on first load
- [x] Export to `job-tracker-YYYY-MM-DD.json` (records `lastBackupAt`)
- [x] Import with validation, a "N jobs found" summary, then **Merge (by id)** or **Replace** — never silent
- [x] Backup reminder banner when the last backup is 30+ days old (or missing while jobs exist)
- [x] "Load sample data" / "Remove sample data" (demo records only, never touches real cards)
- [x] "Clear all data" with confirmation

### Offline & Install (PWA)
- [x] `vite-plugin-pwa` (Workbox `generateSW`, `registerType: 'prompt'`) precaches the whole build
- [x] Offline `navigateFallback` to `index.html`
- [x] Web app manifest with 192/512/maskable icons, favicon, and apple-touch-icon
- [x] "Ready to work offline" toast on first install
- [x] Persistent "new version available" banner with **Reload** / **Later**
- [x] Header "Offline" badge driven by `online`/`offline` events
- [x] "Install app" button shown only when the browser offers `beforeinstallprompt`

### Appearance & Accessibility
- [x] Dark mode toggle in the header, saved to localStorage, defaults to system preference
- [x] System font stack — no external fonts or CDNs
- [x] Accessible labels on every button, input and icon
- [x] Focus trapping, Esc handling, and `aria-live` announcements

### Keyboard Shortcuts
- [x] `N` new job · `/` focus search · `?` shortcuts help (ignored while typing)

### Built-in Tests
- [x] Vitest unit tests for the data layer, backup helpers, stats and sample data (`npm test`)
- [x] Playwright end-to-end tests covering load samples, add, drag, search, export/import, delete + undo (`npm run test:e2e`)

## Privacy & data

All of your data stays in your browser's IndexedDB and is never sent to any server. There is no backend and no authentication.

Data is separate per browser **and** per URL, so data you create on `localhost` will not appear on the live site. Use **Export** here and **Import** there to move your jobs between environments.

## Tech stack

- React 18 + Vite
- Tailwind CSS (class-based dark mode)
- `idb` for IndexedDB
- `@dnd-kit/core` + `@dnd-kit/sortable` for drag-and-drop (pointer, touch, keyboard)
- `vite-plugin-pwa` (Workbox) for offline support
- Vitest (`fake-indexeddb`) and Playwright for tests

## Getting started

```bash
npm install
npm run dev        # start the dev server
npm run build      # production build into dist/
npm run preview    # serve the production build locally
npm test           # Vitest unit tests
npx playwright install chromium
npm run test:e2e   # Playwright end-to-end tests
```

> The service worker is **not** active in `npm run dev`. To test offline behavior, use `npm run build && npm run preview`.

## Using it offline / installing as an app

1. Open the site (or `npm run preview`) and use it once while online so the service worker caches the build.
2. Install it with the **Install app** button in the header, or your browser's install prompt.
3. After that, the app loads with no network connection and every feature keeps working.
4. When a new version ships, a banner reads "A new version is available" — click **Reload** to update, or **Later** to keep working and update next time.
5. To force a refresh manually, hard-refresh, or open DevTools → Application → Service Workers → **Unregister**, then reload.

## Sample data

The **Load sample data** button inserts 13 demo jobs (each marked as sample data) so you can explore every column immediately. Their dates are relative to today, so the reminder states look realistic: Acme Robotics shows **Overdue**, Lumen Health is **due today**, BlueKite Systems is **in 3 days**, and Pixel Forge shows the **Stale** hint.

Once samples exist, the button becomes **Remove sample data**, which deletes only sample records and never touches your real cards. Loading twice never creates duplicates.

## Keyboard shortcuts

| Key | Action |
| --- | --- |
| `N` | Add a new job |
| `/` | Focus the search bar |
| `?` | Show shortcuts help |
| `Esc` | Close any dialog or drawer |
| `Enter` / `Space` | Open the focused card |
| `Tab` | Move between cards and controls |
| `↑` / `↓` | Move a card within a column (keyboard drag) |
| `←` / `→` | Move a card between columns (keyboard drag) |
| `Space` | Pick up or drop a card (keyboard drag) |

Shortcuts are ignored while you are typing in a field.

## Deploy to Vercel

The app is a pure static build: `npm run build` outputs `dist/`. No server code, no environment variables, and no absolute URLs.

**Option A — GitHub import**

1. Push the project to a GitHub repository.
2. In Vercel, choose **Add New → Project** and import the repo.
3. Set the project name to `simple-and-best-job-tracker`.
4. Use the **Vite** framework preset, build command `npm run build`, and output directory `dist`.
5. Deploy.

**Option B — Vercel CLI**

```bash
npm i -g vercel
vercel            # first deploy / link the project
vercel --prod     # production deploy
```

`vercel.json` sets `Cache-Control: public, max-age=0, must-revalidate` on `sw.js` and `manifest.webmanifest` so the service worker is never served stale.

## Project structure

```text
simple-and-best-job-tracker/
├─ public/
│  ├─ favicon.svg
│  └─ icons/            # 192, 512, maskable 512, apple-touch-icon
├─ scripts/
│  └─ generate-icons.mjs
├─ src/
│  ├─ components/       # Board, Column, JobCard, JobForm, DetailDrawer, Insights, ...
│  ├─ hooks/            # useJobs, useTheme, usePlatform
│  ├─ lib/              # dates, stats, backup, validation, sample data
│  ├─ db.js             # IndexedDB data layer
│  ├─ App.jsx
│  └─ main.jsx
├─ e2e/                 # Playwright specs
├─ index.html
├─ vite.config.js
├─ vitest.config.js
├─ playwright.config.js
├─ vercel.json
└─ README.md
```
