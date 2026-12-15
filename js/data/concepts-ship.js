/* Shipping: debugging, version control, profiling, playtesting, builds, phones and touch screens, tests and the two capstones. Lessons for
 * Unity 6.4 (6000.4); see docs/COURSE_PLAN.md. */
(function (global) {
  const MLA = (global.MLA = global.MLA || {});

  MLA.content.add([
  // =====================================================================================
  {
    id: 'debugging',
    branch: 'ship',
    title: 'Debugging Unity Scripts',
    short: 'Debugging',
    level: 1,
    minutes: 35,
    prereqs: ['monobehaviour-lifecycle'],
    tags: ['debugging', 'Console', 'Debug.Log', 'Debug.LogWarning', 'Debug.LogError', 'Debug.Assert', 'stack trace', 'breakpoint', 'VS Code', 'Attach to Unity', 'code optimization', 'Debug.DrawRay', 'Gizmos', 'OnDrawGizmosSelected', 'NullReferenceException', 'MissingReferenceException', 'UnassignedReferenceException', 'compiler errors'],
    summary: 'Find out why your game misbehaves by making it show what it is doing. You will read error messages to find the line at fault, print and check values from your scripts, pause the game on a line you choose, and draw what your code sees.',
    why: `Every game has bugs, and most of the time spent on them goes into finding where they are, not into fixing them. A few habits turn a mysterious failure into a short search:

- reading the list of calls that led to an error;
- printing messages that say which object wrote them;
- writing down rules that complain the moment they break;
- pausing the game on a chosen line;
- drawing what the code thinks it sees.

They also prepare the next lessons: profiling and testing both start from seeing what the game is really doing.`,
    objectives: [
      'Read a Console message and its stack trace to find the line that caused it',
      'Log, assert and draw from scripts to see what the game is doing',
      'Pause a running game at a breakpoint in VS Code and inspect its variables',
      'Recognise the common Unity errors and their usual causes'
    ],
    sections: [
      { type: 'text', title: 'The Console and the stack trace', md: `The **Console** (**Window > General > Console**) lists every message: logs, warnings and errors. Its toolbar counts each kind and lets you show or hide it. Three more buttons in the toolbar:

- **Collapse** merges identical messages;
- **Clear on Play** empties the list when Play mode starts;
- **Error Pause** pauses the game at the first error.

Selecting a message shows its **stack trace** below: the chain of method calls that led to it, newest first. Each line of your own code ends with its file and line number. Double-clicking the message opens your code editor at that line:

\`\`\`text
NullReferenceException: Object reference not set to an instance of an object
PlayerVitals.Heal (System.Int32 amount) (at Assets/Scripts/PlayerVitals.cs:12)
Pickup.OnTriggerEnter (UnityEngine.Collider other) (at Assets/Scripts/Pickup.cs:9)
\`\`\`

Read it from the top. The exception (an error that stops the method it happens in) happened in \`Heal\`, at line 12 of PlayerVitals.cs. \`Pickup.OnTriggerEnter\` called it from line 9 of Pickup.cs.

Lines that point into Packages or the engine are usually not where the mistake is; the first line in your Assets folder usually is.` },
      { type: 'image', title: 'An error in the Console', src: 'assets/images/unity/debugging-console.png', alt: "The Console in Play mode with two messages, a warning and an error: Health bar ready, No sprite set for the low-health flash; using the default, Healed 25: 60 to 85, and a selected NullReferenceException whose stack trace below reads ShotHealthBar.Start () (at Assets/Scripts/ShotHealthBar.cs:14), with the path shown as a link.", after: `A small test scene in Play mode. A health bar script:

1. logs a message and a warning;
2. heals the player through PlayerVitals, from later in this lesson;
3. calls a method on a PlayerVitals field that was left empty in the Inspector.

The counters at the right of the toolbar show 2 messages, 1 warning and 1 error. The selected error's trace has a single line, line 14 of ShotHealthBar.cs, and clicking the blue path opens the script there.` },
      { type: 'text', title: 'Logging, asserting and drawing', md: `Scripts can report what they do:

- \`Debug.Log(message, context)\`, \`Debug.LogWarning\` and \`Debug.LogError\` write to the Console. Pass a **context** object, usually \`this\`, and the Editor highlights that object when you click the message. That matters when fifty enemies log the same text.
- \`Debug.Assert(condition, message, context)\` logs an error only when the condition is false. It is a rule written down, such as "health stays between 0 and the maximum", that complains the moment it breaks instead of three scenes later.
- \`Debug.DrawRay\` and \`Debug.DrawLine\` draw lines in the [Scene view](#/concept/editor-tour) for a frame, or longer with a duration: aims, velocities, raycasts.
- \`OnDrawGizmos\` and \`OnDrawGizmosSelected\` draw with the **Gizmos** class in the Scene view, even outside Play mode: a trigger's radius, a patrol route, a spawn area.

Logging every frame from many objects floods the Console and slows the Editor. Log changes and rare events, and remove the noisy logs when the bug is found.` },
      { type: 'code', title: 'A check that catches a bug early', md: `A health value with a bug: healing is never capped at the maximum. The check at the end of each frame is the one a \`Debug.Assert\` would make.`, code: `# A health component with a bug: healing is never capped at the maximum.
max_health, health = 100, 60
pickups = {12: [25], 30: [25, 25], 47: [10]}       # frame -> heals collected that frame
for frame in range(1, 60):
    for heal in pickups.get(frame, []):
        health += heal                              # the bug: nothing like Mathf.Min(health, max_health)
    if frame % 10 == 0 or frame in pickups:
        print(f"frame {frame:2}: health {health}")
    if not 0 <= health <= max_health:               # the check a Debug.Assert would make
        print(f"frame {frame:2}: CHECK FAILED, health {health} is outside 0 to {max_health}")
        break`, after: `Two heals in the same frame push health to 135, and the check fails on that very frame, with the values that broke it.

Without the check, the wrong value would surface much later and far from its cause: as a health bar drawn past its frame, or a boss that cannot die. Asserts cost almost nothing, and in builds without the development option they are left out altogether.`, predict: { type: 'mcq', q: 'On which frame does the check first fail?', options: ['Frame 30', 'Frame 12', 'Frame 47', 'It never fails'], answer: 0, explain: 'After frame 12 health is 85; on frame 30 two heals of 25 make 135, above 100.', expect: ['frame 30: CHECK FAILED, health 135 is outside 0 to 100'] } },
      { type: 'code', title: 'The same check in Unity', lang: 'csharp', run: false, md: `PlayerVitals:

- heals without going over the maximum;
- logs each heal, with itself as the context;
- asserts the rule;
- draws its facing while the game runs, and its pickup radius when selected.

It reads no input; call Heal from a pickup.`, code: `using UnityEngine;

public class PlayerVitals : MonoBehaviour
{
    [SerializeField] int maxHealth = 100;
    [SerializeField] float pickupRadius = 1.5f;      // drawn in the Scene view when the object is selected
    int health = 60;

    public void Heal(int amount)
    {
        int before = health;
        health = Mathf.Min(health + amount, maxHealth);                        // the fix: never above the maximum
        Debug.Log("Healed " + amount + ": " + before + " to " + health, this); // click the message to find this object
        Debug.Assert(health >= 0 && health <= maxHealth, "Health out of range", this);
    }

    void Update()
    {
        Debug.DrawRay(transform.position, transform.forward * 2f, Color.cyan);  // the facing, in the Scene view
    }

    void OnDrawGizmosSelected()
    {
        Gizmos.color = Color.green;
        Gizmos.DrawWireSphere(transform.position, pickupRadius);
    }
}` },
      { type: 'check', question: { type: 'mcq', q: 'A NullReferenceException\'s stack trace has three lines: one in a package, then two in Assets/Scripts. Where do you look first?', options: ['The first line in Assets/Scripts', 'The line in the package', 'The last line of the trace', 'The Console\'s toolbar'], answer: 0, explain: 'The trace runs from the newest call down; the first line in your own code is usually where the null was used.' } },
      { type: 'text', title: 'Breakpoints in VS Code', md: `Logs show only what you thought to print. A **debugger** pauses the running game on a line you choose, a **breakpoint**. It then shows every variable in scope, the call stack, and the value of any expression you hover over.

Setting up VS Code (Visual Studio Code, a free code editor) for Unity:

1. In VS Code, install the **Unity** extension published by Microsoft; it brings the C# Dev Kit with it.
2. In Unity, check in the Package Manager that the **Visual Studio Editor** package is version 2.0.20 or later. Then choose Visual Studio Code as the **External Script Editor** in **Edit > Preferences > External Tools**.
3. Open the scripts from Unity, with **Assets > Open C# Project** or by double-clicking a script, so that VS Code opens the whole project.

To debug:

1. Click left of a line number to set a breakpoint.
2. Press **F5**, which attaches to the Unity Editor.
3. Enter Play mode. Unity offers to switch its **code optimization** to **Debug** mode, which a debugger needs; the bug icon at the right of the status bar switches it too.

When the line runs, the Editor freezes and VS Code shows the paused code. **F10** steps over the line, **F11** steps into the method it calls, and **F5** carries on.` },
      { type: 'text', title: 'Common errors and their usual causes', md: `| Message | Usual cause |
| --- | --- |
| NullReferenceException | a reference was never set: an Inspector field left empty, or GetComponent that found nothing |
| MissingReferenceException | the object was destroyed, but a script still holds and uses a reference to it |
| IndexOutOfRangeException, ArgumentOutOfRangeException | an index past the end of an array or a list, often off by one |
| error CS0103: The name does not exist | a typo, or a variable used outside the block that declares it |
| error CS0246: The type or namespace could not be found | a missing using line, such as using UnityEngine.InputSystem, or a missing package |
| The referenced script on this Behaviour is missing | a script was deleted or renamed, so the component lost it |

Older tutorials mention **UnassignedReferenceException**, an error that named the empty Inspector field. In Unity 6.4, an empty field gives a plain NullReferenceException, as in the Console picture near the top of this lesson. So the line in the stack trace is what leads you to the field.

While any script has a **compiler error** (CS followed by a number), Unity cannot compile the scripts, that is, turn them into code the engine can run. Play mode will not start until the error is fixed.

Errors that appear only while the game runs, the exceptions above, stop the method they happen in, but the rest of the game carries on.` },
      { type: 'check', question: { type: 'mcq', q: 'After a refactor, Play mode will not start and the Console shows "error CS0246: The type or namespace name \'InputAction\' could not be found". What fixes it?', options: ['Add using UnityEngine.InputSystem; to the script', 'Assign the field in the Inspector', 'Switch to Debug mode', 'Clear the Console'], answer: 0, explain: 'CS0246 means the compiler cannot find the type; InputAction lives in the UnityEngine.InputSystem namespace.' } }
    ],
    when: `- Logs with a context object for rare events and state changes, such as a door opening or a wave starting.
- Asserts for rules that must always hold: health within its range, a list never empty when used, a reference set.
- A breakpoint when you need to see many values at one moment, or to step through a calculation line by line.
- Gizmos for anything spatial: ranges, routes, spawn areas, the result of a raycast.`,
    pitfalls: `- Reading the last line of a stack trace instead of the first line in your own code.
- Logging every frame from many objects, which buries the message that matters and slows the Editor.
- Leaving the Console's error button switched off, so that errors are hidden from the list.
- Fixing a NullReferenceException by checking for null everywhere, instead of finding why the reference is empty.
- Forgetting that a breakpoint freezes the whole Editor until you continue in the debugger.`,
    takeaways: [
      'The stack trace reads from the newest call down; the first line in your Assets folder is usually the place to look.',
      'Debug.Log with a context, Debug.Assert for rules, Debug.DrawRay and Gizmos for space.',
      'A debugger needs the Unity extension in VS Code, an attach (F5) and Unity in Debug code optimization.',
      'Most runtime errors are a null, a destroyed object or an index out of range; compiler errors block Play mode.'
    ],
    quiz: [
      { type: 'mcq', q: 'What does passing this as the second argument of Debug.Log do?', options: ['Clicking the message highlights the object that logged it', 'It logs only when the object is selected', 'It writes the message to a file', 'It logs an error instead of a message'], answer: 0, explain: 'The context object is pinged in the Hierarchy when you click the message.' },
      { type: 'fill', q: 'Which key, in VS Code, steps over the current line while the game is paused at a breakpoint?', answer: ['F10'], explain: 'F10 steps over, F11 steps into, F5 continues.' },
      { type: 'tf', q: 'While a script has a compiler error, Play mode can still start with the scripts as they were compiled last time.', answer: false, explain: 'Unity refuses to enter Play mode until compiler errors are fixed.' },
      { type: 'mcq', q: 'A script keeps a reference to an enemy that was destroyed and then calls a method on it. Which error appears?', options: ['MissingReferenceException', 'NullReferenceException from a typo', 'error CS0103', 'IndexOutOfRangeException'], answer: 0, explain: 'Unity reports a destroyed object that is still used as a MissingReferenceException.' },
      { type: 'mcq', q: 'Which method draws a trigger\'s radius in the Scene view only while its object is selected?', options: ['OnDrawGizmosSelected', 'Update with Debug.Log', 'OnGUI', 'Start'], answer: 0, explain: 'OnDrawGizmosSelected runs in the Editor for the selected object, even outside Play mode.' },
      { type: 'match', q: 'Match each tool to what it is best at.', pairs: [['Debug.Log', 'A record of rare events'], ['Debug.Assert', 'Complaining when a rule breaks'], ['Breakpoint', 'Every variable at one moment'], ['Gizmos', 'Ranges and routes in the Scene view']], explain: 'Each shows a different side of what the code is doing.' }
    ],
    problems: [
      {
        id: 'stack-trace',
        title: 'Find the Line in a Stack Trace',
        difficulty: 'easy',
        prompt: `A Unity error comes with a stack trace: one line per method call, newest first. Lines of your own code end with \`(at <path>:<line>)\`, where the path starts with \`Assets/\`; other lines point into packages or the engine, or have no location.

Write \`top_frame(trace)\` that returns the location of the first line of the trace whose path starts with \`Assets/\`, as a tuple \`(path, line_number)\` with the line number as an int, or \`None\` if there is no such line.

- The lines of \`trace\` are separated by \`"\\n"\`.
- A location is the text between the last \`"(at "\` of a line and the \`")"\` that ends the line; the line number is after its last colon.

Example: for a trace whose second line is \`PlayerVitals.Heal (System.Int32 amount) (at Assets/Scripts/PlayerVitals.cs:12)\`, the answer is \`("Assets/Scripts/PlayerVitals.cs", 12)\`.`,
        starter: `def top_frame(trace):
    last = trace.split("\\n")[-1]                  # the oldest call, not the first line in your code
    place = last[last.rfind("(at ") + 4:-1]
    path, _, number = place.rpartition(":")
    return (path, int(number))`,
        solution: `def top_frame(trace):
    for line in trace.split("\\n"):
        at = line.rfind("(at ")
        if at < 0 or not line.endswith(")"):
            continue
        place = line[at + 4:-1]
        path, _, number = place.rpartition(":")
        if path.startswith("Assets/") and number.isdigit():
            return (path, int(number))
    return None`,
        hints: ['Go through the lines from the first; skip any line without "(at ".', 'rpartition(":") splits at the last colon, so the path keeps any colon it has, and the line number is what is left.'],
        explain: `This is what double-clicking a message in the Console does: it finds the first frame in the project and opens that file at that line. Reading from the top matters because the first frame is where the error happened; the frames below are the callers that led there. Package frames come first when your code passed a bad value into a package, as in the second test: the mistake is still in your line.`,
        tests: [
          { setup: 'T = "NullReferenceException: Object reference not set to an instance of an object\\nPlayerVitals.Heal (System.Int32 amount) (at Assets/Scripts/PlayerVitals.cs:12)\\nPickup.OnTriggerEnter (UnityEngine.Collider other) (at Assets/Scripts/Pickup.cs:9)"', call: 'top_frame(T)', expect: '("Assets/Scripts/PlayerVitals.cs", 12)' },
          { setup: 'T = "ArgumentException: bad value\\nUnityEngine.InputSystem.InputAction.ReadValue () (at ./Library/PackageCache/com.unity.inputsystem@abc/InputSystem/Actions/InputAction.cs:1204)\\nGun.Update () (at Assets/Scripts/Combat/Gun.cs:31)"', call: 'top_frame(T)', expect: '("Assets/Scripts/Combat/Gun.cs", 31)' },
          { call: 'top_frame("Healed 25: 60 to 85\\nUnityEngine.Debug:Log (object,UnityEngine.Object)")', expect: 'None' },
          { name: 'a folder with a space', setup: 'T = "IndexOutOfRangeException: Index was outside the bounds of the array.\\nWaveSpawner.Next () (at Assets/Game Logic/WaveSpawner.cs:120)\\nWaveSpawner.Update () (at Assets/Game Logic/WaveSpawner.cs:44)"', call: 'top_frame(T)', expect: '("Assets/Game Logic/WaveSpawner.cs", 120)', hidden: true },
          { name: 'an empty trace', call: 'top_frame("")', expect: 'None', hidden: true }
        ]
      }
    ],
    refs: [
      { title: 'Console window reference (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/Console.html' },
      { title: 'Debug C# code in Unity (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/managed-code-debugging.html' },
      { title: 'Unity Development with VS Code (Visual Studio Code docs)', url: 'https://code.visualstudio.com/docs/other/unity' },
      { title: 'Debug.Log (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/Debug.Log.html' },
      { title: 'Debug.Assert (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/Debug.Assert.html' },
      { title: 'MonoBehaviour.OnDrawGizmosSelected (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/MonoBehaviour.OnDrawGizmosSelected.html' }
    ]
  },
  // =====================================================================================
  {
    id: 'version-control',
    branch: 'ship',
    title: 'Version Control for Unity Projects',
    short: 'Version control',
    level: 1,
    minutes: 35,
    prereqs: ['first-scene'],
    tags: ['version control', 'Git', 'commit', 'branch', 'merge', '.gitignore', '.gitattributes', 'Git LFS', '.meta file', 'GUID', 'Library', 'Visible Meta Files', 'Force Text', 'Smart Merge', 'UnityYAMLMerge', 'merge conflict', 'git bisect'],
    summary: 'Keep every saved state of your project, so that you can undo mistakes, compare changes and share work with others. You will learn what to commit from a Unity project, what to leave out, and how to avoid the traps that are special to Unity.',
    why: `A project without version control is one bad save away from losing days of work, and a team without it spends its time mailing files around.

Unity adds three traps of its own:

- a forgotten [.meta file](#/concept/assets-import), the small bookkeeping file Unity keeps beside each asset, silently breaks every reference to that asset;
- a committed Library folder makes the repository, the stored history of the project, huge;
- two people editing the same scene can lose each other's changes.

Knowing what to commit, and why, avoids all three.`,
    objectives: [
      'Choose which folders and files of a Unity project to commit, with a .gitignore',
      'Explain how .meta files and their GUIDs hold a project\'s references together',
      'Set up Git LFS for large binary files, and keep scenes mergeable'
    ],
    sections: [
      { type: 'text', title: 'What to commit', md: `**Version control** records snapshots of a project, called **commits**, each with a message. With them you can:

- see what changed;
- go back to an earlier state;
- work on **branches**, separate lines of work that are **merged** later.

Git is the most common choice; Unity also has its own service, Unity Version Control.

A Unity project has a few top-level folders, and only three of them belong in the repository:

| Folder | Commit it? | Why |
| --- | --- | --- |
| Assets | yes | your scenes, scripts, art and sounds, with their .meta files |
| Packages | yes | manifest.json and packages-lock.json: which packages and versions the project uses |
| ProjectSettings | yes | input, tags, layers, quality, physics and every other project setting |
| Library | no | the imported versions of the assets, rebuilt by Unity from Assets; often gigabytes |
| Temp, Logs, obj | no | made while Unity runs |
| UserSettings | no | your own editor layout and preferences for this project |
| Builds | no | the output of a build, which can be made again |

A **.gitignore** file at the root of the project lists what Git leaves out. GitHub keeps a standard one for Unity; its first lines are:

\`\`\`text
/[Ll]ibrary/
/[Tt]emp/
/[Oo]bj/
/[Bb]uild/
/[Bb]uilds/
/[Ll]ogs/
/[Uu]ser[Ss]ettings/
*.csproj
*.sln
\`\`\`

The project files that VS Code reads, .csproj and .sln, are left out too: Unity writes them again on every machine.` },
      { type: 'text', title: '.meta files and GUIDs', md: `Unity writes a **.meta** file next to every file and folder in Assets. It holds the asset's **GUID**, a unique identifier, and its import settings.

Scenes and [prefabs](#/concept/prefabs) (saved objects you can reuse) do not refer to assets by name or path, but by GUID. So an asset can be renamed or moved inside Unity without breaking anything. That is also why the .meta files must be committed with their assets:

- A file committed without its .meta gets a new GUID on the next machine that opens the project, and every reference to it there points at nothing.
- A file deleted while its .meta stays behind leaves an orphan .meta in the repository.
- Moving or renaming an asset outside Unity, in a file explorer, separates it from its .meta, unless you move the .meta too.

Two project settings matter here:

- **Edit > Project Settings > Version Control** sets the Mode. The default, **Visible Meta Files**, suits Git.
- **Edit > Project Settings > Editor > Asset Serialization** is **Force Text** by default, so scenes, prefabs and materials are saved as readable text, YAML, which Git can compare and merge.` },
      { type: 'image', title: 'The Version Control mode', src: 'assets/images/unity/version-control-settings.png', alt: "The Project Settings window open at Version Control, whose only setting, Mode, reads Visible Meta Files; the list of settings pages on the left runs from Adaptive Performance to Visual Scripting.", after: `The Version Control page in a new Unity 6.4 project. With Visible Meta Files, the default, every .meta file is an ordinary file beside its asset, so Git sees it and commits it like any other file.` },
      { type: 'image', title: 'Asset Serialization', src: 'assets/images/unity/version-control-serialization.png', alt: "The Editor page of Project Settings: under Asset Serialization, Mode reads Force Text and Reduce version control noise is ticked; the Unity Remote settings sit above it and Scene Handling below.", after: `Force Text, the default, saves scenes, prefabs and materials as YAML text. **Reduce version control noise**, ticked here, writes references and other short YAML structures on one line instead of wrapping them at 80 characters. That keeps the differences between two commits smaller.` },
      { type: 'demo', title: 'How a scene finds its material', md: `What a scene file, a material and its .meta file hold, and what happens when the .meta is lost.`, demo: 'dg-meta-guid' },
      { type: 'code', title: 'Checking a commit', md: `A list of files about to be committed, checked against Unity's ignore rules and for assets and .meta files that have lost their partner.`, code: `# Which files of a project belong in version control, and does every asset have its .meta file?
IGNORED = ("Library/", "Temp/", "Logs/", "obj/", "UserSettings/", "Builds/")
files = [
    "Assets/Scenes/Level1.unity", "Assets/Scenes/Level1.unity.meta",
    "Assets/Scripts/Player.cs", "Assets/Scripts/Player.cs.meta",
    "Assets/Scripts/Enemy.cs",                                   # its .meta was never committed
    "Assets/Art/hero.png.meta",                                  # the picture was deleted, its .meta was not
    "Packages/manifest.json", "ProjectSettings/ProjectSettings.asset",
    "Library/ArtifactDB", "Temp/UnityLockfile", "Logs/AssetImportWorker0.log",
]
kept = [f for f in files if not f.startswith(IGNORED)]
print("commit:", len(kept), "of", len(files), "files")
assets = [f for f in kept if f.startswith("Assets/") and not f.endswith(".meta")]
metas = [f for f in kept if f.endswith(".meta")]
print("assets without a .meta:", [a for a in assets if a + ".meta" not in metas])
print(".meta without an asset:", [m for m in metas if m[:-5] not in assets])`, after: `Three files are left out by the ignore rules. Of the rest:

- Enemy.cs has no .meta, so a teammate's Unity would give it a new GUID, and every prefab using that script would lose it;
- hero.png.meta has no picture: a leftover that Unity would delete on the next machine.

Both are easy to catch before a commit and hard to trace after it.` },
      { type: 'code', title: 'GUIDs from a script', lang: 'csharp', run: false, md: `An Editor script that prints the path and GUID of every asset selected in the Project window, the same GUID its .meta file holds. Save it in a folder called Editor; it adds **Tools > Show GUIDs of Selection** and reads no input.`, code: `using UnityEditor;
using UnityEngine;

public static class ShowGuids
{
    [MenuItem("Tools/Show GUIDs of Selection")]
    static void Show()
    {
        foreach (Object asset in Selection.objects)
        {
            string path = AssetDatabase.GetAssetPath(asset);
            Debug.Log(path + "  guid " + AssetDatabase.AssetPathToGUID(path), asset);
        }
    }
}` },
      { type: 'check', question: { type: 'mcq', q: 'A teammate pulls your commit and finds that a prefab has lost its script: "The referenced script on this Behaviour is missing". What did you most likely forget to commit?', options: ['The script\'s .meta file', 'The Library folder', 'The .sln file', 'UserSettings'], answer: 0, explain: 'Without the .meta, the script gets a new GUID on their machine, and the prefab still refers to the old one.' } },
      { type: 'text', title: 'Large files and Git LFS', md: `Git keeps every version of every file forever. So a 200 MB texture changed ten times costs 2 GB in every copy of the repository.

**Git LFS** (Large File Storage) stores large binary files, such as images, models and sounds, on a separate server, and keeps only small pointers in Git. A **.gitattributes** file says which files go to LFS:

\`\`\`text
*.psd filter=lfs diff=lfs merge=lfs -text
*.png filter=lfs diff=lfs merge=lfs -text
*.fbx filter=lfs diff=lfs merge=lfs -text
*.wav filter=lfs diff=lfs merge=lfs -text
*.unity merge=unityyamlmerge
*.prefab merge=unityyamlmerge
\`\`\`

Run \`git lfs install\` once on each machine. Set this up before the first large file is committed, because moving files to LFS later rewrites history.` },
      { type: 'text', title: 'Merging scenes and prefabs', md: `Text serialization lets Git merge scenes. But two people moving objects in the same scene still edit the same lines, and get a **merge conflict**: two changes that Git cannot combine on its own. That is hard to resolve by hand in a long YAML file, so teams avoid it:

- One person per scene at a time, or scenes split into parts loaded together, such as level geometry, lighting and gameplay.
- Prefabs for anything that more than one scene uses, so that a change happens once, in the prefab file.
- **Smart Merge**: Unity's **UnityYAMLMerge** tool, installed with the Editor in its Data/Tools folder, merges scenes and prefabs by objects rather than lines. Define it in Git's configuration as a merge driver called unityyamlmerge, which the \`merge=unityyamlmerge\` lines above select.
- Small, frequent commits with clear messages, so that a change is easy to find, review and undo.` },
      { type: 'check', question: { type: 'mcq', q: 'Why is the Library folder left out of version control?', options: ['Unity rebuilds it from Assets on every machine, and it can be huge', 'It holds passwords', 'Git cannot store binary files', 'Unity deletes it on every start'], answer: 0, explain: 'Library is a cache of imported assets: large, machine-specific and rebuilt automatically.' } }
    ],
    when: `- Version control from the first day of every project, even alone: it is the undo button for the whole project.
- Git with the standard Unity .gitignore for most teams; Git LFS as soon as art and sound arrive.
- Branches for features and experiments, merged back when they work.`,
    pitfalls: `- Committing Library, Temp or Builds, which bloats the repository and causes needless conflicts.
- Committing an asset without its .meta file, or a .meta without its asset.
- Renaming or moving assets in a file explorer instead of in Unity.
- Adding Git LFS after large files are already in the history.
- Two people editing the same scene at the same time without Smart Merge.`,
    takeaways: [
      'Commit Assets, Packages and ProjectSettings; ignore Library, Temp, Logs, obj, UserSettings and Builds.',
      'Every asset has a .meta file with its GUID; references use GUIDs, so the .meta files must be committed.',
      'Force Text serialization makes scenes mergeable; UnityYAMLMerge merges them by objects.',
      'Large binary files go to Git LFS, set up in .gitattributes before they are first committed.'
    ],
    quiz: [
      { type: 'mcq', q: 'Which of these folders belongs in the repository?', options: ['ProjectSettings', 'Library', 'Temp', 'Logs'], answer: 0, explain: 'ProjectSettings holds the project\'s settings; the others are rebuilt or written while Unity runs.' },
      { type: 'tf', q: 'Scenes refer to the assets they use by the assets\' GUIDs, not by their file names.', answer: true, explain: 'That is why renaming inside Unity is safe and losing a .meta file is not.' },
      { type: 'fill', q: 'Which Git extension stores large binary files outside the repository and keeps pointers to them in Git? Give its short name.', answer: ['Git LFS', 'LFS', 'git lfs', 'git-lfs'], explain: 'Git Large File Storage.' },
      { type: 'mcq', q: 'What is Asset Serialization set to by default, so that scenes can be merged?', options: ['Force Text', 'Force Binary', 'Mixed', 'Compressed'], answer: 0, explain: 'Force Text saves scenes, prefabs and materials as YAML text.' },
      { type: 'mcq', q: 'You rename hero.png to player.png in a file explorer while Unity is closed, and leave hero.png.meta alone. What happens when Unity opens?', options: ['player.png gets a new GUID and references to the picture break', 'Unity renames the .meta to match', 'Nothing: references use the file name', 'Git refuses the change'], answer: 0, explain: 'Unity sees a new file without a .meta and an orphan .meta; the old GUID is lost.' },
      { type: 'match', q: 'Match each file to its job.', pairs: [['.gitignore', 'What Git leaves out'], ['.gitattributes', 'Which files go to LFS and how they merge'], ['.meta', 'An asset\'s GUID and import settings'], ['manifest.json', 'The packages the project uses']], explain: 'Each small text file does one job.' }
    ],
    problems: [
      {
        id: 'meta-check',
        title: 'Check the .meta Files',
        difficulty: 'easy',
        prompt: `Before a commit, every file and folder under \`Assets/\` needs its \`.meta\` file, and every \`.meta\` file needs its asset. Write \`meta_problems(paths)\` that takes a list of paths and returns a tuple \`(missing, orphans)\` of two sorted lists:

- \`missing\`: paths under \`Assets/\` that are not .meta files and have no \`path + ".meta"\` in the list.
- \`orphans\`: .meta files under \`Assets/\` whose asset, the path without the final \`.meta\`, is not in the list.

Paths outside \`Assets/\`, such as \`Packages/manifest.json\`, have no .meta files and are ignored.

Example: \`meta_problems(["Assets/Player.cs", "Assets/Player.cs.meta", "Assets/Enemy.cs"])\` returns \`(["Assets/Enemy.cs"], [])\`.`,
        starter: `def meta_problems(paths):
    missing = [p for p in paths if p + ".meta" not in paths]          # also flags the .meta files, and Packages
    return (missing, [])`,
        solution: `def meta_problems(paths):
    under = [p for p in paths if p.startswith("Assets/")]
    metas = {p for p in under if p.endswith(".meta")}
    assets = {p for p in under if not p.endswith(".meta")}
    missing = sorted(a for a in assets if a + ".meta" not in metas)
    orphans = sorted(m for m in metas if m[:-5] not in assets)
    return (missing, orphans)`,
        hints: ['Split the paths under Assets/ into .meta files and the rest first.', 'm[:-5] removes the five characters of ".meta" from the end of a path.'],
        explain: `Unity runs the same check every time it opens a project: it writes .meta files for assets that lack one, with new GUIDs, and deletes .meta files whose asset is gone. Done on one machine, that silently breaks references on every other machine, which is why the check belongs before the commit. Git hooks and continuous integration can run exactly this function on every push.`,
        tests: [
          { call: 'meta_problems(["Assets/Player.cs", "Assets/Player.cs.meta", "Assets/Enemy.cs"])', expect: '(["Assets/Enemy.cs"], [])' },
          { call: 'meta_problems(["Assets/Art", "Assets/Art.meta", "Assets/Art/hero.png.meta", "Packages/manifest.json"])', expect: '([], ["Assets/Art/hero.png.meta"])' },
          { call: 'meta_problems([])', expect: '([], [])' },
          { name: 'both kinds, sorted', call: 'meta_problems(["Assets/C.cs.meta", "Assets/B.cs", "Assets/A.cs", "Assets/B.cs.meta", "Assets/Z.mat.meta"])', expect: '(["Assets/A.cs"], ["Assets/C.cs.meta", "Assets/Z.mat.meta"])', hidden: true },
          { name: 'outside Assets is ignored', call: 'meta_problems(["ProjectSettings/TagManager.asset", "Packages/packages-lock.json", "Assets/Scenes", "Assets/Scenes.meta"])', expect: '([], [])', hidden: true }
        ]
      }
    ],
    refs: [
      { title: 'Asset metadata (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/AssetMetadata.html' },
      { title: 'Version control integrations (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/Versioncontrolintegration.html' },
      { title: 'Smart merge (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/SmartMerge.html' },
      { title: 'Unity.gitignore (GitHub\'s gitignore templates)', url: 'https://github.com/github/gitignore/blob/main/Unity.gitignore' },
      { title: 'Git Large File Storage', url: 'https://git-lfs.com/' }
    ]
  },
  // =====================================================================================
  {
    id: 'profiling-performance',
    branch: 'ship',
    title: 'Profiling and Performance',
    short: 'Profiling',
    level: 2,
    minutes: 55,
    prereqs: ['debugging'],
    tags: ['performance', 'Profiler', 'Highlights module', 'main thread', 'render thread', 'Gfx.PresentFrame', 'VSync', 'development build', 'Autoconnect Profiler', 'Standalone Profiler', 'Profile Analyzer', 'CPU Usage', 'Timeline', 'Hierarchy', 'GC Alloc', 'frame budget', 'frame time', 'frames per second', '1% low', 'CPU bound', 'GPU bound', 'garbage collection', 'incremental GC', 'object pooling', 'ObjectPool', 'ProfilerMarker', 'pandas'],
    summary: "Find out why a game stutters, and fix it. You will give every frame a time budget, measure where each frame's time goes, and stop the memory clean-ups that cause sudden pauses.",
    why: `Players forgive simple graphics much more readily than stutter. A game that averages 80 frames per second but stalls for 20 ms every few seconds feels worse than a steady 60, and guessing at the cause wastes days.

Measuring first shows what to fix, and proves that the fix worked. This lesson measures with Unity's **Profiler**, a window that records where each frame's time goes, and with numbers such as the slowest 1% of frames.`,
    objectives: [
      'Turn a frame rate into a frame budget, and judge frame times by their slowest frames as well as their average',
      'Find the methods that take a frame\'s time and allocate memory with the Profiler',
      'Tell whether the CPU or the GPU makes a frame late, and profile a development build on the device the game ships to',
      'Avoid garbage collection spikes with object pooling and allocation-free code'
    ],
    sections: [
      { type: 'text', title: 'Frame budgets', md: `At a target frame rate, every frame has a **budget** of milliseconds:

$$ budget = 1000 / fps $$
:::where
budget — the time one frame may take, in milliseconds
fps — the target frame rate, in frames per second
:::

That is 33.3 ms at 30 fps, 16.67 ms at 60, 8.33 ms at 120. Two processors share the work of each frame, side by side:

- the **CPU**, the computer's main processor, runs scripts, physics, animation and the work of preparing draw calls (the requests that tell the graphics card what to draw);
- the **GPU**, the graphics card's processor, draws.

So the frame takes about as long as the slower of the two. A game is **CPU-bound** when the CPU is the slower one, and lowering the render scale then changes nothing. It is **GPU-bound** when the GPU is, and optimising scripts then changes nothing.

Averages mislead. A frame rate of 80 can hide frames of 20 ms or more, and those are what players feel as stutter. Measure the **slowest 1% of frames** as well, often reported as the "1% low" frame rate.` },
      { type: 'text', title: 'The Profiler', md: `**Window > Analysis > Profiler** records every frame while the game runs in the Editor or in a development build. Its chart shows the frame times over the last few hundred frames, stacked by area: scripts, rendering, physics, garbage collection and more. Click a frame to see inside it.

- The **CPU Usage** module's details pane shows the frame in one of two views:
  - a **Timeline** of the threads, the strands of work that run side by side;
  - a **Hierarchy** table of every call, with its **Total** and **Self** times in milliseconds, how many **Calls**, and how many bytes it allocated, **GC Alloc**.
- Sort the Hierarchy by Total ms to find what takes the frame, and by GC Alloc to find what makes garbage.
- **ProfilerMarker**s, from \`Unity.Profiling\`, label your own sections so they show up by name: \`static readonly ProfilerMarker think = new ProfilerMarker("EnemyAI.Think");\` and \`using (think.Auto()) { ... }\` around the work.
- **Deep Profile** records every C# method, at a large cost to speed; use it briefly, to narrow down a slow area.

The Editor itself adds overhead; confirm what you find in a development build on the target device.` },
      { type: 'code', title: 'Reading 1200 frames', md: `The bundled dataset frame_times_synthetic.csv holds 1200 frames of a made-up wave shooter. For each frame it records:

- the enemies alive;
- the CPU and GPU times, and the frame time;
- the garbage allocated (memory used once and thrown away, explained below), and whether the garbage collector ran.

The questions a profiler session answers, in numbers:`, code: `import pandas as pd

frames = pd.read_csv("data/frame_times_synthetic.csv")   # synthetic, made by tools/make-datasets.py
budget = 1000 / 60                                        # 16.67 ms for 60 frames per second
slow = frames[frames.frame_ms > budget]
print(f"{len(frames)} frames, average {frames.frame_ms.mean():.2f} ms = {1000 / frames.frame_ms.mean():.1f} fps")
print(f"over the {budget:.2f} ms budget: {len(slow)} frames")
print(f"  with a garbage collection: {int(slow.gc_collect.sum())}")
print(f"  with 45 or more enemies:   {(slow.enemies >= 45).sum()}")
worst = frames.frame_ms.nlargest(len(frames) // 100)     # the slowest 1% of frames
print(f"slowest 1%: average {worst.mean():.2f} ms = {1000 / worst.mean():.1f} fps")
print(f"CPU slower than GPU in {(frames.cpu_ms > frames.gpu_ms).mean():.0%} of frames")`, after: `The average says 82.5 fps, comfortably above 60, yet 45 frames miss the budget and the slowest 1% run at 52 fps. Nearly all the slow frames come at the peaks of the waves, with 45 or more enemies, and five of them also had a garbage collection.

The CPU is the slower side in 93% of frames, so the work is in the scripts. Making the enemies cheaper, and allocating less, would help; lowering the render scale would not.`, predict: { type: 'mcq', q: 'The average frame rate of these 1200 frames is above 80 fps. How many frames do you expect to miss the 16.67 ms budget?', options: ['Dozens', 'None, the average is well above 60', 'Exactly one', 'More than half'], answer: 0, explain: 'An average hides the slow frames; here 45 frames are over budget.', expect: ['over the 16.67 ms budget: 45 frames'] } },
      { type: 'chart', title: 'Second by second', md: `The average frame time and the slowest frame in each second of the 1200 frames, with the 16.67 ms budget.`, chart: { kind: 'line', x: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20], series: [
        { name: 'Average frame', y: [7.89, 9.39, 10.99, 12.75, 10.57, 9.16, 10.68, 12.48, 13.8, 11.36, 10.32, 12.0, 13.81, 15.24, 12.3, 11.86, 13.22, 14.87, 16.51, 13.32] },
        { name: 'Slowest frame', y: [9.01, 10.7, 12.23, 19.52, 14.16, 10.32, 11.94, 19.57, 14.99, 15.61, 11.44, 13.14, 22.41, 16.61, 16.55, 20.67, 14.77, 16.31, 24.29, 18.14] }
      ], hlines: [{ y: 16.67, label: '60 fps budget' }], xLabel: 'Second of play', yLabel: 'Frame time (ms)' }, after: `Every second's average stays under the budget, so an average frame-rate counter would look fine all the way.

The slowest frames tell a different story. In six of the twenty seconds, one frame breaks the budget, by up to 7.6 ms, and the four waves build up to the worst one in second 19. Numbers from tools/charts/frame_times.py.` },
      { type: 'demo', title: 'A running average of frame times', md: `A frame-time counter smooths the numbers so that they can be read. Step through it on 24 frames around a garbage collection, or on your own data: pick a column for the frame and one for its time.`, demo: 'walk-frame-smoothing' },
      { type: 'text', title: "Which one is late: CPU or GPU", md: `A frame takes as long as the slower of the two processors, so find out which one that is before changing anything. Work taken off the faster side changes nothing.

The **Highlights** module answers it directly. It is not shown at first: add it from the **Profiler Modules** menu at the top left of the Profiler window, and choose a target frame rate in its details pane, from a preset or a custom value. Every frame over its budget then gets a mark:

- a red mark in the CPU lane when the **CPU Active Time** was over the target frame time;
- a yellow mark in the GPU lane when the **GPU Time** was.

Each side is measured against the whole target frame time, not half of it, because Unity prepares one frame on the CPU while the GPU draws the one before.

The Timeline view of the CPU Usage module tells the same story from the threads. The **main thread** runs the scripts, physics and animation; the **render thread** turns what the main thread decided into commands for the graphics card. What each one waits for gives the answer:

| What the Timeline shows | Which side is late |
| --- | --- |
| The render thread spends its time in Gfx.PresentFrame, waiting for the GPU to finish the frame | the GPU |
| The main thread waits in Gfx.WaitForPresentOnGfxThread, because the render thread is still waiting for the GPU | the GPU |
| The render thread spends its time in Camera.Render, preparing the commands | the CPU, in the work of drawing |
| The render thread waits in Gfx.WaitForGfxCommandsFromMainThread for the main thread | the CPU, in the main thread's scripts, physics or animation |

A frame that waits for VSync waits in Gfx.PresentFrame too, and the Editor, which only imitates VSync, waits in WaitForTargetFPS on the main thread. So a game held at 60 fps can look GPU-bound while both processors are idle for half of every frame. Set **VSync Count** to **Don't Sync** in the Quality settings while you measure, or read the two times in the Highlights module instead.` },
      { type: 'image', title: "Highlights and the Timeline in one frame", src: 'assets/images/unity/profiling-performance-highlights.png', alt: "The Profiler with the Highlights module at a target of 60 FPS: red marks fill the CPU lane and the GPU lane is empty. Below the CPU Usage chart, the Timeline of one frame shows the main thread in Crowd.Update() for 35.06 ms while the render thread waits in Gfx.WaitForGfxCommandsFromMainThread for 27.74 ms.", after: `A test scene recorded in the Editor, in which Crowd.Update checks every pair of 1,500 moving points, the slow way that [the lesson on cheaper scripts](#/concept/cpu-costs) replaces with a grid. With Highlights added and Target Frame Time set to 60 FPS, most frames have a red mark in the CPU lane.

The GPU lane is empty because this recording has no GPU times: the bar above the Timeline shows GPU: --ms. In a recording that has them, an empty GPU lane means the GPU kept to the budget.

The Timeline tells the same story. The main thread spends 35 ms of the frame in Crowd.Update, and the render thread waits for it in Gfx.WaitForGfxCommandsFromMainThread: the last row of the table, a frame held up by a script.` },
      { type: 'check', question: {"type":"mcq","q":"A frame takes 21 ms. Halving the Render Scale, so that the GPU shades a quarter of the pixels, leaves it at 21 ms. Which processor makes the frame late?","options":["The CPU","The GPU","Both equally","Neither: the frame is waiting for VSync"],"answer":0,"explain":"Render Scale cuts the GPU's work. A frame that does not get shorter was waiting for the CPU, so the time goes into scripts, physics, animation or preparing draw calls."} },
      { type: 'text', title: "Profiling on the device", md: `The Editor is a large program that shares the computer with the game. It draws its own windows, and Play mode runs checks that a built game skips. Its numbers point the right way, but the frame times that count are the ones on the machine the game ships to: a phone has a fraction of a desktop's speed, and it slows down further as it heats up.

1. Open **File > Build Profiles**, choose the platform, and turn on **Development Build**, then **Autoconnect Profiler**, so that the game connects to the Profiler as it starts. **Deep Profiling Support** lets Deep Profile record every C# method in the build, and adds a little overhead even when Deep Profile is off.
2. Build and run. Connect a phone by USB, or to the same network as the computer.
3. In **Window > Analysis > Profiler**, the **Target Selection** menu next to the Record button lists the players it can find; choose the game. **Enter IP** reaches a device that the list does not show.

To profile Play mode with less overhead, **Window > Analysis > Profiler (Standalone Process)** opens the Profiler in a process of its own, so that it does not measure itself or share the Editor's time.

Compare like with like: the same scene, the same moment of play and the same settings, before and after a change. The Profiler saves a recording to a file and loads it again later, and the **Profile Analyzer** package, which comes with the Editor, compares two recordings marker by marker.` },
      { type: 'text', title: 'Garbage collection', md: `C# objects created with \`new\` live on the **managed heap**, the memory that C# looks after for you. When nothing refers to them any more, they become **garbage**, and the **garbage collector** finds and frees them.

Unity uses **incremental** collection by default, spreading the work over several frames. But a heap that fills quickly still forces long collections, and every allocation costs time anyway.

Common sources of garbage every frame:

- Strings built in Update, such as \`"Score: " + score\` for a label that changes every frame; update text only when the value changes.
- New lists and arrays in Update, LINQ queries, and lambdas that capture variables.
- \`GetComponents\`, \`FindObjectsByType\` and physics queries that return new arrays; the NonAlloc and list-taking versions fill a list you keep.
- Instantiate and Destroy for things that come and go all the time: bullets, hit effects, enemies.

The Profiler's GC Alloc column shows which calls allocate. Aim for zero bytes in a normal gameplay frame.` },
      { type: 'image', title: 'Garbage in the Profiler', src: 'assets/images/unity/profiling-performance-gc-alloc.png', alt: "The Profiler after recording a scene in Play mode, stopped on one frame: the CPU Usage and Rendering charts at the top, and below them the Hierarchy view sorted by GC Alloc and opened down to BehaviourUpdate, where ShotGarbage.Update() allocates 0.9 KB in 4 GC.Alloc calls while DebugUpdater.Update() and BulletPool.Update() allocate 0 B.", after: `A test scene recorded in the Editor and then stopped. ShotGarbage does two of the things in the list above in every Update: it builds "Score: " + score, and a new list of 64 positions. That makes four allocations, 0.9 KB, in every frame, and sorting by GC Alloc puts its line at the top.

BulletPool, the pool in the next section, fires a bullet every 0.1 s and allocates nothing. The arrows open the Hierarchy level by level: PlayerLoop, UpdateScene, Update.ScriptRunBehaviourUpdate and BehaviourUpdate, which lists the Update of every script.` },
      { type: 'code', title: 'An object pool for bullets', lang: 'csharp', run: false, md: `**Object pooling** reuses objects instead of creating and destroying them. A bullet that has expired is switched off and put back, and the next shot takes it out again. Unity's \`ObjectPool<T>\` does the bookkeeping. BulletPool fires a bullet every 0.1 s from its own position, and returns each one after 1.5 s. It reads no input.`, code: `using System.Collections.Generic;
using UnityEngine;
using UnityEngine.Pool;

public class BulletPool : MonoBehaviour
{
    [SerializeField] GameObject bulletPrefab;
    [SerializeField] float fireInterval = 0.1f;
    [SerializeField] float lifetime = 1.5f;
    [SerializeField] float speed = 20f;
    ObjectPool<GameObject> pool;
    readonly Queue<(GameObject bullet, float expires)> live = new();
    float nextShot;

    void Awake()
    {
        pool = new ObjectPool<GameObject>(
            createFunc: () => Instantiate(bulletPrefab),     // only when the pool is empty
            actionOnGet: b => b.SetActive(true),
            actionOnRelease: b => b.SetActive(false),
            actionOnDestroy: b => Destroy(b),
            collectionCheck: true,                             // catches a bullet released twice
            defaultCapacity: 20, maxSize: 100);
    }

    void Update()
    {
        if (Time.time >= nextShot)
        {
            nextShot = Time.time + fireInterval;
            GameObject bullet = pool.Get();
            bullet.transform.SetPositionAndRotation(transform.position, transform.rotation);
            live.Enqueue((bullet, Time.time + lifetime));
        }
        while (live.Count > 0 && live.Peek().expires <= Time.time)
            pool.Release(live.Dequeue().bullet);               // back to the pool, not destroyed

        foreach (var (bullet, _) in live)
            bullet.transform.position += bullet.transform.forward * speed * Time.deltaTime;
    }
}` },
      { type: 'check', question: { type: 'mcq', q: 'The Profiler shows a game is GPU-bound. Which change is most likely to help?', options: ['Lower the Render Scale or the shadow settings', 'Optimise the enemy AI scripts', 'Pool the bullets', 'Remove Debug.Log calls'], answer: 0, explain: 'When the GPU is the slower side, only less drawing work shortens the frame.' } }
    ],
    when: `- Profile before optimising, and again after, to prove the change helped.
- Watch the slowest frames, not only the average; set a budget per platform and keep frames inside it.
- Pool objects that are created and destroyed often; keep gameplay frames free of allocations.`,
    pitfalls: `- Optimising by guesswork, or code that never shows up in the Profiler.
- Judging performance by the average frame rate alone.
- Building strings, lists or LINQ queries in Update for things that rarely change.
- Trusting Editor numbers for a phone: profile a development build on the device.
- Measuring with VSync on, which makes every frame wait and hides how much time each processor needs.
- Leaving Deep Profile on, which makes every frame far slower than in the real game.`,
    takeaways: [
      'The frame budget is 1000 / fps milliseconds: 16.67 ms at 60 fps.',
      'Averages hide stutter: report the slowest 1% of frames, or the frames over budget.',
      'The Profiler\'s CPU Usage Hierarchy shows where time goes and, in GC Alloc, what makes garbage.',
      'Find the late processor first, with the Highlights module or the render thread\'s waits: work taken off the faster one changes nothing.',
      'Object pools and allocation-free code keep the garbage collector quiet.'
    ],
    quiz: [
      { type: 'fill', q: 'What is the frame budget, in milliseconds, at 120 frames per second? Give two decimals.', answer: ['8.33'], explain: '1000 / 120 = 8.33 ms.' },
      { type: 'mcq', q: 'Which Profiler column shows how many bytes a call allocated on the managed heap?', options: ['GC Alloc', 'Self ms', 'Calls', 'Total'], answer: 0, explain: 'GC Alloc lists the bytes allocated, the garbage the collector will have to clean up.' },
      { type: 'tf', q: 'A game that averages 90 frames per second cannot have frames over the 60 fps budget.', answer: false, explain: 'An average hides spikes; a few slow frames barely move it.' },
      { type: 'mcq', q: 'What does an object pool do with a bullet that has hit something?', options: ['Switches it off and keeps it for the next shot', 'Destroys it at once', 'Leaves it where it hit', 'Moves it to another scene'], answer: 0, explain: 'Reusing objects avoids the allocation and the garbage of Instantiate and Destroy.' },
      { type: 'mcq', q: 'Which line, run in Update every frame, allocates garbage every frame?', options: ['label.text = "Score: " + score;', 'transform.position += velocity * Time.deltaTime;', 'if (health <= 0) Die();', 'timer -= Time.deltaTime;'], answer: 0, explain: 'Concatenating a string creates a new string each time; the others work on values only.' },
      { type: 'match', q: 'Match each symptom to its likely cause.', pairs: [['A spike every few seconds, with GC in the chart', 'Garbage collection'], ['Lower render scale helps', 'GPU-bound'], ['Frame time grows with the number of enemies', 'Per-enemy script work'], ['Slow only in the Editor', 'Editor overhead or Deep Profile']], explain: 'The Profiler tells these apart.' }
    ],
    problems: [
      {
        id: 'frame-report',
        title: 'A Frame-Time Report',
        difficulty: 'medium',
        prompt: `Write \`frame_report(times_ms, fps=60)\` that summarises a list of frame times, in milliseconds, as a tuple \`(average_fps, slow_frames, low_fps)\`:

- \`average_fps\`: 1000 divided by the mean frame time, rounded to 1 decimal.
- \`slow_frames\`: how many frames take longer than the budget, \`1000 / fps\` milliseconds.
- \`low_fps\`: the "1% low": take the slowest \`len(times_ms) // 100\` frames, but at least one frame, and return 1000 divided by their mean time, rounded to 1 decimal.

Example: \`frame_report([10, 10, 10, 40])\` returns \`(57.1, 1, 25.0)\`: the mean is 17.5 ms, one frame is over 16.67 ms, and the slowest frame, 40 ms, means 25 fps.`,
        starter: `def frame_report(times_ms, fps=60):
    average_fps = round(1000 / (sum(times_ms) / len(times_ms)), 1)
    return (average_fps, 0, average_fps)          # as if the average told the whole story`,
        solution: `def frame_report(times_ms, fps=60):
    budget = 1000 / fps
    average_fps = round(1000 / (sum(times_ms) / len(times_ms)), 1)
    slow = sum(1 for t in times_ms if t > budget)
    count = max(1, len(times_ms) // 100)
    worst = sorted(times_ms, reverse=True)[:count]
    low_fps = round(1000 / (sum(worst) / count), 1)
    return (average_fps, slow, low_fps)`,
        hints: ['sorted(times_ms, reverse=True) puts the slowest frames first.', 'max(1, n // 100) gives at least one frame even for short lists.'],
        explain: `Benchmarks report the 1% low for the same reason this lesson does: two games with the same average can feel completely different, and the slowest frames are the difference. Counting frames over budget is the simplest test of the same idea, and a good number to track in automated performance tests from build to build.`,
        tests: [
          { call: 'frame_report([10, 10, 10, 40])', expect: '(57.1, 1, 25.0)' },
          { call: 'frame_report([16, 16, 16, 16])', expect: '(62.5, 0, 62.5)' },
          { call: 'frame_report([12.5] * 199 + [50])', expect: '(78.8, 1, 32.0)' },
          { name: 'a 120 fps target', call: 'frame_report([8] * 300 + [40, 30, 20], 120)', expect: '(121.7, 3, 33.3)', hidden: true },
          { name: 'right at the budget', call: 'frame_report([16.67, 16.66, 16.68])', expect: '(60.0, 2, 60.0)', hidden: true }
        ]
      }
    ],
    refs: [
      { title: 'Unity Profiler (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/Profiler.html' },
      { title: 'CPU Usage Profiler module reference (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/ProfilerCPU.html' },
      { title: 'Garbage collection modes (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/performance-incremental-garbage-collection.html' },
      { title: 'Highlights Profiler module reference (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/ProfilerHighlights.html' },
      { title: 'Profiler markers reference (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/profiler-markers.html' },
      { title: 'Profile your application on a target device (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/profiling-target-device.html' },
      { title: 'ObjectPool<T> (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/Pool.ObjectPool_1.html' },
      { title: 'ProfilerMarker (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/Unity.Profiling.ProfilerMarker.html' }
    ]
  },
  // =====================================================================================
  {
    id: 'cpu-costs',
    branch: 'ship',
    title: 'Cheaper Scripts, Physics and UI',
    short: 'CPU costs',
    level: 2,
    minutes: 50,
    prereqs: ['profiling-performance', 'raycasts', 'ui-basics'],
    softPrereqs: ['animation-animator', 'navmesh'],
    tags: ['CPU-bound', 'Hierarchy view', 'BehaviourUpdate', 'Update', 'update manager', 'DefaultExecutionOrder', 'events', 'GetComponent', 'FindAnyObjectByType', 'time slicing', 'spatial grid', 'neighbours', 'Physics.OverlapSphereNonAlloc', 'Layer Collision Matrix', 'Mesh Collider', 'sleeping', 'Fixed Timestep', 'Maximum Allowed Timestep', 'Culling Mode', 'Optimize Game Objects', 'Canvas', 'Canvas rebuild', 'Canvas.BuildBatch', 'Raycast Target', 'layout groups', 'NavMeshManager'],
    summary: 'When the CPU makes a frame late and drawing is not the reason, the time goes to scripts, physics, animation, UI or navigation. Find which in the Profiler\'s Hierarchy, then do less each frame: events and lookups kept from Awake, one manager instead of a thousand Updates, decisions taken in turns, neighbours found with a grid, and cheaper physics, animators and canvases.',
    why: `A game with 500 enemies, 2,000 coins and a busy HUD can be late on the CPU even when it draws little. Each enemy's Update, each pair of colliders, each animated bone and each change to the HUD costs a little, and the little costs add up to a missed frame.

The fixes are rarely clever code. Most remove work that need not happen: checks that could be events, decisions that could wait a few frames, and pairs too far apart to matter.`,
    objectives: [
      'Find which part of the CPU\'s work makes a frame late, from the markers in the Profiler\'s Hierarchy',
      'Cut the cost of scripts with events, lookups kept from Awake, one update manager and decisions taken in turns',
      'Find neighbours with a spatial grid instead of checking every pair, and make physics, animation and UI canvases cheaper'
    ],
    sections: [
      { type: 'text', title: "Where the CPU's time goes", md: `Record a slow moment in the Profiler, select one of the worst frames in the CPU Usage module, and switch the details pane at the bottom from Timeline to **Hierarchy**. It lists the frame's work as a tree. Sort it by **Total** and open the largest entries until the cause shows. Each part of the game has markers of its own:

| Part | What to look for | What to change |
| --- | --- | --- |
| Scripts | **BehaviourUpdate**: every script's Update, each listed by name | less work each frame, one manager, decisions in turns: this lesson |
| Physics | **FixedUpdate.PhysicsFixedUpdate**, and Physics.Processing with more than one call in a frame | fewer pairs and simpler colliders: this lesson |
| Animation | **PreLateUpdate.DirectorUpdateAnimationBegin** | Culling Mode and Optimize Game Objects: this lesson |
| UI | **PostLateUpdate.PlayerUpdateCanvases** and **Canvas.BuildBatch** | Canvases split by how often they change: this lesson |
| Navigation | **NavMeshManager** | fewer path requests, taken in turns, as in [navigation](#/concept/navmesh) |
| Garbage | **GC.Alloc** and **GC.Collect** | no allocations each frame, as in [profiling](#/concept/profiling-performance) |
| Drawing | a busy render thread | fewer draw calls, as in [faster rendering](#/concept/rendering-performance) |

**Deep Profile**, a button in the Profiler's bar, records every C# method rather than only the markers. It finds the slow method inside a script, but makes everything much slower, so compare its numbers only with each other. Your own markers, with \\\`ProfilerMarker\\\`, cost far less, as in [profiling](#/concept/profiling-performance).` },
      { type: 'image', title: "A costly script in the Hierarchy", src: 'assets/images/unity/cpu-costs-profiler-hierarchy.png', alt: "The Profiler's Hierarchy view of one 40.52 ms frame on the main thread, sorted by Time ms: PlayerLoop, UpdateScene, Update.ScriptRunBehaviourUpdate and BehaviourUpdate are open down to Crowd.Update() [Invoke], selected, at 86.5% Total and 86.5% Self, 35.06 ms in 1 call, with 0 B GC Alloc.", after: `The frame from the Timeline picture in [profiling](#/concept/profiling-performance), with the details pane switched to Hierarchy and sorted by Time ms. Opening the largest entry at each level leads through BehaviourUpdate to Crowd.Update, which takes 35 of the frame's 40.5 ms. Its Self time equals its Total, so the time goes in its own loops: it checks every pair of its 1,500 members, the work that the spatial grid later in this lesson cuts down. It allocates nothing, so the cost is the work itself.` },
      { type: 'text', title: "Do less each frame", md: `Most slow scripts do work in Update that could happen less often:

- **Events instead of checks.** A label that reads the score every frame does the same work 60 times a second for a score that changes a few times a minute. Let the score announce its changes with an event, as in [events](#/concept/cs-events), and update the label then.
- **Work only when something changed.** Rebuild a path when the target has moved a few metres, not every frame. Refresh a text when its value changes, which also stops a new string, and so garbage, every frame.
- **Look things up once.** \\\`GameObject.Find\\\` and \\\`FindAnyObjectByType\\\` search the whole scene, and \\\`GetComponent\\\` searches an object's components. Do it in Awake or Start and keep the result in a field, or set the reference in the Inspector.
- **Switch off what has nothing to do.** Unity does not call Update on a script whose \\\`enabled\\\` is false, so a door that is not moving can switch its script off until it is opened.` },
      { type: 'code', title: "A label that waits for the score", lang: 'csharp', run: false, md: `ScoreLabel replaces an Update that searched the scene with \\\`GameObject.Find\\\`, called \\\`GetComponent\\\` and built a new string every frame. Now Score announces each change, and ScoreLabel does its work only then. ScoreLabel goes on a TextMeshPro text, with the Score object set in the Inspector. It reads no input.`, code: `using System;
using TMPro;
using UnityEngine;

public class Score : MonoBehaviour
{
    public event Action<int> Changed;
    public int Value { get; private set; }

    public void Add(int points)
    {
        Value += points;
        Changed?.Invoke(Value);                         // tell whoever listens, once for each change
    }
}

public class ScoreLabel : MonoBehaviour
{
    [SerializeField] Score score;                       // set in the Inspector: no search at all
    TMP_Text label;

    void Awake() => label = GetComponent<TMP_Text>();   // looked up once, not every frame

    void OnEnable()
    {
        score.Changed += Show;
        Show(score.Value);
    }

    void OnDisable() => score.Changed -= Show;

    void Show(int value) => label.text = "Score: " + value;   // a new string only when the score changes
}` },
      { type: 'text', title: "One manager, and decisions in turns", md: `Unity calls every Update from the engine's own code, and each of those calls has a small cost before your code even starts. Unity's manual suggests one **update manager** once hundreds or thousands of objects have an Update: a single script with a list, which calls a method on each object in a loop. Objects join the list in OnEnable and leave it in OnDisable, and an object with nothing to do can leave until it has.

The manager also makes **time slicing** easy: work that need not happen every frame is shared out over several frames, a few objects at a time. Moving an enemy is cheap and must happen every frame, or it stutters. Choosing a target, looking for cover or asking for a path is costly, and can come a few frames late without anyone noticing.

With 1,000 enemies and 25 decisions each frame, each enemy decides every 40 frames, two thirds of a second at 60 frames a second: enough to wander or patrol, too slow to dodge. Give the enemies near the player more turns than the far ones.` },
      { type: 'code', title: "Enemies that think in turns", lang: 'csharp', run: false, md: `EnemyManager moves every enemy each frame, and lets 25 of them think each frame, in turns. Enemy joins the manager's list in OnEnable and leaves it in OnDisable. \\\`[DefaultExecutionOrder(-100)]\\\` wakes the manager before the enemies, so that its \\\`Instance\\\` is set when they join. The player is set in the Inspector. It reads no input.`, code: `using System.Collections.Generic;
using UnityEngine;

[DefaultExecutionOrder(-100)]                           // wakes before the enemies, which join in OnEnable
public class EnemyManager : MonoBehaviour
{
    public static EnemyManager Instance { get; private set; }
    [SerializeField] Transform player;
    [SerializeField] int thinksPerFrame = 25;           // decisions each frame, shared by all the enemies
    readonly List<Enemy> enemies = new();
    int turn;                                           // the enemy whose turn to think comes next

    void Awake() => Instance = this;
    public void Add(Enemy enemy) => enemies.Add(enemy);
    public void Remove(Enemy enemy) => enemies.Remove(enemy);

    void Update()
    {
        float dt = Time.deltaTime;
        for (int i = enemies.Count - 1; i >= 0; i--)    // backwards, in case an enemy leaves the list
            enemies[i].Move(dt);                        // cheap: every enemy, every frame
        int thinks = Mathf.Min(thinksPerFrame, enemies.Count);
        for (int k = 0; k < thinks; k++)
        {
            turn = (turn + 1) % enemies.Count;
            enemies[turn].Think(player.position);       // costly: a few enemies each frame, in turns
        }
    }
}

public class Enemy : MonoBehaviour
{
    [SerializeField] float speed = 3f, sight = 15f;
    Vector3 target;                                     // chosen in Think, followed in Move

    void OnEnable()
    {
        target = transform.position;
        EnemyManager.Instance.Add(this);
    }

    void OnDisable() => EnemyManager.Instance.Remove(this);

    public void Move(float dt) => transform.position = Vector3.MoveTowards(transform.position, target, speed * dt);

    public void Think(Vector3 player)
    {
        // the costly part of a real enemy, such as choosing a target or asking for a path
        if ((player - transform.position).sqrMagnitude < sight * sight)
            target = player;
    }
}` },
      { type: 'check', question: {"type":"mcq","q":"1,200 enemies take turns to think, 30 each frame, at 60 frames a second. How long does an enemy wait between two decisions?","options":["About two thirds of a second","One frame","20 seconds","About 2 seconds"],"answer":0,"explain":"1,200 / 30 = 40 frames between turns, and 40 / 60 = 0.67 seconds."} },
      { type: 'text', title: "Neighbours without checking every pair", md: `Flocks, crowds and enemies that call their friends for help all need the others within some distance. Checking every pair grows with the square of their number, as in [collisions](#/concept/collisions), where the physics engine solves the same problem for colliders. For your own scripts there are four ways:

| Way | Pick it for |
| --- | --- |
| Every pair | a few dozen objects: 50 objects make 1,225 pairs, which costs nothing |
| A physics query, such as \\\`Physics.OverlapSphereNonAlloc\\\` with a layer mask | objects with colliders, searched now and then: the physics engine's own broad phase does the work |
| A trigger collider around each object | neighbours kept in a list by OnTriggerEnter and OnTriggerExit, when objects come and go rarely |
| A spatial grid | hundreds or thousands of objects that look for their neighbours every frame, with or without colliders |

A **spatial grid** cuts the ground into square cells as wide as the search radius. Each object goes in the cell under it, and looks only in its own cell and the eight around it. Two objects closer than the radius are never more than one cell apart, so the grid finds every pair that checking all of them would.` },
      { type: 'code', title: "Counting the checks", md: `Agents spread at random over a square arena 100 metres wide, each looking for the others within 5 metres. Count the checks for every pair, and for a grid of 5-metre cells.`, code: `import random

def checks(n, size=100.0, cell=5.0):
    random.seed(1)
    agents = [(random.uniform(0, size), random.uniform(0, size)) for _ in range(n)]
    grid = {}
    for x, y in agents:                                   # count the agents in each 5 m cell
        key = (int(x // cell), int(y // cell))
        grid[key] = grid.get(key, 0) + 1
    near = 0
    for (cx, cy), count in grid.items():                  # each agent against the others in the 3 x 3 cells around it
        block = sum(grid.get((cx + dx, cy + dy), 0) for dx in (-1, 0, 1) for dy in (-1, 0, 1))
        near += count * (block - 1)
    return n * (n - 1) // 2, near // 2                    # every pair, and the pairs the grid checks

for n in (100, 500, 1000, 2000):
    every, grid = checks(n)
    print("%4d agents: every pair %7d checks, the grid %5d, %.0f times fewer" % (n, every, grid, every / grid))`, after: `With 1,000 agents, the grid checks 10,420 pairs instead of 499,500. Each agent looks in 9 cells out of 400, so the grid saves about 48 times at every size of crowd. In a fixed arena, both counts still grow with the square of the crowd, because the cells get fuller. Smaller cells, or a larger world with the same crowd, save more.`, predict: {"type":"mcq","q":"1,000 agents in an arena 100 metres wide each look for the others within 5 metres. Checking every pair takes 499,500 checks. About how many does a grid of 5-metre cells need?","options":["About 10,000","About 250,000","About 1,000","About 499,500"],"answer":0,"explain":"Each agent checks only the others in 9 cells out of 400, about 2% of the arena.","expect":["the grid 10420, 48 times fewer"]} },
      { type: 'chart', title: "Checks against the size of the crowd", md: `The same arena, with 100 to 2,000 agents: checks each frame for every pair, and for the grid.`, after: `At 2,000 agents, checking every pair costs 1,999,000 checks each frame, and the grid 41,684.`, chart: {"kind":"line","x":[100,200,300,400,500,600,700,800,900,1000,1100,1200,1300,1400,1500,1600,1700,1800,1900,2000],"series":[{"name":"Every pair","y":[4950,19900,44850,79800,124750,179700,244650,319600,404550,499500,604450,719400,844350,979300,1124250,1279200,1444150,1619100,1804050,1999000]},{"name":"A grid of 5-metre cells","y":[98,425,978,1658,2580,3766,5187,6691,8409,10420,12568,14948,17538,20328,23325,26540,30120,33597,37543,41684]}],"xLabel":"Agents in the arena","yLabel":"Checks each frame","yMin":0} },
      { type: 'demo', title: "Interactive: a grid over a crowd", demo: 'spatial-grid', md: `A crowd walking about an arena, each agent looking for the others nearby. Change the size of the crowd and the radius, and compare the checks.` },
      { type: 'code', title: "A spatial grid in C#", lang: 'csharp', run: false, md: `SpatialGrid keeps a list of Transforms for each cell of the ground, in a Dictionary keyed by the cell. A manager, such as EnemyManager above, calls Clear and then Add for every agent once a frame, and Nearby for each agent that needs its neighbours. Clear empties the lists but keeps them, so a frame makes no garbage. The radius must not be larger than the cell size. It reads no input.`, code: `using System.Collections.Generic;
using UnityEngine;

public class SpatialGrid
{
    readonly float cellSize;
    readonly Dictionary<Vector2Int, List<Transform>> cells = new();

    public SpatialGrid(float cellSize) => this.cellSize = cellSize;

    Vector2Int CellOf(Vector3 p) => new(Mathf.FloorToInt(p.x / cellSize), Mathf.FloorToInt(p.z / cellSize));

    public void Clear()
    {
        foreach (var list in cells.Values)
            list.Clear();                               // keep the lists, so no garbage is made
    }

    public void Add(Transform agent)
    {
        var key = CellOf(agent.position);
        if (!cells.TryGetValue(key, out var list))
            cells[key] = list = new List<Transform>();
        list.Add(agent);
    }

    // Fills results with the agents within radius of position, an agent standing there included.
    public void Nearby(Vector3 position, float radius, List<Transform> results)
    {
        results.Clear();
        Vector2Int c = CellOf(position);
        float r2 = radius * radius;
        for (int dx = -1; dx <= 1; dx++)
            for (int dz = -1; dz <= 1; dz++)
                if (cells.TryGetValue(new Vector2Int(c.x + dx, c.y + dz), out var list))
                    foreach (var other in list)
                        if ((other.position - position).sqrMagnitude <= r2)
                            results.Add(other);
    }
}` },
      { type: 'text', title: "Physics and animation", md: `Physics:

- **The Layer Collision Matrix.** Untick the pairs of layers that never need to meet, such as pickups with pickups, or enemies with their own bullets. The physics engine then skips those pairs entirely, as in [colliders and triggers](#/concept/colliders-triggers).
- **Simple colliders.** Box, sphere and capsule colliders cost far less than a Mesh Collider. Build a moving object's shape from a few of them, and keep Mesh Colliders for level geometry that never moves.
- **Sleeping bodies.** A Rigidbody that comes to rest falls asleep and costs almost nothing until something touches it. A script that sets its velocity every frame keeps it awake. **Sleep Threshold**, in the Physics settings, sets how still a body must be to sleep.
- **The Fixed Timestep**, in **Edit > Project Settings > Time**, is 0.02 seconds by default: physics runs 50 times a second, and several times in a long frame to catch up. The Calls column of Physics.Processing or Physics.Simulate in the Hierarchy shows how many. A larger step runs physics less often but less precisely. **Maximum Allowed Timestep** caps how much physics time one frame may catch up, so that one slow frame does not make the next ones slower.
- **Queries without garbage.** \\\`Physics.RaycastNonAlloc\\\` and \\\`Physics.OverlapSphereNonAlloc\\\` fill an array you keep, instead of making a new one on every call.

Animation:

- **Culling Mode**, on the Animator. **Always Animate** keeps animating off screen. **Cull Update Transforms** skips retargeting, IK and moving the bones while no renderer of the character can be seen. **Cull Completely** stops the animation until one can. Pick one of the last two for crowds and enemies, and Always Animate when the animation matters off screen, such as root motion that moves a character.
- **Optimize Game Objects**, in a model's Rig tab, keeps the skeleton inside the Animator instead of as a tree of Transforms, which makes animated characters cheaper. It needs Avatar Definition set to Create From This Model. Bones a script needs, such as a hand that holds a sword, go in **Extra Transforms to Expose**.` },
      { type: 'image', title: "An Animator's Culling Mode", src: 'assets/images/unity/cpu-costs-animator-culling.png', alt: "The Inspector of an enemy character, an instance of the DefaultMale model, with its Animator component open: Controller Hero3D, Avatar DefaultMaleAvatar, Apply Root Motion off, Update Mode Normal and Culling Mode set to Cull Update Transforms, above a box that counts the clips and curves of its controller.", after: `Culling Mode is a drop-down on the Animator. This enemy is moved by a script, not by root motion, so Cull Update Transforms suits it: while none of its renderers can be seen, its bones stay still, but its state machine keeps running, so it is in the right state when it comes back into view.` },
      { type: 'text', title: "UI canvases", md: `A Canvas draws its elements as one combined mesh. When any element on it changes, by moving, changing colour or changing text, the Canvas builds that mesh again from all its elements: a **Canvas rebuild**, which the Profiler shows under Canvas.BuildBatch. A HUD whose timer changes every frame rebuilds every icon, bar and label with it.

- **Split by how often things change.** A Canvas inside another one is rebuilt apart from its parent. Put the timer, the health bar that drains and the minimap's markers on a Canvas of their own, and keep the frame, the icons and the labels that never change on the main one.
- **Raycast Target**, on every image and text, makes it catch clicks and touches. Each touch is tested against every graphic with it ticked, so untick it on everything that takes no input, and remove the Graphic Raycaster from Canvases that take none at all.
- **Layout groups**, such as Horizontal Layout Group, place their children again whenever one changes. Keep them off elements that change every frame, or use them only to arrange things once.
- **Hiding a menu.** Switch off its Canvas component, with \\\`canvas.enabled = false\\\`, rather than its GameObject. The Canvas keeps its mesh and draws nothing, so showing it again costs no rebuild. Switching off the GameObject also calls OnDisable and OnEnable on every element.` },
      { type: 'image', title: "A HUD on two Canvases", src: 'assets/images/unity/cpu-costs-split-canvas.png', alt: "Play mode with a HUD. The Hierarchy shows HUD holding Frame, Heart Icon, Health Label, Coin Icon and Score Label, and a child object Changing holding Timer, Health Bar Back and Score. The Game view shows a health bar, the timer 02:27.5 and a score of 1250. Changing is selected, and the Inspector shows its Rect Transform, a Canvas component and a Ticker script.", after: `HUD is the main Canvas, with the frame, the icons and the labels that never change. Changing is a Canvas inside it, with the timer that Ticker updates every frame, the health bar that drains, and the score. When the timer changes, only Changing is rebuilt, and HUD keeps its mesh.

A Canvas inside another needs no Canvas Scaler of its own, because it follows its parent's scale, and this one has no Graphic Raycaster, because nothing on it takes clicks.` },
      { type: 'check', question: {"type":"mcq","q":"A HUD's timer changes every frame, on the same Canvas as 40 icons that never change. What helps most?","options":["Moving the timer onto a Canvas of its own, inside the main one","Ticking Raycast Target on the icons","Adding a Vertical Layout Group to the HUD","Switching off the HUD's GameObject every other frame"],"answer":0,"explain":"A change to the timer rebuilds the whole Canvas it is on. On a Canvas of its own, only the timer's small mesh is built again."} },
      { type: 'text', title: "Unrealistic on purpose", md: `What the player cannot see need not run at full detail:

- **Enemies off screen think less.** Far enemies take fewer turns, and enemies in rooms the player has not reached wait until they do.
- **Physics only near the player.** Debris that settles freezes or disappears after a few seconds, and far objects stay kinematic or asleep.
- **Crowds that animate less.** A crowd far away can animate at a lower rate, and one off screen not at all, with Culling Mode.
- **Bodies and shell cases that fade away**, so that a long fight does not leave hundreds of physics objects behind.
- **Characters on rails.** Background characters follow fixed paths and ignore collisions, since nobody watches them bump into each other.` }
    ],
    when: `- The Profiler shows the CPU late, with the time under scripts, physics, animation or UI rather than rendering.
- An update manager once hundreds or thousands of objects have an Update; decisions in turns when they can wait a few frames.
- A spatial grid when many objects look for their neighbours every frame; a physics query for a few searches now and then.
- A Canvas of their own for the parts of the UI that change often.
- None of this for code that the Profiler does not show as slow.`,
    pitfalls: `- Optimising code that the Profiler does not show as slow.
- \`GameObject.Find\`, \`FindAnyObjectByType\` or \`GetComponent\` in Update, where a reference kept from Awake would do.
- An Update on thousands of objects that returns at once almost every frame.
- Removing objects from a list while looping over it forwards, which skips the one after: loop backwards.
- A spatial grid with cells narrower than the search radius, which misses neighbours two cells away.
- A timer that changes every frame on the same Canvas as the rest of the HUD, so the whole Canvas rebuilds every frame.`,
    takeaways: [
      'Read the Profiler\'s Hierarchy first: scripts, physics, animation and UI each have their own markers and their own fixes.',
      'The cheapest work is work skipped: events instead of checks, and lookups kept from Awake.',
      'One manager looping over a list costs less than a thousand Update methods, and decisions taken in turns cost less again.',
      'A grid finds the same neighbours as checking every pair, with far fewer checks.',
      'Put the parts of a HUD that change often on a Canvas of their own.'
    ],
    quiz: [
      {"type":"mcq","q":"Which marker in the Profiler's Hierarchy holds the time of every script's Update?","options":["BehaviourUpdate","Canvas.BuildBatch","PreLateUpdate.DirectorUpdateAnimationBegin","NavMeshManager"],"answer":0,"explain":"BehaviourUpdate lists each script's Update by name. The others hold UI, animation and navigation."},
      {"type":"mcq","q":"2,000 coins each check in Update whether the player is near, and almost every call returns at once. What saves the most?","options":["One manager that loops over the coins, or coins that act only when the player enters a trigger","Moving the check to LateUpdate","A higher Fixed Timestep","Turning off the SRP Batcher"],"answer":0,"explain":"Most of the cost is 2,000 calls from the engine into scripts that do nothing. One manager, or an event when the player arrives, removes them."},
      {"type":"tf","q":"Switching off a menu's Canvas component hides it without making it rebuild when it is shown again.","answer":true,"explain":"The Canvas keeps its mesh while it is off. Switching off the GameObject calls OnDisable and OnEnable on every element instead."},
      {"type":"fill","q":"800 enemies take turns to think, 40 each frame, at 60 frames a second. How many times a second does each enemy think?","answer":["3"],"explain":"800 / 40 = 20 frames between turns, and 60 / 20 = 3 times a second."},
      {"type":"mcq","q":"Crowd members far off screen keep animating. Which Animator setting stops their animation while none of their renderers can be seen?","options":["Culling Mode: Cull Completely","Culling Mode: Always Animate","Apply Root Motion","Update Mode: Unscaled Time"],"answer":0,"explain":"Cull Completely stops the animation while no renderer is visible. Cull Update Transforms only skips moving the bones."},
      {"type":"multi","q":"Which changes make physics cheaper? Select all that apply.","options":["Unticking layer pairs that never meet in the Layer Collision Matrix","Box, sphere and capsule colliders instead of Mesh Colliders on moving objects","Letting bodies that come to rest fall asleep","Calling Physics.Simulate twice a frame"],"answer":[0,1,2],"explain":"Fewer pairs, simpler shapes and sleeping bodies all cut the work. Simulating twice doubles it."}
    ],
    problems: [
      {
        id: 'neighbour-pairs',
        title: 'Neighbours from a Grid',
        difficulty: 'medium',
        prompt: `Write \`neighbour_pairs(points, radius)\`, which finds every pair of points at most \`radius\` apart, with a grid instead of checking every pair.

- \`points\` is a list of \`(x, y)\` tuples. Put each point in the cell \`(floor(x / radius), floor(y / radius))\`, so the cells are as wide as the radius.
- Check each point only against the points in its own cell and the eight around it.
- Return the pairs as a sorted list of \`(i, j)\` index tuples with \`i < j\`, each pair once. A pair exactly \`radius\` apart counts.

The answer must be the same as checking every pair: \`neighbour_pairs([(0, 0), (1.5, 0), (5, 5)], 2)\` returns \`[(0, 1)]\`.`,
        starter: `import math

def neighbour_pairs(points, radius):
    cells = {}
    for i, (x, y) in enumerate(points):
        cells.setdefault((math.floor(x / radius), math.floor(y / radius)), []).append(i)
    pairs = []
    for members in cells.values():             # only pairs inside one cell
        for a in members:
            for b in members:
                if a < b and math.dist(points[a], points[b]) <= radius:
                    pairs.append((a, b))
    return sorted(pairs)`,
        solution: `import math

def neighbour_pairs(points, radius):
    cells = {}
    for i, (x, y) in enumerate(points):
        cells.setdefault((math.floor(x / radius), math.floor(y / radius)), []).append(i)
    pairs = []
    for i, (x, y) in enumerate(points):
        cx, cy = math.floor(x / radius), math.floor(y / radius)
        for dx in (-1, 0, 1):
            for dy in (-1, 0, 1):
                for j in cells.get((cx + dx, cy + dy), []):
                    if j > i and math.dist(points[i], points[j]) <= radius:
                        pairs.append((i, j))
    return sorted(pairs)`,
        hints: ['Two points within the radius are in the same cell or in neighbouring cells, because no cell is narrower than the radius.', 'Loop over dx and dy in (-1, 0, 1) to visit the nine cells around a point.', 'Keep only j > i, so that each pair is found once, from its first point.'],
        explain: `Since the cells are as wide as the radius, two points close enough are at most one cell apart in each direction, so the nine cells hold every neighbour. Each point checks only the few points around it, instead of all the others. math.floor, unlike int, rounds negative coordinates down, so a point at x = -0.5 goes in cell -1.`,
        tests: [
          { call: 'neighbour_pairs([(0, 0), (1.5, 0), (5, 5)], 2)', expect: '[(0, 1)]' },
          { call: 'neighbour_pairs([(1.9, 0), (2.1, 0)], 1)', expect: '[(0, 1)]' },
          { call: 'neighbour_pairs([], 1)', expect: '[]' },
          { name: 'a pair exactly the radius apart', call: 'neighbour_pairs([(0, 0), (3, 4), (10, 10)], 5)', expect: '[(0, 1)]', hidden: true },
          { name: 'negative coordinates', call: 'neighbour_pairs([(-0.5, 0), (0.5, 0), (0, -0.8)], 1)', expect: '[(0, 1), (0, 2), (1, 2)]', hidden: true },
          { name: 'three hundred random points', code: 'import random\nrandom.seed(5)\npts = [(random.uniform(0, 60), random.uniform(0, 60)) for _ in range(300)]\nslow = sorted((i, j) for i in range(300) for j in range(i + 1, 300) if math.dist(pts[i], pts[j]) <= 3)\nassert len(slow) > 50\nassert neighbour_pairs(pts, 3) == slow', hidden: true }
        ]
      }
    ],
    refs: [
      { title: 'Using a custom update manager (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/events-per-frame-optimization.html' },
      { title: 'Common Profiler markers (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/profiler-markers.html' },
      { title: 'Understand physics performance issues (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/physics-performance-issues.html' },
      { title: 'Time settings (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/class-TimeManager.html' },
      { title: 'Animator component (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/class-Animator.html' },
      { title: 'Rig tab (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/FBXImporter-Rig.html' },
      { title: 'Canvas (Unity UI manual)', url: 'https://docs.unity3d.com/Packages/com.unity.ugui@2.0/manual/UICanvas.html' },
      { title: 'Physics.OverlapSphereNonAlloc (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/Physics.OverlapSphereNonAlloc.html' }
    ]
  },
  // =====================================================================================
  {
    id: 'memory-loading',
    branch: 'ship',
    title: 'Memory, Loading and Addressables',
    short: 'Memory and loading',
    level: 3,
    minutes: 55,
    prereqs: ['profiling-performance', 'scenes', 'assets-import'],
    softPrereqs: ['audio'],
    tags: ['memory', 'memory budget', 'Memory Profiler', 'snapshot', 'Compare Snapshots', 'Unity Objects', 'All Of Memory', 'memory leak', 'Leaked Managed Shell', 'managed heap', 'native memory', 'Read/Write', 'Load Type', 'Streaming', 'Application.lowMemory', 'os_proc_available_memory', 'direct references', 'additive scenes', 'Resources', 'Resources.UnloadUnusedAssets', 'Addressables', 'groups', 'labels', 'LoadAssetAsync', 'LoadAssetsAsync', 'InstantiateAsync', 'Release', 'ReleaseInstance', 'reference counting', 'AssetBundle', 'LoadSceneAsync', 'remote content', 'RenderTexture', 'renderer.material'],
    summary: 'A device has only so much memory, and a game that needs more is closed or crashes. Learn what fills memory and how much the devices you target have, how the Memory Profiler finds the largest assets and what a level left behind, how assets load and unload, and how Addressables loads parts of a game when they are needed and frees them when nothing holds them.',
    why: `Memory runs out without warning. A phone closes a game that uses too much of it, a web build crashes when the browser cannot grow its memory, and a game that keeps every level it ever loaded runs well for an hour and is then gone. A full memory shows nothing on screen until it is too late, so it has to be measured.

Most of it is textures, meshes and sounds, loaded because something referred to them. Knowing what loads with a scene, what stays after it, and how to load and free assets yourself keeps a game within what the weakest device you support has to spare.`,
    objectives: [
      'Name what fills a game\'s memory, and set a budget from the devices you target',
      'Take Memory Profiler snapshots, read the largest objects, and compare two snapshots to find what a level left behind',
      'Find and fix leaks from static lists and events, objects made in code, and assets that are never released',
      'Choose between direct references, additive scenes, Resources, Addressables and AssetBundles, and load and release Addressables with their reference counts'
    ],
    sections: [
      { type: 'text', title: "What fills memory", md: `Everything a game has loaded sits in memory: the engine, the objects your scripts make, and above all the assets. In most games the largest parts are these:

| What | How big it gets | What makes it smaller |
|---|---|---|
| Textures | Width × height × bits per pixel, and a third more for mipmaps, as [the import lesson](#/concept/assets-import) works out. A 2048 × 2048 texture takes 16 MB uncompressed and 4 MB as BC7 | A lower Max Size, compression, and no mipmaps on textures that are never seen from far away, such as the UI's |
| Meshes | The position, normal, UVs and tangents of every vertex, and the indices of the triangles | Fewer vertices, and [levels of detail](#/concept/lod-culling) |
| Audio | A clip decoded takes far more than its file: a Vorbis clip, about ten times its compressed size | The Load Type in the clip's import settings, below |
| Animation | The keyframes of every clip | Anim. Compression in the clip's import settings, set to Keyframe Reduction or better |
| The managed heap | The C# objects your scripts make | Fewer allocations, as [the profiling lesson](#/concept/profiling-performance) shows. When the heap runs out of room it grows, and Unity keeps the larger heap rather than shrink it at once |

Two import settings matter for nearly every game:

- **Read/Write**, on textures and models, is off by default. Turned on, Unity keeps a second copy of the data for scripts to read, which doubles a texture's memory. Leave it off unless a script calls a method such as \\\`GetPixels\\\`.
- **Load Type**, on audio clips, decides how much of a sound stays in memory:

| Load Type | What stays in memory | Pick it for |
|---|---|---|
| Decompress On Load | The whole clip, decoded | Short sounds played often, such as footsteps and hits, which then cost no work to play |
| Compressed In Memory | The compressed clip, decoded while it plays | Longer sounds that take too much memory decoded, at a small cost in CPU time |
| Streaming | A small buffer, read from the disk as the clip plays | Music and long ambient sounds |

Where the memory sits depends on the device. A PC with a graphics card keeps textures and meshes in the card's own memory, apart from the rest of the game. Phones, the Steam Deck and standalone headsets have one memory that the CPU and the GPU share, so every texture takes memory that the rest of the game could have used.` },
      { type: 'text', title: "Memory on the devices you target", md: `A game never gets all of a device's memory: the operating system and other apps keep part of it, and how much is left changes from device to device and from moment to moment. Some numbers from the makers' own pages, checked in December 2026:

| Device | Memory | What to know |
|---|---|---|
| Steam Deck | 16 GB | One memory for the CPU, the GPU and the system |
| Meta Quest 3 and Quest 3S | 8 GB | One memory for everything, as on a phone |
| Samsung Galaxy A16, a low-cost phone | 4, 6 or 8 GB | It depends on the country, so budget for 4 GB |
| iPhone | Not published by Apple | Ask the system while the game runs, as below |
| A web build | Up to 4 GB for Unity's heap | Set by Maximum Memory Size in the Player settings. The heap grows as the game runs, and the game crashes if the browser cannot find room for it |

Set the budget from the weakest device you support, then measure on that device in a development build: play the busiest part of the game and take a snapshot, as the next section shows.

Two ways to hear from the system while the game runs:

- On iOS, Apple's \\\`os_proc_available_memory\\\` function returns how much more memory the app can use before it reaches its limit. Apple calls the number advisory and says not to keep it, because it changes with every allocation: ask again each time.
- On iOS, Android and the Universal Windows Platform, Unity raises \\\`Application.lowMemory\\\` when the device runs short. Free what you can rebuild later, such as cached textures and sounds, and save the player's progress, in case the system closes the game anyway.` },
      { type: 'text', title: "The Memory Profiler", md: `The Profiler's Memory module draws memory over time, with lines such as Total Used Memory, Texture Memory and GC Used Memory. To see what the memory holds, install the **Memory Profiler** package (**Window > Package Management > Package Manager**, then Unity Registry; version 1.1 for Unity 6.4) and open **Window > Analysis > Memory Profiler**.

1. Pick what to measure in the menu at the top of the window: the Editor, or a development build that is running.
2. Click **Capture New Snapshot** in the middle of the empty window, or **Capture** in its bar once a snapshot is open. The snapshot is saved to disk and listed in the Snapshots panel. The Capture menu chooses what it records: managed objects, native objects, native allocations and a screenshot.
3. Select the snapshot and read it in the main panel's tabs:

| Tab | What it shows | Look for |
|---|---|---|
| Summary | The memory in use on the device, how it divides between managed, native and graphics memory, how full the managed heap is, and which kinds of Unity object take the most | The total against your budget, and which kind leads: usually textures |
| Unity Objects | Every texture, mesh, audio clip, material and other Unity object, with its size, largest first | Textures larger than they ever appear on screen, long sounds set to Decompress On Load, and copies: Show Potential Duplicates Only lists objects that may be the same asset loaded twice |
| All Of Memory | All of the memory, including what is not a Unity object: the managed heap, native allocations and graphics | Leaked Managed Shells, described below |

A snapshot of the Editor counts the Editor's own memory too. It is fine for finding problems, but take the numbers you compare with a budget from a development build on the device.` },
      { type: 'image', title: "A snapshot's Summary", src: 'assets/images/unity/memory-loading-memory-profiler-summary.png', alt: "The Memory Profiler with a snapshot of the Editor open at its Summary tab: a notice that this is an Editor capture, Total Resident On Device 3.42 GB of 6.24 GB allocated, an Allocated Memory Distribution of Native 2.22 GB, Managed 1.12 GB, Executables and Mapped 0.83 GB, Graphics (Estimated) 374.8 MB and Untracked 1.71 GB, a Managed Heap Utilization of 0.92 GB empty heap space, 174.8 MB virtual machine and 32.2 MB objects, and Top Unity Objects Categories led by Texture2D at 141.7 MB and RenderTexture at 120.0 MB.", after: `A snapshot of the Editor, with the Snapshots panel on the left listing two captures. The notice at the top gives the advice of the paragraph above: these numbers include the Editor's own memory, which is why they run to gigabytes. **Inspect**, beside each part, opens the tab that lists what is in it.` },
      { type: 'text', title: "Finding what a level left behind", md: `A **leak** is memory the game no longer needs but still holds. It shows when two snapshots taken at the same point of the game differ:

1. Start in an empty scene, or in the main menu, and take snapshot A.
2. Play the level, then go back to the same empty scene or menu. Loading a scene in Single mode calls \\\`Resources.UnloadUnusedAssets\\\`, which frees every asset that nothing refers to.
3. Take snapshot B.
4. In the Snapshots panel, open **Compare Snapshots** and pick A and B.

The comparison has the same tabs as one snapshot, with a column for A, one for B and their difference, positive where B holds more. It hides the rows that did not change; Show Unchanged brings them back. The game is back where it started, so everything new in B is something the level left behind.` },
      { type: 'image', title: "The Unity Objects tab", src: 'assets/images/unity/memory-loading-memory-profiler-unity-objects.png', alt: "The Memory Profiler at snapshot B's Unity Objects tab, with Flatten Hierarchy ticked, listing objects largest first with their allocated, native, managed and graphics sizes: Forest Ground 32.0 MB, the Editor's GUIViewHDRRT render textures, GizmoIconAtlas_pix32 21.4 MB, Forest Ambience 20.2 MB, and lower down Forest Bark and Forest Leaves at 8.0 MB each. Show Potential Duplicates Only is at the bottom.", after: `Snapshot B of a test, taken in an empty scene: a script made three textures and a minute-long sound, named after a forest level, and kept them on a static list, the first leak in the table below. With Flatten Hierarchy ticked, the tab lists single objects instead of grouping them by type, so the forest's leftovers show by name among the Editor's own render textures.` },
      { type: 'image', title: "Two snapshots compared", src: 'assets/images/unity/memory-loading-memory-profiler-compare.png', alt: "The Memory Profiler comparing snapshot A, Menu before the forest, with snapshot B, Menu after the forest, at the Unity Objects tab with Flatten Hierarchy ticked. Forest Ground, Forest Ambience, Forest Leaves and Forest Bark head the list, each 0 B in A and 32.0 MB, 20.2 MB, 8.0 MB and 8.0 MB in B. Forest Ground is selected: the Compared table below lists its one object, and the details panel on the right gives its size, 2048 by 2048, and one managed object that refers to it.", after: `Snapshot A was taken in the empty scene before the script ran, and B after it. The comparison puts the four forest objects at the top, 0 B in A and 68 MB together in B. Selecting one fills the Base and Compared tables below with the objects of that name in each snapshot, and the details panel on the right shows what holds it: Referenced By, 1 managed object, the static list.` },
      { type: 'check', question: {"type":"mcq","q":"Snapshot A was taken in the main menu, and snapshot B in the main menu again after one play of a level. In the comparison, B holds 12 more Render Textures than A. What is the likely cause?","options":["A script that makes render textures in code and never destroys them","The level's textures are still being imported","The garbage collector has not run yet","Snapshot B counts the Editor's memory and snapshot A does not"],"answer":0,"explain":"The game is back where it started, so the 12 render textures are left over from the level. A render texture made in code stays until it is destroyed: the garbage collector does not free it."} },
      { type: 'text', title: "Leaks, and what causes them", md: `Most leaks come from a handful of causes:

| Leak | Why it stays | The fix |
|---|---|---|
| An object on a static list, or one of its methods on a static event | A static field lives as long as the game, and keeps alive everything it refers to: the object, and through it the textures and meshes it uses | Take it off in OnDestroy or OnDisable: \\\`Remove\\\` from the list, \\\`-=\\\` from the [event](#/concept/cs-events) |
| A texture, render texture, mesh or material made in code | Unity objects live in native memory, which the garbage collector does not free | \\\`Destroy\\\` it in OnDestroy |
| A copy made by \\\`renderer.material\\\` | Reading \\\`material\\\` makes a copy for that renderer, and the copy is yours to destroy | \\\`Destroy\\\` the copy in OnDestroy, or change \\\`sharedMaterial\\\` when the change is meant for every object that uses the material |
| An asset loaded with Addressables and never released | The asset, and the asset bundle it came from, stay while anything holds them | One \\\`Release\\\` for every load, as below |
| A C# field that refers to a destroyed object | The object's C# part, a **Leaked Managed Shell**, stays while something refers to it. It is small, unless the object holds large arrays or textures | Set the field to null. In All Of Memory, search for (Leaked Managed Shell), and see what holds it under Referenced By |

\\\`Resources.UnloadUnusedAssets\\\` cannot free any of these, because something still refers to each one: it looks through every object in the scenes and every static field. It walks all of them, so call it at a quiet moment, such as behind a loading screen.` },
      { type: 'code', title: "A security camera that cleans up after itself", lang: 'csharp', run: false, md: `A security camera shows its picture on a screen in the level. It makes a render texture and a copy of the screen's material, joins a static list that a camera switcher reads, and listens to a static alarm event: four things that would outlive the level if OnDestroy did not undo them. It reads no input.`, code: `using System;
using System.Collections.Generic;
using UnityEngine;

// Shows what its lens sees on a screen in the level, and leaves nothing behind when the level unloads.
public class SecurityCamera : MonoBehaviour
{
    public static readonly List<SecurityCamera> All = new List<SecurityCamera>();   // read by a camera switcher
    public static event Action AlarmRaised;
    public static void RaiseAlarm() => AlarmRaised?.Invoke();

    [SerializeField] Camera lens;
    [SerializeField] Renderer screen;

    RenderTexture picture;
    Material screenMaterial;

    void Awake()
    {
        picture = new RenderTexture(512, 288, 24);   // native memory: the garbage collector never frees it
        lens.targetTexture = picture;
        screenMaterial = screen.material;              // reading .material makes a copy for this renderer
        screenMaterial.mainTexture = picture;
        All.Add(this);                                 // a static list lives as long as the game
        AlarmRaised += OnAlarm;                        // and so does a static event's list of methods
    }

    void OnAlarm() => screenMaterial.color = Color.red;

    void OnDestroy()
    {
        AlarmRaised -= OnAlarm;
        All.Remove(this);
        lens.targetTexture = null;
        Destroy(picture);
        Destroy(screenMaterial);                       // the copy, not the material asset
    }
}`, after: `OnDestroy runs when the level unloads, so the camera takes everything it made or joined with it. Without the \\\`-=\\\`, the static event would still hold the destroyed camera: the next alarm would call OnAlarm on it and throw an exception, and its C# part would stay in memory as a Leaked Managed Shell.` },
      { type: 'text', title: "How assets load: when to pick each", md: `Everything a scene refers to loads with it: the assets its objects use, the prefabs and ScriptableObjects that its scripts' fields point to, and everything those refer to in turn. All of it loads before the scene starts and stays until the scene unloads, so a field that refers to the final boss's prefab loads the boss's meshes, textures and sounds with the first room.

That is simple, and right for most small games. It stops working when a scene refers to more than fits, when content should load as the player moves, or when it should arrive after release. Five ways to load assets, from the simplest:

| Way | How it loads and frees | Pick it when | Not when |
|---|---|---|---|
| Direct references | Loads with the scene that refers to the asset, and is freed when that scene unloads | Small games, and what a level always needs | A scene refers to more than fits, or to things it rarely uses |
| Additive scenes | \\\`SceneManager.LoadSceneAsync\\\` with \\\`LoadSceneMode.Additive\\\`, as in [the scenes lesson](#/concept/scenes). \\\`UnloadSceneAsync\\\` removes the scene's objects but not its assets: call \\\`Resources.UnloadUnusedAssets\\\` after it | A world in parts: areas, interiors, a scene for the UI that stays loaded | Single objects that come and go |
| The Resources folder | \\\`Resources.Load\\\` by path, from any folder named Resources. Freed by \\\`Resources.UnloadUnusedAssets\\\` once nothing uses it | Prototypes, small projects, and a few assets every build needs | Many assets: every one of them is in every build, many slow the game's start, and changing one needs a new build |
| Addressables | A package. \\\`Addressables.LoadAssetAsync\\\` loads by address or label, from the build or from a server; it counts who holds each asset, and frees an asset bundle when nothing in it is held | Large games, content that comes and goes as the player moves, downloads and updates after release | A small game whose assets all fit: it adds a build step, and a Release for every load |
| AssetBundles | The files that Addressables builds, loaded, tracked and unloaded by your own code | Tools that need full control over every file | Most projects: Addressables does the bookkeeping |` },
      { type: 'demo', title: "What a scene loads, and what Addressables counts", demo: 'dg-asset-loading', md: `On the left, the assets of a scene. On the right, two scripts that load the same prefab through Addressables.` },
      { type: 'code', title: "Memory as the player walks through six areas", md: `A made-up game with six areas in a row. Each area's own assets take between 90 and 240 MB, and the assets that every area shares, the player, the UI and the sounds, take 150 MB. If areas are loaded and never released, the memory only grows. Released, each area's assets go once the player has entered the next area and it has loaded, so at each border two areas are in memory together.`, code: `# A made-up game: the player walks through six areas in order. The shared
# assets (the player, the UI, the sounds) take 150 MB and never unload.
shared = 150
areas = [("Beach", 120), ("Forest", 180), ("Caves", 90),
         ("Town", 210), ("Mountain", 160), ("Castle", 240)]

kept_total = shared
previous = 0
kept_peak = released_peak = 0
for name, size in areas:
    kept_total += size                       # nothing is ever released
    released = shared + previous + size      # the last area goes only once this one has loaded
    kept_peak = max(kept_peak, kept_total)
    released_peak = max(released_peak, released)
    previous = size
    print(f"{name}: kept {kept_total} MB, released {released} MB")

print(f"Peak: kept {kept_peak} MB, released {released_peak} MB")`, after: `Releasing cuts the peak from 1,150 MB to 550 MB, and the peak no longer grows with the number of areas: the two largest neighbours set it. A loading screen that frees the old area before it loads the next would lower the peak again, to 390 MB, at the cost of a wait. That peak, not the size of all the game's assets, is what has to fit in the device's budget.`, predict: {"type":"mcq","q":"Each area's assets are released once the player has entered the next area and it has loaded. What is the most memory the game holds?","options":["550 MB, while the player enters the Castle","390 MB, once the player is in the Castle","1,150 MB, in the Castle","600 MB, the Town and the Castle with the shared assets"],"answer":0,"explain":"At each border two areas are in memory, with the 150 MB of shared assets. The Mountain and the Castle are the largest neighbours: 150 + 160 + 240 = 550 MB. The Town and the Castle are never loaded together.","expect":["Peak: kept 1150 MB, released 550 MB","Mountain: kept 910 MB, released 520 MB"]} },
      { type: 'chart', title: "Memory in each area, kept or released", md: `The same game, area by area: the memory while the player enters each one.`, after: `Kept, the memory grows with every area, to 1,150 MB. Released, it never passes 550 MB, however many areas the game has.`, chart: {"kind":"bar","x":["Beach","Forest","Caves","Town","Mountain","Castle"],"series":[{"name":"Everything kept","y":[270,450,540,750,910,1150]},{"name":"Released on leaving","y":[270,450,420,450,520,550]}],"xLabel":"Area the player enters","yLabel":"Memory (MB)"} },
      { type: 'text', title: "Addressables: marking, groups and labels", md: `Addressables is a package: install it from the Package Manager (version 2.9 for Unity 6.4; it brings the Scriptable Build Pipeline with it). Then:

1. Select an asset, or a whole folder, and tick **Addressable** at the top of its Inspector. Its **address**, the name that code loads it by, starts as its path; shorten it to something such as Dragon.
2. Open **Window > Asset Management > Addressables > Groups**. Each group decides where its assets are built to and loaded from, and how they are compressed. A group's assets are built into asset bundles.
3. In the Groups window's Labels column, give one **label**, such as forest, to every asset that an area needs. A script can then load the whole area by its label.
4. Pick how Play mode loads them in the window's Play Mode Script menu. **Use Asset Database (fastest)** loads straight from the project, with nothing to build. **Use Existing Build (requires built groups)** loads from built bundles, as a player does, and catches mistakes that the first hides.
5. Build the content before the player: **Build > New Build > Default Build Script** in the Groups window. A player build leaves it out unless Build Addressables on Player Build is on, which makes every build slower.

A group can also be built for a web server instead of the build. Its assets then download when they are first needed, and an update can change them without a new player build. That needs a remote catalog, turned on with Build Remote Catalog, and the content state file that the release's build wrote, kept for every later update. [The builds lesson](#/concept/builds) covers the player itself.` },
      { type: 'image', title: "An Addressable prefab", src: 'assets/images/unity/memory-loading-addressable-inspector.png', alt: "The Inspector of the Dragon prefab asset: under its header, Addressable is ticked with the address Dragon and a Select button, the Group is Default Local Group, and a label button shows (0).", after: `The Dragon prefab with Addressable ticked and its address shortened from Assets/Prefabs/Dragon.prefab to Dragon. **Group** moves it to another group, and the label button under it, showing (0), adds labels.` },
      { type: 'image', title: "The Groups window with a label", src: 'assets/images/unity/memory-loading-addressables-groups.png', alt: "The Addressables Groups window: its bar with New, Profile: Default, Tools, Play Mode Script and Build, and two groups. Default Local Group (Default) holds Dragon and Dungeon, at Assets/Prefabs/Dragon.prefab and Assets/Scenes/Dungeon.unity, without labels. Forest holds Tree, Bush, Mushroom and Rock from Assets/Prefabs/Forest, each with the label forest.", after: `A group named Forest, made with **New > Packed Assets**, holds the forest's four props, each with the label forest, which AreaLoader below loads in one call. The Dragon and the Dungeon scene are in the default group, by their short addresses. Play Mode Script and Build, in the bar, are the menus of steps 4 and 5.` },
      { type: 'text', title: "Loading, counting and releasing", md: `Every load returns a handle, an \\\`AsyncOperationHandle\\\`. The load runs in the background; when it is done, \\\`handle.Status\\\` is \\\`AsyncOperationStatus.Succeeded\\\` and \\\`handle.Result\\\` is the asset. Wait for it with the handle's \\\`Completed\\\` event, with \\\`yield return handle\\\` in a coroutine, or with \\\`await handle.Task\\\`.

| Call | What it does | Undo it with |
|---|---|---|
| \\\`Addressables.LoadAssetAsync<GameObject>("Dragon")\\\` | Loads one asset by its address | \\\`Addressables.Release(handle)\\\` |
| \\\`Addressables.LoadAssetsAsync<GameObject>("forest")\\\` | Loads every asset with a label, as a list | \\\`Addressables.Release(handle)\\\` |
| \\\`Addressables.InstantiateAsync("Dragon", position, rotation)\\\` | Loads the prefab and makes an instance, in one step | \\\`Addressables.ReleaseInstance(dragon)\\\`, which destroys the instance and releases its load |
| \\\`Addressables.LoadSceneAsync("Dungeon", LoadSceneMode.Additive)\\\` | Loads a scene marked Addressable | \\\`Addressables.UnloadSceneAsync(handle)\\\` |

Each load adds one to the **reference count** of the asset, and of the asset bundles it comes from; each Release takes one off. An asset bundle is freed only when nothing in it is held, and it cannot be partly unloaded: a released texture stays in memory while anything else from its bundle is held. So put assets that come and go together in the same group.

Keep each handle for as long as you use its asset, release it exactly once, and release it even when the load failed. Releasing an asset and loading it again a moment later reads it from the disk again: keep what will soon be needed.` },
      { type: 'code', title: "An area that loads its props by label", lang: 'csharp', run: false, md: `An area's trigger collider loads every prefab with the area's label when the player walks in, makes the props, and releases them all when the player walks out. The player may leave before the load finishes, so OnLoaded checks whether the player is still inside. It needs the Addressables package and the label set in the Groups window, and it reads no input.`, code: `using System.Collections.Generic;
using UnityEngine;
using UnityEngine.AddressableAssets;
using UnityEngine.ResourceManagement.AsyncOperations;

// Loads an area's props by label when the player walks into the area's trigger, and releases them when the player walks out.
public class AreaLoader : MonoBehaviour
{
    [SerializeField] string areaLabel = "forest";    // the label given to the area's prefabs in the Groups window
    [SerializeField] Transform propsParent;

    AsyncOperationHandle<IList<GameObject>> loading;
    readonly List<GameObject> props = new List<GameObject>();
    bool playerInside;

    void OnTriggerEnter(Collider other)
    {
        if (!other.CompareTag("Player")) return;
        playerInside = true;
        if (loading.IsValid()) return;                 // already loading, or loaded
        loading = Addressables.LoadAssetsAsync<GameObject>(areaLabel);
        loading.Completed += OnLoaded;
    }

    void OnLoaded(AsyncOperationHandle<IList<GameObject>> handle)
    {
        if (handle.Status != AsyncOperationStatus.Succeeded)
        {
            Debug.LogError(handle.OperationException);
            Unload();                                  // a failed load is released too
            return;
        }
        if (!playerInside) { Unload(); return; }       // the player left before the load finished
        foreach (GameObject prefab in handle.Result)
            props.Add(Instantiate(prefab, propsParent));
    }

    void OnTriggerExit(Collider other)
    {
        if (!other.CompareTag("Player")) return;
        playerInside = false;
        if (loading.IsValid() && loading.IsDone) Unload();   // still loading: OnLoaded unloads
    }

    void Unload()
    {
        foreach (GameObject prop in props) Destroy(prop);     // first the props, which use the loaded meshes and textures
        props.Clear();
        Addressables.Release(loading);                        // one count less on each prefab and its bundles
        loading = default;
    }

    void OnDestroy()
    {
        if (loading.IsValid() && loading.IsDone) Unload();
    }
}`, after: `The props are destroyed before the Release, because they use the meshes and textures that the Release may unload. A prop that two areas share stays loaded while either area holds it, because its count includes both.` },
      { type: 'check', question: {"type":"mcq","q":"The Forest's and the Caves' assets were built into one asset bundle. The player leaves the Forest and its handle is released, while the Caves' assets are still held. What happens to the Forest's textures?","options":["They stay in memory until the Caves' assets are released too","They are freed at once","They are freed at the next garbage collection","They are freed, and the Caves' textures with them"],"answer":0,"explain":"An asset bundle is freed only when nothing in it is held, and it cannot be partly unloaded. Build assets that come and go together into the same group, and so into the same bundles."} },
      { type: 'code', title: "A dungeon loaded with a progress bar", lang: 'csharp', run: false, md: `A door loads a dungeon scene that is marked Addressable beside the current scene, with a loading screen and a progress bar, and unloads it when the player leaves. [The scenes lesson](#/concept/scenes) shows the same loading screen for scenes in the scene list. It reads no input: the door's trigger, or a menu, calls EnterAsync and Leave.`, code: `using UnityEngine;
using UnityEngine.UI;
using UnityEngine.SceneManagement;
using UnityEngine.AddressableAssets;
using UnityEngine.ResourceManagement.AsyncOperations;
using UnityEngine.ResourceManagement.ResourceProviders;

// Loads a dungeon scene marked Addressable beside the current scene, with a progress bar, and unloads it on leaving.
public class DungeonDoor : MonoBehaviour
{
    [SerializeField] string dungeonAddress = "Dungeon";
    [SerializeField] GameObject loadingScreen;
    [SerializeField] Slider progressBar;                 // Min Value 0, Max Value 1

    AsyncOperationHandle<SceneInstance> dungeon;

    public async Awaitable EnterAsync()
    {
        if (dungeon.IsValid()) return;                   // already loading, or loaded
        loadingScreen.SetActive(true);
        dungeon = Addressables.LoadSceneAsync(dungeonAddress, LoadSceneMode.Additive);
        while (!dungeon.IsDone)
        {
            progressBar.value = dungeon.PercentComplete;   // from 0 to 1: any download, then the load
            await Awaitable.NextFrameAsync();
        }
        loadingScreen.SetActive(false);
        if (dungeon.Status != AsyncOperationStatus.Succeeded)
        {
            Debug.LogError(dungeon.OperationException);
            Addressables.Release(dungeon);                 // a failed load is released too
            dungeon = default;
        }
    }

    public void Leave()
    {
        if (!dungeon.IsValid() || !dungeon.IsDone) return;
        Addressables.UnloadSceneAsync(dungeon);            // unloads the scene and releases what it loaded
        dungeon = default;
    }
}`, after: `PercentComplete weighs every step of the load evenly, so the bar can move in jumps; for downloads, the handle's GetDownloadStatus gives the bytes. UnloadSceneAsync also releases the handle once the scene is gone, because its autoReleaseHandle parameter is true unless you pass false.` },
      { type: 'text', title: "Before you ship", md: `- Take a snapshot of a development build on the weakest device you support, at the busiest moment, and compare the total with what that device has to spare.
- In Unity Objects, start at the top: textures larger than they ever appear on screen, music set to Decompress On Load, Read/Write left on.
- Compare a snapshot from before a level with one from after it, every few weeks, so that a leak is found while the change that caused it is still fresh.
- One Release for every Addressables load, one Destroy for every Unity object made in code, and one \\\`-=\\\` for every \\\`+=\\\` on a static event.
- On phones, handle \\\`Application.lowMemory\\\`: free caches, call \\\`Resources.UnloadUnusedAssets\\\`, and save the player's progress.
- Group assets that come and go together, and keep what every area needs, such as the player and the UI, in a group of its own that stays loaded.` }
    ],
    when: `- Before a game grows past what one scene holds, and before every release: a snapshot on the weakest device you support.
- When a game runs well for a while and then stutters or closes, or memory climbs from level to level.
- Addressables when the whole game's assets do not fit at once, when content loads as the player moves, or when it downloads after release.
- Not Addressables for a small game whose assets all fit: direct references and scenes are simpler.`,
    pitfalls: `- Comparing a snapshot of the Editor with a budget: it counts the Editor's own memory too. Use a development build on the device.
- Read/Write left on for textures and meshes that no script reads: Unity keeps a second copy of each.
- Long music set to Decompress On Load: decoded, a Vorbis clip takes about ten times its compressed size.
- A static list or static event that still holds objects from the last level.
- Textures, render textures and materials made in code, and the copies that \`renderer.material\` makes, never destroyed.
- \`SceneManager.UnloadSceneAsync\` without \`Resources.UnloadUnusedAssets\` afterwards: the scene's objects go, its assets stay.
- An Addressables load with no Release, or two Releases for one load.
- Assets that come and go at different times built into one asset bundle: the bundle stays while any of them is held.`,
    takeaways: [
      'Textures, meshes, audio and animation fill most of a game\'s memory, and on phones, handhelds and headsets they share it with everything else.',
      'Budget for the weakest device you support, and measure there: a snapshot of the Editor counts the Editor too.',
      'Compare a snapshot from before a level with one from after it: what is new in the second is what the level left behind.',
      'Everything a scene refers to loads with it; Addressables loads what you ask for, counts who holds it, and frees an asset bundle when nothing in it is held.',
      'Every load needs one Release, every object made in code one Destroy, and every += on a static event one -=.'
    ],
    quiz: [
      {"type":"mcq","q":"A level script has a field that refers to the boss's prefab, with 60 MB of textures. The boss appears only in the last room. When are its textures loaded?","options":["With the scene, before the level starts","When the boss is instantiated","When the camera first sees the boss","Only if Addressables loads them"],"answer":0,"explain":"Everything a scene refers to, through its objects and their fields, loads before the scene starts. Load the boss with Addressables, or put the last room in an additive scene, to load it later."},
      {"type":"mcq","q":"Which tab of the Memory Profiler lists every texture, mesh and audio clip with its size, largest first?","options":["Unity Objects","Summary","All Of Memory","Compare Snapshots"],"answer":0,"explain":"Unity Objects lists the Unity objects in the snapshot by size. Summary shows the totals, and All Of Memory includes memory that belongs to no Unity object."},
      {"type":"tf","q":"A Texture2D made with new Texture2D in a script is freed by the garbage collector once no field refers to it.","answer":false,"explain":"Textures, render textures, meshes and materials live in native memory, which the garbage collector does not free. Destroy them when you are done, usually in OnDestroy."},
      {"type":"mcq","q":"Two scripts each loaded the same prefab with Addressables.LoadAssetAsync. One of them calls Addressables.Release on its handle. What happens to the prefab?","options":["It stays loaded: its count drops from 2 to 1","It unloads, and the other script's prefab breaks","It unloads at the next scene change","Nothing: Release only works on instances"],"answer":0,"explain":"Each load adds one to the count and each Release takes one off. The prefab can unload only when the second script releases its handle too."},
      {"type":"mcq","q":"Which Load Type keeps the least of a four-minute music track in memory?","options":["Streaming","Decompress On Load","Compressed In Memory","Load In Background"],"answer":0,"explain":"Streaming reads the music from the disk as it plays and keeps only a small buffer. Decompress On Load keeps the whole track decoded: for Vorbis, about ten times its compressed size."},
      {"type":"mcq","q":"A level loads its areas as additive scenes and unloads each with SceneManager.UnloadSceneAsync, yet memory still climbs from area to area. What is missing?","options":["A call to Resources.UnloadUnusedAssets after each unload","A call to System.GC.Collect","LoadSceneMode.Single for every area","Read/Write on the area's textures"],"answer":0,"explain":"UnloadSceneAsync destroys a scene's objects but leaves its assets in memory. Resources.UnloadUnusedAssets frees the ones that nothing refers to any more."}
    ],
    problems: [
      {
        id: 'ref-counts',
        title: 'What Is Still in Memory?',
        difficulty: 'medium',
        prompt: `Write \`loaded_after(deps, ops)\`, which returns the names of the assets still in memory after a list of loads and releases, sorted, counted the way Addressables counts.

- \`deps\` is a dictionary from an asset's name to the names of the assets it needs, such as a prefab that needs a material that needs a texture. An asset missing from \`deps\` needs nothing.
- \`ops\` is a list of pairs, \`("load", name)\` or \`("release", name)\`. Every release matches an earlier load of the same name.
- Loading an asset adds 1 to its count and loads everything it needs, which adds 1 to their counts, all the way down. A release takes the same 1 off the same assets.
- An asset is in memory while its count is above 0.

With \`deps = {"Castle": ["Stone", "Banner"], "Banner": ["Cloth"]}\`, loading the Castle puts four assets in memory: \`['Banner', 'Castle', 'Cloth', 'Stone']\`. The model counts assets; Addressables also keeps counts on the asset bundles that hold them, as the lesson describes.`,
        starter: `def loaded_after(deps, ops):
    loaded = set()
    for op, name in ops:
        group = [name] + deps.get(name, [])    # the asset and what it needs directly
        if op == "load":
            loaded.update(group)
        else:
            loaded.difference_update(group)     # as if nothing else needed them
    return sorted(loaded)`,
        solution: `def loaded_after(deps, ops):
    count = {}

    def change(name, step):
        count[name] = count.get(name, 0) + step
        for needed in deps.get(name, []):
            change(needed, step)                # and everything it needs, all the way down

    for op, name in ops:
        change(name, 1 if op == "load" else -1)
    return sorted(name for name, c in count.items() if c > 0)`,
        hints: ['Keep a dictionary of counts, one for each asset name, instead of a set: an asset that two others need must survive one release.', 'Write a helper change(name, step) that adds step to the asset\'s count and calls itself for each name in deps.get(name, []).', 'A load is change(name, 1) and a release change(name, -1). The answer is sorted(name for name, c in count.items() if c > 0).'],
        explain: `Counting, not marking, is what lets two parts of a game share an asset: releasing the Castle must not unload the Stone that the Town still uses. The starter keeps a set, so a release removes assets that another load still needs, and it follows only the direct needs, so the Cloth that the Banner needs never loads. Addressables keeps these counts for you, on assets and on the asset bundles that hold them. That is why every load needs exactly one Release: one too few, and the count never reaches 0, so the asset bundle stays in memory until the game quits.`,
        tests: [
          { setup: 'D = {"Castle": ["Stone", "Banner"], "Town": ["Stone", "Cloth"], "Banner": ["Cloth"]}', call: 'loaded_after(D, [("load", "Castle")])', expect: "['Banner', 'Castle', 'Cloth', 'Stone']" },
          { setup: 'D = {"Castle": ["Stone", "Banner"], "Town": ["Stone", "Cloth"], "Banner": ["Cloth"]}', call: 'loaded_after(D, [("load", "Castle"), ("load", "Town"), ("release", "Castle")])', expect: "['Cloth', 'Stone', 'Town']" },
          { setup: 'D = {"Castle": ["Stone", "Banner"], "Town": ["Stone", "Cloth"], "Banner": ["Cloth"]}', call: 'loaded_after(D, [("load", "Town"), ("load", "Town"), ("release", "Town")])', expect: "['Cloth', 'Stone', 'Town']" },
          { name: 'everything released', setup: 'D = {"Castle": ["Stone", "Banner"], "Town": ["Stone", "Cloth"], "Banner": ["Cloth"]}', call: 'loaded_after(D, [("load", "Castle"), ("load", "Town"), ("release", "Town"), ("release", "Castle")])', expect: '[]', hidden: true },
          { name: 'nothing loaded', call: 'loaded_after({}, [])', expect: '[]', hidden: true },
          { name: 'an asset that needs nothing', call: 'loaded_after({}, [("load", "Music")])', expect: "['Music']", hidden: true },
          { name: 'a needed asset also loaded on its own', setup: 'D = {"Castle": ["Stone", "Banner"], "Town": ["Stone", "Cloth"], "Banner": ["Cloth"]}', call: 'loaded_after(D, [("load", "Cloth"), ("load", "Banner"), ("release", "Cloth")])', expect: "['Banner', 'Cloth']", hidden: true },
          { name: 'a long chain', setup: 'chain = {"A": ["B"], "B": ["C"], "C": ["D"]}', call: 'loaded_after(chain, [("load", "A"), ("load", "C"), ("release", "A")])', expect: "['C', 'D']", hidden: true }
        ]
      }
    ],
    refs: [
      { title: 'Memory Profiler (package manual)', url: 'https://docs.unity3d.com/Packages/com.unity.memoryprofiler@1.1/manual/index.html' },
      { title: 'Find memory leaks (Memory Profiler manual)', url: 'https://docs.unity3d.com/Packages/com.unity.memoryprofiler@1.1/manual/find-memory-leaks.html' },
      { title: 'Memory Profiler module (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/ProfilerMemory.html' },
      { title: 'Introduction to asset management (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/assets-managing-introduction.html' },
      { title: 'Addressables (package manual)', url: 'https://docs.unity3d.com/Packages/com.unity.addressables@2.9/manual/index.html' },
      { title: 'Unload Addressable assets (Addressables manual)', url: 'https://docs.unity3d.com/Packages/com.unity.addressables@2.9/manual/UnloadingAddressableAssets.html' },
      { title: 'Audio Clip import settings (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/class-AudioClip.html' },
      { title: 'Application.lowMemory (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/Application-lowMemory.html' },
      { title: 'Memory in Unity Web (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/webgl-memory.html' },
      { title: 'os_proc_available_memory (Apple Developer)', url: 'https://developer.apple.com/documentation/os/os_proc_available_memory' },
      { title: 'Compare devices (Meta Horizon developers)', url: 'https://developers.meta.com/horizon/essentials/compare-devices' },
      { title: 'Steam Deck tech specs (Valve)', url: 'https://www.steamdeck.com/en/tech/deck' }
    ]
  },
  // =====================================================================================
  {
    id: 'playtesting-telemetry',
    branch: 'ship',
    title: 'Playtesting with Numbers',
    short: 'Playtesting',
    level: 2,
    minutes: 40,
    prereqs: ['debugging'],
    tags: ['playtesting', 'telemetry', 'analytics', 'event log', 'CSV', 'Application.persistentDataPath', 'session', 'funnel', 'difficulty spike', 'death heatmap', 'pandas', 'groupby', 'privacy', 'consent'],
    summary: 'Watching people play shows what confuses them; logging what they do shows how many hit the same wall, and where. A game can write events, such as an attempt starting, a death with its position, a level completed or a player quitting, to a file in Application.persistentDataPath, and pandas turns those files into a funnel of how many players reach and finish each level, deaths per attempt, and the exact spots where players die. Telemetry needs the players\' consent and no personal data.',
    why: `Designers are the worst judges of their own difficulty: they know every jump. A handful of playtesters, logged, shows where the game loses people, often at a single obstacle the designer never noticed was hard. Turning those logs into a few numbers and a chart is quick with pandas, and it settles arguments that opinions cannot.`,
    objectives: [
      'Log gameplay events from Unity to a CSV file, without personal data',
      'Read an event log with pandas and build a funnel of players per level',
      'Find a difficulty spike from deaths per attempt and where the deaths happen'
    ],
    sections: [
      { type: 'text', title: 'Watching and counting', md: `A **playtest** puts the game in front of people who have not seen it. Watching them, silently, shows where they hesitate and what they misunderstand. **Telemetry**, events the game records as it is played, adds what watching cannot: counts across many players, exact positions and times, and a record that can be read later.

Keep the events few and meaningful, each one a row with the same columns:

| Column | Example | Meaning |
| --- | --- | --- |
| session | s07 | a random id for one play session: no name, no account, no device id |
| level | 3 | where the event happened |
| attempt | 2 | which try at the level |
| event | death | start, death, complete or quit |
| time_s | 8.4 | seconds since the attempt started |
| x_m | 42.6 | how far along the level, in metres |

Ask players before recording, say what is recorded, and keep it anonymous. Data about play, not about people, answers the design questions.` },
      { type: 'code', title: 'A logger in Unity', lang: 'csharp', run: false, md: `PlaytestLogger writes one CSV row per event to a file in **Application.persistentDataPath**, the folder each platform gives a game for its own files, where [the saving lesson](#/concept/game-state-saving) keeps its save files too. It survives scene loads, numbers the attempts at each level, and writes decimals with a dot whatever the computer's language. Other scripts call \`PlaytestLogger.Instance.StartAttempt(level)\` and \`Log("death", x)\`; it reads no input.`, code: `using System;
using System.Globalization;
using System.IO;
using UnityEngine;

public class PlaytestLogger : MonoBehaviour
{
    public static PlaytestLogger Instance { get; private set; }
    string session;
    StreamWriter writer;
    int level, attempt;
    float attemptStart;

    void Awake()
    {
        if (Instance != null) { Destroy(gameObject); return; }
        Instance = this;
        DontDestroyOnLoad(gameObject);
        session = Guid.NewGuid().ToString("N").Substring(0, 8);        // random: nothing about the player
        string path = Path.Combine(Application.persistentDataPath, "playtest_" + session + ".csv");
        writer = new StreamWriter(path) { AutoFlush = true };
        writer.WriteLine("session,level,attempt,event,time_s,x_m");
    }

    public void StartAttempt(int levelNumber)
    {
        if (levelNumber != level) { level = levelNumber; attempt = 0; }
        attempt++;
        attemptStart = Time.time;
        Log("start", 0f);
    }

    public void Log(string eventName, float x)
    {
        string time = (Time.time - attemptStart).ToString("0.0", CultureInfo.InvariantCulture);
        writer.WriteLine(string.Join(",", session, level, attempt, eventName, time, x.ToString("0.0", CultureInfo.InvariantCulture)));
    }

    void OnApplicationQuit() => writer?.Dispose();
}` },
      { type: 'text', title: 'Funnels and spikes', md: `Two questions come first:

- **Where do players stop?** A **funnel** counts, for each level, how many players started it and how many finished it. The drop from one level to the next is the share of players the game lost there.
- **Where is it too hard?** **Deaths per attempt** at each level shows difficulty, and the positions of the deaths show the exact spot: a cluster at one distance is one obstacle, not a whole level.

\`groupby\` in pandas answers both: group the events by level, then count rows, or distinct sessions with \`nunique\`.` },
      { type: 'code', title: 'Reading 60 playtests', md: `The bundled dataset playtest_sessions_synthetic.csv is the event log of 60 made-up players of a five-level platformer, with the columns of the table above.`, code: `import pandas as pd

events = pd.read_csv("data/playtest_sessions_synthetic.csv")   # synthetic, made by tools/make-datasets.py
per_level = pd.DataFrame({
    "players": events[events.event == "start"].groupby("level").session.nunique(),
    "finished": events[events.event == "complete"].groupby("level").session.nunique(),
    "attempts": events[events.event == "start"].groupby("level").size(),
    "deaths": events[events.event == "death"].groupby("level").size(),
    "quits": events[events.event == "quit"].groupby("level").size(),
}).fillna(0).astype(int)
per_level["deaths per attempt"] = (per_level.deaths / per_level.attempts).round(2)
print(per_level.to_string())
deaths3 = events[(events.event == "death") & (events.level == 3)]
print("level 3 deaths by metre:", deaths3.x_m.round().value_counts().sort_index().to_dict())`, after: `Level 3 stands out on every count: 121 attempts for 58 players, 0.57 deaths per attempt against 0.35 at most elsewhere, and 6 of the 13 quits. The positions say why: 58 of its 69 deaths happen between 41 and 44 m, at one jump. The fix is that jump, a wider platform or a checkpoint just before it, not the whole level. The next playtest checks whether the cluster has gone.`, predict: { type: 'mcq', q: 'Which level do you expect to have the most deaths per attempt?', options: ['Level 3', 'Level 5, the last one', 'Level 1', 'They are all about the same'], answer: 0, explain: 'The data has a spike at level 3: 0.57 deaths per attempt.', expect: ['3           58        52       121      69      6                0.57'] } },
      { type: 'chart', title: 'The funnel', md: `Players who started and players who finished each level, from the same 60 sessions.`, chart: { kind: 'bar', x: ['Level 1', 'Level 2', 'Level 3', 'Level 4', 'Level 5'], series: [
        { name: 'Started', y: [60, 60, 58, 52, 50] },
        { name: 'Finished', y: [60, 58, 52, 50, 47] }
      ], xLabel: 'Level', yLabel: 'Players' }, after: `Every bar pair is a step of the funnel: each level loses the players who started but did not finish it. Level 3 loses 6 of its 58 players, the largest drop, and those players never see levels 4 and 5, so a fix at level 3 is worth more than any polish later in the game. Numbers from tools/charts/playtest_funnel.py.` },
      { type: 'check', question: { type: 'mcq', q: 'Deaths at one level cluster between 41 and 44 m. What does that suggest?', options: ['One obstacle near 42 m is too hard', 'The whole level is too long', 'The players were not paying attention', 'The logger is broken'], answer: 0, explain: 'A tight cluster of positions points at one spot; spread-out deaths would point at the whole level.' } }
    ],
    when: `- Telemetry in every playtest build, with consent, from the first playable level onwards.
- Funnels to find where players stop; deaths per attempt and death positions to find why.
- The same analysis after each change, to check that a fix worked and did not move the problem.`,
    pitfalls: `- Logging names, emails or device ids: a random session id answers every design question.
- Logging without asking, or without saying what is recorded.
- Writing decimals with the computer's language settings, so that 42,6 breaks the CSV columns.
- Reading averages over all players when the problem is at one spot for some of them.
- Changing several things at once, so that the next playtest cannot say which change helped.`,
    takeaways: [
      'Log few, meaningful events with the same columns: session, level, attempt, event, time and position.',
      'A funnel shows where players stop; deaths per attempt and their positions show where it is too hard.',
      'pandas groupby with size and nunique turns an event log into these tables in a few lines.',
      'Ask for consent and keep telemetry anonymous.'
    ],
    quiz: [
      { type: 'mcq', q: 'Where should a Unity game write its own log files?', options: ['Application.persistentDataPath', 'The Assets folder', 'The Library folder', 'The desktop'], answer: 0, explain: 'persistentDataPath is the folder each platform gives a game for its own files; Assets does not exist in a build.' },
      { type: 'fill', q: 'A level was started by 50 players and finished by 40. What fraction of its players did it lose? Give a decimal.', answer: ['0.2', '.2', '0.20'], explain: '10 of 50 = 0.2.' },
      { type: 'tf', q: 'A random session id is enough to group events by play session; no name or device id is needed.', answer: true, explain: 'The design questions are about play, not about people.' },
      { type: 'mcq', q: 'Which pandas call counts the distinct sessions in each level?', options: ['events.groupby("level").session.nunique()', 'events.groupby("level").size()', 'events.session.sum()', 'events.level.mean()'], answer: 0, explain: 'nunique counts distinct values; size counts rows, so it counts attempts or events instead.' },
      { type: 'mcq', q: 'Why does the logger format numbers with CultureInfo.InvariantCulture?', options: ['So that decimals are written with a dot, whatever the computer\'s language', 'To make the file smaller', 'To hide the player\'s name', 'To write faster'], answer: 0, explain: 'Some languages write 42,6 for 42.6, which would split one column into two in a CSV file.' },
      { type: 'match', q: 'Match each question to the number that answers it.', pairs: [['Where do players stop playing?', 'The funnel of started and finished'], ['Which level is hardest?', 'Deaths per attempt'], ['Which obstacle is the problem?', 'The positions of the deaths'], ['Did the fix work?', 'The same numbers in the next playtest']], explain: 'Each question has its own measure.' }
    ],
    problems: [
      {
        id: 'level-funnel',
        title: 'Build the Funnel',
        difficulty: 'medium',
        prompt: `Write \`funnel(events)\` that turns an event log into a funnel. Each event is a tuple \`(session, level, event)\`, where \`event\` is \`"start"\`, \`"death"\`, \`"complete"\` or \`"quit"\`.

Return a list with one tuple \`(level, started, finished)\` per level that has at least one start, sorted by level, where \`started\` is the number of different sessions with a \`"start"\` at that level, and \`finished\` the number of different sessions with a \`"complete"\` there. A session that starts a level three times still counts once.

Example: with \`[("a", 1, "start"), ("a", 1, "complete"), ("b", 1, "start"), ("b", 1, "death"), ("b", 1, "start"), ("b", 1, "complete"), ("a", 2, "start"), ("a", 2, "death"), ("a", 2, "quit")]\`, the result is \`[(1, 2, 2), (2, 1, 0)]\`.`,
        starter: `def funnel(events):
    counts = {}
    for session, level, event in events:
        if event == "start":
            counts[level] = counts.get(level, 0) + 1   # counts attempts, not players, and never the finishers
    return [(level, n, 0) for level, n in sorted(counts.items())]`,
        solution: `def funnel(events):
    started, finished = {}, {}
    for session, level, event in events:
        if event == "start":
            started.setdefault(level, set()).add(session)
        elif event == "complete":
            finished.setdefault(level, set()).add(session)
    return [(level, len(started[level]), len(finished.get(level, ()))) for level in sorted(started)]`,
        hints: ['Keep a set of sessions per level, so that a session counts once however many times it starts.', 'dict.setdefault(level, set()).add(session) creates the set the first time a level appears.'],
        explain: `Sets do the work that nunique does in pandas: they count each session once. A funnel built from attempts instead of players would make the hardest level look like the most popular one, the mistake the starter makes. Every analytics service draws this same chart; building it from the raw events shows exactly what it counts.`,
        tests: [
          { call: 'funnel([("a", 1, "start"), ("a", 1, "complete"), ("b", 1, "start"), ("b", 1, "death"), ("b", 1, "start"), ("b", 1, "complete"), ("a", 2, "start"), ("a", 2, "death"), ("a", 2, "quit")])', expect: '[(1, 2, 2), (2, 1, 0)]' },
          { call: 'funnel([])', expect: '[]' },
          { call: 'funnel([("x", 3, "start"), ("y", 1, "start"), ("x", 3, "complete"), ("y", 1, "death")])', expect: '[(1, 1, 0), (3, 1, 1)]' },
          { name: 'many attempts by one player', call: 'funnel([("p", 2, "start")] * 5 + [("p", 2, "complete")])', expect: '[(2, 1, 1)]', hidden: true },
          { name: 'three players, two levels', call: 'funnel([(s, 1, "start") for s in "abc"] + [(s, 1, "complete") for s in "ab"] + [(s, 2, "start") for s in "ab"] + [("a", 2, "complete")])', expect: '[(1, 3, 2), (2, 2, 1)]', hidden: true }
        ]
      }
    ],
    refs: [
      { title: 'Application.persistentDataPath (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/Application-persistentDataPath.html' },
      { title: 'MonoBehaviour.OnApplicationQuit (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/MonoBehaviour.OnApplicationQuit.html' },
      { title: 'pandas.DataFrame.groupby (pandas documentation)', url: 'https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.groupby.html' }
    ]
  },
  // =====================================================================================
  {
    id: 'builds',
    branch: 'ship',
    title: 'Builds for Each Platform',
    short: 'Builds',
    level: 2,
    minutes: 40,
    prereqs: ['scenes'],
    tags: ['build', 'Build Profiles', 'platform', 'Scene List', 'Player settings', 'product name', 'version', 'semantic versioning', 'Development Build', 'Windows build', 'Web build', 'WebAssembly', 'Brotli', 'gzip', 'Decompression Fallback', 'Mono', 'IL2CPP', 'BuildPipeline', 'command line'],
    summary: "Turn your project into a game that runs without Unity, on Windows or in a web page. You will choose what goes into the build, set the game's name, version and icon, and check what players will download.",
    why: `A game only exists for players once it is built: turned into a program that runs on its own. Every platform has its own surprises:

- a scene missing from the build;
- a Web page that will not load from a double-click;
- a folder shipped without its DLLs (the code libraries the game needs);
- save files that move when the product name changes.

Knowing what a build contains and which settings matter turns the last step of a project into a routine, instead of a scramble the night before a deadline.`,
    objectives: [
      'Make Windows and Web builds with Build Profiles, choosing the scenes and options',
      'Set the Player settings that matter: name, version, icon and resolution',
      'Explain what a build contains, how big it is, and how a Web build must be served',
      'Make builds from a script and the command line, with semantic version numbers'
    ],
    sections: [
      { type: 'text', title: 'From project to player', md: `**File > Build Profiles** is where builds are made. It holds two kinds of profile:

- a **platform profile**, such as Windows or Web, holds settings shared by all platforms;
- a **build profile** is an asset of its own, with its own scene list and options, so that a project can keep a development profile and a release profile side by side.

If the window shows no list of platforms, untick **Hide Classic Platforms** under **Edit > Project Settings > Editor > Build Profiles**; some new projects start with it ticked.

The parts that matter most:

- **Scene List**: the scenes in the build, in order. The scene at index 0 loads first, so put the menu or a boot scene there, as in [the scenes lesson](#/concept/scenes).
- **Switch Profile**: makes the platform active, and Unity reimports the assets that differ for it, which can take minutes in a large project.
- **Development Build**: includes debug symbols (the extra information a debugger needs), so that the Profiler and a debugger can connect. **Autoconnect Profiler** and **Script Debugging** sit beside it. Leave it off for release builds, which are smaller and faster.
- **Build** writes the player to a folder; **Build And Run** also starts it.` },
      { type: 'image', title: 'The Build Profiles window', src: 'assets/images/unity/builds-build-profiles.png', alt: "The Build Profiles window with the Web platform selected and marked Active: the Platforms list on the left from Windows, iOS and Web down to QNX; on the right a Unity Play banner, the shared Scene List with MainMenu, Level1 and Level2 at indexes 0 to 2, Platform Settings for Web such as Texture Compression, Development Build and Code Optimization, and Publish to Play, Build and Build And Run buttons at the bottom.", after: `The course's screenshot project after its last build, which was for the Web, so Web is the active platform. A new project on Windows shows Windows as active.

Platform profiles share the greyed Scene List, the same three scenes as in the scenes lesson. **Add Build Profile** makes a build profile with a list of its own. The banner and the **Publish to Play** button belong to Unity Play, Unity's site for sharing Web games.` },
      { type: 'text', title: 'Player settings that matter', md: `**Edit > Project Settings > Player**, or the **Player Settings** button in Build Profiles, holds what the built game shows of itself:

| Setting | What it does |
| --- | --- |
| Company Name, Product Name | the window title, and the folder of Application.persistentDataPath, so changing them after release moves the players' save files |
| Version | the version the game reports, such as 1.4.2; a new project starts at 0.1.0 |
| Default Icon | the icon of the executable and the window |
| Resolution and Presentation | fullscreen or windowed, the default resolution, running in the background |
| Splash Image | the logo shown while the game starts |
| Other Settings: Scripting Backend | **Mono**, which compiles C# at runtime, or **IL2CPP**, which converts it to C++ ahead of time; Web builds always use IL2CPP |

Set the names and the version before the first build that anyone else plays.` },
      { type: 'text', title: 'What a Windows build contains', md: `A Windows build is a folder, not a single file. A build of this course's small screenshot project, with three scenes, measured 106 MB (megabytes) in 188 files and took 162 s:

| Part | Size | What it is |
| --- | --- | --- |
| UnityPlayer.dll | 36.9 MB | the engine |
| \`<Product>_Data/Managed\` | 34.2 MB | your scripts as Assembly-CSharp.dll, and the .NET libraries Mono needs |
| the rest of \`<Product>_Data\` | 17.3 MB | scenes, assets and settings |
| MonoBleedingEdge | 9.1 MB | the Mono runtime |
| D3D12, crash handler, DirectStorage | 8.0 MB | graphics, crash reports and fast loading |
| \`<Product>.exe\` | 0.7 MB | a small launcher |

Ship the whole folder, usually as a zip, and test it on a computer that has never had Unity on it.

One folder must stay behind: **\`<Product>_BurstDebugInformation_DoNotShip\`**, as its name says. Unity writes it next to the build for debugging Burst code (code compiled by Burst, Unity's compiler for fast, low-level code).` },
      { type: 'code', title: 'Downloading a Web build', md: `The same project built for the Web: every file, its share of the download, and how long the download takes at three connection speeds.`, code: `# The files of a Web build of a small Universal 3D project, compressed with Brotli, and how long they take to download.
web = {                                   # bytes, measured from a Unity 6.4 Web build
    "Web.wasm.br (the code)": 8823109,
    "Web.data.br (scenes and assets)": 4988763,
    "Web.framework.js.br": 78623,
    "Web.loader.js": 26982,
    "index.html and TemplateData": 19496,
}
total = sum(web.values())
for name, size in web.items():
    print(f"{name:32} {size / 1e6:5.2f} MB  {size / total:4.0%}")
print(f"{'total':32} {total / 1e6:5.2f} MB")
for mbit in [5, 25, 100]:
    print(f"at {mbit:3} Mbit/s: {total * 8 / (mbit * 1e6):5.1f} s to download")`, after: `The Web build is about an eighth of the Windows folder, because IL2CPP turns the code into compact WebAssembly (a code format that browsers run quickly) and everything is compressed. Most of it is code, the engine and your scripts together; the rest is the scenes and assets.

On a slow connection the player still waits over 20 seconds before the first frame. That is why Web games keep their first scene small and load the rest later.`, predict: { type: 'mcq', q: 'Which part of this 14 MB Web build is the largest?', options: ['The WebAssembly code', 'The scenes and assets', 'The HTML page and its template', 'The loader'], answer: 0, explain: 'The .wasm file, the engine and scripts compiled to WebAssembly, is 63% of the download.', expect: ['Web.wasm.br (the code)            8.82 MB   63%'] } },
      { type: 'text', title: 'Serving a Web build', md: `A Web build is a folder with:

- **index.html**;
- a **TemplateData** folder for the page;
- a **Build** folder with the loader, the framework, the WebAssembly code and the data.

Two things trip people up:

- Opening index.html with a double-click does not work: browsers refuse to load the files from disk. **Build And Run** starts a small local web server and opens the page. To share the game, upload the folder to a web server or a site such as itch.io.
- The files are compressed, with Brotli in projects from the Universal 3D template, or with gzip. The server must send them with a **Content-Encoding** header, which tells the browser how they are compressed. Chrome and Firefox only accept Brotli over HTTPS.

Where the server cannot be configured, tick **Decompression Fallback** in the Web Player settings' Publishing Settings. Unity then adds a decompressor written in JavaScript, at the cost of a larger and slower load.

Web builds also have limits of their own:

- no threads (code running in parallel) by default;
- memory that grows from a fixed start;
- no access to the player's files except through the browser.` },
      { type: 'check', question: { type: 'mcq', q: 'A Web build works with Build And Run but shows a blank page when a friend double-clicks index.html. Why?', options: ['Browsers will not load the build\'s files from disk; it must be served by a web server', 'The build is missing a scene', 'Brotli only works in Firefox', 'The Development Build box was ticked'], answer: 0, explain: 'Build And Run starts a local server; a double-click opens the page from disk, where the browser blocks the files.' } },
      { type: 'code', title: 'A build from a script', lang: 'csharp', run: false, md: `An Editor script that builds the enabled scenes of the scene list for Windows and logs the result: the same build that Build Profiles makes. Put it in a folder called Editor. It adds **Tools > Build Windows** and reads no input. A build server (a computer that makes builds automatically) runs the same method from the command line:

\`\`\`text
Unity.exe -batchmode -quit -projectPath C:/Projects/MyGame -executeMethod BuildScript.BuildWindows -logFile build.log
\`\`\``, code: `using System.Linq;
using UnityEditor;
using UnityEditor.Build.Reporting;
using UnityEngine;

public static class BuildScript
{
    [MenuItem("Tools/Build Windows")]
    public static void BuildWindows()
    {
        string[] scenes = EditorBuildSettings.scenes.Where(s => s.enabled).Select(s => s.path).ToArray();
        var options = new BuildPlayerOptions
        {
            scenes = scenes,
            target = BuildTarget.StandaloneWindows64,
            locationPathName = "Builds/Windows/" + PlayerSettings.productName + ".exe",
            options = BuildOptions.None                 // a release build; BuildOptions.Development for a development one
        };
        BuildReport report = BuildPipeline.BuildPlayer(options);
        Debug.Log("Build " + report.summary.result + ": " + report.summary.totalSize / 1000000 + " MB in "
            + report.summary.totalTime.TotalSeconds.ToString("0") + " s");
    }
}` },
      { type: 'text', title: 'Versions and a release checklist', md: `Give every build that leaves your computer a **version** in Player settings, and use **semantic versioning**: major.minor.patch, such as 1.4.2. Raise:

- the patch number for fixes;
- the minor number for new features that keep saves and settings working;
- the major number for changes that break them.

Reset the numbers after the one you raise, so a new feature takes 1.4.2 to 1.5.0. Players and testers can then say exactly which build they mean, and a save file can record the version that wrote it, as in [the saving lesson](#/concept/game-state-saving).

Before each release:

1. Every scene in the Scene List, the first one at index 0.
2. Development Build off; names, icon and version set.
3. Tests pass, as in [the tests lesson](#/concept/unity-tests).
4. Build, then run it on a clean machine or in a fresh browser, and play from the start to the end.
5. Keep the build out of version control, and tag the commit it was built from with its version.` }
    ],
    when: `- A first build as soon as something is playable, and regular builds from then on, so that platform problems show up early.
- Development builds to profile and debug on the target machine; release builds for players.
- Builds from a script or the command line once you build often, or on a build server.`,
    pitfalls: `- Leaving a scene out of the Scene List, or putting the wrong one at index 0.
- Shipping only the .exe of a Windows build, without its folder.
- Shipping the BurstDebugInformation_DoNotShip folder.
- Opening a Web build by double-clicking index.html, or serving Brotli files without the right headers or HTTPS.
- Changing the company or product name after release, which moves every player's save files.`,
    takeaways: [
      'File > Build Profiles picks the platform, the scenes (index 0 loads first) and Development Build.',
      'Player settings name the game, give it a version and an icon; the names also decide where saves go.',
      'A Windows build is a whole folder, about 100 MB for a small project; a Web build is about 14 MB here, compressed, and must be served.',
      'Use major.minor.patch versions, and build from a script or the command line to make builds repeatable.'
    ],
    quiz: [
      { type: 'mcq', q: 'Where do you choose the platform and the scenes for a build in Unity 6.4?', options: ['File > Build Profiles', 'Edit > Preferences', 'Window > Analysis > Profiler', 'Assets > Create'], answer: 0, explain: 'Build Profiles holds the platforms, the build profiles and their scene lists.' },
      { type: 'fill', q: 'Which index in the Scene List holds the scene that loads first?', answer: ['0'], explain: 'Index 0 loads when the player starts.' },
      { type: 'tf', q: 'A release build should have Development Build ticked, so that players can use the Profiler.', answer: false, explain: 'Development builds are larger and slower; they are for profiling and debugging.' },
      { type: 'mcq', q: 'Which version follows 2.3.7 for a release that adds a new level and keeps old saves working?', options: ['2.4.0', '2.3.8', '3.0.0', '2.4.7'], answer: 0, explain: 'A new feature that keeps compatibility raises the minor number and resets the patch.' },
      { type: 'mcq', q: 'Why might changing the Product Name after release be a problem?', options: ['It changes Application.persistentDataPath, so the game no longer finds the players\' saves', 'It deletes the build', 'It renames every scene', 'It switches the scripting backend'], answer: 0, explain: 'The save folder is named after the company and the product.' },
      { type: 'match', q: 'Match each file of a Web build to what it holds.', pairs: [['Web.wasm.br', 'The engine and your scripts, compiled to WebAssembly'], ['Web.data.br', 'Scenes and assets'], ['Web.loader.js', 'The script the page runs to start loading'], ['index.html', 'The page that hosts the game']], explain: 'The page loads the loader, which downloads the rest.' }
    ],
    problems: [
      {
        id: 'version-bump',
        title: 'Bump the Version',
        difficulty: 'easy',
        prompt: `Write \`bump(version, part)\` for semantic versions of the form \`"major.minor.patch"\`, three whole numbers. \`part\` is \`"major"\`, \`"minor"\` or \`"patch"\`:

- \`"patch"\` raises the last number.
- \`"minor"\` raises the middle number and sets the patch number to 0.
- \`"major"\` raises the first number and sets the other two to 0.

Return the new version as a string.

Example: \`bump("1.4.2", "minor")\` returns \`"1.5.0"\`.`,
        starter: `def bump(version, part):
    major, minor, patch = version.split(".")
    return f"{major}.{minor}.{patch}1"          # glues a 1 on instead of adding, and ignores part`,
        solution: `def bump(version, part):
    major, minor, patch = (int(n) for n in version.split("."))
    if part == "major":
        return f"{major + 1}.0.0"
    if part == "minor":
        return f"{major}.{minor + 1}.0"
    return f"{major}.{minor}.{patch + 1}"`,
        hints: ['Split at the dots and turn each part into an int before adding.', 'Raising a number resets every number to its right.'],
        explain: `Turning the parts into numbers matters: as text, 1.9.9 plus a patch would not become 1.9.10, and versions compared as text put 1.10.0 before 1.9.0. Build scripts often bump the version automatically and write it into PlayerSettings.bundleVersion, so that every build carries a version that no other build has.`,
        tests: [
          { call: 'bump("1.4.2", "patch")', expect: '"1.4.3"' },
          { call: 'bump("1.4.2", "minor")', expect: '"1.5.0"' },
          { call: 'bump("1.4.2", "major")', expect: '"2.0.0"' },
          { name: 'past nine', call: 'bump("0.9.9", "patch")', expect: '"0.9.10"', hidden: true },
          { name: 'a two-digit minor number', call: 'bump("2.10.0", "minor")', expect: '"2.11.0"', hidden: true }
        ]
      }
    ],
    refs: [
      { title: 'Introduction to build profiles (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/build-profiles.html' },
      { title: 'Build Profiles window reference (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/build-profiles-reference.html' },
      { title: 'Player settings (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/class-PlayerSettings.html' },
      { title: 'Windows build settings reference (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/WindowsStandaloneBinaries.html' },
      { title: 'Deploy a Web application (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/webgl-deploying.html' },
      { title: 'BuildPipeline.BuildPlayer (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/BuildPipeline.BuildPlayer.html' }
    ]
  },
  // =====================================================================================
  {
    id: 'touch-mobile',
    branch: 'ship',
    title: 'Phones and Touch Screens',
    short: 'Touch and phones',
    level: 2,
    minutes: 45,
    prereqs: ['input-system', 'ui-basics', 'builds'],
    softPrereqs: ['raycasts', 'profiling-performance'],
    tags: ['touch', 'touchscreen', 'touch screen', 'mobile', 'phone', 'tablet', 'android', 'ios', 'iphone', 'on-screen stick', 'virtual joystick', 'virtual stick', 'OnScreenStick', 'OnScreenButton', 'on-screen controls', 'EnhancedTouch', 'Touch.activeTouches', 'tap', 'swipe', 'pinch', 'gesture', 'tap to move', 'tilt', 'accelerometer', 'safe area', 'Screen.safeArea', 'notch', 'Screen.dpi', 'Canvas Scaler', 'Constant Physical Size', 'Device Simulator', 'TouchSimulation', 'Unity Remote', 'targetFrameRate', 'battery', 'orientation'],
    summary: 'A phone is played with fingers on glass. On-screen sticks and buttons feed the same actions as a gamepad, taps, swipes and pinches come from the touches themselves, and every control is sized in millimetres and kept inside the safe area. The Device Simulator tests most of it before the game reaches a phone.',
    why: `A phone has no keys, no stick and no mouse: only a sheet of glass, and the fingers that touch it cover part of the picture. Controls made for a gamepad need a new form, every button has to fit a thumb on a screen only a few centimetres tall, and the corners and the camera cut-out hide parts of the screen. The Input System, the UI and the Device Simulator cover all of this, and a Web build lets you try the game on your own phone without installing anything new.`,
    objectives: [
      'Choose between an on-screen stick and buttons, tap to move, one touch anywhere, gestures, tilt and plain buttons for a given game',
      'Add on-screen controls that feed the existing Move and Jump actions, and read taps, swipes and pinches from the touches',
      'Size controls in millimetres with Screen.dpi, keep the HUD inside Screen.safeArea, and test in the Device Simulator before building for a phone'
    ],
    sections: [
      { type: 'text', title: 'Six ways to control a game by touch', md: `Every common way to control a game by touch, with when to pick it:

| Way | What the player does | Best for |
| --- | --- | --- |
| **An on-screen stick and buttons** | puts their thumbs on a stick and buttons drawn over the game | action games that also play with a gamepad: platformers, shooters, brawlers |
| **Tap to move** | taps the spot to walk to, or the thing to use | strategy, point-and-click and top-down role-playing games |
| **One touch anywhere** | taps or holds anywhere on the screen | one-button games: tap to jump, hold to fly |
| **Swipes, drags and pinches** | draws gestures on the whole screen | runners that change lanes, puzzle pieces, maps that pan and zoom |
| **Tilt** | turns the phone | steering, rolling a ball |
| **Plain buttons** | taps buttons in the UI | menus, card games, turn-based games |

Many games mix them: a stick to move and a swipe to dodge, or tap to move with buttons for skills. Two questions decide: how many things the player must do at once, and whether their thumbs may cover the action. Drawn controls hide part of the picture and cannot be felt under the thumb, so games designed for touch from the start often use taps and gestures instead of a stick.` },
      { type: 'text', title: 'On-screen sticks and buttons', md: `The Input System's **On-Screen Stick** and **On-Screen Button** components turn UI elements into a pretend gamepad. Each has a **Control Path**, the control it stands in for, such as \`<Gamepad>/leftStick\` or \`<Gamepad>/buttonSouth\`, and the Input System creates one virtual Gamepad for all the on-screen controls that name one. The Move and Jump actions of [the Input System lesson](#/concept/input-system) already have gamepad bindings, so the movement script does not change at all.

To make a stick:

1. Add a Canvas whose Canvas Scaler is set to Scale With Screen Size, as in [the UI lesson](#/concept/ui-basics). Unity adds an Event System with it, which the on-screen controls need: they react to the same pointer events as buttons.
2. Add a UI Image for the stick's knob at the bottom left, and add the **On-Screen Stick** component to it (Add Component > Input).
3. Set its **Control Path** to \`<Gamepad>/leftStick\`.

For a jump button, add **On-Screen Button** to a UI Button and set its Control Path to \`<Gamepad>/buttonSouth\`: it holds that gamepad button down while a finger is on it.

The stick's other settings:

- **Movement Range:** how far the knob may move, in canvas units. The stick reads full strength when the thumb is that far from where the stick measures from, and in between the value is the distance divided by the range. With a Canvas Scaler, a canvas unit is a different number of millimetres on every screen, as the next sections show.
- **Behaviour:** where the stick measures from. The three choices, with when to pick each:
  - **Relative Position With Static Origin**, the default: the stick stays where it is drawn, reads 0 wherever on the knob the thumb lands, and follows the thumb's movement from there. A safe choice for most games.
  - **Exact Position With Static Origin:** the stick measures the thumb against its fixed centre, so a thumb that lands off the centre already moves the character. Best when one touch should push in a direction at once.
  - **Exact Position With Dynamic Origin:** the stick starts wherever the thumb lands inside a larger circle, the **Dynamic Origin Range**. Best for phones, where the player cannot feel where the stick is: the thumb never misses it.
- **Use Isolated Input Actions:** a PlayerInput that switches control schemes when another device is used can cancel the stick in the middle of a drag, because its touches come from the touchscreen while its values go to a gamepad. Tick this if the stick springs back to the centre while the thumb is still down.

The value then passes through the gamepad stick's own deadzone, as a real stick's does: below 0.125 the game reads nothing, and from 0.925 it reads full strength.

One trap in the default actions: Look is bound to \`<Pointer>/delta\` in the Touch scheme too, and a touchscreen is a pointer, so the thumb that steers the stick also turns the camera. Attack is bound to \`<Touchscreen>/primaryTouch/tap\`, so a quick tap anywhere, even on the jump button, attacks. For a game with on-screen controls, remove those two bindings and give Look and Attack controls of their own, such as a second stick on \`<Gamepad>/rightStick\` and a button on \`<Gamepad>/buttonWest\`, which the default Look and Attack actions already read.` },
      { type: 'image', title: 'A stick and two buttons in the editor', src: 'assets/images/unity/touch-mobile-on-screen-stick.png', alt: 'The Unity editor in Play mode: the Hierarchy shows a Canvas with a Safe Area panel holding Stick Base, Stick, Jump Button and Attack Button; the Game view shows a blue capsule on a path, a white stick at the bottom left and round Attack and Jump buttons at the bottom right; the Inspector shows the Stick with On-Screen Stick set to a Movement Range of 120, the Control Path Left Stick [Gamepad] and the Behaviour Relative Position With Static Origin', after: `The knob, Stick, is the UI Image with On-Screen Stick. Its Control Path, \`<Gamepad>/leftStick\`, shows as Left Stick [Gamepad], and its Movement Range is raised from the default 50 to 120, for the reason given in *How far the thumb moves*, below. Stick Base, the ring around it, only shows how far the knob can go: its Raycast Target is off, so it catches no touches. The Jump Button has On-Screen Button with \`<Gamepad>/buttonSouth\`, and the Attack Button with \`<Gamepad>/buttonWest\`. All of them sit in a Safe Area panel, covered further down. The picture was taken in Play mode, which adds DontDestroyOnLoad to the Hierarchy, and the Canvas Renderer and Image are folded to leave room.` },
      { type: 'demo', title: 'Drag the stick', demo: 'virtual-stick' },
      { type: 'code', title: 'How far the thumb moves', md: `The on-screen stick followed by the gamepad deadzone, on a 6.1-inch phone held sideways: 1179 pixels tall at 460 dots per inch, which is 65 mm. With a Canvas Scaler matched to 1080 units of height, a canvas unit is 65 / 1080 of a millimetre.`, code: `import math

def on_screen_stick(dx, dy, movement_range):
    # OnScreenStick: how far the thumb is from where it landed, at most the Movement Range, divided by it
    length = math.hypot(dx, dy)
    if length > movement_range:
        dx, dy = dx * movement_range / length, dy * movement_range / length
    return dx / movement_range, dy / movement_range

def stick_deadzone(x, y, low=0.125, high=0.925):
    # the Stick Deadzone processor on <Gamepad>/leftStick, with the Input System's default min and max
    length = math.hypot(x, y)
    if length < low:
        return 0.0, 0.0
    new_length = 1.0 if length > high else (length - low) / (high - low)
    return x * new_length / length, y * new_length / length

# a 6.1-inch phone held sideways: 1179 pixels tall at 460 dpi, and a Canvas Scaler matched to 1080 units of height
mm_per_unit = 1179 / 460 * 25.4 / 1080

for movement_range in [50, 120]:
    print(f"Movement Range {movement_range}:")
    for moved in [5, 10, 25, 45, 60]:
        x, y = stick_deadzone(*on_screen_stick(moved, 0, movement_range))
        print(f"  thumb {moved:2d} units ({moved * mm_per_unit:.1f} mm) from where it landed: Move reads {x:.2f}")
    full = 0.925 * movement_range
    print(f"  full speed after {full:.1f} units, {full * mm_per_unit:.1f} mm of thumb travel")`, after: `With the default range the whole stick fits in less than 3 mm of thumb movement: a slow walk needs a movement of about a millimetre, and the smallest wobble swings the character from a walk to a run. A range of 120 spreads the same control over 6.7 mm. The right range depends on the game and the screen, so try it on a real phone: if the character reaches full speed before the thumb has really moved, raise the Movement Range. On a tablet 158 mm tall, the same canvas units are more than twice as large.`, predict: { type: 'mcq', q: 'With the default Movement Range of 50, how far does the thumb move on this phone before the character runs at full speed?', options: ['About 3 mm', 'About 7 mm', 'About 15 mm', 'About 46 mm'], answer: 0, explain: 'Full speed comes at 0.925 of the range, 46.25 units, and each unit is 0.06 mm on this phone: 2.8 mm.', expect: ['full speed after 46.2 units, 2.8 mm of thumb travel'] } },
      { type: 'text', title: 'Taps, swipes and pinches', md: `Gestures come from the touches themselves. Two ways to read them, with when to pick each:

- **Actions bound to the touchscreen**, such as \`<Touchscreen>/primaryTouch/press\` and \`<Touchscreen>/primaryTouch/position\`, or \`<Pointer>/press\` and \`<Pointer>/position\`, which a mouse drives too. Best for one finger: a tap to jump, a hold to charge. The Input System counts a touch as a tap when it lasts at most 0.2 s and moves at most 5 pixels.
- **Enhanced touch**, for several fingers at once. Call \`EnhancedTouchSupport.Enable()\`, for example in OnEnable, then read \`Touch.activeTouches\` every frame: one entry for each finger touching the screen, and for each finger that lifted this frame. Each has its \`phase\` (Began, Moved, Stationary, Ended or Canceled), \`screenPosition\`, \`startScreenPosition\`, \`delta\` since the last frame, and its \`startTime\` and \`time\` in seconds. Without the Enable call, \`Touch.activeTouches\` throws an InvalidOperationException.

Every gesture is a rule about those numbers:

| Gesture | The rule | Typical use |
| --- | --- | --- |
| **Tap** | the finger lifts quickly and has hardly moved | select, jump, shoot |
| **Hold** | the finger stays down without moving | charge an attack, open a menu |
| **Swipe** | the finger travels far in a short time | dodge, change lanes, slash |
| **Drag** | the finger moves while it is down, more slowly | move a piece, aim, pan a map |
| **Pinch** | two fingers move apart or together | zoom |
| **Twist** | two fingers turn around each other | turn a map or a piece |

Measure distances in millimetres, not pixels. \`Screen.dpi\` gives the screen's dots per inch, and there are 25.4 mm in an inch. Screen.dpi returns 0 when the screen does not report it, so keep a fallback value; on Android it is the nearest of a few standard densities, close but not exact.` },
      { type: 'code', title: 'Tap, hold or swipe', md: `Five touches, each with where it started and ended in pixels and how long the finger was down, sorted by rules in millimetres: under 2 mm is a tap or a hold, and 10 mm or more within half a second is a swipe. The same five touches on a phone of 460 dpi and on a screen of 96 dpi.`, code: `import math

def gesture(start, end, seconds, dpi):
    dx, dy = end[0] - start[0], end[1] - start[1]
    moved_mm = math.hypot(dx, dy) / dpi * 25.4         # pixels to millimetres
    if moved_mm < 2:                                   # the finger stayed put
        return 'tap' if seconds <= 0.2 else 'hold'
    if moved_mm >= 10 and seconds <= 0.5:              # far and fast: a swipe
        if abs(dx) > abs(dy):
            return 'swipe right' if dx > 0 else 'swipe left'
        return 'swipe up' if dy > 0 else 'swipe down'
    return 'drag'                                      # anything else: a slow or short move

touches = [                      # (start, end) in pixels, and how long the finger was down
    ((500, 300), (503, 302), 0.12),
    ((500, 300), (500, 301), 0.80),
    ((500, 300), (720, 330), 0.18),
    ((500, 300), (540, 300), 0.15),
    ((500, 300), (900, 300), 1.20),
]
for dpi in [460, 96]:
    print(f"{dpi} dpi:", ', '.join(gesture(s, e, t, dpi) for s, e, t in touches))
print(f"The Input System's tap radius, 5 pixels: {5 / 460 * 25.4:.2f} mm at 460 dpi, {5 / 96 * 25.4:.2f} mm at 96 dpi")`, after: `Written in millimetres, the rules treat a thumb's flick the same on every screen. Written in pixels, the 40-pixel move would be a swipe on one screen and a slip of the finger on the other. The last line shows that the Input System's default tap radius of 5 pixels is strict on a phone, under 0.3 mm; you can raise it as **Tap Radius** in Edit > Project Settings > Input System Package > Settings. The thresholds here, 2 mm, 10 mm and half a second, are starting points to tune in playtests, like every number that decides how a game feels.`, predict: { type: 'mcq', q: 'The fourth touch moves 40 pixels to the right in 0.15 s. What is it on each screen?', options: ['A drag on the phone, a swipe right on the 96-dpi screen', 'A swipe right on both', 'A tap on both', 'A swipe right on the phone, a drag on the 96-dpi screen'], answer: 0, explain: '40 pixels is 2.2 mm at 460 dpi, too far for a tap and too short for a swipe, but 10.6 mm at 96 dpi, a full swipe.', expect: ['460 dpi: tap, hold, swipe right, drag, drag', '96 dpi: tap, hold, swipe right, swipe right, drag'] } },
      { type: 'code', title: 'Swipes and a pinch to zoom', lang: 'csharp', run: false, md: `The same rules in Unity, with enhanced touch: a swipe when one finger lifts, and a pinch that zooms an orthographic camera while two fingers are down. The alias on the third line picks the Input System's Touch over the older UnityEngine.Touch of the same name.`, code: `// TouchGestures.cs: swipes with one finger, pinch to zoom with two
using UnityEngine;
using UnityEngine.InputSystem.EnhancedTouch;
using Touch = UnityEngine.InputSystem.EnhancedTouch.Touch;
using TouchPhase = UnityEngine.InputSystem.TouchPhase;

public class TouchGestures : MonoBehaviour
{
    public Camera cam;                                   // an orthographic camera
    public float minSize = 3f, maxSize = 12f;

    void OnEnable() { EnhancedTouchSupport.Enable(); }
    void OnDisable() { EnhancedTouchSupport.Disable(); }

    void Update()
    {
        var touches = Touch.activeTouches;
        if (touches.Count == 1 && touches[0].phase == TouchPhase.Ended) CheckSwipe(touches[0]);
        else if (touches.Count == 2) Pinch(touches[0], touches[1]);
    }

    static float Millimetres(float pixels)
    {
        float dpi = Screen.dpi > 0 ? Screen.dpi : 160f;  // Screen.dpi is 0 when the screen does not say
        return pixels / dpi * 25.4f;
    }

    void CheckSwipe(Touch t)
    {
        Vector2 moved = t.screenPosition - t.startScreenPosition;
        double seconds = t.time - t.startTime;
        if (Millimetres(moved.magnitude) < 10f || seconds > 0.5) return;   // too short or too slow
        if (Mathf.Abs(moved.x) > Mathf.Abs(moved.y))
            Debug.Log(moved.x > 0 ? "swipe right" : "swipe left");
        else
            Debug.Log(moved.y > 0 ? "swipe up" : "swipe down");
    }

    void Pinch(Touch a, Touch b)
    {
        float now = Vector2.Distance(a.screenPosition, b.screenPosition);
        float before = Vector2.Distance(a.screenPosition - a.delta, b.screenPosition - b.delta);
        if (now < 1f || before < 1f) return;
        // fingers twice as far apart: half the size, so the world looks twice as big
        cam.orthographicSize = Mathf.Clamp(cam.orthographicSize * before / now, minSize, maxSize);
    }
}`, after: `The pinch compares the distance between the two fingers now with the distance one frame ago, found by taking each finger's delta away. A ratio, unlike a difference, zooms by the same amount on every screen size. A perspective camera would change its fieldOfView, or move closer, instead of the orthographic size.` },
      { type: 'text', title: 'Tap to move', md: `In strategy and role-playing games the player taps where the character should go. The tap's position becomes a ray into the world, as in [the raycasts lesson](#/concept/raycasts), and the point the ray hits becomes the destination of a NavMeshAgent, as in [the NavMesh lesson](#/concept/navmesh), which finds the way around walls.

A tap on a button must not also send the character to the spot under the button. Two ways to keep them apart, with when to pick each:

- **A catcher behind the HUD:** a transparent UI Image that fills the screen, placed first in the Canvas so that everything else is drawn over it, with a script that handles the tap. The Event System gives each tap to the topmost UI element under the finger, so taps on buttons never reach the catcher, and every other tap does. Best in most games: no checks in your code, and the mouse does the same in the editor.
- **Ask the Event System:** \`EventSystem.current.IsPointerOverGameObject(touchId)\` says whether a touch is over the UI. With the Input System, it answers from the last UI update, which may be the previous frame, so a touch that has just begun can get the wrong answer, and calling it from an action's callback only logs a warning. Use it for checks during a drag rather than at the first touch.` },
      { type: 'code', title: 'A tap catcher that moves the hero', lang: 'csharp', run: false, md: `On the catcher Image. An Image whose colour has an alpha of 0 is invisible but still catches touches, as long as Raycast Target stays ticked.`, code: `// TapToMove.cs: on a transparent Image that fills the screen, first in the Canvas, under the HUD
using UnityEngine;
using UnityEngine.AI;
using UnityEngine.EventSystems;

public class TapToMove : MonoBehaviour, IPointerClickHandler
{
    public NavMeshAgent player;
    public Camera cam;
    public LayerMask ground;

    // Called only for taps (and mouse clicks) that no button above this image took
    public void OnPointerClick(PointerEventData eventData)
    {
        Ray ray = cam.ScreenPointToRay(eventData.position);
        if (Physics.Raycast(ray, out RaycastHit hit, 200f, ground))
            player.SetDestination(hit.point);
    }
}`, after: `OnPointerClick arrives when the finger lifts over the same object it went down on, so a drag that ends elsewhere does not move the hero. For a tap that should act on things rather than ground, such as a chest or an enemy, raycast against their layer first, and choose the nearest one within a few millimetres of the touch instead of only the exact one under it.` },
      { type: 'text', title: 'Tilt', md: `A phone measures how it is held. The **Accelerometer** reports the acceleration it feels in multiples of gravity: lying still, it reads about 1 in total, all of it straight down, and tilting the phone to one side moves part of that into x. Tilted 30 degrees to the right, x reads about 0.5. With the Input System's Compensate Orientation setting, which is on by default, x is the screen's left and right whichever way the phone is held.

Sensors are switched off at the start, to save battery, so turn on the one you use:

\`\`\`csharp
// TiltSteer.cs: steering from -1 to 1 by tilting the phone
using UnityEngine;
using UnityEngine.InputSystem;

public class TiltSteer : MonoBehaviour
{
    public float steer;

    void OnEnable()
    {
        if (Accelerometer.current != null) InputSystem.EnableDevice(Accelerometer.current);
    }

    void OnDisable()
    {
        if (Accelerometer.current != null) InputSystem.DisableDevice(Accelerometer.current);
    }

    void Update()
    {
        if (Accelerometer.current == null) { steer = 0f; return; }    // no sensor, as in the editor
        Vector3 g = Accelerometer.current.acceleration.ReadValue();
        steer = Mathf.Clamp(g.x * 2f, -1f, 1f);                         // full steering at 30 degrees
    }
}
\`\`\`

The **GravitySensor** gives the direction of gravity alone, without the phone's own shaking, and the **Gyroscope** how fast it turns. Tilt is hard to play while lying down or on a moving bus, so offer a stick or buttons as well. The editor usually has no accelerometer: test tilt on a phone, or with the Unity Remote app described below.` },
      { type: 'text', title: 'Controls the size of a finger', md: `A fingertip covers several millimetres of glass, and hides what it presses. Apple's guidelines give 44 by 44 points as the default size of a control on iPhone and iPad, 28 at the very least, with about 12 points of space between controls. Android's ask for at least 48 by 48 dp. A dp is about one pixel at 160 dots per inch, so 48 dp is about 7.6 mm, and 44 points come to a similar size on an iPhone. Those are sizes for buttons pressed while looking at them; the controls of an action game, pressed fast and without looking, deserve more room.

A size in millimetres becomes pixels with the screen's density:

$$ pixels = mm × dpi / 25.4 $$
:::where
pixels — the size on the screen, in pixels
mm — the size you want, in millimetres
dpi — the screen's dots per inch, from Screen.dpi
25.4 — millimetres in an inch
:::

The Canvas Scaler's three UI Scale Modes, and what each means for a finger:

- **Constant Pixel Size:** every element is as many pixels as you set. On a sharp phone a 100-pixel button is about 5 mm.
- **Scale With Screen Size:** the layout keeps its proportions, as in [the UI lesson](#/concept/ui-basics), so a button is always the same fraction of the screen, and its size in millimetres follows the size of the screen.
- **Constant Physical Size:** sizes are in a physical unit such as millimetres or points, converted with Screen.dpi; when the screen does not report one, the **Fallback Screen DPI** of 96 is used. Best when controls must stay finger-sized on every screen, though the layout no longer stretches with the screen.

A good habit: keep Scale With Screen Size for the layout, and check every control's size in millimetres on the smallest screen you support.` },
      { type: 'chart', title: 'One button on five screens', md: `A button 100 units wide on a Canvas with a 1920 × 1080 Reference Resolution, on five screens held sideways, in millimetres. The dashed line is Android's 48 dp.`, chart: { kind: 'bar', x: ['24-inch monitor', '14-inch laptop', '10.9-inch tablet', '6.1-inch phone', '5.4-inch phone'], series: [{ name: 'Constant Pixel Size, 100 pixels', y: [27.7, 15.7, 9.6, 5.5, 5.3] }, { name: 'Scale With Screen Size, Match 1', y: [27.7, 17.5, 14.6, 6.0, 5.3] }], xLabel: 'Screen', yLabel: 'Button width (mm)', yMin: 0, hlines: [{ y: 7.6, label: '48 dp' }] }, after: `A button that is a comfortable 28 mm on the monitor where the game was made shrinks to 5 or 6 mm on a phone in both modes, below Android's 7.6 mm. Scale With Screen Size helps on the tablet, but a phone held sideways is simply short: its 1080 units of height are squeezed into 57 to 65 mm. To reach 7.6 mm a control needs 127 units on the 6.1-inch phone and 143 on the 5.4-inch one, at this reference resolution. Numbers from tools/charts/touch_sizes.py.` },
      { type: 'text', title: 'The safe area', md: `Phones are not quite rectangles. Rounded corners, the cut-out for the front camera and the bar for going home cover parts of the screen, and anything drawn there may be hidden or hard to touch. \`Screen.safeArea\` is the part that is fully usable: a Rect in pixels, measured from the bottom-left corner of the screen. It changes when the phone turns, and on a screen with nothing in the way it is the whole screen.

Let the game's picture fill the whole screen, so that the world reaches the edges, but keep the HUD, the buttons and the stick inside the safe area. The usual way is one panel under the Canvas, fitted to the safe area by a small script, with everything else inside it.` },
      { type: 'code', title: 'A HUD inside the safe area', lang: 'csharp', run: false, md: `On a panel that fills the Canvas; put the HUD's elements inside it. Anchors are fractions of the parent from (0, 0) at the bottom left to (1, 1) at the top right, the same corner Screen.safeArea starts from, so the script only divides by the screen's size.`, code: `// SafeArea.cs: on a full-screen panel under the Canvas. Put the HUD inside this panel.
using UnityEngine;

[RequireComponent(typeof(RectTransform))]
public class SafeArea : MonoBehaviour
{
    RectTransform panel;
    Rect applied;
    Vector2Int size;

    void Awake()
    {
        panel = GetComponent<RectTransform>();
        Apply();
    }

    void Update()
    {
        // the safe area changes when the phone turns
        if (Screen.safeArea != applied || Screen.width != size.x || Screen.height != size.y) Apply();
    }

    void Apply()
    {
        applied = Screen.safeArea;
        size = new Vector2Int(Screen.width, Screen.height);
        Vector2 min = applied.min, max = applied.max;          // pixels, from the bottom-left corner
        panel.anchorMin = new Vector2(min.x / size.x, min.y / size.y);
        panel.anchorMax = new Vector2(max.x / size.x, max.y / size.y);
        panel.offsetMin = Vector2.zero;                         // the panel's edges sit on its anchors
        panel.offsetMax = Vector2.zero;
    }
}`, after: `The Device Simulator draws the safe area of the phone it shows, so you can check the HUD without one. UI Toolkit measures from the top-left corner instead, so a UI Toolkit HUD has to turn the rectangle upside down before using it.` },
      { type: 'image', title: 'The HUD on a simulated phone', src: 'assets/images/unity/touch-mobile-device-simulator.png', alt: 'The Device Simulator showing iOS Notch Device (1170x2532) turned on its side with the notch on the right: the game fills the whole screen, a yellow line marks the safe area, and the stick and the Attack and Jump buttons sit inside the line', after: `The same scene in Play mode, in the Device Simulator: the drop-down at the top left is switched from Game to Simulator, the device is iOS Notch Device, one of the generic phones and tablets that come with Unity, turned on its side with Rotate, and Safe Area draws the yellow line. SafeArea.cs has fitted the HUD's panel to that line, so the stick and the buttons keep clear of the notch and the rounded corners, while the path and the grass still reach the edges of the screen.` },
      { type: 'text', title: 'Testing without a phone', md: `Most of a touch game can be tested in the editor. Every common way, with when to pick it:

- **The Device Simulator.** In the Game view's drop-down at the top left, switch from Game to Simulator, or open **Window > General > Device Simulator**. It shows the game on a chosen phone or tablet, at its resolution, with its corners and cut-out; **Rotate** turns the device, and **Safe Area** draws a line around the safe area. In Play mode the mouse becomes one finger. Best for layouts, the safe area and simple touch. It does not simulate the phone's speed, its graphics, its gyroscope, or a second finger.
- **Touch simulation.** \`TouchSimulation.Enable()\` in a script, or **Simulate Touch Input From Mouse or Pen** in the Options menu of the Input Debugger (**Window > Analysis > Input Debugger**), turns the mouse into a touchscreen in the ordinary Game view. Best for testing touch code, such as enhanced touch, without switching views.
- **Unity Remote.** The Unity Remote 5 app, on a phone connected by USB, sends the phone's touches and sensors to the editor and shows the Game view on the phone at a low frame rate. Choose the phone in **Edit > Project Settings > Editor**, under Unity Remote; an Android phone needs the Android SDK on the computer and USB debugging turned on. Best for several fingers and tilt without a build. The game still runs on the computer, so it says nothing about speed.
- **A build on the phone.** The only test of speed, heat, battery and the real feel of the controls under a thumb. Do it early, and again whenever the game grows.` },
      { type: 'text', title: 'Frame rate, battery and heat', md: `A phone runs on a battery and has no fan. On Android and iOS, a game that leaves \`Application.targetFrameRate\` at its default of -1 renders at a fixed 30 frames per second, to save power. For 60, ask for it once, at the start:

\`\`\`csharp
void Awake()
{
    Application.targetFrameRate = 60;   // Android and iOS run at 30 unless asked
}
\`\`\`

The choice, with when to pick each:

- **30 frames per second:** 33.3 ms for each frame, and about half the work. Best for slow games, puzzles and long play on a battery.
- **60:** 16.7 ms for each frame. Best for fast action, where smoother motion and a shorter wait from touch to picture matter.
- **Switching as you go:** 60 while playing, 30 in menus and while paused.

Twice the frames is about twice the work, so more battery and more heat, and a phone that gets hot slows itself down to cool off: a game that holds 60 for the first minutes can drop later. Measure on the phone with the Profiler, as in [the profiling lesson](#/concept/profiling-performance), for at least as long as a real session lasts. On the Web platform the default works differently: there, -1 renders at the display's own refresh rate.` },
      { type: 'text', title: 'Getting it onto a phone', md: `Three ways to play the game on a real phone, with when to pick each:

- **A Web build in the phone's browser.** Nothing new to install: build for the Web as in [the builds lesson](#/concept/builds), upload it, and open its address on the phone. Unity 6.4's Web platform supports Safari 15 and newer on iPhone and iPad, and Chrome 58 and newer on Android; Safari 18.2 and newer allow a web page more memory. Best for trying the game early and sharing it with testers, as long as it fits in a browser's memory.
- **Android.** Add the **Android Build Support** module in Unity Hub, with **OpenJDK** and **Android SDK & NDK Tools**. On the phone, turn on the developer options and **USB debugging**, connect it by USB, choose it as the **Run Device** in File > Build Profiles, and press **Build And Run**: Unity builds the app, installs it and starts it. Best for testing speed and heat on a real device, and for publishing on Android.
- **iOS.** Add the **iOS Build Support** module. Unity writes an Xcode project, and Xcode, which runs only on macOS, builds it into the app; Build And Run on a Mac also installs it on a connected iPhone. Without a Mac, Unity Build Automation can build it in the cloud.

Which ways the screen may turn is set in the Player settings, under **Resolution and Presentation**: **Default Orientation** is Portrait, Portrait Upside Down, Landscape Right, Landscape Left or Auto Rotation, and with Auto Rotation, **Allowed Orientations for Auto Rotation** lists the ones the game accepts. For a game with a stick and buttons, allow both landscape orientations, so that players can hold the phone either way round.` },
      { type: 'text', title: 'Unrealistic on purpose', md: `Touch games bend reality to make up for the glass:

- **Touch areas larger than the picture.** A finger hides what it presses and lands a little off. Make each button's touch area bigger than the button drawn: put the Button on a larger, transparent Image, and draw the visible picture as its child with **Raycast Target** unticked, so that the picture never takes the touch itself.
- **A stick that comes to the thumb.** A real stick stays where it is built. Exact Position With Dynamic Origin puts the stick wherever the thumb lands, so the player never misses it.
- **Taps that find what you meant.** Instead of only the object exactly under the finger, pick the nearest thing that can be tapped within a few millimetres of it.
- **Aim that helps.** A thumb on glass aims less precisely than a mouse. Aim assist, as in [the aiming lesson](#/concept/trig-aiming), pulls the aim towards targets, and some mobile shooters fire by themselves while the crosshair is on an enemy.
- **Gestures with generous rules.** A swipe 30 degrees off its direction still counts, because the larger of the two movements decides, and a tap may slide a little.` },
      { type: 'check', question: { type: 'tf', q: 'An On-Screen Stick with the Control Path `<Gamepad>/leftStick` moves the character through the same Move action as a real gamepad, with no change to the movement script.', answer: true, explain: 'The on-screen controls create a virtual Gamepad, and Move already has a binding to its left stick. The value even passes through the same stick deadzone.' } }
    ],
    when: `- Use an on-screen stick and buttons for action games that also play with a gamepad, tap to move for strategy and role-playing games, one touch anywhere for one-button games, gestures for runners, puzzles and maps, tilt for steering, and plain buttons for menus and turn-based games.
- Use Exact Position With Dynamic Origin when the player cannot look at the stick, and Relative Position With Static Origin when it should stay where it is drawn.
- Read one finger through actions, and several fingers, swipes and pinches through enhanced touch.
- Test layouts and the safe area in the Device Simulator, touch code with touch simulation, several fingers and tilt with Unity Remote, and speed and heat in a build on a phone.`,
    pitfalls: `- A Movement Range left at 50, which on a phone puts the whole stick inside 3 mm of thumb travel.
- The default actions' Look and Attack bindings for touch, which turn the camera with the stick's thumb and attack on every tap.
- Buttons sized in pixels, or checked only on a monitor, which shrink to about 5 mm on a phone.
- A HUD outside Screen.safeArea, under the camera cut-out or the rounded corners.
- Thresholds for taps and swipes in pixels, which mean less than a millimetre on a sharp phone.
- Reading Touch.activeTouches without calling EnhancedTouchSupport.Enable(), which throws an exception.
- Dividing by Screen.dpi without a fallback, when it returns 0.
- A tap on a button that also sends the character to the spot under it.
- Judging speed in the editor: the Device Simulator does not simulate the phone's performance.`,
    takeaways: [
      'On-Screen Stick and On-Screen Button feed a virtual gamepad, so the existing Move and Jump actions work unchanged.',
      'Movement Range is in canvas units: on a phone held sideways, the default 50 is under 3 mm of thumb travel.',
      'Read several fingers with EnhancedTouchSupport.Enable() and Touch.activeTouches, and measure gestures in millimetres with Screen.dpi.',
      'Size controls in millimetres, at least about 7.6 mm (48 dp), and keep the HUD inside Screen.safeArea.',
      'Test layouts in the Device Simulator and speed only on a phone; Android and iOS run at 30 frames per second unless the game asks for more.'
    ],
    quiz: [
      { type: 'mcq', q: 'A game moves its hero with the Move action, which has a binding to `<Gamepad>/leftStick`. What does a touch version need?', options: ['An On-Screen Stick with the Control Path `<Gamepad>/leftStick`, and no change to the movement script', 'A new movement script that reads Touch.activeTouches', 'A second Move action bound to `<Touchscreen>/primaryTouch/position`', 'The Touch control scheme selected in the movement script'], answer: 0, explain: 'The on-screen controls create a virtual Gamepad, so the existing binding to its left stick picks the stick up.' },
      { type: 'fill', q: 'A phone held sideways is 60 mm tall, and the Canvas Scaler matches 1080 units of height. How many millimetres from where it landed must the thumb move to reach the edge of a Movement Range of 90 units?', answer: ['5', '5.0'], display: '5', explain: 'Each unit is 60 / 1080 mm, so 90 units are 90 × 60 / 1080 = 5 mm. Full speed comes a little earlier, at 0.925 of that: 4.6 mm.' },
      { type: 'mcq', q: 'Players cannot see the stick under their thumb, and keep missing it. Which Behaviour helps?', options: ['Exact Position With Dynamic Origin', 'Relative Position With Static Origin', 'Exact Position With Static Origin', 'Use Isolated Input Actions'], answer: 0, explain: 'With a dynamic origin, the stick starts wherever the thumb lands inside the Dynamic Origin Range, so there is nothing to miss.' },
      { type: 'tf', q: 'Screen.safeArea is measured from the top-left corner of the screen, so a uGUI panel has to turn it upside down before setting its anchors.', answer: false, explain: 'It is measured in pixels from the bottom-left corner, the same corner a RectTransform\'s anchors start from, so dividing by the screen\'s width and height is enough. UI Toolkit, which measures from the top, is the one that needs it turned over.' },
      { type: 'mcq', q: 'An Android game leaves Application.targetFrameRate at -1. How fast does it render on the phone?', options: ['30 frames per second', 'At the display\'s refresh rate, often 60 or more', 'As fast as the phone can', '24 frames per second'], answer: 0, explain: 'On Android and iOS the default renders at a fixed 30 frames per second to save power. Set targetFrameRate to 60 to ask for more.' },
      { type: 'order', q: 'Put the steps of an on-screen stick that moves the hero in order.', items: ['Add a Canvas with a Canvas Scaler, and the Event System that comes with it', 'Add a UI Image at the bottom left for the knob', 'Add the On-Screen Stick component to the Image', 'Set its Control Path to `<Gamepad>/leftStick`', 'Raise the Movement Range until the stick feels right on a real phone'], explain: 'The stick needs the Canvas and the Event System for its pointer events, and the Control Path decides which gamepad control it feeds. The range can only be judged under a real thumb.' }
    ],
    problems: [
      {
        id: 'virtual-stick',
        title: 'The Virtual Stick',
        difficulty: 'medium',
        prompt: `Write \`virtual_stick(landed, thumb, movement_range)\`: what Move reads from an On-Screen Stick set to Relative Position With Static Origin, after the gamepad stick's deadzone. \`landed\` is where the thumb first touched and \`thumb\` where it is now, both \`(x, y)\` in canvas units.

1. The offset is \`thumb - landed\`. If it is longer than \`movement_range\`, shorten it to exactly \`movement_range\`, in the same direction.
2. Divide it by \`movement_range\`: the raw value, at most 1 long.
3. Apply the stick deadzone, min 0.125 and max 0.925, to its length. Below 0.125 the result is \`(0.0, 0.0)\`; above 0.925 the length becomes 1; in between it becomes \`(length - 0.125) / 0.8\`. The direction never changes.
4. Return \`(x, y)\` with each part rounded to 3 decimals.

Example: \`virtual_stick((100, 100), (125, 100), 50)\` returns \`(0.469, 0.0)\`: the raw value is 0.5 long, and (0.5 - 0.125) / 0.8 = 0.46875.`,
        starter: `def virtual_stick(landed, thumb, movement_range):
    x = (thumb[0] - landed[0]) / movement_range     # no limit: a long drag gives more than 1
    y = (thumb[1] - landed[1]) / movement_range
    return (round(x, 3), round(y, 3))               # and no deadzone yet`,
        solution: `import math

def virtual_stick(landed, thumb, movement_range):
    dx = thumb[0] - landed[0]
    dy = thumb[1] - landed[1]
    length = math.hypot(dx, dy)
    if length > movement_range:                  # the knob stops at the edge of its range
        dx, dy = dx * movement_range / length, dy * movement_range / length
    x, y = dx / movement_range, dy / movement_range
    raw = math.hypot(x, y)
    if raw < 0.125:                              # inside the deadzone
        return (0.0, 0.0)
    new = 1.0 if raw > 0.925 else (raw - 0.125) / (0.925 - 0.125)
    return (round(x * new / raw, 3), round(y * new / raw, 3))`,
        hints: ['Shorten the offset only when it is longer than the range: multiply both parts by movement_range / length, which keeps the direction.', 'The deadzone works on the length of the raw value, not on x and y separately: find the new length, then scale x and y by new / raw.', 'Check the deadzone before dividing by the raw length, so that a thumb that has not moved never divides by zero.'],
        explain: `This is OnScreenStick.MoveStick followed by the Stick Deadzone processor on the gamepad's left stick, the path every value of an on-screen stick takes before Move reads it. The clamp stops the knob at the edge of its range, and the deadzone then turns lengths from 0.125 to 0.925 into 0 to 1 without changing the direction, as on a real gamepad. In a game, Movement Range is the number to tune: its canvas units become millimetres under the thumb.`,
        tests: [
          { call: 'virtual_stick((100, 100), (127, 100), 50)', expect: '(0.519, 0.0)' },
          { call: 'virtual_stick((100, 100), (103, 104), 50)', expect: '(0.0, 0.0)' },
          { call: 'virtual_stick((0, 0), (0, -200), 50)', expect: '(0.0, -1.0)' },
          { name: 'a diagonal inside the range', call: 'virtual_stick((0, 0), (30, 40), 110)', expect: '(0.247, 0.33)', hidden: true },
          { name: 'just past the deadzone max', call: 'virtual_stick((10, 10), (10, 57), 50)', expect: '(0.0, 1.0)', hidden: true },
          { name: 'to the left with a larger range', call: 'virtual_stick((500, 200), (430, 200), 120)', expect: '(-0.573, 0.0)', hidden: true },
          { name: 'a long diagonal drag', call: 'virtual_stick((0, 0), (-90, 90), 100)', expect: '(-0.707, 0.707)', hidden: true },
          { name: 'just outside the deadzone', call: 'virtual_stick((40, 60), (40, 64), 30)', expect: '(0.0, 0.01)', hidden: true }
        ]
      }
    ],
    refs: [
      { title: 'On-screen controls (Input System 1.19 manual)', url: 'https://docs.unity3d.com/Packages/com.unity.inputsystem@1.19/manual/OnScreen.html' },
      { title: 'Touch support, with enhanced touch and touch simulation (Input System 1.19 manual)', url: 'https://docs.unity3d.com/Packages/com.unity.inputsystem@1.19/manual/Touch.html' },
      { title: 'Sensors (Input System 1.19 manual)', url: 'https://docs.unity3d.com/Packages/com.unity.inputsystem@1.19/manual/Sensors.html' },
      { title: 'Screen.safeArea (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/Screen-safeArea.html' },
      { title: 'Screen.dpi (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/Screen-dpi.html' },
      { title: 'Application.targetFrameRate (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/Application-targetFrameRate.html' },
      { title: 'The Device Simulator (Unity manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/device-simulator-introduction.html' },
      { title: 'The Canvas Scaler (Unity UI 2.0 manual)', url: 'https://docs.unity3d.com/Packages/com.unity.ugui@2.0/manual/script-CanvasScaler.html' },
      { title: 'Unity Remote (Unity manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/UnityRemote5.html' },
      { title: 'Getting started with Android (Unity manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/android-getting-started.html' },
      { title: 'Accessibility: control sizes (Apple Human Interface Guidelines)', url: 'https://developer.apple.com/design/human-interface-guidelines/accessibility' },
      { title: 'Make apps more accessible: touch target sizes (Android developers)', url: 'https://developer.android.com/guide/topics/ui/accessibility/apps' }
    ]
  },

  // =====================================================================================
  {
    id: 'unity-tests',
    branch: 'ship',
    title: 'Tests with the Unity Test Framework',
    short: 'Tests',
    level: 3,
    minutes: 45,
    prereqs: ['debugging', 'cs-classes'],
    tags: ['testing', 'unit test', 'Unity Test Framework', 'Test Runner', 'NUnit', '[Test]', '[TestCase]', '[UnityTest]', 'Edit Mode tests', 'Play Mode tests', 'assembly definition', 'asmdef', 'Assert', 'boundary values', 'regression', 'command line', 'continuous integration'],
    summary: 'An automated test runs a piece of the game and checks the result, so that a rule broken by a later change is caught at once instead of by players. The Unity Test Framework runs NUnit tests from the Test Runner window: Edit Mode tests check plain rules such as damage formulas in milliseconds, and Play Mode tests, written as coroutines with [UnityTest], let frames and physics run. Tests live in their own assembly that references the game\'s code, and the same tests run from the command line on every build.',
    why: `Every change to a game can break something that used to work, and nobody replays the whole game after each change. A few dozen tests of the rules that matter, damage, scoring, saving, the state machine, run in seconds and catch those breaks the moment they happen. They also make bigger changes less frightening, because the tests say what still works.`,
    objectives: [
      'Write Edit Mode tests for game rules with [Test], [TestCase] and Assert',
      'Write a Play Mode test that lets frames and physics run with [UnityTest]',
      'Set up test assemblies that reference the game\'s code, and run tests from the Test Runner and the command line',
      'Choose test cases at the boundaries where bugs hide'
    ],
    sections: [
      { type: 'text', title: 'What a test is', md: `An automated **test** is a small method that sets up a situation, runs a piece of the game's code and checks the result with an **assert**. If the assert fails, the test fails and says what it expected and what it got. A **unit test** checks one rule on its own, such as how armor reduces damage; together, tests pin down what the code is supposed to do.

The **Unity Test Framework**, included with the Editor, runs tests written with **NUnit**, the usual C# test library, and adds Unity's own kind of test. Open the **Test Runner** with **Window > General > Test Runner**: it lists every test, runs them, and shows each one green when it passes and red when it fails, with the failure's message and stack trace.

There are two kinds:

| Kind | Runs | Good for |
| --- | --- | --- |
| Edit Mode tests | in the Editor, without entering Play mode, in milliseconds | rules in plain C#: damage, scores, inventories, save data, state machines |
| Play Mode tests | in Play mode, frame by frame, or in a built player | things that need frames, physics, scenes or MonoBehaviour messages |` },
      { type: 'code', title: 'A rule, a bug and six tests', md: `A damage rule, a copy with a bug in it, and a table of tests run against both, which is what a test framework does.`, code: `# The damage rule of a game, a buggy copy of it, and the table of tests that tells them apart.
def damage(attack, armor, critical):
    reduction = min(armor / 100, 0.75)              # armor takes away up to 75% of the damage
    hit = attack * (1 - reduction) * (2 if critical else 1)
    return max(1, round(hit))                       # every hit does at least 1

def damage_buggy(attack, armor, critical):
    hit = attack * (1 - armor / 100) * (2 if critical else 1)   # forgot the 75% cap
    return max(1, round(hit))

tests = [                                           # name, arguments, expected result
    ("no armor", (20, 0, False), 20),
    ("critical hit", (20, 0, True), 40),
    ("half armor", (20, 50, False), 10),
    ("armor at the cap", (20, 75, False), 5),
    ("armor above the cap", (20, 200, False), 5),
    ("at least one", (1, 90, False), 1),
]
for rule in (damage, damage_buggy):
    failed = [name for name, args, expected in tests if rule(*args) != expected]
    print(f"{rule.__name__}: {len(tests) - len(failed)} passed, {len(failed)} failed {failed}")`, after: `Five of the six tests pass on the buggy copy too. Only the test with armor beyond the cap catches the missing cap, where the buggy rule lets armor go past 100% and the "at least 1" rule hides the result. That is the pattern to remember: bugs live at the edges, at the cap, at zero, at the first and last item, so put test cases on both sides of every edge.`, predict: { type: 'mcq', q: 'Which of the six tests fails for the buggy copy, which forgot the 75% cap?', options: ['armor above the cap', 'armor at the cap', 'half armor', 'Every test fails'], answer: 0, explain: 'At 75 armor both versions remove 75%; only beyond the cap do they differ.', expect: ['damage_buggy: 5 passed, 1 failed [\'armor above the cap\']'] } },
      { type: 'text', title: 'Test assemblies', md: `Tests live in a **test assembly**: a folder with an **assembly definition** (.asmdef) file that references NUnit and the test runner, so that the test code is compiled separately and left out of builds. **Assets > Create > Testing > Test Assembly Folder** makes one, a Tests folder whose Tests.asmdef references nunit.framework.dll, UnityEngine.TestRunner and UnityEditor.TestRunner; **Assets > Create > Testing > C# Test Script** adds a test script to it.

One catch: scripts without an assembly definition go into the default assembly, Assembly-CSharp, and **an assembly definition cannot reference Assembly-CSharp**. So the game code under test needs its own assembly definition, such as a Rules.asmdef in the folder of the rules, made with **Assets > Create > Scripting > Assembly Definition**, and the test assembly lists it under **Assembly Definition References**.

A test assembly whose only platform is the Editor holds Edit Mode tests. One that can run on other platforms holds Play Mode tests, which can also run inside a built player.` },
      { type: 'code', title: 'The rule in C#', lang: 'csharp', run: false, md: `The damage rule as plain C#, in a folder with its own assembly definition called Rules, so that tests can reference it. It has no MonoBehaviour and no scene, which makes it quick to test.`, code: `using UnityEngine;

public static class DamageRules
{
    // Armor takes away a share of the damage, up to 75%; a critical hit doubles it; every hit does at least 1.
    public static int Damage(int attack, int armor, bool critical)
    {
        float reduction = Mathf.Min(armor / 100f, 0.75f);
        float damage = attack * (1f - reduction) * (critical ? 2f : 1f);
        return Mathf.Max(1, Mathf.RoundToInt(damage));
    }
}` },
      { type: 'code', title: 'Edit Mode tests', lang: 'csharp', run: false, md: `The same six checks as NUnit tests, in the Tests folder. \`[Test]\` marks a test; \`[TestCase]\` runs one test method with several sets of arguments, each shown as its own test in the Test Runner.`, code: `using NUnit.Framework;

public class DamageRulesTests
{
    [Test]
    public void NoArmorDealsFullDamage() => Assert.AreEqual(20, DamageRules.Damage(20, 0, false));

    [Test]
    public void CriticalHitDoublesDamage() => Assert.AreEqual(40, DamageRules.Damage(20, 0, true));

    [TestCase(20, 50, 10)]
    [TestCase(20, 75, 5)]
    [TestCase(20, 200, 5)]      // beyond the cap, a quarter still gets through
    public void ArmorReducesDamage(int attack, int armor, int expected) =>
        Assert.AreEqual(expected, DamageRules.Damage(attack, armor, false));

    [Test]
    public void EveryHitDoesAtLeastOne() => Assert.AreEqual(1, DamageRules.Damage(1, 90, false));
}` },
      { type: 'image', title: 'The Test Runner after Run All', src: 'assets/images/unity/unity-tests-test-runner.png', alt: "The Test Runner window on its EditMode tab after Run All: a tree from UnityAtlasShots and Tests.dll down to DamageRulesTests with six green ticks, ArmorReducesDamage(20,50,10), ArmorReducesDamage(20,75,5), ArmorReducesDamage(20,200,5), CriticalHitDoublesDamage, EveryHitDoesAtLeastOne and NoArmorDealsFullDamage, and the counters at the top right reading 6 passed and 0 failed.", after: `These tests, with the rule above, in the course's screenshot project in Unity 6.4. Each [TestCase] of ArmorReducesDamage is listed as a test of its own, with its arguments in brackets, and all six passed. The PlayMode tab holds the Play Mode test below, which passed as well.` },
      { type: 'code', title: 'A Play Mode test', lang: 'csharp', run: false, md: `A Play Mode test is a coroutine marked \`[UnityTest]\`: each \`yield\` lets the game run, so physics, Update and Start happen as they would in play. This one drops a ball and checks that gravity pulled it down by more than a metre in half a second, about 1.2 m in theory. It goes in a test assembly that can run in Play mode.`, code: `using System.Collections;
using NUnit.Framework;
using UnityEngine;
using UnityEngine.TestTools;

public class FallingTests
{
    [UnityTest]
    public IEnumerator BallFallsUnderGravity()
    {
        var ball = GameObject.CreatePrimitive(PrimitiveType.Sphere);
        ball.AddComponent<Rigidbody>();
        float start = ball.transform.position.y;

        yield return new WaitForSeconds(0.5f);                    // let physics run for half a second

        Assert.Less(ball.transform.position.y, start - 1f);       // fell by more than 1 m
        Object.Destroy(ball);
    }
}` },
      { type: 'check', question: { type: 'mcq', q: 'A test assembly cannot see the class it should test, which sits in Assets/Scripts with no assembly definition. What fixes it?', options: ['Give the scripts their own assembly definition and reference it from the test assembly', 'Move the test into Assets/Scripts without an assembly definition', 'Mark the class [Test]', 'Run the tests in Play mode'], answer: 0, explain: 'Assembly definitions cannot reference Assembly-CSharp, so the code under test needs an assembly of its own.' } },
      { type: 'text', title: 'Running tests everywhere', md: `In the Test Runner, **Run All** runs every test of the tab, and a right-click runs one test or a group. Tests also run from the command line, without opening the Editor's window, which is how a build server checks every change:

\`\`\`text
Unity.exe -batchmode -projectPath C:/Projects/MyGame -runTests -testPlatform EditMode -testResults results.xml
\`\`\`

\`-testPlatform\` is EditMode, PlayMode, or a platform to build a player for and run the Play Mode tests on it; \`-testResults\` names the NUnit XML file with every result, and \`-testFilter\` picks tests by name. Running the tests on every commit, **continuous integration**, catches a break within minutes of the change that caused it, while the change is still fresh in mind.

What to test first: the rules whose mistakes cost most and are hard to see in play, such as damage and economy formulas, save and load, and state machines. When a bug is found, first write a test that fails because of it, then fix it: the test keeps it from coming back, a **regression test**.` },
      { type: 'check', question: { type: 'mcq', q: 'Which attribute makes a test a coroutine that can wait for frames?', options: ['[UnityTest]', '[Test]', '[TestCase]', '[SerializeField]'], answer: 0, explain: '[UnityTest] tests return IEnumerator and yield to let the game run.' } }
    ],
    when: `- Edit Mode tests for every rule in plain C#: formulas, inventories, save data, state machines.
- Play Mode tests for behaviour that needs frames: physics, coroutines, scene setup, timing.
- A regression test for every bug you fix, written to fail before the fix.
- Command-line runs on a build server for every commit, once a team grows past one person.`,
    pitfalls: `- Game code in Assembly-CSharp, which test assemblies cannot reference.
- Testing only the middle of a range and never its edges, where the bugs are.
- Play Mode tests that depend on the frame rate or on luck, and fail now and then.
- Tests that check how code works inside rather than what it promises, so that every refactor breaks them.
- Putting game rules inside MonoBehaviours where they cannot be tested without a scene.`,
    takeaways: [
      'Edit Mode tests check plain rules in milliseconds; Play Mode tests let frames and physics run with [UnityTest].',
      'Tests live in a test assembly, which must reference an assembly definition holding the code under test.',
      'Put test cases on both sides of every edge: caps, zero, first and last items.',
      'Run tests from the command line on every change, and add a regression test for every fixed bug.'
    ],
    quiz: [
      { type: 'mcq', q: 'Where do you open the list of tests and run them?', options: ['Window > General > Test Runner', 'File > Build Profiles', 'Window > Analysis > Profiler', 'Edit > Project Settings > Editor'], answer: 0, explain: 'The Test Runner lists Edit Mode and Play Mode tests in two tabs.' },
      { type: 'tf', q: 'An Edit Mode test can check a damage formula without entering Play mode.', answer: true, explain: 'Plain C# rules need no frames, so they run in the Editor in milliseconds.' },
      { type: 'fill', q: 'Which command-line argument makes Unity run the tests of a project?', answer: ['-runTests', 'runTests', '-runtests'], explain: 'With -testPlatform and -testResults, it runs the tests and writes an XML report.' },
      { type: 'mcq', q: 'A cap at 75% armor is tested with armor 0, 50 and 75 only. What is missing?', options: ['A case above 75, on the other side of the cap', 'A case with armor 25', 'A Play Mode test', 'Nothing: three cases are enough'], answer: 0, explain: 'Only a value beyond the cap checks that the cap works.' },
      { type: 'mcq', q: 'What is a regression test?', options: ['A test written for a fixed bug, so that it cannot come back unnoticed', 'A test that runs slower over time', 'A test of the newest feature only', 'A test that is allowed to fail'], answer: 0, explain: 'It fails before the fix and passes after, and keeps passing as long as the bug stays fixed.' },
      { type: 'match', q: 'Match each attribute or call to its job.', pairs: [['[Test]', 'A plain test method'], ['[TestCase(20, 50, 10)]', 'The same test with these arguments'], ['[UnityTest]', 'A test that yields to let frames run'], ['Assert.AreEqual', 'Fail unless the two values are equal']], explain: 'Together they cover most tests a game needs.' }
    ],
    problems: [
      {
        id: 'tiny-test-runner',
        title: 'A Tiny Test Runner',
        difficulty: 'easy',
        prompt: `Write \`run_tests(fn, cases)\` that runs a function against a table of test cases and returns the names of the cases that fail, in the order of the table.

- Each case is a tuple \`(name, args, expected)\`, where \`args\` is a tuple of arguments.
- A case passes when \`fn(*args) == expected\`.
- A case whose call raises an exception fails too, and the run carries on with the next case.

Example: \`run_tests(lambda a, b: a + b, [("adds", (2, 3), 5), ("wrong", (2, 2), 5)])\` returns \`["wrong"]\`.`,
        starter: `def run_tests(fn, cases):
    return [name for name, args, expected in cases if fn(*args) != expected]   # stops at the first exception`,
        solution: `def run_tests(fn, cases):
    failed = []
    for name, args, expected in cases:
        try:
            ok = fn(*args) == expected
        except Exception:
            ok = False
        if not ok:
            failed.append(name)
    return failed`,
        hints: ['Loop over the cases and keep a list of failed names.', 'Wrap the call in try and except Exception, so that one crash fails one case instead of the whole run.'],
        explain: `This is the core of NUnit, pytest and the Unity Test Framework: run every case, catch whatever goes wrong, and report by name. Catching exceptions per case matters, because a crash in one test must not hide the results of the others; the Test Runner shows such a test in red with the exception's message and stack trace.`,
        tests: [
          { call: 'run_tests(lambda a, b: a + b, [("adds", (2, 3), 5), ("wrong", (2, 2), 5)])', expect: '["wrong"]' },
          { call: 'run_tests(lambda x: 10 // x, [("zero", (0,), 0), ("five", (5,), 2)])', expect: '["zero"]' },
          { call: 'run_tests(lambda: 1, [])', expect: '[]' },
          { name: 'an exception in the middle', call: 'run_tests(lambda s: s.upper(), [("text", ("ab",), "AB"), ("number", (3,), "3"), ("empty", ("",), "")])', expect: '["number"]', hidden: true },
          { name: 'every case fails', call: 'run_tests(lambda n: n, [("a", (1,), 2), ("b", (3,), 4)])', expect: '["a", "b"]', hidden: true }
        ]
      }
    ],
    refs: [
      { title: 'Testing your code (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/test-framework/test-framework-introduction.html' },
      { title: 'Edit mode and Play mode tests (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/test-framework/edit-mode-vs-play-mode-tests.html' },
      { title: 'Create a test assembly (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/test-framework/workflow-create-test-assembly.html' },
      { title: 'Test Framework command-line reference (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/test-framework/reference-command-line.html' },
      { title: 'Organizing scripts into assemblies (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/assembly-definition-files.html' }
    ]
  },
  // =====================================================================================
  {
    id: 'industry-practices',
    branch: 'ship',
    title: 'Industry Practices: How Game Teams Work',
    short: 'Industry practices',
    level: 2,
    minutes: 35,
    prereqs: ['version-control', 'builds'],
    softPrereqs: ['playtesting-telemetry', 'unity-tests'],
    tags: ['industry practices', 'production', 'game development process', 'prototype', 'greybox', 'blockout', 'vertical slice', 'alpha', 'beta', 'release', 'milestone', 'scope', 'scope creep', 'estimate', 'buffer', 'cut list', 'MoSCoW', 'sprint', 'agile', 'kanban', 'backlog', 'naming conventions', 'folder structure', 'assembly definition', 'coding conventions', 'code review', 'pull request', 'feature branch', 'continuous integration', 'build automation', 'version number', 'bug report', 'steps to reproduce', 'severity', 'priority', 'bug tracker'],
    summary: 'Studios work in phases: a rough prototype to find out whether an idea is fun, a vertical slice at final quality to prove the plan, then production, alpha and beta. They protect the schedule with small scope, honest estimates, a buffer and a cut list; keep projects readable with folder and naming rules and code conventions; merge work through reviewed pull requests and automatic builds; and report bugs with steps anyone can repeat. The same habits make a solo project far more likely to be finished.',
    why: `Most unfinished games die of scope and disorder rather than of hard code: features that grow faster than they are built, assets named final_final2, a main branch that no longer builds, bugs nobody can reproduce. Studios have learned habits that prevent this, and none of them needs a big team. A beginner who prototypes before polishing, keeps a cut list, names things consistently and writes bug reports others can repeat finishes more games, and already works the way studios expect a new hire to work.`,
    objectives: [
      'Describe the phases of a game production, from prototype and vertical slice to alpha, beta and release',
      'Explain why estimates run late, and plan with a buffer and a cut list',
      'Apply team habits: folder and naming rules, code conventions, reviewed pull requests, automatic builds and repeatable bug reports'
    ],
    sections: [
      { type: 'text', title: 'From prototype to release', md: `Game studios move through phases, and each phase answers a question before the next one spends time and money.

- **Concept**: what is the game, for whom, and why would they play it? Often a one-page pitch.
- **Prototype**: is the core idea fun? A rough version, built in days, to be played and probably thrown away.
- **Vertical slice**: can the team make the game, and how long will the rest take? One short part of it, a level or a few minutes of play, finished at final quality.
- **Production**: build the rest of the content.
- **Alpha**: every feature is in the game, however rough. **Beta**: all the content is in, and the work turns to fixing bugs and polishing.
- **Release**, then **updates**: patches, new content and fixes for what players report.

The names and the borders vary between studios and genres, but the order rarely does, and skipping a phase usually costs more later than it saves.` },
      { type: 'demo', title: 'The phases of a production', md: `Each phase, and the one line that sums it up.`, demo: 'dg-dev-phases' },
      { type: 'text', title: 'Prototypes and greyboxes', md: `A **prototype** tests one question, such as "is jumping between moving platforms fun?", as cheaply as possible: primitive shapes, placeholder sounds, numbers typed straight into the code. A **greybox**, or blockout, does the same for a level: untextured cubes that set out the paths, the heights and the sight lines, played until the layout works, before an artist spends a week on it. Watch people play it ([playtesting](#/concept/playtesting-telemetry)), and change the design, not the art. Keep prototype code apart from the real project, or rewrite it: code written to answer a question quickly is rarely the code to build a game on.` },
      { type: 'image', title: 'A greybox level', src: 'assets/images/unity/industry-practices-greybox.png', alt: "The Scene view of a greybox level made only of grey boxes: a floor, outer walls, a flight of steps up to a tower, a bridge from the tower to a raised yard, a ramp from the yard down to the floor, a low wall and a few crates, with a blue capsule standing in for the player.", after: `Every piece is a cube from GameObject > 3D Object > Cube, scaled and placed, with no textures. The blue capsule is 2 m tall, the size of the player, so heights, gaps and the slope of the ramp can be judged in Play mode before anyone makes art. Unity's ProBuilder package builds the same kind of blockout from meshes whose faces and edges can be edited.` },
      { type: 'text', title: 'Scope and estimates', md: `**Scope** is how much the game contains. Projects that fail mostly fail because the scope grew faster than the work got done, a drift called **scope creep**. Three habits keep scope in hand:

- **Estimate every task, and compare** the estimate with the time it really took. Estimates only improve when they are checked.
- **Plan with a buffer.** Tasks run late more often, and by more, than they run early, so a plan made of best guesses finishes late. The simulation below shows by how much.
- **Keep a cut list**: the features ranked from essential to nice to have (one common scheme sorts them into Must, Should, Could and Won't). When the schedule slips, cut from the bottom instead of working longer hours, and finish a smaller game rather than abandon a bigger one.

Many teams plan in **sprints** of one or two weeks: they take tasks from a ranked **backlog**, finish them, show the result, and plan the next sprint with what they learned. A board with To do, Doing and Done columns, a **kanban** board, works for a team of one too.` },
      { type: 'code', title: 'Twelve tasks, a thousand projects', md: `Twelve tasks, each estimated at 3 days, make a 36-day plan. Each task really takes its estimate times an overrun: a random factor that is below 1 half the time and above 1 the other half, but can stretch much further above 1 than below it. A thousand projects are simulated with a fixed seed.`, code: `import random
import statistics

rng = random.Random(1)
estimates = [3] * 12                              # twelve tasks, each guessed at 3 days
plan = sum(estimates)                             # a 36-day plan

early, tasks, totals = 0, 0, []
for project in range(1000):
    total = 0
    for estimate in estimates:
        overrun = rng.lognormvariate(0, 0.5)      # half below 1, half above, and the high side stretches further
        early += overrun <= 1
        tasks += 1
        total += estimate * overrun
    totals.append(total)
totals.sort()

print(f"tasks done within their estimate: {early / tasks:.0%}")
print(f"projects done within the {plan}-day plan: {sum(t <= plan for t in totals) / len(totals):.0%}")
print(f"median project: {statistics.median(totals):.1f} days")
print(f"8 projects in 10 done by: {totals[799]:.1f} days")`, after: `Half of all tasks finished within their estimate, exactly as planned, yet only 23% of the projects finished within 36 days, and the median project took 40.3. A task can finish only a little early, but it can run late by a lot, and the overruns outweigh the savings. To promise a date that 8 projects in 10 would meet, this team needs 45.8 days, about 27% more than the sum of its estimates, or a quarter of its features on the cut list.`, predict: { type: 'mcq', q: 'Each task is as likely to finish early as late. About what share of the 1000 projects finish within the 36-day plan?', options: ['About a quarter', 'About half', 'About three quarters', 'All of them'], answer: 0, explain: 'Early tasks save at most a little, while late ones can lose a lot, so most totals land above the plan: 23% finish within it.', expect: ['projects done within the 36-day plan: 23%'] } },
      { type: 'text', title: 'Folders, names and code conventions', md: `A project that other people can find their way around has written rules, applied from the first day:

- **Folders**: your own assets under one folder, such as \`Assets/_Project/\`, split by type (Art, Audio, Materials, Prefabs, Scenes, Scripts, Settings) or by feature (Player, Enemies, UI). Assets from the Asset Store and other packages stay in their own folders, unedited, so that they can be updated.
- **Names**: one scheme for everything, such as PascalCase with no spaces (\`EnemyArcher.prefab\`, \`Level1.unity\`). A MonoBehaviour's file name must match its class name, or Unity cannot attach it.
- **Code**: the common C# conventions: PascalCase for classes, methods and properties, camelCase for local variables and parameters, and private fields shown in the Inspector with \`[SerializeField]\` rather than made public. Pick one rule for the names of private fields (some teams start them with \`_\` or \`m_\`) and use it everywhere.
- **Assemblies**: in a large project, assembly definition files split the scripts into separate assemblies, so that a change recompiles only its own assembly and the ones that use it.

Rules work best when a tool checks them, as the script below does, instead of a reviewer having to remember them.` },
      { type: 'code', title: 'A naming check in the editor', lang: 'csharp', run: false, md: `An editor script that warns in the Console whenever an asset with a space in its path, or a script or scene in the wrong folder, is imported. It goes in a folder named Editor, so that it never ships in a build.`, code: `using UnityEditor;
using UnityEngine;

public class NamingCheck : AssetPostprocessor
{
    const string Root = "Assets/_Project/";

    static void OnPostprocessAllAssets(string[] imported, string[] deleted, string[] moved, string[] movedFrom, bool didDomainReload)
    {
        foreach (string path in imported)
        {
            if (!path.StartsWith(Root)) continue;                    // leave packages and store assets alone
            if (path.Contains(" "))
                Debug.LogWarning("Path with a space: " + path);
            if (path.EndsWith(".cs") && !path.StartsWith(Root + "Scripts/"))
                Debug.LogWarning("Script outside Scripts/: " + path);
            if (path.EndsWith(".unity") && !path.StartsWith(Root + "Scenes/"))
                Debug.LogWarning("Scene outside Scenes/: " + path);
        }
    }
}`, after: `Unity calls OnPostprocessAllAssets after every import, with the paths of the assets that were imported, deleted and moved. The practice problem writes the same kind of check as a plain function, which could also run in an automatic build.` },
      { type: 'text', title: 'Branches, reviews and automatic builds', md: `Teams keep the **main branch** working at all times: it builds, it runs, and anyone can start from it. New work happens on a short-lived **feature branch** and comes back through a **pull request** (a merge request on some services), where another person **reviews** it before it is merged. A review checks what tools cannot: is the change understandable, does it handle the edge cases, does it touch a scene or prefab someone else is editing ([version control](#/concept/version-control)), does it allocate memory every frame? Small pull requests get better reviews than large ones.

**Continuous integration** (CI) builds the project and runs its tests on every push, on a server rather than a laptop, so that a broken build is noticed within minutes by the person who broke it. For Unity, Unity Build Automation does this, and community tools run Unity on services such as GitHub Actions ([tests](#/concept/unity-tests)). Every build gets a **version number** (Player Settings > Version, read at runtime as \`Application.version\`), so that every bug report can name the build it came from.` },
      { type: 'text', title: 'Bug reports anyone can repeat', md: `A bug that nobody can reproduce cannot be fixed with confidence. A good report has:

- A **title** that says what goes wrong and where: "Player falls through the floor at the bridge in Level 2".
- **Steps to reproduce**, numbered, from starting the game.
- The **expected** and the **actual** result.
- **How often** it happens (3 times in 5 tries), the **build version**, the platform, and the seed if the level was generated.
- A screenshot, a video or the log file.

Teams sort bugs by **severity**, how bad the effect is (a crash or a lost save is critical, a misplaced pixel minor), and by **priority**, how soon to fix it: a rare crash in the tutorial can outrank a frequent glitch in a secret area. Bugs live in a tracker, such as GitHub Issues or Jira, never only in chat messages, and a fixed bug gets a test, so that it cannot quietly return.` },
      { type: 'check', question: { type: 'mcq', q: 'A tester writes: "The game crashed. Please fix." What does the report need first?', options: ['Steps to reproduce it, with the expected and actual results', 'A higher priority', 'A screenshot of the main menu', 'The tester\'s opinion of the game'], answer: 0, explain: 'Without steps nobody can make the crash happen again, so nobody can find its cause or check a fix. The version, the frequency and the log come next.' } }
    ],
    when: `- Prototype whenever a design question is open, and greybox every level before its art.
- Estimate, compare with the time really taken, plan with a buffer, and cut from the bottom of a ranked list when time runs short.
- Write folder, naming and code rules on the first day and let tools check them; merge through reviewed pull requests into a main branch that always builds.`,
    pitfalls: `- Polishing the art of a mechanic that nobody has yet tested for fun.
- Planning with the sum of best guesses, so that the project finishes late most of the time.
- Adding features late in production instead of cutting from the list.
- Large pull requests that wait for days and are then reviewed in a hurry.
- Bug reports without steps, versions or seeds, which nobody can reproduce.`,
    takeaways: [
      'Productions move from concept and prototype through a vertical slice to production, alpha, beta and release, each phase answering one question.',
      'Tasks run late by more than they run early, so a plan of best guesses finishes late; plan with a buffer and a cut list.',
      'Write folder, naming and code rules on the first day, and let tools check them.',
      'Keep main always working with feature branches, reviewed pull requests and automatic builds, and report bugs with steps to reproduce.'
    ],
    quiz: [
      { type: 'order', q: 'Put the phases of a game production in order.', items: ['Prototype', 'Vertical slice', 'Production', 'Alpha', 'Beta', 'Release'], explain: 'Find the fun, prove the plan on one finished slice, build the content, get every feature in, fix and polish, then ship.' },
      { type: 'mcq', q: 'What is a vertical slice for?', options: ['Proving the team can make the game, and estimating the rest, by finishing one short part at final quality', 'Testing whether the core idea is fun with grey boxes', 'Fixing the last bugs before release', 'Showing the whole game at low quality'], answer: 0, explain: 'The slice goes through every layer of the game, art, code, sound and design, for a small part, which shows what the finished game takes.' },
      { type: 'tf', q: 'If every task in a plan is as likely to finish early as late, the whole project is as likely to finish early as late.', answer: false, explain: 'Late tasks can run over by far more than early ones save, so the total lands above the plan most of the time: 23% finished on time in the lesson\'s simulation.' },
      { type: 'multi', q: 'Which of these belong in a good bug report? Select all that apply.', options: ['Numbered steps to reproduce', 'The expected and the actual result', 'The build version and how often it happens', 'Who the reporter thinks wrote the bug'], answer: [0, 1, 2], explain: 'Steps, results, version and frequency let anyone reproduce the bug. Guesses about blame help nobody fix it.' },
      { type: 'mcq', q: 'Why does a team keep a cut list?', options: ['To know what to drop first when the schedule slips', 'To list the bugs to fix before release', 'To track who works on which branch', 'To record which assets were deleted'], answer: 0, explain: 'A ranked list decides in advance what goes when time runs short, so the game shrinks from its least important end.' },
      { type: 'match', q: 'Match each practice to the problem it prevents.', pairs: [['Greyboxing a level', 'Art made for a layout that does not work'], ['Reviewed pull requests', 'Mistakes nobody else saw reaching main'], ['Continuous integration', 'A broken build noticed days later'], ['Steps to reproduce', 'Bugs nobody can make happen again']], explain: 'Each habit catches one kind of waste early, when it is still cheap to fix.' }
    ],
    problems: [
      {
        id: 'naming-check',
        title: 'Check a Project\'s Asset Paths',
        difficulty: 'easy',
        prompt: `A team's rules for the files under \`Assets/_Project/\`:

- No spaces anywhere in the path.
- A script (\`.cs\`) lives under \`Assets/_Project/Scripts/\` (subfolders are fine), and its file name without \`.cs\` starts with a capital letter and has only letters and digits.
- A scene (\`.unity\`) lives under \`Assets/_Project/Scenes/\`, and a prefab (\`.prefab\`) under \`Assets/_Project/Prefabs/\`.

Paths outside \`Assets/_Project/\`, such as packages and store assets, are not checked. Write \`check_paths(paths)\` that returns the paths that break at least one rule, in their original order.

Example: \`check_paths(["Assets/_Project/Scripts/player controller.cs", "Assets/_Project/Scripts/PlayerController.cs"])\` returns \`["Assets/_Project/Scripts/player controller.cs"]\`.`,
        starter: `def check_paths(paths):
    bad = []
    for path in paths:
        if not path.startswith("Assets/_Project/"):
            continue
        name = path.split("/")[-1]
        wrong = " " in name                 # looks at the file name only
        if name.endswith(".cs"):
            stem = name[:-3]
            wrong = wrong or not path.startswith("Assets/_Project/Scripts/")
            wrong = wrong or not (stem[:1].isupper() and stem.isalnum())
        elif name.endswith(".unity"):
            wrong = wrong or not path.startswith("Assets/_Project/Scenes/")
        elif name.endswith(".prefab"):
            wrong = wrong or not path.startswith("Assets/_Project/Prefabs/")
        if wrong:
            bad.append(path)
    return bad`,
        solution: `def check_paths(paths):
    bad = []
    for path in paths:
        if not path.startswith("Assets/_Project/"):
            continue
        name = path.split("/")[-1]
        wrong = " " in path
        if name.endswith(".cs"):
            stem = name[:-3]
            wrong = wrong or not path.startswith("Assets/_Project/Scripts/")
            wrong = wrong or not (stem[:1].isupper() and stem.isalnum())
        elif name.endswith(".unity"):
            wrong = wrong or not path.startswith("Assets/_Project/Scenes/")
        elif name.endswith(".prefab"):
            wrong = wrong or not path.startswith("Assets/_Project/Prefabs/")
        if wrong:
            bad.append(path)
    return bad`,
        hints: ['Skip any path that does not start with "Assets/_Project/", and take the file name as the part after the last "/".', 'The space rule covers the whole path, folders included, so test the path rather than only the file name. str.isalnum() is True when a string holds only letters and digits.'],
        explain: `Each rule is a short test on the path, and a path is reported as soon as one test fails. Checking the whole path for spaces matters because a folder with a space breaks command-line tools and build scripts as easily as a file name does. A function like this can run in an editor script on every import, as in the lesson, and in the automatic build, so that a broken rule is caught before a reviewer has to spot it.`,
        tests: [
          { call: 'check_paths(["Assets/_Project/Scripts/PlayerController.cs", "Assets/_Project/Scenes/Level1.unity", "Assets/_Project/Prefabs/Enemy.prefab"])', expect: '[]' },
          { call: 'check_paths(["Assets/_Project/Scripts/player controller.cs", "Assets/_Project/Scripts/PlayerController.cs", "Assets/_Project/Prefabs/Level1.unity"])', expect: '["Assets/_Project/Scripts/player controller.cs", "Assets/_Project/Prefabs/Level1.unity"]' },
          { call: 'check_paths(["Assets/_Project/Art/Old Stuff/Rock.png", "Assets/_Project/Art/Rock.png"])', expect: '["Assets/_Project/Art/Old Stuff/Rock.png"]' },
          { name: 'packages and store assets are not checked', call: 'check_paths(["Assets/Plugins/Some Lib/thing.cs", "Packages/manifest.json"])', expect: '[]', hidden: true },
          { name: 'a script name must start with a capital', call: 'check_paths(["Assets/_Project/Scripts/enemyBrain.cs"])', expect: '["Assets/_Project/Scripts/enemyBrain.cs"]', hidden: true },
          { name: 'digits are fine, underscores are not', call: 'check_paths(["Assets/_Project/Scripts/UI/HUD2.cs", "Assets/_Project/Scripts/Player_Controller.cs"])', expect: '["Assets/_Project/Scripts/Player_Controller.cs"]', hidden: true },
          { name: 'scenes and prefabs in each other\'s folders', call: 'check_paths(["Assets/_Project/Prefabs/Level1.unity", "Assets/_Project/Scenes/Hero.prefab"])', expect: '["Assets/_Project/Prefabs/Level1.unity", "Assets/_Project/Scenes/Hero.prefab"]', hidden: true }
        ]
      }
    ],
    refs: [
      { title: 'Common C# code conventions (Microsoft Learn)', url: 'https://learn.microsoft.com/en-us/dotnet/csharp/fundamentals/coding-style/coding-conventions' },
      { title: 'C# identifier naming rules and conventions (Microsoft Learn)', url: 'https://learn.microsoft.com/en-us/dotnet/csharp/fundamentals/coding-style/identifier-names' },
      { title: 'AssetPostprocessor.OnPostprocessAllAssets (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/AssetPostprocessor.OnPostprocessAllAssets.html' },
      { title: 'Organizing scripts into assemblies (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/assembly-definition-files.html' }
    ]
  },
  // =====================================================================================
  {
    id: 'publishing',
    branch: 'ship',
    title: 'Releasing Your Game',
    short: 'Releasing',
    level: 2,
    minutes: 50,
    prereqs: ['builds', 'industry-practices'],
    softPrereqs: ['playtesting-telemetry', 'touch-mobile'],
    tags: ['publishing', 'release', 'launch', 'itch.io', 'Steam', 'Steamworks', 'Steam Direct', 'App Store', 'Google Play', 'Epic Games Store', 'console', 'publisher', 'store page', 'capsule', 'screenshots', 'trailer', 'wishlist', 'Coming Soon', 'Next Fest', 'demo', 'price', 'regional pricing', 'discount', 'launch discount', 'refund', 'revenue share', 'VAT', 'sales tax', 'licence', 'license', 'Creative Commons', 'CC0', 'CC BY', 'CC BY-NC', 'SIL Open Font License', 'Asset Store EULA', 'royalty-free', 'credits', 'age rating', 'IARC', 'privacy policy', 'patch', 'patch notes', 'reviews', 'Player.log', 'Application.version', 'Application.consoleLogPath', 'TextAsset', 'Unity Personal'],
    summary: "Release a finished game: choose where (itch.io, Steam, the phone stores, consoles or a publisher), get the build, the credits and the licences of every asset in order, make a store page that gathers wishlists, work out what a sale really pays after discounts, refunds, tax and the store's share, and keep players' saves working through the patches after launch.",
    why: `A finished game still has to reach players, and the last steps decide whether it does. Fees, store rules and licences trip up first releases: a font that may not be sold, a music track that needed a credit nobody wrote, a store page put up too late to gather an audience, or a price that pays far less than expected once refunds, tax and the store's share are taken. None of it is hard, but all of it is easier planned months ahead than discovered on release day.`,
    objectives: [
      'Choose where to release a game, and explain what each store charges and asks for',
      'Prepare a release: the version, saves from older versions, credits, the log file and a test on a clean computer',
      'Use art, music and fonts legally by reading their licences and keeping a record of every asset',
      'Work out what reaches the developer after discounts, refunds, tax and a store\'s share, including shares that change in bands'
    ],
    sections: [
      { type: 'text', title: 'Where to release, and when to pick each', md: `A finished build is not yet a released game: players have to find it, buy or download it, and trust it. Where you release decides much of what comes next, and many games use more than one place, such as a free Web demo on itch.io and the full game on Steam.

| Where | Pick it when |
| --- | --- |
| **itch.io** | Your first games, game jam entries, free or pay-what-you-want games, and Web builds that play in the browser |
| **Steam** | A PC game you sell, with a store page up months before release to gather wishlists |
| **Other PC stores**, such as the Epic Games Store or GOG | A PC game that already sells, as a second place to sell it |
| **App Store and Google Play** | A game made for touch, as in [the touch lesson](#/concept/touch-mobile); iPhone builds need a Mac with Xcode |
| **Web game portals**, such as CrazyGames, Poki or Newgrounds | A free browser game that should reach many players quickly; each portal sets its own terms, often a share of the advertising shown with the game |
| **Consoles**: Nintendo, PlayStation, Xbox | A game that already sells elsewhere, or one whose publisher handles the port; the console makers' tools come only after you register with them and sign confidentiality agreements |
| **A publisher** | You need money, marketing, testing or console experience more than the share of revenue you would give up; deals often let the publisher earn back what it paid before your share begins, so read the contract with someone who knows them |

Whichever you pick, put a page up early. A page with nothing to buy yet still gathers followers, wishlists and feedback.` },
      { type: 'text', title: 'What the stores charge', md: `Fees and shares change, and differ between countries, so check each store's own pages before you plan a release, and write down the date. These were checked on 8 December 2026:

- **itch.io**: nothing to upload. You choose itch.io's share of each sale, from 0 to 100%, 10% by default, and the payment provider's fee is taken as well.
- **Steam**: US$100 per game, the Steam Direct fee, paid back in the first payment after the game has earned US$1,000. At least 21 days must pass between paying it and releasing, and Valve puts the tax and bank paperwork at 15 to 30 days. Valve's share is set in the Steam Distribution Agreement, which you read when you sign up rather than on a public page; reports of Valve's 2018 announcement give 30%, falling to 25% on revenue beyond US$10 million and to 20% beyond US$50 million. A player can have any game refunded that was bought in the last two weeks and played for less than two hours.
- **App Store**: US$99 a year for the Apple Developer Program. Apple keeps 30% of each sale, or 15% for members of its Small Business Program, developers who earned up to US$1 million in the previous calendar year; once a member passes US$1 million during the year, later sales pay the full rate. Terms differ in the European Union.
- **Google Play**: US$25, once. A new personal account must run a closed test with at least 12 testers for 14 days before its first release. In the US, the UK and the European Economic Area since 30 June 2026, Google takes a service fee of 10% on a developer's first US$1 million each year and 20 to 25% above it, depending on when the player installed the game, plus a 5% billing fee when players pay through Google Play. Australia and Japan followed on 30 September 2026, South Korea, Turkey and South Africa follow on 31 December 2026, and the rest of the world on 30 September 2027, with the older rates until then.
- **Unity** itself: Unity Personal is free for individuals and small organizations with less than US$200,000 of revenue and funds raised in the last 12 months; above that, a paid plan is needed.

A store's share is usually taken from what is left after refunds and sales tax, so the price on the store page is far from what reaches you, as the sample further down shows.` },
      { type: 'demo', title: 'From store page to first patch', md: `A release on Steam, as the example: what you do, above the line, and what the store asks for, below it. Other stores have steps of their own.`, demo: 'dg-release-timeline' },
      { type: 'text', title: 'The release checklist', md: `[The builds lesson's checklist](#/concept/builds) gets a build out of the editor. A release needs more, and the earlier each step starts, the cheaper it is:

1. **The version** in Player settings, shown on the title screen and written into every save and bug report.
2. **Saves from older versions**: a new version must read the saves of the one before, or convert them, as in [the saving lesson](#/concept/game-state-saving). Never change the Company Name or the Product Name after release: they name the folder the saves live in.
3. **Player settings**: Company Name, Product Name, Version, Default Icon, and the splash screen, which **Show Splash Screen** and **Show Unity Logo** under **Splash Image** turn off or keep.
4. **Credits** that name everyone who worked on the game and every asset you did not make, with the notice each licence asks for, and the licence texts that must ship with the game.
5. **A test on a clean computer**, one that has never had Unity on it, played from the first screen to the last; for a Web build, a fresh browser and the site that will host it.
6. **The log file**, so that players can attach it to a bug report. A built game writes to it everything that Debug.Log prints, and every error.
7. **What the store asks for**: an age rating, a privacy policy if the game collects data, and the store page, all further down.

Where a built game writes its log:

| Player | Log file |
| --- | --- |
| Windows | \`%USERPROFILE%\\AppData\\LocalLow\\CompanyName\\ProductName\\Player.log\` |
| macOS | \`~/Library/Logs/Company Name/Product Name/Player.log\` |
| Linux | \`~/.config/unity3d/CompanyName/ProductName/Player.log\` |
| Web | the browser's JavaScript console, not a file |` },
      { type: 'image', title: 'Player settings for a release', src: 'assets/images/unity/publishing-player-settings.png', alt: "The Player page of the Unity Project Settings with Company Name Unity Atlas, Product Name Cave Runner, Version 1.0.0 and a Default Icon showing a runner in the mouth of a cave, above the tabs for each platform.", after: `The top of *Edit > Project Settings > Player*, which every platform shares. Product Name is the game's name in the build; Company Name and Product Name together name the folder for saves and the log; Version is what \`Application.version\` returns, so the title screen and every bug report can show it. The tabs below hold the settings of each platform, such as its own icons, which replace the Default Icon there.` },
      { type: 'code', title: 'The version, the credits and the log file', lang: 'csharp', run: false, md: `A script for the title screen. It shows the version in a corner, fills a credits panel from a text file in the project, and gives players a button that copies the path of the log file, ready to paste into a bug report. Make Credits.txt in the project, drag it onto the **Credits** field, and set the button's **On Click** to CopyLogPath.`, code: `using TMPro;
using UnityEngine;

public class ReleaseInfo : MonoBehaviour
{
    [SerializeField] TMP_Text versionText;        // a small text in a corner of the title screen
    [SerializeField] TMP_Text creditsText;        // the text on the credits panel
    [SerializeField] TextAsset credits;           // Credits.txt: the team, then every asset with its licence

    void Start()
    {
        versionText.text = "Version " + Application.version;    // the Version in Player settings
        creditsText.text = credits.text;
    }

    // On Click of a "Copy log path" button. The path is empty where the platform writes no log file.
    public void CopyLogPath()
    {
        string path = Application.consoleLogPath;
        GUIUtility.systemCopyBuffer = path == "" ? "This version writes no log file." : path;
        Debug.Log("Log path copied: " + path);
    }
}`, after: `Application.version returns the **Version** from Player settings, so the number on the title screen always matches the build. A credits file lives in the project like any other asset: Unity imports .txt, .md, .json, .csv and a few more kinds of file as a TextAsset, whose text property holds the whole file. Credits.txt can follow this pattern, with the brackets filled in:

\`\`\`text
A game by (your names)

Music: "Harbour Lights" by (author), (link to where you found it), CC BY 4.0, shortened to 90 seconds
Footstep sounds by (author), (link), CC0
Font: (font name), Copyright (year) (authors), SIL Open Font License 1.1, full text in Licences.txt
\`\`\`

Each line names what the asset is, who made it, where it came from and its licence, the four facts the next section asks you to record.` },
      { type: 'text', title: 'Licences for art, music and fonts', md: `Everything in the game that you did not make comes with a **licence**: the terms on which you may use it. "Free" on a download page is not a licence, and a file with no licence stated is not free to use at all. The common ones, checked against their own texts on 8 December 2026:

| Licence | What it lets you do | What you must do |
| --- | --- | --- |
| **Asset Store** (Standard Unity Asset Store EULA) | Use the asset built into your games, including games you sell | Ship it only inside a built game, never as its own files, so never in a public repository of the project. Art and sound may go on all of your own computers; editor tools and scripts need a seat for each user, on at most 2 computers |
| **CC0** | Anything, selling included | Nothing; a credit is welcome but not required |
| **CC BY** | Anything, selling included | Credit the author, link to the licence and say whether you changed the work |
| **CC BY-SA** | Anything, selling included | As CC BY, and share what you build from the asset under the same licence |
| **CC BY-NC** | Use and change it, but not for commercial purposes | As CC BY; a game you sell, or one that earns money in other ways, may not use it |
| **SIL Open Font License** | Bundle the font in any game, sold or free | Include its copyright notice and the licence text; never sell the font on its own; rename a changed font if its name is reserved |
| **Royalty-free music** | Use the track without paying for each copy sold | Read its own licence: royalty-free only means no fee per copy, and the licence still sets the limits |
| **No licence stated** | Nothing: the author keeps every right | Ask for written permission, or leave it out |

Keep a record from the first download: for every asset, the file, its title, the author, where it came from, its licence, and what you changed. Creative Commons suggests crediting with four of those facts, **title, author, source and licence** (TASL for short), and the credits file above is that record, tidied. Authors sometimes change a licence later, so save a copy of the page as it was, or a screenshot, with the record.

Code has licences too. A package or a script from the internet under the MIT licence, for example, asks for its copyright and licence notice to ship with the game.` },
      { type: 'check', question: { type: 'mcq', q: 'A font you like is under the SIL Open Font License. Can it go into a game you sell, and what must go with it?', options: ['Yes; ship its copyright notice and the licence text with the game, for example beside the credits', 'Yes, and nothing needs to go with it', 'No; the licence forbids games that are sold', 'Only if the font file is also sold on the game\'s store page'], answer: 0, explain: 'The OFL lets you bundle a font with any program, sold or free. The font may not be sold on its own, and its notice and licence text go with it.' } },
      { type: 'text', title: 'The store page', md: `A store page has a few seconds to tell a stranger what the game is. Its parts, with what Steam asks for as the example (checked on 8 December 2026):

- **Capsule images**: the small pictures that stand for the game in lists and search results, in several sizes. They must read when small: the game's name and one clear image.
- **Screenshots**: at least five on Steam, 1920 × 1080 or larger, showing only gameplay, not concept art or pictures made for the page.
- **A trailer** that shows the game being played in its first seconds; Steam recommends that the first trailer on a page be mostly gameplay.
- **A short description** of one or two sentences that says what the player does, then a longer one below.
- **Tags** that name the genre and the features, which help players who like such games find it.
- **A demo**, a free slice of the game. On Steam, an upcoming game can show its demo in one **Steam Next Fest**, a week-long event for upcoming games with playable demos.

**Wishlists** are how a page gathers an audience before release. When the game comes out, Steam emails everyone who wishlisted it, and again when it is discounted by 20% or more, at most once every two weeks. A page must be up as **Coming Soon** for at least two weeks before release, and Valve asks for it to be submitted for review at least 7 business days before it should go live. Putting it up months ahead gives the wishlists time to grow.` },
      { type: 'text', title: 'Prices, and what reaches the developer', md: `Set one base price in US dollars and let the store suggest the rest: Steam proposes a price in every currency from it, converted by exchange rate, by what money buys in each region, or by a mix of both, and you can change any of them. Regional prices are lower where incomes are lower, so the same game earns less per copy in some countries.

Every store has rules for discounts. Steam's, checked on 8 December 2026:

- a discount between 10% and 95%;
- a launch discount of at most 40%, lasting 7 to 14 days, set up before release;
- 30 days between discounts, except during Steam's seasonal sales;
- no discount for 30 days after a price increase.

Then the money passes through several hands, and each takes a share of what the one before left:

$$ D = P × (1 − r) × (1 − t) × (1 − s) $$
:::where
D — what reaches the developer, before income tax
P — what players paid, after discounts
r — the share refunded
t — the share of each payment that is sales tax or VAT, which the store passes on to governments
s — the store's share
:::

A publisher's share, if you have one, comes out of D, and income tax out of what is left after that. When a store's share falls in bands as revenue grows, s changes band by band, as in the practice problem.` },
      { type: 'code', title: 'What 2,000 copies earn', md: `A 10-dollar game's first year on a store: 2,000 copies, most of them sold at a discount. The refund rate, the tax and the store's share are named inputs, and these are an example rather than any store's figures; change them to match your own.`, code: `# A 10-dollar game's first year on a store: what players paid, and what reaches the developer. The shares are named
# inputs, and these are an example: change them to match your store, your countries and your deal.
PRICE = 10.00
SOLD = [(600, 0.20),          # (copies, discount): a launch week at 20% off,
        (500, 0.00),          # full price,
        (900, 0.50)]          # and sales at half price
REFUNDED = 0.05               # share of the money paid back to players
TAX = 0.10                    # share of each payment that is sales tax or VAT, passed on to governments
STORE = 0.30                  # the store's share of what is left

def usd(amount):
    return "$" + format(amount, ",.2f")

copies = sum(n for n, off in SOLD)
paid = sum(n * PRICE * (1 - off) for n, off in SOLD)
kept = paid * (1 - REFUNDED)
net = kept * (1 - TAX)
developer = net * (1 - STORE)

print(copies, "copies at full price:", usd(copies * PRICE))
print("players paid:   ", usd(paid))
print("after refunds:  ", usd(kept))
print("after tax:      ", usd(net))
print("after the store:", usd(developer), "or", usd(developer / copies), "a copy")`, after: `Players paid $14,300, not the $20,000 that 2,000 full-price copies would suggest, and $8,558.55 reached the developer: $4.28 of each $10 copy, before income tax. With a publisher who keeps 30% of what the store pays, it would be about $3.00 a copy. Plan with numbers like these, made from your own inputs, before you set a price or sign a deal.`, predict: { type: 'mcq', q: 'Players pay $14,300 for the 2,000 copies. After 5% in refunds, a tenth of each payment in tax and a 30% store share, about how much reaches the developer?', options: ['About $8,600', 'About $10,000', 'About $11,400', 'About $14,300'], answer: 0, explain: 'Each step takes its share of what is left: 14,300 × 0.95 × 0.90 × 0.70 = 8,558.55, about 60% of what players paid.', expect: ['after the store: $8,558.55 or $4.28 a copy'] } },
      { type: 'chart', title: 'Where the money from 2,000 copies goes', md: `The same sales, step by step: what is left after each hand takes its share.`, chart: { kind: 'bar', x: ['At full price', 'After discounts', 'After refunds', 'After tax', 'After the store'], series: [{ name: 'Dollars left', y: [20000, 14300, 13585, 12226.5, 8558.55] }], xLabel: 'Step', yLabel: 'Dollars left from 2,000 copies', yMin: 0 }, after: `Discounts and the store's share are the two largest steps here, $5,700 and $3,667.95; refunds and tax are smaller but never zero. Numbers from tools/charts/net_revenue.py.` },
      { type: 'check', question: { type: 'mcq', q: 'A store keeps 30% of a game\'s first $10 million and 25% of everything above. What does it keep of $10,000,100?', options: ['$3,000,025', '$2,500,025', '$3,000,030', '$2,500,000'], answer: 0, explain: '30% of the first $10 million is $3,000,000, and 25% of the last $100 is $25. The lower share applies only to the revenue above the limit.' } },
      { type: 'text', title: 'Age ratings and privacy', md: `Most stores need an **age rating** before a game can go on sale. **IARC**, the International Age Rating Coalition, rates a game for many stores at once from one free questionnaire about its content: violence, language, gambling, purchases inside the game, and whether players can talk to each other. Each region's rating board applies its own rules to the answers, such as the ESRB in North America and PEGI in most of Europe. The stores that use it include Google Play, the Microsoft, Nintendo and PlayStation stores, and the Epic Games Store; Apple asks its own questions in App Store Connect. Answer for the whole game, chat and updates included.

A game that collects anything about its players needs a **privacy policy**: analytics such as [the playtesting lesson's](#/concept/playtesting-telemetry) events, crash reports, accounts or advertising all count. The policy says what is collected, why, who else receives it, and how a player can have it deleted. Apple asks every app for a link to its privacy policy, both in App Store Connect and inside the app. Privacy laws protect players where they live, such as the GDPR for players in the European Union, so they apply to a small developer on another continent too, and games made for children face stricter rules still.` },
      { type: 'text', title: 'After launch', md: `Release day starts the next part of the work:

- **Patches** fix what players find. Raise the version as in [the builds lesson](#/concept/builds), test each patch over saves made by the version before it, and write short patch notes that say what changed.
- **Bug reports** need one place to go, such as a form or an email address on the store page, and the details from [the bug report section](#/concept/industry-practices): the version, the steps and the log file, which the button above makes easy to find.
- **Reviews** are read by other buyers. Read them all, answer calmly and only with facts, and fix what many players mention; a patch note that names a fixed complaint shows that someone is listening.
- **Sales and updates** bring players back. On Steam, each discount of 20% or more emails the wishlisters again, and discounts must be 30 days apart outside the seasonal sales.

Keep the asset record, the credits file and this checklist: the next release reuses all three.` }
    ],
    when: `- itch.io for first games, game jams and Web builds; Steam for PC games you sell, with the store page up months ahead; the phone stores for touch games; consoles once a game sells, or with a publisher.
- Start the asset record and the credits on the day you download the first asset, not the week before release.
- Work out what a sale pays, with your own numbers, before you set a price or sign with a publisher.`,
    pitfalls: `- Using assets marked "free" without reading their licences, or NC assets in a game that earns money.
- Publishing the project's repository with Asset Store assets inside it.
- A store page that goes up a week before release, with screenshots of menus instead of play.
- Planning income as the price times the copies, without discounts, refunds, tax and the store's share.
- A patch that cannot read the saves of the version before it.
- Applying a band's lower share to all the revenue instead of only to the part above its limit.`,
    takeaways: [
      'Pick where to release by the game: itch.io for jams and Web games, Steam for PC games you sell, phone stores for touch games, consoles after success or with a publisher.',
      'Fees and shares change: check them on each store\'s own pages, and date what you write down.',
      'Every asset you did not make has a licence; keep a record from the first download and credit as each licence asks.',
      'In the lesson\'s example, $4.28 of a $10 copy reached the developer after discounts, refunds, tax and a 30% store share.',
      'After launch, keep saves working across patches and make bug reports easy, with the version and the log file.'
    ],
    quiz: [
      { type: 'mcq', q: 'Your first game is a small Web game made for a game jam. Where is the usual first place to release it?', options: ['itch.io', 'A console store', 'The App Store', 'A publisher'], answer: 0, explain: 'itch.io costs nothing to upload, plays Web builds in the browser and hosts many game jams.' },
      { type: 'tf', q: 'A sound effect under CC BY-NC can be used in a game you sell.', answer: false, explain: 'NC means NonCommercial: no use mainly meant for commercial advantage or money. A game you sell is commercial; look for CC0 or CC BY instead.' },
      { type: 'mcq', q: 'A music track in your game is under CC BY 4.0. What must the credits give?', options: ['The title, the author, where it came from and the licence, and whether you changed it', 'Nothing: CC BY allows any use', 'Only the words Creative Commons', 'The price you paid for it'], answer: 0, explain: 'CC BY asks for credit, a link to the licence and a note of any changes; title, author, source and licence cover all of it.' },
      { type: 'fill', q: 'A store keeps 30% of the first $10 million of a game\'s revenue and 25% of the rest. How many million dollars of a $12 million revenue reach the developer?', answer: ['8.5', '8.5 million', '$8.5 million', '8500000', '8,500,000', '$8,500,000'], explain: '7 of the first 10 million, plus 75% of the other 2 million, which is 1.5: 8.5 million. One 25% share for everything would wrongly give 9.' },
      { type: 'multi', q: 'Which of these belong on a release checklist? Select all that apply.', options: ['The version in Player settings, shown on the title screen', 'Credits with the notice of every third-party asset', 'A test on a computer that has never had Unity', 'Development Build ticked, so that players can use the Profiler'], answer: [0, 1, 2], explain: 'The version, the credits and a clean test belong in every release. Development builds are for profiling on your own machines, not for players.' },
      { type: 'order', q: 'Put the steps of a release on Steam in order.', items: ['Pay the Steam Direct fee and fill in the tax and bank forms', 'Put the store page up as Coming Soon', 'Show a demo in Steam Next Fest', 'Release, and everyone who wishlisted gets an email', 'Ship the first patch'], explain: 'The fee creates the game on Steam, the page gathers wishlists, a festival brings players to the demo, the release emails the wishlisters, and the first patch fixes what they find.' }
    ],
    problems: [
      {
        id: 'net-revenue',
        title: 'What Reaches the Developer',
        difficulty: 'medium',
        prompt: `Some stores lower their share as a game's revenue grows, in **bands**, like income tax brackets: each band's share applies only to the revenue inside that band. \`tiers\` lists the bands as \`(limit, share)\` pairs, from the lowest limit up, and the last limit is \`None\`, which means no limit. For example, \`[(10_000_000, 0.30), (50_000_000, 0.25), (None, 0.20)]\` keeps 30% of the first $10 million, 25% of the revenue between $10 million and $50 million, and 20% of everything above.

Write \`net_revenue(paid, refunded, tax, tiers)\`:

- \`paid\` is what players paid in total, in dollars;
- \`refunded\` is the share of it paid back to players;
- \`tax\` is the share of what is left that goes to sales tax or VAT;
- the store's bands apply to the revenue left after refunds and tax.

Return what reaches the developer, rounded with \`round(amount, 2)\`.

Example: \`net_revenue(14300, 0.05, 0.10, [(None, 0.30)])\` returns \`8558.55\`.`,
        starter: `def net_revenue(paid, refunded, tax, tiers):
    revenue = paid * (1 - refunded) * (1 - tax)
    for limit, share in tiers:
        if limit is None or revenue <= limit:
            return round(revenue * (1 - share), 2)    # one share for all of it: the share of the band where it ends`,
        solution: `def net_revenue(paid, refunded, tax, tiers):
    revenue = paid * (1 - refunded) * (1 - tax)
    store, lower = 0.0, 0.0
    for limit, share in tiers:
        top = revenue if limit is None else min(revenue, limit)
        if top > lower:
            store += (top - lower) * share
        if limit is None or revenue <= limit:
            break
        lower = limit
    return round(revenue - store, 2)`,
        hints: ['Work out the revenue first: what players paid, less the refunds, less the tax.', 'Walk the bands from the lowest, remembering where the current band starts. A band\'s share applies to the part of the revenue between that start and the band\'s limit; stop at the band where the revenue ends.'],
        explain: `Bands work like income tax brackets: crossing a limit lowers the share only of the revenue above it. With one share for everything, as in the starter, a game at exactly $10,000,000 would receive $7,000,000 and a game at $10,000,001 would receive $7,500,000.75, half a million dollars more for one more dollar of sales. The order of refunds and tax makes no difference, since each takes a share of what is left. Google Play's fee, for one, is lower on a developer's first $1 million each year; put in the shares from your own store's page, dated, and the same function tells you what a year of sales will pay.`,
        tests: [
          { call: 'net_revenue(14300, 0.05, 0.10, [(None, 0.30)])', expect: '8558.55' },
          { call: 'net_revenue(1000, 0, 0, [(10_000_000, 0.30), (50_000_000, 0.25), (None, 0.20)])', expect: '700.0' },
          { call: 'net_revenue(12_000_000, 0, 0, [(10_000_000, 0.30), (50_000_000, 0.25), (None, 0.20)])', expect: '8500000.0' },
          { name: 'all three bands', call: 'net_revenue(60_000_000, 0, 0, [(10_000_000, 0.30), (50_000_000, 0.25), (None, 0.20)])', expect: '45000000.0', hidden: true },
          { name: 'refunds and tax come off before the bands', call: 'net_revenue(2_500_000, 0.04, 0.12, [(1_000_000, 0.10), (None, 0.20)])', expect: '1789600.0', hidden: true },
          { name: 'exactly at a limit', call: 'net_revenue(10_000_000, 0, 0, [(10_000_000, 0.30), (50_000_000, 0.25), (None, 0.20)])', expect: '7000000.0', hidden: true },
          { name: 'nothing sold', call: 'net_revenue(0, 0.05, 0.10, [(10_000_000, 0.30), (None, 0.20)])', expect: '0.0', hidden: true },
          { name: 'everything refunded', call: 'net_revenue(5000, 1.0, 0.10, [(None, 0.30)])', expect: '0.0', hidden: true },
          { name: 'a store that keeps nothing', call: 'net_revenue(500, 0, 0, [(None, 0.0)])', expect: '500.0', hidden: true }
        ]
      }
    ],
    refs: [
      { title: 'Payments and open revenue sharing (itch.io)', url: 'https://itch.io/docs/creators/payments' },
      { title: 'Uploading HTML5 games (itch.io)', url: 'https://itch.io/docs/creators/html5' },
      { title: 'Steam Direct (Steamworks)', url: 'https://partner.steamgames.com/steamdirect' },
      { title: 'Coming Soon pages (Steamworks documentation)', url: 'https://partner.steamgames.com/doc/store/coming_soon' },
      { title: 'Discounting (Steamworks documentation)', url: 'https://partner.steamgames.com/doc/marketing/discounts' },
      { title: 'Wishlists (Steamworks documentation)', url: 'https://partner.steamgames.com/doc/marketing/wishlist' },
      { title: 'Steam refunds (Valve)', url: 'https://store.steampowered.com/steam_refunds/' },
      { title: 'App Store Small Business Program (Apple)', url: 'https://developer.apple.com/app-store/small-business-program/' },
      { title: 'Service fees (Play Console Help)', url: 'https://support.google.com/googleplay/android-developer/answer/112622' },
      { title: 'Content ratings (Play Console Help)', url: 'https://support.google.com/googleplay/android-developer/answer/9859655' },
      { title: 'International Age Rating Coalition (IARC)', url: 'https://www.globalratings.com/' },
      { title: 'Recommended practices for attribution (Creative Commons)', url: 'https://wiki.creativecommons.org/wiki/Recommended_practices_for_attribution' },
      { title: 'OFL FAQ (SIL Open Font License)', url: 'https://openfontlicense.org/ofl-faq/' },
      { title: 'Asset Store Terms of Service and EULA (Unity)', url: 'https://unity.com/legal/as-terms' },
      { title: 'Log files (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/log-files.html' },
      { title: 'Application.consoleLogPath (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/Application-consoleLogPath.html' }
    ]
  },
  // =====================================================================================
  {
    id: 'capstone-platformer',
    branch: 'ship',
    title: 'Capstone: A 2D Platformer',
    short: '2D platformer',
    level: 3,
    minutes: 90,
    prereqs: ['character-controller', 'physics-2d', 'sprites-tilemaps', 'ui-basics', 'game-state-saving', 'enemy-state-machines', 'builds'],
    tags: ['capstone', 'project', '2D platformer', 'Rigidbody2D', 'gravity scale', 'coyote time', 'jump buffer', 'Tilemap', 'Composite Collider 2D', 'patrol', 'ledge check', 'stomp', 'checkpoint', 'respawn', 'HUD', 'best times', 'JSON', 'build'],
    summary: "Build a short 2D platformer, from an empty project to a finished game for Windows or the Web. A hero runs and jumps through three levels made of tiles, stomps enemies, collects coins, respawns at checkpoints and sets best times that are saved. Five steps, each checked by a short Python problem.",
    why: `By the end of this project you will have a small, finished game that you can hand to someone else to play.

Each lesson so far taught one idea at a time. A game needs all of them at once, and most of the problems that stop people finishing a game only appear when the pieces meet:

- a jump that felt right on flat ground feels wrong over real level geometry;
- an enemy falls off a ledge;
- a save file breaks when you add a level.

Building one small platformer from start to build turns the separate lessons into one way of working. It also leaves you with a game to show and a project to grow.`,
    objectives: [
      'Plan a small 2D game as five steps, each built on lessons you have done',
      'Size the level\'s gaps from the hero\'s jump numbers',
      'Combine movement, tiles, enemies, UI, saving and a build into one finished game',
      'Check each step\'s rule with a test before moving on'
    ],
    sections: [
      { type: 'text', title: 'The game you will build', md: `**Moss & Ledge** (a name you can change) is a side-scrolling platformer with three short levels. In it, the hero:

- runs and jumps across platforms made of tiles;
- collects coins and touches checkpoints;
- avoids the slimes that patrol the ground, or stomps on them.

Falling, or touching a slime from the side, sends the hero back to the last checkpoint. Each level ends at a flag. The **HUD** (heads-up display: the information drawn over the game) shows the coins and the time, and the best time for every level is saved.

Five steps take the game from an empty project to a build. Each step lists the lessons it draws on and ends with a **checkpoint**: a short practice problem that checks the rule at the heart of the step. (The flags inside the game are also called checkpoints; the context always makes clear which is meant.)

1. A hero that feels good to move.
2. Levels made of tiles, with a camera that follows.
3. Enemies that patrol and can be stomped.
4. Coins, checkpoints, a HUD and best times.
5. Polish, tests and a build.

Start from the **Universal 2D** template in Unity 6.4. Put the project under version control before the first change, as in [the version control lesson](#/concept/version-control).` },
      { type: 'code', title: 'How wide can a gap be?', md: `Level design starts from the hero's numbers. The hero's top speed is 8 m/s (metres per second), and a jump starts at 12 m/s upwards. How far does a jump from flat ground carry the hero, for three gravity scales? One tile is one metre.`, code: `# Can the hero clear the gaps of a level? A jump from flat ground at full run, landing at the same height.
import math
run_speed = 8.0                 # metres per second, the top speed of the controller
jump_speed = 12.0               # metres per second upwards when the jump starts
for gravity_scale in [2.0, 3.0, 4.0]:
    g = 9.81 * gravity_scale    # Rigidbody2D.gravityScale multiplies the project's gravity
    air = 2 * jump_speed / g                     # up and back down to the same height
    height = jump_speed ** 2 / (2 * g)
    distance = run_speed * air
    print(f"gravity scale {gravity_scale}: {air:.2f} s in the air, {height:.2f} m high, {distance:.2f} m far, widest gap {math.floor(distance)} tiles")`, after: `Platformers usually raise gravity well above the real value, so that jumps feel snappy rather than floaty. At a gravity scale of 3, the hero is in the air for 0.82 s, rises 2.45 m and travels 6.52 m. So the levels can use:

- gaps of up to 6 tiles at full run;
- platforms up to 2 tiles above the ground.

The hardest jumps should come close to those limits, and the first ones should stay far from them. If you change the gravity scale or the jump speed later, every gap in every level has to be checked again. That is why the numbers belong in one place.`, predict: { type: 'mcq', q: 'With a gravity scale of 3, what is the widest gap, in whole tiles, that a full-speed jump clears?', options: ['6 tiles', '9 tiles', '4 tiles', '12 tiles'], answer: 0, explain: 'The hero is in the air for 2 × 12 / 29.43 = 0.82 s and covers 8 × 0.82 = 6.52 m.', expect: ['gravity scale 3.0: 0.82 s in the air, 2.45 m high, 6.52 m far, widest gap 6 tiles'] } },
      { type: 'text', title: 'Step 1: a hero that feels good', md: `Build the hero as in [the character controller lesson](#/concept/character-controller), on a **Rigidbody2D** as in [2D physics](#/concept/physics-2d). The hero needs:

- acceleration and deceleration towards a top speed;
- a variable jump height, so that a tap gives a hop and a held button a full jump;
- **coyote time**, so that a jump pressed just after running off a ledge still counts;
- a **jump buffer**, so that a jump pressed just before landing happens on landing.

Freeze the body's rotation, set **Interpolate**, and read input through the Input System.

Tune the feel before you build levels, because the gap numbers above depend on the top speed, the jump speed and the gravity scale. Keep those numbers in one place, such as a ScriptableObject (a data asset, from [the data assets lesson](#/concept/scriptable-objects)). Then the level designer and the code read the same values.

**Checkpoint 1** checks the rule that decides whether a jump happens.` },
      { type: 'text', title: 'Step 2: levels from tiles', md: `Paint the levels with **Tilemaps**, as in [sprites and tilemaps](#/concept/sprites-tilemaps). Each level has two tilemaps:

- a Ground tilemap that the hero stands on. Its **Tilemap Collider 2D** gives every tile a collider, and a **Composite Collider 2D** merges them into one shape;
- a decoration tilemap, without colliders.

Put the ground on its own layer, as in [layers](#/concept/layers-masks). The hero's ground check, a short box cast downwards, then sees only ground.

Make the camera follow the hero with a dead zone (a box in which the hero moves while the camera stays still). Keep the camera inside the level's bounds, as in [the camera lesson](#/concept/cameras-cinemachine). Each level is its own scene, loaded by name or build index as in [the scenes lesson](#/concept/scenes). The gaps follow the jump numbers of step 1.

**Checkpoint 2** works out the widest gap from the hero's numbers. Every level must pass this check.` },
      { type: 'text', title: 'Step 3: enemies that patrol', md: `A slime is a small state machine from [the enemy AI lesson](#/concept/enemy-state-machines). It:

- walks along the ground;
- turns round at walls and at ledges;
- is squashed when the hero lands on it.

A **ledge check** is a short raycast down from a point just ahead of the slime's feet. If the ray hits no ground, the slime turns round instead of walking off.

When the hero touches a slime, the contact normal (the direction at right angles to the surfaces where they touch) decides what happened:

- if it points up from the slime, the hero landed on top. That is a **stomp**: it destroys the slime and bounces the hero;
- anything else hurts the hero, who then respawns.

Make the slime a prefab, with a variant for a faster kind, as in [the prefabs lesson](#/concept/prefabs).

**Checkpoint 3** runs a slime's patrol along a row of tiles.` },
      { type: 'code', title: 'Checkpoints and respawning', lang: 'csharp', run: false, md: `The \`Checkpoint\` script goes on a flag with a trigger collider, and reads no input. The level's first checkpoint has Is Start ticked. Touching any checkpoint further along the level moves the respawn point there.

When the hero falls below the level or is hurt, the hero's script moves the hero to \`Checkpoint.RespawnPoint\` and sets its velocity to zero.`, code: `using UnityEngine;

[RequireComponent(typeof(Collider2D))]
public class Checkpoint : MonoBehaviour
{
    public static Vector3 RespawnPoint { get; private set; }
    [SerializeField] bool isStart;                 // the level's first checkpoint

    void Start()
    {
        if (isStart) RespawnPoint = transform.position;
    }

    void OnTriggerEnter2D(Collider2D other)
    {
        if (other.CompareTag("Player") && transform.position.x > RespawnPoint.x)
            RespawnPoint = transform.position;     // only a checkpoint further on moves the respawn point
    }
}` },
      { type: 'text', title: 'Step 4: coins, a HUD and best times', md: `Coins are trigger colliders. Touching one adds to a counter and plays a sound, as in [the audio lesson](#/concept/audio).

The HUD shows the coins and the time. Put it on a Screen Space Overlay canvas, anchored to the corners as in [the UI lesson](#/concept/ui-basics), and update it only when a value changes.

When the hero touches the goal, compare the time with the level's best. Save the best times as JSON in Application.persistentDataPath, with a version number, as in [the saving lesson](#/concept/game-state-saving).

A game manager with the states Menu, Playing, Paused and LevelComplete keeps the flow of the game in one place.

**Checkpoint 4** finds the respawn point from the checkpoints passed. **Checkpoint 5** updates the best times.` },
      { type: 'text', title: 'Step 5: polish, test and build', md: `Polish is what players feel:

- a puff of dust on landing, from a particle system, as in [particles](#/concept/particles);
- a squash of the sprite on landing;
- sounds for jumps and coins;
- a short screen shake on a stomp.

Then:

- **Tests**: put the rules (the jump decision, the gap check and the best times) into plain C# classes with their own assembly definition. Test them in Edit Mode, as in [the tests lesson](#/concept/unity-tests).
- **Playtest**: log deaths with their positions, as in [playtesting with numbers](#/concept/playtesting-telemetry), and widen any gap where deaths cluster.
- **Build**: add the three level scenes and the menu to the scene list, and set the product name and icon. Then make a Windows or Web build, as in [the builds lesson](#/concept/builds).

The game is done when:

- a new player can finish all three levels;
- best times survive a restart;
- the build runs on a computer that has never had Unity installed.` },
      { type: 'check', question: { type: 'mcq', q: 'Halfway through the project you raise the gravity scale from 3 to 4 to make jumps snappier. What else has to change?', options: ['Every gap must be checked again: the widest jump falls from 6 tiles to 4', 'Nothing: gravity only changes how jumps look', 'Only the camera\'s dead zone', 'The tile size'], answer: 0, explain: 'More gravity shortens the time in the air, and with it the distance a jump covers.' } }
    ],
    checkpoints: [
      { step: '1. A hero that feels good', problem: 'pf-can-jump', goal: 'Decide whether a jump happens, with coyote time and a jump buffer.' },
      { step: '2. Levels from tiles', problem: 'pf-widest-gap', goal: 'Work out the widest gap a jump clears.' },
      { step: '3. Enemies that patrol', problem: 'pf-patrol', goal: 'Walk a slime along a row of tiles, turning at walls and ledges.' },
      { step: '4. Checkpoints', problem: 'pf-respawn', goal: 'Find the respawn point from the checkpoints passed.' },
      { step: '5. Best times', problem: 'pf-best-times', goal: 'Keep the best time per level, and say when a run beats it.' }
    ],
    when: `- A first complete game, small enough to finish in a few weekends.
- A base for your own platformer: new levels, enemies and powers fit into the same structure.
- A portfolio piece: a finished, built game says more than any number of prototypes.`,
    pitfalls: `- Building many levels before the movement feels right, then having to rebuild them when the jump changes.
- Hard-coding the jump numbers in several scripts, so that the level design and the code disagree.
- Enemies that walk off ledges because they only check for walls.
- Best times saved without a version number, which breaks when the save format changes.
- Testing only in the Editor and finding at the end that the build is missing a scene.`,
    takeaways: [
      'Plan the game as steps that each end in something playable and checked.',
      'The hero\'s speed, jump and gravity set the size of every gap; keep them in one place.',
      'Ledge checks, stomps from the contact normal and checkpoints make a platformer fair.',
      'Finish with tests, a playtest and a build that runs without Unity.'
    ],
    quiz: [
      { type: 'mcq', q: 'What does coyote time let a player do?', options: ['Jump for a moment after running off a ledge', 'Jump twice in the air', 'Jump higher by holding the button', 'Pass through enemies'], answer: 0, explain: 'A jump pressed just after leaving the ground still counts, which makes ledges feel fair.' },
      { type: 'fill', q: 'A hero runs at 8 m/s and stays in the air for 0.75 s. How many metres does the jump cover?', answer: ['6', '6.0'], explain: '8 × 0.75 = 6 m.' },
      { type: 'mcq', q: 'How does a slime know it stands at a ledge?', options: ['A short raycast down from just ahead of its feet hits no ground', 'Its Rigidbody2D stops moving', 'Its sprite changes', 'The Tilemap sends it a message'], answer: 0, explain: 'The ledge check looks for ground where the next step would land.' },
      { type: 'tf', q: 'When the hero lands on top of a slime, the contact normal points up from the slime.', answer: true, explain: 'That is how a stomp is told apart from a hit from the side.' },
      { type: 'mcq', q: 'Where should the best times be saved?', options: ['As JSON in Application.persistentDataPath', 'In the Assets folder', 'In a static variable', 'In the scene file'], answer: 0, explain: 'persistentDataPath survives restarts and exists in builds; static variables are lost when the game closes.' }
    ],
    problems: [
      {
        id: 'pf-can-jump',
        title: 'Checkpoint 1: Can the Hero Jump?',
        difficulty: 'easy',
        prompt: `Write \`can_jump(since_grounded, since_pressed, coyote=0.1, buffer=0.15)\` that decides whether a jump starts this frame.

- \`since_grounded\` is how many seconds ago the hero last stood on the ground; 0 means it stands on it now.
- \`since_pressed\` is how many seconds ago jump was pressed.
- The jump happens when the hero was on the ground within the last \`coyote\` seconds **and** the press came within the last \`buffer\` seconds. Both limits count: exactly 0.1 s of coyote time still jumps.

Example: \`can_jump(0.08, 0.1)\` is True: the hero ran off a ledge 0.08 s ago and pressed jump 0.1 s ago.`,
        starter: `def can_jump(since_grounded, since_pressed, coyote=0.1, buffer=0.15):
    return since_grounded == 0 and since_pressed == 0     # no coyote time and no buffer: feels unfair`,
        solution: `def can_jump(since_grounded, since_pressed, coyote=0.1, buffer=0.15):
    return since_grounded <= coyote and since_pressed <= buffer`,
        hints: ['Both conditions must hold: recently grounded and recently pressed.', 'Use <= so that the limits themselves still count.'],
        explain: `In the hero's script the two numbers are timers: one reset to zero every frame the ground check succeeds, one reset when jump is pressed; both grow by Time.deltaTime otherwise. When a jump starts, set both past their limits, so that one press does not jump twice. The small windows make the game read the player's intent rather than the exact frame.`,
        tests: [
          { call: 'can_jump(0.08, 0.1)', expect: 'True' },
          { call: 'can_jump(0.12, 0)', expect: 'False' },
          { call: 'can_jump(0, 0.2)', expect: 'False' },
          { name: 'both limits exactly', call: 'can_jump(0.1, 0.15)', expect: 'True', hidden: true },
          { name: 'other limits', call: 'can_jump(0.05, 0.05, 0.02, 0.1)', expect: 'False', hidden: true }
        ]
      },
      {
        id: 'pf-widest-gap',
        title: 'Checkpoint 2: The Widest Gap',
        difficulty: 'easy',
        prompt: `Write \`widest_gap(run_speed, jump_speed, gravity)\` that returns the widest gap, in whole tiles of 1 m, that a jump from flat ground at full speed clears, landing at the same height.

- The hero is in the air for \`2 * jump_speed / gravity\` seconds.
- It covers \`run_speed\` times that in metres; the answer is that distance rounded down to a whole number.
- Add a tiny amount, such as 1e-9, before rounding down, so that a distance of exactly 4 m is not lost to rounding.

Example: \`widest_gap(8, 12, 29.43)\` returns 6: 0.82 s in the air, 6.52 m.`,
        starter: `def widest_gap(run_speed, jump_speed, gravity):
    return round(run_speed * jump_speed / gravity)       # only half the time in the air, and rounded the wrong way`,
        solution: `import math

def widest_gap(run_speed, jump_speed, gravity):
    air = 2 * jump_speed / gravity
    return math.floor(run_speed * air + 1e-9)`,
        hints: ['The time up is jump_speed / gravity, and the time down is the same.', 'math.floor rounds down; a gap of 6.52 m of jump is a gap of 6 tiles.'],
        explain: `Rounding down matters: a jump that covers 6.52 m clears a 6-tile gap but not a 7-tile one, and in a game the player meets the edge case every time. Real levels also leave a margin, because the player rarely jumps from the very last pixel at full speed; designers often keep ordinary gaps a tile or two below this limit.`,
        tests: [
          { call: 'widest_gap(8, 12, 29.43)', expect: '6' },
          { call: 'widest_gap(8, 12, 19.62)', expect: '9' },
          { call: 'widest_gap(6, 10, 30)', expect: '4' },
          { name: 'exactly one second in the air', call: 'widest_gap(5, 4.905, 9.81)', expect: '5', hidden: true },
          { name: 'standing still', call: 'widest_gap(0, 12, 9.81)', expect: '0', hidden: true }
        ]
      },
      {
        id: 'pf-patrol',
        title: 'Checkpoint 3: A Slime on Patrol',
        difficulty: 'medium',
        prompt: `A slime walks along a row of tiles, one tile per step. The row is a string: \`"."\` is floor it can walk on, any other character is a wall or a ledge it must not enter, and outside the string is off the level.

Write \`patrol(row, x, direction, steps)\` that runs \`steps\` steps from tile \`x\` moving in \`direction\` (1 for right, -1 for left), and returns \`(x, direction)\` at the end.

- Each step, if the next tile, \`x + direction\`, is floor, the slime moves there.
- Otherwise it turns round, \`direction = -direction\`, and stays where it is for that step.

Example: \`patrol("#....#", 1, 1, 5)\` returns \`(3, -1)\`: it walks to tile 4, turns at the wall, and walks back one tile.`,
        starter: `def patrol(row, x, direction, steps):
    return (x + direction * steps, direction)          # walks straight through walls and off ledges`,
        solution: `def patrol(row, x, direction, steps):
    for _ in range(steps):
        nxt = x + direction
        if nxt < 0 or nxt >= len(row) or row[nxt] != ".":
            direction = -direction             # a wall or a ledge ahead: turn round this step
        else:
            x = nxt
    return (x, direction)`,
        hints: ['Loop once per step and look at the tile the slime would step onto.', 'Check that the next index is inside the string before reading it.'],
        explain: `In Unity the same decision comes from two checks before each move: a short raycast ahead for walls, and a raycast down from just ahead of the feet for ground. Turning on the step instead of moving keeps the slime from ever standing on a bad tile, and the same loop handles a slime trapped on a single tile, which turns every step.`,
        tests: [
          { call: 'patrol("#....#", 1, 1, 3)', expect: '(4, 1)' },
          { call: 'patrol("#....#", 1, 1, 5)', expect: '(3, -1)' },
          { call: 'patrol("..._..", 0, 1, 4)', expect: '(1, -1)' },
          { name: 'a single tile', call: 'patrol(".", 0, -1, 3)', expect: '(0, 1)', hidden: true },
          { name: 'back and forth', call: 'patrol("#..#", 2, -1, 6)', expect: '(1, 1)', hidden: true }
        ]
      },
      {
        id: 'pf-respawn',
        title: 'Checkpoint 4: Where to Respawn',
        difficulty: 'easy',
        prompt: `Write \`respawn_point(checkpoints, furthest_x)\` that returns where the hero respawns. \`checkpoints\` lists the x positions of a level's checkpoints, in any order; \`furthest_x\` is the furthest the hero has got.

- The hero respawns at the furthest checkpoint it has reached: the largest checkpoint x that is at most \`furthest_x\`.
- If it has reached none, it respawns at the first checkpoint of the level, the smallest x.

Example: \`respawn_point([0, 12, 30, 51], 35)\` returns 30.`,
        starter: `def respawn_point(checkpoints, furthest_x):
    return checkpoints[-1]                    # the last one in the list, reached or not`,
        solution: `def respawn_point(checkpoints, furthest_x):
    reached = [c for c in checkpoints if c <= furthest_x]
    return max(reached) if reached else min(checkpoints)`,
        hints: ['Keep only the checkpoints at or before furthest_x.', 'max of the reached ones, or min of all of them when none was reached.'],
        explain: `The Checkpoint script above keeps the same rule as it goes: a checkpoint only moves the respawn point forwards, so walking back past an earlier flag does not undo progress. Using the furthest position reached, rather than the current one, is what makes that work.`,
        tests: [
          { call: 'respawn_point([0, 12, 30, 51], 35)', expect: '30' },
          { call: 'respawn_point([0, 12, 30, 51], 12)', expect: '12' },
          { call: 'respawn_point([30, 0, 12], 5)', expect: '0' },
          { name: 'none reached yet', call: 'respawn_point([5, 20], 2)', expect: '5', hidden: true },
          { name: 'one checkpoint', call: 'respawn_point([0], 100)', expect: '0', hidden: true }
        ]
      },
      {
        id: 'pf-best-times',
        title: 'Checkpoint 5: Best Times',
        difficulty: 'easy',
        prompt: `Best times are saved as a dictionary from level name to seconds, ready for JSON. Write \`record(best, level, seconds)\` that returns a tuple \`(new_best, improved)\`:

- \`new_best\` is a new dictionary, a copy of \`best\`, with \`level\` set to \`seconds\` if the level had no time yet or \`seconds\` is lower than its time. Do not change \`best\` itself.
- \`improved\` is True when the time was recorded, False otherwise. Equal times do not count as an improvement.

Example: \`record({"1": 40.0}, "1", 38.2)\` returns \`({"1": 38.2}, True)\`.`,
        starter: `def record(best, level, seconds):
    best[level] = seconds                      # overwrites slower times too, and changes the caller's dictionary
    return (best, True)`,
        solution: `def record(best, level, seconds):
    old = best.get(level)
    if old is None or seconds < old:
        new = dict(best)
        new[level] = seconds
        return (new, True)
    return (dict(best), False)`,
        hints: ['dict(best) makes a copy that you can change safely.', 'best.get(level) returns None for a level with no time yet.'],
        explain: `Returning a new dictionary instead of changing the old one keeps the saved data and the current run apart until you decide to save, which avoids half-written saves when something goes wrong. The improved flag tells the level-complete screen when to announce a new best time.`,
        tests: [
          { call: 'record({"1": 40.0}, "1", 38.2)', expect: '({"1": 38.2}, True)' },
          { call: 'record({"1": 40.0}, "1", 42.5)', expect: '({"1": 40.0}, False)' },
          { call: 'record({}, "1", 42.5)', expect: '({"1": 42.5}, True)' },
          { name: 'a second level', call: 'record({"1": 40.0}, "2", 70.0)', expect: '({"1": 40.0, "2": 70.0}, True)', hidden: true },
          { name: 'an equal time', call: 'record({"1": 40.0}, "1", 40.0)', expect: '({"1": 40.0}, False)', hidden: true },
          { name: 'the original is untouched', setup: 'B = {"1": 40.0}\nrecord(B, "1", 30.0)', call: 'B', expect: '{"1": 40.0}', hidden: true }
        ]
      }
    ],
    refs: [
      { title: 'Rigidbody2D.gravityScale (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/Rigidbody2D-gravityScale.html' },
      { title: 'Tilemap Collider 2D component reference (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/tilemaps/work-with-tilemaps/tilemap-collider-2d-reference.html' },
      { title: 'Physics2D.Raycast (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/Physics2D.Raycast.html' },
      { title: 'Application.persistentDataPath (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/Application-persistentDataPath.html' }
    ]
  },
  // =====================================================================================
  {
    id: 'capstone-arena',
    branch: 'ship',
    title: 'Capstone: A 3D Arena Game',
    short: '3D arena',
    level: 3,
    minutes: 90,
    prereqs: ['character-controller', 'cameras-cinemachine', 'navmesh', 'ui-basics', 'audio', 'particles', 'builds'],
    tags: ['capstone', 'project', '3D', 'arena', 'CharacterController', 'camera-relative movement', 'Cinemachine', 'NavMesh', 'NavMeshAgent', 'waves', 'spawn points', 'hitscan', 'invulnerability', 'combo', 'particles', 'object pooling', 'build'],
    summary: 'Build a 3D arena game, from an empty project to a finished build. Enemies pour in, in waves that keep growing, and the player fights them off for as long as possible. Five steps, each checked by a short Python problem.',
    why: `By the end of this project you will have a finished 3D game that runs on its own, built with most of what this course teaches.

An arena game is a compact test of everything a 3D game needs:

- movement that matches the camera;
- enemies that find their way;
- fights that read clearly;
- difficulty that grows at the right speed;
- performance that holds up when forty enemies are on screen.

Finishing one, from an empty Universal 3D project to a build, shows how the systems of this course fit together, and where they strain.`,
    objectives: [
      'Plan a small 3D game as five steps, each built on lessons you have done',
      'Grow waves of enemies at a chosen rate, and spawn them away from the player',
      'Combine camera-relative movement, NavMesh enemies, combat, effects, UI and saving into one game',
      'Keep it fast with pooling and the Profiler, and ship a build'
    ],
    sections: [
      { type: 'text', title: 'The game you will build', md: `**Last Lantern** (a name you can change) takes place in a walled courtyard with pillars and crates.

- The player moves with the left stick or WASD, relative to a camera that follows from behind, and fires a short-range beam at whatever the camera aims at.
- Enemies pour in from gates at the edges, in waves. They find their way around the obstacles on a baked NavMesh, and strike when they reach the player.
- Each wave is larger than the last. When the player's health runs out, the game shows the wave reached and the score, and saves the high score.

Five steps, each ending with a checkpoint problem:

1. Move and look, relative to the camera.
2. An arena with a NavMesh, and enemies that chase.
3. Waves that grow, spawned away from the player.
4. Fighting back: hits, damage, effects and a combo score.
5. A HUD, performance and a build.

Start from the **Universal 3D** template in Unity 6.4, which already has the AI Navigation package. Add Cinemachine from the Package Manager, and commit before the first change.` },
      { type: 'code', title: 'How the waves grow', md: `Each wave has 25% more enemies than the one before, starting from 4, never more than 40, and they arrive 0.4 s apart.`, code: `# Waves for an arena: each wave has 25% more enemies than the last, up to 40, and they arrive 0.4 s apart.
first, growth, cap, gap = 4, 1.25, 40, 0.4
total = 0
for wave in range(1, 13):
    count = min(cap, round(first * growth ** (wave - 1)))
    total += count
    print(f"wave {wave:2}: {count:2} enemies, spawned over {count * gap:4.1f} s, {total:3} so far")`, after: `Growth by a fixed percentage starts gently, 4, 5, 6, 8, and then climbs fast: wave 10 has 30 enemies, and wave 12 hits the cap of 40.

The cap protects the frame rate as much as the player: forty agents, their effects and their sounds are the budget to profile for. The early waves are where new players learn. If playtests show them dying in wave 3, lower the growth rather than the cap.`, predict: { type: 'mcq', q: 'Starting from 4 and growing by 25% per wave, about how many enemies does wave 10 have?', options: ['About 30', 'About 13', 'About 40', 'About 100'], answer: 0, explain: '4 × 1.25⁹ ≈ 29.8, which rounds to 30.', expect: ['wave 10: 30 enemies, spawned over 12.0 s, 133 so far'] } },
      { type: 'text', title: 'Step 1: move and look', md: `Move the player with a **CharacterController**, as in [the character controller lesson](#/concept/character-controller). Follow it with a **CinemachineCamera** with Orbital Follow and Rotation Composer, as in [the camera lesson](#/concept/cameras-cinemachine).

Input moves the player **relative to the camera**: pushing up moves away from the camera, whichever way it faces. Take the camera's forward and right directions, flatten them onto the ground, and combine them with the stick:

$$ move = right × stick.x + forward × stick.y $$
:::where
move — the direction to move in, on the ground
right — the camera's right direction, flattened onto the ground and normalised
forward — the camera's forward direction, flattened onto the ground and normalised
stick — the input, with x to the right and y forwards, each from −1 to 1
:::

Normalise the result (scale it to a length of 1) when it is longer than 1, so that diagonals are not faster. Turn the player towards it with Quaternion.RotateTowards.

**Checkpoint 1** computes the move direction from the stick and the camera's yaw, its turn around the vertical axis.` },
      { type: 'text', title: 'Step 2: an arena and enemies that chase', md: `Block out the courtyard with primitives, Unity's built-in shapes such as cubes and cylinders. Then bake a **NavMesh Surface** over it, as in [the NavMesh lesson](#/concept/navmesh). Crates that can be pushed get a **NavMesh Obstacle** with Carve ticked.

An enemy is a prefab with a **NavMeshAgent** and the state machine of [the enemy AI lesson](#/concept/enemy-state-machines):

- Chase sets the destination to the player a few times a second;
- Attack stops the agent within reach and strikes after a wind-up, so that the player can see the blow coming.

Give enemies an avoidance priority that varies a little, so that crowds flow round each other instead of jamming in doorways.` },
      { type: 'code', title: 'Waves', lang: 'csharp', run: false, md: `WaveSpawner runs the waves as a coroutine. Each enemy appears at a spawn point at least a few metres from the player, snapped onto the NavMesh with \`NavMesh.SamplePosition\`. When every enemy of a wave is gone, a short pause follows and the next, larger wave starts. Enemies destroy themselves when their health runs out. It reads no input.`, code: `using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.AI;

public class WaveSpawner : MonoBehaviour
{
    [SerializeField] GameObject enemyPrefab;            // a NavMeshAgent with the enemy's state machine
    [SerializeField] Transform[] spawnPoints;
    [SerializeField] Transform player;
    [SerializeField] int firstWave = 4;
    [SerializeField] float growth = 1.25f;              // each wave has 25% more enemies
    [SerializeField] int maxPerWave = 40;
    [SerializeField] float minSpawnDistance = 8f;       // never right next to the player
    public int Wave { get; private set; }
    readonly List<GameObject> alive = new();

    IEnumerator Start()
    {
        while (true)
        {
            Wave++;
            int count = Mathf.Min(maxPerWave, Mathf.RoundToInt(firstWave * Mathf.Pow(growth, Wave - 1)));
            for (int i = 0; i < count; i++)
            {
                Spawn();
                yield return new WaitForSeconds(0.4f);
            }
            yield return new WaitUntil(() => { alive.RemoveAll(e => e == null); return alive.Count == 0; });
            yield return new WaitForSeconds(3f);         // a breather before the next wave
        }
    }

    void Spawn()
    {
        Transform point = spawnPoints[Random.Range(0, spawnPoints.Length)];
        for (int tries = 0; tries < 5 && Vector3.Distance(point.position, player.position) < minSpawnDistance; tries++)
            point = spawnPoints[Random.Range(0, spawnPoints.Length)];
        if (NavMesh.SamplePosition(point.position, out NavMeshHit hit, 2f, NavMesh.AllAreas))
            alive.Add(Instantiate(enemyPrefab, hit.position, point.rotation));
    }
}` },
      { type: 'text', title: 'Step 3: waves that grow', md: `Place spawn points at the gates, a few metres outside the walls if enemies should walk in, and let WaveSpawner choose among those far enough from the player.

The growth rate, the cap and the pause between waves are the main difficulty dials. Keep them in the Inspector, and tune them from playtests, as in [the balance lesson](#/concept/balance-curves).

**Checkpoint 2** computes the size of each wave. **Checkpoint 3** orders the spawn points so that the farthest from the player come first.` },
      { type: 'text', title: 'Step 4: fighting back', md: `The player's beam is a **raycast** from the camera through the centre of the screen, as in [the raycasts lesson](#/concept/raycasts), limited to the Enemies layer. A hit:

- subtracts health;
- flashes the enemy white, as in [the materials lesson](#/concept/materials-shaders);
- throws sparks from a pooled world-space particle system (one that is reused, not created for every hit), as in [particles](#/concept/particles);
- plays a sound with a little random pitch, as in [audio](#/concept/audio).

When an enemy hits the player, the player is **invulnerable** for a moment, so that a crowd cannot take all its health in one frame. Kills in quick succession build a **combo** that multiplies the score; a pause resets it.

**Checkpoint 4** scores a run of kills with a combo. **Checkpoint 5** counts the hits that land through the invulnerability window.` },
      { type: 'text', title: 'Step 5: a HUD, performance and a build', md: `The HUD shows health, the wave and the score, anchored to the corners as in [the UI lesson](#/concept/ui-basics). A game-over panel shows the high score, saved as in [the saving lesson](#/concept/game-state-saving).

Then check performance in the waves that matter, the large ones:

- Pool enemies, sparks and sounds instead of creating and destroying them, as in [the profiling lesson](#/concept/profiling-performance).
- Profile wave 12, with forty agents, in a development build, and keep its frames within budget.
- Bake the courtyard's lighting, as in [baked lighting](#/concept/global-illumination), and give only the player's lantern real-time shadows.

Finish with tests of the rules, a short playtest, and a build, as in [the builds lesson](#/concept/builds). The game is done when:

- a new player can reach wave 5;
- the high score survives a restart;
- wave 12 runs at the target frame rate on the target machine.` },
      { type: 'check', question: { type: 'mcq', q: 'Players complain that pushing up on the stick moves them sideways after the camera turns. What is missing?', options: ['Movement relative to the camera\'s forward and right directions', 'A higher movement speed', 'A NavMeshAgent on the player', 'More waves'], answer: 0, explain: 'Without camera-relative input, up always means world forward, whatever the camera shows.' } }
    ],
    checkpoints: [
      { step: '1. Move and look', problem: 'ar-move-dir', goal: 'Turn the stick and the camera\'s yaw into a move direction.' },
      { step: '2. Waves that grow', problem: 'ar-wave-size', goal: 'Work out how many enemies each wave has.' },
      { step: '3. Spawning away from the player', problem: 'ar-spawn-order', goal: 'Order the spawn points, farthest from the player first.' },
      { step: '4. A combo score', problem: 'ar-combo', goal: 'Score a run of kills, with a multiplier for quick kills.' },
      { step: '5. Invulnerability', problem: 'ar-hits', goal: 'Count the hits that land through a moment of invulnerability.' }
    ],
    when: `- A first complete 3D game, with the systems most action games share.
- A base for your own arena, horde or survival game: new enemies, weapons and arenas fit into the same structure.
- A stress test of your performance habits: forty agents show what the Profiler lessons are for.`,
    pitfalls: `- Movement in world directions, so that the controls fight the camera.
- Spawning enemies on top of the player, or off the NavMesh where agents cannot move.
- Waves that grow by a fixed number, which stays too easy, or by too large a percentage, which becomes impossible within a few waves.
- Damage without a moment of invulnerability, so that a crowd kills the player in a single frame.
- Instantiating and destroying every enemy and spark, and finding the garbage collector, which frees unused memory and can stall a frame, in every large wave.`,
    takeaways: [
      'Move relative to the camera: right × stick.x + forward × stick.y, flattened and normalised.',
      'Grow waves by a percentage with a cap, and spawn on the NavMesh away from the player.',
      'Invulnerability windows and combos shape how a fight feels.',
      'Profile the largest wave in a build, and pool what comes and goes.'
    ],
    quiz: [
      { type: 'mcq', q: 'Why flatten the camera\'s forward direction onto the ground before using it for movement?', options: ['So that a camera tilted down does not push the player into the floor or slow it down', 'To make the camera move', 'Because NavMesh needs it', 'To save memory'], answer: 0, explain: 'A tilted forward has a vertical part; flattening and normalising keeps the speed the same whatever the camera\'s pitch.' },
      { type: 'fill', q: 'A wave has 8 enemies and the next wave has 25% more. How many does the next wave have?', answer: ['10'], explain: '8 × 1.25 = 10.' },
      { type: 'mcq', q: 'What does NavMesh.SamplePosition do for a spawn point?', options: ['Finds the nearest point on the NavMesh, so that the agent can move', 'Bakes the NavMesh', 'Moves the player', 'Plays a sound'], answer: 0, explain: 'An agent placed off the NavMesh cannot move; sampling snaps the spawn onto it.' },
      { type: 'tf', q: 'During an invulnerability window, further hits on the player do no damage.', answer: true, explain: 'That keeps a crowd from taking all the player\'s health in one frame.' },
      { type: 'mcq', q: 'Which wave should you profile to set the performance budget?', options: ['The largest one, at the cap', 'The first one', 'Any one', 'None: the Editor numbers are enough'], answer: 0, explain: 'The frame budget must hold when the most agents and effects are on screen.' }
    ],
    problems: [
      {
        id: 'ar-move-dir',
        title: 'Checkpoint 1: Moving with the Camera',
        difficulty: 'medium',
        prompt: `Write \`move_dir(stick_x, stick_y, yaw_deg)\` that returns the direction to move on the ground, \`(x, z)\`, for a stick input and a camera turned \`yaw_deg\` degrees about the vertical axis. At a yaw of 0 the camera looks along +z.

- The camera's forward on the ground is \`(sin(yaw), cos(yaw))\` and its right is \`(cos(yaw), -sin(yaw))\`, as \`(x, z)\` pairs with the yaw in radians.
- The move is \`right * stick_x + forward * stick_y\`.
- If its length is more than 1, divide it by its length, so that diagonals are not faster.
- Round both parts to 3 decimals.

Example: \`move_dir(1, 1, 0)\` returns \`(0.707, 0.707)\`.`,
        starter: `def move_dir(stick_x, stick_y, yaw_deg):
    return (stick_x, stick_y)                  # ignores the camera, and diagonals are faster`,
        solution: `import math

def move_dir(stick_x, stick_y, yaw_deg):
    yaw = math.radians(yaw_deg)
    fx, fz = math.sin(yaw), math.cos(yaw)              # the camera's forward on the ground
    rx, rz = math.cos(yaw), -math.sin(yaw)             # and its right
    x, z = rx * stick_x + fx * stick_y, rz * stick_x + fz * stick_y
    length = math.hypot(x, z)
    if length > 1:
        x, z = x / length, z / length
    return (round(x, 3), round(z, 3))`,
        hints: ['Convert the yaw to radians with math.radians before taking sin and cos.', 'math.hypot(x, z) is the length of the move.'],
        explain: `In Unity the camera gives you the two directions directly: \`Vector3.ProjectOnPlane(cam.forward, Vector3.up).normalized\` and the same for \`cam.right\`, then \`Vector3.ClampMagnitude(right * x + forward * y, 1f)\`. Clamping rather than always normalising keeps a gently pushed stick slow, which players use to walk.`,
        tests: [
          { call: 'move_dir(0, 1, 90)', expect: '(1.0, 0.0)' },
          { call: 'move_dir(1, 1, 0)', expect: '(0.707, 0.707)' },
          { call: 'move_dir(1, 0, 90)', expect: '(0.0, -1.0)' },
          { name: 'a gentle push behind', call: 'move_dir(0.5, 0, 180)', expect: '(-0.5, 0.0)', hidden: true },
          { name: 'no input', call: 'move_dir(0, 0, 45)', expect: '(0.0, 0.0)', hidden: true }
        ]
      },
      {
        id: 'ar-wave-size',
        title: 'Checkpoint 2: Wave Sizes',
        difficulty: 'easy',
        prompt: `Write \`wave_size(wave, first=4, growth=1.25, cap=40)\` that returns how many enemies wave number \`wave\` has: \`first * growth ** (wave - 1)\`, rounded to the nearest whole number with Python's \`round\`, and never more than \`cap\`.

Example: \`wave_size(10)\` returns 30, and \`wave_size(12)\` returns 40, the cap.`,
        starter: `def wave_size(wave, first=4, growth=1.25, cap=40):
    return first + wave                         # grows by one enemy per wave, with no cap`,
        solution: `def wave_size(wave, first=4, growth=1.25, cap=40):
    return min(cap, round(first * growth ** (wave - 1)))`,
        hints: ['The first wave is wave 1, so it uses growth to the power 0.', 'min(cap, ...) keeps the count at or below the cap.'],
        explain: `Python's round and Unity's Mathf.RoundToInt both round halves to the nearest even number, so the C# WaveSpawner and this function agree wave by wave. Percentage growth with a cap is a common shape for difficulty: gentle at first, steep in the middle, flat at the top, where other dials, such as faster or tougher enemies, can take over.`,
        tests: [
          { call: 'wave_size(1)', expect: '4' },
          { call: 'wave_size(10)', expect: '30' },
          { call: 'wave_size(12)', expect: '40' },
          { name: 'other settings', call: 'wave_size(3, 10, 1.5, 100)', expect: '22', hidden: true },
          { name: 'a cap below the first wave', call: 'wave_size(1, 7, 2, 5)', expect: '5', hidden: true },
          { name: 'the first twelve waves', call: '[wave_size(w) for w in range(1, 13)]', expect: '[4, 5, 6, 8, 10, 12, 15, 19, 24, 30, 37, 40]', hidden: true }
        ]
      },
      {
        id: 'ar-spawn-order',
        title: 'Checkpoint 3: Spawning Away from the Player',
        difficulty: 'medium',
        prompt: `Write \`spawn_order(points, player, min_dist)\` that returns the indices of the spawn points to use, farthest from the player first.

- \`points\` is a list of \`(x, z)\` positions and \`player\` an \`(x, z)\` position.
- Leave out every point closer to the player than \`min_dist\`; a point exactly \`min_dist\` away is kept.
- Sort the rest by distance, farthest first; points at the same distance keep their order in the list.

Example: \`spawn_order([(0, 10), (10, 0), (2, 2), (-12, 0)], (0, 0), 8)\` returns \`[3, 0, 1]\`.`,
        starter: `def spawn_order(points, player, min_dist):
    return list(range(len(points)))            # every point, even one on top of the player`,
        solution: `import math

def spawn_order(points, player, min_dist):
    far = [(math.dist(p, player), i) for i, p in enumerate(points) if math.dist(p, player) >= min_dist]
    return [i for d, i in sorted(far, key=lambda t: (-t[0], t[1]))]`,
        hints: ['math.dist(p, player) is the straight-line distance between two points.', 'Sort by the negative distance to get the farthest first, and by the index to break ties.'],
        explain: `Spawning far from the player gives it time to see enemies coming, which is what makes a horde feel fair. Choosing at random among the far points, rather than always the farthest, keeps waves from becoming predictable; the WaveSpawner above draws at random and retries when a point is too close.`,
        tests: [
          { call: 'spawn_order([(0, 10), (10, 0), (2, 2), (-12, 0)], (0, 0), 8)', expect: '[3, 0, 1]' },
          { call: 'spawn_order([(1, 1)], (0, 0), 8)', expect: '[]' },
          { call: 'spawn_order([(5, 0), (0, 5), (3, 4)], (0, 0), 5)', expect: '[0, 1, 2]' },
          { name: 'a player away from the centre', call: 'spawn_order([(0, 0), (10, 12), (20, 0)], (10, 0), 9)', expect: '[1, 0, 2]', hidden: true },
          { name: 'every point too close', call: 'spawn_order([(1, 0), (0, 1)], (0, 0), 1.5)', expect: '[]', hidden: true }
        ]
      },
      {
        id: 'ar-combo',
        title: 'Checkpoint 4: A Combo Score',
        difficulty: 'medium',
        prompt: `Write \`combo_score(kill_times, window=2.0, base=100, max_multiplier=5)\` that scores a run of kills. \`kill_times\` lists the times of the kills, in seconds, in order.

- The first kill has a multiplier of 1.
- A kill at most \`window\` seconds after the previous kill raises the multiplier by 1, up to \`max_multiplier\`.
- A kill later than that resets the multiplier to 1.
- Each kill scores \`base\` times its multiplier; return the total.

Example: \`combo_score([0, 1, 2])\` returns 600: 100 + 200 + 300.`,
        starter: `def combo_score(kill_times, window=2.0, base=100, max_multiplier=5):
    return base * len(kill_times)              # no combo at all`,
        solution: `def combo_score(kill_times, window=2.0, base=100, max_multiplier=5):
    total, multiplier, last = 0, 0, None
    for t in kill_times:
        if last is not None and t - last <= window:
            multiplier = min(max_multiplier, multiplier + 1)
        else:
            multiplier = 1
        total += base * multiplier
        last = t
    return total`,
        hints: ['Remember the time of the previous kill and the current multiplier.', 'Compare t - last with the window to decide whether the combo continues.'],
        explain: `A combo rewards the player for staying in the fight, which pushes against hiding at the edge of the arena. The cap keeps scores comparable, and the window is a design dial: shorten it and only expert play keeps the combo alive. In Unity, the HUD shows the multiplier and a bar for the time left in the window.`,
        tests: [
          { call: 'combo_score([0, 1, 2])', expect: '600' },
          { call: 'combo_score([0, 3, 6])', expect: '300' },
          { call: 'combo_score([0, 1, 2, 3, 4, 5, 6])', expect: '2500' },
          { name: 'no kills', call: 'combo_score([])', expect: '0', hidden: true },
          { name: 'a reset in the middle', call: 'combo_score([0, 2, 4.5], 2, 10)', expect: '40', hidden: true }
        ]
      },
      {
        id: 'ar-hits',
        title: 'Checkpoint 5: Invulnerability',
        difficulty: 'easy',
        prompt: `After a hit that counts, the player is invulnerable for \`invulnerable\` seconds, and hits during that time do nothing. Write \`hits_taken(hit_times, invulnerable=1.0)\` that returns how many hits count.

- \`hit_times\` lists the times of the enemies' hits, in seconds, in any order.
- A hit counts if it comes at or after the moment the last counted hit's invulnerability ends, \`t >= last + invulnerable\`, or if no hit has counted yet.

Example: \`hits_taken([0, 0.5, 1.0, 1.2, 3])\` returns 3: the hits at 0, 1.0 and 3.`,
        starter: `def hits_taken(hit_times, invulnerable=1.0):
    return len(hit_times)                      # every hit counts: a crowd wins in one frame`,
        solution: `def hits_taken(hit_times, invulnerable=1.0):
    count, safe_until = 0, None
    for t in sorted(hit_times):
        if safe_until is None or t >= safe_until:
            count += 1
            safe_until = t + invulnerable
    return count`,
        hints: ['Sort the times first; hits can arrive in any order in the list.', 'Keep the time until which the player is safe, and move it on with every counted hit.'],
        explain: `Invulnerability is a short timer in the player's health script, usually shown by the player flashing. Without it, five enemies striking in the same frame would take five hits' worth of health at once; with it, a crowd is dangerous but readable. The same pattern, a cooldown after an event, also limits how often a weapon fires or a sound plays.`,
        tests: [
          { call: 'hits_taken([0, 0.5, 1.0, 1.2, 3])', expect: '3' },
          { call: 'hits_taken([])', expect: '0' },
          { call: 'hits_taken([2, 0, 1], 1.0)', expect: '3' },
          { name: 'a short window', call: 'hits_taken([0, 0.25, 0.5], 0.2)', expect: '3', hidden: true },
          { name: 'hits in the same frame', call: 'hits_taken([5, 5, 5], 0.5)', expect: '1', hidden: true }
        ]
      }
    ],
    refs: [
      { title: 'CharacterController (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/CharacterController.html' },
      { title: 'NavMesh.SamplePosition (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/AI.NavMesh.SamplePosition.html' },
      { title: 'Vector3.ProjectOnPlane (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/Vector3.ProjectOnPlane.html' },
      { title: 'WaitUntil (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/WaitUntil.html' }
    ]
  }
  ]);
})(typeof globalThis !== 'undefined' ? globalThis : window);
