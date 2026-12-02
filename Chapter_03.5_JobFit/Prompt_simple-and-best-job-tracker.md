## **Prompt: Simple and Best Job Tracker (local-first, works offline, deploys to Vercel)**

**Goal:** Build a local-first Job Tracker as a single-page React app scaffolded with Vite (JavaScript/JSX). All data persists in the browser using IndexedDB via the `idb` library. No backend, no authentication, no API calls. The app must work fully offline as an installable PWA and be deployable as a static site to Vercel at **https://simple-and-best-job-tracker.vercel.app/**.

**How to work (important):**
- Project folder and `package.json` name: `simple-and-best-job-tracker`.
- Build in the four phases below. After each phase, run `npm run build` and fix every error before continuing.
- Do NOT deploy anything and do NOT claim the app is live. I will deploy to Vercel myself.
- Use no external resources at runtime (no CDNs, no Google Fonts, no remote images), otherwise offline mode breaks. Use a system font stack.
- At the end, print a short summary: what was built, the commands to run, and what I must do manually.

**Phases**
1. Core app: scaffold, data layer, board, CRUD, drag-and-drop, search, sort, stats, export/import, dark mode, sample data
2. Enhancements: reminders, detail drawer, insights, backup reminder, shortcuts, tests
3. Offline / PWA
4. Vercel deployment prep and README

---

## PHASE 1: CORE APP

### Tech Stack
- React 18+ (functional components and hooks), Vite, Tailwind CSS (class-based dark mode)
- `idb` for IndexedDB
- `@dnd-kit/core` + `@dnd-kit/sortable` for drag-and-drop (do NOT use `react-beautiful-dnd`, it is deprecated). Enable pointer, touch and keyboard sensors.
- No other runtime dependencies unless essential. Mention any you add and why.
- Responsive: usable on laptop and tablet (min width 768px)
- Wrap the app in an error boundary that shows a friendly "Something went wrong, your data is safe" screen with a Reload button.

### Data Layer (separate file, e.g. `src/db.js`, no UI code inside)
- DB name `job-tracker`, version 1, object store `jobs` with `keyPath: 'id'` (generate with `crypto.randomUUID()`), indexes on `status` and `createdAt`
- Export async functions: `getAllJobs`, `addJob`, `updateJob`, `deleteJob`, `bulkAdd`, `clearAll`, `removeSampleJobs`
- Update UI state optimistically, then persist. If a write fails, roll back and show an error toast.
- If IndexedDB is unavailable (e.g. private mode), show a clear banner instead of a blank screen.
- Call `navigator.storage.persist()` on first load so the browser is less likely to evict the data.

### Data Model: each job stores
- `id`, `createdAt`, `updatedAt`
- `company` (text, required, trimmed)
- `title` (text, required, trimmed)
- `linkedinUrl` (optional; valid http(s) URL when present; shown as a clickable icon)
- `resume` (combobox: pick from previously used names such as "SDET_Resume_v2" or "QA_Lead_Resume", or type a new one)
- `appliedDate` (empty while in Wishlist; auto-set to today the first time a card moves out of Wishlist; always editable)
- `source` (select: LinkedIn / Naukri / Referral / Careers page / Other)
- `followUpDate` (optional date; defaults to 7 days after `appliedDate` when a card first moves to Applied)
- `salaryRange` (optional free text, e.g. "₹25-30 LPA" or "$150-180K")
- `notes` (optional textarea for recruiter name, referral info, etc.)
- `status`: one of `wishlist | applied | followup | interview | offer | rejected`
- `order` (position within its column)
- `statusHistory`: array of `{ status, at }`, appended on every move
- `isSample` (boolean, true only for demo data)

### Kanban Columns (drag-and-drop between them)
1. **Wishlist**: saved jobs I haven't applied to yet
2. **Applied**: application submitted
3. **Follow-up**: followed up with recruiter / referral
4. **Interview**: currently in interview rounds
5. **Offer**: received an offer
6. **Rejected**: got a rejection

### Core Features
- Drag cards between columns (changes status) and within a column (reorders), with a visible drop indicator
- Add a job via modal/slide-over form; edit via the same modal
- Inline validation: required fields, valid URL. Warn (don't block) if the same company + title already exists.
- Delete with a confirmation dialog, then a toast with **Undo** for 5 seconds
- Card shows: company, role, resume tag, "Applied X days ago" (Wishlist cards show "Saved X days ago"), and a LinkedIn icon that opens in a new tab with `rel="noopener noreferrer"`
- Column headers show the card count (counts reflect the active search)
- Search bar filters live by company or role (case-insensitive), with a clear button and a "no matches" empty state
- Sort: Manual (default) / Newest / Oldest, by `appliedDate`, falling back to `createdAt`
- **Stats bar:** Total · Applied · Interviews · Offers · Rejected · Interview rate (% of non-Wishlist jobs whose `statusHistory` includes Interview or Offer)
- Every CRUD operation persists instantly to IndexedDB

### Backup & Restore
- Export: downloads `job-tracker-YYYY-MM-DD.json` containing `{ version: 1, exportedAt, jobs: [...] }`, and stores `lastBackupAt` in localStorage
- Import: validate the file shape first, show a summary ("42 jobs found"), then ask **Replace** or **Merge (by id)**. Never overwrite silently.

### Dark Mode
- Toggle in the header, saved in localStorage, defaults to the system preference

### Sample Data (demo mode)
Add a **"Load sample data"** button in the header.
- Inserts the 13 records below using `bulkAdd`, each marked `isSample: true`
- `appliedDate` = today minus the "days ago" value, so "days since applied" looks right whenever it is demoed. Wishlist cards have no applied date.
- `statusHistory` follows a plausible path to the card's current column. Vertex Games' history passes through Interview before Rejected.
- `followUpDate`: Acme Robotics = 2 days ago (overdue), Lumen Health = today (due today), BlueKite Systems = 3 days from now (upcoming), Zephyr Cloud = default (applied date + 7). No follow-up date on the other cards.
- Use placeholder LinkedIn URLs such as `https://www.linkedin.com/jobs/view/0000000001` for every card except Pixel Forge (shows the optional field being empty)
- Quantum Retail uses a long title ("Senior Lead – Quality Engineering & Test Automation (Platform)") to test text truncation
- Once sample data exists, the button changes to **"Remove sample data"**, which deletes only `isSample` records and never touches real cards
- Loading sample data never modifies real cards, and clicking it twice never creates duplicates
- Show a toast: "Loaded 13 sample jobs"
- When the board is completely empty, show an empty-state message with this same button
- Also add a **"Clear all data"** option with a confirmation dialog

| Column | Company | Role | Resume | Salary | Days ago | Source | Notes |
|---|---|---|---|---|---|---|---|
| Wishlist | Nimbus Labs | Senior SDET | SDET_Resume_v2 | ₹30-38 LPA | – | LinkedIn | Ask for a referral first |
| Wishlist | Orbit Pay | QA Automation Lead | QA_Lead_Resume | $140-165K | – | LinkedIn | Remote, fintech |
| Applied | Zephyr Cloud | SDET | SDET_Resume_v2 | ₹22-28 LPA | 2 | Naukri | |
| Applied | BlueKite Systems | QA Engineer | QA_Lead_Resume | ₹18-24 LPA | 6 | Careers page | Applied via careers page |
| Applied | Pixel Forge | Test Automation Engineer | SDET_Resume_v2 | – | 16 | Other | No LinkedIn link (shows the Stale hint) |
| Follow-up | Acme Robotics | Senior QA Engineer | QA_Lead_Resume | ₹28-34 LPA | 14 | Referral | Referral: Priya. Followed up on day 10. |
| Follow-up | Lumen Health | SDET II | SDET_Resume_v2 | $120-145K | 21 | LinkedIn | Emailed recruiter Arjun, awaiting reply |
| Interview | Quantum Retail | (long title above) | QA_Lead_Resume | ₹35-42 LPA | 25 | Referral | Round 2 of 4: test strategy |
| Interview | Fathom Analytics | Senior SDET | SDET_Resume_v2 | $150-180K | 18 | LinkedIn | Machine coding round on Friday |
| Interview | Granite Bank | Test Architect | QA_Lead_Resume | ₹45-55 LPA | 32 | Naukri | Final HR round scheduled |
| Offer | Helix Mobility | QA Manager | QA_Lead_Resume | ₹40-48 LPA | 40 | Referral | Negotiating joining date |
| Rejected | Vertex Games | SDET | SDET_Resume_v2 | ₹20-26 LPA | 35 | Naukri | Feedback: needs deeper API testing |
| Rejected | Northwind Logistics | QA Lead | QA_Lead_Resume | – | 28 | Careers page | Position closed |

### UI/UX Notes
- Clean, professional, Linear/Trello-minimal
- Each column scrolls independently; the header and stats bar stay fixed
- Subtle left-border accent per status; the Rejected column is visually muted
- Friendly empty state inside each empty column ("Drop a job here")
- Modal traps focus, closes on Esc, and the first field is autofocused
- Every button, input and icon has an accessible label
- Add `data-testid` attributes: `add-job-btn`, `search-input`, `load-sample-btn`, `column-<status>`, `job-card`, `job-form`, `save-job-btn`, `theme-toggle`, `export-btn`, `import-btn`

---

## PHASE 2: ENHANCEMENTS (start only after Phase 1 builds cleanly)

- **Follow-up reminders:** cards show "Follow up in N days" or a red "Overdue" badge based on `followUpDate`. Applied cards with no change for 14+ days show a "Stale" hint.
- **Card detail drawer:** clicking a card opens a side drawer with every field, editable notes, and a timeline built from `statusHistory` (e.g. "Applied → Follow-up, 6 days later").
- **Insights tab:** a funnel (Applied → Interview → Offer), applications per week, interview rate per resume name, and interview rate per source. Use simple SVG or CSS bars, no charting library.
- **Backup reminder:** if `lastBackupAt` is older than 30 days (or missing while jobs exist), show a dismissible banner with an "Export now" button.
- **Keyboard shortcuts:** `N` = new job, `/` = focus search, `?` = shortcuts help. Ignore them while the user is typing in a field.
- **Tests:**
  - Vitest unit tests for `db.js` (use `fake-indexeddb`). Script: `npm test`.
  - Playwright end-to-end tests using the `data-testid` attributes. Script: `npm run test:e2e`. Every test starts by clicking "Load sample data". Cover: add a job, drag between columns, search, export/import, delete + undo.

---

## PHASE 3: OFFLINE / PWA

- Use `vite-plugin-pwa` (Workbox `generateSW`) with `registerType: 'prompt'`. Never silently swap app versions.
- Precache the whole build (HTML, JS, CSS, icons) so the app loads with no network. Set `navigateFallback: 'index.html'`.
- Web app manifest: name "Simple and Best Job Tracker", short_name "Job Tracker", description, `display: 'standalone'`, `start_url: '/'`, `scope: '/'`, theme and background colors.
- Icons: create one SVG source (simple clipboard / kanban motif) and generate PNGs at 192×192, 512×512 and a maskable 512×512 (use `@vite-pwa/assets-generator` or a small Node script). Add a favicon and an `apple-touch-icon`.
- Use `useRegisterSW` from `virtual:pwa-register/react` for the in-app UX:
  - First install: toast "Ready to work offline"
  - New version available: a persistent banner "A new version is available" with **Reload** and **Later** buttons
  - A header "Offline" badge when `navigator.onLine` is false (listen to the `online` / `offline` events). All features must keep working offline.
  - An **"Install app"** button using the `beforeinstallprompt` event, shown only when the browser offers it
- The service worker is not active in `npm run dev`. To test offline behavior, use `npm run build && npm run preview`.

---

## PHASE 4: VERCEL DEPLOYMENT PREP AND README

### Deployment prep
- Pure static build: `npm run build` produces `dist/`. No server code, no environment variables, no absolute `localhost` URLs. Keep Vite's default `base: '/'`.
- Add `vercel.json` so the service worker is never cached by the CDN or the browser:

```json
{
  "headers": [
    {
      "source": "/sw.js",
      "headers": [
        { "key": "Cache-Control", "value": "public, max-age=0, must-revalidate" }
      ]
    },
    {
      "source": "/manifest.webmanifest",
      "headers": [
        { "key": "Cache-Control", "value": "public, max-age=0, must-revalidate" }
      ]
    }
  ]
}
```

- Add a `.gitignore` (node_modules, dist, playwright-report, test-results)
- Add a footer note in the app: "Your data is stored only in this browser. Use Export to back it up."

### README.md (create at the project root)
The README must contain these sections, in this order:
1. **Title and one-line description**
2. **Live demo:** a clickable link to **https://simple-and-best-job-tracker.vercel.app/**
3. **Features:** a grouped checklist. Generate it from what is actually implemented. Every feature listed must exist in the app, and no implemented feature should be missing. Groups: Board & Cards · Search, Sort & Stats · Job-Search Workflow (reminders, source, detail drawer) · Insights · Data & Privacy (local-first, export/import, backup reminder, sample data) · Offline & Install (PWA) · Appearance & Accessibility · Keyboard Shortcuts · Built-in Tests
4. **Privacy & data:** data stays in your browser's IndexedDB and is never sent anywhere. Data is separate per browser and per URL, so localhost data does not appear on the live site. Use Export / Import to move data.
5. **Tech stack**
6. **Getting started:** `npm install`, `npm run dev`, `npm run build`, `npm run preview`, `npm test`, `npm run test:e2e` (include `npx playwright install chromium`)
7. **Using it offline / installing as an app:** how to install, how updates work (the "new version available" banner), and how to force a refresh if needed (hard refresh, or DevTools → Application → Service Workers → Unregister)
8. **Sample data:** what the "Load sample data" button does
9. **Keyboard shortcuts:** a table
10. **Deploy to Vercel:** GitHub import and `vercel` CLI steps, with settings (Framework preset: Vite, build command `npm run build`, output directory `dist`) and project name `simple-and-best-job-tracker`
11. **Project structure:** a short folder tree

Do not add screenshots, badges for services that aren't configured, or a license unless I ask.

---

## ACCEPTANCE CRITERIA (verify all before finishing)

**Core**
- [ ] Refreshing the page keeps all data
- [ ] Saving with an empty company or title is blocked with inline errors
- [ ] Moving a card from Wishlist to Applied sets its applied date to today and a default follow-up date
- [ ] "Load sample data" fills all six columns, and the header counts match
- [ ] "Remove sample data" removes only sample cards and leaves real ones
- [ ] Searching "SDET" filters across all columns and updates the counts
- [ ] Export → Clear all → Import restores identical data
- [ ] Deleting a card and clicking Undo restores it in the same column
- [ ] Dark mode persists after refresh
- [ ] A card can be moved using the keyboard alone
- [ ] Layout works at 1024px width

**Enhancements**
- [ ] With sample data loaded, one card shows "Overdue", one "due today", one "in 3 days", and Pixel Forge shows "Stale"
- [ ] The Insights tab shows different interview rates for the two resume names
- [ ] `npm test` and `npm run test:e2e` pass

**Offline / PWA**
- [ ] After `npm run build && npm run preview`, load the app once, set DevTools → Network to Offline, reload: the app still loads and all features work
- [ ] The Offline badge appears when offline
- [ ] The app is installable (valid manifest, icons, service worker)
- [ ] Rebuilding with a visible change and reloading shows the "new version available" banner, and clicking Reload applies the update

**Deployment & docs**
- [ ] `npm run build` succeeds with no warnings about missing files
- [ ] No request is made to any external domain on load (check the Network tab)
- [ ] `vercel.json`, `.gitignore` and `README.md` exist, and the README includes the live link and the full features list