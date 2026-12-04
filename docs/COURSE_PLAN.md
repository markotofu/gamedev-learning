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

## Lessons (68)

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

Status (4 December 2026): local-multiplayer and touch-mobile are written, with their demos, diagram, charts, editor
screenshots, glossary terms, bank questions, goals and How do I…? tasks, and pass every check; the course has 68
lessons. character-animation-3d and online-multiplayer come next; their pictures, and the editor check of the online
lesson's scripts, need the downloads listed under "Screenshots, and what needs the owner's OK".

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
  computer use); the Multiplayer Center window; a Generic robot's Animator with a blend tree.
- **Needs the owner's OK before Unity downloads anything:**
  1. Netcode for GameObjects 2.11.2 and Multiplayer Play Mode 2.0.2 in the screenshot project, for the NetworkManager
     picture and to compile the lesson's scripts in the editor.
  2. A rigged humanoid with animations (for example Unity's free Starter Assets). The Asset Store needs the owner's
     Unity account, so the owner adds it; without it, the Humanoid pictures (Rig tab, Avatar, Avatar Mask) are left
     out and the lesson uses the primitive robot.
  3. Optional: the Android Build Support module, only for a picture of an Android build profile. The lesson's own
     route to a phone is the Web build, which needs nothing new.
- Cinemachine 3.1, already waiting for the owner's OK for the cameras-cinemachine picture, would also give
  local-multiplayer a picture of a Target Group.

Still not planned: VFX Graph, Timeline and cutscenes, Terrain and large open worlds, Addressables, XR, DOTS and ECS,
localisation beyond a mention, vehicles, ragdolls, turn-based games, rhythm games, behaviour trees and ML-Agents.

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
screenshots (see `docs/SCREENSHOTS.md`), except the Cinemachine 3 picture, which waits for the owner's OK to download
the package. The debugging lesson describes breakpoints in VS Code without a picture: one would need the owner's OK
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
