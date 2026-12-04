/* Physics: colliders, rigidbodies, raycasts and joints. Lessons for Unity 6.4 (6000.4); see docs/COURSE_PLAN.md. */
(function (global) {
  const MLA = (global.MLA = global.MLA || {});

  MLA.content.add([
  // =====================================================================================
  {
    id: 'collisions',
    branch: 'physics',
    title: 'Collision Detection Basics',
    short: 'Collisions',
    level: 1,
    minutes: 40,
    prereqs: ['vectors'],
    tags: ['collision', 'collider', 'aabb', 'bounding box', 'circle', 'overlap', 'trigger', 'tunneling', 'continuous collision detection', 'broad phase', 'sort and sweep', 'sweep and prune', 'unity'],
    summary: 'Find out how a game decides whether two things touch, such as a player and a coin, or a bullet and a wall. You will test simple shapes for overlap, avoid testing every pair of objects, and stop fast bullets from passing through thin walls.',
    why: `Picking up a coin, landing on a platform, being hit by a bullet: most gameplay starts with the question "do these two things touch?" Engines answer it thousands of times per frame, so the tests must be cheap.

Knowing how they work explains the shapes you give objects for physics in Unity. It also explains strange bugs, such as bullets passing through walls, that appear when those shapes are misused.`,
    objectives: [
      'Test two circles (or spheres) for overlap without a square root',
      'Test two axis-aligned boxes for overlap, axis by axis',
      'Explain how sort and sweep avoids testing every pair',
      'Explain tunneling and how continuous collision detection prevents it'
    ],
    sections: [
      { type: 'text', title: 'Simple shapes stand in for complex ones', md: `A character model may have thousands of triangles, but its **collider**, the shape that physics tests, is usually a capsule, a sphere or a box. Testing simple shapes is fast, and players rarely notice the difference. Two tests cover most cases.

**Circles (and spheres)** overlap when the distance between their centres is at most the sum of their radii. Comparing squared values avoids the square root:

$$ (x₁ − x₂)² + (y₁ − y₂)² ≤ (r₁ + r₂)² $$
:::where
x₁, y₁ — the centre of the first circle (x₂, y₂: of the second)
r₁, r₂ — the two radii
:::

**Axis-aligned boxes** (AABBs: boxes whose sides are parallel to the axes) overlap when their extents overlap on *every* axis. On the x axis, box a spans from its minimum to its maximum x. The two spans overlap when each box starts before the other ends. A gap on any single axis means no collision.` },
      { type: 'code', title: 'Two tests', code: `def circles_touch(c1, r1, c2, r2):
    dx, dy = c1[0] - c2[0], c1[1] - c2[1]
    return dx * dx + dy * dy <= (r1 + r2) ** 2      # no square root needed

def boxes_overlap(a, b):
    # a box is (min_x, min_y, max_x, max_y)
    return a[0] <= b[2] and b[0] <= a[2] and a[1] <= b[3] and b[1] <= a[3]

print("circles 1.5 apart, radii 1.0 and 0.6:", circles_touch((0, 0), 1.0, (1.5, 0), 0.6))
print("circles 5 apart, radii 1.0 and 2.0:  ", circles_touch((0, 0), 1.0, (3, 4), 2.0))
print("boxes sharing a corner region:       ", boxes_overlap((0, 0, 2, 2), (1, 1, 3, 3)))
print("boxes with a gap on the x axis:      ", boxes_overlap((0, 0, 2, 2), (2.5, 0, 4, 2)))`, after: `The first circles are 1.5 apart with radii adding up to 1.6, so they touch. The last boxes overlap on y but leave a gap from 2 to 2.5 on x, which is enough to rule out a collision.` },
      { type: 'check', question: { type: 'mcq', q: 'Box a spans x from 0 to 2 and y from 0 to 2. Box b spans x from 1 to 3 and y from 5 to 6. Do they overlap?', options: ['No: they leave a gap on the y axis', 'Yes: they overlap on the x axis', 'Yes: they are the same size', 'It cannot be told without their areas'], answer: 0, explain: 'Overlap needs every axis. Their x spans overlap (1 to 2), but on y one ends at 2 and the other starts at 5.' } },
      { type: 'text', title: 'Too many pairs: the broad phase', md: `With n objects there are this many pairs to test:

$$ pairs = n(n − 1) / 2 $$
:::where
n — the number of objects
pairs — the number of different pairs of objects
:::

Ten crates make 45 pairs; a thousand make almost half a million. Most of those pairs are far apart, so engines test in two phases:

- a cheap **broad phase** throws out the pairs that cannot touch;
- the exact test, the **narrow phase**, runs only on the pairs that remain.

A classic broad phase is **sort and sweep**. Sort the boxes by their left edge, then visit them from left to right, keeping a list of *active* boxes: the ones the sweep is still inside.

1. Take the next box. Drop every active box whose right edge lies before this box's left edge: it cannot touch this box, nor any later box, since those start even further right.
2. The boxes still active overlap the new box on x, so test only y against each of them.
3. Add the new box to the active list.

Unity's 3D physics uses broad phases of this kind. The Physics page of the Project Settings lists Sweep and Prune, another name for the same idea, among its Broadphase Type choices.` },
      { type: 'code', title: 'Sort and sweep in Python', md: `Two hundred crates of size 1 by 1 lie scattered in a 40 by 40 room. Both functions look for every overlapping pair and count the exact tests they make.`, code: `import random

def overlap(a, b):                        # a box is (min_x, min_y, max_x, max_y)
    return a[0] <= b[2] and b[0] <= a[2] and a[1] <= b[3] and b[1] <= a[3]

def every_pair(boxes):
    tests, hits = 0, []
    for i in range(len(boxes)):
        for j in range(i + 1, len(boxes)):
            tests += 1
            if overlap(boxes[i], boxes[j]):
                hits.append((i, j))
    return tests, hits

def sort_and_sweep(boxes):
    order = sorted(range(len(boxes)), key=lambda i: boxes[i][0])    # by left edge
    active, tests, hits = [], 0, []
    for i in order:
        active = [j for j in active if boxes[j][2] >= boxes[i][0]]   # drop boxes that end before i starts
        for j in active:                                              # these all overlap box i on x
            tests += 1
            if boxes[i][1] <= boxes[j][3] and boxes[j][1] <= boxes[i][3]:
                hits.append((min(i, j), max(i, j)))
        active.append(i)
    return tests, sorted(hits)

rng = random.Random(4)
boxes = []
for _ in range(200):                      # 200 crates, 1 by 1, in a 40 by 40 room
    x, y = rng.uniform(0, 39), rng.uniform(0, 39)
    boxes.append((x, y, x + 1, y + 1))

t1, h1 = every_pair(boxes)
t2, h2 = sort_and_sweep(boxes)
print("every pair:     ", t1, "tests,", len(h1), "overlapping pairs")
print("sort and sweep: ", t2, "tests,", len(h2), "overlapping pairs")
print("the same pairs: ", h1 == h2)`, after: `Both methods find the same 58 pairs. The sweep makes 1053 exact tests instead of 19 900, because it only ever compares boxes that already overlap on x.` },
      { type: 'chart', title: 'Exact tests: every pair against sort and sweep', md: `The same experiment for 10 to 3000 boxes, always with one box per 8 square units on average.`, chart: { kind: 'line', x: [10, 30, 100, 300, 1000, 3000], series: [{ name: 'Every pair', y: [45, 435, 4950, 44850, 499500, 4498500] }, { name: 'Sort and sweep', y: [9, 48, 366, 1795, 11152, 58325] }], xLabel: 'Number of boxes', yLabel: 'Exact overlap tests', xLog: true, yLog: true }, after: `Both axes are logarithmic: the same distance along an axis always multiplies the value by the same amount. Ten times more boxes means about a hundred times more pairs, but only about thirty times more sweep tests. At 3000 boxes, the sweep makes 77 times fewer tests. Numbers from tools/charts/collision_pairs.py.` },
      { type: 'demo', title: 'Step through sort and sweep', md: `Follow the sweep over eight crates, one box at a time. You can also load your own data: each row of two numbers becomes the centre of a box.`, demo: 'walk-sort-sweep' },
      { type: 'check', question: { type: 'mcq', q: 'During a sweep, the next box starts at x = 7. An active box spans x from 4 to 6.5. What happens to it?', options: ['It leaves the active list: it cannot touch this box or any later one', 'It is tested against the new box on y', 'It stays active, because it started earlier', 'The sweep starts again from the left'], answer: 0, explain: 'It ends at 6.5, before the new box starts at 7, and every later box starts at 7 or further right. No box still to come can overlap it.' } },
      { type: 'text', title: 'Tunneling: when fast objects skip a wall', md: `Collision tests look at positions **at the end of each step**. A bullet that moves 30 units per step can be in front of a 1-unit wall at one step, and behind it at the next, without ever being inside it. This is called **tunneling**.

The usual fixes:

- make thin walls thicker, or slow the object down;
- test the whole path swept during the step, not just its end: **continuous collision detection**. In Unity, set the *Collision Detection* of the [Rigidbody](#/concept/rigidbody), which moves an object by physics, to *Continuous* for fast objects such as bullets;
- for instant hits, cast a ray, an invisible line that reports what it hits, along the path (\`Physics.Raycast\`) instead of moving a physical bullet.` },
      { type: 'code', title: 'A bullet passes through a wall', code: `x, speed = 0.0, 30.0             # units per step
wall = (50.0, 51.0)               # the wall spans x from 50 to 51
for frame in range(1, 5):
    x += speed
    inside = wall[0] <= x <= wall[1]
    print(f"frame {frame}: x = {x:5.1f}, inside the wall: {inside}")`, after: `The bullet jumps from 30 to 60. It was never inside the wall at the end of a step, so a test of end positions never sees the hit.`, predict: { type: 'mcq', q: 'The bullet moves 30 units per step towards a wall from x = 50 to x = 51. At which step does the code report it inside the wall?', options: ['At none of the four steps', 'At step 2', 'At step 1', 'At every step after 2'], answer: 0, explain: 'The end positions are 30, 60, 90 and 120. None lies between 50 and 51, so the hit is missed: that is tunneling.', expect: ['frame 2: x =  60.0, inside the wall: False'] } },
      { type: 'code', title: 'Collisions in Unity', lang: 'csharp', run: false, md: `In Unity, you add collider [components](#/concept/gameobjects-components) to objects, and react to the [events](#/concept/cs-events) they send: messages such as OnTriggerEnter, which Unity passes to your script.

A collider marked *Is Trigger* reports overlaps without blocking movement, which suits pickups. At least one of the two objects needs a Rigidbody for the events to fire. For a fast bullet, set its Rigidbody's \`collisionDetectionMode\` to \`CollisionDetectionMode.ContinuousDynamic\`, or pick *Continuous Dynamic* in the Inspector.`, code: `using UnityEngine;

// On the coin: a collider with "Is Trigger" ticked.
// On the player: a collider and a Rigidbody, and the tag "Player".
public class Coin : MonoBehaviour
{
    void OnTriggerEnter(Collider other)
    {
        if (other.CompareTag("Player"))
            Destroy(gameObject);       // collect the coin
    }
}` },
      { type: 'image', title: 'Continuous collision detection on a bullet', src: 'assets/images/unity/collisions-continuous.png', alt: 'A small sphere named Bullet selected in the Scene view next to a wall, its sphere collider drawn as green circles, and its Rigidbody in the Inspector with Collision Detection set to Continuous Dynamic', after: `The green circles are the Sphere Collider, the shape the physics engine tests; here it matches the ball exactly. **Collision Detection** on the Rigidbody chooses between Discrete, the default, and the continuous modes that stop a fast body from passing through a thin wall. Use Gravity is off, as for a bullet that flies straight.` }
    ],
    when: `- Use spheres or capsules for characters, boxes for crates and walls, and mesh colliders only for complex static scenery.
- Use triggers for pickups, zones and checkpoints; solid colliders for things that block movement.
- Switch fast-moving objects to continuous collision detection, or use [raycasts](#/concept/raycasts) for instant hits.
- Write your own broad phase only for collisions outside the physics engine, such as thousands of bullets in a 2D shooter; Unity's physics already has one.`,
    pitfalls: `- Forgetting the Rigidbody: two colliders without one send no collision or trigger events.
- Testing only one axis of two boxes: a gap on any axis rules out a collision.
- Testing every pair of a large crowd every frame: the number of pairs grows with the square of the number of objects.
- Moving physics objects by setting transform.position each frame: that bypasses the physics engine; move them with the Rigidbody instead.`,
    takeaways: [
      'Two circles touch when the squared distance between their centres is at most the squared sum of their radii.',
      'Two axis-aligned boxes overlap only if their spans overlap on every axis.',
      'A broad phase such as sort and sweep rules out far-apart pairs, so the exact test runs on few pairs.',
      'Fast objects can tunnel through thin colliders between steps; continuous detection or raycasts prevent it.'
    ],
    quiz: [
      { type: 'mcq', q: 'Two circles have radii 2 and 3, and their centres are 4 units apart. Do they overlap?', options: ['Yes: 4 is less than 2 + 3', 'No: 4 is more than 3', 'No: 4 is more than 2', 'Only if they move'], answer: 0, explain: 'They overlap when the distance is at most the sum of the radii: 4 ≤ 5.' },
      { type: 'mcq', q: 'Why do collision tests often compare squared distances?', options: ['It gives the same answer without computing a square root', 'Squared distances are more accurate', 'Unity cannot compute square roots', 'It makes circles behave like boxes'], answer: 0, explain: 'Both sides are not negative, so comparing their squares keeps the result and skips the costly square root.' },
      { type: 'tf', q: 'Two axis-aligned boxes whose x spans overlap must be colliding.', answer: false, explain: 'They must also overlap on y (and on z in 3-D). A gap on any one axis means no collision.' },
      { type: 'mcq', q: 'A fast bullet sometimes passes straight through a thin wall. What is this called?', options: ['Tunneling', 'Aliasing', 'Clipping planes', 'Z-fighting'], answer: 0, explain: 'Between two steps the bullet jumps from one side of the wall to the other, so no step finds it inside.' },
      { type: 'mcq', q: 'In Unity, which collider setting reports overlaps without blocking movement?', options: ['Is Trigger', 'Is Kinematic', 'Static batching', 'Continuous detection'], answer: 0, explain: 'A trigger collider sends OnTriggerEnter and similar events but lets objects pass through, which suits pickups and zones.' },
      { type: 'mcq', q: 'What does the broad phase of collision detection do?', options: ['It rules out pairs that cannot touch, so that the exact test runs on fewer pairs', 'It computes the exact contact point of two shapes', 'It draws the colliders on the screen', 'It slows fast objects down'], answer: 0, explain: 'The broad phase is a cheap filter, such as sort and sweep. The exact test, the narrow phase, then runs only on the pairs that are left.' },
      { type: 'multi', q: 'Which of these make a fast bullet less likely to tunnel through a thin wall? Select all that apply.', options: ['Continuous collision detection on the bullet', 'A thicker wall', 'A raycast along the path of each step', 'A longer fixed time step'], answer: [0, 1, 2], explain: 'Continuous detection and raycasts test the path, and a thicker wall is harder to jump over. A longer step makes each jump bigger, so tunneling gets more likely.' }
    ],
    problems: [
      {
        id: 'overlapping-pairs',
        title: 'Find Overlapping Boxes',
        difficulty: 'medium',
        prompt: `Boxes are given as \`(min_x, min_y, max_x, max_y)\`. Two boxes overlap when their spans overlap on both axes; touching edges count as overlapping.

Write \`overlapping_pairs(boxes)\` that returns every pair of indices \`(i, j)\` with \`i < j\` whose boxes overlap, in increasing order of i, then j.

Example: for \`[(0, 0, 2, 2), (1, 1, 3, 3), (5, 0, 6, 1), (1, 5, 2, 6)]\` the answer is \`[(0, 1)]\`. Boxes 0 and 3 overlap on x but not on y.`,
        starter: `def overlapping_pairs(boxes):
    pairs = []
    for i in range(len(boxes)):
        for j in range(i + 1, len(boxes)):
            a, b = boxes[i], boxes[j]
            if a[0] <= b[2] and b[0] <= a[2]:       # only the x axis so far
                pairs.append((i, j))
    return pairs`,
        solution: `def overlapping_pairs(boxes):
    pairs = []
    for i in range(len(boxes)):
        for j in range(i + 1, len(boxes)):
            a, b = boxes[i], boxes[j]
            if a[0] <= b[2] and b[0] <= a[2] and a[1] <= b[3] and b[1] <= a[3]:
                pairs.append((i, j))
    return pairs`,
        hints: ['Spans [a0, a1] and [b0, b1] overlap when a0 <= b1 and b0 <= a1.', 'Check the same condition on the y axis too.'],
        explain: `Checking every pair takes about n² / 2 tests, fine for dozens of objects. For thousands, sort the boxes first and sweep, as in the lesson, so that only pairs overlapping on x get the exact test.`,
        tests: [
          { call: 'overlapping_pairs([(0, 0, 2, 2), (1, 1, 3, 3), (5, 0, 6, 1), (1, 5, 2, 6)])', expect: '[(0, 1)]' },
          { call: 'overlapping_pairs([(0, 0, 1, 1), (1, 0, 2, 1)])', expect: '[(0, 1)]' },
          { name: 'no boxes', call: 'overlapping_pairs([])', expect: '[]', hidden: true },
          { name: 'three boxes in one spot', call: 'overlapping_pairs([(0, 0, 1, 1)] * 3)', expect: '[(0, 1), (0, 2), (1, 2)]', hidden: true },
          { name: 'a box inside another', call: 'overlapping_pairs([(0, 0, 10, 10), (4, 4, 5, 5)])', expect: '[(0, 1)]', hidden: true },
          { name: 'apart on y only', call: 'overlapping_pairs([(0, 0, 4, 1), (1, 3, 2, 4)])', expect: '[]', hidden: true }
        ]
      }
    ],
    refs: [
      { title: 'Bounds.Intersects (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/Bounds.Intersects.html' },
      { title: 'Collider.OnTriggerEnter (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/Collider.OnTriggerEnter.html' },
      { title: 'Rigidbody.collisionDetectionMode (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/Rigidbody-collisionDetectionMode.html', note: 'Continuous collision detection for fast objects' },
      { title: 'Continuous collision detection (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/ContinuousCollisionDetection.html' },
      { title: 'Physics settings (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/class-PhysicsManager.html', note: 'Broadphase Type, including Sweep and Prune' }
    ]
  },
  // =====================================================================================
  {
    id: 'rigidbody',
    branch: 'physics',
    title: 'Rigidbody and Forces',
    short: 'Rigidbody',
    level: 1,
    minutes: 35,
    prereqs: ['gameobjects-components', 'vectors'],
    tags: ['Rigidbody', 'physics', 'mass', 'force', 'AddForce', 'ForceMode', 'impulse', 'linearVelocity', 'linearDamping', 'gravity', 'Is Kinematic', 'FixedUpdate', 'physics step', 'interpolation'],
    summary: "Make objects fall, roll, tumble and get pushed around by physics. You will hand an object to Unity's physics engine, push it with the right kind of force, and slow it down the way air does.",
    why: `Crates that tumble, balls that roll, ragdolls and cars all come from Rigidbodies, the component that hands an object to the physics engine.

Physics feels right when you work with it: add forces in FixedUpdate, and let the engine move the body. It turns jittery or explosive when a script fights it, by teleporting the Transform or by applying a one-off push in every step. The four force modes and the fixed physics step are the two things to understand first.`,
    objectives: [
      'Add a Rigidbody and set its mass, damping, gravity and interpolation, and know when to make it kinematic',
      'Choose the right ForceMode, and predict the change in velocity it causes',
      'Apply forces in FixedUpdate with input read in Update, and read or set linearVelocity directly when that is clearer'
    ],
    sections: [
      { type: 'text', title: 'Handing a body to the physics engine', md: `Add a **Rigidbody** component, and the physics engine takes over the object: gravity pulls it, collisions push it, and it moves on its own. Its main settings:

| Setting | What it does |
| --- | --- |
| **Mass** | in kilograms; a heavier body is harder to push, but falls just as fast |
| **Linear Damping**, **Angular Damping** | slow down movement and spin, like air resistance |
| **Use Gravity** | whether gravity pulls the body |
| **Is Kinematic** | the body is moved by scripts only; it pushes others but is not pushed |
| **Interpolate** | smooths the drawn position between physics steps |
| **Collision Detection** | Discrete by default; Continuous for fast bodies, as in [the collisions lesson](#/concept/collisions) |

Scripts read and set the velocity in \`linearVelocity\` and the spin in \`angularVelocity\`. Unity 6 renamed \`velocity\` and \`drag\` to \`linearVelocity\` and \`linearDamping\`, so older tutorials use the old names.` },
      { type: 'image', title: "A Rigidbody in the Inspector", src: 'assets/images/unity/rigidbody-inspector.png', alt: "The Inspector of a capsule called HoverCraft with a Rigidbody: Mass 2, Linear Damping 0.5, Angular Damping 0.05, Automatic Center Of Mass and Automatic Tensor ticked, Use Gravity ticked, Is Kinematic unticked, Interpolate set to Interpolate and Collision Detection Discrete, with the Hover Craft script below.", after: `The HoverCraft from the script further down: a mass of 2 kg, a little air resistance, and Interpolate on, because the player's motion should look smooth. Constraints, folded here, freeze movement or rotation along chosen axes, for example to stop a capsule character from falling over.` },
      { type: 'demo', title: 'One physics step', md: `What happens to every Rigidbody in each physics step.`, demo: 'dg-physics-step' },
      { type: 'text', title: 'Forces and their four modes', md: `\`Rigidbody.AddForce(vector, mode)\` changes the velocity in one of four ways, set by its **ForceMode**:

| ForceMode | The vector is | Mass counts | Meant for |
| --- | --- | --- | --- |
| Force (default) | a force in newtons, acting for one step | yes | thrust, wind, steady pushes: every step |
| Acceleration | an acceleration in m/s², for one step | no | the same, when mass should not matter |
| Impulse | a push in newton-seconds, at once | yes | jumps, hits, explosions: once |
| VelocityChange | a change of velocity in m/s, at once | no | the same, when mass should not matter |

The continuous modes, Force and Acceleration, are multiplied by the length of the physics step, Time.fixedDeltaTime, 0.02 s by default. So one call does little, and a second of calls does the full amount. The instant modes, Impulse and VelocityChange, do it all in one call.` },
      { type: 'code', title: 'What one call does', md: `The change in velocity of a 2 kg body from AddForce(10, mode), for one call and for a second of calls.`, code: `mass, value, dt = 2.0, 10.0, 0.02                # kg, the number passed to AddForce, one physics step in s

delta_v = {
    "Force":          value * dt / mass,          # newtons for one step: depends on mass and step
    "Acceleration":   value * dt,                 # metres per second squared for one step: no mass
    "Impulse":        value / mass,               # newton-seconds at once: depends on mass
    "VelocityChange": value,                      # metres per second at once: no mass
}
for mode, dv in delta_v.items():
    print(f"AddForce({value:g}, ForceMode.{mode:14}) on {mass:g} kg: velocity +{dv:g} m/s in one call")
print()
for mode, dv in delta_v.items():
    print(f"called in every FixedUpdate for 1 s ({round(1 / dt)} steps), {mode:14}: +{dv * round(1 / dt):g} m/s")`, after: `Called in every FixedUpdate for a second, Force adds value / mass = 5 m/s, and Acceleration adds 10 m/s: the right size for steady pushes.

Impulse and VelocityChange add 5 and 10 m/s in a single call, the right size for a jump. Called in every step by mistake, they add 250 and 500 m/s.`, predict: { type: 'mcq', q: 'A 2 kg body gets AddForce(Vector3.up * 10, ForceMode.Impulse) once. How much faster does it move upwards?', options: ['5 m/s', '10 m/s', '0.1 m/s', '20 m/s'], answer: 0, explain: 'An impulse changes the velocity by impulse / mass at once: 10 / 2 = 5 m/s.', expect: ['AddForce(10, ForceMode.Impulse       ) on 2 kg: velocity +5 m/s in one call'] } },
      { type: 'demo', title: 'Compare the force modes', md: `Change the value and the mass, and see what each mode does in one call and in a second of calls.`, demo: 'forcemode' },
      { type: 'text', title: 'Damping', md: `**Linear Damping** slows a body down a little in every physics step; the scripting reference gives the rule:

$$ v ← v × (1 − damping × Δt) $$
:::where
v — the body's linearVelocity
damping — the Linear Damping setting, 0 by default
Δt — the physics step, Time.fixedDeltaTime, 0.02 s by default
← — replace the value on the left with the value on the right
:::

- A damping of 0 never slows the body, which suits space.
- A few tenths feel like air.
- Values of 5 to 20 make a body float down like a leaf or a parachute.` },
      { type: 'code', title: 'A sliding puck', md: `A puck on frictionless ice, sliding at 10 m/s, with three damping values.`, code: `dt = 0.02                                          # Time.fixedDeltaTime
for damping in [0.0, 0.5, 2.0]:
    v, x = 10.0, 0.0                               # a puck sliding at 10 m/s, no friction, no gravity
    for step in range(round(3 / dt)):              # three seconds of physics steps
        v *= 1 - damping * dt                      # linearVelocity *= (1 - linearDamping * dt)
        x += v * dt
    print(f"linearDamping {damping:3}: after 3 s the speed is {v:5.2f} m/s and the puck has slid {x:5.2f} m")`, after: `Without damping, the puck keeps its 10 m/s and covers 30 m in three seconds. A damping of 0.5 lets it slide 15.42 m and leaves it at 2.21 m/s. A damping of 2 stops it within 5 m.

The speed falls by the same fraction every step, so it never quite reaches zero.` },
      { type: 'chart', title: 'Speed under four damping values', md: `The puck's speed over three seconds, from 10 m/s.`, chart: { kind: 'line', x: [0.0, 0.2, 0.4, 0.6, 0.8, 1.0, 1.2, 1.4, 1.6, 1.8, 2.0, 2.2, 2.4, 2.6, 2.8, 3.0], series: [{ name: 'linearDamping 0', y: [10.0, 10.0, 10.0, 10.0, 10.0, 10.0, 10.0, 10.0, 10.0, 10.0, 10.0, 10.0, 10.0, 10.0, 10.0, 10.0] }, { name: 'linearDamping 0.5', y: [10.0, 9.044, 8.179, 7.397, 6.69, 6.05, 5.472, 4.948, 4.475, 4.047, 3.66, 3.31, 2.994, 2.708, 2.449, 2.215] }, { name: 'linearDamping 1', y: [10.0, 8.171, 6.676, 5.455, 4.457, 3.642, 2.976, 2.431, 1.986, 1.623, 1.326, 1.084, 0.885, 0.723, 0.591, 0.483] }, { name: 'linearDamping 2', y: [10.0, 6.648, 4.42, 2.939, 1.954, 1.299, 0.864, 0.574, 0.382, 0.254, 0.169, 0.112, 0.075, 0.05, 0.033, 0.022] }], xLabel: 'Time (s)', yLabel: 'Speed (m/s)', yMin: 0, yMax: 10.5 }, after: `Each curve loses the same fraction of its speed every step, so it bends towards zero without reaching it. After one second:

- damping 0.5 keeps 6.05 m/s;
- damping 1 keeps 3.64;
- damping 2 keeps 1.30.

Numbers from tools/charts/damping.py.` },
      { type: 'code', title: 'Forces from a script', lang: 'csharp', run: false, md: `Input is read in Update, every frame, so a press is never missed. The forces go in FixedUpdate, once per physics step.

- Holding W pushes with a steady force.
- Space jumps with a single velocity change.
- The speed is capped through linearVelocity.`, code: `using UnityEngine;
using UnityEngine.InputSystem;

[RequireComponent(typeof(Rigidbody))]
public class HoverCraft : MonoBehaviour
{
    [SerializeField] float thrust = 12f;          // newtons
    [SerializeField] float jumpSpeed = 5f;        // metres per second, upwards
    [SerializeField] float maxSpeed = 8f;         // metres per second
    Rigidbody body;
    bool jumpQueued;

    void Awake() => body = GetComponent<Rigidbody>();

    void Update()
    {
        if (Keyboard.current.spaceKey.wasPressedThisFrame) jumpQueued = true;   // remembered until the next step
    }

    void FixedUpdate()
    {
        float push = 0f;
        if (Keyboard.current.wKey.isPressed) push += 1f;
        if (Keyboard.current.sKey.isPressed) push -= 1f;
        body.AddForce(transform.forward * push * thrust, ForceMode.Force);        // every step: a force
        if (jumpQueued)
        {
            body.AddForce(Vector3.up * jumpSpeed, ForceMode.VelocityChange);       // once: a change of velocity
            jumpQueued = false;
        }
        if (body.linearVelocity.magnitude > maxSpeed)
            body.linearVelocity = body.linearVelocity.normalized * maxSpeed;
    }
}` },
      { type: 'check', question: { type: 'mcq', q: 'A script moves a Rigidbody by setting transform.position in Update. What is the problem?', options: ['It teleports the body past the physics engine, so collisions are missed and the motion fights the simulation', 'Nothing: it is the recommended way', 'It makes the body heavier', 'It turns gravity off'], answer: 0, explain: 'Move Rigidbodies with forces, linearVelocity or MovePosition in FixedUpdate, so that the physics engine moves them and resolves their collisions.' } }
    ],
    when: `- Add a Rigidbody to anything that should fall, be pushed, roll or tumble.
- Use Force or Acceleration in every FixedUpdate for steady pushes, and Impulse or VelocityChange once for jumps and hits.
- Make a body kinematic when a script or an animation moves it, such as a moving platform or a door, and move it with MovePosition and MoveRotation.
- Turn on Interpolate for the player or the camera's target if their motion looks jittery.`,
    pitfalls: `- Calling AddForce with Impulse or VelocityChange in every FixedUpdate, which adds the full push fifty times a second.
- Reading a button press in FixedUpdate, which can miss it; read input in Update and use it in FixedUpdate.
- Moving a Rigidbody through transform.position, which skips collisions.
- Expecting a heavier body to fall faster: gravity accelerates every mass the same.
- Using the old names velocity and drag from older tutorials; Unity 6 calls them linearVelocity and linearDamping.`,
    takeaways: [
      'A Rigidbody is moved by the physics engine in fixed steps of Time.fixedDeltaTime, 0.02 s by default.',
      'Force and Acceleration act for one step and suit every step; Impulse and VelocityChange act at once and suit one call.',
      'Force and Impulse divide by the mass; Acceleration and VelocityChange ignore it.',
      'Linear Damping multiplies the velocity by 1 − damping × Δt in every step.'
    ],
    quiz: [
      { type: 'fill', q: 'A body of 4 kg gets AddForce(Vector3.forward * 20, ForceMode.Impulse) once. By how many m/s does its speed change?', answer: ['5'], explain: 'An impulse changes the velocity by impulse / mass: 20 / 4 = 5 m/s.' },
      { type: 'mcq', q: 'Which ForceMode suits a jump, given once, that should be the same height for every character whatever its mass?', options: ['VelocityChange', 'Force', 'Impulse', 'Acceleration'], answer: 0, explain: 'VelocityChange acts at once and ignores the mass. Impulse also acts at once but gives heavier characters smaller jumps.' },
      { type: 'mcq', q: 'In which method should a script call AddForce with ForceMode.Force?', options: ['FixedUpdate', 'Update', 'Start', 'LateUpdate'], answer: 0, explain: 'A force acts for one physics step, so it belongs in FixedUpdate, which runs once per step.' },
      { type: 'tf', q: 'With Use Gravity on and no damping, a 10 kg crate falls faster than a 1 kg crate.', answer: false, explain: 'Gravity is an acceleration: it changes the velocity of every mass equally.' },
      { type: 'fill', q: 'A body moves at 10 m/s with Linear Damping 1. By how many m/s does its speed drop in one physics step of 0.02 s?', answer: ['0.2', '.2'], explain: 'v becomes v × (1 − 1 × 0.02) = 9.8 m/s: a drop of 0.2 m/s.' },
      { type: 'mcq', q: 'A moving platform is animated by a script and should carry the player without being knocked off course. How should its Rigidbody be set up?', options: ['Is Kinematic, moved with MovePosition in FixedUpdate', 'A very large mass', 'Use Gravity off and moved through transform.position', 'No Rigidbody at all, and Continuous collision detection'], answer: 0, explain: 'A kinematic body follows the script exactly and still pushes the bodies it meets; MovePosition moves it through the physics engine.' }
    ],
    problems: [
      {
        id: 'force-to-reach',
        title: 'The Force for a Target Speed',
        difficulty: 'easy',
        prompt: `A character controller built on a Rigidbody pushes the body towards a target speed with a force, applied in one physics step. Write \`force_to_reach(mass, velocity, target, max_force, dt=0.02)\` that returns the force, in newtons along one axis, that would change \`velocity\` to \`target\` in one step of \`dt\` seconds, limited to between \`-max_force\` and \`max_force\`.

A force F acting for dt seconds changes the velocity by F × dt / mass, so the force needed is mass × (target − velocity) / dt.

Example: \`force_to_reach(2, 0, 0.5, 1000)\` returns \`50.0\`.`,
        starter: `def force_to_reach(mass, velocity, target, max_force, dt=0.02):
    force = (target - velocity) / dt                 # forgets the mass
    return max(-max_force, min(max_force, force))`,
        solution: `def force_to_reach(mass, velocity, target, max_force, dt=0.02):
    force = mass * (target - velocity) / dt
    return max(-max_force, min(max_force, force))`,
        hints: ['Turn the rule for ForceMode.Force around: dv = F dt / m, so F = m dv / dt.', 'Clamp at the end with max(-max_force, min(max_force, force)).'],
        explain: `This is the heart of many physics-based character controllers: compute the force that would reach the target speed, then cap it so the character accelerates believably instead of instantly. The cap is what makes a heavy character sluggish and a light one nimble with the same code.`,
        tests: [
          { call: 'force_to_reach(2, 0, 0.5, 1000)', expect: '50.0' },
          { call: 'force_to_reach(2, 0, 5, 100)', expect: '100.0' },
          { name: 'already at the target', call: 'force_to_reach(1, 3, 3, 50)', expect: '0.0', hidden: true },
          { name: 'slowing down', call: 'force_to_reach(4, 2, 1, 1000)', expect: '-200.0', hidden: true },
          { name: 'capped backwards', call: 'force_to_reach(4, 2, -10, 300)', expect: '-300.0', hidden: true },
          { name: 'a shorter step', call: 'force_to_reach(0.5, 1, 2, 100, dt=0.01)', expect: '50.0', hidden: true }
        ]
      }
    ],
    refs: [
      { title: 'Rigidbody component reference (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/class-Rigidbody.html' },
      { title: 'Rigidbody.AddForce (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/Rigidbody.AddForce.html' },
      { title: 'ForceMode (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/ForceMode.html' },
      { title: 'Rigidbody.linearVelocity (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/Rigidbody-linearVelocity.html' },
      { title: 'Rigidbody.linearDamping (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/Rigidbody-linearDamping.html', note: 'With the formula for how damping is applied' }
    ]
  },
  // =====================================================================================
  {
    id: 'colliders-triggers',
    branch: 'physics',
    title: 'Colliders, Triggers and Physics Materials',
    short: 'Colliders',
    level: 1,
    minutes: 35,
    prereqs: ['collisions', 'rigidbody'],
    tags: ['collider', 'trigger', 'Is Trigger', 'OnCollisionEnter', 'OnTriggerEnter', 'Collision', 'kinematic', 'static collider', 'Layer Collision Matrix', 'Physics Material', 'friction', 'bounciness', 'combine mode', 'relativeVelocity'],
    summary: 'Make pickups, pressure plates and damage zones that react when something enters them, and make surfaces slippery or bouncy. You will predict which physics messages arrive, fix a trigger that never fires, and stop chosen objects from colliding at all.',
    why: `"My OnTriggerEnter never fires" is one of the most common Unity questions. The answer is almost always in a small table: which kinds of collider send which messages.

This lesson also covers:

- the surface settings that decide whether a ball bounces and a crate slides, and why a bouncy ball can barely bounce on the default floor;
- the project setting that keeps bullets from hitting the player who fired them.`,
    objectives: [
      'Predict whether two colliders send collision messages, trigger messages or none, and fix a trigger that does not fire',
      'Respond to collisions and triggers in scripts, using the Collision and Collider they receive',
      'Set friction and bounce with Physics Materials, predict how two materials combine, and filter collisions with the Layer Collision Matrix'
    ],
    sections: [
      { type: 'text', title: 'Static, dynamic and kinematic colliders', md: `Every collider is one of three kinds, depending on its Rigidbody:

- **static**: a collider without a Rigidbody, such as a wall or the floor. It never moves by physics.
- **dynamic**: a collider with a Rigidbody that is not kinematic. Physics moves it.
- **kinematic**: a collider with a Rigidbody marked Is Kinematic. Scripts move it, and it pushes dynamic bodies.

Each kind can also be a **trigger**, with **Is Trigger** ticked: it no longer blocks anything, and reports overlaps instead.` },
      { type: 'text', title: 'Which messages arrive', md: `Two families of messages can arrive:

- **Collision messages** (OnCollisionEnter, OnCollisionStay and OnCollisionExit) need two colliders that are not triggers, and at least one of them dynamic.
- **Trigger messages** (OnTriggerEnter, OnTriggerStay and OnTriggerExit) need at least one trigger, and at least one of the two not static.

Unity sends them to the scripts on both objects.

| One collider | The other | Messages |
| --- | --- | --- |
| dynamic | static, dynamic or kinematic | collision |
| kinematic | static or kinematic | none |
| static | static | none |
| any trigger | anything, if one of the two is dynamic or kinematic | trigger |
| static trigger | static collider or static trigger | none |

The most common reason a trigger stays silent: neither object has a Rigidbody. A pickup that is a static trigger needs a player with a Rigidbody, and a kinematic one will do. A [CharacterController](#/concept/character-controller), the usual component for moving a player character, sends trigger messages too.` },
      { type: 'code', title: 'Responding in a script', lang: 'csharp', run: false, md: `PressurePlate sits on a trigger collider and opens a door while bodies stand on it. Crate, on a dynamic Rigidbody, reports hard landings; relativeVelocity is how fast the two colliders met.`, code: `using UnityEngine;

public class PressurePlate : MonoBehaviour        // on a collider with Is Trigger ticked
{
    [SerializeField] GameObject door;
    int inside;                                   // bodies standing on the plate

    void OnTriggerEnter(Collider other)
    {
        if (other.attachedRigidbody == null) return;      // only bodies count, not static colliders
        inside++;
        door.SetActive(false);                            // open
    }

    void OnTriggerExit(Collider other)
    {
        if (other.attachedRigidbody == null) return;
        inside--;
        if (inside == 0) door.SetActive(true);            // close when the last body leaves
    }
}

public class Crate : MonoBehaviour                // on a dynamic Rigidbody with a Box Collider
{
    void OnCollisionEnter(Collision collision)
    {
        float speed = collision.relativeVelocity.magnitude;
        if (speed > 5f)
            Debug.Log(name + " hit " + collision.gameObject.name + " at " + speed.ToString("F1") + " m/s");
    }
}` },
      { type: 'check', question: { type: 'mcq', q: 'A coin is a sphere collider with Is Trigger ticked and no Rigidbody. The player is a capsule collider without a Rigidbody, moved by changing transform.position. Why does the coin\'s OnTriggerEnter never run?', options: ['Neither object has a Rigidbody, so the pair is static and sends no messages', 'Triggers only work with box colliders', 'OnTriggerEnter only runs in FixedUpdate', 'The coin needs Is Kinematic ticked on its collider'], answer: 0, explain: 'Trigger messages need at least one body that is not static. Give the player a Rigidbody, a kinematic one is enough, or use a CharacterController.' } },
      { type: 'text', title: 'Friction and bounce', md: `A **Physics Material** asset (**Assets > Create > Physics Material**) gives a collider its surface:

- **Dynamic Friction** while sliding, and **Static Friction** at rest: 0.6 by default;
- **Bounciness**, 0 by default, where 1 bounces back at full speed.

When two colliders touch, their values are combined. Each material has a **Friction Combine** and a **Bounce Combine** mode, and when the two modes differ, the stronger one wins:

| Mode | Result | Strength |
| --- | --- | --- |
| Maximum | the larger value | strongest |
| Multiply | the product | second |
| Minimum | the smaller value | third |
| Average | the mean, the default | weakest |

Bounciness scales the speed of the rebound, so the height of a bounce scales with its square. A bounciness of 0.5 returns a ball to a quarter of its height.` },
      { type: 'image', title: "A Physics Material", src: 'assets/images/unity/colliders-physics-material.png', alt: "The Inspector of a Physics Material called Bouncy: Dynamic Friction 0.4, Static Friction 0.4, Bounciness 0.6, Friction Combine Average and Bounce Combine Maximum.", after: `With Bounce Combine set to Maximum, this material keeps its 0.6 against the default floor, as the sample below works out. Drag it into the Material field of a collider to use it.` },
      { type: 'code', title: 'Combining two materials', md: `A ball with Bounciness 0.6 is dropped from 2 m on a floor with the default material: once with the ball's Bounce Combine left on Average, and once set to Maximum. Then two frictions with different modes.`, code: `import math

PRIORITY = ["Average", "Minimum", "Multiply", "Maximum"]      # the higher in this list, the stronger

def combine(a, mode_a, b, mode_b):
    mode = max(mode_a, mode_b, key=PRIORITY.index)            # different modes: the stronger one wins
    return {"Average": (a + b) / 2, "Minimum": min(a, b), "Multiply": a * b, "Maximum": max(a, b)}[mode]

g, drop = 9.81, 2.0                                           # a ball dropped from 2 m
impact = math.sqrt(2 * g * drop)
for ball_mode in ["Average", "Maximum"]:
    e = combine(0.6, ball_mode, 0.0, "Average")                # ball Bounciness 0.6, floor 0 (the default)
    rebound = (e * impact) ** 2 / (2 * g)
    print(f"ball Bounce Combine {ball_mode:7}: bounciness used {e:.2f}, rebound {rebound:.2f} m")
print("ice (0.05, Minimum) on rubber (0.9, Maximum): friction", combine(0.05, "Minimum", 0.9, "Maximum"))`, after: `On the default floor, Average halves the ball's 0.6 to 0.3, and the ball comes back to only 0.18 m, a tenth of its drop.

Set the ball's Bounce Combine to Maximum, and it wins over the floor's Average: 0.6 is used, and the ball rises to 0.72 m. In the same way, rubber set to Maximum gives its own high friction to whatever it touches, even ice set to Minimum.`, predict: { type: 'mcq', q: 'A ball with Bounciness 0.6 and Bounce Combine Average is dropped from 2 m onto a floor with the default material: Bounciness 0, Bounce Combine Average. How high does it bounce?', options: ['0.18 m', '0.72 m', '1.2 m', 'Not at all'], answer: 0, explain: 'Average combines 0.6 and 0 into 0.3. The rebound speed is 0.3 of the impact speed, so the height is 0.3² = 0.09 of the drop: 0.18 m.', expect: ['ball Bounce Combine Average: bounciness used 0.30, rebound 0.18 m'] } },
      { type: 'text', title: 'Which layers meet', md: `Every GameObject is on one **layer** (the Layer drop-down at the top of the Inspector).

The **Layer Collision Matrix**, in **Edit > Project Settings > Physics > Settings** on the Shared tab, has a tick box for every pair of layers. Untick Player against PlayerBullets, and the player's own bullets pass through the player without a collision or a trigger message, at no cost.

[The layers lesson](#/concept/layers-masks) shows how layers also filter [raycasts](#/concept/raycasts): the invisible rays that scripts cast to find what lies in a direction.` },
      { type: 'image', title: "The Layer Collision Matrix", src: 'assets/images/unity/colliders-layer-matrix.png', alt: "Project Settings open at Physics Settings, on the Shared tab, with the Layer Collision Matrix expanded: a triangle of tick boxes for the layers Default, TransparentFX, Ignore Raycast, Water, UI, Player and PlayerBullets, all ticked except Player against PlayerBullets.", after: `Each tick box is one pair of layers, so the grid is a triangle. Player against PlayerBullets is unticked, so the player's own bullets fly through the player. Player and PlayerBullets were added in the Layers list of Tags and Layers.` },
      { type: 'text', title: 'Unrealistic on purpose', md: `Colliders rarely match what players see, and the differences lean the player's way:

- **A smaller hurtbox for the player**: the collider in which the player can be hit is a little smaller than the sprite or model, so a bullet that grazes the edge misses. Players remember the hits they did not deserve, not the ones that missed by luck.
- **Bigger triggers for good things**: pickups, things to interact with and the player's own attacks get triggers larger than they look, so that a near miss still counts.
- **Rounded characters**: a capsule collider slides over small bumps and off the corners of ledges that would catch a box.
- **Friends pass through**: untick the pair of the player's layer and an Allies layer in the Layer Collision Matrix, so that companions never block a corridor.` }
    ],
    when: `- Use triggers for areas that react without blocking: pickups, checkpoints, doors that open, damage zones.
- Use collision messages for impacts: landing, hitting, breaking things above a speed.
- Use Physics Materials for slippery ice, grippy rubber and bouncy balls, and set a combine mode when one surface should decide.
- Use the Layer Collision Matrix to stop whole groups of objects from meeting, such as a team's bullets and its own players.`,
    pitfalls: `- A trigger that never fires because neither object has a Rigidbody.
- Expecting collision messages between two kinematic bodies, or a kinematic body and a static one: they send none.
- A bouncy ball that barely bounces, because the default floor's Bounciness of 0 is averaged in.
- Writing OnTriggerEnter(Collision) or OnCollisionEnter(Collider): the parameter types differ, and a wrong one is silently never called.
- Testing a tag or name in every message instead of unticking the pair in the Layer Collision Matrix.`,
    takeaways: [
      'Collision messages need two non-trigger colliders and at least one dynamic body.',
      'Trigger messages need a trigger and at least one body that is not static.',
      'Physics Materials set friction and bounciness; when combine modes differ, Maximum beats Multiply, Minimum and Average.',
      'The Layer Collision Matrix decides which layers can meet at all.'
    ],
    quiz: [
      { type: 'fill', q: 'One material has Friction 0.4 with Friction Combine Multiply, the other 0.5 with Average. What friction is used between them?', answer: ['0.2', '.2'], explain: 'The modes differ, and Multiply is stronger than Average, so the result is 0.4 × 0.5 = 0.2.' },
      { type: 'mcq', q: 'Which pair sends collision messages?', options: ['A dynamic Rigidbody and a static wall', 'A kinematic Rigidbody and a static wall', 'Two kinematic Rigidbodies', 'Two static colliders'], answer: 0, explain: 'Collision messages need at least one dynamic body; kinematic and static colliders alone send none.' },
      { type: 'mcq', q: 'A pickup is a static trigger. Which player setup makes its OnTriggerEnter run?', options: ['A collider with a kinematic Rigidbody', 'A collider with no Rigidbody, moved with transform.position', 'A static trigger collider', 'A mesh without a collider'], answer: 0, explain: 'Trigger messages need at least one body that is not static, and a kinematic Rigidbody counts.' },
      { type: 'tf', q: 'A collider with Is Trigger ticked blocks other colliders as well as reporting overlaps.', answer: false, explain: 'A trigger blocks nothing: things pass through it, and it reports the overlap with OnTrigger messages.' },
      { type: 'mcq', q: 'How do you stop the player\'s own bullets from hitting the player, for every bullet at once?', options: ['Put them on separate layers and untick that pair in the Layer Collision Matrix', 'Check the bullet\'s tag in OnCollisionEnter and ignore it', 'Make the bullets kinematic', 'Give the player a Physics Material with Bounciness 0'], answer: 0, explain: 'The matrix stops the pair from meeting at all, without any code or messages.' },
      { type: 'multi', q: 'Which of these does a Physics Material set? Select all that apply.', options: ['Dynamic Friction', 'Bounciness', 'Friction Combine', 'Mass'], answer: [0, 1, 2], explain: 'Mass belongs to the Rigidbody; the material describes the surface.' }
    ],
    problems: [
      {
        id: 'collider-messages',
        title: 'Collision, Trigger or Nothing',
        difficulty: 'medium',
        prompt: `Each collider is described by a tuple \`(body, is_trigger)\`, where \`body\` is \`"static"\` (no Rigidbody), \`"dynamic"\` or \`"kinematic"\`. Write \`collider_events(a, b)\` that returns which messages Unity sends when the two meet:

- \`"trigger"\` if at least one of them is a trigger and at least one of them is not static;
- \`"collision"\` if neither is a trigger and at least one of them is dynamic;
- \`"none"\` otherwise.

Example: \`collider_events(("dynamic", False), ("static", False))\` returns \`"collision"\`.`,
        starter: `def collider_events(a, b):
    (body_a, trigger_a), (body_b, trigger_b) = a, b
    return "trigger" if trigger_a or trigger_b else "collision"     # ignores what kind of body each one has`,
        solution: `def collider_events(a, b):
    (body_a, trigger_a), (body_b, trigger_b) = a, b
    if trigger_a or trigger_b:
        return "none" if body_a == "static" and body_b == "static" else "trigger"
    return "collision" if "dynamic" in (body_a, body_b) else "none"`,
        hints: ['Handle the trigger case first: any trigger means trigger messages or nothing, never collision messages.', 'Two static objects never send anything; kinematic bodies alone never send collision messages.'],
        explain: `These two rules reproduce Unity's whole collision action matrix of six collider kinds. Most "my trigger does not fire" bugs are the first rule: a static trigger meeting an object without a Rigidbody. Most "my kinematic platform does not report collisions" bugs are the second.`,
        tests: [
          { call: 'collider_events(("dynamic", False), ("static", False))', expect: '"collision"' },
          { call: 'collider_events(("static", True), ("kinematic", False))', expect: '"trigger"' },
          { name: 'kinematic against static', call: 'collider_events(("kinematic", False), ("static", False))', expect: '"none"', hidden: true },
          { name: 'two kinematic bodies', call: 'collider_events(("kinematic", False), ("kinematic", False))', expect: '"none"', hidden: true },
          { name: 'a static trigger and a static wall', call: 'collider_events(("static", True), ("static", False))', expect: '"none"', hidden: true },
          { name: 'a dynamic trigger', call: 'collider_events(("dynamic", True), ("static", False))', expect: '"trigger"', hidden: true },
          { name: 'two static triggers', call: 'collider_events(("static", True), ("static", True))', expect: '"none"', hidden: true },
          { name: 'kinematic against dynamic', call: 'collider_events(("kinematic", False), ("dynamic", False))', expect: '"collision"', hidden: true },
          { name: 'two kinematic triggers', call: 'collider_events(("kinematic", True), ("kinematic", True))', expect: '"trigger"', hidden: true }
        ]
      }
    ],
    refs: [
      { title: 'Use collisions to trigger other events (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/collider-interactions-other-events.html' },
      { title: 'Interaction between collider types (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/collider-types-interaction.html', note: 'The full table of collider kinds and messages' },
      { title: 'Physics Material asset reference (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/class-PhysicsMaterial.html' },
      { title: 'How collider surface values combine (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/collider-surfaces-combine.html' },
      { title: 'Layer-based collision detection (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/LayerBasedCollision.html' },
      { title: 'Collider.OnTriggerEnter (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/Collider.OnTriggerEnter.html' }
    ]
  },
  // =====================================================================================
  {
    id: 'raycasts',
    branch: 'physics',
    title: 'Raycasts',
    short: 'Raycasts',
    level: 2,
    minutes: 35,
    prereqs: ['colliders-triggers'],
    tags: ['raycast', 'Physics.Raycast', 'RaycastHit', 'hit point', 'normal', 'line of sight', 'hitscan', 'SphereCast', 'RaycastAll', 'QueryTriggerInteraction', 'ScreenPointToRay', 'Debug.DrawRay', 'Gizmos'],
    summary: 'A raycast sends an invisible ray from a point in a direction and reports the first collider it meets: which one, where, how far away, and which way its surface faces there. Raycasts answer what the player aims at, whether there is ground below, and whether a guard can see the player. Sphere and box casts give the ray thickness, and RaycastAll reports every hit.',
    why: `Hitscan weapons, ground checks, line of sight, picking objects with the mouse, placing props on uneven ground: a large share of gameplay code asks a question that one raycast answers. Knowing what a hit reports, what a ray ignores, and how to order the cheap tests before the expensive one turns those questions into short and reliable code.`,
    objectives: [
      'Cast a ray with Physics.Raycast and read the RaycastHit: collider, point, normal and distance',
      'Build a line-of-sight test from a range check, a view cone and a raycast',
      'Choose between Raycast, SphereCast and RaycastAll, and control whether triggers are hit'
    ],
    sections: [
      { type: 'text', title: 'Rays and hits', md: `A **ray** is a starting point and a direction. \`Physics.Raycast(origin, direction, out RaycastHit hit, maxDistance)\` follows it through the scene and returns true if it meets a collider within maxDistance. The **RaycastHit** then describes the first collider met:

| Field | What it holds |
| --- | --- |
| \`hit.collider\`, \`hit.transform\` | the collider that was hit, and its Transform |
| \`hit.point\` | where the ray met the surface, in world space |
| \`hit.normal\` | which way the surface faces there, a direction of length 1 |
| \`hit.distance\` | how far along the ray the hit is |
| \`hit.rigidbody\` | the hit collider's Rigidbody, or null |

Two rules surprise people: a ray never reports a collider it starts inside, and rays hit trigger colliders unless you pass \`QueryTriggerInteraction.Ignore\` or turn off Queries Hit Triggers in the Physics settings.` },
      { type: 'text', title: 'Where the hit point is', md: `Every point on a ray is the origin plus the direction times a distance, so the hit point follows from the hit distance:

$$ point = origin + direction × distance $$
:::where
origin — where the ray starts
direction — which way it points, a direction of length 1
distance — how far along the ray; for the first hit, hit.distance
point — the position at that distance; for the first hit, hit.point
:::

For a sphere, the physics engine solves for the distance at which this point is exactly one radius from the centre; the nearest positive answer is the hit.` },
      { type: 'code', title: 'A ray against three spheres', md: `The calculation a physics engine does for a sphere collider, for a ray down the z axis and three spheres of radius 1.`, code: `import math

def ray_sphere(origin, direction, center, radius):
    """Distance along a ray (direction of length 1) to where it enters a sphere, or None."""
    m = [o - c for o, c in zip(origin, center)]           # from the centre to the ray's origin
    b = sum(mi * di for mi, di in zip(m, direction))
    c = sum(mi * mi for mi in m) - radius * radius
    if c > 0 and b > 0:                                   # outside the sphere and pointing away from it
        return None
    disc = b * b - c
    if disc < 0:                                          # the line passes the sphere by
        return None
    t = -b - math.sqrt(disc)
    return t if t >= 0 else None                          # below 0: the origin is inside, which Raycast ignores

origin, direction = (0.0, 0.0, 0.0), (0.0, 0.0, 1.0)     # a ray straight down the z axis
spheres = {"A": ((0.0, 0.0, 10.0), 1.0), "B": ((0.5, 0.0, 6.0), 1.0), "C": ((3.0, 0.0, 4.0), 1.0)}
hits = {}
for name, (center, radius) in spheres.items():
    t = ray_sphere(origin, direction, center, radius)
    print(f"sphere {name}: {'missed' if t is None else f'hit at distance {t:.3f}'}")
    if t is not None:
        hits[name] = t
first = min(hits, key=hits.get)
t = hits[first]
point = tuple(o + d * t for o, d in zip(origin, direction))
normal = tuple((p - c) / spheres[first][1] for p, c in zip(point, spheres[first][0]))
print("first hit:", first, " point", tuple(round(v, 3) for v in point), " normal", tuple(round(v, 3) for v in normal))`, after: `The ray passes sphere C by, and meets both A and B. B is nearer: the ray enters it at 5.134, before reaching A at 9, so B is the hit that Physics.Raycast reports. The normal at the hit point leans back towards the ray and slightly to the left, the way B's surface faces there; a hitscan weapon would use it to orient a bullet hole or a spark.`, predict: { type: 'mcq', q: 'A ray goes from the origin along +z. Sphere A, of radius 1, is centred at (0, 0, 10), sphere B at (0.5, 0, 6) and sphere C at (3, 0, 4). Which sphere does Physics.Raycast report, and at what distance?', options: ['B, at about 5.13', 'A, at 9', 'C, at about 3.13', 'B, at 6'], answer: 0, explain: 'C is 3 units off the ray, more than its radius, so the ray misses it. B is entered at 6 − √(1 − 0.25) ≈ 5.13, before A at 9.', expect: ['first hit: B  point (0.0, 0.0, 5.134)  normal (-0.5, 0.0, -0.866)'] } },
      { type: 'demo', title: 'Aim a ray', md: `Turn the ray and change its length, and watch which collider it reports, with the hit point and the normal.`, demo: 'raycast' },
      { type: 'text', title: 'Line of sight', md: `Can the guard see the player? A raycast answers part of it, but rays cost far more than comparing numbers, so a good test runs the cheap checks first and casts the ray only when they pass: is the player close enough, then inside the guard's view cone, using the dot product from [the vectors lesson](#/concept/vectors), and only then, is anything in between?` },
      { type: 'demo', title: 'Step through a line-of-sight test', md: `Four positions of the player, each stopping at a different test.`, demo: 'walk-line-of-sight' },
      { type: 'code', title: 'A hitscan gun and a guard', lang: 'csharp', run: false, md: `HitscanGun shoots a ray from the camera through the mouse cursor, pushes what it hits and draws the shot in the Scene view. Guard runs the three tests of the walkthrough, and draws its view cone and its line of sight in the Scene view while it is selected. Put each class in a file of its own, named after it.`, code: `using UnityEngine;
using UnityEngine.InputSystem;

public class HitscanGun : MonoBehaviour
{
    [SerializeField] Camera cam;
    [SerializeField] float range = 50f;
    [SerializeField] LayerMask shootable = ~0;              // every layer, unless set in the Inspector

    void Update()
    {
        if (!Mouse.current.leftButton.wasPressedThisFrame) return;
        Ray ray = cam.ScreenPointToRay(Mouse.current.position.ReadValue());   // from the camera through the cursor
        if (Physics.Raycast(ray, out RaycastHit hit, range, shootable, QueryTriggerInteraction.Ignore))
        {
            Debug.Log("Hit " + hit.collider.name + " at " + hit.distance.ToString("F1") + " m");
            if (hit.rigidbody != null)
                hit.rigidbody.AddForceAtPosition(ray.direction * 5f, hit.point, ForceMode.Impulse);
            Debug.DrawLine(ray.origin, hit.point, Color.red, 1f);                // shown in the Scene view for 1 s
        }
    }
}

public class Guard : MonoBehaviour
{
    [SerializeField] Transform player;
    [SerializeField] float viewDistance = 8f;
    [SerializeField] float halfAngle = 45f;                 // degrees on each side of forward
    [SerializeField] LayerMask blocksSight;                 // walls and other obstacles, not the player

    public bool CanSee()
    {
        Vector3 eye = transform.position + Vector3.up * 1.6f;
        Vector3 toPlayer = player.position + Vector3.up * 1.6f - eye;
        float d = toPlayer.magnitude;
        if (d > viewDistance) return false;                                    // too far
        Vector3 u = toPlayer / d;
        if (Vector3.Dot(transform.forward, u) < Mathf.Cos(halfAngle * Mathf.Deg2Rad)) return false;   // outside the cone
        return !Physics.Raycast(eye, u, d, blocksSight, QueryTriggerInteraction.Ignore);              // nothing in between
    }

    void OnDrawGizmosSelected()                             // drawn in the Scene view while the guard is selected
    {
        if (player == null) return;
        Vector3 eye = transform.position + Vector3.up * 1.6f;
        Gizmos.color = CanSee() ? Color.green : Color.red;
        Gizmos.DrawLine(eye, player.position + Vector3.up * 1.6f);
        Gizmos.color = Color.yellow;
        Gizmos.DrawLine(eye, eye + Quaternion.AngleAxis(-halfAngle, Vector3.up) * transform.forward * viewDistance);
        Gizmos.DrawLine(eye, eye + Quaternion.AngleAxis(halfAngle, Vector3.up) * transform.forward * viewDistance);
    }
}` },
      { type: 'image', title: 'The guard in the Unity Editor', src: 'assets/images/unity/raycasts-guard-gizmos.png', alt: "The Unity Editor with the Guard capsule selected: two yellow lines mark the edges of its view cone, and a red line runs from its eye towards the player, who stands behind a wall. The Inspector shows the Guard script with View Distance 8, Half Angle 45 and Blocks Sight set to Default.", after: `The Guard from the script above, selected so that its gizmos show. The player is within 8 m and inside the cone, but the line of sight is red, because the wall stands in between. **Blocks Sight** holds only the Default layer, which the wall is on. Both capsules sit on the Ignore Raycast layer, and the mask leaves the player out on purpose: a ray that reached the player's collider would count the player as an obstacle.` },
      { type: 'text', title: 'Thicker rays and every hit', md: `A ray is infinitely thin, so it slips through gaps that a bullet or a character could not. **Physics.SphereCast** sweeps a sphere along the ray instead, and **BoxCast** and **CapsuleCast** sweep a box or a capsule: use them for ground checks with some width, and for projectiles with a size. **Physics.RaycastAll** returns every collider along the ray, not only the first, but in no particular order: sort the hits by distance before using them. Draw rays while testing with \`Debug.DrawRay\` and \`Debug.DrawLine\`, or with Gizmos as the guard does.` },
      { type: 'check', question: { type: 'mcq', q: 'A ground check casts a ray straight down from the centre of the player, who stands inside a large trigger zone. The ray reports the zone instead of the floor. What fixes it?', options: ['Pass QueryTriggerInteraction.Ignore, so that the ray skips trigger colliders', 'Cast the ray upwards', 'Make the ray shorter', 'Nothing: rays never hit triggers'], answer: 0, explain: 'By default rays hit triggers. Ignoring them, or leaving the zone\'s layer out of the mask, lets the ray reach the floor.' } }
    ],
    when: `- Use Physics.Raycast for hitscan weapons, ground checks, line of sight, and picking objects under the mouse with Camera.ScreenPointToRay.
- Use SphereCast or CapsuleCast when the thing you test has a size, and RaycastAll when every object along the line matters, such as a bullet that pierces.
- Run cheap tests, such as distance and angle, before casting, and give every cast a sensible maxDistance and a layer mask.`,
    pitfalls: `- Expecting a ray to report the collider it starts inside: it never does, so start ground checks above the feet.
- Forgetting that rays hit triggers by default, so pickups and zones block shots and ground checks.
- Treating RaycastAll's array as sorted from near to far.
- Leaving out maxDistance and the layer mask, so that every cast tests the whole scene.
- Casting from the exact surface of the shooter's own collider, so that the first hit is the shooter.`,
    takeaways: [
      'Physics.Raycast returns true when the ray meets a collider, and fills a RaycastHit with collider, point, normal and distance.',
      'hit.point = origin + direction × hit.distance; the normal is the way the surface faces there.',
      'A line-of-sight test checks distance and the view cone first and casts the ray last.',
      'SphereCast gives the ray a thickness; RaycastAll returns every hit, unsorted.'
    ],
    quiz: [
      { type: 'fill', q: 'A ray starts at (2, 1, 0), points along (1, 0, 0) and hits a wall at a distance of 3. What is the x coordinate of hit.point?', answer: ['5'], explain: 'hit.point = origin + direction × distance = (2, 1, 0) + (3, 0, 0) = (5, 1, 0).' },
      { type: 'mcq', q: 'A ray starts inside a box collider and points out of it. Does Physics.Raycast report that box?', options: ['No: rays never report a collider they start inside', 'Yes, at distance 0', 'Yes, at the point where it leaves the box', 'Only if the box is a trigger'], answer: 0, explain: 'The Raycast reference says it: rays do not detect colliders whose inside they start from.' },
      { type: 'mcq', q: 'Which RaycastHit field says which way the surface faces where the ray hit it?', options: ['normal', 'point', 'distance', 'barycentricCoordinate'], answer: 0, explain: 'The normal is a direction of length 1, pointing out of the surface at the hit point.' },
      { type: 'tf', q: 'Physics.RaycastAll returns its hits sorted from the nearest to the farthest.', answer: false, explain: 'The order is not guaranteed; sort by hit.distance when the order matters.' },
      { type: 'mcq', q: 'A projectile 0.4 units wide must not pass through gaps narrower than itself. Which cast fits?', options: ['Physics.SphereCast with a radius of 0.2', 'Physics.Raycast', 'Physics.RaycastAll', 'Camera.ScreenPointToRay'], answer: 0, explain: 'A sphere cast sweeps a sphere along the ray, so it treats the projectile as having a size.' },
      { type: 'mcq', q: 'Why does a good line-of-sight test check the distance and the view cone before casting the ray?', options: ['They are cheap comparisons that rule out most cases before the more expensive raycast', 'Raycasts cannot measure distance', 'The ray must know the angle first', 'Unity only allows one raycast per frame'], answer: 0, explain: 'Comparing a distance and a dot product costs almost nothing; a raycast searches the physics scene. Most guards are far away or looking elsewhere.' }
    ],
    problems: [
      {
        id: 'ray-circle',
        title: 'Where a Ray Meets a Circle',
        difficulty: 'medium',
        prompt: `Write \`ray_circle(origin, direction, center, radius)\` for 2D points given as \`(x, y)\` tuples. \`direction\` has length 1. Return the distance along the ray to the first point where it meets the circle, or \`None\` if it misses.

Follow Physics.Raycast: the ray goes forwards only, a ray that only touches the circle counts as a hit, and a ray that starts inside the circle returns \`None\`.

Method: with m = origin − center, b = m · direction and c = m · m − radius², the ray misses when c > 0 and b > 0 (outside, pointing away) or when b² − c < 0; otherwise the distance is −b − √(b² − c), if it is not negative.

Example: \`ray_circle((0, 0), (1, 0), (5, 0), 1)\` returns \`4.0\`.`,
        starter: `import math

def ray_circle(origin, direction, center, radius):
    mx, my = origin[0] - center[0], origin[1] - center[1]
    b = mx * direction[0] + my * direction[1]
    c = mx * mx + my * my - radius * radius
    disc = b * b - c
    if disc < 0:
        return None
    return -b - math.sqrt(disc)               # also "hits" circles behind the ray, at a negative distance`,
        solution: `import math

def ray_circle(origin, direction, center, radius):
    mx, my = origin[0] - center[0], origin[1] - center[1]
    b = mx * direction[0] + my * direction[1]
    c = mx * mx + my * my - radius * radius
    if c > 0 and b > 0:
        return None
    disc = b * b - c
    if disc < 0:
        return None
    t = -b - math.sqrt(disc)
    return t if t >= 0 else None`,
        hints: ['c > 0 means the origin is outside the circle, and b > 0 that the ray points away from the centre: then it can never hit.', 'A negative distance means the hit lies behind the origin, or that the origin is inside: return None for both.'],
        explain: `Substituting origin + direction × t into the circle's equation gives a quadratic in t, and −b − √(b² − c) is its smaller root: the point where the ray enters. Physics engines solve exactly this for sphere and circle colliders, and the early exits are why a ray pointing away from an object costs almost nothing.`,
        tests: [
          { call: 'ray_circle((0, 0), (1, 0), (5, 0), 1)', expect: '4.0' },
          { call: 'ray_circle((0, 0), (1, 0), (5, 3), 1)', expect: 'None' },
          { name: 'off centre', call: 'ray_circle((0, 0), (1, 0), (5, 1), 2)', expect: '5 - math.sqrt(3)', hidden: true },
          { name: 'pointing away', call: 'ray_circle((0, 0), (-1, 0), (5, 0), 1)', expect: 'None', hidden: true },
          { name: 'starting inside', call: 'ray_circle((5, 0), (1, 0), (5, 0), 1)', expect: 'None', hidden: true },
          { name: 'just touching', call: 'ray_circle((0, 0), (1, 0), (5, 1), 1)', expect: '5.0', hidden: true },
          { name: 'a circle behind', call: 'ray_circle((0, 0), (0, 1), (0, -4), 1)', expect: 'None', hidden: true }
        ]
      }
    ],
    refs: [
      { title: 'Physics.Raycast (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/Physics.Raycast.html' },
      { title: 'RaycastHit (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/RaycastHit.html' },
      { title: 'Physics.SphereCast (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/Physics.SphereCast.html' },
      { title: 'QueryTriggerInteraction (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/QueryTriggerInteraction.html' },
      { title: 'Debug.DrawRay (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/Debug.DrawRay.html' }
    ]
  },
  // =====================================================================================
  {
    id: 'layers-masks',
    branch: 'physics',
    title: 'Layers and Collision Masks',
    short: 'Layer masks',
    level: 2,
    minutes: 30,
    prereqs: ['raycasts'],
    tags: ['layer', 'LayerMask', 'bitmask', 'bit shift', '1 << layer', 'GetMask', 'NameToLayer', 'culling mask', 'Ignore Raycast', 'DefaultRaycastLayers', 'Layer Collision Matrix', 'bitwise'],
    summary: 'Every GameObject sits on one of 32 layers, and a LayerMask is one 32-bit number with a bit for each layer. 1 << layer turns a layer into a mask, | combines masks, ~ inverts one and & tests one. Raycasts, overlap tests, cameras and lights take masks, so that each sees only the layers it should.',
    why: `A gun that shoots its own player, a ground check that stands on a pickup, a camera that draws the minimap icons: these bugs come from casts and cameras that see every layer. A layer mask fixes each of them in one argument. Masks are bit patterns, though, and confusing a layer number with a mask, such as passing 8 where 1 << 8 was meant, is one of the most common physics bugs in Unity.`,
    objectives: [
      'Assign layers, and explain how a LayerMask stores 32 layers in the bits of one int',
      'Build and test masks with 1 << layer, |, ~ and &, and with LayerMask.GetMask',
      'Filter raycasts with masks, and tell a layer index from a mask'
    ],
    sections: [
      { type: 'text', title: 'Thirty-two layers', md: `Every GameObject is on exactly one **layer**, chosen in the Layer drop-down at the top right of the Inspector. There are 32. Unity names a few, such as Default, TransparentFX, Ignore Raycast, Water and UI, and you name others in **Project Settings > Tags and Layers**, for example Player, Enemies, Ground and Pickups.

Layers decide what meets what: which pairs collide ([the Layer Collision Matrix](#/concept/colliders-triggers)), which colliders a ray can hit, which objects a camera draws (its Culling Mask) and which a light lights. Tags, by contrast, only name things for scripts.` },
      { type: 'text', title: 'A mask is 32 bits', md: `A **LayerMask** selects any set of layers with a single int: bit number n is 1 when layer n is included. A mask with layers 7 and 8 is the number with bits 7 and 8 set:

$$ mask = 2^a + 2^b + … $$
:::where
mask — the int a LayerMask holds
a, b, … — the numbers of the layers in the mask; each adds its own power of two
:::

In C#, you build and test masks with bit operations:

- \`1 << 8\` is the mask of layer 8 alone: 256.
- \`(1 << 7) | (1 << 8)\` combines layers 7 and 8: 384. \`LayerMask.GetMask("Enemies", "Ground")\` does the same by name.
- \`~(1 << 6)\` is every layer except 6.
- \`(mask & (1 << 7)) != 0\` asks whether a mask includes layer 7.
- \`LayerMask.NameToLayer("Ground")\` returns the layer number, such as 8, which is not a mask.` },
      { type: 'code', title: 'Masks in numbers', md: `C# ints have 32 bits, and the top bit is the sign; to_int32 makes Python's unlimited ints behave the same way.`, code: `def to_int32(value):                    # a C# int: 32 bits, and the top bit is the sign
    value &= 0xFFFFFFFF
    return value - (1 << 32) if value & (1 << 31) else value

layers = {"Default": 0, "Ignore Raycast": 2, "Player": 6, "Enemies": 7, "Ground": 8}

def get_mask(*names):                     # what LayerMask.GetMask does
    mask = 0
    for name in names:
        mask |= 1 << layers[name]
    return mask

mask = get_mask("Ground", "Enemies")
print("GetMask(Ground, Enemies) =", mask, "  bits:", format(mask, "012b"))
print("holds Enemies:", (mask & (1 << layers["Enemies"])) != 0, "  holds Player:", (mask & (1 << layers["Player"])) != 0)
print("~(1 << Player) =", to_int32(~(1 << layers["Player"])), "  (every layer except Player)")
print("Physics.DefaultRaycastLayers =", to_int32(~(1 << layers["Ignore Raycast"])))`, after: `Layers 7 and 8 give 128 + 256 = 384, two bits next to each other. Inverting a mask sets every other bit, the sign bit included, so ~(1 << 6) is the negative number -65, and Unity's default for raycasts, every layer but Ignore Raycast, is -5. Negative masks are normal; do not mistake them for errors.`, predict: { type: 'mcq', q: 'Enemies is layer 7 and Ground is layer 8. What int does LayerMask.GetMask("Ground", "Enemies") return?', options: ['384', '15', '78', '56'], answer: 0, explain: 'Each layer adds its own power of two: 2^7 + 2^8 = 128 + 256 = 384.', expect: ['GetMask(Ground, Enemies) = 384   bits: 000110000000'] } },
      { type: 'demo', title: 'Build a mask', md: `Tick the layers a ray may hit, and watch the bits, the int and the first object the ray reports down a corridor.`, demo: 'layermask' },
      { type: 'text', title: 'Masks in casts and fields', md: `Every physics query takes a mask: \`Physics.Raycast(origin, direction, maxDistance, layerMask)\`. Without one, it uses \`Physics.DefaultRaycastLayers\`, every layer except Ignore Raycast. A \`[SerializeField] LayerMask\` field shows a drop-down of the layers in the Inspector, which is the clearest way to give a script its mask.

:::warn
Passing a layer number where a mask is expected is a classic mistake: \`Physics.Raycast(origin, direction, 100f, 8)\` does not test layer 8, it tests the mask 8, which is layer 3 alone. Write \`1 << 8\`, or use a LayerMask field.
:::` },
      { type: 'code', title: 'A ground check with a mask', lang: 'csharp', run: false, md: `The mask comes from the Inspector, where Ground and anything walkable are ticked. Start shows the difference between a layer number and a mask, and tests whether the object's own layer is in the mask.`, code: `using UnityEngine;

public class GroundCheck : MonoBehaviour
{
    [SerializeField] LayerMask ground;                  // tick Ground, and anything walkable, in the Inspector
    [SerializeField] float reach = 1.1f;                // from the pivot to just below the feet

    public bool IsGrounded() =>
        Physics.Raycast(transform.position, Vector3.down, reach, ground, QueryTriggerInteraction.Ignore);

    void Start()
    {
        int groundLayer = LayerMask.NameToLayer("Ground");       // a layer number, such as 8
        int onlyGround = 1 << groundLayer;                        // a mask with that one bit, such as 256
        Debug.Log("Ground is layer " + groundLayer + ", its mask is " + onlyGround + ", and the field holds " + ground.value);
        bool selfIncluded = (ground.value & (1 << gameObject.layer)) != 0;
        Debug.Log("This object's own layer is in the mask: " + selfIncluded);
    }
}` },
      { type: 'check', question: { type: 'mcq', q: 'A script calls Physics.Raycast(origin, direction, 100f, 8), meaning to hit only the Ground layer, which is layer 8. Which layers does the ray actually test?', options: ['Layer 3 only', 'Layer 8 only', 'Layers 0 to 8', 'Every layer'], answer: 0, explain: 'The fourth argument is a mask, and 8 is binary 1000: bit 3. The mask for layer 8 is 1 << 8, which is 256.' } }
    ],
    when: `- Put objects that behave alike on one layer: Player, Enemies, Ground, Projectiles, Pickups, Ignore Raycast for helper volumes.
- Give every raycast and overlap test a mask, ideally from a LayerMask field set in the Inspector.
- Use the Layer Collision Matrix for pairs that should never meet, and a camera's Culling Mask for what a camera should not draw.`,
    pitfalls: `- Passing a layer number where a mask is expected: 8 means layer 3, while layer 8 is 1 << 8.
- Reading a negative mask as an error: any mask that includes layer 31, or is built with ~, is negative.
- Testing a mask with == instead of &, which only matches masks with exactly one bit.
- Changing a parent's layer and expecting the children to follow: each GameObject has its own layer, and the editor asks whether to change the children too.`,
    takeaways: [
      'There are 32 layers, and a LayerMask holds one bit for each.',
      '1 << layer makes a mask, | combines, ~ inverts and & tests.',
      'LayerMask.GetMask takes names and returns a mask; NameToLayer returns a layer number.',
      'Casts without a mask use DefaultRaycastLayers, every layer except Ignore Raycast, which is -5.'
    ],
    quiz: [
      { type: 'fill', q: 'What is the int value of the mask that holds layers 3 and 6 only?', answer: ['72'], explain: '2^3 + 2^6 = 8 + 64 = 72.' },
      { type: 'mcq', q: 'Which expression gives the mask of every layer except layer 6?', options: ['~(1 << 6)', '1 << ~6', '~6', '-6'], answer: 0, explain: '1 << 6 sets bit 6 alone; ~ flips every bit, so all layers but 6 remain.' },
      { type: 'mcq', q: 'What does LayerMask.NameToLayer("Ground") return when Ground is layer 8?', options: ['8, a layer number', '256, a mask', 'A LayerMask holding Ground', 'true'], answer: 0, explain: 'NameToLayer returns the layer number; 1 << 8 or LayerMask.GetMask("Ground") gives the mask.' },
      { type: 'tf', q: 'A layer mask that includes every layer is a negative int.', answer: true, explain: 'Including layer 31 sets the sign bit of a 32-bit int: every layer at once is -1.' },
      { type: 'mcq', q: 'How do you test whether a mask includes layer 7?', options: ['(mask & (1 << 7)) != 0', 'mask == 7', 'mask > 7', '(mask | 7) != 0'], answer: 0, explain: 'The & keeps only bit 7 of the mask; it is non-zero exactly when the layer is included.' },
      { type: 'mcq', q: 'A shot should pass through glass panes and pickups and hit enemies and walls. What do you do?', options: ['Leave the Glass and Pickups layers out of the raycast\'s mask', 'Make the glass a trigger', 'Delete the glass collider', 'Put the enemies on Ignore Raycast'], answer: 0, explain: 'With their layers out of the mask, the ray passes through them as if they were not there.' }
    ],
    problems: [
      {
        id: 'first-hit-mask',
        title: 'The First Hit Through a Mask',
        difficulty: 'easy',
        prompt: `A ray meets several objects, each given as \`(name, distance, layer)\`, in any order. Write \`first_hit(objects, mask, max_distance=float("inf"))\` that returns the name of the nearest object within \`max_distance\` whose layer is in \`mask\`, like Physics.Raycast with a layer mask, or \`None\` if there is none.

The mask works like Unity's: layer n is included when bit n is set, and a negative mask, such as \`-1\`, includes the high layers too.

Example: with \`[("Pickup", 2, 10), ("Glass", 4, 9), ("Enemy", 6, 7), ("Wall", 9, 8)]\`, the mask \`-1\` (every layer) gives \`"Pickup"\`, and the mask \`1 << 8\` gives \`"Wall"\`.`,
        starter: `def first_hit(objects, mask, max_distance=float("inf")):
    for name, distance, layer in sorted(objects, key=lambda o: o[1]):
        if distance <= max_distance:
            return name                          # ignores the mask
    return None`,
        solution: `def first_hit(objects, mask, max_distance=float("inf")):
    for name, distance, layer in sorted(objects, key=lambda o: o[1]):
        if distance > max_distance:
            return None
        if mask & (1 << layer):
            return name
    return None`,
        hints: ['Sort by distance first: the objects can arrive in any order.', 'mask & (1 << layer) is non-zero exactly when the layer is in the mask; Python handles negative masks the same way C# does.'],
        explain: `A layer mask is just a set of layers packed into bits, and testing membership is one & per object. Sorting by distance and skipping the objects whose layer is masked out is exactly what Physics.Raycast does with a layerMask argument, which is why masking glass out lets a shot pass straight through it.`,
        tests: [
          { call: 'first_hit([("Pickup", 2, 10), ("Glass", 4, 9), ("Enemy", 6, 7), ("Wall", 9, 8)], -1)', expect: '"Pickup"' },
          { call: 'first_hit([("Pickup", 2, 10), ("Glass", 4, 9), ("Enemy", 6, 7), ("Wall", 9, 8)], 1 << 8)', expect: '"Wall"' },
          { name: 'glass and pickups masked out', call: 'first_hit([("Pickup", 2, 10), ("Glass", 4, 9), ("Enemy", 6, 7), ("Wall", 9, 8)], ~((1 << 9) | (1 << 10)))', expect: '"Enemy"', hidden: true },
          { name: 'beyond the maximum distance', call: 'first_hit([("Pickup", 2, 10), ("Glass", 4, 9), ("Enemy", 6, 7), ("Wall", 9, 8)], 1 << 7, max_distance=5)', expect: 'None', hidden: true },
          { name: 'objects out of order', call: 'first_hit([("Wall", 9, 8), ("Enemy", 6, 7)], 384)', expect: '"Enemy"', hidden: true },
          { name: 'nothing to hit', call: 'first_hit([], -1)', expect: 'None', hidden: true },
          { name: 'an empty mask', call: 'first_hit([("Pickup", 2, 10), ("Glass", 4, 9)], 0)', expect: 'None', hidden: true }
        ]
      }
    ],
    refs: [
      { title: 'Layers and layerMasks (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/layers-and-layermasks.html' },
      { title: 'Uses of layers in Unity (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/use-layers.html', note: 'Including the default raycast layers' },
      { title: 'LayerMask (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/LayerMask.html' },
      { title: 'LayerMask.GetMask (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/LayerMask.GetMask.html' }
    ]
  },
  // =====================================================================================
  {
    id: 'physics-2d',
    branch: 'physics',
    title: '2D Physics',
    short: '2D physics',
    level: 2,
    minutes: 35,
    prereqs: ['colliders-triggers'],
    softPrereqs: ['sprites-tilemaps'],
    tags: ['2D physics', 'Rigidbody2D', 'Collider2D', 'BoxCollider2D', 'CircleCollider2D', 'CapsuleCollider2D', 'TilemapCollider2D', 'CompositeCollider2D', 'body type', 'Gravity Scale', 'Physics2D.Raycast', 'RaycastHit2D', 'OnCollisionEnter2D', 'platformer', 'jump'],
    summary: 'Unity has a second physics engine for 2D, with Rigidbody2D, the Collider2D family and their own messages and queries. Most 3D ideas carry over with 2D in the name, but the two engines never meet. Tilemap levels get a Tilemap Collider 2D merged by a Composite Collider 2D, and platformers tune jump speed and gravity scale for the feel they want.',
    why: `A 2D game built with 3D colliders by mistake, or a script waiting for OnCollisionEnter on a 2D body, fails silently: nothing collides and no message arrives. Knowing which names belong to which engine, and the few things that differ in 2D, such as body types and gravity scale, avoids an afternoon of confusion and gives a platformer the snappy jump that players expect.`,
    objectives: [
      'Set up 2D physics with Rigidbody2D, Collider2D components and the 2D messages, kept apart from 3D physics',
      'Give a tilemap level collision with a Tilemap Collider 2D and a Composite Collider 2D',
      'Choose a jump speed and a gravity scale from the height and airtime a design asks for'
    ],
    sections: [
      { type: 'text', title: 'Two physics engines', md: `3D physics and 2D physics are separate engines in Unity, each with its own components, and they never interact: a Rigidbody2D only ever meets Collider2D components, and a 3D Rigidbody only 3D colliders. The ideas carry over, and so do most names, with 2D added:

| 3D | 2D |
| --- | --- |
| Rigidbody | Rigidbody2D, with a Body Type: Dynamic, Kinematic or Static |
| Box, Sphere, Capsule, Mesh Collider | Box, Circle, Capsule, Polygon Collider 2D; also Edge, Tilemap and Composite Collider 2D |
| Use Gravity | Gravity Scale: 0 for none, 1 for normal, more for heavier |
| OnCollisionEnter(Collision), OnTriggerEnter(Collider) | OnCollisionEnter2D(Collision2D), OnTriggerEnter2D(Collider2D) |
| Physics.Raycast, which fills a RaycastHit | Physics2D.Raycast, which returns a RaycastHit2D |
| Physics Material | Physics Material 2D |
| Project Settings > Physics | Project Settings > Physics 2D |

A 2D body moves in x and y and turns around z. Characters usually tick **Freeze Rotation** under Constraints, so that they do not tip over.` },
      { type: 'text', title: 'Jumps and gravity scale', md: `Gravity in 2D is (0, −9.81) by default, multiplied for each body by its **Gravity Scale**. A jump that starts upwards at speed v rises until gravity has used that speed up:

$$ height = v² / (2 × g × s)    airtime = 2 × v / (g × s) $$
:::where
v — the jump speed, upwards, in m/s
g — the strength of gravity, 9.81 m/s²
s — the body's Gravity Scale
height — how high the jump rises
airtime — how long until it comes back down to the same height
:::

Platformers raise the gravity scale and the jump speed together: the height stays, the airtime shrinks, and the jump feels snappier.` },
      { type: 'code', title: 'Height and airtime', md: `One jump speed with two gravity scales, and a faster jump that brings the height back.`, code: `import math

g = 9.81                                            # Physics2D.gravity is (0, -9.81) by default
for jump_speed, scale in [(8.0, 1.0), (8.0, 2.0), (8.0 * math.sqrt(2), 2.0)]:
    height = jump_speed ** 2 / (2 * g * scale)      # where the upward speed reaches 0
    airtime = 2 * jump_speed / (g * scale)          # up and back down to the same height
    print(f"jump speed {jump_speed:5.2f} m/s, Gravity Scale {scale}: height {height:.2f} m, in the air {airtime:.2f} s")`, after: `Doubling the gravity scale halves both the height and the airtime. Raising the jump speed by √2 brings the height back to 3.26 m while the airtime stays at 1.15 s instead of 1.63 s: the same jump, a third quicker. Many platformers go further and raise the gravity scale only while the character falls.`, predict: { type: 'mcq', q: 'A jump at 8 m/s rises 3.26 m with Gravity Scale 1. How high does the same jump rise with Gravity Scale 2?', options: ['1.63 m', '3.26 m', '6.52 m', '0.82 m'], answer: 0, explain: 'The height is v² / (2 g s), so doubling s halves it.', expect: ['jump speed  8.00 m/s, Gravity Scale 2.0: height 1.63 m, in the air 0.82 s'] } },
      { type: 'text', title: 'Colliders for a tilemap', md: `A **Tilemap Collider 2D** gives every tile of a tilemap its own shape, taken from the sprite's physics shape. Thousands of small squares side by side work, but a character sliding along them can catch on the seams between tiles. Set the Tilemap Collider 2D's **Composite Operation** to **Merge** and add a **Composite Collider 2D**, which merges the squares into a few smooth outlines. The Composite Collider 2D needs a Rigidbody2D on the same object; set its Body Type to **Static**, so that the level never moves.` },
      { type: 'image', title: "The tilemap's colliders in the Inspector", src: 'assets/images/unity/physics-2d-tilemap-colliders.png', alt: "The Inspector of the Walls tilemap: a Tilemap Collider 2D with Composite Operation set to Merge, a Rigidbody 2D with Body Type Static, and a Composite Collider 2D with Geometry Type Outlines and Generation Type Synchronous.", after: `The Walls tilemap of the level from [the tilemaps lesson](#/concept/sprites-tilemaps), set up as described above: the Tilemap Collider 2D hands its tiles to the composite, the Rigidbody 2D is Static, and the Composite Collider 2D builds the outlines. **Geometry Type** Outlines makes hollow edges, which suit walls; Polygons makes solid shapes, for when something must count as inside, such as a trigger area.` },
      { type: 'code', title: 'A 2D platformer controller', lang: 'csharp', run: false, md: `Run and jump with the project-wide actions. The ground check is a 2D raycast against a Ground mask; Physics2D.Raycast returns a RaycastHit2D, whose collider is null when nothing was hit. Gravity grows while the character falls.`, code: `using UnityEngine;
using UnityEngine.InputSystem;

[RequireComponent(typeof(Rigidbody2D))]
public class Platformer2D : MonoBehaviour
{
    [SerializeField] float runSpeed = 6f;               // m/s
    [SerializeField] float jumpSpeed = 11f;             // m/s, upwards
    [SerializeField] float fallGravity = 2.5f;          // Gravity Scale while falling, for a snappier jump
    [SerializeField] float footReach = 1.05f;           // from the pivot to just below the feet
    [SerializeField] LayerMask ground;
    Rigidbody2D body;
    InputAction move, jump;
    bool jumpQueued;

    void Awake()
    {
        body = GetComponent<Rigidbody2D>();
        move = InputSystem.actions.FindAction("Move");
        jump = InputSystem.actions.FindAction("Jump");
    }

    void Update()
    {
        if (jump.WasPressedThisFrame()) jumpQueued = true;
    }

    void FixedUpdate()
    {
        Vector2 v = body.linearVelocity;
        v.x = move.ReadValue<Vector2>().x * runSpeed;
        bool grounded = Physics2D.Raycast(body.position, Vector2.down, footReach, ground).collider != null;
        if (jumpQueued && grounded) v.y = jumpSpeed;
        jumpQueued = false;
        body.gravityScale = v.y < 0f ? fallGravity : 1f;
        body.linearVelocity = v;
    }
}` },
      { type: 'text', title: 'Unrealistic on purpose', md: `2D games break physics in ways players expect:

- **One-way platforms**: the player jumps up through a platform from below and lands on top of it. A **Platform Effector 2D** on the platform, with **Used By Effector** ticked on its collider, makes it solid from one side only.
- **A gravity scale above 1** for the player, as above, often raised further while falling.
- **No bounce and no spin**: the player's Rigidbody 2D has its rotation frozen and a Physics Material 2D with no bounciness, so that it lands like a character rather than a crate.
- **No friction against walls**: a Physics Material 2D with zero friction on the player, so that pushing into a wall in mid-air does not hold it there.` },
      { type: 'check', question: { type: 'mcq', q: 'A player with a Rigidbody2D and a Box Collider 2D walks into a coin that has a Sphere Collider with Is Trigger ticked. The coin\'s script has OnTriggerEnter2D. What happens?', options: ['Nothing: the coin\'s collider is 3D, and 2D and 3D physics never meet', 'OnTriggerEnter2D runs', 'OnTriggerEnter runs instead', 'The player is blocked by the coin'], answer: 0, explain: 'The coin needs a 2D collider, such as a Circle Collider 2D, to take part in 2D physics.' } }
    ],
    when: `- Use 2D physics for every 2D game: platformers, top-down games, puzzle games with sprites.
- Use Static bodies with a Composite Collider 2D for tilemap levels, Dynamic bodies for things that fall and are pushed, and Kinematic bodies for moving platforms.
- Tune jumps with the jump speed and the gravity scale together, and raise gravity while falling for a snappier feel.`,
    pitfalls: `- Mixing 2D and 3D components, which never interact.
- Writing OnCollisionEnter instead of OnCollisionEnter2D in a 2D game: the 3D message never arrives.
- Using a Tilemap Collider 2D without merging, so that characters catch on the seams between tiles.
- Checking a RaycastHit2D as if it were a bool from Physics.Raycast instead of testing hit.collider.
- Forgetting Freeze Rotation on a character, which then tips over at the first bump.`,
    takeaways: [
      '2D and 3D physics are separate engines; their components never interact.',
      'Rigidbody2D has a Body Type, Dynamic, Kinematic or Static, and a Gravity Scale.',
      'A jump at speed v rises v² / (2 g s) and lasts 2 v / (g s).',
      'Tilemap Collider 2D with Composite Operation Merge, plus a Composite Collider 2D on a Static body, gives a level smooth collision.'
    ],
    quiz: [
      { type: 'fill', q: 'A jump starts at 10 m/s with gravity 10 m/s² and Gravity Scale 1. How many metres high does it rise?', answer: ['5'], explain: 'v² / (2 g s) = 100 / 20 = 5 m.' },
      { type: 'mcq', q: 'Which message does a 2D trigger send when another 2D collider enters it?', options: ['OnTriggerEnter2D(Collider2D other)', 'OnTriggerEnter(Collider other)', 'OnCollisionEnter2D(Collision2D collision)', 'OnTrigger2D()'], answer: 0, explain: 'The 2D messages end in 2D and take 2D types.' },
      { type: 'mcq', q: 'What does a Composite Collider 2D add to a tilemap with a Tilemap Collider 2D set to Merge?', options: ['It merges the tiles\' shapes into a few smooth outlines', 'It makes every tile a trigger', 'It gives every tile a Rigidbody2D', 'It turns the tilemap into 3D colliders'], answer: 0, explain: 'Merged outlines remove the seams between tiles that characters catch on.' },
      { type: 'tf', q: 'A Rigidbody2D can collide with a 3D Box Collider.', answer: false, explain: '2D and 3D physics are separate engines and never interact.' },
      { type: 'mcq', q: 'Which Body Type suits a moving platform that a script moves along a path?', options: ['Kinematic', 'Dynamic', 'Static', 'None: platforms need no Rigidbody2D'], answer: 0, explain: 'A Kinematic body follows the script exactly and still pushes dynamic bodies, such as the player.' },
      { type: 'mcq', q: 'A designer doubles a character\'s Gravity Scale and wants the same jump height. What must happen to the jump speed?', options: ['Multiply it by √2, about 1.41', 'Double it', 'Leave it as it is', 'Halve it'], answer: 0, explain: 'The height is v² / (2 g s): doubling s needs v² doubled, so v times √2.' }
    ],
    problems: [
      {
        id: 'jump-design',
        title: 'Height and Airtime to Speed and Gravity',
        difficulty: 'medium',
        prompt: `A designer describes a jump by its height in metres and its airtime in seconds, from take-off back to the same height. Write \`jump_for(height, airtime, g=9.81)\` that returns \`(jump_speed, gravity_scale)\` that produce exactly that jump in Unity's 2D physics.

Use height = v² / (2 g s) and airtime = 2 v / (g s), where v is the jump speed and s the gravity scale. Solving the two together gives v = 4 × height / airtime and s = 8 × height / (g × airtime²).

Example: \`jump_for(2, 1)\` returns \`(8.0, 1.6309...)\`.`,
        starter: `import math

def jump_for(height, airtime, g=9.81):
    return (math.sqrt(2 * g * height), 1.0)      # keeps gravity as it is, so the airtime is ignored`,
        solution: `def jump_for(height, airtime, g=9.81):
    speed = 4 * height / airtime
    scale = 8 * height / (g * airtime * airtime)
    return (speed, scale)`,
        hints: ['Divide the height equation by the airtime equation: v cancels in a useful way.', 'Check your answer by putting v and s back into the two formulas.'],
        explain: `With gravity fixed, the height decides the airtime, so a designer who wants a high jump that is also quick has to change gravity. Two numbers, speed and gravity scale, give exactly the two that matter to the player, height and time in the air. This is why platformers so often run with gravity scales of 2 to 4.`,
        tests: [
          { call: 'jump_for(2, 1)', expect: '(8.0, 16 / 9.81)' },
          { call: 'jump_for(2, 1, g=10)', expect: '(8.0, 1.6)' },
          { name: 'the jump from the lesson', call: 'jump_for(3.26, 1.63)', expect: '(8.0, 8 * 3.26 / (9.81 * 1.63 ** 2))', hidden: true },
          { name: 'a quick jump', call: 'jump_for(1, 0.5)', expect: '(8.0, 32 / 9.81)', hidden: true },
          { name: 'a floaty jump', call: 'jump_for(0.5, 2)', expect: '(1.0, 4 / 39.24)', hidden: true }
        ]
      }
    ],
    refs: [
      { title: '2D physics (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/2d-physics/2d-physics.html' },
      { title: 'Introduction to Rigidbody 2D (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/2d-physics/rigidbody/introduction-to-rigidbody-2d.html' },
      { title: 'Composite Collider 2D component reference (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/2d-physics/collider/composite-collider/composite-collider-2d-reference.html' },
      { title: 'Tilemap Collider 2D component reference (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/tilemaps/work-with-tilemaps/tilemap-collider-2d-reference.html' },
      { title: 'Physics2D.Raycast (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/Physics2D.Raycast.html' }
    ]
  },
  // =====================================================================================
  {
    id: 'joints',
    branch: 'physics',
    title: 'Joints and Springs',
    short: 'Joints',
    level: 3,
    minutes: 40,
    prereqs: ['rigidbody'],
    tags: ['joint', 'Fixed Joint', 'Hinge Joint', 'Spring Joint', 'Configurable Joint', 'anchor', 'connected body', 'limits', 'motor', 'spring', 'damper', 'damping ratio', 'critical damping', 'break force', 'OnJointBreak'],
    summary: 'Joints connect a Rigidbody to another body or to a point in space: a Fixed Joint glues, a Hinge Joint turns around an axis like a door, and a Spring Joint pulls like elastic. Springs are set by a stiffness and a damper, whose balance decides whether a body bounces or settles, and any joint can break when the force on it passes a limit.',
    why: `Doors that swing, chains and ropes, wrecking balls, bridges that collapse, vehicle suspension and ragdolls all turn single rigid bodies into mechanisms with joints. Their springs are where most of the tuning time goes, and knowing what stiffness and damping each do, and what a damping ratio of 1 means, turns guessing into one calculation.`,
    objectives: [
      'Connect bodies with Fixed, Hinge and Spring Joints, and set anchors, axes, limits and motors',
      'Tune a spring with stiffness and damping, and compute the damper that stops it bouncing',
      'Make joints breakable and react when they break'
    ],
    sections: [
      { type: 'text', title: 'Three joints', md: `A joint sits on a Rigidbody and ties it to its **Connected Body**, another Rigidbody, or to a fixed point in space when that field is empty. The **Anchor** is the point, in the body's own space, where the joint holds.

| Joint | Holds the body | Typical use |
| --- | --- | --- |
| **Fixed Joint** | still, relative to the other body | things stuck together until a blow breaks them apart |
| **Hinge Joint** | free to turn around one axis only | doors, lids, levers, wheels, pendulums |
| **Spring Joint** | at a distance that can stretch, like elastic | ropes that give, bungees, wobbly attachments |

A **Configurable Joint** can do all of these and more, axis by axis, and ragdolls are built from Character Joints.` },
      { type: 'text', title: 'Hinges', md: `A Hinge Joint turns around its **Axis** through its **Anchor**: for a door, the vertical axis (0, 1, 0) through the edge where the hinges are. Three options shape the motion:

- **Use Limits**: a minimum and maximum angle, so that a door opens to 100 degrees and no further.
- **Use Spring**: pulls the hinge towards a **Target Position** angle, so that a door swings shut on its own.
- **Use Motor**: turns the hinge at a **Target Velocity**, in degrees per second, with up to a given **Force**, like a powered wheel or a windmill.` },
      { type: 'image', title: 'A hinged door in the Inspector', src: 'assets/images/unity/joints-hinge-door.png', alt: "The Inspector of a cube called Door with a Hinge Joint: Anchor (-0.5, 0, 0), Axis (0, 1, 0), Use Spring ticked with Spring 20, Damper 3 and Target Position 0, Use Limits ticked with Min -100 and Max 100, and Break Force 2000, above the Swing Door script.", after: `The door from the script at the end of the lesson, with the values that its Awake sets. The Anchor (-0.5, 0, 0) is in the door's own space: the left edge of a cube 1 unit wide. Connected Body is empty, so the door hangs on a fixed point in the world, as if the frame were part of the wall. **Auto Configure Connected Anchor** keeps the world end of the hinge where the anchor starts, at (-0.5, 1, 0) here.` },
      { type: 'text', title: 'Springs and damping', md: `A joint's spring pulls back in proportion to how far the body is from where it should be, and its damper pushes against the body's speed:

$$ force = −k × x − c × v $$
:::where
force — the spring's push on the body
k — the stiffness: the Spring setting, in newtons per metre
x — how far the body is from the rest position
c — the Damper setting
v — the body's speed relative to the rest position
:::

With no damper, the body bounces for ever; with too little, it bounces many times; with too much, it creeps back slowly. In between lies the **critical damper**, which returns the body as fast as possible without overshooting:

$$ critical damper = 2 × √(k × m) $$
:::where
k — the stiffness
m — the mass of the body on the spring
:::

The **damping ratio** is the damper divided by the critical damper: below 1 the body bounces, at 1 it settles fastest, above 1 it creeps.` },
      { type: 'code', title: 'One spring, three dampers', md: `A 1 kg body on a spring of 50 N/m, released 1 m from rest, simulated in physics steps of 0.02 s, the way game physics integrates: velocity first, then position.`, code: `import math

def settle(k, c, m=1.0, x=1.0, dt=0.02, tol=0.01, seconds=6.0):
    """A spring with damping, released 1 m from rest; returns the deepest overshoot and the settling time."""
    v, lowest, last_out = 0.0, 0.0, 0.0
    for step in range(1, round(seconds / dt) + 1):
        a = (-k * x - c * v) / m                     # pull back towards 0, slowed by the damper
        v += a * dt
        x += v * dt
        lowest = min(lowest, x)
        if abs(x) > tol:
            last_out = step * dt
    return lowest, last_out + dt

k, m = 50.0, 1.0
critical = 2 * math.sqrt(k * m)                      # the damper that just stops the bounce
for c in [2.0, round(critical, 2), 40.0]:
    lowest, t = settle(k, c, m)
    print(f"damper {c:5}: damping ratio {c / critical:.2f}, overshoot {max(0.0, -lowest):.3f} m, settled within 1 cm after {t:.2f} s")`, after: `With a damper of 2, the body swings 0.64 m past its rest point and takes 4.5 s to settle. The critical damper, 2√50 ≈ 14.14, brings it to rest within 1 cm in about one second with no overshoot at all. Too much damping, 40, also avoids the bounce but drags the return out to 3.6 s.`, predict: { type: 'mcq', q: 'A 1 kg body hangs on a spring of 50 N/m. Which of these dampers makes it settle fastest without swinging past its rest point?', options: ['About 14.1', '2', '40', '50'], answer: 0, explain: 'The critical damper is 2√(k m) = 2√50 ≈ 14.14: the fastest return without overshoot. Less bounces; more creeps.', expect: ['damper 14.14: damping ratio 1.00, overshoot 0.000 m, settled within 1 cm after 1.02 s'] } },
      { type: 'chart', title: 'A spring with three dampers', md: `The body's position over three seconds, released 1 m from rest.`, chart: { kind: 'line', x: [0.0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1.0, 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.7, 1.8, 1.9, 2.0, 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 2.7, 2.8, 2.9, 3.0], series: [{ name: 'damper 2 (ratio 0.14)', y: [1.0, 0.729, 0.185, -0.341, -0.618, -0.571, -0.279, 0.082, 0.341, 0.4, 0.271, 0.046, -0.158, -0.254, -0.22, -0.095, 0.049, 0.145, 0.159, 0.1, 0.007, -0.071, -0.104, -0.084, -0.031, 0.026, 0.061, 0.063, 0.036, -0.001, -0.032] }, { name: 'damper 14.14 (critical)', y: [1.0, 0.801, 0.544, 0.346, 0.214, 0.13, 0.079, 0.047, 0.028, 0.017, 0.01, 0.006, 0.004, 0.002, 0.001, 0.001, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0] }, { name: 'damper 40 (ratio 2.83)', y: [1.0, 0.886, 0.78, 0.687, 0.605, 0.532, 0.469, 0.413, 0.363, 0.32, 0.282, 0.248, 0.218, 0.192, 0.169, 0.149, 0.131, 0.115, 0.102, 0.089, 0.079, 0.069, 0.061, 0.054, 0.047, 0.042, 0.037, 0.032, 0.028, 0.025, 0.022], dash: true }], xLabel: 'Time (s)', yLabel: 'Position (m)', yMin: -0.8, yMax: 1.05, hlines: [{ y: 0, label: 'rest' }] }, after: `The lightly damped spring swings to -0.62 m and back several times. The critical one drops straight to rest within a second, and the heavily damped one is still 2 cm away after three seconds. Numbers from tools/charts/spring_damper.py.` },
      { type: 'demo', title: 'Tune a spring', md: `Change the stiffness, the damper and the mass, and watch the damping ratio and the motion.`, demo: 'spring' },
      { type: 'text', title: 'Breaking joints', md: `Every joint has a **Break Force** and a **Break Torque**, both Infinity by default. Set them lower, and the joint snaps when the force or torque it needs to hold passes the limit: the physics engine removes the joint and calls **OnJointBreak(float breakForce)** on the scripts of the body. Breakable Fixed Joints make walls that crumble and props that come apart; a breakable hinge makes a door that can be kicked in.` },
      { type: 'code', title: 'A door that swings shut and can be kicked in', lang: 'csharp', run: false, md: `SwingDoor sets up its Hinge Joint in code: the vertical axis at the door's left edge, limits, a spring that closes it, and a break force. The JointLimits and JointSpring structs are filled and assigned whole.`, code: `using UnityEngine;

[RequireComponent(typeof(HingeJoint))]
public class SwingDoor : MonoBehaviour
{
    void Awake()
    {
        HingeJoint hinge = GetComponent<HingeJoint>();
        hinge.axis = Vector3.up;                                  // turns around the vertical
        hinge.anchor = new Vector3(-0.5f, 0f, 0f);                // the left edge of a door 1 unit wide
        hinge.useLimits = true;
        hinge.limits = new JointLimits { min = -100f, max = 100f };
        hinge.useSpring = true;
        hinge.spring = new JointSpring { spring = 20f, damper = 3f, targetPosition = 0f };   // swings shut
        hinge.breakForce = 2000f;                                 // newtons: kicked hard enough, it comes off
    }

    void OnJointBreak(float breakForce)
    {
        Debug.Log(name + " came off its hinge at " + breakForce.ToString("F0") + " N");
    }
}` },
      { type: 'check', question: { type: 'fill', q: 'A spring joint holds a 2 kg crate with a Spring of 32. What Damper makes it critically damped?', answer: ['16'], explain: '2 × √(32 × 2) = 2 × √64 = 2 × 8 = 16.' } }
    ],
    when: `- Use a Fixed Joint to stick bodies together until they are hit hard enough, a Hinge Joint for anything that turns on one axis, and a Spring Joint for stretchy links.
- Start springs near the critical damper, 2√(k m), then lower it for more bounce or raise it for a heavier feel.
- Set Break Force and Break Torque on joints that should snap, and react in OnJointBreak.`,
    pitfalls: `- Leaving the damper at 0, so that springs bounce for ever, or making springs very stiff, which can make the simulation jitter.
- Placing the anchor at the centre of a door instead of its edge, so that it spins on the spot.
- Changing fields of hinge.spring or hinge.limits directly: they are structs, so fill a copy and assign it back.
- Connecting a joint to a body that is much heavier or lighter, which makes chains stretch and jitter; keep masses within a factor of about 10.`,
    takeaways: [
      'Joints tie a Rigidbody to another or to a point: Fixed glues, Hinge turns on an axis, Spring stretches.',
      'A spring pushes with −k x − c v; the critical damper 2√(k m) settles fastest without overshoot.',
      'Hinges have limits, a spring with a target angle, and a motor.',
      'Break Force and Break Torque make joints snap, and OnJointBreak reports it.'
    ],
    quiz: [
      { type: 'mcq', q: 'Which joint fits a door?', options: ['Hinge Joint', 'Fixed Joint', 'Spring Joint', 'No joint: doors need only a collider'], answer: 0, explain: 'A door turns around one axis through its hinges: exactly what a Hinge Joint allows.' },
      { type: 'fill', q: 'A 4 kg body sits on a spring of stiffness 100. What damper is critical?', answer: ['40'], explain: '2 × √(100 × 4) = 2 × 20 = 40.' },
      { type: 'mcq', q: 'A spring\'s damping ratio is 0.2. How does the body move after being pushed?', options: ['It bounces several times before settling', 'It settles as fast as possible without overshooting', 'It creeps back slowly without bouncing', 'It does not move'], answer: 0, explain: 'Below 1, the body overshoots and oscillates; 0.2 is lightly damped.' },
      { type: 'tf', q: 'By default, joints never break.', answer: true, explain: 'Break Force and Break Torque are Infinity unless you set them.' },
      { type: 'mcq', q: 'What does a hinge\'s motor do?', options: ['Turns the hinge at a target velocity with up to a given force', 'Holds the hinge at a fixed angle', 'Breaks the hinge after a time', 'Makes the hinge springy'], answer: 0, explain: 'The motor drives the hinge like an engine: Target Velocity in degrees per second, Force as its strength.' },
      { type: 'mcq', q: 'Why does code change a hinge\'s spring by assigning a whole new JointSpring?', options: ['JointSpring is a struct: hinge.spring returns a copy, so changing a field of it would change nothing', 'Unity forbids changing joints at runtime', 'Springs can only be set in Awake', 'Assigning is faster'], answer: 0, explain: 'Like Vector3 and transform.position, a struct property returns a copy; fill a JointSpring and assign it back.' }
    ],
    problems: [
      {
        id: 'spring-steps',
        title: 'A Spring, Step by Step',
        difficulty: 'medium',
        prompt: `Simulate a body on a damped spring the way game physics does. Write \`spring_positions(x, v, k, c, m, dt, steps)\` that starts from position \`x\` and velocity \`v\` and returns the list of positions after each of \`steps\` physics steps of \`dt\` seconds.

In each step, in this order:

1. the acceleration is a = (−k × x − c × v) / m;
2. the velocity changes first: v becomes v + a × dt;
3. then the position moves with the new velocity: x becomes x + v × dt.

Example: \`spring_positions(1, 0, 50, 0, 1, 0.02, 2)\` returns \`[0.98, 0.9404]\`.`,
        starter: `def spring_positions(x, v, k, c, m, dt, steps):
    positions = []
    for _ in range(steps):
        a = (-k * x - c * v) / m
        x += v * dt                             # moves with the old velocity first
        v += a * dt
        positions.append(x)
    return positions`,
        solution: `def spring_positions(x, v, k, c, m, dt, steps):
    positions = []
    for _ in range(steps):
        a = (-k * x - c * v) / m
        v += a * dt
        x += v * dt
        positions.append(x)
    return positions`,
        hints: ['Update v before x, and use the new v to move x.', 'With k = 0 and c = 0 there is no force, so the body moves at a steady speed: a quick check.'],
        explain: `Updating the velocity first and then moving with it, called semi-implicit Euler, is what physics engines use, because it keeps springs and orbits stable. Moving first with the old velocity, the explicit Euler method in the starter, adds a little energy every step, so an undamped spring would swing wider and wider until the simulation blows up.`,
        tests: [
          { call: 'spring_positions(1, 0, 50, 0, 1, 0.02, 2)', expect: '[0.98, 0.9404]' },
          { call: 'spring_positions(0, 1, 0, 0, 1, 0.5, 2)', expect: '[0.5, 1.0]' },
          { name: 'one step', call: 'spring_positions(1, 0, 50, 0, 1, 0.02, 1)', expect: '[0.98]', hidden: true },
          { name: 'a damper alone holds a body at rest', call: 'spring_positions(2, 0, 0, 1, 1, 0.1, 3)', expect: '[2.0, 2.0, 2.0]', hidden: true },
          { name: 'a critically damped spring', call: '[round(x, 6) for x in spring_positions(1, 0, 50, 14.142, 1, 0.02, 5)]', hidden: true }
        ]
      }
    ],
    refs: [
      { title: 'Introduction to joints (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/Joints.html' },
      { title: 'Hinge Joint component reference (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/class-HingeJoint.html' },
      { title: 'Spring Joint component reference (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/class-SpringJoint.html' },
      { title: 'Joint.breakForce (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/Joint-breakForce.html' },
      { title: 'MonoBehaviour.OnJointBreak (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/MonoBehaviour.OnJointBreak.html' }
    ]
  }
  ]);
})(typeof globalThis !== 'undefined' ? globalThis : window);
