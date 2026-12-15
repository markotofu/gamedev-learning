/* Extra quiz questions for the Shipping lessons, seen only in custom quizzes (#/quiz). See js/data/bank-start.js. */
(function (global) {
  const MLA = (global.MLA = global.MLA || {});
  MLA.data = MLA.data || {};
  MLA.data.quizBank = MLA.data.quizBank || {};
  Object.assign(MLA.data.quizBank, {
    'debugging': [
      { type: 'mcq', q: "What does the Console's Error Pause button do?",
        options: ["Pauses the game at the first error", "Hides every error", "Clears the Console on Play", "Switches to Debug mode"], answer: 0,
        explain: "With Error Pause on, Play mode pauses as soon as an error is logged, so you can look around the scene." },
      { type: 'tf', q: "Debug.Assert writes an error only when its condition is false.", answer: true,
        explain: "An assert states a rule; it stays silent while the rule holds." },
      { type: 'mcq', q: "A NullReferenceException points at a line that calls a method on a serialized field. What usually fixes it?",
        options: ["Drag the missing object into that field in the Inspector", "Add a using line", "Restart Unity", "Rename the script"], answer: 0,
        explain: "The field was left empty in the Inspector while the script uses it; in Unity 6.4 that shows up as a NullReferenceException at the line that uses the field." },
      { type: 'fill', q: "Which key in VS Code steps into the method called on the current line while paused at a breakpoint?", answer: ["F11"],
        explain: "F11 steps into, F10 steps over, F5 continues." }
    ],
    'version-control': [
      { type: 'mcq', q: "What does a .meta file hold?",
        options: ["The asset's GUID and import settings", "A backup copy of the asset", "The Git history of the asset", "The asset's thumbnail only"], answer: 0,
        explain: "The GUID is how scenes and prefabs refer to the asset." },
      { type: 'tf', q: "The .sln and .csproj files belong in the repository.", answer: false,
        explain: "Unity writes them again on every machine, so the standard .gitignore leaves them out." },
      { type: 'mcq', q: "Which tool, installed with the Unity Editor, merges scenes and prefabs by objects rather than lines?",
        options: ["UnityYAMLMerge", "Git LFS", "The Profiler", "The Package Manager"], answer: 0,
        explain: "UnityYAMLMerge, Smart Merge, understands the structure of Unity's YAML files." },
      { type: 'mcq', q: "When should Git LFS be set up for a project's textures and sounds?",
        options: ["Before the first large file is committed", "After the first release", "Only when the repository reaches 10 GB", "Never: Git handles large files well"], answer: 0,
        explain: "Moving files to LFS later rewrites the history." }
    ],
    'profiling-performance': [
      { type: 'fill', q: "What is the frame budget, in milliseconds, at 30 frames per second? Give one decimal.", answer: ["33.3"],
        explain: "1000 / 30 = 33.3 ms." },
      { type: 'mcq', q: "Which version of a physics query avoids allocating a new array every call?",
        options: ["The NonAlloc version that fills a buffer you keep", "The one called from Update", "The one with the largest radius", "Any query called in FixedUpdate"], answer: 0,
        explain: "NonAlloc and list-taking versions reuse memory you allocated once." },
      { type: 'tf', q: "Incremental garbage collection makes collecting faster overall.", answer: false,
        explain: "It spreads the same work over several frames, so the spikes are smaller; it does not do less work." },
      { type: 'mcq', q: "Why can a game run fast in the Editor and slowly on a phone?",
        options: ["The phone's CPU and GPU are slower, and the Editor numbers are not the device's", "Phones do not run C#", "The Profiler slows phones down", "The phone ignores the frame budget"], answer: 0,
        explain: "Always profile a development build on the target device." }
    ],
    'cpu-costs': [
      { type: 'mcq', q: "Where does the Profiler show that physics ran more than once in a frame?",
        options: ["The Calls column of Physics.Processing or Physics.Simulate in the Hierarchy", "The Stats window's Set Pass Calls", "The Console", "The Frame Debugger's event list"], answer: 0,
        explain: "Physics catches up with several steps after a long frame, and the Calls column counts them." },
      { type: 'tf', q: "Unity still calls Update every frame on a script whose enabled is false.", answer: false,
        explain: "A disabled script gets no Update, so a script with nothing to do can switch itself off." },
      { type: 'fill', q: "How many checks does it take to compare every pair of 400 agents?", answer: ["79800", "79,800"],
        explain: "400 × 399 / 2 = 79,800." },
      { type: 'mcq', q: "What does Optimize Game Objects, in a model's Rig tab, do?",
        options: ["Keeps the skeleton inside the Animator instead of as Transforms, which makes animated characters cheaper", "Removes the model's materials", "Combines the model's meshes for static batching", "Bakes its animation into the mesh"], answer: 0,
        explain: "Bones a script needs can stay as Transforms through Extra Transforms to Expose." },
      { type: 'mcq', q: "Which UI elements should keep Raycast Target ticked?",
        options: ["Only those that take clicks or touches, such as buttons", "Every image and text", "Only text", "None: it is for physics raycasts"], answer: 0,
        explain: "Each touch is tested against every graphic with Raycast Target ticked, so untick it on everything else." }
    ],
    'memory-loading': [
      { type: 'mcq', q: "Where do you open the Memory Profiler once its package is installed?",
        options: ["Window > Analysis > Memory Profiler", "Window > General > Memory", "Edit > Preferences > Memory", "Jobs > Memory Profiler"], answer: 0,
        explain: "The package adds Window > Analysis > Memory Profiler, beside the Profiler." },
      { type: 'tf', q: "A snapshot taken of the Editor counts the Editor's own memory too.", answer: true,
        explain: "Use snapshots of the Editor to find problems, and a development build on the device for numbers to compare with a budget." },
      { type: 'mcq', q: "What does turning on Read/Write cost for a texture?",
        options: ["A second copy of the texture in memory, for scripts to read", "Nothing until a script reads it", "A slower import, and nothing while the game runs", "Its mipmaps"], answer: 0,
        explain: "Unity keeps a copy of the data for scripts, which doubles the texture's memory. Leave it off unless a script reads the pixels." },
      { type: 'mcq', q: "Every asset in this kind of folder goes into every build, whether the game uses it or not, and a script loads it by its path. Which folder is it?",
        options: ["A folder named Resources", "An Addressables group", "A folder named Editor", "A folder named Scenes"], answer: 0,
        explain: "Resources.Load reads from any folder named Resources. Unity's manual calls it fine for prototypes and small projects; many assets in it slow the game's start." },
      { type: 'fill', q: "A game holds 150 MB of shared assets. The Mountain's own assets take 160 MB and the Castle's 240 MB, and the Mountain's are released only once the Castle's have loaded. How many MB does the game hold while the player enters the Castle?", answer: ["550"],
        explain: "150 + 160 + 240 = 550 MB: at the border, both areas are in memory with the shared assets." }
    ],
    'playtesting-telemetry': [
      { type: 'mcq', q: "A level has 0.6 deaths per attempt while the others have about 0.3. What do you look at next?",
        options: ["Where along the level the deaths happen", "The average frame rate", "The players' names", "The level's file size"], answer: 0,
        explain: "The positions show whether one spot or the whole level is too hard." },
      { type: 'tf', q: "Counting rows of start events per level gives the number of players who reached each level.", answer: false,
        explain: "That counts attempts; count distinct sessions, with nunique, for players." },
      { type: 'mcq', q: "Which of these should a telemetry event never contain?",
        options: ["The player's email address", "The level number", "The time since the attempt started", "A random session id"], answer: 0,
        explain: "Design questions need data about play, not about people." },
      { type: 'fill', q: "58 players start a level and 52 finish it. How many did the level lose?", answer: ["6"],
        explain: "58 − 52 = 6." }
    ],
    'builds': [
      { type: 'mcq', q: "What does a Windows build need to run on another computer?",
        options: ["The whole build folder: the .exe, its _Data folder and the DLLs beside it", "Only the .exe", "The Unity Editor", "The project's Assets folder"], answer: 0,
        explain: "The .exe is only a launcher; the game's data and the engine live in the files around it." },
      { type: 'tf', q: "A Web build compressed with Brotli needs a web server that sends the right Content-Encoding header, or the Decompression Fallback option.", answer: true,
        explain: "Without one or the other, the browser cannot read the compressed files." },
      { type: 'fill', q: "Which scene index loads first when a build starts?", answer: ["0"],
        explain: "The scene at the top of the Scene List, index 0." },
      { type: 'mcq', q: "Which version comes after 1.4.2 for a bug fix that changes nothing else?",
        options: ["1.4.3", "1.5.0", "2.0.0", "1.4.2.1"], answer: 0,
        explain: "A patch release raises the last number." }
    ],
    'touch-mobile': [
      { type: 'mcq', q: "Which call must come before a script reads Touch.activeTouches?",
        options: ["EnhancedTouchSupport.Enable()", "TouchSimulation.Enable()", "InputSystem.EnableDevice(Touchscreen.current)", "Application.targetFrameRate = 60"], answer: 0,
        explain: "Enhanced touch is off until it is enabled, and reading activeTouches before that throws an InvalidOperationException. TouchSimulation only turns the mouse into a touchscreen." },
      { type: 'fill', q: "A phone has 400 dots per inch. How many pixels wide is a button 8 mm wide, to the nearest pixel?", answer: ["126"],
        explain: "pixels = mm × dpi / 25.4 = 8 × 400 / 25.4 = 126." },
      { type: 'tf', q: "The Device Simulator shows how fast the game will run on the phone it simulates.", answer: false,
        explain: "It simulates the screen, the safe area, rotation and one finger, but not the phone's speed or its graphics; only a build on a real phone shows those." },
      { type: 'mcq', q: "A game uses the default project-wide actions, and a tap on its on-screen jump button also attacks. Why?",
        options: ["Attack is bound to `<Touchscreen>/primaryTouch/tap`, which fires for a quick tap anywhere", "The On-Screen Button presses two gamepad buttons at once", "Jump and Attack share the south button", "The Event System sends every tap to every button"], answer: 0,
        explain: "Remove that binding and give Attack an on-screen button of its own, for example on `<Gamepad>/buttonWest`." }
    ],
    'unity-tests': [
      { type: 'mcq', q: "Why can a test assembly not test a script in Assets/Scripts that has no assembly definition?",
        options: ["Assembly definitions cannot reference Assembly-CSharp, where such scripts go", "Tests only run in builds", "The script is not public", "Scripts must be in a Tests folder"], answer: 0,
        explain: "Give the code under test its own assembly definition and reference it." },
      { type: 'tf', q: "[TestCase] runs the same test method with different arguments, each shown as its own test.", answer: true,
        explain: "It keeps a table of cases in one place." },
      { type: 'mcq', q: "Which test needs to be a Play Mode test?",
        options: ["A ball falling under gravity", "A damage formula", "Parsing a save file", "A state machine's transition table"], answer: 0,
        explain: "Physics needs frames to run; the others are plain C#." },
      { type: 'fill', q: "Which command-line argument names the file Unity writes the test results to?", answer: ["-testResults", "testResults"],
        explain: "The results follow NUnit's XML format." }
    ],
    'capstone-platformer': [
      { type: 'mcq', q: "Why keep the hero's run speed, jump speed and gravity scale in one place, such as a ScriptableObject?",
        options: ["The level's gaps depend on them, so designers and code must read the same numbers", "Unity requires it", "It makes the hero faster", "So that they cannot be changed"], answer: 0,
        explain: "Change one, and every gap in every level has to be checked again." },
      { type: 'fill', q: "With 0.82 s in the air at 8 m/s, what is the widest gap, in whole tiles of 1 m, a jump clears?", answer: ["6"],
        explain: "8 × 0.82 = 6.56 m, so 6 whole tiles." },
      { type: 'mcq', q: "A slime walks off a ledge and falls. Which check is missing?",
        options: ["A raycast down from just ahead of its feet", "A wall check", "A trigger collider", "Coyote time"], answer: 0,
        explain: "Walls are checked ahead; ledges are checked below the next step." },
      { type: 'tf', q: "Walking back past an earlier checkpoint should move the respawn point back to it.", answer: false,
        explain: "Only a checkpoint further on moves the respawn point, so progress is never lost." }
    ],
    'capstone-arena': [
      { type: 'mcq', q: "What does the stick's y value move the player along, in camera-relative movement?",
        options: ["The camera's forward, flattened onto the ground", "World forward, +z", "The player's up direction", "The camera's up"], answer: 0,
        explain: "Up on the stick moves away from the camera, whichever way it faces." },
      { type: 'fill', q: "A first wave of 4 grows by 25% per wave. How many enemies does wave 3 have, rounded?", answer: ["6"],
        explain: "4 × 1.25² = 6.25, which rounds to 6." },
      { type: 'mcq', q: "Why spawn enemies at points at least a few metres from the player?",
        options: ["So that the player has time to see them coming", "So that NavMesh works", "To save memory", "Because spawn points must be far apart"], answer: 0,
        explain: "An enemy appearing on top of the player feels unfair." },
      { type: 'tf', q: "A combo multiplier resets when the next kill comes later than the combo window.", answer: true,
        explain: "That is what makes quick kills worth more." }
    ],
    'industry-practices': [
      { type: 'mcq', q: "In which phase does a game have every feature in place, however rough?",
        options: ["Alpha", "Beta", "Prototype", "Vertical slice"], answer: 0,
        explain: "Alpha means feature complete; beta means content complete, with the work turning to bugs and polish." },
      { type: 'tf', q: "A greybox level uses untextured shapes so that its layout can be tested before any art is made for it.", answer: true,
        explain: "Changing a layout of grey cubes takes minutes; changing a finished, decorated level takes days." },
      { type: 'mcq', q: "A rare crash in the tutorial and a frequent cosmetic glitch in a secret room: which is usually fixed first?",
        options: ["The crash: its severity is high and every player passes the tutorial", "The glitch, because it happens more often", "Whichever was reported first", "Neither, until beta"], answer: 0,
        explain: "Severity and how many players meet a bug both raise its priority." },
      { type: 'fill', q: "A team's tasks add up to 40 days, and its records show projects take about 25% longer than their estimates. How many days should it plan for?", answer: ["50"],
        explain: "40 × 1.25 = 50 days, or cut a fifth of the scope to keep the 40-day date." }
    ],
    'publishing': [
      { type: 'mcq', q: "Which licence lets you put an asset in a game you sell without crediting anyone?",
        options: ["CC0", "CC BY", "CC BY-NC", "CC BY-SA"], answer: 0,
        explain: "CC0 gives up every right. CC BY and CC BY-SA ask for credit, and CC BY-NC forbids commercial use." },
      { type: 'tf', q: "A font under the SIL Open Font License may be bundled in a game that is sold.", answer: true,
        explain: "The OFL allows bundling with any program, sold or free; the font may not be sold on its own, and its notice and licence text go with it." },
      { type: 'mcq', q: "Under Steam's refund rule, which purchase can a player have refunded?",
        options: ["Bought 10 days ago, played for 90 minutes", "Bought 20 days ago, played for 30 minutes", "Bought 3 days ago, played for 5 hours", "Bought a month ago, never started"], answer: 0,
        explain: "Steam refunds a game bought within the last two weeks and played for less than two hours." },
      { type: 'fill', q: "What is the name of the log file that a Windows build writes in AppData/LocalLow/CompanyName/ProductName?", answer: ["Player.log"],
        explain: "Player.log holds everything Debug.Log printed and every error; Application.consoleLogPath gives its full path." },
      { type: 'mcq', q: "A store keeps 10% of a developer's first $1 million each year and 20% above it. What does it keep of $1,500,000?",
        options: ["$200,000", "$300,000", "$150,000", "$250,000"], answer: 0,
        explain: "10% of the first $1,000,000 is $100,000, and 20% of the other $500,000 is another $100,000." }
    ]
  });
})(typeof globalThis !== 'undefined' ? globalThis : window);
