/* Gameplay Systems, continued: melee attacks and hitboxes, knockback and invincibility frames, and a simple dialogue
 * system. Lessons for Unity 6.4 (6000.4); see docs/COURSE_PLAN.md (Melee, knockback and dialogue, 4 December 2026). */
(function (global) {
  const MLA = (global.MLA = global.MLA || {});

  MLA.content.add([
  // =====================================================================================
  {
    id: 'melee-combat',
    branch: 'play',
    title: 'Melee Attacks and Hitboxes',
    short: 'Melee attacks',
    level: 2,
    minutes: 45,
    prereqs: ['layers-masks', 'animation-animator', 'cs-inheritance-interfaces'],
    softPrereqs: ['cs-collections'],
    tags: ['melee', 'sword', 'attack', 'swing', 'hitbox', 'hurtbox', 'wind-up', 'active frames', 'recovery', 'frame data', 'Animation Event', 'Physics.OverlapBox', 'Physics2D.OverlapCircleAll', 'OnTriggerEnter', 'HashSet', 'GetComponentInParent', 'LayerMask', 'IDamageable', 'cooldown', 'friendly fire'],
    summary: 'A melee attack is a hit test that is switched on for a few frames of a swing. Time that window with Animation Events or a timer, find the targets with an overlap test or a trigger collider on the weapon, remember what the swing has already hit so that each target takes damage once, and give the attack a layer mask that leaves out the attacker\'s own layer.',
    why: `Swinging a sword is one of the first things people want to build, and one of the easiest to get subtly wrong: the hit lands before the blade comes down, one swing deals damage five times, a fast slash passes straight through a thin enemy, or the hero hurts itself. Each of these has a standard fix, and together they make the hit test that every melee game, from a 2D brawler to a 3D action game, is built on.`,
    objectives: [
      'Split an attack into wind-up, active and recovery frames, and switch its hitbox on only in the active ones, with Animation Events or a timer',
      'Choose between an overlap test and a trigger collider on the weapon, and explain why a fast blade can pass through a thin target',
      'Make each swing damage each target once, and keep the attacker out of its own hit test with a layer mask'
    ],
    sections: [
      { type: 'text', title: 'Wind-up, active frames and recovery', md: `A melee attack is not one moment but three phases. Counted in frames at 60 frames per second, a quick sword swing might be:

| Phase | Frames | Seconds | What happens |
| --- | --- | --- | --- |
| Wind-up | 6 | 0.10 | the sword is drawn back; nothing can be hit yet |
| Active | 4 | 0.07 | the blade moves through its arc, and the hitbox tests for targets |
| Recovery | 12 | 0.20 | the follow-through; the hitbox is off, and the attacker cannot swing again yet |

The **hitbox** is the shape the attack tests, such as a box in front of the attacker. A **hurtbox** is the shape in which a character can be hit, usually its collider or a trigger on a child object. A hit is a hitbox that overlaps a hurtbox during the active frames, and nothing else.

These three numbers are much of how an attack feels. A long wind-up makes a heavy, readable blow, which suits an enemy's attack; a short one makes a quick jab, which suits the player's. A long recovery punishes a missed swing. Fighting-game players call them an attack's frame data: its startup, active and recovery frames.` },
      { type: 'demo', title: 'The phases of one swing', md: `The swing from the table, the hitbox it tests, and what it hits.`, demo: 'dg-melee-swing' },
      { type: 'code', title: 'A swing, frame by frame', md: `A hero at x = 0, facing +x, swings at three enemies: a slime standing in reach, a bat flying in at 3 m/s, and a rat behind the hero. The hit test is a circle of radius 0.8 m, 1 m in front of the hero, run on every active frame: once with no memory of earlier hits, and once with a set of what this swing has already hit.`, code: `FPS = 60
WIND_UP, ACTIVE, RECOVERY = 6, 4, 12           # frames: 0.10 s, 0.07 s and 0.20 s at 60 frames per second
CENTRE_X, RADIUS = 1.0, 0.8                     # the hit circle: 1 m in front of the hero, who stands at x = 0 facing +x

def swing(remember):
    slime, bat, rat = (1.3, 0.4), (2.22, 0.0), (-0.6, 0.0)   # the rat stands behind the hero
    hits, already = [], set()
    for frame in range(WIND_UP + ACTIVE + RECOVERY):
        bat = (bat[0] - 3.0 / FPS, bat[1])                     # the bat flies in at 3 m/s
        if WIND_UP <= frame < WIND_UP + ACTIVE:                # only the active frames test for hits
            for name, (x, y) in [("slime", slime), ("bat", bat), ("rat", rat)]:
                inside = (x - CENTRE_X) ** 2 + y ** 2 <= RADIUS ** 2
                if inside and not (remember and name in already):
                    already.add(name)
                    hits.append((frame, name))
    return hits

for remember in (False, True):
    hits = swing(remember)
    print("Remembering what this swing hit:" if remember else "No memory of earlier hits:")
    for frame, name in hits:
        print(f"   frame {frame} ({frame / FPS:.3f} s): {name}")
    counts = ", ".join(f"{n} {sum(1 for _, m in hits if m == n)}" for n in ("slime", "bat", "rat"))
    print("   hits per enemy:", counts)`, after: `Without memory, the slime takes damage on all four active frames and the bat on the two after it flies into the circle: one swing hits the slime four times instead of once. Remembering what the swing has already hit leaves one hit each, on the first frame each target was inside. The rat is never inside the circle, because the circle sits in front of the hero, and the wind-up and recovery frames test nothing at all.`, predict: { type: 'mcq', q: 'With no memory of earlier hits, how many times does the slime, which stands inside the circle for the whole swing, take damage?', options: ['4, once per active frame', '1', '22, once per frame of the swing', '0, because it was inside before the swing started'], answer: 0, explain: 'The circle is tested on each of the 4 active frames and finds the slime every time; the wind-up and recovery frames test nothing.', expect: ['hits per enemy: slime 4, bat 2, rat 0'] } },
      { type: 'text', title: 'When the hit counts: an Animation Event or a timer', md: `The active frames have to match the picture: damage that lands while the sword is still raised feels unfair, and a blade that visibly passes through an enemy without hurting it feels broken. Three common ways switch the hitbox on and off at the right time.

- **Animation Events.** In the Animation window, add an event on the swing clip's first active frame that calls a method such as \`HitboxOn\`, and one just after the last active frame that calls \`HitboxOff\`. The method takes no parameter, or one, and must be in a script on the same GameObject as the Animator, as in [the animation lesson](#/concept/animation-animator). The hit then follows the art, even when an animator changes the clip's timing. Choose this once the attack has its animation.
- **A timer.** Store the time of the press and work out the phase from \`Time.time\`: the hitbox is on while the time since the press is at least the wind-up and less than the wind-up plus the active time. It needs no animation at all, which suits prototypes and attacks without a clip, but the numbers must be kept in step with the clip by hand.
- **A StateMachineBehaviour on the swing's state.** Select the swing's state in the Animator window and click Add Behaviour in the Inspector. The new script receives \`OnStateEnter\`, \`OnStateUpdate\` and \`OnStateExit\` while the Animator plays that state. In \`OnStateUpdate\`, \`stateInfo.normalizedTime\` says how far the clip has played: 0 at the start, 1 at the end. The hitbox is on while that number lies inside a window you set in the Inspector. One script then serves every attack state, each with its own window, and no clip needs events. Choose this when many attacks share the same way of hitting.

A behaviour for the lesson's MeleeAttack below, with Use Timer unticked:

\`\`\`csharp
// HitWindow.cs: add it to an attack state with Add Behaviour
using UnityEngine;

public class HitWindow : StateMachineBehaviour
{
    [SerializeField, Range(0f, 1f)] float start = 0.3f, end = 0.5f;   // the part of the clip in which the blade hits
    MeleeAttack attack;

    public override void OnStateEnter(Animator animator, AnimatorStateInfo stateInfo, int layerIndex)
        => attack = animator.GetComponent<MeleeAttack>();

    public override void OnStateUpdate(Animator animator, AnimatorStateInfo stateInfo, int layerIndex)
    {
        float played = stateInfo.normalizedTime;      // 0 at the start of the clip, 1 at its end
        if (played >= start && played < end) attack.HitboxOn();
        else attack.HitboxOff();
    }

    public override void OnStateExit(Animator animator, AnimatorStateInfo stateInfo, int layerIndex)
        => attack.HitboxOff();                        // also when a hit or a dodge ends the swing early
}
\`\`\`

:::warn
A swing interrupted before its HitboxOff event, by a hit or a dodge, never receives that event: the hitbox stays on and keeps hurting whatever walks into it. Switch the hitbox off in code when a swing is interrupted, as well as in the event. A StateMachineBehaviour does this in OnStateExit, which runs whenever the Animator leaves the state.
:::` },
      { type: 'image', title: 'Two Animation Events on the swing clip', src: 'assets/images/unity/melee-combat-animation-events.png', alt: "The Animation window with the Hero_Swing clip, its Sword Pivot rotation keys and two event markers in the row under the time ruler, at frames 6 and 10; the first is selected and labelled HitboxOn, and the Inspector beside it shows an Animation Event whose Function is MeleeAttack/Methods/HitboxOn ( ).", after: `The swing clip at 60 frames per second; the ruler counts seconds:frames, so 0:10 is frame 10. The diamonds are the Sword Pivot's rotation keys: drawn back on frame 6, through its arc by frame 10 and at rest again on frame 22, the 6 + 4 + 12 frames of the table at the top of this lesson. The markers in the row above them are the events: HitboxOn on frame 6, the first active frame, and HitboxOff on frame 10, just after the last one. Clicking a marker shows its event in the Inspector, whose Function list offers the methods of the scripts on the Animator's GameObject, here MeleeAttack's. To add one, move the playhead to the frame and click Add Event (the marker with a plus, right of the clip's name), or right-click the event row and choose Add Animation Event.` },
      { type: 'text', title: 'An overlap test or a trigger on the weapon', md: `While the hitbox is on, something has to find what it touches. There are two common ways:

| | Overlap test | Trigger collider on the weapon |
| --- | --- | --- |
| How | ask for every collider inside a shape: \`Physics.OverlapBox\`, \`Physics.OverlapSphere\`, or \`Physics2D.OverlapCircleAll\` in 2D | a collider with Is Trigger on the blade, enabled during the active frames, that deals damage in \`OnTriggerEnter\` |
| When it runs | exactly when your code calls it | in the physics step, when Unity finds that the colliders meet |
| Needs | a layer mask | a Rigidbody on the weapon or on what it hits, and \`Collider.enabled\` switched on and off |
| Shape | one simple shape that covers the whole arc | the blade itself, so the hit lands where the blade really is |
| Several hits | a memory of what this swing hit | the same memory: \`OnTriggerEnter\` comes once per collider, and an enemy may have several |

The overlap test is the usual choice: simple, exact about timing, and with nothing to switch on and off. A trigger on the blade suits long sweeping weapons, where what the blade passes through matters, such as a spear that should only hit along its length. For a blade that is both fast and precise, a third way casts the blade's shape from its last position to its new one in every frame, as the next section shows.` },
      { type: 'code', title: 'Fast blades and thin targets', md: `A blade 1.2 m long sweeps 120 degrees in its 4 active frames, a fifteenth of a second. A test of the blade's own shape only sees the blade where it is at that moment, so between two tests its tip jumps along a straight chord of the arc.`, code: `import math

BLADE, ARC, SWING = 1.2, 120, 1 / 15      # metres from the shoulder to the tip, degrees swept, seconds (4 frames at 60 fps)

for rate, tests_by in [(60, "frames"), (50, "physics steps"), (30, "frames")]:
    tests = max(1, round(SWING * rate))       # how often the blade's own collider is tested during the swing
    turn = ARC / tests                        # degrees between two tests
    gap = 2 * BLADE * math.sin(math.radians(turn / 2))   # how far the tip jumps between them
    print(f"{rate} {tests_by} per second: {tests} tests, {turn:.0f} degrees apart, the tip jumps {gap:.2f} m")`, after: `An overlap test of the blade's shape in every frame leaves the tip 0.62 m from one test to the next at 60 frames per second, and a trigger collider on the blade, which is only tested in the physics steps, 0.82 m. A thin enemy, or the tip of a wing, can sit in such a gap and never be touched, and a lower frame rate makes the gaps wider. One box that covers the whole arc has no gaps; a blade that must follow its exact path can cast its shape from its last position to its new one with \`Physics.BoxCast\` or \`Physics.SphereCast\`, as continuous collision detection does for the bullets in [the collisions lesson](#/concept/collisions).`, predict: { type: 'mcq', q: 'At 30 frames per second, the same swing is tested only twice. How far does the blade tip jump between the two tests?', options: ['1.20 m', '0.62 m', '0.30 m', '2.40 m'], answer: 0, explain: 'Two tests split the 120 degrees into steps of 60 degrees, and the chord of 60 degrees on a circle of radius 1.2 m is 1.2 m long, as long as the blade itself.', expect: ['30 frames per second: 2 tests, 60 degrees apart, the tip jumps 1.20 m'] } },
      { type: 'text', title: 'Each target once per swing', md: `An overlap test that runs on every active frame finds the same enemy again and again, so the attack keeps a **set** of what this swing has already hit. A \`HashSet<T>\` holds each item at most once, and its \`Add\` method returns false when the item is already there, which turns "damage it, unless this swing already did" into one line:

\`\`\`csharp
if (hitThisSwing.Add(target)) target.TakeDamage(damage, transform.position);
\`\`\`

Two details make it work:

- **Clear the set when a swing starts,** not when it ends, so that an interrupted swing cannot leave old entries behind.
- **Remember the character, not the collider.** An enemy with a body collider and a head collider, or with several hurtboxes, is found once per collider. Look up its damageable component with \`GetComponentInParent<IDamageable>()\`, which searches the collider's own GameObject and then its parents, and put that in the set.

A HashSet lives in \`System.Collections.Generic\`, like the List and the Dictionary of [the collections lesson](#/concept/cs-collections), and finds an item as quickly as a Dictionary finds a key.` },
      { type: 'text', title: 'Layers keep the attacker out of its own swing', md: `The hitbox sits right in front of the attacker, and when the attacker turns, or its collider is large, the box easily clips the attacker's own collider. If the test looks at every layer, the hero hurts itself. Give the attack a \`LayerMask\` of the layers it may hit, and leave the attacker's own layer out, as in [the layers lesson](#/concept/layers-masks):

| Layer | What is on it | In the hero's attack mask | In an enemy's attack mask |
| --- | --- | --- | --- |
| Player | the hero's collider | no | yes |
| Enemy | the enemies' colliders | yes | no |
| Default | walls and crates | only if crates can break | no |

Enemies get the mirror image, so they hit the player and never each other: friendly fire is off without a line of code. With trigger colliders on weapons, untick the pairs that should never meet in the Layer Collision Matrix instead. Overlap tests skip trigger colliders when \`Physics.queriesHitTriggers\` is false; pass \`QueryTriggerInteraction.Collide\` when hurtboxes are triggers, so that they are always found.` },
      { type: 'code', title: 'A sword swing in Unity', lang: 'csharp', run: false, md: `Three files. MeleeAttack reads the project-wide Attack action, sets the Animator's Attack trigger, and tests a box in front of the hero on every active frame. With **Use Timer** ticked it times the window itself; untick it and add Animation Events that call HitboxOn and HitboxOff on the swing clip. IDamageable is the interface of [the interfaces lesson](#/concept/cs-inheritance-interfaces) with one more parameter, where the blow came from, which [the knockback lesson](#/concept/knockback-iframes) uses to push the target away. TrainingDummy logs every hit, so that you can count them.`, code: `// IDamageable.cs
using UnityEngine;

public interface IDamageable
{
    void TakeDamage(int amount, Vector3 from);         // from: where the blow came from
}

// MeleeAttack.cs: on the hero, on the same GameObject as its Animator
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.InputSystem;

public class MeleeAttack : MonoBehaviour
{
    static readonly int AttackTrigger = Animator.StringToHash("Attack");

    [SerializeField] Animator animator;                // may stay empty while there is no swing animation
    [SerializeField] Transform hitbox;                 // an empty child about 1 m in front of the hero
    [SerializeField] Vector3 hitboxSize = new Vector3(1.4f, 1.2f, 1.2f);
    [SerializeField] LayerMask targets;                // tick Enemy; never the hero's own layer
    [SerializeField] int damage = 1;
    [SerializeField] float cooldown = 0.4f;            // seconds from one swing to the next
    [SerializeField] bool useTimer = true;             // untick when Animation Events call HitboxOn and HitboxOff
    [SerializeField] float windUp = 0.1f, activeTime = 0.07f;

    readonly HashSet<IDamageable> hitThisSwing = new HashSet<IDamageable>();
    InputAction attack;
    float swingStart = -10f, nextSwing;
    bool hitboxOn;

    void Awake() => attack = InputSystem.actions.FindAction("Attack");

    void Update()
    {
        if (attack.WasPressedThisFrame() && Time.time >= nextSwing)
        {
            swingStart = Time.time;
            nextSwing = Time.time + cooldown;
            hitThisSwing.Clear();                      // a new swing may hit everyone again
            hitboxOn = false;
            if (animator != null) animator.SetTrigger(AttackTrigger);
        }
        if (useTimer)
        {
            float t = Time.time - swingStart;
            hitboxOn = t >= windUp && t < windUp + activeTime;
        }
        if (hitboxOn) TestHits();
    }

    public void HitboxOn() => hitboxOn = true;         // Animation Event on the first active frame
    public void HitboxOff() => hitboxOn = false;       // Animation Event just after the last one

    public void Interrupt()                            // call it when the hero is hit or dodges mid-swing
    {
        hitboxOn = false;
        swingStart = -10f;
    }

    void TestHits()
    {
        Collider[] found = Physics.OverlapBox(hitbox.position, hitboxSize / 2f, hitbox.rotation,
                                              targets, QueryTriggerInteraction.Collide);
        foreach (Collider c in found)
        {
            IDamageable target = c.GetComponentInParent<IDamageable>();
            if (target != null && hitThisSwing.Add(target))      // Add is false if this swing already hit it
                target.TakeDamage(damage, transform.position);
        }
    }

    void OnDrawGizmosSelected()                        // the hitbox in the Scene view, red while it is on
    {
        if (hitbox == null) return;
        Gizmos.color = hitboxOn ? Color.red : Color.yellow;
        Gizmos.matrix = Matrix4x4.TRS(hitbox.position, hitbox.rotation, Vector3.one);
        Gizmos.DrawWireCube(Vector3.zero, hitboxSize);
    }
}

// TrainingDummy.cs: on an object on the Enemy layer, with a collider
using UnityEngine;

public class TrainingDummy : MonoBehaviour, IDamageable
{
    int hits;

    public void TakeDamage(int amount, Vector3 from)
    {
        hits++;
        Debug.Log(name + " took " + amount + " damage, hit number " + hits);
    }
}` },
      { type: 'image', title: 'The hitbox in the Scene view', src: 'assets/images/unity/melee-combat-hitbox-gizmo.png', alt: "The Scene view with a blue capsule hero selected and a yellow wire box in front of it that overlaps a straw-coloured training dummy, next to the Inspector of the hero's Melee Attack component: Hitbox Size 1.4, 1.2, 1.2, Targets Enemy, Damage 1, Cooldown 0.4, Use Timer ticked, Wind Up 0.1 and Active Time 0.07.", after: `OnDrawGizmosSelected draws the box only while the hero is selected: yellow while the hitbox is off, red during the active frames in Play mode. The Hitbox child sits 1 m in front of the hero, and the dummy stands on the Enemy layer, the only layer ticked in Targets. The hero is on the Player layer, so its own collider never turns up in the overlap test.` },
      { type: 'text', title: 'The same swing in 2D', md: `A 2D hero usually tests a circle instead of a box. Only TestHits changes, plus a \`[SerializeField] float hitRadius = 0.6f;\` field; the 2D overlap tests include trigger colliders while \`Physics2D.queriesHitTriggers\` is true:

\`\`\`csharp
void TestHits()                                    // 2D: a circle of hitRadius at the hitbox's position
{
    foreach (Collider2D c in Physics2D.OverlapCircleAll(hitbox.position, hitRadius, targets))
    {
        IDamageable target = c.GetComponentInParent<IDamageable>();
        if (target != null && hitThisSwing.Add(target))
            target.TakeDamage(damage, transform.position);
    }
}
\`\`\`

Move the hitbox child to the side the sprite faces when it turns, and use \`OnTriggerEnter2D(Collider2D other)\` if the weapon carries a trigger instead. \`OverlapCircleAll\` makes a new array on every call; for a test in every frame, the overload of \`Physics2D.OverlapCircle\` that fills a \`List<Collider2D>\` you keep avoids that garbage, as in [the profiling lesson](#/concept/profiling-performance).` },
      { type: 'text', title: 'Combos: swings in a chain', md: `A combo is a chain of swings. Press again during one swing, and a different swing follows. Stop pressing, and the next press starts the chain again from the first swing. Every common way:

- **A chain of states in the Animator.** Make states Attack1, Attack2 and Attack3. Give each one a transition to the next on the Attack trigger, and a transition back to Idle at the end of its recovery. A press during a swing sets the trigger, and the next swing starts when that transition's exit time comes. Choose this when each swing has its own clip.
- **A counter in code.** Keep the step (0, 1 or 2) and the time until which another press continues the chain. A press before that time moves to the next step; a later press starts again at step 0. Each step reads its damage, hitbox size, wind-up and push from a list, or from one ScriptableObject per attack, so that a designer can tune the combo in the Inspector. Choose this when the rules of the chain matter more than its clips, or when the swings share one clip.
- **An input buffer.** Remember a press made during the active or recovery frames of a swing for a short time, such as 0.2 s, and use it as soon as the next swing may start. It works like the jump buffer of [the character controller lesson](#/concept/character-controller). Without it, a press made a little early is lost, and the combo feels unreliable. Add it to either of the two ways above.

:::warn
An Animator trigger stays set until a transition uses it. A press during the last swing of the chain therefore waits, and the hero swings again by itself as soon as the chain returns to Idle. Call \`animator.ResetTrigger\` on the Attack trigger when the chain ends, to throw that press away.
:::

The window in which a press continues the chain is usually the recovery of the swing before, so a combo also decides when a recovery may be cut short.` },
      { type: 'text', title: 'Unrealistic on purpose', md: `Melee combat in games is tuned to feel fair and strong, not to match a real fight:

- **The player's attacks start at once, the enemies' do not.** The player's wind-up is a few frames, so that a press feels immediate; an enemy's wind-up is long and exaggerated, a telegraph from [the enemy lesson](#/concept/enemy-state-machines), so that the player can react.
- **Generous hitboxes for the player.** The player's attack box is larger than the blade, and its active frames may last a frame or two longer than the blade visibly touches, while the player's own hurtbox is smaller than the sprite, as in [the colliders lesson](#/concept/colliders-triggers). Set it with the hitbox size in the Inspector.
- **A step towards the target.** A common trick slides the attacker a short way towards the nearest enemy in front during the wind-up, so that a slightly misjudged distance still connects: a \`Rigidbody.MovePosition\` of up to a metre or so.
- **Hit stop.** When a heavy blow lands, both fighters freeze for a few hundredths of a second, with the HitStop script and \`Time.timeScale\` from [the animation lesson](#/concept/animation-animator).
- **Cancelling the recovery.** The end of a swing can be cut short by a dodge or a jump: call Interrupt and start the dodge, so that the player never feels stuck in an animation.` },
      { type: 'check', question: { type: 'mcq', q: 'An enemy has a body collider and a head collider, and both are inside the hitbox. The attack keeps a HashSet of the colliders it has hit. How many times is the enemy damaged in one swing?', options: ['Twice, once per collider', 'Once', 'Four times, once per active frame', 'Never'], answer: 0, explain: 'The two colliders are different items, so the set lets each through once. Put the IDamageable found with GetComponentInParent in the set instead, and the enemy is damaged once.' } }
    ],
    when: `- Use an overlap test at the moment of the hit for most melee attacks: it is exact, cheap, and has nothing to switch on and off.
- Use a trigger collider on the weapon for long, sweeping weapons where the blade's exact path matters, and enable it only during the active frames.
- Cast the blade's shape between its last and new positions when it is both fast and must follow its exact path.
- Time the hitbox with Animation Events once the attack has an animation, and with a timer before that, or when the logic must not depend on the art.`,
    pitfalls: `- Testing for hits on every frame of the animation instead of only the active frames, so that the wind-up already hurts.
- No memory of what the swing has hit, so that one swing deals damage on every active frame.
- Remembering colliders instead of characters, so that an enemy with two colliders is hit twice.
- An attack mask that includes the attacker's own layer, so that the hero hurts itself.
- A HitboxOff Animation Event that never arrives because the swing was interrupted, leaving the hitbox on.
- A small blade collider on a fast swing, which can pass between two tests without touching a thin target.`,
    takeaways: [
      'A melee attack is wind-up, active and recovery frames, and the hitbox tests for targets only in the active ones.',
      'Animation Events line the hit up with the art; a timer works without any animation.',
      'An overlap test runs exactly when asked; a trigger on the blade follows the blade but is only checked in physics steps.',
      'A HashSet of the characters hit, cleared when the swing starts, makes each swing hit each target once.',
      'The attack\'s LayerMask leaves out the attacker\'s own layer, so it can never hit itself.'
    ],
    quiz: [
      { type: 'mcq', q: 'In which phase of a melee attack is the hitbox switched on?', options: ['The active frames, between the wind-up and the recovery', 'The wind-up, while the sword is drawn back', 'The recovery, after the blade has passed', 'All three, for the whole animation'], answer: 0, explain: 'Only the active frames test for targets, so nothing is hit while the sword is raised or after it has passed.' },
      { type: 'fill', q: 'An attack\'s wind-up lasts 0.15 s. At 60 frames per second, how many frames of wind-up is that?', answer: ['9'], explain: '0.15 × 60 = 9 frames.' },
      { type: 'tf', q: 'An Animation Event can call a method of a script on any GameObject in the scene.', answer: false, explain: 'It calls a method of a script on the same GameObject as the Animator that plays the clip.' },
      { type: 'mcq', q: 'A hero\'s first swing at a crowd damages the hero itself. What is the most likely cause?', options: ['The attack\'s layer mask includes the hero\'s own layer', 'The hitbox is active for too few frames', 'The set of targets was cleared at the start of the swing', 'The enemies have no Rigidbody'], answer: 0, explain: 'A box in front of the hero easily clips the hero\'s own collider; a mask without the Player layer cannot find it.' },
      { type: 'multi', q: 'Which are true of an overlap test such as Physics.OverlapBox, compared with a trigger collider on the blade? Select all that apply.', options: ['It runs exactly when your code calls it', 'It needs no Rigidbody', 'It is only checked in the physics step', 'It always follows the blade\'s exact path'], answer: [0, 1], explain: 'An overlap test is a query: it runs when called, on any frame, and needs only colliders and a mask. Trigger messages come from the physics step, and only the trigger follows the blade.' },
      { type: 'order', q: 'Put one swing of the lesson\'s MeleeAttack in order.', items: ['The Attack action is pressed and the cooldown has passed', 'The set of targets hit is cleared and the Attack trigger is set', 'The wind-up passes with the hitbox off', 'On each active frame, OverlapBox finds targets and damages the new ones', 'The hitbox switches off and the recovery plays'], explain: 'Press, reset, wind-up, active frames with the hit test, recovery.' }
    ],
    problems: [
      {
        id: 'swing-damage',
        title: 'One Swing, Each Target Once',
        difficulty: 'medium',
        prompt: `Write \`swing_damage(frames, wind_up, active, mask, attacker)\` that returns the names of the characters one swing damages, in the order they were first hit.

- \`frames\` has one list per frame of the swing, from frame 0: the colliders that overlapped the hitbox shape in that frame, each a pair \`(owner, layer)\`, where owner is the name of the character the collider belongs to.
- Only the active frames count: frame numbers from \`wind_up\` up to, but not including, \`wind_up + active\`.
- A collider counts only if its layer is in \`mask\`, an int bit mask: layer L is in it when \`mask & (1 << L)\` is not 0.
- The attacker never damages itself: skip colliders whose owner is \`attacker\`.
- Each character is damaged at most once per swing, however many colliders or frames it appears in.

Example: \`swing_damage([[], [("slime", 8)], [("slime", 8), ("hero", 6)], [("bat", 8)], [("rat", 8)]], 1, 3, 1 << 8, "hero")\` returns \`["slime", "bat"]\`: frames 1 to 3 are active, the slime is found twice but damaged once, the hero's layer 6 is not in the mask, and the rat only appears in frame 4, after the active frames.`,
        starter: `def swing_damage(frames, wind_up, active, mask, attacker):
    damaged = []
    for frame in frames:
        for owner, layer in frame:
            damaged.append(owner)          # every collider in every frame: no timing, no mask, no memory
    return damaged`,
        solution: `def swing_damage(frames, wind_up, active, mask, attacker):
    damaged, already = [], set()
    for number, frame in enumerate(frames):
        if not (wind_up <= number < wind_up + active):
            continue
        for owner, layer in frame:
            if (mask & (1 << layer)) == 0 or owner == attacker:
                continue
            if owner not in already:
                already.add(owner)
                damaged.append(owner)
    return damaged`,
        hints: ['enumerate(frames) gives each frame with its number, so you can skip the frames outside the active window.', 'mask & (1 << layer) is 0 when the layer is not in the mask.', 'Keep a set of the owners already damaged, as the HashSet in MeleeAttack does, and a list for the order.'],
        explain: `This is MeleeAttack's TestHits spread over a whole swing. The window check is the timer, the mask test is what Physics.OverlapBox does with its layerMask argument, turning colliders into their owners is the job of GetComponentInParent, and the set is hitThisSwing. Each rule removes one classic bug: hits during the wind-up, a hero that hurts itself, and several hits from one swing.`,
        tests: [
          { call: 'swing_damage([[], [("slime", 8)], [("slime", 8), ("hero", 6)], [("bat", 8)], [("rat", 8)]], 1, 3, 1 << 8, "hero")', expect: '["slime", "bat"]' },
          { call: 'swing_damage([[("slime", 8)], [("slime", 8)], [], []], 2, 2, 1 << 8, "hero")', expect: '[]' },
          { call: 'swing_damage([[("ogre", 8), ("ogre", 10)], [("ogre", 10)]], 0, 2, (1 << 8) | (1 << 10), "hero")', expect: '["ogre"]' },
          { name: 'the attacker on a layer in the mask', call: 'swing_damage([[("hero", 8), ("slime", 8)]], 0, 1, 1 << 8, "hero")', expect: '["slime"]', hidden: true },
          { name: 'a layer outside the mask', call: 'swing_damage([[("crate", 0), ("bat", 9), ("slime", 8)]], 0, 1, (1 << 8) | (1 << 9), "hero")', expect: '["bat", "slime"]', hidden: true },
          { name: 'the order of first hits', call: 'swing_damage([[("b", 8)], [("a", 8), ("b", 8)], [("c", 8), ("a", 8)]], 0, 3, 1 << 8, "hero")', expect: '["b", "a", "c"]', hidden: true },
          { name: 'the last active frame counts, the next one does not', call: 'swing_damage([[], [], [("x", 3)], [("y", 3)]], 1, 2, 1 << 3, "hero")', expect: '["x"]', hidden: true },
          { name: 'an enemy attacking the hero', call: 'swing_damage([[("hero", 6), ("goblin", 8)]], 0, 1, 1 << 6, "goblin")', expect: '["hero"]', hidden: true }
        ]
      }
    ],
    refs: [
      { title: 'Physics.OverlapBox (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/Physics.OverlapBox.html' },
      { title: 'Physics2D.OverlapCircleAll (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/Physics2D.OverlapCircleAll.html' },
      { title: 'Add an Animation Event (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/script-AnimationWindowEvent.html' },
      { title: 'Component.GetComponentInParent (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/Component.GetComponentInParent.html' },
      { title: 'QueryTriggerInteraction (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/QueryTriggerInteraction.html' }
    ]
  },
  // =====================================================================================
  {
    id: 'knockback-iframes',
    branch: 'play',
    title: 'Knockback and Invincibility Frames',
    short: 'Knockback',
    level: 2,
    minutes: 40,
    prereqs: ['melee-combat'],
    softPrereqs: ['interpolation-easing'],
    tags: ['knockback', 'knock back', 'invincibility', 'invincibility frames', 'i-frames', 'invulnerable', 'hit stun', 'stagger', 'blink', 'flash', 'ForceMode.Impulse', 'ForceMode.VelocityChange', 'ForceMode2D.Impulse', 'linearDamping', 'Time.time', 'Mathf.Repeat', 'Renderer.enabled', 'CharacterController', 'dodge roll'],
    summary: 'When a hit lands, the target loses health, is pushed away from the attacker by an impulse on its Rigidbody, loses control for a short stun so that its own movement code does not cancel the push, and ignores further hits for a while: its invincibility frames, shown by a blink. All of it starts in one TakeDamage method and runs on time stamps compared with Time.time.',
    why: `A hit that only lowers a number feels like nothing happened. A push, a moment without control and a blink tell the player at once that they were hit, from where, and that they are safe for a moment. Without invincibility a crowd of enemies or a single spike can drain a whole health bar in a fraction of a second, and without a stun most movement scripts cancel the push in the very next physics step, which is why knockback so often seems not to work.`,
    objectives: [
      'Give a character invincibility frames on a timer, and show them with a blink',
      'Push a hit character away from the attacker with an impulse, and predict how far it slides from its mass and damping',
      'Add a short hit stun so that movement code does not cancel the push, and fade a knockback for characters without a Rigidbody'
    ],
    sections: [
      { type: 'text', title: 'What a hit does', md: `When an attack lands, the target reacts in up to five ways at once, each tuned by one number:

| Reaction | What it does | Tuned by |
| --- | --- | --- |
| Damage | lowers health | the amount |
| Knockback | pushes the target away from the attacker | the strength of the push |
| Hit stun | takes control away for a moment, so that the push is not cancelled | its length in seconds |
| Invincibility frames | ignore every further hit for a while | their length in seconds |
| Flash or blink | shows that the hit landed, and that the target cannot be hurt now | how fast it blinks |

All of them start in the same method, the target's \`TakeDamage\` from [the melee lesson](#/concept/melee-combat), which uses its second argument, the position the blow came from. The player usually gets a second or so of **invincibility frames**, often called i-frames, after each hit; enemies often get none, because the attacker's memory of what each swing hit already stops one swing from hitting twice.` },
      { type: 'code', title: 'Standing on a spike', md: `A spike hurts whatever touches it in every physics step, 50 times a second, as an OnTriggerStay script would. The player stands on it for 1.5 s: with no invincibility, with 0.5 s, and with 1 s after each hit.`, code: `DT = 0.02                                      # one physics step: 50 steps per second

def touch_spike(seconds, invincible_for):
    health, hit_times, safe_until = 100, [], 0
    for step in range(round(seconds / DT)):    # the spike tries to hurt the player in every step they touch
        if step >= safe_until:                 # not invincible, so the hit counts
            health -= 1
            hit_times.append(step * DT)
            safe_until = step + max(1, round(invincible_for / DT))
    return health, hit_times

for window in (0.0, 0.5, 1.0):
    health, hit_times = touch_spike(1.5, window)
    times = ", ".join(f"{t:.2f}" for t in hit_times[:3]) + (", ..." if len(hit_times) > 3 else "")
    print(f"invincible for {window} s: {len(hit_times)} hits, health {health}, hits at {times} s")`, after: `Without invincibility the spike lands 75 hits in a second and a half and takes three quarters of a 100-point health bar before the player can react. With 1 s of invincibility only the hits at 0 s and 1 s count. The same happens when three enemies strike in the same moment: the first hit starts the invincibility, and the other two are ignored.`, predict: { type: 'mcq', q: 'The spike hurts the player for 1 point in every physics step, 50 steps a second. Without any invincibility, how much health does 1.5 s on the spike cost?', options: ['75', '1', '2', '50'], answer: 0, explain: '1.5 s × 50 steps a second = 75 steps, each a hit of 1 point.', expect: ['invincible for 0.0 s: 75 hits, health 25'] } },
      { type: 'text', title: 'Invincibility on a timer', md: `Invincibility is a time stamp. When a hit lands, store \`invincibleUntil = Time.time + 1f\`, and at the start of TakeDamage ignore the hit while \`Time.time < invincibleUntil\`: no damage, no push, no flash. Nothing has to count down, and nothing drifts, as in [the coroutines lesson](#/concept/coroutines). Every common way:

- **A time stamp compared with Time.time,** as above: the simplest, and the one this lesson uses.
- **A coroutine** that sets a flag, waits with \`WaitForSeconds\`, and clears it: easy to read, but stop the old one before starting it again after the next hit.
- **Animation Events** that switch it on and off: right for a dodge roll, whose invincible frames should match the animation, like the hitbox of [the melee lesson](#/concept/melee-combat).
- **A layer the enemies ignore,** when the hero should also pass through enemies while invincible, instead of being trapped between them. Set the hero collider's \`excludeLayers\` to the enemy layers while it lasts, and back to \`0\` afterwards (\`Collider2D\` has the same property). Or move the hero to a layer that the Layer Collision Matrix keeps apart from enemies, as in [the colliders lesson](#/concept/colliders-triggers). This stops contacts: the hero walks through enemies, and damage from touching one stops. It does not stop queries: an enemy's overlap test still finds the hero, so keep the time stamp as well.

While it lasts, make it visible, or the player will think the game ignored a hit by mistake. A blink switches the renderers off and on, read from the clock: for each renderer r, \`r.enabled = Mathf.Repeat(Time.time - hitTime, 0.2f) < 0.1f;\` is on for the first 0.1 s of every 0.2 s. A colour flash, from [the materials lesson](#/concept/materials-shaders), marks the moment of the hit itself.` },
      { type: 'text', title: 'Knockback: a push away from the attacker', md: `Knockback pushes along the direction from the attacker to the target, flattened onto the ground so that a ground character is not lifted, and normalized to length 1. For a Rigidbody, one call does it at once:

\`\`\`csharp
Vector3 away = transform.position - from;          // from: the attacker's position
away.y = 0f;
body.AddForce(away.normalized * 6f, ForceMode.Impulse);
\`\`\`

$$ Δv = J / m $$
:::where
Δv — the change of velocity, in m/s, along the push
J — the impulse passed to AddForce with ForceMode.Impulse, in newton-seconds
m — the Rigidbody's Mass, in kg
:::

With **ForceMode.Impulse**, as in [the Rigidbody lesson](#/concept/rigidbody), heavy bodies move less: 6 newton-seconds send a 1 kg slime off at 6 m/s and a 3 kg ogre at 2 m/s. With **ForceMode.VelocityChange**, every body gets the same 6 m/s whatever its mass. A Rigidbody2D has only Force and Impulse: use \`ForceMode2D.Impulse\`, or set \`linearVelocity\` directly for a push that ignores mass. Then Linear Damping slows the push down, a little in every step. Every common way to push something back:

- **An impulse on a Rigidbody or a Rigidbody2D,** as above: the push slides, slows with damping and stops at walls.
- **A fading knockback velocity** for a CharacterController, or for anything moved through its Transform, which have no forces; see the section below.
- **A slide over a fixed distance,** eased over a fraction of a second as in [the easing lesson](#/concept/interpolation-easing): it suits tile-based games, where a hit should push the target exactly one tile.` },
      { type: 'code', title: 'How far a hit pushes', md: `A 1 kg player with a Linear Damping of 5 is hit with an impulse of 6 newton-seconds. In every physics step the movement script sets the velocity from the stick, which the player has let go, unless the player is still stunned.`, code: `DT, DAMPING = 0.02, 5.0        # the physics step in seconds, and the Rigidbody's Linear Damping

def pushed_back(impulse, mass, stun, steps=50):
    v = -impulse / mass        # ForceMode.Impulse: the velocity changes by impulse / mass, away from the enemy
    x, furthest = 0.0, 0.0
    for step in range(steps):  # one second of physics steps
        if step >= round(stun / DT):
            v = 0.0            # the stun is over: the movement script sets the velocity from the stick, let go
        v *= 1 - DAMPING * DT  # Unity's linear damping for a 3D Rigidbody
        x += v * DT
        furthest = min(furthest, x)
    return 0.0 - furthest

for stun in (0.0, 0.2, 0.4):
    print(f"player, 1 kg, stun {stun:.1f} s: pushed back {pushed_back(6.0, 1.0, stun):.2f} m")
print(f"ogre, 3 kg, stun 0.4 s: pushed back {pushed_back(6.0, 3.0, 0.4):.2f} m")
print(f"crate, 1 kg, no movement script: pushed back {pushed_back(6.0, 1.0, 99):.2f} m")`, after: `With no stun the push never shows: in the very next step the movement script sets the velocity from the stick, 0, and the player stays where they were. A 0.2 s stun lets the push carry the player 0.70 m before the movement script takes over, 0.4 s lets it carry 0.95 m, and a crate with no movement script slides 1.07 m in a second as the damping slows it. The ogre, three times as heavy, moves a third as far for the same impulse. A Rigidbody2D damps by 1 / (1 + damping × Δt) in each step instead, which slows it slightly less.`, predict: { type: 'mcq', q: 'With no stun, how far back does the hit push the player?', options: ['Not at all: the movement script sets the velocity back at once', 'About 1.07 m, as far as the crate', 'About 0.70 m', 'About 6 m'], answer: 0, explain: 'The movement script runs in the next physics step and sets the velocity from the stick, which replaces the push before the body has moved.', expect: ['player, 1 kg, stun 0.0 s: pushed back 0.00 m'] } },
      { type: 'chart', title: 'Pushed back over one second', md: `The distance from where each one stood when the hit landed, over the first second. The vertical lines mark the ends of the two stuns.`, chart: { kind: 'line', x: [0.0, 0.04, 0.08, 0.12, 0.16, 0.2, 0.24, 0.28, 0.32, 0.36, 0.4, 0.44, 0.48, 0.52, 0.56, 0.6, 0.64, 0.68, 0.72, 0.76, 0.8, 0.84, 0.88, 0.92, 0.96, 1.0], series: [{ name: 'no stun', y: [0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0] }, { name: 'stun 0.2 s', y: [0.0, 0.205, 0.371, 0.506, 0.615, 0.703, 0.703, 0.703, 0.703, 0.703, 0.703, 0.703, 0.703, 0.703, 0.703, 0.703, 0.703, 0.703, 0.703, 0.703, 0.703, 0.703, 0.703, 0.703, 0.703, 0.703] }, { name: 'stun 0.4 s', y: [0.0, 0.205, 0.371, 0.506, 0.615, 0.703, 0.775, 0.833, 0.88, 0.918, 0.949, 0.949, 0.949, 0.949, 0.949, 0.949, 0.949, 0.949, 0.949, 0.949, 0.949, 0.949, 0.949, 0.949, 0.949, 0.949] }, { name: 'crate, no movement script', y: [0.0, 0.205, 0.371, 0.506, 0.615, 0.703, 0.775, 0.833, 0.88, 0.918, 0.949, 0.974, 0.994, 1.01, 1.023, 1.034, 1.043, 1.05, 1.056, 1.06, 1.064, 1.067, 1.07, 1.072, 1.073, 1.074] }], xLabel: 'Time since the hit (s)', yLabel: 'Pushed back (m)', yMin: 0, yMax: 1.2, vlines: [{ x: 0.2, label: '0.2 s' }, { x: 0.4, label: '0.4 s' }] }, after: `Damping takes the same fraction of the speed in every step, so each push starts fast and slows down. The stun decides where the slide stops: the movement script cuts the 0.2 s and 0.4 s pushes off flat, while the crate, which nothing stops, has slid 1.07 m after a second. Without a stun the line never leaves 0. Numbers from tools/charts/knockback.py.` },
      { type: 'text', title: 'A short stun, so the push is not cancelled', md: `Most movement scripts set the velocity from the input in every physics step, so a push lasts exactly one step. The fix is a short **hit stun**: for a fraction of a second after a hit, the movement script leaves the velocity alone, so that the push and the damping play out. Health offers \`Stunned\`, and the movement script checks it before it touches the velocity:

\`\`\`csharp
void FixedUpdate()
{
    if (health.Stunned) return;                    // let the knockback play out
    body.linearVelocity = new Vector3(move.x * speed, body.linearVelocity.y, move.y * speed);
}
\`\`\`

An Animator can show it with a Hurt state on a trigger, as the PlayerAnimation script of [the animation lesson](#/concept/animation-animator) does in \`TakeHit\`. Keep the stun shorter than the invincibility, so that the player has control again while still safe, and let an enemy's AI check the same Stunned before it attacks, so that a stunned enemy cannot strike back at once.` },
      { type: 'text', title: 'Knockback without a Rigidbody', md: `A CharacterController, from [the character controller lesson](#/concept/character-controller), has no forces to push. Keep a knockback velocity of your own instead: set it on a hit, add it to the movement in every frame, and let it fade by a factor that does not depend on the frame rate:

$$ v ← v · exp(−k · Δt) $$
:::where
v — the knockback velocity, added to the character's own movement before Move
k — how quickly the push fades, per second: 10 halves it in about 0.07 s
Δt — the time of this frame, Time.deltaTime
← — replace the value on the left with the value on the right
:::

In code that is \`knockback *= Mathf.Exp(-fade * Time.deltaTime);\` followed by \`controller.Move((velocity + knockback) * Time.deltaTime);\`, the same exponential smoothing as in [the easing lesson](#/concept/interpolation-easing). It works the same way for anything moved through its Transform, and the stun and the invincibility stay as they are.` },
      { type: 'code', title: 'Hits, knockback and invincibility in Unity', lang: 'csharp', run: false, md: `Health implements the IDamageable of [the melee lesson](#/concept/melee-combat). A hit is ignored while the target is invincible; otherwise it lowers health, starts the stun and the invincibility, pushes the Rigidbody away from the attacker, and raises events for the HUD, sounds and effects, as in [the events lesson](#/concept/cs-events). Update blinks the renderers while the invincibility lasts. It reads no input. In 2D, use a Rigidbody2D, \`ForceMode2D.Impulse\` and a Vector2 direction; a SpriteRenderer is a Renderer, so the blink works unchanged.`, code: `// Health.cs
using System;
using UnityEngine;

[RequireComponent(typeof(Rigidbody))]
public class Health : MonoBehaviour, IDamageable
{
    [SerializeField] int maxHealth = 5;
    [SerializeField] float knockback = 6f;             // impulse in newton-seconds: 6 m/s for a 1 kg body
    [SerializeField] float stunTime = 0.25f;           // seconds in which movement leaves the velocity alone
    [SerializeField] float invincibleTime = 1f;        // seconds in which further hits are ignored
    [SerializeField] float blinkInterval = 0.1f;
    [SerializeField] Renderer[] renderers;             // the model or sprite to blink

    public int Current { get; private set; }
    public bool Stunned => Time.time < stunnedUntil;
    public bool Invincible => Time.time < invincibleUntil;
    public event Action<int> Damaged;                  // the new health: for the HUD, sounds and a hit flash
    public event Action Died;

    Rigidbody body;
    float stunnedUntil, invincibleUntil, hitTime;

    void Awake()
    {
        body = GetComponent<Rigidbody>();
        Current = maxHealth;
    }

    public void TakeDamage(int amount, Vector3 from)
    {
        if (Invincible || Current == 0) return;        // ignored: no damage, no push, no flash
        Current = Mathf.Max(0, Current - amount);
        hitTime = Time.time;
        stunnedUntil = Time.time + stunTime;
        invincibleUntil = Time.time + invincibleTime;

        Vector3 away = transform.position - from;
        away.y = 0f;                                   // push along the ground
        if (away.sqrMagnitude < 0.0001f) away = -transform.forward;          // hit from inside: push backwards
        body.linearVelocity = new Vector3(0f, body.linearVelocity.y, 0f);    // the same push, running or not
        body.AddForce(away.normalized * knockback, ForceMode.Impulse);

        Damaged?.Invoke(Current);
        if (Current == 0) Died?.Invoke();
    }

    void Update()
    {
        bool visible = !Invincible || Mathf.Repeat(Time.time - hitTime, 2f * blinkInterval) < blinkInterval;
        foreach (Renderer r in renderers) r.enabled = visible;
    }
}` },
      { type: 'text', title: 'Unrealistic on purpose', md: `Hit reactions in games are designed, not simulated:

- **Invincibility at all.** A real fighter can be hit twice in a row. A player who can be loses most of their health to one crowd or one spike, so a second or so of invincibility after each hit turns a pile of simultaneous hits into one hit and a chance to escape.
- **The same push for every hero.** Use \`ForceMode.VelocityChange\` for the player, so that knockback feels the same whatever mass the Rigidbody was given, and \`ForceMode.Impulse\` for enemies, so that a heavy ogre barely moves while a slime flies.
- **Short stuns for the player, longer ones for enemies.** Losing control feels bad, so the player's stun lasts a fraction of a second; an enemy's stun is the player's reward and can last longer.
- **More push than physics would give.** A sword does not throw a person a metre back, but the push makes the hit readable and gives the player room to breathe.
- **Invincibility in other places.** The same time stamp gives a dodge roll a few invincible frames, and a player who has just respawned a moment of safety.
- **Hit stop and a flash** make a hit visible before the push even starts: the HitStop script with \`Time.timeScale\` in [the animation lesson](#/concept/animation-animator), and the hit flash in [the materials lesson](#/concept/materials-shaders).` },
      { type: 'check', question: { type: 'mcq', q: 'Two enemies hit the player in the same physics step, and the player has 1 s of invincibility after each hit. How much damage does the player take?', options: ['Only the first hit\'s damage', 'Both hits\' damage', 'None, because the hits cancel out', 'The larger of the two'], answer: 0, explain: 'The first TakeDamage starts the invincibility, so the second call in the same step returns before it does anything.' } }
    ],
    when: `- Give the player invincibility frames after every hit, and usually give enemies none: the attacker's memory of each swing already stops double hits.
- Use ForceMode.Impulse for knockback that heavy bodies resist, and ForceMode.VelocityChange, or a set velocity in 2D, for a push that ignores mass.
- Add a hit stun whenever a movement script sets the velocity in every step.
- Use a fading knockback velocity for a CharacterController or a Transform-moved character, and a fixed-distance slide in tile-based games.`,
    pitfalls: `- Movement code that sets the velocity in every step and cancels the push at once: add a stun.
- No invincibility, so that a spike or a crowd lands a hit in every physics step.
- Invincibility that blocks the damage but not the knockback or the flash: return at the very start of TakeDamage.
- A knockback direction that is not flattened, which lifts ground characters into the air, or that is zero when the attacker stands on the target.
- A blink that leaves the renderer switched off when the invincibility ends; always switch it back on.
- Fading a CharacterController's knockback by a fixed fraction per frame, which fades faster on fast machines.`,
    takeaways: [
      'Invincibility is a time stamp: ignore hits while Time.time is less than invincibleUntil, and blink meanwhile.',
      'Knockback is an impulse along the flattened direction from the attacker; with ForceMode.Impulse, Δv = J / m.',
      'A short hit stun keeps the movement script from cancelling the push in the next physics step.',
      'Without a Rigidbody, keep a knockback velocity and fade it by exp(−k · Δt) every frame.',
      'Damage, push, stun, invincibility and blink all start in one TakeDamage call.'
    ],
    quiz: [
      { type: 'mcq', q: 'Why does a player get a moment of invincibility after being hit?', options: ['So that one crowd of enemies or one hazard cannot drain all their health in a moment', 'So that the knockback travels further', 'Because Unity cannot process two hits in one frame', 'So that the hit animation can finish playing'], answer: 0, explain: 'Without it, a spike or several enemies can land a hit in every physics step, 50 times a second.' },
      { type: 'fill', q: 'A 2 kg enemy is pushed with AddForce(direction * 8, ForceMode.Impulse), where direction has length 1. By how much does its speed change, in m/s?', answer: ['4'], explain: 'Δv = J / m = 8 / 2 = 4 m/s.' },
      { type: 'tf', q: 'ForceMode.VelocityChange gives a 1 kg slime and a 10 kg ogre the same change of velocity.', answer: true, explain: 'VelocityChange ignores the mass; Impulse divides by it.' },
      { type: 'mcq', q: 'A hit seems to push the player for a single step, and then the player stands still as if nothing happened. What is missing?', options: ['A short stun in which the movement script leaves the velocity alone', 'A larger Linear Damping', 'ForceMode.Force instead of ForceMode.Impulse', 'A second call to AddForce in the next frame'], answer: 0, explain: 'The movement script sets the velocity from the input in the next physics step and replaces the push; a stun keeps it out of the way.' },
      { type: 'fill', q: 'A spike hurts the player in every physics step it touches, 50 steps a second. With 0.5 s of invincibility after each hit, how many hits land in 1.2 s on the spike?', answer: ['3'], explain: 'Hits land at 0 s, 0.5 s and 1.0 s; the next would be at 1.5 s.' },
      { type: 'order', q: 'Put what the lesson\'s Health does in TakeDamage in order.', items: ['Return at once if it is still invincible', 'Lower health, and start the stun and the invincibility', 'Push the body away from the attacker', 'Raise Damaged, and Died at zero health'], explain: 'Check, apply, push, then tell everyone who listens.' }
    ],
    problems: [
      {
        id: 'take-hit',
        title: 'Take a Hit',
        difficulty: 'medium',
        prompt: `Write \`take_hit(state, now, damage, attacker, push, invincible_for)\` that applies one hit to a character on a flat map and returns its new state, as Health.TakeDamage does.

\`state\` is a dict with \`"health"\`, \`"position"\` and \`"velocity"\` (pairs \`(x, z)\`) and \`"safe_until"\`, the time until which the character is invincible.

1. If \`now\` is less than \`safe_until\`, or health is already 0, the hit is ignored: return the state unchanged.
2. Otherwise health drops by \`damage\`, but not below 0, and \`safe_until\` becomes \`now + invincible_for\`.
3. The velocity becomes \`push\` times the unit vector from \`attacker\` to the character's position, replacing the old velocity. If the two positions are the same, push towards (0, -1).

Return a dict with the same four keys; the position does not change.

Example: \`take_hit({"health": 5, "position": (3, 4), "velocity": (1, 0), "safe_until": 0}, 2.0, 2, (0, 0), 6, 1.0)\` returns \`{"health": 3, "position": (3, 4), "velocity": (3.6, 4.8), "safe_until": 3.0}\`: the direction from (0, 0) to (3, 4) has length 5, so its unit vector is (0.6, 0.8).`,
        starter: `def take_hit(state, now, damage, attacker, push, invincible_for):
    new = dict(state)
    new["health"] = state["health"] - damage      # no invincibility, no push, and health can drop below 0
    return new`,
        solution: `import math

def take_hit(state, now, damage, attacker, push, invincible_for):
    if now < state["safe_until"] or state["health"] <= 0:
        return dict(state)
    x, z = state["position"]
    dx, dz = x - attacker[0], z - attacker[1]
    length = math.hypot(dx, dz)
    if length == 0:
        dx, dz, length = 0.0, -1.0, 1.0
    return {"health": max(0, state["health"] - damage),
            "position": state["position"],
            "velocity": (dx / length * push, dz / length * push),
            "safe_until": now + invincible_for}`,
        hints: ['Check the invincibility first, and return a copy of the state unchanged when the hit is ignored.', 'math.hypot(dx, dz) is the length of the direction; divide both parts by it to get a unit vector.', 'max(0, health - damage) keeps health from going below 0.'],
        explain: `This is Health.TakeDamage without Unity: the early return is the invincibility, safe_until is invincibleUntil, and the new velocity is the push along the direction away from the attacker. Replacing the old velocity, instead of adding to it, gives the same push whether the character was running towards the attacker or away, as Health does when it clears the horizontal velocity before AddForce.`,
        tests: [
          { call: 'take_hit({"health": 5, "position": (3, 4), "velocity": (1, 0), "safe_until": 0}, 2.0, 2, (0, 0), 6, 1.0)', expect: '{"health": 3, "position": (3, 4), "velocity": (3.6, 4.8), "safe_until": 3.0}' },
          { call: 'take_hit({"health": 3, "position": (3, 4), "velocity": (3.6, 4.8), "safe_until": 3.0}, 2.5, 2, (0, 0), 6, 1.0)', expect: '{"health": 3, "position": (3, 4), "velocity": (3.6, 4.8), "safe_until": 3.0}' },
          { call: 'take_hit({"health": 3, "position": (3, 4), "velocity": (0, 0), "safe_until": 3.0}, 3.0, 2, (0, 0), 6, 1.0)', expect: '{"health": 1, "position": (3, 4), "velocity": (3.6, 4.8), "safe_until": 4.0}' },
          { name: 'health stops at 0', call: 'take_hit({"health": 2, "position": (0, 5), "velocity": (0, 0), "safe_until": 0}, 1.0, 5, (0, 0), 4, 1.0)', expect: '{"health": 0, "position": (0, 5), "velocity": (0.0, 4.0), "safe_until": 2.0}', hidden: true },
          { name: 'already defeated', call: 'take_hit({"health": 0, "position": (1, 1), "velocity": (0, 0), "safe_until": 0}, 9.0, 1, (0, 0), 6, 1.0)', expect: '{"health": 0, "position": (1, 1), "velocity": (0, 0), "safe_until": 0}', hidden: true },
          { name: 'the attacker on the same spot', call: 'take_hit({"health": 4, "position": (1, 1), "velocity": (2, 2), "safe_until": 0}, 1.0, 1, (1, 1), 4, 0.5)', expect: '{"health": 3, "position": (1, 1), "velocity": (0.0, -4.0), "safe_until": 1.5}', hidden: true },
          { name: 'the old velocity is replaced', call: 'take_hit({"health": 9, "position": (2, 2), "velocity": (10, -10), "safe_until": 0}, 0.0, 3, (5, 2), 6, 1.0)', expect: '{"health": 6, "position": (2, 2), "velocity": (-6.0, 0.0), "safe_until": 1.0}', hidden: true }
        ]
      }
    ],
    refs: [
      { title: 'Rigidbody.AddForce (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/Rigidbody.AddForce.html' },
      { title: 'ForceMode.Impulse (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/ForceMode.Impulse.html' },
      { title: 'ForceMode2D (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/ForceMode2D.html' },
      { title: 'Rigidbody.linearDamping (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/Rigidbody-linearDamping.html' },
      { title: 'Mathf.Repeat (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/Mathf.Repeat.html' }
    ]
  },
  // =====================================================================================
  {
    id: 'dialogue-system',
    branch: 'play',
    title: 'A Simple Dialogue System',
    short: 'Dialogue',
    level: 2,
    minutes: 45,
    prereqs: ['scriptable-objects', 'ui-basics', 'input-system'],
    softPrereqs: ['colliders-triggers'],
    tags: ['dialogue', 'dialog', 'conversation', 'NPC', 'talk', 'ScriptableObject', 'dialogue box', 'TextMeshPro', 'TMP_Text', 'maxVisibleCharacters', 'typewriter', 'choices', 'branching', 'Interact', 'Submit', 'Hold interaction', 'WasPressedThisFrame', 'action map', 'EventSystem', 'SetSelectedGameObject', 'Ink', 'Yarn Spinner'],
    summary: 'A dialogue system keeps conversations as data, in ScriptableObject assets of lines with a speaker and the text, plus choices that lead to other conversations, and plays them with one script that drives a UI panel. Each line types out letter by letter; a press finishes the line and the next press moves on, and while a conversation runs, the player\'s own controls are switched off so that no press does two things.',
    why: `Characters who talk turn a level into a place: a guard who warns you, a shopkeeper, a quest giver, a tutorial that explains the controls. Writing each conversation into a script makes every change a code change; keeping the lines in assets lets a writer edit them in the Inspector while one small script plays them all. A few rules about presses, such as finishing a line before skipping it and never reading one press twice, separate a dialogue box that feels good from one that swallows the player's input.`,
    objectives: [
      'Store conversations as ScriptableObject assets of lines with a speaker and the text, and choices that lead to other conversations',
      'Show a line in a UI panel, type it out at a set speed, and advance with a press that first finishes the line',
      'Keep one press to one action, and keep the player\'s own controls from reacting while a conversation runs'
    ],
    sections: [
      { type: 'text', title: 'A conversation is data', md: `A conversation is a list of **lines**, each with a speaker and the text, and sometimes **choices** that lead to other lines. None of that is code, so it belongs in assets, like the item and enemy data of [the ScriptableObjects lesson](#/concept/scriptable-objects): one Dialogue asset per conversation, edited in the Inspector. Two small scripts then play every conversation in the game:

| Part | What it is | What it does |
| --- | --- | --- |
| Dialogue | a ScriptableObject asset | holds the lines of one conversation, and its choices |
| DialogueRunner | a MonoBehaviour on the Canvas | shows one line at a time, types it out, reads the presses, follows the choices |
| Talker | a MonoBehaviour on a character | starts its Dialogue when the player is close and presses Interact |

Every common way to store the lines, from the simplest:

- **Strings in a script:** fine for a single sign, awkward for anything a writer edits.
- **ScriptableObject assets,** as in this lesson: lines, speakers and choices edited in the Inspector, with no extra package.
- **A text file, such as JSON or a spreadsheet saved as CSV:** writers work outside Unity and a script reads the file into the same classes; the usual route to translations.
- **A dialogue tool** such as Ink or Yarn Spinner: each has its own script format for large branching stories, and a Unity integration that plays it.` },
      { type: 'demo', title: 'How the parts fit together', md: `Three Dialogue assets, the scripts that play them, and the presses that drive them.`, demo: 'dg-dialogue' },
      { type: 'code', title: 'Lines in an asset', lang: 'csharp', run: false, md: `Dialogue.cs holds three classes: Unity needs the ScriptableObject in a file of its own name, and the two [Serializable] classes may share it. TextArea gives each line a box of two to four rows in the Inspector. Make a conversation with **Assets > Create > Game > Dialogue**, fill in its lines, and drag other Dialogue assets into the Next field of its choices. A choice may lead back to an earlier conversation, which makes a loop such as Ask again.`, code: `// Dialogue.cs
using System;
using UnityEngine;

[Serializable]
public class DialogueLine
{
    public string speaker;
    [TextArea(2, 4)] public string text;
}

[Serializable]
public class DialogueChoice
{
    public string text;                                // what the button says
    public Dialogue next;                              // where it leads; empty ends the conversation
}

[CreateAssetMenu(fileName = "NewDialogue", menuName = "Game/Dialogue")]
public class Dialogue : ScriptableObject
{
    public DialogueLine[] lines;                       // at least one
    public DialogueChoice[] choices;                   // shown after the last line; none ends the conversation
}` },
      { type: 'image', title: 'The Gate conversation in the Inspector', src: 'assets/images/unity/dialogue-system-asset.png', alt: "The Inspector of a Dialogue asset called Gate: Lines holds one line, with Speaker Guard and Text Halt. Who goes there?, and Choices holds two, A friend with Next set to the Pass asset and Nobody with Next set to the Refuse asset.", after: `The Inspector names each element of a list after its first text field, so the elements read Guard, A friend and Nobody. The Next fields hold other Dialogue assets, dragged in from the Project window: Pass, with two lines and no choices, and Refuse, whose Ask again leads back to Gate.` },
      { type: 'text', title: 'The dialogue box', md: `The box is ordinary uGUI from [the UI lesson](#/concept/ui-basics): a Panel anchored to both bottom corners of the Canvas, so that it stretches with the screen, holding a TextMeshPro text for the speaker's name, a larger one for the line, and a column of choice Buttons in a Vertical Layout Group, each with a TextMeshPro label. The runner shows and hides the whole panel with \`SetActive\`. Every common place to show a line:

- **A box at the bottom of the screen,** as here: the most readable, and the usual choice for conversations.
- **A speech bubble over the speaker,** on a Canvas set to World Space: good for short remarks that should not stop play.
- **Subtitles** for voiced lines, timed to the audio clip instead of waiting for a press.` },
      { type: 'image', title: 'The box with its choices', src: 'assets/images/unity/dialogue-system-choices.png', alt: "The Game view in Play mode: a guard stands in a stone gateway, and a dark box along the bottom of the screen shows the speaker Guard in gold, the line Halt. Who goes there? in white, and a column of two buttons on the right, A friend in amber as the selected one and Nobody in grey.", after: `The last line is complete, so the choices have appeared, and the runner has selected the first one: Submit picks it, and the arrow keys or a stick move to Nobody. The amber is the Selected Color of each Button's Color Tint transition, so a gamepad player can see which choice is current.` },
      { type: 'text', title: 'Typing a line out', md: `Letters that appear one at a time give the eye a place to follow and set a pace. TextMeshPro does it without changing the text: \`maxVisibleCharacters\` draws only the first letters, and the line keeps its final layout, so words never jump to the next row while they type.

$$ shown = min(length, elapsed × speed) $$
:::where
shown — how many letters are visible, rounded down to a whole letter
length — the number of letters in the line
elapsed — the seconds since the line appeared
speed — letters per second; 40 in this lesson
:::

At 40 letters per second, a line of 42 letters takes 1.05 s. Players who read faster press to see the rest at once; the others read along as it types.` },
      { type: 'image', title: 'A line half typed', src: 'assets/images/unity/dialogue-system-game-view.png', alt: "The Game view in Play mode with the dialogue box at the bottom of the screen: the speaker Guard in gold and the line typed out as far as Halt. Who, the rest of it not shown yet.", after: `About a quarter of a second after the line appeared, at 40 letters per second: 10 of its 21 letters are visible, counting the spaces and the full stop. The whole line is already in the text, laid out in its final place; maxVisibleCharacters hides the rest. A press of Submit now shows the rest of the line, and the next press goes on.` },
      { type: 'code', title: 'A conversation, press by press', md: `Three lines typed at 40 letters per second, played once by a quick reader who presses every 0.3 s and once by a patient one who presses every 1.5 s. Times are kept in milliseconds, so that every sum is exact.`, code: `LINES = [("Guard", "Halt. Nobody enters the castle after dark."),
         ("Hero", "I carry a letter for the queen."),
         ("Guard", "Then hurry, and keep to the torches.")]
MS_PER_LETTER = 25                     # 40 letters per second

def play(presses):
    line, start, finished = 0, 0, False                  # the first line starts typing at 0 ms
    for t in presses:
        text = LINES[line][1]
        typed = len(text) if finished else min(len(text), (t - start) // MS_PER_LETTER)
        if typed < len(text):                            # still typing: the press shows the rest of the line
            finished = True
            print(f"{t / 1000:.2f} s: line {line + 1} shows {typed} of {len(text)} letters; the press shows the rest")
        elif line + 1 < len(LINES):                      # the line is complete: the press goes on
            line, start, finished = line + 1, t, False
            print(f"{t / 1000:.2f} s: line {line} is complete; the press starts line {line + 1}")
        else:
            print(f"{t / 1000:.2f} s: the last line is complete; the press closes the box")
            return

print("A quick reader, pressing every 0.3 s:")
play([300, 600, 900, 1200, 1500, 1800])
print("A patient reader, pressing every 1.5 s:")
play([1500, 3000, 4500])`, after: `The quick reader's first press on each line lands while it is typing and only finishes it, so every line takes two presses: six in all, and the conversation is over at 1.8 s. The patient reader finds every line already complete and needs one press per line. Neither ever skips a line unread.`, predict: { type: 'mcq', q: 'The quick reader presses every 0.3 s, always before a line has finished typing. How many presses does it take to get through the three lines and close the box?', options: ['6', '3', '4', '9'], answer: 0, explain: 'Each line needs one press to finish typing and one to move on, and the last of these closes the box: 3 × 2 = 6.', expect: ['1.80 s: the last line is complete; the press closes the box'] } },
      { type: 'text', title: 'One press, one action', md: `A dialogue box shares its buttons with everything else, and a single press can easily do two things. Four rules keep one press to one action:

- **The first press finishes the line; the next press moves on.** Nobody should lose a line because they pressed while it was typing.
- **Nothing happens in the frame a line appears.** The press that started the conversation, or picked a choice, still counts as pressed this frame for every script that reads it later in the same frame, and would skip the new line at once. The runner stores \`Time.frameCount\` when it shows a line and ignores presses in that frame.
- **While choices are shown, the buttons take the press.** The EventSystem sends Submit to the selected button; the runner ignores Submit until a choice is made, or one press would click a button and advance as well.
- **The hero's own controls are off.** \`InputSystem.actions.FindActionMap("Player").Disable()\` stops Move, Attack and Jump while people talk, so that the Enter that advances a line does not also swing a sword: in the default actions, Enter is bound to Attack as well as to Submit. \`Enable()\` brings them back at the end, and the UI map, with Submit, stays on throughout.

Every common way to stop the world while people talk: switch off the Player action map, as here; add a Talking state to the game manager of [the saving lesson](#/concept/game-state-saving), which the other scripts check; or pause time with \`Time.timeScale\` when enemies must freeze too, and then type the text with \`Time.unscaledDeltaTime\`.

:::warn
The default Interact action has a **Hold** interaction, so \`WasPerformedThisFrame()\` only becomes true once the key has been held for 0.4 s, the default hold time. Read a tap with \`WasPressedThisFrame()\`, which reacts to the press itself, or remove the interaction in the actions editor.
:::` },
      { type: 'text', title: 'Choices that branch', md: `In this lesson's assets each choice names the Dialogue it leads to, so a conversation is a small graph of assets: Gate asks who goes there, A friend leads to Pass, Nobody leads to Refuse, and Refuse's Ask again leads back to Gate. An empty Next ends the conversation. Every common way to branch:

- **Choices that lead to other assets,** as here: easy to edit in the Inspector, and fine for dozens of short conversations.
- **Choices that jump to a line number** in one long list: fewer assets, but every inserted line shifts the numbers.
- **Conditions and flags:** a line shown only when the player carries the letter, or a choice that sets a flag that the save file keeps, as in [the saving lesson](#/concept/game-state-saving).

Show the choices as Buttons, and select the first one when they appear, so that a gamepad has somewhere to start; [the UI Toolkit lesson](#/concept/ui-toolkit-menus) explains selection and navigation in both UI systems.` },
      { type: 'code', title: 'A dialogue box in Unity', lang: 'csharp', run: false, md: `DialogueRunner sits on the Canvas with the dialogue box and plays any Dialogue asset; Talker sits on a character with a trigger collider and starts its conversation when the player, tagged Player, stands close and presses Interact. They need the uGUI package with TextMeshPro, which new Unity 6 projects include, and the project-wide actions. In 2D, Talker uses \`OnTriggerEnter2D(Collider2D other)\` and \`OnTriggerExit2D\` instead.`, code: `// DialogueRunner.cs: on the Canvas that holds the dialogue box
using UnityEngine;
using UnityEngine.EventSystems;
using UnityEngine.InputSystem;
using UnityEngine.UI;
using TMPro;

public class DialogueRunner : MonoBehaviour
{
    [SerializeField] GameObject panel;                 // the dialogue box, hidden between conversations
    [SerializeField] TMP_Text speakerText, lineText;
    [SerializeField] Button[] choiceButtons;           // as many as the longest list of choices
    [SerializeField] float lettersPerSecond = 40f;

    public bool IsTalking => current != null;
    Dialogue current;
    int line, shownFrame;
    float typed;                                       // letters shown so far
    bool choosing;
    InputAction submit;
    InputActionMap playerControls;

    void Awake()
    {
        submit = InputSystem.actions.FindAction("UI/Submit");          // Enter, or a gamepad's south button
        playerControls = InputSystem.actions.FindActionMap("Player");
        for (int i = 0; i < choiceButtons.Length; i++)
        {
            int index = i;                             // each listener keeps its own copy of i
            choiceButtons[i].onClick.AddListener(() => Choose(index));
        }
        panel.SetActive(false);
    }

    public void Begin(Dialogue dialogue)
    {
        if (IsTalking) return;
        playerControls.Disable();                      // the hero stops moving and attacking while people talk
        panel.SetActive(true);
        Show(dialogue, 0);
    }

    void Show(Dialogue dialogue, int index)
    {
        current = dialogue;
        line = index;
        speakerText.text = dialogue.lines[index].speaker;
        lineText.text = dialogue.lines[index].text;
        lineText.maxVisibleCharacters = 0;
        typed = 0f;
        choosing = false;
        shownFrame = Time.frameCount;                  // the press that led here must not count again
        foreach (Button b in choiceButtons) b.gameObject.SetActive(false);
    }

    void Update()
    {
        if (!IsTalking || choosing || Time.frameCount == shownFrame) return;
        int length = current.lines[line].text.Length;
        bool last = line == current.lines.Length - 1;
        if (typed < length)
        {
            typed = Mathf.Min(length, typed + lettersPerSecond * Time.deltaTime);
            lineText.maxVisibleCharacters = (int)typed;
        }
        else if (last && current.choices.Length > 0)
        {
            ShowChoices();                             // in a frame of its own, after the line is complete
            return;
        }
        if (!submit.WasPressedThisFrame()) return;
        if (typed < length)                            // the first press finishes the line
        {
            typed = length;
            lineText.maxVisibleCharacters = length;
        }
        else if (!last) Show(current, line + 1);
        else if (current.choices.Length == 0) End();   // with choices, they appear in the next frame
    }

    void ShowChoices()
    {
        choosing = true;
        for (int i = 0; i < choiceButtons.Length; i++)
        {
            bool used = i < current.choices.Length;
            choiceButtons[i].gameObject.SetActive(used);
            if (used) choiceButtons[i].GetComponentInChildren<TMP_Text>().text = current.choices[i].text;
        }
        EventSystem.current.SetSelectedGameObject(choiceButtons[0].gameObject);   // a gamepad needs a starting point
    }

    void Choose(int index)                             // a button's On Click: Submit, a click or a tap
    {
        if (!choosing) return;
        Dialogue next = current.choices[index].next;
        if (next != null) Show(next, 0);
        else End();
    }

    void End()
    {
        current = null;
        choosing = false;
        panel.SetActive(false);
        EventSystem.current.SetSelectedGameObject(null);
        playerControls.Enable();
    }
}

// Talker.cs: on a character, with a trigger collider around it
using UnityEngine;
using UnityEngine.InputSystem;

public class Talker : MonoBehaviour
{
    [SerializeField] Dialogue dialogue;
    [SerializeField] DialogueRunner runner;
    [SerializeField] GameObject prompt;                // a small Talk sign over the character's head
    InputAction interact;
    bool playerNear;

    void Awake() => interact = InputSystem.actions.FindAction("Player/Interact");

    void OnTriggerEnter(Collider other) { if (other.CompareTag("Player")) playerNear = true; }
    void OnTriggerExit(Collider other) { if (other.CompareTag("Player")) playerNear = false; }

    void Update()
    {
        prompt.SetActive(playerNear && !runner.IsTalking);
        // WasPressedThisFrame reacts to the press itself; Interact has a Hold interaction, so
        // WasPerformedThisFrame would wait until the key had been held for 0.4 s
        if (playerNear && !runner.IsTalking && interact.WasPressedThisFrame())
            runner.Begin(dialogue);
    }
}` },
      { type: 'text', title: 'Unrealistic on purpose', md: `Conversations in games bend time and attention:

- **The world waits.** Enemies hold back and the player cannot be hurt while people talk, although nothing in the story pauses. Switch off the Player action map as in this lesson, and either pause time with \`Time.timeScale\`, typing the text with \`Time.unscaledDeltaTime\`, or keep enemies away from the places where people talk.
- **Text types out, but never makes the player wait.** Letters appear at a reading pace so that the eye can follow, yet the first press shows the whole line at once.
- **Sounds instead of voices.** A common trick plays a short blip or a murmur every few letters instead of recorded speech, which gives each character a voice for very little work: \`AudioSource.PlayOneShot\` with a little random pitch, as in [the audio lesson](#/concept/audio).
- **Short lines.** People speak in long sentences; game characters speak in lines of one or two sentences, because a box of text is read, not heard.` },
      { type: 'check', question: { type: 'mcq', q: 'In a game whose Talker and runner read the same button, the first line of every conversation is skipped: the player sees the second line straight away. What is the most likely cause?', options: ['The press that started the conversation is read again by the runner in the same frame', 'The typewriter speed is too high', 'The Dialogue asset has no choices', 'The Player action map was switched off'], answer: 0, explain: 'WasPressedThisFrame stays true for the whole frame, so a script that runs later in that frame sees the same press. Ignoring presses in the frame a line appears fixes it.' } }
    ],
    when: `- Keep conversations in ScriptableObject assets once there are more than a few lines, and move to a text format or a dialogue tool for large branching stories or translations.
- Show conversations in a box at the bottom of the screen, short remarks in speech bubbles, and voiced lines as subtitles.
- Switch off the Player action map while a conversation runs, and pause time as well only when enemies must freeze.`,
    pitfalls: `- A press that finishes typing and skips the line in one go, so that fast readers miss lines.
- The press that starts a conversation, or picks a choice, read again in the same frame, skipping a line.
- Advancing on Submit while choice buttons are shown, so that one press clicks a button and advances too.
- Reading the default Interact action with WasPerformedThisFrame, which waits for its Hold interaction.
- Leaving the hero's controls on, so that the press that advances a line also attacks or jumps.
- Choice buttons with nothing selected, so that a gamepad cannot pick one.`,
    takeaways: [
      'Conversations are data: ScriptableObject assets of lines with a speaker and the text, and choices that name the next asset.',
      'TextMeshPro\'s maxVisibleCharacters types a line out without changing its layout.',
      'The first press finishes the line and the next moves on; nothing happens in the frame a line appears.',
      'While people talk, the Player action map is off and the choice buttons take Submit.',
      'The default Interact action has a Hold interaction: read a tap with WasPressedThisFrame.'
    ],
    quiz: [
      { type: 'mcq', q: 'Why keep a game\'s conversations in ScriptableObject assets instead of in scripts?', options: ['Writers can edit lines in the Inspector, and one script plays every conversation', 'Assets make the text type out faster', 'Scripts cannot hold strings longer than one line', 'Unity only shows TextMeshPro text that comes from an asset'], answer: 0, explain: 'The lines are data, so they live in assets, and one runner plays them all.' },
      { type: 'fill', q: 'A line of 60 letters types at 40 letters per second. How many seconds does it take to appear in full?', answer: ['1.5'], explain: '60 / 40 = 1.5 s.' },
      { type: 'tf', q: 'A press while a line is still typing should go straight to the next line.', answer: false, explain: 'The first press shows the rest of the line; only the next press moves on, so that nobody loses a line.' },
      { type: 'mcq', q: 'Which property of a TextMeshPro text draws only the first letters of its text?', options: ['maxVisibleCharacters', 'fontSize', 'alignment', 'color'], answer: 0, explain: 'maxVisibleCharacters hides every letter after the count while keeping the layout of the whole text.' },
      { type: 'multi', q: 'Which keep one press from doing two things in a dialogue box? Select all that apply.', options: ['Ignoring presses in the frame a line appeared', 'Letting the choice buttons, not the runner, take Submit while choices are shown', 'Reading Submit twice per frame', 'Typing the letters faster'], answer: [0, 1], explain: 'A press stays pressed for the whole frame, so the runner skips the frame in which a line appeared, and while choices are shown the selected button takes the press.' },
      { type: 'order', q: 'Put one conversation in order.', items: ['The player stands near a Talker and presses Interact', 'The runner switches off the Player action map and shows the first line', 'Each press finishes the line, or goes on to the next', 'After the last line the choices appear, or the box closes', 'The runner switches the Player action map back on'], explain: 'Start, play the lines, branch or close, and give the controls back.' }
    ],
    problems: [
      {
        id: 'follow-dialogue',
        title: 'Follow a Branching Conversation',
        difficulty: 'medium',
        prompt: `Write \`follow(dialogues, start, picks)\` that returns the lines a player sees in a conversation, in order.

- \`dialogues\` maps each conversation's name to a dict with \`"lines"\`, a list of texts, and \`"choices"\`, a list of pairs \`(label, next)\`, where next is the name of the conversation the choice leads to, or None to end.
- \`start\` is the name of the first conversation, and \`picks\` lists the index of the choice the player picks each time choices appear, in order.

Show every line of the current conversation. Then, if it has no choices, the conversation is over. If it has choices but no picks are left, stop: the player is still choosing. Otherwise use the next pick: the conversation it leads to comes next, or, if next is None, the conversation is over.

The tests use this guard:

\`\`\`python
guard = {
    "gate": {"lines": ["Halt. Who goes there?"], "choices": [("A friend", "pass"), ("Nobody", "refuse")]},
    "pass": {"lines": ["Then pass, friend.", "Keep to the torches."], "choices": []},
    "refuse": {"lines": ["Nobody? Then nobody passes."], "choices": [("Ask again", "gate"), ("Leave", None)]},
}
\`\`\`

\`follow(guard, "gate", [0])\` returns \`["Halt. Who goes there?", "Then pass, friend.", "Keep to the torches."]\`.`,
        prelude: `guard = {
    "gate": {"lines": ["Halt. Who goes there?"], "choices": [("A friend", "pass"), ("Nobody", "refuse")]},
    "pass": {"lines": ["Then pass, friend.", "Keep to the torches."], "choices": []},
    "refuse": {"lines": ["Nobody? Then nobody passes."], "choices": [("Ask again", "gate"), ("Leave", None)]},
}`,
        starter: `def follow(dialogues, start, picks):
    return list(dialogues[start]["lines"])       # only the first conversation: the choices are ignored`,
        solution: `def follow(dialogues, start, picks):
    shown, name, used = [], start, 0
    while name is not None:
        conversation = dialogues[name]
        shown.extend(conversation["lines"])
        if not conversation["choices"] or used == len(picks):
            break
        label, name = conversation["choices"][picks[used]]
        used += 1
    return shown`,
        hints: ['Keep the name of the current conversation in a variable, and loop while it is not None.', 'Count how many picks you have used, and stop when a conversation with choices finds none left.', 'shown.extend(lines) adds every line of a conversation to the end of the list.'],
        explain: `This is DialogueRunner without the timing: show the lines, then either end or follow the picked choice into the next asset. A choice that leads back to an earlier conversation makes a loop, which ends as soon as the player picks a way out, or, here, when the picks run out.`,
        tests: [
          { call: 'follow(guard, "gate", [0])', expect: '["Halt. Who goes there?", "Then pass, friend.", "Keep to the torches."]' },
          { call: 'follow(guard, "gate", [1, 1])', expect: '["Halt. Who goes there?", "Nobody? Then nobody passes."]' },
          { call: 'follow(guard, "gate", [])', expect: '["Halt. Who goes there?"]' },
          { name: 'a loop back to the gate', call: 'follow(guard, "gate", [1, 0, 0])', expect: '["Halt. Who goes there?", "Nobody? Then nobody passes.", "Halt. Who goes there?", "Then pass, friend.", "Keep to the torches."]', hidden: true },
          { name: 'picks left over are not used', call: 'follow(guard, "pass", [0, 1])', expect: '["Then pass, friend.", "Keep to the torches."]', hidden: true },
          { name: 'the picks run out inside a loop', call: 'follow(guard, "gate", [1, 0])', expect: '["Halt. Who goes there?", "Nobody? Then nobody passes.", "Halt. Who goes there?"]', hidden: true },
          { name: 'a shop with three choices', setup: 'shop = {"hi": {"lines": ["Welcome.", "Buying or selling?"], "choices": [("Buying", "buy"), ("Selling", "sell"), ("Bye", None)]}, "buy": {"lines": ["Swords are 10 gold."], "choices": [("Back", "hi")]}, "sell": {"lines": ["I only buy gems."], "choices": []}}', call: 'follow(shop, "hi", [0, 0, 1])', expect: '["Welcome.", "Buying or selling?", "Swords are 10 gold.", "Welcome.", "Buying or selling?", "I only buy gems."]', hidden: true },
          { name: 'a choice that ends at once', setup: 'shop = {"hi": {"lines": ["Welcome."], "choices": [("Buying", "buy"), ("Bye", None)]}, "buy": {"lines": ["Swords are 10 gold."], "choices": []}}', call: 'follow(shop, "hi", [1, 0])', expect: '["Welcome."]', hidden: true }
        ]
      }
    ],
    refs: [
      { title: 'ScriptableObject (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/ScriptableObject.html' },
      { title: 'TextAreaAttribute (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/TextAreaAttribute.html' },
      { title: 'Input System: Interactions (Input System manual)', url: 'https://docs.unity3d.com/Packages/com.unity.inputsystem@1.19/manual/Interactions.html' },
      { title: 'Ink, inkle\'s scripting language for interactive stories', url: 'https://www.inklestudios.com/ink/' },
      { title: 'Yarn Spinner, a dialogue tool for games', url: 'https://www.yarnspinner.dev/' }
    ]
  }
  ]);
})(typeof globalThis !== 'undefined' ? globalThis : window);
