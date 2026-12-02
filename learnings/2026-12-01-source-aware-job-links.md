# Source-Aware Job Posting Links

## Date
2026-12-01

## Objective
Fix two related defects reported from the live app: no Naukri icon was available, and every posting link was labelled as a LinkedIn posting even when the job came from Naukri. Replace the LinkedIn-specific URL field with a generic, source-aware job posting link.

## Tools and Technologies Used
- React 18 / Vite 5, Tailwind CSS 4
- Vercel CLI 59.1.3 (production redeploy)
- Vitest, Playwright

## Steps Performed
1. Traced every LinkedIn-only reference: `JobCard.jsx`, `DetailDrawer.jsx`, `JobForm.jsx`, `lib/validation.js`, `lib/sample.js`, and the tests.
2. Added `src/lib/sources.js` with source→icon mapping, label derivation, host detection and per-source colour tones.
3. Added `src/lib/migrate.js` with `normalizeJob` / `normalizeJobs` / `needsMigration` to convert legacy `linkedinUrl` records.
4. Added `NaukriIcon`, `GlobeIcon`, `UsersIcon`, `LinkIcon` and a `SourceIcon` dispatcher in `Icons.jsx`.
5. Created `src/components/JobLink.jsx` so the card and drawer share one source-aware implementation.
6. Renamed the form field to `jobUrl` with the label "Job posting URL", and auto-set Source when a linkedin.com or naukri.com URL is typed.
7. Ran data migration on load in `hooks/useJobs.js`, persisting migrated records back to IndexedDB.
8. Made `parseBackup` normalise legacy backups so old exports still import.
9. Generated source-appropriate sample URLs instead of LinkedIn URLs for every card.
10. Added unit tests for detection/labels/migration and three e2e tests for the reported behaviour.
11. Rebuilt, redeployed to Vercel, and verified the live site including the migration path.

## Code Examples
Source-aware icon and label selection:

```js
export function sourceIconName(source) {
  switch (source) {
    case 'LinkedIn': return 'linkedin'
    case 'Naukri': return 'naukri'
    case 'Careers page': return 'globe'
    case 'Referral': return 'users'
    default: return 'link'
  }
}
```

Migration applied on first load:

```js
const migrated = normalizeJobs(all)
setJobs(migrated)
const stale = all.filter(needsMigration).map(normalizeJob)
if (stale.length > 0) await dbBulkAdd(stale)
```

## Challenges Faced
- The original data model had only `linkedinUrl`, so Naukri jobs could not be represented at all — this was a schema problem, not just an icon problem.
- Existing users already had data stored under the old key, so a rename alone would have silently dropped their links.
- My first version of the LinkedIn e2e test used Zephyr Cloud as a fixture, which turned out to be a Naukri-sourced card — the test correctly failed and exposed that sample data had LinkedIn URLs on Naukri cards.

## Solutions Implemented
- Replaced `linkedinUrl` with a generic `jobUrl`, keeping the stored backup version at 1 and normalising on read so old exports import cleanly.
- Ran a one-time migration on load that rewrites legacy records and removes the stale key.
- Made sample data generate URLs that match each card's Source.
- Centralised rendering in one `JobLink` component so the card and drawer cannot drift apart again.

## Key Learnings
- Naming a field after one vendor (`linkedinUrl`) bakes that vendor into the UI, validation and exports — a neutral `jobUrl` plus a `source` field is the correct model.
- Renames in a local-first app need a migration path, otherwise existing browser data is lost.
- Test fixtures must be chosen for their actual data, not their name; the failing LinkedIn test surfaced a real bug in sample data.

## Testing and Verification
- `npm test`: 21/21 unit tests pass, including new source detection, label and migration tests.
- `npm run test:e2e`: 12/12 Playwright tests pass, including "shows a source-aware link for a Naukri job", "keeps a LinkedIn source for a LinkedIn URL" and "shows the Naukri icon for a sample card sourced from Naukri".
- Live verification on `https://simple-and-best-job-tracker.vercel.app/`:
  - Injected a legacy record with `linkedinUrl` only → after reload the link resolved, `jobUrl` was persisted, and `linkedinUrl` was gone.
  - Created a job with a naukri.com URL → Source auto-filled "Naukri" and the drawer showed "Open Naukri posting".
- Screenshots confirmed Naukri, LinkedIn, globe and referral icons rendering per card.

## Future Improvements
- Support additional job boards (Indeed, Greenhouse, Lever) by extending `SOURCE_ORDER` and the host map.
- Show the detected source as a hint while typing, before it is applied.

## Completion Notes
- Redeployed to production: `https://simple-and-best-job-tracker.vercel.app/`
- Changes were not committed or pushed to Git (authorization not given).
