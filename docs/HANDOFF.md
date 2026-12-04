# Handoff

Newest first. Read the first section when resuming work.

## Easier reading for beginners (4 December 2026)

Not committed: on the branch `claude/inspiring-easley-9169e6`, on top of `a8c47bf`.

- **Which lessons**: all 28 beginner lessons, plus the 15 densest of the other 31 (by the mean z-score of the six
  measures below): capstone-platformer, pathfinding-astar, ui-basics, global-illumination, transforms-hierarchy,
  lights-shadows, game-state-saving, builds, cameras-cinemachine, navmesh, materials-shaders, capstone-arena,
  profiling-performance, post-processing and animation-animator.
- **What changed**: the summary, the why and the first section now say in everyday words what the learner will be able
  to do. Long paragraphs are split, and lists buried in sentences are bullet or numbered lists. Terms are explained at
  first use in a few words, or linked to the lesson that teaches them (`[raycasts](#/concept/raycasts)`), and
  sentences that repeated each other are cut.
- **What did not change**: section titles (so section ids and saved progress), code, predictions, quick checks, quizzes,
  bank questions, problems, formulas and their legends, images and `minutes`. A script compared every lesson with
  `a8c47bf`: only prose fields changed, in these 43 lessons only, and no number, inline code, link, formula, legend or
  code block went missing (a few numbers that the old summaries repeated still appear in the body).
- **Measures**, taken on `a8c47bf` and after the rewrite with the same script. Prose is the summary, why, objectives,
  section text and notes, when, pitfalls and takeaways, without code or formulas. "Terms used early" counts glossary
  terms and acronyms used before the lesson bolds, links or expands them and that no required lesson teaches; it is a
  heuristic, and most of the 10 left are false hits, such as the verb "floats" for the type float.

| Measure, 43 lessons | Before | After |
| --- | --- | --- |
| Words of prose, total | 49 896 | 50 614 |
| Average sentence, words | 18.8 | 15.0 |
| Longest paragraph, words (mean of the lessons) | 84.0 | 53.6 |
| Longest paragraph in any lesson | 126 | 68 |
| Paragraphs over 70 words | 103 | 0 |
| Sentences over 30 words | 234 | 22 |
| Terms used early | 78 | 10 |
| Minutes, total | 1615 | 1615 |

### For next time

- The other 16 lessons (levels 2 and 3) were not rewritten; the densest of them are character-controller, particles,
  unity-tests and enemy-state-machines.
- `node tools/lesson-info.js` prints `?` instead of file:line for every lesson, because the content files put `id` and
  `branch` on separate lines and the tool looks for both on one.
- The melee, knockback and dialogue session also edits `js/data/concepts-play.js` (seven of the rewritten lessons live
  there), `js/data/catalog.js` and this file. After merging both branches, run `node tools/build-catalog.js`.

## Beginner navigation, How do I…?, no playground (3 December 2026)

Not committed: everything below sits in the working tree on top of `e7a0d40`.

- **Learning goals** (`js/data/goals.js`): twelve milestones from "Get Unity running" to "Finish a whole game". Every
  lesson is in exactly one goal, and the content test checks that no lesson needs a lesson from a later goal, so the goal
  order is the recommended order: "Up next" and the Complete Course track now follow it (`courseOrder` in
  `js/core/progress.js`). The map opens on a new **Goals** view for new learners (`mapLayout: 'goals'` in the default
  profile; `?view=` picks a view, and `?focus=` or `?branch=` still open the mind map), with "you are here", a Start
  button, the goal's project, and a filter for 2D or 3D games. The other map views get an "Up next" line, the side panel
  shows "You will be able to" and the goal of a lesson (objectives are now in `js/data/catalog.js`, +14 KB), and the
  dashboard has a goals card with a strip of all twelve.
- **2D, 3D or both**: `MLA.data.lessonDims` in `goals.js` marks 3 lessons as 2D (sprites-tilemaps, physics-2d,
  capstone-platformer) and 8 as mainly 3D; the other 48 apply to both. Chips show it on lesson pages, the map panel, the
  Goals view and How do I…?. A full split into 2D and 3D branches was not done: most lessons serve both, and the 2D and
  3D tracks already cut the path for each kind of game.
- **How do I…?** (`#/howto`, `js/data/howto.js`, `js/views/howto-view.js`): 33 tasks in 8 groups (move, jump, ground
  check, camera, swing a sword, hitboxes, health, knockback, shoot, aim, chase, patrol, waves, pickups, loot, doors,
  timers, animations, hit effects, UI, pause, saving, scenes, performance, debugging, builds, and more). Each lists every
  common way, when to pick it, the Unity API (all checked against the 6.4 scripting reference) and links to the exact
  lesson sections or problems; the content test checks every link. The search (Ctrl+K) lists the tasks as "How to".
- **Python Playground removed** (route, page, nav, the Playground button on samples, the dataset upload that lived in
  it, the Tinkerer achievement, its CSS). Samples stay editable in place; the Loot Lab project's "Start in your browser"
  now opens the randomness lesson. `js/core/store.js` keeps its `playground` fields so that older exports still import.
- **Fixes**: the welcome dialog's default track was `foundations`, an ML Atlas id that no longer exists; the map's
  search hint said "attention"; tracks are now called tracks on the map, dashboard and tracks pages ("Goal" means the
  twelve goals). Four diagram labels overflowed their boxes by a few pixels in wide fonts, probably what failed the
  browser tests on GitHub's Linux runners (`ubuntu-latest` uses wider fonts than Windows); with Verdana and DejaVu Sans
  forced, no label overflows now. Playwright now uses the `github` reporter in CI, so a failing test shows up as an
  annotation on the run.
- **Checks**: `npm test` passes (9 suites, 8188 content checks); `npm run test:e2e` passes locally (16 tests, one of
  them new for the Goals view and How do I…?); `node tools/check-links.js` checks every lesson link.

### For next time (needs the owner)

1. **Commit and push** this work (nothing is committed).
2. **GitHub Pages source**: the site at markotofu.github.io/gamedev-learning is served straight from the branch, so the
   deploy job (static lesson pages, precompiled templates, the strict CSP) never ran. In the repository's Settings, Pages,
   set the source to **GitHub Actions**. The last CI run failed in Browser tests (and the report-only visual job); after
   the next push, the annotations name the failing test if it still fails.
3. **GitHub Actions on Node 20** are deprecated; updating `actions/checkout`, `actions/setup-node` and
   `actions/upload-artifact` to versions on Node 24 needs a check of what is current.
4. **Two screenshots** need downloads: Cinemachine 3 (cameras-cinemachine) and the Unity extension for VS Code
   (debugging), both with computer use in a chat that has it.

Also done in this session: ML Atlas's unused examples are deleted (28 canvas demos, 26 diagrams including a dead
duplicate `lifecycle`, 18 walkthroughs, the files `demos-more.js`, `walks-ml.js`, `walks-dl.js`, `walks-more.js`).
`demos.js` keeps only the canvas kit and the `<mla-demo>` dispatcher (74 KB to 8 KB, loaded on every page), and a
lesson with a walkthrough no longer downloads about 180 KB of unused walkthroughs. `tests/walks.test.js` now expects at
least 8 walkthroughs (the course has 10).

## Unity Atlas: all 14 batches (29 November 2026)

Every lesson of `docs/COURSE_PLAN.md` is written. Nothing is committed yet beyond the first commit of the template.

- **Lessons (59) in 8 branches:** Start Here (5), C# for Unity (9), Game Math (6), Unity Fundamentals (8), Physics
  (7), Gameplay Systems (10), Graphics (6) and Shipping (8), in `js/data/concepts-<branch>.js`, with a question bank
  per branch (`bank-<branch>.js`). In all: 67 practice problems, 352 quiz questions, 222 glossary terms, 6 case
  studies, 7 sample projects (two of them the capstones), 19 chart scripts in `tools/charts`, and 4 synthetic datasets
  in `data/`, made by `tools/make-datasets.py`.
- **Tracks:** first-2d (goal: capstone-platformer), first-3d (goal: capstone-arena) and csharp-unity replace the
  sample `basics` track; `everything` and `custom` stay. `tests/e2e/app.spec.js` now opens `/track/first-2d`.
- **Screenshots (71)** come from `%USERPROFILE%\Desktop\UnityAtlasShots`, built by *Tools > Atlas Shots*
  (`Assets/Editor/ShotSetup.cs`); `docs/SCREENSHOTS.md` lists each one with how it was made. Two are not taken: the
  Cinemachine 3 camera (cameras-cinemachine), which needs the owner's OK to download the package, and a breakpoint in
  VS Code (debugging), which needs the owner's OK to install the Unity extension for VS Code.
- **Checked in Unity 6.4.11f1 and written into the lessons:** an empty Inspector field gives a NullReferenceException
  (not the UnassignedReferenceException of older versions); the unity-tests lesson's six Edit Mode tests pass in the Test
  Runner and from the command line, and its Play Mode test from the command line; a Windows build of the screenshot project is 106 MB
  in 188 files and took 162 s; the GC Alloc column shows four allocations a frame for a string and a list built in
  Update, and none for the lesson's ObjectPool.
- **Checks:** `npm test` passes (9 suites), `node tools/check-links.js` finds all 297 links working, and
  `npm run test:e2e` passes 15 of 15.
- **Left as they were:** per-user Unity preferences (the Console flag `kMonoEditorConsoleFlagsV2` is still 7554; the
  Shader Graph "open upon creation?" answer, No, is the owner's). Unity stored window positions and Profiler module
  states by itself. The screenshot project's active platform is Web, from the last batch build.
- **Possible clean-up:** ML Atlas's canvas demos, diagrams and 18 walkthroughs are still in `js/views/` as examples;
  no lesson uses them.

## Unity Atlas: batches 1 and 2 (24 November 2026)

The template became **Unity Atlas**, a Unity 6.4 course (`js/course.js`, `index.html`, `manifest.webmanifest`). The
approved plan of 59 lessons in 14 batches is `docs/COURSE_PLAN.md`. Nothing is committed yet beyond the first commit
of the template.

- **Lessons written (9):** what-is-engine, game-loop, install-unity, editor-tour, first-scene (Start Here);
  cs-variables, cs-control-flow (C# for Unity); vectors (Game Math); collisions (Physics). The three sample lessons
  were rewritten in place and keep their ids, section titles and problems. Files: `concepts-start.js`,
  `concepts-csharp.js`, `concepts-math.js`, `concepts-physics.js`; `concepts-sample.js` and `bank-play.js` are gone.
- **Branches:** start, csharp, math, physics. A branch joins `MLA.data.branches` with its first lesson, so Gameplay
  (`play`) returns in batch 9; the browser tests that zoomed to `play` now zoom to `physics`.
- **New views:** `js/views/demos-game.js` (delta-time, vector-arrows, dot-product; the delta-time canvas draws at the
  width it is shown at, so its labels stay readable on phones), `js/views/walks-game.js` (fixed-step, sort-sweep with
  the learner's own points, wave-spawn), and the diagrams engine, hub and editor-layout in `diagrams.js`.
- **Charts:** `tools/charts/float_precision.py` and `tools/charts/collision_pairs.py`.
- **Checks:** `npm test` passes (9 suites), `node tools/check-links.js` finds all 44 links working, and the in-app
  self-test passes 9 of 9 problems and 14 of 14 samples in Pyodide. The lessons were looked at in the browser at
  desktop and phone width, in a light and a dark theme. `npm run test:e2e` has not been run in this batch.
- **One test made sturdier:** `tests/views.test.js` no longer assumes that the fourth section of the first lesson is
  readable (it picks the first readable section after the third).
- **Not done:** editor screenshots, because the chat had no computer-use tools; `docs/SCREENSHOTS.md` lists each one
  with its file name and place. `siteUrl` in `js/course.js` assumes the repository will be called `gamedev-learning`.

## The course template (23 November 2026)

This branch, `course-template`, was made from ML Atlas (`main` at commit `cc09088`) to start other courses, the first
being a Unity game-development course (`docs/UNITY_COURSE_PROMPT.md`).

- **Settings.** `js/course.js` holds the course id, name, subject, owner, contact, dates and address. Every place
  learners see the name reads it; the storage key, the uploads database, progress file names and the app id in
  exports come from the id, so two courses on one site (`you.github.io/a`, `you.github.io/b`) keep separate progress,
  and a progress file from one course is refused by another. The service worker names its cache after its address and
  deletes only its own old caches.
- **Content.** The 123 ML lessons, their question banks, glossary, tracks, projects, datasets, chart scripts and the
  old-progress migration were removed. A sample course on game development takes their place: three lessons (the game
  loop and delta time, vectors for movement, collision detection) in three branches, with a quiz, a check, a
  prediction, a chart, an image, Python samples, Unity C# scripts and a practice problem each, plus glossary terms,
  bank questions, a track, a sample project and placement questions.
- **New in the engine.** An `image` section type (screenshots and figures from `assets/images/`, alt text required,
  read aloud, checked by the content test), C# highlighting (`lang: 'csharp'`), `tools/capture-window.ps1` for window
  screenshots on Windows, branch achievements and question-bank files derived from the branch list, and `BRANCHES`
  in the placement engine.
- **Tests.** The Node tests and browser tests no longer name ML lessons: they pick course lessons by what they contain,
  except a short list of checks that name sample lessons (`docs/MAKING_A_COURSE.md`, section 9).
- **Kept as examples.** ML Atlas's canvas demos, diagrams and 18 walkthroughs stay in `js/views/`; no sample lesson
  uses them, so learners never load them.
