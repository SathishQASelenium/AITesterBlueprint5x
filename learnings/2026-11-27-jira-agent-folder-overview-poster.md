# Folder Overview Poster — CreateJIRA AI Agent

## Date
2026-11-27

## Objective
Create a single image that visually represents the contents of
`Chapter_05_AIAgents_n8n/02_CreateJIRA_AIAgent/` — an n8n AI agent that converts freeform QA
notes into a formatted Jira Bug, filed only after the QA person types the literal word `CREATE`.

## Tools and Technologies Used
- HTML + CSS (custom dark-theme poster layout, inline SVG icons and connector paths)
- Headless Google Chrome (`--headless=new --screenshot --force-device-scale-factor=2`)
- PowerShell (`Copy-Item`, `System.Drawing` for dimension verification)
- Source material read from the folder: `Plan.md`, `MyNotes.md`,
  `02_CreateJIRATicket_AIAgent.json`, and the two existing PNG screenshots

## Steps Performed
1. Listed the folder and read `Plan.md` and `MyNotes.md` to understand the agent's design.
2. Parsed the workflow JSON with PowerShell (`ConvertFrom-Json`) to get the real nodes,
   positions, model name, memory window and Jira field bindings — so the poster would reflect
   the actual workflow rather than the plan's intentions.
3. Viewed the two existing screenshots (n8n canvas, Jira backlog) to match terminology and
   the sample bug rows.
4. Built a 1800×1470 HTML poster: header (title, published chat URL, decision chips),
   n8n workflow diagram, prompt-state panel, wiring facts, folder manifest, sample chat
   transcript, and the resulting Jira issues.
5. Rendered to PNG with headless Chrome at 2× device scale factor → 3600×2940 px.
6. Iterated three times on the render: fixed a stray invalid CSS token, removed dead space in
   the workflow card, aligned the dashed connector paths to real node edges, and fixed the
   chat bubbles overflowing the bottom card.
7. Copied the final PNG and the editable HTML source into the chapter folder.

## Code Examples
Rendering the poster with headless Chrome:

```powershell
& "C:\Program Files\Google\Chrome\Application\chrome.exe" `
  --headless=new --disable-gpu --hide-scrollbars `
  --force-device-scale-factor=2 --window-size=1800,1470 `
  --screenshot="$sp\preview.png" --virtual-time-budget=3000 `
  "file:///$($sp -replace '\\','/')/jira_agent_poster.html"
```

Reading the real workflow nodes instead of trusting the plan document:

```powershell
$j = Get-Content $f -Raw -Encoding UTF8 | ConvertFrom-Json
$j.nodes | ForEach-Object { "{0,-32} {1}  pos={2}" -f $_.name, $_.type, ($_.position -join ",") }
```

Verifying the output dimensions:

```powershell
Add-Type -AssemblyName System.Drawing
$i = [System.Drawing.Image]::FromFile("$sp\preview.png"); "$($i.Width) x $($i.Height)"; $i.Dispose()
```

## Challenges Faced
- The plan document describes files (`prompt_bug_ticket_agent.md`, `README.md`, `.env.example`)
  that do not exist in the folder, so building the poster from the plan alone would have
  documented files that were never created. The folder manifest was built from the real
  directory listing instead.
- The HTML-to-PNG render silently produced a 1800×1240 crop while content overflowed past the
  canvas, because `html/body` height was fixed and the layout exceeded it.
- Dashed "model / memory / tool" connector paths used hand-guessed coordinates and did not meet
  the node edges after node heights changed.

## Solutions Implemented
- Read the actual workflow JSON and listed the real folder contents; the poster's node names,
  `gpt-5-mini`, memory window `10`, fixed `project`/`Bug` literals and the five real files all
  come from those sources.
- Increased the canvas height and gave the node cards fixed heights, then recomputed every
  connector path coordinate against those heights so the dashed lines land on node edges.
- Iterated visually: rendered, read the PNG back, corrected layout, re-rendered.

## Key Learnings
- Rendering to a fixed-size PNG means the page must be authored with an explicit canvas, not
  left to grow — check that nothing exceeds `html/body` height before final export.
- `--force-device-scale-factor=2` is a clean way to get a crisp 2× raster from HTML/CSS without
  any extra tooling.
- Documentation artefacts should be generated from the artefacts themselves (JSON, directory
  listing), because plan documents drift from what was actually built.

## Testing and Verification
- Verified the rendered PNG visually across three iterations.
- Confirmed the final file is 3600×2940 px via `System.Drawing`.
- Confirmed the saved poster matches the workflow's real nodes: chatTrigger → AI Agent, with
  Brain (`gpt-5-mini`), Simple Memory (10 messages) and Jira Create Issue attached.
- No test suite applies — this task produced a static visual asset, not code.

## Future Improvements
- Move the poster to a shared `images/` location if other chapters need it.
- Add a build script so the PNG can be regenerated from the HTML after edits, rather than
  running the Chrome command by hand.
- Consider a light-theme variant for printing.
- Also reconcile the mismatch between `Plan.md`'s "files to create" table and the files that
  actually exist in the folder.

## Completion
- Final PNG: `06_Folder-Overview-Poster-11-27-2026.png`
- Editable source: `06_Folder-Overview-Poster.html`
- Learning file included; no commit or push performed (not authorized).
