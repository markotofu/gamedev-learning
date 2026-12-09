/* Gameplay Systems, batch 17: designing a game and its levels, progression, turns and grids, and cutscenes. Lessons for
 * Unity 6.4 (6000.4); see docs/COURSE_PLAN.md (Batch 17: designing, structuring and releasing a game). */
(function (global) {
  const MLA = (global.MLA = global.MLA || {});

  MLA.content.add([
  // =====================================================================================
  {
    id: 'game-design',
    branch: 'play',
    title: 'Designing a Game: Loops, Goals and Choices',
    short: 'Game design',
    level: 1,
    minutes: 40,
    prereqs: ['game-loop', 'randomness'],
    tags: ['game design', 'core loop', 'gameplay loop', 'goal', 'rules', 'feedback', 'choices', 'interesting choices', 'trade-off', 'dominant strategy', 'dominated option', 'risk and reward', 'expected value', 'MDA', 'mechanics', 'dynamics', 'aesthetics', 'kinds of fun', 'prototype', 'paper prototype', 'greybox', 'one-page design', 'playtest', 'tuning', 'Range', 'Tooltip', 'Header', 'ContextMenu', 'Copy Component', 'Paste Component Values'],
    summary: 'A game is a goal, rules that stand in the way, choices the player makes and feedback that shows what each choice did. A good design is built around a core loop of a few seconds that is fun on its own, inside longer loops that give it a reason, and it offers choices with real trade-offs. Designers find the fun with cheap prototypes and playtests before any art is made.',
    why: `Most games that fail are not broken: they run, and nobody wants to keep playing them. Code, art and sound cannot rescue a game whose moment-to-moment play is dull, or whose choices all have one right answer. Game design decides what the player does and why it is worth doing, and much of it can be checked with simple numbers and quick tests long before the game looks finished.`,
    objectives: [
      'Describe a game as a goal, rules, choices and feedback, and name its core loop and the longer loops around it',
      'Tell an interesting choice from a dominated option or a dominant strategy, and check a table of options for dominated ones',
      'Compare a sure option with a risky one by expected value and by the hits it needs, and pick a way to start a design and to test it before the art'
    ],
    sections: [
      { type: 'text', title: 'What a game is made of', md: `A ball is a toy: it can be thrown, bounced or rolled, and nothing says which is right. A game adds four things:

- **A goal:** what the player is trying to do. Reach the flag, clear the dungeon, score more than a friend.
- **Rules that stand in the way:** gravity, enemies, a timer, a limited number of lives. Without them the goal would be reached at once; the rules turn it into a challenge.
- **Choices:** what the player can do about it. Jump now or wait, attack or block, spend the coins or save them. Without choices, the player only watches.
- **Feedback:** how the player learns what their choice did. A sound, a flash, a number, a health bar that drops, a door that opens. Without feedback the player cannot learn, and a game nobody can learn stops being fun.

A game works when the four work together: a clear goal, rules that make it hard, choices that matter, and feedback that shows at once what each choice did. When playtesters say a game feels unfair or boring, one of the four is usually missing: the feedback came too late to read, or every choice led to the same result.` },
      { type: 'demo', title: 'Loops inside loops', demo: 'dg-core-loop' },
      { type: 'text', title: 'The core loop and the loops around it', md: `Players repeat things at three time scales, and any game can be described by them:

- **Every few seconds: the core loop.** What the player's hands do all the time. In a platformer: see a gap, jump, land. In a shooter: find a target, aim, fire, see it hit. This loop is the game: if it is not fun with no reward at all, nothing built around it will save it.
- **Every few minutes: a room, a fight, a level.** A short goal that strings many core loops together: clear this room, win this race, solve this puzzle. It ends with a result and often a reward.
- **Every session: the long loop.** What brings a player back: upgrades bought with what they earned, a new world, the next part of a story, a better score. It turns many short goals into a reason to keep going.

Each loop gives the one inside it a reason: you jump to reach the end of the level, and you finish levels to open the next world. The loops are also the order to build them in. Build and tune the core loop first, in a test scene, and add the longer loops once it is fun. [The game loop lesson](#/concept/game-loop) is about the engine's loop, which runs every frame; the loops here are what the player does on top of it.` },
      { type: 'text', title: 'Mechanics, dynamics and aesthetics', md: `A well-known way to talk about design comes from a 2004 paper by Robin Hunicke, Marc LeBlanc and Robert Zubek, called **MDA**:

- **Mechanics** are the rules and numbers you write: a jump 2 m high, a sword that hits for 15, enemies that drop coins.
- **Dynamics** are what happens when players use the mechanics over time: players learn to bounce off enemies to cross gaps, or save every coin for one big weapon. You do not write dynamics; they come out of the mechanics and the players together.
- **Aesthetics** are what the player feels: the tension of a close fight, the pleasure of finding a secret, the pride of beating a hard level.

The paper names eight kinds of fun as examples: sensation (play that pleases the senses), fantasy (make-believe), narrative (drama), challenge (an obstacle course), fellowship (a social frame), discovery (places nobody has mapped), expression (self-discovery) and submission (a pastime). Most games aim at a few of them, not all eight.

The useful point is the direction. A designer builds mechanics, but players meet the aesthetics first, and the only path from one to the other runs through dynamics that are hard to predict by thinking. So decide which feeling you want, change a mechanic, and watch people play to see which dynamics come out.` },
      { type: 'text', title: 'Interesting choices', md: `A choice is interesting when each option is the best one in some situation, and the player has to judge which situation they are in. Two things break that:

- **A dominated option** is one that another option beats on every count. If the sword hits harder, reaches further and costs less than the axe, the axe is pointless: nobody who reads the numbers buys it, and the work of making it is lost.
- **A dominant strategy** is one choice that is best in every situation, so the game stops asking a question. If blocking stops all damage and costs nothing, players block forever.

Trade-offs fix both: give each option a strength and a price. The common kinds of trade-off, with what each asks the player:

| Trade-off | Example | What it asks the player |
| --- | --- | --- |
| **Power against cost** | a big sword costs more coins | is it worth it now? |
| **Speed against safety** | a fast route past enemies or a slow safe one | how sure am I of my skill? |
| **Sure against risky** | a jab that always hits or a swing that can miss | do I need damage or certainty? |
| **Now against later** | spend the coins or save them for armour | what will I need next? |
| **Range against strength** | a bow from afar or an axe up close | where will the fight be? |

Checking a table of options for dominated ones is simple to do in code, and worth doing every time the numbers change.` },
      { type: 'code', title: 'Finding a dominated weapon', md: `Five weapons, each with the damage of a hit, the hits per second, the reach and the price. A player who works it out compares three numbers: damage per second, reach and price. The sample checks every weapon against every other one.`, code: `weapons = {                      # damage of a hit, hits per second, reach in metres, price in coins
    "dagger": (8, 2.5, 1.0, 50),
    "sword": (15, 1.5, 1.5, 80),
    "axe": (24, 0.8, 1.4, 90),
    "spear": (12, 1.2, 2.5, 70),
    "bow": (10, 1.0, 12.0, 100),
}

stats = {}                       # what a player compares: damage per second, reach, price
for name, (damage, rate, reach, price) in weapons.items():
    stats[name] = (damage * rate, reach, price)
    print(f"{name:6} {damage:2} a hit, {damage * rate:4.1f} a second, {reach:4.1f} m, {price:3} coins")

def beats(a, b):
    """True when a is at least as good as b on every count, and better on at least one."""
    dps_a, reach_a, price_a = a
    dps_b, reach_b, price_b = b
    as_good = dps_a >= dps_b and reach_a >= reach_b and price_a <= price_b
    better = dps_a > dps_b or reach_a > reach_b or price_a < price_b
    return as_good and better

print()
for name in weapons:
    winners = [other for other in weapons if other != name and beats(stats[other], stats[name])]
    if winners:
        print(f"{name}: dominated by {', '.join(winners)}")
    else:
        print(f"{name}: nothing beats it on every count")`, after: `The axe has the biggest number in the table, 24 a hit, but it swings so slowly that the sword deals more damage a second, 22.5 against 19.2, reaches further and costs less. A player who reads only the hit damage buys the axe and feels cheated later; one who works it out never buys it. Either way the axe is wasted. Fixing it means giving it something the others lack: a lower price, more reach, or a hit big enough to break a shield that faster weapons cannot. Every other weapon wins somewhere: the dagger is the cheapest, the spear and the bow reach furthest, and the sword deals the most damage a second.`, predict: { type: 'mcq', q: 'Which weapon does another weapon beat on damage per second, reach and price at once?', options: ['The axe', 'The dagger', 'The spear', 'The bow'], answer: 0, explain: 'The axe hits hardest, 24, but only 0.8 times a second: 19.2 damage a second. The sword deals 22.5 with more reach, 1.5 m against 1.4, and costs 80 coins against 90. The dagger is the cheapest, and the spear and the bow reach further than anything else.', expect: ['axe: dominated by sword'] } },
      { type: 'code', title: 'A sure hit or a big one', md: `A jab always hits for 15. A swing hits for 30 but lands only 60% of the time. The usual way to compare a sure option with a risky one is its **expected value**, the result on average over many tries:

$$ E = p × d $$
:::where
E — the damage of one attack on average, its expected value
p — the chance that the attack hits, from 0 to 1
d — the damage of a hit
:::

For the swing, E = 0.6 × 30 = 18, more than the jab's 15. But an enemy falls to whole hits, so the sample also counts the attacks each needs, on average, to finish enemies with 15 to 60 health.`, code: `import math

ATTACKS = {"jab": (15, 1.0), "swing": (30, 0.6)}     # damage of a hit, chance to hit

for name, (damage, chance) in ATTACKS.items():
    print(f"{name}: {damage} damage, hits {chance:.0%} of the time, {damage * chance:.1f} damage per attack on average")

def attacks_needed(health, damage, chance):
    hits = math.ceil(health / damage)     # hits that bring the health to zero
    return hits / chance                  # each attack lands with that chance

print()
for health in (15, 30, 45, 60):
    jab = attacks_needed(health, *ATTACKS["jab"])
    swing = attacks_needed(health, *ATTACKS["swing"])
    print(f"{health} health: jab {jab:.2f} attacks, swing {swing:.2f} attacks")`, after: `On average a swing deals 18 damage against the jab's 15, so a player who compares only averages always swings. But damage comes in whole hits. Against 30 or 60 health the swing needs fewer attacks; against 15 or 45 the sure jab does, because the swing's second hit is wasted on an enemy with 15 health left. The best attack changes with the enemy, which is what makes it a choice. A designer can lean on that: give the enemies that come in crowds a health that rewards the jab, and the big ones a health that rewards the swing, so both attacks stay useful. [The randomness lesson](#/concept/randomness) shows how to make a 60% chance feel fair, and [the balance lesson](#/concept/balance-curves) counts the hits to kill for whole tables of weapons.`, predict: { type: 'mcq', q: 'Against an enemy with 45 health, which attack needs fewer attacks on average?', options: ['The jab: three sure hits', 'The swing: it deals more damage on average', 'Both need the same number', 'It cannot be worked out without a random seed'], answer: 0, explain: 'The swing needs two hits to deal 45, and each attack lands only 60% of the time, so two hits take 2 / 0.6 = 3.33 attacks on average. The jab needs three hits and never misses: 3 attacks.', expect: ['45 health: jab 3.00 attacks, swing 3.33 attacks'] } },
      { type: 'check', question: { type: 'tf', q: 'An option that is the best choice in some situations, but not in most, is a dominated option.', answer: false, explain: 'An option is dominated only when another option is at least as good on every count and better on one. An option that wins in some situations is a trade-off, which is what makes a choice interesting.' } },
      { type: 'text', title: 'Four ways to start a design', md: `Every design starts somewhere. The four common starting points, with when to pick each:

| Start from | Example | Pick it when |
| --- | --- | --- |
| **A verb** | grapple: a hook that pulls the hero to walls | the playing itself should be new; many action games start here |
| **A feeling** | the panic of being chased | you know the experience you want, and will try mechanics until one gives it |
| **A theme or a story** | a lighthouse keeper on a stormy night | the world or the story is the point; pick mechanics that serve it |
| **A constraint** | one button, a game jam's theme, two weeks | you need to finish something small; a limit forces ideas and keeps the scope down |

Whichever you start from, the next step is the same: find the core loop the starting point suggests, and test it. A theme with no core loop is a setting, not yet a game. [The industry practices lesson](#/concept/industry-practices) covers scope, which decides how big a game you can finish.` },
      { type: 'text', title: 'Finding the fun before the art', md: `A design is a guess until people play it. The cheap ways to test one, from the quickest:

- **A paper prototype.** Cards, dice and tokens on a table, with you playing the part of the computer. Best for rules, turns and economies, because a rule changes in seconds. It says little about how jumping or aiming feels.
- **A greybox prototype.** The core loop in Unity with cubes and capsules, placeholder sounds and the numbers in the Inspector. Best for movement, timing and feel, which paper cannot test. [The industry practices lesson](#/concept/industry-practices) shows where prototypes and greyboxes sit in a production.
- **A one-page design.** Not a test, but a check that the idea holds together: the goal, the core loop, the longer loops, the player's main choices, and what is left out, on one page the whole team reads. If it does not fit on one page, the game is probably too big for now.
- **A playtest.** Someone who has never seen the game plays it while you watch and say nothing. Where they hesitate, die or stop smiling is the data; what they say afterwards is less reliable than what they did. [Playtesting with numbers](#/concept/playtesting-telemetry) counts what many players do.

Keep each prototype to one question, such as "is dodging through attacks fun?", and throw it away or rewrite it once it has answered. Most ideas need several rounds of play, change and play again before they are fun, and some never get there: finding that out in a week is a good result, not a failure.` },
      { type: 'code', title: 'Numbers a designer can tune', lang: 'csharp', run: false, md: `Tuning means changing numbers while you play, many times, until the game feels right. Make that quick: put every number that shapes the feel in serialized fields with a range and a tooltip, as in [the Inspector lesson](#/concept/inspector-serialization), and change them in Play mode. Play mode changes are undone when it stops, so when a value feels right, right-click the component's header and choose **Copy Component**, stop Play mode, and choose **Paste Component Values** on the same component. Values kept in a ScriptableObject asset, as in [the ScriptableObjects lesson](#/concept/scriptable-objects), are not undone, because the asset is not part of the scene.`, code: `// AttackTuning.cs: the numbers of both attacks in one place, to tune while playing
using UnityEngine;

public class AttackTuning : MonoBehaviour
{
    [Header("Jab: always hits")]
    [Tooltip("Damage of one jab")]
    [Range(1, 50)] public int jabDamage = 15;

    [Header("Swing: hits hard, can miss")]
    [Tooltip("Damage of a swing that hits")]
    [Range(1, 100)] public int swingDamage = 30;
    [Tooltip("Chance that a swing hits, from 0 to 1")]
    [Range(0f, 1f)] public float swingChance = 0.6f;

    // Right-click the component's header and choose this item to compare the attacks
    [ContextMenu("Compare the attacks")]
    void CompareAttacks()
    {
        float swingAverage = swingDamage * swingChance;       // the swing's expected damage
        Debug.Log("Jab: " + jabDamage + " a hit. Swing: " + swingAverage.ToString("0.0") + " on average.");
    }
}` },
      { type: 'text', title: 'Unrealistic on purpose', md: `Real dice have no memory and the real world does not care whether anyone is having fun, but players judge a game by how it feels, so designers bend their own rules to make choices feel fair. [The randomness lesson](#/concept/randomness) caps streaks of bad luck with shuffle bags, and [the balance lesson](#/concept/balance-curves) stretches the last sliver of health and helps a player who keeps dying. Three more, about choices and loops, with when to use each:

- **Shown chances that lean the player's way.** Players feel that 90% should never miss and that 30% is a fair gamble. Some games roll two whole numbers from 0 to 99 and hit when their average is below the shown chance: a shown 90% then hits 98.1% of the time, a shown 70% hits 82.3%, and a shown 30% only 18.3%. Good odds get better and long shots get rarer, which is closer to what people expect than the true numbers. Use it in turn-based games that show a chance for every attack.
- **A first time that always works.** The first chest holds a useful weapon, the first swing in the tutorial lands, the first boss attack is announced for longer than the rest. Players learn what a mechanic can do before its odds apply. Use it for every mechanic a player meets for the first time.
- **A loss that still counts.** After a lost run, a bar still fills towards the next unlock, or the coins found are kept. The long loop moves on even when the short one fails, so a player who lost still has a reason to try again. Use it in games built on many short attempts; in a story game, a checkpoint before the hard part does the same job.

None of these appear in the rules a player reads. Test them like any other mechanic: they work when players feel the game was fair and cannot say why.` },
      { type: 'check', question: { type: 'tf', q: 'In MDA, dynamics are written by the designer, like the rules and the numbers.', answer: false, explain: 'The designer writes mechanics. Dynamics are what happens when players use the mechanics; they come out of play, and you change them only by changing a mechanic and watching people play again.' } }
    ],
    when: `- Start from a verb when the playing itself should be new, from a feeling or a theme when the experience is the point, and from a constraint when you need to finish something small.
- Test rules, turns and economies on paper, and movement, timing and feel in a greybox in Unity.
- Check every table of options for dominated ones whenever the numbers change, and compare sure and risky options by expected value and by the whole hits they need.
- Build the core loop first, and add the longer loops once it is fun on its own.`,
    pitfalls: `- Making art, menus and story before the core loop is fun: the work is lost if the loop changes.
- Judging a design by reading it instead of watching people play it.
- Numbers that never matter: a stat that no choice ever depends on.
- Rewards with nothing to spend them on, or a long loop that asks for more of a core loop that is not fun.
- Explaining the game to a playtester while they play: you learn what players do with you in the room, not what they do at home.
- Comparing risky options by their average alone, when whole hits decide how many attacks an enemy takes.`,
    takeaways: [
      'A game is a goal, rules that stand in the way, choices and feedback; a toy has no goal.',
      'The core loop of a few seconds has to be fun on its own; the loops of minutes and sessions give it a reason.',
      'Mechanics are what you build, dynamics come out of play and aesthetics are what players feel: change a mechanic and watch.',
      'A choice is interesting when each option is best somewhere; a dominated option is wasted work, and a dominant strategy ends the question.',
      'Test a design with paper and greybox prototypes and silent playtests before the art is made.'
    ],
    quiz: [
      { type: 'mcq', q: 'A player lands a jump, and the game plays a thud and puffs a little dust. Which of the four parts of a game is that?', options: ['Feedback', 'A goal', 'A rule', 'A choice'], answer: 0, explain: 'The sound and the dust tell the player what their jump did. Feedback is how a player learns the result of a choice.' },
      { type: 'fill', q: 'A swing hits for 30 damage, 60% of the time. How much damage does it deal per attack, on average?', answer: ['18', '18.0'], display: '18', explain: 'The expected value is the chance times the damage: 0.6 × 30 = 18, more than a jab that always hits for 15.' },
      { type: 'mcq', q: 'A sword deals 22 damage a second, reaches 1.5 m and costs 80 coins. A mace deals 20 a second, reaches 1.5 m and costs 85. What is the mace?', options: ['A dominated option: the sword is at least as good on every count and better on two', 'A dominant strategy', 'A fair trade-off: it costs more, so it must be stronger', 'Balanced: the damage is almost the same'], answer: 0, explain: 'The sword deals more damage, reaches as far and costs less. Nobody who compares them buys the mace, unless it gets something the sword lacks.' },
      { type: 'mcq', q: 'In MDA, which of these is a dynamic?', options: ['Players save every coin for one big weapon', 'Coins drop when an enemy is defeated', 'The tension of a close fight', 'The jump is 2 m high'], answer: 0, explain: 'Saving coins is a pattern of play that comes out of the mechanics and the players. Coin drops and the jump height are mechanics; tension is an aesthetic, what the player feels.' },
      { type: 'order', q: 'Put these loops in order, from the shortest to the longest.', items: ['Dodge an attack', 'Clear a room', 'Spend the coins from a level', 'Open a new world'], explain: 'A dodge takes a second and is part of the core loop; a room takes a few minutes; coins are spent after a level; a new world opens after many levels, in the longest loop.' },
      { type: 'tf', q: 'A greybox prototype should wait until the art is ready, so that playtesters judge the real game.', answer: false, explain: 'A greybox uses plain shapes on purpose, to test the layout and the feel before anyone makes art. Art made first is often thrown away when the design changes.' }
    ],
    problems: [
      {
        id: 'dominated-options',
        title: 'Find the Dominated Options',
        difficulty: 'easy',
        prompt: `Write \`dominated(options)\`. \`options\` is a dictionary from a name to a tuple \`(dps, reach, cost)\`: damage per second and reach, where more is better, and cost, where less is better.

Return a sorted list of the names that another option **dominates**: the other option is at least as good on all three counts and better on at least one. Two options with the same three numbers do not dominate each other.

Example: \`dominated({"sword": (22.5, 1.5, 80), "axe": (19.2, 1.4, 90), "dagger": (20.0, 1.0, 50)})\` returns \`['axe']\`: the sword has more damage per second, more reach and a lower cost than the axe, while the dagger is the cheapest.`,
        starter: `def dominated(options):
    result = []
    for name, (dps, reach, cost) in options.items():
        for other, (o_dps, o_reach, o_cost) in options.items():
            if other != name and o_dps > dps:     # compares only the damage
                result.append(name)
                break
    return sorted(result)`,
        solution: `def dominated(options):
    result = []
    for name, (dps, reach, cost) in options.items():
        for other, (o_dps, o_reach, o_cost) in options.items():
            if other == name:
                continue
            as_good = o_dps >= dps and o_reach >= reach and o_cost <= cost
            better = o_dps > dps or o_reach > reach or o_cost < cost
            if as_good and better:
                result.append(name)
                break
    return sorted(result)`,
        hints: ['Compare every option with every other one, and skip comparing an option with itself.', 'More damage and more reach are better, but a lower cost is better: the other option needs o_cost <= cost.', 'Dominating takes two checks: at least as good on all three counts, and strictly better on at least one, so that equal options do not knock each other out.'],
        explain: `This is the check from the weapons sample as a function. The "at least as good on every count" test alone would let two identical options knock each other out, and the "better on one count" test alone would make every trade-off look like a loss; dominance needs both. Run it over every shop, every set of weapons and every list of upgrades whenever the numbers change: a dominated option is content that no thoughtful player uses.`,
        tests: [
          { call: 'dominated({"sword": (22.5, 1.5, 80), "axe": (19.2, 1.4, 90), "dagger": (20.0, 1.0, 50)})', expect: "['axe']" },
          { call: 'dominated({"red": (10, 2, 50), "blue": (10, 2, 50)})', expect: '[]' },
          { call: 'dominated({"only": (5, 1, 10)})', expect: '[]' },
          { name: 'one beats all', call: 'dominated({"best": (30, 3, 10), "a": (20, 2, 20), "b": (25, 1, 15), "c": (30, 3, 11)})', expect: "['a', 'b', 'c']", hidden: true },
          { name: 'trade-offs only', call: 'dominated({"dagger": (20.0, 1.0, 50), "sword": (22.5, 1.5, 80), "spear": (14.4, 2.5, 70), "bow": (10.0, 12.0, 100)})', expect: '[]', hidden: true },
          { name: 'the full table', call: 'dominated({"dagger": (20.0, 1.0, 50), "sword": (22.5, 1.5, 80), "axe": (19.2, 1.4, 90), "spear": (14.4, 2.5, 70), "bow": (10.0, 12.0, 100)})', expect: "['axe']", hidden: true },
          { name: 'better on one count only', call: 'dominated({"x": (10, 2, 50), "y": (11, 2, 50)})', expect: "['x']", hidden: true }
        ]
      }
    ],
    refs: [
      { title: 'MDA: A Formal Approach to Game Design and Game Research (Hunicke, LeBlanc and Zubek, 2004)', url: 'https://users.cs.northwestern.edu/~hunicke/MDA.pdf' },
      { title: 'RangeAttribute (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/RangeAttribute.html' },
      { title: 'TooltipAttribute (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/TooltipAttribute.html' },
      { title: 'HeaderAttribute (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/HeaderAttribute.html' },
      { title: 'ContextMenu (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/ContextMenu.html' },
      { title: 'Using the Inspector (Unity manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/UsingTheInspector.html' },
      { title: 'ScriptableObject (Unity manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/class-ScriptableObject.html' }
    ]
  },

  // =====================================================================================
  {
    id: 'level-design',
    branch: 'play',
    title: 'Level Design: Levels That Teach',
    short: 'Level design',
    level: 2,
    minutes: 45,
    prereqs: ['character-controller', 'game-design'],
    softPrereqs: ['sprites-tilemaps', 'lights-shadows'],
    tags: ['level design', 'layout', 'linear level', 'branching paths', 'hub', 'hub and spokes', 'open world', 'open area', 'landmark', 'ability gate', 'lock and key', 'backtracking', 'critical path', 'metrics', 'gym level', 'blockout', 'greybox', 'grid snapping', 'increment snapping', 'vertex snapping', 'surface snapping', 'ProBuilder', 'Tilemap', 'teaching without text', 'tutorial', 'onboarding', 'hint', 'guiding the player', 'leading lines', 'breadcrumbs', 'affordance', 'pacing', 'intensity', 'peaks and rests', 'checkpoint', 'OnTriggerEnter'],
    summary: 'A level teaches the player something, tests it, and paces the two so that tension rises and falls. Pick a layout for how much freedom the player should have, take every distance from the character\'s numbers, block the level out in grey before any art, teach each mechanic by letting the player try it where failing is safe, and guide the eye with light, colour and shapes instead of signs.',
    why: `Players learn a game from its levels far more than from its menus or tutorials. The same jump and the same enemies can feel fair and exciting in one layout and confusing or exhausting in another. Level design decides what the player meets, in which order, and how they find their way, and it rests on numbers you already have: how far the character can jump, and how long the player has been under pressure.`,
    objectives: [
      'Choose between a line, branches, a hub, an open area and ability gates for a given game, and take gaps, heights and corridor widths from the character\'s numbers',
      'Block out a level with snapping in 3D or Tilemaps in 2D, and teach a mechanic without text in four steps: meet it safely, use it, combine it, twist it',
      'Guide the player with light, colour, landmarks and shapes, and check a level plan for rests after peaks and for mechanics tested before they are taught'
    ],
    sections: [
      { type: 'text', title: 'What a level does', md: `A level is where the game's rules meet a place. Whatever it looks like, it does three jobs:

- **It teaches.** Every new mechanic, enemy and hazard is met somewhere for the first time. The level decides whether that first meeting is safe and clear, or a surprise that kills.
- **It tests.** Once the player knows something, the level asks for it under pressure: a wider gap, a faster enemy, two things at once.
- **It paces.** Hard parts and quiet parts take turns, so that tension builds and then lets go. A level that is hard all the way through is tiring, and one that is calm all the way through is dull.

The route a player must take to finish is the **critical path**. Everything off it, such as secrets, side rooms and shortcuts, rewards players who look around, and is never something a player must find to go on. A level serves the core loop of [the game design lesson](#/concept/game-design): if the core loop is jumping, the level is a series of jumps worth making.` },
      { type: 'demo', title: 'Five layouts', demo: 'dg-level-layouts' },
      { type: 'text', title: 'Choosing a layout', md: `The common layouts, with when to pick each. Most games mix them: a hub whose paths are short lines, or an open area with a few lines inside it.

| Layout | How it is built | Pick it when |
| --- | --- | --- |
| **A line** | one room after another, in a fixed order | you want to control exactly what the player meets and when: stories, tutorials, most action levels |
| **Branches** | the path splits and joins again, or splits into different endings | you want choices without losing control: a hard route and an easy one, a secret path, a reason to replay |
| **A hub** | a central place with paths out to several areas, and back | the player should pick the order, and come home between areas: shops, a level select, a base |
| **An open area** | a wide space with landmarks, crossed in any direction | exploring is the point; it costs the most to build and to test, because players can be anywhere |
| **Ability gates** | places the player sees early but can reach only with an ability found later | coming back stronger is the point, as in many 2D exploration games; each gate needs a hint of what opens it |

Levels can also be put together by code from hand-made pieces, so that every run is different while each piece is still designed by hand: see [the procedural maps lesson](#/concept/procedural-maps).` },
      { type: 'text', title: 'Numbers first', md: `Every gap, ledge and corridor depends on what the character can do, so measure that first. [The character controller lesson](#/concept/character-controller) tunes the jump, and [the platformer capstone](#/concept/capstone-platformer) works out its reach: at its gravity the hero rises 2.45 m and carries 6.52 m at full run, so its levels use gaps of up to 6 tiles and ledges up to 2 tiles high. From numbers like these:

- **Ordinary gaps and ledges stay well inside the limits**, so that a normal jump clears them with room to spare. Only the jumps meant as a test come close to a limit, and never right up to it: a jump that only a perfect press clears feels unfair.
- **Corridors and doors are sized for the camera as well as the character.** In a third-person game the camera sits behind the character and needs room too; a corridor the character fits through easily can still push the camera into the walls.
- **A gym level shows the numbers.** A test scene with gaps, ledges, slopes and corridors at measured sizes, each one labelled, lets everyone see what the character can do. When the jump changes, walk the gym again before touching any real level.

Keep these numbers in one place, a ScriptableObject or a short document, and build to them. A level built by eye works until someone changes the jump.` },
      { type: 'text', title: 'Blocking out a level', md: `Build the first version of a level from plain shapes, as a **greybox** (also called a blockout), and play it before any art is made: see [the industry practices lesson](#/concept/industry-practices). The Scene view of Unity 6.4 has the tools for it:

- **Grid snapping.** With the Move tool active and the handle orientation set to Global in the Tool Settings overlay, turn on **Toggle absolute Grid snapping** in the Grid and Snap overlay, or press the backslash key: objects then jump from one grid point to the next. With the grid size at 1, every step is a metre, and every size in the level stays a whole number. Hold Ctrl (macOS: Command) to move freely for a moment.
- **Increment snapping.** With grid snapping off, hold Ctrl (macOS: Command) while you move, rotate or scale, and the change goes in steps: the **Incremental snapping size**, the **Incremental angle snap size** and the **Scale snap multiplier**, all set in the same overlay.
- **Vertex snapping.** Hold V, point at a corner of the selected mesh, and drag it onto a corner of another mesh: the two meet exactly, with no gap to fall through.
- **Surface snapping.** Hold Shift+Ctrl (macOS: Shift+Command) and drag the Move tool's centre onto another object with a collider: the object lands on its surface.

Scaled cubes make floors, walls and steps, and a capsule, 2 m tall like Unity's default one, stands in for the character, so every door and ceiling can be judged at a glance. For slopes and shaped pieces, Unity's **ProBuilder** package builds and edits meshes inside the editor: once it is installed, **GameObject > ProBuilder** makes cubes, stairs, arches, doors and more, each with its own settings in the Inspector. In 2D, Tilemaps are the blockout: paint plain tiles on a Grid, as in [the sprites and tilemaps lesson](#/concept/sprites-tilemaps), and swap in the real tiles later.` },
      { type: 'image', title: 'A gym level on the grid', src: 'assets/images/unity/level-design-gym.png', alt: "The Unity Scene view of a gym level made of grey cubes on the 1 m grid: platforms 2 m high with labelled gaps of 2, 4, 6 and 7 m in front, ledges 1, 2 and 3 m high behind them, the platform after the 7 m gap and the 3 m ledge in red, and a blue capsule standing on the first platform.", after: `A gym for the hero of the platformer capstone, blocked out with grid snapping on, so every size is a whole number of metres. The front row tests jumps: platforms 2 m high with gaps of 2, 4, 6 and 7 m between them. The back row tests climbs: ledges 1, 2 and 3 m high. The hero carries 6.52 m and rises 2.45 m, so the 7 m gap and the 3 m ledge are out of reach, and they are red to say so. Each label is a TextMeshPro text object, so it shows in the Scene view and in Play mode alike. When the jump is retuned, playing this scene shows at once which gaps and ledges are still in reach.` },
      { type: 'image', title: 'A blockout with ProBuilder shapes', src: 'assets/images/unity/level-design-probuilder-blockout.png', alt: "The Unity 6.4 editor with a small blockout made with ProBuilder. In the Scene view, a grey platform 2.5 m high is reached by a selected stair, with a doorway on the platform, an arch beside it and a blue capsule for scale. The Inspector shows the stair's Pro Builder Shape component, with Shape Stairs, Size 2, 2.5 and 4, Steps Count 6 and an Edit Shape button.", after: `Every piece here came from **GameObject > ProBuilder**: the platform is a Cube, and the others a Stair, a Door and an Arch, each given a size in metres. The selected stair keeps its settings in its **Pro Builder Shape** component, so its size and its number of steps can still be changed, and **Edit Shape** shows handles to resize it in the Scene view. The 2 m capsule shows how tall the hero is.` },
      { type: 'text', title: 'Teaching without words', md: `Players skip text, and remember what they did far better than what they read. A common way to teach a mechanic through the level alone takes four steps:

1. **Meet it where failing is safe.** The first spring pad sits on flat ground with nothing to fall into. The player bounces, sees what it does, and loses nothing by trying.
2. **Use it where it matters.** The next spring pad is the only way up to a ledge. Now the player has to use what they just found.
3. **Combine it with something known.** A spring pad launches the player over a gap that they must also steer across: the new mechanic meets an old one.
4. **Twist it.** A spring pad on a moving platform, or one that launches the player towards spikes unless they steer away. The player has to think about the mechanic again, which keeps it interesting.

Text and on-screen buttons are not banned, but they work best as a fallback: show a hint only when a player has not found the mechanic alone after a while. Players who find it feel clever, and players who do not still get through.` },
      { type: 'code', title: 'A hint only when it is needed', lang: 'csharp', run: false, md: `On a trigger collider at the start of the room that teaches the action. The player's CharacterController or Rigidbody sets the trigger off, as in [the colliders lesson](#/concept/colliders-triggers); for a 2D game, use a 2D trigger and \`OnTriggerEnter2D(Collider2D other)\`. The action is read from the project-wide actions, as in [the Input System lesson](#/concept/input-system).`, code: `// TeachingHint.cs: shows a hint only if the player has not used the action a while after entering the room
using UnityEngine;
using UnityEngine.InputSystem;

public class TeachingHint : MonoBehaviour
{
    [SerializeField] string actionName = "Jump";     // the action this room teaches
    [SerializeField] GameObject hint;                 // a label or an icon, hidden at the start
    [SerializeField] float wait = 6f;                 // seconds to let the player find it alone

    InputAction action;
    float enteredAt = -1f;                            // below zero: the player has not arrived yet
    bool found;

    void Awake()
    {
        action = InputSystem.actions.FindAction(actionName);
        hint.SetActive(false);
    }

    void OnTriggerEnter(Collider other)
    {
        if (enteredAt < 0f && other.CompareTag("Player")) enteredAt = Time.time;
    }

    void Update()
    {
        if (enteredAt < 0f || found) return;
        if (action.WasPressedThisFrame())
        {
            found = true;                             // found it: the hint never shows again
            hint.SetActive(false);
        }
        else if (!hint.activeSelf && Time.time - enteredAt > wait)
        {
            hint.SetActive(true);                     // still not found after a while: help
        }
    }
}` },
      { type: 'text', title: 'Guiding the eye', md: `A player who does not know where to go stops having fun, but signs and arrows break the world. Levels guide the eye instead. The common ways, with when to use each:

- **Light.** Players walk towards light: a lit doorway in a dark room is the way on. [The lights lesson](#/concept/lights-shadows) places lights that lead. Use it everywhere, and above all in 3D.
- **Colour.** One colour used only for what the player can climb, break or use teaches itself after a few meetings: yellow edges that can be grabbed, red barrels that explode. Use it for anything the player can act on, and never for decoration.
- **Landmarks.** A tower, a mountain or a lit tree seen from far away gives the player a goal and a way to tell where they are. Use them in open areas and hubs, where there is no single path.
- **Lines that lead.** Paths, rails, cables, rows of lamps and the edges of buildings draw the eye along them. Use them to point at the exit or at a secret.
- **A trail of pickups.** Coins in a line show the way, and coins in an arc show the shape of a jump. Use it in platformers, where the right jump is not obvious.
- **Shapes that show what they do.** A ledge with a lip looks like it can be grabbed, a cracked wall like it can be broken, a door with a handle like it can be opened. Designers call this an **affordance**. Use it for every object the player can use; an object that looks usable and is not frustrates players.

Test the guidance by watching a playtest: where players look first, and where they get lost, shows which guide is missing.` },
      { type: 'text', title: 'Peaks and rests', md: `**Pacing** is how intensity rises and falls through a level. Give every room a rough intensity from 0 to 10, where 0 is a quiet corridor and 10 the hardest fight in the game, and the level becomes a line you can read. Common rules for that line:

- After a peak, a rest: a quiet room where the player recovers, looks around, and often finds a reward or a checkpoint.
- A checkpoint before a hard part, so that failing there costs a retry of that part, not the walk to it.
- Each mechanic met before it is tested, as in the four steps above.
- Peaks that grow through the level and end on the highest one, with rests between them, so the level never feels like one long climb.

Once the plan is written down as data, a list of rooms with an intensity, what each one teaches and what it tests, the rules are easy to check in code.` },
      { type: 'code', title: 'Checking a level plan', md: `A level plan as data: nine rooms with an intensity from 0 to 10, the mechanics each one teaches where failing is safe, and the mechanics it tests. The check reports every mechanic tested before an earlier room taught it, and every room that follows a peak, 7 or more, without being a rest, 4 or less.`, code: `PEAK, REST = 7, 4          # a room at PEAK or above needs a room at REST or below straight after it

level = [                  # name, intensity from 0 to 10, mechanics it teaches safely, mechanics it tests
    ("start", 1, ["jump"], []),
    ("first gaps", 3, [], ["jump"]),
    ("spring pad", 2, ["spring"], []),
    ("spring climb", 5, [], ["spring", "jump"]),
    ("guard post", 8, [], ["jump"]),
    ("dash hall", 7, [], ["dash"]),
    ("garden", 2, ["dash"], []),
    ("rooftops", 6, [], ["dash", "spring"]),
    ("tower", 9, [], ["dash", "spring", "jump"]),
]

def check(level):
    problems = []
    taught = set()
    for i, (name, intensity, teaches, tests) in enumerate(level):
        for mechanic in tests:
            if mechanic not in taught:
                problems.append(f"{name}: tests {mechanic} before any room teaches it")
        taught.update(teaches)
        if i > 0:
            before, before_intensity = level[i - 1][0], level[i - 1][1]
            if before_intensity >= PEAK and intensity > REST:
                problems.append(f"{name}: intensity {intensity} right after {before} at {before_intensity}, with no rest between")
    return problems

for line in check(level) or ["no problems found"]:
    print(line)`, after: `One move fixes both problems: put the garden, a calm room that teaches the dash, before the dash hall. It becomes the rest after the guard post, and the dash is taught before it is tested. The dash hall is a peak itself, so a quiet room after it, a fountain at 3, gives the next rest. Run the check again and it finds nothing. Writing a plan down this way takes a few minutes, and the check runs again every time the order of the rooms changes.`, predict: { type: 'mcq', q: 'How many problems does the check report for this plan?', options: ['Two', 'One', 'Three', 'None'], answer: 0, explain: 'The dash hall tests the dash before the garden teaches it, and it follows the guard post, a peak of 8, at 7 instead of a rest. The tower is a peak too, but it is the last room, and the spring climb, at 5, is not a peak.', expect: ['dash hall: tests dash before any room teaches it', 'dash hall: intensity 7 right after guard post at 8, with no rest between'] } },
      { type: 'chart', title: 'Two versions of one level', md: `The intensity of each room in the draft plan and in the fixed one, with the lines for a peak and a rest.`, chart: { kind: 'line', points: true, series: [{ name: 'draft', x: [1, 2, 3, 4, 5, 6, 7, 8, 9], y: [1, 3, 2, 5, 8, 7, 2, 6, 9] }, { name: 'fixed', x: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], y: [1, 3, 2, 5, 8, 2, 7, 3, 6, 9] }], xLabel: 'Room, in the order the player meets it', yLabel: 'Intensity (0 to 10)', yMin: 0, yMax: 10, hlines: [{ y: 7, label: 'a peak' }, { y: 4, label: 'a rest' }] }, after: `In the draft, the guard post at 8 runs straight into the dash hall at 7: two peaks with nothing between them. In the fixed plan every peak drops below the rest line in the next room, until the tower, the highest point, ends the level. Rising peaks with rests between them are a shape many levels share, and many whole games too. Numbers from tools/charts/level_pacing.py.` },
      { type: 'check', question: { type: 'tf', q: 'The first time a player meets a new mechanic, a mistake with it should cost no more than a retry.', answer: true, explain: 'The first meeting is where the player learns what the mechanic does. If trying it can cost a life, players learn to fear it instead; the tests come afterwards.' } },
      { type: 'text', title: 'Unrealistic on purpose', md: `Real places are not built for the people who cross them, but levels are, and they bend reality to stay fair. The common ways, with when to use each:

- **Enemies seen before they attack.** Every enemy is placed where the player sees it first: ahead in a lit area, beyond a corner the player approaches slowly, or announced by a sound before it appears. Use it for every enemy that can do real damage; a hit from something the player never saw feels like the level's fault.
- **Ledges that catch a fall.** Below a hard jump, a lower ledge catches a player who misses, so that the miss costs a few seconds of climbing back instead of a life. Use it in platformers wherever the drop is not the point of the jump.
- **Checkpoints closer than they look.** The game puts the player back right before the hard part, even when the layout suggests a long walk. Use it before every boss and every hard climb.
- **Walls that keep the player in.** Rocks, fences, deep water or invisible walls stop the player from leaving the area that was built. Use them at every edge, and make them look like something, so that the player knows why they cannot go on.` },
      { type: 'check', question: { type: 'tf', q: 'A colour that marks ledges the player can grab works best when the same colour also decorates ledges that cannot be grabbed.', answer: false, explain: 'A colour teaches only if it always means the same thing. Used for decoration too, it stops telling the player anything, and they test every ledge by jumping at it.' } }
    ],
    when: `- Use a line for stories and tutorials, branches for choices and replay, a hub when the player picks the order, an open area when exploring is the point, and ability gates when coming back stronger is the point.
- Take every gap, ledge and corridor from the character's numbers, keep them in one place, and show them in a gym level.
- Block out in 3D with grid, increment, vertex and surface snapping, or with ProBuilder for shaped pieces; in 2D, with plain tiles on a Tilemap.
- Teach each mechanic in four steps, and show a hint only to players who have not found it alone.
- Write the level plan down as data and check it for rests after peaks and for mechanics tested before they are taught.`,
    pitfalls: `- Gaps and ledges built by eye, which break as soon as the jump is tuned.
- A new mechanic met for the first time over a pit, where trying it costs a life.
- Text that explains what the level could have shown, and appears even for players who already know.
- Colours and shapes that mean one thing in one place and nothing in another.
- Peaks one after another with no rest, or a long walk back after every failure.
- An enemy that attacks before the player can see it.
- Decorating a level before it has been played: the layout always changes.`,
    takeaways: [
      'A level teaches, tests and paces; the critical path is what a player must cross, and everything else rewards looking around.',
      'Pick the layout for how much freedom the player should have: a line, branches, a hub, an open area or ability gates.',
      'Take every distance from the character\'s numbers, and block the level out with snapping or Tilemaps before any art.',
      'Teach without text: meet a mechanic safely, use it, combine it, twist it, and show a hint only to players who need it.',
      'Guide with light, colour, landmarks, lines and shapes, and follow every peak with a rest.'
    ],
    quiz: [
      { type: 'mcq', q: 'In the first area of an exploration game, the player sees a high ledge that only a double jump, found much later, can reach. Which layout is that?', options: ['Ability gates', 'A line', 'Branches', 'A hub'], answer: 0, explain: 'An ability gate is a place the player sees early but can reach only with an ability found later, so they come back to it stronger.' },
      { type: 'mcq', q: 'The hero can jump at most 6.5 m at full run. Where does a gap of 6.4 m belong?', options: ['Only where the level means to test the player, and better a little narrower', 'Anywhere: the hero can clear it', 'In the first room, so that players learn the limit at once', 'Nowhere: gaps should stay under 1 m'], answer: 0, explain: 'A gap that close to the limit needs a near-perfect jump. Ordinary gaps stay well inside the limit, and even the tests leave some room to spare.' },
      { type: 'order', q: 'Put the four steps of teaching a mechanic without text in order.', items: ['Meet it where failing is safe', 'Use it where it matters', 'Combine it with something the player knows', 'Twist it into something new'], explain: 'The player first learns what the mechanic does at no risk, then has to use it, then uses it together with another mechanic, and finally meets a variation that makes them think about it again.' },
      { type: 'mcq', q: 'A cracked section of wall shows the player that a bomb can break it. What is that an example of?', options: ['An affordance: its look shows what can be done with it', 'A landmark', 'A checkpoint', 'The critical path'], answer: 0, explain: 'An affordance is a look or a shape that tells the player what an object can do: cracks say breakable, a lip says grab, a handle says open.' },
      { type: 'mcq', q: 'In a level plan, a room at intensity 9 is followed by a room at 8. What does the pacing check suggest?', options: ['Put a rest, a calm room, between them', 'Nothing: high intensity is exciting', 'Lower the 9 to 8 so that they match', 'Remove the checkpoint before the 9'], answer: 0, explain: 'After a peak the player needs a rest. Two peaks in a row wear players out, and a calm room between them makes the second peak feel bigger.' },
      { type: 'tf', q: 'In Unity, with absolute grid snapping on, holding Ctrl (macOS: Command) while moving an object moves it freely, without snapping.', answer: true, explain: 'Ctrl turns the snapping off for that move. With grid snapping off, the same key does the opposite: it moves the object in increment steps.' }
    ],
    problems: [
      {
        id: 'teach-before-test',
        title: 'Teach Before You Test',
        difficulty: 'easy',
        prompt: `Write \`untaught(rooms)\`. \`rooms\` is a level plan in the order the player meets it: a list of \`(name, teaches, tests)\` tuples, where \`teaches\` and \`tests\` are lists of mechanic names.

Return a list of \`(room, mechanic)\` pairs, in the order they appear, for every mechanic that a room tests before an **earlier** room has taught it. A room that teaches and tests the same mechanic has not taught it first: the teaching has to come in an earlier room.

Example: \`untaught([("start", ["jump"], []), ("hall", [], ["dash"]), ("garden", ["dash"], [])])\` returns \`[('hall', 'dash')]\`.`,
        starter: `def untaught(rooms):
    taught = set()
    for name, teaches, tests in rooms:      # collects the whole level first,
        taught.update(teaches)              # so the order of the rooms is lost
    result = []
    for name, teaches, tests in rooms:
        for mechanic in tests:
            if mechanic not in taught:
                result.append((name, mechanic))
    return result`,
        solution: `def untaught(rooms):
    taught = set()
    result = []
    for name, teaches, tests in rooms:
        for mechanic in tests:
            if mechanic not in taught:
                result.append((name, mechanic))
        taught.update(teaches)              # only after this room's tests
    return result`,
        hints: ['Walk the rooms in order, keeping a set of the mechanics taught so far.', 'Check a room\'s tests against the set before you add the room\'s own teaching to it.', 'Report every untaught mechanic in every room, in order, even when the same mechanic comes up twice.'],
        explain: `The order of the rooms is the whole point: a mechanic taught at the end of a level does not help a player in the middle of it. Checking a room's tests before adding its own teaching also catches a room that throws a mechanic at the player and explains it at the same moment, which usually means the safe first meeting is missing. The same walk through the rooms, with their intensities, gives the pacing check of the lesson.`,
        tests: [
          { call: 'untaught([("start", ["jump"], []), ("hall", [], ["dash"]), ("garden", ["dash"], [])])', expect: "[('hall', 'dash')]" },
          { call: 'untaught([("start", ["jump"], []), ("gaps", [], ["jump"])])', expect: '[]' },
          { call: 'untaught([("pit", ["jump"], ["jump"])])', expect: "[('pit', 'jump')]" },
          { name: 'an empty plan', call: 'untaught([])', expect: '[]', hidden: true },
          { name: 'tested twice before it is taught', call: 'untaught([("a", [], ["dash"]), ("b", [], ["dash"]), ("c", ["dash"], []), ("d", [], ["dash"])])', expect: "[('a', 'dash'), ('b', 'dash')]", hidden: true },
          { name: 'several mechanics in one room', call: 'untaught([("start", ["jump"], []), ("tower", [], ["dash", "jump", "spring"])])', expect: "[('tower', 'dash'), ('tower', 'spring')]", hidden: true },
          { name: 'the draft from the lesson', call: 'untaught([("start", ["jump"], []), ("first gaps", [], ["jump"]), ("spring pad", ["spring"], []), ("spring climb", [], ["spring", "jump"]), ("guard post", [], ["jump"]), ("dash hall", [], ["dash"]), ("garden", ["dash"], []), ("rooftops", [], ["dash", "spring"]), ("tower", [], ["dash", "spring", "jump"])])', expect: "[('dash hall', 'dash')]", hidden: true }
        ]
      }
    ],
    refs: [
      { title: 'Scene view grid snapping (Unity manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/GridSnapping.html' },
      { title: 'Move, rotate, and scale in increments (Unity manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/SnapIncrements.html' },
      { title: 'Grid and Snap overlay reference (Unity manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/overlay-grid-snap-reference.html' },
      { title: 'Position GameObjects: vertex and surface snapping (Unity manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/PositioningGameObjects.html' },
      { title: 'ProBuilder (package manual)', url: 'https://docs.unity3d.com/Packages/com.unity.probuilder@6.0/manual/index.html' },
      { title: 'Collider.OnTriggerEnter (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/Collider.OnTriggerEnter.html' },
      { title: 'InputAction (Input System 1.19 API)', url: 'https://docs.unity3d.com/Packages/com.unity.inputsystem@1.19/api/UnityEngine.InputSystem.InputAction.html' }
    ]
  },
  // =====================================================================================
  {
    id: 'progression',
    branch: 'play',
    title: 'Shops, Upgrades and Quests',
    short: 'Progression',
    level: 2,
    minutes: 50,
    prereqs: ['items-inventory', 'balance-curves'],
    softPrereqs: ['dialogue-system', 'ui-toolkit-menus'],
    tags: ['progression', 'economy', 'currency', 'coins', 'gold', 'gems', 'premium currency', 'source', 'faucet', 'sink', 'drain', 'currency sink', 'inflation', 'shop', 'merchant', 'store', 'buy price', 'sell price', 'rotating stock', 'reroll', 'upgrade', 'upgrade cost', 'cost curve', 'skill tree', 'tech tree', 'perk', 'unlock', 'meta-progression', 'roguelite', 'wallet', 'TrySpend', 'quest', 'mission', 'objective', 'quest log', 'quest state', 'quest giver', 'game events'],
    summary: 'Progression is what the player earns and what they spend it on. Coins flow in from sources, such as enemies and quest rewards, and out through sinks, such as shops, upgrades and repairs; a game without enough sinks fills the player\'s pockets until prices stop mattering. Shops pick a kind of stock and buy back for less than they sell, upgrades follow a cost curve tuned by the time to the next one, and quests are assets with objectives and states, counted from game events and saved by id.',
    why: `Shops, upgrades and quests give the longer loops of a game their reasons: clear the room to earn the coins for the upgrade that opens the next area. They are also where many games quietly break. Money piles up with nothing left to buy, a trading loop prints coins, one upgrade takes ten times longer than the one before, or a quest never completes because nothing reports the event it waits for. A few numbers checked over a whole game, and quest data kept apart from quest progress, prevent most of it.`,
    objectives: [
      'Choose between one currency, several and a premium currency, and balance sources against sinks so that savings keep their value',
      'Pick a kind of shop stock, keep every sell price below every buy price, and tune upgrade costs by the time to the next upgrade',
      'Define quests as assets with objectives and states, count their progress from game events, and save it by id'
    ],
    sections: [
      { type: 'text', title: 'Currencies, and when to pick each', md: `A **currency** is anything the player earns and spends: coins, gems, scrap, souls, reputation. How many to have is the first decision:

| Currencies | Example | Pick it when |
| --- | --- | --- |
| **One** | coins for everything | most small games: one number the player always understands |
| **One per system** | coins for the shop, scrap for crafting, keys for chests | spending in one system must not starve another, or a reward should fit only one place |
| **A rare second one** | gems that only bosses drop, for the best upgrades | a few rewards should feel special and should not be bought by repeating easy levels |
| **A premium currency** | gems bought with real money | the game sells things; see below |

A **premium currency** is bought with real money and then spent in the game. Many players distrust it, and the reasons are worth knowing before using one: it hides the real price, since 450 gems is harder to judge than 4.50; packs are often sized so that a few gems are always left over; and it makes spending feel smaller than it is. Games that sell random rewards face more rules: Apple's App Store, for one, requires the odds of each item to be shown before the purchase, and some countries restrict such sales. A game that sells nothing needs none of this.

Every extra currency is one more number to explain and one more economy to balance. Start with one, and add a second only when two systems really should not share.` },
      { type: 'text', title: 'Sources and sinks', md: `A currency flows like water through a basin:

- **Sources**, also called faucets, pour it in: coins dropped by enemies, chests, quest rewards, items sold to a shop.
- **Sinks**, also called drains, take it out for good: shop prices, upgrades, repairs, potions used up, fees for travel or for a second chance, a paid reroll of a shop's offers.

When sources outrun sinks, savings grow until prices stop mattering. An upgrade that once took three runs of saving costs a small part of what the player carries, and a pile of coins stops being a reward. This is **inflation** inside a game: nothing in the shop changed, but every coin is worth less to the player. When sinks outrun sources, the opposite happens: the player is stuck, replaying an easy level for a price they cannot reach.

So the thing to tune is the flow over a whole game, not one price. Add up what enters and leaves in a run or an hour, simulate many runs, and change sources and sinks until the gaps between purchases feel right.` },
      { type: 'code', title: 'Thirty runs, with and without repairs', md: `A shop sells six upgrades, each 1.5 times the price of the one before. Every run earns 60 coins, plus 25 for each upgrade owned, since a stronger hero clears more; the player buys an upgrade the moment they can afford it. The second version adds one sink: repairs after every run, 15 coins for each upgrade owned.`, code: `COSTS = [round(100 * 1.5 ** k) for k in range(6)]   # six upgrades, each 1.5 times the one before
print("upgrade prices:", COSTS)

def play(repair_per_upgrade, runs=30):
    coins, level, bought = 0, 0, []
    for run in range(1, runs + 1):
        coins += 60 + 25 * level                     # source: a stronger hero earns more
        coins -= repair_per_upgrade * level          # sink: better gear costs more to repair
        while level < len(COSTS) and coins >= COSTS[level]:
            coins -= COSTS[level]                    # sink: the shop
            level += 1
            bought.append(run)
    idle = runs - bought[-1] if level == len(COSTS) else 0
    gaps = [b - a for a, b in zip([0] + bought, bought)]
    return bought, gaps, idle, coins

for name, repair in [("no repairs", 0), ("repairs", 15)]:
    bought, gaps, idle, coins = play(repair)
    print(f"{name:10}: upgrades in runs {', '.join(map(str, bought))}; {idle} runs with nothing to buy; {coins} coins after run 30")
    print(f"{'':10}  runs between upgrades: {gaps}")`, after: `Without repairs the shop is empty after run 16, and by run 30 the player holds 2997 coins with nothing to buy: four times the price of the dearest upgrade. The repairs spread the same six upgrades over 23 runs, with the time to the next upgrade growing from 2 runs to 7, and leave 892 coins at the end.

They do not fix everything: once the shop is empty, coins still pile up, only more slowly. A game that lasts longer than its shop also needs something to buy late, such as an upgrade with no last level, cosmetics, or a new area with a shop of its own.`, predict: { type: 'mcq', q: 'Without repairs, the last upgrade is bought in run 16. About how many coins does the player hold after run 30?', options: ['About 3000: four times the price of the dearest upgrade', 'About 760: the price of the dearest upgrade', 'About 0: everything gets spent', 'About 1500: half of what the last runs earn'], answer: 0, explain: 'With all six upgrades owned, each run earns 60 + 25 × 6 = 210 coins and nothing costs anything. Fourteen runs add 2940 to the 57 left after the last purchase: 2997.', expect: ['no repairs: upgrades in runs 2, 4, 6, 9, 12, 16; 14 runs with nothing to buy; 2997 coins after run 30'] } },
      { type: 'chart', title: 'Coins in the bag over thirty runs', md: `The coins left after each run, from the same model. Every drop is an upgrade bought, and the dashed line is the price of the dearest upgrade, 759 coins.`, chart: { kind: 'line', x: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30], series: [
        { name: 'no repairs', y: [60, 20, 105, 40, 150, 35, 170, 305, 102, 262, 422, 76, 261, 446, 631, 57, 267, 477, 687, 897, 1107, 1317, 1527, 1737, 1947, 2157, 2367, 2577, 2787, 2997] },
        { name: 'repairs of 15 per upgrade', y: [60, 20, 90, 10, 90, 170, 25, 115, 205, 295, 47, 147, 247, 347, 447, 41, 151, 261, 371, 481, 591, 701, 52, 172, 292, 412, 532, 652, 772, 892] }
      ], xLabel: 'Run', yLabel: 'Coins in the bag after the run', yMin: 0, hlines: [{ y: 759 }] }, after: `Without repairs the line passes the price of the dearest upgrade in run 20 and keeps climbing: from then on, every price in the shop is small change. With repairs it stays below that line until run 29. Numbers from tools/charts/economy.py.` },
      { type: 'text', title: 'Shops', md: `A shop is a sink with a menu. Its stock comes in three common kinds:

| Stock | How it works | Pick it when |
| --- | --- | --- |
| **Fixed** | the same items at the same prices, always | the player should plan, and save up for the sword they saw |
| **Rotating** | a set list that changes each day, each visit or each area | players should have a reason to come back, and different choices each time |
| **Random offers** | a few items drawn from a weighted table, as in [the randomness lesson](#/concept/randomness), often with a paid reroll | every run should differ, as in roguelites; the reroll is one more sink |

Selling back is where shops leak money. If any item can be bought anywhere for less than a shop pays for it, players buy and sell in a loop and print coins, and the whole economy stops meaning anything. The usual rule is that shops buy back at a fixed share of the item's price, such as half, and that the price is the same in every shop, or that the share is taken of the lowest price anywhere. Crafting counts too: a potion crafted from herbs must not sell for more than the herbs cost to buy, unless profit from crafting is meant to be part of the game.

Keep the price with the item, in its asset from [the inventory lesson](#/concept/items-inventory), and compute the sell price from it, so that changing one number changes both.` },
      { type: 'check', question: { type: 'mcq', q: 'A shop buys any item back for half its price. A sword is priced 200 there, but a travelling smith sells the same sword for 90. What goes wrong?', options: ['Buying from the smith and selling to the shop earns 10 coins every time', 'Nothing, since both prices are below 200', 'The shop runs out of swords', 'The smith\'s price is a sink, so coins disappear'], answer: 0, explain: 'The shop pays 100, half of 200, for a sword that costs 90 elsewhere, so every trip from one to the other prints 10 coins. Give an item one price everywhere, or base the buy-back on the lowest price anywhere.' } },
      { type: 'text', title: 'Upgrades', md: `Four kinds of upgrade, often mixed in one game, with when to pick each:

- **Stat upgrades**: more damage, one more heart, a bigger bag, each bought several times at a rising price. Pick them for steady small steps that every player understands.
- **A skill tree**: upgrades with prerequisites, so that buying one opens the next. Players pick a path, and two of them end with different heroes. Pick it when the game should support different ways to play.
- **Unlocks**: a new weapon, a double jump, a new area. They change what the player can do rather than by how much, and make the best rewards. Pick them for the moments players should remember.
- **Progress kept between runs**, called **meta-progression**: in a roguelite, a run ends in death and resets, but part of what it earned buys permanent upgrades, so that even a failed run moves the player forward. Pick it for games built from short runs.

Prices rise along a curve, as in [the balance lesson](#/concept/balance-curves):

$$ cost = baseCost × growth^level $$
:::where
cost — the price of the next level of an upgrade
baseCost — the price of its first level
growth — how many times dearer each level is than the one before, such as 1.5
level — how many levels of it the player already owns
:::

Whatever the kind, the number to tune is the **time to the next upgrade**: how many runs, fights or minutes of play the next one takes to earn. Players feel that time, not the price. When prices grow faster than earnings, the time stretches out; when earnings keep up, upgrades come at a steady pace and the shop empties early, as in the sample. Simulate a whole game first, as above, then check the real times with [playtest data](#/concept/playtesting-telemetry).` },
      { type: 'code', title: 'A wallet and an upgrade shop', lang: 'csharp', run: false, md: `Three files. Wallet.cs keeps the coins and announces every change; Upgrade.cs is an asset for each upgrade, with its cost curve and the upgrades it needs first; UpgradeShop.cs sells them and remembers the level of each, by id.`, code: `// Wallet.cs
using System;
using UnityEngine;

public class Wallet : MonoBehaviour
{
    [SerializeField] int coins;
    public int Coins => coins;
    public event Action<int> Changed;                       // the new balance, for the HUD

    public void Add(int amount)
    {
        if (amount <= 0) return;
        coins += amount;
        Changed?.Invoke(coins);
    }

    public bool TrySpend(int amount)                        // spends nothing and returns false if it cannot pay
    {
        if (amount < 0 || amount > coins) return false;
        coins -= amount;
        Changed?.Invoke(coins);
        return true;
    }
}

// Upgrade.cs
using UnityEngine;

[CreateAssetMenu(menuName = "Game/Upgrade")]
public class Upgrade : ScriptableObject
{
    public string id;                                       // saved with its level; never change it once players have saves
    public string displayName;
    [Min(1)] public int maxLevel = 6;
    [Min(0)] public int baseCost = 100;
    [Range(1f, 3f)] public float growth = 1.5f;             // each level costs this many times the one before
    public Upgrade[] requires = new Upgrade[0];             // a skill tree: these must be owned first

    public int CostOf(int level) => Mathf.RoundToInt(baseCost * Mathf.Pow(growth, level));
}

// UpgradeShop.cs
using System.Collections.Generic;
using UnityEngine;

public class UpgradeShop : MonoBehaviour
{
    [SerializeField] Wallet wallet;
    readonly Dictionary<string, int> levels = new Dictionary<string, int>();   // upgrade id to the level owned

    public int LevelOf(Upgrade upgrade) => levels.TryGetValue(upgrade.id, out int level) ? level : 0;

    public bool TryBuy(Upgrade upgrade)
    {
        int level = LevelOf(upgrade);
        if (level >= upgrade.maxLevel) return false;                       // sold out
        foreach (Upgrade needed in upgrade.requires)
            if (LevelOf(needed) == 0) return false;                        // not unlocked yet
        if (!wallet.TrySpend(upgrade.CostOf(level))) return false;         // cannot afford it
        levels[upgrade.id] = level + 1;
        return true;
    }
}`, after: `\`TrySpend\` keeps the one rule of a wallet in one place: the balance never goes below zero, and a caller that cannot pay finds out without anything changing. Scripts never subtract coins themselves, so the HUD hears about every change through \`Changed\`. The shop saves its dictionary as upgrade ids and levels, as in [the saving lesson](#/concept/game-state-saving), never as references to the assets.` },
      { type: 'text', title: 'Quests are data', md: `A quest is a goal the game hands out, with a reward at the end. Nearly every quest is built from **objectives** of four kinds:

- **Collect**: have 5 herbs.
- **Defeat**: defeat 3 slimes, or the bandit leader.
- **Reach**: get to the old bridge.
- **Talk**: speak to the smith.

Escort, deliver and protect quests are the same objectives with a way to fail, such as the escorted traveller's health running out. Objectives either count together, in any order, or as **steps**, one after another: talk to the smith, then bring the ore, then go to the forge.

Split every quest in two, as with items in [the inventory lesson](#/concept/items-inventory):

- The **definition** is a ScriptableObject asset with an id, a title, a description, the objectives, the quests that must be handed in first, and the reward. A designer makes it, and it is the same for every player.
- The **progress** is the quest's state and a count for each objective. It changes as the player plays, and it is what the save file stores, under the quest's id. When loading, look each id up among the quest assets, skip ids that no longer exist, and fit the counts to the quest's objectives, which may have changed since the save was made.

A quest moves through states: locked until what it needs is done, available to accept, active while its objectives count, complete when they are all done, and handed in once the reward is paid.` },
      { type: 'demo', title: 'The states of a quest', demo: 'dg-quest-states' },
      { type: 'text', title: 'Counting progress from events', md: `The quest log does not go looking for slimes. The rest of the game reports what happens, as **game events**: an enemy reports "defeated slime" when it dies, a pickup "collected herb, 2", a trigger volume "reached old bridge", and the dialogue box "talked to smith" when a conversation ends. The quest log listens, as in [the events lesson](#/concept/cs-events), and counts the events its active objectives want. The slime does not know that quests exist, so a new quest needs a new asset and no new code.

Collect objectives can be counted two ways, with when to pick each:

- **Counting pickup events**: simple, and fine when what is collected never sits in the bag, such as orbs absorbed on touch. For items that stay in the bag it goes wrong: a herb sold or eaten afterwards still counts.
- **Reading the inventory**: the objective asks the bag how many it holds, so the progress follows what the player really has. Pick it for any quest that ends by handing the items over.` },
      { type: 'code', title: 'A quest and a quest log', lang: 'csharp', run: false, md: `QuestData.cs holds a quest's definition, GameEvents.cs is where the rest of the game reports what happened, and QuestLog.cs keeps the progress of every quest and counts the events.`, code: `// QuestData.cs
using System;
using UnityEngine;

public enum ObjectiveKind { Collect, Defeat, Reach, Talk }

[Serializable]
public class Objective
{
    public ObjectiveKind kind;
    public string target;                                   // an item id, an enemy type, a place or a character
    [Min(1)] public int count = 1;
}

[CreateAssetMenu(menuName = "Game/Quest")]
public class QuestData : ScriptableObject
{
    public string id;                                       // what saves store; never change it once players have saves
    public string title;
    [TextArea] public string description;
    public Objective[] objectives = new Objective[0];
    public QuestData[] requires = new QuestData[0];         // handed in before this one is offered
    public int rewardCoins;
}

// GameEvents.cs
using System;

public static class GameEvents
{
    public static event Action<ObjectiveKind, string, int> Happened;
    public static void Raise(ObjectiveKind kind, string target, int amount = 1) => Happened?.Invoke(kind, target, amount);
}

// QuestLog.cs
using System;
using System.Collections.Generic;
using UnityEngine;

public enum QuestState { Locked, Available, Active, Complete, HandedIn, Failed }

[Serializable]
public class QuestProgress                                  // what a save stores: an id and numbers, no references
{
    public string questId;
    public QuestState state;
    public int[] counts;                                    // one for each objective
}

public class QuestLog : MonoBehaviour
{
    [SerializeField] List<QuestData> quests;                // every quest asset in the game
    readonly Dictionary<string, QuestProgress> progress = new Dictionary<string, QuestProgress>();
    public event Action<QuestData> Changed;                 // for the quest list on screen

    void OnEnable() => GameEvents.Happened += Count;
    void OnDisable() => GameEvents.Happened -= Count;       // leaves nothing behind on the static event

    public QuestState StateOf(QuestData quest)
    {
        if (progress.TryGetValue(quest.id, out QuestProgress p)) return p.state;
        foreach (QuestData before in quest.requires)
            if (StateOf(before) != QuestState.HandedIn) return QuestState.Locked;
        return QuestState.Available;
    }

    public void Accept(QuestData quest)
    {
        QuestState state = StateOf(quest);
        if (state != QuestState.Available && state != QuestState.Failed) return;   // a failed quest can be tried again
        progress[quest.id] = new QuestProgress { questId = quest.id, state = QuestState.Active, counts = new int[quest.objectives.Length] };
        Changed?.Invoke(quest);
    }

    void Count(ObjectiveKind kind, string target, int amount)
    {
        foreach (QuestData quest in quests)
        {
            if (!progress.TryGetValue(quest.id, out QuestProgress p) || p.state != QuestState.Active) continue;
            bool counted = false, done = true;
            for (int i = 0; i < quest.objectives.Length; i++)
            {
                Objective o = quest.objectives[i];
                if (o.kind == kind && o.target == target && p.counts[i] < o.count)
                {
                    p.counts[i] = Mathf.Min(o.count, p.counts[i] + amount);
                    counted = true;
                }
                if (p.counts[i] < o.count) done = false;
            }
            if (!counted) continue;
            if (done) p.state = QuestState.Complete;
            Changed?.Invoke(quest);
        }
    }

    public void Fail(QuestData quest)                       // a timer ran out, or the escort was lost
    {
        if (StateOf(quest) != QuestState.Active) return;
        progress[quest.id].state = QuestState.Failed;
        Changed?.Invoke(quest);
    }

    public bool TryHandIn(QuestData quest, Wallet wallet)
    {
        if (StateOf(quest) != QuestState.Complete) return false;
        progress[quest.id].state = QuestState.HandedIn;
        wallet.Add(quest.rewardCoins);
        Changed?.Invoke(quest);
        return true;
    }

    public List<QuestProgress> ForSave() => new List<QuestProgress>(progress.Values);
}

// Reported elsewhere, for example:
//   GameEvents.Raise(ObjectiveKind.Defeat, "slime");            in the enemy's code, when it dies
//   GameEvents.Raise(ObjectiveKind.Collect, item.id, count);    in a pickup
//   GameEvents.Raise(ObjectiveKind.Reach, "old-bridge");        in a trigger's OnTriggerEnter
//   GameEvents.Raise(ObjectiveKind.Talk, "smith");              when a conversation ends`, after: `The objectives here count together, in any order; the practice problem counts them as steps instead. \`GameEvents\` is a static event, so the quest log unsubscribes in \`OnDisable\`: with domain reloading turned off in the Enter Play Mode settings, a static event keeps its listeners from one Play session to the next ([the code architecture lesson](#/concept/code-architecture) explains why). A ScriptableObject event channel from the same lesson works just as well and can be wired in the Inspector. To save, put \`ForSave()\` in the save class, since \`JsonUtility\` saves objects rather than bare lists.` },
      { type: 'image', title: 'A quest asset in the Inspector', src: 'assets/images/unity/progression-quest-asset.png', alt: "The Unity Inspector showing a quest asset named Ore For The Forge: its id, title and description, two objectives (Collect iron-ore with a count of 5, and Reach forge with a count of 1), a Requires list holding the quest MeetTheSmith, and Reward Coins set to 50.", after: `A quest made with *Assets > Create > Game > Quest*, the menu item that \`CreateAssetMenu\` adds for \`QuestData\`. Each objective is one element of the list, with its kind picked from \`ObjectiveKind\`. The Requires list holds another quest asset, so this quest stays locked until Meet the Smith is handed in. A save file stores the id, ore-for-the-forge; the title is only what the player reads, so it can be reworded at any time.` },
      { type: 'check', question: { type: 'mcq', q: 'A quest asks the player to defeat 3 slimes. Which script should report each slime that is defeated?', options: ['The slime, when it dies, through a game event', 'The quest log, by checking every slime in every frame', 'The quest asset itself', 'The HUD that shows the quest'], answer: 0, explain: 'The slime reports what happened and the quest log listens. Neither knows about the other, so a new quest needs no change to the slime, and nothing is checked every frame.' } },
      { type: 'text', title: 'Unrealistic on purpose', md: `Real shops run out, real prices are set by what the seller needs, and real errands do not care what is already in your pocket. Games bend all three in the player's favour:

- **Cheap first upgrades.** The first purchase comes within a run or two, far sooner than the later steps of the cost curve, so that a new player learns at once that coins buy power. In the sample, the first upgrade came in run 2.
- **A shop that always stocks healing.** Whatever its rotating or random offers, the shop keeps a healing potion for sale, so that bad luck with the stock never leaves a player unable to recover.
- **Objectives that count what is already in the bag.** A quest for 5 herbs is complete at once if the player already holds 5, rather than asking for five new ones: read the inventory when the quest is accepted.
- **Quest items that weigh nothing and cannot be sold or dropped**, so that nobody loses the key to the main quest to a full bag or a careless sale.

Keep the friction only where it is the point, such as food that runs out in a survival game. Everywhere else, remove the chores and keep the choices.` },
      { type: 'check', question: { type: 'mcq', q: 'A quest asks for 5 herbs and reads the inventory. The player holds 3 when they accept it, then eats one. How many more herbs must they find?', options: ['3', '2', '5', '4'], answer: 0, explain: 'After eating one, the bag holds 2 herbs, so 3 more are needed. A quest that counted pickup events would still show 3 of 5, although only 2 are left to hand over.' } }
    ],
    when: `- Use one currency until two systems really must not share, a rare second one for rewards that should feel special, and a premium currency only in a game that sells things, knowing why players distrust it.
- Give every source that keeps paying a sink, and simulate a whole game of earning and spending before tuning single prices.
- Use fixed stock when players should plan, rotating stock to bring them back and random offers when every run should differ; keep every sell price below the lowest buy price.
- Count quest objectives from game events, read the inventory for items that are handed over, and save quest progress by id.`,
    pitfalls: `- A shop that runs out of things to sell while coins keep coming in, so that savings pile up with nothing to buy.
- A sell price above some buy price, or a recipe worth more than its ingredients, which lets players print coins.
- Tuning the price of one upgrade instead of the time to the next upgrade across the whole game.
- A quest log that checks every enemy and item in every frame instead of listening for events.
- Saving quest progress and upgrades by reference or by display name, so that saves break when an asset or a name changes.
- Counting pickup events for items that are handed over at the end, so that items sold or eaten since still count.`,
    takeaways: [
      'Sources pour a currency in and sinks take it out; without enough sinks, savings grow until prices stop mattering.',
      'Every sell price stays below every buy price, including through crafting, or trading prints money.',
      'Upgrade costs follow a curve such as baseCost × growth^level, tuned by the time to the next upgrade.',
      'A quest is a definition asset plus progress saved by id, with states from locked to handed in, counted from game events.'
    ],
    quiz: [
      { type: 'mcq', q: 'Which of these is a sink?', options: ['A repair cost after every run', 'Coins dropped by enemies', 'A quest reward', 'Selling an item to a shop'], answer: 0, explain: 'A sink takes coins out of the game for good. Drops, rewards and sales are sources: they pour coins in.' },
      { type: 'fill', q: 'An upgrade costs 100 coins for its first level, and each level costs 1.5 times the one before. What does its third level cost?', answer: ['225'], explain: '100 × 1.5² = 225: the first level costs 100, the second 150 and the third 225.' },
      { type: 'mcq', q: 'A shop sells a shield for 80 coins and buys anything back at half its price. Which price elsewhere in the game lets players print coins?', options: ['A smith who sells the same shield for 35', 'A smith who sells it for 120', 'A quest that rewards 40 coins', 'A repair cost of 10 coins'], answer: 0, explain: 'The shop pays 40 for a shield that the smith sells for 35, so every trip earns 5 coins for nothing. Every sell price must stay below the lowest buy price anywhere.' },
      { type: 'tf', q: 'Players mostly feel the time to the next upgrade, not its price.', answer: true, explain: 'A price of 500 means little until it is compared with what a run earns. Tune the runs or minutes between upgrades.' },
      { type: 'multi', q: 'Which of these belong in a quest\'s definition asset? Select all that apply.', options: ['Its id', 'Its objectives', 'How many slimes this player has defeated', 'Its reward'], answer: [0, 1, 3], explain: 'The definition is the same for every player. How far one player has got is progress, saved under the quest\'s id.' },
      { type: 'order', q: 'Put the states of a quest in order.', items: ['Locked', 'Available', 'Active', 'Complete', 'Handed in'], explain: 'Locked until what it needs is done, available to accept, active while its objectives count, complete when they are all done, and handed in once the reward is paid.' }
    ],
    problems: [
      {
        id: 'quest-progress',
        title: 'Quest Steps in Order',
        difficulty: 'easy',
        prompt: `Write \`quest_progress(steps, events)\`. A quest is a list of steps done one after another, each a tuple \`(kind, target, count)\` such as \`("defeat", "slime", 3)\`. \`events\` lists what happened since the quest was accepted, in order, each a tuple \`(kind, target)\`.

An event counts only towards the **current step**: the first step that is not complete yet. An event for a later step that arrives early does not count, and once every step is complete, nothing more counts.

Return a list with the count reached on each step, never more than that step's count.

Example: \`quest_progress([("talk", "smith", 1), ("collect", "ore", 3)], [("collect", "ore"), ("talk", "smith"), ("collect", "ore")])\` returns \`[1, 1]\`: the first ore came before the talk with the smith, so it does not count.`,
        starter: `def quest_progress(steps, events):
    counts = []
    for kind, target, count in steps:       # counts every matching event, early or not, with no limit
        counts.append(sum(1 for event in events if event == (kind, target)))
    return counts`,
        solution: `def quest_progress(steps, events):
    counts = [0] * len(steps)
    current = 0
    for event in events:
        if current == len(steps):           # every step is complete
            break
        kind, target, count = steps[current]
        if event == (kind, target):
            counts[current] += 1
            if counts[current] == count:
                current += 1
    return counts`,
        hints: ['Keep the index of the current step, starting at 0.', 'Compare each event with the current step only; when its count is reached, move on to the next step.', 'Stop counting once the index has passed the last step.'],
        explain: `Steps are how most quest chains read: talk to the smith, then bring the ore, then go to the forge. Counting only the current step keeps the story in order, and moving on as soon as a step is full keeps extra kills from spilling over into the next one. Quests whose objectives can be done in any order count every active objective at once instead, as the quest log in the lesson does; the same game events feed both.`,
        tests: [
          { call: 'quest_progress([("talk", "smith", 1), ("collect", "ore", 3)], [("collect", "ore"), ("talk", "smith"), ("collect", "ore")])', expect: '[1, 1]' },
          { call: 'quest_progress([("defeat", "slime", 3)], [("defeat", "slime")] * 5)', expect: '[3]' },
          { call: 'quest_progress([("reach", "bridge", 1), ("talk", "guard", 1)], [])', expect: '[0, 0]' },
          { name: 'an event for a later step that comes early', call: 'quest_progress([("talk", "smith", 1), ("collect", "ore", 2), ("reach", "forge", 1)], [("reach", "forge"), ("collect", "ore"), ("talk", "smith"), ("collect", "ore"), ("collect", "ore"), ("collect", "ore"), ("reach", "forge")])', expect: '[1, 2, 1]', hidden: true },
          { name: 'nothing counts after the last step', call: 'quest_progress([("defeat", "boss", 1)], [("defeat", "boss"), ("defeat", "boss")])', expect: '[1]', hidden: true },
          { name: 'the same target in two steps', call: 'quest_progress([("defeat", "slime", 2), ("talk", "smith", 1), ("defeat", "slime", 1)], [("defeat", "slime")] * 3 + [("talk", "smith"), ("defeat", "slime")])', expect: '[2, 1, 1]', hidden: true },
          { name: 'other events are ignored', call: 'quest_progress([("collect", "herb", 3)], [("defeat", "slime"), ("collect", "herb"), ("collect", "ore"), ("collect", "herb")])', expect: '[2]', hidden: true }
        ]
      }
    ],
    refs: [
      { title: 'ScriptableObject (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/class-ScriptableObject.html' },
      { title: 'CreateAssetMenuAttribute (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/CreateAssetMenuAttribute.html' },
      { title: 'MinAttribute (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/MinAttribute.html' },
      { title: 'Mathf.Pow (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/Mathf.Pow.html' },
      { title: 'JsonUtility (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/JsonUtility.html' },
      { title: 'App Store Review Guidelines (Apple)', url: 'https://developer.apple.com/app-store/review/guidelines/', note: 'Section 3.1.1: the odds of random rewards bought with money are shown before the purchase' }
    ]
  },

  // =====================================================================================
  {
    id: 'turns-grids',
    branch: 'play',
    title: 'Turn-Based and Grid Games',
    short: 'Turns and grids',
    level: 2,
    minutes: 55,
    prereqs: ['cs-collections', 'coroutines', 'sprites-tilemaps'],
    softPrereqs: ['enemy-state-machines', 'input-system'],
    tags: ['turn-based', 'turns', 'turn order', 'initiative', 'speed', 'action points', 'simultaneous turns', 'real time with pause', 'turn manager', 'tactics', 'strategy', 'board game', 'puzzle', 'grid', 'Grid', 'square grid', 'hex grid', 'hexagon', 'hexagonal', 'point top', 'flat top', 'isometric', 'Cell Layout', 'Cell Size', 'Cell Swizzle', 'XZY', 'WorldToCell', 'CellToWorld', 'GetCellCenterWorld', 'Vector3Int', 'Plane.Raycast', 'picking', 'cell under the mouse', 'occupancy', 'move points', 'movement range', 'terrain cost', 'Dijkstra', 'footprint', 'building placement', 'ghost', 'rotate a building', 'undo', 'redo', 'command pattern', 'ICommand', 'snapshot', 'replay'],
    summary: 'Turn-based games decide who acts when in one of five ways, from sides that take turns to real time with pause, and a turn manager runs the turns as a loop that waits for each choice before carrying it out. Grid games put everything on cells: Unity\'s Grid converts between world positions and cells for square, hexagonal and isometric layouts, a dictionary keyed by cell says who stands where, and a search that keeps the cheapest cost finds every cell a unit can reach. Buildings check every cell of their footprint before they are placed, and moves kept as commands on a stack can be undone.',
    why: `Tactics games, board and card games, puzzle games, city builders and roguelikes are built on turns, cells or both, and they share a small set of tools: a loop that takes turns in order, a way from the pointer to a cell, a record of who stands where, a range search and an undo stack. Each tool has a well-known trap. Input read during an animation moves a unit twice, a range search that keeps the first cost it finds shows the wrong cells, and an undo that forgets one change leaves the board in a state the rules never allowed.`,
    objectives: [
      'Choose a turn structure, from sides that take turns to real time with pause, and run it with a turn manager that reads input only while it waits for a choice',
      'Set up a square, hexagonal or isometric Grid, convert between the pointer, world positions and cells, and keep who stands where in a dictionary keyed by cell',
      'Find every cell a unit can reach with its move points, place buildings that cover several cells, and undo moves with commands on a stack'
    ],
    sections: [
      { type: 'text', title: 'Five turn structures', md: `A turn-based game decides **who acts when**. Five structures cover most games:

| Structure | How it works | Pick it when |
| --- | --- | --- |
| **Sides take turns** | the player moves every unit, then every enemy moves | board games and small tactics games: easy to follow, and the player plans a whole turn at once |
| **Initiative order** | every unit, of either side, acts in an order set by a speed stat and shown in a queue on screen | fights between a few characters, where speed should matter |
| **Action points** | each turn gives a unit points to spend on moving, attacking or using items, in any mix | every action should be a trade-off, such as moving further or attacking twice |
| **Simultaneous turns** | every side chooses in secret, then all the choices are carried out together | games against other players, where nobody should wait, or where guessing the other side's move is the game |
| **Real time with pause** | time runs, but the player can pause at any moment to give orders | the game should keep moving while still letting the player plan; the hardest of the five to balance |

They mix: many tactics games take turns by side and give each unit two action points, and initiative can let a unit with twice the speed act twice as often. Whichever it is, show the order on screen, so the player can plan around it.` },
      { type: 'text', title: 'A turn manager', md: `A **turn manager** runs the turns. It is a small state machine, as in [the enemy state machine lesson](#/concept/enemy-state-machines): waiting for the player to choose, carrying out a choice, the enemies' turn, won or lost. Written as a loop with \`async\` and \`await\`, as in [the coroutines lesson](#/concept/coroutines), it reads like the rules:

1. Wait until the player chooses a move.
2. Carry it out, and wait until its animation ends.
3. For each enemy, choose a move and carry it out the same way.
4. Check for a win or a loss, then go back to the first step.

A coroutine works as well. An \`Update\` with a state variable works too, but spreads one turn over many frames and many \`if\` statements.

Two rules prevent most turn-based bugs:

- **Input counts only while the manager waits for it.** A click during an animation is ignored, not saved for later; otherwise a quick second click moves a unit twice.
- **The rules change at once, and the animation follows.** The unit's cell in the map changes the moment the move is decided, then its sprite walks there. Rules, saves and undo read the map, never a position halfway through a walk.` },
      { type: 'text', title: 'Grids, and when to pick each', md: `| Grid | Neighbours | Pick it when |
| --- | --- | --- |
| **Square, 4 directions** | up, down, left and right | puzzles and board games: distances are easy to count, and every move is clear |
| **Square, 8 directions** | the same four, plus the diagonals | movement should feel freer; decide what a diagonal costs, since it covers about 1.41 times the distance of a straight step |
| **Hexagonal** | six, all the same distance away | strategy and tactics: ranges look nearly round, and no direction is special |
| **Isometric** | a square grid drawn at an angle | a 3D look from 2D art, as in city builders; the rules are those of a square grid |

Unity's **Grid** component lays out the cells of every tilemap under it, as in [the tilemaps lesson](#/concept/sprites-tilemaps), and converts positions for a board with no tilemap at all. Its settings:

- **Cell Layout**: Rectangle, Hexagon, Isometric, or Isometric Z As Y, where each tile's z value is its height.
- **Cell Size** and **Cell Gap**: the size of each cell and the space between cells, in world units.
- **Cell Swizzle**: which world axes the grid uses. The default, XYZ, usually faces the camera, for 2D; XZY lays the grid flat, for a 3D board on the ground.

Hexagonal tilemaps come in two kinds, each with its own menu item: *GameObject > 2D Object > Tilemap > Hexagonal Point Top* or *Hexagonal Flat Top* makes the Grid and its Tilemap, and *Assets > Create > 2D > Tile Palette* has a palette of the same two kinds to paint them with. With **point top**, the points of each hexagon face up and down, and every other row is shifted right by half a cell. With **flat top**, the flat sides face up and down, the x and y axes are swapped, and every other column is shifted down by half a cell. Either way, the six neighbours of a cell depend on whether its row, or column, is shifted: keep two lists of neighbour offsets, one for shifted rows and one for the others.

Unity numbers cells with a \`Vector3Int\`, and three methods convert:

- \`grid.WorldToCell(position)\` returns the cell that contains a world position.
- \`grid.CellToWorld(cell)\` returns the cell's origin: on a rectangle grid, its bottom-left corner, not its centre.
- \`grid.GetCellCenterWorld(cell)\`, on the Grid and on each Tilemap, returns the centre of the cell, where a unit should stand.` },
      { type: 'image', title: 'A hexagonal Grid', src: 'assets/images/unity/turns-grids-hex-grid.png', alt: "The Unity Scene view in 2D mode showing a map of pointed-top hexagons, green grass with a patch of brown mud, a line of grey wall cells and a red circle for a unit, with the Grid component in the Inspector: Cell Size 0.8659766 by 1, Cell Layout Hexagon and Cell Swizzle XYZ.", after: `A Grid and its Tilemap made with *GameObject > 2D Object > Tilemap > Hexagonal Point Top*, painted with three tiles: grass, mud and wall. Unity sets the cell size itself, 0.866 wide (half the square root of 3) and 1 tall, so that the hexagons fit together with no gaps. Every other row is shifted right by half a cell, which is why each cell's neighbours depend on its row.` },
      { type: 'text', title: 'The cell under the pointer, and who stands where', md: `To find the cell under the mouse or a finger, cast a ray from the camera through the pointer with \`Camera.ScreenPointToRay\`, as in [the raycasts lesson](#/concept/raycasts), and meet it with the plane of the board: \`Plane.Raycast\` returns how far along the ray the plane is, and \`ray.GetPoint\` turns that distance into the world position for \`WorldToCell\`. A plane needs no collider, works with any camera, and is never blocked by a unit standing in the way. For a board on the ground the plane faces up; for a 2D grid it faces the camera.

Who stands where is kept in a **dictionary keyed by cell**, \`Dictionary<Vector3Int, Unit>\`, as in [the collections lesson](#/concept/cs-collections):

- **Who is on this cell?** \`units.TryGetValue(cell, out Unit unit)\` answers at once, without a loop over every unit.
- **Can a unit stand here?** Only if the cell has ground, no wall tile and no unit in the dictionary.
- **A move** removes the unit's old cell from the dictionary and adds the new one, in a single method, so that the dictionary and the unit always agree.

The terrain stays in the tilemaps, painted by hand or generated from a seed as in [the procedural maps lesson](#/concept/procedural-maps). A move cost can come from a second tilemap painted over the ground, such as mud, or from a field on each tile asset; both say how many move points it takes to step onto a cell.` },
      { type: 'code', title: 'Cells in reach', md: `A unit has 5 move points. Stepping onto an open cell costs 1 point, onto mud (\`~\`) 3 points, and \`#\` is a wall. The search is Dijkstra's, from [the pathfinding lesson](#/concept/pathfinding-astar), with a budget: it always goes on from the cheapest cell still waiting, keeps the cheapest cost found for each cell, and never goes past 5. Each cell prints the points it takes to get there, and \`-\` marks a cell out of reach. Cells are written as (row, column).`, code: `import heapq

MAP = [
    "........",
    "........",
    ".U~~T...",
    "..#.....",
    "........",
]
COST = {".": 1, "~": 3, "U": 1, "T": 1}       # move points to step onto a cell; "#" is a wall
POINTS = 5

def find(ch):
    for r, row in enumerate(MAP):
        if ch in row:
            return (r, row.index(ch))

def reach(start, points):
    best, came_from = {start: 0}, {start: None}   # the cheapest cost found for each cell, and the cell before it
    waiting = [(0, start)]
    while waiting:
        cost, (r, c) = heapq.heappop(waiting)      # always go on from the cheapest cell still waiting
        if cost > best[(r, c)]:
            continue                               # a dearer copy of a cell that was already handled
        for nr, nc in ((r - 1, c), (r + 1, c), (r, c - 1), (r, c + 1)):
            if not (0 <= nr < len(MAP) and 0 <= nc < len(MAP[0])) or MAP[nr][nc] == "#":
                continue
            new = cost + COST[MAP[nr][nc]]
            if new <= points and new < best.get((nr, nc), points + 1):
                best[(nr, nc)], came_from[(nr, nc)] = new, (r, c)
                heapq.heappush(waiting, (new, (nr, nc)))
    return best, came_from

hero, target = find("U"), find("T")
best, came_from = reach(hero, POINTS)
for r, row in enumerate(MAP):
    print(" ".join("#" if ch == "#" else str(best[(r, c)]) if (r, c) in best else "-" for c, ch in enumerate(row)))
print(len(best), "cells in reach with", POINTS, "move points, counting the unit's own")
path, cell = [], target
while cell:
    path.append(cell)
    cell = came_from[cell]
print("T costs", best[target], "points:", " -> ".join(f"({r}, {c})" for r, c in reversed(path)))`, after: `The unit reaches T by going round the mud: up, three cells to the right and down again, for 5 points. Straight through costs 3 + 3 + 1 = 7. The second mud cell, at (2, 3), is out of reach although it touches cells the unit can reach: every way into it costs at least 6.

Keeping the cheapest cost is what makes it right. A search that kept the first cost it found for each cell would reach some cells first by an expensive short way and keep that cost even when a cheap longer way turns up later, so the cells beyond them would drop out of the range. That is the bug in the practice problem.`, predict: { type: 'mcq', q: 'T is three cells to the right of U, with two mud cells between them. With 5 move points, can the unit reach T?', options: ['Yes, by going round the mud, for 5 points', 'No: straight through the mud costs 7 points', 'Yes, straight through the mud, for 3 points: it is three cells away', 'No: the mud blocks the way'], answer: 0, explain: 'Straight through costs 3 + 3 + 1 = 7, too much. Going round costs one point for each of five open cells: up, three to the right and down onto T.', expect: ['T costs 5 points: (2, 1) -> (1, 1) -> (1, 2) -> (1, 3) -> (1, 4) -> (2, 4)', '23 cells in reach with 5 move points'] } },
      { type: 'demo', title: 'Move points and walls', md: `Click cells, or move the cross-hair with the arrow keys and press Enter, to turn open ground into mud, mud into a wall and a wall back into open ground. Change the grid and the move points, and compare the shape of the range.`, demo: 'grid-range' },
      { type: 'text', title: 'Placing buildings', md: `A building in a city builder or a base covers several cells. Store its **footprint** as a list of cell offsets from one **anchor** cell: a 2 by 2 house is (0, 0), (1, 0), (0, 1) and (1, 1). To place it at the cell under the pointer:

1. Add each offset to the anchor cell.
2. Check every resulting cell: inside the map, no wall, nothing built there yet, and any rule of the game, such as farms only on grass.
3. While the player moves the pointer, draw a **ghost** of the building there, tinted green when every cell passes and red when any fails, so that the player sees the problem before clicking.
4. On a click, if every cell passes, place the building and mark all its cells as taken, in the same dictionary as the units or in one of its own.

Rotating a building by a quarter turn rotates each offset:

$$ (x', y') = (y, −x) $$
:::where
x, y — a cell of the footprint, counted from the anchor cell
x', y' — the same cell after a quarter turn clockwise
:::

Four quarter turns bring every offset back to where it started. Rotate the sprite or the model by 90 degrees to match, with its pivot on the anchor cell.` },
      { type: 'text', title: 'Undo, and when to pick each', md: `Puzzle and tactics games often let the player take a move back. Three ways to build it:

| Way | How it works | Pick it when |
| --- | --- | --- |
| **Commands** | every action is an object with \`Execute()\` and \`Undo()\`, pushed on a stack when it runs; undo pops the newest and calls its \`Undo()\` | most games: each command stores only what it changed, and the same objects give redo and replays |
| **Snapshots** | the whole state is copied before each action; undo puts the last copy back | small states, such as a puzzle board, where copying is less work than writing an \`Undo()\` for every action |
| **Replay from the start** | the game keeps its starting state, its random seed and the list of actions; undo replays all but the last | rules that are deterministic and quick to run again; the same list gives replays and saves, as in [the randomness lesson](#/concept/randomness) |

Objects with \`Execute()\` and \`Undo()\` are the **command pattern**. Each command remembers what it needs to reverse itself: a move remembers the cell it left. For redo, push each command that is undone on a second stack, and empty that stack as soon as the player does anything new, since the old future no longer follows.

Group the commands of one turn, the player's move and every enemy's reply, so that one undo takes back the whole turn. Random results need care: store a roll in the command that used it, or the player can undo an attack and retry it until it hits.` },
      { type: 'demo', title: 'Commands on a stack', md: `Three moves on the undo stack, and one taken back, waiting on the redo stack.`, demo: 'dg-undo-stack' },
      { type: 'code', title: 'A grid map with occupancy and picking', lang: 'csharp', run: false, md: `Two files. Unit.cs holds a unit's cell and move points and walks along a path; GridMap.cs keeps who stands where, finds the cell under the pointer and finds every cell a unit can reach. The tilemaps sit under one Grid: ground for the board, walls, and mud that costs 2 move points.`, code: `// Unit.cs
using System.Collections.Generic;
using System.Threading;
using UnityEngine;

public class Unit : MonoBehaviour
{
    [Min(1)] public int movePoints = 5;
    [SerializeField] float walkSpeed = 4f;                  // world units per second, for the animation only
    public Vector3Int Cell { get; set; }                    // set by GridMap.Place; the rules read this, never the transform

    public async Awaitable WalkAlong(List<Vector3> points, CancellationToken token)
    {
        foreach (Vector3 point in points)
            while (transform.position != point)
            {
                transform.position = Vector3.MoveTowards(transform.position, point, walkSpeed * Time.deltaTime);
                await Awaitable.NextFrameAsync(token);
            }
    }
}

// GridMap.cs
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.InputSystem;
using UnityEngine.Tilemaps;

public class GridMap : MonoBehaviour
{
    [SerializeField] Grid grid;
    [SerializeField] Tilemap ground;                        // the board: a cell with no ground tile is off the map
    [SerializeField] Tilemap walls;                         // a tile here blocks the cell
    [SerializeField] Tilemap mud;                           // a tile here costs 2 move points to step onto
    [SerializeField] Camera cam;
    readonly Dictionary<Vector3Int, Unit> units = new Dictionary<Vector3Int, Unit>();   // who stands where
    static readonly Vector3Int[] Steps = { Vector3Int.up, Vector3Int.down, Vector3Int.left, Vector3Int.right };

    public Vector3Int CellAt(Vector3 position) => grid.WorldToCell(position);
    public Vector3 CenterOf(Vector3Int cell) => grid.GetCellCenterWorld(cell);
    public bool IsFree(Vector3Int cell) => ground.HasTile(cell) && !walls.HasTile(cell) && !units.ContainsKey(cell);
    int CostOf(Vector3Int cell) => mud.HasTile(cell) ? 2 : 1;

    public bool TryGetCellUnderPointer(out Vector3Int cell)
    {
        cell = default;
        if (Pointer.current == null) return false;
        Ray ray = cam.ScreenPointToRay(Pointer.current.position.ReadValue());
        var board = new Plane(Vector3.up, grid.transform.position);   // a board on the ground (Cell Swizzle XZY);
                                                                      // for a 2D grid that faces the camera, use Vector3.back
        if (!board.Raycast(ray, out float distance)) return false;    // the ray is parallel to the board, or meets it behind the camera
        cell = grid.WorldToCell(ray.GetPoint(distance));
        return true;
    }

    public void Place(Unit unit, Vector3Int cell)           // every change of cell goes through here
    {
        if (units.TryGetValue(unit.Cell, out Unit there) && there == unit) units.Remove(unit.Cell);
        units[cell] = unit;
        unit.Cell = cell;
    }

    // Every cell the unit can reach: the cheapest cost found for each, and the cell it is reached from
    public Dictionary<Vector3Int, (int cost, Vector3Int previous)> Reach(Unit unit)
    {
        var best = new Dictionary<Vector3Int, (int cost, Vector3Int previous)> { [unit.Cell] = (0, unit.Cell) };
        var waiting = new Queue<Vector3Int>();
        waiting.Enqueue(unit.Cell);
        while (waiting.Count > 0)
        {
            Vector3Int cell = waiting.Dequeue();
            foreach (Vector3Int step in Steps)
            {
                Vector3Int next = cell + step;
                if (!IsFree(next)) continue;
                int cost = best[cell].cost + CostOf(next);
                if (cost > unit.movePoints) continue;
                if (best.TryGetValue(next, out var known) && known.cost <= cost) continue;   // keep the cheapest, not the first
                best[next] = (cost, cell);
                waiting.Enqueue(next);                      // the cells beyond it may have got cheaper too
            }
        }
        return best;
    }

    public static List<Vector3Int> PathTo(Vector3Int cell, Dictionary<Vector3Int, (int cost, Vector3Int previous)> reach)
    {
        var path = new List<Vector3Int>();
        while (reach[cell].previous != cell)                // the unit's own cell is reached from itself
        {
            path.Add(cell);
            cell = reach[cell].previous;
        }
        path.Reverse();
        return path;                                        // the cells to walk through, ending with the one chosen
    }
}`, after: `\`Place\` is the only way a unit changes cell, so the dictionary and the units cannot disagree. \`Reach\` returns a dictionary rather than a list: the turn manager highlights its keys, and follows \`previous\` back from the cell clicked to build the path. It uses a plain \`Queue\` and looks again from any cell that gets cheaper; on a board of a few hundred cells that is quick, and it finds the same costs as the priority queue in the Python sample. For hexagons, replace \`Steps\` with the two lists of neighbour offsets and pick one by the row.` },
      { type: 'code', title: 'A turn loop with moves that undo', lang: 'csharp', run: false, md: `Two more files. Commands.cs defines a command and a move; TurnManager.cs runs the turns, reads input only while it waits for the hero's choice, and keeps each turn's commands on a stack.`, code: `// Commands.cs
using UnityEngine;

public interface ICommand
{
    void Execute();
    void Undo();
}

public class MoveCommand : ICommand
{
    readonly GridMap map;
    readonly Unit unit;
    readonly Vector3Int from, to;

    public MoveCommand(GridMap map, Unit unit, Vector3Int to)
    {
        this.map = map; this.unit = unit; this.to = to;
        from = unit.Cell;                                   // remembered before anything changes
    }

    public void Execute() => map.Place(unit, to);           // the rules change at once; the walk is drawn afterwards
    public void Undo()
    {
        map.Place(unit, from);
        unit.transform.position = map.CenterOf(from);       // an undo snaps back, with no walk
    }
}

// TurnManager.cs
using System;
using System.Collections.Generic;
using System.Threading;
using UnityEngine;
using UnityEngine.InputSystem;

public class TurnManager : MonoBehaviour
{
    [SerializeField] GridMap map;
    [SerializeField] Unit hero;
    [SerializeField] Unit[] enemies;
    readonly Stack<List<ICommand>> turns = new Stack<List<ICommand>>();   // one entry per turn: the hero's move and every reply
    InputAction undo;

    void Awake() => undo = InputSystem.actions.FindAction("Player/Undo", throwIfNotFound: true);

    async void Start()
    {
        map.Place(hero, map.CellAt(hero.transform.position));
        foreach (Unit enemy in enemies) map.Place(enemy, map.CellAt(enemy.transform.position));
        try
        {
            while (true)                                    // a real game also ends the loop on a win or a loss
            {
                List<Vector3Int> path = await HeroChooses(destroyCancellationToken);
                if (path == null) { TakeBackLastTurn(); continue; }
                var turn = new List<ICommand>();
                await Carry(hero, path, turn, destroyCancellationToken);
                foreach (Unit enemy in enemies)
                    await Carry(enemy, EnemyChooses(enemy), turn, destroyCancellationToken);
                turns.Push(turn);
            }
        }
        catch (OperationCanceledException) { }              // the manager was destroyed, for example when the scene changed
    }

    // Waits for a click on a cell in reach, or for Undo, which returns null. Input is read only here.
    async Awaitable<List<Vector3Int>> HeroChooses(CancellationToken token)
    {
        var reach = map.Reach(hero);                        // also the cells to highlight while the player chooses
        while (true)
        {
            await Awaitable.NextFrameAsync(token);
            if (undo.WasPressedThisFrame() && turns.Count > 0) return null;
            if (Pointer.current == null || !Pointer.current.press.wasPressedThisFrame) continue;
            if (map.TryGetCellUnderPointer(out Vector3Int cell) && reach.ContainsKey(cell) && cell != hero.Cell)
                return GridMap.PathTo(cell, reach);
        }
    }

    // A simple enemy: of the cells it can reach, it walks to the one nearest the hero
    List<Vector3Int> EnemyChooses(Unit enemy)
    {
        var reach = map.Reach(enemy);
        Vector3Int target = enemy.Cell;
        foreach (Vector3Int cell in reach.Keys)
            if (Distance(cell, hero.Cell) < Distance(target, hero.Cell)) target = cell;
        return GridMap.PathTo(target, reach);
    }

    static int Distance(Vector3Int a, Vector3Int b) => Math.Abs(a.x - b.x) + Math.Abs(a.y - b.y);

    async Awaitable Carry(Unit unit, List<Vector3Int> path, List<ICommand> turn, CancellationToken token)
    {
        if (path.Count == 0) return;                        // the unit stays where it is
        var move = new MoveCommand(map, unit, path[path.Count - 1]);
        move.Execute();                                     // the map changes at once,
        turn.Add(move);
        await unit.WalkAlong(path.ConvertAll(cell => map.CenterOf(cell)), token);   // and the walk follows
    }

    void TakeBackLastTurn()
    {
        List<ICommand> turn = turns.Pop();
        for (int i = turn.Count - 1; i >= 0; i--) turn[i].Undo();   // newest first: the reverse of the order they ran
    }
}`, after: `Add a Button action called Undo to the Player map of the project's input actions, bound to a key such as Z or Backspace, as in [the input lesson](#/concept/input-system). One undo pops a whole turn, so the hero's move and every enemy reply come back together, newest first. A real game adds a win or loss check at the end of each turn, highlights the cells in \`reach\` while the hero chooses, and gives the enemies better plans than walking towards the hero.` },
      { type: 'check', question: { type: 'mcq', q: 'The hero is still walking when the player clicks another cell. With the turn manager above, what happens to that click?', options: ['Nothing: input is read only while the manager waits for a choice', 'The hero turns and walks to the new cell', 'The click is kept and used as the next turn\'s move', 'The hero moves twice in one turn'], answer: 0, explain: 'HeroChooses runs only after every move of the turn has finished, and it reads presses from the frames it waits in. A click during a walk is never read, so it cannot move a unit twice or carry over into the next turn.' } },
      { type: 'text', title: 'Unrealistic on purpose', md: `Real battles do not let a general take an order back, and real enemies do not announce what they are about to do. Turn-based games often do both:

- **Unlimited undo in puzzles.** Taking back a move costs nothing, so the player experiments freely and learns the rules by trying them. Tactics games are stricter, since undoing until an attack hits removes all risk: many allow undoing a move but not an attack, or nothing after a random roll.
- **Enemies that show their intentions.** An icon over each enemy shows whom it will attack next turn and for how much, so that every turn is a puzzle the player can solve rather than a guess.
- **The whole range shown before a move.** Every cell the unit can reach is highlighted, and often every enemy it could attack from there, so that nobody loses a unit to a miscounted step.
- **The last enemy always found.** When one enemy is left, the game shows where it is or sends it towards the player, so that the end of a fight never turns into a search.

Keep hidden only what the game is about guessing, such as the other player's choices in simultaneous turns, and show everything else.` },
      { type: 'check', question: { type: 'mcq', q: 'A building\'s footprint includes the offset (2, 1) from its anchor cell. Where is that cell after a quarter turn clockwise?', options: ['(1, −2)', '(−1, 2)', '(1, 2)', '(−2, 1)'], answer: 0, explain: '(x\', y\') = (y, −x) turns (2, 1) into (1, −2). The cell was two to the right of the anchor and one up; after a quarter turn clockwise, right becomes down and up becomes right, so it is one to the right and two down.' } }
    ],
    when: `- Take turns by side for board games and small tactics games, use initiative when speed should decide who acts, action points when every action should be a trade-off, simultaneous turns against other players, and real time with pause when the game should keep moving.
- Use a square grid with 4 directions for puzzles, 8 directions when movement should feel freer, hexagons when ranges should look round, and an isometric grid for a 3D look from 2D art.
- Keep who stands where in a dictionary keyed by cell, and change it through one method only.
- Use commands for undo in most games, snapshots when the whole state is small, and a replay from a seed when the rules are deterministic and quick to run.`,
    pitfalls: `- Reading input during an animation, so that a quick second click moves a unit twice or starts the next turn early.
- Rules that read a unit's transform instead of its cell, so that a move half drawn counts as half done.
- Placing units with \`CellToWorld\`, which puts them on the corner of their cell; \`GetCellCenterWorld\` gives the centre.
- A range search that keeps the first cost it finds for a cell rather than the cheapest, so that cells reached cheaply by a longer way go missing.
- Taking hexagon neighbours from one list of offsets, which is right for only every other row.
- An undo that forgets part of a turn, such as the enemies' replies or a random roll, leaving a state the rules never allowed.`,
    takeaways: [
      'A turn manager waits for a choice, carries it out, then lets every other unit act; input counts only while it waits.',
      'The Grid converts between world positions and cells; GetCellCenterWorld gives a cell\'s centre and CellToWorld its corner.',
      'A dictionary keyed by cell says who stands where at once, and a search that keeps the cheapest cost finds the cells in reach.',
      'Commands with Execute and Undo on a stack give undo, redo and replays; group the commands of one turn.'
    ],
    quiz: [
      { type: 'mcq', q: 'In a fight, a fast rogue acts before a slow knight, whichever side each is on. Which turn structure is this?', options: ['Initiative order', 'Sides take turns', 'Simultaneous turns', 'Real time with pause'], answer: 0, explain: 'Initiative orders every unit, of either side, by a stat such as speed. With sides taking turns, all of one side would act before any of the other.' },
      { type: 'mcq', q: 'A unit placed at grid.CellToWorld(cell) on a rectangle grid stands on the corner of its cell. Which call gives the middle of the cell?', options: ['grid.GetCellCenterWorld(cell)', 'grid.WorldToCell(cell)', 'grid.CellToWorld(cell) + Vector3.one', 'grid.CellToWorld(cell + Vector3Int.one)'], answer: 0, explain: 'CellToWorld returns the bottom-left corner of a cell on a rectangle grid. GetCellCenterWorld, on the Grid and on each Tilemap, returns the centre for any cell layout and size.' },
      { type: 'fill', q: 'A unit with 3 move points stands in a corridor one cell wide. To its left are open cells, costing 1 point each; to its right is a mud cell costing 2, then open cells. How many cells can it reach, not counting its own?', answer: ['5'], explain: 'Three to the left, for 1, 2 and 3 points, and two to the right: the mud for 2 points and the open cell beyond it for 3.' },
      { type: 'tf', q: 'On a hexagonal grid, all six neighbours of a cell are the same distance from its centre.', answer: true, explain: 'That is why ranges on hexagons look nearly round. On a square grid with diagonals, a diagonal neighbour is about 1.41 times as far away as a straight one.' },
      { type: 'multi', q: 'A 2 by 2 building is about to be placed. Which checks must every one of its four cells pass? Select all that apply.', options: ['It is inside the map', 'It has no wall', 'Nothing is built on it yet', 'It is next to the anchor cell'], answer: [0, 1, 2], explain: 'Every cell of the footprint must be on the map, open and empty. Being next to the anchor is not a check: the footprint already says which cells the building covers.' },
      { type: 'order', q: 'Put the steps of a move that can be undone in order.', items: ['The player clicks a cell in reach', 'A move command is created, remembering the cell the unit leaves', 'Execute() changes the unit\'s cell in the map', 'The walk animation plays', 'Undo() puts the unit back in the cell it left'], explain: 'The command remembers where the unit came from before anything changes, the map changes at once, and the animation follows. An undo, later, uses what the command remembered.' }
    ],
    problems: [
      {
        id: 'reachable-cells',
        title: 'Cells in Reach',
        difficulty: 'medium',
        prompt: `Write \`reachable(grid, start, points)\`. \`grid\` is a list of strings of equal length: \`#\` is a wall, and a digit is the number of move points it takes to step onto that cell. \`start\` is the unit's cell as \`(row, column)\`, and \`points\` is its move points. The unit steps up, down, left or right, never off the grid or onto a wall. A route costs the sum of the cells it steps onto; the starting cell costs nothing.

Return every cell the unit can reach for \`points\` or fewer, including its own, as a sorted list of \`(row, column)\` tuples.

Example: \`reachable(["111", "1#1", "111"], (0, 0), 2)\` returns \`[(0, 0), (0, 1), (0, 2), (1, 0), (2, 0)]\`.`,
        starter: `from collections import deque

def reachable(grid, start, points):
    best = {start: 0}                       # the cost found for each cell
    waiting = deque([start])
    while waiting:
        r, c = waiting.popleft()
        for nr, nc in ((r - 1, c), (r + 1, c), (r, c - 1), (r, c + 1)):
            if not (0 <= nr < len(grid) and 0 <= nc < len(grid[0])) or grid[nr][nc] == "#":
                continue
            cost = best[(r, c)] + int(grid[nr][nc])
            if (nr, nc) not in best and cost <= points:   # keeps the first cost found for a cell
                best[(nr, nc)] = cost
                waiting.append((nr, nc))
    return sorted(best)`,
        solution: `from collections import deque

def reachable(grid, start, points):
    best = {start: 0}                       # the cheapest cost found so far for each cell
    waiting = deque([start])
    while waiting:
        r, c = waiting.popleft()
        for nr, nc in ((r - 1, c), (r + 1, c), (r, c - 1), (r, c + 1)):
            if not (0 <= nr < len(grid) and 0 <= nc < len(grid[0])) or grid[nr][nc] == "#":
                continue
            cost = best[(r, c)] + int(grid[nr][nc])
            if cost <= points and cost < best.get((nr, nc), points + 1):
                best[(nr, nc)] = cost       # a cheaper way in: keep it, and look again from this cell
                waiting.append((nr, nc))
    return sorted(best)`,
        hints: ['Keep a dictionary of the cheapest cost found so far for each cell, starting with the unit\'s own cell at 0.', 'From each cell, try its four neighbours, skip walls and cells off the grid, and add the cost of the cell stepped onto.', 'A cell can be found again later by a cheaper way. When that happens, store the lower cost and look again from that cell, since the cells beyond it got cheaper too.'],
        explain: `The starter keeps the first cost it finds for each cell. A breadth-first search meets cells in order of steps, not of cost, so a cell first reached through an expensive neighbour keeps that cost even when a longer, cheaper way turns up later, and the cells beyond it fall out of reach. Keeping the cheapest cost, and looking again from a cell whenever it gets cheaper, fixes that. Always going on from the cheapest waiting cell, with a priority queue as in the lesson's sample, finds the same cells with fewer repeats; on a board the size of a tactics map, either is fast.`,
        tests: [
          { call: 'reachable(["111", "1#1", "111"], (0, 0), 2)', expect: '[(0, 0), (0, 1), (0, 2), (1, 0), (2, 0)]' },
          { call: 'reachable(["1411", "111#"], (0, 0), 5)', expect: '[(0, 0), (0, 1), (0, 2), (0, 3), (1, 0), (1, 1), (1, 2)]' },
          { call: 'reachable(["999", "919", "999"], (1, 1), 8)', expect: '[(1, 1)]' },
          { name: 'walled in', call: 'reachable(["###", "#1#", "###"], (1, 1), 5)', expect: '[(1, 1)]', hidden: true },
          { name: 'no move points', call: 'reachable(["11", "11"], (0, 0), 0)', expect: '[(0, 0)]', hidden: true },
          { name: 'round an expensive cell', call: 'reachable(["1911", "1111", "1#11"], (0, 0), 4)', expect: '[(0, 0), (0, 2), (1, 0), (1, 1), (1, 2), (1, 3), (2, 0), (2, 2)]', hidden: true },
          { name: 'a cheap way found after a dear one', call: 'reachable(["31111", "1131#"], (1, 0), 4)', expect: '[(0, 0), (0, 1), (0, 2), (0, 3), (1, 0), (1, 1), (1, 2)]', hidden: true },
          { name: 'costs add up', call: 'reachable(["12345"], (0, 0), 9)', expect: '[(0, 0), (0, 1), (0, 2), (0, 3)]', hidden: true },
          { name: 'the map from the lesson', call: 'len(reachable(["11111111", "11111111", "11331111", "11#11111", "11111111"], (2, 1), 5))', expect: '23', hidden: true }
        ]
      }
    ],
    refs: [
      { title: 'Grid component reference (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/tilemaps/grid-reference.html' },
      { title: 'Hexagonal tilemaps (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/tilemaps/work-with-tilemaps/hexagonal-tilemaps/hexagonal-tilemap-landing.html' },
      { title: 'GridLayout.WorldToCell (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/GridLayout.WorldToCell.html' },
      { title: 'Grid.GetCellCenterWorld (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/Grid.GetCellCenterWorld.html', note: 'CellToWorld returns the bottom-left of a cell on a rectangle grid; this returns its centre' },
      { title: 'Plane.Raycast (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/Plane.Raycast.html' },
      { title: 'Tilemap.HasTile (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/Tilemaps.Tilemap.HasTile.html' },
      { title: 'Awaitable (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/Awaitable.html' }
    ]
  },

  // =====================================================================================
  {
    id: 'timeline-cutscenes',
    branch: 'play',
    title: 'Cutscenes with Timeline',
    short: 'Cutscenes',
    level: 2,
    minutes: 50,
    prereqs: ['animation-animator', 'cameras-cinemachine', 'cs-events'],
    softPrereqs: ['audio'],
    tags: ['cutscene', 'cut scene', 'cinematic', 'scripted scene', 'intro', 'ending', 'Timeline', 'Timeline window', 'Timeline asset', 'Timeline instance', 'Playable Director', 'PlayableDirector', 'binding', 'track', 'Animation track', 'Activation track', 'Post-playback state', 'Audio track', 'Control track', 'Signal track', 'Cinemachine track', 'clip', 'blend', 'blend curve', 'ease in', 'ease out', 'Mix mode', 'signal', 'Signal asset', 'Signal Emitter', 'Signal Receiver', 'marker', 'Retroactive', 'Emit Once', 'Wrap Mode', 'Hold', 'Loop', 'Update Method', 'Unscaled Game Time', 'Play On Awake', 'stopped', 'skip a cutscene', 'Time.timeScale', 'action map', 'Video Player', 'video'],
    summary: 'A cutscene can be a Timeline, an Animator state, a script that waits, a video or a conversation, each suited to a different kind of scene. Timeline keeps the tracks and clips in an asset that can be reused, and a Playable Director in the scene plays it and binds each track to an object; clips that overlap blend along an ease-in-out curve, and signals call methods at set times. A short script plays the scene once, lets the player skip it, holds gameplay while it runs, and hands control back with the player where the scene ends.',
    why: `Cutscenes introduce places and characters, show what a switch opened, and mark the end of a level. They are also where players most often lose patience: a scene that cannot be skipped, that plays again after every death, or that leaves the hero standing somewhere else when control comes back. Timeline lets a designer arrange animation, sound, cameras and events on one clock without code, and a short script makes the scene behave: once, skippable, and with the game ready to continue where it ends.`,
    objectives: [
      'Choose between Timeline, an Animator state, a script that waits, a video and a conversation for a cutscene',
      'Build a Timeline with Animation, Activation, Audio and Signal tracks bound by a Playable Director, and predict how overlapping clips blend',
      'Play a cutscene once from a trigger, let the player skip it, hold gameplay while it runs, and hand control back with the end state set'
    ],
    sections: [
      { type: 'text', title: 'Five ways to make a cutscene', md: `A **cutscene** is any part of the game that plays out on its own while the player watches. Five common ways to make one:

| Way | How it works | Pick it when |
| --- | --- | --- |
| **Timeline** | tracks of animation, sound, cameras and events laid out on one clock in the Timeline window | several characters, cameras and sounds must stay in step: an arrival, a boss entrance, a gate that opens to music |
| **An Animator state** | one object's animation, started by a parameter, as in [the animation lesson](#/concept/animation-animator) | only one object moves, such as a chest opening or a lever swinging |
| **A script that waits** | code that moves things, then waits with a coroutine or \`Awaitable\`, as in [the coroutines lesson](#/concept/coroutines) | the scene depends on the game state, such as who is still in the party, or it is mostly logic |
| **A video** | a pre-rendered film played by a Video Player component | an intro or an ending made outside the game, or with more detail than the game can draw; it adds to the download and cannot show the player's own hero |
| **A conversation** | lines and choices in the dialogue box, as in [the dialogue lesson](#/concept/dialogue-system) | the scene is mostly people talking |

They combine: a Timeline can start a conversation with a signal, and a script can play a Timeline and wait for it to finish. The rest of this lesson uses Timeline. It is a package, com.unity.timeline, that Unity's project templates usually include; if the **Window > Sequencing** menu has no Timeline, add the package in the Package Manager.` },
      { type: 'text', title: 'The Timeline asset and the Playable Director', md: `Timeline splits a cutscene in two:

- The **Timeline asset**, saved in the Project, holds the tracks, the clips and any animation recorded in the Timeline window. It names no objects in the scene, so it can be reused.
- The **Playable Director**, a component on a GameObject in the scene, plays one Timeline asset and stores the **bindings**: which object each track drives. Two scenes, or two directors, can play the same asset with different actors.

To make one, select a GameObject (an empty one called Cutscene is a good home), open **Window > Sequencing > Timeline** and click **Create**: Unity saves a new Timeline asset and adds a Playable Director that plays it. Then drag objects from the Hierarchy into the track list, and choose the kind of track for each.` },
      { type: 'demo', title: 'How the parts fit together', md: `One Timeline asset, the director that plays it, and the scene objects its tracks are bound to.`, demo: 'dg-timeline-parts' },
      { type: 'text', title: 'Tracks, clips and blends', md: `Each track drives one kind of thing and holds clips laid out in time:

- **Animation** plays animation clips on an object's Animator, or animation recorded in the Timeline window.
- **Activation** turns its object on during each clip. Its **Post-playback state** says what happens when the timeline ends: Active, Inactive, Revert to how it was before, or Leave As Is.
- **Audio** plays audio clips through an Audio Source, as in [the audio lesson](#/concept/audio).
- **Control** plays another Timeline inside this one, a particle system, or a prefab that it creates.
- **Signal** holds markers that call methods at set times, described below.
- **Cinemachine**, with the Cinemachine package from [the cameras lesson](#/concept/cameras-cinemachine): each clip is a shot from one Cinemachine Camera, and overlapping clips blend between the cameras.

With the Edit mode set to **Mix**, dragging a clip over its neighbour on the same track makes the two **blend**: the first fades out while the second fades in. **Ease In Duration** and **Ease Out Duration**, set in the Inspector, fade a clip in or out where it borders a gap, such as music that fades in. The Timeline window draws a blend as a straight line, but by default each clip follows an ease-in-out curve, slow at both ends:

$$ w = 3p² − 2p³ $$
:::where
w — the weight of the incoming clip; the outgoing clip has 1 − w
p — how far through the blend, from 0 where the clips start to overlap to 1 where the first one ends
:::

Switching a clip's **Blend Curves** from Auto to Manual in the Inspector lets you draw any other curve.` },
      { type: 'image', title: 'The Timeline window', src: 'assets/images/unity/timeline-cutscenes-timeline-window.png', alt: "The Unity Timeline window showing GateCutscene with four tracks: Hero (Animator) with walk and wave clips that overlap in a blend, Banner with an Active clip, Music (Audio Source) with a theme clip that eases in, and Gate (Signal Receiver) with a signal marker, beside the Inspector of the Playable Director.", after: `A cutscene with the clips of the sample below, in *Window > Sequencing > Timeline*, with the Cutscene object selected. The ruler counts frames, 60 to the second, and the playhead stands at frame 270, which is 4.5 s, inside the blend where walk hands over to wave. Banner's Activation clip shows it from 6 to 8 s. Music's Audio clip starts at 1 s, eases in over 2 s and loops. The marker on the Gate track is a Signal Emitter at 5.5 s. Each track header names the object it is bound to, and the Inspector shows the Playable Director that plays GateCutscene, with Play On Awake off.` },
      { type: 'code', title: 'Two clips that blend', md: `The hero's walk clip plays from 0 to 5 seconds and the wave clip from 4 to 8, so they overlap for one second. A clip plays from its start up to, but not including, its end.`, code: `def smooth(p):                       # Timeline's default blend curve, an ease-in-out: slow at both ends
    return 3 * p ** 2 - 2 * p ** 3

# The hero's Animation track: "walk" plays from 0 to 5 s and "wave" from 4 to 8 s,
# so the two clips overlap, and blend, from 4 to 5 s.
WALK, WAVE = (0.0, 5.0), (4.0, 8.0)

for t in [3.0, 4.0, 4.25, 4.5, 4.75, 5.0, 7.5]:
    playing = [name for name, (start, end) in [("walk", WALK), ("wave", WAVE)] if start <= t < end]
    if len(playing) == 2:                                   # inside the overlap: the clips blend
        p = (t - WAVE[0]) / (WALK[1] - WAVE[0])             # how far through the blend, from 0 to 1
        wave = smooth(p)
        print(f"{t:.2f} s: walk {1 - wave:.2f}, wave {wave:.2f}   (a straight line would give wave {p:.2f})")
    else:
        print(f"{t:.2f} s: {' and '.join(playing) or 'nothing'} at full weight")`, after: `Halfway through the blend the two clips share the weight equally, but a quarter of the way in the wave clip has only 0.16 of it, not 0.25: the curve starts slowly and speeds up in the middle, so the change from walking to waving has no jolt at either end. Outside the overlap only one clip plays, at full weight, and at exactly 5 seconds the walk clip has ended, since a clip's end is not part of it.`, predict: { type: 'mcq', q: 'The walk clip blends into the wave clip from 4 to 5 seconds. At 4.25 seconds, a quarter of the way through the blend, what weight does the wave clip have?', options: ['About 0.16: the blend starts slowly', '0.25: a quarter of the way, a quarter of the weight', '0.5: both clips share the weight equally', '1: the newer clip always wins'], answer: 0, explain: 'The default blend curve is 3p² − 2p³, which starts and ends slowly: at p = 0.25 it gives 0.16. The Timeline window draws the blend as a straight line, but the curve is what plays.', expect: ['4.25 s: walk 0.84, wave 0.16', '5.00 s: wave at full weight'] } },
      { type: 'demo', title: 'Drag the playhead', md: `An eight-second cutscene with three tracks and one signal. Scrub through it, then press Play and watch what the signal does.`, demo: 'timeline-scrub' },
      { type: 'text', title: 'Signals', md: `A **signal** calls methods at a set time, with no code in the timeline. It has three parts:

- A **Signal asset**, such as OpenGate, saved in the Project: a name that both sides agree on, reusable in any timeline.
- A **Signal Emitter**, a marker placed on a Signal track, or on any track bound to an object, at the moment it should fire, and set to emit that asset.
- A **Signal Receiver**, a component on the object the track is bound to, with a table that maps each signal to a **reaction**: a UnityEvent, as in [the events lesson](#/concept/cs-events), that calls a public method such as \`Gate.Open\`.

Signals fire as the playhead passes them during playback. Two settings on the emitter change that: **Retroactive** fires the signal when playback starts after its time, and **Emit Once** fires it only on the first pass of a timeline that loops. A timeline moved by hand with \`Evaluate()\`, as in scrubbing, fires no signals, and a scene stopped early never reaches the signals after that point. So make every reaction safe to run twice, and have whatever must be true after the scene, such as an open gate, set again by the code that runs when the scene ends.` },
      { type: 'text', title: 'Playing, skipping and handing control back', md: `A cutscene in a level usually starts when the player reaches a spot, not when the scene loads. Turn off **Play On Awake** on the Playable Director, and call \`director.Play()\` from a trigger. **Wrap Mode** says what happens at the end:

| Wrap Mode | At the end | Pick it when |
| --- | --- | --- |
| **None** | the director stops and raises its \`stopped\` event | most cutscenes: they play once, then the game goes on |
| **Hold** | the last frame stays until something stops the director | the scene should end on a pose or a shot that a script moves on from |
| **Loop** | the timeline starts again | scenes in the background, such as a menu backdrop |

Five details make a cutscene behave:

- **Once.** Give the trigger an id and save it when the scene has played, so that a death or a reload does not show the scene again.
- **Skippable.** \`director.Stop()\` ends the scene at once and raises \`stopped\` too, so a skipped scene and a watched one end in the same method.
- **Gameplay held.** Turn off the Player action map, as [the dialogue lesson](#/concept/dialogue-system) does, and the hero ignores input while the world goes on. Or set \`Time.timeScale\` to 0 and the director's **Update Method** to **Unscaled Game Time**: everything on the scaled clock stops, physics included, while the scene plays. Pick the first for short scenes somewhere calm, and the second when enemies or arrows must wait.
- **The player where the scene ends.** When the director stops, objects it animated can snap back to where they were before it began, so put the player in place from code, at a marker that matches the last shot.
- **Control handed back.** Turn the input, or the time scale, back on in the same method, last of all.` },
      { type: 'code', title: 'A cutscene that plays once and can be skipped', lang: 'csharp', run: false, md: `Two files. CutsceneTrigger.cs sits on a trigger collider where the scene should start; SaveFlags.cs remembers which one-time events have happened, for the save file.`, code: `// CutsceneTrigger.cs
using UnityEngine;
using UnityEngine.Events;
using UnityEngine.InputSystem;
using UnityEngine.Playables;

public class CutsceneTrigger : MonoBehaviour
{
    [SerializeField] PlayableDirector director;             // Play On Awake off, Wrap Mode None
    [SerializeField] string id = "gate-intro";              // saved once the scene has played
    [SerializeField] Transform player;
    [SerializeField] Transform playerEnd;                   // where the player stands in the last shot
    [SerializeField] UnityEvent onFinished;                 // what must be true afterwards, watched or skipped
    InputAction skip;
    InputActionMap gameplay;
    bool playing;

    void Awake()
    {
        skip = InputSystem.actions.FindAction("UI/Cancel", throwIfNotFound: true);   // Escape, or the east button on a gamepad
        gameplay = InputSystem.actions.FindActionMap("Player", throwIfNotFound: true);
    }

    void OnTriggerEnter(Collider other)                     // OnTriggerEnter2D(Collider2D other) in a 2D game
    {
        if (playing || SaveFlags.Has(id) || !other.CompareTag("Player")) return;
        playing = true;
        gameplay.Disable();                                 // the hero ignores input; the UI map stays on for Skip
        director.stopped += Finish;
        director.Play();
    }

    void Update()
    {
        if (playing && skip.WasPressedThisFrame()) director.Stop();   // raises stopped, just as the end of the scene does
    }

    void Finish(PlayableDirector stoppedDirector)
    {
        director.stopped -= Finish;
        playing = false;
        SaveFlags.Set(id);
        player.SetPositionAndRotation(playerEnd.position, playerEnd.rotation);   // with a CharacterController, turn it off around this line
        onFinished.Invoke();                                // for example Gate.Open, in case a skip jumped past the signal
        gameplay.Enable();                                  // last of all: control goes back to the player
    }
}

// SaveFlags.cs
using System.Collections.Generic;
using UnityEngine;

public static class SaveFlags                               // ids of things that happen once, kept in the save file
{
    static readonly HashSet<string> done = new HashSet<string>();

    [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.SubsystemRegistration)]
    static void ClearOnPlay() => done.Clear();              // static data outlives a Play session when domain reload is off

    public static bool Has(string id) => done.Contains(id);
    public static void Set(string id) => done.Add(id);
    public static List<string> ForSave() => new List<string>(done);
    public static void Load(List<string> ids) { done.Clear(); done.UnionWith(ids); }
}`, after: `Skip uses the UI map's Cancel action, which stays on while the Player map is off. Both endings, watched and skipped, run \`Finish\`, which saves the flag, places the player, invokes \`onFinished\` and turns input back on last. Put \`SaveFlags.ForSave()\` in the save class and pass the list back to \`Load\`, as in [the saving lesson](#/concept/game-state-saving); \`ClearOnPlay\` matters only in the editor, where static data can survive from one Play session to the next, as [the code architecture lesson](#/concept/code-architecture) explains. To freeze the world instead of the input, set \`Time.timeScale\` to 0 next to \`gameplay.Disable()\`, back to 1 in \`Finish\`, and the director's Update Method to Unscaled Game Time.` },
      { type: 'code', title: 'A gate opened by a signal', lang: 'csharp', run: false, md: `The gate needs no Timeline code at all, only a public method. In the Timeline window, add a Signal track bound to the Gate; Unity adds a Signal Receiver to it. Move the playhead to 5.5 seconds, open the track's More menu (⋮), choose **Add Signal Emitter**, and create a Signal asset called OpenGate in the Inspector. In the Signal Receiver, add a reaction for OpenGate that calls \`Gate.Open\`, set to **Runtime Only** so that previewing the Timeline in the editor does not open the gate in the scene you are editing. Then add \`Gate.Open\` to the trigger's onFinished too.`, code: `// Gate.cs
using UnityEngine;

public class Gate : MonoBehaviour
{
    [SerializeField] Animator animator;
    [SerializeField] Collider blocker;                      // keeps the player out while the gate is shut
    public bool IsOpen { get; private set; }

    public void Open()                                      // safe to call twice: from the signal, then from onFinished
    {
        if (IsOpen) return;
        IsOpen = true;
        animator.SetTrigger("Open");
        blocker.enabled = false;
    }
}`, after: `Watched to the end, the scene opens the gate at 5.5 seconds through the signal, and \`onFinished\` then finds it open already. Skipped at 3 seconds, the signal never fires, and \`onFinished\` opens the gate. Either way the player ends up with an open gate, which is what the scene promised.` },
      { type: 'check', question: { type: 'mcq', q: 'The player skips the cutscene two seconds before its OpenGate signal. With the scripts above, is the gate open afterwards?', options: ['Yes: Finish invokes onFinished, which opens it', 'No: the signal never fired', 'Only if the signal is set to Emit Once', 'Only the second time the scene plays'], answer: 0, explain: 'Stop() ends the scene before the signal, so the Signal Receiver never reacts. Finish runs either way, and onFinished calls Gate.Open, which is safe to call twice.' } },
      { type: 'text', title: 'Unrealistic on purpose', md: `Real events do not wait for an audience, and a real camera cannot jump across a valley between two frames. Cutscenes bend both:

- **Enemies that wait.** While a scene plays, enemies hold still, or the scene starts where none can reach the hero, so that nobody takes damage during a scene they cannot control.
- **The hero placed where the scene ends.** When control returns, the hero stands where the last shot showed them, even if the animation would have left them elsewhere, so the game picks up exactly where the scene left off.
- **Cuts no real camera could make.** Shots jump between places, look through walls, and show the hero and the boss at once from impossible angles, and players follow them without effort.
- **Time that stops for the scene.** At a time scale of 0, arrows hang in the air until the scene ends.

Keep a scene short the first time and skippable every time, and put the checkpoint after it, so that a death in the fight that follows does not show it again.` },
      { type: 'check', question: { type: 'mcq', q: 'A cutscene sets Time.timeScale to 0 so that the enemies wait, but the cutscene freezes as well. What fixes it?', options: ['Set the Playable Director\'s Update Method to Unscaled Game Time', 'Set Wrap Mode to Hold', 'Turn on Play On Awake', 'Mark every signal Retroactive'], answer: 0, explain: 'On Game Time the director follows the scaled clock, which stands still at a time scale of 0. Unscaled Game Time ignores the time scale, so the scene plays while everything else waits.' } }
    ],
    when: `- Use Timeline when several objects, cameras and sounds must stay in step; an Animator state for one object; a script that waits when the scene depends on the game state; a video for an intro or ending made outside the game; and a conversation when the scene is mostly words.
- Use Wrap Mode None for scenes that play once, Hold to end on a shot that a script moves on from, and Loop for scenes in the background.
- Turn off the Player action map to hold the hero while the world goes on, or set the time scale to 0 with the director on Unscaled Game Time when everything must wait.`,
    pitfalls: `- A scene that plays again after every death or reload, because nothing saved that it had played.
- No way to skip, or a skip that leaves the game in a state the scene never reaches, such as a gate still shut.
- Gameplay input left on, so that the hero walks off or attacks during the scene.
- Setting the time scale to 0 with the director on Game Time, which freezes the cutscene too.
- Expecting \`Evaluate()\`, scrubbing or a skip to fire the signals it jumps past.
- Assuming the player stays where the timeline's animation left them; objects it animated can snap back when it stops.`,
    takeaways: [
      'Pick Timeline for scenes with several actors on one clock, an Animator state for one object, a script for scenes that depend on the game, a video for pre-rendered films and a conversation for talk.',
      'A Timeline asset holds tracks and clips and can be reused; a Playable Director in the scene plays it and binds each track to an object.',
      'Overlapping clips blend along 3p² − 2p³ by default, and signals call methods through a Signal Receiver as the playhead passes them during playback.',
      'Play once with a saved id, skip with Stop(), hold gameplay while it plays, and set the end state in the method that runs when it stops.'
    ],
    quiz: [
      { type: 'mcq', q: 'A chest lid opens when the player presses Interact, and nothing else moves. Which way of making this scene fits best?', options: ['An Animator state on the chest', 'A Timeline with four tracks', 'A pre-rendered video', 'A conversation in the dialogue box'], answer: 0, explain: 'One object with one animation needs only an Animator state, started by a parameter. Timeline pays off when several objects, cameras or sounds must stay in step.' },
      { type: 'mcq', q: 'Two scenes reuse one Timeline asset with different characters. Where are the links to each scene\'s characters stored?', options: ['In each scene\'s Playable Director, as bindings', 'In the Timeline asset', 'In the Animator Controller', 'In the Signal assets'], answer: 0, explain: 'The Timeline asset names no scene objects. Each Playable Director stores its own bindings, so the same asset can drive different actors.' },
      { type: 'fill', q: 'Two clips blend from 2 to 6 seconds. With the default curve w = 3p² − 2p³, what weight does the incoming clip have at 4 seconds?', answer: ['0.5', '.5', '0.50'], explain: 'p = (4 − 2) / (6 − 2) = 0.5, and 3 × 0.25 − 2 × 0.125 = 0.5. Halfway through, the curve gives both clips the same weight.' },
      { type: 'tf', q: 'A Signal Emitter fires when the timeline is moved past it with Evaluate(), for example while scrubbing.', answer: false, explain: 'Signals fire during playback only. A timeline evaluated by hand never fires them, and neither does a scene stopped before them. Retroactive fires a signal when playback starts after its time.' },
      { type: 'multi', q: 'A cutscene should play once, be skippable and leave the game ready to play. Which belong in the method that runs when the director stops? Select all that apply.', options: ['Saving that the scene has played', 'Placing the player where the scene ends', 'Turning the Player action map back on', 'Calling director.Play() again'], answer: [0, 1, 2], explain: 'All three must happen however the scene ends, watched or skipped. Playing it again would undo the point of saving that it played.' },
      { type: 'order', q: 'Put the steps of a skippable cutscene in order.', items: ['The player enters the trigger', 'Gameplay input is turned off and the director plays', 'The player presses Skip, and Stop() is called', 'The stopped event runs Finish', 'The player is placed, and control is handed back'], explain: 'The trigger starts the scene with input off; Stop() raises stopped as the end of the scene would; Finish sets the end state and turns input back on last.' }
    ],
    problems: [
      {
        id: 'active-clips',
        title: 'Clips at the Playhead',
        difficulty: 'medium',
        prompt: `Write \`active_clips(clips, t)\`. \`clips\` lists the clips of one Timeline track as \`(name, start, end)\` tuples, in seconds and sorted by start. A clip plays from its start up to, but not including, its end. Neighbouring clips may overlap, and where two do, they blend: with \`p\` how far through the overlap, from 0 where it starts to 1 where it ends, the incoming clip has the weight \`3p² − 2p³\` and the outgoing clip 1 minus that. Elsewhere a clip that plays has the weight 1.

Return a list of \`(name, weight)\` tuples for the clips that play at time \`t\`, in the order of \`clips\`. Do not round the weights.

Example: \`active_clips([("walk", 0, 5), ("wave", 4, 8)], 4.5)\` returns \`[("walk", 0.5), ("wave", 0.5)]\`.`,
        starter: `def active_clips(clips, t):
    playing = []
    for name, start, end in clips:
        if start <= t < end:
            playing.append((name, 1.0))         # full weight, even where two clips overlap
    return playing`,
        solution: `def smooth(p):
    return 3 * p ** 2 - 2 * p ** 3

def active_clips(clips, t):
    playing = []
    for i, (name, start, end) in enumerate(clips):
        if not start <= t < end:
            continue
        weight = 1.0
        if i > 0 and start <= t < clips[i - 1][2]:                  # still blending in from the clip before
            weight *= smooth((t - start) / (clips[i - 1][2] - start))
        if i + 1 < len(clips) and clips[i + 1][1] <= t:             # already blending out into the clip after
            following = clips[i + 1][1]
            weight *= 1 - smooth((t - following) / (end - following))
        playing.append((name, weight))
    return playing`,
        hints: ['A clip blends in while t is before the end of the clip before it, if that clip ends after this one starts.', 'It blends out once t has reached the start of the clip after it, if that clip starts before this one ends.', 'For a blend in, p = (t − start) / (previous end − start) and the weight is smooth(p); for a blend out, p = (t − next start) / (end − next start) and the weight is 1 − smooth(p).'],
        explain: `The starter finds the right clips but gives each the weight 1, so an overlap plays both at full strength. Each clip needs two checks, one against the clip before and one against the clip after, and the overlap itself sets how long the blend lasts: a two-second overlap blends over two seconds. Timeline computes the same weights, multiplying a clip's blend-in weight by its blend-out weight, and hands them to the track's mixer.`,
        tests: [
          { call: 'active_clips([("walk", 0, 5), ("wave", 4, 8)], 2)', expect: '[("walk", 1.0)]' },
          { call: 'active_clips([("walk", 0, 5), ("wave", 4, 8)], 4.25)', expect: '[("walk", 0.84375), ("wave", 0.15625)]' },
          { call: 'active_clips([("walk", 0, 5), ("wave", 4, 8)], 4.5)', expect: '[("walk", 0.5), ("wave", 0.5)]' },
          { name: 'the end is not part of a clip', call: 'active_clips([("walk", 0, 5), ("wave", 4, 8)], 5)', expect: '[("wave", 1.0)]', hidden: true },
          { name: 'a gap between clips', call: 'active_clips([("open", 0, 2), ("close", 3, 5)], 2.5)', expect: '[]', hidden: true },
          { name: 'a blend at the start of a middle clip', call: 'active_clips([("a", 0, 4), ("b", 3, 7), ("c", 6, 10)], 3.25)', expect: '[("a", 0.84375), ("b", 0.15625)]', hidden: true },
          { name: 'a blend at the end of a middle clip', call: 'active_clips([("a", 0, 4), ("b", 3, 7), ("c", 6, 10)], 6.75)', expect: '[("b", 0.15625), ("c", 0.84375)]', hidden: true },
          { name: 'between two blends', call: 'active_clips([("a", 0, 4), ("b", 3, 7), ("c", 6, 10)], 5)', expect: '[("b", 1.0)]', hidden: true },
          { name: 'a longer blend', call: 'active_clips([("idle", 0, 6), ("run", 2, 9)], 3)', expect: '[("idle", 0.84375), ("run", 0.15625)]', hidden: true }
        ]
      }
    ],
    refs: [
      { title: 'Timeline 1.8 manual (Unity)', url: 'https://docs.unity3d.com/Packages/com.unity.timeline@1.8/manual/index.html' },
      { title: 'Playable Director component (Timeline manual)', url: 'https://docs.unity3d.com/Packages/com.unity.timeline@1.8/manual/playable-director.html' },
      { title: 'Add tracks (Timeline manual)', url: 'https://docs.unity3d.com/Packages/com.unity.timeline@1.8/manual/trk-add.html' },
      { title: 'Blend clips (Timeline manual)', url: 'https://docs.unity3d.com/Packages/com.unity.timeline@1.8/manual/clip-blend.html', note: 'each blend curve is an ease-in-out by default, although the window draws a straight line' },
      { title: 'Use markers and signals for footsteps (Timeline manual)', url: 'https://docs.unity3d.com/Packages/com.unity.timeline@1.8/manual/wf-signals.html' },
      { title: 'PlayableDirector (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/Playables.PlayableDirector.html' },
      { title: 'PlayableDirector.stopped (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/Playables.PlayableDirector-stopped.html' },
      { title: 'VideoPlayer (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/Video.VideoPlayer.html' }
    ]
  }
  ]);
})(typeof globalThis !== 'undefined' ? globalThis : window);
