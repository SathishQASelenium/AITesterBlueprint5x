# Chapter Posters for Every Chapter + README Refresh

## Date
2026-11-28

## Objective
Create one poster per chapter (00–05) in the same flat vector style as the existing
`Chapter_05_AIAgents_n8n/images/ch05-n8n-qa-agents.png`, embed each poster in the matching
section of the root `README.md`, fix the stale parts of that README, then commit and push.

## Tools and Technologies Used
- PowerShell 5.1 script that generates HTML and drives the renderer (`images/build-chapter-posters.ps1`)
- HTML + CSS (fixed 1600px canvas, dotted paper background, rounded cards, inline SVG icons)
- Headless Microsoft Edge (`--headless=new --screenshot --force-device-scale-factor=2`)
- `System.Drawing` for output-dimension verification
- Source facts read from each chapter's real files (SKILL.md, workflow JSON, folder listings, INDEX.md)

## Steps Performed
1. Read the full root `README.md` (588 lines) and listed every chapter folder to see what
   actually exists versus what the README claims.
2. Read source material per chapter: both basic `SKILL.md` files and the advanced one,
   the `Task14Nov2026_QA_DailyTask/INDEX.md` framework distribution, the Chapter 02
   `RICE_POT/` listing plus `output/`, and the Chapter 04 `VIBE_CODING/` agent folders.
3. Wrote one reusable generator, `images/build-chapter-posters.ps1`, holding a shared page
   template, a dictionary of inline SVG icons, and a per-chapter data block. It writes the
   `.html`, renders the `.png`, then prints exit code and pixel dimensions for each.
4. Rendered all five chapter posters (Chapter 05's poster already existed) and reviewed every
   PNG visually.
5. Embedded each poster with the README's existing convention — `<p align="center">` + `<img>`
   + italic caption — at the top of its chapter section.
6. Rewrote the stale Chapter 05 section around the nine real workflows in three bands
   (Read / Write / Automated), replaced the two stale README tables and the structure tree,
   and updated the intro, roadmap row, Configuration and Usage sections.
7. Verified all 19 `<img src>` paths in the README resolve to real files.
8. Wrote this learning file, then committed and pushed.

## Code Examples
One script renders every poster; the per-chapter data is declarative:

```powershell
$chapters = @(
  @{ file = 'chapter-01-llm-basics'
     title = 'Chapter 01 &mdash; LLM Basics'
     bands = @(
       @{ tag = 'Study guide'; cls = 'tag-read'; note = 'LLM_Fundamentals.html'
          cards = @(
            @{ icon = 'book'; colour = '#2e7d32'; title = '13 Lessons'; pill = 'tokens &rarr; prompting' }
          )}
     )}
)
```

Icons are SVG fragments with a colour placeholder, so one icon serves any card colour:

```powershell
function Get-Icon {
  param([string]$Name, [string]$Colour, [int]$Size)
  $frag = $icons[$Name].Replace('{{C}}', $Colour)
  return ('<svg width="{0}" height="{0}" viewBox="0 0 120 120">{1}</svg>' -f $Size, $frag)
}
```

Rendering uses a fresh profile each time (the lesson carried over from the Chapter 05 poster):

```powershell
$profile = Join-Path $env:TEMP ('cc-edge-' + [guid]::NewGuid().ToString('N'))
Start-Process -FilePath $edge -PassThru -Wait -NoNewWindow -ArgumentList @(
  '--headless=new','--disable-gpu','--hide-scrollbars','--no-first-run',
  '--force-device-scale-factor=2',"--window-size=1600,$pageH",
  "--user-data-dir=$profile","--screenshot=$pngPath",'--virtual-time-budget=4000',"file:///$src"
)
```

Verifying every README image path at once:

```powershell
$paths = [regex]::Matches($md, '<img src="([^"]+)"') | ForEach-Object { $_.Groups[1].Value }
foreach ($p in $paths) {
  $full = Join-Path $root ($p -replace '/','\')
  if (Test-Path $full) { "  OK   $p" } else { "  MISS $p" }
}
```

## Challenges Faced
- **The README had drifted badly from the repository.** It claimed four Chapter 05 workflows
  at paths that no longer exist (`01_QA_Assistant.json` etc. were moved into `01_n8n_Workflows/`),
  the structure tree listed six chapter-05 files that are now deleted, and the intro said
  "four importable n8n QA agents" when there are nine. Embedding images without fixing this
  would have left the README pointing at a chapter that does not exist.
- **Card counts differ per band.** Chapters 01 and 02 have a single band of four cards; 00, 03
  and 04 have two bands. A single fixed card height left either dead space or overflow, so the
  script picks card height and page height from the band count.
- **Long titles broke the heading line.** `api-response-validator-skill` and
  `Playwright + TypeScript` overflowed at 26px, so titles over 22 characters drop to a 20px
  `.sm` class.

## Solutions Implemented
- Fixed the README's factual drift in the same commit as the posters: the Chapter 05 section
  was rebuilt from the real folder listing (nine agents, three bands) rather than patched.
- Made the generator data-driven, so a chapter is one `@{ ... }` block and the layout adapts
  to how many bands/cards that chapter has.
- Verified every image path programmatically instead of eyeballing the Markdown.

## Key Learnings
- A single data-driven generator beats six hand-written HTML files: fixing the shared CSS once
  corrected every poster, and a new chapter is one data block.
- Always read the folder before documenting it. Both the original Chapter 05 poster and this
  README were stale in the same way — written from a plan or an earlier state of the repo.
- Verifying relative image paths with a regex over the Markdown is a cheap, reliable check that
  catches renames and typos before they reach GitHub's renderer.

## Testing and Verification
- All five renders exited 0 and produced PNGs at 2× scale, confirmed via `System.Drawing`:
  - `chapter-00-skills.png` — 3200×2460
  - `chapter-01-llm-basics.png` — 3200×1660
  - `chapter-02-prompt-engineering.png` — 3200×1660
  - `chapter-03-prompt-engineering-qa.png` — 3200×2460
  - `chapter-04-ai-agents.png` — 3200×2460
- Visually reviewed each poster: no clipped text, no overflowing cards, no empty bands.
- Confirmed all **19** `<img src>` paths in `README.md` resolve to existing files.
- Cross-checked poster facts against source files: chapter 03's 5/5/4/3 framework split comes
  from `INDEX.md`; chapter 04's agent names and stacks come from the actual agent folders;
  chapter 00's skill names come from the `SKILL.md` frontmatter.
- No automated test suite applies — the deliverables are static images plus Markdown.

## Future Improvements
- Chapter 05 keeps its own poster under `Chapter_05_AIAgents_n8n/images/` while chapters 00–04
  use the root `images/`. Consider moving chapter 05's poster into `images/` for consistency and
  adding it to the generator.
- Add a CI check that fails if any `README.md` image path is missing.
- The generator currently hard-codes the Poppins/Nunito font stack; bundling a webfont would make
  renders identical on machines without those fonts installed.

## Completion
- Generator: `images/build-chapter-posters.ps1`
- Posters: `images/chapter-0{0..4}-*.{html,png}` (five chapters)
- Updated: root `README.md` (intro, roadmap, structure tree, Skills, Chapters 01–05, Configuration, Usage, Learning Journal)
- Committed and pushed to `origin/main` as requested.
