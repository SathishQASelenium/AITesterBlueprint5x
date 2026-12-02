# Simple and Best Job Tracker (local-first PWA)

## Date
2026-12-01

## Objective
Build the full local-first Job Tracker described in `Chapter_03.5_JobFit/Prompt_simple-and-best-job-tracker.md` as a Vite + React (JSX) single-page app named `simple-and-best-job-tracker`, then host and run it locally. Vercel deployment was intentionally left to the user, per the prompt.

## Tools and Technologies Used
- Node.js 24.11 / npm 11.19
- Vite 5 + React 18 (functional components and hooks)
- Tailwind CSS 4 via `@tailwindcss/vite` (class-based dark mode)
- `idb` (IndexedDB wrapper)
- `@dnd-kit/core`, `@dnd-kit/sortable`, `@dnd-kit/utilities` (pointer, touch, keyboard drag)
- `vite-plugin-pwa` (Workbox `generateSW`, `registerType: 'prompt'`)
- Vitest + `fake-indexeddb` (unit), Playwright (end-to-end)
- Playwright + Chromium used once to render PNG PWA icons from an SVG source

## Steps Performed
1. Read the prompt and scaffolded the project at `Chapter_03.5_JobFit/simple-and-best-job-tracker`.
2. Wrote the IndexedDB data layer (`src/db.js`) with `getAllJobs`, `addJob`, `updateJob`, `deleteJob`, `bulkAdd`, `clearAll`, `removeSampleJobs`, plus `isDbAvailable`.
3. Built pure helper modules: `lib/dates.js`, `lib/stats.js`, `lib/backup.js`, `lib/validation.js`, and `lib/sample.js` (13 sample records with relative dates).
4. Built the UI: `Header`, `StatsBar`, `Board`/`Column`/`JobCard`, `JobForm`, `DetailDrawer`, `Insights`, `ConfirmDialog`, `ShortcutsModal`, `PwaBanners`, `Toasts`, `ErrorBoundary`.
5. Added optimistic-update state logic in `hooks/useJobs.js` with rollback + error toast on write failure.
6. Added PWA config, `vercel.json`, `.gitignore`, generated PNG icons (192/512/maskable/apple-touch) from `public/favicon.svg`, and wrote `README.md`.
7. Ran `npm run build` iteratively, fixing import paths, until clean.
8. Wrote and ran Vitest unit tests (14) and Playwright e2e tests (9), fixing selectors and drag logic until all passed.
9. Started `npm run preview -- --port 4173`, verified HTTP 200, and opened the app in the browser.

## Code Examples
Optimistic move with rollback, plus status transition rules:

```js
const previous = jobsRef.current
setJobs(previous.map((j) => (j.id === id ? next : j)))
try {
  await Promise.all(column.map((j) => dbUpdate(j.id === id ? next : j)))
} catch (error) {
  fail('Could not move the job. Reverted.', () => setJobs(previous))
}
```

Keyboard drag that jumps between columns (dnd-kit passes a `context` wrapper):

```js
function boardKeyboardCoordinates(event, args) {
  const { active, collisionRect, droppableRects, over } = args.context
  if (event.code === 'ArrowRight') {
    const rect = droppableRects.get(`column-${nextStatus}`)
    return { x: rect.left + rect.width / 2, y: rect.top + 48 }
  }
  return sortableKeyboardCoordinates(event, args)
}
```

## Challenges Faced
- Two `sample.js` imports used `./lib/dates` / `./constants` although the file already lives in `src/lib`; the build failed until corrected.
- dnd-kit's default `sortableKeyboardCoordinates` only reorders within one `SortableContext`, so arrow keys could not cross columns.
- My first custom coordinate getter read `args.active` instead of `args.context.active`, so it silently returned `undefined`.
- Instant key sequences in Playwright outran dnd-kit's async state, so keyboard drag needed small waits between key presses.
- Playwright's `dragTo` does not trigger a pointer sensor; simulated mouse down/move/up was required.
- Strict-mode locator collisions on the generic "Delete" button required scoping to the confirm dialog.

## Solutions Implemented
- Fixed the relative imports; build then produced 16 precache entries.
- Wrote a custom keyboard coordinate getter that reads `args.context` and jumps to the neighbouring column's rect for Left/Right, delegating Up/Down to the default getter.
- Isolated dragging to a dedicated drag handle button, keeping card click-to-open and keyboard accessibility separate.
- Added short waits between key presses in the e2e keyboard test.
- Scoped the delete-confirmation click to `getByRole('alertdialog')`.
- Generated icons with Playwright screenshots instead of adding a native image dependency.

## Key Learnings
- Under React StrictMode, IndexedDB writes must be idempotent (`put`) to survive double-invoked effects.
- dnd-kit custom coordinate getters receive `{ context }`, not the flattened context fields.
- A drag handle is the cleanest way to support both pointer drag and click-to-open on the same card.
- `vite-plugin-pwa` needs the expected file types present before `generateSW`, otherwise it warns about unmatched globs.
- Locking the preview port (`--strictPort`) keeps Playwright's `baseURL` predictable.

## Testing and Verification
- `npm run build`: success, 64 modules transformed, 16 precache entries.
- `npm test`: 14/14 unit tests pass (data layer, backup, stats, sample data, dates).
- `npm run test:e2e`: 9/9 Playwright tests pass — sample load, add, search, delete + undo, pointer drag, keyboard-only drag, export/import round-trip, offline reload, and PWA/no-external-requests.
- Manual: `http://localhost:4173/` returned HTTP 200 with title "Simple and Best Job Tracker"; opened in the default browser.
- Screenshots confirmed the board (Overdue / due today / in 3 days / Stale badges), the Insights funnel and interview-rate tables, and dark mode all render correctly.

## Future Improvements
- Add the "new version available" reload path to the automated suite by rebuilding with a visible change.
- Add an import "Replace vs Merge" confirmation test with a partially overlapping id set.
- Consider virtualising columns for very large boards.

## Deployment (Vercel)
Deployed to production with the Vercel CLI, using the folder name as the project name so the alias matched the target domain exactly.

```bash
vercel --prod --yes    # created project + first production deploy
```

Result:
- Deployment URL: `https://simple-and-best-job-tracker-ff6xpn8cy.vercel.app`
- Production alias: `https://simple-and-best-job-tracker.vercel.app` (the requested link)
- `vercel.json` cache headers confirmed live: `Cache-Control: public, max-age=0, must-revalidate` on `/sw.js` and `/manifest.webmanifest`

### Live verification (real browser against the deployed URL)
- Page title correct, `add-job-btn` visible, 13 sample jobs load across all six columns (2/3/2/3/1/2)
- Added a job (13 → 14) and reloaded: 14 cards remained, proving IndexedDB persistence on the live origin
- Service worker state `active`
- Zero external domain requests and zero failed requests
- `.vercel/` was added to `.gitignore` so CLI link metadata stays local

## Completion Notes
- The app is live at **https://simple-and-best-job-tracker.vercel.app/**
- Local preview server (`http://localhost:4173/`) may still be running from the earlier session and can be stopped with `kill_shell({ taskId: "s14kmodh" })`.
- Changes were not committed or pushed to Git (authorization not given).
