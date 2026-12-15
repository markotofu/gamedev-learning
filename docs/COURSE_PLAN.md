# Unity Atlas: course plan

Approved on 23 November 2026, with the additions from the review below. The course targets Unity 6000.4.11f1
(Unity 6.4): every C# script and editor instruction is written and checked for that version. The brief is
`docs/UNITY_COURSE_PROMPT.md`; this file is the plan the batches follow.

## How each lesson is built

Every lesson has the parts the brief asks for: the idea in plain words with a game example, a runnable Python sample
with real numbers, the Unity C# script that does the same (complete, with its `using` lines, naming the input system
it needs), quick checks between the main ideas, a quiz of 4 or more questions, a Python practice problem with visible
and hidden tests, 2 to 4 glossary terms, 3 or more bank questions, `when`, `pitfalls`, `takeaways`, and links to the
Unity documentation that have been opened and checked.

On top of that, each lesson uses the formats that make it quickest to understand. No format is added only for the
sake of using it.

- A **demo** when the learner should move a slider and watch something change.
- A **diagram** for the structure of a system.
- A **walkthrough** for a loop or a decision procedure, followed one step at a time.
- A **chart** for numbers, computed by a script kept in `tools/charts/`.
- **Screenshots** for every step done in the editor.
- A **predict first** question where the output is worth guessing.
- Callouts, tables and formulas with `:::where` legends where they shorten the explanation.

Format key: D demo, Dg diagram, W walkthrough, C chart, S editor screenshots, F figure, T table, Pr predict first,
DS bundled dataset, L walkthrough that also runs on the learner's own data, CS case study, P sample project,
K capstone checkpoints.

## Branches

| id | Name | Colour | Icon |
| --- | --- | --- | --- |
| start | Start Here | #cbd5e1 | flag |
| csharp | C# for Unity | #22d3ee | code |
| math | Game Math | #818cf8 | graph |
| unity | Unity Fundamentals | #a78bfa | layers |
| physics | Physics | #fb923c | bolt |
| play | Gameplay Systems | #4ade80 | target |
| gfx | Graphics | #f472b6 | palette |
| ship | Shipping | #fbbf24 | cpu |

The colours are ML Atlas's, already checked for contrast in all six themes. A branch is added when its first lesson
is written. Levels: 1 beginner, 2 intermediate, 3 advanced. "soft:" marks a recommended prerequisite (`softPrereqs`).

## Lessons (75)

### Start Here

| id | Title | Lvl | Prereqs | What it teaches | Formats |
| --- | --- | --- | --- | --- | --- |
| what-is-engine | What a Game Engine Does | 1 | (root) | The loop, the systems and the editor an engine gives you | Dg, Pr |
| game-loop | The Game Loop and Delta Time (sample, rewritten) | 1 | what-is-engine | Frame-rate-independent movement, fixed steps for physics | W, D, C, F, Pr |
| install-unity | Installing Unity Hub and the Editor | 1 | what-is-engine | Hub, editor versions, modules, creating a project | S, T |
| editor-tour | A Tour of the Editor Windows | 1 | install-unity | Scene, Game, Hierarchy, Inspector, Project, Console | S, Dg |
| first-scene | Your First Scene | 1 | editor-tour, game-loop | Objects, a camera, a light, Play mode, a first script | S, P |

### C# for Unity

| id | Title | Lvl | Prereqs | What it teaches | Formats |
| --- | --- | --- | --- | --- | --- |
| cs-variables | Variables and Types | 1 | what-is-engine | int, float, bool, string, the `f` suffix, float precision far from the origin | T, Pr, C |
| cs-control-flow | Conditions, Loops and Enums | 1 | cs-variables | if, switch on an enum, for, foreach, while | W, Pr |
| cs-methods | Methods and Parameters | 1 | cs-control-flow | Parameters, return values, overloads, ref and out | Dg, Pr |
| cs-classes | Classes, Objects and Structs | 1 | cs-methods | Fields, properties, instances, references against values (why `transform.position.x = 5` fails) | Dg, Pr |
| cs-inheritance-interfaces | Inheritance and Interfaces | 2 | cs-classes | Base classes, override, an IDamageable interface | Dg |
| monobehaviour-lifecycle | The MonoBehaviour Lifecycle | 1 | cs-classes, game-loop; soft: first-scene | Awake, OnEnable, Start, Update, FixedUpdate, LateUpdate, OnDisable, execution order | Dg, S |
| cs-collections | Lists and Dictionaries | 1 | cs-classes | Inventories, lookups, removing items while iterating | C, Pr |
| cs-events | Events and Delegates | 2 | cs-methods, monobehaviour-lifecycle; soft: cs-inheritance-interfaces | Action, C# events, UnityEvent, unsubscribing | Dg, S |
| coroutines | Coroutines and Awaitable | 2 | monobehaviour-lifecycle | Work spread over frames, yield instructions, Unity 6's Awaitable | W, C |
| code-architecture | How Scripts Find Each Other | 2 | cs-events, scriptable-objects, scenes; soft: cs-inheritance-interfaces | Eight ways for one script to reach another, by distance; singletons done safely (duplicates, DontDestroyOnLoad, statics reset when domain reload is off); ScriptableObject event channels and runtime sets; a service locator and dependency injection; where managers live; the start-up order in rounds, and circles no order can fix | Dg, W, T, S, Pr |

### Game Math

| id | Title | Lvl | Prereqs | What it teaches | Formats |
| --- | --- | --- | --- | --- | --- |
| vectors | Vectors for Movement (sample, rewritten) | 1 | game-loop | Direction, length, normalising, the dot product | D, Pr |
| trig-aiming | Trigonometry for Aiming | 1 | vectors | Angles and directions, Atan2, turning at a limited speed | D |
| interpolation-easing | Interpolation and Easing | 1 | vectors, game-loop | Lerp, easing curves, smoothing that holds at any frame rate | D, C |
| randomness | Randomness and Weighted Drops | 1 | game-loop | Seeds, ranges, weighted tables, shuffle bags | C, DS, CS |
| transforms-hierarchy | Transforms and Parent-Child Hierarchies | 2 | vectors, gameobjects-components | Local and world space through a parent chain | Dg, W, S |
| rotations-quaternions | Rotations and Quaternions | 2 | transforms-hierarchy, trig-aiming | Euler angles, gimbal lock, LookRotation, Slerp | D, C |

### Unity Fundamentals

| id | Title | Lvl | Prereqs | What it teaches | Formats |
| --- | --- | --- | --- | --- | --- |
| gameobjects-components | GameObjects and Components | 1 | first-scene, cs-classes | Composition, GetComponent, tags, finding objects, destroyed objects and null | Dg, S |
| inspector-serialization | The Inspector and Serialized Fields | 1 | gameobjects-components | SerializeField, Range, Header, why edits made in Play mode are lost | S |
| assets-import | Assets, Packages and Import Settings | 1 | editor-tour | The Project window, .meta files, import settings, the Package Manager | S, C |
| sprites-tilemaps | Sprites, Sorting and Tilemaps | 1 | assets-import, gameobjects-components | Sprite import, sorting layers, the Tile Palette | S, Dg |
| prefabs | Prefabs and Variants | 1 | gameobjects-components | Instantiate, Prefab Mode, overrides, variants | S, Dg |
| scenes | Scenes and Scene Loading | 1 | prefabs | Build Profiles, SceneManager, async and additive loading | S, Pr |
| input-system | The Input System | 1 | monobehaviour-lifecycle, gameobjects-components | Input actions, project-wide actions, stick deadzones, rebinding | S, D |
| scriptable-objects | ScriptableObjects | 2 | prefabs, cs-classes; soft: inspector-serialization | Data assets for items, enemies and settings | S, Dg |

### Physics

| id | Title | Lvl | Prereqs | What it teaches | Formats |
| --- | --- | --- | --- | --- | --- |
| collisions | Collision Detection Basics (sample, rewritten, moved from Gameplay) | 1 | vectors | Simple shapes, overlap tests, tunnelling, sort and sweep | W (L), C, Pr |
| rigidbody | Rigidbody and Forces | 1 | gameobjects-components, vectors | linearVelocity, AddForce, mass, linearDamping, the physics step | Dg, D, C |
| colliders-triggers | Colliders, Triggers and Physics Materials | 1 | collisions, rigidbody | Which callbacks fire when, the Layer Collision Matrix, friction and bounce | S, T |
| raycasts | Raycasts | 2 | colliders-triggers | Rays against colliders, hit information, line of sight | D, W, S |
| layers-masks | Layers and Collision Masks | 2 | raycasts | Bitmasks, LayerMask, filtering casts | D, Pr |
| physics-2d | 2D Physics | 2 | colliders-triggers; soft: sprites-tilemaps | Rigidbody2D, Collider2D, tilemap colliders, the 3D and 2D names side by side | S, T |
| joints | Joints and Springs | 3 | rigidbody | Hinge, spring and fixed joints, stiffness and damping | D, C, S |

### Gameplay Systems

| id | Title | Lvl | Prereqs | What it teaches | Formats |
| --- | --- | --- | --- | --- | --- |
| audio | Audio Sources and Mixers | 1 | gameobjects-components | AudioSource, 3D sound, mixers, decibels against linear volume | C, S |
| character-controller | Character Controllers | 2 | input-system, colliders-triggers | Acceleration, friction, jumping, coyote time, input buffering | D, C, CS |
| cameras-cinemachine | Cameras and Cinemachine | 2 | transforms-hierarchy, interpolation-easing (rotations-quaternions is linked from the text: a recommended prerequisite must sit earlier in the tree) | Smoothed follow, dead zones, CinemachineCamera (Cinemachine 3) | D, S, CS |
| ui-basics | UI: HUD and Menus | 2 | scenes, cs-events | Canvas, Rect Transform anchors, TextMeshPro, buttons, a health bar (uGUI) | S, Dg |
| dialogue-system | A Simple Dialogue System | 2 | scriptable-objects, ui-basics, input-system; soft: colliders-triggers | Lines and choices in ScriptableObject assets, a uGUI dialogue box, typing with maxVisibleCharacters, one press one action, the Player action map off while talking, Interact's Hold interaction | Dg, Pr |
| game-state-saving | Game State, Pausing and Saving | 2 | scriptable-objects, cs-collections | A game-state machine, Time.timeScale, JSON saves with a version number | W, Pr |
| ui-toolkit-menus | Menus, Settings and UI Toolkit | 2 | ui-basics, game-state-saving; soft: audio, input-system | uGUI or UI Toolkit (Unity 6.4's recommendation), UXML and USS, flexbox, a stack of screens, saved settings, gamepad navigation, world-space bars, accessibility | Dg, Pr |
| items-inventory | Items and Inventories | 2 | scriptable-objects, cs-events, game-state-saving; soft: colliders-triggers, ui-basics, randomness | Item definitions and stacks, slot inventories, stat modifiers, pickups, saving by id | Dg, Pr |
| balance-curves | Damage, XP and Difficulty Curves | 2 | randomness, scriptable-objects | Curve shapes for XP and damage, time to kill, balance tables | C, D, DS |
| animation-animator | Animation and the Animator | 2 | gameobjects-components | Clips, sprite-sheet animation, Animator states, parameters and transitions | Dg, S |
| enemy-state-machines | Enemy AI with State Machines | 2 | cs-classes, vectors, monobehaviour-lifecycle; soft: cs-inheritance-interfaces | Patrol, chase and attack states, steering and arriving | W, D, CS |
| melee-combat | Melee Attacks and Hitboxes | 2 | layers-masks, animation-animator, cs-inheritance-interfaces; soft: cs-collections | Wind-up, active and recovery frames, Animation Events, a timer or a StateMachineBehaviour, overlap tests against weapon triggers, fast blades, each target once with a HashSet, attack masks, combos | Dg, Pr |
| knockback-iframes | Knockback and Invincibility Frames | 2 | melee-combat; soft: interpolation-easing | Invincibility on a time stamp with a blink, or a layer the enemies ignore, impulses and Δv = J / m, a hit stun so movement code does not cancel the push, fading knockback for a CharacterController | C, Pr |
| pathfinding-astar | A* Pathfinding on a Grid | 3 | enemy-state-machines | Open and closed sets, heuristics, rebuilding the path | W, D, C, CS |
| procedural-maps | Procedural Maps: Caves, Rooms and Noise | 2 | randomness, cs-collections, prefabs; soft: sprites-tilemaps | Random walks, cellular automata, rooms and corridors, noise, hand-made chunks; flood-fill checks; a Tilemap generator | D, Pr |
| navmesh | NavMesh Navigation | 2 | colliders-triggers, enemy-state-machines; soft: pathfinding-astar | NavMeshSurface, NavMeshAgent, obstacles (AI Navigation package) | S |
| local-multiplayer | Two Players on One Computer | 2 | character-controller, cameras-cinemachine, prefabs; soft: ui-basics | A shared camera, a fixed split, a split that opens as players part, taking turns; PlayerInputManager and one PlayerInput per player, two players on one keyboard, a camera that frames everyone (by script or a CinemachineTargetGroup), Camera.rect, a menu per player, gamepads that disconnect | Dg, D, C, S, Pr |
| game-design | Designing a Game: Loops, Goals and Choices | 1 | game-loop, randomness | A goal, rules, choices and feedback; core loops at three time scales; mechanics, dynamics and aesthetics (MDA); interesting choices, dominated options and dominant strategies; expected value against whole hits; four ways to start a design; paper and greybox prototypes, one-page designs and silent playtests; tuning in Play mode | Dg, T, Pr |
| level-design | Level Design: Levels That Teach | 2 | character-controller, game-design; soft: sprites-tilemaps, lights-shadows | What a level does and the critical path; five layouts (a line, branches, a hub, an open area, ability gates); numbers first and a gym level; blocking out with grid, increment, vertex and surface snapping, ProBuilder or Tilemaps; teaching without words in four steps; a hint only when needed; guiding the eye and affordances; peaks and rests, checked on a plan written as data | Dg, C, S, Pr |
| progression | Shops, Upgrades and Quests | 2 | items-inventory, balance-curves; soft: dialogue-system, ui-toolkit-menus | Currencies and when to pick each; sources and sinks, with thirty runs simulated with and without repairs; shops with fixed, rotating or random stock and sell prices that cannot print coins; upgrades on a cost curve, skill trees, unlocks and meta-progression, tuned by the time to the next upgrade; quests as assets with objectives and states, counted from game events and saved by id | Dg, C, S, Pr |
| turns-grids | Turn-Based and Grid Games | 2 | cs-collections, coroutines, sprites-tilemaps; soft: enemy-state-machines, input-system | Five turn structures with when to pick each; a turn manager that reads input only while it waits; square, hexagonal and isometric grids with Unity's Grid, Cell Swizzle and the three conversions; the cell under the pointer and who stands where; cells in reach with move points and terrain costs; buildings with footprints, ghosts and quarter turns; undo with commands, snapshots or a replay | D, Dg, S, Pr |
| timeline-cutscenes | Cutscenes with Timeline | 2 | animation-animator, cameras-cinemachine, cs-events; soft: audio | Five ways to make a cutscene with when to pick each; the Timeline asset, the Playable Director and its bindings; animation, activation, audio and signal tracks; clips that blend on an ease-in-out curve; signals that fire during playback and not while scrubbing; Wrap Mode, Update Method and a skip that hands control back; a cutscene that plays once, saved by id | D, Dg, S, Pr |

### Graphics

| id | Title | Lvl | Prereqs | What it teaches | Formats |
| --- | --- | --- | --- | --- | --- |
| urp-basics | The Universal Render Pipeline | 2 | first-scene | What a render pipeline does with a frame, the URP Asset and Renderer | Dg, S |
| materials-shaders | Materials and Shaders | 2 | urp-basics | The Lit shader, textures, diffuse and specular light, a first Shader Graph | D, S |
| lights-shadows | Lights and Shadows | 2 | materials-shaders | Light types, range and falloff, shadow settings and their cost | C, S |
| global-illumination | Baked Lighting and Probes | 3 | lights-shadows | Direct and indirect light, lightmaps, Adaptive Probe Volumes, reflection probes | Dg, S |
| particles | Particle Systems | 2 | urp-basics, randomness | Emission, lifetime, modules, a hit effect | D, C, S |
| post-processing | Post-Processing | 3 | urp-basics | Volumes, bloom, tonemapping, colour grading | S, D, CS |

### Shipping

| id | Title | Lvl | Prereqs | What it teaches | Formats |
| --- | --- | --- | --- | --- | --- |
| debugging | Debugging Unity Scripts | 1 | monobehaviour-lifecycle | The Console, Debug.Log, breakpoints in VS Code, Gizmos, common errors | S, T |
| version-control | Version Control for Unity Projects | 1 | first-scene | What to commit, .meta files, .gitignore, Git LFS, merging scenes | Dg, S |
| profiling-performance | Profiling and Performance | 2 | debugging | The Profiler, frame budgets, garbage collection, object pooling | S, C, W (L), DS |
| playtesting-telemetry | Playtesting with Numbers | 2 | debugging; soft: game-state-saving | Logging play sessions and reading them with pandas | DS, C, Pr |
| builds | Builds for Each Platform | 2 | scenes | Build Profiles, Windows and Web builds, the settings that matter | S |
| touch-mobile | Phones and Touch Screens | 2 | input-system, ui-basics, builds; soft: raycasts, profiling-performance | Six ways to control a game by touch: on-screen sticks and buttons, tap to move, one touch anywhere, swipes and pinches, tilt; finger-sized controls from Screen.dpi; the safe area; the Device Simulator, touch simulation and Unity Remote; 30 or 60 frames per second; a Web build in the phone's browser, Android or iOS | D, T, C, S, Pr |
| unity-tests | Tests with the Unity Test Framework | 3 | debugging, cs-classes | Edit Mode and Play Mode tests for game rules | S |
| industry-practices | Industry Practices: How Game Teams Work | 2 | version-control, builds; soft: playtesting-telemetry, unity-tests | Production phases, prototypes and greyboxes, scope and estimates, folders and naming, reviews and CI, bug reports | Dg, Pr |
| publishing | Releasing Your Game | 2 | builds, industry-practices; soft: playtesting-telemetry, touch-mobile | Seven places to release with when to pick each; what itch.io, Steam, the App Store, Google Play and Unity charge, checked and dated; a release timeline on Steam; the release checklist with the version, old saves, credits, a clean computer and the log file; licences for art, music and fonts with a record of every asset; the store page and wishlists; regional prices, discounts and what reaches the developer, with shares in bands; age ratings, privacy policies and the work after launch | T, Dg, C, S, Pr |
| capstone-platformer | Capstone: A 2D Platformer | 3 | character-controller, physics-2d, sprites-tilemaps, ui-basics, game-state-saving, enemy-state-machines, builds | Movement, collisions, enemies, UI, saving, a build | K, P |
| capstone-arena | Capstone: A 3D Arena Game | 3 | character-controller, cameras-cinemachine, navmesh, ui-basics, audio, particles, builds | Movement, camera, enemies, waves, effects, a build | K, P |

Each capstone checkpoint has its own practice problem.

## Changes after the review

- **Added (7 lessons):** cs-inheritance-interfaces, inspector-serialization, sprites-tilemaps (needed by the 2D track
  and the platformer), balance-curves (the brief's damage and XP curves), global-illumination (lighting split into two
  lessons), playtesting-telemetry (the brief's playtest datasets), capstone-arena (a goal for the 3D track).
- **Folded into existing lessons:** the Package Manager (assets-import), Gizmos (debugging), Awaitable (coroutines),
  physics materials (colliders-triggers), structs and value types (cs-classes), enums (cs-control-flow), tags and
  finding objects (gameobjects-components), pausing with Time.timeScale (game-state-saving), sprite-sheet animation
  (animation-animator), Unity 6 names such as `linearDamping` (rigidbody).
- **Formats:** the C# basics, layers-masks, game-state-saving and version-control lessons now have a walkthrough,
  diagram, demo or chart, so no lesson is only text and code.
- **Not covered (possible later additions):** multiplayer and networking, UI Toolkit in depth, VFX Graph, Timeline,
  Terrain, Addressables, XR, DOTS and ECS, localisation, Android builds (the Android module is not installed),
  ML-Agents.

## Additions on 4 December 2026

The owner asked to check that the course covers randomized map generation, items, UI and industry practices, and to
add what was missing. Map generation had no lesson at all; the other three were covered in parts (ScriptableObjects,
a stacking problem, loot tables; a uGUI HUD and pause menu; version control, tests, builds and playtesting). Four
lessons were added, each with a Python sample whose numbers come from a real run, a predict-first question, a C# script
checked against the 6.4 scripting reference, a quiz, a practice problem, bank questions and four glossary terms:

- **procedural-maps** (Gameplay Systems): five ways to make a grid, a cellular-automaton cave, flood-fill checks, a
  Tilemap generator, and the `cave-gen` demo.
- **items-inventory** (Gameplay Systems): definitions and stacks (the `item-data` diagram), three ways to define
  items, four kinds of inventory, stat modifiers, saving by id.
- **ui-toolkit-menus** (Gameplay Systems): the Unity 6.4 manual recommends uGUI for runtime UI and UI Toolkit for
  editor tools; UXML, USS and the `ui-toolkit` diagram, flexbox, a stack of screens, saved settings, gamepad
  navigation, health bars over enemies, accessibility.
- **industry-practices** (Shipping): the `dev-phases` diagram, prototypes and greyboxes, scope and a simulation of
  estimates, folders, names and code conventions, reviews and CI, bug reports.

The goal "Add menus, saving and enemies" became two goals, "Add menus, items and saving" and "Add enemies and random
levels", so there are thirteen. How do I…? gained seven tasks (inventory, menus and settings, health bars over enemies,
random levels, planning and scope, organising a project, working with others) and links from older ones. Still not
covered: multiplayer and networking, VFX Graph, Timeline, Terrain in depth, Addressables, XR, DOTS and ECS,
localisation beyond a mention, Android builds and ML-Agents. Melee, knockback and dialogue were added later the same
day, in a separate session (below).

### Unrealistic on purpose (4 December 2026)

The owner asked for the things games do that are unrealistic but feel better, each in its own place. Thirteen lessons
now have a text section titled "Unrealistic on purpose": character-controller (game gravity, heavier falls, a hang at
the top, a capped fall, air control, quick turns, corner correction; with the sample "Four jumps of the same height"
and the controller script extended to match), physics-2d (one-way platforms), colliders-triggers (generous hitboxes),
trig-aiming (aim assist), enemy-state-machines (telegraphs, attack turns, reaction time), balance-curves (a generous
last sliver, dynamic difficulty, rubber banding), animation-animator (input first, anticipation, hit stop, with a
HitStop script), audio (loud cues, pitch variety, ducking), particles, lights-shadows (a shadow straight down),
game-state-saving (checkpoints, slow motion), cameras-cinemachine (look-ahead, shake, a wider view at speed) and
items-inventory (magnet pickups, bottomless bags). procedural-maps gained a fairness rule and ui-toolkit-menus a note
on UI that knows more than a person could. How do I…? has a Game feel group whose task links every one, and four
glossary terms and eight bank questions came with them.

### Melee, knockback and dialogue (4 December 2026)

How do I…? explained melee hits, knockback and invincibility only in text, because no lesson taught them, and had no
task for dialogue. Three lessons fill the gap, in Gameplay Systems, in a file of their own
(`js/data/concepts-play-more.js`). Each has Python samples whose numbers come from a real run, predict-first
questions, C# scripts checked against the 6.4 scripting reference and the Input System 1.19 and uGUI 2.0 packages, an
"Unrealistic on purpose" section, a quiz of six, a practice problem with hidden tests, four bank questions and three or
four glossary terms:

- **melee-combat**: wind-up, active and recovery frames (the `melee-swing` diagram); timing the hitbox with Animation
  Events or a timer; overlap tests against triggers on the weapon; how far a fast blade's tip jumps between tests
  (0.62 m at 60 frames per second); each target once with a HashSet of characters, not colliders; attack masks
  without the attacker's layer; a 2D version. `IDamageable.TakeDamage` gains a second parameter, where the blow came
  from. Problem: `swing-damage`. Added after the merge: a third way to time the hitbox, a `HitWindow`
  StateMachineBehaviour that reads `normalizedTime`, and a section on combos (a chain of Animator states, a counter in
  code, an input buffer, and `ResetTrigger` when the chain ends).
- **knockback-iframes**: invincibility as a time stamp, with a blink from `Mathf.Repeat`; a spike that lands 75 hits
  in 1.5 s without it; `Δv = J / m` and the two instant force modes (ForceMode2D has no VelocityChange); why movement
  code cancels a push in the next physics step, and the hit stun that prevents it (a chart from
  `tools/charts/knockback.py`); fading knockback for a CharacterController. Problem: `take-hit`. Added after the
  merge: invincibility through a layer the enemies ignore (`excludeLayers` or a layer swap), which stops contacts but
  not overlap queries.
- **dialogue-system**: lines and choices in ScriptableObject assets (the `dialogue` diagram), a uGUI box, typing with
  `maxVisibleCharacters`, four rules that keep one press to one action, the Player action map switched off while
  people talk, and the default Interact action's Hold interaction (read a tap with `WasPressedThisFrame`). Problem:
  `follow-dialogue`.

Goals: `dialogue-system` joins "Add menus, dialogue, items and saving" after ui-basics; `melee-combat` and
`knockback-iframes` join "Add enemies, combat and random levels" after enemy-state-machines. There are still thirteen
goals. How do I…? gains a `dialogue` task (42 in all), and sword-swing, hitboxes, health-damage, iframes-knockback,
interact, timers, animations and game-feel link the new sections.

## Batch 16: the biggest gaps (approved on 4 December 2026)

Status (9 December 2026): all four lessons are written, with their demos, diagrams, walkthrough, charts, editor
screenshots, glossary terms, bank questions, goals and How do I…? tasks, and pass every check; the course has 77
lessons. With the owner's OK, the screenshot project gained Netcode for GameObjects 2.12.0 (the version the 6.4
editor's manifest lists; the Package Manager now recommends 2.13.3, whose changelog renames nothing the lesson
shows), Multiplayer Play Mode 2.0.2, Cinemachine 3.1.8 and ProBuilder 6.0.9, and the online lesson's scripts compile
there. The rigged humanoid is the UnityCharacter (DefaultMale) of the Cinemachine 2.10.7 sample that the editor
bundles, so the Asset Store was not needed. Only the optional Android Build Support module still waits for the
owner.

On 4 December 2026 the owner asked what kinds of games the 66 lessons let a learner make, then asked for a plan for the
biggest gaps. Three kinds of game that beginners often want are out of reach: games played with friends, games for
phones, and 3D games whose character walks and runs with animations that match its movement. Four lessons would fill
them. Each follows "How each lesson is built" above: a Python sample whose numbers come from a real run, predict-first
questions, C# checked against the 6.4 scripting reference and the package sources, every common approach with when to
pick it, an "Unrealistic on purpose" section, a quiz of six, a practice problem with hidden tests, four bank questions
and three or four glossary terms.

| id | Title | Lvl | Prereqs | What it teaches | Formats |
| --- | --- | --- | --- | --- | --- |
| local-multiplayer | Two Players on One Computer | 2 | character-controller, cameras-cinemachine, prefabs; soft: ui-basics | Shared screen, split screen, a split that opens as players part, hot seat; joining with PlayerInputManager, one PlayerInput per player, two players on one keyboard, a camera that frames everyone, Camera.rect, a menu per player, gamepads that disconnect | Dg, D, C, S, Pr |
| touch-mobile | Phones and Touch Screens | 2 | input-system, ui-basics, builds; soft: raycasts, profiling-performance | On-screen sticks and buttons, tap to move, swipes and pinches, tilt; finger-sized targets from Screen.dpi; the safe area; the Device Simulator; 30 or 60 frames per second; a Web build in the phone's browser, Android or iOS | D, T, C, S, Pr |
| character-animation-3d | Animated 3D Characters | 2 | animation-animator, character-controller, assets-import; soft: rotations-quaternions | Where characters come from, Humanoid or Generic rigs, retargeting, blend trees by speed and direction, matching playback to movement so feet do not slide, in-place animation or root motion, layers and Avatar Masks, look-at and foot IK | Dg, D, C, S, Pr |
| online-multiplayer | Online Multiplayer: How It Works | 3 | local-multiplayer, cs-events, game-state-saving; soft: profiling-performance | Latency, packet loss and bandwidth; authority; host, dedicated server and relay; state, events or inputs only; interpolation, prediction and reconciliation, lag compensation; Netcode for GameObjects 2.11, Multiplayer Play Mode, the Multiplayer Center | Dg, W, D, C, S, Pr |

These prerequisites were tried on the lesson graph with the four lessons added as stubs: no cycles, and every
recommended prerequisite sits earlier in the tree, as the content test requires. character-controller is a required
prerequisite of local-multiplayer, not a recommended one, because at the same depth it would fail that test.

### What each lesson covers

- **local-multiplayer** (Gameplay Systems, 2D and 3D). Four ways to share one game, each with when to pick it: one
  camera that frames everyone, a fixed split screen, a split that opens only when players move apart, and taking
  turns on one device (playing over a network is online-multiplayer). Joining: PlayerInputManager's three join
  behaviours (Join Players When Button Is Pressed, Join Players When Join Action Is Triggered, and Join Players
  Manually, for players made by script with `PlayerInput.Instantiate` and a device); Max Player Count; a Player Prefab
  with one PlayerInput each, paired to its own devices; two control schemes so two players can share a keyboard. A
  camera that frames everyone, made by a script (Python sample: the orthographic size that frames every player with a
  margin, at the screen's aspect ratio, and the distance at which a split screen takes over; chart from
  `tools/charts/shared_camera.py`) or by Cinemachine (a CinemachineTargetGroup with Group Framing, checked against the
  Cinemachine 3.1 documentation when written). Split screen with Enable Split-Screen and `PlayerInput.camera`, or
  `Camera.rect` by hand, with the rectangles for one to four players. A menu each player navigates with
  MultiplayerEventSystem and its Player Root. A gamepad that disconnects pauses its player (`onDeviceLost`,
  `onDeviceRegained`). Unrealistic on purpose: invisible walls at the shared camera's edges, catch-up help
  (balance-curves), friendly fire off. Demo `shared-camera`: drag two players apart and watch the camera widen, then
  split. Diagram `local-players`. Problem: `frame-players`. How do I…?: a new task, "Two players on one computer";
  camera-follow and read-input link to it.
- **touch-mobile** (Shipping, 2D and 3D). Five ways to control a game by touch, with when to pick each: an on-screen
  stick and buttons (OnScreenStick and OnScreenButton report as gamepad controls, so the Move action and its code stay
  the same; the stick's three modes: Relative Position With Static Origin, Exact Position With Static Origin, Exact
  Position With Dynamic Origin), tap to move (a ray from the touch to the ground, then a NavMesh destination), swipes
  and pinches (`EnhancedTouchSupport.Enable` and `Touch.activeTouches`), tilt (the accelerometer), and plain uGUI
  buttons. Python sample: a virtual stick's output from the thumb's offset, with a dead zone and a radius, and swipes
  told apart from taps by distance and time. Targets sized for fingers: millimetres to pixels with `Screen.dpi`
  (chart from `tools/charts/touch_sizes.py`), the Canvas Scaler, and a SafeArea script that fits the HUD inside
  `Screen.safeArea`. Testing without a phone: Window > General > Device Simulator, and the Input System's
  TouchSimulation, which turns the mouse into a simulated touchscreen. Power and heat: `Application.targetFrameRate`,
  the frame budget at 30 and 60 frames per second, texture sizes. Three ways onto a phone: a Web build opened in the
  phone's browser (the 6.4 Web platform supports iOS Safari 15 and newer, and Chrome 58 and newer on Android, and
  needs no new module), Android (the Android Build Support module and a phone with USB debugging), and iOS (the iOS
  module is installed, but its Xcode project has to be built on a Mac). Unrealistic on purpose: touch areas larger
  than the buttons drawn, aim assist, a stick that appears where the thumb lands. Demo `virtual-stick`. Problem:
  `virtual-stick`. How do I…?: a new task, "Touch controls for phones"; share-build gains a way, "On a phone".
- **character-animation-3d** (Gameplay Systems, 3D). Where characters come from, with when to pick each: an asset pack
  with a rigged character and animations (Unity's free Starter Assets on the Asset Store, for one), an online
  auto-rigging service, a model rigged in Blender, or a robot built from primitives and animated in Unity. Rigs: the
  Rig tab's Humanoid (an Avatar maps the bones to a standard skeleton, so animations can be shared between characters
  and IK works), Generic (any skeleton: animals, robots, machines) and Legacy. Blend trees: 1D by speed (Python: the
  weights of idle, walk and run at each speed; the 6.4 manual draws each motion's weight as a pyramid that reaches 1
  at its own threshold, so between two thresholds the two motions share the weight in a straight line) and 2D
  Freeform Directional for strafing. Feet that do not slide: a clip's own speed is its stride length over its cycle
  time, and the Animator's speed is the ground speed divided by it (chart from `tools/charts/foot_slide.py`).
  In-place animation moved by code, or root motion (`applyRootMotion`, `OnAnimatorMove` handing the motion to a
  CharacterController), with when to pick each. Layers and Avatar Masks: an upper-body attack while the legs run,
  faded in with `SetLayerWeight`. IK: `SetLookAtPosition` and `SetIKPosition` from `OnAnimatorIK`, with IK Pass on the
  layer (Humanoid only), or the Animation Rigging package (1.4.1 for 6.4) for any rig. C#: Speed from the
  controller's velocity with `SetFloat` and a damp time, and a head that looks at the nearest enemy. Unrealistic on
  purpose: turns faster than a body could, attacks that cut animations short, a run that slows in narrow places. Demo
  `blend-tree`. Diagram `character-rig`. Problem: `blend-weights`. How do I…?: animations gains a 3D way.
- **online-multiplayer** (Gameplay Systems, 2D and 3D). What changes online: latency, lost packets, bandwidth and
  cheating. Who decides (authority): the server, or each object's owner. Topologies with when to pick each: a host
  that also plays, a dedicated server, a relay for players behind home routers, and peer to peer for games that send
  only inputs. Three things to send, with when to pick each: state (snapshots, NetworkVariable, NetworkTransform),
  events (RPCs), or inputs only, for a deterministic simulation that every machine runs the same way (lockstep in
  strategy games, rollback in fighting games). Hiding latency: snapshot interpolation (remote players shown about
  100 ms in the past), client-side prediction and reconciliation for the player's own character, lag compensation for
  hits. Python samples: a remote player sent at 20 snapshots per second over 80 ms of latency, drawn with and without
  an interpolation buffer; bandwidth as bytes per snapshot times rate times players (chart from
  `tools/charts/net_bandwidth.py`). Walkthrough `prediction`: one input from the press to the server's answer and the
  correction. Unity's tools: Netcode for GameObjects 2.11.2 (NetworkManager, NetworkObject, NetworkBehaviour,
  NetworkVariable, RPCs, NetworkTransform), Multiplayer Play Mode 2.0.2 to run several players on one computer, the
  Multiplayer Center window (a core package of 6.4, already in the screenshot project), and Netcode for Entities 1.13
  for fast competitive games with many players. C#: a networked player that the server moves from its owner's input,
  and a score in a NetworkVariable. Unrealistic on purpose: hits judged as the shooter saw them, corrections smoothed
  over a few frames instead of snapping. Demo `net-lag`: latency and send-rate sliders on a remote player. Diagram
  `net-authority`. Problem: `interpolate-snapshots`. How do I…?: a new task, "Play online with friends". Every
  Netcode name is checked against the package's 2.11 documentation when the lesson is written.

### Goals, tracks and order

- A fourteenth goal, "Play together", after "Add enemies, combat and random levels", holds local-multiplayer and
  online-multiplayer. touch-mobile joins "Test, measure and ship" after builds; character-animation-3d joins "Make a
  playable character" after animation-animator and is labelled 3D in `lessonDims`. The "Your First 3D Game" track
  gains character-animation-3d as a second goal. `CLAUDE.md`, `docs/UNITY_COURSE_PROMPT.md` and the comments in
  `js/data/goals.js` and `js/views/map-view.js` say thirteen goals and change to fourteen; no test fixes the number.
- Order: local-multiplayer and touch-mobile first (no downloads), then character-animation-3d, then
  online-multiplayer. All four branches already exist; touch-mobile is in Shipping and the others in Gameplay
  Systems, so the placement test (start, csharp, math, unity, physics) does not change.
- Files: the three Gameplay Systems lessons go in a new file, `js/data/concepts-play-extra.js` (listed in
  `tools/content-files.json`), and touch-mobile in `js/data/concepts-ship.js`; demos in `js/views/demos-game.js`,
  diagrams in `js/views/diagrams.js`, the walkthrough in `js/views/walks-game.js`, bank questions in
  `js/data/bank-play.js` and `js/data/bank-ship.js`. Glossary terms, none of them in the glossary yet: split screen,
  control scheme, device pairing; safe area, virtual stick, touch target; rig, Avatar, retargeting, blend tree, root
  motion, Avatar Mask; authority, latency, tick rate, snapshot interpolation, client-side prediction, RPC.

### Screenshots, and what needs the owner's OK

- **No download:** PlayerInputManager with Enable Split-Screen and a Game view split in two; an OnScreenStick in the
  Inspector; the Device Simulator with a phone's safe area (these three were taken on 4 December 2026, without
  computer use); the Multiplayer Center window; a Generic robot's Animator with a blend tree. The Multiplayer Center
  was taken on 9 December 2026; the blend tree is pictured on the Humanoid character instead of a robot.
- **Needs the owner's OK before Unity downloads anything:**
  1. Netcode for GameObjects 2.11.2 and Multiplayer Play Mode 2.0.2 in the screenshot project, for the NetworkManager
     picture and to compile the lesson's scripts in the editor. Done on 9 December 2026 with 2.12.0, the version the
     6.4 editor lists: pictures of the NetworkManager, Unity Transport, a NetworkTransform and Multiplayer Play Mode.
  2. A rigged humanoid with animations (for example Unity's free Starter Assets). The Asset Store needs the owner's
     Unity account, so the owner adds it; without it, the Humanoid pictures (Rig tab, Avatar, Avatar Mask) are left
     out and the lesson uses the primitive robot. Not needed in the end: the Cinemachine 2.10.7 sample bundled with
     the editor holds a rigged humanoid with idle, walk, jog and sprint clips. Pictures taken on 9 December 2026: the
     Rig tab, the blend tree in the Animator window and in the Inspector, a state's speed multiplier, an Avatar Mask.
  3. Optional: the Android Build Support module, only for a picture of an Android build profile. The lesson's own
     route to a phone is the Web build, which needs nothing new. Still waits for the owner's answer.
- Cinemachine 3.1, already waiting for the owner's OK for the cameras-cinemachine picture, would also give
  local-multiplayer a picture of a Target Group. Installed on 9 December 2026 (3.1.8): both pictures are taken.

## Batch 17: designing, structuring and releasing a game (8 December 2026)

Status (8 December 2026): planned at the owner's request, who asked to start writing as soon as the plan was done.
Written so far, in the plan's order, each with all its pieces and passing every check: game-design, level-design, code-architecture, progression, turns-grids, timeline-cutscenes, publishing.

On 8 December 2026 the owner asked what is still missing for a full game-development course. A check of about fifty
topics against the text of every lesson found the basics covered and seven gaps that matter most: nothing on game
design itself or on level design, no lesson on how scripts find each other (the word "singleton" appears in no
lesson), no turn-based or grid games, no shops, upgrades or quests, no cutscenes, and nothing between a finished build
and a release. Seven lessons fill them, and none needs a download. Each follows "How each lesson is built" above, as
batch 16 does: a Python sample whose numbers come from a real run, predict-first questions, C# checked against the 6.4
scripting reference and the package documentation, every common approach with when to pick it, an "Unrealistic on
purpose" section where the topic bends reality, a quiz of six, a practice problem with hidden tests, four bank
questions and three or four glossary terms.

| id | Title | Lvl | Prereqs | What it teaches | Formats |
| --- | --- | --- | --- | --- | --- |
| game-design | Designing a Game: Loops, Goals and Choices | 1 | game-loop, randomness | Goals, rules, choices and feedback; core loops at three time scales; mechanics, dynamics and aesthetics; dominated options; risk and reward; four ways to start a design; finding the fun with a prototype; tuning in Play mode | Dg, T, Pr |
| level-design | Level Design: Levels That Teach | 2 | character-controller, game-design; soft: sprites-tilemaps, lights-shadows | Five layouts; building from the character's numbers; blockouts from primitives with snapping; teaching a mechanic without text; guiding the eye; pacing and checkpoints | Dg, C, S, Pr |
| code-architecture | How Scripts Find Each Other | 2 | cs-events, scriptable-objects, scenes; soft: cs-inheritance-interfaces | Eight ways for one script to reach another; singletons done safely; ScriptableObject event channels; a bootstrap scene; the start-up order | Dg, W, T, S, Pr |
| progression | Shops, Upgrades and Quests | 2 | items-inventory, balance-curves; soft: dialogue-system, ui-toolkit-menus | Currencies with sources and sinks; shops; upgrade costs, skill trees, unlocks and progress between runs; quests with objectives and states, counted from events and saved by id | Dg, C, S, Pr |
| turns-grids | Turn-Based and Grid Games | 2 | cs-collections, coroutines, sprites-tilemaps | Five turn structures; square, hexagonal and isometric grids with Unity's Grid; picking a cell; occupancy; movement ranges with costs; placing buildings; undo | D, Dg, S, Pr |
| timeline-cutscenes | Cutscenes with Timeline | 2 | animation-animator, cameras-cinemachine, cs-events; soft: audio | Five ways to make a cutscene; the Timeline asset, the Playable Director and bindings; tracks and blends; signals; playing, skipping and handing control back | D, Dg, S, Pr |
| publishing | Releasing Your Game | 2 | builds, industry-practices; soft: playtesting-telemetry, touch-mobile | Where to release; the release checklist; licences for art, music and fonts; the store page; prices and what reaches the developer; age ratings; patches after launch | T, Dg, C, S, Pr |

These prerequisites were tried on the lesson graph with the seven lessons added as stubs, by a check that applies the
rules of `tests/content.test.js`: no cycles with or without the recommended prerequisites, every recommended
prerequisite earlier in the tree and not already required on the way, and a valid goal order with the new goal. The
text of turns-grids links raycasts, procedural-maps and pathfinding-astar, and the text of timeline-cutscenes links
dialogue-system, instead of listing them as recommended prerequisites: they sit no earlier in the tree, so the content
test would fail.

### What the batch 17 lessons cover

- **game-design** (Gameplay Systems, 2D and 3D). What every game is made of: a goal, rules that make it hard to reach,
  choices, and feedback on each choice. Core loops at three time scales (seconds: jump and dodge; minutes: clear a
  room, collect, upgrade; sessions: open a new area), in the diagram `core-loop`. Mechanics, dynamics and aesthetics
  (the MDA paper by Hunicke, LeBlanc and Zubek, 2004, checked before it is cited): designers change rules, players feel
  the result, so a design is judged by playing it. Interesting choices: an option that another beats on every count is
  never picked (Python sample: the dominated weapons in a table of damage, speed, range and cost; predict first which
  one nobody would choose), risk against reward with expected values (randomness), and trade-offs that depend on the
  situation. Four ways to start a design, with when to pick each: from a verb, from a feeling for the player, from a
  theme or story, or from a constraint such as a game jam's theme. Finding the fun: a paper prototype, a greybox
  prototype in Unity built from primitives in a day or two, a one-page design, and playtests before any art. C#: tuning
  values on a component with `[Range]` and `[Tooltip]`, changed in Play mode and kept with Copy Component and Paste
  Component Values. Unrealistic on purpose: odds that feel fair rather than are fair, help for players who fall behind,
  early wins. Problem: `dominated-options`. How do I…?: a new task, "Make the game fun"; plan-scope gains a link.
- **level-design** (Gameplay Systems, 2D and 3D). Five layouts with when to pick each: a line, branching paths, a hub
  with spokes, an open area with landmarks, and areas opened by new abilities; hand-made chunks joined by code are
  linked from procedural-maps. Numbers first: gaps, heights and corridor widths come from the character's numbers
  (character-controller, and capstone-platformer's "How wide can a gap be?"). A blockout from primitives with grid,
  increment and vertex snapping, or Tilemaps in 2D; ProBuilder is named as the package for shaped blockouts. Teaching
  without text: meet a mechanic where failing is safe, use it where it matters, combine it with another, then twist it
  (a source is checked before the four steps are attributed to anyone). Guiding the eye: light, colour, landmarks,
  lines that lead, pickups as a trail, and shapes that show what they do. Pacing: rests after peaks and checkpoints
  before hard parts (Python sample: a level as a list of rooms with intensities, checked for rests and for mechanics
  met before they are tested; chart from `tools/charts/level_pacing.py`). C#: a hint that appears only when the player
  has not used the new action a few seconds after reaching the room that teaches it. Unrealistic on purpose: enemies
  placed to be seen before they attack, ledges that catch a falling player, checkpoints closer than they look. Diagram
  `level-layouts`. Problem: `teach-before-test`. How do I…?: a new task, "Design a level that teaches"; tile-levels
  gains a link.
- **code-architecture** (C# for Unity, 2D and 3D). Eight ways for one script to reach another, with when to pick each:
  a reference set in the Inspector; `GetComponent` on the same object, cached in `Awake`; finding once at the start
  (`FindAnyObjectByType`, `FindWithTag`; `FindFirstObjectByType` turned out to be obsolete in 6.4); a singleton with a static `Instance`; C# events and
  UnityEvents; ScriptableObject event channels and runtime sets, wired in the Inspector across scenes; a service
  locator that tests can fill with stand-ins; and dependency-injection frameworks, named only. Singletons done safely:
  a duplicate check, `DontDestroyOnLoad`, and statics reset with `[RuntimeInitializeOnLoadMethod]` for projects that
  turn off domain reloading in the Enter Play Mode settings. Where managers live: a bootstrap scene loaded first, or
  additive scenes. The start-up order: `Awake`, `OnEnable`, `Start`, `[DefaultExecutionOrder]` and the Script
  Execution Order settings, and why two managers that each need the other at the start cannot both go first (Python
  sample: a start-up order from who needs whom, with the cycle reported; walkthrough `startup-order`). Diagram
  `script-links`. C#: a safe singleton, a ScriptableObject event channel and its listener, and a bootstrap that
  registers services. Problem: `start-order`. How do I…?: a new task, "Let scripts talk to each other";
  organise-project and scenes gain links.
- **progression** (Gameplay Systems, 2D and 3D). Currencies with when to pick each: one coin, several for separate
  systems, and a premium currency bought with money (named, with why many players distrust it). Sources and sinks:
  without sinks, savings grow until prices stop mattering (Python sample: thirty runs of earnings against upgrade costs
  that grow by a factor, with and without a repair cost as a sink; chart from `tools/charts/economy.py`). Shops: fixed
  stock, rotating stock or random offers, and a sell price below the buy price so trading cannot make money. Upgrades:
  stat upgrades on a cost curve (balance-curves), skill trees with prerequisites, unlocks, and progress kept between
  runs, with the time to the next upgrade as the number to tune. Quests: objectives (collect, defeat, reach, talk),
  states from not started to handed in (diagram `quest-states`), progress counted from game events, quest definitions
  in ScriptableObjects, and progress saved by id. C#: a wallet with `TrySpend` and a changed event, an upgrade with a
  cost curve, and a quest log that listens for game events. Unrealistic on purpose: cheap first upgrades, a shop that
  always stocks healing, objectives that count items already in the bag. Problem: `quest-progress`. How do I…?: new
  tasks, "Money, shops and upgrades" and "Quests and objectives"; loot gains a link.
- **turns-grids** (Gameplay Systems, 2D and 3D). Five turn structures with when to pick each: sides that alternate, an
  initiative order from a speed stat, action points to spend, simultaneous turns resolved together, and real time with
  pause. A turn manager as a state machine whose loop waits with coroutines or Awaitable while each move plays out.
  Grids with when to pick each: square with four or eight neighbours, hexagonal and isometric, all from Unity's Grid
  component (Cell Layout) with `WorldToCell`, `CellToWorld` and `GetCellCenterWorld`, and the cell under the pointer
  from a ray to a ground `Plane`. Occupancy in a dictionary keyed by `Vector3Int`. Movement ranges with terrain costs
  (Python sample: the cells a unit can reach with its move points, by a search that keeps the cheapest cost). Placing
  buildings: a footprint of cells that must all be free, a ghost tinted for valid or not, turned in steps of 90
  degrees. Undo with when to pick each: commands with `Execute` and `Undo` on a stack (diagram `undo-stack`), snapshots
  of a small board, or a replay from the start with a fixed seed. Demo `grid-range`: move points and walls, and the
  cells in reach. C#: a grid map with occupancy and picking, a turn loop, and a move command that undoes. Unrealistic on
  purpose: unlimited undo in puzzles, enemy intentions shown before they act, the last enemy always shown. Problem:
  `reachable-cells`. How do I…?: new tasks, "Make a turn-based game", "Build on a grid" and "Undo a move".
- **timeline-cutscenes** (Gameplay Systems, 2D and 3D). Five ways to make a cutscene with when to pick each: Timeline,
  an Animator state, a script that waits with coroutines or Awaitable, a pre-rendered video with VideoPlayer, and a
  conversation in the dialogue system. Timeline: the Timeline asset, which can be reused, and the Playable Director in
  the scene, which binds its tracks to objects (diagram `timeline-parts`); Animation, Activation, Audio, Control and
  Signal tracks, and the Cinemachine track for projects with Cinemachine; clips that blend where they overlap; Signal
  Emitters and a Signal Receiver that call methods. Playing from a script: `Play`, the `stopped` event, wrap modes,
  playing once from a trigger with the flag saved, skipping to the end, gameplay held during the cutscene by turning
  off the Player action map or by `Time.timeScale` 0 with the director on unscaled game time, and control handed back
  with the player placed where the scene ends. Python sample: which clips play at a given time, and their weights while
  two overlap (blend shapes checked against the Timeline 1.8 documentation when written). Demo `timeline-scrub`: drag
  the playhead across three tracks. C#: a cutscene trigger that can be skipped and hands control back, and a door
  opened by a signal. Unrealistic on purpose: enemies that wait, a player moved to where the scene ends, cuts no real
  camera could make. Problem: `active-clips`. How do I…?: a new task, "Make a cutscene"; dialogue and pause gain links.
- **publishing** (Shipping, 2D and 3D). Where to release, with when to pick each: itch.io (free, Web builds that play
  in the browser, game jams), Steam (a fee per game, a store page weeks before release, wishlists), the phone stores,
  consoles (developer programmes under non-disclosure agreements, often through a publisher), and a publisher. Every
  fee, revenue share and refund rule is checked on the store's own pages when the lesson is written, and dated in the
  text. The release checklist: the version number and saves from older versions, Player settings (company and product
  name, version, icons, splash screen), a credits screen with third-party notices, a test on a clean computer, and
  where the player's log file is. Licences, with what each allows: the Asset Store's licence, CC0, CC BY (credit),
  CC BY-NC (no sales), the SIL Open Font License, and music sold as royalty-free; a record of every asset's source and
  licence. The store page: capsule art, screenshots, a trailer that shows play in its first seconds, a short
  description, tags and a demo. Prices: what reaches the developer after refunds and the store's share (Python sample
  and chart from `tools/charts/net_revenue.py`, with the shares as named inputs), regional prices and discounts. Age
  ratings (the IARC questionnaire) and a privacy policy when the game collects data. After launch: patches that keep
  saves working, bug reports and reviews. Diagram `release-timeline`. C#: the version on the title screen from
  `Application.version`, a credits screen read from a text asset, and the log file's path from
  `Application.consoleLogPath`. Problem: `net-revenue`. How do I…?: new tasks, "Release your game" and "Use free art,
  music and fonts legally"; share-build gains a link.

### Batch 17 goals, tracks and order

- A fifteenth goal, "Design a game worth playing" (`design`, icon `star`), after "Make a playable character", holds
  game-design and level-design. code-architecture joins "Organise bigger scripts" after scriptable-objects; progression
  and timeline-cutscenes join "Add menus, dialogue, items and saving"; turns-grids joins "Add enemies, combat and
  random levels"; publishing joins "Test, measure and ship" after industry-practices. The outcomes of those four goals
  gain the new skills. All seven lessons are 2D and 3D, so `lessonDims` does not change. `CLAUDE.md`,
  `docs/UNITY_COURSE_PROMPT.md` and the comments in `js/data/goals.js` and `js/views/map-view.js` change from fourteen
  goals to fifteen.
- Tracks: "Your First 2D Game" and "Your First 3D Game" gain level-design and publishing as goals, so both teach
  designing levels and releasing; "C# for Unity" gains code-architecture.
- Placement test: code-architecture is the only new lesson in its branches (csharp), so it gets `POOL` entries. It is
  one more lesson that nothing else in the test builds on, 15 in all, still within `MAX` (18).
- Order: game-design, level-design, code-architecture, progression, turns-grids, timeline-cutscenes, publishing. None
  needs a download, so batch 17 can be written while batch 16's last two lessons wait for theirs.
- Files: the five Gameplay Systems lessons go in a new file, `js/data/concepts-design.js` (listed in
  `tools/content-files.json`); code-architecture goes in `js/data/concepts-csharp.js` and publishing in
  `js/data/concepts-ship.js`. Demos go in `js/views/demos-game.js`, diagrams in `js/views/diagrams.js`, the walkthrough
  in `js/views/walks-game.js`, and bank questions in `js/data/bank-play.js`, `js/data/bank-csharp.js` and
  `js/data/bank-ship.js`. Glossary terms, none in the glossary yet: core loop, dominant strategy, prototype; blockout,
  pacing, affordance; singleton, event channel, service locator; currency sink, meta-progression; initiative, command
  pattern, footprint; Timeline, Playable Director, signal; store page, wishlist, revenue share. Five more lessons get an
  "Unrealistic on purpose" section, linked from the `game-feel` task.

### Batch 17 screenshots, and what needs the owner's OK

- **No download** (the screenshot project already has Timeline 1.8.12): a greybox level with snapping in the Scene
  view; the Script Execution Order settings and a bootstrap scene in Play mode with DontDestroyOnLoad; a Grid with
  hexagonal cells; a quest asset in the Inspector; the Timeline window with Animation, Activation, Audio and Signal
  tracks and the Playable Director; Player settings with the version and icon, and the Web build profile. Taken on
  8 December 2026, seven pictures (see `docs/SCREENSHOTS.md`); the Web build profile is left to the builds lesson,
  which already shows it, and the gym picture leaves out the toolbar, because grid snapping needs the Global handle
  orientation, a per-user preference.
- **Needs the owner's OK, all optional:** ProBuilder, for a picture of a shaped blockout (the lesson uses primitives
  without it); Cinemachine 3.1, already waiting for the cameras-cinemachine picture, for a picture of a Cinemachine
  track. Both installed on 9 December 2026: level-design now shows a ProBuilder blockout, and the Cinemachine track
  picture can be taken without another download. Store pages are not pictured: they need the owner's accounts, so the lesson describes them with a table and a
  diagram.

Still not planned after batch 17, with the reason: Terrain, vehicles, 2D lights and shader effects, graphics
performance (LOD Groups, occlusion culling, the Frame Debugger), editor tools, render textures, and Jobs with Burst
(none needs a download); ProBuilder, Splines, 2D Animation, VFX Graph, Localization, Addressables and the Behavior
package for behaviour trees (each needs a download); ECS, XR, ML-Agents, online services such as leaderboards and
cloud saves, in-app purchases and ads (beyond a first course, or needing accounts); rhythm games and ragdolls.

## Batch 18: making the game run smoothly (14 December 2026)

Status (16 December 2026): written and pictured. The owner approved the plan on 14 December 2026 and asked to start
writing. The two new sections of profiling-performance and the five lessons are in, with the demos `batching`,
`culling-view` and `spatial-grid`, the diagrams `frame-cpu-gpu` and `asset-loading`, the walkthrough `job-frame`, four
charts, five problems, glossary terms, bank questions, How do I…? ways and the sixteenth goal (82 lessons). The editor
pictures were taken on 15 and 16 December 2026, without computer use, after the owner's OK to install the Memory
Profiler and Addressables: 18 files in 19 image sections. Only the Jobs > Burst menu is left, for computer use (the
list is in `docs/SCREENSHOTS.md`). What changed from this plan while writing:

- rendering-performance: the second C# sample builds a level at run time and joins its walls with
  `StaticBatchingUtility.Combine`, instead of a renderer that changes colour; changing colour without breaking batching
  is in the lesson's table of ways and in materials-shaders. The glossary gains SetPass call and GPU Resident Drawer,
  and Batching is not a term of its own.
- lod-culling: the chart shows the triangles a forest draws against the distance of the far plane, with and without
  levels of detail, instead of along a road. GPU Occlusion Culling is a setting of the URP Asset, under GPU Resident
  Drawer, not of the renderer.
- jobs-burst: a save written on a background thread with `Awaitable.BackgroundThreadAsync` comes first, and the glossary
  gains Main thread and NativeArray.
- memory-loading: the Resources folder is presented as the 6.4 manual does: fine for prototypes, small projects and a
  few assets every build needs, and slow to start with many. A third C# sample, a security camera that cleans up after
  itself, shows the leaks; the loading screen loads a dungeon scene through Addressables. The device memory table
  (Steam Deck, Quest 3 and 3S, Galaxy A16, iPhone, web builds) was checked on the makers' pages in December 2026. The
  Memory Profiler and Addressables windows are described with tables, and pictured since 16 December 2026. The Addressables
  scripts were compiled against Addressables 2.9.1 built from the package file that the editor bundles, unpacked into a
  scratch folder, so nothing was installed.

On 14 December 2026 the owner asked whether the course teaches optimisation. A check of the text of every lesson for
about thirty topics found one lesson about it, Profiling and Performance (frame budgets, the Profiler, garbage
collection and object pools), and pieces in about ten others: draw calls and the SRP Batcher (urp-basics,
materials-shaders), render scale and the pixels it saves (urp-basics), the cost of shadow maps (lights-shadows),
overdraw (particles), baked lighting (global-illumination), texture memory (assets-import), audio load types (audio),
raycasts that make no garbage (raycasts), frame rate and heat on phones (touch-mobile) and the data a server sends
(online-multiplayer). No lesson teaches how to tell whether the CPU or the GPU is late, the Frame Debugger or the
Stats window, GPU instancing, static batching, the GPU Resident Drawer, Sprite Atlas, LOD Groups and Mesh LOD,
occlusion culling, the cost of many Update methods, of physics, animation and UI canvases, spatial grids and time
slicing, the Job System and Burst, the Memory Profiler, memory leaks or Addressables. Five lessons and two new sections
in profiling-performance fill these gaps, in a new goal. Each follows "How each lesson is built", as batch 17 does: a
Python sample whose numbers come from a real run, predict-first questions, C# checked against the 6.4 scripting
reference and the package documentation, every common approach with when to pick it, an "Unrealistic on purpose"
section where the topic bends reality, a quiz of six, a practice problem with hidden tests, five bank questions and
two to four glossary terms. Nothing needs a download; two packages that come with the editor need the owner's OK to
install, for the pictures of the last lesson.

| id | Title | Lvl | Prereqs | What it teaches | Formats |
| --- | --- | --- | --- | --- | --- |
| profiling-performance (two new sections) | Profiling and Performance | 2 | debugging (unchanged) | Which processor is late, from the Highlights module and the render thread; profiling a development build on the target device | S, Pr |
| rendering-performance | Faster Rendering: Draw Calls and Batching | 2 | profiling-performance, materials-shaders; soft: sprites-tilemaps, particles | What a draw call and a change of render state cost; the Stats window and the Frame Debugger; seven ways to draw with fewer calls; what to change when the GPU is late | Dg, D, T, S, Pr |
| lod-culling | Drawing Less: Culling and Levels of Detail | 2 | rendering-performance; soft: global-illumination | Frustum culling and the camera's distances; baked and GPU occlusion culling; LOD Groups, Mesh LOD and impostors; triangle budgets | D, C, T, S, Pr |
| cpu-costs | Cheaper Scripts, Physics and UI | 2 | profiling-performance, raycasts, ui-basics; soft: animation-animator, navmesh | Where the CPU's time goes besides drawing; one manager instead of a thousand Updates; time slicing; spatial grids; the costs of physics, animation and UI canvases | D, C, T, S, Pr |
| jobs-burst | Many Things at Once: Jobs and Burst | 3 | cpu-costs, cs-collections; soft: coroutines | The main thread and worker threads; when to pick Awaitable, jobs, Burst or Entities; parallel jobs over arrays and transforms; dependencies and the safety checks; Burst and Unity.Mathematics | W, C, T, S, Pr |
| memory-loading | Memory, Loading and Addressables | 3 | profiling-performance, scenes, assets-import; soft: audio | What fills memory, measured with the Memory Profiler; budgets per platform; leaks; how assets load and unload; additive scenes; Addressables with reference counts; loading screens | Dg, C, T, S, Pr |

These prerequisites were tried on the lesson graph with the five lessons added as stubs, by a check that applies the
rules of `tests/content.test.js`: no cycles with or without the recommended prerequisites, every recommended
prerequisite earlier in the tree and not already required on the way, one root, and a valid goal order with the new
goal (82 lessons). The text of memory-loading links builds instead of listing it as a recommended prerequisite: it sits
at the same depth of the tree, so the content test would fail.

### What the batch 18 lessons cover

- **profiling-performance, two new sections** (Shipping, 2D and 3D; the existing sections keep their titles, so saved
  progress stays valid). "Which one is late: CPU or GPU": the Highlights module, which the Profiler shows only once it
  is added (red marks for frames the CPU made late, yellow for the GPU; CPU Active Time and GPU Time against the target
  frame time), then the render thread in the Timeline: long waits in `Gfx.PresentFrame` mean the GPU is late, time spent
  preparing commands means drawing is CPU-bound (colours and marker names checked against the 6.4 Highlights and
  Profiler markers pages when written). A predict-first check: lowering the render scale left the frame time where it
  was, so which processor was late? "Profiling on the device": a development build with Autoconnect Profiler from the
  Build Profiles window, the Profiler's target menu to attach to a running player, and why the Editor's own work hides
  some costs and adds others. Glossary: CPU-bound, GPU-bound. How do I…?: the `performance` task gains "Find out which
  processor is late".
- **rendering-performance** (Graphics, 2D and 3D). What one draw call costs on the CPU: setting the shader, its textures
  and properties (a change of render state, counted as SetPass calls), then the draw itself. The Game view's Stats
  (Batches, SetPass calls, triangles) and the Frame Debugger (**Window > Analysis > Frame Debugger**), which steps
  through a frame draw by draw and says why a draw could not join the one before it. Diagram `frame-cpu-gpu`: the main
  thread, the render thread and the GPU over three frames, first with the CPU late, then with the GPU late. Ways to draw
  with fewer calls, with when to pick each (table): the SRP Batcher (on by default in URP; it needs compatible shaders
  and no per-renderer material changes, as materials-shaders shows), the GPU Resident Drawer (Unity 6; many Mesh
  Renderers drawn with instancing; it needs Forward+ or Deferred+, the SRP Batcher and the BatchRendererGroup shader
  variants kept, set up as the 6.4 URP pages say when written), GPU instancing on a material for many copies of one
  mesh, and `Graphics.RenderMeshInstanced` for things with no GameObject such as grass, static batching for level
  geometry that never moves (and the memory it costs; the 6.4 manual turns it off in the Player settings when the GPU
  Resident Drawer is used, because the two do not work together), a Sprite Atlas so that 2D sprites from many textures
  draw together, fewer materials (shared materials, `sharedMaterial` against `material`, texture atlases), and combined
  meshes. Python sample: a scene as a list of draws with their meshes, materials and shaders; count the changes of
  render state and the SRP Batcher batches in the order given and after sorting by shader (predict first how many
  sorting saves; the model is labelled as a simplified version of Unity's rules). Demo `batching`: a grid of objects
  with three shaders and six materials; switch the SRP Batcher, instancing and static batching on and off, and watch the
  draw calls and state changes. When the GPU is late, the fixes already taught are gathered in a table with links:
  render scale (urp-basics), overdraw from particles and transparent UI (particles), shadow distance and cascades
  (lights-shadows), baked lighting (global-illumination) and post-processing effects (post-processing). C#: a renderer
  that changes colour without breaking batching, and grass drawn with `Graphics.RenderMeshInstanced`. Problem:
  `count-batches`. Glossary: Batching, SRP Batcher, GPU instancing, Sprite Atlas. How do I…?: a new task, "Draw a big
  scene quickly"; the `performance` task gains a way.
- **lod-culling** (Graphics, 3D). Three ways Unity skips work for what cannot be seen, with when to pick each: frustum
  culling, always on (objects outside the camera's view, judged by their bounds); the camera's far plane and distances
  per layer (`Camera.layerCullDistances`, for small props that can vanish early); and occlusion culling for what is
  behind walls, either baked (Occluder Static and Occludee Static, **Window > Rendering > Occlusion Culling**, Bake, and
  the visualisation; for levels whose walls never move) or on the GPU (Unity 6, with the GPU Resident Drawer and GPU
  Occlusion on the renderer: no bake, and moving objects count; checked against the 6.4 page when written). Levels of
  detail: a LOD Group with its levels, the share of the screen's height at which each takes over, Fade Mode, and the LOD
  Bias and Maximum LOD Level in the Quality settings (a LOD Bias of 2 moves a change at 50% to 25%); Mesh LOD, which
  generates levels on import and keeps them in one mesh (Unity 6.2 and later; it does not take skin weights into
  account, so skinned characters need a close look); and impostors, flat pictures for the farthest trees and buildings.
  Python sample: which level each of ten trees shows from its distance, from the share of the screen's height it fills
  (the formula checked against the LOD Group pages and Unity's C# reference source when written; predict first the
  distance at which the first tree changes), and the triangles drawn as the camera walks down a road, with and without
  LOD (chart from `tools/charts/lod_triangles.py`). Demo `culling-view`: a top-down map with walls and objects; drag and
  turn the camera, and see each object drawn, culled by the frustum, hidden behind a wall, or drawn at a lower level of
  detail. C#: distances per layer, and a LOD Group built from a script. Unrealistic on purpose: fog that hides where
  things stop being drawn, distant trees that are pictures, far animations that update less often. Problem: `lod-level`.
  Glossary: Level of detail, Frustum culling, Occlusion culling, Impostor. How do I…?: "Draw a big scene quickly" gains
  its ways.
- **cpu-costs** (Shipping, 2D and 3D). Where the CPU's time goes besides drawing, read from the Profiler's Hierarchy:
  scripts, physics, animation, UI and navigation, each with what to change and when (table). Do less each frame: events
  instead of a check every frame, work only when something changed, and lookups cached (`GetComponent` in `Awake`,
  never `Find` in `Update`). A thousand `Update` methods cost more than one manager that loops over a list, because each
  call from the engine into a script has a price (measured in the 6.4 Profiler when written). Time slicing: enemies
  that think in turns, a few each frame, the far ones less often. Spatial grids: neighbours found by checking only
  nearby cells instead of every pair (Python sample: the pairs checked for 100 to 2,000 agents, every pair against a
  grid, predict first; chart from `tools/charts/pair_checks.py`; demo `spatial-grid`: agents moving, with the grid
  shown and the checks counted). Physics: the Layer Collision Matrix (layers-masks), primitive colliders rather than
  mesh colliders, sleeping bodies, the Fixed Timestep and Maximum Allowed Timestep, and queries that make no garbage
  (raycasts). Animation: the Animator's Culling Mode, and Optimize Game Objects in a model's Rig tab. UI: a Canvas
  rebuilds its whole mesh when one element in it changes, so a HUD's changing parts go on a Canvas of their own;
  Raycast Target off on pictures and text that take no clicks; layout groups kept off elements that change often; and
  a menu hidden by turning off its Canvas rather than its GameObject (checked against Unity's UI optimisation guide
  when written). C#: an update manager, a spatial grid, and enemies that think in turns. Unrealistic on purpose: what
  the player cannot see need not run, so off-screen enemies think less and physics runs only near the player. Problem:
  `neighbour-pairs` (the grid's answer must equal checking every pair). Glossary: Time slicing, Spatial grid, Canvas
  rebuild. How do I…?: a new task, "Move thousands of objects"; the `performance` task gains a way.
- **jobs-burst** (C# for Unity, 2D and 3D). The main thread, the render thread and the worker threads, seen in the
  Profiler's Timeline. When to pick each, in a table: plain C# on the main thread; `Awaitable.BackgroundThreadAsync`
  for work that touches no Unity objects, such as files (coroutines); jobs for the same work on many items every frame;
  jobs compiled by Burst for heavy maths; and Entities, named only, for tens of thousands of objects. The Job System:
  `IJob`, `IJobParallelFor` with its batch size, `IJobParallelForTransform` with a `TransformAccessArray` to move
  thousands of transforms, `NativeArray` with its allocators (Temp, TempJob, Persistent) and `Dispose`, `Schedule`
  early and `Complete` late, dependencies with `JobHandle`, and the safety checks that stop two jobs writing to one
  array (`[ReadOnly]`). Burst: `[BurstCompile]`, `Unity.Mathematics` (`float3`, `math`), what Burst cannot compile
  (classes and other managed objects), **Jobs > Burst > Enable Compilation**, and the Burst Inspector. Physics queries
  in a batch with `RaycastCommand`. Python sample: how much faster a frame gets on 2 to 16 cores when part of its work
  cannot be split (Amdahl's law, with a `:::where` legend; predict first the speed-up on 8 cores; chart from
  `tools/charts/amdahl.py`). Walkthrough `job-frame`: one frame step by step, from scheduling in `Update`, through
  workers taking batches, to `Complete` in `LateUpdate`, with one job that waits for another. C#: a school of fish moved
  by an `IJobParallelForTransform` compiled with Burst, and raycasts in a batch. Problem: `parallel-time` (how long a
  parallel job takes for a number of items, a batch size and a number of workers). Glossary: Worker thread, Job, Burst
  compiler, Race condition. Burst 1.8.29, Collections 6.4.0 and Mathematics 1.3.3 are already in the screenshot project
  (they came with Unity Transport), so the scripts compile there and nothing needs installing. How do I…?: "Move
  thousands of objects" gains its last ways.
- **memory-loading** (Shipping, 2D and 3D). What fills memory, largest first in most games: textures (the formula is in
  assets-import), meshes, audio, animation and the managed heap; budgets per platform, with numbers found and dated
  when written. The Memory Profiler: take a snapshot, read its Summary and the largest Unity objects, and compare two
  snapshots to find what a level left behind. Leaks, each with its cause: static lists and events that keep objects
  alive (cs-events), textures and render textures made in code and never destroyed, and assets loaded and never
  released. How assets load: everything a scene refers to loads with it; additive scenes load and unload parts of a
  world (scenes); the Resources folder, named with why to avoid it; and Addressables: an asset marked Addressable,
  groups and labels, `Addressables.LoadAssetAsync`, `InstantiateAsync`, `Release` and `ReleaseInstance`, reference
  counts that unload an asset when nothing holds it, and content built apart from the player for downloads and updates
  (the text links builds). Ways to load, with when to pick each (table): direct references, additive scenes,
  Addressables, Resources and AssetBundles. Diagram `asset-loading`: a scene's references against Addressables with
  their counts. Python sample: the memory a game holds as the player walks through six areas, when every area's assets
  stay loaded and when each area's are released on leaving (predict first the peak; chart from
  `tools/charts/area_memory.py`). C#: an area loader that loads by label and releases on exit, and a loading screen
  with progress. Problem: `ref-counts` (which assets stay in memory after a list of loads and releases, with
  dependencies). Glossary: Memory leak, Addressables, Reference counting, Memory snapshot. How do I…?: a new task,
  "Load and unload assets"; scenes and save-load gain links.

### Batch 18 goals, tracks and order

- A sixteenth goal, "Make it run smoothly" (`performance`, icon `clock`), after "Make it look good" and before "Test,
  measure and ship", holds profiling-performance (moved from "Test, measure and ship", whose outcome then no longer
  names the Profiler) and the five new lessons, in the order profiling-performance, rendering-performance, lod-culling,
  cpu-costs, jobs-burst, memory-loading. `lessonDims` gains lod-culling as 3D; the other four are 2D and 3D.
  `CLAUDE.md`, `docs/UNITY_COURSE_PROMPT.md` and the comments in `js/data/goals.js` and `js/views/map-view.js` change
  from fifteen goals to sixteen.
- Tracks do not change. A track holds what its target lessons need, and no lesson requires the batch: the arena
  capstone links the profiling lesson for pooling and for profiling its largest wave without requiring it, and "C# for
  Unity" stays at the intermediate level. The new goal and The Complete Course track (`everything`) include the batch.
- Placement test: no change. jobs-burst is the only new lesson in the test's branches (csharp), and it is advanced,
  while `POOL` lists only beginner and intermediate lessons.
- Order: the new sections of profiling-performance, then rendering-performance, lod-culling, cpu-costs, jobs-burst, and
  memory-loading last, since its pictures wait for two installs.
- Files: rendering-performance and lod-culling go in `js/data/concepts-gfx.js`; cpu-costs and memory-loading in
  `js/data/concepts-ship.js`, after profiling-performance; jobs-burst in `js/data/concepts-csharp.js`, after
  code-architecture. Demos go in `js/views/demos-game.js`, diagrams in `js/views/diagrams.js`, the walkthrough in
  `js/views/walks-game.js`, charts in `tools/charts/` with their README rows, and bank questions in
  `js/data/bank-gfx.js`, `js/data/bank-ship.js` and `js/data/bank-csharp.js`. New glossary terms, none in the glossary
  yet: CPU-bound, GPU-bound; batching, SRP Batcher, GPU instancing, Sprite Atlas; level of detail, frustum culling,
  occlusion culling, impostor; time slicing, spatial grid, Canvas rebuild; worker thread, job, Burst compiler (the
  glossary's Burst is the particle one), race condition; memory leak, Addressables, reference counting, memory
  snapshot. Terms already there are linked, not repeated: draw call, overdraw, mipmap, frame budget, object pool,
  garbage collection, Profiler. lod-culling and cpu-costs get "Unrealistic on purpose" sections, linked from the
  `game-feel` task.
- Checks: besides `npm test` and `npm run test:e2e`, every new diagram and walkthrough is checked with the wide-font
  stand-in (`--font` set to `Verdana, sans-serif` on the page) before a push, because Linux draws labels wider than
  Windows and batch 17's deploy failed on four labels.

### Batch 18 screenshots, and what needs the owner's OK

- **Nothing to install** (the screenshot project has URP, Burst, Collections, Mathematics and 2D Sprite): the Highlights
  module and the render thread in the Profiler; the Game view's Stats; the Frame Debugger at a draw that could not be
  batched; the URP Asset with the GPU Resident Drawer, and the renderer with GPU Occlusion; a material with Enable GPU
  Instancing; a Sprite Atlas; a LOD Group and its bar; the Mesh LOD import settings of a model already in the screenshot
  project; the Occlusion Culling window and its visualisation; the Profiler's Hierarchy with a costly script; an
  Animator's Culling Mode; a HUD split into two Canvases; jobs on the worker threads in the Profiler's Timeline; the
  Burst menu. Profiler pictures need recorded frames, and while Unity is in the background it runs no player loop (see
  `docs/SCREENSHOTS.md`): a development build with Run In Background on, profiled from the Editor, or a saved capture
  loaded into the Profiler, are tried first. The Profiler's list of modules may be a per-user preference: if adding the
  Highlights module writes one, that picture waits for the owner's OK, as the editor theme does.
- **Needs the owner's OK to install** (both come with the editor, so probably without a download): the Memory Profiler
  1.1.12, for a snapshot's Summary and two snapshots compared, and Addressables 2.9.1 with the Scriptable Build
  Pipeline 2.6.1, for the Groups window and an asset marked Addressable, and to compile the lesson's scripts.
  Optional: the Profile Analyzer 1.3.4, for two captures compared side by side in profiling-performance. Without them,
  memory-loading describes those windows with tables, as publishing does for store pages.
- **Not pictured:** profiling on a phone, which needs the Android module (still waiting for the owner) or an iPhone; the
  lesson describes the steps.

Still not planned after batch 18, with the reason: Adaptive Performance for phones that heat up, shader variant
stripping, build size reports and Project Auditor (each could become a section later). The rest of the list after
batch 17 stands, except graphics performance, Jobs with Burst and Addressables, which batch 18 covers.

## Around the lessons

- **Tracks:** "Your first 2D game" (goal: capstone-platformer), "Your first 3D game" (goal: capstone-arena),
  "C# for Unity" (goal: the csharp branch), plus the template's `everything` and `custom`. The sample `basics` track
  is replaced at the end, together with the tests that name it.
- **Sample projects** (original designs): Tilt Maze (first-scene), Turret Defence (trig-aiming, raycasts, object
  pooling), Night Patrol (enemy-state-machines, navmesh), Loot Lab (randomness, balance-curves; starts from the
  randomness lesson's sample that reads the loot dataset), and the two capstones.
- **Case studies** (real and sourced; each source is checked before use, and any that cannot be checked are left out):
  Sid Meier's GDC 2010 keynote on how players judge odds (randomness), Maddy Thorson's "Celeste and Forgiveness"
  (character-controller), John Nesky's "50 Game Camera Mistakes", GDC 2014 (cameras-cinemachine), Jeff Orkin's
  "Three States and a Plan: The AI of F.E.A.R.", GDC 2006 (enemy-state-machines), Factorio Friday Facts on its new
  pathfinding (pathfinding-astar), and "The Rendering of INSIDE", GDC 2016 (post-processing).
- **Bundled datasets** (synthetic, generated by scripts in `tools/` and labelled as synthetic):
  `loot_drops_synthetic.csv` (randomness), `weapons_balance_synthetic.csv` (balance-curves),
  `playtest_sessions_synthetic.csv` (playtesting-telemetry), `frame_times_synthetic.csv` (profiling-performance).
- **Walkthroughs on the learner's own data:** sort and sweep on the learner's points (`points2`, collisions) and
  smoothing the learner's frame times (`xy`, profiling-performance).
- **Python Playground:** removed on 3 December 2026 at the owner's request; lesson samples stay editable and runnable
  in place. Beginners now follow the learning goals (`js/data/goals.js`) and the How do I…? index (`js/data/howto.js`).
- **Placement test:** `BRANCHES` = start, csharp, math, unity, physics, with `POOL` entries for every beginner and
  intermediate lesson in them, kept in step batch by batch. A lesson that nothing else in the test builds on is marked
  only by its own right answer, so its first `POOL` question is a typed answer where it has one, and `MAX` is 18 (the
  sample's 15 is too few for the 14 such lessons of this course).
- **Read aloud:** `js/core/narrate.js` learns any new notation (quaternions, bit shifts, degrees) so
  `tests/narrate.test.js` passes.
- **Code in other languages,** where a lesson needs it: `.gitignore` and `.gitattributes` (version-control), command
  lines (builds, unity-tests), a short HLSL shader (materials-shaders).

Template features the course does not need: ML Atlas's machine-learning demos, diagrams and walkthroughs (the
`convolution` demo may serve for blur in post-processing if it reads well; the rest can be deleted with their checks
once the Unity ones exist), walkthroughs on two-class data (`class2`), and Python that is shown but not run.

## Screenshots

- **Projects:** `%USERPROFILE%\Desktop\UnityAtlasShots` from the editor's bundled 3D URP template
  (`com.unity.template.urp-blank`), and, if approved, `%USERPROFILE%\Desktop\UnityAtlasShots2D` from the bundled
  Universal 2D template for the 2D lessons and the platformer. They are created with `Unity.exe -createProject <path>
  -cloneFromTemplate <template .tgz>` (check the arguments the first time).
- **Packages** to ask about when their batch comes: Cinemachine (cameras-cinemachine) and the Unity extension for VS
  Code (debugging). The 3D template brings URP, Shader Graph, the Input System, the Test Framework, uGUI with
  TextMeshPro and AI Navigation (navmesh); 2D Sprite and 2D Tilemap Editor come with the editor itself and were added
  without a download for batch 6.
- **Already in place:** Unity Hub, the 6000.4.11f1 editor with Windows, Web and iOS build support, a Unity licence
  file, VS Code, and a 1920 x 1080 screen at 100% scaling.
- **Per-user settings stay as they are:** the editor theme and the External Script Editor preference apply to every
  project, so they are changed only with permission. Each session starts from Window > Layouts > Default in the
  screenshot project.
- `tools/capture-window.ps1` brings the window to the front and copies it from the screen, so the Unity window must
  stay uncovered while a capture runs.

## Batches

Each batch only uses prerequisites that already exist, so the content test passes after every batch.

Status (29 November 2026): all 14 batches are written, 59 lessons, and pass every check, with their editor
screenshots (see `docs/SCREENSHOTS.md`), except the Cinemachine 3 picture, which waited for the owner's OK to download
the package and was taken on 9 December 2026. The debugging lesson describes breakpoints in VS Code without a picture: one would need the owner's OK
to install the Unity extension for VS Code. The `basics` track is replaced by first-2d, first-3d and csharp-unity.

1. what-is-engine, game-loop, vectors, collisions, cs-variables (no editor screenshots; sets up the branches and
   updates the tests that name the sample lessons)
2. install-unity, editor-tour, first-scene, cs-control-flow
3. cs-methods, cs-classes, monobehaviour-lifecycle, gameobjects-components, inspector-serialization
4. cs-collections, cs-inheritance-interfaces, cs-events, coroutines
5. trig-aiming, interpolation-easing, randomness, transforms-hierarchy, rotations-quaternions
6. assets-import, sprites-tilemaps, prefabs, scenes
7. input-system, scriptable-objects, rigidbody, colliders-triggers
8. raycasts, layers-masks, physics-2d, joints
9. audio, character-controller, cameras-cinemachine, ui-basics
10. game-state-saving, balance-curves, animation-animator, enemy-state-machines
11. pathfinding-astar, navmesh, urp-basics, materials-shaders
12. lights-shadows, global-illumination, particles, post-processing
13. debugging, version-control, profiling-performance, playtesting-telemetry
14. builds, unity-tests, capstone-platformer, capstone-arena, then tracks, projects and the final clean-up
15. (4 December 2026) procedural-maps, items-inventory, ui-toolkit-menus, industry-practices, then melee-combat,
    knockback-iframes and dialogue-system, with their screenshots (see "Additions on 4 December 2026")
16. (approved on 4 December 2026) local-multiplayer and touch-mobile, written with their screenshots; then
    character-animation-3d and online-multiplayer (see "Batch 16: the biggest gaps")
17. (8 December 2026) game-design, level-design, code-architecture, progression, turns-grids, timeline-cutscenes and
    publishing, none needing a download (see "Batch 17: designing, structuring and releasing a game")
18. (planned on 14 December 2026, waiting for approval) two new sections in profiling-performance, then
    rendering-performance, lod-culling, cpu-costs, jobs-burst and memory-loading, in a new goal; no download, and two
    packages that come with the editor need the owner's OK (see "Batch 18: making the game run smoothly")
