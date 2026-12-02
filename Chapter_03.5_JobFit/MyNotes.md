Prompt for creating Job Tracker:
create a very simple, short Job Tracker in the folder Chapter_03.5_JobFit and use the @Chapter_03.5_JobFit/Prompt_JobTracker.md and host it and run it

We can run the Job tracker by navigating till Chapter_03.5_JobFit/job-tracker and giving command of npm run dev

Second version:
https://claude.ai/share/77619085-93b9-4dee-8366-949263ed68ab

create the app simple-and-best-job-tracker in the folder Chapter_03.5_JobFit and use the @Chapter_03.5_JobFit/Prompt_simple-and-best-job-tracker.md and host it and run it

Final post data shared:
So I built a job tracker for my own job hunt and figured I'd share it. Here's what's in it.

---

1. A Kanban board for the whole messy process

Six columns: Wishlist, Applied, Follow-up, Interview, Offer, Rejected
Drag a card to move it along, or reorder stuff inside a column
Works with a mouse, on touch, and yes — you can do it with just the keyboard
Each column shows how many cards are in it
2. Adding a job takes about 15 seconds

Only company and role are actually required
It'll warn you if you already added the same company and role
Resume field is a dropdown you can also type into, so I don't have to retype "SDET_Resume_v2" every time
Hit delete by accident? You get 5 seconds to undo
3. The little link icon matches where you applied

LinkedIn link shows the LinkedIn logo, Naukri shows a Naukri icon, careers pages get a globe, referrals get a people icon
Paste a linkedin.com or naukri.com URL and the Source field fills itself in
The drawer button says "Open Naukri posting" or "Open LinkedIn posting" depending on the job
4. It nags me about follow-ups so I don't have to remember

Applied date sets itself the moment a card leaves Wishlist
Follow-up date defaults to a week later
Cards say "Overdue", "Follow up today", or "Follow up in 4 days"
If an application sits untouched for 14 days it gets flagged "Stale"
5. Search, sort, and the numbers at a glance

Type in the search box and it filters by company or role as you type
Sort by Manual, Newest, or Oldest
Top bar shows Total, Applied, Interviews, Offers, Rejected, and my interview rate
6. Insights that made me realise things

Funnel view: Applied → Interview → Offer, with the conversion percentages
Applications per week, so I could see my own laziness in chart form
Interview rate by resume name and by source
All hand-rolled with CSS, no chart library
7. Everything stays on my machine

Data lives in the browser's IndexedDB. No signup, no server, nothing gets sent anywhere
Export a JSON backup whenever, import it back with Merge or Replace
It nags me if I haven't backed up in 30 days
One thing worth knowing: your data is tied to the exact URL, so what you enter on localhost won't show up on the live site — use Export/Import to move it
8. Sample data so you can poke around before committing

Hit "Load sample data" and you get 13 fake applications spread across all six columns, so nothing looks empty on first load
The dates are calculated relative to today, not hardcoded, so the reminder states always look right whenever you open it
One card shows "Overdue", one is "due today", one is "in 3 days", and Pixel Forge sits there with a "Stale" warning so you can see all four badge states at once
One card has a deliberately long title ("Senior Lead – Quality Engineering & Test Automation (Platform)") just to prove long text truncates instead of breaking the layout
Sample links point at the right source, so the LinkedIn and Naukri icons both get shown off
Every sample card is tagged isSample: true, so "Remove sample data" deletes only those and never touches a real application of yours
Clicking load twice won't create duplicates either — it checks by ID first
When the board is totally empty, there's a "Load sample data" button right in the middle of the empty state, so you're not hunting for it in the toolbar
9. Works offline and installs like a real app

You can install it to your desktop or phone home screen
After the first visit it loads with no internet at all
Shows an "Offline" badge when the connection drops
When there's an update it asks before reloading instead of yanking the app out from under you
10. Dark mode, shortcuts, doesn't ignore accessibility

Dark mode remembers what you picked
N for a new job, / to jump to search, ? to see all shortcuts
Every button and input is labelled, dialogs trap focus properly, and it uses system fonts so nothing loads from a CDN
11. I actually tested it

21 unit tests on the data layer and backup logic
12 end-to-end browser tests covering drag-and-drop, keyboard-only moves, export/import, and a real offline reload
---

Stack: React + Vite, Tailwind, IndexedDB with idb, @dnd-kit for the dragging, Workbox for offline. Deployed on Vercel.

Try it: https://simple-and-best-job-tracker.vercel.app/