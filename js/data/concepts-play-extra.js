/* Gameplay Systems, batch 16: playing together on one computer. Lessons for Unity 6.4 (6000.4) with the Input System
 * 1.19 package; see docs/COURSE_PLAN.md (Planned: the biggest gaps, batch 16). */
(function (global) {
  const MLA = (global.MLA = global.MLA || {});

  MLA.content.add([
  // =====================================================================================
  {
    id: 'local-multiplayer',
    branch: 'play',
    title: 'Two Players on One Computer',
    short: 'Local multiplayer',
    level: 2,
    minutes: 45,
    prereqs: ['character-controller', 'cameras-cinemachine', 'prefabs'],
    softPrereqs: ['ui-basics'],
    tags: ['local multiplayer', 'couch co-op', 'co-op', 'two players', 'split screen', 'split-screen', 'shared screen', 'shared camera', 'hot seat', 'PlayerInput', 'PlayerInputManager', 'PlayerInput.Instantiate', 'JoinPlayer', 'control scheme', 'device pairing', 'gamepads', 'Camera.rect', 'Viewport Rect', 'orthographicSize', 'Bounds.Encapsulate', 'CinemachineTargetGroup', 'Group Framing', 'MultiplayerEventSystem', 'OnPlayerJoined', 'OnDeviceLost', 'hysteresis'],
    summary: 'Two to four people play on one computer. Each joins with their own gamepad or half of the keyboard and gets a copy of the controls from a PlayerInput component, and they either share one camera that widens to keep everyone in view, or get a part of the screen each.',
    why: `Playing side by side on one screen is how many people first share a game: no accounts, no servers, no lag. It is also the easiest kind of multiplayer to build, because every player runs in the same game on the same machine. Only two things change compared with a one-player game: every input must reach the right player, and the camera must show everyone. Get either wrong and you meet the classic bugs: one gamepad moves both heroes, or one player walks off the edge of a screen that follows the other.`,
    objectives: [
      'Choose between a shared camera, a fixed split screen, a split that opens when players part, and taking turns, for a given game',
      'Let players join with PlayerInputManager or by script, each with a PlayerInput paired with their own devices, and read each player\'s input from their own actions',
      'Work out the orthographic size that keeps every player in view, and the part of the screen each player gets in a split screen'
    ],
    sections: [
      { type: 'text', title: 'Four ways to share one screen', md: `When two to four people play on one computer, the first decision is how they share the screen. Every common way, with when to pick it:

| Way | What the players see | Best for |
| --- | --- | --- |
| **One shared camera** | one view that moves and widens to keep everyone in it | co-op games where players stay close: platformers, brawlers, puzzle games |
| **A fixed split screen** | a part of the screen each, all the time | racing games, and any game where players go their own way |
| **A split that opens** | one view while the players are close, a split when they move apart | co-op adventures where players part now and then |
| **Taking turns** | the whole screen, one player at a time | turn-based games on one device, passed from hand to hand: often called hot seat |

A shared camera keeps everyone in one picture, which is easy to follow, and draws the scene once. Its limit is distance: as players part, the view must widen until everything is too small to see, so the game has to stop them, or split. A split screen lets each player go anywhere, but each sees a smaller view, and the scene is drawn once for every camera. Taking turns needs no new input code at all: the same controls act for whoever's turn it is.

Whichever you pick, two things change in the code: every input has to reach the right player, and the camera has to show the right players. Everything here happens on one machine; playing over a network, with a server and delays, is a different problem.` },
      { type: 'demo', title: 'How the parts fit together', demo: 'dg-local-players' },
      { type: 'text', title: 'One PlayerInput per player', md: `In a one-player game, scripts read the project-wide actions through \`InputSystem.actions\`, as in [the Input System lesson](#/concept/input-system), and every device moves the hero. With two players that is wrong: each player needs actions that answer only to their own devices. The **PlayerInput** component gives each player that. Its main settings:

- **Actions:** when you add the component, it points at the project-wide actions. The first player uses that asset itself, and every further player gets a copy of it, so each player has their own Move, Jump and the rest.
- **Paired devices:** each player is **paired** with the devices they use, for example one gamepad, or the keyboard and the mouse. Their actions then answer only to those devices.
- **Default Scheme** and **Default Map:** the control scheme and the action map to start with.
- **Behavior:** how your scripts hear about events. Send Messages is the default: Unity calls methods such as \`OnDeviceLost\` on scripts on the same GameObject. Broadcast Messages reaches its children too, Invoke Unity Events wires them up in the Inspector, and Invoke C# Events uses events such as \`onDeviceLost\`.
- **Camera** and **UI Input Module:** the player's own camera, for split screen, and the player's own menu input, both covered below.

Put a PlayerInput on the player prefab, next to the movement script, and change one line of that script: take the actions from the player's own PlayerInput. Pairing also limits the project-wide asset to the first player's devices, so a script that still reads \`InputSystem.actions\` follows the first player only, in every character.` },
      { type: 'code', title: 'Each player reads their own actions', lang: 'csharp', run: false, md: `The movement script of [the Input System lesson](#/concept/input-system), on the player prefab, with a CharacterController as in [the character controller lesson](#/concept/character-controller). The lines that matter find the actions through the player's own PlayerInput.`, code: `// PlayerMover.cs: on the player prefab, next to its PlayerInput
using UnityEngine;
using UnityEngine.InputSystem;

[RequireComponent(typeof(PlayerInput), typeof(CharacterController))]
public class PlayerMover : MonoBehaviour
{
    [SerializeField] float speed = 5f;                       // metres per second
    CharacterController controller;
    PlayerInput playerInput;
    InputAction move, jump;

    void Awake()
    {
        controller = GetComponent<CharacterController>();
        playerInput = GetComponent<PlayerInput>();
        move = playerInput.actions.FindAction("Move");       // this player's own actions,
        jump = playerInput.actions.FindAction("Jump");       // not InputSystem.actions
    }

    void Update()
    {
        Vector2 input = move.ReadValue<Vector2>();           // only the devices paired with this player
        controller.SimpleMove(new Vector3(input.x, 0f, input.y) * speed);
        if (jump.WasPressedThisFrame()) Debug.Log("Player " + (playerInput.playerIndex + 1) + " jumps");
    }
}` },
      { type: 'text', title: 'Joining: who plays with which device', md: `**PlayerInputManager** adds players while the game runs. Put it on an empty object in the scene and set its **Player Prefab** to the prefab with the PlayerInput. Its **Join Behavior** decides when a player joins. The three choices, with when to pick each:

- **Join Players When Button Is Pressed:** any button on a device that no player uses yet adds a player, paired with that device. Best for drop-in co-op, where friends pick up a gamepad and play.
- **Join Players When Join Action Is Triggered:** only the action you choose, such as the Start button, adds a player. Best when a stray press must not add one: on a title screen, the south button already means something.
- **Join Players Manually:** nothing joins by itself. Your code calls \`PlayerInputManager.instance.JoinPlayer()\` with the devices you choose, or \`PlayerInput.Instantiate()\`, which needs no manager at all. Best for a character select screen, or a game for exactly two players on fixed devices.

**Limit Number of Players**, with its **Max Player Count**, stops joining once the game is full, and \`DisableJoining()\` stops it when a match starts. With the default **Notification Behavior**, Send Messages, the manager calls \`OnPlayerJoined(PlayerInput player)\` and \`OnPlayerLeft(PlayerInput player)\` on scripts on the same object: the place to move a new player to a spawn point and give them a colour. \`player.playerIndex\` numbers the players from 0.

You can also do without both: two PlayerInputs placed in the scene each pair, when they start, with free devices that fit one of their control schemes. That is quick for a test, but which player gets which device then depends on what is plugged in.` },
      { type: 'text', title: 'Two players on one keyboard', md: `A keyboard is one device, but two players can share it if each has a **control scheme** of their own. A control scheme is a named group of bindings, with the devices it needs; the project-wide actions have five: Keyboard&Mouse, Gamepad, Touch, Joystick and XR. Their Move binding is one WASD composite that holds both W, A, S, D and the four arrow keys, all in Keyboard&Mouse. In the Input Actions editor (double-click InputSystem_Actions):

1. Add two control schemes, KeyboardLeft and KeyboardRight, each with the Keyboard as a required device.
2. In Move's WASD composite, tick KeyboardLeft on the W, A, S and D parts and KeyboardRight on the four arrow parts. Do the same for every action the players use: tick KeyboardLeft on Jump's Space, and add a binding for KeyboardRight, such as Right Shift.
3. Create both players by script, both paired with the keyboard, each with its own scheme, as below.

Each player's actions then use only the bindings of their own scheme, so the arrow keys move only the second player.

Many keyboards cannot report every combination of keys held down at once: past a few keys, some presses are lost, depending on the keyboard and on which keys they are. Test the combinations your game needs, keep the two players' keys far apart, and support gamepads as well.` },
      { type: 'code', title: 'Two keyboard players, by script', lang: 'csharp', run: false, md: `On an empty object in the level. \`PlayerInput.Instantiate\` creates a player from the prefab, already paired with the device and the control scheme you give, and \`playerIndex\` numbers them.`, code: `// TwoOnOneKeyboard.cs: creates both players when the level starts
using UnityEngine;
using UnityEngine.InputSystem;

public class TwoOnOneKeyboard : MonoBehaviour
{
    [SerializeField] GameObject playerPrefab;          // with PlayerInput, PlayerMover and a CharacterController
    [SerializeField] Transform[] spawnPoints;          // one for each player

    void Start()
    {
        Spawn(0, "KeyboardLeft");                      // W, A, S, D and Space
        Spawn(1, "KeyboardRight");                     // the arrow keys and Right Shift
    }

    void Spawn(int index, string scheme)
    {
        // Both players are paired with the same keyboard; each uses only the bindings of its own scheme.
        PlayerInput player = PlayerInput.Instantiate(playerPrefab, playerIndex: index,
            controlScheme: scheme, pairWithDevice: Keyboard.current);
        player.transform.SetPositionAndRotation(spawnPoints[index].position, spawnPoints[index].rotation);
        Physics.SyncTransforms();                      // pass the new position to physics before the CharacterController moves
    }
}` },
      { type: 'text', title: 'A camera that frames everyone', md: `A shared camera aims at the middle of the smallest box around all the players, and makes its view just big enough to hold that box with a margin. For an orthographic camera, as in a 2D game, the view's size is the camera's **orthographic size**, half the height of the view in world units, and the box fits when

$$ size = max(h / 2 + m,  (w / 2 + m) / a,  s_min) $$
:::where
size — the orthographic size: half the height of the view, in metres
h — the height of the smallest box around all the players
w — the width of that box
m — the margin kept free around the players, in metres
a — the screen's aspect ratio, its width divided by its height: 16 / 9 on most screens
s_min — the smallest size, so that the view does not zoom right in when the players stand together
:::

The width is divided by the aspect ratio because the view is 16 / 9 times as wide as it is tall. A largest size matters as much: above it the players become too small to see, and the game splits the screen or stops them at the edge. A perspective camera that looks straight at the players' plane needs a distance instead:

$$ d = size / tan(θ / 2) $$
:::where
d — how far the camera stands from the plane the players move on
size — half the height of the view that must fit, from the formula above
θ — the camera's vertical Field of View
:::

Two common ways to build it, with when to pick each:

- **Your own script,** as later in this lesson: \`Bounds.Encapsulate\` over every player, then the formula above. Best for 2D games with an orthographic camera, and whenever you want to decide everything yourself, such as when to split.
- **Cinemachine's Target Group:** GameObject > Cinemachine > Target Group Camera makes a CinemachineCamera that follows a CinemachineTargetGroup. Add each player to the group with its \`AddMember(transform, weight, radius)\` when they join, and \`RemoveMember\` when they leave, and give the camera the Cinemachine Group Framing extension, which fits the whole group in the view: through its Size Adjustment (Zoom Only, Dolly Only or Dolly Then Zoom) for a perspective camera, and within its Ortho Size Range for an orthographic one. Best for 3D games and for projects that already use Cinemachine, as in [the camera lesson](#/concept/cameras-cinemachine).` },
      { type: 'code', title: 'How big the shared camera must be', md: `Two players on a 16:9 screen, with 2 m of margin, a smallest size of 5 and a largest of 9. They move apart side by side, or one above the other.`, code: `ASPECT = 16 / 9                  # the screen's width divided by its height
MARGIN = 2.0                     # metres of space kept around the players
MIN_SIZE, MAX_SIZE = 5.0, 9.0    # never zoom in closer than 5; split the screen above 9

def camera_size(players):
    xs = [x for x, y in players]
    ys = [y for x, y in players]
    half_width = (max(xs) - min(xs)) / 2 + MARGIN
    half_height = (max(ys) - min(ys)) / 2 + MARGIN
    return max(MIN_SIZE, half_height, half_width / ASPECT)   # orthographic size: half the view's height

def show(size):
    return f"{size:.2f}" + (" (split)" if size > MAX_SIZE else "")

for apart in (4, 12, 20, 28):
    side = camera_size([(0, 0), (apart, 0)])
    above = camera_size([(0, 0), (0, apart)])
    print(f"{apart} m apart: side by side {show(side)}, one above the other {show(above)}")`, after: `Side by side, the players can be 20 m apart and still fit in a size of 6.75; one above the other, the same 20 m needs 12, far past the largest size. The screen is wider than it is tall, so a shared camera allows much more distance sideways than up and down: players in a side-scrolling platformer can stay on one screen for longer than players in a game that climbs.`, predict: { type: 'mcq', q: 'On a 16:9 screen, with 2 m of margin, which pair of players needs the larger shared camera?', options: ['Two players 20 m apart, one above the other', 'Two players 20 m apart, side by side', 'Both need the same size', 'It depends only on the margin'], answer: 0, explain: 'The view is 16 / 9 times as wide as it is tall, so players apart sideways fit at a much smaller size: 6.75 side by side against 12 one above the other.', expect: ['20 m apart: side by side 6.75, one above the other 12.00 (split)'] } },
      { type: 'chart', title: 'How far apart before the split', md: `The orthographic size two players need as they move apart, on a 16:9 screen with 2 m of margin and a smallest size of 5. The horizontal line is the largest size, where the screen splits.`, chart: { kind: 'line', x: [0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28, 30, 32], series: [{ name: 'side by side', y: [5.0, 5.0, 5.0, 5.0, 5.0, 5.0, 5.0, 5.06, 5.62, 6.19, 6.75, 7.31, 7.88, 8.44, 9.0, 9.56, 10.12] }, { name: 'at 45 degrees', y: [5.0, 5.0, 5.0, 5.0, 5.0, 5.54, 6.24, 6.95, 7.66, 8.36, 9.07, 9.78, 10.49, 11.19, 11.9, 12.61, 13.31] }, { name: 'one above the other', y: [5.0, 5.0, 5.0, 5.0, 6.0, 7.0, 8.0, 9.0, 10.0, 11.0, 12.0, 13.0, 14.0, 15.0, 16.0, 17.0, 18.0] }], xLabel: 'Distance between the two players (m)', yLabel: 'Orthographic size needed', yMin: 0, yMax: 20, hlines: [{ y: 9, label: 'largest size: split' }] }, after: `All three lines start flat at the smallest size while the players stand close. One above the other, the size grows by 0.5 for every metre apart and reaches 9 at 14 m. Side by side it grows by 0.5 / (16 / 9), about 0.28 per metre, and reaches 9 only at 28 m. At 45 degrees the height decides, and the split comes at 19.8 m. Numbers from tools/charts/shared_camera.py.` },
      { type: 'demo', title: 'Move the players apart', demo: 'shared-camera' },
      { type: 'text', title: 'Split screen', md: `For split screen, give the player prefab a camera of its own, as a child that follows the player, and drag it into the **Camera** field of its PlayerInput. Then tick **Enable Split-Screen** on PlayerInputManager: whenever a player joins or leaves, it sets each player's camera's **Viewport Rect** (\`Camera.rect\` in code) to that player's part of the screen. Its options:

- **Maintain Aspect Ratio:** every view keeps the screen's shape, which can leave a part of the screen empty.
- **Set Fixed Number:** always divide the screen for a set number of players, so that the views do not jump when someone joins.
- **Screen Rectangle:** the part of the screen to divide, for example to leave a strip for a shared score.

A Viewport Rect is four numbers from 0 to 1: the X and Y of its bottom left corner, then its width and height, as fractions of the screen. To put two players one above the other instead of side by side, set the rects yourself: \`new Rect(0f, 0.5f, 1f, 0.5f)\` for the top half and \`new Rect(0f, 0f, 1f, 0.5f)\` for the bottom. Side by side gives each player a tall, narrow view; top and bottom gives a flat, wide one, which suits racing games that look far ahead along the road but little up and down.

Three more things change:

- **One Audio Listener.** Every new camera comes with an Audio Listener, and Unity warns when a scene has more than one. Remove them from the player cameras and keep one, on the first player's camera or on an object halfway between the players ([the audio lesson](#/concept/audio)).
- **A HUD for each player:** give each player a Canvas in Screen Space - Camera mode with their own camera, so that their health bar stays in their part of the screen ([the UI lesson](#/concept/ui-basics)).
- **The cost:** the scene is culled and drawn once for every camera, so the processor's share of rendering roughly doubles with two players, though the number of pixels stays the same.` },
      { type: 'image', title: 'Two players, two cameras', src: 'assets/images/unity/local-multiplayer-split-screen.png', alt: 'The Unity editor with Player 1, Player 2 and a Player Input Manager in the Hierarchy, the Game view split into a left half behind a blue capsule and a right half behind an orange one, and the Inspector of the Player Input Manager with Enable Split-Screen ticked', after: `Both players are instances of one prefab, Split Player: a capsule with a CharacterController, a PlayerInput, and a child camera dragged into the PlayerInput's Camera field. The prefab is also the manager's **Player Prefab**, for players who join later. Here the two players were placed in the scene before playing; PlayerInputManager counts players already in the scene too. The note under Notification Behavior lists the messages it sends, OnPlayerJoined and OnPlayerLeft. With two players and Maintain Aspect Ratio off, the manager gives player 1 the left half, a Viewport Rect of (0, 0, 0.5, 1), and player 2 the right half, (0.5, 0, 0.5, 1): the two views in the Game view.` },
      { type: 'code', title: 'Where PlayerInputManager puts each view', md: `PlayerInputManager's layout, as Input System 1.19 works it out: a square grid big enough for every player, minus the bottom row when nobody needs it and Maintain Aspect Ratio is off, filled from the top left. Each rect is (x, y, width, height).`, code: `import math

def split_rects(players, keep_aspect=False):
    columns = math.ceil(math.sqrt(players))
    rows = columns
    if not keep_aspect and columns * (columns - 1) >= players:
        rows -= 1                          # drop the empty row: views wider or taller than the screen
    width, height = 1 / columns, 1 / rows
    rects = []
    for i in range(players):               # fill from the top left, row by row
        column, row = i % columns, i // columns
        rects.append((column * width, 1 - (row + 1) * height, width, height))   # x and y from the bottom left
    return rects

def show(rects):
    return "  ".join(f"({x:.2f}, {y:.2f}, {w:.2f}, {h:.2f})" for x, y, w, h in rects)

for n in (1, 2, 3, 4):
    print(f"players: {n}  {show(split_rects(n))}")
print(f"2 players, aspect ratio kept: {show(split_rects(2, keep_aspect=True))}")
width, height = split_rects(2)[0][2:]
print(f"each half of a 16:9 screen is {16 * width:.0f} by {9 * height:.0f}, an aspect ratio of {16 * width / (9 * height):.2f}")`, after: `Two players get the left and right halves, each 8 by 9 on a 16:9 screen, a view taller than it is wide. Three get a 2 by 2 grid with the bottom right quarter empty, and four fill it. With Maintain Aspect Ratio on, the bottom row stays, so two players get the top two quarters and the bottom half stays empty, but each view keeps the 16:9 shape. Put something useful in an empty quarter, such as a map or the scores, or use Set Fixed Number so that a third player's arrival does not reshape everyone's view.`, predict: { type: 'mcq', q: 'With Enable Split-Screen on and Maintain Aspect Ratio off, where does PlayerInputManager put two players?', options: ['Side by side: the left half and the right half', 'One above the other: the top half and the bottom half', 'In the top two quarters', 'Both on the whole screen, one drawn over the other'], answer: 0, explain: 'It makes a grid of 2 columns, the smallest square that holds 2 players, and drops the second row because nobody needs it, so each player gets a column. With Maintain Aspect Ratio on, the row stays and the players get the top two quarters.', expect: ['players: 2  (0.00, 0.00, 0.50, 1.00)  (0.50, 0.00, 0.50, 1.00)'] } },
      { type: 'text', title: 'A split that opens when players part', md: `The third way joins the other two: one shared camera while everyone fits, a split screen when they do not.

1. In every frame, work out the size the shared camera needs, as above.
2. When it rises past the largest size you allow, switch on the players' own cameras and split the screen.
3. Switch back only when the size falls clearly below that limit, for example 1 below it.

The gap in step 3 matters. With a single limit, two players walking about near it split and join the screen several times a second, as the sample below counts. Switching on at one value and off at another is called **hysteresis**; it is how a thermostat keeps from clicking on and off.

The polished version, for games where players often part and come back, turns the split itself: the dividing line stays at right angles to the line between the players, so each half looks towards the other player. It is often called a Voronoi split screen. Each player's camera renders into a texture and a shader cuts the two along the line, which is noticeably more work than a straight split.` },
      { type: 'code', title: 'Splitting without flicker', md: `Two players side by side stay about 27.5 m apart, as players do who wander around one spot, and the gap wobbles by 1.5 m each way, one and a half times a second. The game splits above a size of 9.`, code: `import math

ASPECT, MARGIN = 16 / 9, 2.0

def size_for(gap):                                   # two players side by side, gap metres apart
    return max(5.0, (gap / 2 + MARGIN) / ASPECT)

def count_switches(split_at, merge_at):
    split, switches = False, 0
    for frame in range(600):                         # ten seconds at 60 frames per second
        t = frame / 60
        gap = 27.5 + 1.5 * math.sin(2 * math.pi * 1.5 * t)
        size = size_for(gap)
        if not split and size > split_at:
            split, switches = True, switches + 1
        elif split and size < merge_at:
            split, switches = False, switches + 1
    return switches

print(f"the size needed moves between {size_for(26.0):.2f} and {size_for(29.0):.2f}")
print("split and join at 9.0, switches in 10 s:", count_switches(9.0, 9.0))
print("split at 9.0, join below 8.0, switches in 10 s:", count_switches(9.0, 8.0))`, after: `The players never really move apart, yet with one limit the screen splits and joins 30 times in ten seconds, three times a second, which is unplayable. With a gap between the two limits, a split above 9 and a join only below 8, the screen splits once and stays split until the players truly come back together. The same gap stops any switch from flickering at a boundary: a crouch that depends on a ceiling height, a music layer that depends on the number of enemies.` },
      { type: 'code', title: 'A shared camera that splits', lang: 'csharp', run: false, md: `On the shared camera: an orthographic camera looking along z, as in a 2D game. Each player prefab has its own camera as a child, switched off and named in the Camera field of its PlayerInput, and a PlayerInputManager in the scene starts with Enable Split-Screen off, because this script switches it. LateUpdate runs after the players have moved in Update. In 3D, use Cinemachine's Target Group instead.`, code: `// SharedCamera.cs: frames every player, and splits the screen when they are too far apart
using UnityEngine;
using UnityEngine.InputSystem;

[RequireComponent(typeof(Camera))]
public class SharedCamera : MonoBehaviour
{
    [SerializeField] float margin = 2f;              // metres kept free around the players
    [SerializeField] float minSize = 5f;             // never zoom in closer than this
    [SerializeField] float splitAbove = 9f;          // split when the view would need more than this
    [SerializeField] float joinBelow = 8f;           // join again only below this, so the screen does not flicker
    [SerializeField] float smoothTime = 0.3f;        // seconds to catch up with the players

    Camera shared;
    bool split;
    Vector3 velocity;
    float sizeSpeed;

    void Awake() => shared = GetComponent<Camera>();

    void LateUpdate()
    {
        if (PlayerInput.all.Count == 0) return;
        Bounds box = new Bounds(PlayerInput.all[0].transform.position, Vector3.zero);
        foreach (PlayerInput player in PlayerInput.all) box.Encapsulate(player.transform.position);

        float size = Mathf.Max(minSize, box.extents.y + margin, (box.extents.x + margin) / shared.aspect);
        if (!split && size > splitAbove) SetSplit(true);
        else if (split && size < joinBelow) SetSplit(false);
        if (split) return;

        Vector3 target = new Vector3(box.center.x, box.center.y, transform.position.z);
        transform.position = Vector3.SmoothDamp(transform.position, target, ref velocity, smoothTime);
        shared.orthographicSize = Mathf.SmoothDamp(shared.orthographicSize, size, ref sizeSpeed, smoothTime);
    }

    void SetSplit(bool on)
    {
        split = on;
        shared.enabled = !on;
        foreach (PlayerInput player in PlayerInput.all) player.camera.enabled = on;
        PlayerInputManager.instance.splitScreen = on;  // gives each player's camera its part of the screen
    }
}` },
      { type: 'text', title: 'A menu for each player', md: `A character select screen where every player moves their own cursor needs one menu input per player. The single Event System of [the UI lesson](#/concept/ui-basics) follows every device at once, so:

1. Replace the scene's Event System with one **Multiplayer Event System** for each player, each with an Input System UI Input Module.
2. Set each one's **Player Root** to the part of the UI that player may use, for example their own panel of the select screen.
3. Set the **UI Input Module** field of each player's PlayerInput to their module, so that the menu reads the player's own UI actions.

Each gamepad then moves only the selection in its own panel, and the Submit of one player cannot press another player's buttons.` },
      { type: 'text', title: 'When a gamepad disconnects', md: `Batteries run out and cables come loose. When a paired device disappears, its player stays, without it, and PlayerInput calls \`OnDeviceLost\`; when the same device comes back, it is paired with the same player again and PlayerInput calls \`OnDeviceRegained\`. Most games pause and say who has to reconnect:

\`\`\`csharp
// In a script on the player prefab, next to its PlayerInput (Behavior: Send Messages)
void OnDeviceLost(PlayerInput player)
{
    Time.timeScale = 0f;                                   // pause the game
    Debug.Log("Player " + (player.playerIndex + 1) + ": reconnect your controller");
}

void OnDeviceRegained(PlayerInput player)
{
    Time.timeScale = 1f;
}
\`\`\`

Pausing with \`Time.timeScale\` is explained in [the saving lesson](#/concept/game-state-saving). Only the same device comes back by itself: the Input System recognises it as the device it lost. To let a player carry on with a different gamepad, show a prompt and pair the new one with that player yourself, with \`InputUser.PerformPairingWithDevice(device, player.user)\` from the \`UnityEngine.InputSystem.Users\` namespace.` },
      { type: 'text', title: 'Unrealistic on purpose', md: `Local multiplayer bends reality so that friends on one couch keep playing together:

- **Invisible walls at the edges of the view.** Nothing stops a real person walking away from a friend, but on a shared screen a player who walks off it plays blind. Many co-op games stop players at the edge of the largest view instead: clamp each player's position into the area the camera shows at its largest size, or move colliders along the edges of the view with the camera.
- **Catch-up help.** A player who falls far behind, or drops off the screen, is carried back to the others, floating in a bubble or simply moved, instead of being lost. Check each player's distance from the middle of the group, and move a straggler the way the spawn code above does, with \`Physics.SyncTransforms\` after the move.
- **No friendly fire.** A real sword hurts a friend too, but in co-op games attacks usually pass through other players: leave the players' layer out of the attack's layer mask, as in [the melee lesson](#/concept/melee-combat), or let TakeDamage ignore hits from teammates.
- **Revives instead of game over.** One player's fall does not end the game for everyone: a downed player waits for a teammate to revive them, or comes back next to the others after a few seconds.` },
      { type: 'check', question: { type: 'tf', q: 'With Enable Split-Screen on, PlayerInputManager needs each player\'s camera in the Camera field of their PlayerInput.', answer: true, explain: 'It sets the Viewport Rect of the camera named there. A player without one gets an error in the Console and no part of the screen.' } }
    ],
    when: `- Use a shared camera when the players stay close, a fixed split screen when each goes their own way, a split that opens for co-op adventures, and taking turns for turn-based games.
- Join players by a button press for drop-in co-op, by a join action on title screens, and manually, with PlayerInput.Instantiate or JoinPlayer, for character select screens and fixed devices.
- Put two players on one keyboard with two control schemes only when gamepads are not available, and test the key combinations.
- Write your own shared camera for 2D, and use Cinemachine's Target Group with Group Framing in 3D.`,
    pitfalls: `- A movement script that still reads InputSystem.actions: every character follows the first player's devices.
- An Audio Listener on every player's camera, which makes Unity warn about more than one.
- A split with a single size limit, which flickers when the players stand near it: join again only below a smaller size.
- A shared camera with no largest size, which shrinks the players to dots, or no smallest size, which zooms right in when they stand together.
- An empty Camera field on PlayerInput, which leaves that player out of the split screen.
- Two keyboard players whose keys block each other, because the keyboard cannot report that combination.`,
    takeaways: [
      'Each player has a PlayerInput with its own copy of the actions, paired with its own devices; scripts read playerInput.actions.',
      'PlayerInputManager adds players when a free device presses a button, when a join action is triggered, or when your code asks.',
      'A shared orthographic camera needs size = max(h / 2 + m, (w / 2 + m) / a, s_min); a wide screen allows far more distance sideways than up and down.',
      'Split screen gives each player\'s camera a Viewport Rect; PlayerInputManager puts two players side by side.',
      'Split above one size and join again below a smaller one, so that the screen does not flicker.'
    ],
    quiz: [
      { type: 'mcq', q: 'Two players each have a PlayerInput, but the movement script reads InputSystem.actions.FindAction("Move"). What happens when both play with gamepads?', options: ['Both characters follow the first player\'s gamepad, and the second gamepad moves neither', 'Each character follows its own player, as intended', 'Both gamepads move both characters', 'Unity reports an error and nobody moves'], answer: 0, explain: 'The first player uses the project-wide asset itself, limited to their own devices, and the second player gets a copy. A script that reads InputSystem.actions reads the first player\'s actions in every character.' },
      { type: 'fill', q: 'A 16:9 screen, 2 m of margin and a smallest size of 5. Two players stand 24 m apart side by side, at the same height. What orthographic size does the shared camera need?', answer: ['7.875', '7.88', '7.9'], display: '7.875', explain: 'Half the width plus the margin is 12 + 2 = 14 m, and 14 / (16 / 9) = 7.875, which is more than both the height, 0 + 2 = 2, and the smallest size, 5.' },
      { type: 'mcq', q: 'On a title screen, the south button starts the game. Which Join Behavior keeps that press from adding a player?', options: ['Join Players When Join Action Is Triggered, with Start as the join action', 'Join Players When Button Is Pressed', 'Enable Split-Screen with Set Fixed Number', 'Limit Number of Players with a Max Player Count of 1'], answer: 0, explain: 'When Button Is Pressed joins on any button of a free device, including the south button; a join action limits joining to the one button you choose.' },
      { type: 'tf', q: 'Two players can share one keyboard when each has a control scheme of its own and both are paired with the keyboard.', answer: true, explain: 'Each player\'s actions then use only the bindings of their own scheme, so W, A, S and D move one player and the arrow keys the other.' },
      { type: 'mcq', q: 'A game splits the screen when the shared camera needs a size above 9, and joins it again as soon as the size is below 9. The players stand right at the limit. What happens?', options: ['The screen splits and joins many times a second', 'It stays shared', 'It stays split', 'Unity refuses to change Camera.rect so often'], answer: 0, explain: 'Every small step across the limit switches it. Joining again only below a smaller size, such as 8, stops the flicker.' },
      { type: 'order', q: 'Put the steps of a two-player split screen with PlayerInputManager in order.', items: ['Give the player prefab its own camera', 'Drag that camera into the Camera field of its PlayerInput', 'Tick Enable Split-Screen on PlayerInputManager', 'Each player who joins gets their part of the screen'], explain: 'The manager can only place cameras it knows about, and it places them whenever a player joins or leaves.' }
    ],
    problems: [
      {
        id: 'frame-players',
        title: 'Frame the Players',
        difficulty: 'medium',
        prompt: `Write \`frame_players(players, aspect, margin, min_size, max_size)\` for a shared orthographic camera, as SharedCamera works it out. \`players\` is a list of \`(x, y)\` positions.

Return a tuple \`(cx, cy, size, split)\`:

1. \`cx\` and \`cy\` are the centre of the smallest box around all the players: \`(min + max) / 2\` on each axis.
2. \`size\` is the largest of \`half_height + margin\`, \`(half_width + margin) / aspect\` and \`min_size\`, where \`half_width\` and \`half_height\` are half the box's width and height.
3. If \`size\` is greater than \`max_size\`, the screen splits: return \`max_size\` as the size and \`True\`. Otherwise return the size and \`False\`.

Example: \`frame_players([(0, 0), (20, 0)], 16 / 9, 2, 5, 9)\` returns \`(10.0, 0.0, 6.75, False)\`: half the width plus the margin is 12, and 12 / (16 / 9) = 6.75.`,
        starter: `def frame_players(players, aspect, margin, min_size, max_size):
    xs = [x for x, y in players]
    ys = [y for x, y in players]
    cx = sum(xs) / len(xs)                      # the average, not the middle of the box
    cy = sum(ys) / len(ys)
    size = (max(ys) - min(ys)) / 2 + margin     # the height only: wide groups leave the screen
    return (cx, cy, size, False)`,
        solution: `def frame_players(players, aspect, margin, min_size, max_size):
    xs = [x for x, y in players]
    ys = [y for x, y in players]
    cx = (min(xs) + max(xs)) / 2
    cy = (min(ys) + max(ys)) / 2
    half_width = (max(xs) - min(xs)) / 2 + margin
    half_height = (max(ys) - min(ys)) / 2 + margin
    size = max(half_height, half_width / aspect, min_size)
    if size > max_size:
        return (cx, cy, max_size, True)
    return (cx, cy, size, False)`,
        hints: ['The centre of the box is (min + max) / 2 on each axis, which is not the average of the positions once there are three or more players.', 'Half the width plus the margin, divided by the aspect ratio, is the size that fits the width; compare it with half the height plus the margin, and with min_size.', 'Check for the split last: when the size is greater than max_size, return max_size and True.'],
        explain: `This is the SharedCamera script without Unity: the box is Bounds.Encapsulate over every player, half_width and half_height are its extents plus the margin, and the comparison with max_size is the moment the screen splits. The middle of the box, rather than the average position, keeps a group framed evenly even when two of three players stand together on one side.`,
        tests: [
          { call: 'frame_players([(0, 0), (20, 0)], 16 / 9, 2, 5, 9)', expect: '(10.0, 0.0, 6.75, False)' },
          { call: 'frame_players([(0, 0), (0, 20)], 16 / 9, 2, 5, 9)', expect: '(0.0, 10.0, 9, True)' },
          { call: 'frame_players([(3, 4)], 16 / 9, 2, 5, 9)', expect: '(3.0, 4.0, 5, False)' },
          { name: 'three players', call: 'frame_players([(-6, 2), (10, -4), (4, 8)], 16 / 9, 2, 5, 9)', expect: '(2.0, 2.0, 8.0, False)', hidden: true },
          { name: 'exactly the largest size does not split', call: 'frame_players([(0, 0), (32, 0)], 2.0, 2, 5, 9)', expect: '(16.0, 0.0, 9.0, False)', hidden: true },
          { name: 'another screen shape', call: 'frame_players([(-1, -1), (1, 1)], 1.5, 1, 3, 10)', expect: '(0.0, 0.0, 3, False)', hidden: true },
          { name: 'four players far apart', call: 'frame_players([(0, 0), (30, 4), (12, -10), (40, 2)], 16 / 9, 3, 5, 12)', expect: '(20.0, -3.0, 12, True)', hidden: true }
        ]
      }
    ],
    refs: [
      { title: 'The Player Input component (Input System 1.19 manual)', url: 'https://docs.unity3d.com/Packages/com.unity.inputsystem@1.19/manual/PlayerInput.html' },
      { title: 'The Player Input Manager component (Input System 1.19 manual)', url: 'https://docs.unity3d.com/Packages/com.unity.inputsystem@1.19/manual/PlayerInputManager.html' },
      { title: 'UI support, with multiplayer UIs (Input System 1.19 manual)', url: 'https://docs.unity3d.com/Packages/com.unity.inputsystem@1.19/manual/UISupport.html' },
      { title: 'Camera.rect (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/Camera-rect.html' },
      { title: 'Camera.orthographicSize (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/Camera-orthographicSize.html' },
      { title: 'Physics.SyncTransforms (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/Physics.SyncTransforms.html' },
      { title: 'Cinemachine Target Group (Cinemachine 3.1 manual)', url: 'https://docs.unity3d.com/Packages/com.unity.cinemachine@3.1/manual/CinemachineTargetGroup.html' },
      { title: 'Cinemachine Group Framing (Cinemachine 3.1 manual)', url: 'https://docs.unity3d.com/Packages/com.unity.cinemachine@3.1/manual/CinemachineGroupFraming.html' }
    ]
  }
  ]);
})(typeof globalThis !== 'undefined' ? globalThis : window);
