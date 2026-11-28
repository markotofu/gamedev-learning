/* Extra quiz questions for the Unity Fundamentals lessons, seen only in custom quizzes (#/quiz). See js/data/bank-start.js. */
(function (global) {
  const MLA = (global.MLA = global.MLA || {});
  MLA.data = MLA.data || {};
  MLA.data.quizBank = MLA.data.quizBank || {};
  Object.assign(MLA.data.quizBank, {
    'gameobjects-components': [
      { type: 'mcq', q: "A crate should fall and be knocked over by the player. What is the smallest change that does it?",
        options: ["Add a Rigidbody component to the crate", "Write a Crate class that inherits from GameObject", "Give the crate the tag Physics", "Make the crate a child of the camera"], answer: 0,
        explain: "Behaviour comes from components. A Rigidbody puts the crate under the physics engine, and its collider already gives it a shape." },
      { type: 'mcq', q: "Which call also searches the children of the object for a component?",
        options: ["GetComponentInChildren<T>()", "GetComponent<T>()", "GameObject.FindWithTag(tag)", "AddComponent<T>()"], answer: 0,
        explain: "GetComponentInChildren looks at the object itself and then at its children. GetComponent looks only at the object itself." },
      { type: 'tf', q: "When the object has no component of the requested type, TryGetComponent returns false and sets its out parameter to null.", answer: true,
        explain: "That is the Try pattern: the bool says whether it worked, and the out parameter is null when it did not." },
      { type: 'mcq', q: "A pickup's OnTriggerEnter(Collider other) should heal whatever entered, if it has a Health script. Which line does that safely?",
        options: ["if (other.TryGetComponent(out Health health)) health.Heal(10);", "Health health = new Health(); health.Heal(10);", "other.Heal(10);", "other.tag.Heal(10);"], answer: 0,
        explain: "TryGetComponent finds the Health on the object that entered, if it has one. A component is never made with new, and a Collider has no Heal method." }
    ],
    'inspector-serialization': [
      { type: 'mcq', q: "You add a new field, [SerializeField] float dashSpeed = 12f;, to a script used by objects in a saved scene. What value do those objects get for it?",
        options: ["12, the default", "0", "The value saved for the field above it", "None: the scene fails to load"], answer: 0,
        explain: "The scene has no saved value for a field that did not exist, so Unity uses the default from the code." },
      { type: 'tf', q: "[HideInInspector] keeps a public field from being saved with the scene.", answer: false,
        explain: "HideInInspector only hides the field; Unity still saves it. [System.NonSerialized] is the attribute that stops it being saved." },
      { type: 'mcq', q: "Which declaration keeps a field private, shows it in the Inspector and protects it from other scripts?",
        options: ["[SerializeField] private float speed;", "public float speed;", "public static float speed;", "private float speed;"], answer: 0,
        explain: "SerializeField shows and saves the private field. A public field can be changed by any script, a static field is not serialized, and a plain private field is hidden." },
      { type: 'mcq', q: "While playing, you found a good jump height in the Inspector. How do you keep it after stopping?",
        options: ["Copy Component before stopping, then Paste Component Values after", "Save the scene with Ctrl+S during Play mode", "Nothing: values changed in Play mode are kept", "Restart the editor"], answer: 0,
        explain: "Stopping Play mode puts the scene back as it was. Copying the component first and pasting its values afterwards keeps the tuned numbers." }
    ],
    'assets-import': [
      { type: 'mcq', q: "A teammate pulls your changes and every material in the scene has lost its texture. What did you most likely forget to commit?",
        options: ["The .meta files of the textures", "The Library folder", "The textures' thumbnails", "The Packages cache"], answer: 0,
        explain: "Without the .meta files, the teammate's Unity gives the textures new GUIDs, and the materials still point at the old ones." },
      { type: 'fill', q: "A 512 x 512 texture is stored as uncompressed RGBA32, without mipmaps. How many MB does it take?", answer: ["1", "1 MB"],
        explain: "512 × 512 × 32 / 8 = 1 048 576 bytes, which is 1 MB." },
      { type: 'tf', q: "Changing a texture's import settings and pressing Apply changes the PNG file on disk.", answer: false,
        explain: "Import settings live in the .meta file. Unity imports the source again into the Library folder and leaves the PNG as it is." },
      { type: 'mcq', q: "Where do you add the Cinemachine package to a project?",
        options: ["In the Package Manager, under the Unity Registry", "By copying its files into Assets", "In Project Settings, under Player", "In the Build Profiles window"], answer: 0,
        explain: "The Package Manager installs packages from the Unity Registry and records them in Packages/manifest.json." }
    ],
    'sprites-tilemaps': [
      { type: 'fill', q: "A tile sprite is 16 x 16 pixels. What Pixels Per Unit makes it exactly one unit wide?", answer: ["16"],
        explain: "Size in units is pixels / PPU, so 16 pixels at 16 pixels per unit is 1 unit." },
      { type: 'mcq', q: "A character's shadow sprite should always be drawn under the character, on the same sorting layer. What do you set?",
        options: ["The shadow's Order in Layer lower than the character's", "The shadow's Pixels Per Unit higher", "The shadow's Filter Mode to Point", "The shadow's z position to 0"], answer: 0,
        explain: "Within one sorting layer, lower Order in Layer values are drawn first, behind." },
      { type: 'tf', q: "In C#, casting a negative position such as -0.3 to int gives the right tilemap cell.", answer: false,
        explain: "A cast cuts off the fraction and gives 0, but -0.3 lies in cell -1. Tilemap.WorldToCell rounds down correctly." },
      { type: 'mcq', q: "What does tilemap.SetTile(cell, null) do?",
        options: ["Removes the tile from that cell", "Fills the cell with an empty tile asset", "Resets the whole tilemap", "Throws an error"], answer: 0,
        explain: "Passing null as the tile clears the cell." }
    ],
    'prefabs': [
      { type: 'mcq', q: "You fixed a bug in one enemy instance and want every enemy to get the fix. What do you do?",
        options: ["Apply the instance's overrides to the prefab", "Revert the instance's overrides", "Unpack the instance", "Duplicate the instance"], answer: 0,
        explain: "Apply sends the instance's changes into the prefab asset, and every instance that does not override those values follows." },
      { type: 'tf', q: "A value that an instance overrides no longer follows changes to the same value in the prefab.", answer: true,
        explain: "The override wins. Revert it if the instance should follow the prefab again." },
      { type: 'mcq', q: "What is the difference between a prefab variant and a copy of the prefab?",
        options: ["A variant keeps following its base prefab, a copy does not", "A variant cannot have overrides", "A copy is smaller on disk", "There is no difference"], answer: 0,
        explain: "A variant stores only what differs from its base, so changes to the base reach it. A copy is an independent prefab." },
      { type: 'fill', q: "Which method creates a new instance of a prefab while the game runs?", answer: ["Instantiate", "Object.Instantiate"],
        explain: "Instantiate copies the prefab into the scene and returns the copy." }
    ],
    'scenes': [
      { type: 'mcq', q: "A build starts with the wrong scene. What decides which scene a build starts with?",
        options: ["The scene at build index 0 in the Build Profiles scene list", "The scene open in the editor", "The scene with the most objects", "The scene saved last"], answer: 0,
        explain: "A build starts with the first scene of the scene list, at index 0." },
      { type: 'tf', q: "SceneManager.LoadScene loads the new scene in the next frame, not at once.", answer: true,
        explain: "The load happens in the next frame, so code right after the call still runs in the old scene." },
      { type: 'mcq', q: "Which object can DontDestroyOnLoad keep alive?",
        options: ["A root GameObject, together with its children", "Only a child object", "A single component without its GameObject", "Any asset in the Project window"], answer: 0,
        explain: "It works on root GameObjects, or components on them, and keeps their children with them." },
      { type: 'fill', q: "With allowSceneActivation set to false, at what value does AsyncOperation.progress stop?", answer: ["0.9", ".9"],
        explain: "It waits at 0.9 until allowSceneActivation becomes true and the scene switches." }
    ],
    'input-system': [
      { type: 'mcq', q: "Which call reads the current value of the Move action as a 2D vector?",
        options: ["move.ReadValue<Vector2>()", "move.WasPressedThisFrame()", "Input.GetAxis('Move')", "move.Enable()"], answer: 0,
        explain: "ReadValue returns a value action's current value; Move gives a Vector2." },
      { type: 'fill', q: "With the default stick deadzone, from 0.125 to 0.925, a stick is pushed to a length of 0.95. What length does the game read?", answer: ["1", "1.0"],
        explain: "Anything beyond the maximum of 0.925 reads as full length 1." },
      { type: 'tf', q: "One input action can have several bindings, such as the space bar and a gamepad's south button.", answer: true,
        explain: "That is the point of actions: Jump works from every device it is bound to." },
      { type: 'mcq', q: "Why read a jump press in Update rather than in FixedUpdate?",
        options: ["A press can happen between two physics steps and be missed in FixedUpdate", "FixedUpdate cannot read input at all", "Update runs fewer times than FixedUpdate", "Input only works in Update in builds"], answer: 0,
        explain: "WasPressedThisFrame is true for one frame; if no physics step runs in that frame, FixedUpdate never sees it. Remember the press in Update and use it in FixedUpdate." }
    ],
    'scriptable-objects': [
      { type: 'mcq', q: "What does a component need in order to use an EnemyStats asset?",
        options: ["A serialized field of type EnemyStats, with the asset dragged into it", "The asset added to its GameObject as a component", "A call to AddComponent<EnemyStats>()", "The asset placed in the scene"], answer: 0,
        explain: "Assets are referenced from serialized fields, like textures or prefabs." },
      { type: 'tf', q: "Every enemy that references the same ScriptableObject asset sees the same values.", answer: true,
        explain: "There is one asset, and every reference points at it." },
      { type: 'fill', q: "Which method makes a runtime copy of a ScriptableObject asset that can be changed without touching the asset?", answer: ["Instantiate", "Object.Instantiate", "ScriptableObject.Instantiate"],
        explain: "Instantiate(stats) returns an independent copy of the asset." },
      { type: 'mcq', q: "A game stores the player's settings in a ScriptableObject and changes them in a build. What happens when the game quits?",
        options: ["The changes are lost unless the game saves them itself, for example to a file", "They are written into the asset for the next start", "The build refuses to change assets", "They are saved to PlayerPrefs automatically"], answer: 0,
        explain: "Builds cannot write to assets. Changes last until the game quits; save them yourself if they must persist." }
    ]
  });
})(typeof globalThis !== 'undefined' ? globalThis : window);
