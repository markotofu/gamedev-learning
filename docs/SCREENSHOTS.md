# Editor screenshots

Batches 1 and 2 were written without editor screenshots, because the chat that wrote them had no computer-use tools.
Every picture in the list below has been taken (the Taken column gives the date) and added to its lesson as an image
section, right after the named section; batch 3 onwards takes its pictures as each batch is written. For later batches, add rows here, take the pictures following section 5 of
`docs/UNITY_COURSE_PROMPT.md` and the notes below, then run the checks in section 7 of the brief.

## Setup (once)

- **Screenshot projects** (never open the owner's own Unity projects). Create them from the templates bundled with the
  editor, so no template download is needed:

  ```powershell
  & "C:\Program Files\Unity\Hub\Editor\6000.4.11f1\Editor\Unity.exe" -createProject "$env:USERPROFILE\Desktop\UnityAtlasShots" -cloneFromTemplate "C:\Program Files\Unity\Hub\Editor\6000.4.11f1\Editor\Data\Resources\PackageManager\ProjectTemplates\com.unity.template.3d-cross-platform-17.0.14.tgz"
  ```

  The 3D template (`com.unity.template.3d-cross-platform`, shown in the Hub as **Universal 3D**) brings URP, the Input
  System (set as the only input handling), AI Navigation, the Test Framework, uGUI and Timeline. A second project,
  `UnityAtlasShots2D`, from `com.unity.template.2d-cross-platform-2d-6.1.3.tgz` (Universal 2D), is planned for the 2D
  lessons; the owner has not approved it yet. `UnityAtlasShots` exists now. Every package the 3D template needs is
  built into or bundled with 6000.4.11f1, so creating it downloaded only the Package Manager's 11.5 kB version-metadata
  file. Adding `-batchmode -quit -logFile <file>` to the command creates the project without a window, so the log can
  be read before the editor opens it with `-projectPath`.
- **Access**: computer use for the Unity Editor and Unity Hub. A Unity licence file exists, so no sign-in is expected;
  stop and ask if a sign-in, licence or install prompt appears. A new project shows a *URP Material upgrade* notice on
  its first opening; it only concerns the template's materials.
- **Per-user settings stay untouched**: the editor theme and the External Script Editor preference apply to every
  project. Start each session with *Window > Layouts > Default* inside the screenshot project. The owner's Console
  hides errors and shows timestamps (per-user setting `kMonoEditorConsoleFlagsV2`, value 7554): for a picture that
  needs an error, switch the red error filter on in the Console's toolbar, capture, and switch it off again. Clicks on
  the filter were unreliable during Play mode: stop Play mode, click inside the Console, then click the filter.
- **Capture**: `powershell -NoProfile -ExecutionPolicy Bypass -File tools/capture-window.ps1 -Title "UnityAtlasShots" -Render [-Popup] [-Crop "x,y,w,h"] -Out assets/images/unity/<file>.png`.
  Without `-Render` the script copies the screen, so during computer use it also picks up the Claude app window and the
  coloured glow at the screen edges; that suits the Hub, whose window sits clear of both. `-Render` draws the editor
  with `PrintWindow` and the `PW_RENDERFULLCONTENT` flag, which ignores windows on top and needs no focus change.
  `-Popup` adds the Unity process's other visible windows at their place: menus, drop-downs and floating windows such
  as the Animation window and the UI Builder. While a menu is open, Windows can report the menu as the editor's main
  window, which has no title; the script then looks through every visible window for the title. The screen is
  1920 x 1080 at 100%; full-window captures are scaled to 1600 pixels wide unless `-MaxWidth` says otherwise.
- **Running the builders without clicks** (from batch 15): `Assets/Editor/ShotCommands.cs` runs the menu item named in
  `shot-command.txt` at the project root and answers in `shot-command.done` (`ok <item>` or `missing <item>`), so a
  session can run *Tools > Atlas Shots* items, *Window > Layouts > Default*, *Assets > Refresh* (which recompiles
  edited scripts) and *Window > General > Scene* without computer use. *Edit > Deselect All* does nothing that way,
  because no window has the focus: use *Select nothing*. *Window from shot-window.txt* moves a floating editor window
  (`UI Builder|60 100 1300 800`) or closes it (`UI Builder|close`). Work queued with `EditorApplication.delayCall`
  (*16d* opens the UI Builder that way) runs only once the editor is in front. Three pictures needed computer use: a
  component's menu, a selected Animation Event and a selected element in the UI Builder (see their rows). Its
  `open_application` brought the editor forward but also started a second Unity.exe, which opened Unity Hub and quit.
- **The combat lessons** declare IDamageable and Health, which older lessons in the project declare too, so
  `Assets/Combat` is an assembly of its own (`Lessons.Combat.asmdef`, Auto Referenced off). ShotSetup reaches its types
  by name (`System.Type.GetType("MeleeAttack, Lessons.Combat")`) and sets their fields with `SerializedObject`. *16e*
  adds an **Enemy** layer at index 8.
- **The UI Builder** keeps each document's canvas size in `Library/UIBuilder/DocumentSettings/<guid>.json` and the open
  documents in `Library/UIBuilder/UIBuilderDocument.json`. Its default canvas, 350 x 450, is narrower than the lesson's
  menu, and its checkerboard covers only 512 x 512, so *16d* closes the window, deletes the second file, writes the
  first with a 512 x 512 canvas and opens Menu.uxml again. An empty spacer cannot be clicked on the canvas: the main
  screen centres its children (`align-items: center`), which leaves the spacer 0 px wide. Select it in the UI
  Builder's Hierarchy.
- **Privacy**: crop away the account button and initials, the user name in any path (the Hub's Location field shows
  `C:\Users\...`), the Hub's project list of the owner's own projects, and any other window. Read every file before
  use. The Hub's title bar holds the account avatar above a rotating banner, so crop below both. The Hub's New project
  page also shows the Unity organization (the owner's name) next to Location, so crop it to the template column. In
  the editor, the account button shows the owner's initial once licensing has connected; in the full-editor picture it
  is painted over with the toolbar colour, because cropping it would cut off the Hierarchy.
- **Scripts for the shots** go in `Assets/Scripts` of the screenshot project: Jumper, Mover, Spinner, ConsoleDemo,
  PlayerStats and Enemy, copied from the lessons, and from batch 3 on every C# script of the lessons, so that they are
  compiled too. `Assets/Editor/ShotSetup.cs` adds *Tools > Atlas Shots*, one menu item per scene (the first scene,
  Player stats, Enemy, Bullet, then the scenes and assets of each batch: Shots3, Shots4, Shots5, Shots6Tilemap,
  Shots6Prefabs, Scenes/Game, Shots7, Assets/Data, Shots8Guard, Shots8Physics2D, Shots8Hinge, Shots9Audio,
  Shots9Camera, Shots9Hud and Shots10Animator, with Assets/Animation, Shots11NavMesh, Shots11Material, Shots12Torch,
  Shots12BakedRoom, Shots12Sparks and Shots12Volume, with Assets/Materials and Assets/Settings/Shots12Lighting.lighting
  and Shots12Profile.asset, Shots13Console and Shots13Profile, with Assets/Prefabs/Bullet.prefab, and *15b* to *15f*,
  which open settings pages and windows; then batch 15's *16a* to *16j*: Assets/Data/Potion.asset, Shots15Cave,
  Shots15Greybox, Assets/UI/Menu.uxml and Menu.uss, Shots15Melee with Assets/Animation/Hero_Swing.anim and
  HeroSwing.controller, Assets/Data/Dialogue (Gate, Pass, Refuse) and Shots15Dialogue; then batch 16's *17a* to *17g*:
  Shots16SplitScreen with Assets/Prefabs/Split Player.prefab, and Shots16Touch with Assets/Art/Touch (Disc and Ring,
  drawn by the builder) and the lesson's SafeArea.cs; then batch 17's *18a* to *18i*, in
  `Assets/Editor/Batch17/ShotSetup17.cs`, an assembly of its own so that a mistake there cannot stop ShotCommands,
  with the lessons' scripts in `Assets/Scripts/Batch17` (assembly Lessons.Batch17): Shots17Gym, Bootstrap,
  Assets/Data/Quests, Shots17Hex with Assets/Art/Hex, Shots17Cutscene with Assets/Timeline and the Walk and Wave clips,
  and Assets/Art/Icon; then batch 16's second part, *20a* to *20ae*, in `Assets/Editor/Batch16c/ShotSetup16c.cs`
  (assembly Shots.Batch16c.Editor, which references Netcode, Unity Transport, Cinemachine and the Multiplayer Center),
  with the lessons' scripts in `Assets/Scripts/Batch16c` (assembly Lessons.Batch16c, which needs Unity.Netcode.Runtime,
  Unity.Networking.Transport and Unity.InputSystem): Shots16Character with Assets/Art/UnityCharacter (DefaultMale, its
  Idle, Walk, Jog and Sprint clips, Hero3D.controller and UpperBody.mask), Shots16Online with
  Assets/Prefabs/Net Player.prefab, Shots16Cinemachine, Shots16TargetGroup and Shots17Blockout; the menu sorts by text,
  so *10a* to *18i* sit right after *1 First scene*, and *20a* to *20ae* after *2 Player stats*), and **F7**, which frames the Scene
  view from `shot-view.txt` in the project folder: pivot x, y and z, pitch, yaw and size.
- **Packages added for batch 6**: 2D Sprite and 2D Tilemap Editor (`com.unity.2d.sprite`, `com.unity.2d.tilemap`), added to
  `Packages/manifest.json` from the editor's built-in copies, so nothing was downloaded. The 3D template already holds
  AI Navigation, which the navmesh lesson needs. For batch 9, *11c* imported TMP Essential Resources into
  `Assets/TextMesh Pro` from the uGUI package already installed (the same import as the TMP Importer's button; no
  download). The editor bundles Cinemachine 2.10.7, but for Unity 6.4 the Package Manager recommends 3.1.8, which
  batch 16 installed with the owner's OK. The bundled 2.10.7's Cinemachine Example Scenes sample holds the
  UnityCharacter (DefaultMale with Idle, Walk, Jog and Sprint clips) that batch 16 copied for the 3D character, so
  that needed no download.
- **A builder that does not compile** makes Unity open with an *Enter Safe Mode?* dialog: fix the script, then choose
  *Ignore*. Builders that create assets delete their old ones first, so that they can run again.
- **Foldouts inside a component** (a Hinge Joint's Spring and Limits) ignored clicks during computer use; the builder
  opens them with `SerializedProperty.isExpanded`. A 2D builder leaves the Scene view in 2D mode, so a 3D builder
  switches it off (`SceneView.lastActiveSceneView.in2DMode = false`).
- **Per-user prompts and preferences**: creating the first Shader Graph asks *Should Shader Graph assets open upon
  creation?* and stores the answer as a per-user preference, so it is the owner's to answer (it now holds No; open
  a graph by double-clicking it). Unity also remembers window positions (Lighting window, node search) and a few gizmo
  colours by itself. Section foldouts of URP Inspectors are per-user preferences: open what a picture needs, then fold
  it again and check the registry value. If Windows' Quick settings panel holds the focus, clicks in Unity fail; ask
  the owner to click inside the Unity window.
- **Batches 13 and 14**: in Unity 6.4 a script that uses a serialized field left empty in the Inspector throws a
  NullReferenceException (checked with ShotHealthBar, and with `.transform` on such a field), not the
  UnassignedReferenceException of older versions and older tutorials. The floating Profiler window has an empty title,
  so `-Title` cannot find it: list the visible top-level windows of Unity.exe (class `UnityContainerWndClass`), resize
  the one without a title with `MoveWindow`, and render it by its handle. Opening the Profiler for the first time
  writes about twenty per-user preferences by itself (module views, chart toggles, window position); set the CPU
  module back to Timeline before closing it, so that its view preference keeps its default. The Test Runner saves
  TestResults.xml under `AppData\LocalLow\DefaultCompany\UnityAtlasShots` and prints that path in the Console, so keep
  the Console out of those pictures. The batch builds of `Assets/Editor/BuildSizes.cs` ended with the Web, so the
  project's active platform is Web; switching back to Windows in Build Profiles reimports assets.
- **Batch 16**, taken without computer use: *Repaint all views* rebuilds the Inspector
  (`ActiveEditorTracker.sharedTracker.ForceRebuild`) and redraws every window; without it, a capture right after a
  builder can show an empty Inspector. In captures taken while Unity was in the background, the Game view drew no UI
  in Edit mode (neither *17b*'s canvas nor *11d*'s, which drew in an earlier session), although the canvas was laid
  out and the 3D scene redrew; in Play mode it draws, so *Enter Play mode* comes before such a capture and *16j* stops
  it. *Window > General > Device Simulator* opens a small floating window. *17c* instead swaps the docked Game view for
  the Simulator, as the Game view's drop-down does (`PlayModeView.SwapMainWindow`, called by reflection); *17d* picks
  the device named in `shot-device.txt` and sets Rotate, Safe Area and Fit to Screen through the window's internal
  fields; *17g* swaps back. Unity 6.4 comes with generic devices only (Foldable Device, Punch Hole Center, Left and
  Right, Tablet Large and Small, Wide Pill Cutout, iOS Classic, and iOS Notch Device with its Large and Small
  versions); the Simulator's install button for more devices would be a download. *Dump the simulator's devices*
  lists them, and *Dump the Device Simulator* writes the window's internal types and members to `shot-dump.txt`.
- **Batch 17**, taken without computer use. Grid snapping works only with the handle orientation set to Global, and
  `Tools.pivotRotation` saves that as a per-user preference (EditorPrefs). The toolbar's drop-down did not follow a
  value set for the session alone, so *18a* leaves the orientation at Local and the gym picture is cropped below the
  Scene view's toolbar, like the greybox. *18a* also turns gizmos off (the labels' TextMeshPro icons) and sets the
  Scene view's field of view to 30 degrees; both live in the window layout, and *Window > Layouts > Default* puts them
  back. *18b* sets the managers' orders to the lesson's rounds and takes LifecycleLogger out of the list (*5* gives
  it -100 again). *18c* enters Play mode in the Bootstrap scene and *18d* selects Bootstrap under DontDestroyOnLoad;
  *16j* stops Play mode. *18g* opens the Timeline window docked beside the Scene view, and *18h* shows 0 to 8.6 s
  through the window's internal `state` (by reflection) and moves the playhead to 4.5 s. The ruler counts frames: the
  time format is a per-user Timeline preference (`TimelinePreferences`, kept in the preferences folder), so it stays
  as it is. *18i* changes Company Name and Product Name, and with them the folder where the screenshot project's
  saves and log go. The Web build profile is not pictured again: the builds lesson already shows it.
- **Batch 16, part two**, taken without computer use, after the owner's OK to install Netcode for GameObjects 2.12.0
  (the version the 6.4 editor's manifest lists), Multiplayer Play Mode 2.0.2, Cinemachine 3.1.8 and ProBuilder 6.0.9.
  *20v* asks the Package Manager which version it recommends for this editor: Cinemachine 3.1.8, ProBuilder 6.0.9 and
  Multiplayer Play Mode 2.0.2, but Netcode for GameObjects 2.13.3, whose changelog (2.13.0 to 2.14.0) renames no
  Inspector label or API that the pictures and the lesson show. The builder moves DefaultMale's material from the
  Standard shader to URP Lit.
  - While Unity is in the background it runs no player loop and repaints few windows. *20w* reloads the Hierarchy and
    the Animator window after a scene builder. *20z* updates every Target Group (`DoUpdate`) and every Cinemachine
    Brain (`ManualUpdate`, after `PreviousStateIsValid = false` on each camera, so that damping does not leave a shot
    half way), then runs one player loop, so that the Game view shows the live shot and Cinemachine's guides.
  - The Avatar Mask's Humanoid foldout is a SavedBool, whose setter writes EditorPrefs: *20x* sets the value it has
    already loaded, by reflection, so no preference is written (checked in the registry). Run nothing that rebuilds the
    Inspector afterwards, *Repaint all views* included: a rebuilt Inspector reads the preference and shows it closed.
  - The blend tree: *20c* sets the tree's `m_MinThreshold` and `m_MaxThreshold` so that the graph's axis reads 0 to
    6.66, and *20d* sets the node's Speed slider with the internal `SetInputBlendValue` and opens the tree in the
    Animator window with `ResetBreadCrumbs`, then `AddBreadCrumb` (without the reset, the breadcrumb doubles).
  - Netcode for GameObjects 2.12 has no GameObject menu item: a NetworkManager is an empty GameObject with *Add
    Component > Netcode > Network Manager*, and its Inspector then offers the transports. Its player field is
    **Default Player Prefab**; the package documentation's *Create Player Prefab* is not in the Inspector. Unity
    Transport's **Allow Remote Connections?** decides whether a host listens on 127.0.0.1 or 0.0.0.0. The NetworkManager
    shows a notice about the Multiplayer Tools package: leave its Dismiss button alone. *20n* to *20q* fold and unfold
    the NetworkManager's and the player prefab's components.
  - Multiplayer Play Mode: never tick a virtual player, which starts more editor processes. *20i* opens the window,
    *20r* moves and enlarges it, and *20u* closes the floating windows (Multiplayer Play Mode, Multiplayer Center,
    Package Manager). The Multiplayer Center (*20h*, then *20s*) keeps its answers in `Assets/UserChoices.choices`, a
    project file; for the Arcade preset and 4 players it recommends Netcode for GameObjects with Distributed Authority,
    as the package's own tests expect for 2 to 8 players in a slow game where cheating does not matter. Install Packages stays unpressed.
  - Unity 6.4 deprecates `FindObjectsByType` with a `FindObjectsSortMode` (warning CS0618); use
    `FindObjectsByType<T>()`. No lesson uses the old overload.
  - An earlier 2D shot had left the Scene view in 2D mode with a perspective camera. In 2D mode `LookAt` cannot turn
    the view, and `SceneView.lastActiveSceneView` stays unset until a Scene view has had the focus, so the framing
    helper goes through `SceneView.sceneViews`. *20ac* turns 2D mode off and frames the blockout; *20ae* turns 2D mode
    back on and the camera back to perspective, as it was.
  - ProBuilder shapes are made with the *GameObject > ProBuilder* menu items, then sized through the shape component's
    `size` and its internal `UpdateShape`, by reflection, so the builder's assembly needs no ProBuilder reference.
- **Batch 18**, taken without computer use, after the owner's OK to install Memory Profiler 1.1.12 and Addressables
  2.9.1 with the Scriptable Build Pipeline 2.6.1 (Editor Coroutines 1.1.0 and Profiling Core 1.0.3 came with them).
  All five ship with the editor as package files, so nothing was downloaded. The builders are in
  `Assets/Editor/Batch18`; those that use Addressables are in an assembly of their own,
  `Shots.Batch18.Addressables.Editor`, and the lesson's AreaLoader and DungeonDoor compile in
  `Lessons.Batch18.Addressables`.
  - Profiler pictures need recorded frames, and Unity in the background runs no player loop. The builders that enter
    Play mode set Run In Background (`PlayerSettings.runInBackground`, a project setting), so the game keeps running
    behind other windows. The Profiler is docked beside the Project window: a floating one has no title to capture it
    by, and one beside the Game view hides it. *21c* to *21e* pick the recorded frame where Crowd.Update took longest,
    *21f* a steady frame in which the most worker threads ran SwimJob, and they switch the CPU module's view by
    reflection; *21g* puts the Timeline back. The Highlights module was already on in the owner's Profiler
    preferences, so no module was added.
  - The Stats window's Draw Breakdowns foldout is saved as a per-user preference, `GameView.DrawsFoldout.IsExpanded`,
    whenever it changes (*21u*); the Frame Debugger's Details foldouts are fields of its view (*21k*). A material's
    foldouts are a per-user preference too (`CoreRP:Material:UI_State:<shader name>`).
  - The Occlusion window's tabs follow the Scene view's Occlusion Culling overlay: in Visualize mode the window stays
    on Visualization. *21qb* sets `StaticOcclusionCullingVisualization.showPreVisualization`, the overlay's Edit mode,
    and the Bake tab then shows, with the view volumes in the Scene view. In this URP project the Visualization mode
    hid nothing in the Scene view, so step 4 of the lesson is not pictured.
  - The Burst Inspector (*21bi* to *21bk*) is driven by reflection: `BurstInspectorGUI` keeps its list in `_treeView`,
    a `TreeView<int>` whose `state.scrollPos` is set the same way, and its text in `_textArea`, whose `SearchText`
    finds a line of the job that `_scrollPos` then puts near the top. The disassembly's `.cv_file` line holds a path
    with the user name: keep it out of the crop.
  - The Memory Profiler (*21mb*, *21mc*) captures through the window's internal services, which skips the dialog about
    the size of the heap. Each snapshot of the editor is about 1.3 GB, in `MemoryCaptures/` at the project root:
    delete them afterwards. *21md* opens the snapshots named in `shot-memory.txt` (`one` or `compare`, then a tab),
    and *21mg* ticks Flatten Hierarchy and, run again once the table is built, selects its first row (`select` on the
    fourth line).
  - The Addressables Groups window's columns follow its width, so *21ne* sizes the window on its first run and sets
    the column widths on its second. The forest props, the Dragon and the Dungeon scene stay in the project with its
    Addressables settings.
  - `SaveOpenScenes` with an untitled scene open shows a Save Scene file dialog, which stops the builder until it is
    answered: cancel it, or open a saved scene first. Without computer use, a script can send the dialog's Cancel
    button a BM_CLICK message.
  - Per-user preferences: export `HKCU\Software\Unity Technologies\Unity Editor 5.x` before the session; after closing
    Unity, export it again, delete the new values and put the changed ones back with a `.reg` file, then compare once
    more. This session added the positions of the floating windows (Frame Debugger, Burst Inspector, Memory Profiler,
    Addressables Groups), the Groups window's columns, the Memory Profiler's split sizes and two Game view keys
    (`OpenGameViewOnEnteringPlayMode`, `GameView.DrawsFoldout.IsExpanded`), and changed the Profiler's split size; all
    were reverted, and the last comparison is empty. The model importer's tab (`ModelImporterEditorActiveEditorIndex`,
    Rig) was put back by *21wb*.
  - Kept in the project for the lessons: Forward+ on PC_Renderer, BatchRendererGroup Variants at Keep All, the GPU
    Resident Drawer at Instanced Drawing with GPU Occlusion Culling, the Sprite Packer in mode V2, Run In Background,
    and the `Shots18*` scenes.
- **Known noise**: Windows Smart App Control blocks the DLLs that Burst compiles (error code 4551), so the log shows
  *Unexpected error in Burst compilation* and the status bar keeps a Burst progress bar. Crop above the status bar.
  It is a Windows security setting, so it stays as it is.

## Still to take: batch 18

The batch 18 pictures were taken on 15 and 16 December 2026 and are in the list below. Left:

- jobs-burst: the **Jobs > Burst** menu, open. A menu opens only with a click, so it waits for computer use; meanwhile
  the lesson's table describes the menu, and the Burst Inspector picture shows where Open Inspector... leads.
- Optional: the Profile Analyzer, for two captures compared side by side in profiling-performance. Not installed: it
  needs the owner's OK.
- Skipped: a material with Enable GPU Instancing. The rendering lesson leaves GameObjects to the SRP Batcher and the
  GPU Resident Drawer, so it never asks for the tick, and a material's foldouts are a per-user preference.
- Not pictured: profiling on a phone, which needs the Android module (still waiting for the owner) or an iPhone.

## The list

| Lesson | File (`assets/images/unity/`) | What it shows | After the section | Taken |
| --- | --- | --- | --- | --- |
| install-unity | `install-unity-installs.png` | Hub, Installs page listing 6000.4.11f1, with Install Editor at the top right | Installing the editor and modules | 2026-11-24 |
| install-unity | `install-unity-modules.png` | Hub, Add modules window for 6000.4.11f1 (top of the list: Visual Studio, Android, iOS); closed without installing | Installing the editor and modules | 2026-11-24 |
| install-unity | `install-unity-new-project.png` | Hub, New project page with Universal 3D (the 3D URP template) selected; cropped to the template column | Creating a project | 2026-11-24 |
| editor-tour | `editor-tour-default-layout.png` | The whole editor in the Default layout, SampleScene open, a cube selected; account button painted over | The default layout | 2026-11-24 |
| editor-tour | `editor-tour-inspector-cube.png` | Inspector of a selected cube: Transform, Mesh Filter, Mesh Renderer, Box Collider | One object, four windows | 2026-11-24 |
| editor-tour | `editor-tour-move-tool.png` | Scene view with the Move tool handles on the cube and the Orientation overlay | The transform tools | 2026-11-24 |
| editor-tour | `editor-tour-console.png` | Console with the three ConsoleDemo messages (a log, a warning, an error) | Messages in the Console | 2026-11-24 |
| first-scene | `first-scene-scene-view.png` | Scene view of the finished scene: floor, walls, the yellow pickup | Adding and placing objects | 2026-11-24 |
| first-scene | `first-scene-spinner.png` | Inspector of Pickup with the Spinner component and its three fields | Your first script | 2026-11-24 |
| first-scene | `first-scene-play-mode.png` | Game view in Play mode with the pickup mid-bob | Two kinds of time | 2026-11-24 |
| cs-variables | `cs-variables-fields.png` | Inspector of PlayerStats: int, float, bool and string fields | Types in a Unity script | 2026-11-24 |
| cs-control-flow | `cs-control-flow-enum.png` | Inspector of Enemy with the State drop-down open (Idle, Patrol, Chase) | An enemy that switches on its state | 2026-11-24 |
| collisions | `collisions-continuous.png` | Rigidbody in the Inspector with Collision Detection set to Continuous Dynamic, and the sphere collider gizmo | Collisions in Unity | 2026-11-24 |
| monobehaviour-lifecycle | `monobehaviour-lifecycle-console.png` | Console after playing and stopping with LifecycleLogger: every event function with its frame number | A script that logs its lifecycle | 2026-11-24 |
| monobehaviour-lifecycle | `monobehaviour-lifecycle-execution-order.png` | Project Settings, Script Execution Order, with LifecycleLogger at -100 | Enabling, disabling and the order between scripts | 2026-11-24 |
| gameobjects-components | `gameobjects-components-add-component.png` | Add Component search with rigid typed: Rigidbody, Rigidbody 2D, New script | Reaching other components | 2026-11-24 |
| gameobjects-components | `gameobjects-components-tags.png` | The Tag drop-down of a GameObject, with Add Tag | Tags and finding objects | 2026-11-24 |
| inspector-serialization | `inspector-serialization-attributes.png` | PlayerMover in the Inspector: Header titles, Range sliders, Ground Check | Attributes that shape the Inspector | 2026-11-24 |
| inspector-serialization | `inspector-serialization-component-menu.png` | The component menu with Copy Component and Paste Component Values | Play mode changes are undone | 2026-11-24 |
| cs-events | `cs-events-unityevent.png` | Player Health in the Inspector with an On Died UnityEvent calling GameObject.SetActive on GameOverScreen | UnityEvent: listeners chosen in the Inspector | 2026-11-24 |
| transforms-hierarchy | `transforms-hierarchy-tank.png` | The lesson's chain built by *7 Batch 5 scene*: Tank, Turret, Barrel and Muzzle in the Hierarchy, the Muzzle's local Position in the Inspector, its world position (2.50, 1.73, 0.00) in the Console; front view, cropped below the toolbar | Step through the chain | 2026-11-24 |
| assets-import | `assets-import-texture-settings.png` | The Inspector with crate.png's import settings and the preview line 512x512 RGB Compressed DXT1/BC1, 170.7 KB (*8a*; preview divider dragged up) | Import settings | 2026-11-24 |
| assets-import | `assets-import-package-manager.png` | Package Manager (Window > Package Management > Package Manager), All Packages, Input System selected | Packages and the Package Manager | 2026-11-24 |
| sprites-tilemaps | `sprites-tilemaps-import.png` | hero.png in the Inspector: Sprite, Single, 16 PPU, Point, Compression None, all set by the lesson's PixelArtImporter (*8b*) | Sizes in units and on screen | 2026-11-24 |
| sprites-tilemaps | `sprites-tilemaps-sorting-layers.png` | Project Settings > Tags and Layers, Sorting Layers Default, Background, Ground, Characters and Effects (added by *8b*) | Which sprite is drawn in front | 2026-11-24 |
| sprites-tilemaps | `sprites-tilemaps-tile-palette.png` | The Tile Palette window: Level Palette with a grass and a wall tile, Walls active, paint brush on (*8c*) | Tilemaps and the Tile Palette | 2026-11-24 |
| sprites-tilemaps | `sprites-tilemaps-level.png` | The editor with the tilemap level (Grid > Ground, Walls; Hero) and the Walls tilemap in the Inspector (*8c*, run twice: the first run creates the tile assets but leaves the scene tilemaps empty) | Tilemaps and the Tile Palette | 2026-11-24 |
| prefabs | `prefabs-overrides.png` | Four Enemy instances, Enemy B selected with Speed 6 overridden and the Overrides drop-down open (*8d*, then F7 with `1.6 0.9 0 14 -24 5.2`; captured with -Popup) | Which value wins | 2026-11-24 |
| prefabs | `prefabs-prefab-mode.png` | Enemy in Prefab Mode: back arrow, breadcrumb, Auto Save, Speed 5 (*8e*; wait until the capsule turns from cyan to red) | Prefab Mode and variants | 2026-11-24 |
| scenes | `scenes-scene-list.png` | Build Profiles at Scene List: MainMenu, Level1 and Level2 at indexes 0 to 2 (*8f*) | Scenes and the build | 2026-11-24 |
| input-system | `input-system-actions.png` | The Input Actions Editor for InputSystem_Actions (*9a*), Move expanded, the WASD composite selected (2D Vector, Digital Normalized); window resized to 1000 x 640 | Editing actions and bindings | 2026-11-24 |
| scriptable-objects | `scriptable-objects-create-menu.png` | Assets > Create > Game > Enemy Stats, the entry from CreateAssetMenu; captured with -Popup, the open menu covers the account button | A data asset and a component that uses it | 2026-11-24 |
| scriptable-objects | `scriptable-objects-grunt.png` | The Grunt EnemyStats asset in the Inspector (*9b*) | A data asset and a component that uses it | 2026-11-24 |
| rigidbody | `rigidbody-inspector.png` | HoverCraft with its Rigidbody (Mass 2, Linear Damping 0.5, Interpolate) and the HoverCraft script (*9c*) | Handing a body to the physics engine | 2026-11-24 |
| colliders-triggers | `colliders-physics-material.png` | The Bouncy Physics Material: Bounciness 0.6, Bounce Combine Maximum (*9d*) | Friction and bounce | 2026-11-24 |
| colliders-triggers | `colliders-layer-matrix.png` | Project Settings > Physics > Settings, Shared tab, Layer Collision Matrix with Player against PlayerBullets unticked (*9e*) | Which layers meet | 2026-11-24 |
| raycasts | `raycasts-guard-gizmos.png` | The guard scene (*10a*): Guard selected, its yellow view cone and its red line of sight to the player behind the wall, the Guard script in the Inspector; cropped below the toolbar | A hitscan gun and a guard | 2026-11-24 |
| physics-2d | `physics-2d-tilemap-colliders.png` | The Walls tilemap of the tilemap level (*10b*): Tilemap Collider 2D with Composite Operation Merge, Rigidbody 2D Static, Composite Collider 2D; Tilemap and Tilemap Renderer folded; Inspector only | Colliders for a tilemap | 2026-11-24 |
| joints | `joints-hinge-door.png` | The Door (*10c*): Hinge Joint with Spring and Limits opened by the builder, Swing Door below; Inspector only | Hinges | 2026-11-24 |
| audio | `audio-source-3d.png` | The Radio's Audio Source (*11a*; Assets/Audio/Hum.wav is a generated hum): Spatial Blend 1, 3D Sound Settings opened by hand, Logarithmic, Min 1, Max 20, the curve graph; Inspector scrolled to the component | Three rolloff settings | 2026-11-24 |
| audio | `audio-mixer-expose.png` | The Music group of Assets/Audio/GameMixer.mixer (made by hand: Create > Audio > Audio Mixer, + under Groups) with Volume's context menu open (captured with -Popup) | Mixers and groups | 2026-11-24 |
| audio | `audio-mixer-groups.png` | The Audio Mixer window: Master, Music, Effects, and the Exposed Parameters list with MusicVolume (captured with -Popup) | Mixers and groups | 2026-11-24 |
| cameras-cinemachine | `cameras-platformer-camera.png` | Game view of the tilemap level through the orthographic Main Camera, and its Inspector with the PlatformerCamera script (*11b*) | A platformer camera | 2026-11-24 |
| ui-basics | `ui-basics-anchor-presets.png` | The Score label's Rect Transform with the Anchor Presets popup open (*11d*, after *11c* imports TMP Essentials; captured with -Popup) | Anchors and the Rect Transform | 2026-11-24 |
| ui-basics | `ui-basics-canvas-scaler.png` | The Canvas Inspector: Screen Space - Overlay, Canvas Scaler at 1920 x 1080 with Match 1 (*11d*) | The Canvas Scaler on four screens | 2026-11-24 |
| ui-basics | `ui-basics-hud.png` | Hierarchy and Game view of the HUD: health bar, Pause button, Score: 1250 (*11d*) | A HUD with a pause menu | 2026-11-24 |
| animation-animator | `animation-animator-clip.png` | The floating Animation window (*12c*, resized with place-window.ps1 to 1060 x 420, then A to frame all keys and the Sprite row opened): Hero_Run with five sprite keys | Sprite-sheet animation | 2026-11-25 |
| animation-animator | `animation-animator-graph.png` | The Animator window (*12a*; Assets/Art/hero_sheet.png is a generated 7-frame sheet, sliced by the builder): Parameters tab, Entry, Idle, Run, Any State, Hurt, Exit | A controller for a hero | 2026-11-25 |
| animation-animator | `animation-animator-transition.png` | The Idle to Run transition in the Inspector (*12b*): Has Exit Time off, Speed Greater 0.1 | A controller for a hero | 2026-11-25 |
| navmesh | `navmesh-baked.png` | The level built by *13a*: Floor, Wall A, Wall B and Crate under Level, whose NavMesh Surface the builder bakes in memory; Scene view and Inspector, cropped below the toolbar | A map of walkable ground | 2026-11-25 |
| navmesh | `navmesh-agent.png` | The Guard (*13b*): Nav Mesh Agent with its default settings and the Nav Patrol script with three waypoints; Inspector only | Finding and following a path | 2026-11-25 |
| urp-basics | `urp-basics-asset.png` | PC_RPAsset (*13c*) with Quality opened by hand below Rendering, then folded again so that the per-user foldout value `URP:UniversalRenderPipelineAsset:Expandable:UI_State` is back at 2; Inspector only | The URP Asset and the Renderer | 2026-11-25 |
| urp-basics | `urp-basics-renderer.png` | PC_Renderer (*13d*): Forward+, Screen Space Ambient Occlusion as the only Renderer Feature; Inspector only | The URP Asset and the Renderer | 2026-11-25 |
| materials-shaders | `materials-shaders-lit.png` | Assets/Materials/Brass.mat (*13e*): URP Lit, Metallic 1, Smoothness 0.75, with the preview sphere; Inspector only | The Lit shader | 2026-11-25 |
| lights-shadows | `lights-shadows-cascades.png` | PC_RPAsset with only Shadows open (Rendering and Quality folded by hand, then restored to the value 2): Max Distance 50, four cascades, the biases; Inspector only | Cascades and bias | 2026-11-25 |
| materials-shaders | `materials-shaders-graph.png` | Assets/Materials/HitFlash.shadergraph made by hand (Project window: Create > Shader Graph > URP > Lit Shader Graph): Base Color and Flash on the Blackboard, a Lerp into Base Color, Flash set to a 0 to 1 slider; Shader Graph tab maximised, Graph Inspector widened, Main Preview left small (it rendered nothing while maximised) | Shader Graph | 2026-11-28 |
| lights-shadows | `lights-shadows-light.png` | The Torch of *14a*: Light with General, Emission and Shadows opened by hand, then folded again so that `URP:Light:Expandable:UI_State` is back at 0; Inspector only | Four kinds of light | 2026-11-28 |
| lights-shadows | `lights-shadows-torch.png` | The yard of *14a* with the Torch selected, its range sphere drawn; Scene view only. The status bar said URP had halved the torch's shadow resolution to fit 6 shadow maps in the 2048 atlas | Range and falloff | 2026-11-28 |
| global-illumination | `global-illumination-baked-room.png` | The room of *14b* after its bake (Progressive GPU, one 512 x 512 lightmap, about 48 s the first time); Scene view only | Lightmaps for static objects | 2026-11-28 |
| global-illumination | `global-illumination-lighting-window.png` | The floating Lighting window opened by *14b*, moved over the Inspector and made taller; cropped above GPU Baking Device, which names the owner's graphics card | Lightmaps for static objects | 2026-11-28 |
| global-illumination | `global-illumination-reflection-probe.png` | The room's Reflection Probe (*14c*) with its cubemap preview; Inspector only | Reflection probes | 2026-11-28 |
| particles | `particles-main-module.png` | Hit Sparks (*14d*), main module at the top of the Inspector; Inspector above the Particle System Curves pane | A hit effect | 2026-11-28 |
| particles | `particles-emission-shape.png` | The same Inspector scrolled down, Emission and Shape opened by hand (module foldouts are not stored as preferences) | A hit effect | 2026-11-28 |
| particles | `particles-hit-sparks.png` | The Scene view with the burst frozen by typing 0.12 into the Particles overlay's Playback Time | A hit effect | 2026-11-28 |
| post-processing | `post-processing-volume.png` | Game view and Global Volume of *14e*: Tonemapping Neutral, Bloom Threshold 1, Intensity 0.8, Scatter 0.7. The lamp materials only emitted after Emission was switched off and on again in each material's Inspector | What reaches the bloom | 2026-11-28 |
| debugging | `debugging-console.png` | The Console of *15a* in Play mode: two logs, a warning and the NullReferenceException of ShotHealthBar's empty PlayerVitals field, selected, with its one-line trace; the error filter switched on for the capture and off again (back to 7554) | The Console and the stack trace | 2026-11-29 |
| version-control | `version-control-settings.png` | Project Settings at Version Control (*15b*): Mode Visible Meta Files; the floating window only | .meta files and GUIDs | 2026-11-29 |
| version-control | `version-control-serialization.png` | Project Settings at Editor (*15c*), cropped below Scene Handling: Asset Serialization Force Text, Reduce version control noise ticked | .meta files and GUIDs | 2026-11-29 |
| profiling-performance | `profiling-performance-gc-alloc.png` | The Profiler of *15d* after recording, made 1680 x 960 by window handle, the chart/details splitter dragged down: Hierarchy sorted by GC Alloc, opened to ShotGarbage.Update() (0.9 KB in 4 GC.Alloc calls) and BulletPool.Update() (0 B); cropped to the right of the Captures List | Garbage collection | 2026-11-29 |
| builds | `builds-build-profiles.png` | Build Profiles (*15e*), resized to 1060 x 740 and back: Web active (the last batch build was for the Web), shared Scene List, Platform Settings (Web) | From project to player | 2026-11-29 |
| unity-tests | `unity-tests-test-runner.png` | The Test Runner (*15f*), resized and back: EditMode after Run All, Alt-click on Tests.dll to open every level, six green tests | Edit Mode tests | 2026-11-29 |
| cameras-cinemachine | `cameras-cinemachine-camera.png` | The Follow Camera of *20k* (Shots16Cinemachine) after *20z*: Cinemachine Camera, Status Live, Tracking Target Hero, Position Composer with Camera Distance 14, Dead Zone 0.2 by 0.15, Damping 0.5, Lookahead 0.3. Inspector only, `-Crop "1468,82,452,930"` | Cinemachine 3 | 2026-12-09 |
| cameras-cinemachine | `cameras-cinemachine-game-view-guides.png` | The Game view through that camera with Cinemachine's guides (Game View Guides at Interactive): the tracked point, the dead zone and the soft zone. `-Crop "365,124,1100,506"` | Cinemachine 3 | 2026-12-09 |
| ui-toolkit-menus | `ui-toolkit-menus-ui-builder.png` | The UI Builder with the lesson's Menu.uxml open: #main opened in its Hierarchy, the main menu on the canvas, and the upper spacer selected, with Flex Grow 2 under Inlined Styles > Flex in its Inspector. *16d* opens it on a 512 x 512 canvas (the copy adds `display: flex` to the main screen, which the USS hides). Then, by computer use: the arrow of #main and the first VisualElement in the UI Builder's Hierarchy (a click on the canvas selects #main, because the spacer is 0 px wide), and the Flex foldout. Captured with -Popup, `-Crop "60,100,1300,826"`: the floating window below its title bar | Flexbox: how a column shares its space | 2026-12-04 |
| items-inventory | `items-inventory-item-asset.png` | The Potion ItemData asset of *16a* in the Inspector: Id potion, Display Name Potion, Icon (a 16 x 16 potion sprite that the builder draws into `Assets/Art/Pixel`), Max Stack 5 | What an item is, and how many you hold | 2026-12-04 |
| procedural-maps | `procedural-maps-generated-cave.png` | The cave of *16b* (the lesson's CaveGenerator on a Tilemap, seed 3, run by the builder) in the Scene view in 2D mode, in an empty scene without a skybox, and the component in the Inspector with its menu open, Generate last. By computer use, a click on the three dots at the right of the component's header (a right-click on the header opened nothing that time); captured with -Popup, `-Crop "500,136,1420,464"`, then Escape | A cave generator in Unity | 2026-12-04 |
| industry-practices | `industry-practices-greybox.png` | The greybox of *16c*: scaled cubes with no textures and a darker floor, a 2 m capsule for scale, camera and light moved out of the frame, nothing selected; the Scene view below its toolbar | Prototypes and greyboxes | 2026-12-04 |
| melee-combat | `melee-combat-animation-events.png` | The Animation window with the swing clip and its two Animation Events, HitboxOn at frame 6 and HitboxOff at frame 10, the first selected so that the Inspector shows its Function field. *16e* then *16f* open Hero_Swing in the floating Animation window; `Animation\|640 80 822 340` in shot-window.txt puts it beside the Inspector. By computer use, one click on the frame-6 marker, and the mouse left over it for the HitboxOn tooltip; captured with -Popup, `-Crop "640,80,1280,368"` | When the hit counts: an Animation Event or a timer | 2026-12-04 |
| melee-combat | `melee-combat-hitbox-gizmo.png` | The hero of *16e* selected: MeleeAttack's yellow wire box over the training dummy, and the component in the Inspector with Targets Enemy and Use Timer ticked. The builder hides the Move handles (`Tools.hidden`) and folds the Animator; cropped below the Scene toolbar | A sword swing in Unity | 2026-12-04 |
| dialogue-system | `dialogue-system-asset.png` | The Gate asset of *16g* in the Inspector, its foldouts opened with `SerializedProperty.isExpanded`: one line (Guard: Halt. Who goes there?) and two choices whose Next fields hold the Pass and Refuse assets | Lines in an asset | 2026-12-04 |
| dialogue-system | `dialogue-system-choices.png` | The Game view after *16i*: the line complete and the two choice buttons, A friend selected (the buttons' Selected Color is amber) | The dialogue box | 2026-12-04 |
| dialogue-system | `dialogue-system-game-view.png` | The Game view of *16h*, which enters Play mode: ShotDialogue (`Assets/Scripts`, screenshot project only) starts the Gate conversation and calls `Debug.Break` when 10 letters show, and again when the choices appear | Typing a line out | 2026-12-04 |
| local-multiplayer | `local-multiplayer-split-screen.png` | Two instances of the Split Player prefab (*17a*: a capsule with a CharacterController, a PlayerInput and a child camera without an Audio Listener) and a Player Input Manager, selected, with Limit Number of Players (4) and Enable Split-Screen ticked; the builder sets the cameras' Viewport Rects to the halves the manager gives two players. Edit mode, after *Repaint all views*; cropped below the toolbar and above the Project window | Split screen | 2026-12-04 |
| touch-mobile | `touch-mobile-on-screen-stick.png` | The runner's course of *17b*: a Canvas (Scale With Screen Size, 1920 x 1080, Match 1) with a Safe Area panel, the Stick knob with On-Screen Stick (Movement Range 120, `<Gamepad>/leftStick`) inside a ring, and Jump and Attack buttons with On-Screen Button. Stick selected, its Canvas Renderer and Image folded by the builder (*17e* unfolds them). Taken in Play mode, because the Game view drew no UI in Edit mode | On-screen sticks and buttons | 2026-12-04 |
| touch-mobile | `touch-mobile-device-simulator.png` | The same scene in the Simulator: *17c*, then *17d* with `iOS Notch Device (1170x2532)\|90` in shot-device.txt (landscape, Safe Area and Fit to Screen on), then Play mode, so that SafeArea.cs fits the HUD inside the yellow line. Cropped to the Simulator; *17g* swaps back to the Game view | A HUD inside the safe area | 2026-12-04 |
| level-design | `level-design-gym.png` | The gym of *18a* (`Shots17Gym`): 2 m cubes on the 1 m grid with gaps of 2, 4, 6 and 7 m and ledges of 1, 2 and 3 m, the ones out of the capstone hero's reach in red, TextMeshPro labels, a 2 m capsule on the first platform, and the platform after the 6 m gap selected with the Move tool. Gizmos off, the Scene view's field of view at 30 degrees, then `14.5 1.0 3.2 30 0 8.6` framing; the Scene view below its toolbar, `-Crop "366,131,1099,498"` | Blocking out a level | 2026-12-08 |
| code-architecture | `code-architecture-bootstrap-play-mode.png` | Play mode after *18c* (the Bootstrap scene with Bootstrap and its child Audio, which holds an Audio Source and the AudioService) and *18d*: MainMenu loaded, Bootstrap selected under DontDestroyOnLoad, its Audio Service field in the Inspector. `-Crop "0,40,1920,590" -MaxWidth 1600`; *16j* stops Play mode | A bootstrap that registers services | 2026-12-08 |
| code-architecture | `code-architecture-execution-order.png` | Script Execution Order after *18b*: InputReader and SaveSystem at -100, AudioManager -90, UIManager -80 and GameManager -70, the rounds the lesson's sample prints, among the entries of Unity's packages. The Project Settings window as it opens | Starting managers in rounds | 2026-12-08 |
| progression | `progression-quest-asset.png` | The quest Ore for the Forge of *18e* (Assets/Data/Quests) in the Inspector, its foldouts opened with `SerializedProperty.isExpanded`: two objectives, Requires holding Meet the Smith, Reward Coins 50. `-Crop "1466,82,454,520"` | A quest and a quest log | 2026-12-08 |
| turns-grids | `turns-grids-hex-grid.png` | The Grid and Tilemap of *18f*, made with the menu item *GameObject > 2D Object > Tilemap > Hexagonal Point Top* and painted with grass, mud and wall tiles that the builder draws (128 x 148 pixels, 148 to the unit), a red circle for a unit; the Grid selected, tool handles hidden, the Scene view in 2D mode. `-Crop "0,80,1920,550" -MaxWidth 1600` | Grids, and when to pick each | 2026-12-08 |
| timeline-cutscenes | `timeline-cutscenes-timeline-window.png` | The cutscene of *18g*: Hero with walk (0 to 5 s) and wave (4 to 8 s), Banner active from 6 to 8 s, Music from 1 s with a 2 s ease-in and loop, a Signal Emitter for OpenGate at 5.5 s on the Gate track, whose Signal Receiver calls Gate.Open; then *18h* shows 0 to 8.6 s and puts the playhead at 4.5 s. The Timeline window and the Inspector, `-Crop "366,80,1554,320"` | Tracks, clips and blends | 2026-12-08 |
| publishing | `publishing-player-settings.png` | Player settings after *18i*: Company Name Unity Atlas, Product Name Cave Runner, Version 1.0.0 and a Default Icon that the builder draws; the Web tab, the project's active platform. The Project Settings window as it opens | The release checklist | 2026-12-08 |
| character-animation-3d | `character-animation-3d-rig-tab.png` | The Rig tab of DefaultMale's import settings (*20a*): Humanoid, Create From This Model, the tick beside Configure | Humanoid, Generic or Legacy | 2026-12-09 |
| character-animation-3d | `character-animation-3d-blend-tree-graph.png` | The Animator window inside the Locomotion blend tree of Hero3D.controller (*20c*, *20d*, then *20w*): breadcrumb Base Layer > Locomotion, the Speed slider at 5, Idle_A, Walk, Jog and Sprint, the Layers tab with Upper Body marked M | Blend trees by speed | 2026-12-09 |
| character-animation-3d | `character-animation-3d-blend-tree-inspector.png` | The same tree in the Inspector: 1D by Speed, thresholds 0, 1.51, 3.64 and 6.66 from Compute Thresholds, the red line at 5 | Blend trees by speed | 2026-12-09 |
| character-animation-3d | `character-animation-3d-state-multiplier.png` | The Locomotion state (*20e*): Speed 1, Multiplier MotionSpeed with Parameter ticked | Speed from the real velocity | 2026-12-09 |
| character-animation-3d | `character-animation-3d-avatar-mask.png` | The Upper Body mask (*20b*, then *20x*): legs, root and foot IK red, body, head, arms and hand IK green | Layers and Avatar Masks | 2026-12-09 |
| online-multiplayer | `online-multiplayer-multiplayer-center.png` | The Multiplayer Center (*20h*, *20s*; `-Popup`): the Arcade, Platformer, Sandbox preset with 4 players, Netcode for GameObjects and Distributed Authority recommended; cropped below the window's title bar | Where the server runs | 2026-12-09 |
| online-multiplayer | `online-multiplayer-network-manager.png` | The NetworkManager of *20f* (Shots16Online): Tick Rate 30, Default Player Prefab Net Player, the Multiplayer Tools notice, the Start buttons greyed out in Edit mode | Netcode for GameObjects: the pieces | 2026-12-09 |
| online-multiplayer | `online-multiplayer-unity-transport.png` | Its Unity Transport, the components above it folded: 127.0.0.1, 7777, Allow Remote Connections? unticked | Buttons that start a game | 2026-12-09 |
| online-multiplayer | `online-multiplayer-network-transform.png` | The Net Player prefab (*20g*, *20p*): Network Transform with Authority Mode Server, Interpolate ticked, Legacy Lerp | A player the server moves | 2026-12-09 |
| online-multiplayer | `online-multiplayer-play-mode.png` | Multiplayer Play Mode (*20i*, *20r*; `-Popup`): the main editor active, Players 2 to 4 unticked; cropped below the window's title bar | Testing with several players on one computer | 2026-12-09 |
| local-multiplayer | `local-multiplayer-target-group.png` | *20l* (Shots16TargetGroup), *20aa* (the Group Camera's components folded but Group Framing) and *20z*: two capsules framed by the group camera, the group's size ring, Framing Size 0.8 and Dolly Then Zoom. `-Crop "0,82,1920,550" -MaxWidth 1600` | A camera that frames everyone | 2026-12-09 |
| level-design | `level-design-probuilder-blockout.png` | *20ab* (Shots17Blockout) and *20ac*: a ProBuilder Cube, Stair, Door and Arch and a 2 m capsule, the Stair selected with its Pro Builder Shape (Stairs, 2 x 2.5 x 4, 6 steps); ground scaled to the horizon, camera and light behind the viewer. `-Crop "0,82,1920,550" -MaxWidth 1600`, then *20ae* | A gym level on the grid | 2026-12-09 |
| profiling-performance | `profiling-performance-highlights.png` | *21a* (Shots18Profile: 3,600 crates and a Crowd of 1,500 points checked in pairs, Play mode), then *21c* and *21d*: the Highlights module at 60 FPS with red CPU marks, and the Timeline of the frame where Crowd.Update took longest, the main thread in Crowd.Update (35.06 ms) and the render thread in Gfx.WaitForGfxCommandsFromMainThread | Which one is late: CPU or GPU | 2026-12-15 |
| cpu-costs | `cpu-costs-profiler-hierarchy.png` | The same recording (*21e*): the Hierarchy sorted by Time ms, open down to Crowd.Update() [Invoke], 86.5% Total and Self, 35.06 ms | Where the CPU's time goes | 2026-12-15 |
| cpu-costs | `cpu-costs-animator-culling.png` | *21r* (Shots18Animator: DefaultMale as Enemy, with Hero3D), *21ra* (the Animator unfolded, a fold state kept in the project's Library) and *21rb* (Apply Root Motion off): Culling Mode Cull Update Transforms. `-Crop "1468,104,452,342"` | Physics and animation | 2026-12-16 |
| cpu-costs | `cpu-costs-split-canvas.png` | *21s* (Shots18Hud, Play mode) and *21t*: HUD with the Changing Canvas selected, its Canvas and Ticker in the Inspector, captured while the health bar was about three quarters full. `-Crop "0,82,1920,548"`, scaled to 1600 | UI canvases | 2026-12-16 |
| jobs-burst | `jobs-burst-worker-threads.png` | *21b* (Shots18Fish, Play mode) and *21f*: the Timeline zoomed in to the jobs, FishSchool:SwimJob (Burst) on Workers 0 to 10 | A school of fish moved by a job | 2026-12-15 |
| jobs-burst | `jobs-burst-inspector.png` | *21bi* and *21bj*: the floating Burst Inspector at FishSchool.SwimJob, its text scrolled to FishSchool.cs line 72; *21bk* closes it. `-Popup -Crop "40,104,1400,812"` | Burst | 2026-12-16 |
| rendering-performance | `rendering-performance-stats.png` | *21h* (Shots18Draws: 24 cubes in Lit, Simple Lit and Unlit, Play mode), *21i* and *21u*: the Game view's Statistics with Draw Breakdowns open | Counting draws: Stats and the Frame Debugger | 2026-12-15 |
| rendering-performance | `rendering-performance-frame-debugger.png` | *21j* and *21k*: the Frame Debugger at event 20, an SRP Batch whose Batch cause is a different shader; *21l* closes it and the Stats | Counting draws: Stats and the Frame Debugger | 2026-12-15 |
| rendering-performance | `rendering-performance-gpu-resident-drawer.png` | *21m*: PC_RP's Rendering section, GPU Resident Drawer at Instanced Drawing and GPU Occlusion Culling ticked (the builder also sets Keep All and Forward+) | Fewer and cheaper draw calls: when to pick each | 2026-12-15 |
| rendering-performance | `rendering-performance-sprite-atlas.png` | *21n*: the MenuIcons Sprite Atlas (V2) with eight generated icons, packed, its preview at 256x256 | Fewer and cheaper draw calls: when to pick each | 2026-12-15 |
| lod-culling | `lod-culling-occlusion-bake.png` | *21q* (Shots18Occlusion: 35 boxes behind a wall, baked), *21qa* (the Scene view in 3D) and *21qb*: the view volumes and the Occlusion window's Bake tab; *21qc* puts the Scene view back in 2D and closes the window. `-Crop "364,82,1556,548"` | Occlusion culling, baked or on the GPU | 2026-12-16 |
| lod-culling | `rendering-performance-gpu-resident-drawer.png` | The same picture as in rendering-performance, for GPU Occlusion Culling | Occlusion culling, baked or on the GPU | 2026-12-15 |
| lod-culling | `lod-culling-lod-group.png` | *21o* (Shots18Lod): a tree of primitives with two simpler levels and a card, its LOD Group in the Inspector | Levels of detail | 2026-12-15 |
| lod-culling | `lod-culling-mesh-lods.png` | *21p*: Rock.obj's import settings with Generate Mesh LODs ticked; the importer's tab is a per-user preference (Rig before), which *21wb* puts back | Levels of detail | 2026-12-15 |
| memory-loading | `memory-loading-memory-profiler-summary.png` | *21mb* (snapshot A, an empty scene), *21mc* (three textures and a sound kept on a static list, then snapshot B) and *21md* with `one` and `Summary`: snapshot B's Summary. `-Popup -Crop "40,104,1600,912"` | The Memory Profiler | 2026-12-16 |
| memory-loading | `memory-loading-memory-profiler-unity-objects.png` | Snapshot B at Unity Objects (*21md*, then *21mg* with `flatten`) | Finding what a level left behind | 2026-12-16 |
| memory-loading | `memory-loading-memory-profiler-compare.png` | *21md* with `compare`, then *21mg* with `flatten` and `select`, run twice: A against B, Forest Ground selected; *21mf* closes the window and frees the leftovers | Finding what a level left behind | 2026-12-16 |
| memory-loading | `memory-loading-addressable-inspector.png` | *21na* (the Addressables settings, a Forest group with the forest label, a Dragon and a Dungeon) and *21nb*: the Dragon prefab in the Inspector. `-Crop "1468,104,452,296"` | Addressables: marking, groups and labels | 2026-12-16 |
| memory-loading | `memory-loading-addressables-groups.png` | *21nc*, then *21ne* twice: the Groups window, 800 wide, every group open; *21nd* closes it. `-Popup -Crop "40,104,800,240"` | Addressables: marking, groups and labels | 2026-12-16 |

Each image section needs an `alt` of 20 or more characters that says what the picture shows, and an `after` line that
says what to notice, for example: `{ type: 'image', title: 'The Inspector of a cube', src: 'assets/images/unity/editor-tour-inspector-cube.png', alt: 'The Inspector of a selected cube, listing its Transform, Mesh Filter, Mesh Renderer and Box Collider components', after: 'Every component is a separate panel that you can fold, reset or remove with its menu.' }`.
