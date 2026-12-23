# Capabl 3D stories: plan

Status: **all nine stories and games are built** on the `games` branch. See `README.md` to run, test and deploy.

Changes from the plan below:

- Rounds last 40 to 80 seconds instead of about 40, because some games need more reading.
- Farmer advisory has six plots instead of three. The wrong suggestion is an insect treatment chosen from one photo of the top of a leaf. Rain is part of the game itself.
- Placement preparation ends with one interview question.
- Not yet checked: a real Android phone, Safari on iPhone, screen reader users, and how hard the games feel to students.

## Decisions to confirm

Approving the plan accepts these defaults.

1. **Reference file.** The brief says `reference/capabl-stories.html`, but the file is in the project root. I will move it to `reference/` unchanged.
2. **App location.** The app goes in this folder. OneDrive will try to sync `node_modules`, which can be slow and can lock files. If you prefer a folder outside OneDrive, tell me before step 2.
3. **The agent is scripted.** Its suggestions, including the wrong ones, are written in advance. No AI model is called, because the site must work offline. The tutorial says this to students.
4. **Tap to pick, tap to place.** Every game uses this instead of dragging, so mouse, touch and keyboard all play the same way.
5. **Sounds are generated in code** with Web Audio, so there are no sound files to download.
6. **Titles follow the reference file.** For example, "RTI response assistant", not "RTI response".

## Stack

Current stable versions, checked on 23 December 2026:

| Package | Version | Use |
|---|---|---|
| vite | 8.4.5 | Build |
| typescript | 7.1.2 | Types |
| three, @types/three | 0.188.0 | 3D |
| gsap | 3.15.1 | Motion |
| @fontsource/poppins | 5.3.1 | Local fonts, weights 400, 600 and 700 |
| vitest | 5.1.2 | Unit tests |
| playwright | 1.66.1 | Screenshots and full playthroughs, using the installed Chrome |

I installed all of these except Playwright in a scratch folder. A small Three.js scene with GSAP and depth of field type-checked and built to **166 KB gzipped**. The three font files add 24 KB. Vitest is installed there but has not been run.

## Architecture

```
reference/capabl-stories.html
src/
  main.ts          start-up, routes, WebGL check
  content.ts       all text from the reference file
  engine/          renderer and loop, quality levels, paper model kit, disposal, sound
  world/           three islands, nine landmarks, idle life, camera flights
  ui/              problem list, story panel, settings, styles
  shell/           timer, score, pause, tutorial, rounds, results
  problems/<id>/
    config.ts      tasks, tutorial text, agent suggestions
    scene.ts       three story shots and the game set
    rules.ts       game rules and scoring, with no Three.js
    game.ts        connects rules, scene and input
tests/
```

**One canvas, one loop.** A single renderer lives for the whole visit. The world and each problem are scenes that it swaps. GSAP's ticker drives the frame loop, so there is one clock to pause when the player pauses or hides the tab.

**Real buttons over 3D objects.** Each clickable object has an HTML button of at least 44px, positioned over it every frame. This gives hover, tap, tab order, visible focus and screen reader labels from one mechanism, with no separate keyboard version. Buttons that would overlap on a phone are avoided by framing one island, or one part of a game, at a time.

**Routes.** Each problem has an address such as `#/grievance`, so the browser's Back button works. The world's camera position is saved on entry and restored on exit.

**Lazy loading and offline.** Each problem is its own chunk, loaded when opened. Once the world is running and idle, the other chunks download quietly, so the site keeps working if the connection drops. Reloading while offline is not covered. That would need a service worker, which I can add if you want it.

**Clean-up.** Each problem registers its models, listeners and animations with one owner, which releases them on exit. Shared materials and geometry stay loaded. A test opens and closes all nine problems and compares GPU object counts.

**Exact text.** A unit test compares `content.ts` with the reference file, so any changed word fails the build check.

**No WebGL.** The HTML list of nine problems doubles as the fallback. Its cards open the full story and "What students build". The games need WebGL and are not offered there.

## Look and motion

- The palette is yellow, white, red and brown, plus their tints. There is no green or blue, so trees are yellow and red, and the sky is cream.
- Red on yellow has a contrast of about 3.5:1, which fails AA for normal text. Text on yellow is always brown. White on red is about 5.2:1 and passes.
- Models are rounded, low-poly shapes with matte materials, a warm main light and one shadow map.
- Each story paragraph gets one shot of roughly 6 to 10 seconds. It then settles into a quiet loop while the student reads.
- On desktop the text sits beside the scene. At 390px the scene takes the top of the screen and the text sits below it.
- With reduced motion on, camera moves become fades and each shot opens on its final pose.

## Shared game shell

- **Flow:** tutorial, round 1, short break, round 2, results. Each round lasts about 40 seconds, so timed play is about 80 seconds.
- **Same task both times:** both rounds have the same number of tasks and the same difficulty, with different details so memory does not help.
- **Powers:** RAG, Tools and Agent are three large buttons in round 2. Each takes a moment to work and shows what it found or did.
- **Approval:** the agent's work arrives as a card with its reason and source. Nothing is final until the player approves or rejects it. Approving the wrong suggestion counts as a mistake and is explained in the results.
- **Results:** time, tasks done and mistakes come from the player's actual rounds. If round 2 went worse, the screen says so.
- **Untimed mode:** deadlines are removed and elapsed time is still recorded.
- **Losing:** the round ends calmly, explains what was left, and offers an instant retry.

## Games

### College

**1. Student support desk: managing a queue.** Students line up at a counter, each with a patience meter and a request in everyday words, such as "the bank wants proof that I study here". The player chooses whom to serve, picks the right form from the trays and stamps it. In round 1 the queue grows faster than one person can clear it. In round 2, RAG finds the current rule, Tools fills in the form, and Agent orders the queue by deadline and messages those waiting, which slows their meters. *Wrong suggestion:* a form taken from an outdated 2023 circular.

**2. Early academic support: combining clues.** The player is the mentor in a classroom of twelve desks. Attendance, marks and lab records are three separate views, and only one can be open at a time. The player remembers what each view showed, privately marks students whose clues are slipping in at least two, and chooses a quiet chat, catch-up notes or a practice quiz. In round 2, RAG brings up past support notes, Tools places all three clues side by side, and Agent suggests a plan and a check-in date. *Wrong suggestion:* flagging a student whose absences were approved leave and whose work is steady. Flags are visible only to the mentor. Checking on a student who is fine gets a neutral "doing well" and no label.

**3. Placement preparation: planning a route.** A student crosses a pond towards a target role. Each row offers three stepping stones, and each stone is a skill. Useful skills hold firm. Others sink gently and use up a week before the interview. In round 1, reading the job description also costs time. In round 2 the role changes, RAG pulls skills from the job description and a senior's interview notes, Tools runs a short mock question, and Agent lays out a full route. *Wrong suggestion:* more late-night coding problems for a data analysis role.

### Government

**4. Grievance resolution: clearing a live map.** Twelve complaints drop onto a 3D city map as paper pins while the sky darkens. The player opens a pin, merges it with others about the same fault, and routes it to Roads, Electrical, Water or Sanitation. Two faults on neighbouring streets look like duplicates but are not. In round 1 the pins arrive faster than they can be read. In round 2, RAG shows the department rule, Tools groups likely duplicates, and Agent proposes routes and sets follow-up reminders. *Wrong suggestion:* sending a pothole to Electrical because the complaint mentions a streetlight, as in the story. Streetlights come on across the map as faults are properly routed.

**5. RTI response assistant: search, then redact.** A wall calendar turns from day 1 to day 30. First, the player pulls boxes from record room shelves to answer four questions, using year and division labels, some of which changed when the department split. Then the pages open flat and the player blacks out home addresses and phone numbers while leaving public information visible. In round 2, RAG finds the files and an earlier reply, Tools marks suggested redactions, and Agent drafts the response for signature. *Wrong suggestion:* blacking out the contract amount, which is public spending.

**6. Gram panchayat planning: a placement puzzle.** The player places projects such as a toilet block, drain and water tank on a village grid. Each has simple site rules: the toilet block goes beside the school and away from the well. Each also needs a funding scheme that covers it, within one shared budget. In round 1 the scheme rules are long cards that must be opened one by one. In round 2, RAG finds the relevant rule, Tools checks costs, and Agent drafts a layout. *Wrong suggestion:* a plan using the old cost limit from before the amendment. Scheme names are invented.

### Community

**7. Welfare scheme navigator: finding a way through.** The player guides a family through a maze of counters seen from above, using arrow keys or by tapping the next junction. They collect the documents on the checklist and check each date. An expired document means a trip to the renewal counter. In round 2, RAG finds a second scheme the family already has every document for, Tools checks dates and names, and Agent draws the shortest route. *Wrong suggestion:* accepting a passbook whose name does not match the ID. Obstacles are always the system's, such as closed counters and unclear signs, never the family's.

**8. Farmer advisory: investigate, then decide.** The player cares for three plots with different problems. They turn over leaves, look closely at spots and read a weather board. For each plot they choose to treat, wait, remove affected leaves or call the expert. Acting before checking enough evidence is risky. In round 2, RAG compares symptoms with a crop guide, Tools fetches the forecast, and Agent proposes an action and can book the expert. *Wrong suggestion:* spraying today when rain is due tonight. One plot is truly unclear, and calling the expert is its best answer. Treatments are only called "for insects" or "for leaf disease", and a note says the game is not farming advice.

**9. NGO operations: dividing attention.** The screen has two halves: a desk and a classroom. At the desk, the player files receipts, notebooks and photos into three donor reports, each with its own dates and rules. In the classroom, children raise their hands and the lesson stalls if nobody responds. In round 1 the player must keep switching between them. In round 2, RAG reads each donor's rules, Tools sorts the clear items, and Agent drafts totals. *Wrong suggestion:* counting the same child twice in "children reached". The time saved goes visibly back to the class.

## Performance

| Level | Pixel ratio cap | Shadows | Depth of field |
|---|---|---|---|
| High | 2 | 2048px map | On, loaded separately |
| Medium | 1.5 | 1024px map | Off |
| Low | 1 | Simple painted shadows | Off |

- Phones start at medium. If the frame rate stays low for about two seconds, quality drops one level and stays there, to avoid flicker between levels.
- Trees, clouds, people and pins are instanced. Only one light casts shadows.
- Size targets, compressed: at most 350 KB for the first load and about 40 KB per problem. The brief allows 1.5 MB.

## Testing

- **Unit tests:** scoring, every game's rules, the wrong suggestions, saved progress with storage blocked, and exact text.
- **Browser runs:** each game completed by mouse, touch emulation and keyboard, at desktop size and 390px, with no console errors.
- **Measured in Chrome on this laptop:** frame rate, bundle size and memory after opening and closing all nine problems.
- **Not testable here:** a real mid-range Android phone, Safari on iPhone, and how a screen reader user experiences the games. CPU throttling can hint at phone speed but does not prove 30 fps. I will need you, or someone with the devices, to check these.

## Risks

| Risk | Response |
|---|---|
| Nine separate games and 27 story shots is a lot of work, and quality could drop towards the end | Build one at a time from a shared model kit, and review each before the next |
| Small 3D targets on a 390px screen | One area in frame at a time, 44px buttons, and text in HTML instead of on models |
| Two rounds in about 80 seconds is too fast to read | Short task text, an untimed tutorial, untimed mode, and tuning after you play the first game |
| Round 2 looks like a sales pitch for AI | Same difficulty, real results, and an agent that is sometimes wrong |
| The limited palette makes objects hard to tell apart | Every state also has a shape, icon or label |
| Three.js on low-end phones | Automatic quality levels, and testing on a real phone early |
| Stories about hardship feel trivial as games | Difficulty comes from the system, never from the person. Please check tone at every review |

## Order of work

1. This plan. **Stop for approval.**
2. The world and Grievance resolution in full: story, game and results. Desktop and 390px screenshots, then fixes. **Stop for review.**
3. The other eight, one at a time: RTI, Panchayat, Support desk, Early support, Placement, Welfare, Farmer, NGO.
4. Performance pass, accessibility pass and README, followed by a report of measured results and anything untested.
