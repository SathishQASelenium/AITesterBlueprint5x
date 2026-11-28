# Chapter 05 QA Agents Poster — Two Variants

## Date
2026-11-28

## Objective
Produce two replacement versions of `Chapter_05_AIAgents_n8n/images/ch05-n8n-qa-agents.png`,
a flat vector-style overview poster of the chapter's n8n QA agents:

1. **3-agent version** — visually close to the original poster (three cards, arrows, footer
   pill), but each card's caption/meta line states what the agent actually does, sourced from
   the chapter's real workflow JSON.
2. **All-workflows version** — expands to every workflow in the chapter (six at first build,
   **nine** after `04`–`06` were added later), grouped into **Read** (read-only Jira Get Issue +
   Groq), **Write** (approval-gated, `gpt-5-mini`) and **Automated** (no chat window — Jira
   trigger or form submission) bands.

## Tools and Technologies Used
- HTML + CSS (fixed 1600px canvas, dotted paper background, rounded cards, inline SVG icons)
- Headless Microsoft Edge (`--headless=new --screenshot --force-device-scale-factor=2`)
- PowerShell (`Start-Process` with a throwaway `--user-data-dir`, `System.Drawing` for size checks)
- Source facts from the parsed workflow JSONs, `Plan.md` and `MyNotes.md`

## Steps Performed
1. Viewed the existing `ch05-n8n-qa-agents.png` and noted its style: dotted background, speech
   bubble + blue ticket in the header, three white cards with hand-drawn icons, pill captions,
   arrow connectors, rounded footer bar.
2. Listed the chapter folder and read `02_CreateJIRA_AIAgent/Plan.md`,
   `03_BugTriage_AIAgent/Plan.md` and `MyNotes.md`.
3. Parsed every workflow JSON with PowerShell (`ConvertFrom-Json`) to get the real node names
   and node types, so the posters describe the actual wiring rather than the plans.
4. Established the factual split: `01_n8n_Workflows/*` use **Groq Chat Model** and only a Jira
   *Get Issue* tool; `02_CreateJIRA_AIAgent` uses **gpt-5-mini** + Simple Memory (10) + Jira
   *Create Issue* gated on `CREATE`; `03_BugTriage_AIAgent` uses **gpt-5-mini** + Memory +
   Jira *Get / Update / Comment* gated on `APPLY`.
5. Authored both HTML posters with inline SVG icons (clipboard, bug, bug-triage gauge,
   speech bubble, target, table, ticket).
6. Rendered to PNG at 2× (3200×1800 and 3200×2420), reviewed both, fixed two icon/geometry
   problems, re-rendered, and re-reviewed both to confirm.

## Code Examples
Listing the real nodes instead of trusting the plan documents:

```powershell
Get-ChildItem -Path $dir -Recurse -Filter *.json | ForEach-Object {
  $j = Get-Content $_.FullName -Raw -Encoding UTF8 | ConvertFrom-Json
  "=== $($_.Directory.Name)/$($_.Name)"
  $j.nodes | ForEach-Object { "  {0,-38} {1}" -f $_.name, $_.type }
}
```

Rendering with a throwaway profile (the failing approach first):

```powershell
$profile = Join-Path $env:TEMP ("cc-edge-" + [guid]::NewGuid().ToString('N'))
Start-Process -FilePath $edge -PassThru -Wait -NoNewWindow -ArgumentList @(
  '--headless=new','--disable-gpu','--hide-scrollbars','--no-first-run',
  '--no-default-browser-check','--force-device-scale-factor=2',
  '--window-size=1600,900', "--user-data-dir=$profile",
  "--screenshot=$out",'--virtual-time-budget=4000',"file:///$src"
)
```

SVG path for an interchangeable ticket with side notches:

```
M20 28 H100 A10 10 0 0 1 110 38 V50 A10 10 0 0 0 110 70 V82
A10 10 0 0 1 100 92 H20 A10 10 0 0 1 10 82 V70 A10 10 0 0 0 10 50 V38
A10 10 0 0 1 20 28 Z
```

Verifying output dimensions:

```powershell
Add-Type -AssemblyName System.Drawing
$i = [System.Drawing.Image]::FromFile($out); "$($i.Width) x $($i.Height)"; $i.Dispose()
```

## Challenges Faced
- **The first HTML write never reached disk.** `write_file` reported success, but the rendered
  PNG was missing and Edge logged `net::ERR_FILE_NOT_FOUND`; a directory listing confirmed the
  `.html` was absent while the sibling file was present. Rewriting the same content to the same
  path fixed it. A "created successfully" tool result is not proof the file exists when the
  next step depends on it.
- **Chrome could not screenshot at all.** The first render silently produced nothing and later
  reported `ERR_FILE_NOT_FOUND`; the cause was a locked default profile, since a real interactive
  Chrome session was already running on the machine. Reusing a shared `--user-data-dir` between
  two sequential renders failed the same way.
- **The purple triage icon was unreadable in the first render** — the bug and the gauge
  overlapped into a blob, because a 44-radius arc and a 21-ry ellipse were drawn in
  overlapping coordinates.
- **The header ticket rendered as a plain rounded rectangle**, losing the notched ticket
  silhouette in the reference image.

## Solutions Implemented
- Re-created the missing HTML file and verified it on disk with a directory listing *before*
  rendering; every later render was preceded by an existence check.
- Switched to headless **Edge** with a **fresh `[guid]` profile per render** instead of Chrome,
  leaving the user's running Chrome session untouched. Both renders then exited 0 first try.
- Redrew the triage icon as a small bug at upper-left plus a separate white gauge at lower-right,
  shrinking the arc to radius 26 with its own baseline so the two shapes no longer intersect.
- Rebuilt the header ticket as a single `<path>` with two inward notches on the left and right
  edges, matching the reference silhouette.
- Iterated visually after every render (render → read the PNG → correct → re-render) rather than
  trusting the markup.

## Key Learnings
- On this machine, **headless Chrome is unusable while the user has Chrome open**; Edge with a
  unique `--user-data-dir` is the reliable render path. Never kill the user's browser to free a
  profile.
- Always verify a written HTML source exists before invoking the renderer — a path typo and a
  silently missing file produce the identical `ERR_FILE_NOT_FOUND`.
- SVG icons assembled from overlapping primitives need explicit coordinate budgeting; drawing
  a bug and a gauge at the same centre point reads as a smudge at poster scale.
- The chapter's agents split cleanly on **tool access** (read-only vs write), and that split is
  a better organising principle for the poster than a left-to-right process arrow.

## Update — 2026-11-28 (second pass)

The chapter gained three more agents after the posters were first built, so the all-workflows
poster was regenerated to cover **nine** workflows in three bands instead of six in two:

| Band | Agents | Shared trait |
|---|---|---|
| **Read** | QA Assistant, Test Plan, Test Strategy, Test Case | Groq Chat Model, Jira *Get Issue* only, no writes |
| **Write** | Bug Reporter, Bug Triage | `gpt-5-mini`, 10-message memory, approval word (`CREATE` / `APPLY`) |
| **Automated** | Bug Triage Scheduler, RCA, Flaky Test Finder | no chat window — Jira trigger or form submission |

New folders discovered and read: `04_BugTriage_JIRASchedule/` (Jira Trigger → Get issue → AI
Agent → Set → Update JIRA), `05_RCA_AIAgent/` (Jira Trigger + GitHub MCP + Sentry.io tool →
AI Agent → Add comment) and `06_FlakyTC_Finder_AIAgent/` (On form submission → Merge Files into
Text → AI Agent → Slack *Send a message*; there is also a deactivated Schedule Trigger →
Jenkins path).

Notes on the flaky finder specifically — it is unlike every other agent in the chapter:
- It has **no Jira node at all**; the output is a **Slack message to `selenium_test`**, e.g.
  `{"total_tc":"1","flaky_tc":["Search products"]}`.
- Input is **two uploaded test-report JSONs** (`Testdata/report_build1.json`,
  `report_build2.json`) merged into one text blob, not a chat message.
- Its entry point is an n8n **Form trigger**, so the card's meta line reads
  "Form → merge → AI → Slack message" rather than naming a Jira operation.

Layout changes required to fit nine cards: canvas grew to 1600×1540, cards shrank from 430px to
340px wide, the row gap dropped from 46px to 30px, and the "Write" row centres its two cards
under the four-card "Read" row. Final render is 3200×3080 px.

## Testing and Verification
- Verified both HTML sources exist on disk before rendering (directory listing).
- Renders exited with code 0 and produced files: `ch05-n8n-qa-agents-3-agents.png` at
  **3200×1800** and `ch05-n8n-qa-agents-all-workflows.png` at **3200×3080** after the nine-agent
  rebuild (3200×2420 at the six-agent stage), all confirmed via `System.Drawing`.
- Visually reviewed both PNGs after the first render, then again after the fixes; confirmed the
  triage icon and header ticket were corrected and no text overflowed its card.
- Cross-checked every factual line on the posters against the parsed workflow JSON:
  Groq vs gpt-5-mini, which Jira operations each agent has, `CREATE` / `APPLY` gates, and the
  10-message memory window.
- No automated test suite applies — this produced static visual assets, not code.

## Future Improvements
- Add a `render-posters.ps1` so both PNGs regenerate from their HTML sources in one command
  (and so the existing `06_`/`07_` poster assets in `02_CreateJIRA_AIAgent/` can use it too).
- The original `ch05-n8n-qa-agents.png` is left in place; decide whether the chapter should
  embed one of these variants and retire the hand-drawn original.
- The root `README.md` repository-structure tree still lists the old flat Chapter 05 JSON files
  instead of the `01_n8n_Workflows/`, `02_CreateJIRA_AIAgent/`, `03_BugTriage_AIAgent/` folders.
- Consider a light-on-dark variant if the README ever gains a dark theme.

## Completion
- 3-agent PNG: `Chapter_05_AIAgents_n8n/images/ch05-n8n-qa-agents-3-agents.png`
- 3-agent source: `Chapter_05_AIAgents_n8n/images/ch05-n8n-qa-agents-3-agents.html`
- All-workflows PNG: `Chapter_05_AIAgents_n8n/images/ch05-n8n-qa-agents-all-workflows.png`
- All-workflows source: `Chapter_05_AIAgents_n8n/images/ch05-n8n-qa-agents-all-workflows.html`
- Learning file included; no commit or push performed (not authorized).
