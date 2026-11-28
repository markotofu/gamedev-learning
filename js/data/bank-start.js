/* Extra quiz questions for the Start Here lessons. They appear only in custom quizzes (#/quiz), never in a lesson's own
   quiz or the review queue. Keyed by lesson id; the format is the lesson quiz format (docs/CONTENT_GUIDE.md). Every
   branch has a file like this one: js/data/bank-<branch id>.js. */
(function (global) {
  const MLA = (global.MLA = global.MLA || {});
  MLA.data = MLA.data || {};
  MLA.data.quizBank = MLA.data.quizBank || {};
  Object.assign(MLA.data.quizBank, {
    'install-unity': [
      { type: 'mcq', q: "Which version is newer: 6000.4.10f1 or 6000.4.2f1?",
        options: ["6000.4.10f1", "6000.4.2f1", "They are the same version", "It cannot be told from the numbers"], answer: 0,
        explain: "Compare the patch numbers as numbers: 10 is more than 2. Compared as text, 2 would wrongly come out ahead." },
      { type: 'tf', q: "Opening a project made with Unity 6.0 in Unity 6.4 upgrades the project.", answer: true,
        explain: "A newer editor converts the project when it opens it, and the older editor may not open it again afterwards. Back up or commit first." },
      { type: 'mcq', q: "A teammate wants to build the game for iPhone. Which module do they add in the Hub?",
        options: ["iOS Build Support", "Web Build Support", "Documentation", "A language pack"], answer: 0,
        explain: "iOS Build Support produces an Xcode project; the final build then happens on a Mac." },
      { type: 'fill', q: "In the version 6000.0.58f2, which build of the final release is it?", answer: "2",
        explain: "The number after the letter f is the build: f2 is the second build of this final release." }
    ],
    'editor-tour': [
      { type: 'mcq', q: "You want to change a setting of the selected crate's collider. Which window shows it?",
        options: ["The Inspector", "The Console", "The Project window", "The Game view"], answer: 0,
        explain: "The Inspector lists every component of the selection, the Box Collider included." },
      { type: 'tf', q: "The Game view shows the scene through the camera of the game.", answer: true,
        explain: "The Scene view has its own free camera for editing; the Game view shows what the player will see." },
      { type: 'mcq', q: "Which tool does the key E select in the Scene view?",
        options: ["Rotate", "Move", "Scale", "View"], answer: 0,
        explain: "Q is View, W is Move, E is Rotate and R is Scale." },
      { type: 'fill', q: "A camera with a 90° field of view frames an object whose bounding sphere has a radius of 1. How far from the centre must it stand? Give two decimals.", answer: ["1.41", "1.414"],
        explain: "d = r / sin(θ / 2) = 1 / sin 45° = 1 / 0.707 = 1.41. A wider view lets the camera stand closer." }
    ],
    'first-scene': [
      { type: 'mcq', q: "Which method of a MonoBehaviour runs once, before the first frame?",
        options: ["Start", "Update", "FixedUpdate", "OnDestroy"], answer: 0,
        explain: "Start runs once, before the first Update of the script. Update then runs every frame." },
      { type: 'mcq', q: "A Plane primitive has the scale (3, 1, 3). How big is it?",
        options: ["30 by 30 units", "3 by 3 units", "10 by 10 units", "9 by 9 units"], answer: 0,
        explain: "A plane is 10 by 10 units at scale 1, so a scale of 3 makes it 30 by 30." },
      { type: 'fill', q: "A pickup turns at 120 degrees per second. Which way does it face after 4 seconds, as an angle from 0 to 360?", answer: "120",
        explain: "120 × 4 = 480 degrees, and 480 − 360 = 120: one full turn plus a third." },
      { type: 'tf', q: "Changing Spin Speed in the Inspector during Play mode changes how fast the pickup turns while the game runs.", answer: true,
        explain: "The script reads the field every frame, so the change shows at once. It is undone when Play mode ends." }
    ],
    'what-is-engine': [
      { type: 'mcq', q: "A crate falls off a shelf and lands on the floor of a Unity scene. Which part of the game moves it down?",
        options: ["The engine's physics system", "Your script, frame by frame", "The renderer", "The Inspector"], answer: 0,
        explain: "Gravity and collisions are the physics system's job. A script only needs to give the crate a Rigidbody, and the engine does the rest." },
      { type: 'tf', q: "Values you change in the Inspector while the game runs in Play mode are kept after you stop it.", answer: false,
        explain: "When Play mode ends, the editor restores every object to how it was before Play. Note good values down, or change them after stopping." },
      { type: 'mcq', q: "A shooter gives the player three lives. Where is that rule written?",
        options: ["In a script of your game", "In the engine's renderer", "In the physics settings", "In Unity Hub"], answer: 0,
        explain: "The number of lives is a rule of your game, not a chore every game shares, so your own script holds it." },
      { type: 'fill', q: "An engine draws 60 frames per second. How many frames does it draw in 2.5 seconds?", answer: "150",
        explain: "60 frames per second × 2.5 seconds = 150 frames, and the whole loop of systems runs once for each of them." }
    ],
    'game-loop': [
      { type: 'fill', q: "A game runs at a steady 50 frames per second. How long is each frame, in seconds?", answer: ["0.02", "1/50"],
        explain: "One second divided by 50 frames is 0.02 s per frame, the same length as Unity's default fixed time step." },
      { type: 'mcq', q: "A frame takes 25 ms and the fixed time step is 20 ms. Nothing was owed before the frame. How many fixed steps run after it?",
        options: ["1, with 5 ms carried over", "2", "0, with 25 ms carried over", "1, and the extra 5 ms is dropped"], answer: 0,
        explain: "20 ms fits once into 25 ms. The remaining 5 ms is kept and added to the next frame's time." },
      { type: 'tf', q: "Unity calls Update once per rendered frame.", answer: true,
        explain: "Update runs once each frame before the frame is drawn, so how often it runs depends on the frame rate. FixedUpdate follows the fixed time step instead." },
      { type: 'mcq', q: "Which value should a timer subtract each frame to count down 3 seconds correctly at any frame rate?",
        options: ["Time.deltaTime", "1", "The frame number", "Time.fixedDeltaTime, inside Update"], answer: 0,
        explain: "The frame times add up to the elapsed time, so subtracting Time.deltaTime each frame reaches zero after 3 seconds whatever the frame rate." }
    ]
  });
})(typeof globalThis !== 'undefined' ? globalThis : window);
