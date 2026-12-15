# Handoff

Newest first. Read the first section when resuming work.

## Batch 18 pictures (16 December 2026)

Not committed: the owner commits and pushes when they ask. On 15 December 2026 the owner approved taking the batch 18
pictures, with the installs of Memory Profiler 1.1.12 and Addressables 2.9.1 in the screenshot project.

- **Pictures**: 18 new files in 19 image sections: profiling-performance 1, cpu-costs 3, jobs-burst 2,
  rendering-performance 4, lod-culling 4 (one shows the URP Asset picture again, for GPU Occlusion Culling) and
  memory-loading 5. All were taken without computer use, by the builders *21a* to *21ne* in the screenshot project;
  `docs/SCREENSHOTS.md` lists each picture with its builder and crop, and the notes say how the windows were driven.
- **Text that now matches Unity 6.4**: profiling-performance names the render thread's wait
  Gfx.WaitForGfxCommandsFromMainThread (it said Gfx.WaitForCommands); rendering-performance describes the Statistics
  window as it is (Global Frametime, GPU Frametime, how the CPU's time divides between the main and render threads,
  Draw Breakdowns); memory-loading says where the capture button is (Capture New Snapshot in an empty window, Capture
  in the bar once a snapshot is open).
- **Installed** in the screenshot project with the owner's OK: Memory Profiler 1.1.12 and Addressables 2.9.1 with the
  Scriptable Build Pipeline 2.6.1, which brought Editor Coroutines 1.1.0 and Profiling Core 1.0.3. All five come from
  the package files the editor bundles, so nothing was downloaded. The lesson's AreaLoader and DungeonDoor now compile
  inside Unity too, in an assembly of their own, against the installed Addressables.
- **Found while taking them**:
  - lod-culling, step 4 of baked occlusion culling: in the URP screenshot project, the Visualization mode of the
    Occlusion Culling overlay hid nothing in the Scene view, so the picture shows the Bake tab and the view volumes
    instead. The cause was not found; the step's wording may need a note for URP.
  - The model's Animator comes with Apply Root Motion ticked. The lesson keeps Always Animate for root motion, so the
    Culling Mode picture shows an enemy with root motion off.
  - Left out: the **Jobs > Burst** menu, which opens only with a click (computer use); a material with Enable GPU
    Instancing, which the lesson never asks for and whose foldouts are a per-user preference; the Profile Analyzer,
    which was not approved.
- **Unity left as found**: the editor is closed, the two Memory Profiler snapshots (1.3 GB each) are deleted, and the
  layout is back to Default. The per-user preferences were compared with an export taken before the session: the 27
  new values (window positions and splits, the Groups window's columns, two Game view keys) were deleted and the 3
  changed ones put back, and a last comparison shows no difference.
- **Checks**: `npm test` passes (9 suites; content 13216, problems 544, narrate 2184, walks 114, placement 381), and
  `npm run test:e2e` passes 18 of 18, among them every lesson rendering on a phone screen and passing the
  accessibility check. In the app, the memory-loading pictures load and open full size.

### For next time (needs the owner)

1. **Commit and push** these pictures and text changes, when the owner asks.
2. **The Jobs > Burst menu** picture, with computer use.
3. **lod-culling step 4**: whether the Visualization step needs a note for URP.
4. **ML Atlas**: the quiz key bug and the editor error marks (`docs/FIX_EDITOR_ERROR_MARKS.md`).
5. **Two checks that report false failures**, offered on 15 December 2026 and not yet approved: `tools/check-links.js`
   could try GET after a HEAD that answers 404 (two Google Play help links in publishing), and
   `tests/e2e/visual.spec.js` could ask for reduced motion (the net-lag and spatial-grid demos time out there).
6. **Android Build Support** (optional), as in the list below.

## Batch 18: making the game run smoothly (15 December 2026)

Committed and pushed at the owner's request ("once done and good, push", 15 December 2026); the editor-error fix
before it is `f20a0f9`. On 14 December 2026 the owner approved the batch 18 plan in `docs/COURSE_PLAN.md`, asked to
start writing, and asked for a setting that shows the right answers once a quiz is finished.

- **Right answers after a quiz**: Progress & Sync has a new setting, "Show the right answers when I finish a quiz"
  (`profile.quizAnswers`, on by default), and a finished quiz has the same checkbox above its results. Turned off, a
  finished quiz marks each answer right or wrong but keeps the right answers, and the explanations of wrong answers,
  hidden, so the quiz can be tried again. Writing it found a bug: the lesson quiz's runner was keyed on the number of
  attempts, which grows when a quiz is finished, so the results vanished the moment a quiz was submitted. The runner
  is now keyed on `quizRun` in `js/views/concept-view.js`, which changes only when a new quiz starts. A new e2e test
  covers both. ML Atlas has the same key (`:key="(quizQs[0] && quizQs[0].q) + pr.quizAttempts"`) and the same bug.
- **profiling-performance** gains "Which one is late: CPU or GPU" (the Highlights module, the render thread and
  `Gfx.PresentFrame`) and "Profiling on the device" (a development build with Autoconnect Profiler); glossary CPU-bound,
  GPU-bound.
- **rendering-performance**, Faster Rendering: Draw Calls and Batching (Graphics, `concepts-gfx.js`): what a draw call
  costs, diagram `dg-frame-cpu-gpu`, the Statistics window and the Frame Debugger, a predict-first sample that sorts
  draws by shader, demo `batching`, the ways to draw with fewer calls with when to pick each, grass drawn with
  `Graphics.RenderMeshInstanced`, a generated level joined with `StaticBatchingUtility.Combine`, and what to do when
  the GPU is the late one. Problem `count-batches`.
- **lod-culling**, Drawing Less: Culling and Levels of Detail (Graphics, 3D): frustum culling, distances per layer,
  occlusion culling baked or on the GPU, demo `culling-view`, LOD Groups and Mesh LOD, a predict-first sample of the
  level each tree shows, the chart of triangles against the far plane (`tools/charts/lod_triangles.py`), a LOD Group
  built from a script, impostors and "Unrealistic on purpose". Problem `lod-level`.
- **cpu-costs**, Cheaper Scripts, Physics and UI (Shipping): an update manager, enemies that think in turns, a
  predict-first count of pair checks with its chart (`pair_checks.py`), demo `spatial-grid` and a spatial grid in C#,
  physics and animation, UI canvases and "Unrealistic on purpose". Problem `neighbour-pairs`.
- **jobs-burst**, Many Things at Once: Jobs and Burst (C#): one thread for your scripts, when to pick the main thread,
  a background thread, jobs, Burst or Entities, a save written on a background thread, walkthrough `job-frame`, a
  school of fish moved by a job, races and the safety checks, raycasts in a batch, Burst, and Amdahl's law with a
  predict-first sample and its chart (`amdahl.py`). Problem `parallel-time`.
- **memory-loading**, Memory, Loading and Addressables (Shipping): what fills memory, the memory of some devices
  (checked on the makers' pages in December 2026), the Memory Profiler and two snapshots compared, leaks with a
  security camera that cleans up after itself, the ways to load assets with when to pick each, diagram
  `dg-asset-loading`, a predict-first sample of memory through six areas with its chart (`area_memory.py`),
  Addressables (marking, groups, labels, loading, counting and releasing), an area loaded by label and a dungeon
  loaded with a progress bar. Problem `ref-counts`.
- **Around the lessons**: the sixteenth goal, "Make it run smoothly" (`performance`, in `goals.js`), with lod-culling
  labelled 3D; 25 glossary terms; five bank questions for each new lesson; the How do I…? tasks `big-scene`,
  `many-objects` and `load-assets`, and ways added to performance, game-feel, save-load and scenes;
  `CLAUDE.md`, `docs/UNITY_COURSE_PROMPT.md` and `map-view.js` say sixteen goals. `docs/CONTENT_GUIDE.md` lists all
  29 demos, 36 diagrams and 13 walkthroughs again (it had stopped at 22, 25 and 10). What changed from the plan is in
  the batch 18 status of `docs/COURSE_PLAN.md`.
- **C# checked without opening Unity**: every C# sample of the batch was compiled with the editor's own Roslyn
  compiler (`Editor/Data/NetCoreRuntime/dotnet.exe` running `Editor/Data/DotNetSdkRoslyn/csc.dll`, with
  `-langversion:9.0 -nostdlib -target:library`) against `NetStandard/ref/2.1.0/netstandard.dll`, the
  `Managed/UnityEngine/UnityEngine*.dll` modules and the screenshot project's `Library/ScriptAssemblies` (Burst,
  Collections, Mathematics, uGUI). For the Addressables samples, Profiling Core, the ResourceManager and Addressables
  2.9.1 were first compiled from the package files the editor bundles (`Editor/Data/Resources/PackageManager/Editor`),
  unpacked into a scratch folder: nothing was installed. A copy with a wrong API name fails, as it should. The scripts
  were scratch files and are not in the repository.
- **Checks**: `npm test` passes (9 suites; content 13121, problems 544, narrate 2165, walks 114), `npm run test:e2e`
  passes 18 of 18, the Verdana label check passes on the six lessons, the strict page without `unsafe-eval` and the
  deploy's snapshot step work, the three new demos fit a 375 px screen in a dark theme, and the 57 external links of
  the six lessons answer 200. The e2e run used `MLA_URL=http://localhost:8080`: another session's ML Atlas server held
  port 4173, and Playwright reuses whatever answers there, so the first run tested ML Atlas's lessons and failed.

### For next time (needs the owner)

1. **Batch 18 pictures** (`docs/SCREENSHOTS.md`, "Still to take: batch 18"): computer use in the screenshot project,
   and for memory-loading the OK to install the Memory Profiler 1.1.12 and Addressables 2.9.1 with the Scriptable
   Build Pipeline 2.6.1, which ship with the editor as package files.
2. **ML Atlas**: the quiz key bug above, and the editor error marks (`docs/FIX_EDITOR_ERROR_MARKS.md`).
3. **Android Build Support** (optional), as in the list below.

## Editor error marks (14 December 2026)

Not committed: the owner commits and pushes when they ask. The owner reported that in the practice problems the mark
of a syntax error showed up away from the code. A separate session found three causes and fixed them:

- **The visible code drifted from the textarea and the line numbers.** The editor's highlighted overlay,
  `<pre class="editor-hl hl">`, also matched the more specific code-block rule `pre.hl`, so it used that rule's
  smaller font size and line height. `.editor .editor-hl` and `.editor .editor-input` in `css/app.css` now win. The
  editor text grows slightly, to the size the font setting in Progress & Sync names, and follows that setting.
- **Python's line for a missing block.** `_mla_err` in `js/engines/python.js` now chooses the line with
  `_mla_code_line`: the line a missing-block message names, otherwise the nearest line with code above it. It reads
  the code lines the way Python and the editor count them.
- **A mark that outlives its code.** `errorLine` in `js/views/problem-view.js` shows the mark only while the code is
  the code that ran.

Tests: 14 broken programs in `tests/problems.test.js` (run by `tests/run_problems.py` under CPython), and a browser test
that checks the mark's line and its alignment at a 20px font. `npm test` passes (problems 519), and `npm run test:e2e`
passes 17 of 17. ML Atlas has the same bug: `docs/FIX_EDITOR_ERROR_MARKS.md` is the guide to fix it there.

## Batch 16, part two: 3D characters and online play (9 December 2026)

Not committed: the owner commits and pushes when they ask. On 9 December 2026 the owner asked for two items of the last
list: commit and push batch 17, and the downloads already approved. Batch 17 is pushed (`dc830ce`), but its CI run
failed: Linux draws labels in a wider font than Windows, and the e2e check "demos keep their proportions and diagram
labels fit their boxes" found four labels crossing a box edge, two in the walkthrough `startup-order`
(code-architecture) and two in `dg-release-timeline` (publishing). The deploy was skipped, so the published site is
still `3f6db8e`. The four labels are now split or shortened in the working tree. To catch such labels on Windows, set
`--font` to `Verdana, sans-serif` and `--mono` to `"Courier New", monospace` on the page and run the same check: with
Verdana it found the same four labels as CI, and no others.

- **Installed** in the screenshot project, with the owner's OK: Netcode for GameObjects 2.12.0 (the version the 6.4
  editor lists; the Package Manager recommends 2.13.3, whose changelog renames nothing the lesson shows), Multiplayer
  Play Mode 2.0.2, Cinemachine 3.1.8 and ProBuilder 6.0.9. The rigged humanoid needed no download: DefaultMale, with
  idle, walk, jog and sprint clips, is in the Cinemachine 2.10.7 sample that the editor bundles. The online lesson's
  scripts compile there.
- **character-animation-3d**, Animated 3D Characters (Gameplay Systems, in `concepts-play-extra.js`): where 3D
  characters come from, how a character fits together (diagram `dg-character-rig`), Humanoid, Generic or Legacy, one
  walk for many bodies, blend trees by speed with a predict-first sample of the clip weights and the demo `blend-tree`,
  feet that do not slide with a predict-first sample and the chart "How far the feet slide"
  (`tools/charts/foot_slide.py`, with its README row), moved by code or by the animation (speed from the real velocity,
  root motion through a CharacterController), layers and Avatar Masks with an attack on the upper body, IK with a head
  that looks at the nearest enemy, and "Unrealistic on purpose". Problem `blend-weights`; glossary Rig, Avatar,
  Retargeting, Blend tree, Root motion, Avatar Mask, Inverse kinematics; five bank questions in `bank-play.js`; four
  ways added to the How do I…? task `animations` (labelled 3D) and one to game-feel; joins the `player` goal and the
  3D list in `goals.js`; the first-3d track gains it.
- **online-multiplayer**, Online Multiplayer: How It Works (Gameplay Systems, `concepts-play-extra.js`, after
  local-multiplayer): what changes online, authority (diagram `dg-net-authority`: inputs up, snapshots down), where the
  server runs, state, events or inputs, ticks and snapshots with a predict-first sample and the demo `net-lag`
  (latency, send rate and the buffer), drawing others in the past, prediction with the walkthrough `prediction`, lag
  compensation, a predict-first sample of bytes per second and its chart (`tools/charts/net_bandwidth.py`), the pieces
  of Netcode for GameObjects with buttons that start a game, a player the server moves and a score in a
  NetworkVariable, Multiplayer Play Mode, which networking library, and "Unrealistic on purpose". Problem
  `interpolate-snapshots`; glossary Authority, Latency, Tick rate, Snapshot interpolation, Client-side prediction, Lag
  compensation, Remote procedure call, NetworkVariable; five bank questions in `bank-play.js`; the How do I…? task
  `online-play` in "Playing together" (ten ways), a way in game-feel and a link from local-coop; joins the `together`
  goal.
- **Pictures, fourteen**, all without computer use (*20a* to *20ae* in the screenshot project; notes in
  `docs/SCREENSHOTS.md`): for character-animation-3d the Rig tab, the blend tree in the Animator window and in the
  Inspector, a state whose speed follows a parameter and an Avatar Mask; for online-multiplayer the Multiplayer Center,
  the NetworkManager, Unity Transport, a NetworkTransform and the Multiplayer Play Mode window; for cameras-cinemachine
  a Cinemachine Camera in the Inspector and its dead zone in the Game view (the Cinemachine 3 picture that waited for
  the download); for local-multiplayer a Target Group camera; for level-design a blockout of ProBuilder shapes. The
  text beside each was checked against it: the mask's steps name the parts to click, and the online lesson names the
  Netcode version pictured and how virtual players are added. Unity's views were left as they were (the Scene view is
  back in 2D mode), and no per-user preference was written.
- **Docs**: the batch 16 status in `docs/COURSE_PLAN.md` (77 lessons; only the Android module waits);
  `docs/SCREENSHOTS.md` lists the fourteen pictures, the builders *20a* to *20ae* and their notes.
- **Checks**: `npm test` passes (9 suites; content 12219, problems 491, narrate 2023, walks 106), `npm run test:e2e`
  passes 16 of 16 on Windows, the Verdana label check passes on all 77 lessons (46 diagrams and walkthroughs), and at
  375 px none of the seven lessons with new pictures or labels scrolls sideways and all their pictures load.

### For next time (needs the owner)

1. **Commit and push**: nothing since `dc830ce` is committed, and the site deploys again only once the label fix is
   pushed.
2. **Android Build Support** (optional, for touch-mobile's last step): a 1.56 GB download, 6.96 GB installed, through
   Unity Hub with an administrator prompt; its Android SDK and NDK come under Google's licence, which the owner would
   accept. Until then, the Web build is the lesson's route to a phone.
3. **Optional**: Netcode for GameObjects 2.13.3, the version the Package Manager now recommends (a download; the
   pictures of 2.12.0 show the same settings).
4. **Optional, no download**: a picture of a Cinemachine track for timeline-cutscenes.
5. **Optional**: the gym picture with grid snapping switched on, as in batch 17's list (a per-user preference).

## Batch 17: design, structure and release (8 December 2026)

Batch 16 so far is committed and pushed (`3f6db8e`); its deploy passed. On 8 December 2026 the owner asked what is
still missing for a full game-development course, then asked for a plan for the biggest gaps and to start writing as
soon as it was done. The plan is "Batch 17: designing, structuring and releasing a game" in `docs/COURSE_PLAN.md`:
game-design, level-design, code-architecture, progression, turns-grids, timeline-cutscenes and publishing, a
fifteenth goal ("Design a game worth playing"), and no downloads. The prerequisites were tried on the lesson graph as
stubs and pass the content test's rules. Lessons are written in the plan's order; progress is recorded below as each
one is done.

- **game-design** (Gameplay Systems, in the new `js/data/concepts-design.js`, listed in `tools/content-files.json`
  before concepts-gfx.js): the four parts of a game, the core loop and the loops around it (diagram `dg-core-loop`,
  drawn with a new `frame` helper in `js/views/diagrams.js`), MDA, interesting choices, two predict-first samples
  (a dominated weapon; a sure jab against a risky swing), four ways to start a design, prototypes and playtests, a
  tuning component with Range, Tooltip and ContextMenu, and "Unrealistic on purpose" (the two-number roll: a shown
  90% hits 98.1%, computed in Python; a first time that always works; a lost run that still counts). Problem
  `dominated-options`; glossary Core loop, Dominant strategy, Prototype; five bank questions; How do I…? task
  `design-fun`, a game-feel way and a plan-scope link; the new goal `design` ("Design a game worth playing", icon
  star) after `player`, and "fourteen" changed to "fifteen" in the goals.js and map-view.js comments.
- **level-design** (Gameplay Systems, `concepts-design.js`): the critical path, five layouts (diagram
  `dg-level-layouts`), numbers first with a gym level, blocking out with the four kinds of snapping (checked
  against the 6.4 manual pages GridSnap, SnapIncrements, GridShortcuts and PositioningGameObjects), teaching without
  words in four steps (not attributed to anyone), a TeachingHint script, guiding the eye, peaks and rests, a
  predict-first plan check and the chart "Two versions of one level" (`tools/charts/level_pacing.py`, with its README
  row), and "Unrealistic on purpose". Problem `teach-before-test`; glossary Critical path, Affordance, Pacing (the
  plan's "blockout" is already part of Greybox); five bank questions; How do I…? task `design-level`, a tile-levels
  way and a game-feel way; joins the `design` goal; the first-2d and first-3d tracks gain it. Its screenshot, a gym
  level on the grid, is taken.
- **code-architecture** (C# for Unity, at the end of `concepts-csharp.js`): near or far, the eight ways in a table
  (diagram `dg-script-links`: one game across a bootstrap, a level and a UI scene and an event channel asset), a safe
  AudioManager singleton, a VoidEventChannel with a sender and a listener, a service locator with a bootstrap, where
  managers live (four ways), the start-up order, a predict-first rounds sample and the walkthrough `startup-order`
  (in `walks-game.js`). Checked against the 6.4 scripting reference: `FindFirstObjectByType`, and `FindObjectsByType`
  with a sort mode, are obsolete in 6.4, so the lesson uses `FindAnyObjectByType` and says so (the plan named
  FindFirstObjectByType; `docs/UNITY_COURSE_PROMPT.md` said FindObjectOfType gave way to it, now corrected).
  Problem `start-order`; glossary Singleton, Event channel, Service locator, Domain reload; five bank questions in
  `bank-csharp.js`; two placement `POOL` entries; How do I…? task `scripts-talk`, with ways added to
  organise-project and scenes; joins `bigger-scripts` after scriptable-objects; the csharp-unity track gains it.
  Its two screenshots, the bootstrap in Play mode and the rounds in Script Execution Order, are taken.
- **progression** (Gameplay Systems, in `concepts-design.js` after level-design): currencies in a table with when to
  pick each (a premium currency named, with why many players distrust it, and Apple's App Store rule 3.1.1 on showing
  the odds of paid random rewards, checked on Apple's page on 8 December 2026), sources and sinks, a predict-first
  sample of thirty runs with and without repairs and its chart from `tools/charts/economy.py`, shops with fixed,
  rotating or random stock and sell prices that cannot print coins, four kinds of upgrade with the cost-curve formula,
  a Wallet with `TrySpend`, Upgrade assets with prerequisites and an UpgradeShop, quests as data (diagram
  `dg-quest-states`), counting from game events or from the inventory, QuestData, GameEvents and QuestLog in C#, and
  "Unrealistic on purpose". Problem `quest-progress` (steps in order); glossary Currency sink, Meta-progression,
  Objective; five bank questions in `bank-play.js`; How do I…? tasks `shops-upgrades` and `quests`, with ways added to
  loot, save-load and game-feel and links from inventory and dialogue; joins `game-systems` after balance-curves. Its
  screenshot, a quest asset in the Inspector, is taken.
- **turns-grids** (Gameplay Systems, in `concepts-design.js` after progression): five turn structures in a table with
  when to pick each, a turn manager with two rules (input only while it waits; the rules change at once and the
  animation follows), four kinds of grid with when to pick each, the Grid's Cell Layout, Size, Gap and Swizzle, point
  top and flat top hexagons, and WorldToCell, CellToWorld (the bottom-left corner) and GetCellCenterWorld (on Grid and
  Tilemap, not GridLayout), all checked against the 6.4 manual and scripting reference; picking with `Plane.Raycast`,
  a dictionary keyed by cell, a predict-first sample of the cells in reach with mud, the demo `grid-range` (square with
  4 or 8 directions and point top hexagons, walls and mud painted by click or keyboard), buildings with footprints and
  the quarter-turn formula, undo three ways (diagram `dg-undo-stack`), Unit and GridMap in C#, then ICommand,
  MoveCommand and an Awaitable TurnManager with undo by whole turns, and "Unrealistic on purpose". Problem
  `reachable-cells` (keep the cheapest cost, not the first); glossary Initiative, Command pattern, Footprint; five bank
  questions in `bank-play.js`; How do I…? tasks `turn-based`, `grid-building` and `undo`, with a way added to game-feel
  and a link from tile-levels; joins `enemies-levels` last. Its screenshot, a hexagonal Grid in the Inspector, is
  taken, and the hexagon paragraph names the menu items that make a hexagonal tilemap and its palette.
- **timeline-cutscenes** (Gameplay Systems, in `concepts-design.js` after turns-grids): five ways to make a cutscene
  in a table with when to pick each (Timeline, an Animator state, a script that waits, a video, a conversation), the
  Timeline asset against the Playable Director and its bindings (diagram `dg-timeline-parts`), tracks, clips and blends
  with the ease-in-out formula, a predict-first sample of two clips that blend, the demo `timeline-scrub` (drag the
  playhead: weights, an activation clip, music that eases in, and a signal that fires during playback and not while
  scrubbing), signals with Retroactive and Emit Once, Wrap Mode and Update Method, skipping with `Stop()` and the
  `stopped` event, all checked against the Timeline 1.8 manual and package source; CutsceneTrigger and SaveFlags in C#
  (plays once, can be skipped, turns the Player actions off and back on), a Gate opened by a signal and again from
  `onFinished`, and "Unrealistic on purpose". Problem `active-clips` (weights at the playhead, with blends); glossary
  Timeline, Playable Director, Signal; five bank questions in `bank-play.js`; How do I…? task `cutscene`, with ways
  added to dialogue, pause and game-feel; joins `game-systems` last. Its screenshot, the Timeline window with four
  tracks, is taken.
- **publishing** (Shipping, in `concepts-ship.js` after industry-practices): seven places to release in a table with
  when to pick each (itch.io, Steam, other PC stores, the phone stores, Web portals, consoles, a publisher), then what
  the stores charge, each checked on its own pages on 8 December 2026 and dated in the text: itch.io's open revenue
  sharing (0 to 100%, 10% by default), Steam Direct (US$100, paid back after US$1,000, 21 days before release,
  paperwork 15 to 30 days), Apple (US$99 a year, 30% or 15% in the Small Business Program), Google Play (US$25, the
  12-tester closed test, and the 2026 fees: 10% on the first US$1 million plus a 5% billing fee in the US, UK and EEA
  since 30 June 2026, other regions by 30 September 2027) and Unity Personal (under US$200,000). Valve does not publish
  its share, so the lesson attributes 30%, 25% and 20% to reports of Valve's 2018 announcement. Diagram
  `dg-release-timeline`; the release checklist with the log file's path on each platform (from the 6.4 manual);
  ReleaseInfo in C# (`Application.version`, credits from a TextAsset, `Application.consoleLogPath`); licences in a
  table (Asset Store EULA, CC0, CC BY, CC BY-SA, CC BY-NC, the SIL OFL, royalty-free music) checked against their own
  texts, with TASL credits; the store page and wishlists from Steamworks; prices, Steam's discount rules and a formula
  with a legend; a predict-first sample of 2,000 copies and its chart from `tools/charts/net_revenue.py`; IARC, Apple's
  questionnaire and privacy policies; and the work after launch. Problem `net-revenue` (shares in bands, like tax
  brackets); glossary Store page, Wishlist, Revenue share; five bank questions in `bank-ship.js`; How do I…? tasks
  `release` and `licences`, with a way and a link added to share-build; joins `ship` last; the 2D and 3D tracks gain
  it. Its screenshot, Player settings ready for a release, is taken.
- **Screenshots, seven**, all without computer use (*18a* to *18i* in the screenshot project; notes in
  `docs/SCREENSHOTS.md`): a gym level, the bootstrap in Play mode, the rounds in Script Execution Order, a quest
  asset, a hexagonal Grid, the Timeline window and Player settings. Grid snapping is not shown switched on: it needs
  the Global handle orientation, which Unity saves as a per-user preference, so the gym picture is cropped below the
  Scene view's toolbar. The Web build profile from the plan is not pictured again, since the builds lesson shows it.
- **Docs**: CLAUDE.md now says fifteen learning goals; `docs/SCREENSHOTS.md` lists the seven pictures, the *18a* to
  *18i* builders and the batch 17 notes.
- **Checks**: `npm test` passes (9 suites; content 11714, problems 475, narrate 1937), `npm run test:e2e` passes 16 of 16
  (its label check caught two labels of `dg-script-links` crossing the level scene's frame; they now sit inside it),
  and at 375 px
  none of the seven lessons scrolls sideways and all their pictures load.

### For next time (needs the owner)

1. **Downloads that still wait**: Netcode for GameObjects 2.11.2 with Multiplayer Play Mode 2.0.2
   (online-multiplayer), a rigged humanoid with animations (character-animation-3d), optionally the Android Build
   Support module, and Cinemachine 3.1. For batch 17, optionally ProBuilder, for a picture of a shaped blockout.
2. **Optional**: a gym picture with grid snapping shown switched on needs the handle orientation set to Global in the
   owner's Unity, a per-user preference. If the owner sets it (Global in the Scene view's Tool Settings overlay), *18a*
   can be run again and the picture taken with the toolbar.

## Batch 16, part one: two players and phones (4 December 2026)

Not committed: the owner commits and pushes when they ask. `main` is still 5 commits ahead of `origin/main` (the
section below). The owner approved batch 16 (`docs/COURSE_PLAN.md`, "Batch 16: the biggest gaps") and asked to start
with the two lessons that need no downloads. The course now has 68 lessons.

- **local-multiplayer**, Two Players on One Computer (Gameplay Systems, in the new `js/data/concepts-play-extra.js`,
  listed in `tools/content-files.json`): four ways to share a screen, PlayerInput and PlayerInputManager, two players
  on one keyboard, a camera that frames everyone (Python sample, chart from `tools/charts/shared_camera.py`, demo
  `shared-camera`), split screen and the layout PlayerInputManager computes (read from the Input System 1.19 source,
  which also joins players already in the scene), a split that opens when players part, a menu per player, a gamepad
  that disconnects, "Unrealistic on purpose". Diagram `local-players`, problem `frame-players`, glossary Split screen,
  Control scheme, Device pairing and Hysteresis, four bank questions in `bank-play.js`, and a fourteenth goal, "Play
  together" (`together`, with a new `users` icon in `js/core/ui.js`).
- **touch-mobile**, Phones and Touch Screens (Shipping, after builds in `concepts-ship.js`): six ways to control a game
  by touch, on-screen sticks and buttons (Movement Range, the three Behaviours, Use Isolated Input Actions, and the
  default actions' Look and Attack bindings that catch touches), taps, swipes and pinches with enhanced touch, tap to
  move, tilt, controls the size of a finger (chart from `tools/charts/touch_sizes.py`), the safe area with a SafeArea
  script, testing without a phone, frame rate and heat, and getting onto a phone. Demo `virtual-stick` (drag the
  stick with a finger or the mouse; `.demo-canvas.draggable` in `css/app.css`), problem `virtual-stick`, glossary Safe
  area, Virtual stick and Touch target, four bank questions in `bank-ship.js`, and the goal "Test, measure and ship".
- **How do I…?**: a new group, "Playing together", with `local-coop`; a new task, `touch-controls`; new ways in
  read-input, camera-follow, game-feel and share-build (now "builds for Windows, the web and phones").
- **Screenshots, three**, all without computer use (*17a* to *17g* in the screenshot project; notes in
  `docs/SCREENSHOTS.md`): the split screen with PlayerInputManager, the on-screen stick in the Inspector, and the HUD
  on a notched phone in the Device Simulator with its safe area. In captures taken while Unity was in the background,
  the Game view drew no UI in Edit mode, so the two touch pictures were taken in Play mode.
- **Checks**: `npm test` passes (9 suites; content 10204, problems 437, narrate 1736), `npm run test:e2e` passes 16
  of 16, and at 375 px neither lesson scrolls sideways and their pictures load.

### For next time (needs the owner)

1. **Commit and push** batch 16 so far, and the 5 commits below.
2. **Downloads for the rest of batch 16**: Netcode for GameObjects 2.11.2 with Multiplayer Play Mode 2.0.2
   (online-multiplayer), a rigged humanoid with animations from the Asset Store (character-animation-3d), optionally
   the Android Build Support module; and Cinemachine 3.1, which still waits.
3. The items of the next section's list that are still open: GitHub settings, and the chart tables on phones.

## After the melee merge: missing pieces and batch 15 screenshots (4 December 2026)

Committed on `main`, not pushed: `4c82c26` and its merge `c24e682` (the melee section below), `09ee369` (this
section's work), and `fa840e6` with its merge (the readability section, next).

- **CI on `8c4ab43`** (the Linux phone-overflow fix of the section after next) passed every job, Deploy included.
- **The merge `c24e682` checked:** goals, glossary, banks, How do I…?, the game-feel links, the docs and the chart data
  all fit together, and with wide Linux-like fonts (Verdana and Courier New) none of the 66 lessons overflows a phone
  screen or has a diagram label outside its box.
- **Added after the merge,** each checked in the 6.4 scripting reference installed with the editor:
  - `melee-combat`: a third way to time the hit, a StateMachineBehaviour on the swing's state (`HitWindow`, with
    `stateInfo.normalizedTime`, whose integer part counts loops, and `OnStateExit` for interrupted swings); and a new
    section, "Combos: swings in a chain" (Animator states, a counter in code, an input buffer; `ResetTrigger`).
  - `knockback-iframes`: invincibility as a layer the enemies ignore (`Collider.excludeLayers`, also on Collider2D,
    which stops contacts but not queries such as OverlapBox).
  - How do I…?: three new ways in `sword-swing` and `iframes-knockback`; two bank questions; COURSE_PLAN rows.
- **Screenshots, ten taken** and added as image sections: the Potion item asset (items-inventory), the generated cave
  with its component menu (procedural-maps), a greybox (industry-practices), the hitbox gizmo and the two Animation
  Events (melee-combat), the Gate asset and two Game view moments, typing and choices (dialogue-system), and the menu
  in the UI Builder with its upper spacer selected (ui-toolkit-menus). Seven needed no clicks, through
  `ShotCommands.cs`; the events, the UI Builder and the cave's menu needed a few clicks by computer use. Only the
  Cinemachine picture is left. See `docs/SCREENSHOTS.md`.
- **`tools/capture-window.ps1`** gained `-Render` (PrintWindow, so windows on top are left out) and `-Popup` (the
  editor's menus and floating windows drawn at their place), and finds the editor by its title even while a menu is
  open.
- **The readability branch merged** (`fa840e6`, the next section) after `09ee369`. Three files conflicted:
  `concepts-physics.js` (kept the branch's rewrite of the bounce sample, "Which layers meet" and the matrix picture,
  then main's new "Unrealistic on purpose"), `catalog.js` (rebuilt) and this file; the other lesson files merged on
  their own. Comparing the 66 lessons field by field on the branch point, `main`, the branch and the merge: every
  change from either side is in place (355 fields from the branch, all prose; 22 from `main`), no field was changed on
  both sides, and no section was lost or doubled.
- **Checks** (after the merge): `npm test` passes (9 suites) and `npm run test:e2e` passes 16 of 16. On a 375 px phone
  screen with the wide fonts, none of the 66 lessons overflows and all 81 images on the lesson pages load. Opened, the
  collapsed "Show the numbers" table under a chart is wider than the screen in cs-collections, interpolation-easing,
  rigidbody and audio; it was the same before the merge.

### For next time (needs the owner)

1. **Push `main`**: the commits above. Pushing runs CI and deploys the site.
2. **Cinemachine 3.1**, the last missing picture: the owner decides whether Unity may download it.
3. GitHub settings: Pages source to GitHub Actions, and the Node 20 actions.
4. The chart tables above (four lessons) need to fit a phone when opened, for example by scrolling sideways in their
   own box; no owner decision needed.
5. **Batch 16**, planned in `docs/COURSE_PLAN.md` ("Batch 16: the biggest gaps"): four lessons for local and online
   multiplayer, phones and animated 3D characters. Approved since; see the section above.

## Easier reading for beginners (4 December 2026)

Merged into `main` from the branch `claude/inspiring-easley-9169e6` (`fa840e6`, made on top of `a8c47bf`); not
pushed yet. The merge and its checks are in the section above.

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

## Melee, knockback and dialogue (4 December 2026)

Merged into `main` as `c24e682` (from branch `claude/funny-wright-2b9dd8`); not pushed yet. What was added after the
merge, and the screenshots, are in the first section.

- **Three new lessons (66 in all)** in Gameplay Systems, in a new file, `js/data/concepts-play-more.js` (after
  `concepts-play.js` in `tools/content-files.json`), so that they cannot conflict with edits to `concepts-play.js`:
  - `melee-combat`, Melee Attacks and Hitboxes: wind-up, active and recovery frames; Animation Events or a timer;
    overlap tests against triggers on the weapon; how far a fast blade's tip jumps between tests; each target once
    with a HashSet; attack masks; the same in 2D. Diagram `melee-swing`, problem `swing-damage`.
  - `knockback-iframes`, Knockback and Invincibility Frames: invincibility as a time stamp with a blink; impulses and
    Δv = J / m; the hit stun that keeps movement code from cancelling the push; fading knockback for a
    CharacterController. A chart from `tools/charts/knockback.py`, problem `take-hit`.
  - `dialogue-system`, A Simple Dialogue System: lines and choices in ScriptableObject assets, a uGUI box, typing with
    `maxVisibleCharacters`, one press for one action, the Player action map off while people talk. Diagram
    `dialogue`, problem `follow-dialogue`.
  Each has an "Unrealistic on purpose" section, six quiz questions and four bank questions; 11 glossary terms in all.
- **IDamageable in these lessons** is `TakeDamage(int amount, Vector3 from)`, with the attacker's position for
  knockback. The melee lesson says that it extends the interfaces lesson's version, which is unchanged.
- **Goals, still thirteen:** `dialogue-system` joins "Add menus, dialogue, items and saving" (was "Add menus, items and
  saving"), after ui-basics; `melee-combat` and `knockback-iframes` join "Add enemies, combat and random levels" (was
  "Add enemies and random levels"), after enemy-state-machines. All three are for 2D and 3D, so no label.
- **How do I…?, 42 tasks:** a new `dialogue` task, and links to the new sections from sword-swing, hitboxes,
  health-damage, iframes-knockback, interact, timers, animations and game-feel. Sword-swing's first link is still
  `animation-animator`, which a browser test clicks.
- **Checked offline, with no downloads:** the 6.4 scripting reference installed with the editor
  (`Editor/Data/Documentation/en`), and the Input System 1.19 and uGUI 2.0 sources in
  `UnityAtlasShots/Library/PackageCache`. Facts the lessons rely on: the default Interact action has a Hold interaction
  (0.4 s by default), and `WasPressedThisFrame` reacts to the press before it performs; Enter is bound to both
  Player/Attack and UI/Submit; all project-wide actions are enabled in Play mode; ForceMode2D has only Force and
  Impulse; 3D damping multiplies the velocity by 1 − damping × Δt in each step, 2D by 1 / (1 + damping × Δt);
  Animation Events call a method with no parameter or one on the Animator's GameObject.
- **Checks:** `npm test` passes (9 suites), `npm run test:e2e` passes 16 of 16, and `node tools/check-links.js` finds
  all 323 links working. The chart and both diagrams were also checked by eye in the browser.
- **Screenshots:** none taken in that session; four were listed in `docs/SCREENSHOTS.md` (Animation Events on a swing
  clip, the hitbox gizmo, a Dialogue asset, the dialogue box in the Game view). Three of them are taken now; see the
  section above.

## Random maps, items, menus and industry practices (4 December 2026)

Committed on top of `a8c47bf`, and both commits pushed to GitHub on 4 December.

- **What was checked.** The owner asked whether the course covers randomized map generation, items, UI and industry
  practices. Map generation had no lesson. The other three were covered in parts: ScriptableObjects, the
  `inventory-stacks` problem and loot tables; a uGUI HUD with a pause menu; and version control, tests, builds and
  playtesting.
- **Four new lessons (63 in all):** `procedural-maps`, `items-inventory` and `ui-toolkit-menus` in Gameplay Systems,
  and `industry-practices` in Shipping. Each has a Python sample with real numbers and a predict-first question, a C#
  script, a quiz, a practice problem (`cave-step`, `stat-modifiers`, `flex-sizes`, `naming-check`), four bank
  questions and four glossary terms. Facts checked on docs.unity3d.com for 6000.4: the manual's UI comparison
  recommends uGUI for runtime UI and UI Toolkit for editor tools; UI Toolkit lays out with Yoga, whose default
  direction is column; PanelSettings has a WorldSpace render mode; `Mathf.PerlinNoise` has no seed;
  `Collider2D.CompositeOperation` (Merge) replaces the old Used By Composite; `OnPostprocessAllAssets` takes a fifth
  argument, `didDomainReload`. Every other API name used was also checked, in the scripting reference or in the uGUI
  2.0 and Input System 1.19 package docs.
- **New visuals:** the `cave-gen` demo (seed, fill and smoothing sliders, with unreachable pockets in amber; it opens
  on seed 10, one large cave and four small pockets), and the diagrams `item-data`, `ui-toolkit` and `dev-phases`.
  Their labels fit with Verdana forced.
- **Goals: thirteen.** "Add menus, saving and enemies" became "Add menus, items and saving" (id `game-systems` kept)
  and "Add enemies and random levels" (`enemies-levels`); `industry-practices` closes "Test, measure and ship".
- **How do I…?: 41 tasks.** New: inventory, menus and settings, health bars over enemies, random levels, planning
  and scope, organising a project, working with others, and a **Game feel** group with one task that links every
  "Unrealistic on purpose" section. Pickups, loot, tile levels, the HUD, debugging, builds, jump, the camera,
  hitboxes, aim, hit effects and sound now link to the new sections.
- **Unrealistic on purpose** (asked for later the same day): the tricks games use because they feel better than
  reality, each in the lesson it belongs to, in a text section of that title, in 13 lessons. Highlights: the
  controller lesson's sample "Four jumps of the same height" (a 1.5 m jump: 1.11 s in the air with real gravity, 0.69 s
  with game gravity, 0.59 s with heavier falls, 0.74 s with a hang at the top) and its controller script, extended
  with `fallMultiplier`, `apexSpeed` and `maxFallSpeed`; a `HitStop` script with `WaitForSecondsRealtime` in the
  animation lesson; one-way platforms, generous hitboxes, aim assist, telegraphs and attack turns, rubber banding,
  ducking with mixer snapshots, a shadow straight down, slow motion with `Time.fixedDeltaTime` scaled, magnet pickups.
  `docs/CONTENT_GUIDE.md` asks future lessons to keep the same section title. Four glossary terms (Hurtbox, Aim
  assist, Telegraph, Rubber banding) and eight bank questions. The Audio Mixer's Duck Volume effect is not named,
  because no 6.4 manual page for it was found; the lesson uses snapshots, which are documented.
- **Checks:** `npm test` passes (9 suites), `npm run test:e2e` passes 16 of 16, and `node tools/check-links.js`
  finds all 313 links working.
- **The first CI run after the push** passed Tests but failed Browser tests on GitHub's Linux runners, so Deploy was
  skipped (GitHub's own Pages build from the branch still published the site). Linux's fonts are wider than
  Windows', and two lessons came out wider than a 375 px phone: a walkthrough dropdown in `coroutines` (11 px; the
  lesson is older, so this probably also failed the earlier run, rather than the diagram labels) and a long API name
  in a reference of `industry-practices` (2 px). Fixed in `css/app.css`: long words wrap (`overflow-wrap:
  break-word` on the body) and walkthrough dropdowns can shrink. With Verdana and Courier New standing in for
  Linux's DejaVu fonts, all 63 lessons fit.
- **The two sessions started on 3 December** both stopped at the account's usage limit. "Write lessons on melee,
  knockback and dialogue" (branch `claude/funny-wright-2b9dd8`) had changed nothing. "Make the densest lessons easier
  to read" (branch `claude/inspiring-easley-9169e6`) had uncommitted edits in `concepts-gfx.js`, `concepts-play.js`,
  `concepts-ship.js` and `concepts-unity.js` in its own worktree. Both branches start from `a8c47bf`, without
  today's work, so merging them later meets these changes in `concepts-play.js`, `concepts-gfx.js`, `concepts-ship.js`,
  `goals.js`, `howto.js`, the banks, the glossary and `catalog.js` (rebuild it after merging).

### For next time (needs the owner)

1. **GitHub Pages source** to GitHub Actions, and the **Node 20 actions** update, as listed in the next section.
2. **Screenshots (6):** the two that need downloads (Cinemachine 3, the Unity extension for VS Code), and four new
   ones that need only the screenshot project and desktop control: the UI Builder with the menu, a Potion ItemData
   asset, a generated cave on a Tilemap, and a greybox level (`docs/SCREENSHOTS.md`).
3. **Resume or close the two stopped sessions.** Each needs a message to continue; the melee one should also take in
   today's commit first, since it adds to the same goals and How do I tasks.

## Beginner navigation, How do I…?, no playground (3 December 2026)

Committed as `a8c47bf`.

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

1. **GitHub Pages source**: the site at markotofu.github.io/gamedev-learning is served straight from the branch, so the
   deploy job (static lesson pages, precompiled templates, the strict CSP) never ran. In the repository's Settings, Pages,
   set the source to **GitHub Actions**. The last CI run failed in Browser tests (and the report-only visual job); after
   the next push, the annotations name the failing test if it still fails.
2. **GitHub Actions on Node 20** are deprecated; updating `actions/checkout`, `actions/setup-node` and
   `actions/upload-artifact` to versions on Node 24 needs a check of what is current.
3. **Two screenshots** need downloads: Cinemachine 3 (cameras-cinemachine) and the Unity extension for VS Code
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
