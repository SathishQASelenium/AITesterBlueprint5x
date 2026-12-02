$ErrorActionPreference = 'Stop'

$outDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$edge   = 'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'

# ---------------------------------------------------------------- icons (120x120 grid, {{C}} = colour)
$icons = @{
  doc = '<rect x="24" y="14" width="72" height="92" rx="10" fill="#fff" stroke="{{C}}" stroke-width="7"/><g stroke="{{C}}" stroke-width="6" stroke-linecap="round"><path d="M40 38h40"/><path d="M40 56h40"/><path d="M40 74h26"/></g>'
  table = '<rect x="16" y="18" width="88" height="84" rx="10" fill="#fff" stroke="{{C}}" stroke-width="7"/><g stroke="{{C}}" stroke-width="6"><path d="M16 44h88"/><path d="M16 70h88"/><path d="M50 18v84"/><path d="M76 18v84"/></g>'
  check = '<rect x="26" y="24" width="68" height="84" rx="10" fill="#fff" stroke="{{C}}" stroke-width="7"/><rect x="44" y="12" width="32" height="20" rx="8" fill="{{C}}" stroke="{{C}}" stroke-width="4"/><g stroke="{{C}}" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M40 52l7 7 13-13"/><path d="M40 76l7 7 13-13"/><path d="M70 56h18"/><path d="M70 80h18"/></g>'
  target = '<circle cx="56" cy="60" r="38" fill="#fff" stroke="{{C}}" stroke-width="7"/><circle cx="56" cy="60" r="20" fill="none" stroke="{{C}}" stroke-width="7"/><circle cx="56" cy="60" r="6" fill="{{C}}"/><path d="M56 60L100 22" stroke="{{C}}" stroke-width="6" stroke-linecap="round"/>'
  chat = '<path d="M22 20h76a14 14 0 0 1 14 14v36a14 14 0 0 1-14 14H60l-18 16V84H22A14 14 0 0 1 8 70V34A14 14 0 0 1 22 20z" fill="#fff" stroke="{{C}}" stroke-width="6.5" stroke-linejoin="round"/><g fill="{{C}}"><circle cx="42" cy="48" r="6"/><circle cx="60" cy="48" r="6"/><circle cx="78" cy="48" r="6"/></g>'
  bug = '<g stroke="{{C}}" stroke-width="5.5" stroke-linecap="round" fill="none"><path d="M38 46L18 34"/><path d="M36 60L14 58"/><path d="M38 74L18 86"/><path d="M82 46l20-12"/><path d="M84 60l22-2"/><path d="M82 74l20 12"/><path d="M50 30l-6-14"/><path d="M70 30l6-14"/></g><ellipse cx="60" cy="62" rx="24" ry="28" fill="#fff" stroke="{{C}}" stroke-width="6"/><circle cx="60" cy="34" r="11" fill="{{C}}" stroke="{{C}}" stroke-width="4"/>'
  clock = '<circle cx="56" cy="58" r="36" fill="#fff" stroke="{{C}}" stroke-width="7"/><path d="M56 38v22l16 10" fill="none" stroke="{{C}}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><g stroke="{{C}}" stroke-width="5" stroke-linecap="round"><path d="M56 14v-6"/><path d="M56 102v6"/><path d="M12 58h-6"/><path d="M100 58h6"/></g>'
  search = '<rect x="16" y="14" width="60" height="78" rx="9" fill="#fff" stroke="{{C}}" stroke-width="6"/><g stroke="{{C}}" stroke-width="5" stroke-linecap="round"><path d="M28 34h34"/><path d="M28 50h24"/><path d="M28 66h34"/></g><circle cx="86" cy="80" r="19" fill="#fff" stroke="{{C}}" stroke-width="7"/><path d="M100 94l12 12" stroke="{{C}}" stroke-width="8" stroke-linecap="round"/>'
  book = '<path d="M14 26c14-8 28-8 42 0v66c-14-8-28-8-42 0z" fill="#fff" stroke="{{C}}" stroke-width="6.5" stroke-linejoin="round"/><path d="M106 26c-14-8-28-8-42 0v66c14-8 28-8 42 0z" fill="#fff" stroke="{{C}}" stroke-width="6.5" stroke-linejoin="round"/><path d="M56 26v72" stroke="{{C}}" stroke-width="5"/>'
  flask = '<path d="M48 14h24v28l24 48a10 10 0 0 1-9 16H33a10 10 0 0 1-9-16l24-48z" fill="#fff" stroke="{{C}}" stroke-width="6.5" stroke-linejoin="round"/><path d="M40 14h40" stroke="{{C}}" stroke-width="7" stroke-linecap="round"/><path d="M32 74h56" stroke="{{C}}" stroke-width="5"/><circle cx="52" cy="88" r="4" fill="{{C}}"/><circle cx="68" cy="82" r="4" fill="{{C}}"/>'
  code = '<path d="M42 32L14 60l28 28" fill="none" stroke="{{C}}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><path d="M78 32l28 28-28 28" fill="none" stroke="{{C}}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><path d="M68 22l-18 76" stroke="{{C}}" stroke-width="6.5" stroke-linecap="round"/>'
  gauge = '<path d="M20 92a40 40 0 0 1 80 0" fill="#fff" stroke="{{C}}" stroke-width="8" stroke-linecap="round"/><path d="M60 92l22-30" stroke="{{C}}" stroke-width="8" stroke-linecap="round"/><circle cx="60" cy="92" r="7" fill="{{C}}"/><g stroke="{{C}}" stroke-width="5" stroke-linecap="round"><path d="M32 74l-6-6"/><path d="M60 62V52"/><path d="M88 74l6-6"/></g>'
  layers = '<path d="M60 14l46 24-46 24-46-24z" fill="#fff" stroke="{{C}}" stroke-width="6.5" stroke-linejoin="round"/><path d="M14 62l46 24 46-24" fill="none" stroke="{{C}}" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M14 84l46 24 46-24" fill="none" stroke="{{C}}" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/>'
  spark = '<path d="M58 12l9 24 25 9-25 9-9 25-9-25-25-9 25-9z" fill="#fff" stroke="{{C}}" stroke-width="6" stroke-linejoin="round"/><path d="M94 74l5 13 13 5-13 5-5 13-5-13-13-5 13-5z" fill="{{C}}"/>'
  cloud = '<path d="M38 84h46a24 24 0 0 0 0-48 32 32 0 0 0-60 8 22 22 0 0 0 14 40z" fill="#fff" stroke="{{C}}" stroke-width="6.5" stroke-linejoin="round"/><path d="M60 54v26" stroke="{{C}}" stroke-width="6" stroke-linecap="round"/><path d="M48 70l12 12 12-12" fill="none" stroke="{{C}}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>'
  robot = '<rect x="22" y="34" width="76" height="60" rx="14" fill="#fff" stroke="{{C}}" stroke-width="7"/><circle cx="46" cy="62" r="6" fill="{{C}}"/><circle cx="74" cy="62" r="6" fill="{{C}}"/><path d="M60 34V16" stroke="{{C}}" stroke-width="6" stroke-linecap="round"/><circle cx="60" cy="14" r="6" fill="{{C}}"/><path d="M42 80h36" stroke="{{C}}" stroke-width="5.5" stroke-linecap="round"/>'
  ticket = '<path d="M20 28H100A10 10 0 0 1 110 38V50A10 10 0 0 0 110 70V82A10 10 0 0 1 100 92H20A10 10 0 0 1 10 82V70A10 10 0 0 0 10 50V38A10 10 0 0 1 20 28Z" fill="#4aa8f0" stroke="#1c6fb8" stroke-width="6" stroke-linejoin="round"/><rect x="30" y="50" width="42" height="8" rx="4" fill="#fff"/><rect x="30" y="66" width="28" height="8" rx="4" fill="#fff"/>'
}

function Get-Icon {
  param([string]$Name, [string]$Colour, [int]$Size)
  $frag = $icons[$Name]
  if (-not $frag) { $frag = $icons['doc'] }
  $frag = $frag.Replace('{{C}}', $Colour)
  return ('<svg width="{0}" height="{0}" viewBox="0 0 120 120">{1}</svg>' -f $Size, $frag)
}

# ---------------------------------------------------------------- page template
$pageTemplate = @'
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>{{TITLE}}</title>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body { width: 1600px; height: {{H}}px; overflow: hidden; }
  body { font-family: "Poppins", "Nunito", "Segoe UI", system-ui, sans-serif; color: #22242a; background: #f6f5f1; }
  .canvas {
    width: 1600px; height: {{H}}px; padding: 40px 56px 36px;
    display: flex; flex-direction: column; justify-content: space-between;
    background-color: #f6f5f1;
    background-image: radial-gradient(#d9d7df 1.7px, transparent 1.7px);
    background-size: 26px 26px;
  }
  header { display: flex; align-items: center; justify-content: center; gap: 26px; }
  header svg { display: block; flex: none; }
  .titleblock { text-align: center; }
  h1 { font-size: {{HSIZE}}px; font-weight: 800; letter-spacing: -1.3px; }
  .sub { margin-top: 7px; font-size: 16.5px; font-weight: 700; color: #7c7a88; }
  .band { display: flex; align-items: center; gap: 18px; margin: 20px 0 14px; }
  .band .tag { font-size: 15px; font-weight: 800; letter-spacing: .9px; text-transform: uppercase; color: #fff; padding: 8px 18px; border-radius: 999px; white-space: nowrap; }
  .band .rule { flex: 1; height: 3px; border-radius: 2px; background: #dedbe4; }
  .band .note { font-size: 15.5px; font-weight: 700; color: #7c7a88; }
  .tag-read { background: #2e7d32; }
  .tag-write { background: #b25c14; }
  .tag-auto { background: #2c4b8c; }
  .row { display: flex; gap: 30px; }
  .card {
    flex: 1 1 0; height: {{CARDH}}px; background: #fff; border: 3px solid #26292f; border-radius: 26px;
    box-shadow: 0 9px 0 rgba(38,41,47,.07); padding: 20px 18px 16px;
    display: flex; flex-direction: column; align-items: center; text-align: center;
  }
  .card .icon { height: 138px; display: flex; align-items: center; justify-content: center; }
  .card h2 { font-size: 26px; font-weight: 800; letter-spacing: -.5px; line-height: 1.16; }
  .card h2.sm { font-size: 20px; }
  .card .pill { margin-top: 12px; font-size: 16px; font-weight: 700; padding: 8px 15px; border-radius: 999px; white-space: nowrap; }
  .card .meta { margin-top: auto; padding-top: 10px; font-size: 12px; font-weight: 700; color: #8a8894; line-height: 1.4; }
  .pill-green { background: #e6f2e2; color: #2c6e2f; }
  .pill-blue { background: #e2edfb; color: #1c5fa8; }
  .pill-teal { background: #dff0ee; color: #146a63; }
  .pill-slate { background: #e9e9f0; color: #40425c; }
  .pill-orange { background: #fdeada; color: #b25c14; }
  .pill-purple { background: #ece1f8; color: #6b28a6; }
  .pill-navy { background: #e3e9f7; color: #2c4b8c; }
  .pill-crimson { background: #fbe3e3; color: #a12b2b; }
  footer {
    align-self: center; display: flex; align-items: center; justify-content: center;
    width: 1382px; height: 66px; background: #eceaeff0; border: 3px solid #26292f;
    border-radius: 999px; font-size: 29px; font-weight: 800; letter-spacing: -.3px;
  }
</style>
</head>
<body>
<div class="canvas">
{{BODY}}
  <footer>{{FOOTER}}</footer>
</div>
</body>
</html>
'@

# ---------------------------------------------------------------- chapter content
$chapters = @(
  @{
    file  = 'chapter-00-skills'
    title = 'Chapter 00 &mdash; Skill Basics'
    sub   = 'Reusable Command Code skills &middot; a PRD or a Jira key in &rarr; a deliverable out'
    hsize = 54
    bands = @(
      @{ tag = 'Basic'; cls = 'tag-read'; note = 'PRD-driven &middot; 00_Basic_Skills/'; cards = @(
        @{ icon = 'table';  colour = '#2e7d32'; title = 'testcase-creator-skill';        pill = 'PRD &rarr; test cases';         pillCls = 'pill-green';  meta = 'CSV &middot; XLSX &middot; HTML &middot; VWO template' }
        @{ icon = 'doc';    colour = '#2e7d32'; title = 'testplan-creator-skill';        pill = 'PRD &rarr; test plan';          pillCls = 'pill-green';  meta = 'HTML &middot; PDF &middot; VWO template' }
        @{ icon = 'spark';  colour = '#8a8894'; title = 'api-response-validator-skill';  pill = 'Placeholder';                   pillCls = 'pill-slate';  meta = 'SKILL.md still pending' }
      )}
      @{ tag = 'Advanced'; cls = 'tag-write'; note = 'Jira-driven &middot; strict five-step workflow &middot; always stops for human sign-off'; cards = @(
        @{ icon = 'check';  colour = '#b25c14'; title = 'advance-testplan-creator';      pill = 'Jira key &rarr; review-ready plan'; pillCls = 'pill-orange'; meta = 'fetch &rarr; checklist &rarr; gaps &rarr; draft &rarr; gate' }
        @{ icon = 'search'; colour = '#b25c14'; title = 'references/';                  pill = 'gap analysis first';            pillCls = 'pill-orange'; meta = 'requirement-checklist + plan template' }
        @{ icon = 'layers'; colour = '#b25c14'; title = 'output/';                      pill = 'generated deliverables';        pillCls = 'pill-orange'; meta = 'KAN-4 plan &middot; VWO plan + cases' }
      )}
    )
    footer = 'PRD or Jira key &rarr; skill &rarr; output/ &middot; HTML &middot; PDF &middot; XLSX &middot; CSV'
  }

  @{
    file  = 'chapter-01-llm-basics'
    title = 'Chapter 01 &mdash; LLM Basics'
    sub   = 'One self-contained HTML study guide &middot; no build step, no server, LLMs from scratch'
    hsize = 54
    bands = @(
      @{ tag = 'Study guide'; cls = 'tag-read'; note = 'LLM_Fundamentals.html &middot; aimed at QA testers new to AI'; cards = @(
        @{ icon = 'book';   colour = '#2e7d32'; title = '13 Lessons';        pill = 'tokens &rarr; prompting';      pillCls = 'pill-green';  meta = 'hand-drawn diagrams' }
        @{ icon = 'flask';  colour = '#146a63'; title = '9 Hands-on Labs';  pill = 'runs in the browser';          pillCls = 'pill-teal';   meta = 'tokenizers &middot; probability bars &middot; context budgeting' }
        @{ icon = 'check';  colour = '#b25c14'; title = 'Quick Checks';     pill = 'collapsible Q&amp;A';          pillCls = 'pill-orange'; meta = 'check understanding as you go' }
        @{ icon = 'search'; colour = '#1c5fa8'; title = 'Glossary';         pill = '97 AI terms';                  pillCls = 'pill-blue';   meta = 'searchable + filterable &middot; plus a print-friendly reference' }
      )}
    )
    footer = 'Open LLM_Fundamentals.html in any browser &middot; lessons &middot; labs &middot; glossary'
  }

  @{
    file  = 'chapter-02-prompt-engineering'
    title = 'Chapter 02 &mdash; Prompt Engineering'
    sub   = 'The RICE_POT framework &middot; blank template &rarr; filled prompt &rarr; a generated test framework'
    hsize = 54
    bands = @(
      @{ tag = 'RICE_POT'; cls = 'tag-read'; note = 'Role &middot; Instructions &middot; Context &middot; Example &middot; Parameters &middot; Output &middot; Tone'; cards = @(
        @{ icon = 'doc';    colour = '#1c5fa8'; title = 'RICE_POT Template';        pill = 'blank prompt template';   pillCls = 'pill-blue';   meta = 'Template_RICE_POT/' }
        @{ icon = 'code';   colour = '#2e7d32'; title = 'Selenium + Java';          pill = 'Salesforce login';        pillCls = 'pill-green';  meta = 'REALPROMPT_RICE_POT.md &middot; Maven &middot; TestNG' }
        @{ icon = 'code';   colour = '#6b28a6'; title = 'Playwright + TypeScript';  pill = 'VWO login';               pillCls = 'pill-purple'; meta = 'REALPROMPT_RICE_POT_PW.md &middot; page objects' }
        @{ icon = 'gauge';  colour = '#b25c14'; title = 'Generated Frameworks';     pill = 'with Allure reports';     pillCls = 'pill-orange'; meta = 'SeleniumFramework/ &middot; PlaywrightFramework/' }
      )}
    )
    footer = 'RICE_POT template &rarr; filled prompt &rarr; generated framework &rarr; Allure report'
  }

  @{
    file  = 'chapter-03-prompt-engineering-qa'
    title = 'Chapter 03 &mdash; Prompt Engineering for QA'
    sub   = 'Three compact frameworks, one artifact each &middot; then 17 daily QA tasks, one framework per file'
    hsize = 52
    bands = @(
      @{ tag = 'Frameworks'; cls = 'tag-read'; note = 'same anti-hallucination guardrails across all three'; cards = @(
        @{ icon = 'doc';    colour = '#2e7d32'; title = 'STAR';  pill = 'functional test plans'; pillCls = 'pill-green';   meta = 'Situation &middot; Task &middot; Action &middot; Result' }
        @{ icon = 'table';  colour = '#146a63'; title = 'CLEAR'; pill = 'test cases';            pillCls = 'pill-teal';    meta = 'Context &middot; Limits &middot; Examples &middot; Action &middot; Review' }
        @{ icon = 'bug';    colour = '#a12b2b'; title = 'CRISP'; pill = 'bug reports';           pillCls = 'pill-crimson'; meta = 'Context &middot; Role &middot; Instructions &middot; Style &middot; Parameters' }
      )}
      @{ tag = 'Library'; cls = 'tag-write'; note = 'Task14Nov2026_QA_DailyTask/ &middot; 17 tasks &middot; an HTML usage guide beside each template'; cards = @(
        @{ icon = 'layers'; colour = '#b25c14'; title = 'RICE-POT &times;5';  pill = 'traceability tasks';   pillCls = 'pill-orange'; meta = 'requirement analysis &middot; RTM &middot; gap analysis' }
        @{ icon = 'search'; colour = '#b25c14'; title = 'CRISP &times;5';     pill = 'decision tasks';       pillCls = 'pill-orange'; meta = 'bug report &middot; triage &middot; code review &middot; PR merge' }
        @{ icon = 'check';  colour = '#146a63'; title = 'CLEAR &times;4';     pill = 'bounded-scope tasks';  pillCls = 'pill-teal';   meta = 'execution &middot; smoke &middot; UI/API &middot; coverage' }
        @{ icon = 'clock';  colour = '#2e7d32'; title = 'STAR &times;3';      pill = 'planning &amp; reporting'; pillCls = 'pill-green'; meta = 'regression &middot; scrum notes &middot; status report' }
      )}
    )
    footer = 'Task &rarr; framework &rarr; prompt template &rarr; output/*.docx'
  }

  @{
    file  = 'chapter-03-5-jobfit'
    title = 'Chapter 03.5 &mdash; Job Fit'
    sub   = 'Prompt-built job-search tooling &middot; two trackers and a resume/JD prompt'
    hsize = 52
    bands = @(
      @{ tag = 'Trackers'; cls = 'tag-read'; note = 'Chapter_03.5_JobFit/ &middot; local-first &middot; IndexedDB, no backend'; cards = @(
        @{ icon = 'table';  colour = '#2e7d32'; title = 'job-tracker';              pill = 'v1 &middot; single file';      pillCls = 'pill-green';  meta = 'native HTML5 drag &middot; src/App.jsx' }
        @{ icon = 'layers'; colour = '#146a63'; title = 'simple-and-best-job-tracker'; pill = 'v2 &middot; PWA';           pillCls = 'pill-teal';   meta = 'React + Vite &middot; dnd-kit &middot; Workbox' }
        @{ icon = 'cloud';  colour = '#1c5fa8'; title = 'Live on Vercel';            pill = 'installable offline';      pillCls = 'pill-blue';   meta = 'simple-and-best-job-tracker.vercel.app' }
      )}
      @{ tag = 'Board'; cls = 'tag-write'; note = 'six Kanban columns from Wishlist to Rejected &middot; every change persists instantly'; cards = @(
        @{ icon = 'layers'; colour = '#b25c14'; title = '6 Columns';        pill = 'drag, touch &amp; keyboard'; pillCls = 'pill-orange'; meta = 'Wishlist &middot; Applied &middot; Follow-up &middot; Interview &middot; Offer &middot; Rejected' }
        @{ icon = 'clock';  colour = '#b25c14'; title = 'Reminders';        pill = 'Overdue / due today';       pillCls = 'pill-orange'; meta = 'follow-up +7 days &middot; stale after 14' }
        @{ icon = 'gauge';  colour = '#b25c14'; title = 'Insights';         pill = 'funnel + weekly rate';      pillCls = 'pill-orange'; meta = 'interview rate by resume and source' }
        @{ icon = 'search'; colour = '#b25c14'; title = 'Source-aware links'; pill = 'LinkedIn / Naukri icons';  pillCls = 'pill-orange'; meta = 'jobUrl + migration from linkedinUrl' }
      )}
      @{ tag = 'Prompts'; cls = 'tag-auto'; note = 'the prompts that produced the apps, kept beside them'; cards = @(
        @{ icon = 'doc';    colour = '#2c4b8c'; title = 'Prompt_JobTracker';            pill = 'v1 spec';          pillCls = 'pill-navy'; meta = 'data model &middot; columns &middot; features' }
        @{ icon = 'doc';    colour = '#2c4b8c'; title = 'Prompt_simple-and-best';       pill = 'v2 spec + PWA';    pillCls = 'pill-navy'; meta = 'four build phases &middot; acceptance criteria' }
        @{ icon = 'target'; colour = '#2c4b8c'; title = 'Prompt_Resume_JD';             pill = 'resume + JD &rarr; PDF'; pillCls = 'pill-navy'; meta = 'RICE-POT &middot; scorecard &middot; gap table' }
      )}
    )
    footer = 'Prompt &rarr; app &rarr; npm run dev &middot; local-first, nothing leaves the browser'
  }

  @{
    file  = 'chapter-04-ai-agents'
    title = 'Chapter 04 &mdash; AI Agents Basics'
    sub   = 'Vibe-coded QA agents &middot; design &rarr; plan &rarr; implementation &middot; all three live on Vercel'
    hsize = 52
    bands = @(
      @{ tag = 'Agents'; cls = 'tag-read'; note = 'a Jira issue key in &rarr; a DRAFT document out &middot; Human Review Gate on every run'; cards = @(
        @{ icon = 'doc';    colour = '#1c5fa8'; title = 'Test Plan Generator';    pill = 'KAN-5 &rarr; 8 sections';  pillCls = 'pill-blue';   meta = 'React + Vite &middot; Express &middot; Vercel' }
        @{ icon = 'target'; colour = '#6b28a6'; title = 'Test Strategy Builder'; pill = 'KAN-5 &rarr; 14 sections'; pillCls = 'pill-purple'; meta = 'Express + vanilla JS &middot; Vercel' }
        @{ icon = 'table';  colour = '#146a63'; title = 'Test Case Generator';   pill = 'KAN-4 &rarr; test cases'; pillCls = 'pill-teal';   meta = 'Express + vanilla JS &middot; Vercel' }
      )}
      @{ tag = 'Build'; cls = 'tag-auto'; note = 'the same three-step shape inside every agent folder'; cards = @(
        @{ icon = 'layers'; colour = '#2c4b8c'; title = '00_design';          pill = 'screen mockup';        pillCls = 'pill-navy'; meta = 'screen_design*.png' }
        @{ icon = 'doc';    colour = '#2c4b8c'; title = '01_plan';            pill = 'RICE-POT + template';  pillCls = 'pill-navy'; meta = 'the framework plus the template to fill' }
        @{ icon = 'code';   colour = '#2c4b8c'; title = '02_implementation';  pill = 'the working app';      pillCls = 'pill-navy'; meta = 'src/ &middot; vercel.json &middot; README' }
        @{ icon = 'cloud';  colour = '#2c4b8c'; title = 'Deployed';           pill = 'three Vercel projects'; pillCls = 'pill-navy'; meta = 'secrets set in Vercel, not the repo' }
      )}
    )
    footer = 'Jira key &rarr; agent &rarr; DRAFT document + Human Review Gate'
  }
)

# ---------------------------------------------------------------- build + render
foreach ($ch in $chapters) {
  $bandCount = $ch.bands.Count
  $cardH     = switch ($bandCount) { 1 { 372 } 2 { 344 } default { 296 } }
  $pageH     = switch ($bandCount) { 1 { 830 } 2 { 1230 } default { 1420 } }

  $body = ''
  foreach ($b in $ch.bands) {
    $cards = ''
    foreach ($c in $b.cards) {
      $cls = if ($c.title.Length -gt 22) { ' class="sm"' } else { '' }
      $icon = Get-Icon -Name $c.icon -Colour $c.colour -Size 128
      $cards += @"
    <div class="card">
      <div class="icon">$icon</div>
      <h2$cls>$($c.title)</h2>
      <div class="pill $($c.pillCls)">$($c.pill)</div>
      <div class="meta">$($c.meta)</div>
    </div>

"@
    }
    $body += @"
  <div class="band">
    <span class="tag $($b.cls)">$($b.tag)</span>
    <span class="rule"></span>
    <span class="note">$($b.note)</span>
  </div>
  <div class="row">
$cards  </div>

"@
  }

  $header = @'
  <header>
'@ + (Get-Icon -Name 'chat' -Colour '#26292f' -Size 88) + @'
    <div class="titleblock">
      <h1>{{TITLE}}</h1>
      <div class="sub">{{SUB}}</div>
    </div>
'@ + (Get-Icon -Name 'ticket' -Colour '#1c6fb8' -Size 88) + @'
  </header>
'@

  $body = $header + "`n" + $body

  $html = $pageTemplate.Replace('{{TITLE}}', $ch.title).
                        Replace('{{H}}', [string]$pageH).
                        Replace('{{HSIZE}}', [string]$ch.hsize).
                        Replace('{{CARDH}}', [string]$cardH).
                        Replace('{{BODY}}', $body).
                        Replace('{{FOOTER}}', $ch.footer)
  $html = $html.Replace('{{TITLE}}', $ch.title).Replace('{{SUB}}', $ch.sub)

  $htmlPath = Join-Path $outDir ($ch.file + '.html')
  [System.IO.File]::WriteAllText($htmlPath, $html, (New-Object System.Text.UTF8Encoding($false)))

  $pngPath = Join-Path $outDir ($ch.file + '.png')
  if (Test-Path $pngPath) { Remove-Item $pngPath -Force }
  $src = $htmlPath.Replace('\', '/')
  $profile = Join-Path $env:TEMP ('cc-edge-' + [guid]::NewGuid().ToString('N'))
  $p = Start-Process -FilePath $edge -PassThru -Wait -NoNewWindow -ArgumentList @(
    '--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run', '--no-default-browser-check',
    '--force-device-scale-factor=2', "--window-size=1600,$pageH",
    "--user-data-dir=$profile", "--screenshot=$pngPath", '--virtual-time-budget=4000', "file:///$src"
  ) 2>$null
  '{0,-40} exit={1} exists={2}' -f $ch.file, $p.ExitCode, (Test-Path $pngPath)
}

Add-Type -AssemblyName System.Drawing
Get-ChildItem $outDir -Filter 'chapter-*.png' | ForEach-Object {
  $i = [System.Drawing.Image]::FromFile($_.FullName)
  '{0,-40} {1} x {2}  {3} KB' -f $_.Name, $i.Width, $i.Height, [math]::Round($_.Length / 1KB, 1)
  $i.Dispose()
}
