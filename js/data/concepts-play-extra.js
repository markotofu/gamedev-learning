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

Whichever you pick, two things change in the code: every input has to reach the right player, and the camera has to show the right players. Everything here happens on one machine; playing over a network, with a server and delays, is a different problem, the subject of [the online multiplayer lesson](#/concept/online-multiplayer).` },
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
      { type: 'image', title: 'A Target Group camera', src: 'assets/images/unity/local-multiplayer-target-group.png', alt: "The Unity 6.4 editor with a Target Group scene. The Hierarchy lists Player 1, Player 2, a Target Group and a Group Camera. The Game view shows a blue and an orange capsule at opposite sides, inside a yellow ellipse that marks the group's size, with a yellow square near the middle. The Inspector shows the Group Camera's Cinemachine Group Framing, with Framing Size 0.8 and Size Adjustment Dolly Then Zoom.", after: `Two players in a Target Group, each added with weight 1 and radius 1, and a Group Camera that tracks the group. With the camera selected, the yellow ring shows the group's size as the camera sees it, and **Framing Size** 0.8 makes it fill 0.8 of the screen. **Dolly Then Zoom** moves the camera closer or farther first, within **Dolly Range**, and only then changes the field of view, within **Fov Range**.` },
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
  },
  // =====================================================================================
  {
    id: 'character-animation-3d',
    branch: 'play',
    title: 'Animated 3D Characters',
    short: '3D characters',
    level: 2,
    minutes: 50,
    prereqs: ['animation-animator', 'character-controller', 'assets-import'],
    softPrereqs: ['rotations-quaternions'],
    tags: ['3D character', 'character animation', 'humanoid', 'rig', 'Rig tab', 'Animation Type', 'Generic', 'Legacy', 'Avatar', 'Avatar Definition', 'Configure Avatar', 'retargeting', 'Copy From Other Avatar', 'blend tree', '1D blend tree', '2D Freeform Directional', 'threshold', 'Compute Thresholds', 'locomotion', 'foot sliding', 'stride', 'Cycle Offset', 'root motion', 'Apply Root Motion', 'Bake Into Pose', 'OnAnimatorMove', 'deltaPosition', 'in place', 'Avatar Mask', 'animation layers', 'SetLayerWeight', 'IK', 'inverse kinematics', 'OnAnimatorIK', 'IK Pass', 'SetLookAtPosition', 'SetIKPosition', 'Foot IK', 'Animation Rigging', 'Two Bone IK', 'Multi-Aim', 'Starter Assets', 'Mixamo', 'DefaultMale'],
    summary: 'A 3D character is a mesh moved by a skeleton. The Rig tab makes the skeleton Humanoid or Generic, a blend tree mixes idle, walk, jog and sprint by speed, and matching each clip\'s pace to the ground speed keeps the feet from sliding. Layers with Avatar Masks, and IK, let the upper body swing or look around while the legs run.',
    why: `A 3D hero who glides across the ground in one stiff pose looks broken, however good the level around them is. Getting a character to walk and run with the right animation at the right pace is mostly setup, not drawing: choosing a rig, checking its bones, mixing clips by speed and matching each clip to the ground speed. These steps are the same whether the character comes from an asset pack, a rigging service or your own Blender file, and they decide whether animations can be shared between characters, whether the feet slide, and whether an attack can play while the legs keep running.`,
    objectives: [
      'Choose where a character comes from, and import it as Humanoid or Generic with a checked Avatar',
      'Build a 1D blend tree by speed, work out each clip\'s weight at a given speed, and find the playback speed that keeps the feet from sliding',
      'Choose between moving a character by code and by root motion, and play an attack on the upper body with a layer and an Avatar Mask',
      'Turn a character\'s head towards a target with IK, and know when the Animation Rigging package is needed instead'
    ],
    sections: [
      { type: 'text', title: 'Where 3D characters come from', md: `A 3D character is a **mesh**, the surface you see, bound to a skeleton of **bones**. Moving a bone bends the part of the mesh tied to it, so an animation only has to move the bones. Every common way to get a character, with when to pick it:

| Way | What you get | Best for |
| --- | --- | --- |
| **An asset pack** | a rigged character with animations that already work together, such as Unity's free Starter Assets on the Asset Store | prototypes and small teams: a hero who walks and runs on the first day |
| **An online auto-rigging service** | your own mesh, rigged for you, with a library of animations to add. Adobe's Mixamo, free with an Adobe account, is the best known; it rigs two-legged humanoids only | a custom human character without rigging it yourself |
| **A model rigged in Blender** | full control of the bones and animations, made in Blender or another 3D program and exported as FBX | a team with an animator, or creatures no service can rig |
| **A robot built from primitives** | cubes and capsules parented into a hierarchy and animated in Unity's Animation window | a game jam, a prototype or a mechanical character, with no 3D program at all |

Unity's own packages have a rigged human too. Timeline, which every 3D project has, includes one in its **Gameplay Sequence Demo** sample (**Window > Package Management > Package Manager**, select Timeline, open **Samples**, **Import**), and the **Cinemachine Example Scenes** sample of Cinemachine 2.10 has the same character, DefaultMale, with loops for idle, walk, jog and sprint. Those four loops are the ones in this lesson's pictures and numbers.

Whatever the source, check the licence before you ship a game with it ([the publishing lesson](#/concept/publishing)), and prefer FBX files, which carry the mesh, the skeleton and the animations together ([the import lesson](#/concept/assets-import)).` },
      { type: 'demo', title: 'How a character fits together', demo: 'dg-character-rig' },
      { type: 'text', title: 'Humanoid, Generic or Legacy', md: `Select the model in the Project window and open the **Rig** tab of its import settings. **Animation Type** decides how Unity drives the skeleton:

| Animation Type | What Unity does | Pick it for |
| --- | --- | --- |
| **Humanoid** | maps the bones to Unity's standard human skeleton in an **Avatar**, and stores animations as muscle values for that skeleton | two-legged, two-armed characters: their animations can be shared, and IK and masks by body part work |
| **Generic** | animates each bone by its name and its place in the hierarchy, with no mapping | animals, robots, vehicles, anything not human, and humans whose animations were made for that skeleton only |
| **Legacy** | plays clips with the old Animation component instead of the Animator | old projects only |
| **None** | no animation | props and scenery |

For **Humanoid**, keep **Avatar Definition** at **Create From This Model** on the character itself and press **Apply**. Unity looks for bones it can map. A Humanoid Avatar needs 15 required bones out of 55: the hips, the spine, the head, and on each side the upper arm, lower arm, hand, upper leg, lower leg and foot. Chest, neck, shoulders, toes, eyes, jaw and fingers are optional. Then press **Configure** and check the mapping: each bone is a circle on a body diagram, solid for a required bone and dotted for an optional one, and green when it is mapped. A bone mapped to the wrong place, such as a twist bone taken for an elbow, bends the arms in every animation the character plays, so check it once, now.

For **Generic**, set **Root node** to the bone that carries the character's position, usually the hips or a root bone, so that root motion works.` },
      { type: 'image', title: 'The Rig tab of a character', src: 'assets/images/unity/character-animation-3d-rig-tab.png', alt: "The Rig tab of the DefaultMale model's import settings in Unity 6.4: Animation Type set to Humanoid, Avatar Definition set to Create From This Model with a tick beside the Configure button, Skin Weights at Standard (4 Bones), Strip Bones ticked and Optimize Game Objects unticked.", after: `Unity's DefaultMale character with the settings above. The tick beside **Configure...** means Unity built a valid Avatar, with every required bone mapped; a cross there means some are missing, and **Configure...** shows which. **Revert** and **Apply** stay greyed out until you change something.` },
      { type: 'text', title: 'One walk for many bodies', md: `An animation file usually holds clips and a skeleton, and either no mesh or one you do not use. Import it as **Humanoid** too, with **Avatar Definition** set to **Copy From Other Avatar** and your character's Avatar in **Source**. Its clips are then stored for Unity's standard skeleton, and any Humanoid character with a configured Avatar can play them: a walk recorded on a tall knight plays on a short goblin, with the goblin's own proportions. This is **retargeting**, and it is the main reason to choose Humanoid.

Its limits:

- **Contacts drift.** Hands that touch each other, the hips or a weapon in one body may miss in another; IK, below, puts them back.
- **Fingers need finger bones** on both characters.
- **Generic clips are not retargeted.** They play only on a skeleton with the same bone names and hierarchy.` },
      { type: 'text', title: 'Blend trees by speed', md: `A **Blend Tree** is a state that plays several clips at once, each with a weight, and moves the weights as a parameter changes. To make one, right-click an empty space in the Animator window, choose **Create State > From New Blend Tree**, and double-click the new state. In its Inspector, pick a **Blend Type** and a parameter, then use **+ > Add Motion Field** for each clip. Every common type, with when to pick it:

| Blend Type | Parameters | Pick it for |
| --- | --- | --- |
| **1D** | one, such as Speed | idle, walk, jog and sprint by speed |
| **2D Simple Directional** | two, such as Velocity X and Velocity Z | one clip in each direction: forward, back, left and right |
| **2D Freeform Directional** | two | several clips in one direction, such as a walk and a run forward, plus strafes; it needs a clip at (0, 0), usually idle |
| **2D Freeform Cartesian** | two that are not directions | turning speed against forward speed, for example |
| **Direct** | one per clip | weights set from code, such as facial expressions |

In a 1D blend tree each clip has a **Threshold**: the value of the parameter at which it plays alone. **Compute Thresholds > Speed** sets each threshold to the speed of the clip's own root motion, which is what locomotion needs: for Unity's sample clips that gives 0 for idle, 1.51 m/s for the walk, 3.64 for the jog and 6.66 for the sprint. **Automate Thresholds** spreads them evenly instead, which almost never matches the clips.

Between two thresholds, the two neighbouring clips share the weight in a straight line; below the first threshold or above the last, that clip plays alone:

$$ w_hi = (s − t_lo) / (t_hi − t_lo),   w_lo = 1 − w_hi $$
:::where
s — the parameter, here the character's speed in metres per second
t_lo, t_hi — the thresholds just below and just above s
w_lo, w_hi — the weights of those two clips; every other clip gets 0
:::

The Inspector draws each clip's weight as a pyramid that reaches 1 at its own threshold and 0 at its neighbours'. The loop gets longer or shorter with the mix, too: its length is the weighted mix of the clips' lengths. At Speed 5, Unity reports a loop of 0.87 s, which is 0.55 times the jog's 0.70 s plus 0.45 times the sprint's 1.08 s.` },
      { type: 'image', title: 'The blend tree in the Animator window', src: 'assets/images/unity/character-animation-3d-blend-tree-graph.png', alt: "The Animator window in Unity 6.4 inside a blend tree, with the breadcrumb Base Layer > Locomotion: a Locomotion node with a Speed slider at 5 is linked to four motions, Idle_A, Walk, Jog and Sprint. The Layers tab lists Base Layer and Upper Body, which is marked M for its mask.", after: `Double-clicking the Locomotion state opens its tree, and the breadcrumb at the top leads back to the layer. The slider on the node is the Speed parameter, here at 5, the speed that the Inspector below marks with a red line. **M** beside the Upper Body layer means it has an Avatar Mask, as later in this lesson.` },
      { type: 'image', title: 'The blend tree in the Inspector', src: 'assets/images/unity/character-animation-3d-blend-tree-inspector.png', alt: "The Inspector of the Locomotion blend tree: Blend Type 1D and Parameter Speed, a graph from 0 to 6.66 with four overlapping triangles and a red line at 5, and a list of motions, Idle_A, Walk, Jog and Sprint, with thresholds 0, 1.51, 3.64 and 6.66, above the Automate Thresholds tickbox and the Compute Thresholds and Adjust Time Scale menus.", after: `The thresholds come from **Compute Thresholds > Speed**. Each triangle in the graph is one clip's weight, 1 at its own threshold and 0 at its neighbours', and the red line is the current Speed: at 5 it crosses only the jog's triangle and the sprint's. The column of 1s is each clip's playback speed inside the tree, and the last column mirrors a clip.` },
      { type: 'code', title: 'How much of each clip plays', md: `The thresholds that Compute Thresholds gives Unity's sample clips, and the weights of a 1D blend tree at six speeds.`, code: `# A 1D blend tree by Speed, with the thresholds that Compute Thresholds > Speed gives Unity's sample clips
CLIPS = [("idle", 0.0), ("walk", 1.51), ("jog", 3.64), ("sprint", 6.66)]   # name, threshold in m/s

def weights(speed):
    result = {name: 0.0 for name, threshold in CLIPS}
    if speed <= CLIPS[0][1]:                       # below the first threshold: the first clip alone
        result[CLIPS[0][0]] = 1.0
        return result
    if speed >= CLIPS[-1][1]:                      # above the last: the last clip alone
        result[CLIPS[-1][0]] = 1.0
        return result
    for (low_name, low), (high_name, high) in zip(CLIPS, CLIPS[1:]):
        if low <= speed <= high:                   # the two neighbours share the weight in a straight line
            share = (speed - low) / (high - low)
            result[low_name] = 1 - share
            result[high_name] = share
            return result

for speed in (0.0, 0.75, 1.51, 2.5, 5.0, 8.0):
    shown = ", ".join(f"{name} {w:.2f}" for name, w in weights(speed).items() if w > 0)
    print(f"Speed {speed:.2f}: {shown}")`, after: `Only the two clips around the speed ever play. At 5 m/s the jog keeps 0.55 of the weight, because 5 is a little closer to its threshold than to the sprint's. At exactly 1.51 the walk plays alone. Past the last threshold, at 8 m/s, the sprint plays alone at its own pace, 6.66 m/s, which is slower than the character: that is where the feet start to slide.`, predict: { type: 'mcq', q: 'At Speed 5, between the jog\'s threshold of 3.64 and the sprint\'s of 6.66, which clips play, and with what weights?', options: ['Jog 0.55 and sprint 0.45', 'Jog 0.45 and sprint 0.55', 'All four clips, a little of each', 'The sprint alone, because 5 is past halfway'], answer: 0, explain: 'The sprint\'s share is (5 − 3.64) / (6.66 − 3.64) = 0.45, and the jog keeps the rest, 0.55. Idle and walk get nothing.', expect: ['Speed 5.00: jog 0.55, sprint 0.45'] } },
      { type: 'demo', title: 'Mix the clips by speed', demo: 'blend-tree' },
      { type: 'text', title: 'Feet that do not slide', md: `A walk or run clip moves the character at its own speed: the distance its root covers in one loop, divided by the loop's length. Unity's sample walk covers 1.51 m in each 1.00 s loop, so it moves at 1.51 m/s. When code moves the character at any other speed, the feet slip over the ground by the difference every second, and players see it as skating on ice. Every common fix, with when to pick it:

- **Play the clip faster or slower** to match. A state's **Speed** can be multiplied by a float parameter (tick **Parameter** beside **Multiplier** and pick it), and \`Animator.speed\` changes the whole Animator. It suits small changes: far from 1, a walk looks like a run in slow motion.
- **Blend by speed**, with each threshold at its clip's own speed, and the character's real speed as the parameter. The usual choice for player characters.
- **Root motion**: let the animation move the character, so the feet cannot slide. Best where exact steps matter more than instant control; see below.

$$ playback = v / c,   c = d / T $$
:::where
v — the speed the character really moves at, in metres per second
c — the clip's own speed
d — how far the clip's root moves in one loop, in metres
T — the length of the loop, in seconds
playback — the speed to play the clip at; 1 is its normal speed
:::

Blending works only when the clips line up. Unity's manual asks for clips of similar timing, with the feet touching the floor at the same points of each loop, for example the left foot at 0.0 and the right at 0.5. The sample clips show what happens otherwise. Measured in Unity 6.4 with the blend tree above:

| Speed asked for | Moved at | Why |
| --- | --- | --- |
| 1.51 | 1.55 m/s | the walk alone, 2% faster: DefaultMale is 1.02 times the size of Unity's reference body, and Humanoid motion scales with it |
| 2.5 | 2.24 m/s | walk and jog: their right feet land within 7% of a loop of each other |
| 4.2 | 3.62 m/s | jog and sprint: slower than the jog alone |
| 5.0 | 4.36 m/s | the sprint's loop holds two strides and the jog's one, so their feet never line up |

To line clips up, trim a loop to whole strides with **Start** and **End** in the Animation tab of its import settings, and shift where it starts with **Cycle Offset**. Then watch the feet in the Scene view while the character moves at a few speeds.` },
      { type: 'code', title: 'Speed, stride and playback', md: `Each sample clip's distance per loop, and the playback speed that stops the feet sliding when the character moves faster or slower than the clip.`, code: `# Unity's sample clips: each one's own speed in m/s and the length of its loop in seconds
CLIPS = {"walk": (1.51, 1.00), "jog": (3.64, 0.70), "sprint": (6.66, 1.08)}

for name, (speed, loop) in CLIPS.items():
    print(f"{name}: {speed * loop:.2f} m in each {loop:.2f} s loop")

for ground, name in [(1.2, "walk"), (4.5, "jog"), (8.0, "sprint")]:
    own = CLIPS[name][0]
    slide = abs(ground - own)                      # metres the feet slip over the ground every second
    print(f"moving at {ground} m/s with {name}: feet slide {slide:.2f} m/s at 1x, none at {ground / own:.2f}x")`, after: `The sprint covers 7.19 m per loop because its loop holds two strides; the jog covers 2.55 m with one. Playing the walk at 0.79 or the jog at 1.24 still looks natural. Past the sprint's own speed, the MotionSpeed multiplier in the script below plays the whole blend tree faster, 1.20 times at 8 m/s.`, predict: { type: 'mcq', q: 'The jog clip moves at 3.64 m/s on its own. The character moves at 4.5 m/s. At what playback speed do the feet stop sliding?', options: ['1.24', '0.81', '0.86', '1, because the blend tree fixes it'], answer: 0, explain: 'Playback is the ground speed over the clip\'s own speed: 4.5 / 3.64 = 1.24. At 1 the feet would slip 0.86 m every second.', expect: ['moving at 4.5 m/s with jog: feet slide 0.86 m/s at 1x, none at 1.24x'] } },
      { type: 'chart', title: 'How far the feet slide', md: `The speed at which the feet slip over the ground, for each speed the character moves at, with three ways of picking the animation: only the jog; whichever clip's own speed is nearest, each at its normal speed; and the blend tree above, measured in Unity 6.4.`, chart: { kind: 'line', x: [0.0, 0.25, 0.5, 0.75, 1.0, 1.25, 1.5, 1.75, 2.0, 2.25, 2.5, 2.75, 3.0, 3.25, 3.5, 3.75, 4.0, 4.25, 4.5, 4.75, 5.0, 5.25, 5.5, 5.75, 6.0, 6.25, 6.5, 6.75, 7.0, 7.25, 7.5, 7.75, 8.0], series: [{ name: 'only the jog', y: [3.64, 3.39, 3.14, 2.89, 2.64, 2.39, 2.14, 1.89, 1.64, 1.39, 1.14, 0.89, 0.64, 0.39, 0.14, 0.11, 0.36, 0.61, 0.86, 1.11, 1.36, 1.61, 1.86, 2.11, 2.36, 2.61, 2.86, 3.11, 3.36, 3.61, 3.86, 4.11, 4.36] }, { name: 'the nearest clip', y: [0.0, 0.25, 0.5, 0.75, 0.51, 0.26, 0.01, 0.24, 0.49, 0.74, 0.99, 0.89, 0.64, 0.39, 0.14, 0.11, 0.36, 0.61, 0.86, 1.11, 1.36, 1.41, 1.16, 0.91, 0.66, 0.41, 0.16, 0.09, 0.34, 0.59, 0.84, 1.09, 1.34] }, { name: 'the blend tree, measured', x: [0.75, 1.51, 2.5, 3.64, 4.2, 5.0, 5.8, 6.66, 8.0], y: [0.31, 0.03, 0.26, 0.08, 0.58, 0.64, 0.27, 0.14, 1.2], scatter: true }], xLabel: 'Speed the character moves at (m/s)', yLabel: 'Feet slide (m/s)', yMin: 0, yMax: 4.5 }, after: `One clip matches only one speed: the jog alone slides 3.64 m every second while the character stands still. Switching to the nearest clip touches zero at each clip's speed but still slides up to 1.4 m/s halfway between the jog and the sprint. The blend tree does better, but only where its clips line up: between walk and jog it slides about 0.3 m/s, between jog and sprint, whose feet never line up, about 0.6, and past the last threshold the slide grows until MotionSpeed plays the sprint faster. Numbers from tools/charts/foot_slide.py.` },
      { type: 'text', title: 'Moved by code, or by the animation', md: `Every character controller decides who moves the character. Every common way, with when to pick it:

| Way | How | Pick it for |
| --- | --- | --- |
| **In place, moved by code** | a CharacterController or a Rigidbody moved by your script, as in [the character controller lesson](#/concept/character-controller), with Speed set from its real velocity | player characters that must answer the stick at once: most action games |
| **Root motion** | the clip's own movement moves the character: tick **Apply Root Motion** on the Animator | exact steps and stops: a vault over a wall, a dodge roll of a set length, a walk to a mark in a cutscene, crowds of NPCs |
| **Root motion through a script** | the movement handed to a script that adds gravity and stops at walls | root-motion characters that must still collide |

In the Animation tab of each clip, **Root Transform Rotation**, **Root Transform Position (Y)** and **Root Transform Position (XZ)** each have a **Bake Into Pose** box. A baked part stays in the pose and does not move the GameObject. Locomotion clips usually bake the rotation and the height and leave XZ, the forward motion, unbaked.

When a script on the same GameObject has a method called \`OnAnimatorMove\`, the Animator hands the root motion to that method and moves nothing itself, and the Apply Root Motion box reads **Handled by Script**. Inside it, \`animator.deltaPosition\` and \`animator.deltaRotation\` hold this frame's movement. A test in Unity 6.4 found the motion reaches the script even with the box unticked: 1.55 m for one second of the sample walk. Pass it to a CharacterController's \`Move\`, which collides; with a Rigidbody, use \`MovePosition\` and set the Animator's **Update Mode** to **Animate Physics**, so that the motion arrives in the physics steps.` },
      { type: 'code', title: 'Speed from the real velocity', lang: 'csharp', run: false, md: `In place, moved by code: a CharacterController moves the character, and this script tells the blend tree how fast it really moved. Add two float parameters, Speed and MotionSpeed (default 1), use Speed in the Locomotion blend tree, and in the Locomotion state tick **Parameter** beside **Multiplier** and pick MotionSpeed.`, code: `// CharacterAnimation.cs: on the character, next to its Animator and CharacterController
using UnityEngine;

[RequireComponent(typeof(Animator), typeof(CharacterController))]
public class CharacterAnimation : MonoBehaviour
{
    static readonly int SpeedId = Animator.StringToHash("Speed");
    static readonly int MotionSpeedId = Animator.StringToHash("MotionSpeed");

    [SerializeField] float dampTime = 0.1f;      // seconds to ease towards a new speed
    [SerializeField] float topClipSpeed = 6.66f; // the sprint clip's own speed, the last threshold

    Animator animator;
    CharacterController controller;

    void Awake()
    {
        animator = GetComponent<Animator>();
        controller = GetComponent<CharacterController>();
    }

    void Update()
    {
        Vector3 velocity = controller.velocity;                         // from the last Move
        float speed = new Vector3(velocity.x, 0f, velocity.z).magnitude; // ground speed, without falling
        animator.SetFloat(SpeedId, speed, dampTime, Time.deltaTime);
        // Past the last threshold the sprint plays alone at its own pace: speed it up to match.
        animator.SetFloat(MotionSpeedId, Mathf.Max(1f, speed / topClipSpeed));
    }
}`, after: `\`controller.velocity\` is how far the last \`Move\` really took the character, so a hero pushing against a wall reads 0 and stands still, instead of running on the spot as a speed taken from the stick would. The damp time eases Speed over about a tenth of a second, so the blend does not jump.` },
      { type: 'image', title: 'A state whose speed follows a parameter', src: 'assets/images/unity/character-animation-3d-state-multiplier.png', alt: "The Inspector of the Locomotion state in Unity 6.4: Motion set to the Locomotion blend tree, Speed 1, and under it Multiplier set to the MotionSpeed parameter with Parameter ticked, followed by Motion Time, Cycle Offset, Mirror, Foot IK and Write Defaults.", after: `The Locomotion state set up for the script above. With **Parameter** ticked beside **Multiplier**, the state plays at its Speed, 1, times the MotionSpeed parameter, which the script keeps at 1 up to the sprint's own speed and raises past it.` },
      { type: 'code', title: 'Root motion through a CharacterController', lang: 'csharp', run: false, md: `Root motion handed to a script: the animation decides how far the character goes, and the CharacterController keeps it out of walls and adds gravity, which the clips do not have.`, code: `// RootMotionMover.cs: the animation moves the character, and the CharacterController keeps it out of walls
using UnityEngine;

[RequireComponent(typeof(Animator), typeof(CharacterController))]
public class RootMotionMover : MonoBehaviour
{
    Animator animator;
    CharacterController controller;
    float fallSpeed;

    void Awake()
    {
        animator = GetComponent<Animator>();
        controller = GetComponent<CharacterController>();
    }

    // With this method in a script, the Animator's Apply Root Motion reads "Handled by Script".
    void OnAnimatorMove()
    {
        Vector3 step = animator.deltaPosition;                          // how far the animation moved the root this frame
        fallSpeed = controller.isGrounded ? -1f : fallSpeed + Physics.gravity.y * Time.deltaTime;
        step.y = fallSpeed * Time.deltaTime;                            // gravity comes from code
        controller.Move(step);
        transform.rotation *= animator.deltaRotation;                   // turns that the animation makes
    }
}` },
      { type: 'text', title: 'Layers and Avatar Masks', md: `To swing a sword while the legs keep running, play the swing on a second **layer** that covers only the upper body:

1. Create an **Avatar Mask**: right-click in the Project window and choose **Create > Animation > Avatar Mask**. Under **Humanoid**, click the legs, the two IK dots beside the feet and the circle under the feet, the root, to turn them red, and leave the body, the head, the arms and the IK dots beside the hands green. For a Generic rig, open **Transform** instead, pick the Avatar, import its skeleton and tick the bones to keep.
2. In the Animator window's **Layers** tab, press **+** and name the new layer Upper Body. In its settings (the gear), set **Mask** to the new mask and **Blending** to **Override**: wherever the mask is green, this layer's pose replaces the pose of the layers above it. Leave **Weight** at 0 and fade it in from code.
3. In the Upper Body layer, make an empty default state and an Attack state, with a transition on an Attack trigger, and one back at the end of the swing.

Every common way to use a layer, with when to pick it:

- **Override with a mask**: attacks, waves and carrying while the legs do something else.
- **Additive**: adds the layer's movement on top instead of replacing it, for a breathing loop, a flinch when hit or a lean into turns.
- **Sync**: copies another layer's states with other clips in them, for a wounded version of every locomotion state.

A mask can also go on a clip itself: the **Mask** section of the clip's Animation tab removes parts of the body from that clip when it is imported.` },
      { type: 'image', title: 'An Avatar Mask for the upper body', src: 'assets/images/unity/character-animation-3d-avatar-mask.png', alt: "The Inspector of an Avatar Mask named Upper Body in Unity 6.4: under Humanoid, a body diagram with the head, the body and the arms outlined in green, the legs and the root circle under the feet in red, green IK dots beside the hands and red IK dots beside the feet, and a closed Transform foldout below.", after: `The mask from step 1. Green parts take the layer's pose and red parts keep the pose of the layers above, so the legs go on running. The four dots marked IK decide whether the layer also blends the hand and foot IK goals that Humanoid clips carry.` },
      { type: 'code', title: 'An attack on the upper body', lang: 'csharp', run: false, md: `The Upper Body layer fades in for the swing and out after it. An Animation Event at the end of the swing clip, as in [the melee lesson](#/concept/melee-combat), calls AttackEnded.`, code: `// UpperBodyAttack.cs: a swing on the Upper Body layer while the legs keep running
using UnityEngine;

[RequireComponent(typeof(Animator))]
public class UpperBodyAttack : MonoBehaviour
{
    static readonly int AttackId = Animator.StringToHash("Attack");

    [SerializeField] float fadeSpeed = 8f;    // layer weight per second: in or out in about 0.12 s
    Animator animator;
    int upperBody;
    float target;

    void Awake()
    {
        animator = GetComponent<Animator>();
        upperBody = animator.GetLayerIndex("Upper Body");                // -1 if there is no such layer
    }

    public void Attack()                       // call it from the input code
    {
        animator.SetTrigger(AttackId);
        target = 1f;
    }

    public void AttackEnded() => target = 0f;  // an Animation Event at the end of the swing calls it

    void Update()
    {
        float weight = Mathf.MoveTowards(animator.GetLayerWeight(upperBody), target, fadeSpeed * Time.deltaTime);
        animator.SetLayerWeight(upperBody, weight);
    }
}` },
      { type: 'text', title: 'Looking and reaching: IK', md: `**Inverse kinematics (IK)** works backwards from a goal: you give the point a hand, a foot or the eyes should reach, and Unity bends the joints in between. Every common use, with the calls behind it:

- **Look at a target**, such as the nearest enemy or a character who speaks: \`SetLookAtWeight\` and \`SetLookAtPosition\`.
- **Put a hand on something**, a door handle, a ledge or the grip of a two-handed weapon: \`SetIKPositionWeight\` and \`SetIKPosition\` with \`AvatarIKGoal.LeftHand\` or \`AvatarIKGoal.RightHand\`, and \`SetIKRotationWeight\` and \`SetIKRotation\` for its angle.
- **Plant the feet on slopes and stairs**: cast a ray down from each foot, then \`SetIKPosition\` for \`AvatarIKGoal.LeftFoot\` and \`AvatarIKGoal.RightFoot\` at the hits. A state's **Foot IK** box is something else: it keeps the feet where the clip put them on its own body, and does not look at the ground.

Unity's own IK works on Humanoid characters only. Tick **IK Pass** in a layer's settings, and after posing that layer Unity calls \`OnAnimatorIK(int layerIndex)\` on the character's scripts; set the goals there, every frame. Each weight goes from 0, the animation's pose, to 1, the goal, so fade weights in and out instead of switching them.

For any rig, Generic too, the **Animation Rigging** package (1.4.1 for Unity 6.4, in the Package Manager) builds IK from components: a **Rig Builder** on the Animator's GameObject, a **Rig** below it, and constraints such as **Two Bone IK** for an arm or a leg, **Multi-Aim** for a head or a turret, and **Damped Transform** for a tail that trails behind.` },
      { type: 'code', title: 'A head that looks at the nearest enemy', lang: 'csharp', run: false, md: `Built-in IK on a Humanoid: tick **IK Pass** on the base layer. The look weight fades in when an enemy comes in range and out when none is left.`, code: `// LookAtNearest.cs: the head turns towards the nearest enemy. Tick IK Pass on the base layer.
using UnityEngine;

[RequireComponent(typeof(Animator))]
public class LookAtNearest : MonoBehaviour
{
    [SerializeField] float range = 8f;          // metres
    [SerializeField] LayerMask enemyLayers;
    [SerializeField] float blendSpeed = 3f;     // how fast the look weight changes, per second

    Animator animator;
    readonly Collider[] hits = new Collider[16];
    Vector3 lookPoint;
    float weight;

    void Awake() => animator = GetComponent<Animator>();

    void Update()
    {
        Transform nearest = null;
        float best = float.MaxValue;
        int count = Physics.OverlapSphereNonAlloc(transform.position, range, hits, enemyLayers);
        for (int i = 0; i < count; i++)
        {
            float distance = (hits[i].transform.position - transform.position).sqrMagnitude;
            if (distance < best) { best = distance; nearest = hits[i].transform; }
        }
        if (nearest != null) lookPoint = nearest.position + Vector3.up * 1.5f;   // about head height
        weight = Mathf.MoveTowards(weight, nearest != null ? 1f : 0f, blendSpeed * Time.deltaTime);
    }

    void OnAnimatorIK(int layerIndex)            // called for each layer with IK Pass ticked
    {
        animator.SetLookAtWeight(weight, 0.2f, 1f, 1f, 0.5f);           // overall, body, head, eyes, clamp
        animator.SetLookAtPosition(lookPoint);
    }
}`, after: `The four numbers after the weight share the turn: the body turns a little (0.2), the head and the eyes fully, and the clamp of 0.5 stops the head before it turns further than looks natural. The weight keeps the last look point while it fades out, so the head turns back smoothly instead of snapping to the front.` },
      { type: 'text', title: 'Unrealistic on purpose', md: `Character animation bends reality so that control feels direct:

- **Turns faster than a body could.** A real runner needs a few steps to turn around. Most games turn the character towards the stick in about a tenth of a second, with \`Quaternion.RotateTowards\` at 720 degrees per second or more ([the quaternions lesson](#/concept/rotations-quaternions)), and let the blend tree hide it. Turn-in-place clips and root-motion turns look better but answer later.
- **Attacks cut short.** A transition from an attack's recovery into a dodge or a jump, with **Has Exit Time** off, lets the player act before the swing has visibly finished. The eye forgives a snap more readily than the hand forgives a wait ([the melee lesson](#/concept/melee-combat)).
- **A run that slows in narrow places.** Many 3D games lower the top speed on narrow beams, near ledges or in tight corridors, and the blend tree follows the lower speed, so the feet still match. The player keeps control and does not run off the edge.
- **Feet on the ground, capsule in the air.** Foot IK puts the feet on every step of a staircase while the character's capsule glides up a smooth slope; nobody sees the capsule.` },
      { type: 'check', question: { type: 'tf', q: 'A walk clip made for one Humanoid character can play on another Humanoid character with different proportions.', answer: true, explain: 'Both have configured Humanoid Avatars, so the clip, stored for Unity\'s standard skeleton, is retargeted to the second body. A Generic clip could not do this.' } }
    ],
    when: `- Import two-legged characters as Humanoid to share animations, mask them by body part and use IK; use Generic for animals, robots and machines.
- Use a 1D blend tree by speed for walking and running, a 2D Freeform Directional tree for strafing, and states with transitions for jumps and attacks.
- Move player characters with code and keep the feet matched with thresholds at the clips' own speeds; use root motion for exact steps, vaults, rolls and cutscenes.
- Use a layer with an Avatar Mask to play attacks and gestures on the upper body while the legs keep moving, and IK for looking, reaching and uneven ground.`,
    pitfalls: `- Animation files imported as Generic for a Humanoid character: the clips do not retarget and do nothing on it.
- Thresholds from Automate Thresholds, spread evenly: they almost never match the clips' speeds, so the feet slide.
- Blending clips whose feet land at different points of their loops: the mix shuffles, and can move slower than either clip.
- Speed taken from the stick instead of the real velocity: against a wall, the legs keep running on the spot.
- Apply Root Motion on a character that code also moves: it moves twice, or drifts away from where the code put it.
- IK goals set in Update, or a layer without IK Pass: OnAnimatorIK never runs and nothing happens.`,
    takeaways: [
      'The Rig tab makes a character Humanoid, with an Avatar that maps at least 15 bones to Unity\'s human skeleton, or Generic, for any other skeleton.',
      'Humanoid clips are retargeted: any Humanoid with a configured Avatar can play them.',
      'In a 1D blend tree, only the two clips around the parameter play: w_hi = (s − t_lo) / (t_hi − t_lo).',
      'A clip moves at its own speed, distance per loop over loop length; play it at v / c, or set thresholds at the clips\' speeds, and line up the clips\' foot contacts before blending them.',
      'Layers with Avatar Masks play attacks on the upper body; OnAnimatorIK with IK Pass bends heads, hands and feet towards goals.'
    ],
    quiz: [
      { type: 'mcq', q: 'A pack\'s animations were made for its own human character. Which Animation Type lets the same walk play on your differently proportioned hero?', options: ['Humanoid, on both the animation files and the hero', 'Generic, on both', 'Legacy, on the animation files', 'None: animations cannot be shared between characters'], answer: 0, explain: 'Humanoid stores clips for Unity\'s standard skeleton, and every Humanoid with a configured Avatar can play them. Generic clips move bones by name and place in the hierarchy, so they fit only their own skeleton.' },
      { type: 'fill', q: 'A 1D blend tree has a walk at threshold 1.5 and a run at 4.5. What is the run clip\'s weight at Speed 2.5? Give two decimals.', answer: ['0.33', '0.333', '1/3'], display: '0.33', explain: 'The run\'s share is (2.5 − 1.5) / (4.5 − 1.5) = 1 / 3, and the walk keeps the other 0.67.' },
      { type: 'mcq', q: 'A walk clip covers 1.6 m in its 1.0 s loop. Code moves the hero at 2.0 m/s. At what playback speed do the feet stop sliding?', options: ['1.25', '0.8', '1.6', '2.0'], answer: 0, explain: 'The clip\'s own speed is 1.6 / 1.0 = 1.6 m/s, and 2.0 / 1.6 = 1.25. Playing it at 0.8 would make the slide worse.' },
      { type: 'tf', q: 'Unity calls OnAnimatorIK for a layer only when IK Pass is ticked in that layer\'s settings.', answer: true, explain: 'IK Pass sends the callback, once for each layer that has it, after Unity has posed that layer. Built-in IK also needs a Humanoid character.' },
      { type: 'mcq', q: 'The hero must swing a sword while the legs keep running. What does the Animator need?', options: ['A second layer with an Avatar Mask that turns the legs off, blending Override', 'A second layer with Additive blending and no mask', 'A blend tree with the swing and the run as two motions', 'Apply Root Motion on the swing clip'], answer: 0, explain: 'The mask limits the layer to the upper body, and Override replaces the base layer\'s pose there, so the legs keep the run. A blend tree would mix the whole bodies of the two clips.' },
      { type: 'order', q: 'Put the steps of setting up a character from an asset pack in order.', items: ['Set the model\'s Animation Type to Humanoid and press Apply', 'Press Configure and check the bone mapping', 'Import each animation file as Humanoid with Copy From Other Avatar', 'Build a blend tree by Speed in an Animator Controller', 'Set Speed from the character\'s real velocity in a script'], explain: 'The Avatar comes first, because the animation files copy it; the blend tree needs the clips; and the script only sets parameters that the controller already has.' }
    ],
    problems: [
      {
        id: 'blend-weights',
        title: 'Blend Weights',
        difficulty: 'easy',
        prompt: `Write \`blend_weights(thresholds, speed)\` for a 1D blend tree, the way Unity mixes its clips. \`thresholds\` is a list of numbers in increasing order, one for each clip. Return a list with one weight for each clip, in the same order:

1. If \`speed\` is at or below the first threshold, the first clip gets 1 and every other clip 0.
2. If it is at or above the last threshold, the last clip gets 1.
3. Otherwise find the two neighbouring thresholds with \`low <= speed <= high\`. The upper clip gets \`(speed - low) / (high - low)\`, the lower one gets 1 minus that, and every other clip 0.

Example: \`blend_weights([0, 1.5, 3.5, 6.5], 2.5)\` returns \`[0, 0.5, 0.5, 0]\`, because 2.5 is halfway between 1.5 and 3.5.`,
        starter: `def blend_weights(thresholds, speed):
    # picks the nearest clip only: the character switches clips instead of blending them
    nearest = min(range(len(thresholds)), key=lambda i: abs(thresholds[i] - speed))
    return [1.0 if i == nearest else 0.0 for i in range(len(thresholds))]`,
        solution: `def blend_weights(thresholds, speed):
    weights = [0.0] * len(thresholds)
    if speed <= thresholds[0]:
        weights[0] = 1.0
        return weights
    if speed >= thresholds[-1]:
        weights[-1] = 1.0
        return weights
    for i in range(len(thresholds) - 1):
        low, high = thresholds[i], thresholds[i + 1]
        if low <= speed <= high:
            share = (speed - low) / (high - low)
            weights[i] = 1 - share
            weights[i + 1] = share
            return weights`,
        hints: ['Handle the two ends first: at or below the first threshold, or at or above the last, one clip plays alone.', 'Otherwise walk along the pairs of neighbouring thresholds until speed lies between them.', 'The upper clip gets (speed - low) / (high - low), the lower one 1 minus that, and every other clip 0.'],
        explain: `This is the rule of Unity's 1D blend tree, the pyramids its Inspector draws: only the two clips around the parameter play, and their weights always add up to 1. The starter switches to the nearest clip instead, as a state machine with transitions by speed does: around 2.5 it jumps between the walk and the jog rather than mixing them, and the feet slide up to a metre every second.`,
        tests: [
          { call: 'blend_weights([0, 1.5, 3.5, 6.5], 2.5)', expect: '[0, 0.5, 0.5, 0]' },
          { call: 'blend_weights([0, 1.5, 3.5, 6.5], 0)', expect: '[1, 0, 0, 0]' },
          { call: 'blend_weights([0, 1.5, 3.5, 6.5], 8)', expect: '[0, 0, 0, 1]' },
          { name: 'exactly at a threshold', call: 'blend_weights([0, 1.5, 3.5, 6.5], 1.5)', expect: '[0, 1, 0, 0]', hidden: true },
          { name: 'two clips', call: 'blend_weights([1, 3], 2.5)', expect: '[0.25, 0.75]', hidden: true },
          { name: 'below the first threshold', call: 'blend_weights([-2, 0, 2], -3)', expect: '[1, 0, 0]', hidden: true },
          { name: 'the sample clips', call: 'blend_weights([0, 1.51, 3.64, 6.66], 5.0)', hidden: true }
        ]
      }
    ],
    refs: [
      { title: 'Rig tab of the model import settings (Unity 6.4 manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/FBXImporter-Rig.html' },
      { title: 'Configuring the Avatar (Unity 6.4 manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/ConfiguringtheAvatar.html' },
      { title: 'Retargeting of humanoid animations (Unity 6.4 manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/Retargeting.html' },
      { title: 'Blend Trees (Unity 6.4 manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/class-BlendTree.html' },
      { title: '1D blending (Unity 6.4 manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/BlendTree-1DBlending.html' },
      { title: 'Root motion (Unity 6.4 manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/RootMotion.html' },
      { title: 'Avatar Mask (Unity 6.4 manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/class-AvatarMask.html' },
      { title: 'Animation layers (Unity 6.4 manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/AnimationLayers.html' },
      { title: 'Inverse kinematics (Unity 6.4 manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/InverseKinematics.html' },
      { title: 'Animation Rigging 1.4 manual', url: 'https://docs.unity3d.com/Packages/com.unity.animation.rigging@1.4/manual/index.html' }
    ]
  },
  {
    id: 'online-multiplayer',
    branch: 'play',
    title: 'Online Multiplayer: How It Works',
    short: 'Online multiplayer',
    level: 3,
    minutes: 60,
    prereqs: ['local-multiplayer', 'cs-events', 'game-state-saving'],
    softPrereqs: ['profiling-performance'],
    tags: ['online multiplayer', 'netcode', 'latency', 'ping', 'round trip', 'jitter', 'packet loss', 'bandwidth', 'UDP', 'authority', 'server authority', 'owner authority', 'host', 'listen server', 'dedicated server', 'relay', 'Unity Relay', 'peer to peer', 'distributed authority', 'snapshot', 'tick', 'tick rate', 'interpolation', 'interpolation buffer', 'extrapolation', 'client-side prediction', 'reconciliation', 'lag compensation', 'server-side rewind', 'deterministic lockstep', 'rollback', 'RPC', 'Netcode for GameObjects', 'NetworkManager', 'Unity Transport', 'NetworkObject', 'NetworkBehaviour', 'NetworkVariable', 'NetworkTransform', 'Authority Mode', 'Multiplayer Play Mode', 'Play Mode Scenarios', 'Network Simulator', 'Multiplayer Center', 'Netcode for Entities', 'Mirror', 'Fish-Networking', 'Photon Fusion'],
    summary: 'Online, every message takes time to arrive, some never do, and some players cheat. One computer has the authority and decides what is true; it sends snapshots a few dozen times a second, and the clients hide the delay: other players are drawn a little in the past, and your own player moves at once and is corrected when the server disagrees. Netcode for GameObjects provides the pieces, and Multiplayer Play Mode tests them on one computer.',
    why: `Playing with friends over the internet is what many players want most, and it changes how a game has to be built. A message between two computers takes tens or hundreds of milliseconds, the internet loses some messages, and every player runs their own copy of the game, so the copies drift apart unless one of them decides what is true. Knowing where the delay comes from, who decides, what to send and how to hide the delay lets you choose an approach before writing the first networked script, instead of rebuilding the game once it is half finished.`,
    objectives: [
      'Explain latency, jitter, packet loss and bandwidth, and work out how far behind a remote player is drawn',
      'Choose who has the authority, where the server runs (a host, a dedicated server, a relay or distributed authority) and what to send: state, events or inputs',
      'Hide the delay with snapshot interpolation for other players, prediction and reconciliation for your own, and lag compensation for hits',
      'Build a small online game with Netcode for GameObjects (NetworkManager, NetworkObject, NetworkVariable, RPCs and NetworkTransform) and test it with Multiplayer Play Mode'
    ],
    sections: [
      { type: 'text', title: 'What changes online', md: `In local multiplayer every press reaches the one copy of the game in the same frame ([the local multiplayer lesson](#/concept/local-multiplayer)). Online, every player runs a copy of the game on their own computer, and the copies talk over the internet. That brings four problems, and a fifth that comes from people:

| Problem | What happens | What it does to a game |
| --- | --- | --- |
| **Latency** | every message takes time to arrive: the distance, plus each router on the way. The time there and back is the **round trip**, often called the **ping** | a press reaches the server late, and the answer comes back later still |
| **Jitter** | the delay changes from one message to the next | snapshots sent at even intervals arrive unevenly, so movement drawn as it arrives stutters |
| **Packet loss** | some messages never arrive | a game that waits for every message stalls; one that does not wait has to cope with the gaps |
| **Bandwidth** | a connection carries only so many bytes each second, and many home connections upload far less than they download | a host that tries to send too much falls behind, and every player's delay grows |
| **Cheating** | anyone can change the copy of the game on their own computer | a game that believes whatever a client says can be cheated |

Latency has a floor that no code removes. Light in an optical fibre covers about 200 km in a millisecond. London and New York are about 5,600 km apart, so a message between them needs at least 28 ms each way, 56 ms there and back, before any router adds its own delay. Games therefore avoid waiting for the network wherever they can, and most of this lesson is about how.

Games send their messages over **UDP**, which delivers each packet on its own or not at all, rather than TCP, which holds back everything behind a lost packet until it has been sent again. Unity Transport, which Netcode for GameObjects uses, sends over UDP, or over WebSockets, which a web build needs, and offers reliable delivery for the messages that must arrive, such as RPCs.` },
      { type: 'text', title: 'Who decides: authority', md: `Every player's copy of the game holds its own copy of every object, and when two copies disagree about where a crate is, one of them must win. The copy whose word wins for an object has the **authority** over it. Every common choice, with when to pick it:

| Authority | Who decides | Pick it for |
| --- | --- | --- |
| **The server** | one program decides everything. Clients send what their players pressed and show what the server sends back | anything players compete over or might cheat at: movement in competitive games, health, hits, scores, items and enemies |
| **The owner** | each client decides for the objects it owns, usually its own player, and the server passes the result on | movement in co-op games among friends: it answers at once, and a cheater only spoils their own fun |
| **Distributed** | the clients share the objects out among themselves, with a light Unity service passing messages on and no server running the game | small casual games that should cost little to run; Unity's documentation notes that it does not suit fast competitive games and is easier to cheat in |

Most games mix them: the server keeps enemies, hits and scores, and each player may own their own movement. In Netcode for GameObjects a NetworkTransform's **Authority Mode** is **Server** unless you set it to **Owner**. Its documentation suggests Owner for player characters that must answer the player at once, and Server for enemies, pickups, doors and lifts.` },
      { type: 'demo', title: 'Inputs up, snapshots down', demo: 'dg-net-authority' },
      { type: 'text', title: 'Where the server runs', md: `Authority says who decides; the topology says which computer runs the server and how the others reach it. Every common way, with when to pick it:

| Way | How it works | Pick it for |
| --- | --- | --- |
| **A host** | one player's game is also the server, sometimes called a listen server | games among friends. It costs nothing to run, but the host's own player has no delay, the game ends when the host leaves, and everything depends on the host's upload |
| **A dedicated server** | a build with no player in it runs the server, on a machine that you rent or own | competitive games and games with many players: fair to everyone and hardest to cheat, but it costs money for every hour it runs |
| **A relay** | the host and the clients all connect out to a relay server on the internet, which passes their messages on | a host behind a home router, which blocks connections that start outside. Unity Relay, part of Unity's Multiplayer Services, works with Netcode for GameObjects |
| **Distributed authority** | the clients connect to a Unity service that passes messages between them, and share out the authority | small casual games, as above |
| **Peer to peer** | every player sends to every other player directly | two to four players who exchange only their inputs, as in fighting games. Netcode for GameObjects does not do it |

The Multiplayer Center window (**Window > Multiplayer > Multiplayer Center**) asks how many players a session holds, how fast the game is, how much cheating matters and how much you can spend, then recommends a hosting model and the packages to install.` },
      { type: 'image', title: 'The Multiplayer Center', src: 'assets/images/unity/online-multiplayer-multiplayer-center.png', alt: "The Multiplayer Center window in Unity 6.4 on its Recommendation tab. On the left, Game Specifications: the genre Arcade, Platformer, Sandbox, a slow pace, cheating not so important, best operating costs favoured, Client / Server, and 4 players per session. On the right, Netcode for GameObjects and Distributed Authority marked Recommended with their packages, more recommended packages below, and an Install Packages button.", after: `The answers for four friends in a slow game where cheating does not matter, with **Favor best operating costs** from the Arcade preset. The window recommends Netcode for GameObjects with distributed authority, which it calls cost-effective for four players in a slow game. Each recommendation is a list, so **Client Hosted**, a host, or **Dedicated Server** can be picked instead, and the packages under it change with the choice. **Install Packages** installs the ticked packages, and the **Quickstart** tab then shows the first steps.` },
      { type: 'text', title: 'What to send: state, events or inputs', md: `| What | How | Pick it for |
| --- | --- | --- |
| **State** | the authority sends what things are like: positions, health, open or shut. Values that change all the time go out as **snapshots** many times a second, others only when they change | most games. In Netcode for GameObjects, NetworkTransform sends positions and NetworkVariable sends any other value |
| **Events** | a call that runs on another computer: a **remote procedure call**, or **RPC** | things that happen once: a player asks to fire or to open a door, a sound or an effect plays everywhere |
| **Inputs only** | every computer runs the whole game, and only the players' inputs travel | strategy games with hundreds of units, whose state would be too much to send (deterministic lockstep), and fighting games (rollback). Every computer must compute exactly the same result from the same inputs, which floating-point maths and physics engines do not promise across different machines, so these games are built for it from the start |

State is the safe default. Anything a player who joins late must see, such as a door that is open, belongs in state, because an RPC sent before they joined never reaches them. **Rollback** keeps an inputs-only game responsive: each computer guesses the other player's input, usually that it has not changed, and when the real input arrives and differs, it rewinds the game to that frame and replays the frames since.` },
      { type: 'text', title: 'Ticks and snapshots', md: `The server runs the network side of the game in fixed steps called **ticks**; the **tick rate** is how many it runs each second. Netcode for GameObjects runs 30 unless you change **Tick Rate** on the NetworkManager, and sends what changed in each tick. More ticks give fresher snapshots but cost the server more work and every connection more bytes. Between two snapshots a client learns nothing new, so the way it draws other players in that gap decides whether they glide or stutter.` },
      { type: 'code', title: 'A remote player, 20 snapshots a second', md: `A remote player runs in a straight line at 6 m/s. The server sends its position 20 times a second, and each snapshot takes 80 ms to arrive. The client draws 60 frames a second in two ways: with the newest snapshot it has, and 100 ms further in the past, between the two snapshots around that moment. The last two runs lose one snapshot on the way.`, code: `# A remote player runs at 6 m/s. The server sends its position 20 times a second, and each
# snapshot takes 80 ms to arrive. The client draws 60 frames a second, in two ways: with the
# newest snapshot it has, or 100 ms further in the past, between the two snapshots around that time.
SPEED = 6.0                # metres per second
SEND = 50                  # milliseconds between snapshots: 20 a second
LATENCY = 80               # milliseconds from the server to the client
BUFFER = 100               # how far in the past the interpolating client draws

def snapshots(lost=()):    # (server time in ms, x in metres), with some numbers lost on the way
    return [(i * SEND, SPEED * i * SEND / 1000) for i in range(60) if i not in lost]

def newest(snaps, now):
    got = [s for s in snaps if s[0] + LATENCY <= now]
    return got[-1][1]

def interpolated(snaps, now):
    t = now - LATENCY - BUFFER                     # the server time to draw
    got = [s for s in snaps if s[0] + LATENCY <= now]
    for (t0, x0), (t1, x1) in zip(got, got[1:]):
        if t0 <= t <= t1:
            return x0 + (x1 - x0) * (t - t0) / (t1 - t0)
    return got[-1][1]

def report(name, draw, lost=()):
    snaps = snapshots(lost)
    times = [1000 + f * 50 / 3 for f in range(61)]   # 61 frames: one second at 60 fps
    xs = [draw(snaps, now) for now in times]
    steps = [b - a for a, b in zip(xs, xs[1:])]
    moved = sum(1 for d in steps if d > 1e-9)
    behind = SPEED * times[30] / 1000 - xs[30]
    print(f"{name}: moved on {moved} of 60 frames, largest step {max(steps):.2f} m, {behind:.2f} m behind")

report("newest snapshot", newest)
report("100 ms buffer", interpolated)
report("newest, one snapshot lost", newest, lost={27})
report("buffer, one snapshot lost", interpolated, lost={27})`, predict: { type: 'mcq', q: 'Drawn with the newest snapshot, on how many of the 60 frames does the remote player move?', options: ['20', '60', '40', '3'], answer: 0, explain: 'A new snapshot arrives every 50 ms, 20 times a second. In the frames between, the newest snapshot stays the same, so the player stands still and then jumps 0.30 m.', expect: ['newest snapshot: moved on 20 of 60 frames'] }, after: `The newest snapshot moves the player on only 20 frames, by 0.30 m each time, and a lost snapshot doubles the jump to 0.60 m. Drawn 100 ms in the past, the player moves 0.10 m on every frame, and the lost snapshot does not show at all, because the client still holds the snapshots on both sides of the gap. The price is distance: the player is drawn 180 ms late, 1.08 m behind where the server has them, against 0.60 m for the newest snapshot at that moment.` },
      { type: 'demo', title: 'Latency, send rate and the buffer', demo: 'net-lag' },
      { type: 'text', title: 'Drawing others in the past', md: `**Snapshot interpolation** draws every other player a little in the past, at a moment for which the client already holds a snapshot on each side:

$$ t = now − latency − buffer $$
:::where
t — the moment of the server's game that the client draws, on the server's clock
now — the server's clock right now, which the client keeps an estimate of
latency — how long a snapshot takes to arrive
buffer — how far behind the newest snapshot the client stays, usually two or three snapshots' worth
:::

Between the snapshots just before and just after t, the position moves in a straight line:

$$ x = x_a + (x_b − x_a) × (t − t_a) / (t_b − t_a) $$
:::where
t_a, t_b — the times of the snapshots just before and just after t
x_a, x_b — the positions in those two snapshots
x — the position drawn in this frame
:::

The buffer is a trade. Too small, and a late or lost snapshot leaves the client with nothing after t: it must stop the player or guess ahead from the last speed, which is **extrapolation** and goes wrong as soon as the player turns. Too large, and everyone else is drawn later than they need to be. Two snapshots' worth, plus the jitter, is a common start.

Netcode for GameObjects does this for you. A NetworkTransform's **Interpolate** setting is on by default, and the client keeps its estimate of the server's clock in \`NetworkManager.ServerTime\`. Its interpolator type can be **Legacy lerp**, the default, **Lerp**, which gets closer to each target, or **Smooth dampening**, which also follows how fast the value changes.` },
      { type: 'text', title: 'Your own player at once: prediction', md: `Interpolation suits other players, but your own player cannot wait a round trip and a buffer after every press: at 100 ms there and back and a 100 ms buffer, the character would start moving a fifth of a second after the key. **Client-side prediction** moves your own player at once, with the same movement code the server runs, and keeps each input in a list, numbered by tick. When the server's state for an older tick arrives, the client **reconciles**: it goes back to that state, drops the inputs the server has already seen, and replays the rest. When the server agrees, nothing changes on screen. When it disagrees, because it knew of a hit or a wall that the client had not seen yet, the player is corrected. The walkthrough below follows one input through both cases.

Three ways to get a player that answers at once in Unity, with when to pick each:

| Way | How | Pick it for |
| --- | --- | --- |
| **Owner authority** | a NetworkTransform with Authority Mode **Owner**: the owner moves its player and the server passes the position on | co-op games among friends: nothing to predict, but a modified client can put its player anywhere |
| **Prediction you write** | server authority, with the client predicting and reconciling as in the walkthrough. Netcode for GameObjects has building blocks for it, AnticipatedNetworkTransform and AnticipatedNetworkVariable, but no complete prediction system | competitive games made with GameObjects |
| **Netcode for Entities** | prediction, interpolation and server-side rewind built in, for games written with Unity's Entities | fast competitive games with many players, if they are built with Entities from the start |` },
      { type: 'demo', title: 'One input, predicted and corrected', demo: 'walk-prediction' },
      { type: 'text', title: 'Hits as the shooter saw them: lag compensation', md: `A shooter aims at what their screen shows, and their screen shows other players in the past: at 80 ms of latency and a 100 ms buffer, 180 ms in the past. A target running sideways at 6 m/s is 1.08 m further on in the server's present, so a perfect shot judged against the present misses. **Lag compensation**, also called server-side rewind, keeps a short history of every hitbox on the server. When a shot arrives with the tick the shooter saw, the server tests it against the hitboxes as they were at that tick, then puts them back, all within one frame.

The cost falls on the target, who may already be behind a wall on their own screen when the hit lands. Games accept that, because missing shots that were on target feels worse than being hit just behind cover now and then. Netcode for Entities includes server-side rewind; Netcode for GameObjects leaves it to you: keep the positions of the last few hundred milliseconds in a ring buffer, and cap how far back the server will go, so that a client with a huge delay cannot hit players where they stood a second ago.` },
      { type: 'text', title: 'How many bytes', md: `A server that sends every player the state of every other player sends one packet to each player per snapshot, so its upload grows with the number of players, and every packet grows too:

$$ bytes per second = N × r × (28 + (N − 1) × b) $$
:::where
N — the number of players connected to the server
r — snapshots sent each second
b — bytes of one player's state in a snapshot
28 — bytes of IPv4 and UDP headers on every packet
:::

Double the players and the bytes roughly quadruple. Real netcode sends less than this: it skips what has not changed, packs numbers into fewer bytes, and sends players far away less often. A host on a home connection feels it first, because the host uploads everything.` },
      { type: 'code', title: 'Bytes per second', md: `Each player's state here is 24 bytes: a position of three floats, a facing and two floats of velocity on the ground.`, code: `# Bytes a server sends each second when every player gets a snapshot of every other player.
HEADERS = 28        # bytes of IPv4 and UDP headers on every packet
STATE = 24          # bytes for one player: position (12), facing (4) and velocity on the ground (8)

def server_upload(players, rate):
    packet = HEADERS + (players - 1) * STATE      # one packet to each player, with the others in it
    return players * rate * packet                # bytes per second

for players in (2, 4, 8, 16, 32):
    b = server_upload(players, 30)
    print(f"{players} players at 30 per second: {b / 1000:.1f} kB/s, {b * 8 / 1e6:.2f} Mbit/s")

b = server_upload(16, 60)
print(f"16 players at 60 per second: {b / 1000:.1f} kB/s, {b * 8 / 1e6:.2f} Mbit/s")`, predict: { type: 'mcq', q: 'At 30 snapshots a second, 16 players need 1.49 Mbit/s from the server. About how much do 32 players need?', options: ['About four times as much', 'Twice as much', 'The same', 'Thirty-two times as much'], answer: 0, explain: 'Twice as many players each receive a packet nearly twice as big: 32 × 30 × (28 + 31 × 24) bytes a second, about four times the bytes for 16.', expect: ['32 players at 30 per second: 741.1 kB/s, 5.93 Mbit/s'] }, after: `From 16 to 32 players the bytes grow almost four times, from 1.49 to 5.93 Mbit/s, while doubling the snapshot rate only doubles them: 16 players at 60 a second need 2.98 Mbit/s. That is why games with many players send distant players less often, and why a host on a home connection suits small games.` },
      { type: 'chart', title: 'Data the server sends each second', md: `The model above for 2 to 32 players, at three snapshot rates.`, chart: { kind: 'line', x: [2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28, 30, 32], series: [{ name: '20 snapshots a second', y: [0.02, 0.06, 0.14, 0.25, 0.39, 0.56, 0.76, 0.99, 1.26, 1.55, 1.87, 2.23, 2.61, 3.03, 3.48, 3.95] }, { name: '30 snapshots a second', y: [0.02, 0.1, 0.21, 0.38, 0.59, 0.84, 1.14, 1.49, 1.88, 2.32, 2.81, 3.34, 3.92, 4.54, 5.21, 5.93] }, { name: '60 snapshots a second', y: [0.05, 0.19, 0.43, 0.75, 1.17, 1.68, 2.28, 2.98, 3.77, 4.65, 5.62, 6.68, 7.84, 9.09, 10.43, 11.86] }], xLabel: 'Players in the game', yLabel: 'Server upload (Mbit/s)', yMin: 0 }, after: `Every line bends upwards, because each extra player both receives a packet and makes everyone else's packets bigger. At 60 snapshots a second, 32 players need 11.86 Mbit/s from the server, a lot to ask of one player's home connection. Numbers from tools/charts/net_bandwidth.py.` },
      { type: 'text', title: 'Netcode for GameObjects: the pieces', md: `Netcode for GameObjects is Unity's networking package for games built from GameObjects; for Unity 6.4 the Package Manager recommends version 2.13, and the pictures below show 2.12, whose settings are the same. Install it from the Package Manager, or let the Multiplayer Center install it with the other packages it recommends. Its main parts:

| Piece | What it does |
| --- | --- |
| **NetworkManager** | one in the game: the settings, such as Tick Rate, the transport, the Default Player Prefab and the lists of network prefabs, and the calls \`StartHost\`, \`StartServer\`, \`StartClient\` and \`Shutdown\` |
| **Unity Transport** | the transport the NetworkManager uses, with the address and port to connect to: 127.0.0.1 and 7777 unless you change them |
| **NetworkObject** | on every GameObject that exists on all the computers. A network prefab must be in the list of network prefabs, and in a client-server game only the server spawns it, with \`Spawn\` |
| **NetworkBehaviour** | the base class of networked scripts, used instead of MonoBehaviour, with \`IsServer\`, \`IsClient\`, \`IsHost\`, \`IsOwner\` and \`OnNetworkSpawn\` |
| **NetworkVariable** | a value that the authority writes and every client reads, with \`OnValueChanged\` when it changes; players who join late get its current value |
| **RPCs** | methods marked \`[Rpc(SendTo.Server)]\`, or another target, whose names must end in Rpc. They are reliable unless you ask otherwise |
| **NetworkTransform** | sends position, rotation and scale, with an Authority Mode and interpolation; **NetworkRigidbody** and **NetworkAnimator** do the same for physics bodies and Animators |

With a prefab in **Default Player Prefab**, the NetworkManager spawns one player for each client that joins, owned by that client. If the player prefab has a PlayerInput or a CharacterController, the documentation advises leaving them disabled on the prefab and enabling them only on the owner's copy; otherwise input can reach the wrong player.` },
      { type: 'image', title: 'The NetworkManager in the Inspector', src: 'assets/images/unity/online-multiplayer-network-manager.png', alt: "The Inspector of a NetworkManager GameObject in Unity 6.4 with Netcode for GameObjects: a notice suggesting the Multiplayer Tools package, Network Settings with Network Transport set to the Unity Transport on the same GameObject and Tick Rate 30, Prefab Settings with Default Player Prefab set to Net Player and one Network Prefabs Lists entry, Scene Management Settings, and greyed Start Host, Start Server and Start Client buttons.", after: `To make one, create an empty GameObject and choose **Add Component > Netcode > Network Manager**. With no transport yet, the Inspector asks for one: pick UnityTransport in its list, and it is added beside the manager. **Default Player Prefab** holds the player prefab, and **Network Prefabs Lists** every other prefab the server may spawn. **Start Host**, **Start Server** and **Start Client** work in Play mode, for quick tests before the game has a menu.` },
      { type: 'code', title: 'Buttons that start a game', lang: 'csharp', run: false, md: `A script for a test menu: **Host** starts a server that also plays, **Join** connects to an address, and **Server** starts one with no player of its own. Hook each method to a UI Button's **On Click**, and an input field's **On End Edit** to SetAddress.`, code: `using Unity.Netcode;
using Unity.Netcode.Transports.UTP;
using UnityEngine;

public class NetworkStartButtons : MonoBehaviour
{
    [SerializeField] ushort port = 7777;
    string address = "127.0.0.1";       // this computer; a friend types the host's address

    public void SetAddress(string typed) => address = typed;

    public void Host()
    {
        Transport().SetConnectionData(address, port, "0.0.0.0");   // listen on every network card
        NetworkManager.Singleton.StartHost();
    }

    public void Join()
    {
        Transport().SetConnectionData(address, port);
        NetworkManager.Singleton.StartClient();
    }

    public void Server()
    {
        Transport().SetConnectionData(address, port, "0.0.0.0");
        NetworkManager.Singleton.StartServer();
    }

    public void Leave() => NetworkManager.Singleton.Shutdown();

    static UnityTransport Transport() =>
        (UnityTransport)NetworkManager.Singleton.NetworkConfig.NetworkTransport;
}`, after: `On one computer, 127.0.0.1 reaches the computer itself. Unity Transport listens only there unless told otherwise, so that a test opens nothing to the network: the script's third argument, 0.0.0.0, lets other computers reach the host, as ticking **Allow Remote Connections?** on the Unity Transport component does. A friend on the same home network then types the host's local address, which **ipconfig** shows in a Windows terminal, and the host's firewall must let the game through. Across the internet, use Unity Relay or a dedicated server instead of asking players to open ports on their routers.

Scripts without an assembly definition see every package at once. If yours sit in a folder with an assembly definition, add **Unity.Netcode.Runtime** to its references, and **Unity.Networking.Transport** for this script, or the compiler reports that NetworkEndpoint is defined in an assembly that is not referenced.` },
      { type: 'image', title: 'The Unity Transport component', src: 'assets/images/unity/online-multiplayer-unity-transport.png', alt: "The Inspector of the Unity Transport component in Unity 6.4: Protocol Type Unity Transport, Use Web Sockets and Use Encryption unticked, timeouts and limits, Address 127.0.0.1 and Port 7777, an information box advising to leave remote connections disabled for local testing, an unticked Allow Remote Connections? tickbox and a greyed Override Bind IP field.", after: `The defaults: clients connect to 127.0.0.1 on port 7777, and with **Allow Remote Connections?** unticked a host listens only on its own computer, as the information box advises for testing. Ticking it does what passing 0.0.0.0 to SetConnectionData does in the script above. **Use Web Sockets** is for web builds, whose browsers cannot send plain UDP, and **Use Encryption** for secure connections.` },
      { type: 'code', title: 'A player the server moves', lang: 'csharp', run: false, md: `On the player prefab, beside a NetworkObject and a NetworkTransform whose Authority Mode is Server. The owner sends its stick to the server whenever it changes, and only the server moves the player.`, code: `using Unity.Netcode;
using UnityEngine;
using UnityEngine.InputSystem;

public class NetworkedPlayer : NetworkBehaviour
{
    [SerializeField] float speed = 5f;

    InputAction move;
    Vector2 lastSent;
    Vector2 input;                        // on the server: the owner's latest stick

    public override void OnNetworkSpawn()
    {
        if (IsOwner) move = InputSystem.actions.FindAction("Move");
    }

    void Update()
    {
        if (IsOwner)
        {
            Vector2 stick = move.ReadValue<Vector2>();
            if ((stick - lastSent).sqrMagnitude > 0.0001f)   // send changes only
            {
                lastSent = stick;
                MoveRpc(stick);
            }
        }
        if (IsServer)
        {
            Vector3 step = new Vector3(input.x, 0f, input.y) * speed * Time.deltaTime;
            transform.position += step;   // NetworkTransform sends the result to everyone
        }
    }

    [Rpc(SendTo.Server)]
    void MoveRpc(Vector2 stick)
    {
        input = Vector2.ClampMagnitude(stick, 1f);   // a modified client could send (100, 0)
    }
}`, after: `Played like this, your own player answers a round trip and a buffer late: fine on a home network, sluggish across a country. The two fixes are the ones above: set the NetworkTransform's Authority Mode to **Owner** and move the player on the owner, or keep the server in charge and predict. The clamp in MoveRpc matters either way. A client can send any numbers, and the server must never move a player faster than the game allows.` },
      { type: 'image', title: 'The NetworkTransform of the player prefab', src: 'assets/images/unity/online-multiplayer-network-transform.png', alt: "The Inspector of the Net Player prefab in Unity 6.4 with its components folded except Network Transform: Axis to Synchronize with position, rotation and scale ticked on all three axes, Authority Mode Server, thresholds, Tick Sync Children and Use Unreliable Deltas unticked, Switch Transform Space When Parented and In Local Space unticked, and Interpolate ticked with Position Interpolation Type Legacy Lerp.", after: `**Authority Mode** is Server, so only the server moves the player and every client follows. Untick any axis the game does not need to share, such as the scale of a player that never grows. **Interpolate**, on by default, draws the player a little in the past, between the positions received, as in the demo above.` },
      { type: 'code', title: 'A score every player sees', lang: 'csharp', run: false, md: `A NetworkVariable that only the server writes. A coin's OnTriggerEnter, on the server only, calls AddPoints and then \`NetworkObject.Despawn()\`, which removes the coin on every computer.`, code: `using System;
using Unity.Netcode;

public class PlayerScore : NetworkBehaviour
{
    public NetworkVariable<int> Score = new NetworkVariable<int>(0,
        NetworkVariableReadPermission.Everyone, NetworkVariableWritePermission.Server);

    public event Action<int> Changed;     // the HUD listens to this

    public override void OnNetworkSpawn()
    {
        Score.OnValueChanged += OnScoreChanged;
        Changed?.Invoke(Score.Value);     // the value has already arrived here
    }

    public override void OnNetworkDespawn()
    {
        Score.OnValueChanged -= OnScoreChanged;
    }

    void OnScoreChanged(int previous, int current) => Changed?.Invoke(current);

    public void AddPoints(int points)     // on the server only
    {
        if (!IsServer) return;
        Score.Value += points;
    }
}`, after: `Clients subscribe in OnNetworkSpawn, where the value has already arrived, and pass on the current score at once, so a player who joins late sees the right number. Only the server writes: a client that tries gets an error in the Console, because the write permission is Server. The event keeps the HUD apart from the netcode, as in [the events lesson](#/concept/cs-events).` },
      { type: 'text', title: 'Testing with several players on one computer', md: `Building the game twice for every test is slow. **Multiplayer Play Mode** runs more players from the same project: the main editor and up to three more editor instances, called virtual players, each in its own window, plus up to four local builds. Open **Window > Multiplayer > Multiplayer Play Mode**, tick the players to add, and press Play: they all enter Play mode together. Multiplayer Play Mode 2.0, for Unity 6.3 and later, also has **Play Mode Scenarios** (**Window > Play Mode > Scenarios**), which save a set of instances, such as one host and two clients, with the role of each. Make every change in the main editor; the other instances follow it.

Two more tools help:

- **The Network Simulator**, in the Multiplayer Tools package, adds latency, jitter and packet loss. On one computer messages arrive almost at once, which hides every problem in this lesson. Unity Transport's own Debug Simulator settings are obsolete and do nothing.
- **The Multiplayer Center** (**Window > Multiplayer > Multiplayer Center**) recommends a netcode package and a hosting model from your answers and installs them, and its **Quickstart** tab shows how to start with each.` },
      { type: 'image', title: 'The Multiplayer Play Mode window', src: 'assets/images/unity/online-multiplayer-play-mode.png', alt: "The Multiplayer Play Mode window in Unity 6.4: the Main Editor player ticked and active, and under Virtual Players, with the note that authoring capabilities are restricted for them, Player 2, Player 3 and Player 4, each unticked and inactive, with a Tags field and counts of logs, warnings and errors.", after: `Tick a player to start it in its own window. When you press Play in the main editor, every ticked player enters Play mode with it, and the counts beside each one show the logs, warnings and errors it has printed. **Tags** let a script tell the players apart, for example to make one of them the host.` },
      { type: 'text', title: 'Which networking library', md: `Unity's two packages are not the only choice. Every common library, with when to pick it:

| Library | What it is | Pick it for |
| --- | --- | --- |
| **Netcode for GameObjects** | Unity's package for GameObjects: client-server with a host or a dedicated server, or distributed authority | most Unity games with a handful of players, made the usual way with GameObjects and components |
| **Netcode for Entities** | Unity's package for its Entities system, with prediction, interpolation and server-side rewind built in | fast competitive games and many players, if the game is built with Entities |
| **Mirror** | a free, open-source library under the MIT licence, made by its community, with the server and the client in one project | developers who want the source and a large community; its feature list (December 2026) marks prediction as being researched and lag compensation as in beta |
| **Fish-Networking** | a free library under its own licence, server-authoritative by design, with no limit on players; some features, such as lag compensation, are in a paid Pro version | developers who want a free library with more built in |
| **Photon Fusion** | a commercial library from Exit Games with its own servers, free for development and paid once a game grows past its free tier; client-side prediction and lag compensation built in, with a dedicated server, a host or shared authority | teams who want hosting and the hard parts handled, and accept a bill once the game is popular |

Whichever you pick, the ideas in this lesson stay the same, and so does the hardest decision: who has the authority over what.` },
      { type: 'text', title: 'Unrealistic on purpose', md: `Online games bend reality so that every player feels the game answers them at once and treats them fairly:

- **Your own player moves before the server agrees.** Prediction shows a move the server has not approved yet, and corrections are smoothed over a few frames, so a wrong guess looks like a short slide instead of a jump.
- **Everyone else lives in the past.** Other players are drawn about 100 ms behind, between two snapshots, which looks smoother than a present that the client cannot know.
- **The shooter is right.** With lag compensation the server judges a shot as the shooter saw it, so a target can be hit just after reaching cover.
- **Effects play at once.** The muzzle flash, the sound and the spark play on the shooter's computer the moment they fire; only the damage waits for the server.
- **Late players skip the past.** A player who joins halfway gets the current state, with every NetworkVariable at its current value, and none of the events that led there.` },
      { type: 'check', question: { type: 'tf', q: 'With snapshot interpolation, other players are drawn where they were a little while ago, not where they are on the server now.', answer: true, explain: 'The client draws a moment between two snapshots it already holds, so other players appear about a buffer and a latency late, but move smoothly.' } }
    ],
    when: `- Use a host for games among friends, a dedicated server for competitive games or many players, Unity Relay when a host sits behind a home router, and distributed authority for small casual games that should cost little to run.
- Keep everything players compete over on the server; let each owner move its own player only in friendly games.
- Send state for what lasts, such as positions, health and open doors; RPCs for what happens once; and only inputs when the simulation is deterministic.
- Interpolate other players, predict your own, and add lag compensation when hits must feel fair.`,
    pitfalls: `- Testing only on one computer, where messages arrive almost at once: add latency, jitter and loss with the Network Simulator before trusting how the game feels.
- Trusting the client: a server that accepts positions, damage or scores from clients can be cheated. Clamp or check every value a client sends.
- Game logic that runs on every computer: decide who runs it, usually with \`if (!IsServer) return;\`, or every client moves the enemy its own way.
- An RPC for something that lasts, such as an open door: a player who joins later never receives it. Use a NetworkVariable.
- A network prefab missing from the list of network prefabs, or spawned on a client: it does not appear on the other computers.
- A PlayerInput or CharacterController left enabled on the player prefab: input can reach another player's copy.`,
    takeaways: [
      'Latency, jitter, packet loss, bandwidth and cheating make online play different; light alone needs 28 ms from London to New York.',
      'The authority decides what is true: the server for anything competitive, the owner for friendly movement. A host, a dedicated server, a relay or distributed authority decides where it runs.',
      'Send state for what lasts, RPCs for what happens once, and only inputs for deterministic games such as strategy and fighting games.',
      'Draw others in the past between two snapshots, predict your own player and reconcile with the server, and judge hits as the shooter saw them.',
      'Netcode for GameObjects provides NetworkManager, NetworkObject, NetworkBehaviour, NetworkVariable, RPCs and NetworkTransform; Multiplayer Play Mode runs up to four players in editors on one computer.'
    ],
    quiz: [
      { type: 'mcq', q: 'In a server-authoritative game, what does a client usually send to the server when its player moves?', options: ['Its input, such as the direction of the stick', 'Its new position, which the server accepts', 'Its score', 'Nothing: the server reads every keyboard itself'], answer: 0, explain: 'The client sends what the player pressed, and the server moves the player. A position sent by a client could come from a modified game.' },
      { type: 'fill', q: 'Snapshots arrive 20 times a second, and the client stays two snapshots behind the newest. How many milliseconds is the buffer?', answer: ['100', '100 ms'], display: '100', explain: '20 a second is one every 50 ms, and two snapshots are 100 ms.' },
      { type: 'mcq', q: 'Which method name can carry [Rpc(SendTo.Server)] in Netcode for GameObjects?', options: ['FireRpc', 'Fire', 'RpcFire', 'ServerFire'], answer: 0, explain: 'The name of an RPC method must end in Rpc, so that every call reads as a remote one; without the suffix the package reports an error.' },
      { type: 'tf', q: 'A door that stays open should be sent with an RPC when it opens, so that players who join later see it open.', answer: false, explain: 'A player who joins later never receives an RPC sent before they joined. A NetworkVariable holds the state and arrives with its current value.' },
      { type: 'mcq', q: 'A two-player fighting game must feel instant, and the two games send each other only the players\' inputs. Which approach fits?', options: ['Rollback: guess the other input, and rewind and replay when the real one differs', 'Snapshot interpolation of both fighters', 'A NetworkTransform with Authority Mode Server', 'Wait for both inputs before every frame'], answer: 0, explain: 'Rollback lets each game run at once on a guess and repairs the frames when the real input arrives. Interpolation would show the opponent late, and waiting for both inputs adds the delay to every frame.' },
      { type: 'order', q: 'Put the steps of client-side prediction in order, for one input.', items: ['Apply the input to your own player at once', 'Send the input, numbered by tick, to the server', 'Receive the server\'s state for that tick', 'Go back to that state and replay the inputs the server has not seen', 'Smooth away any difference over a few frames'], explain: 'The client never waits: it moves first, then checks its guess against the server\'s answer when it arrives a round trip later.' }
    ],
    problems: [
      {
        id: 'interpolate-snapshots',
        title: 'Interpolate Snapshots',
        difficulty: 'medium',
        prompt: `Write \`interpolate(snapshots, t)\`, which returns where to draw a remote player at time \`t\`. \`snapshots\` is a list of \`(time, x)\` pairs, sorted by time, as they arrived from the server:

1. If \`t\` is at or before the first snapshot's time, return the first x: there is nothing earlier to draw.
2. If \`t\` is at or after the last snapshot's time, return the last x: hold the player where it was last seen instead of guessing.
3. Otherwise find the two neighbouring snapshots with \`t_a <= t <= t_b\` and return \`x_a + (x_b - x_a) * (t - t_a) / (t_b - t_a)\`.

The snapshots can be unevenly spaced, because some were lost on the way. Example: \`interpolate([(0, 0.0), (50, 1.0), (100, 3.0)], 75)\` returns \`2.0\`.`,
        starter: `def interpolate(snapshots, t):
    # draws the newest snapshot at or before t: the player stands still, then jumps
    shown = snapshots[0][1]
    for time, x in snapshots:
        if time <= t:
            shown = x
    return shown`,
        solution: `def interpolate(snapshots, t):
    if t <= snapshots[0][0]:
        return snapshots[0][1]
    if t >= snapshots[-1][0]:
        return snapshots[-1][1]
    for (t_a, x_a), (t_b, x_b) in zip(snapshots, snapshots[1:]):
        if t_a <= t <= t_b:
            return x_a + (x_b - x_a) * (t - t_a) / (t_b - t_a)`,
        hints: ['Handle both ends first: before the first snapshot or after the last one, there is only one snapshot to use.', 'Walk along neighbouring pairs with zip(snapshots, snapshots[1:]) until t lies between their times.', 'The share of the way from a to b is (t - t_a) / (t_b - t_a); multiply it by the change in x and add x_a.'],
        explain: `This is what a NetworkTransform does on every client with Interpolate on: it keeps the snapshots it received and draws a moment between two of them. A lost snapshot only makes one gap longer, and the line across it is still smooth. The starter draws the newest snapshot instead, so the player stands still between snapshots and then jumps.`,
        tests: [
          { call: 'interpolate([(0, 0.0), (50, 1.0), (100, 3.0)], 75)', expect: '2.0' },
          { call: 'interpolate([(0, 0.0), (50, 1.0), (100, 3.0)], 25)', expect: '0.5' },
          { call: 'interpolate([(0, 0.0), (50, 1.0), (100, 3.0)], 130)', expect: '3.0' },
          { name: 'before the first snapshot', call: 'interpolate([(100, 4.0), (150, 5.0)], 60)', expect: '4.0', hidden: true },
          { name: 'a lost snapshot leaves a longer gap', call: 'interpolate([(0, 0.0), (40, 2.0), (100, 5.0)], 70)', expect: '3.5', hidden: true },
          { name: 'exactly on a snapshot', call: 'interpolate([(0, 0.0), (50, 1.0), (100, 3.0)], 50)', expect: '1.0', hidden: true },
          { name: 'moving backwards', call: 'interpolate([(0, 10.0), (100, 0.0)], 30)', expect: '7.0', hidden: true }
        ]
      }
    ],
    refs: [
      { title: 'Netcode for GameObjects 2.12 manual', url: 'https://docs.unity3d.com/Packages/com.unity.netcode.gameobjects@2.12/manual/index.html' },
      { title: 'Network topologies (Netcode for GameObjects)', url: 'https://docs.unity3d.com/Packages/com.unity.netcode.gameobjects@2.12/manual/terms-concepts/network-topologies.html' },
      { title: 'NetworkTransform (Netcode for GameObjects)', url: 'https://docs.unity3d.com/Packages/com.unity.netcode.gameobjects@2.12/manual/components/helper/networktransform.html' },
      { title: 'NetworkVariables (Netcode for GameObjects)', url: 'https://docs.unity3d.com/Packages/com.unity.netcode.gameobjects@2.12/manual/basics/networkvariable.html' },
      { title: 'RPCs (Netcode for GameObjects)', url: 'https://docs.unity3d.com/Packages/com.unity.netcode.gameobjects@2.12/manual/advanced-topics/message-system/rpc.html' },
      { title: 'Tricks and patterns to deal with latency (Netcode for GameObjects)', url: 'https://docs.unity3d.com/Packages/com.unity.netcode.gameobjects@2.12/manual/learn/dealing-with-latency.html' },
      { title: 'Multiplayer Play Mode 2.0 manual', url: 'https://docs.unity3d.com/Packages/com.unity.multiplayer.playmode@2.0/manual/index.html' },
      { title: 'Multiplayer Center package manual', url: 'https://docs.unity3d.com/Packages/com.unity.multiplayer.center@1.0/manual/index.html' },
      { title: 'Netcode for Entities 1.13 manual', url: 'https://docs.unity3d.com/Packages/com.unity.netcode@1.13/manual/index.html' }
    ]
  }
  ]);
})(typeof globalThis !== 'undefined' ? globalThis : window);
