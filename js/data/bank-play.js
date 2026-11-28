/* Extra quiz questions for the Gameplay Systems lessons, seen only in custom quizzes (#/quiz). See js/data/bank-start.js. */
(function (global) {
  const MLA = (global.MLA = global.MLA || {});
  MLA.data = MLA.data || {};
  MLA.data.quizBank = MLA.data.quizBank || {};
  Object.assign(MLA.data.quizBank, {
    'audio': [
      { type: 'mcq', q: "Which component hears the scene for the player?",
        options: ["Audio Listener", "Audio Source", "Audio Mixer", "AudioClip"], answer: 0,
        explain: "The Audio Listener, normally on the Main Camera, is the ear; every Audio Source plays into it." },
      { type: 'fill', q: "A slider at 0.01 is turned into decibels with 20 × log10(slider). How many decibels does the mixer get?", answer: ["-40", "−40"],
        explain: "log10(0.01) = −2, and 20 × −2 = −40 dB." },
      { type: 'tf', q: "Calling Play() twice in quick succession on the same Audio Source plays two overlapping copies of the clip.", answer: false,
        explain: "Play restarts the clip. PlayOneShot is the call that lets copies overlap." },
      { type: 'mcq', q: "An Audio Source with Linear rolloff has Min Distance 2 and Max Distance 12. What is its volume factor 7 m from the listener?",
        options: ["0.5", "0.29", "0.58", "0"], answer: 0,
        explain: "(12 − 7) / (12 − 2) = 5 / 10 = 0.5." }
    ],
    'character-controller': [
      { type: 'mcq', q: "What does CharacterController.Move expect as its argument?",
        options: ["The movement for this frame: velocity × Time.deltaTime", "A velocity in metres per second", "A force in newtons", "A target position in world space"], answer: 0,
        explain: "Move takes the displacement to make now, so multiply the velocity by the frame time." },
      { type: 'fill', q: "A jump should rise 2 m with a gravity of 25 m/s². What jump speed, in m/s, does that need?", answer: ["10"],
        explain: "√(2 × 25 × 2) = √100 = 10 m/s." },
      { type: 'tf', q: "Jump buffering lets a press made just before landing start a jump on the landing frame.", answer: true,
        explain: "The press waits for up to the buffer time, and the jump starts as soon as the character is grounded." },
      { type: 'mcq', q: "A character running at 8 m/s decelerates at 16 m/s² after the stick is let go. About how far does it slide?",
        options: ["2 m", "0.5 m", "4 m", "8 m"], answer: 0,
        explain: "top² / (2 × deceleration) = 64 / 32 = 2 m." }
    ],
    'cameras-cinemachine': [
      { type: 'fill', q: "A pixel-art game uses 16 pixels per unit and is drawn 320 pixels tall. What orthographic Size shows exactly that?", answer: ["10"],
        explain: "Size is half the view's height: 320 / (2 × 16) = 10 units." },
      { type: 'mcq', q: "Which namespace do Cinemachine 3 scripts use?",
        options: ["Unity.Cinemachine", "Cinemachine", "UnityEngine.Cinemachine", "UnityEditor.Cinemachine"], answer: 0,
        explain: "Cinemachine 3 moved everything into Unity.Cinemachine; Cinemachine 2 used the namespace Cinemachine." },
      { type: 'tf', q: "Once a Cinemachine Brain is on the camera, the live CinemachineCamera drives the camera's position, rotation and lens.", answer: true,
        explain: "The Brain applies the live shot to the Unity camera every frame, so the camera's own fields are locked." },
      { type: 'mcq', q: "A camera has a dead zone 2 units to each side of its focus. The target moves from 0.5 units right of the focus to 3 units right. How far does the camera move?",
        options: ["1 unit to the right", "3 units to the right", "2.5 units to the right", "It does not move"], answer: 0,
        explain: "The target passes the edge at 2 by 1 unit, so the camera moves 1 unit to keep it on the edge." }
    ],
    'ui-basics': [
      { type: 'mcq', q: "Which Canvas Render Mode draws the UI on top of everything, at the size of the screen?",
        options: ["Screen Space - Overlay", "Screen Space - Camera", "World Space", "Constant Pixel Size"], answer: 0,
        explain: "Overlay is the usual choice for HUDs and menus. Constant Pixel Size is a Canvas Scaler mode, not a Render Mode." },
      { type: 'fill', q: "A 200 × 100 panel is anchored at the centre of a 1920 × 1080 canvas, with its pivot at its centre and Pos X and Pos Y at 0. At what x is its left edge?", answer: ["860"],
        explain: "The centre is at x = 960 and half the width is 100: 960 − 100 = 860." },
      { type: 'tf', q: "Under a Canvas, an element lower in the Hierarchy is drawn on top of the ones above it.", answer: true,
        explain: "uGUI draws in Hierarchy order, so the last child is drawn last, on top." },
      { type: 'mcq', q: "Which line makes a Button call a method when it is clicked, set up in code?",
        options: ["button.onClick.AddListener(Method)", "button.OnClick(Method)", "button.Click += Method", "button.SetListener(Method)"], answer: 0,
        explain: "onClick is a UnityEvent; AddListener adds a method to it and RemoveListener takes it away." }
    ],
    'game-state-saving': [
      { type: 'mcq', q: "The pause menu's buttons stop working after Time.timeScale is set to 0. Which of these is the likely cause?",
        options: ["Something else is wrong: UI buttons keep working at timeScale 0", "timeScale 0 always disables the UI", "Buttons need FixedUpdate", "The EventSystem only runs in scaled time"], answer: 0,
        explain: "UI input runs on unscaled time, so a pause menu works at timeScale 0; look for a missing EventSystem or a blocking image instead." },
      { type: 'fill', q: "A save written by version 1 is loaded by a game at version 4. How many upgrade steps run?", answer: ["3", "three"],
        explain: "1 to 2, 2 to 3 and 3 to 4." },
      { type: 'tf', q: "WaitForSecondsRealtime keeps counting while Time.timeScale is 0.", answer: true,
        explain: "It waits in real time; WaitForSeconds waits in scaled time and never finishes while the game is paused." },
      { type: 'mcq', q: "Why write a save to a temporary file and then replace the old one?",
        options: ["So that a crash during the write leaves the last good save in place", "Because JsonUtility cannot write to existing files", "To make the save smaller", "Because persistentDataPath is read-only"], answer: 0,
        explain: "Only a finished file replaces the old save, so the player never loads half a file." }
    ],
    'balance-curves': [
      { type: 'fill', q: "An XP curve is 50 × L². How much XP does level 4 need?", answer: ["800"],
        explain: "50 × 16 = 800." },
      { type: 'mcq', q: "A target has 150 armour. What fraction of each hit's damage gets through?",
        options: ["40%", "60%", "50%", "25%"], answer: 0,
        explain: "100 / (100 + 150) = 0.4." },
      { type: 'tf', q: "An exponential XP curve eventually needs more XP per level than any quadratic curve.", answer: true,
        explain: "Multiplying by the same factor each level outgrows any fixed power of the level in the end." },
      { type: 'mcq', q: "Weapon A does 50 damage twice a second; weapon B does 25 damage four times a second. Against 100 HP, which kills faster?",
        options: ["A: two hits, 0.5 s", "B: four hits, 0.75 s", "Both take the same time", "Neither, they have the same DPS"], answer: 0,
        explain: "A needs 2 hits, (2 − 1) / 2 = 0.5 s; B needs 4, (4 − 1) / 4 = 0.75 s, although both do 100 damage per second." }
    ],
    'animation-animator': [
      { type: 'mcq', q: "Which window shows an Animator Controller's states and transitions?",
        options: ["Window > Animation > Animator", "Window > Animation > Animation", "Window > General > Inspector", "Window > Rendering > Lighting"], answer: 0,
        explain: "The Animator window edits the state machine; the Animation window edits clips." },
      { type: 'fill', q: "A transition has Has Exit Time ticked with an Exit Time of 0.75 on a 2-second clip. After how many seconds of the clip can it fire?", answer: ["1.5"],
        explain: "Exit Time is a fraction of the clip: 0.75 × 2 s = 1.5 s." },
      { type: 'tf', q: "Animator.StringToHash turns a parameter name into an id once, so that setting it each frame avoids a string lookup.", answer: true,
        explain: "Keep the ids in static readonly fields and pass them to SetFloat, SetBool and SetTrigger." },
      { type: 'mcq', q: "Where does a footstep sound that must play when a foot touches the ground belong?",
        options: ["An Animation Event on the frames where the feet land", "A timer in Update", "A transition condition", "The Animator's Speed parameter"], answer: 0,
        explain: "An event on the clip stays in step with the animation at any speed." }
    ],
    'enemy-state-machines': [
      { type: 'mcq', q: "An enemy chases the player's exact position through walls after losing sight. Why does that feel unfair?",
        options: ["It knows where the hidden player is, which looks like cheating", "It moves too slowly", "It uses arrive instead of seek", "It has too few states"], answer: 0,
        explain: "Chasing the last seen position gives the player a fair chance to escape." },
      { type: 'fill', q: "An enemy moving at (2, 0) m/s wants (5, 0) m/s, with a top acceleration of 10 m/s² and steps of 0.1 s. What is its new speed in m/s?", answer: ["3"],
        explain: "The steering (3, 0) is cut to 10 × 0.1 = 1, so the speed becomes 2 + 1 = 3." },
      { type: 'tf', q: "Seek is the better choice for an enemy that should stop exactly at a door.", answer: false,
        explain: "Seek arrives at full speed and overshoots; arrive slows down inside its radius and stops." },
      { type: 'mcq', q: "What does the F.E.A.R. talk say its characters' state machine had?",
        options: ["Only three states, with A* planning sequences of actions", "Hundreds of states, one per behaviour", "No states at all", "A behaviour tree in place of states"], answer: 0,
        explain: "Orkin's GDC 2006 talk describes three states, Goto, Animate and UseSmartObject, with a planner choosing the actions." }
    ],
    'pathfinding-astar': [
      { type: 'fill', q: "On a four-way grid, a cell is 3 columns and 4 rows away from the goal. What is its Manhattan distance?", answer: ["7"],
        explain: "|3| + |4| = 7." },
      { type: 'mcq', q: "Why does A* skip an entry that comes out of the open set with a higher g than the one recorded for its cell?",
        options: ["It is out of date: the cell was reached more cheaply after the entry was added", "It belongs to a wall", "It is the goal", "Its heuristic is too small"], answer: 0,
        explain: "With a heap, old entries stay behind when a cell improves; skipping them avoids expanding a cell twice." },
      { type: 'tf', q: "On a grid where some cells cost more to cross, a breadth-first search that counts steps still finds the cheapest path.", answer: false,
        explain: "Counting steps ignores costs; Dijkstra or A* weigh each step by its cost." },
      { type: 'mcq', q: "What did Factorio's 2019 pathfinding upgrade change about its A* search?",
        options: ["It used a smarter heuristic from a search over a simplified map of chunks", "It replaced A* with random walks", "It removed the heuristic", "It searched only one chunk at a time"], answer: 0,
        explain: "Friday Facts #317 describes an abstract pathfinder over contracted chunks that supplies the heuristic for the same base A* search." }
    ],
    'navmesh': [
      { type: 'mcq', q: "Agents stop dead at every waypoint of a patrol. Which NavMeshAgent setting fixes it?",
        options: ["Turn off Auto Braking", "Raise the Stopping Distance to 10", "Lower the Speed", "Tick Carve"], answer: 0,
        explain: "Auto Braking slows an agent before each destination; patrols should glide through." },
      { type: 'fill', q: "A shallow river has an area cost of 4. How many metres of Walkable ground does 3 m of river count as?", answer: ["12"],
        explain: "3 × 4 = 12." },
      { type: 'tf', q: "Objects with a NavMeshAgent are left out when a NavMesh Surface bakes.", answer: true,
        explain: "The bake skips objects with a NavMeshAgent or a NavMesh Obstacle, so moving characters do not punch holes in the map." },
      { type: 'mcq', q: "Which component joins two parts of a NavMesh across a gap that agents should jump?",
        options: ["NavMesh Link", "NavMesh Obstacle", "NavMesh Surface", "Rigidbody"], answer: 0,
        explain: "A link lets agents cross between places the bake left apart." }
    ]
  });
})(typeof globalThis !== 'undefined' ? globalThis : window);
