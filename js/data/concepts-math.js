/* Game Math: vectors, angles, interpolation and randomness. Lessons for Unity 6.4 (6000.4); see docs/COURSE_PLAN.md. */
(function (global) {
  const MLA = (global.MLA = global.MLA || {});

  MLA.content.add([
  // =====================================================================================
  {
    id: 'vectors',
    branch: 'math',
    title: 'Vectors for Movement',
    short: 'Vectors',
    level: 1,
    minutes: 35,
    prereqs: ['game-loop'],
    tags: ['vector', 'vector2', 'vector3', 'direction', 'length', 'magnitude', 'normalize', 'dot product', 'field of view', 'move towards', 'unity'],
    summary: 'Move things around a game world: find the way from one point to another, how far it is, and whether a target is in front of a guard or behind. Vectors, arrows with a direction and a length, answer all of these.',
    why: `Almost every line of gameplay code asks a question about space:

- where is the enemy?
- which way should the player face?
- how far away is the goal?
- is the target in front of me?

A **vector**, an arrow with a direction and a length, answers all of them with a handful of operations. Learning vectors once pays off in every script you write.`,
    objectives: [
      'Find the vector from one point to another, its length and its direction',
      'Move an object towards a target at a fixed speed without overshooting',
      'Use the dot product to tell whether something is in front, beside or behind, and inside a field of view'
    ],
    sections: [
      { type: 'text', title: 'Points, arrows and lengths', md: `A **vector** is a list of numbers, such as (3, 4) in 2-D or (3, 4, 0) in 3-D. The same pair can mean a **point** (a position) or an **arrow** (a displacement: how to get from one point to another). Unity uses \`Vector2\` and \`Vector3\` for both.

The arrow from point A to point B is B − A, computed coordinate by coordinate. Its **length** (Unity: \`magnitude\`) is the distance between the points:

$$ ‖v‖ = √(v_x² + v_y²) $$
:::where
v — a vector with coordinates (v_x, v_y)
v_x — the vector's x coordinate (v_y: its y coordinate)
‖v‖ — the length of v: the straight-line distance it covers
:::

Dividing a vector by its length gives a vector of length 1 that points the same way, called a **direction** or a **normalized** vector (Unity: \`normalized\`). Multiply a direction by a speed and by Δt, and you get this frame's step.` },
      { type: 'code', title: 'Chasing an enemy', md: `The player at (2, 1) moves towards an enemy at (5, 5) at 4 units per second, for half a second.`, code: `import math

player = (2.0, 1.0)
enemy = (5.0, 5.0)

to_enemy = (enemy[0] - player[0], enemy[1] - player[1])        # the arrow from player to enemy
distance = math.sqrt(to_enemy[0] ** 2 + to_enemy[1] ** 2)       # its length
direction = (to_enemy[0] / distance, to_enemy[1] / distance)    # the same arrow, length 1

print("to enemy:", to_enemy)
print("distance:", distance)
print("direction:", direction, "with length", math.hypot(*direction))

speed, dt = 4.0, 0.5             # units per second, seconds
player = (player[0] + direction[0] * speed * dt, player[1] + direction[1] * speed * dt)
print("player after 0.5 s:", player)`, after: `The arrow (3, 4) has length 5, so the direction is (0.6, 0.8). Half a second at 4 units per second is a step of 2 units along it: (1.2, 1.6).`, predict: { type: 'mcq', q: 'What distance between the player and the enemy does the code print?', options: ['5.0', '7.0', '25.0', '3.5'], answer: 0, explain: 'The arrow is (3, 4), and √(3² + 4²) = √25 = 5. Adding the coordinates (7) or skipping the square root (25) are the usual slips.', expect: ['distance: 5.0'] } },
      { type: 'demo', title: 'Interactive: the arrow from A to B', md: `Move the points with the sliders and watch the arrow B − A, its length, and the direction of length 1 that points the same way. Put A and B on the same spot to see why a zero-length arrow has no direction.`, demo: 'vector-arrows' },
      { type: 'text', title: 'In front or behind: the dot product', md: `The **dot product** multiplies two vectors coordinate by coordinate and adds the results:

$$ a · b = a_x b_x + a_y b_y $$
:::where
a, b — two vectors
a_x, a_y — the coordinates of a (b_x, b_y: those of b)
a · b — their dot product: a single number
:::

The same number also equals the two lengths times the cosine of the angle between the vectors:

$$ a · b = ‖a‖ ‖b‖ cos θ $$
:::where
‖a‖, ‖b‖ — the lengths of a and b
θ — "theta": the angle between a and b
cos θ — the cosine of that angle: 1 at 0°, 0 at 90°, −1 at 180°
:::

For two directions (length 1), the dot product is just cos θ:

- 1 when they point the same way;
- 0 when they are at right angles;
- −1 when they point opposite ways.

So a guard facing direction f sees a target in direction d in front when f · d > 0, and behind when it is negative.

Comparing with a threshold such as 0.7 instead of 0 narrows the guard's **field of view**, the angle it can see, to about 45 degrees on each side, because cos 45° ≈ 0.71.` },
      { type: 'demo', title: 'Interactive: the dot product and a field of view', md: `Turn the guard and the target, and move the threshold. The shaded wedge holds every direction whose dot product with the guard's facing reaches the threshold.`, demo: 'dot-product' },
      { type: 'code', title: 'Ahead, beside, behind', code: `facing = (1.0, 0.0)              # the guard looks along +x
for name, d in [("ahead", (0.6, 0.8)), ("beside", (0.0, 1.0)), ("behind", (-0.6, -0.8))]:
    dot = facing[0] * d[0] + facing[1] * d[1]
    print(f"{name:<6} dot = {dot:+.1f}")`, after: `Positive means in front, zero means exactly beside, negative means behind.` },
      { type: 'code', title: 'The same in Unity', lang: 'csharp', run: false, md: `Unity's \`Vector3\` has all of these built in: \`magnitude\`, \`normalized\`, \`Vector3.Dot\` and \`Vector3.MoveTowards\`, which steps towards a target without overshooting it.`, code: `using UnityEngine;

public class Chaser : MonoBehaviour
{
    [SerializeField] Transform target;
    [SerializeField] float speed = 4f;     // units per second

    void Update()
    {
        Vector3 toTarget = target.position - transform.position;
        bool inFront = Vector3.Dot(transform.forward, toTarget.normalized) > 0f;
        if (inFront)
            transform.position = Vector3.MoveTowards(transform.position, target.position, speed * Time.deltaTime);
    }
}` },
      { type: 'check', question: { type: 'mcq', q: 'A guard faces (0, 1). A target lies in direction (0, −1) from the guard. What is the dot product of the two directions?', options: ['−1', '0', '1', '2'], answer: 0, explain: '0 · 0 + 1 · (−1) = −1: the directions are opposite, so the target is directly behind.' } }
    ],
    when: `- Positions, velocities, directions, forces and offsets are all vectors.
- Use the length for distances and ranges, the normalized vector for directions, and the dot product for "in front or behind" and field-of-view checks.`,
    pitfalls: `- Normalizing a zero-length vector (two objects at the same spot) divides by zero; check the distance first.
- Moving by direction · speed · Δt past the target makes objects jitter around it; stop at the target, as MoveTowards does.
- Comparing distances with the square root every frame: comparing squared lengths gives the same answer more cheaply.`,
    takeaways: [
      'The arrow from A to B is B − A; its length is the distance between the points.',
      'Dividing a vector by its length gives a direction of length 1.',
      'The dot product of two directions is the cosine of the angle between them: positive in front, zero beside, negative behind.'
    ],
    quiz: [
      { type: 'fill', q: 'What is the length of the vector (6, 8)?', answer: '10', explain: '√(6² + 8²) = √(36 + 64) = √100 = 10.' },
      { type: 'mcq', q: 'The player is at (1, 2) and a coin at (4, 6). Which vector points from the player to the coin?', options: ['(3, 4)', '(−3, −4)', '(5, 8)', '(4, 6)'], answer: 0, explain: 'Coin minus player: (4 − 1, 6 − 2) = (3, 4). The reverse order gives the arrow back from the coin.' },
      { type: 'mcq', q: 'What does normalizing a vector do?', options: ['Keeps its direction and sets its length to 1', 'Sets every coordinate to 1', 'Rotates it by 90 degrees', 'Makes all its coordinates positive'], answer: 0, explain: 'Dividing by the length keeps the direction and scales the length to 1, ready to be multiplied by a speed.' },
      { type: 'tf', q: "If the dot product of a guard's facing direction and the direction to a target is negative, the target is behind the guard.", answer: true, explain: 'A negative dot product means the angle between the directions is more than 90 degrees.' },
      { type: 'mcq', q: 'Why does MoveTowards take a maximum step instead of always moving the full step?', options: ['So that the object stops on the target instead of overshooting it', 'To save memory', 'Because vectors cannot be longer than 1', 'To make the movement random'], answer: 0, explain: 'When the target is closer than one step, the object lands exactly on it instead of passing it and turning back every frame.' },
      { type: 'match', q: 'Match each vector operation to its name in Unity.', pairs: [['The length of a vector', 'magnitude'], ['The same direction with length 1', 'normalized'], ['a_x b_x + a_y b_y + a_z b_z', 'Vector3.Dot'], ['A step towards a point that never passes it', 'Vector3.MoveTowards']], explain: 'Vector3 offers each of these, so gameplay code rarely writes the formulas out by hand.' }
    ],
    problems: [
      {
        id: 'move-towards',
        title: 'Move Towards a Target',
        difficulty: 'easy',
        prompt: `Write \`move_towards(pos, target, max_step)\`, like Unity's \`Vector3.MoveTowards\` in 2-D. Points are \`(x, y)\` tuples. Move from \`pos\` straight towards \`target\` by \`max_step\` units, but never past it: if the target is at most \`max_step\` away, return the target itself. Return a tuple of floats.

Example: \`move_towards((0, 0), (3, 4), 1)\` returns \`(0.6, 0.8)\`: the target is 5 units away in direction (0.6, 0.8), and the step is 1 unit long.`,
        starter: `import math

def move_towards(pos, target, max_step):
    dx, dy = target[0] - pos[0], target[1] - pos[1]
    dist = math.hypot(dx, dy)
    return (pos[0] + dx / dist * max_step, pos[1] + dy / dist * max_step)`,
        solution: `import math

def move_towards(pos, target, max_step):
    dx, dy = target[0] - pos[0], target[1] - pos[1]
    dist = math.hypot(dx, dy)
    if dist <= max_step:
        return (float(target[0]), float(target[1]))
    return (pos[0] + dx / dist * max_step, pos[1] + dy / dist * max_step)`,
        hints: ['Compute the distance to the target first.', 'If the distance is not more than max_step, return the target: that also avoids dividing by zero when pos equals target.'],
        explain: `Checking the distance first handles both edge cases at once: the step that would overshoot, and the zero-length vector that cannot be normalized. Called every frame with max_step = speed · Δt, this gives smooth movement that stops exactly on the target.`,
        tests: [
          { call: 'move_towards((0, 0), (3, 4), 1)', expect: '(0.6, 0.8)' },
          { call: 'move_towards((0, 0), (3, 4), 10)', expect: '(3.0, 4.0)' },
          { name: 'already there', call: 'move_towards((1, 1), (1, 1), 2)', expect: '(1.0, 1.0)', hidden: true },
          { name: 'a longer move', call: 'move_towards((2, -1), (-4, 7), 5)', expect: '(-1.0, 3.0)', hidden: true },
          { name: 'exactly one step away', call: 'move_towards((0, 0), (3, 4), 5)', expect: '(3.0, 4.0)', hidden: true }
        ]
      }
    ],
    refs: [
      { title: 'Vector3 (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/Vector3.html' },
      { title: 'Vector3.MoveTowards (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/Vector3.MoveTowards.html' },
      { title: 'Vector3.Dot (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/Vector3.Dot.html' }
    ]
  },
  // =====================================================================================
  {
    id: 'trig-aiming',
    branch: 'math',
    title: 'Trigonometry for Aiming',
    short: 'Aiming',
    level: 1,
    minutes: 30,
    prereqs: ['vectors'],
    tags: ['angle', 'degrees', 'radians', 'sine', 'cosine', 'atan2', 'Mathf.Atan2', 'Rad2Deg', 'Deg2Rad', 'DeltaAngle', 'MoveTowardsAngle', 'yaw', 'turret', 'aim', 'turn speed'],
    summary: 'Point things at their targets: a turret that tracks the player, a character that faces the mouse. You will turn angles into directions and back, and turn towards a target at a set speed, the short way round.',
    why: `A turret that tracks the player, a top-down character that faces the mouse, an enemy that turns before it fires: all of them convert between angles and directions. Two small mistakes are common enough to deserve a lesson:

- turning a direction into an angle with the wrong function aims the wrong way for half of all targets;
- subtracting angles directly makes a turret spin the long way round when its target crosses the line where the angle wraps.`,
    objectives: [
      'Turn an angle into a direction with cos and sin, and a direction into an angle with Atan2, in degrees and in radians',
      'Explain why atan of dy over dx aims wrongly for targets to the left',
      'Turn towards a target at a limited speed the shortest way round, with DeltaAngle and MoveTowardsAngle'
    ],
    sections: [
      { type: 'text', title: 'Angles and directions', md: `Angles in games are usually measured from the positive x axis, turning towards the positive y axis:

- 0 degrees points right;
- 90 degrees points up;
- 180 degrees points left;
- 270 degrees points down.

A full turn is 360 degrees, or 2π **radians**, another unit for angles. Unity's \`Mathf.Sin\`, \`Mathf.Cos\` and \`Mathf.Atan2\` work in radians, and \`Mathf.Deg2Rad\` and \`Mathf.Rad2Deg\` convert.

An angle and a direction of length 1 say the same thing:

$$ direction = (cos θ, sin θ)    θ = atan2(y, x) $$
:::where
θ — "theta": the angle, measured from the positive x axis towards the positive y axis
cos θ, sin θ — the cosine and the sine of θ: the x and y of a point on a circle of radius 1
atan2(y, x) — the angle of the direction (x, y), between −180 and 180 degrees
(x, y) — a direction; towards a target, the target's position minus yours, (dx, dy)
:::` },
      { type: 'code', title: 'Angles, directions and back', md: `From angles to directions, then back from a direction to an angle in two ways.`, code: `import math

def direction(angle_deg):                        # an angle to a direction of length 1
    a = math.radians(angle_deg)
    return (math.cos(a), math.sin(a))

for angle in [0, 90, 135, 225]:
    x, y = direction(angle)
    print(f"{angle:>3} degrees -> ({x:5.2f}, {y:5.2f})")

dx, dy = -3, -3                                  # the target: 3 left of the turret and 3 below it
print("atan(dy / dx):  ", round(math.degrees(math.atan(dy / dx)), 1))
print("atan2(dy, dx):  ", round(math.degrees(math.atan2(dy, dx)), 1))`, after: `From angle to direction, every arrow comes out as expected.

Going back, atan(dy / dx) says 45 degrees for a target that is down and to the left. Dividing -3 by -3 gives the same 1 as 3 divided by 3, so the signs, and with them the quarter of the circle, are lost. atan2 takes dy and dx separately, and answers -135 degrees, the true direction.`, predict: { type: 'mcq', q: 'A target is 3 units to the left of a turret and 3 units below it, so dx = -3 and dy = -3. What does atan(dy / dx) give, in degrees?', options: ['45', '-135', '225', '-45'], answer: 0, explain: '-3 / -3 is 1, and atan(1) is 45 degrees: up and to the right, the opposite of the target. atan2(-3, -3) gives -135 degrees, the right answer.', expect: ['atan(dy / dx):   45.0'] } },
      { type: 'demo', title: 'Aim at a target', md: `Move the target around the turret. atan and Atan2 agree on the right half and disagree on the left half.`, demo: 'aim' },
      { type: 'text', title: 'Turning the shortest way round', md: `A turret facing 170 degrees with a target at −170 degrees should turn 20 degrees, across the 180 degree line. Subtracting the angles gives −340: a turret that follows that number spins almost all the way round the other way.

Two functions handle this:

- **Mathf.DeltaAngle(current, target)** returns the shortest signed difference, between −180 and 180 degrees;
- **Mathf.MoveTowardsAngle(current, target, maxDelta)** steps towards the target by at most maxDelta degrees, the short way.

To turn at a fixed speed in degrees per second, use the speed times Time.deltaTime as maxDelta, as in [the game loop lesson](#/concept/game-loop).` },
      { type: 'code', title: 'Turning at a limited speed', md: `DeltaAngle and MoveTowardsAngle written in Python, and a turret turning 90 degrees per second in frames of 0.1 s.`, code: `def delta_angle(current, target):                # Mathf.DeltaAngle: the shortest turn, from -180 to 180
    d = (target - current) % 360
    return d - 360 if d > 180 else d

def move_towards_angle(current, target, max_step):   # Mathf.MoveTowardsAngle
    d = delta_angle(current, target)
    if abs(d) <= max_step:
        return target
    return current + max_step * (1 if d > 0 else -1)

facing, target = 170.0, -170.0                   # -170 degrees points the same way as 190 degrees
print("target - facing:", target - facing, "  shortest turn:", delta_angle(facing, target))
for frame in range(1, 5):
    facing = move_towards_angle(facing, target, 90 * 0.1)   # 90 degrees per second, frames of 0.1 s
    print(f"frame {frame}: facing {facing % 360:.0f} degrees")`, after: `The plain difference, -340 degrees, would send the turret the long way round. The shortest turn is +20 degrees. At 9 degrees per frame, the turret reaches 190 degrees, the same direction as -170, in the third frame and stays there.` },
      { type: 'check', question: { type: 'mcq', q: 'A turret faces 350 degrees and its target is at 10 degrees. What does Mathf.DeltaAngle(350, 10) return?', options: ['20', '-340', '340', '-20'], answer: 0, explain: 'The short way from 350 to 10 degrees crosses 0: 20 degrees in the positive direction. 10 - 350 = -340 is the long way.' } },
      { type: 'text', title: 'Angles in a 3D world', md: `In a 2D game, a sprite turns around the z axis, so the angle from Atan2(dy, dx) goes straight into \`Quaternion.Euler(0, 0, angle)\`.

In 3D, turning left and right is a turn around the y axis, the **yaw**. Unity measures it from the z axis (forward) towards the x axis (right). The yaw towards a target is therefore \`Mathf.Atan2(d.x, d.z)\`: x and z take the places that y and x have in the 2D case.

:::tip
For many aiming jobs you do not need the angle at all. \`Quaternion.LookRotation(target.position - transform.position)\` builds the rotation that faces the target, and [the rotations lesson](#/concept/rotations-quaternions) shows how to turn towards it smoothly.
:::` },
      { type: 'code', title: 'A turret that turns at a limited speed', lang: 'csharp', run: false, md: `The turret turns around the y axis towards its target at a fixed number of degrees per second, and fires once it points within 2 degrees of it.`, code: `using UnityEngine;

public class Turret : MonoBehaviour
{
    [SerializeField] Transform target;
    [SerializeField] float turnSpeed = 90f;      // degrees per second
    [SerializeField] float fireInterval = 0.5f;  // seconds between shots
    float nextShot;

    void Update()
    {
        if (target == null) return;
        Vector3 d = target.position - transform.position;
        float wanted = Mathf.Atan2(d.x, d.z) * Mathf.Rad2Deg;           // yaw: 0 along +z, 90 along +x
        float current = transform.eulerAngles.y;
        float next = Mathf.MoveTowardsAngle(current, wanted, turnSpeed * Time.deltaTime);
        transform.rotation = Quaternion.Euler(0f, next, 0f);

        bool aimed = Mathf.Abs(Mathf.DeltaAngle(next, wanted)) < 2f;
        if (aimed && Time.time >= nextShot)
        {
            nextShot = Time.time + fireInterval;
            Debug.Log("Fire at " + target.name);
        }
    }
}` },
      { type: 'text', title: 'Unrealistic on purpose', md: `A thumbstick aims far less precisely than a mouse, so console games quietly help, mostly with the angles of this lesson:

- **Aim slowdown**: while the crosshair is over a target, or within a few degrees of it, the aim turns more slowly, so that it is easier to stay on.
- **Aim magnetism**: when a target is within a small angle of the aim, the aim turns towards it a little every frame, at a limited speed, like the turret above.
- **Bullet magnetism**: a shot fired within a degree or two of a target is bent to hit it, or checked with a thicker ray, as in [raycasts](#/concept/raycasts).
- **Lock-on**: a button that keeps one target in the centre of the view.

Games keep these subtle and tune them for each input device; mouse players and competitive modes usually get little or none.` },
      { type: 'check', question: { type: 'tf', q: 'Mathf.Sin(90) returns 1 in Unity.', answer: false, explain: 'Unity\'s trigonometry works in radians: 90 radians is about 5157 degrees. Mathf.Sin(90 * Mathf.Deg2Rad) returns 1.' } }
    ],
    when: `- Use Atan2 whenever you need the angle of a direction: aiming, facing the mouse, steering.
- Use DeltaAngle and MoveTowardsAngle whenever you compare or step angles, so the wrap at 360 degrees never matters.
- Use cos and sin to place things on a circle: spawn points around a boss, orbiting pickups, a radial menu.`,
    pitfalls: `- Using atan(dy / dx): it loses the quarter of the circle, and divides by zero when dx is 0.
- Passing degrees to Mathf.Sin, Mathf.Cos or the Atan functions, which work in radians.
- Subtracting two angles and turning by the result, which spins the long way round across the wrap.
- Mixing up the 2D angle, Atan2(dy, dx), with the 3D yaw, Atan2(d.x, d.z).`,
    takeaways: [
      'A direction of length 1 is (cos θ, sin θ), and Atan2(y, x) gives the angle back, in the right quarter of the circle.',
      'Unity\'s trigonometry works in radians; Deg2Rad and Rad2Deg convert.',
      'DeltaAngle gives the shortest signed turn, and MoveTowardsAngle turns by at most a given step, the short way round.',
      'In 3D, the yaw towards a direction d is Atan2(d.x, d.z).'
    ],
    quiz: [
      { type: 'mcq', q: 'What direction does an angle of 90 degrees give, measured from the positive x axis towards the positive y axis?', options: ['(0, 1)', '(1, 0)', '(0, -1)', '(-1, 0)'], answer: 0, explain: 'cos 90° = 0 and sin 90° = 1, so the direction is (0, 1): straight up.' },
      { type: 'mcq', q: 'Why use Atan2(dy, dx) rather than atan(dy / dx) to aim?', options: ['atan loses the signs of dy and dx, so it aims wrongly for half of all directions', 'Atan2 is faster', 'atan only works in degrees', 'Atan2 rounds to whole degrees'], answer: 0, explain: 'Dividing dy by dx throws the signs away: (-3, -3) and (3, 3) give the same ratio. Atan2 sees both signs and picks the right quarter of the circle.' },
      { type: 'fill', q: 'A turret faces 10 degrees and its target is at 350 degrees. What does Mathf.DeltaAngle(10, 350) return?', answer: ['-20'], explain: 'The short way from 10 to 350 degrees goes back across 0: 20 degrees in the negative direction.' },
      { type: 'tf', q: 'Mathf.Cos takes its angle in degrees.', answer: false, explain: 'It takes radians. Multiply degrees by Mathf.Deg2Rad first.' },
      { type: 'mcq', q: 'In a 3D scene, which expression gives the yaw in degrees towards a direction d?', options: ['Mathf.Atan2(d.x, d.z) * Mathf.Rad2Deg', 'Mathf.Atan2(d.y, d.x) * Mathf.Rad2Deg', 'Mathf.Atan(d.x / d.z)', 'Mathf.Atan2(d.z, d.y)'], answer: 0, explain: 'Unity measures yaw from the z axis towards the x axis, so x goes first and z second.' },
      { type: 'fill', q: 'A turret turns at 120 degrees per second. How many degrees may it turn in a frame of 0.02 s?', answer: ['2.4'], explain: '120 × 0.02 = 2.4 degrees: the speed times the frame time.' }
    ],
    problems: [
      {
        id: 'turn-towards-angle',
        title: 'Turning the Short Way Round',
        difficulty: 'medium',
        prompt: `Write \`turn_towards(current, target, max_step)\`, like Unity's \`Mathf.MoveTowardsAngle\`. Angles are in degrees and may be any number, including negative ones.

- Find the shortest signed turn from \`current\` to \`target\`, between -180 and 180 degrees. When the target is exactly opposite (180 degrees away), turn in the positive direction.
- If that turn is at most \`max_step\` in size, return the target; otherwise turn by \`max_step\` in its direction.
- Return the result as an angle from 0 up to, but not including, 360.

Example: \`turn_towards(350, 10, 15)\` returns \`5\`, and \`turn_towards(170, -170, 30)\` returns \`190\`.`,
        starter: `def turn_towards(current, target, max_step):
    step = max(-max_step, min(max_step, target - current))   # ignores the wrap at 360 degrees
    return current + step`,
        solution: `def turn_towards(current, target, max_step):
    d = (target - current) % 360
    if d > 180:
        d -= 360
    if abs(d) <= max_step:
        return target % 360
    return (current + (max_step if d > 0 else -max_step)) % 360`,
        hints: ['(target - current) % 360 gives a difference from 0 up to 360; subtract 360 when it is more than 180 to get the shortest signed turn.', 'Python\'s % always returns a value with the sign of the divisor, so x % 360 is never negative.'],
        explain: `Working with the shortest signed difference makes the wrap at 360 degrees disappear: from 350 to 10 degrees is +20, not -340. Taking the result modulo 360 keeps it in one range, so comparisons and displays stay simple. This is exactly what Mathf.DeltaAngle and Mathf.MoveTowardsAngle do for you in C#.`,
        tests: [
          { call: 'turn_towards(10, 50, 15)', expect: '25' },
          { call: 'turn_towards(350, 10, 15)', expect: '5' },
          { name: 'across the 180 degree line', call: 'turn_towards(170, -170, 9)', expect: '179', hidden: true },
          { name: 'arriving', call: 'turn_towards(170, -170, 30)', expect: '190', hidden: true },
          { name: 'exactly opposite', call: 'turn_towards(0, 180, 10)', expect: '10', hidden: true },
          { name: 'already there', call: 'turn_towards(90, 90, 5)', expect: '90', hidden: true },
          { name: 'a negative start', call: 'turn_towards(-30, 30, 100)', expect: '30', hidden: true },
          { name: 'turning the negative way', call: 'turn_towards(20, 300, 45)', expect: '335', hidden: true }
        ]
      }
    ],
    refs: [
      { title: 'Mathf.Atan2 (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/Mathf.Atan2.html' },
      { title: 'Mathf.DeltaAngle (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/Mathf.DeltaAngle.html' },
      { title: 'Mathf.MoveTowardsAngle (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/Mathf.MoveTowardsAngle.html' },
      { title: 'Vector3.SignedAngle (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/Vector3.SignedAngle.html', note: 'The signed angle between two directions around an axis' }
    ]
  },
  // =====================================================================================
  {
    id: 'interpolation-easing',
    branch: 'math',
    title: 'Interpolation and Easing',
    short: 'Easing',
    level: 1,
    minutes: 30,
    prereqs: ['vectors', 'game-loop'],
    tags: ['lerp', 'interpolation', 'Mathf.Lerp', 'Vector3.Lerp', 'Color.Lerp', 'easing', 'ease in', 'ease out', 'smoothstep', 'SmoothDamp', 'AnimationCurve', 'exponential smoothing', 'frame rate'],
    summary: 'Make things move smoothly: doors that swing open gently, health bars that slide, cameras that follow the player. You will blend between two values, shape the motion with easing curves, and follow a moving target the same way at any frame rate.',
    why: `Doors that swing open, health bars that slide, cameras that follow the player: most motion in a game moves a value from where it is to where it should be.

Blending between the two values does the arithmetic, and the shape of the motion decides how it feels. A steady slide looks mechanical, while a motion that starts and stops gently looks natural. And one popular shortcut quietly makes a game behave differently at 30 and at 144 frames per second.`,
    objectives: [
      'Interpolate numbers, positions and colours with Lerp, and keep t between 0 and 1',
      'Move something over a fixed time with an easing curve such as smoothstep',
      'Smooth a follower towards a moving target in a way that does not depend on the frame rate'
    ],
    sections: [
      { type: 'text', title: 'Lerp: a fraction of the way', md: `**Linear interpolation**, lerp for short, finds the point a fraction t of the way from a to b:

$$ lerp(a, b, t) = a + (b − a) · t $$
:::where
a — the start value: a number, a position or a colour
b — the end value
t — how far along, from 0 (at a) to 1 (at b); 0.5 is halfway
:::

Unity has \`Mathf.Lerp\` for numbers, \`Vector3.Lerp\` for positions and \`Color.Lerp\` for colours. They clamp t to the range 0 to 1, so a t of 1.3 stays at b; \`LerpUnclamped\` lets it overshoot.

To move from a to b over a duration, compute t from the time, \`t = elapsed / duration\`, and lerp with it in every frame.` },
      { type: 'text', title: 'Easing: changing how t moves', md: `A t that grows at a constant rate makes motion start and stop abruptly. An **easing function** reshapes t before the lerp: it still runs from 0 to 1, but at a different pace.

| Easing | f(t) | Feels like |
| --- | --- | --- |
| linear | t | mechanical: a constant speed |
| ease in | t² | starts slowly, ends fast |
| ease out | 1 − (1 − t)² | starts fast, comes to rest gently |
| smoothstep | t² (3 − 2t) | slow at both ends, like a door or a sliding menu |
:::where Symbols in this table
t — how far along in time, from 0 to 1
f(t) — how far along in position, from 0 to 1
:::

\`Mathf.SmoothStep(a, b, t)\` is smoothstep applied to a lerp. For a shape of your own, an \`AnimationCurve\` field gives a curve you can draw in the Inspector and read with \`curve.Evaluate(t)\`.` },
      { type: 'code', title: 'Easing functions side by side', md: `The four curves of the table at five moments.`, code: `def linear(t): return t
def ease_in(t): return t * t                      # starts slow
def ease_out(t): return 1 - (1 - t) * (1 - t)     # ends slow
def smoothstep(t): return t * t * (3 - 2 * t)     # Mathf.SmoothStep(0, 1, t): slow at both ends

print("   t   linear  ease in  ease out  smoothstep")
for t in [0, 0.25, 0.5, 0.75, 1]:
    print(f"{t:4.2f}   {linear(t):5.3f}   {ease_in(t):5.3f}    {ease_out(t):5.3f}     {smoothstep(t):5.3f}")`, after: `All four start at 0 and end at 1, and differ in between. At a quarter of the time, ease in has covered only 6% of the way and ease out 44%. Smoothstep is slow at both ends and fastest in the middle, where it passes 0.5 exactly at halfway.` },
      { type: 'demo', title: 'Compare easing curves', md: `Pick a curve and drag the time slider: the dot on the track below moves the way an object eased by that curve would.`, demo: 'easing' },
      { type: 'text', title: 'Following a moving target', md: `For a target that moves, such as a camera following the player, there is a common shortcut. Lerp a fixed fraction of the remaining distance every frame: \`x = Mathf.Lerp(x, target, 0.1f);\`.

It looks smooth, but the number of frames per second decides how fast it closes in: twice the frames means twice as many 10% steps.

The fix is to make the fraction depend on the frame time:

$$ next = target + (x − target) · exp(−k · Δt) $$
:::where
next — the value after this frame
x — the value before this frame
target — where the value is heading
k — the sharpness: how quickly it closes in, per second
Δt — the time the last frame took: Time.deltaTime
exp(−k · Δt) — the fraction of the remaining distance that is left after this frame
:::

Two frames of 0.01 s now do exactly what one frame of 0.02 s does, so the motion is the same at any frame rate. \`Vector3.SmoothDamp\` is another frame-rate independent choice, which also eases the start.` },
      { type: 'code', title: 'Smoothing that depends on the frame rate', md: `The same follower, 10 units from its target, after half a second at three frame rates.`, code: `import math

def follow(fps, seconds, fraction=None, sharpness=None):
    x, target, dt = 0.0, 10.0, 1 / fps
    for _ in range(round(fps * seconds)):
        f = fraction if fraction is not None else 1 - math.exp(-sharpness * dt)
        x += (target - x) * f                    # C#: x = Mathf.Lerp(x, target, f);
    return x

for fps in [30, 60, 144]:
    print(f"{fps:>3} fps after 0.5 s: Lerp 0.1 per frame -> {follow(fps, 0.5, fraction=0.1):.2f}   "
          f"exp smoothing -> {follow(fps, 0.5, sharpness=6):.2f}")`, after: `With a fixed 10% per frame, after half a second:

- the follower at 30 frames per second has covered 7.94 of the 10 units;
- the one at 144 frames per second has covered 9.99.

The same code feels sluggish on a slow machine and stiff on a fast one. The exponential version reaches 9.50 at every frame rate.`, predict: { type: 'mcq', q: 'A camera moves 10% of the remaining distance towards its target in every frame, with Lerp(x, target, 0.1). After half a second, which camera is closest to its target?', options: ['The one running at 144 frames per second', 'The one running at 30 frames per second', 'Both are equally close', 'Neither has moved'], answer: 0, explain: 'In half a second the 144 fps camera takes 72 steps of 10%, the 30 fps camera only 15, so the faster machine closes in much more.', expect: ['144 fps after 0.5 s: Lerp 0.1 per frame -> 9.99'] } },
      { type: 'chart', title: 'Distance left over the first second', md: `The distance left to the target, from 10 units, for the per-frame Lerp at three frame rates and for exponential smoothing with k = 6 at two.`, chart: { kind: 'line', x: [0.0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1.0], series: [{ name: 'Lerp 0.1 per frame, 30 fps', y: [10.0, 7.29, 5.314, 3.874, 2.824, 2.059, 1.501, 1.094, 0.798, 0.581, 0.424] }, { name: 'Lerp 0.1 per frame, 60 fps', y: [10.0, 5.314, 2.824, 1.501, 0.798, 0.424, 0.225, 0.12, 0.064, 0.034, 0.018] }, { name: 'Lerp 0.1 per frame, 144 fps', y: [10.0, 2.288, 0.471, 0.108, 0.022, 0.005, 0.001, 0.0, 0.0, 0.0, 0.0] }, { name: 'exp smoothing, 30 fps', y: [10.0, 5.488, 3.012, 1.653, 0.907, 0.498, 0.273, 0.15, 0.082, 0.045, 0.025], dash: true }, { name: 'exp smoothing, 144 fps', y: [10.0, 5.58, 2.987, 1.667, 0.892, 0.498, 0.278, 0.149, 0.083, 0.044, 0.025], dash: true }], xLabel: 'Time (s)', yLabel: 'Distance left (units)' }, after: `The three per-frame Lerp curves fan out: the higher the frame rate, the faster the follower closes in. The two dashed exponential curves lie on top of each other, because the fraction per frame shrinks as the frames get shorter.

With k = 6 per second, the smoothing closes in at about the pace of the 10% shortcut at 60 frames per second, 9.5% per frame. Numbers from tools/charts/lerp_smoothing.py.` },
      { type: 'code', title: 'A door that eases open and a camera that follows', lang: 'csharp', run: false, md: `EasedDoor turns over a fixed time with smoothstep. FollowCamera uses the exponential fraction. It runs in [LateUpdate](#/concept/monobehaviour-lifecycle), which Unity calls after every Update of the frame, so that it follows the target's final position for the frame.`, code: `using UnityEngine;

public class EasedDoor : MonoBehaviour
{
    [SerializeField] float openAngle = 90f;
    [SerializeField] float duration = 0.8f;      // seconds
    float elapsed = -1f;                         // below 0: not opening

    public void Open() => elapsed = 0f;

    void Update()
    {
        if (elapsed < 0f || elapsed > duration) return;
        elapsed += Time.deltaTime;
        float t = Mathf.Clamp01(elapsed / duration);
        float eased = t * t * (3f - 2f * t);                 // smoothstep
        transform.localRotation = Quaternion.Euler(0f, Mathf.Lerp(0f, openAngle, eased), 0f);
    }
}

public class FollowCamera : MonoBehaviour
{
    [SerializeField] Transform target;
    [SerializeField] Vector3 offset = new Vector3(0f, 4f, -6f);
    [SerializeField] float sharpness = 6f;       // per second: higher follows more tightly

    void LateUpdate()
    {
        Vector3 wanted = target.position + offset;
        float keep = Mathf.Exp(-sharpness * Time.deltaTime);   // the fraction of the gap left after this frame
        transform.position = Vector3.Lerp(wanted, transform.position, keep);
    }
}` },
      { type: 'check', question: { type: 'fill', q: 'What does Mathf.Lerp(10, 20, 0.25f) return?', answer: ['12.5'], explain: '10 + (20 - 10) × 0.25 = 12.5: a quarter of the way from 10 to 20.' } }
    ],
    when: `- Use Lerp with t = elapsed / duration, shaped by an easing curve, for motion that should take a fixed time: doors, menus, health bars.
- Use exponential smoothing or SmoothDamp for followers whose target keeps moving: cameras, aim assist, on-screen markers that track an object.
- Use an AnimationCurve when a designer should shape the easing in the Inspector.`,
    pitfalls: `- Lerping a fixed fraction every frame: the result depends on the frame rate.
- Forgetting that Mathf.Lerp clamps t, then wondering why an overshoot effect never overshoots: use LerpUnclamped.
- Recomputing t from a start value that keeps changing, so the motion never quite arrives or speeds up at the end.
- Easing a camera in Update while its target moves in Update or FixedUpdate: follow in LateUpdate.`,
    takeaways: [
      'Lerp(a, b, t) = a + (b − a) · t: t = 0 gives a, t = 1 gives b; Unity\'s Lerp clamps t.',
      'An easing curve reshapes t; smoothstep, t² (3 − 2t), is slow at both ends.',
      'Lerping a fixed fraction each frame depends on the frame rate; a fraction of 1 − exp(−k · Δt) does not.',
      'SmoothDamp and AnimationCurve are Unity\'s ready-made tools for smooth following and hand-shaped easing.'
    ],
    quiz: [
      { type: 'fill', q: 'What does Mathf.Lerp(0, 100, 0.3f) return?', answer: ['30'], explain: '0 + (100 - 0) × 0.3 = 30.' },
      { type: 'mcq', q: 'A door should open over 2 seconds. Which t should its lerp use 1.5 seconds after it starts?', options: ['0.75', '1.5', '0.5', '2'], answer: 0, explain: 't is the elapsed time divided by the duration: 1.5 / 2 = 0.75.' },
      { type: 'mcq', q: 'Which easing function starts slowly and also comes to rest slowly?', options: ['smoothstep', 'linear', 'ease in, t²', 'ease out, 1 − (1 − t)²'], answer: 0, explain: 'Smoothstep has zero speed at both ends. Ease in is slow only at the start, ease out only at the end.' },
      { type: 'tf', q: 'Calling x = Mathf.Lerp(x, target, 0.1f) every frame moves x at the same pace at any frame rate.', answer: false, explain: 'It takes one 10% step per frame, so more frames per second means a faster approach.' },
      { type: 'mcq', q: 'Which line moves x towards target at the same pace at any frame rate?', options: ['x = Mathf.Lerp(target, x, Mathf.Exp(-6f * Time.deltaTime));', 'x = Mathf.Lerp(x, target, 0.1f);', 'x = Mathf.Lerp(x, target, Time.frameCount);', 'x = target;'], answer: 0, explain: 'The fraction exp(−6 Δt) depends on the frame time, so two short frames do what one long frame does.' },
      { type: 'mcq', q: 'What does Mathf.Lerp(0, 10, 1.5f) return?', options: ['10', '15', '1.5', '0'], answer: 0, explain: 'Mathf.Lerp clamps t to 1, so it returns b. Mathf.LerpUnclamped would return 15.' }
    ],
    problems: [
      {
        id: 'frame-rate-independent-smoothing',
        title: 'Smoothing at Any Frame Rate',
        difficulty: 'easy',
        prompt: `A camera follows its target with exponential smoothing. Write \`smooth_toward(current, target, sharpness, dt)\` that returns the value after one frame of \`dt\` seconds:

$$ next = target + (current − target) · exp(−sharpness · dt) $$
:::where
next — the value returned
current — the value before the frame
target — where the value is heading
sharpness — how quickly it closes in, per second
dt — the length of the frame, in seconds
:::

Example: \`smooth_toward(0, 10, 6, 1 / 60)\` returns about \`0.9516\`. Two frames of 0.05 s must give the same result as one frame of 0.1 s.`,
        starter: `def smooth_toward(current, target, sharpness, dt):
    return current + (target - current) * 0.1          # 10% per frame, whatever the frame time`,
        solution: `import math

def smooth_toward(current, target, sharpness, dt):
    return target + (current - target) * math.exp(-sharpness * dt)`,
        hints: ['math.exp(-sharpness * dt) is the fraction of the distance that is left after the frame.', 'Start from the target and add back what is left: target + (current - target) times that fraction.'],
        explain: `Because exp(−k · a) · exp(−k · b) = exp(−k · (a + b)), splitting a frame into two shorter ones changes nothing: the remaining distance shrinks by the same factor over the same time. That is the whole trick behind frame-rate independent smoothing, and why the per-frame Lerp with a fixed fraction is not.`,
        tests: [
          { call: 'round(smooth_toward(0, 10, 6, 1 / 60), 4)', expect: '0.9516' },
          { call: 'smooth_toward(4, 4, 6, 0.5)', expect: '4.0' },
          { name: 'two short frames equal one long one', call: 'round(smooth_toward(smooth_toward(0, 10, 6, 0.05), 10, 6, 0.05), 9) == round(smooth_toward(0, 10, 6, 0.1), 9)', expect: 'True', hidden: true },
          { name: 'no sharpness, no movement', call: 'smooth_toward(3, 10, 0, 1)', expect: '3.0', hidden: true },
          { name: 'a very long frame arrives', call: 'round(smooth_toward(0, 10, 6, 5), 6)', expect: '10.0', hidden: true },
          { name: 'half the gap closes in ln 2 seconds at sharpness 1', call: 'round(smooth_toward(10, -2, 1, math.log(2)), 9)', expect: '4.0', hidden: true }
        ]
      }
    ],
    refs: [
      { title: 'Mathf.Lerp (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/Mathf.Lerp.html' },
      { title: 'Mathf.SmoothStep (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/Mathf.SmoothStep.html' },
      { title: 'Vector3.SmoothDamp (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/Vector3.SmoothDamp.html' },
      { title: 'Vector3.Lerp (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/Vector3.Lerp.html' }
    ]
  },
  // =====================================================================================
  {
    id: 'randomness',
    branch: 'math',
    title: 'Randomness and Weighted Drops',
    short: 'Randomness',
    level: 1,
    minutes: 35,
    prereqs: ['game-loop'],
    tags: ['random', 'Random.Range', 'Random.value', 'seed', 'InitState', 'System.Random', 'weighted random', 'loot table', 'drop rate', 'shuffle bag', 'Fisher-Yates', 'streak', 'pity timer', 'probability'],
    summary: 'Use random numbers for loot, critical hits and spawns, and make chance feel fair to players. You will roll numbers, repeat a sequence exactly, pick items with chosen odds, and stop long streaks of bad luck.',
    why: `Loot drops, critical hits, enemy spawns and level layouts all lean on random numbers. The arithmetic is the easy part: a weighted table takes a few lines.

The harder part is that players do not experience probability the way the numbers say. A 20% drop can stay away for fifteen kills, and a loss at good odds feels like cheating. The tools in this lesson make chance repeatable when you need it, and fair as players feel it.`,
    objectives: [
      'Generate random numbers with Random.Range, and make a sequence repeatable with a seed',
      'Pick items from a weighted table by walking through the weights, and check a table against data',
      'Explain why independent rolls produce long streaks, and limit them with a shuffle bag'
    ],
    sections: [
      { type: 'text', title: 'Random numbers in Unity', md: `\`Random.Range(min, max)\` returns a random number:

- with whole numbers, the maximum is **excluded**: \`Random.Range(1, 7)\` rolls a die, 1 to 6;
- with floats (numbers with a fractional part), both ends are included: \`Random.Range(0f, 1f)\` can return 0 or 1.

\`Random.value\` is a float from 0 to 1, and \`Random.insideUnitCircle\` a random point inside a circle of radius 1.

These numbers are **pseudo-random**: a formula produces them from a starting number, the **seed**, and the same seed always gives the same sequence.

- \`Random.InitState(seed)\` sets the seed of Unity's shared generator.
- \`new System.Random(seed)\` makes a separate generator. That keeps the rolls of one system, such as a level generator, from changing whenever another system rolls too.` },
      { type: 'code', title: 'Seeds make randomness repeatable', md: `Three generators, two of them with the same seed.`, code: `import random

for seed in [42, 42, 7]:
    rng = random.Random(seed)                    # C#: new System.Random(seed)
    print(f"seed {seed:>2}:", [rng.randint(1, 6) for _ in range(8)])`, after: `Seed 42 gives the same eight rolls both times, and seed 7 gives others. Storing the seed of a generated level is enough to rebuild it exactly, and a bug report that includes the seed can be replayed roll for roll.` },
      { type: 'text', title: 'Weighted tables', md: `A loot table gives each result a **weight**: nothing 60, common 30, uncommon 8, rare 2. The chance of each result is its weight divided by the total, which is 100 here:

$$ P(item) = weight / total $$
:::where
P(item) — the chance of picking that item
weight — the item's weight in the table
total — the sum of all the weights
:::

To pick one, roll a number from 0 up to the total. Then walk through the table, subtracting each weight, until the roll falls inside one. The weights need not add up to 100, and adding an item never means rewriting the others: only the total changes.` },
      { type: 'code', title: 'Picking from a weighted table', md: `The walk through the table, with rolls chosen to sit at the edges of each slice.`, code: `table = [("nothing", 60), ("common", 30), ("uncommon", 8), ("rare", 2)]
total = sum(w for _, w in table)                 # 100

def pick(roll):                                  # roll: a number from 0 up to, but not including, total
    for item, weight in table:
        if roll < weight:
            return item
        roll -= weight

for roll in [0, 59.9, 60, 89.9, 90, 97.9, 98, 99.9]:
    print(f"roll {roll:>5}: {pick(roll)}")`, after: `Each item owns a slice of the range as wide as its weight:

- nothing from 0 up to 60;
- common from 60 up to 90;
- uncommon from 90 up to 98;
- rare from 98 up to 100.

A roll that lands exactly on a boundary belongs to the next slice, which is why the test is roll < weight.`, predict: { type: 'mcq', q: 'The weights are nothing 60, common 30, uncommon 8 and rare 2, and the roll is a number from 0 up to 100. Which item does a roll of 97.9 give?', options: ['uncommon', 'rare', 'common', 'nothing'], answer: 0, explain: 'nothing covers 0 to 60, common 60 to 90, uncommon 90 to 98 and rare 98 to 100, so 97.9 falls in uncommon.', expect: ['roll  97.9: uncommon'] } },
      { type: 'code', title: 'Checking a table against 3000 kills', md: `The bundled dataset loot_drops_synthetic.csv holds 3000 kills from a made-up game whose designers used a table like the one above for each type of enemy. Comparing what dropped with the tables shows how far chance wanders.`, code: `import pandas as pd

drops = pd.read_csv("data/loot_drops_synthetic.csv")   # synthetic, made by tools/make-datasets.py
print(drops.head(3))
print(len(drops), "kills")
print(drops["enemy"].value_counts().to_string())
rates = pd.crosstab(drops["enemy"], drops["drop"], normalize="index")
print((100 * rates[["nothing", "common", "uncommon", "rare", "legendary"]]).round(1).to_string())`, after: `The designed tables, in percent, were:

| Enemy | Nothing | Common | Uncommon | Rare | Legendary |
| --- | --- | --- | --- | --- | --- |
| grunt | 60 | 30 | 8 | 2 | 0 |
| archer | 50 | 35 | 11 | 4 | 0 |
| knight | 30 | 40 | 20 | 9 | 1 |
| boss | 0 | 20 | 40 | 30 | 10 |

The 1706 grunts landed within 2 points of theirs. The 153 bosses wander further: 14.4% legendary against a designed 10%, and 17.0% common against 20%.

Fewer rolls mean bigger wobbles. The spread shrinks only with the square root of the number of rolls, so judge a drop rate from thousands of rolls, not from one evening of play.` },
      { type: 'text', title: 'Streaks and shuffle bags', md: `Independent rolls have no memory. With a 20% drop on every kill, the chance of 10 kills in a row without it is 0.8 multiplied by itself 10 times: about 11%. One player in nine meets that drought. Players read long droughts as a broken game, even when the rate is exactly right.

A **shuffle bag** removes the long streaks:

1. Put one rare drop and four ordinary ones in a bag, and shuffle it.
2. Draw without putting anything back.
3. When the bag is empty, refill it and shuffle again.

Every 5 draws hold exactly one rare drop, so the longest possible wait is 8 draws. The shuffle itself is the **Fisher-Yates shuffle**: walk the list from the end, swapping each item with a random one at or before it.

A **pity timer** is a softer cousin: each miss raises the chance a little, and a hit resets it.` },
      { type: 'chart', title: 'How long players wait for a 1-in-5 drop', md: `The chance of going at least n kills in a row without the rare drop, for an independent 20% roll and for a shuffle bag of five.`, chart: { kind: 'line', x: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15], series: [{ name: 'Independent 20% roll', y: [1.0, 0.8, 0.64, 0.512, 0.4096, 0.3277, 0.2621, 0.2097, 0.1678, 0.1342, 0.1074, 0.0859, 0.0687, 0.055, 0.044, 0.0352] }, { name: 'Shuffle bag of 5', y: [1.0, 0.8, 0.6081, 0.4319, 0.28, 0.16, 0.0799, 0.0319, 0.008, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0] }], xLabel: 'Kills in a row without the rare drop', yLabel: 'Chance of waiting at least this long', yMin: 0, yMax: 1 }, after: `Both give one rare drop in five on average. With independent rolls, 3.5% of waits still last 15 kills or more. The bag never makes anyone wait more than 8, and long waits are rare even below that.

The roll is exact; the bag line comes from simulating a million draws with a fixed seed. Numbers from tools/charts/drop_streaks.py.` },
      { type: 'check', question: { type: 'mcq', q: 'A rare item drops with a 20% chance on every kill, independently. What is the chance of no drop in the next 3 kills?', options: ['About 51%', '40%', '60%', 'About 8%'], answer: 0, explain: 'Each kill misses with chance 0.8, so three misses in a row have chance 0.8 × 0.8 × 0.8 = 0.512.' } },
      { type: 'code', title: 'A loot table and a shuffle bag', lang: 'csharp', run: false, md: `LootTable's entries are edited in the Inspector, since LootEntry is marked [Serializable]. ShuffleBag is a plain [class](#/concept/cs-classes), not a script attached to an object, with its own seeded generator. Both System and UnityEngine have a class named Random, so the code names them in full.`, code: `using System;
using System.Collections.Generic;
using UnityEngine;

[Serializable]
public class LootEntry
{
    public string item;
    public float weight;
}

public class LootTable : MonoBehaviour
{
    [SerializeField] List<LootEntry> entries = new List<LootEntry>();

    public string Roll()
    {
        float total = 0f;
        foreach (LootEntry e in entries) total += e.weight;
        float roll = UnityEngine.Random.Range(0f, total);
        foreach (LootEntry e in entries)
        {
            if (roll < e.weight) return e.item;
            roll -= e.weight;
        }
        return entries[entries.Count - 1].item;     // only when the roll lands exactly on the total
    }
}

public class ShuffleBag<T>
{
    readonly List<T> items;
    readonly List<T> bag = new List<T>();
    readonly System.Random rng;

    public ShuffleBag(IEnumerable<T> contents, int seed)
    {
        items = new List<T>(contents);
        rng = new System.Random(seed);
    }

    public T Draw()
    {
        if (bag.Count == 0)
        {
            bag.AddRange(items);
            for (int i = bag.Count - 1; i > 0; i--)      // the Fisher-Yates shuffle
            {
                int j = rng.Next(i + 1);                  // from 0 to i
                (bag[i], bag[j]) = (bag[j], bag[i]);
            }
        }
        T next = bag[bag.Count - 1];
        bag.RemoveAt(bag.Count - 1);
        return next;
    }
}` }
    ],
    when: `- Use a weighted table for drops, spawns and anything that picks one of several results with chosen chances.
- Use a seed whenever a random result must be reproducible: generated levels, daily challenges, replays, bug reports.
- Use a shuffle bag or a pity timer when long streaks would feel unfair: rare drops, critical hits, card draws.`,
    pitfalls: `- Forgetting that Random.Range with whole numbers excludes the maximum: Random.Range(1, 6) never returns 6.
- Testing a roll with <= instead of <, so that every boundary belongs to the wrong slice.
- Judging a drop rate from a few dozen rolls: small samples wander far from the true rate.
- Sharing one generator between systems that must stay reproducible, so that a change in one shifts the rolls of the other.`,
    takeaways: [
      'Random.Range excludes the maximum for whole numbers and includes it for floats; a seed makes a sequence repeatable.',
      'A weighted table picks an item with chance weight / total, by walking through the weights with one roll.',
      'Independent rolls have no memory and produce long streaks; a shuffle bag caps them, and a pity timer shortens them.',
      'Players judge odds by feel, so test how randomness feels, not only whether the rates are right.'
    ],
    quiz: [
      { type: 'mcq', q: 'Which call rolls a six-sided die, from 1 to 6, in Unity?', options: ['Random.Range(1, 7)', 'Random.Range(1, 6)', 'Random.Range(0, 6)', 'Random.Range(1f, 6f)'], answer: 0, explain: 'With whole numbers the maximum is excluded, so 7 is needed to include 6. The float version would return fractions.' },
      { type: 'mcq', q: 'A table has the weights 70 for nothing, 25 for a potion and 5 for a gem. What is the chance of a gem?', options: ['5%', '25%', '5 in 70', '30%'], answer: 0, explain: 'The total is 70 + 25 + 5 = 100, so the gem has 5 / 100 = 5%.' },
      { type: 'tf', q: 'With the same seed, a pseudo-random generator gives the same sequence of numbers every time.', answer: true, explain: 'The numbers come from a formula started from the seed, so the same seed reproduces the same sequence.' },
      { type: 'fill', q: 'A drop has a 25% chance on every kill, independently. What is the chance, as a decimal, of missing it 2 kills in a row?', answer: ['0.5625', '.5625'], explain: 'Each kill misses with chance 0.75, and 0.75 × 0.75 = 0.5625.' },
      { type: 'mcq', q: 'A shuffle bag holds 1 rare item and 4 ordinary ones and is refilled when it is empty. What is the longest possible run of draws without the rare item?', options: ['8', '4', '5', 'There is no limit'], answer: 0, explain: 'The rare item can come first in one bag and last in the next, with 4 + 4 ordinary items in between.' },
      { type: 'multi', q: 'Which of these keep a run of misses from growing without limit? Select all that apply.', options: ['A shuffle bag', 'A pity timer that raises the chance after every miss', 'Rolling with a new seed every time', 'Raising the total weight of the table'], answer: [0, 1], explain: 'A bag guarantees a hit within a fixed number of draws, and a pity timer eventually makes a hit certain. New seeds and bigger totals leave every roll independent.' }
    ],
    problems: [
      {
        id: 'weighted-pick',
        title: 'Pick from a Weighted Table',
        difficulty: 'easy',
        prompt: `A loot table is a list of \`(item, weight)\` pairs. Write \`pick_weighted(table, roll)\` that returns the item a roll selects. The roll is a number from 0 up to, but not including, the sum of the weights.

Walk through the table in order: if the roll is less than the item's weight, return that item; otherwise subtract the weight and go on. An item with weight 0 can never be picked. If the roll is not below any weight (it can only happen through rounding), return the last item.

Example: with \`[("nothing", 60), ("common", 30), ("rare", 10)]\`, a roll of \`59.5\` returns \`"nothing"\` and a roll of \`60\` returns \`"common"\`.`,
        starter: `def pick_weighted(table, roll):
    for item, weight in table:
        if roll <= weight:                 # off by one at every boundary
            return item
        roll -= weight
    return table[-1][0]`,
        solution: `def pick_weighted(table, roll):
    for item, weight in table:
        if roll < weight:
            return item
        roll -= weight
    return table[-1][0]`,
        hints: ['Each item owns the part of the range from where the previous items end, up to (not including) that point plus its own weight.', 'A roll exactly equal to a weight has already passed that item: the test must be roll < weight.'],
        explain: `Subtracting the weights as you go is the same as comparing the roll with running totals, without building a second list. The strict < gives every item a slice exactly as wide as its weight, which makes the chances exactly weight / total; with <=, a weight-0 item could be picked and every boundary would belong to the wrong item.`,
        tests: [
          { call: 'pick_weighted([("nothing", 60), ("common", 30), ("rare", 10)], 59.5)', expect: '"nothing"' },
          { call: 'pick_weighted([("nothing", 60), ("common", 30), ("rare", 10)], 60)', expect: '"common"' },
          { name: 'the top of the range', call: 'pick_weighted([("nothing", 60), ("common", 30), ("rare", 10)], 99.9)', expect: '"rare"', hidden: true },
          { name: 'a weight of 0 is never picked', call: 'pick_weighted([("a", 0), ("b", 5)], 0)', expect: '"b"', hidden: true },
          { name: 'a single item', call: 'pick_weighted([("only", 3)], 2.5)', expect: '"only"', hidden: true },
          { name: 'equal weights', call: 'pick_weighted([("x", 1), ("y", 1), ("z", 1)], 2)', expect: '"z"', hidden: true }
        ]
      }
    ],
    refs: [
      { title: 'Random.Range (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/Random.Range.html', note: 'Whole numbers exclude the maximum; floats include it' },
      { title: 'Random.InitState (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/Random.InitState.html' },
      { title: 'System.Random class (.NET API reference)', url: 'https://learn.microsoft.com/en-us/dotnet/api/system.random' },
      { title: 'Fisher-Yates shuffle (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Fisher%E2%80%93Yates_shuffle' }
    ]
  },
  // =====================================================================================
  {
    id: 'transforms-hierarchy',
    branch: 'math',
    title: 'Transforms and Parent-Child Hierarchies',
    short: 'Hierarchies',
    level: 2,
    minutes: 35,
    prereqs: ['vectors', 'gameobjects-components'],
    tags: ['Transform', 'parent', 'child', 'hierarchy', 'local space', 'world space', 'localPosition', 'lossyScale', 'TransformPoint', 'InverseTransformPoint', 'SetParent', 'worldPositionStays', 'pivot', 'non-uniform scale'],
    summary: "Attach objects to each other, such as a turret on a tank, and work out where each part really is in the world. A child's position, rotation and scale are measured from its parent; TransformPoint and InverseTransformPoint convert between the two views.",
    why: `After this lesson you can build objects from moving parts, and place an effect exactly where you want it on them.

Think of a tank. Its turret turns with the tank, its barrel tilts with the turret, and the muzzle flash must appear at the end of the barrel wherever all three point. Unity handles this with parent-child hierarchies: move the parent, and its children follow.

Knowing how local space (measured from the parent) and world space (measured from the scene) relate tells you:

- where a child really is;
- why the numbers in its Inspector do not match its place in the world;
- whether to set position or localPosition.`,
    objectives: [
      'Explain local and world space, and read the Transform values of a child as relative to its parent',
      'Compute the world position of a child through a chain of parents, and convert points with TransformPoint and InverseTransformPoint',
      'Re-parent objects with SetParent and predict what worldPositionStays does'
    ],
    sections: [
      { type: 'text', title: 'Every Transform is relative to its parent', md: `Drag one object onto another in the Hierarchy and it becomes a **child**. From then on, the Position, Rotation and Scale in its Inspector are **local**: measured in its parent's space. In that space:

- the origin is the parent's pivot (the point its own position refers to);
- the axes are the parent's axes;
- the unit is the parent's scale.

A turret at local position (0, 1, 0) sits one unit above the tank's pivot, along the tank's own up axis, wherever the tank goes.

| Property | Measured in |
| --- | --- |
| \`localPosition\`, \`localRotation\`, \`localScale\` | the parent's space: what the Inspector shows |
| \`position\`, \`rotation\` | world space |
| \`lossyScale\` | world space, and read only |

An object without a parent has equal local and world values.` },
      { type: 'demo', title: 'A tank as a hierarchy', md: `The tank, its turret, its barrel and the muzzle point, each placed in its parent's space.`, demo: 'dg-hierarchy' },
      { type: 'text', title: 'From local to world', md: `To find where a point of a child is in the world, Unity applies the child's own local Transform first. Then it applies the parent's, then the grandparent's, up to the root, the object at the top with no parent. Each step does three things, always in this order:

$$ p_parent = position + rotation · (scale × p_local) $$
:::where
p_local — the point, measured in the child's space
scale — the child's local scale, multiplying each axis
rotation — the child's local rotation, turning the scaled point
position — the child's local position, moving it into the parent's space
p_parent — the same point, measured in the parent's space
:::

Repeat it with the parent's own values, then the grandparent's, until the root, and the result is the world position.

- \`transform.TransformPoint(p)\` does all of it in one call.
- \`InverseTransformPoint\` undoes it: it turns a world point into the object's local space. That is how an enemy can tell whether the player is on its left (negative local x) or in front of it (positive local z).` },
      { type: 'code', title: 'From local to world, one parent at a time', md: `The muzzle of a tank's barrel, taken up the chain in 2D: barrel, turret, tank.`, code: `import math

def to_parent(point, local_pos, angle_deg, scale):
    """Where a point given in a child's space lands in its parent's space (2-D, rotation around z)."""
    x, y = point[0] * scale, point[1] * scale                    # scale first
    a = math.radians(angle_deg)
    x, y = x * math.cos(a) - y * math.sin(a), x * math.sin(a) + y * math.cos(a)   # then rotate
    return (x + local_pos[0], y + local_pos[1])                  # then move

# local position, rotation in degrees and scale of each object, relative to its parent
barrel = ((0.0, 0.5), -30.0, 1.0)      # child of the turret
turret = ((0.0, 1.0), 0.0, 1.0)        # child of the tank
tank = ((3.0, 0.0), 90.0, 1.0)         # in the world

p = (2.0, 0.0)                         # the muzzle, 2 units along the barrel
for space, (pos, angle, scale) in [("turret", barrel), ("tank", turret), ("world", tank)]:
    p = to_parent(p, pos, angle, scale)
    print(f"in {space} space: ({p[0]:.2f}, {p[1]:.2f})")`, after: `Each step scales, turns and moves the point into the next space up:

1. The barrel's -30 degrees turns the muzzle to (1.73, -0.50) in the turret's space.
2. The turret only lifts it by 1, to (1.73, 0.50) in the tank's space.
3. The tank's 90 degree turn swings (1.73, 0.50) round to (-0.50, 1.73).
4. The tank's position moves it to (2.50, 1.73).`, predict: { type: 'mcq', q: 'A barrel is a child of a turret, which is a child of a tank. The tank stands at (3, 0), turned 90 degrees; the turret is at local (0, 1); the barrel at local (0, 0.5), turned -30 degrees. The muzzle is 2 units along the barrel. Where is it in the world?', options: ['(2.50, 1.73)', '(4.73, 0.50)', '(5.00, 1.50)', '(1.50, 2.00)'], answer: 0, explain: 'In the tank\'s space the muzzle is at (1.73, 0.50). Turning that by 90 degrees gives (-0.50, 1.73), and adding the tank\'s position gives (2.50, 1.73). (4.73, 0.50) forgets the tank\'s turn, and (1.50, 2.00) forgets the barrel\'s.', expect: ['in world space: (2.50, 1.73)'] } },
      { type: 'demo', title: 'Step through the chain', md: `The same calculation, one operation at a time. Choose how the tank and the barrel are turned and how large the turret is, then follow the muzzle point up the chain. The drawing shows the axes that each step's numbers are measured along.`, demo: 'walk-world-position' },
      { type: 'image', title: 'The tank in the Unity Editor', src: 'assets/images/unity/transforms-hierarchy-tank.png', alt: 'The Unity Editor with the tank hierarchy. The Hierarchy shows Tank holding Body and Turret, Turret holding TurretMesh and Barrel, and Barrel holding BarrelMesh and Muzzle. Muzzle is selected: its Inspector shows Position 2, 0, 0, and the Console shows Muzzle world position (2.50, 1.73, 0.00).', after: `The same chain built in Unity and seen from the front, so that turns around z happen in the picture's plane. The Hierarchy shows the nesting:

- Body and Turret are children of Tank;
- TurretMesh and Barrel are children of Turret;
- BarrelMesh and Muzzle are children of Barrel.

The Inspector shows the Muzzle's local position, (2, 0, 0). The Console, which logged \`muzzle.position\`, shows its world position, (2.50, 1.73, 0.00): the result of the Python sample.

With the toolbar set to Local, the Move tool's arrows follow the Muzzle's own axes, which the tank and the barrel have turned by 60 degrees in all. Only the shapes are scaled (Body, TurretMesh and BarrelMesh), and none of them has children. So the chain keeps the lesson's numbers, and nothing is skewed.` },
      { type: 'text', title: 'Re-parenting and worldPositionStays', md: `\`SetParent\` gives an object a new parent. Its second argument, worldPositionStays, decides what is kept:

- \`child.SetParent(newParent)\` keeps the child where it is in the world, and changes its local values to match the new parent. A sword picked up from the floor stays where it lay until you move it.
- \`SetParent(newParent, false)\` keeps the local values instead, so the object jumps to the same place relative to its new parent. This is the usual choice when you attach a sword to a hand and want it in the grip at once.

:::warn
Scale a parent unevenly, such as (2, 1, 1), and rotate one of its children, and the child is skewed. Its world shape is no longer a scaled box but a slanted one, which no position, rotation and scale can describe. Keep uneven scale on objects without children, such as the mesh of a wall, not on parents.
:::` },
      { type: 'code', title: 'Local and world space in scripts', lang: 'csharp', run: false, md: `The muzzle's world position and rotation already include every parent above it. InverseTransformPoint tells an object where the player is from its own point of view. SetParent with false snaps an item into a hand.`, code: `using UnityEngine;

public class MuzzleFlash : MonoBehaviour
{
    [SerializeField] Transform muzzle;          // a child at the end of the barrel
    [SerializeField] GameObject flashPrefab;

    public void Fire() => Instantiate(flashPrefab, muzzle.position, muzzle.rotation);
}

public class SideCheck : MonoBehaviour
{
    [SerializeField] Transform player;

    // The player's position in this object's own space: negative x is to its left, positive z in front.
    public bool PlayerOnLeft => transform.InverseTransformPoint(player.position).x < 0f;
    public bool PlayerAhead => transform.InverseTransformPoint(player.position).z > 0f;
}

public class Holder : MonoBehaviour
{
    [SerializeField] Transform hand;

    public void Grab(Transform item)
    {
        item.SetParent(hand, false);              // keep the local values: snap into the hand
        item.localPosition = Vector3.zero;
        item.localRotation = Quaternion.identity;
    }
}` },
      { type: 'check', question: { type: 'mcq', q: 'A child sits at local position (0, 2, 0). Its parent is at world position (5, 0, 0), not rotated, with scale (1, 3, 1). Where is the child in the world?', options: ['(5, 6, 0)', '(5, 2, 0)', '(0, 6, 0)', '(15, 2, 0)'], answer: 0, explain: 'The parent\'s scale stretches the local position to (0, 6, 0), and its position moves it to (5, 6, 0).' } }
    ],
    when: `- Parent objects that move together: a turret on a tank, a weapon in a hand, the parts of a door.
- Use TransformPoint and TransformDirection to place effects and projectiles at points of a moving object.
- Use InverseTransformPoint to ask where something is from an object's own point of view: left or right, ahead or behind.`,
    pitfalls: `- Setting position when you meant localPosition, or the other way round, on a child.
- Scaling a parent unevenly and rotating its children, which skews them.
- Forgetting that SetParent keeps the world position by default; pass false to keep the local values.
- Reading a child's Inspector values as world values.`,
    takeaways: [
      'A child\'s Inspector values are local: measured in its parent\'s space.',
      'Local to parent space is scale, then rotation, then position; repeating it up the chain gives the world position.',
      'TransformPoint goes from local to world, and InverseTransformPoint from world to local.',
      'SetParent keeps the world position unless you pass false, which keeps the local values.'
    ],
    quiz: [
      { type: 'mcq', q: 'What do the Position values in the Inspector of a child object measure?', options: ['Its position in its parent\'s space', 'Its position in the world', 'Its distance to the camera', 'Its position on the screen'], answer: 0, explain: 'A child shows local values: relative to its parent\'s pivot, axes and scale.' },
      { type: 'order', q: 'Put the operations that take a point from a child\'s space into its parent\'s space in order.', items: ['Multiply by the child\'s local scale', 'Turn by the child\'s local rotation', 'Add the child\'s local position'], explain: 'Scale, then rotate, then move: the same order Unity uses for every object.' },
      { type: 'mcq', q: 'Which call turns a world point into an object\'s local space?', options: ['transform.InverseTransformPoint(p)', 'transform.TransformPoint(p)', 'transform.TransformDirection(p)', 'transform.Translate(p)'], answer: 0, explain: 'TransformPoint goes from local to world, InverseTransformPoint the other way.' },
      { type: 'tf', q: 'item.SetParent(hand) keeps the item where it is in the world.', answer: true, explain: 'By default worldPositionStays is true, so Unity changes the local values to keep the world position. SetParent(hand, false) keeps the local values.' },
      { type: 'fill', q: 'A parent at world position (3, 0, 0) is not rotated and has a scale of 2. Its child is at local position (1, 0, 0). What is the child\'s world x?', answer: ['5'], explain: 'Scale first: 1 × 2 = 2, then move: 3 + 2 = 5.' },
      { type: 'mcq', q: 'An enemy computes transform.InverseTransformPoint(player.position) and gets (-2, 0, 5). Where is the player?', options: ['In front of it, to its left', 'Behind it, to its right', 'In front of it, to its right', 'Directly above it'], answer: 0, explain: 'In the enemy\'s own space, negative x is to its left and positive z in front of it.' }
    ],
    problems: [
      {
        id: 'world-position-chain',
        title: 'Up the Parent Chain',
        difficulty: 'medium',
        prompt: `In a 2D game every object has a local position \`(x, y)\`, a rotation in degrees (counter-clockwise, around z) and a uniform scale, all relative to its parent. Write \`world_position(chain, point)\`:

- \`chain\` lists the objects from the root (an object with no parent) down to the object itself, each as \`((x, y), angle, scale)\`;
- \`point\` is a point in the last object's space.

Return the point's world position \`(x, y)\`. Apply the last object first: scale the point, rotate it, then add the local position; then do the same with its parent, and so on up to the root. An empty chain returns the point as it is.

Example: \`world_position([((5, 0), 0, 1)], (1, 2))\` returns \`(6, 2)\`, and \`world_position([((0, 0), 90, 2)], (1, 0))\` returns \`(0, 2)\`.`,
        starter: `import math

def world_position(chain, point):
    x, y = point
    for (px, py), angle, scale in chain:             # starts at the root: the wrong end
        x, y = x * scale, y * scale
        a = math.radians(angle)
        x, y = x * math.cos(a) - y * math.sin(a), x * math.sin(a) + y * math.cos(a)
        x, y = x + px, y + py
    return (x, y)`,
        solution: `import math

def world_position(chain, point):
    x, y = point
    for (px, py), angle, scale in reversed(chain):
        x, y = x * scale, y * scale
        a = math.radians(angle)
        x, y = x * math.cos(a) - y * math.sin(a), x * math.sin(a) + y * math.cos(a)
        x, y = x + px, y + py
    return (x, y)`,
        hints: ['The point starts in the space of the last object in the list, so that object is applied first: loop over reversed(chain).', 'Turning (x, y) by an angle a gives (x cos a - y sin a, x sin a + y cos a).'],
        explain: `Each step converts the point from one space into the next one up, so the order is fixed: the innermost object first, the root last, and inside each step scale, rotation and translation. Unity stores the result of the whole chain as a 4 by 4 matrix per object, localToWorldMatrix, which is what TransformPoint multiplies by.`,
        tests: [
          { call: 'world_position([((5, 0), 0, 1)], (1, 2))', expect: '(6, 2)' },
          { call: 'world_position([((0, 0), 90, 2)], (1, 0))', expect: '(0, 2)' },
          { name: 'the tank, turret and barrel', call: 'world_position([((3, 0), 90, 1), ((0, 1), 0, 1), ((0, 0.5), -30, 1)], (2, 0))', expect: '(2.5, math.sqrt(3))', hidden: true },
          { name: 'a scaled child', call: 'world_position([((1, 1), 0, 1), ((2, 0), 0, 3)], (1, 0))', expect: '(6, 1)', hidden: true },
          { name: 'no parents at all', call: 'world_position([], (4, 5))', expect: '(4, 5)', hidden: true }
        ]
      }
    ],
    refs: [
      { title: 'Transforms (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/class-Transform.html' },
      { title: 'Transform.TransformPoint (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/Transform.TransformPoint.html' },
      { title: 'Transform.InverseTransformPoint (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/Transform.InverseTransformPoint.html' },
      { title: 'Transform.SetParent (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/Transform.SetParent.html', note: 'What worldPositionStays does' }
    ]
  },
  // =====================================================================================
  {
    id: 'rotations-quaternions',
    branch: 'math',
    title: 'Rotations and Quaternions',
    short: 'Quaternions',
    level: 2,
    minutes: 40,
    prereqs: ['transforms-hierarchy', 'trig-aiming'],
    tags: ['rotation', 'quaternion', 'Euler angles', 'yaw', 'pitch', 'roll', 'gimbal lock', 'Quaternion.Euler', 'AngleAxis', 'LookRotation', 'Slerp', 'RotateTowards', 'eulerAngles', 'multiplication order'],
    summary: 'Euler angles describe a rotation as three turns, yaw, pitch and roll: easy to read, but prone to gimbal lock and poor at interpolation. Unity stores rotations as quaternions: build them with Quaternion.Euler, AngleAxis or LookRotation, combine them by multiplying in the right order, and turn smoothly with Slerp or RotateTowards.',
    why: `Every object's rotation in Unity is a quaternion, four numbers that almost nobody reads directly. You rarely need the numbers, but you need the rules: which order rotations combine in, why turning by lerping Euler angles takes a strange path, and why an aircraft that pitches straight up can no longer tell yaw from roll. With them, aiming, steering and camera code stop producing jitter, spins and sudden flips.`,
    objectives: [
      'Build rotations with Quaternion.Euler, AngleAxis and LookRotation, and rotate directions with rotation * direction',
      'Predict the result of combining rotations, knowing that the order of multiplication matters',
      'Explain gimbal lock, and turn smoothly between rotations with Slerp or RotateTowards instead of lerping Euler angles'
    ],
    sections: [
      { type: 'text', title: 'Euler angles: three turns', md: `The Rotation field in the Inspector shows **Euler angles**: three turns around the x, y and z axes. For a character or a plane they have names:

| Axis | Turn | Example |
| --- | --- | --- |
| y | **yaw**: turning left and right | a turret tracking a target |
| x | **pitch**: tipping the nose up and down | aiming a barrel |
| z | **roll**: tilting sideways | a plane banking |

The order matters: Unity applies the z turn first, then x, then y, the order its documentation calls ZXY. Euler angles are easy to read and to type, which is why the Inspector shows them, but they have two problems: gimbal lock, and strange paths when you interpolate them.` },
      { type: 'demo', title: 'Yaw, pitch, roll and gimbal lock', md: `Set the three angles and watch the arrow and its up direction. Then set pitch to 90 and try yaw and roll.`, demo: 'gimbal' },
      { type: 'code', title: 'Three settings, one rotation', md: `Quaternion.Euler built by hand, a turn around z, then x, then y, and Quaternion.Angle, which measures how far apart two rotations really are.`, code: `import math

def axis_angle(axis, deg):
    h = math.radians(deg) / 2
    return (math.cos(h), axis[0] * math.sin(h), axis[1] * math.sin(h), axis[2] * math.sin(h))

def mul(a, b):
    aw, ax, ay, az = a
    bw, bx, by, bz = b
    return (aw * bw - ax * bx - ay * by - az * bz, aw * bx + ax * bw + ay * bz - az * by,
            aw * by - ax * bz + ay * bw + az * bx, aw * bz + ax * by - ay * bx + az * bw)

def euler(x, y, z):                              # Quaternion.Euler(x, y, z): around z, then x, then y
    return mul(axis_angle((0, 1, 0), y), mul(axis_angle((1, 0, 0), x), axis_angle((0, 0, 1), z)))

def angle_between(a, b):                         # Quaternion.Angle(a, b)
    d = min(1.0, abs(sum(p * q for p, q in zip(a, b))))
    return round(math.degrees(2 * math.acos(d)), 1) + 0.0

print("Euler(90, 30, 0) and Euler(90, 0, -30):", angle_between(euler(90, 30, 0), euler(90, 0, -30)), "degrees apart")
print("Euler(90, 30, 0) and Euler(90, 50, 20):", angle_between(euler(90, 30, 0), euler(90, 50, 20)), "degrees apart")
print("Euler(0, 30, 0) and Euler(0, 0, -30):  ", angle_between(euler(0, 30, 0), euler(0, 0, -30)), "degrees apart")`, after: `With the pitch at 90 degrees, yaw and roll turn around the same world axis, so Euler(90, 30, 0), Euler(90, 0, -30) and Euler(90, 50, 20) are one and the same rotation: only yaw minus roll matters, and one of the three controls has been lost. That is **gimbal lock**. With the pitch at 0, the same yaw and roll are 42.2 degrees apart, as they should be.` },
      { type: 'text', title: 'Quaternions: one turn around one axis', md: `A **quaternion** describes a rotation as a single turn by an angle around an axis, packed into four numbers:

$$ q = (cos(θ / 2), sin(θ / 2) · axis) $$
:::where
q — the quaternion: four numbers, w first, then x, y and z
θ — "theta": the angle of the turn
axis — the axis of the turn, a direction of length 1
:::

You never need to type the four numbers: Unity builds them for you.

| Build it with | Gives |
| --- | --- |
| \`Quaternion.Euler(x, y, z)\` | the rotation of these Euler angles |
| \`Quaternion.AngleAxis(angle, axis)\` | a turn of angle degrees around axis |
| \`Quaternion.LookRotation(forward, up)\` | the rotation that faces forward, with up as its up |
| \`Quaternion.identity\` | no rotation at all |

Quaternions have no gimbal lock, and they interpolate along the shortest arc.` },
      { type: 'text', title: 'Combining rotations: order matters', md: `Multiplying two quaternions combines their turns, and multiplying a quaternion by a direction turns the direction:

- \`rotation * direction\` turns a direction: \`transform.rotation * Vector3.forward\` is where the object faces, the same as \`transform.forward\`.
- \`a * b\` applies **b first, then a**. The order changes the result: a quarter turn around y followed by a quarter turn around x is not the same as the reverse.
- \`transform.rotation *= Quaternion.Euler(0, 90, 0)\` turns an object around its own up axis, while \`transform.rotation = Quaternion.Euler(0, 90, 0) * transform.rotation\` turns it around the world's up axis.` },
      { type: 'code', title: 'Order matters', md: `Quaternions as (w, x, y, z) tuples, multiplied the way Unity multiplies them, and the forward direction turned two ways.`, code: `import math

def axis_angle(axis, deg):                       # Quaternion.AngleAxis(deg, axis), stored as (w, x, y, z)
    h = math.radians(deg) / 2
    return (math.cos(h), axis[0] * math.sin(h), axis[1] * math.sin(h), axis[2] * math.sin(h))

def mul(a, b):                                   # a * b: b first, then a
    aw, ax, ay, az = a
    bw, bx, by, bz = b
    return (aw * bw - ax * bx - ay * by - az * bz, aw * bx + ax * bw + ay * bz - az * by,
            aw * by - ax * bz + ay * bw + az * bx, aw * bz + ax * by - ay * bx + az * bw)

def rotate(q, v):                                # C#: q * v
    w, x, y, z = mul(mul(q, (0.0,) + tuple(v)), (q[0], -q[1], -q[2], -q[3]))
    return tuple(round(c, 2) + 0.0 for c in (x, y, z))

yaw = axis_angle((0, 1, 0), 90)                  # turn right, around y
pitch = axis_angle((1, 0, 0), 90)                # tip the nose down, around x
forward = (0, 0, 1)
print("yaw alone:      ", rotate(yaw, forward))
print("yaw, then pitch:", rotate(mul(pitch, yaw), forward))
print("pitch, then yaw:", rotate(mul(yaw, pitch), forward))`, after: `The yaw turns forward to (1, 0, 0), and a turn around x leaves a direction along x where it is. The other order first tips forward down to (0, -1, 0), and a turn around y leaves that one alone. The same two turns in two orders give two different results.`, predict: { type: 'mcq', q: 'The forward direction (0, 0, 1) is turned 90 degrees around the y axis, then 90 degrees around the x axis, both world axes. Where does it point?', options: ['(1, 0, 0)', '(0, -1, 0)', '(0, 1, 0)', '(-1, 0, 0)'], answer: 0, explain: 'The yaw turns (0, 0, 1) to (1, 0, 0). A turn around the x axis does not move a direction that lies along x.', expect: ['yaw, then pitch: (1.0, 0.0, 0.0)'] } },
      { type: 'text', title: 'Turning smoothly', md: `To turn from one rotation to another over time, use **Quaternion.Slerp(a, b, t)**, which moves along the shortest arc at a steady angular speed, or **Quaternion.RotateTowards(current, target, maxDegrees)**, which turns by at most maxDegrees per call: with the turn speed times Time.deltaTime as maxDegrees, it turns at a fixed speed in degrees per second.

Lerping the three Euler angles instead is a common mistake: the object turns further than it needs to, at an uneven speed, and near gimbal lock it can wobble or flip.` },
      { type: 'chart', title: 'Turning in ten equal steps', md: `From Euler angles (0, 0, 0) to (89, 90, 90) in ten steps, the real angle turned in each step: lerping the Euler angles, and Slerp between the two quaternions.`, chart: { kind: 'line', x: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], series: [{ name: 'Lerping the Euler angles', y: [15.1, 14.26, 13.39, 12.53, 11.68, 10.89, 10.18, 9.58, 9.15, 8.91] }, { name: 'Slerp', y: [9.0, 9.0, 9.0, 9.0, 9.0, 9.0, 9.0, 9.0, 9.0, 9.0] }], xLabel: 'Step', yLabel: 'Degrees turned in the step', yMin: 0, yMax: 16 }, after: `The two rotations are only 90 degrees apart, and Slerp turns 9 degrees in every step. Lerping the Euler angles turns 15.1 degrees in the first step and 8.9 in the last, 115.7 degrees in all: a longer path at an uneven speed, because the start of the path passes close to gimbal lock. Numbers from tools/charts/euler_vs_slerp.py.` },
      { type: 'code', title: 'Turning towards a target', lang: 'csharp', run: false, md: `A homing missile that always flies the way it faces and turns towards its target at a limited speed.`, code: `using UnityEngine;

public class HomingMissile : MonoBehaviour
{
    [SerializeField] Transform target;
    [SerializeField] float speed = 12f;          // units per second
    [SerializeField] float turnSpeed = 120f;     // degrees per second

    void Update()
    {
        if (target != null)
        {
            Vector3 toTarget = target.position - transform.position;
            if (toTarget.sqrMagnitude > 0.0001f)
            {
                Quaternion wanted = Quaternion.LookRotation(toTarget, Vector3.up);
                transform.rotation = Quaternion.RotateTowards(transform.rotation, wanted, turnSpeed * Time.deltaTime);
            }
        }
        transform.position += transform.forward * speed * Time.deltaTime;
    }
}` },
      { type: 'check', question: { type: 'mcq', q: 'Which line turns an object 90 degrees around its own up axis?', options: ['transform.rotation *= Quaternion.Euler(0, 90, 0);', 'transform.rotation = Quaternion.Euler(0, 90, 0) * transform.rotation;', 'transform.eulerAngles.y += 90;', 'transform.rotation.y += 90;'], answer: 0, explain: 'Multiplying on the right applies the new turn first, in the object\'s own space. Multiplying on the left turns around the world axis, and the last two lines do not compile: eulerAngles and rotation are properties that return copies of structs.' } }
    ],
    when: `- Use Quaternion.Euler to set rotations from angles a designer typed, and LookRotation to face a direction.
- Use RotateTowards for turning at a fixed speed and Slerp for turning over a fixed time.
- Multiply rotations to combine them, minding the order: on the right for the object's own axes, on the left for world axes.`,
    pitfalls: `- Lerping Euler angles to turn: an uneven path, and flips near gimbal lock.
- Changing the x, y, z or w of a quaternion by hand: they are not angles.
- Reading transform.eulerAngles and expecting the values you typed: Unity may return an equivalent set, such as 180 instead of -180.
- Multiplying in the wrong order, so that an object turns around the world axis instead of its own.`,
    takeaways: [
      'Euler angles are three turns, applied in Unity in the order z, x, y; at pitch 90 yaw and roll merge: gimbal lock.',
      'A quaternion is one turn around one axis; build it with Euler, AngleAxis or LookRotation instead of typing numbers.',
      'a * b applies b first, then a; rotation * direction turns a direction.',
      'Slerp and RotateTowards turn along the shortest arc at a steady speed; lerping Euler angles does not.'
    ],
    quiz: [
      { type: 'mcq', q: 'Which turn is the yaw?', options: ['Turning left and right, around the y axis', 'Tipping the nose up and down, around the x axis', 'Tilting sideways, around the z axis', 'Moving forward'], answer: 0, explain: 'Yaw is around the vertical y axis, pitch around x and roll around z.' },
      { type: 'mcq', q: 'In Unity, what does a * b do when a and b are quaternions?', options: ['Applies b first, then a', 'Applies a first, then b', 'Averages the two rotations', 'Adds their Euler angles'], answer: 0, explain: 'The rotation on the right is applied first. Swapping the order generally gives a different rotation.' },
      { type: 'tf', q: 'Lerping each of the three Euler angles separately gives the shortest, steady turn between two rotations.', answer: false, explain: 'It usually turns further, at an uneven speed. Slerp follows the shortest arc at a steady angular speed.' },
      { type: 'mcq', q: 'Which call gives the rotation that faces a direction d?', options: ['Quaternion.LookRotation(d)', 'Quaternion.Euler(d)', 'Quaternion.AngleAxis(d)', 'Quaternion.identity * d'], answer: 0, explain: 'LookRotation builds the rotation whose forward points along d. Euler(d) would read d as three angles.' },
      { type: 'fill', q: 'Quaternion.RotateTowards is called every frame with 90 * Time.deltaTime as maxDegrees. How many degrees can it turn in half a second?', answer: ['45'], explain: '90 degrees per second for 0.5 seconds is 45 degrees, whatever the frame rate.' },
      { type: 'mcq', q: 'An aircraft pitches its nose straight up, 90 degrees. What goes wrong with its Euler angles?', options: ['Yaw and roll now turn around the same axis, so one control is lost', 'The rotation can no longer be stored', 'The aircraft turns upside down', 'The pitch can no longer change'], answer: 0, explain: 'At pitch 90 the yaw and roll axes line up: gimbal lock. A quaternion has no such problem.' }
    ],
    problems: [
      {
        id: 'quaternion-rotate-vector',
        title: 'Rotate a Vector with a Quaternion',
        difficulty: 'medium',
        prompt: `Write \`rotate_vector(axis, angle_deg, v)\` that turns the vector \`v\` by \`angle_deg\` degrees around \`axis\` (a direction of length 1), as \`Quaternion.AngleAxis(angle, axis) * v\` does in Unity. Return a tuple \`(x, y, z)\`.

Build the quaternion q = (w, x, y, z) = (cos(θ/2), sin(θ/2) · axis), then compute q · (0, v) · conjugate(q), where conjugate(q) = (w, -x, -y, -z), and return the x, y and z of the result. (Any other correct method, such as Rodrigues' formula, is fine too.)

Example: \`rotate_vector((0, 1, 0), 90, (0, 0, 1))\` returns \`(1, 0, 0)\`, up to rounding.`,
        starter: `import math

def rotate_vector(axis, angle_deg, v):
    a = math.radians(angle_deg)                       # a turn around z, whatever the axis
    return (v[0] * math.cos(a) - v[1] * math.sin(a), v[0] * math.sin(a) + v[1] * math.cos(a), v[2])`,
        solution: `import math

def rotate_vector(axis, angle_deg, v):
    h = math.radians(angle_deg) / 2
    w, x, y, z = math.cos(h), axis[0] * math.sin(h), axis[1] * math.sin(h), axis[2] * math.sin(h)
    vx, vy, vz = v
    # q * v * conjugate(q), written out
    tw = -x * vx - y * vy - z * vz
    tx = w * vx + y * vz - z * vy
    ty = w * vy + z * vx - x * vz
    tz = w * vz + x * vy - y * vx
    return (tx * w - tw * x - ty * z + tz * y,
            ty * w - tw * y - tz * x + tx * z,
            tz * w - tw * z - tx * y + ty * x)`,
        hints: ['Write a helper that multiplies two quaternions (w, x, y, z), as in the lesson, then compute mul(mul(q, (0, vx, vy, vz)), conjugate).', 'The rotated vector is the x, y and z of the final quaternion; its w is 0, up to rounding.'],
        explain: `The sandwich q · v · conjugate(q) is how every quaternion rotation of a vector works: the half angles in q add up to the full angle, which is why the formula halves θ. Unity's q * v operator does the same arithmetic, written out much as in the solution, so turning a vector costs only a few dozen multiplications.`,
        tests: [
          { call: 'rotate_vector((0, 1, 0), 90, (0, 0, 1))', expect: '(1, 0, 0)' },
          { call: 'rotate_vector((1, 0, 0), 90, (0, 0, 1))', expect: '(0, -1, 0)' },
          { name: 'a half turn', call: 'rotate_vector((0, 0, 1), 180, (1, 0, 0))', expect: '(-1, 0, 0)', hidden: true },
          { name: 'no turn at all', call: 'rotate_vector((0, 0, 1), 0, (3, 4, 5))', expect: '(3, 4, 5)', hidden: true },
          { name: 'a quarter turn around z', call: 'rotate_vector((0, 0, 1), 90, (1, 0, 0))', expect: '(0, 1, 0)', hidden: true },
          { name: 'a slanted axis', call: 'rotate_vector((1 / math.sqrt(3), 1 / math.sqrt(3), 1 / math.sqrt(3)), 120, (1, 0, 0))', expect: '(0, 1, 0)', hidden: true }
        ]
      }
    ],
    refs: [
      { title: 'Quaternion (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/Quaternion.html' },
      { title: 'Quaternion.Euler (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/Quaternion.Euler.html', note: 'Rotations are applied in ZXY order' },
      { title: 'Quaternion.RotateTowards (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/Quaternion.RotateTowards.html' },
      { title: 'Quaternion and Euler rotations in Unity (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/QuaternionAndEulerRotationsInUnity.html' },
      { title: 'Gimbal lock (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Gimbal_lock' }
    ]
  }
  ]);
})(typeof globalThis !== 'undefined' ? globalThis : window);
