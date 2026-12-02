# Job Tracker Single-Page App

## Date
2026-11-29

## Objective
Build a very simple, short local-first Job Tracker in `Chapter_03.5_JobFit` based on `Prompt_JobTracker.md`, host it locally with Vite, and run it in the browser.

## Tools and Technologies Used
- Node.js 24 / npm 11
- Vite 5
- React 18 (functional components + hooks)
- Tailwind CSS 4 via `@tailwindcss/vite`
- `idb` (IndexedDB wrapper)
- Native HTML5 drag-and-drop (instead of adding `@dnd-kit`, to keep the app small)

## Steps Performed
1. Read `Chapter_03.5_JobFit/Prompt_JobTracker.md` for the data model and Kanban requirements.
2. Scaffolded a compact Vite project manually in `Chapter_03.5_JobFit/job-tracker`.
3. Added `package.json`, `vite.config.js`, `index.html`, `src/main.jsx`, and `src/index.css`.
4. Implemented the whole tracker in `src/App.jsx`: six Kanban columns, add/edit modal, delete confirmation, search filter, drag-and-drop status changes, IndexedDB persistence, and JSON export/import.
5. Ran `npm install` and `npm run build` to validate the production build.
6. Started `npm run dev -- --port 5173` in the background and verified HTTP 200 on the app and on the Vite-transformed `App.jsx`.
7. Opened `http://localhost:5173/` in the default browser.

## Code Examples
IndexedDB store setup with `idb`:

```js
const dbPromise = openDB('job-tracker', 1, {
  upgrade(db) {
    db.createObjectStore('jobs', { keyPath: 'id' })
  },
})
```

Kanban column as a drop target using native drag-and-drop:

```jsx
<section
  onDragOver={(e) => e.preventDefault()}
  onDrop={() => dragId && move(dragId, col.id)}
>
  {/* cards */}
</section>
```

## Challenges Faced
- The full prompt lists many libraries (`@dnd-kit`, Tailwind setup, etc.), but the request stressed "very simple, short".
- `npm install` reported that esbuild's postinstall script was not auto-approved by npm 11's script policy.

## Solutions Implemented
- Used native HTML5 drag-and-drop instead of an extra drag-and-drop dependency.
- Kept all components in a single `App.jsx` file to stay short and readable.
- Verified esbuild still worked by running a successful production build despite the script warning.

## Key Learnings
- Vite + Tailwind 4 needs only the `@tailwindcss/vite` plugin and `@import "tailwindcss";` in CSS.
- Native `draggable` + `onDrop` is sufficient for a small Kanban board.
- `idb` keeps IndexedDB CRUD calls compact with `getAll`, `put`, and `delete`.

## Testing and Verification
- `npm run build` completed successfully (32 modules transformed).
- `GET http://localhost:5173/` returned HTTP 200.
- `GET http://localhost:5173/src/App.jsx` returned HTTP 200, confirming Vite compiled the component without transform errors.
- Browser opened at `http://localhost:5173/`.

## Future Improvements
- Add dark mode, in-column sorting, and a lightweight automated browser test.
- Optionally split the app into components as it grows.
