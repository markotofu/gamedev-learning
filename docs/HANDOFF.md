# Handoff

Newest first. Read the first section when resuming work.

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
