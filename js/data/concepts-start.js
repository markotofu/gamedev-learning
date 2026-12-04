/* Start Here: what a game engine does, and the game loop. Lessons for Unity 6.4 (6000.4); see docs/COURSE_PLAN.md. */
(function (global) {
  const MLA = (global.MLA = global.MLA || {});

  MLA.content.add([
  // =====================================================================================
  {
    id: 'what-is-engine',
    branch: 'start',
    title: 'What a Game Engine Does',
    short: 'Game engines',
    level: 1,
    minutes: 20,
    prereqs: [],
    tags: ['game engine', 'engine', 'unity', 'editor', 'runtime', 'systems', 'input', 'physics', 'audio', 'rendering', 'play mode'],
    summary: 'Find out what a game engine such as Unity does for you, what is left for you to write, and what the Unity Editor adds on top.',
    why: `Before you write a line of game code, it helps to know what the engine does for you and what it leaves to you. Unity reads the controller, simulates physics, plays sound and draws the picture. Your scripts supply the rules of your game.

Knowing where that line runs tells you which problems are already solved, and where to look when something goes wrong.`,
    objectives: [
      'Name the systems an engine runs every frame: input, physics, scripts, animation, audio and rendering',
      "Separate the engine's work from your game's rules for a concrete feature, such as a jump",
      'Describe what the Unity Editor adds on top of the engine: scenes, the Inspector, assets and Play mode'
    ],
    sections: [
      { type: 'text', title: 'An engine runs the game for you', md: `A game repeats the same chores sixty or more times a second:

- read the controller;
- move everything that moves;
- check what touches what;
- mix the sounds;
- draw a new picture.

Each pass through the chores, ending with a new picture, is a **frame**. A **game engine** is a program that does these chores for you, so that you can spend your time on what makes your game different.

Take a jump in a platformer. Pressing the button, rising, slowing down, falling and landing on a platform looks like one action, but several systems share the work:

- the **input** system notices that the button went down;
- **your script** decides that a jump is allowed (the player stands on something) and sets an upward speed;
- the **physics** system pulls the player down with gravity, frame after frame, and stops it on the platform;
- the **animation** and **audio** systems play the jump pose and the jump sound;
- the **renderer** draws the result on the screen.

Only the second line is yours. Unity, the engine this course uses (version 6.4), provides the rest.

:::analogy
An engine is like a theatre with its stage crew: lights, sound, curtains and scene changes are handled for every play that is staged there. You write the play.
:::` },
      { type: 'demo', title: 'The parts of an engine', md: `Every frame, the engine runs its systems in roughly this order. Your scripts are one stop on the way.`, demo: 'dg-engine' },
      { type: 'code', title: 'A tiny engine in Python', md: `This toy engine owns the loop and runs four systems in every frame. The game contributes a single rule: jump when standing and the jump key is down. The key is down in frame 1 only.`, code: `# A toy engine. It owns the loop and runs its systems in the same order every frame.
# The game supplies one rule (jump_rule); everything else is the engine's work.
DT = 0.125            # seconds per frame: a slow 8 frames per second keeps the printout short
GRAVITY = -16.0       # change of speed per second, in units per second

world = {"height": 0.0, "speed": 0.0, "on_ground": True, "jump": False}

def read_input(frame):                 # engine: the jump key is down in frame 1 only
    world["jump"] = frame == 1

def step_physics():                    # engine: gravity, movement and a floor at height 0
    if world["on_ground"]:
        return
    world["speed"] += GRAVITY * DT
    world["height"] += world["speed"] * DT
    if world["height"] <= 0:
        world["height"], world["speed"], world["on_ground"] = 0.0, 0.0, True

def jump_rule():                       # the game: jump when standing and the key is down
    if world["jump"] and world["on_ground"]:
        world["speed"] = 7.0
        world["on_ground"] = False

def render(frame):                     # engine: "draw" the frame as a row of # signs
    bar = "#" * round(world["height"] * 8)
    print(f"frame {frame}: speed {world['speed']:+5.1f}  height {world['height']:.3f}  {bar}")

for frame in range(1, 9):              # the engine's loop
    read_input(frame)
    step_physics()
    jump_rule()
    render(frame)`, after: `The rule set the speed once, in frame 1. From frame 2 on, the physics system did all the moving:

- gravity took 2 units per second off the speed in every frame (16 × 0.125);
- the height rose to 1.125 and came back down;
- the floor check stopped the fall in frame 7.

A real engine works the same way, with many more systems and many more frames.`, predict: { type: 'mcq', q: "The game's rule sets an upward speed of 7 once, in frame 1, and never changes the height. What happens to the height after that?", options: ['It rises, slows down and falls back to the floor', 'It stays at 0, because the rule never sets the height', 'It jumps to 7 at once and stays there', 'It keeps rising for as long as the program runs'], answer: 0, explain: 'In every frame the physics system changes the speed by gravity and moves the body by its speed: up to 1.125, then back down until the floor stops it in frame 7. The rule only had to set the speed.', expect: ['frame 4: speed  +1.0  height 1.125', 'frame 7: speed  +0.0  height 0.000'] } },
      { type: 'check', question: { type: 'mcq', q: "Your platformer's player should jump higher. What do you change?", options: ['The jump speed in your own script', 'The renderer, so that it draws the player higher', "The physics engine's source code", 'The frame rate'], answer: 0, explain: 'How high the player jumps is a rule of your game, so it lives in your script. The engine applies whatever speed you set.' } },
      { type: 'text', title: 'What the editor adds', md: `Unity is two things in one. The **runtime** is the engine itself: the part that ships inside your finished game and runs the systems above. The **editor** is the application you build the game in, and it never ships to players. In the editor you:

- arrange **scenes**: levels and menus made of objects placed in 3D or 2D space;
- select an object and change its settings in the **Inspector**, such as its position, its colour or the jump speed your script exposes;
- import **assets**: models, textures, sounds and fonts;
- press **Play** to run the game inside the editor, adjust values while it runs, and stop to go back to editing;
- **build** the game for Windows, the web, phones or consoles.

:::note
Other engines, such as Godot and Unreal Engine, split the work the same way: built-in systems, an editor, and your code for the rules. What you learn here carries over to them.
:::` },
      { type: 'code', title: 'The same split in Unity', lang: 'csharp', run: false, md: `In Unity, the rule becomes a script attached to the player. It reads the key through the Input System package, which new Unity 6 projects include. Then it hands the jump to the physics engine by setting the body's speed.

Any touch counts as standing here, even a wall; [the Character Controllers lesson](#/concept/character-controller) checks the ground properly. \`Update\` and \`FixedUpdate\` are the subject of [the next lesson](#/concept/game-loop).`, code: `using UnityEngine;
using UnityEngine.InputSystem;    // the Input System package, included in new Unity 6 projects

[RequireComponent(typeof(Rigidbody))]
public class Jumper : MonoBehaviour
{
    [SerializeField] float jumpSpeed = 7f;     // units per second, upwards

    Rigidbody body;
    bool grounded;
    bool jumpPressed;

    void Awake()
    {
        body = GetComponent<Rigidbody>();
    }

    void Update()
    {
        // Engine: the Input System reports the key. Reading it every frame means no press is missed.
        if (Keyboard.current != null && Keyboard.current.spaceKey.wasPressedThisFrame)
            jumpPressed = true;
    }

    void FixedUpdate()
    {
        // Your rule: jump only when standing on something.
        if (jumpPressed && grounded)
        {
            Vector3 v = body.linearVelocity;
            v.y = jumpSpeed;
            body.linearVelocity = v;          // from here on, the physics engine moves the body
            grounded = false;
        }
        jumpPressed = false;
    }

    void OnCollisionEnter(Collision collision)
    {
        grounded = true;                      // engine: physics reports that the body touched something
    }
}` }
    ],
    when: `- Use an engine whenever a game needs the usual systems: drawing, physics, sound, input and builds for several platforms. That is almost every game.
- Write your own engine only to learn how engines work, or when a game needs something that no engine does well.
- Before you write code for a feature, look for the engine system that already does part of it.`,
    pitfalls: `- Doing the engine's work in a script, such as moving a physics object by setting its position every frame: the physics system then fights your code.
- Expecting the engine to know your rules: it applies gravity, but it cannot know that your player may jump only once.
- Changing values in Play mode and expecting them to stay: the editor restores them when you stop.`,
    takeaways: [
      'An engine runs the systems every game needs (input, physics, scripts, animation, audio, rendering) in every frame.',
      'Your scripts hold the rules of your game; the engine does the rest of the work.',
      'The runtime ships with your game; the editor is where you build scenes, set values and test with Play.'
    ],
    quiz: [
      { type: 'mcq', q: "Which of these is usually your job, not the engine's?", options: ['Deciding when the player is allowed to jump', 'Drawing the frame on the screen', 'Pulling falling objects down with gravity', 'Mixing the sounds that play at the same time'], answer: 0, explain: 'Drawing, gravity and mixing work the same way in every game, so the engine provides them. When a jump is allowed is a rule of your game.' },
      { type: 'tf', q: 'The Unity Editor is shipped to players as part of the finished game.', answer: false, explain: 'Only the runtime ships. The editor is the tool you build and test the game in.' },
      { type: 'order', q: 'A player presses jump. Put what happens over the next frames in order.', items: ['The input system notices that the key went down', 'Your script sets an upward speed', 'The physics system moves the player up and slows it down', 'The physics system stops the player on the floor'], explain: 'Input comes first and your rule reacts to it. From then on the physics system moves the player, frame by frame, until the floor stops the fall.' },
      { type: 'match', q: 'Match each job to the part of the game that does it.', pairs: [['Notices that a button went down', 'Input system'], ['Stops a falling crate on the floor', 'Physics system'], ['Decides that touching lava costs a life', 'Your script'], ['Draws the new picture', 'Renderer']], explain: 'The engine provides input, physics and rendering. What lava does is a rule of your game.' },
      { type: 'mcq', q: 'What does pressing Play in the Unity Editor do?', options: ['Runs the game inside the editor so that you can test it', 'Builds the game for every platform', 'Uploads the game to a store', 'Resets the scene to an empty one'], answer: 0, explain: 'Play mode runs the game in the editor. When you stop, the editor goes back to editing, and changes made during Play are undone.' },
      { type: 'fill', q: 'In the toy engine, gravity is −16 units per second per second and a frame lasts 0.125 s. By how many units per second does the speed change in one frame?', answer: ['-2', '−2', '2'], display: '−2', explain: 'The change per frame is gravity times the frame time: −16 × 0.125 = −2. That is why the printed speed goes 7, 5, 3, 1, −1, −3.' }
    ],
    problems: [
      {
        id: 'double-jump',
        title: 'A Double Jump',
        difficulty: 'easy',
        prompt: `The toy engine from the lesson calls your rule once per frame with the world state, a dictionary with these keys:

- \`on_ground\`: True while the player stands on the floor;
- \`speed\`: the upward speed in units per second;
- \`jump\`: True in a frame in which the jump key went down;
- \`jumps_used\`: the jumps made since the player last stood on the floor (the engine sets it back to 0 on landing).

Write \`jump_rule(world, jump_speed=7.0)\` for a game with a double jump. When \`jump\` is True and fewer than 2 jumps have been used, set \`speed\` to \`jump_speed\`, set \`on_ground\` to False and add 1 to \`jumps_used\`. Otherwise change nothing.

Example: on the floor, a press jumps (1 jump used). In the air with 1 jump used, a press jumps again (2 used). A third press before landing does nothing.`,
        starter: `def jump_rule(world, jump_speed=7.0):
    if world["jump"] and world["on_ground"]:      # only jumps from the floor so far
        world["speed"] = jump_speed
        world["on_ground"] = False
        world["jumps_used"] += 1`,
        solution: `def jump_rule(world, jump_speed=7.0):
    if world["jump"] and world["jumps_used"] < 2:
        world["speed"] = jump_speed
        world["on_ground"] = False
        world["jumps_used"] += 1`,
        prelude: `def simulate(press_frames, frames, dt=0.125, gravity=-16.0):
    """The toy engine: returns the height after each frame, with the jump key down in press_frames."""
    w = {"on_ground": True, "speed": 0.0, "jump": False, "jumps_used": 0, "height": 0.0}
    heights = []
    for frame in range(1, frames + 1):
        w["jump"] = frame in press_frames
        if not w["on_ground"]:
            w["speed"] += gravity * dt
            w["height"] += w["speed"] * dt
            if w["height"] <= 0:
                w["height"], w["speed"], w["on_ground"], w["jumps_used"] = 0.0, 0.0, True, 0
        jump_rule(w)
        heights.append(round(w["height"], 3))
    return heights`,
        hints: ['The rule no longer needs on_ground: what matters is how many jumps were used since the last landing.', 'Allow the jump when jumps_used is less than 2, whether the player is on the floor or in the air.'],
        explain: `Counting jumps instead of checking the floor turns one rule into a double jump. The rule and the engine each keep their part of the job: the rule decides when a jump is allowed, and the engine resets the count when its physics system reports a landing.`,
        tests: [
          { name: 'a jump from the floor', setup: 'w = {"on_ground": True, "speed": 0.0, "jump": True, "jumps_used": 0}\njump_rule(w)', call: '(w["speed"], w["on_ground"], w["jumps_used"])', expect: '(7.0, False, 1)' },
          { name: 'a second jump in the air', setup: 'w = {"on_ground": False, "speed": -1.0, "jump": True, "jumps_used": 1}\njump_rule(w)', call: '(w["speed"], w["jumps_used"])', expect: '(7.0, 2)' },
          { name: 'a third press does nothing', setup: 'w = {"on_ground": False, "speed": -3.0, "jump": True, "jumps_used": 2}\njump_rule(w)', call: '(w["speed"], w["on_ground"], w["jumps_used"])', expect: '(-3.0, False, 2)', hidden: true },
          { name: 'no press, no change', setup: 'w = {"on_ground": True, "speed": 0.0, "jump": False, "jumps_used": 0}\njump_rule(w)', call: '(w["speed"], w["on_ground"], w["jumps_used"])', expect: '(0.0, True, 0)', hidden: true },
          { name: 'a custom jump speed', setup: 'w = {"on_ground": True, "speed": 0.0, "jump": True, "jumps_used": 0}\njump_rule(w, 9.5)', call: 'w["speed"]', expect: '9.5', hidden: true },
          { name: 'a whole flight in the toy engine', call: 'simulate([1, 4, 6, 20], 24)', hidden: true }
        ]
      }
    ],
    refs: [
      { title: 'Unity Manual (Unity 6.4)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/index.html', note: 'The starting point for every editor and engine feature' },
      { title: 'Event function execution order (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/execution-order.html', note: 'When Unity calls your scripts within a frame' },
      { title: 'Rigidbody.linearVelocity (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/Rigidbody-linearVelocity.html' },
      { title: 'Keyboard support (Input System 1.19 manual)', url: 'https://docs.unity3d.com/Packages/com.unity.inputsystem@1.19/manual/Keyboard.html', note: 'The version of the Input System package that comes with Unity 6.4' }
    ]
  },
  // =====================================================================================
  {
    id: 'game-loop',
    branch: 'start',
    title: 'The Game Loop and Delta Time',
    short: 'Game loop',
    level: 1,
    minutes: 30,
    prereqs: ['what-is-engine'],
    tags: ['game loop', 'frame', 'frame rate', 'fps', 'delta time', 'update', 'fixedupdate', 'fixed time step', 'accumulator', 'unity'],
    summary: 'Every game repeats one short cycle many times a second: read the input, update the world, draw it. You will make things move at the same speed on fast and slow computers, and see why physics moves in steps of its own.',
    why: `A game is a program that never waits for you. Even when you press nothing, it keeps redrawing the world dozens of times a second. Everything that moves, from the player to a falling leaf, moves a little in each of those pictures.

Getting this loop right is the difference between a game that plays the same everywhere, and one that runs twice as fast on a gaming PC as on a laptop.`,
    objectives: [
      'Describe the three steps of a frame: input, update, render',
      'Explain why movement must be scaled by delta time, and compute a position after one frame',
      'Tell apart Update (once per frame) and FixedUpdate (fixed time steps for physics) in Unity, and count the fixed steps in a frame'
    ],
    sections: [
      { type: 'text', title: 'One frame at a time', md: `A film shows still pictures fast enough that they look like motion. A game does the same, except that it has to *compute* each picture first. It does so in a loop that runs as long as the game is open:

1. **Input**: read the keyboard, mouse, controller or touch screen.
2. **Update**: move characters, run the AI, check collisions, count down timers.
3. **Render**: draw the new state of the world on the screen.

One pass through the loop is a **frame**. The number of frames per second (**fps**) is the frame rate:

- 30 fps feels acceptable;
- 60 fps feels smooth;
- fast monitors show 144 or more.

The frame rate is not fixed: it drops when the scene gets busy, and rises on faster hardware.

In Unity you never write this loop yourself. The engine runs it, as [the first lesson](#/concept/what-is-engine) showed, and calls your scripts at the right moments: \`Update()\` once per frame, before the frame is drawn.` },
      { type: 'image', title: 'The loop as a picture', src: 'assets/images/game-loop.svg', alt: 'A cycle of three boxes: Input (keys, mouse, pad), then Update (move, collide, AI), then Render (draw the frame), with an arrow from Render back to Input.', after: `One trip around the loop is one frame. At 60 frames per second the whole cycle has about 16.7 milliseconds, so slow work in Update delays the next picture.` },
      { type: 'text', title: 'Why delta time matters', md: `Suppose a character moves 0.1 units every frame. At 30 fps it covers 3 units per second, at 60 fps 6 units, and at 144 fps 14.4 units. The faster the computer, the faster the game.

The fix is to give speeds **per second**, and multiply them by the time the last frame took:

$$ x_new = x + v · Δt $$
:::where
x — the position before this frame, in units
v — the speed, in units per second
Δt — "delta time": the time the previous frame took, in seconds (about 0.0167 at 60 fps)
x_new — the position after this frame
:::

A slow frame has a large Δt and moves the character further; a fast frame has a small Δt and moves it less. Over one second the steps always add up to v units, whatever the frame rate. Unity gives you Δt as \`Time.deltaTime\`.` },
      { type: 'code', title: 'Moving with and without delta time', md: `This simulation runs one second of frames at three frame rates. One object moves a fixed 0.1 units per frame; the other moves 5 units per second times Δt.`, code: `def run(fps, seconds=1.0, step=0.1, speed=5.0):
    frames = round(fps * seconds)
    dt = 1 / fps
    per_frame = 0.0       # moves a fixed step every frame
    timed = 0.0           # moves speed * dt every frame
    for _ in range(frames):
        per_frame += step
        timed += speed * dt
    return per_frame, timed

for fps in [30, 60, 144]:
    a, b = run(fps)
    print(f"{fps:>3} fps: fixed step per frame {a:5.2f} units, speed x dt {b:5.2f} units")`, after: `The object scaled by Δt covers 5 units at every frame rate. The other one covers almost five times more distance on a 144 Hz monitor than at 30 fps.`, predict: { type: 'mcq', q: 'At 144 frames per second, how far does the object that moves a fixed 0.1 units per frame travel in one second?', options: ['14.40 units', '5.00 units', '1.44 units', '0.10 units'], answer: 0, explain: 'It moves 0.1 units in each of 144 frames: 144 · 0.1 = 14.4 units. Only the object scaled by delta time stays at 5 units per second.', expect: ['144 fps: fixed step per frame 14.40 units'] } },
      { type: 'chart', title: 'Distance covered in one second at three frame rates', md: `The same simulation as a chart.`, chart: { kind: 'bar', x: ['30 fps', '60 fps', '144 fps'], series: [{ name: 'Fixed 0.1 units per frame', y: [3, 6, 14.4] }, { name: '5 units per second × Δt', y: [5, 5, 5] }], xLabel: 'Frame rate', yLabel: 'Distance in one second (units)' }, after: `The bars for the fixed step grow with the frame rate; the delta-time bars stay level. Numbers from tools/charts/game_loop.py.` },
      { type: 'demo', title: 'Interactive: frame rate and delta time', md: `Two runners race for one second. Change the frame rate, play the second, and watch where each runner stops. Then tick *Uneven frame times*: real frames are never all the same length.`, demo: 'delta-time' },
      { type: 'code', title: 'The same idea in Unity', lang: 'csharp', run: false, md: `A Unity script attached to an object. \`Update\` runs once per frame, and \`Time.deltaTime\` is the time the previous frame took.`, code: `using UnityEngine;

public class Mover : MonoBehaviour
{
    [SerializeField] float speed = 5f;    // units per second, editable in the Inspector

    void Update()
    {
        // Time.deltaTime: seconds since the previous frame
        transform.position += Vector3.right * speed * Time.deltaTime;
    }
}` },
      { type: 'check', question: { type: 'tf', q: 'Multiplying a speed in units per second by the frame time makes movement independent of the frame rate.', answer: true, explain: 'Over one second the frame times add up to one second, so the steps add up to the speed, at any frame rate.' } },
      { type: 'text', title: 'Fixed time steps for physics', md: `Physics simulations misbehave when Δt jumps around:

- a long frame can push one object deep into another before any collision check runs;
- the same throw can land in different places on different machines.

So physics engines advance in **fixed** steps instead. Unity calls \`FixedUpdate()\` and moves its physics objects every 0.02 seconds of game time by default (50 times a second), however fast or slow the frames are.

At the start of each frame, Unity:

1. adds the time the last frame took to the time it owes the physics system;
2. runs as many fixed steps as that time covers;
3. keeps the leftover for later.

Only then does it call \`Update()\`. A running total like this is called an **accumulator**:

| Frame time | Owed before the frame | Fixed steps run | Left over |
| --- | --- | --- | --- |
| 16 ms | 0 ms | 0 | 16 ms |
| 16 ms | 16 ms | 1 | 12 ms |
| 50 ms | 12 ms | 3 | 2 ms |

Put movement driven by forces and rigidbodies in \`FixedUpdate\`, and input reading, animation and camera work in \`Update\`.` },
      { type: 'demo', title: 'Step through the fixed-step loop', md: `Follow the loop frame by frame. Pick a pattern of frames and a step length, then play it or step through it. The plot shows the time owed: it rises while a frame runs and drops by one step every time physics runs.`, demo: 'walk-fixed-step' },
      { type: 'text', title: 'When frames are very slow', md: `A frame that takes half a second would owe 25 physics steps at once. Running them all makes that frame slower still, which can make the next frame owe even more.

To stop this spiral, Unity caps how much game time one frame can add: the **Maximum Allowed Timestep** in *Edit > Project Settings > Time* (\`Time.maximumDeltaTime\` in code). After a very long frame, the game simply runs a little behind the clock.

:::key
Update runs once per frame and follows the frame rate. FixedUpdate runs in equal steps of game time, zero, one or several times per frame, so physics gives the same result on every machine.
:::` },
      { type: 'check', question: { type: 'mcq', q: 'The fixed step is 20 ms and 10 ms are owed. The next frame takes 45 ms. How many fixed steps run, and how much time is left over?', options: ['2 steps, 15 ms left over', '3 steps, 0 ms left over', '2 steps, 5 ms left over', '1 step, 35 ms left over'], answer: 0, explain: 'The time owed becomes 10 + 45 = 55 ms. Two 20 ms steps fit (40 ms), and 15 ms wait for the next frame.' } }
    ],
    when: `- Every game uses a loop like this; in an engine such as Unity it is built in, and your code runs inside it.
- Scale any change that happens over time (movement, rotation, timers, fading) by delta time.
- Use fixed time steps for physics and anything that must give the same result on every machine.`,
    pitfalls: `- Moving a fixed amount per frame: the game speed then depends on the computer.
- Multiplying by delta time twice, or not at all, after copying code between Update and FixedUpdate.
- Reading one-off input, such as a key press, in FixedUpdate: it can run zero times in a fast frame and miss the press.`,
    takeaways: [
      'A frame is one pass of input, update and render; frame rates vary from machine to machine and moment to moment.',
      'Give speeds per second and multiply by delta time, the duration of the last frame.',
      'Physics advances in fixed time steps (0.02 s by default in Unity), run as often as the time owed requires.'
    ],
    quiz: [
      { type: 'mcq', q: 'What are the three steps of one pass through the game loop?', options: ['Read input, update the world, render', 'Load, compile, run', 'Draw, wait, draw again', 'Save, load, quit'], answer: 0, explain: 'Each frame reads the input, updates the game state and draws the result. Then the loop starts again.' },
      { type: 'fill', q: 'A character moves at 6 units per second. The last frame took 0.05 s. How many units does it move this frame?', answer: ['0.3', '.3'], explain: 'Distance = speed · Δt = 6 · 0.05 = 0.3 units.' },
      { type: 'mcq', q: 'A game moves its player 2 units every frame. What happens on a computer that runs it at twice the frame rate?', options: ['The player moves twice as fast', 'Nothing changes', 'The player moves half as fast', 'The game refuses to run'], answer: 0, explain: 'Twice as many frames per second means twice as many 2-unit steps per second. Scaling by delta time removes this dependence.' },
      { type: 'tf', q: 'In Unity, FixedUpdate runs exactly once per frame.', answer: false, explain: 'FixedUpdate runs at fixed intervals of game time (0.02 s by default), so a frame may contain zero, one or several fixed steps.' },
      { type: 'mcq', q: 'Where should code that pushes a Rigidbody with forces usually go in Unity?', options: ['FixedUpdate', 'Update', 'Awake', 'OnGUI'], answer: 0, explain: 'Forces act during the physics steps, which run at the fixed rate of FixedUpdate.' },
      { type: 'order', q: 'Put what Unity does in one frame in order.', items: ["Add the last frame's time to the time owed to physics", 'Run fixed physics steps while a whole step is owed', 'Call Update on every script once', 'Draw the frame'], explain: 'Physics catches up first, so that Update sees the newest positions. The frame is drawn last.' }
    ],
    problems: [
      {
        id: 'fixed-time-steps',
        title: 'Fixed Time Steps',
        difficulty: 'easy',
        prompt: `A physics engine advances in fixed steps of \`fixed_ms\` milliseconds. After each frame it runs as many steps as the time owed allows, and keeps the leftover time for the next frame.

Write \`physics_steps(frame_ms, fixed_ms=20)\` that takes the durations of successive frames (whole milliseconds) and returns how many fixed steps run after each frame.

Example: \`physics_steps([16, 16, 16, 50])\` returns \`[0, 1, 1, 2]\`. After the first frame 16 ms are owed (no step); after the second, 32 ms (one step, 12 ms left); after the third, 28 ms (one step, 8 ms left); after the fourth, 58 ms (two steps, 18 ms left).`,
        starter: `def physics_steps(frame_ms, fixed_ms=20):
    steps = []
    for ms in frame_ms:
        steps.append(ms // fixed_ms)    # forgets the time left over from earlier frames
    return steps`,
        solution: `def physics_steps(frame_ms, fixed_ms=20):
    steps, owed = [], 0
    for ms in frame_ms:
        owed += ms
        n = 0
        while owed >= fixed_ms:
            owed -= fixed_ms
            n += 1
        steps.append(n)
    return steps`,
        hints: ['Keep one running total of the time owed, outside the loop over frames.', 'After adding a frame, take away fixed_ms as many times as it fits, counting each time.'],
        explain: `Carrying the leftover time is what keeps the simulation in step with the clock: over many frames the number of fixed steps equals the total time divided by the step length, even when no single frame is a whole number of steps. Integer milliseconds avoid floating-point rounding at the boundaries; real engines use seconds and a small tolerance.`,
        tests: [
          { call: 'physics_steps([16, 16, 16, 50])', expect: '[0, 1, 1, 2]' },
          { call: 'physics_steps([25, 25], 10)', expect: '[2, 3]' },
          { name: 'no frames', call: 'physics_steps([])', expect: '[]', hidden: true },
          { name: 'short frames add up', call: 'physics_steps([5] * 8)', expect: '[0, 0, 0, 1, 0, 0, 0, 1]', hidden: true },
          { name: 'a long frame', call: 'physics_steps([100])', expect: '[5]', hidden: true }
        ]
      }
    ],
    refs: [
      { title: 'Game Loop (Game Programming Patterns, Robert Nystrom)', url: 'https://gameprogrammingpatterns.com/game-loop.html', note: 'The loop, variable and fixed time steps, with diagrams' },
      { title: 'Fix Your Timestep (Glenn Fiedler)', url: 'https://gafferongames.com/post/fix_your_timestep/', note: 'The accumulator behind fixed physics steps' },
      { title: 'Fixed updates (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/fixed-updates.html', note: 'How Unity catches up on fixed steps after slow frames' },
      { title: 'Time.deltaTime (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/Time-deltaTime.html' },
      { title: 'MonoBehaviour.FixedUpdate (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/MonoBehaviour.FixedUpdate.html' },
      { title: 'Time settings (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/class-TimeManager.html', note: 'Fixed Timestep and Maximum Allowed Timestep' }
    ]
  },
  // =====================================================================================
  {
    id: 'install-unity',
    branch: 'start',
    title: 'Installing Unity Hub and the Editor',
    short: 'Installing Unity',
    level: 1,
    minutes: 25,
    prereqs: ['what-is-engine'],
    tags: ['unity hub', 'install', 'editor version', 'modules', 'build support', 'licence', 'template', 'new project', 'lts', 'version number'],
    summary: 'Get Unity running on your computer: install Unity Hub, then the Unity 6.4 editor with the parts you need, and create your first project from a template. You will also learn to read a version number, so that you open each project with the right editor.',
    why: `Before anything else, you need the tools. The choices you make here, which version of Unity and which optional parts, decide what your projects can do.

A project made with one version of the editor should be opened with that version, or upgraded on purpose. Understanding versions now saves lost work later.`,
    objectives: [
      'Install Unity Hub and the Unity 6.4 editor, with the modules you need',
      'Read a version number such as 6000.4.11f1, and tell which of two versions is newer',
      'Create a project from a template and explain why its editor version matters'
    ],
    sections: [
      { type: 'text', title: 'Two programs: the Hub and the editor', md: `Unity comes as two programs:

- **Unity Hub** is a small launcher. It installs editor versions, keeps a list of your projects, opens each project with the editor version it belongs to, and holds your licence.
- The **Unity Editor** is the program you build games in. You can keep several editor versions side by side, one per project if you need to.

To install the Hub on Windows or macOS:

1. Open the Download Unity page, unity.com/download, and sign in with a Unity account or create one.
2. Download the Hub for your system and run the installer.
3. Open the Hub and sign in with the same account.

Unity's guide [Install the Hub on Windows or macOS](https://docs.unity.com/en-us/hub/install-hub-win-mac) covers the details and the system requirements.

The free **Unity Personal** licence is enough for this course. It covers individuals and small companies below a revenue limit, so check Unity's current terms if you earn money from games. The Hub asks for a licence before you create your first project.` },
      { type: 'demo', title: 'What the Hub keeps track of', md: `The Hub sits between your projects and the editors installed on your computer.`, demo: 'dg-hub' },
      { type: 'text', title: 'Installing the editor and modules', md: `In the Hub, select **Installs** in the left sidebar, then **Install Editor**. The window lists **Official releases**, **Pre-releases** (alpha and beta versions) and an **Archive** of older versions. This course uses **6000.4.11f1**, Unity 6.4; a later 6.4 patch works the same way.

After you pick a version, the Hub offers **modules**: optional parts, which you can also add later with **Manage**, then **Add modules**, next to an installed editor. The editor can always build for the system it runs on, so modules are only needed for other platforms and for tools:

| Module | What it adds | Add it when |
| --- | --- | --- |
| Microsoft Visual Studio Community | a code editor with Unity support (Windows) | you have no C# code editor yet; Visual Studio Code with the Unity extension also works |
| Web Build Support | builds that run in a web browser | you want to share a game as a web page |
| Android Build Support | builds for Android phones and tablets, with the Android tools | you target Android |
| iOS Build Support | Xcode projects for iPhone and iPad | you target iOS (the final build needs a Mac) |
| Documentation | an offline copy of the Unity Manual | you work without internet |

Modules can take several gigabytes each, so install only what you need now.` },
      { type: 'image', title: 'The Installs page of the Hub', src: 'assets/images/unity/install-unity-installs.png', alt: 'The Installs page of Unity Hub, listing Unity 6.4 (6000.4.11f1) with its iOS, Web and Windows modules and a Manage button, and an Install Editor button at the top right', after: `Each installed editor gets a row with its version number, the modules it has and the number of projects that use it. **Install Editor** at the top right adds another version; **Manage** next to a version adds modules to it or uninstalls it.` },
      { type: 'image', title: 'Adding modules to an installed editor', src: 'assets/images/unity/install-unity-modules.png', alt: 'The Add modules window of Unity Hub for Unity 6.4 (6000.4.11f1), with Microsoft Visual Studio Community 2026 ticked, Android Build Support and its two parts unticked, and iOS Build Support marked as installed', after: `**Manage**, then **Add modules**, opens this list. Each module shows its download size and its size on disk, and a module you already have says *Installed*.

The Hub ticks Visual Studio Community for you, so untick it if you already have a code editor. Web Build Support and Documentation are further down the list. **Continue** leads on to installing the ticked modules, so close the window with the cross when you only want to look.` },
      { type: 'text', title: 'Reading a version number', md: `A Unity version such as **6000.4.11f1** reads from left to right:

| Part | Meaning |
| --- | --- |
| 6000 | Unity 6 (earlier versions were named after years, such as 2022) |
| 4 | the update: Unity 6.4 |
| 11 | the patch: the eleventh round of fixes for 6.4 |
| f | the kind of release: f is a final, official release; a and b are alpha and beta pre-releases |
| 1 | the build of that release |

Unity marks some lines as **LTS** (long-term support), such as Unity 6.0 LTS, and fixes them for longer. Pick an LTS line for a project that has to stay on one version for years, and a newer release for learning and new features.` },
      { type: 'code', title: 'Sorting version numbers', md: `Comparing versions as text goes wrong as soon as a part has two digits. This sample sorts five versions both ways.`, code: `import re

versions = ["6000.4.9f1", "6000.4.11f1", "6000.0.58f2", "6000.5.0b3", "2022.3.62f1"]
print("sorted as text:   ", sorted(versions))

def version_key(v):
    major, minor, patch, kind, build = re.fullmatch(r"(\\d+)\\.(\\d+)\\.(\\d+)([abfp])(\\d+)", v).groups()
    order = {"a": 0, "b": 1, "f": 2, "p": 3}       # alpha, beta, final release, older patch release
    return (int(major), int(minor), int(patch), order[kind], int(build))

print("sorted as numbers:", sorted(versions, key=version_key))
print("newest of all:    ", max(versions, key=version_key))
print("newest final:     ", max((v for v in versions if "f" in v), key=version_key))`, after: `As text, "6000.4.11f1" sorts before "6000.4.9f1", because the comparison stops at the first character that differs: 1 against 9. Comparing the numbers puts patch 11 after patch 9. The newest version of the five is a beta of Unity 6.5; the newest final release is 6000.4.11f1.`, predict: { type: 'mcq', q: 'Sorted as plain text, which comes later: "6000.4.9f1" or "6000.4.11f1"?', options: ['6000.4.9f1, because the character 9 sorts after 1', '6000.4.11f1, because 11 is more than 9', 'They sort as equal', 'It depends on the computer'], answer: 0, explain: 'Text is compared character by character: after "6000.4." come "9" and "1", and "9" sorts later. Comparing the numbers instead puts 11 after 9.', expect: ["sorted as text:    ['2022.3.62f1', '6000.0.58f2', '6000.4.11f1', '6000.4.9f1', '6000.5.0b3']", 'newest final:      6000.4.11f1'] } },
      { type: 'check', question: { type: 'mcq', q: 'Why should everyone who works on a project use the same editor version?', options: ['Opening a project in a newer version upgrades its files, which an older version may not open again', 'The Hub cannot start two versions on one computer', 'Scripts only compile in the newest version', 'A licence only covers one version'], answer: 0, explain: 'A newer editor converts the project when it opens it. Agree on one version, and upgrade on purpose, with a backup or version control.' } },
      { type: 'text', title: 'Creating a project', md: `In the Hub, select **Projects**, then **New project**:

1. Pick the **Editor version**: 6000.4.11f1.
2. Choose a **template**. Templates come in three groups, Core, Sample and Learning. This course uses two core templates: **Universal 3D** for 3D lessons and **Universal 2D** for 2D lessons. Both use the Universal Render Pipeline, Unity's standard system for drawing the picture; **View details** shows what a template installs.
3. If the template shows **Download template**, select it and wait.
4. Enter a **Project name** and a **Location**.
5. Select **Create project**. The Hub creates the folder and opens the project in the editor.

A new Universal 3D project opens a scene called *SampleScene* with three objects: a Main Camera, a Directional Light and a Global Volume, which holds post-processing settings (effects applied to the finished picture).

It also reads the keyboard, mouse and gamepad through the **Input System package** only. That is why this course's scripts start with \`using UnityEngine.InputSystem;\`. Code from older tutorials that calls \`Input.GetKey\` stops with an error in such a project.

:::warn
Keep projects out of folders that a cloud service syncs, such as OneDrive, iCloud Drive or Dropbox. Unity's manual calls this an unsupported workflow that can corrupt projects. Use version control instead, the subject of a later lesson.
:::` },
      { type: 'image', title: 'The New project page', src: 'assets/images/unity/install-unity-new-project.png', alt: 'The New project page of Unity Hub with editor version 6000.4.11f1 chosen and four template cards: Universal 2D, Universal 3D (selected), High Definition 3D and Get Started With Unity', after: `**Universal 3D**, selected here, is the template for this course's 3D lessons, and **Universal 2D** beside it is the one for 2D lessons. An arrow on a card means the Hub can download that template, or a newer version of it.

The Project name and Location fields and the **Create project** button sit in a panel to the right of the cards, left out of this picture.` },
      { type: 'code', title: 'Which version is running?', lang: 'csharp', run: false, md: `A one-line check that you can drop into any project: it prints the running version to the Console.`, code: `using UnityEngine;

public class VersionCheck : MonoBehaviour
{
    void Start()
    {
        // The version of the editor, or of the player in a build, such as 6000.4.11f1.
        Debug.Log($"Running on Unity {Application.unityVersion}");
    }
}` },
      { type: 'check', question: { type: 'fill', q: 'In the version 6000.4.11f1, what is the patch number?', answer: ['11'], explain: 'The third part is the patch: 6000 is Unity 6, 4 is the update (6.4), 11 is the patch, f1 is the first build of the final release.' } }
    ],
    when: `- Install the Hub first, then the editor version a course or project asks for, from the Hub.
- Add modules only for the platforms you build for; you can add more later.
- Keep each project on one editor version, and upgrade on purpose, after a backup.`,
    pitfalls: `- Opening a project in a newer editor by accident: the project is upgraded and may not open in the old version again.
- Comparing version numbers as text: 6000.4.9f1 sorts after 6000.4.11f1.
- Keeping projects in a cloud-synced folder, which can corrupt them.
- Copying an old tutorial's Input.GetKey code into a project that uses only the Input System package.`,
    takeaways: [
      'Unity Hub installs editor versions, lists projects and opens each with the version it was made with.',
      'Modules add build support for other platforms and extra tools; install only what you need.',
      'A version such as 6000.4.11f1 is Unity 6.4, patch 11, final release, build 1; compare versions number by number.'
    ],
    quiz: [
      { type: 'mcq', q: 'What does Unity Hub do?', options: ['Installs editor versions and opens each project with the right one', 'Runs your finished game for players', 'Replaces the Unity Editor', 'Hosts your game online'], answer: 0, explain: 'The Hub manages installs, projects and your licence. The building happens in the editor, and players never see the Hub.' },
      { type: 'mcq', q: 'Which is the newest of these official releases?', options: ['6000.4.11f1', '6000.4.9f1', '6000.0.58f2', '2022.3.62f1'], answer: 0, explain: 'Compare part by part: 6000 beats 2022, update 4 beats 0, and patch 11 beats patch 9.' },
      { type: 'tf', q: 'You need a separate copy of Unity Hub for each editor version.', answer: false, explain: 'One Hub manages any number of editor versions side by side.' },
      { type: 'mcq', q: 'Your game should run in a web browser. Which module do you add to the editor?', options: ['Web Build Support', 'iOS Build Support', 'Documentation', 'A language pack'], answer: 0, explain: 'Web Build Support adds the tools that build a game as a web page.' },
      { type: 'multi', q: 'Which of these does a project template decide? Select all that apply.', options: ['The packages the new project starts with', 'The render pipeline the project starts with', 'The editor version of the project', 'The name of the project'], answer: [0, 1], explain: 'A template is a starting project: its packages, settings and render pipeline. You pick the editor version and the name separately in the New project window.' },
      { type: 'order', q: 'Put the steps of creating a project in the Hub in order.', items: ['Select Projects, then New project', 'Pick the editor version', 'Choose a template', 'Enter a name and a location', 'Select Create project'], explain: 'The editor version comes first, because the list of templates depends on it.' }
    ],
    problems: [
      {
        id: 'newest-version',
        title: 'The Newest Unity Version',
        difficulty: 'easy',
        prompt: `Unity versions look like \`"6000.4.11f1"\`: three numbers separated by dots, a letter for the kind of release (\`a\` alpha, \`b\` beta, \`f\` final) and a build number.

Write \`newest(versions, allow_pre=False)\` that returns the newest version in the list. Compare the numbers as numbers, in order: the first number, the second, the third, then the kind (a before b before f), then the build. Leave out alpha and beta versions unless \`allow_pre\` is True. Return \`None\` when no version qualifies.

Example: \`newest(["6000.4.9f1", "6000.4.11f1"])\` returns \`"6000.4.11f1"\`, and \`newest(["6000.4.11f1", "6000.5.0b3"])\` returns \`"6000.4.11f1"\` because the beta is left out.`,
        starter: `def newest(versions, allow_pre=False):
    return max(versions)          # compares the versions as text`,
        solution: `import re

def newest(versions, allow_pre=False):
    def key(v):
        a, b, c, kind, build = re.fullmatch(r"(\\d+)\\.(\\d+)\\.(\\d+)([abf])(\\d+)", v).groups()
        return (int(a), int(b), int(c), "abf".index(kind), int(build))
    ok = [v for v in versions if allow_pre or key(v)[3] == 2]
    return max(ok, key=key) if ok else None`,
        hints: ['Split each version into its parts with a regular expression such as (\\d+)\\.(\\d+)\\.(\\d+)([abf])(\\d+), and turn the numbers into ints.', 'Python compares tuples part by part, so max(..., key=...) with a tuple key does the ordering for you. Filter out a and b first unless allow_pre is True.'],
        explain: `Turning each version into a tuple of numbers makes the comparison work part by part, just as you would read it. Text comparison fails because it compares characters, so 9 beats 11. The same idea sorts any dotted version number, from game builds to package versions.`,
        tests: [
          { call: 'newest(["6000.4.9f1", "6000.4.11f1"])', expect: '"6000.4.11f1"' },
          { call: 'newest(["6000.4.11f1", "6000.5.0b3"])', expect: '"6000.4.11f1"' },
          { name: 'a beta allowed', call: 'newest(["6000.4.11f1", "6000.5.0b3"], True)', expect: '"6000.5.0b3"', hidden: true },
          { name: 'no versions', call: 'newest([])', expect: 'None', hidden: true },
          { name: 'only pre-releases', call: 'newest(["6000.5.0a9", "6000.5.0b1"])', expect: 'None', hidden: true },
          { name: 'beta after alpha', call: 'newest(["6000.5.0b1", "6000.5.0a9"], True)', expect: '"6000.5.0b1"', hidden: true },
          { name: 'the build number decides', call: 'newest(["6000.0.58f1", "6000.0.58f2", "2022.3.62f1"])', expect: '"6000.0.58f2"', hidden: true }
        ]
      }
    ],
    refs: [
      { title: 'Install the Hub on Windows or macOS (Unity Hub documentation)', url: 'https://docs.unity.com/en-us/hub/install-hub-win-mac' },
      { title: 'Download and install the Unity Editor (Unity Hub documentation)', url: 'https://docs.unity.com/en-us/hub/add-editor' },
      { title: 'Add modules to a Unity Editor installation (Unity Hub documentation)', url: 'https://docs.unity.com/en-us/hub/add-modules' },
      { title: 'Create a new project (Unity Hub documentation)', url: 'https://docs.unity.com/en-us/hub/project-create', note: 'Templates, editor version, location' },
      { title: 'Create your first project (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/create-first-project.html' },
      { title: 'Application.unityVersion (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/Application-unityVersion.html' }
    ]
  },
  // =====================================================================================
  {
    id: 'editor-tour',
    branch: 'start',
    title: 'A Tour of the Editor Windows',
    short: 'The editor',
    level: 1,
    minutes: 30,
    prereqs: ['install-unity'],
    tags: ['editor', 'scene view', 'game view', 'hierarchy', 'inspector', 'project window', 'console', 'toolbar', 'play mode', 'frame selected', 'transform tools', 'layout'],
    summary: 'Find your way around the Unity Editor: what each of its six main windows is for, how to move around a scene, how to move, turn and resize objects, and how to test the game in Play mode.',
    why: `The editor is where you will spend most of your time, and it is crowded: half a dozen windows, a toolbar and many menus.

Every later lesson assumes that you can find a window, or bring an object into view, without thinking. Knowing what each window is for, and the handful of controls that move you around a scene, makes all of them faster.`,
    objectives: [
      'Name the main windows of the default layout and say what each one shows',
      'Move around the Scene view with the mouse and keyboard, and frame a selected object',
      'Use the transform tools, and tell edit mode from Play mode'
    ],
    sections: [
      { type: 'text', title: 'Six windows', md: `The editor's default layout shows six windows, each with one job:

| Window | What it shows | What you do there |
| --- | --- | --- |
| **Scene** view | the level you are building, seen through a free camera | place, move, rotate and scale objects |
| **Game** view | what the player's camera sees | test the game in Play mode |
| **Hierarchy** | every object in the open scene, as a tree | select, rename, group and nest objects |
| **Inspector** | the components and settings of the selected item | change positions, colours, speeds and other values |
| **Project** | the files of your project: scripts, models, textures, sounds, scenes | find, create and organise assets |
| **Console** | messages, warnings and errors from Unity and from your scripts | find out what went wrong |

Above them, the **toolbar** holds the Play, Pause and Step buttons in the middle. You can move any window by dragging its tab, and *Window > Layouts > Default* puts everything back.` },
      { type: 'demo', title: 'The default layout', md: `Where the windows sit when you open a project for the first time.`, demo: 'dg-editor-layout' },
      { type: 'image', title: 'The editor in the Default layout', src: 'assets/images/unity/editor-tour-default-layout.png', alt: 'The Unity 6.4 editor in the Default layout with SampleScene open and a cube selected: the Hierarchy on the left, the Scene view in the middle, the Inspector on the right, the Project window at the bottom, and the toolbar with Play, Pause and Step at the top', after: `The same windows as in the diagram, in a real project. The Game view and the Console are tabs behind the Scene view and the Project window: click a tab to bring its window to the front.` },
      { type: 'text', title: 'One object, four windows', md: `Select a cube and it shows up in several places at once:

- the **Hierarchy** highlights its name;
- the **Scene** view outlines it and shows handles for moving it;
- the **Inspector** lists its components, the parts that make up the object: a **Transform** (position, rotation and scale), a **Mesh Filter** (its shape), a **Mesh Renderer** (how it is drawn) and a **Box Collider** (its shape for physics).

The **Project** window does not list it at all, because the cube is not a file of its own. It lives inside the scene file, *SampleScene*, which the Project window does list.

:::key
The Hierarchy shows what is in the open scene; the Project window shows the files of the project. An object placed in a level lives in the Hierarchy. A model, a texture, a sound or a script lives in the Project.
:::` },
      { type: 'image', title: 'The Inspector of a cube', src: 'assets/images/unity/editor-tour-inspector-cube.png', alt: 'The Inspector of a selected cube, listing its Transform, Mesh Filter, Mesh Renderer and Box Collider components, with its Lit material at the bottom', after: `Each component is a panel with its own header. The arrow folds the panel, the check box, where there is one, turns the component off, and the three dots open a menu with **Reset** and **Remove Component**. **Add Component** at the bottom adds another one.` },
      { type: 'text', title: 'Moving around the Scene view', md: `The Scene view has its own camera, separate from the game's. These controls move it:

| Do this | To |
| --- | --- |
| Select an object and press **F**, or double-click it in the Hierarchy | frame it: move the view to look straight at it |
| Hold the **right** mouse button and press **W**, **A**, **S**, **D**, **Q** or **E** | fly: forward, left, back, right, down, up (hold **Shift** to go faster) |
| Hold **Alt** and drag with the **left** mouse button | orbit around the point you look at |
| Turn the **mouse wheel**, or hold **Alt** and drag with the **right** mouse button | zoom |
| Drag with the **middle** mouse button | pan |
| Press the **arrow keys** | walk forward, back and sideways |

The Orientation overlay in the top right corner, the small axis gizmo, shows which way the axes point; click one of its arms to look along that axis.` },
      { type: 'code', title: 'How far back does framing move the camera?', md: `Framing works on a simple idea: wrap the object in a sphere, then step back until the sphere fits in the camera's view. The distance follows from the field of view:

$$ d = r / sin(θ / 2) $$
:::where
d — the distance from the camera to the centre of the object
r — the radius of a sphere around the object: half the length of the box's diagonal
θ — "theta": the camera's field of view, the angle it sees from top to bottom (60° here)
:::`, code: `import math

def frame_distance(size, fov_degrees):
    """How far a camera must stand from the centre of a box so that the whole box fits in its view."""
    radius = 0.5 * math.sqrt(size[0] ** 2 + size[1] ** 2 + size[2] ** 2)   # a sphere around the box
    return radius / math.sin(math.radians(fov_degrees) / 2)

for name, size in [("crate", (1, 1, 1)), ("crate x2", (2, 2, 2)), ("car", (2, 1.5, 4.5)), ("house", (10, 8, 12))]:
    print(f"{name:<9} {frame_distance(size, 60):6.2f} units away")`, after: `Doubling every side doubles the radius, so the distance doubles too: 3.46 units against 1.73. The Scene view's F key does something very similar, which is why a house is framed from much further away than a crate.`, predict: { type: 'mcq', q: 'A 1-unit crate needs the camera 1.73 units away. How far away must it stand for a box twice as big in every direction?', options: ['3.46 units', '6.93 units', '1.73 units', '2.45 units'], answer: 0, explain: 'The radius of the sphere around the box doubles, and the distance is proportional to the radius: 2 × 1.73 = 3.46 units.', expect: ['crate x2    3.46 units away'] } },
      { type: 'check', question: { type: 'mcq', q: 'You select a crate in the Hierarchy, but the Scene view shows only empty ground. What brings the crate into view?', options: ['Press F, or double-click the crate in the Hierarchy', 'Press Play', "Reset the crate's Transform in the Inspector", 'Restart the editor'], answer: 0, explain: 'Framing moves the Scene camera to the selection without changing the scene. Resetting the Transform would move the crate itself.' } },
      { type: 'text', title: 'The transform tools', md: `The Tools overlay of the Scene view holds the tools that change objects, each with a key:

| Key | Tool | Drag a handle to |
| --- | --- | --- |
| **Q** | View | move the view instead of an object |
| **W** | Move | move along one axis, or along a plane with the small squares |
| **E** | Rotate | turn around one axis |
| **R** | Scale | stretch along one axis, or evenly from the centre |
| **T** | Rect | resize flat things such as sprites and UI |
| **Y** | Transform | move, rotate and scale at once |

Hold **Ctrl** (Command on macOS) while dragging to move in fixed steps. Every change appears in the Transform component in the Inspector, where you can also type exact numbers.` },
      { type: 'image', title: 'The Move tool on a cube', src: 'assets/images/unity/editor-tour-move-tool.png', alt: 'The Scene view with the Move tool selected in the Tools overlay on the left, red, green and blue arrows on the selected cube, and the Orientation overlay in the top right corner', after: `Each arrow moves the cube along one axis: red for x, green for y and blue for z. The small squares where the arrows meet move it along a plane. The Orientation overlay in the corner uses the same colours.` },
      { type: 'text', title: 'Play mode', md: `Press **Play** (Ctrl+P) to run the game inside the editor. The Game view then takes the keyboard and mouse.

- **Pause** (Ctrl+Shift+P) freezes the game.
- **Step** (Ctrl+Alt+P) moves it on by one frame at a time, which helps when something happens too fast to see.

While the game runs, the editor tints its windows, so that you notice you are in Play mode.

:::warn
Changes made during Play mode are undone when you stop. Experiment freely while the game runs, but note down the values you like, then stop and set them again.
:::` },
      { type: 'code', title: 'Messages in the Console', lang: 'csharp', run: false, md: `Scripts write to the Console with \`Debug.Log\` and its two siblings. Double-click a message to open the line of code that wrote it. In the Console's toolbar:

- **Clear** empties the list;
- **Collapse** merges repeated messages;
- **Error Pause** pauses Play mode at the first error.`, code: `using UnityEngine;

public class ConsoleDemo : MonoBehaviour
{
    void Start()
    {
        Debug.Log("Hello from the Console");      // a plain message
        Debug.LogWarning("Health is low");        // a warning, with a yellow icon
        Debug.LogError("Save file not found");    // an error, with a red icon
    }
}` },
      { type: 'image', title: 'The three messages in the Console', src: 'assets/images/unity/editor-tour-console.png', alt: 'The Console window with the three messages from ConsoleDemo: Hello from the Console with a white icon, Health is low with a yellow warning icon, and Save file not found with a red error icon, selected, with its details below the list', after: `Selecting a message shows its details below the list. The last line names the script and the line that wrote the message, *ConsoleDemo.cs:9*; select that link to open the file at that line. The time in brackets appears when **Show Timestamp** is ticked in the Console's menu.` },
      { type: 'check', question: { type: 'tf', q: 'The Project window lists the objects placed in the open scene.', answer: false, explain: 'That is the Hierarchy. The Project window lists files: scripts, models, textures, sounds and the scene files themselves.' } }
    ],
    when: `- Use the Scene view to build and the Game view to check what the player sees.
- Select in the Hierarchy when objects overlap or are hard to click in the Scene view.
- Keep the Console open while you test: errors there explain most of what goes wrong.`,
    pitfalls: `- Making changes in Play mode and losing them when you stop.
- Looking for a scene object in the Project window, or for an asset in the Hierarchy.
- Dragging an object far away by accident with the Move tool: undo with Ctrl+Z, or type the position in the Inspector.
- Losing a window after rearranging the layout: Window > Layouts > Default restores it.`,
    takeaways: [
      'Scene view to build, Game view to play, Hierarchy for the objects in the scene, Inspector for their settings, Project for files, Console for messages.',
      'F frames the selection; the right mouse button with W, A, S and D flies; Alt with a drag orbits.',
      'W, E and R pick the Move, Rotate and Scale tools; changes made in Play mode are undone when you stop.'
    ],
    quiz: [
      { type: 'match', q: 'Match each window to its job.', pairs: [['Scene view', 'Place and move objects'], ['Game view', "Show what the player's camera sees"], ['Hierarchy', 'List the objects in the open scene'], ['Inspector', 'Edit the components of the selection'], ['Project', 'Browse the files of the project'], ['Console', 'Show messages, warnings and errors']], explain: 'Each window has one job. The Scene and Game views share a place in the default layout as two tabs.' },
      { type: 'mcq', q: 'Which keys select the Move, Rotate and Scale tools?', options: ['W, E and R', 'Q, W and E', 'M, R and S', 'Ctrl+M, Ctrl+R and Ctrl+S'], answer: 0, explain: 'Q is the View tool, then W, E and R move, rotate and scale. They sit next to each other on the keyboard.' },
      { type: 'mcq', q: 'Where do you change the speed that a script on the selected object exposes?', options: ['In the Inspector', 'In the Project window', 'In the Console', 'In the Game view'], answer: 0, explain: 'The Inspector lists the components of the selection, including your scripts and their exposed fields.' },
      { type: 'tf', q: 'Pressing Step while the game is paused moves it on by one frame.', answer: true, explain: 'Step runs a single frame and pauses again, so you can watch a fast event frame by frame.' },
      { type: 'mcq', q: 'In the Scene view, which mouse button do you hold to fly with W, A, S and D?', options: ['The right button', 'The left button', 'The middle button', 'No button: the keys work on their own'], answer: 0, explain: 'Holding the right mouse button turns on flythrough mode; the mouse then looks around and the keys move.' },
      { type: 'fill', q: 'A camera with a 60° field of view frames an object whose bounding sphere has a radius of 2 units. How far from the centre of the object must it stand?', answer: ['4', '4.0'], explain: 'd = r / sin(θ / 2) = 2 / sin 30° = 2 / 0.5 = 4 units.' }
    ],
    problems: [
      {
        id: 'frame-distance',
        title: 'Frame the Selection',
        difficulty: 'easy',
        prompt: `A camera should frame a box: stand far enough from its centre that the whole box fits in view, plus a little margin.

Write \`frame_distance(size, fov_degrees=60.0, margin=1.1)\`. \`size\` is the box's size \`(x, y, z)\`. Put a sphere around the box (its radius is half the length of the box's diagonal), compute the distance at which that sphere just fits the field of view, and multiply it by \`margin\`:

$$ d = margin × r / sin(θ / 2) $$
:::where
d — the distance from the camera to the centre of the box
margin — extra room around the box, such as 1.1 for 10% more distance
r — the radius of the sphere around the box: 0.5 × √(x² + y² + z²)
θ — the field of view, in degrees
:::

Example: \`frame_distance((1, 1, 1))\` is about 1.905: a radius of 0.866, divided by sin 30° = 0.5, times 1.1.`,
        starter: `import math

def frame_distance(size, fov_degrees=60.0, margin=1.1):
    radius = max(size) / 2                      # only the longest side, not the diagonal
    return radius / math.sin(math.radians(fov_degrees) / 2) * margin`,
        solution: `import math

def frame_distance(size, fov_degrees=60.0, margin=1.1):
    radius = 0.5 * math.sqrt(size[0] ** 2 + size[1] ** 2 + size[2] ** 2)
    return radius / math.sin(math.radians(fov_degrees) / 2) * margin`,
        hints: ['The radius of a sphere around a box is half its diagonal: 0.5 × √(x² + y² + z²).', 'math.sin takes radians: convert the half angle with math.radians.'],
        explain: `A sphere is the simplest shape that contains the box whichever way the camera looks at it, so the distance never depends on the view direction. The price is a little extra space around long, thin objects. Editors often frame this way, and games use the same formula to fit a group of players into a shared camera.`,
        tests: [
          { call: 'frame_distance((1, 1, 1))', expect: '1.9052558883257651', tol: 1e-6 },
          { call: 'frame_distance((2, 2, 2), 90, 1.0)', expect: '2.449489742783178', tol: 1e-6 },
          { name: 'a flat object', call: 'frame_distance((4, 0, 3))', expect: '5.5', tol: 1e-6, hidden: true },
          { name: 'no margin', call: 'frame_distance((10, 8, 12), 60, 1.0)', expect: '17.549928774784245', tol: 1e-6, hidden: true },
          { name: 'a point', call: 'frame_distance((0, 0, 0))', expect: '0.0', tol: 1e-9, hidden: true }
        ]
      }
    ],
    refs: [
      { title: 'Scene view navigation (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/SceneViewNavigation.html' },
      { title: 'The Hierarchy window (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/hierarchy-window.html' },
      { title: 'Inspector window reference (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/UsingTheInspector.html' },
      { title: 'Project window reference (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/ProjectView.html' },
      { title: 'Game view reference (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/GameView.html' },
      { title: 'Console window reference (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/Console.html' }
    ]
  },
  // =====================================================================================
  {
    id: 'first-scene',
    branch: 'start',
    title: 'Your First Scene',
    short: 'First scene',
    level: 1,
    minutes: 40,
    prereqs: ['editor-tour', 'game-loop'],
    tags: ['scene', 'gameobject', 'primitive', 'cube', 'plane', 'sphere', 'material', 'script', 'monobehaviour', 'spinner', 'play mode', 'save scene', 'time.time'],
    summary: 'Build your first small scene: a floor, some blocks and a yellow pickup, with a first script that makes the pickup spin and float at the same speed on any computer. Then press Play, tune the values, and save.',
    why: `This lesson takes you from an empty project to something that moves when you press Play. Along the way it connects every idea so far:

- the engine runs the loop;
- the editor arranges objects;
- a short script supplies a rule.

Once this works, every later lesson is a variation on the same few steps.`,
    objectives: [
      'Create GameObjects from primitives, place them with the transform tools, and give them a material',
      'Write a first script that turns and moves an object independently of the frame rate, and attach it',
      'Press Play, adjust exposed values in the Inspector, and save the scene'
    ],
    sections: [
      { type: 'text', title: 'What you will build', md: `This lesson builds a small scene in a new **Universal 3D** project: a floor, a few blocks, and a pickup that spins and bobs. Your first script drives the pickup. Each step uses the windows from [the editor tour](#/concept/editor-tour).

A new Universal 3D project opens *SampleScene* with a **Main Camera**, a **Directional Light** (the sun) and a **Global Volume** (post-processing settings, covered in the Graphics lessons). Everything else you add yourself.` },
      { type: 'text', title: 'Adding and placing objects', md: `Every object in a scene, from the floor to the camera, is a **GameObject**. Simple shapes, called primitives, come from the GameObject menu:

1. Choose *GameObject > 3D Object > Plane* to add a floor. In the Inspector, set its Position to (0, 0, 0) and its Scale to (2, 1, 2). A plane is 10 by 10 units, so the floor becomes 20 by 20.
2. Choose *GameObject > 3D Object > Cube* a few times, and move the cubes with the Move tool (**W**) to build walls or steps. Hold **Ctrl** while dragging to move in fixed steps.
3. Choose *GameObject > 3D Object > Sphere* for the pickup, and set its Position to (0, 1, 0).
4. Rename the objects in the Hierarchy (select one and press **F2**): *Floor*, *Wall*, *Pickup*. Names keep a scene readable.
5. Give the pickup a colour with a **material**, the asset that says how a surface looks. Choose *Assets > Create > Material* and name the new material *PickupYellow*. Pick a colour for its **Base Map** in the Inspector, then drag the material onto the sphere in the Scene view.
6. Save with **Ctrl+S** (*File > Save*). An unsaved scene shows an asterisk after its name at the top of the Hierarchy.` },
      { type: 'image', title: 'The finished scene', src: 'assets/images/unity/first-scene-scene-view.png', alt: 'The Scene view of the finished scene: a large grey floor, a wall made of a row of cubes, a step made of three cubes, and the yellow pickup in front of them with its shadow', after: `Cubes placed side by side look like one long block. The sun icon above them is the Directional Light: icons like it help you find objects in the Scene view and do not show in the game.` },
      { type: 'code', title: 'Spinning and bobbing in numbers', md: `The pickup will turn at a steady speed and float up and down. Before the C# script, here are its angle and height every half second. The height follows a sine wave:

$$ y = y₀ + A · sin(2π f t) $$
:::where
y — the height at time t, in units
y₀ — the resting height: 1 unit here
A — how far it rises above and sinks below the resting height: 0.25 units
f — how many full bobs it makes per second: 0.5, so one bob takes 2 seconds
t — the time since the game started, in seconds
:::`, code: `import math

spin_speed = 90.0      # degrees per second
base = 1.0             # resting height, in units
bob_height = 0.25      # units up and down
bob_speed = 0.5        # bobs per second

for step in range(1, 7):
    t = step * 0.5                                    # look every half second
    angle = (spin_speed * t) % 360                    # the direction it faces, 0 to 360
    height = base + bob_height * math.sin(2 * math.pi * bob_speed * t)
    print(f"t = {t:.1f} s   angle {angle:5.1f} degrees   height {height:.3f}")`, after: `The angle grows by 45 degrees every half second, and % 360 (the remainder after dividing by 360) keeps it between 0 and 360. The height:

- rises to 1.25 at 0.5 s;
- is back at 1 at 1 s;
- sinks to 0.75 at 1.5 s;
- repeats every 2 seconds.`, predict: { type: 'mcq', q: 'The pickup turns at 90 degrees per second. Which way does it face after 2.5 seconds?', options: ['225 degrees', '90 degrees', '45 degrees', '360 degrees'], answer: 0, explain: '90 × 2.5 = 225 degrees. After 4 seconds it would have turned all the way round, to 360 degrees, which is the same as 0.', expect: ['t = 2.5 s   angle 225.0 degrees   height 1.250'] } },
      { type: 'text', title: 'Your first script', md: `1. Choose *Assets > Create > Scripting > MonoBehaviour Script* and name it **Spinner**. Unity names the [class](#/concept/cs-classes) inside the file, the code's own name for the script, after the file; keep the two names the same.
2. Double-click the script to open it in your code editor; Unity uses the one chosen in *Edit > Preferences > External Tools*. Replace its contents with the code below, and save.
3. Back in Unity, wait a moment while it compiles the script (turns it into code it can run). Then drag *Spinner* from the Project window onto *Pickup* in the Hierarchy. The Inspector now shows a **Spinner** component below the sphere's other components.
4. Press **Play**. The pickup turns and floats. Change **Spin Speed** in the Inspector while it runs and watch the effect; the change is undone when you stop.` },
      { type: 'image', title: 'The Spinner component on the pickup', src: 'assets/images/unity/first-scene-spinner.png', alt: 'The Inspector of Pickup with its Transform at position (0, 1, 0), folded Sphere Collider and Mesh Renderer components, and the Spinner script component with Spin Speed 90, Bob Height 0.25 and Bob Speed 0.5', after: `The Sphere Collider and the Mesh Renderer are folded here to keep the picture short. The three numbers are the defaults written in the script below. A value you type here outside Play mode is saved with the scene, and replaces the default.` },
      { type: 'code', title: 'The Spinner script', lang: 'csharp', run: false, md: `A field is a value that the script keeps. Each \`[SerializeField]\` field appears in the Inspector with a readable name: \`spinSpeed\` becomes *Spin Speed*. [The Inspector lesson](#/concept/inspector-serialization) explains this marking in full.`, code: `using UnityEngine;

public class Spinner : MonoBehaviour
{
    [SerializeField] float spinSpeed = 90f;     // degrees per second
    [SerializeField] float bobHeight = 0.25f;   // units up and down
    [SerializeField] float bobSpeed = 0.5f;     // bobs per second

    Vector3 start;

    void Start()
    {
        start = transform.position;              // remember where it rests
    }

    void Update()
    {
        // Turn a little every frame: degrees per second times the frame's duration.
        transform.Rotate(0f, spinSpeed * Time.deltaTime, 0f);

        // Float on a sine wave of the time since the game started.
        float offset = bobHeight * Mathf.Sin(2f * Mathf.PI * bobSpeed * Time.time);
        transform.position = start + Vector3.up * offset;
    }
}` },
      { type: 'check', question: { type: 'mcq', q: 'Spin Speed is 90 degrees per second, and a frame takes 0.02 s. How far does the pickup turn in that frame?', options: ['1.8 degrees', '90 degrees', '4.5 degrees', '0.02 degrees'], answer: 0, explain: 'The turn per frame is the speed times the frame time: 90 × 0.02 = 1.8 degrees. Fifty such frames make 90 degrees in one second.' } },
      { type: 'text', title: 'Two kinds of time', md: `\`Start\` runs once, before the first frame, and remembers where the pickup rests. \`Update\` runs every frame and does two different things:

- the **spin adds up**: each frame turns the pickup a little more, by speed × \`Time.deltaTime\`, as in [the game loop lesson](#/concept/game-loop);
- the **bob is computed from the clock**: \`Time.time\`, the seconds since the game started, gives the height directly, so it never drifts.

Both stay the same at 30 and at 144 frames per second.

:::tip
Use \`Time.time\` for motion that repeats on a schedule, such as bobbing, blinking or pulsing, and \`Time.deltaTime\` for change that adds up from frame to frame, such as moving and turning.
:::` },
      { type: 'image', title: 'The pickup in Play mode', src: 'assets/images/unity/first-scene-play-mode.png', alt: 'The Game view in Play mode, seen through the Main Camera: the yellow pickup floats above its shadow in front of the wall and the step', after: `The Game view shows what the Main Camera sees. For this picture, the camera was moved closer and a little higher than where a new scene puts it. As the pickup bobs, the gap between it and its shadow grows and shrinks.` },
      { type: 'check', question: { type: 'tf', q: 'The pickup bobs at the same speed at 30 and at 144 frames per second.', answer: true, explain: 'The height is computed from Time.time, the real game time, not from the number of frames.' } }
    ],
    when: `- Build a scene like this whenever you try out an idea: primitives first, art later.
- Expose the numbers you will tune as [SerializeField] fields, so that you can change them in the Inspector without editing code.`,
    pitfalls: `- Editing the scene in Play mode and losing the changes when you stop.
- Forgetting to save: the asterisk next to the scene name at the top of the Hierarchy means unsaved changes.
- Giving the file and the class different names, then looking for the wrong name in Add Component.
- Dropping the script on the wrong object: the component appears on whatever you dropped it on.`,
    takeaways: [
      'Add primitives from the GameObject menu, place them with the transform tools or exact values in the Inspector, and colour them with materials.',
      'A script is a component: create it in the Project window, attach it to a GameObject, and its serialized fields appear in the Inspector.',
      'Start runs once before the first frame and Update every frame; Time.time and Time.deltaTime keep motion independent of the frame rate.'
    ],
    quiz: [
      { type: 'mcq', q: 'Which menu adds a cube to the open scene?', options: ['GameObject > 3D Object > Cube', 'Assets > Create > Material', 'Edit > Project Settings', 'Window > General > Console'], answer: 0, explain: 'The GameObject menu adds objects to the scene. The Assets menu creates files in the Project.' },
      { type: 'order', q: 'Put the steps of adding a first script in order.', items: ['Create a MonoBehaviour Script in the Project window', 'Write the code and save it', 'Attach the script to a GameObject', 'Press Play'], explain: 'A script does nothing until it is attached to an object in the scene, and Update only runs in Play mode.' },
      { type: 'tf', q: 'At a scale of 1, a Plane primitive is 10 by 10 units.', answer: true, explain: 'That is why a scale of (2, 1, 2) makes a 20 by 20 floor. A Cube is 1 by 1 by 1.' },
      { type: 'fill', q: 'An object bobs with height 1 + 0.25 · sin(2π · 0.5 · t). What is its height, in units, at t = 0.5 s?', answer: ['1.25'], explain: '2π · 0.5 · 0.5 = π / 2, and sin(π / 2) = 1, so the height is 1 + 0.25 = 1.25.' },
      { type: 'mcq', q: 'Your Spinner script shows a field called Spin Speed in the Inspector. What makes the private field spinSpeed appear there?', options: ['The [SerializeField] attribute', 'The Start method', 'The Update method', 'The name of the file'], answer: 0, explain: '[SerializeField] tells Unity to save the field with the object and show it in the Inspector, even though other scripts cannot change it.' }
    ],
    problems: [
      {
        id: 'pickup-pose',
        title: 'Spin and Bob',
        difficulty: 'easy',
        prompt: `A pickup turns at \`spin_speed\` degrees per second and bobs around a resting height. Write \`pickup_pose(t, spin_speed=90.0, base=1.0, bob_height=0.25, bob_speed=0.5)\` that returns a tuple \`(angle, height)\` for the time \`t\` in seconds:

- \`angle\`: the direction it faces, between 0 (included) and 360 (excluded), so 405 degrees becomes 45, and −90 becomes 270;
- \`height\`: \`base + bob_height · sin(2π · bob_speed · t)\`.

Example: \`pickup_pose(0.5)\` returns \`(45.0, 1.25)\`.`,
        starter: `import math

def pickup_pose(t, spin_speed=90.0, base=1.0, bob_height=0.25, bob_speed=0.5):
    angle = spin_speed * t                                   # can grow past 360
    height = base + bob_height * math.sin(bob_speed * t)     # forgets the 2π
    return (angle, height)`,
        solution: `import math

def pickup_pose(t, spin_speed=90.0, base=1.0, bob_height=0.25, bob_speed=0.5):
    angle = (spin_speed * t) % 360
    height = base + bob_height * math.sin(2 * math.pi * bob_speed * t)
    return (angle, height)`,
        hints: ['Python\'s % keeps the result between 0 and the divisor, even for negative numbers: -90 % 360 is 270.', 'sin needs radians: one full bob is 2π, so multiply by 2 * math.pi.'],
        explain: `The remainder after dividing by 360 turns any angle into a direction between 0 and 360. Unlike C#, Python's % never returns a negative number for a positive divisor, which makes it convenient here; in C#, -90 % 360 is -90. The sine wave repeats every 1 / bob_speed seconds, which is what keeps the bob smooth and endless.`,
        tests: [
          { call: 'pickup_pose(0.5)', expect: '(45.0, 1.25)', tol: 1e-9 },
          { call: 'pickup_pose(2.5)', expect: '(225.0, 1.25)', tol: 1e-9 },
          { name: 'a full turn', call: 'pickup_pose(4.0)', expect: '(0.0, 1.0)', tol: 1e-9, hidden: true },
          { name: 'a faster spin', call: 'pickup_pose(1.5, spin_speed=200)', expect: '(300.0, 0.75)', tol: 1e-9, hidden: true },
          { name: 'turning the other way', call: 'pickup_pose(1.0, spin_speed=-90)', expect: '(270.0, 1.0)', tol: 1e-9, hidden: true },
          { name: 'the start', call: 'pickup_pose(0)', expect: '(0.0, 1.0)', tol: 1e-9, hidden: true }
        ]
      }
    ],
    refs: [
      { title: 'Primitive and placeholder objects (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/PrimitiveObjects.html' },
      { title: 'Create and assign a material (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/create-material.html' },
      { title: 'Creating scripts (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/creating-scripts.html' },
      { title: 'Naming scripts (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/naming-scripts.html' },
      { title: 'Transform.Rotate (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/Transform.Rotate.html' },
      { title: 'Time.time (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/Time-time.html' }
    ]
  }
  ]);
})(typeof globalThis !== 'undefined' ? globalThis : window);
