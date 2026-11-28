# README Banner — Create Jira Ticket AI Agent

## Date
2026-11-27

## Objective
Produce a README-friendly hero banner for
`Chapter_05_AIAgents_n8n/02_CreateJIRA_AIAgent/` and embed it in the root `README.md`
under the **Chapter 05 — AI Agents with n8n** section.

This is a companion to the earlier detailed folder poster: the poster is for reading up close,
this banner is a wide, large-type graphic that stays legible when the README scales it to
88% of the content column.

## Tools and Technologies Used
- HTML + CSS (1600×720 canvas, dark theme matching the existing poster)
- Headless Google Chrome (`--headless=new --screenshot --force-device-scale-factor=2`)
- PowerShell (`Copy-Item`, `System.Drawing` for dimension verification)
- Source facts from `Plan.md`, `MyNotes.md` and the parsed `02_CreateJIRATicket_AIAgent.json`

## Steps Performed
1. Read the root `README.md` to match the existing image-embedding convention
   (`<p align="center">` + `<img>` + italic caption) and find where Chapter 05 starts.
2. Confirmed the Chapter 05 section had no image of this agent, only the `n8n_Basics.png` primer.
3. Authored a 1600×720 banner: eyebrow, title, one-line lede, decision chips, a 5-step
   "What actually happens" panel, and a five-fact footer strip.
4. Rendered at 2× → 3200×1440 px and reviewed the PNG.
5. Fixed a text widow: the lede broke after "types", leaving `CREATE.` alone on line three.
   Shortened the copy and applied `text-wrap: balance`; re-rendered and confirmed two even lines.
6. Saved the PNG and the editable HTML into the chapter folder as `07_*` files.
7. Embedded the banner in the README's Chapter 05 section after the intro paragraph.

## Code Examples
Rendering at 2× for a crisp README asset:

```powershell
& "C:\Program Files\Google\Chrome\Application\chrome.exe" `
  --headless=new --disable-gpu --hide-scrollbars `
  --force-device-scale-factor=2 --window-size=1600,720 `
  --screenshot="$sp\banner.png" --virtual-time-budget=3000 `
  "file:///$($sp -replace '\\','/')/readme_banner.html"
```

Balanced wrapping to stop an orphaned last line:

```css
.lede { font-size: 21px; line-height: 1.52; max-width: 700px; text-wrap: balance; }
```

README embed, following the repo's existing pattern:

```html
<p align="center">
  <img src="Chapter_05_AIAgents_n8n/02_CreateJIRA_AIAgent/07_README-Banner-11-27-2026.png"
       alt="Create Jira Ticket AI Agent — QA notes to a filed Jira Bug, gated behind the literal CREATE approval"
       width="88%">
</p>
<p align="center"><em><code>02_CreateJIRA_AIAgent/</code> — freeform QA notes become a formatted Jira Bug, filed only when the QA types the literal word <code>CREATE</code>.</em></p>
```

## Challenges Faced
- At 1600×720 the banner is wide and short, so the left column had very little vertical room.
  The first render pushed the lede onto three lines with a single-word last line.
- The detailed poster's content density does not survive README scaling — copying it would have
  produced unreadable 12px text at 88% width.

## Solutions Implemented
- Replaced the poster's dense content with a five-step narrative panel, so the banner explains
  *what happens* rather than *how it is wired*; the poster still carries the wiring detail.
- Shortened the lede and used `text-wrap: balance` to split it into two even lines.
- Set body type at 21–22px and the title at 66px so everything remains legible at README width.

## Key Learnings
- A README banner is a different artefact from a poster: optimise for legibility at reduced
  display width, not for information density.
- `text-wrap: balance` is the quickest fix for an orphaned final word in a display headline block.
- Match the embedding convention already used in the README (`<p align="center">` plus an
  italic caption) rather than inventing a new one.

## Testing and Verification
- Rendered and visually reviewed the banner twice; confirmed the widow was resolved.
- Verified the saved PNG is 3200×1440 px via `System.Drawing`.
- Verified the README image path resolves to an existing file
  (`Chapter_05_AIAgents_n8n/02_CreateJIRA_AIAgent/07_README-Banner-11-27-2026.png`).
- No automated test suite applies — this produced a static visual asset plus a Markdown edit.

## Future Improvements
- The **Repository Structure** tree in the root README still lists the old flat Chapter 05 JSON
  files (`01_QA_Assistant.json`, `02_Jira_TestPlan.json`, …), but the chapter now has
  `01_n8n_Workflows/`, `02_CreateJIRA_AIAgent/` and `03_BugTriage_AIAgent/` subfolders. That tree
  should be refreshed in the same style as this banner.
- Add a small render script so both the poster and the banner can be regenerated from their HTML
  sources in one command.

## Completion
- Banner PNG: `Chapter_05_AIAgents_n8n/02_CreateJIRA_AIAgent/07_README-Banner-11-27-2026.png`
- Editable source: `Chapter_05_AIAgents_n8n/02_CreateJIRA_AIAgent/07_README-Banner.html`
- Embedded in: root `README.md`, Chapter 05 section
- Learning file included; no commit or push performed (not authorized).
