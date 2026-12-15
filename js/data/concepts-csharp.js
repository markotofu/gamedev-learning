/* C# for Unity: the language Unity scripts are written in. Lessons for Unity 6.4 (6000.4); see docs/COURSE_PLAN.md. */
(function (global) {
  const MLA = (global.MLA = global.MLA || {});

  MLA.content.add([
  // =====================================================================================
  {
    id: 'cs-variables',
    branch: 'csharp',
    title: 'Variables and Types',
    short: 'Variables and types',
    level: 1,
    minutes: 25,
    prereqs: ['what-is-engine'],
    tags: ['variable', 'type', 'int', 'float', 'double', 'bool', 'string', 'var', 'integer division', 'floating point', 'precision', 'c#'],
    summary: "Store the numbers, yes-or-no flags and text that a game keeps track of, such as health, speed and the player's name, in variables of the right type. You will also avoid the two common bugs that the wrong type causes.",
    why: `Every number in a game lives in a **variable**, a named value that the code can read and change: the player's health, the speed of a car, the score.

C# makes you say what kind of value each variable holds. That choice decides what the value can be, and how exactly it is stored. Two everyday bugs come straight from these choices: a health bar that stays empty, and an object that shakes far from the origin.`,
    objectives: [
      'Declare variables of the common C# types (int, float, double, bool, string) and pick the right type for a value',
      'Predict the result of integer division and of mixing ints and floats',
      'Explain why float positions lose precision far from the origin'
    ],
    sections: [
      { type: 'text', title: 'A variable is a named box with a type', md: `A **variable** is a named place in memory that holds a value. In Python you write \`lives = 3\` and Python works out what kind of value it is. C# wants the **type** first:

\`\`\`csharp
int lives = 3;              // a whole number
float speed = 5.5f;         // a decimal number (the f matters, see below)
bool isGrounded = true;     // true or false
string playerName = "Ada";  // text, in double quotes
\`\`\`

Every statement ends with a semicolon. Once declared, a variable keeps its type: \`lives = 2;\` is fine, but \`lives = "two";\` does not compile. The compiler, the tool that turns your code into a program, catches the mistake before the game runs.

| Type | Holds | Example | Range or precision |
| --- | --- | --- | --- |
| \`int\` | whole numbers | \`int coins = 250;\` | about −2.1 to +2.1 billion |
| \`float\` | decimal numbers | \`float speed = 5.5f;\` | about 7 significant digits |
| \`double\` | decimal numbers | \`double clock = 0.1;\` | about 15 to 16 significant digits |
| \`bool\` | true or false | \`bool alive = true;\` | two values |
| \`string\` | text | \`string name = "Ada";\` | any length |

Unity's positions, rotations, speeds and times are floats: a \`Vector3\` is three floats.` },
      { type: 'code', title: 'Integer division', md: `C# divides two \`int\`s as \`int\`s: it drops the fraction, rounding towards zero. Python's \`/\` always gives a decimal number, so this sample writes a small function that does what C# does, then compares.`, code: `def cs_div(a, b):
    """int / int the way C# does it: drop the fraction, rounding towards zero."""
    q = abs(a) // abs(b)
    return q if (a >= 0) == (b >= 0) else -q

health, max_health = 45, 60
print("int / int:       ", cs_div(health, max_health))          # C#: health / maxHealth
print("float / int:     ", health / max_health)                  # C#: (float)health / maxHealth
print("multiply first:  ", cs_div(health * 100, max_health), "percent")
print("C#      7 / 2 =", cs_div(7, 2), "   -7 / 2 =", cs_div(-7, 2))
print("Python  7 // 2 =", 7 // 2, "   -7 // 2 =", -7 // 2)`, after: `With two ints, 45 / 60 is 0, not 0.75: a health bar computed this way stays empty until the player is at full health. Making one side a float first, or multiplying before dividing, gives the expected answer. Note also that C# rounds −3.5 towards zero, to −3, while Python's // rounds down, to −4.`, predict: { type: 'mcq', q: 'In C#, health is the int 45 and maxHealth is the int 60. What is the value of health / maxHealth?', options: ['0', '0.75', '1', '0.7'], answer: 0, explain: 'Both operands are ints, so C# does integer division: 60 goes into 45 zero times, and the fraction is dropped. (float)health / maxHealth gives 0.75.', expect: ['int / int:        0', 'float / int:      0.75'] } },
      { type: 'check', question: { type: 'tf', q: 'In C#, 7 / 2 evaluates to 3.5.', answer: false, explain: 'Both numbers are ints, so the result is the int 3. Write 7f / 2 or 7.0 / 2 to get 3.5.' } },
      { type: 'text', title: 'float, double and the f suffix', md: `A number with a decimal point, such as \`5.5\`, is a \`double\` in C#. A \`float\` variable cannot take a \`double\` without a cast (an explicit conversion), because a double holds more digits than a float can keep:

\`\`\`csharp
float speed = 5.5;    // error CS0664: a double literal needs the suffix f
float speed = 5.5f;   // fine
\`\`\`

Unity's own types use \`float\`, because it takes half the memory of a double, and graphics cards and physics engines work in floats. Use \`float\` for anything Unity measures. Reach for \`double\` only for values that need many digits, such as a clock that runs for days.

:::warn
Mixing types is where surprises hide. An int with an int gives an int; an int with a float gives a float. Convert before dividing, not after: \`(float)health / maxHealth\` gives 0.75, but \`(float)(health / maxHealth)\` gives 0, because the division has already happened.
:::` },
      { type: 'text', title: 'How exact is a float?', md: `A float keeps about 7 significant digits. Near 1 that is plenty: the next number a float can hold after 1 is 1.00000012. But those digits cover the whole size of the number, so the gaps between neighbouring floats grow with the number itself:

$$ gap ≤ x × 1.2 × 10⁻⁷ $$
:::where
gap — the distance from a number to the next larger number that a float can store
x — the size of the number: its distance from 0
1.2 × 10⁻⁷ — about 2⁻²³: a float keeps 24 binary digits, the first of which stands for the number's largest power of 2
:::

At 100 000 units from the origin, the point (0, 0, 0) at the centre of the world, the gap is 0.0078 units. If one unit is one metre, positions there snap to a grid about 8 mm apart, and slow movement or small vibrations stop being smooth.

This is why huge open worlds move everything back towards the origin from time to time, a technique called a **floating origin**.` },
      { type: 'chart', title: 'Gap between neighbouring numbers', md: `The gap after a number, for numbers from 1 to a million, in a float and in a double.`, chart: { kind: 'line', x: [1, 10, 100, 1000, 10000, 100000, 1000000], series: [{ name: 'float (32 bits)', y: [1.1920928955078125e-07, 9.5367431640625e-07, 7.62939453125e-06, 6.103515625e-05, 0.0009765625, 0.0078125, 0.0625] }, { name: 'double (64 bits)', y: [2.220446049250313e-16, 1.7763568394002505e-15, 1.4210854715202004e-14, 1.1368683772161603e-13, 1.8189894035458565e-12, 1.4551915228366852e-11, 1.1641532182693481e-10], dash: true }], xLabel: 'Size of the number (distance from 0)', yLabel: 'Gap to the next storable number', xLog: true, yLog: true, hlines: [{ y: 0.001, label: '1 mm' }] }, after: `Both axes are logarithmic: each step to the right is ten times further from the origin. The dashed line marks 1 mm, if one unit is one metre.

The float gap is about 1 mm at 10 000 units from the origin and 6 cm at a million. A double stays far below a millimetre at any distance a game uses. Numbers from tools/charts/float_precision.py.` },
      { type: 'code', title: 'A position far from the origin', md: `Python's decimal numbers are doubles. This sample rounds every result to the nearest float, the way Unity stores positions. It moves a character by 0.001 units per frame for 1000 frames, from three starting points.`, code: `import struct

def f32(x):
    """Round x to the nearest float: the 32-bit number type Unity uses for positions."""
    return struct.unpack("f", struct.pack("f", x))[0]

for start in [0.0, 1000.0, 100000.0]:
    x = f32(start)
    for frame in range(1000):              # 1000 frames of 0.001 units: 1 unit in all
        x = f32(x + 0.001)
    print(f"start {start:>8.0f}: moved {x - start:.4f} units")`, after: `Near the origin, the character moves the full unit. At 1000 units, every step is rounded to a multiple of the gap there (0.00006), and about 2% of the movement is lost.

At 100 000 units the gap is 0.0078. A step of 0.001 is less than half a gap, so every sum rounds back to where it started, and the character never moves.`, predict: { type: 'mcq', q: 'A character stands at x = 100 000 and moves 0.001 units per frame, and every new position is stored as a float. How far has it moved after 1000 frames?', options: ['0 units', '1 unit', 'About 0.98 units', '1000 units'], answer: 0, explain: 'Near 100 000, neighbouring floats are 0.0078 apart. Adding 0.001 lands less than halfway to the next float, so the sum rounds back to 100 000 in every frame.', expect: ['start   100000: moved 0.0000 units'] } },
      { type: 'code', title: 'Types in a Unity script', lang: 'csharp', run: false, md: `Fields of each type in a script; a field is a variable that belongs to the script. The \`[SerializeField]\` fields appear in the Inspector, where you can change them without touching the code, as [the Inspector lesson](#/concept/inspector-serialization) explains. \`Debug.Log\` prints to the Console window.`, code: `using UnityEngine;

public class PlayerStats : MonoBehaviour
{
    [SerializeField] int health = 45;            // whole numbers: lives, ammo, score
    [SerializeField] int maxHealth = 60;
    [SerializeField] float speed = 5.5f;         // the f makes 5.5 a float, not a double
    [SerializeField] bool canDoubleJump = false;
    [SerializeField] string playerName = "Ada";

    void Start()
    {
        float wrong = health / maxHealth;            // integer division first: 0
        float right = (float)health / maxHealth;     // 0.75
        Debug.Log($"{playerName}: {wrong} against {right}, speed {speed}, double jump {canDoubleJump}");
    }
}` },
      { type: 'image', title: 'The fields in the Inspector', src: 'assets/images/unity/cs-variables-fields.png', alt: 'The Inspector of a Player object with the Player Stats script: Health 45 and Max Health 60, Speed 5.5, an unticked Can Double Jump check box and Player Name Ada', after: `Each type gets its own control: number boxes for int and float, a check box for bool and a text box for string. A float box holds a value such as 5.5; an int box holds whole numbers only. Unity splits each field name into words, so maxHealth shows as *Max Health*.` },
      { type: 'text', title: 'Choosing a type', md: `:::tip Rules of thumb
- \`int\` for things you count: lives, ammo, score, the number of a level.
- \`float\` for things Unity measures: positions, speeds, angles, times, and anything you multiply by \`Time.deltaTime\`.
- \`bool\` for yes-or-no states: grounded, paused, door open.
- \`string\` for text shown to players and for names; never for numbers you calculate with.
- \`double\` for the rare value that needs more than 7 digits.
:::

C# can also work out the type for you: \`var lives = 3;\` declares an \`int\`, exactly as if you had written \`int\`. The type is still fixed; \`var\` only saves typing.` },
      { type: 'check', question: { type: 'mcq', q: 'Which of these lines compiles?', options: ['float speed = 2.5f;', 'float speed = 2.5;', 'int lives = 2.5f;', 'bool alive = 1;'], answer: 0, explain: '2.5 is a double, which a float cannot take without the f. A float does not fit into an int, and C# does not treat 1 as true.' } }
    ],
    when: `- Give every value a script keeps the type that fits it: int for counts, float for measurements, bool for states, string for text.
- Use double for long-running clocks or large distances that you calculate outside Unity's own types.
- Plan for float precision when a level stretches over thousands of units: keep the play area near the origin, or move the world back towards it.`,
    pitfalls: `- Dividing two ints and expecting a fraction: 45 / 60 is 0. Convert one side to float first.
- Forgetting the f on float literals: 0.1 is a double and does not fit a float variable.
- Comparing floats with ==: after a few calculations, values that should be equal can differ in the last digit. Compare with a small tolerance, as Mathf.Approximately does.`,
    takeaways: [
      'C# variables have a fixed type: int, float, double, bool, string, and Unity types such as Vector3.',
      'int / int drops the fraction: convert to float before dividing.',
      'A float keeps about 7 significant digits, so positions get coarser the further they are from the origin.'
    ],
    quiz: [
      { type: 'mcq', q: 'In C#, what is the value of 9 / 4 when both numbers are ints?', options: ['2', '2.25', '3', '2.5'], answer: 0, explain: 'Integer division drops the fraction: 4 goes into 9 twice, with 1 left over. 9f / 4 is 2.25.' },
      { type: 'mcq', q: "Which type should hold a character's walking speed of 3.5 units per second in a Unity script?", options: ['float', 'int', 'bool', 'string'], answer: 0, explain: 'A speed is a decimal number that Unity multiplies with its own floats, such as Time.deltaTime. An int would lose the .5.' },
      { type: 'tf', q: 'The line float speed = 1.5; compiles in C#.', answer: false, explain: '1.5 is a double literal, and a float cannot take a double without a cast. Write 1.5f.' },
      { type: 'match', q: 'Match each value to the C# type that should hold it.', pairs: [['The number of coins collected', 'int'], ['A position along the x axis', 'float'], ['Whether the game is paused', 'bool'], ["The player's chosen name", 'string']], explain: 'Counts are ints, measurements are floats, yes-or-no states are bools, and text is a string.' },
      { type: 'fill', q: 'In C#, what is the value of (float)45 / 60?', answer: ['0.75', '.75'], explain: 'The cast turns 45 into a float before the division, so the division keeps its fraction: 0.75.' },
      { type: 'multi', q: 'With int health = 45 and int maxHealth = 60, which of these give 0.75 in C#? Select all that apply.', options: ['(float)health / maxHealth', 'health / (float)maxHealth', '(float)(health / maxHealth)', 'health / maxHealth'], answer: [0, 1], explain: 'Converting either side before the division makes it a float division. Converting after the division only turns 0 into 0f.' }
    ],
    problems: [
      {
        id: 'health-bar-pixels',
        title: 'A Health Bar in Whole Pixels',
        difficulty: 'easy',
        prompt: `A health bar is \`width\` pixels wide. A Unity script often computes its filled part with ints, like this C#:

\`\`\`csharp
int filled = health * width / maxHealth;
\`\`\`

Write \`bar_pixels(health, max_health, width)\` that returns the same whole number of pixels, with two extra rules: health below 0 counts as 0, and health above \`max_health\` counts as \`max_health\`. All inputs are ints, and \`max_health\` is at least 1.

Example: \`bar_pixels(45, 60, 200)\` returns \`150\`, and \`bar_pixels(1, 3, 100)\` returns \`33\`: C# drops the fraction of 33.33.`,
        starter: `def bar_pixels(health, max_health, width):
    return health // max_health * width      # divides first: almost always 0`,
        solution: `def bar_pixels(health, max_health, width):
    health = max(0, min(health, max_health))
    return health * width // max_health`,
        hints: ['Multiply before you divide, so that the fraction is dropped only once, at the very end.', 'Clamp the health into the range 0 to max_health first: max(0, min(health, max_health)).'],
        explain: `Integer division throws away the fraction of its result, so the order of the operations matters: dividing first turns 45 / 60 into 0 before the multiplication can use it, while multiplying first keeps every digit until the last step. For numbers that are not negative, Python's // drops the fraction exactly as C# does. In C# you would clamp with Mathf.Clamp(health, 0, maxHealth).`,
        tests: [
          { call: 'bar_pixels(45, 60, 200)', expect: '150' },
          { call: 'bar_pixels(1, 3, 100)', expect: '33' },
          { name: 'full health', call: 'bar_pixels(60, 60, 200)', expect: '200', hidden: true },
          { name: 'no health', call: 'bar_pixels(0, 60, 200)', expect: '0', hidden: true },
          { name: 'below zero', call: 'bar_pixels(-15, 60, 200)', expect: '0', hidden: true },
          { name: 'more than the maximum', call: 'bar_pixels(75, 60, 200)', expect: '200', hidden: true },
          { name: 'the fraction is dropped', call: 'bar_pixels(59, 60, 7)', expect: '6', hidden: true }
        ]
      }
    ],
    refs: [
      { title: 'Built-in types (C# reference, Microsoft Learn)', url: 'https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/builtin-types/built-in-types' },
      { title: 'Floating-point numeric types (C# reference)', url: 'https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/builtin-types/floating-point-numeric-types', note: 'float and double: sizes, precision and the f suffix' },
      { title: 'Arithmetic operators (C# reference)', url: 'https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/operators/arithmetic-operators', note: 'Integer division and the remainder operator' },
      { title: 'Mathf.Approximately (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/Mathf.Approximately.html' }
    ]
  },
  // =====================================================================================
  {
    id: 'cs-control-flow',
    branch: 'csharp',
    title: 'Conditions, Loops and Enums',
    short: 'Control flow',
    level: 1,
    minutes: 35,
    prereqs: ['cs-variables'],
    tags: ['if', 'else', 'switch', 'enum', 'for', 'foreach', 'while', 'break', 'continue', 'loop', 'condition', 'logical operators', 'c#'],
    summary: 'Make your code decide and repeat, and give the states of a character names such as Idle, Patrol and Chase. These few statements make up most of everyday gameplay code.',
    why: `A game is full of decisions and repetitions:

- if the player is out of health, end the round;
- for every point in the wave, spawn an enemy;
- while the button is held, keep charging.

C# writes these with a handful of statements, and an **enum**, a list of named values, gives names to the states a character can be in. Reading and writing them fluently is most of what everyday gameplay code is.`,
    objectives: [
      'Write if, else if and else chains with comparison and logical operators',
      'Declare an enum and use a switch on it to choose behaviour by state',
      'Choose between for, foreach and while, use break and continue, and predict how many times a loop runs'
    ],
    sections: [
      { type: 'text', title: 'Making decisions: if and else', md: `An \`if\` statement runs a block of code only when its condition is true. C# puts the condition in parentheses and the block in braces:

\`\`\`csharp
if (health <= 0)
{
    Die();
}
else if (health < 25)
{
    PlayWarningSound();
}
else
{
    HideWarning();
}
\`\`\`

C# tests the conditions from the top. It runs only the first block whose condition is true, then skips the rest. Conditions compare values with \`==\`, \`!=\`, \`<\`, \`<=\`, \`>\` and \`>=\`, and combine them with three logical operators:

- \`&&\` (and): \`isGrounded && jumpPressed\` is true only when both are true;
- \`||\` (or): \`hasKey || doorIsOpen\` is true when at least one is true;
- \`!\` (not): \`!isPaused\` is true when \`isPaused\` is false.

Coming from Python: \`elif\` becomes \`else if\`, indentation becomes braces, and \`True\` and \`False\` are written \`true\` and \`false\`.` },
      { type: 'code', title: 'The first true condition wins', md: `The same chain in Python, with the boundaries tested on purpose.`, code: `def label(health):
    if health <= 0:
        return "dead"
    elif health < 25:
        return "critical"
    elif health < 50:
        return "hurt"
    else:
        return "fine"

for h in [100, 49, 25, 24, 0, -5]:
    print(f"health {h:>4}: {label(h)}")`, after: `At exactly 25 the test \`health < 25\` is false, so the chain moves on to \`health < 50\`, which is true: 25 counts as hurt, not critical. Boundaries like this are where most condition bugs live, so test the values on both sides of each one.`, predict: { type: 'mcq', q: 'Which label does a health of exactly 25 get?', options: ['hurt', 'critical', 'fine', 'dead'], answer: 0, explain: '25 < 25 is false, so "critical" is skipped; 25 < 50 is true, so the answer is "hurt".', expect: ['health   25: hurt'] } },
      { type: 'text', title: 'Enums and switch', md: `An **enum** gives names to a fixed set of values. Instead of remembering that 2 means chasing, you write:

\`\`\`csharp
public enum EnemyState { Idle, Patrol, Chase }
\`\`\`

A variable of type \`EnemyState\` can only hold one of those three values. A \`[SerializeField]\` field of an enum type shows up in the Inspector as a drop-down list.

A **switch** then picks the code for the current value:

- each \`case\` ends with \`break\`;
- an optional \`default\` case catches any value without its own case.

:::tip
Use an enum whenever something is in exactly one of a few states:

- a door: open, closed, locked;
- a game: menu, playing, paused, over;
- an enemy: idle, patrolling, chasing.

The compiler then catches a misspelt state, which a string such as "chsing" would hide.
:::` },
      { type: 'code', title: 'An enemy that switches on its state', lang: 'csharp', run: false, md: `Each state does its own work and decides when to change state. [Enemy AI with state machines](#/concept/enemy-state-machines) gets a whole lesson later; this is the C# underneath it.`, code: `using UnityEngine;

public enum EnemyState { Idle, Patrol, Chase }

public class Enemy : MonoBehaviour
{
    [SerializeField] EnemyState state = EnemyState.Patrol;   // a drop-down list in the Inspector
    [SerializeField] Transform player;
    [SerializeField] float sightRange = 8f;
    [SerializeField] float speed = 3f;

    void Update()
    {
        float distance = Vector3.Distance(transform.position, player.position);

        switch (state)
        {
            case EnemyState.Idle:
                if (distance < sightRange)
                    state = EnemyState.Chase;
                break;

            case EnemyState.Patrol:
                transform.Translate(Vector3.forward * speed * Time.deltaTime);
                if (distance < sightRange)
                    state = EnemyState.Chase;
                break;

            case EnemyState.Chase:
                transform.position = Vector3.MoveTowards(transform.position, player.position, speed * Time.deltaTime);
                if (distance > sightRange * 1.5f)
                    state = EnemyState.Idle;
                break;
        }
    }
}` },
      { type: 'image', title: 'An enum as a drop-down list', src: 'assets/images/unity/cs-control-flow-enum.png', alt: 'The Inspector of an Enemy object with the State drop-down list open, offering Idle, Patrol (ticked) and Chase, over the Player, Sight Range and Speed fields', after: `A serialized enum field becomes a drop-down list of its names, in the order the enum declares them, and the tick marks the current value. Picking another name changes the field, so you can start an enemy in any state without editing the code.` },
      { type: 'check', question: { type: 'tf', q: 'A switch on an enum can have a default case for values that no other case handles.', answer: true, explain: 'default runs when no case matches. With an enum it is a safety net for a value you added later and forgot to handle.' } },
      { type: 'text', title: 'Loops: for, foreach and while', md: `Three loops cover almost everything:

- **for** counts: \`for (int i = 0; i < 5; i++) { ... }\` runs its body for i = 0, 1, 2, 3 and 4. The three parts are the start (runs once), the condition (tested before every pass) and the step (runs after every pass).
- **foreach** visits every item of a collection: \`foreach (Enemy e in enemies) { ... }\`. Use it whenever you do not need the index.
- **while** repeats as long as its condition holds: \`while (damage >= 1) { ... }\`. Use it when you cannot know in advance how many passes it takes.

Two statements change a loop from inside:

- \`continue\` skips the rest of this pass and goes on with the next one;
- \`break\` leaves the loop at once.

:::danger
A loop that never ends freezes the whole editor, because Unity waits for your \`Update\` to return before it draws the next frame. Check that every \`while\` loop changes something its condition depends on, and save your scene before you press Play on new loop code.
:::` },
      { type: 'demo', title: 'Step through a loop with continue and break', md: `A wave of enemies spawns at the free points of a row of eight. A wall blocks some points (continue skips them), and the loop stops early once the wave is full (break). Change the wave size and the walls, then step through.`, demo: 'walk-wave-spawn' },
      { type: 'code', title: 'How many passes?', md: `A while loop whose number of passes is worth predicting.`, code: `# A shockwave loses half its damage at every ring it reaches, and stops once it is below 1 point.
damage = 100.0
rings = 0
while damage >= 1:
    print(f"ring {rings}: {damage:.2f} damage")
    damage /= 2
    rings += 1
print("rings reached:", rings)`, after: `Halving 100 seven times gives 0.78, the first value below 1, so the loop body runs seven times: rings 0 to 6.

The number of passes was never written in the code: it follows from the condition. That is exactly when a while loop fits better than a for loop.`, predict: { type: 'mcq', q: 'The damage starts at 100 and halves on every pass, and the loop runs while it is at least 1. How many rings does the shockwave reach?', options: ['7', '6', '50', '100'], answer: 0, explain: '100, 50, 25, 12.5, 6.25, 3.125 and 1.5625 are all at least 1: seven passes. The next value, 0.78, ends the loop.', expect: ['rings reached: 7'] } },
      { type: 'check', question: { type: 'mcq', q: 'Which loop fits "do this for every enemy in the list" best?', options: ['foreach', 'while', 'do while', 'switch'], answer: 0, explain: 'foreach visits every item of a collection without an index to manage. switch is not a loop at all.' } }
    ],
    when: `- Use if and else for decisions with two or three outcomes, and a switch on an enum when one variable selects among several behaviours.
- Use for when you count, foreach when you visit every item, and while when the number of passes depends on what happens inside.
- Use continue to skip items that do not qualify, and break to stop as soon as the job is done.`,
    pitfalls: `- Writing = (assignment) where you meant == (comparison). C# rejects it for numbers, but for a bool, if (isOpen = true) compiles and changes the value.
- Getting a boundary wrong: < 25 and <= 25 differ exactly at 25.
- Forgetting the break at the end of a switch case: C# does not compile a case that falls through into the next one.
- A while loop whose condition never becomes false: the editor freezes.`,
    takeaways: [
      'if, else if and else run the first block whose condition is true; && means and, || means or, and the not operator flips a condition.',
      'An enum names a fixed set of states, and a switch picks the code for the current one.',
      'for counts, foreach visits every item, while repeats until a condition fails; continue skips a pass and break ends the loop.'
    ],
    quiz: [
      { type: 'mcq', q: 'With health = 25, which branch runs in: if (health <= 0) A; else if (health < 25) B; else if (health < 50) C; else D?', options: ['C', 'B', 'A', 'D'], answer: 0, explain: 'health <= 0 and health < 25 are both false at 25; health < 50 is true, so C runs and D is skipped.' },
      { type: 'mcq', q: 'Which C# operator means "and" in a condition?', options: ['&&', '||', '==', '='], answer: 0, explain: '&& is and, || is or, == compares two values, and = puts a value into a variable.' },
      { type: 'fill', q: 'How many times does the body of for (int i = 0; i < 10; i += 3) run?', answer: ['4', 'four'], explain: 'i takes the values 0, 3, 6 and 9; the next value, 12, fails i < 10.' },
      { type: 'order', q: 'Put the parts of for (int i = 0; i < 3; i++) in the order C# first runs them.', items: ['int i = 0', 'Test i < 3', 'Run the body', 'i++', 'Test i < 3 again'], explain: 'The start runs once, then the loop tests the condition, runs the body, steps, and tests again.' },
      { type: 'tf', q: 'continue leaves the loop at once.', answer: false, explain: 'continue only skips the rest of the current pass; the loop goes on with the next one. break leaves the loop.' },
      { type: 'multi', q: 'Which of these end a loop before its condition fails? Select all that apply.', options: ['break', 'return, inside a method', 'continue', 'an else branch'], answer: [0, 1], explain: 'break leaves the loop, and return leaves the whole method, loop included. continue only skips to the next pass.' }
    ],
    problems: [
      {
        id: 'spawn-wave',
        title: 'Spawn a Wave',
        difficulty: 'easy',
        prompt: `A row has \`slots\` spawn points, numbered from 0. Some are blocked by walls (\`blocked\`, a list of point numbers). Write \`spawn_wave(slots, blocked, max_enemies)\` that walks the points in order, skips blocked ones, and stops once \`max_enemies\` enemies are placed.

Return a list of \`(point, kind)\` tuples in spawn order. Every third enemy spawned (the 3rd, the 6th, and so on) is an \`"archer"\`; the others are \`"grunt"\`s.

Example: \`spawn_wave(8, [1, 4], 4)\` returns \`[(0, "grunt"), (2, "grunt"), (3, "archer"), (5, "grunt")]\`.`,
        starter: `def spawn_wave(slots, blocked, max_enemies):
    wave = []
    for point in range(slots):
        if point in blocked:
            break                      # stops at the first wall instead of skipping it
        wave.append((point, "grunt"))
    return wave`,
        solution: `def spawn_wave(slots, blocked, max_enemies):
    wave = []
    for point in range(slots):
        if point in blocked:
            continue
        if len(wave) == max_enemies:
            break
        kind = "archer" if (len(wave) + 1) % 3 == 0 else "grunt"
        wave.append((point, kind))
    return wave`,
        hints: ['continue skips a blocked point; break stops the loop once the wave is full.', 'The enemy about to spawn is number len(wave) + 1; it is an archer when that number divides by 3: (len(wave) + 1) % 3 == 0.'],
        explain: `continue and break keep the loop flat: one test per rule, in the order the rules apply. The archer rule uses the remainder operator, the usual way to do something every n-th time, such as every third enemy or every tenth frame.`,
        tests: [
          { call: 'spawn_wave(8, [1, 4], 4)', expect: '[(0, "grunt"), (2, "grunt"), (3, "archer"), (5, "grunt")]' },
          { call: 'spawn_wave(5, [], 3)', expect: '[(0, "grunt"), (1, "grunt"), (2, "archer")]' },
          { name: 'more enemies than free points', call: 'spawn_wave(8, [1, 4], 10)', expect: '[(0, "grunt"), (2, "grunt"), (3, "archer"), (5, "grunt"), (6, "grunt"), (7, "archer")]', hidden: true },
          { name: 'every point blocked', call: 'spawn_wave(3, [0, 1, 2], 5)', expect: '[]', hidden: true },
          { name: 'no enemies wanted', call: 'spawn_wave(8, [], 0)', expect: '[]', hidden: true },
          { name: 'a long row', call: 'spawn_wave(12, [3, 7], 7)', hidden: true }
        ]
      }
    ],
    refs: [
      { title: 'Selection statements: if and switch (C# reference)', url: 'https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/statements/selection-statements' },
      { title: 'Iteration statements: for, foreach, do and while (C# reference)', url: 'https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/statements/iteration-statements' },
      { title: 'Jump statements: break, continue and return (C# reference)', url: 'https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/statements/jump-statements' },
      { title: 'Enumeration types (C# reference)', url: 'https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/builtin-types/enum' }
    ]
  },
  // =====================================================================================
  {
    id: 'cs-methods',
    branch: 'csharp',
    title: 'Methods and Parameters',
    short: 'Methods',
    level: 1,
    minutes: 30,
    prereqs: ['cs-control-flow'],
    tags: ['method', 'function', 'parameter', 'argument', 'return', 'void', 'overload', 'optional parameter', 'named argument', 'ref', 'out', 'TryParse', 'TryGetComponent', 'c#'],
    summary: 'Give each job in your code a name, such as TakeDamage or SpawnWave, and reuse it wherever it is needed. You will pass values in, get results back, and avoid the bugs in which a change seems to vanish.',
    why: `Every behaviour in a Unity script lives in a **method**, a named piece of code: Update is one, and so is every TakeDamage, Jump or SpawnWave you write. Methods let you name a job, reuse it and test it on its own.

Knowing exactly what happens to the values you pass in, and how a method hands its results back, prevents a whole family of bugs in which a change seems to vanish.`,
    objectives: [
      'Declare methods with parameters and a return type, and call them with arguments',
      'Predict what a method can and cannot change in the variables passed to it',
      'Use default values, named arguments and overloads, and call methods with out parameters such as int.TryParse'
    ],
    sections: [
      { type: 'text', title: 'A method is a named piece of work', md: `A **method** is a block of code with a name. It declares what it needs, its **parameters**, and what it gives back, its **return type**:

\`\`\`csharp
int Heal(int health, int amount)      // return type, name, parameters
{
    return Mathf.Min(health + amount, 100);
}
\`\`\`

You **call** it with **arguments**, the actual values for this call: \`hp = Heal(hp, 25);\`.

A method that gives nothing back has the return type \`void\`, like \`Start\` and \`Update\`, and \`return;\` leaves it early. Methods live inside [classes](#/concept/cs-classes), the blocks that group code and data, which is why every Unity script is a class.

| Part | In \`int Heal(int health, int amount)\` |
| --- | --- |
| Return type | \`int\`: the method gives back a whole number |
| Name | \`Heal\`: a verb, written in PascalCase |
| Parameters | \`health\` and \`amount\`: variables that start with the values of the arguments |` },
      { type: 'demo', title: 'A method call, step by step', md: `What happens when Update calls Heal with hp = 40.`, demo: 'dg-method-call' },
      { type: 'code', title: 'Parameters are copies', md: `C# copies the value of each argument into its parameter. Python does the same with numbers, so this sample shows the C# rule as it is.`, code: `def heal(health, amount):
    health += amount            # changes the parameter, a copy of the caller's value
    return health

hp = 40
heal(hp, 25)                    # the result is thrown away
print("after heal(hp, 25):      hp =", hp)
hp = heal(hp, 25)               # the result is stored
print("after hp = heal(hp, 25): hp =", hp)`, after: `Inside heal, health is a copy of hp: adding to it changes only the copy, which disappears when the method returns. The first call computes 65 and throws it away, so hp stays 40. Only assigning the result, hp = heal(hp, 25), changes hp.`, predict: { type: 'mcq', q: 'hp is 40. A method heal(health, amount) adds amount to its parameter health and returns it. After the call heal(hp, 25), without using the result, what is hp?', options: ['40', '65', '25', '0'], answer: 0, explain: "The method changed its own copy, health. The caller's variable hp was never touched, and the returned 65 was thrown away.", expect: ['after heal(hp, 25):      hp = 40'] } },
      { type: 'check', question: { type: 'tf', q: 'A method declared void can give a value back with return.', answer: false, explain: 'void means the method returns nothing. return; with no value leaves it early, and return 5; does not compile in a void method.' } },
      { type: 'text', title: 'Default values, named arguments and overloads', md: `A parameter with a **default value** is optional. A caller may also **name** an argument, which helps when several parameters share a type:

\`\`\`csharp
void Spawn(Vector3 position, int count = 1, bool boss = false) { ... }

Spawn(gate);                  // count 1, no boss
Spawn(gate, 5);               // count 5
Spawn(gate, boss: true);      // count 1 and a boss: naming boss lets the call skip count
\`\`\`

Optional parameters come after the required ones.

Several methods can also share one name when their parameter lists differ. These are **overloads**, and C# picks the one whose parameters fit the arguments. Unity uses overloads everywhere: \`Instantiate(prefab)\`, \`Instantiate(prefab, position, rotation)\` and \`Instantiate(prefab, parent)\` are overloads of one method. Two methods that differ only in their return type are not overloads, and do not compile.` },
      { type: 'text', title: 'ref and out: handing a variable to a method', md: `Sometimes a method should change the caller's variable, or hand back two results. Two keywords pass the **variable itself** instead of a copy of its value:

- \`ref\`: the method can read and change the caller's variable, which must hold a value before the call.
- \`out\`: the method must put a value into the variable before it returns; the variable needs no value before the call.

Both are written at the call as well, so a reader can see that the variable may change. The most common pattern is the **Try method**: it returns a bool that says whether it worked, and gives its result through an out parameter.

\`\`\`csharp
if (int.TryParse(inputText, out int amount))
    gold += amount;                           // only when the text really was a whole number

if (TryGetComponent(out Rigidbody body))      // Unity: does this GameObject have a Rigidbody?
    body.AddForce(Vector3.up * 5f, ForceMode.Impulse);
\`\`\`` },
      { type: 'code', title: 'Two results from one method', md: `Python has no out parameters: a function returns a tuple, a fixed group of values, instead. This version of int.TryParse follows the C# rules for whole numbers: spaces around the number and a leading sign are allowed, and anything else fails.`, code: `def try_parse_int(text):
    """Like C#'s int.TryParse(text, out int value): says whether it worked, and gives the value."""
    text = text.strip()
    digits = text[1:] if text[:1] in "+-" else text
    if digits.isdigit():
        return True, int(text)
    return False, 0             # an out parameter must always be given a value

for typed in ["42", " 7 ", "-15", "4.2", "ten", ""]:
    ok, value = try_parse_int(typed)
    print(f"{typed!r:>7} -> ok = {ok!s:<5}  value = {value}")`, after: `Every call gives back two things, which is what the bool return value and the out parameter do in C#. A failed parse still sets the value, to 0, because an out parameter must always be assigned. In C#, int.TryParse("4.2", out int n) fails in the same way: 4.2 is not a whole number.` },
      { type: 'code', title: 'Methods in a Unity script', lang: 'csharp', run: false, md: `TakeDamage returns a bool and has an optional parameter. Heal uses the short => form, which fits a method with a single statement. TryUsePotion changes the caller's potion count through ref, and reports how much it healed through out. Another script calls it as \`if (health.TryUsePotion(ref potions, out int healed)) Debug.Log("Healed " + healed);\`.`, code: `using UnityEngine;

public class Health : MonoBehaviour
{
    [SerializeField] int maxHealth = 100;
    int current;

    void Awake()
    {
        current = maxHealth;
    }

    // Returns true when this hit killed the object.
    public bool TakeDamage(int amount, bool ignoreArmor = false)
    {
        int armor = ignoreArmor ? 0 : 5;
        current -= Mathf.Max(1, amount - armor);    // every hit does at least 1 damage
        return current <= 0;
    }

    public void Heal(int amount) => current = Mathf.Min(current + amount, maxHealth);

    // A Try method: says whether a potion was used, and how much it healed.
    public bool TryUsePotion(ref int potions, out int healed)
    {
        healed = 0;
        if (potions <= 0 || current == maxHealth)
            return false;
        potions--;
        int before = current;
        Heal(25);
        healed = current - before;
        return true;
    }
}` },
      { type: 'check', question: { type: 'mcq', q: 'Which call compiles for the method void Spawn(Vector3 position, int count = 1, bool boss = false)?', options: ['Spawn(gate, boss: true)', 'Spawn(boss: true)', 'Spawn(gate, true)', 'Spawn()'], answer: 0, explain: 'position has no default, so every call needs it. A bool cannot fill the int count, so true must be named: boss: true.' } },
      { type: 'text', title: 'Small methods with clear names', md: `:::tip
- Give each method one job and name it with a verb: TakeDamage, SpawnWave, CanSee.
- Keep methods short enough to read at a glance; when one grows, move a part of it into a new method with a good name.
- Prefer returning a value to changing the caller's variables, and use ref and out when a method really has two results, as the Try methods do.
:::` }
    ],
    when: `- Write a method for every job you can name: taking damage, spawning a wave, checking line of sight.
- Return a value when a method computes something; use void when it only does something.
- Use default values for settings that usually stay the same, overloads when the inputs really differ, and a Try method with out when an operation can fail.`,
    pitfalls: `- Changing a parameter and expecting the caller's variable to change: parameters are copies unless they are passed with ref or out.
- Calling a method that returns a value and ignoring the result, as in Heal(hp, 25); without hp = in front.
- Expecting two methods that differ only in their return type to be overloads: C# tells overloads apart by their parameters.
- Using the value of an out variable after its Try method returned false.`,
    takeaways: [
      'A method has a return type (void for none), a name and parameters; a call passes arguments.',
      'Arguments are copied into parameters, so a method changes the caller\'s variables only when they are passed with ref or out.',
      'Default values and named arguments make parameters optional; overloads share a name and differ in their parameters.',
      'Try methods return a bool and give their result through an out parameter.'
    ],
    quiz: [
      { type: 'mcq', q: 'What is the return type of a method that gives nothing back?', options: ['void', 'null', 'int', 'return'], answer: 0, explain: 'void marks a method without a result, such as Start and Update. null is a value, not a type.' },
      { type: 'mcq', q: 'x is 10. A method Double(int n) sets n = n * 2 and returns nothing. What is x after the call Double(x)?', options: ['10', '20', '0', '5'], answer: 0, explain: 'n is a copy of x. Doubling the copy leaves x at 10; to change x, return the new value and assign it, or pass x with ref.' },
      { type: 'tf', q: 'A method must assign a value to each of its out parameters before it returns.', answer: true, explain: 'That is the rule of out: the caller can rely on the variable holding a value after the call, which is why int.TryParse sets 0 when it fails.' },
      { type: 'mcq', q: 'Which pair of methods are valid overloads of each other?', options: ['void Spawn(Vector3 p) and void Spawn(Vector3 p, int count)', 'void Spawn(Vector3 p) and int Spawn(Vector3 p)', 'void Spawn(Vector3 a) and void Spawn(Vector3 b)', 'void Spawn(int n) and void spawn(int n)'], answer: 0, explain: 'Overloads differ in their parameter lists. A different return type or different parameter names do not count, and spawn with a small s is simply another method name.' },
      { type: 'fill', q: 'After int.TryParse("abc", out int n) returns false, what value does n hold?', answer: ['0', 'zero'], explain: 'An out parameter must always be assigned. When parsing fails, TryParse assigns 0 and returns false.' },
      { type: 'multi', q: 'Which of these return a bool and give a second result through an out parameter? Select all that apply.', options: ['int.TryParse(text, out int n)', 'TryGetComponent(out Rigidbody body)', 'Mathf.Max(a, b)', 'Debug.Log(message)'], answer: [0, 1], explain: 'Both Try methods return whether they succeeded and hand over the value through out. Mathf.Max returns one number, and Debug.Log returns nothing.' }
    ],
    problems: [
      {
        id: 'try-buy',
        title: 'A Shop with a Try Method',
        difficulty: 'easy',
        prompt: `A shop script has this C# method:

\`\`\`csharp
bool TryBuy(int gold, int price, out int goldLeft, int quantity = 1)
\`\`\`

Python has no out parameters, so write \`try_buy(gold, price, quantity=1)\` that returns a tuple \`(bought, gold_left)\`. The purchase costs \`price * quantity\`. It succeeds when \`quantity\` is at least 1 and the player has enough gold: then \`gold_left\` is what remains. Otherwise \`bought\` is \`False\` and \`gold_left\` is the gold the player started with.

Example: \`try_buy(100, 30)\` returns \`(True, 70)\`, and \`try_buy(100, 30, 4)\` returns \`(False, 100)\`: four items cost 120.`,
        starter: `def try_buy(gold, price, quantity=1):
    return (gold >= price, gold - price)`,
        solution: `def try_buy(gold, price, quantity=1):
    total = price * quantity
    if quantity < 1 or total > gold:
        return (False, gold)
    return (True, gold - total)`,
        hints: ['Work out the total cost first: price * quantity.', 'A failed purchase must leave the gold unchanged, just as a C# Try method sets its out parameter to a safe value when it fails.'],
        explain: `The function mirrors the C# Try pattern: one result says whether it worked and the other carries the value, which must be meaningful in both cases. The default value of quantity makes the common call, one item, the short one. Testing quantity < 1 first stops a zero or negative order from giving gold away.`,
        tests: [
          { call: 'try_buy(100, 30)', expect: '(True, 70)' },
          { call: 'try_buy(100, 30, 4)', expect: '(False, 100)' },
          { name: 'exactly enough gold', call: 'try_buy(100, 25, 4)', expect: '(True, 0)', hidden: true },
          { name: 'zero items', call: 'try_buy(100, 10, 0)', expect: '(False, 100)', hidden: true },
          { name: 'a negative quantity', call: 'try_buy(50, 10, -2)', expect: '(False, 50)', hidden: true },
          { name: 'a free item', call: 'try_buy(40, 0, 3)', expect: '(True, 40)', hidden: true },
          { name: 'one gold short', call: 'try_buy(5, 6)', expect: '(False, 5)', hidden: true }
        ]
      }
    ],
    refs: [
      { title: 'Methods (C# programming guide, Microsoft Learn)', url: 'https://learn.microsoft.com/en-us/dotnet/csharp/programming-guide/classes-and-structs/methods' },
      { title: 'Method parameters and modifiers (C# reference)', url: 'https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/keywords/method-parameters', note: 'Passing by value, ref and out' },
      { title: 'Named and optional arguments (C# programming guide)', url: 'https://learn.microsoft.com/en-us/dotnet/csharp/programming-guide/classes-and-structs/named-and-optional-arguments' },
      { title: 'Int32.TryParse (.NET API reference)', url: 'https://learn.microsoft.com/en-us/dotnet/api/system.int32.tryparse' },
      { title: 'Component.TryGetComponent (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/Component.TryGetComponent.html' }
    ]
  },
  // =====================================================================================
  {
    id: 'cs-classes',
    branch: 'csharp',
    title: 'Classes, Objects and Structs',
    short: 'Classes and structs',
    level: 1,
    minutes: 35,
    prereqs: ['cs-methods'],
    tags: ['class', 'object', 'instance', 'new', 'constructor', 'field', 'property', 'struct', 'reference type', 'value type', 'null', 'NullReferenceException', 'Vector3', 'CS1612', 'c#'],
    summary: 'Describe the kinds of things in your game, such as weapons and enemies, as classes, and make as many objects from them as you need. You will also see why a position is copied rather than shared, which explains a compiler error that every Unity beginner meets.',
    why: `Unity scripts are classes, and so are [GameObjects and components](#/concept/gameobjects-components), the objects of a scene and the parts they are built from, and most of the engine. Positions, rotations and colours, on the other hand, are **structs**: values that are copied.

The difference decides whether a change made through one variable shows up everywhere, or only in a copy. It also explains one of the first compiler errors every Unity programmer meets: transform.position.x = 5.`,
    objectives: [
      'Write a class with fields, a constructor, a property and methods, and create objects from it with new',
      'Predict whether a change made through one variable is seen through another, for classes and for structs',
      'Explain why transform.position.x = 5 does not compile, and change one part of a position correctly'
    ],
    sections: [
      { type: 'text', title: 'A class describes, an object is', md: `A **class** describes a kind of thing: the data each one holds, its **fields**, and what it can do, its **methods**. An **object**, also called an **instance**, is one such thing, made with \`new\`:

\`\`\`csharp
public class Weapon
{
    public string name;
    public int ammo;

    public Weapon(string name, int ammo)    // the constructor: runs once, when the object is made
    {
        this.name = name;                   // this.name is the field, name the parameter
        this.ammo = ammo;
    }

    public void Fire()
    {
        if (ammo > 0) ammo--;
    }
}

Weapon pistol = new Weapon("Pistol", 12);
Weapon rifle = new Weapon("Rifle", 30);
pistol.Fire();                              // pistol has 11 rounds; rifle still has 30
\`\`\`

Each object keeps its own field values. \`public\` makes a member usable from other classes; \`private\`, the default, keeps it inside the class.

:::note
Your MonoBehaviour scripts are classes too, but Unity makes their objects when you add the component to a GameObject. Never write \`new\` for a MonoBehaviour; use \`AddComponent<T>()\` instead.
:::` },
      { type: 'text', title: 'Properties: fields with rules', md: `A **property** looks like a field from outside, but runs code when it is read or written. Use one to protect a value or to compute it:

\`\`\`csharp
public class HealthPool
{
    public int Max { get; private set; } = 100;        // anyone can read it; only HealthPool can change it
    int current = 100;

    public int Current
    {
        get => current;
        set => current = Mathf.Clamp(value, 0, Max);  // never below 0 or above Max
    }

    public float Percent => (float)current / Max;      // computed every time it is read
}
\`\`\`

Unity's own types use properties everywhere: \`transform.position\`, \`body.linearVelocity\` and \`gameObject.activeSelf\` are properties, not fields.` },
      { type: 'demo', title: 'References and copies', md: `What an assignment does with a class and with a struct.`, demo: 'dg-references' },
      { type: 'code', title: 'Two names, one object', md: `Python classes behave like C# classes: a variable refers to an object, and assignment copies the reference, not the object. copy.copy shows what a C# struct does instead.`, code: `import copy

class Weapon:
    def __init__(self, name, ammo):
        self.name = name
        self.ammo = ammo

pistol = Weapon("Pistol", 12)
sidearm = pistol                 # a class: both names now refer to one object
sidearm.ammo -= 5
print("after sidearm.ammo -= 5: pistol.ammo =", pistol.ammo)

spare = copy.copy(pistol)        # a struct behaves like this: assignment makes a copy
spare.ammo = 0
print("after spare.ammo = 0:    pistol.ammo =", pistol.ammo, "  spare.ammo =", spare.ammo)
print("same object?", sidearm is pistol, spare is pistol)`, after: `sidearm = pistol did not make a second weapon. Both names refer to the one object, so taking rounds through sidearm empties pistol too.

A copy is a separate object, so emptying spare leaves pistol alone. C# classes behave like the first case, and structs like the second.`, predict: { type: 'mcq', q: 'pistol has 12 rounds. After sidearm = pistol and then sidearm.ammo -= 5, how many rounds does pistol have?', options: ['7', '12', '5', '17'], answer: 0, explain: 'Both variables refer to one object, so the change made through sidearm is the change that pistol sees.', expect: ['after sidearm.ammo -= 5: pistol.ammo = 7'] } },
      { type: 'text', title: 'Structs are copied', md: `A **struct** is a small type whose values are copied on every assignment, every call and every return. Unity's \`Vector3\`, \`Vector2\`, \`Quaternion\` and \`Color\` are structs. Classes are **reference types**, structs are **value types**:

| | class | struct |
| --- | --- | --- |
| \`b = a\` copies | the reference: one object, two names | the value: two independent copies |
| Can be \`null\` | yes | no |
| Unity examples | GameObject, Transform, Rigidbody, your scripts | Vector3, Quaternion, Color, RaycastHit |

So \`Vector3 p = transform.position;\` followed by \`p.y += 1;\` moves nothing: \`p\` is a copy.` },
      { type: 'code', title: 'Why transform.position.x = 5 does nothing', md: `transform.position is a property, so reading it returns a copy of a struct. This Python model has the same shape: a property whose getter hands out a copy.`, code: `from dataclasses import dataclass, replace

@dataclass
class Vector3:                       # a struct in Unity: copied whenever it is assigned or returned
    x: float
    y: float
    z: float

class Transform:
    def __init__(self):
        self._position = Vector3(0.0, 1.0, 0.0)

    @property
    def position(self):              # the getter hands out a copy
        return replace(self._position)

    @position.setter
    def position(self, value):       # the setter stores a copy
        self._position = replace(value)

t = Transform()
t.position.x = 5.0                   # changes a copy that is thrown away at once
print("after t.position.x = 5:", t.position)
p = t.position                       # copy, change, write back
p.x = 5.0
t.position = p
print("after t.position = p:  ", t.position)`, after: `Changing a part of the copy changes nothing that is kept. Python runs the line anyway. The C# compiler refuses transform.position.x = 5f with error CS1612, rather than let it silently do nothing.

Copy the position into a variable, change the copy, and assign the whole struct back.` },
      { type: 'code', title: 'A plain class and a struct in a Unity script', lang: 'csharp', run: false, md: `Weapon is a plain C# class, made with new. WeaponHolder is a MonoBehaviour, so Unity makes it. It must live in a file of its own name, WeaponHolder.cs; Weapon can share that file or have its own.`, code: `using UnityEngine;

// A plain C# class: not a MonoBehaviour, so it is made with new.
public class Weapon
{
    public string Name { get; }
    public int Ammo { get; private set; }

    public Weapon(string name, int ammo)
    {
        Name = name;
        Ammo = ammo;
    }

    public bool Fire()
    {
        if (Ammo == 0) return false;
        Ammo--;
        return true;
    }
}

public class WeaponHolder : MonoBehaviour
{
    Weapon current;

    void Start()
    {
        current = new Weapon("Pistol", 12);
        current.Fire();
        Debug.Log(current.Name + ": " + current.Ammo + " rounds left");   // Pistol: 11 rounds left

        // transform.position.x = 5f;     // error CS1612: position returns a copy of a struct
        Vector3 p = transform.position;   // copy the struct
        p.x = 5f;                         // change the copy
        transform.position = p;           // assign the whole value back
    }
}` },
      { type: 'check', question: { type: 'multi', q: 'Which of these Unity types are structs, copied on every assignment? Select all that apply.', options: ['Vector3', 'Color', 'GameObject', 'Transform'], answer: [0, 1], explain: 'Vector3 and Color are small values and are copied. GameObject and Transform are classes: variables refer to the one object in the scene.' } },
      { type: 'text', title: 'Class or struct, and null', md: `Write a **class** for anything with an identity that lives for a while and is shared: an enemy, a weapon, an inventory. Write a **struct** only for small values that are naturally copied, such as a grid coordinate or a damage roll.

A class variable that refers to no object holds **null**, and using it stops the script with a NullReferenceException. It is the most common runtime error in Unity, usually from a field that was never assigned in the Inspector. Check a reference that might be missing with \`if (target != null)\` before using it.` }
    ],
    when: `- Write a class for things with an identity that other code shares: enemies, weapons, inventories, save data.
- Use a struct for small values that are copied freely, the way Unity uses Vector3 and Color.
- Use a property when reading or writing a value should follow a rule, such as clamping or a private setter.`,
    pitfalls: `- Writing transform.position.x = 5f: position returns a copy of a struct. Copy it, change it and assign it back.
- Expecting b = a to copy a class object: both variables then refer to one object.
- Using a reference that was never assigned: a NullReferenceException, often an empty field in the Inspector.
- Calling new on a MonoBehaviour: use AddComponent, or let Unity create it from the scene.`,
    takeaways: [
      'A class describes fields and methods; new makes an object, and each object has its own field values.',
      'Class variables hold references, so two variables can share one object; structs such as Vector3 are copied instead.',
      'transform.position is a property that returns a copy of a struct: copy it, change it and assign it back.',
      'A class variable that refers to nothing is null, and using it throws a NullReferenceException.'
    ],
    quiz: [
      { type: 'mcq', q: 'a and b are variables of a class type, and b = a. Then b.score = 10. What is a.score now?', options: ['10', 'Its old value', '0', 'null'], answer: 0, explain: 'For a class, b = a copies the reference: both variables refer to the same object, so a sees the change.' },
      { type: 'mcq', q: 'p and q are Vector3 variables, and q = p. Then q.x = 10. What happens to p.x?', options: ['It keeps its old value', 'It becomes 10', 'It becomes 0', 'The line q.x = 10 does not compile'], answer: 0, explain: 'Vector3 is a struct, so q is an independent copy of p. Changing q leaves p alone.' },
      { type: 'tf', q: 'transform.position.x = 5f; compiles in a Unity script.', answer: false, explain: 'position is a property that returns a copy of a Vector3. Changing part of a temporary copy is refused with error CS1612.' },
      { type: 'order', q: 'Put the lines that move an object to x = 5 in order.', items: ['Vector3 p = transform.position;', 'p.x = 5f;', 'transform.position = p;'], explain: 'Copy the struct out of the property, change the copy, then assign the whole struct back.' },
      { type: 'mcq', q: 'What does a constructor do?', options: ['Sets up a new object when it is made with new', 'Destroys an object at the end of the frame', 'Copies a struct', 'Turns a field into a property'], answer: 0, explain: 'A constructor has the class name and no return type, and runs once for each new object, typically to fill its fields.' },
      { type: 'fill', q: 'Which C# keyword creates a new object from a class?', answer: ['new'], explain: 'new Weapon("Pistol", 12) makes an object and runs the constructor. MonoBehaviours are the exception: Unity makes those.' }
    ],
    problems: [
      {
        id: 'magazine-class',
        title: 'A Magazine Class',
        difficulty: 'easy',
        prompt: `Write a class \`Magazine\` for a weapon's magazine:

- \`Magazine(capacity)\` makes a full magazine: the field \`capacity\` and the field \`rounds\` both start at \`capacity\`.
- \`fire()\` uses one round and returns \`True\`; when the magazine is empty it changes nothing and returns \`False\`.
- \`reload(reserve)\` moves rounds from a reserve into the magazine until it is full or the reserve runs out, and returns what is left in the reserve.
- \`empty\` is a property: \`True\` when no rounds are left.

Example: a \`Magazine(12)\` that fires 3 times has 9 rounds; \`reload(40)\` then moves 3 rounds, returns \`37\` and leaves 12 rounds.`,
        starter: `class Magazine:
    def __init__(self, capacity):
        self.capacity = capacity
        self.rounds = capacity

    @property
    def empty(self):
        return self.rounds == 0

    def fire(self):
        self.rounds -= 1                     # fires even when empty
        return True

    def reload(self, reserve):
        self.rounds = self.capacity          # fills up even when the reserve is short
        return reserve - self.capacity`,
        solution: `class Magazine:
    def __init__(self, capacity):
        self.capacity = capacity
        self.rounds = capacity

    @property
    def empty(self):
        return self.rounds == 0

    def fire(self):
        if self.rounds == 0:
            return False
        self.rounds -= 1
        return True

    def reload(self, reserve):
        moved = min(self.capacity - self.rounds, reserve)
        self.rounds += moved
        return reserve - moved`,
        hints: ['fire should check rounds before it changes anything.', 'reload can move at most capacity - rounds rounds, and at most reserve rounds: take the smaller of the two.'],
        explain: `The class keeps its two fields consistent: rounds never goes below 0 or above capacity, because only the methods change it. empty is computed from rounds each time it is read, so it can never disagree with it. In C# you would write it as public bool Empty => rounds == 0; and give rounds a private setter, so that no other script can break the rule.`,
        tests: [
          { name: 'fire three times, then reload', code: 'm = Magazine(12)\nfor _ in range(3):\n    m.fire()\nassert m.rounds == 9\nassert m.reload(40) == 37\nassert m.rounds == 12' },
          { name: 'an empty magazine and a short reserve', code: 'm = Magazine(6)\nfor _ in range(6):\n    m.fire()\nassert m.empty\nassert m.fire() is False\nassert m.rounds == 0\nassert m.reload(4) == 0\nassert m.rounds == 4' },
          { name: 'two magazines are separate objects', code: 'a = Magazine(10)\nb = Magazine(10)\na.fire()\nassert a.rounds == 9 and b.rounds == 10', hidden: true },
          { name: 'reloading a full magazine', code: 'm = Magazine(8)\nassert m.reload(30) == 30\nassert m.rounds == 8', hidden: true },
          { name: 'an empty reserve', code: 'm = Magazine(8)\nm.fire()\nm.fire()\nassert m.reload(0) == 0\nassert m.rounds == 6\nassert not m.empty', hidden: true }
        ]
      }
    ],
    refs: [
      { title: 'Classes (C# fundamentals, Microsoft Learn)', url: 'https://learn.microsoft.com/en-us/dotnet/csharp/fundamentals/types/classes' },
      { title: 'Structure types (C# reference)', url: 'https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/builtin-types/struct', note: 'Value types and what copying means' },
      { title: 'Properties (C# programming guide)', url: 'https://learn.microsoft.com/en-us/dotnet/csharp/programming-guide/classes-and-structs/properties' },
      { title: 'Compiler Error CS1612 (C# reference)', url: 'https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/compiler-messages/cs1612', note: 'Cannot modify the return value because it is not a variable' },
      { title: 'Transform.position (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/Transform-position.html' }
    ]
  },
  // =====================================================================================
  {
    id: 'monobehaviour-lifecycle',
    branch: 'csharp',
    title: 'The MonoBehaviour Lifecycle',
    short: 'Lifecycle',
    level: 1,
    minutes: 30,
    prereqs: ['cs-classes', 'game-loop'],
    softPrereqs: ['first-scene'],
    tags: ['MonoBehaviour', 'event function', 'Awake', 'OnEnable', 'Start', 'Update', 'FixedUpdate', 'LateUpdate', 'OnDisable', 'OnDestroy', 'execution order', 'DefaultExecutionOrder', 'fixedDeltaTime'],
    summary: "Put each piece of a script's code where it belongs: set-up when the object loads, game logic every frame, physics at a steady rate, the camera last. You will learn the order in which Unity calls your script, from the moment an object appears to the moment it is destroyed.",
    why: `Your scripts never call Update themselves. Unity calls it, along with a dozen other methods, at fixed moments in every object's life.

Code placed in the wrong one runs too early, too often or in the wrong order:

- a reference that is still empty;
- physics that jitters;
- a camera that lags a frame behind.

The lifecycle, the order of these calls, tells you where each piece of code belongs.`,
    objectives: [
      'Name the main event functions and the order in which Unity calls them, from Awake to OnDestroy',
      'Decide whether a piece of code belongs in Awake, Start, Update, FixedUpdate or LateUpdate',
      'Predict how many times FixedUpdate runs in a frame, and fix the order between scripts when it matters'
    ],
    sections: [
      { type: 'text', title: 'Unity calls you', md: `A MonoBehaviour, the base of every script you attach to a GameObject, does not run from top to bottom like a program. It is a set of **event functions** that Unity calls at fixed moments, finding them by their names:

| Event function | When Unity calls it | Typical use |
| --- | --- | --- |
| \`Awake\` | once, when its GameObject is first active, even if this component is disabled | set up the object itself: GetComponent, fill lists |
| \`OnEnable\` | every time the component becomes enabled | subscribe to [events](#/concept/cs-events) |
| \`Start\` | once, just before the component's first Update | set up links to other objects |
| \`FixedUpdate\` | once per physics step: zero, one or several times per frame | forces and velocities |
| \`Update\` | once per frame | input, timers, most game logic |
| \`LateUpdate\` | once per frame, after every Update | cameras that follow, final adjustments |
| \`OnDisable\` | every time the component is disabled, and before it is destroyed | unsubscribe from events |
| \`OnDestroy\` | once, when the object or the component is destroyed | final clean-up |

Spell the names exactly. Unity finds them by name, so a method called \`update\` or \`OnStart\` is never called, and nothing warns you.` },
      { type: 'demo', title: 'The order of the event functions', md: `One component's life, from loading to destruction.`, demo: 'dg-lifecycle' },
      { type: 'code', title: 'A frame-by-frame log', md: `A small model of Unity's loop for one component, with the fixed time step of 0.02 s from [the game loop lesson](#/concept/game-loop). Each frame first runs the physics steps that are due, then Update and LateUpdate.`, code: `FIXED_STEP = 0.02                       # Time.fixedDeltaTime: 50 physics steps per second
frame_times = [0.016, 0.05, 0.004, 0.03]  # how long each frame took

log = ["Awake", "OnEnable", "Start"]      # once, before the first frame
print("before frame 1:", ", ".join(log))
pending = 0.0                             # game time that physics has not caught up with yet
for frame, dt in enumerate(frame_times, start=1):
    pending += dt
    calls = []
    while pending >= FIXED_STEP - 1e-9:   # one FixedUpdate per whole fixed step
        calls.append("FixedUpdate")
        pending -= FIXED_STEP
    calls += ["Update", "LateUpdate"]
    print(f"frame {frame} ({dt * 1000:.0f} ms): " + ", ".join(calls))
print("when it is destroyed: OnDisable, OnDestroy")`, after: `Frame 1 is shorter than one fixed step, so it has no FixedUpdate at all. Frame 2 adds 50 ms to the 16 ms still waiting: 66 ms covers three whole steps, with 6 ms carried over. Update and LateUpdate run exactly once per frame, however long the frame was.

In Unity, Time.maximumDeltaTime limits how much time one frame may catch up, so a very long frame cannot run hundreds of physics steps.`, predict: { type: 'mcq', q: 'The fixed time step is 20 ms. Frame 1 took 16 ms and ran no physics step. Frame 2 takes 50 ms. How many times does FixedUpdate run in frame 2?', options: ['3', '2', '1', '0'], answer: 0, explain: 'The 16 ms of frame 1 are still waiting. 16 + 50 = 66 ms covers three whole steps of 20 ms, with 6 ms left for later.', expect: ['frame 2 (50 ms): FixedUpdate, FixedUpdate, FixedUpdate, Update, LateUpdate'] } },
      { type: 'check', question: { type: 'mcq', q: 'Two objects, A and B, are in a scene when it loads. Which of these does Unity guarantee?', options: ['Every Awake runs before any Start', "A's Awake runs before B's Awake", 'Start runs before Awake on disabled components', 'Update runs once before Start'], answer: 0, explain: 'Unity calls the Awake of every object loaded with the scene before any Start. The order between the Awake calls of two objects, however, is not fixed.' } },
      { type: 'text', title: 'Awake, Start and the order of set-up', md: `Use **Awake** for what the object needs from itself, such as caching (looking up once and keeping) its own components. Use **Start** for what it needs from other objects. Unity calls the Awake of every object in a scene before any Start, so by the time a Start runs, every other object has finished its Awake.

The order of the Awake calls between two objects is not fixed. A script that reads another object's field in its own Awake may find it not set up yet on some runs, and fine on others: a bug that comes and goes. Moving that read to Start fixes it.` },
      { type: 'text', title: 'Update, FixedUpdate and LateUpdate', md: `- **Update** runs once per frame. Read input here, run timers, and move things that are not physics bodies, scaled by Time.deltaTime.
- **FixedUpdate** runs once per physics step, Time.fixedDeltaTime apart (0.02 s by default). Apply forces and set velocities here, so they stay in step with the physics engine. Do not read single key presses here: a frame with no physics step would miss them.
- **LateUpdate** runs after every Update of the frame. Move a camera that follows the player here, so it sees the player's final position for this frame instead of lagging one frame behind.` },
      { type: 'code', title: 'A script that logs its lifecycle', lang: 'csharp', run: false, md: `Add it to any object and press Play. It logs every event function with the frame number. The per-frame ones are logged only for the first three frames, so that the Console stays readable. Stopping Play mode disables and destroys the object, so the last two lines appear when you stop.`, code: `using UnityEngine;

public class LifecycleLogger : MonoBehaviour
{
    void Awake()       => Log("Awake");
    void OnEnable()    => Log("OnEnable");
    void Start()       => Log("Start");
    void FixedUpdate() { if (Time.frameCount <= 3) Log("FixedUpdate"); }
    void Update()      { if (Time.frameCount <= 3) Log("Update"); }
    void LateUpdate()  { if (Time.frameCount <= 3) Log("LateUpdate"); }
    void OnDisable()   => Log("OnDisable");
    void OnDestroy()   => Log("OnDestroy");

    void Log(string eventName) => Debug.Log("frame " + Time.frameCount + ": " + eventName);
}` },
      { type: 'image', title: 'The lifecycle in the Console', src: 'assets/images/unity/monobehaviour-lifecycle-console.png', alt: 'The Console after playing and stopping a scene with LifecycleLogger: Awake and OnEnable at frame 0, Start at frame 1, FixedUpdate, Update and LateUpdate for frames 1 to 3 with three FixedUpdate calls in frame 3, then OnDisable and OnDestroy', after: `Awake and OnEnable ran before the first frame, and Start just before the first Update. Frames 1 and 2 had one physics step each and frame 3 had three, while Update and LateUpdate ran once in every frame.

OnDisable and OnDestroy arrived when Play mode stopped, by which time the frame counter read 0 again. The times in brackets appear because Show Timestamp is ticked in this Console.` },
      { type: 'text', title: 'Enabling, disabling and the order between scripts', md: `Unticking a component's check box in the Inspector, or setting \`enabled = false\` from code, calls **OnDisable** and stops its Update, FixedUpdate and LateUpdate. Ticking it again calls **OnEnable**. Deactivating the whole GameObject with \`SetActive(false)\` does the same for every component on it.

Pair the two: whatever OnEnable subscribes to, OnDisable unsubscribes from.

Between scripts, Unity promises no order for the same event function. Sometimes one script must run first, such as an input reader before the scripts that use its input. Give it the attribute \`[DefaultExecutionOrder(-100)]\` (lower numbers run earlier), or set the order in *Edit > Project Settings > Script Execution Order*.` },
      { type: 'image', title: 'The Script Execution Order settings', src: 'assets/images/unity/monobehaviour-lifecycle-execution-order.png', alt: 'The Script Execution Order page of the Project Settings, listing scripts with their order numbers above and below a Default Time bar, with LifecycleLogger at -100', after: `Scripts above Default Time run before every script left at the default order, from top to bottom, and the scripts below it run after. LifecycleLogger was given -100 here. The + button adds a script, and Apply saves the list.

Several of Unity's own scripts already have a place in it, such as the [EventSystem](#/concept/ui-basics), which delivers clicks to buttons and menus, at -1000.` }
    ],
    when: `- Cache your own components in Awake, and look up other objects in Start.
- Put input and per-frame logic in Update, physics forces in FixedUpdate, and camera follow in LateUpdate.
- Subscribe in OnEnable and unsubscribe in OnDisable, so a disabled or destroyed object stops listening.
- Set an execution order only for the few scripts that really must run before others.`,
    pitfalls: `- Misspelling an event function (update, Awakes, OnStart): Unity silently never calls it.
- Reading another object's data in Awake, before that object's own Awake may have run.
- Reading a single key press in FixedUpdate, where a frame without a physics step misses it.
- Moving a following camera in Update, so it sometimes uses the player's position from before the player moved.`,
    takeaways: [
      'Unity calls event functions by name: Awake, OnEnable, Start, then FixedUpdate, Update and LateUpdate, and finally OnDisable and OnDestroy.',
      'Every Awake in a scene runs before any Start; the order between objects is otherwise not fixed.',
      'FixedUpdate runs once per physics step, which can be zero, one or several times per frame; Update and LateUpdate run once per frame.',
      'DefaultExecutionOrder or the Script Execution Order settings make one script run before another.'
    ],
    quiz: [
      { type: 'order', q: 'Put these event functions in the order Unity first calls them for an object in a newly loaded scene.', items: ['Awake', 'OnEnable', 'Start', 'Update', 'LateUpdate'], explain: 'Awake and OnEnable run as the object loads, Start just before its first Update, and LateUpdate after every Update of the frame.' },
      { type: 'mcq', q: 'Where should a camera that follows the player be moved?', options: ['LateUpdate', 'Awake', 'FixedUpdate', 'OnEnable'], answer: 0, explain: 'LateUpdate runs after every Update, so the camera sees where the player ended up this frame.' },
      { type: 'mcq', q: 'Where should a script apply a continuous force to a Rigidbody?', options: ['FixedUpdate', 'LateUpdate', 'Awake', 'OnDestroy'], answer: 0, explain: 'FixedUpdate runs once per physics step, so a force applied there is applied the same way however fast the frames are.' },
      { type: 'fill', q: 'Time.fixedDeltaTime is 0.02 s, and a frame takes 0.07 s with no time carried over from earlier frames. How many times does FixedUpdate run in that frame?', answer: ['3', 'three'], explain: '0.07 s holds three whole steps of 0.02 s; the remaining 0.01 s waits for the next frame.' },
      { type: 'tf', q: 'A method named update, with a lower-case u, in a MonoBehaviour is called every frame.', answer: false, explain: 'Unity finds event functions by their exact names. update is an ordinary method that nothing calls.' },
      { type: 'multi', q: "Which event functions run at most once in a component's life? Select all that apply.", options: ['Awake', 'Start', 'OnDestroy', 'OnEnable'], answer: [0, 1, 2], explain: 'Awake, Start and OnDestroy happen once. OnEnable runs again every time the component is enabled.' }
    ],
    problems: [
      {
        id: 'lifecycle-calls',
        title: 'Predict the Event Calls',
        difficulty: 'medium',
        prompt: `Write \`lifecycle_calls(frame_ms, fixed_ms)\` that returns the list of event functions Unity calls on one component, in order:

- first \`"Awake"\`, \`"OnEnable"\` and \`"Start"\`;
- then, for each frame in \`frame_ms\` (how long each frame took, in whole milliseconds): add the frame's time to the time waiting for physics, call \`"FixedUpdate"\` once for every whole \`fixed_ms\` waiting (taking it off each time), then \`"Update"\` and \`"LateUpdate"\`;
- finally \`"OnDisable"\` and \`"OnDestroy"\`, when the object is destroyed after the last frame.

Leftover time carries over to the next frame. Ignore Unity's limit on how much time one frame may catch up.

Example: \`lifecycle_calls([16, 50], 20)\` returns \`["Awake", "OnEnable", "Start", "Update", "LateUpdate", "FixedUpdate", "FixedUpdate", "FixedUpdate", "Update", "LateUpdate", "OnDisable", "OnDestroy"]\`.`,
        starter: `def lifecycle_calls(frame_ms, fixed_ms):
    calls = ["Awake", "OnEnable", "Start"]
    for dt in frame_ms:
        calls += ["FixedUpdate", "Update", "LateUpdate"]   # exactly one physics step per frame
    return calls + ["OnDisable", "OnDestroy"]`,
        solution: `def lifecycle_calls(frame_ms, fixed_ms):
    calls = ["Awake", "OnEnable", "Start"]
    pending = 0
    for dt in frame_ms:
        pending += dt
        while pending >= fixed_ms:
            calls.append("FixedUpdate")
            pending -= fixed_ms
        calls += ["Update", "LateUpdate"]
    return calls + ["OnDisable", "OnDestroy"]`,
        hints: ['Keep a running total of the time that physics has not used yet, outside the loop over frames.', 'Inside each frame, a while loop calls FixedUpdate as long as at least fixed_ms is waiting, taking fixed_ms off each time.'],
        explain: `This is the accumulator from the game loop lesson, seen from one script: physics steps are counted in whole fixed steps, so a short frame can have none and a long frame several, while Update and LateUpdate run exactly once per frame. Whole milliseconds keep the arithmetic exact; with seconds as floats, leftovers such as 0.006 can come out as 0.005999999, which is why Unity code compares times with a small tolerance.`,
        tests: [
          { call: 'lifecycle_calls([16, 50], 20)', expect: '["Awake", "OnEnable", "Start", "Update", "LateUpdate", "FixedUpdate", "FixedUpdate", "FixedUpdate", "Update", "LateUpdate", "OnDisable", "OnDestroy"]' },
          { call: 'lifecycle_calls([20, 20], 20)', expect: '["Awake", "OnEnable", "Start", "FixedUpdate", "Update", "LateUpdate", "FixedUpdate", "Update", "LateUpdate", "OnDisable", "OnDestroy"]' },
          { name: 'no frames at all', call: 'lifecycle_calls([], 20)', expect: '["Awake", "OnEnable", "Start", "OnDisable", "OnDestroy"]', hidden: true },
          { name: 'one long frame', call: 'lifecycle_calls([100], 20)', expect: '["Awake", "OnEnable", "Start", "FixedUpdate", "FixedUpdate", "FixedUpdate", "FixedUpdate", "FixedUpdate", "Update", "LateUpdate", "OnDisable", "OnDestroy"]', hidden: true },
          { name: 'leftovers add up', call: 'lifecycle_calls([10, 10, 10, 10], 20)', expect: '["Awake", "OnEnable", "Start", "Update", "LateUpdate", "FixedUpdate", "Update", "LateUpdate", "Update", "LateUpdate", "FixedUpdate", "Update", "LateUpdate", "OnDisable", "OnDestroy"]', hidden: true },
          { name: 'a longer run', call: 'lifecycle_calls([33, 7, 16, 41, 3], 16)', hidden: true }
        ]
      }
    ],
    refs: [
      { title: 'Event function execution order (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/execution-order.html', note: 'The full diagram, with physics, input and rendering' },
      { title: 'MonoBehaviour (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/MonoBehaviour.html' },
      { title: 'MonoBehaviour.Awake (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/MonoBehaviour.Awake.html', note: 'Called before any Start, even on a disabled component' },
      { title: 'DefaultExecutionOrder (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/DefaultExecutionOrder.html' },
      { title: 'Script Execution Order reference (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/class-MonoManager.html' },
      { title: 'Time.maximumDeltaTime (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/Time-maximumDeltaTime.html' }
    ]
  },
  // =====================================================================================
  {
    id: 'cs-collections',
    branch: 'csharp',
    title: 'Lists and Dictionaries',
    short: 'Collections',
    level: 1,
    minutes: 30,
    prereqs: ['cs-classes'],
    tags: ['List', 'Dictionary', 'array', 'collection', 'Add', 'Remove', 'RemoveAll', 'RemoveAt', 'Contains', 'TryGetValue', 'KeyNotFoundException', 'InvalidOperationException', 'hash table', 'inventory', 'c#'],
    summary: 'Keep track of many things at once: the enemies in a wave, the items in a bag, the price of every item in a shop. You will choose the right kind of collection, see why one lookup can be thousands of times faster than another, and remove items safely while looping.',
    why: `A game is full of groups of things: the enemies in a wave, the items in a bag, the high scores, the price of every item in a shop. C# keeps them in collections, and this lesson covers the two you will use most.

Picking the right one decides whether a lookup checks one item or fifty thousand. And knowing how to remove items while you loop over them avoids a classic crash.`,
    objectives: [
      'Create, fill and read a List and a Dictionary, and choose between them',
      'Explain why a Dictionary lookup stays fast as the collection grows, while List.Contains slows down',
      'Remove items while looping over a list without skipping any or crashing'
    ],
    sections: [
      { type: 'text', title: 'A List keeps things in order', md: `A \`List<T>\` holds any number of items of one type, T, in order, and grows as you add to it:

\`\`\`csharp
List<string> inventory = new List<string>();   // needs: using System.Collections.Generic;
inventory.Add("sword");
inventory.Add("potion");
string first = inventory[0];                   // "sword": items are numbered from 0
int count = inventory.Count;                   // 2
bool hasKey = inventory.Contains("key");       // false
inventory.Remove("potion");                    // removes the first "potion"
\`\`\`

An **array**, such as \`string[] slots = new string[8];\`, is the fixed-size version: its length never changes, which suits the slots of a hotbar (the row of quick-select slots). Unity shows both arrays and lists in the Inspector when they are serialized.` },
      { type: 'text', title: 'A Dictionary looks things up by key', md: `A **Dictionary** maps **keys** to **values**: item names to prices, enemy types to kill counts, player names to scores.

\`\`\`csharp
var prices = new Dictionary<string, int>();
prices["sword"] = 150;                           // add, or replace the old value
prices.Add("potion", 25);                        // add; throws if the key is already there
int swordPrice = prices["sword"];                // 150; throws KeyNotFoundException if missing
if (prices.TryGetValue("shield", out int shieldPrice))
    Debug.Log("A shield costs " + shieldPrice);  // runs only when the key exists
\`\`\`

Each key appears at most once. Reading a missing key with square brackets throws a KeyNotFoundException, so use \`TryGetValue\`, or \`ContainsKey\`, whenever the key might be missing.` },
      { type: 'code', title: 'The same in Python', md: `Python's list and dict behave like List and Dictionary, and have the same operations under other names.`, code: `inventory = ["sword", "potion", "potion", "key"]     # C#: List<string>
inventory.append("map")                              # C#: inventory.Add("map");
inventory.remove("potion")                           # C#: Remove: the first match only
print("inventory:", inventory, " count:", len(inventory))
print("item 0:", inventory[0], "  has a key?", "key" in inventory)

prices = {"sword": 150, "potion": 25, "key": 0}      # C#: Dictionary<string, int>
prices["map"] = 40                                   # add, or replace the old value
print("price of a potion:", prices["potion"])
print("shield for sale?", "shield" in prices)        # C#: prices.ContainsKey("shield")
print("price of a shield:", prices.get("shield", "not sold"))   # C#: TryGetValue`, after: `Python's remove took out only the first of the two potions, as Remove does in C#. get, with a fallback value, plays the part of TryGetValue: it answers for a missing key instead of failing.` },
      { type: 'text', title: 'Why a Dictionary stays fast', md: `\`inventory.Contains("key")\` checks the items one by one from the start:

- for an item that is there, it checks half the list on average;
- for one that is not there, it checks every item.

So a list ten times longer takes ten times longer to search.

A Dictionary stores its keys in a **hash table**. It turns each key into a number, its **hash**, and uses that number to pick one of many small buckets.

A lookup computes the hash of the key it wants, goes straight to that bucket, and compares only the few keys stored there. When the table fills up, it doubles its number of buckets, so the buckets stay short however many keys it holds.` },
      { type: 'chart', title: 'Items compared per lookup', md: `Key comparisons per lookup, counted by running a linear search and a small hash table that grows like a C# Dictionary, for collections of 10 to 100 000 items.`, chart: { kind: 'line', x: [10, 100, 1000, 10000, 100000], series: [{ name: 'List, item present (average)', y: [5.5, 50.5, 500.5, 4996, 49951] }, { name: 'List, item missing', y: [10, 100, 1000, 10000, 100000], dash: true }, { name: 'Dictionary, key present (average)', y: [1.0, 1.2, 1.64, 1.26, 1.43] }, { name: 'Dictionary, key missing (average)', y: [0.65, 0.79, 0.94, 0.48, 0.7], dash: true }], xLabel: 'Number of items in the collection', yLabel: 'Key comparisons per lookup', xLog: true, yLog: true }, after: `Both axes are logarithmic: the same distance along an axis always multiplies the value by the same amount. The list lines rise in step with the size: about 50 000 comparisons per lookup at 100 000 items.

The Dictionary lines stay between 0.5 and 2 at every size. A missing key often needs no comparison at all, because its bucket is empty. Numbers from tools/charts/collection_lookup.py.` },
      { type: 'check', question: { type: 'mcq', q: 'A shop has 5000 items and looks up prices by item name hundreds of times per second. Which collection fits?', options: ['A Dictionary from names to prices', 'A List of prices', 'A List of names, searched with Contains', 'An array of 5000 strings'], answer: 0, explain: 'A Dictionary finds a key in about the same time at any size. Searching a list of 5000 names checks 2500 of them on average.' } },
      { type: 'text', title: 'Removing items while looping', md: `Removing enemies that died is an everyday job, and the obvious ways to do it go wrong:

- In a \`foreach\` loop over a list, calling \`Remove\` on that same list stops the game with an InvalidOperationException: the list changed under the loop.
- In a \`for\` loop that goes forward by index, \`RemoveAt(i)\` slides every later item one place down. The loop then steps past the item that slid into place i without checking it.

Three ways work:

1. Loop **backwards**, from the last index down to 0, so a removal never moves the items still to come.
2. Use \`RemoveAll\` with a test, as in \`enemies.RemoveAll(e => e.IsDead);\`.
3. Collect the dead ones in a second list, and remove them after the loop.` },
      { type: 'code', title: 'Removing while walking forward', md: `Three ways to remove the dead enemies, marked with health 0, from a list.`, code: `health = [0, 0, 5, 0, 7]          # 0 means that enemy is dead
i = 0
while i < len(health):            # forward, by index, removing as it goes
    if health[i] == 0:
        health.pop(i)             # the next item slides into place i ...
    i += 1                        # ... and the loop steps past it unchecked
print("forward, by index:", health)

health = [0, 0, 5, 0, 7]
for i in range(len(health) - 1, -1, -1):     # backwards: a removal never moves what is still to come
    if health[i] == 0:
        health.pop(i)
print("backwards:        ", health)

health = [0, 0, 5, 0, 7]
health = [h for h in health if h != 0]       # C#: health.RemoveAll(h => h == 0);
print("keep the living:  ", health)`, after: `Going forward, removing the first 0 slid the second 0 into place 0, and the loop had already moved on to place 1. So one dead enemy survived.

Walking backwards and keeping only the living both give the right answer. The forward loop raises no error at all, which is what makes this bug easy to miss.`, predict: { type: 'mcq', q: 'A list holds [0, 0, 5, 0, 7]. A loop walks forward by index, removes each 0 it finds, and moves to the next index after every check. What is left?', options: ['[0, 5, 7]', '[5, 7]', '[0, 0, 5, 7]', '[5, 0, 7]'], answer: 0, explain: 'Removing the 0 at index 0 slides the next 0 into index 0, but the loop moves on to index 1, so that 0 is never checked.', expect: ['forward, by index: [0, 5, 7]'] } },
      { type: 'code', title: 'Collections in a Unity script', lang: 'csharp', run: false, md: `A registry of the living enemies and a count of kills by type. RemoveAll takes a short test written as a lambda, \`e => e == null\`: for each enemy e, is it null? Health is the script from [the methods lesson](#/concept/cs-methods).`, code: `using System.Collections.Generic;
using UnityEngine;

public class EnemyRegistry : MonoBehaviour
{
    readonly List<Health> enemies = new List<Health>();
    readonly Dictionary<string, int> killsByType = new Dictionary<string, int>();

    public void Register(Health enemy) => enemies.Add(enemy);

    public void RecordKill(string enemyType)
    {
        killsByType.TryGetValue(enemyType, out int kills);    // 0 when the key is missing
        killsByType[enemyType] = kills + 1;
    }

    void Update()
    {
        enemies.RemoveAll(e => e == null);                    // drop enemies destroyed since the last frame
        for (int i = enemies.Count - 1; i >= 0; i--)           // backwards, so RemoveAt never skips an item
        {
            if (enemies[i].transform.position.y < -10f)        // fell off the level
            {
                Destroy(enemies[i].gameObject);
                enemies.RemoveAt(i);
            }
        }
    }
}` },
      { type: 'check', question: { type: 'tf', q: 'In C#, calling Remove on a List inside a foreach loop over that same List works.', answer: false, explain: 'The loop notices that the list changed and throws an InvalidOperationException. Loop backwards by index, or use RemoveAll.' } }
    ],
    when: `- Use a List for things kept in order or visited one after another: the enemies in a wave, the waypoints of a path.
- Use a Dictionary when you look things up by a key: prices by item name, saves by slot, prefabs by enemy type.
- Use an array when the size never changes, such as the slots of a hotbar.`,
    pitfalls: `- Searching a long List with Contains or Find inside Update: every call checks the items one by one.
- Reading a Dictionary with square brackets for a key that may be missing: it throws. Use TryGetValue.
- Removing from a List inside foreach (an exception), or in a forward for loop by index (items are skipped).`,
    takeaways: [
      'A List keeps items in order and grows; items are numbered from 0, and Contains checks them one by one.',
      'A Dictionary maps unique keys to values and finds a key in about the same time at any size.',
      'TryGetValue reads a key that may be missing without throwing.',
      'Remove items by looping backwards, or with RemoveAll, never inside a foreach over the same list.'
    ],
    quiz: [
      { type: 'mcq', q: 'Which collection finds the price of an item from its name without checking every item?', options: ['A Dictionary from names to prices', 'A List of prices', 'An array of names', 'A List of names'], answer: 0, explain: 'A Dictionary hashes the name and goes straight to its bucket. A list or an array is searched item by item.' },
      { type: 'fill', q: 'A List<string> holds "sword", "bow" and "axe", added in that order. What does list[1] return?', answer: ['bow', '"bow"'], explain: 'Items are numbered from 0: list[0] is "sword" and list[1] is "bow".' },
      { type: 'mcq', q: 'A list has 10 000 items. About how many does Contains compare, on average, to find an item that is in it?', options: ['About 5000', 'About 1', '10 000', 'About 100'], answer: 0, explain: 'Contains checks from the start, so on average it finds a present item halfway through: about (10 000 + 1) / 2 comparisons.' },
      { type: 'tf', q: 'Reading prices["shield"] from a Dictionary that has no "shield" key returns 0.', answer: false, explain: 'It throws a KeyNotFoundException. TryGetValue returns false instead, and sets its out parameter to 0.' },
      { type: 'mcq', q: 'A loop goes forward through a list by index and calls RemoveAt(i) on every dead enemy. What goes wrong?', options: ['It skips the item right after each removal', 'It removes too many items', 'It never ends', 'Nothing goes wrong'], answer: 0, explain: 'RemoveAt(i) slides the next item into place i, and the loop then moves on to i + 1, so that item is never checked.' },
      { type: 'multi', q: 'Which of these remove every dead enemy from a List safely? Select all that apply.', options: ['enemies.RemoveAll(e => e.IsDead);', 'A for loop from the last index down to 0 that calls RemoveAt(i)', 'A foreach loop over enemies that calls enemies.Remove(e)', 'A forward for loop that calls RemoveAt(i) and then moves on to i + 1'], answer: [0, 1], explain: 'RemoveAll and a backwards loop both check every item. The foreach version throws, and the forward loop skips items.' }
    ],
    problems: [
      {
        id: 'inventory-stacks',
        title: 'Stacking Items in an Inventory',
        difficulty: 'medium',
        prompt: `An inventory is a list of slots. Each slot is \`None\` (empty) or a list \`[item, count]\`. Write \`add_to_inventory(slots, item, count, max_stack)\` that adds \`count\` copies of \`item\`, changing \`slots\` in place, and returns how many did not fit:

1. first top up the slots that already hold \`item\` with fewer than \`max_stack\`, in order;
2. then fill empty slots, in order, with stacks of at most \`max_stack\`.

Example: with \`slots = [["potion", 8], None, ["sword", 1], None]\`, \`add_to_inventory(slots, "potion", 7, 10)\` returns \`0\` and leaves \`[["potion", 10], ["potion", 5], ["sword", 1], None]\`.`,
        starter: `def add_to_inventory(slots, item, count, max_stack):
    for i, slot in enumerate(slots):
        if slot is None and count > 0:
            slots[i] = [item, count]             # ignores existing stacks and the stack limit
            count = 0
    return count`,
        solution: `def add_to_inventory(slots, item, count, max_stack):
    for slot in slots:                           # first top up the stacks of the same item
        if count == 0:
            break
        if slot is not None and slot[0] == item and slot[1] < max_stack:
            moved = min(max_stack - slot[1], count)
            slot[1] += moved
            count -= moved
    for i, slot in enumerate(slots):             # then fill empty slots
        if count == 0:
            break
        if slot is None:
            moved = min(max_stack, count)
            slots[i] = [item, moved]
            count -= moved
    return count`,
        hints: ['Use two loops: the first only tops up stacks of the same item, the second only fills empty slots.', 'Each time, move min(room left, count) items, and stop as soon as count reaches 0.', 'An empty slot is replaced with a new list: slots[i] = [item, moved].'],
        explain: `Two passes give the behaviour players expect: items join the stacks they already have before taking a new slot. Changing the list in place is safe here because the loops never add or remove slots, they only fill them; it is adding or removing items while looping that causes trouble. In C# the slots would be a List of a small class or struct with an item and a count.`,
        tests: [
          { name: 'top up, then a new stack', code: 'slots = [["potion", 8], None, ["sword", 1], None]\nassert add_to_inventory(slots, "potion", 7, 10) == 0\nassert slots == [["potion", 10], ["potion", 5], ["sword", 1], None]' },
          { name: 'more than fits', code: 'slots = [None, None]\nassert add_to_inventory(slots, "arrow", 45, 20) == 5\nassert slots == [["arrow", 20], ["arrow", 20]]' },
          { name: 'two partial stacks', code: 'slots = [["arrow", 20], ["arrow", 3]]\nassert add_to_inventory(slots, "arrow", 10, 20) == 0\nassert slots == [["arrow", 20], ["arrow", 13]]', hidden: true },
          { name: 'no room at all', code: 'slots = [["key", 1], ["key", 1]]\nassert add_to_inventory(slots, "gem", 2, 99) == 2\nassert slots == [["key", 1], ["key", 1]]', hidden: true },
          { name: 'stacks are topped up first', code: 'slots = [None, ["coin", 98], None]\nassert add_to_inventory(slots, "coin", 3, 99) == 0\nassert slots == [["coin", 2], ["coin", 99], None]', hidden: true },
          { name: 'an inventory with no slots', code: 'slots = []\nassert add_to_inventory(slots, "map", 1, 1) == 1', hidden: true }
        ]
      }
    ],
    refs: [
      { title: 'List<T> class (.NET API reference)', url: 'https://learn.microsoft.com/en-us/dotnet/api/system.collections.generic.list-1' },
      { title: 'Dictionary<TKey, TValue> class (.NET API reference)', url: 'https://learn.microsoft.com/en-us/dotnet/api/system.collections.generic.dictionary-2', note: 'Includes how lookups by key work' },
      { title: 'Dictionary.TryGetValue (.NET API reference)', url: 'https://learn.microsoft.com/en-us/dotnet/api/system.collections.generic.dictionary-2.trygetvalue' },
      { title: 'List.RemoveAll (.NET API reference)', url: 'https://learn.microsoft.com/en-us/dotnet/api/system.collections.generic.list-1.removeall' }
    ]
  },
  // =====================================================================================
  {
    id: 'cs-inheritance-interfaces',
    branch: 'csharp',
    title: 'Inheritance and Interfaces',
    short: 'Inheritance',
    level: 2,
    minutes: 35,
    prereqs: ['cs-classes'],
    tags: ['inheritance', 'base class', 'derived class', 'virtual', 'override', 'base', 'abstract', 'interface', 'IDamageable', 'polymorphism', 'protected', 'OverlapSphere', 'c#'],
    summary: 'A class can inherit the fields and methods of a base class and override the methods marked virtual, so one call does the right thing for every kind of enemy. An interface such as IDamageable names what a type can do without saying how, so an explosion can damage enemies, barrels and players alike.',
    why: `An explosion should hurt every enemy in range, and the barrels, and the player. You could check for each type in turn, but every new type would mean another check. Inheritance lets several classes share code and replace parts of it, and interfaces let unrelated classes promise the same ability, so the explosion simply calls TakeDamage on whatever it hits. Every Unity script already uses inheritance: it is a MonoBehaviour.`,
    objectives: [
      'Derive a class from a base class, override a virtual method and call the base version with base',
      'Write an interface, implement it in unrelated classes, and find it on an object with TryGetComponent',
      'Choose between a base class, an abstract class and an interface for a game system'
    ],
    sections: [
      { type: 'text', title: 'A class can inherit from another', md: `A **derived class** takes every field and method of its **base class** and adds its own. The base comes after a colon:

\`\`\`csharp
public class Character : MonoBehaviour          // Character inherits from MonoBehaviour
{
    [SerializeField] protected int health = 100;   // protected: this class and its derived classes

    public virtual void TakeDamage(int amount)     // virtual: a derived class may replace it
    {
        health -= amount;
    }
}

public class Knight : Character                    // a Knight is a Character
{
    public override void TakeDamage(int amount)    // replaces the base version for Knights
    {
        base.TakeDamage(Mathf.Max(1, amount - 8)); // armour first, then the shared rules
    }
}
\`\`\`

Code that holds a Character can call TakeDamage without knowing whether it is a Knight: C# runs the version of the object's real type. This is **polymorphism**. Your scripts use inheritance from the start, since \`: MonoBehaviour\` is what makes them components.` },
      { type: 'code', title: 'One call, three behaviours', md: `The same idea in Python, where every method can be overridden. The barrel is not an Enemy at all, but it has a take_damage method too.`, code: `class Enemy:
    def __init__(self, name, health):
        self.name, self.health = name, health
    def take_damage(self, amount):               # C#: public virtual void TakeDamage(int amount)
        self.health -= amount

class Knight(Enemy):                             # C#: public class Knight : Enemy
    def take_damage(self, amount):               # C#: public override void TakeDamage(int amount)
        super().take_damage(max(1, amount - 8))  # C#: base.TakeDamage(...): armour stops 8 points

class Barrel:                                    # not an enemy, but it can be damaged too
    def __init__(self):
        self.name, self.health = "Barrel", 20
    def take_damage(self, amount):
        self.health -= amount

targets = [Enemy("Grunt", 50), Knight("Knight", 50), Barrel()]
for t in targets:
    t.take_damage(10)                            # one call, three behaviours
    print(f"{t.name:<7} health {t.health}")`, after: `The loop makes the same call on all three objects, and each runs its own version: the Grunt loses 10, the Knight only 2 after its armour, and the barrel 10. Python accepts the barrel because it has a take_damage method; C# is stricter and needs the barrel and the enemies to share a type, which is what an interface is for.`, predict: { type: 'mcq', q: 'An explosion calls TakeDamage(10) on a Knight with health 50, whose override takes 8 off every hit with a minimum of 1 before calling the base version. What is its health afterwards?', options: ['48', '40', '42', '49'], answer: 0, explain: '10 - 8 = 2 points get through the armour, and the base version takes them off: 50 - 2 = 48.', expect: ['Knight  health 48'] } },
      { type: 'demo', title: 'Classes and an interface', md: `A small family of classes, an unrelated barrel, and the interface that ties them together for the explosion.`, demo: 'dg-inheritance' },
      { type: 'text', title: 'Interfaces: a promise of an ability', md: `A class can have only one base class, and inheritance only links classes of one family. An **interface** instead names an ability that any class can promise, whatever its family:

\`\`\`csharp
public interface IDamageable
{
    void TakeDamage(int amount);      // no body: each class that implements it decides how
}

public class Barrel : MonoBehaviour, IDamageable   // one base class, then any number of interfaces
{
    public void TakeDamage(int amount) => Destroy(gameObject);
}
\`\`\`

Interface names start with I by convention. An explosion can now damage anything that implements IDamageable, found with \`TryGetComponent(out IDamageable target)\`, without knowing what kind of thing it is.` },
      { type: 'text', title: 'Abstract classes, and which to choose', md: `A class marked **abstract** cannot be added on its own, and its **abstract** methods have no body: every derived class must override them. Use it for shared code that never makes sense alone, such as a Character that is always a Grunt, a Knight or an Archer.

| Choose | When |
| --- | --- |
| a base class | several kinds of one thing share fields and code |
| an abstract base class | the same, but the base on its own would make no sense |
| an interface | unrelated classes share an ability: being damaged, picked up or used |

:::tip
Keep families shallow. In Unity, a new behaviour is often better as another component on the object than as another level of inheritance, and interfaces connect components without tying them into one family.
:::` },
      { type: 'code', title: 'Damage with a base class and an interface', lang: 'csharp', run: false, md: `The whole system. In a project, each MonoBehaviour goes in a file of its own name; IDamageable can live in any file. Physics.OverlapSphere returns every collider within a radius.`, code: `using UnityEngine;

public interface IDamageable
{
    void TakeDamage(int amount);
}

public abstract class Character : MonoBehaviour, IDamageable
{
    [SerializeField] protected int health = 100;

    public virtual void TakeDamage(int amount)
    {
        health -= amount;
        if (health <= 0) Die();
    }

    protected abstract void Die();                 // every kind of character dies its own way
}

public class Grunt : Character
{
    protected override void Die() => Destroy(gameObject);
}

public class Knight : Character
{
    [SerializeField] int armor = 8;

    public override void TakeDamage(int amount) => base.TakeDamage(Mathf.Max(1, amount - armor));
    protected override void Die() => gameObject.SetActive(false);   // kept for a respawn
}

public class Barrel : MonoBehaviour, IDamageable
{
    public void TakeDamage(int amount) => Destroy(gameObject);
}

public class Explosion : MonoBehaviour
{
    [SerializeField] float radius = 4f;
    [SerializeField] int damage = 30;

    public void Explode()
    {
        foreach (Collider hit in Physics.OverlapSphere(transform.position, radius))
        {
            if (hit.TryGetComponent(out IDamageable target))   // an enemy, a barrel or anything else
                target.TakeDamage(damage);
        }
    }
}` },
      { type: 'check', question: { type: 'mcq', q: 'Knight overrides TakeDamage. A variable of type Character holds a Knight. Which version runs when TakeDamage is called through that variable?', options: ["The Knight's override", "Character's version", 'Both, the base first', 'Neither: it does not compile'], answer: 0, explain: 'C# runs the override that belongs to the real type of the object, whatever the type of the variable. That is polymorphism.' } }
    ],
    when: `- Use a base class when several kinds of one thing share fields and code: enemies, weapons, pickups.
- Make it abstract when the base alone makes no sense, and mark the methods each kind must supply as abstract.
- Use an interface when unrelated classes share an ability that other code calls: IDamageable, IInteractable.`,
    pitfalls: `- Forgetting virtual on the base method: without it, a method with the same name in the derived class hides it instead of overriding it.
- Building deep inheritance chains where a separate component would do.
- Forgetting to call base in an override that should keep the shared rules.
- Expecting GetComponent to find an interface on an object whose scripts do not implement it.`,
    takeaways: [
      'A derived class inherits fields and methods; override replaces a virtual method, and base calls the original.',
      'Polymorphism: a call runs the version of the object\'s real type, whatever the variable\'s type.',
      'An interface names an ability; any class, in any family, can implement it, and a class can implement several.',
      'TryGetComponent with an interface type finds whichever component implements it.'
    ],
    quiz: [
      { type: 'mcq', q: 'Which keyword lets a derived class replace a method of its base class?', options: ['override, on a method the base marks virtual', 'new', 'static', 'sealed'], answer: 0, explain: 'The base marks the method virtual (or abstract), and the derived class writes override. new only hides the base method.' },
      { type: 'mcq', q: 'An explosion should damage enemies, barrels and the player: three unrelated classes. What should they share?', options: ['An interface such as IDamageable', 'A static method', 'The same tag', 'A common parent GameObject'], answer: 0, explain: 'An interface lets unrelated classes promise the same method, so the explosion can call it on any of them.' },
      { type: 'tf', q: 'A C# class can have two base classes.', answer: false, explain: 'A class has exactly one base class, but it can implement any number of interfaces.' },
      { type: 'fill', q: 'A Knight with health 50 overrides TakeDamage to subtract 8 armour (at least 1 point gets through) and then calls base.TakeDamage, which subtracts the rest. What is its health after TakeDamage(20)?', answer: ['38'], explain: '20 - 8 = 12 points get through, and 50 - 12 = 38.' },
      { type: 'mcq', q: 'What does base.TakeDamage(amount) do inside Knight.TakeDamage?', options: ['Runs the version from the base class', 'Calls Knight.TakeDamage again', 'Destroys the base class', 'Calls TakeDamage on every Character'], answer: 0, explain: 'base refers to the base class, so the call runs its version of the method, which keeps the shared rules.' },
      { type: 'multi', q: 'Which of these can you do with an abstract class? Select all that apply.', options: ['Declare abstract methods that derived classes must override', 'Put shared fields and code in it', 'Add it on its own to a GameObject', 'Create it with new'], answer: [0, 1], explain: 'An abstract class holds shared code and abstract methods, but it cannot be created or added on its own: only its derived classes can.' }
    ],
    problems: [
      {
        id: 'armor-and-shields',
        title: 'Armour and Shields',
        difficulty: 'medium',
        prompt: `This base class is already defined, together with a function that damages a list of targets:

\`\`\`python
class Unit:
    def __init__(self, health):
        self.health = health

    def take_damage(self, amount):
        """Loses up to amount health, never below 0, and returns the health lost."""
        lost = min(amount, self.health)
        self.health -= lost
        return lost

def explode(targets, amount):
    return sum(t.take_damage(amount) for t in targets)
\`\`\`

Write two derived classes that override \`take_damage\` and call the base version through \`super()\`:

- \`Armored(health, armor)\`: every hit first loses \`armor\` points, but at least 1 point always gets through.
- \`Shielded(health, shield)\`: the shield absorbs damage first and shrinks by what it absorbs; only the rest reaches health.

Both return the health lost. Example: \`Armored(50, 8).take_damage(10)\` returns \`2\`, and \`explode([Unit(50), Armored(50, 8), Shielded(30, 15)], 10)\` returns \`12\`.`,
        prelude: `class Unit:
    def __init__(self, health):
        self.health = health

    def take_damage(self, amount):
        lost = min(amount, self.health)
        self.health -= lost
        return lost


def explode(targets, amount):
    return sum(t.take_damage(amount) for t in targets)`,
        starter: `class Armored(Unit):
    def __init__(self, health, armor):
        super().__init__(health)
        self.armor = armor


class Shielded(Unit):
    def __init__(self, health, shield):
        super().__init__(health)
        self.shield = shield`,
        solution: `class Armored(Unit):
    def __init__(self, health, armor):
        super().__init__(health)
        self.armor = armor

    def take_damage(self, amount):
        return super().take_damage(max(1, amount - self.armor))


class Shielded(Unit):
    def __init__(self, health, shield):
        super().__init__(health)
        self.shield = shield

    def take_damage(self, amount):
        absorbed = min(self.shield, amount)
        self.shield -= absorbed
        return super().take_damage(amount - absorbed)`,
        hints: ['Each override changes the amount and then hands it to super().take_damage, which does the rest and returns the health lost.', 'Armored: max(1, amount - self.armor). Shielded: absorb min(self.shield, amount), shrink the shield, pass on what is left.'],
        explain: `Both overrides only adjust the damage and leave the shared rules (never below 0, return the health lost) to the base class, so those rules live in one place. explode never asks what kind of target it holds: it calls take_damage, and each object runs its own version. In C#, Unit would declare TakeDamage as virtual and both classes would write override.`,
        tests: [
          { name: 'armour stops part of a hit', code: 'a = Armored(50, 8)\nassert a.take_damage(10) == 2\nassert a.health == 48' },
          { name: 'a shield absorbs first', code: 's = Shielded(30, 15)\nassert s.take_damage(10) == 0\nassert s.shield == 5 and s.health == 30\nassert s.take_damage(10) == 5\nassert s.shield == 0 and s.health == 25' },
          { name: 'at least 1 point gets through', code: 'a = Armored(50, 8)\nassert a.take_damage(5) == 1\nassert a.health == 49', hidden: true },
          { name: 'health never goes below 0', code: 'a = Armored(2, 0)\nassert a.take_damage(10) == 2\nassert a.health == 0', hidden: true },
          { name: 'an explosion over mixed targets', code: 'assert explode([Unit(50), Armored(50, 8), Shielded(30, 15)], 10) == 12', hidden: true },
          { name: 'both are kinds of Unit', code: 'assert isinstance(Armored(1, 1), Unit) and isinstance(Shielded(1, 1), Unit)', hidden: true }
        ]
      }
    ],
    refs: [
      { title: 'Inheritance (C# fundamentals, Microsoft Learn)', url: 'https://learn.microsoft.com/en-us/dotnet/csharp/fundamentals/object-oriented/inheritance' },
      { title: 'Interfaces (C# fundamentals)', url: 'https://learn.microsoft.com/en-us/dotnet/csharp/fundamentals/types/interfaces' },
      { title: 'The virtual keyword (C# reference)', url: 'https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/keywords/virtual' },
      { title: 'The abstract keyword (C# reference)', url: 'https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/keywords/abstract' },
      { title: 'Physics.OverlapSphere (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/Physics.OverlapSphere.html' }
    ]
  },
  // =====================================================================================
  {
    id: 'cs-events',
    branch: 'csharp',
    title: 'Events and Delegates',
    short: 'Events',
    level: 2,
    minutes: 35,
    prereqs: ['cs-methods', 'monobehaviour-lifecycle'],
    softPrereqs: ['cs-inheritance-interfaces'],
    tags: ['delegate', 'Action', 'Func', 'event', 'subscribe', 'unsubscribe', 'Invoke', 'UnityEvent', 'lambda', 'observer', 'OnEnable', 'OnDisable', 'MissingReferenceException', 'c#'],
    summary: 'A delegate is a variable that holds methods to call later. A C# event lets other scripts subscribe with += and leave with -=, so a health script can announce a change without knowing who listens. A UnityEvent does the same with listeners chosen in the Inspector. Every subscription needs a matching unsubscribe.',
    why: `When the player takes damage, the health bar, the hurt sound, the camera shake and the score may all need to know. If the health script called each of them, it would have to know about all of them, and every new reaction would mean editing it. With an event, the health script only announces the change, and each interested script subscribes on its own. Scripts stay independent, as long as every subscription is undone when its listener goes away.`,
    objectives: [
      'Declare an event with an Action delegate type, raise it safely, and subscribe and unsubscribe methods',
      'Pair subscriptions in OnEnable with unsubscriptions in OnDisable, and explain what goes wrong without them',
      'Wire a UnityEvent to a method in the Inspector, and choose between a C# event and a UnityEvent'
    ],
    sections: [
      { type: 'text', title: 'Delegates: variables that hold methods', md: `A **delegate** is a variable whose value is a method, or a list of methods, to call later. C# has ready-made delegate types: \`Action\` for a method with no parameters and no result, \`Action<int>\` for one that takes an int, and \`Func<int, bool>\` for one that takes an int and returns a bool.

\`\`\`csharp
Action<int> healthChanged = ShowHealth;   // the variable now holds the method ShowHealth
healthChanged += PlayHurtSound;          // and a second one
healthChanged(80);                       // calls ShowHealth(80), then PlayHurtSound(80)
\`\`\`

The short form \`h => Debug.Log(h)\` is a **lambda**: a method without a name, written where it is needed. It is how RemoveAll in [the collections lesson](#/concept/cs-collections) receives its test.` },
      { type: 'text', title: 'Events: announce, and let others listen', md: `An **event** is a delegate field that other classes may only subscribe to, with +=, and unsubscribe from, with -=. Only the class that declares it can raise it:

\`\`\`csharp
public event Action<int> HealthChanged;      // declared in PlayerHealth

HealthChanged?.Invoke(current);              // raised by PlayerHealth: ?. skips it when nobody listens
\`\`\`

The subscribers run in the order they subscribed. PlayerHealth never learns who they are: adding a camera shake later means writing a new script that subscribes, with no change to PlayerHealth.` },
      { type: 'demo', title: 'One event, many listeners', md: `PlayerHealth raises one event; three scripts it has never heard of react to it.`, demo: 'dg-events' },
      { type: 'code', title: 'Subscribing twice by mistake', md: `A list of methods plays the part of the event's invocation list. Subscribing adds a method to the end; unsubscribing removes the last copy of it.`, code: `handlers = []                         # C#: the invocation list of an event

def update_bar(hp):
    print("  health bar shows", hp)

def play_sound(hp):
    print("  ouch")

handlers.append(update_bar)           # C#: HealthChanged += UpdateBar;
handlers.append(play_sound)           # C#: HealthChanged += PlaySound;
handlers.append(play_sound)           # subscribed a second time by mistake

def raise_event(hp):                  # C#: HealthChanged?.Invoke(hp);
    for handler in list(handlers):
        handler(hp)

print("health drops to 80:")
raise_event(80)
last = len(handlers) - 1 - handlers[::-1].index(play_sound)
del handlers[last]                    # C#: HealthChanged -= PlaySound; removes one of the two
print("health drops to 60:")
raise_event(60)
print("PlaySound still subscribed", handlers.count(play_sound), "time(s)")`, after: `A C# event, like this list, accepts the same method twice and then calls it twice, so the sound played double. One -= removes one copy, and the other stays. Double subscriptions usually come from subscribing in Start or Awake and again in OnEnable; subscribing only in OnEnable and unsubscribing in OnDisable keeps the count at exactly one.`, predict: { type: 'mcq', q: 'PlaySound was subscribed twice to HealthChanged, then unsubscribed once. How many times does it run the next time the event is raised?', options: ['1', '0', '2', '3'], answer: 0, explain: 'Each += adds one copy and each -= removes one, so one copy is left.', expect: ['PlaySound still subscribed 1 time(s)'] } },
      { type: 'text', title: 'Always unsubscribe', md: `An event keeps a reference to every subscriber. When a subscriber is destroyed without unsubscribing, the event still calls it: the method then uses a destroyed object and fails with a MissingReferenceException, and the subscriber's memory is never freed while the event lives. Subscribing in **OnEnable** and unsubscribing in **OnDisable** pairs them exactly, because OnDisable runs when a component is disabled and before it is destroyed.

Raise an event with \`?.Invoke\`: an event with no subscribers is null, and calling it directly would throw a NullReferenceException. On a delegate, ?. is the right tool; the rule against ?. applies only to Unity objects.` },
      { type: 'code', title: 'An event in Unity scripts', lang: 'csharp', run: false, md: `PlayerHealth raises a C# event for code and a UnityEvent for the Inspector. HealthBar subscribes in OnEnable and unsubscribes in OnDisable.`, code: `using System;
using UnityEngine;
using UnityEngine.Events;

public class PlayerHealth : MonoBehaviour
{
    [SerializeField] int maxHealth = 100;
    [SerializeField] UnityEvent onDied;              // listeners chosen in the Inspector
    int current;

    public int MaxHealth => maxHealth;
    public event Action<int> HealthChanged;          // listeners subscribe in code

    void Awake() => current = maxHealth;

    public void TakeDamage(int amount)
    {
        if (current <= 0) return;
        current = Mathf.Max(0, current - amount);
        HealthChanged?.Invoke(current);              // ?. skips the call when nobody listens
        if (current == 0)
            onDied.Invoke();
    }
}

public class HealthBar : MonoBehaviour
{
    [SerializeField] PlayerHealth player;

    void OnEnable()  => player.HealthChanged += Show;   // subscribe
    void OnDisable() => player.HealthChanged -= Show;   // and always unsubscribe

    void Show(int health) => Debug.Log("Health bar: " + health);
}` },
      { type: 'text', title: 'UnityEvent: listeners chosen in the Inspector', md: `A **UnityEvent** is an event the Inspector can edit. A serialized UnityEvent field shows a list in which you pick an object and one of its methods, with no code: a door that opens a gate, a button that starts a level, a trigger that plays a cutscene. \`onDied.Invoke()\` calls every listener in the list, and code can add more with \`AddListener\`.

| | C# event | UnityEvent |
| --- | --- | --- |
| Listeners added | in code, with += | in the Inspector, or in code with AddListener |
| Visible in the editor | no | yes |
| Cost of raising it | small | larger |
| Best for | scripts that react in code | designers wiring a scene together |` },
      { type: 'image', title: 'A UnityEvent in the Inspector', src: 'assets/images/unity/cs-events-unityevent.png', alt: 'The Inspector of a Player with the Player Health script, whose On Died list holds one listener: Runtime Only, the GameOverScreen object and the method GameObject.SetActive with its box ticked', after: `Each row of the On Died list is one listener: when it runs (Runtime Only means in Play mode only), the object, here the GameOverScreen, and the method to call on it, GameObject.SetActive, with the ticked box as its argument, true. The + and - buttons add and remove rows.` },
      { type: 'check', question: { type: 'mcq', q: 'A HealthBar subscribes to HealthChanged in OnEnable. Where should it unsubscribe?', options: ['OnDisable', 'Start', 'Update', 'Nowhere: Unity unsubscribes it'], answer: 0, explain: 'OnDisable runs whenever the component is disabled and before it is destroyed, so it undoes exactly what OnEnable did.' } }
    ],
    when: `- Use a C# event when one script announces something that any number of other scripts may react to: damage, death, a score change.
- Use a UnityEvent when designers should connect reactions in the Inspector: doors, buttons, triggers.
- Subscribe in OnEnable and unsubscribe in OnDisable, in every listener.`,
    pitfalls: `- Forgetting to unsubscribe: destroyed listeners keep being called and fail with a MissingReferenceException.
- Subscribing in both Start and OnEnable, so the method runs twice per event.
- Calling an event without ?. when it may have no subscribers: a NullReferenceException.
- Raising an event from inside one of its own listeners, which can start an endless chain.`,
    takeaways: [
      'A delegate holds methods to call later; Action and Func are the ready-made delegate types.',
      'An event lets other classes subscribe with += and unsubscribe with -=; only its own class raises it, with ?.Invoke.',
      'The same method subscribed twice runs twice; each -= removes one copy.',
      'Subscribe in OnEnable and unsubscribe in OnDisable; use a UnityEvent when the wiring belongs in the Inspector.'
    ],
    quiz: [
      { type: 'fill', q: 'Which delegate type fits a method that takes an int and returns nothing? Write the type as it would appear in a field declaration.', answer: ['Action<int>', 'System.Action<int>', 'Action <int>'], explain: 'Action<int> takes one int and returns nothing. Func types return a value: Func<int> returns an int, and Func<int, bool> takes an int and returns a bool.' },
      { type: 'mcq', q: 'What does HealthChanged?.Invoke(50) do when nothing has subscribed to HealthChanged?', options: ['Nothing: ?. skips the call', 'Throws a NullReferenceException', 'Calls every MonoBehaviour', 'Waits until something subscribes'], answer: 0, explain: 'An event with no subscribers is null, and ?. skips the call on null. Without ?. the call would throw.' },
      { type: 'tf', q: 'After Changed += Log; Changed += Log; Changed -= Log;, the method Log is still subscribed once.', answer: true, explain: 'Each += adds one copy and each -= removes one, so one copy remains.' },
      { type: 'mcq', q: 'A listener is destroyed without unsubscribing, and then the event is raised. What is the likely result?', options: ['A MissingReferenceException from the method of the destroyed listener', 'Nothing: destroyed objects unsubscribe themselves', 'The event is destroyed as well', 'The game freezes'], answer: 0, explain: 'The event still holds the method and calls it, and the method then touches a destroyed object.' },
      { type: 'mcq', q: 'A designer wants a door to switch on a light when it opens, without writing code. What should the door script offer?', options: ['A UnityEvent field', 'A C# event', 'A static method', 'A tag'], answer: 0, explain: 'A serialized UnityEvent shows in the Inspector, where the designer can pick the light and the method to call.' },
      { type: 'order', q: 'Put these in the order they happen for a HealthBar that listens to PlayerHealth.', items: ['OnEnable: HealthChanged += Show', 'PlayerHealth raises HealthChanged', 'Show runs with the new health', 'OnDisable: HealthChanged -= Show'], explain: 'The listener subscribes when it is enabled, reacts each time the event is raised, and unsubscribes when it is disabled or destroyed.' }
    ],
    problems: [
      {
        id: 'event-invocation-list',
        title: 'An Event in Python',
        difficulty: 'medium',
        prompt: `Write a class \`Event\` that behaves like a C# event:

- \`subscribe(handler)\` adds a function to the end of the list, even if it is already there;
- \`unsubscribe(handler)\` removes the most recently added copy of that function, and does nothing if it is not there;
- \`invoke(*args)\` calls every subscribed function with \`args\`, in the order they were added; it works on a copy of the list taken when it starts, so a function that unsubscribes another during the call does not stop that one from running this time;
- \`count\` is a property: the number of subscriptions.

Example: subscribing \`ouch\` twice and invoking calls it twice; after one \`unsubscribe(ouch)\`, \`count\` is 1.`,
        starter: `class Event:
    def __init__(self):
        self.handlers = []

    @property
    def count(self):
        return len(self.handlers)

    def subscribe(self, handler):
        if handler not in self.handlers:         # C# allows the same handler twice
            self.handlers.append(handler)

    def unsubscribe(self, handler):
        self.handlers.remove(handler)            # fails when the handler is not there

    def invoke(self, *args):
        for handler in self.handlers:
            handler(*args)`,
        solution: `class Event:
    def __init__(self):
        self.handlers = []

    @property
    def count(self):
        return len(self.handlers)

    def subscribe(self, handler):
        self.handlers.append(handler)

    def unsubscribe(self, handler):
        for i in range(len(self.handlers) - 1, -1, -1):
            if self.handlers[i] == handler:
                del self.handlers[i]
                return

    def invoke(self, *args):
        for handler in list(self.handlers):
            handler(*args)`,
        hints: ['subscribe simply appends: duplicates are allowed.', 'To remove the most recent copy, search from the end of the list towards the start, delete the first match, and stop.', 'list(self.handlers) makes the copy that invoke walks over.'],
        explain: `These are the rules of C# multicast delegates: duplicates are allowed, -= removes the last matching subscription and is harmless when there is none, and raising an event calls the subscribers that were there when it started. The copy matters in practice: a listener that unsubscribes itself, or another listener, in the middle of an event must not change who hears the event that is already under way.`,
        tests: [
          { name: 'subscribers run in order', code: 'log = []\ne = Event()\ne.subscribe(lambda v: log.append("bar " + str(v)))\ne.subscribe(lambda v: log.append("sound"))\ne.invoke(80)\nassert log == ["bar 80", "sound"]' },
          { name: 'twice in, once out', code: 'log = []\ndef ouch(v):\n    log.append("ouch")\ne = Event()\ne.subscribe(ouch)\ne.subscribe(ouch)\ne.invoke(1)\nassert log == ["ouch", "ouch"]\ne.unsubscribe(ouch)\nassert e.count == 1' },
          { name: 'unsubscribing something that is not there', code: 'e = Event()\ne.unsubscribe(print)\nassert e.count == 0', hidden: true },
          { name: 'the most recent copy goes', code: 'log = []\ndef a(v):\n    log.append("a")\ndef b(v):\n    log.append("b")\ne = Event()\ne.subscribe(a)\ne.subscribe(b)\ne.subscribe(a)\ne.unsubscribe(a)\ne.invoke(0)\nassert log == ["a", "b"]', hidden: true },
          { name: 'a change during invoke waits for the next one', code: 'log = []\ne = Event()\ndef second(v):\n    log.append("second")\ndef first(v):\n    log.append("first")\n    e.unsubscribe(second)\ne.subscribe(first)\ne.subscribe(second)\ne.invoke(0)\nassert log == ["first", "second"]\ne.invoke(0)\nassert log == ["first", "second", "first"]', hidden: true }
        ]
      }
    ],
    refs: [
      { title: 'Delegates (C# programming guide, Microsoft Learn)', url: 'https://learn.microsoft.com/en-us/dotnet/csharp/programming-guide/delegates/' },
      { title: 'Events (C# programming guide)', url: 'https://learn.microsoft.com/en-us/dotnet/csharp/programming-guide/events/' },
      { title: 'Action<T> delegate (.NET API reference)', url: 'https://learn.microsoft.com/en-us/dotnet/api/system.action-1' },
      { title: 'UnityEvent (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/Events.UnityEvent.html' },
      { title: 'Inspector-configurable custom events (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/unity-events.html' }
    ]
  },
  // =====================================================================================
  {
    id: 'coroutines',
    branch: 'csharp',
    title: 'Coroutines and Awaitable',
    short: 'Coroutines',
    level: 2,
    minutes: 35,
    prereqs: ['monobehaviour-lifecycle'],
    tags: ['coroutine', 'IEnumerator', 'yield return', 'StartCoroutine', 'StopCoroutine', 'WaitForSeconds', 'WaitForSecondsRealtime', 'WaitUntil', 'yield return null', 'Awaitable', 'async', 'await', 'destroyCancellationToken', 'timer'],
    summary: 'A coroutine is a method that can pause with yield return and continue in a later frame, so one piece of code can spread a countdown, a fade or a spawn wave over time. WaitForSeconds resumes on the first frame after the wait, so the real delay is rounded up to whole frames. Unity 6 also offers async methods with Awaitable.',
    why: `Many game actions take time: a door opens over a second, a countdown ticks once per second, a wave spawns an enemy every half second. Timers in Update can do this, but they split one sequence over many variables. A coroutine writes the sequence as plain code that pauses and continues, and Unity 6's Awaitable does the same with async and await. Both continue only at frame boundaries, which decides how exact their timing is.`,
    objectives: [
      'Write and start a coroutine that waits with WaitForSeconds and yield return null, and stop it',
      'Predict in which frame a coroutine resumes, and explain why a loop of waits drifts',
      'Write the same sequence as an async method with Awaitable, and stop it safely when its object is destroyed'
    ],
    sections: [
      { type: 'text', title: 'A method that can pause', md: `A **coroutine** is a method that returns \`IEnumerator\` and pauses at each \`yield return\`. Unity resumes it later, on the line after the yield, with its local variables as it left them:

\`\`\`csharp
IEnumerator CountDown()
{
    for (int n = 3; n > 0; n--)
    {
        Debug.Log(n);
        yield return new WaitForSeconds(1f);   // pause; continue at least 1 s later
    }
    Debug.Log("Go");
}

void Start() => StartCoroutine(CountDown());
\`\`\`

| Yield | Continues |
| --- | --- |
| \`yield return null;\` | in the next frame, after Update |
| \`yield return new WaitForSeconds(t);\` | on the first frame at least t seconds later, in game time |
| \`yield return new WaitForSecondsRealtime(t);\` | the same in real time, whatever Time.timeScale is |
| \`yield return new WaitUntil(() => doorOpen);\` | on the first frame in which the condition is true |
| \`yield return StartCoroutine(Other());\` | once the other coroutine has finished |
:::where Symbols in this table
t — the time to wait, in seconds
:::` },
      { type: 'code', title: 'A coroutine is a generator', md: `Python generators pause at yield exactly as C# coroutines do. This sample plays the part of Unity: a frame every 0.1 s, and the coroutine continues on the first frame at or after its wake time.`, code: `FRAME = 0.1                               # a frame every 0.1 s, so the numbers stay short

def blink(times):                         # C#: IEnumerator Blink(int times)
    for i in range(times):
        print(f"  t = {now:.1f} s: light on")
        yield 0.25                        # C#: yield return new WaitForSeconds(0.25f);
        print(f"  t = {now:.1f} s: light off")
        yield None                        # C#: yield return null;  (wait for the next frame)

now = 0.0
routine = blink(2)                        # C#: StartCoroutine(Blink(2));
wake_at = 0.0
for frame in range(10):
    now = frame * FRAME
    if routine is not None and now >= wake_at - 1e-9:
        try:
            wait = next(routine)          # run until the next yield
            wake_at = now + (wait if wait is not None else FRAME)
        except StopIteration:
            print(f"  t = {now:.1f} s: finished")
            routine = None`, after: `The light goes off at 0.3 s, not at 0.25 s: no frame starts at 0.25 s, so the coroutine continues in the next one. yield None, like yield return null, waits exactly one frame. Two blinks of 0.25 s therefore take 0.8 s here.`, predict: { type: 'mcq', q: 'Frames start every 0.1 s. At t = 0.0 s a coroutine runs yield return new WaitForSeconds(0.25f). When does it continue?', options: ['At 0.3 s', 'At 0.25 s', 'At 0.2 s', 'At 0.35 s'], answer: 0, explain: 'A coroutine can only continue at a frame. The first frame at or after 0.25 s starts at 0.3 s.', expect: ['t = 0.3 s: light off'] } },
      { type: 'demo', title: 'Step through a coroutine', md: `A countdown from 2 that waits between numbers, with frames slowed down so that each one can be seen. Change the frame time and the wait, then step through.`, demo: 'walk-coroutine' },
      { type: 'chart', title: 'How long WaitForSeconds(0.25f) really waits', md: `The real wait at steady frame rates from 10 to 144 frames per second, computed with exact fractions.`, chart: { kind: 'line', x: [10, 15, 20, 24, 30, 40, 50, 60, 72, 90, 120, 144], series: [{ name: 'Real wait', y: [0.3, 0.2667, 0.25, 0.25, 0.2667, 0.25, 0.26, 0.25, 0.25, 0.2556, 0.25, 0.25] }], xLabel: 'Frames per second', yLabel: 'Real wait (s)', yMin: 0.2, yMax: 0.32, hlines: [{ y: 0.25, label: 'requested: 0.25 s' }] }, after: `The wait is rounded up to a whole number of frames, so it is never shorter than asked and at most one frame longer: 0.3 s at 10 frames per second, 0.2667 s at 15 and at 30. When 0.25 s is a whole number of frames, as at 60, it comes out exact; in Unity, Time.time is a float, so even those can come out one frame long. Numbers from tools/charts/coroutine_wait.py.` },
      { type: 'check', question: { type: 'mcq', q: 'At 15 frames per second, each WaitForSeconds(0.25f) lasts 4 frames. How long do 40 such waits in a row take?', options: ['About 10.7 s', 'Exactly 10 s', 'About 9.3 s', 'About 12 s'], answer: 0, explain: '4 frames at 15 frames per second last 0.2667 s, and 40 × 0.2667 = 10.67 s: the rounding adds up.' } },
      { type: 'text', title: 'Timers that do not drift', md: `Because every wait is rounded up to a frame, a loop of waits drifts: 40 waits of 0.25 s take 10.67 s at 15 frames per second. For a clock that must stay accurate, keep the time of the next tick, add the interval to it (\`nextTick += 0.25f;\`) and compare it with \`Time.time\` in Update, or wait for \`nextTick - Time.time\` seconds. Each tick may still land a little late, but the lateness no longer adds up.` },
      { type: 'text', title: 'Starting and stopping', md: `- \`StartCoroutine(CountDown())\` starts a coroutine and returns a \`Coroutine\` handle. \`StopCoroutine(handle)\` stops that one, and \`StopAllCoroutines()\` stops every coroutine the script started.
- Coroutines belong to the MonoBehaviour that started them. They stop when its GameObject is deactivated or destroyed, but keep running when only the component is disabled.
- A coroutine runs on the main thread, between the rest of each frame's work. It is not a separate thread: a long loop without a yield still freezes the game.` },
      { type: 'code', title: 'A countdown as a coroutine', lang: 'csharp', run: false, md: `The handle from StartCoroutine lets another method stop the countdown early.`, code: `using System.Collections;
using UnityEngine;

public class Countdown : MonoBehaviour
{
    [SerializeField] int from = 3;
    Coroutine running;

    void Start()
    {
        running = StartCoroutine(CountDown());
    }

    IEnumerator CountDown()
    {
        for (int n = from; n > 0; n--)
        {
            Debug.Log(n);
            yield return new WaitForSeconds(1f);     // continues on the first frame at least 1 s later
        }
        Debug.Log("Go");
        running = null;
    }

    public void Cancel()
    {
        if (running != null) StopCoroutine(running);
    }
}` },
      { type: 'text', title: 'Awaitable: async and await', md: `Unity 6 adds **Awaitable**, which lets an \`async\` method wait with \`await\` instead of \`yield return\`:

| Coroutine | Awaitable |
| --- | --- |
| \`IEnumerator Run()\` | \`async Awaitable Run()\`, or \`async void Start()\` |
| \`yield return null;\` | \`await Awaitable.NextFrameAsync();\` |
| \`yield return new WaitForSeconds(1f);\` | \`await Awaitable.WaitForSecondsAsync(1f);\` |
| stops when its GameObject is deactivated or destroyed | keeps going unless it is cancelled |

An async method can also return a value, which a coroutine cannot. The catch is the last row: pass \`destroyCancellationToken\` to each wait, so that the method stops when its object is destroyed instead of carrying on with a missing object. Unity's manual adds that Awaitable is usually cheaper than an iterator coroutine.` },
      { type: 'code', title: 'The countdown with Awaitable', lang: 'csharp', run: false, md: `When the object is destroyed during a wait, the wait throws an OperationCanceledException, which the method catches to stop quietly.`, code: `using System;
using UnityEngine;

public class CountdownAsync : MonoBehaviour
{
    [SerializeField] int from = 3;

    async void Start()
    {
        try
        {
            for (int n = from; n > 0; n--)
            {
                Debug.Log(n);
                await Awaitable.WaitForSecondsAsync(1f, destroyCancellationToken);
            }
            Debug.Log("Go");
        }
        catch (OperationCanceledException)
        {
            // the object was destroyed while waiting: stop quietly
        }
    }
}` }
    ],
    when: `- Use a coroutine or an async method for sequences over time: countdowns, fades, spawn waves, a door that opens and closes.
- Use yield return null to spread heavy work over several frames, a slice per frame.
- Use a timer in Update, or keep the time of the next tick, when the timing must not drift over many repeats.`,
    pitfalls: `- Expecting WaitForSeconds to be exact: it ends on the first frame after the wait, up to one frame late, and loops of waits drift.
- Disabling the component and expecting its coroutines to stop: deactivate the GameObject or call StopCoroutine.
- Letting an async method run on after its object is destroyed: pass destroyCancellationToken.
- Starting the same coroutine again every frame from Update, so that many copies run at once.`,
    takeaways: [
      'A coroutine returns IEnumerator, pauses at yield return, and continues in a later frame with its local variables intact.',
      'WaitForSeconds continues on the first frame at least that long after the yield; the real wait is rounded up to whole frames.',
      'Coroutines stop with StopCoroutine, StopAllCoroutines, or when their GameObject is deactivated or destroyed.',
      'Awaitable gives the same pauses with async and await; pass destroyCancellationToken so they stop with their object.'
    ],
    quiz: [
      { type: 'mcq', q: 'What return type does a coroutine method have?', options: ['IEnumerator', 'void', 'Coroutine', 'float'], answer: 0, explain: 'A coroutine returns IEnumerator and uses yield return. StartCoroutine returns a Coroutine handle, but the method itself returns IEnumerator.' },
      { type: 'mcq', q: 'Which statement makes a coroutine continue in the next frame?', options: ['yield return null;', 'yield break;', 'return null;', 'StopCoroutine(this);'], answer: 0, explain: 'yield return null pauses for one frame. yield break ends the coroutine, and return null does not compile in an iterator method.' },
      { type: 'fill', q: 'Frames start every 0.04 s. A coroutine runs yield return new WaitForSeconds(0.1f) at t = 0. At what time, in seconds, does it continue?', answer: ['0.12', '.12'], explain: 'Frames start at 0, 0.04, 0.08 and 0.12 s. The first one at or after 0.1 s is at 0.12 s.' },
      { type: 'tf', q: 'Disabling the component that started a coroutine stops the coroutine.', answer: false, explain: 'Coroutines keep running when only the component is disabled. Deactivating or destroying the GameObject stops them, and so do StopCoroutine and StopAllCoroutines.' },
      { type: 'mcq', q: 'Which line waits exactly one frame in an async method?', options: ['await Awaitable.NextFrameAsync();', 'await Awaitable.WaitForSecondsAsync(1f);', 'yield return null;', 'await Awaitable.BackgroundThreadAsync();'], answer: 0, explain: 'NextFrameAsync resumes on the next frame. yield return null does the same, but only in a coroutine.' },
      { type: 'multi', q: 'Which of these stop a running coroutine? Select all that apply.', options: ['StopCoroutine(handle)', 'StopAllCoroutines()', 'Destroying its GameObject', 'Setting enabled = false on its script'], answer: [0, 1, 2], explain: 'Stopping it directly, stopping all of them, or destroying the GameObject ends it. Disabling the script alone does not.' }
    ],
    problems: [
      {
        id: 'coroutine-resume-times',
        title: 'When Does the Coroutine Continue?',
        difficulty: 'medium',
        prompt: `A coroutine starts in the frame at time 0 and yields a series of waits, in whole milliseconds. Frames start every \`frame_ms\` milliseconds: at 0, \`frame_ms\`, \`2 * frame_ms\`, and so on. Each yield happens in the frame where the coroutine is running at that moment:

- a wait of \`w\` greater than 0 (\`WaitForSeconds\`) continues on the first frame whose time is at least the yield time plus \`w\`;
- a wait of 0 (\`yield return null\`) continues on the next frame.

Write \`resume_times(waits_ms, frame_ms)\` that returns the list of times at which the coroutine continues, one per wait.

Example: \`resume_times([250, 0, 250], 100)\` returns \`[300, 400, 700]\`: the first wait ends at 250 and continues at 300, the null wait continues at 400, and the last wait ends at 650 and continues at 700.`,
        starter: `def resume_times(waits_ms, frame_ms):
    times = []
    now = 0
    for wait in waits_ms:
        now += wait                                  # as if a frame came exactly when the wait ends
        times.append(now)
    return times`,
        solution: `def resume_times(waits_ms, frame_ms):
    times = []
    now = 0
    for wait in waits_ms:
        wake = now + wait if wait > 0 else now + frame_ms
        now = -(-wake // frame_ms) * frame_ms        # the first frame at or after wake
        times.append(now)
    return times`,
        hints: ['Keep the time of the frame the coroutine is in: it starts at 0, and each resume moves it.', 'The first frame at or after a time is that time divided by frame_ms, rounded up, times frame_ms. In Python, -(-a // b) rounds a / b up for whole numbers.'],
        explain: `Each wait starts from the frame where the coroutine yielded, not from the moment the previous wait would ideally have ended, so every wait carries its own rounding up to a frame and the delays add up. That is the drift the lesson's chart shows, and the reason a clock should compute each tick from a fixed schedule.`,
        tests: [
          { call: 'resume_times([250, 0, 250], 100)', expect: '[300, 400, 700]' },
          { call: 'resume_times([200], 100)', expect: '[200]' },
          { name: 'null waits, one frame each', call: 'resume_times([0, 0, 0], 16)', expect: '[16, 32, 48]', hidden: true },
          { name: 'a wait that is not a whole number of frames', call: 'resume_times([100], 30)', expect: '[120]', hidden: true },
          { name: 'no waits', call: 'resume_times([], 20)', expect: '[]', hidden: true },
          { name: 'drift over four waits', call: 'resume_times([250, 250, 250, 250], 40)', expect: '[280, 560, 840, 1120]', hidden: true }
        ]
      }
    ],
    refs: [
      { title: 'Write and run coroutines (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/Coroutines.html' },
      { title: 'MonoBehaviour.StartCoroutine (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/MonoBehaviour.StartCoroutine.html' },
      { title: 'WaitForSeconds (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/WaitForSeconds.html', note: 'Why the real wait can be longer than asked' },
      { title: 'Awaitable (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/Awaitable.html' },
      { title: 'Introduction to asynchronous programming with Awaitable (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/async-awaitable-introduction.html' }
    ]
  },

  // =====================================================================================
  {
    id: 'code-architecture',
    branch: 'csharp',
    title: 'How Scripts Find Each Other',
    short: 'Script architecture',
    level: 2,
    minutes: 50,
    prereqs: ['cs-events', 'scriptable-objects', 'scenes'],
    softPrereqs: ['cs-inheritance-interfaces'],
    tags: ['architecture', 'references', 'dependencies', 'SerializeField', 'GetComponent', 'FindAnyObjectByType', 'FindWithTag', 'FindFirstObjectByType', 'singleton', 'Instance', 'DontDestroyOnLoad', 'static', 'events', 'UnityEvent', 'event channel', 'ScriptableObject', 'runtime set', 'service locator', 'dependency injection', 'bootstrap scene', 'additive scenes', 'RuntimeInitializeOnLoadMethod', 'Enter Play Mode Settings', 'domain reload', 'Awake', 'OnEnable', 'Start', 'DefaultExecutionOrder', 'Script Execution Order', 'circular dependency', 'manager'],
    summary: 'Every script that uses another one needs a way to reach it. There are eight common ways, from a reference dragged in the Inspector to an event that nobody has to find, and each fits a different distance between the scripts. Managers that live for the whole game need a safe singleton or a bootstrap scene, and the order in which they start matters as soon as one of them reads another in Awake.',
    why: `A first game holds a dozen scripts that find each other however works. By the time it holds a hundred, every find, every static Instance and every reference dragged in the Inspector is a thread that can break: a scene that will not start on its own, a manager that is missing on one run and fine on the next, a test that cannot run without the whole game. Choosing on purpose how scripts reach each other keeps a growing game easy to change.`,
    objectives: [
      'Pick between Inspector references, GetComponent, a find at the start, a singleton, events, ScriptableObject event channels, a service locator and dependency injection for a given pair of scripts',
      'Write a singleton that refuses duplicates, survives scene loads and resets its statics when domain reload is off, and choose where long-lived managers live',
      'Work out a start-up order from which managers need which, and recognise a circle of needs that no execution order can fix'
    ],
    sections: [
      { type: 'text', title: 'Near or far: who needs whom', md: `Almost every script uses another one: the health bar reads the player's health, an enemy asks where the player is, the pause menu tells the game manager to pause. How a script reaches the other one depends mostly on how far apart they are:

- **On the same GameObject**, such as a movement script and its Rigidbody.
- **In the same scene or prefab**, such as a door and the switch that opens it.
- **In different scenes, or alive for the whole game**, such as an audio manager that every level uses.

The further apart, the more the choice matters. A reference that is easy to set between two components of one object cannot be dragged from one scene to another, and a global that is handy for one manager becomes a tangle when every script reaches for every other one.` },
      { type: 'demo', title: 'Eight ways to reach a script', demo: 'dg-script-links' },
      { type: 'text', title: 'Eight ways, and when to pick each', md: `Every common way for one script to reach another, from the nearest to the most general:

| Way | How | Pick it when |
| --- | --- | --- |
| **A reference in the Inspector** | a \`[SerializeField]\` field, filled by dragging | both objects are in the same scene or prefab: the default choice |
| **GetComponent, cached** | \`GetComponent<Rigidbody>()\` once in Awake, kept in a field | the other component is on the same GameObject |
| **A find at the start** | \`FindAnyObjectByType<T>()\` or \`GameObject.FindWithTag("Player")\` once, in Start | the other object is created while the game runs, or lives in another scene; never in Update, because it searches every object |
| **A singleton** | a static \`Instance\` set by the one copy of a manager | one manager for the whole game, used from many places, such as audio or saves |
| **C# events and UnityEvents** | the sender raises an event and listeners subscribe | the sender should not know who reacts: the player dies, and the HUD, the music and the camera each react |
| **A ScriptableObject event channel** | an event kept in an asset, raised and heard by scripts that reference the asset | sender and listeners live in different scenes or prefabs, and the wiring should show in the Inspector |
| **A service locator** | a central list of services, looked up by type | many scripts need a service, and tests should be able to put a stand-in in its place |
| **Dependency injection** | a framework hands every object what it needs | large projects and teams; Unity has none built in, and packages such as VContainer and Extenject provide one |

Unity 6.4 marks \`FindFirstObjectByType\` as obsolete, because the order it relied on is going away: use \`FindAnyObjectByType\` when any one copy will do, which is nearly always. For the same reason, \`FindObjectsByType\` with a sort mode is obsolete; its versions without one stay.

A ScriptableObject can also hold a **runtime set**: a list that every enemy adds itself to in OnEnable and removes itself from in OnDisable, so a wave spawner or a minimap reads the list instead of searching the scene.` },
      { type: 'text', title: 'Singletons done safely', md: `A **singleton** is a class with exactly one live copy, reachable from anywhere through a static field. It is the quickest way to reach a manager, and the most overused: every script that calls \`AudioManager.Instance\` depends on it, and a scene cannot run without it. Keep singletons for the few managers that truly exist once, and follow three rules:

- **Refuse duplicates.** Loading a scene that also contains the manager creates a second copy. The newcomer sees that \`Instance\` is already set and destroys itself.
- **Survive scene loads when needed.** \`DontDestroyOnLoad(gameObject)\` moves the manager into a scene of its own that is never unloaded. It works only on a root GameObject, not on a child.
- **Reset statics when domain reload is off.** Under *Edit > Project Settings > Editor*, the **Enter Play Mode Settings** can skip reloading the scripts (Reload Scene only, or Do not reload Domain or Scene), so Play mode starts much faster. Static fields then keep their values from the last run: \`Instance\` still points at a destroyed manager, and static events still call last run's listeners. A static method marked \`[RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.SubsystemRegistration)]\` runs before the first scene in every run and can set them back.

[The game state lesson](#/concept/game-state-saving) builds its game manager this way.` },
      { type: 'code', title: 'A singleton that is safe', lang: 'csharp', run: false, md: `An audio manager for the whole game. The attribute at the top makes its Awake run before ordinary scripts, so it is ready when they look for it.`, code: `// AudioManager.cs: one copy for the whole game, reachable as AudioManager.Instance
using UnityEngine;

[DefaultExecutionOrder(-100)]                         // its Awake runs before ordinary scripts
public class AudioManager : MonoBehaviour
{
    public static AudioManager Instance { get; private set; }

    [SerializeField] AudioSource musicSource;

    void Awake()
    {
        if (Instance != null && Instance != this)
        {
            Destroy(gameObject);                      // a second copy from another scene: keep the first
            return;
        }
        Instance = this;
        DontDestroyOnLoad(gameObject);                // stays when the next scene loads
    }

    void OnDestroy()
    {
        if (Instance == this) Instance = null;        // nobody reaches a destroyed manager
    }

    // Runs before the first scene in every Play mode run, even when domain reload is off
    [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.SubsystemRegistration)]
    static void ResetStatics() => Instance = null;

    public void PlayMusic(AudioClip clip)
    {
        if (musicSource.clip == clip) return;         // already playing: do not restart it
        musicSource.clip = clip;
        musicSource.Play();
    }
}` },
      { type: 'text', title: 'Event channels in assets', md: `A C# event, as in [the events lesson](#/concept/cs-events), needs each listener to find the sender before it can subscribe. A **ScriptableObject event channel** keeps the event in an asset instead, as in [the ScriptableObjects lesson](#/concept/scriptable-objects). The sender and the listeners each reference the same asset in the Inspector, and none of them needs to know that the others exist. The player in the level scene raises PlayerDied; the game-over screen in the UI scene and the music in the bootstrap scene listen. Point a field at another asset, and the wiring changes with no new code.

The price: the links live in Inspector fields, so following them means clicking through objects, and an asset keeps its subscribers until they unsubscribe, so OnEnable and OnDisable must always come in pairs. Unity's free e-book on modular game architecture with ScriptableObjects describes the pattern in detail.` },
      { type: 'code', title: 'An event channel and its listener', lang: 'csharp', run: false, md: `Three files. Create the asset with *Assets > Create > Events > Void Event Channel*, name it PlayerDied, and drag it into both scripts' fields.`, code: `// VoidEventChannel.cs: an event that lives in an asset
using System;
using UnityEngine;

[CreateAssetMenu(menuName = "Events/Void Event Channel")]
public class VoidEventChannel : ScriptableObject
{
    public event Action Raised;
    public void Raise() => Raised?.Invoke();
}

// PlayerDeath.cs: on the player, in the level scene
using UnityEngine;

public class PlayerDeath : MonoBehaviour
{
    [SerializeField] VoidEventChannel playerDied;     // the PlayerDied asset

    public void Die()
    {
        playerDied.Raise();                           // whoever listens reacts; the player knows none of them
        gameObject.SetActive(false);
    }
}

// GameOverScreen.cs: on an active object in the UI scene; the panel is a child, hidden at the start
using UnityEngine;

public class GameOverScreen : MonoBehaviour
{
    [SerializeField] VoidEventChannel playerDied;     // the same asset
    [SerializeField] GameObject panel;

    void OnEnable() => playerDied.Raised += Show;
    void OnDisable() => playerDied.Raised -= Show;    // always in pairs
    void Show() => panel.SetActive(true);
}` },
      { type: 'text', title: 'A service locator, and dependency injection', md: `A **service locator** is one static class that holds the game's services by type: the audio, the saves, the input. Scripts ask it for what they need, such as \`Services.Get<IAudio>()\`, instead of naming a concrete manager. Its strength is the interface, as in [the interfaces lesson](#/concept/cs-inheritance-interfaces): a test registers a silent stand-in for IAudio, and the code under test never knows, which [the testing lesson](#/concept/unity-tests) puts to use. Its weakness is a singleton's: a script's needs are hidden in its code, so nothing in the Inspector shows that an enemy needs the audio service until the game runs without one.

**Dependency injection** goes a step further: a framework builds each object and hands it what it needs, usually through a constructor or a method, so the needs are written in one place and checked at start-up. Unity has no injection framework built in, and MonoBehaviours, which Unity creates itself, need the framework's own way of injecting. Packages such as VContainer and Extenject provide it. They pay off in large projects with many programmers, and add more structure than a small game needs.` },
      { type: 'code', title: 'A bootstrap that registers services', lang: 'csharp', run: false, md: `The bootstrap is the only object in the first scene of the build list. It registers the services, then loads the main menu; AudioService is a MonoBehaviour of yours that implements IAudio.`, code: `// Services.cs: a small service locator
using System;
using System.Collections.Generic;
using UnityEngine;

public static class Services
{
    static readonly Dictionary<Type, object> registered = new Dictionary<Type, object>();

    public static void Register<T>(T service) where T : class => registered[typeof(T)] = service;

    public static T Get<T>() where T : class
    {
        if (registered.TryGetValue(typeof(T), out object service)) return (T)service;
        throw new InvalidOperationException(typeof(T).Name + " is not registered: was the bootstrap scene loaded?");
    }

    [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.SubsystemRegistration)]
    static void Clear() => registered.Clear();         // a fresh list in every Play mode run
}

// IAudio.cs: what the game needs from audio, not how it is done
public interface IAudio
{
    void PlaySound(string name);
}

// Bootstrap.cs: in the first scene of the build list
using UnityEngine;
using UnityEngine.SceneManagement;

[DefaultExecutionOrder(-1000)]
public class Bootstrap : MonoBehaviour
{
    [SerializeField] AudioService audioService;       // implements IAudio, on a child of this object

    void Awake()
    {
        DontDestroyOnLoad(gameObject);                // the services outlive every scene
        Services.Register<IAudio>(audioService);
        SceneManager.LoadScene("MainMenu");
    }
}` },
      { type: 'image', title: 'The bootstrap in Play mode', src: 'assets/images/unity/code-architecture-bootstrap-play-mode.png', alt: "The Unity editor in Play mode: the Hierarchy shows two scenes, MainMenu and DontDestroyOnLoad, the second holding Bootstrap and its child Audio, and the Inspector shows the Bootstrap component with its Audio Service field set to Audio.", after: `The scripts above in a scene of their own, called Bootstrap, after Play was pressed in it (in a build it is the first scene in the build list). Awake moved Bootstrap and its child Audio, which holds an Audio Source and the AudioService, into the DontDestroyOnLoad scene, registered the service, and loaded MainMenu, which replaced the bootstrap scene. The Inspector shows the field that links the two objects. [Debug Updater] comes from the Universal Render Pipeline's debugging tools, not from the game.` },
      { type: 'text', title: 'Where managers live', md: `Managers that live for the whole game need a home that every scene can count on. The common ways, with when to pick each:

- **A bootstrap scene first.** The first scene in the build list holds the managers, keeps them with DontDestroyOnLoad, and loads the first real scene. Pick it for most games. Its catch: pressing Play in a level scene in the editor skips it, so the managers are missing; start from the bootstrap scene, or add one of the ways below for testing.
- **Additive scenes.** A Managers scene stays loaded, and levels are loaded and unloaded additively beside it, as in [the scenes lesson](#/concept/scenes). Pick it when the UI or the lighting should also live in scenes of their own.
- **A prefab created before the first scene.** A static method marked \`[RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)]\` loads a Managers prefab from a Resources folder, creates it with Instantiate and keeps it with DontDestroyOnLoad. It works in whichever scene you press Play, which makes testing easy; the catch is that every scene gets the managers, test scenes included.
- **A copy in every scene**, kept single by the duplicate check. Each scene can be played alone, which suits small games, but every new scene must remember to include it.` },
      { type: 'text', title: 'The start-up order', md: `Unity calls Awake and then OnEnable on each object as it loads, and every Start only after every Awake in the scene has run, as [the lifecycle lesson](#/concept/monobehaviour-lifecycle) shows. Between two scripts it promises no order: two managers may run their Awake either way round, and a script's OnEnable can run before another script's Awake. The ways to make start-up safe, from the best:

1. **Need nothing from others in Awake or OnEnable.** Set up the script's own fields in Awake, and read other scripts in Start, when every Awake has run. This alone fixes most start-up bugs.
2. **Give the order explicitly**, when one manager's Awake really needs another: \`[DefaultExecutionOrder(-100)]\` on the class, or a place in the list under *Edit > Project Settings > Script Execution Order*. Lower numbers run earlier.
3. **Start in rounds.** With several managers, list which needs which, and give each round its own value: first the managers that need nothing, then those that need only the first round, and so on.

Rounds fail in one case: a circle. If the save system needs the UI to show a saving icon, the UI needs the audio, and the audio needs the save system for its volume, no order starts any of them, because each waits for another. No setting fixes that. The design has to change, usually so that one of them stops calling the other at start-up and listens to an event instead.` },
      { type: 'code', title: 'Starting managers in rounds', md: `Five managers, and the managers each one reads in its own Awake. The sample groups them into rounds and gives each round a DefaultExecutionOrder value, then tries again after the save system starts to need the UI.`, code: `needs = {                   # each manager, and the managers it reads in its own Awake
    "GameManager": ["SaveSystem", "UIManager"],
    "UIManager": ["InputReader", "AudioManager"],
    "AudioManager": ["SaveSystem"],
    "SaveSystem": [],
    "InputReader": [],
}

def rounds(needs):
    started, result = set(), []
    while len(started) < len(needs):
        ready = sorted(m for m in needs if m not in started and all(n in started for n in needs[m]))
        if not ready:
            return result, sorted(m for m in needs if m not in started)   # they wait for each other
        result.append(ready)
        started.update(ready)
    return result, []

def show(needs):
    order, stuck = rounds(needs)
    for i, group in enumerate(order):
        print(f"[DefaultExecutionOrder({-100 + 10 * i})] on {', '.join(group)}")
    print("never ready:", ", ".join(stuck) if stuck else "none")

show(needs)
print()
needs["SaveSystem"] = ["UIManager"]          # the save system now shows a saving icon
show(needs)`, after: `The first plan starts in four rounds, and the numbers go straight into the attributes. The second has a circle: the save system waits for the UI, the UI for the audio, and the audio for the save system. Only the input reader, which needs nothing, can start, and the game manager is stuck as well, because it waits for two managers in the circle. The fix is in the design: the save system raises a Saving event, and the UI listens and shows its icon. Now the UI needs the save system and not the other way round, and the circle is gone.`, predict: { type: 'mcq', q: 'Once the save system also needs the UI, which managers can still start?', options: ['Only InputReader', 'All five, in a different order', 'None of them', 'InputReader and SaveSystem'], answer: 0, explain: 'SaveSystem, UIManager and AudioManager each wait for another of the three, and GameManager waits for two of them. InputReader needs nothing, so it still starts in the first round.', expect: ['never ready: AudioManager, GameManager, SaveSystem, UIManager'] } },
      { type: 'image', title: 'The rounds in the Script Execution Order settings', src: 'assets/images/unity/code-architecture-execution-order.png', alt: "The Script Execution Order page of the Project Settings, listing InputReader and SaveSystem at -100, AudioManager at -90, UIManager at -80 and GameManager at -70 above the Default Time bar, among entries that came with Unity packages.", after: `The rounds of the sample's first plan, set in *Edit > Project Settings > Script Execution Order* instead of with attributes: the + button adds a script, its number places it, and Apply saves the list. The other entries came with Unity's packages: the EventSystem, TextMeshPro, the Input System's PlayerInput and Cinemachine. Two scripts with the same number, such as InputReader and SaveSystem, still run in no promised order, which is why one round only holds managers that need nothing from each other.` },
      { type: 'demo', title: 'Step through the rounds', demo: 'walk-startup-order' },
      { type: 'check', question: { type: 'tf', q: 'With the right DefaultExecutionOrder values, there is always an order in which each manager\'s Awake runs after the managers it needs.', answer: false, explain: 'Not when the needs form a circle: each manager in it waits for another one in it. Only a change in the design, such as an event instead of a call, breaks the circle.' } }
    ],
    when: `- Drag references in the Inspector whenever both objects are in one scene or prefab, and cache GetComponent in Awake for components on the same object.
- Find an object once, at the start, only when it is created while the game runs or lives in another scene: FindAnyObjectByType or FindWithTag, never in Update.
- Use a singleton for the few managers that exist once for the whole game, with a duplicate check, DontDestroyOnLoad and statics reset for runs without domain reload.
- Raise an event when the sender should not know who reacts, and put it in a ScriptableObject channel when sender and listeners live in different scenes.
- Reach services through a locator, or a dependency-injection package, when tests need stand-ins or a large team needs the needs written down.
- Keep long-lived managers in a bootstrap scene, beside additive scenes, or in a prefab created before the first scene, and read other scripts in Start rather than Awake.`,
    pitfalls: `- A find in Update: a search through every object in the scene, in every frame.
- Reading another manager in Awake or OnEnable, which works on some runs and not others, because the order between scripts is not fixed.
- A singleton with no duplicate check, so loading a scene makes a second copy, or DontDestroyOnLoad on a child object, which does nothing.
- Statics and static events that keep last run's values when domain reload is off: a destroyed Instance, or listeners called twice.
- Subscribing in OnEnable without unsubscribing in OnDisable, which leaves an event channel asset calling destroyed objects.
- FindFirstObjectByType, and FindObjectsByType with a sort mode, which Unity 6.4 marks as obsolete.
- A circle of managers that each need another at start-up, which no execution order can fix.`,
    takeaways: [
      'Pick the way by distance: Inspector references and cached GetComponent nearby, finds and singletons for what is far, events when the sender should not know who listens.',
      'A safe singleton refuses duplicates, survives scene loads with DontDestroyOnLoad, and resets its statics when domain reload is off.',
      'ScriptableObject event channels connect scripts in different scenes through an asset that both reference.',
      'A service locator or dependency injection lets tests swap in stand-ins, at the cost of more structure.',
      'Read other scripts in Start; when an Awake must, order the managers in rounds with DefaultExecutionOrder, and break circles with events.'
    ],
    quiz: [
      { type: 'mcq', q: 'A movement script needs the Rigidbody on its own GameObject. What is the usual way to reach it?', options: ['GetComponent<Rigidbody>() once in Awake, kept in a field', 'FindAnyObjectByType<Rigidbody>() in Update', 'A singleton on the Rigidbody', 'A ScriptableObject event channel'], answer: 0, explain: 'The component is on the same object, so GetComponent finds it directly, and caching it in Awake avoids looking it up every frame. A find would search the whole scene and could return another object\'s Rigidbody.' },
      { type: 'mcq', q: 'The player in the level scene dies, and a game-over screen in a separate UI scene must appear. Which way connects them without either one finding the other?', options: ['A ScriptableObject event channel that both reference', 'Dragging the screen onto the player in the Inspector', 'GetComponent on the player', 'DefaultExecutionOrder on the screen'], answer: 0, explain: 'A reference cannot be dragged from one scene to another, but an asset can be referenced from both. The player raises the channel and the screen listens, and neither knows the other.' },
      { type: 'mcq', q: 'An AudioManager with DontDestroyOnLoad sits in every level scene, and its Awake sets Instance = this with no duplicate check. What happens when the second level loads?', options: ['Two AudioManagers exist, and Instance now points at the new one', 'Unity refuses to load the scene', 'Unity ignores the new copy by itself', 'Unity destroys the first copy'], answer: 0, explain: 'DontDestroyOnLoad keeps the first copy, and the new scene brings its own. Without a check the second Awake overwrites Instance, and both copies play music. The check destroys the newcomer.' },
      { type: 'fill', q: 'Managers A, B, C and D: B needs A, C needs A, and D needs B and C. Started in rounds, how many rounds does it take?', answer: ['3', 'three'], display: '3', explain: 'Round 1: A, which needs nothing. Round 2: B and C, which need only A. Round 3: D.' },
      { type: 'mcq', q: 'Domain reload is off in the Enter Play Mode settings. What happens to a static Instance field when Play mode starts again?', options: ['It keeps last run\'s value, a destroyed object, unless code resets it', 'Unity sets it to null by itself', 'It is saved to disk and loaded again', 'Static fields cannot be used in that mode'], answer: 0, explain: 'Without a domain reload, static fields keep their values between runs. A method marked [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.SubsystemRegistration)] resets them before the first scene loads.' },
      { type: 'tf', q: 'FindAnyObjectByType is a good way for an enemy to reach the player in every Update.', answer: false, explain: 'It searches every loaded object, in every frame. Find the player once in Start, or get the reference from the spawner, and keep it in a field.' }
    ],
    problems: [
      {
        id: 'start-order',
        title: 'An Order for the Managers',
        difficulty: 'medium',
        prompt: `Write \`start_order(needs)\`. \`needs\` is a dictionary from each manager's name to the list of managers that must be set up before it.

Return a list of every manager, in an order where each one comes after all the managers it needs. When several managers are ready at once, take the one that comes first in alphabetical order, then look again. If some managers can never start, because they wait for each other in a circle, return \`None\`.

Example: \`start_order({"Game": ["Save", "UI"], "UI": ["Audio"], "Audio": [], "Save": []})\` returns \`['Audio', 'Save', 'UI', 'Game']\`: Audio and Save are ready first, Audio comes first in the alphabet, and UI is ready once Audio has started.`,
        starter: `def start_order(needs):
    order = []
    for name in sorted(needs):
        for other in needs[name]:         # puts a manager's needs just before it,
            if other not in order:        # but not the needs of those needs
                order.append(other)
        if name not in order:
            order.append(name)
    return order`,
        solution: `def start_order(needs):
    order, started = [], set()
    while len(order) < len(needs):
        ready = [m for m in sorted(needs) if m not in started and all(n in started for n in needs[m])]
        if not ready:
            return None                   # the rest wait for each other
        order.append(ready[0])
        started.add(ready[0])
    return order`,
        hints: ['Keep a set of the managers started so far. A manager is ready when it has not started and every manager it needs has.', 'Take only the first ready manager in alphabetical order, add it, and look again: starting it may make others ready.', 'If no manager is ready while some are left, they are waiting for each other: return None.'],
        explain: `This is the rounds of the lesson, taken one manager at a time, and it is known as a topological sort, an order of a graph's nodes in which every node comes after the nodes it depends on. Looking again after each manager matters: starting one can make others ready, and the alphabetical rule makes the answer the same on every run, which a test needs. When no manager is ready but some are left, the ones left all wait on each other or on a manager that does, which is the circle no execution order can fix.`,
        tests: [
          { call: 'start_order({"Game": ["Save", "UI"], "UI": ["Audio"], "Audio": [], "Save": []})', expect: "['Audio', 'Save', 'UI', 'Game']" },
          { call: 'start_order({"A": ["B"], "B": ["A"]})', expect: 'None' },
          { call: 'start_order({"Input": [], "Audio": []})', expect: "['Audio', 'Input']" },
          { name: 'a chain', call: 'start_order({"D": ["C"], "C": ["B"], "B": ["A"], "A": []})', expect: "['A', 'B', 'C', 'D']", hidden: true },
          { name: 'alphabetical among the ready ones only', call: 'start_order({"Zeta": [], "Alpha": ["Zeta"], "Beta": []})', expect: "['Beta', 'Zeta', 'Alpha']", hidden: true },
          { name: 'a circle behind a chain', call: 'start_order({"Game": ["Save"], "Save": ["UI"], "UI": ["Audio"], "Audio": ["Save"], "Input": []})', expect: 'None', hidden: true },
          { name: 'the managers of the lesson', call: 'start_order({"GameManager": ["SaveSystem", "UIManager"], "UIManager": ["InputReader", "AudioManager"], "AudioManager": ["SaveSystem"], "SaveSystem": [], "InputReader": []})', expect: "['InputReader', 'SaveSystem', 'AudioManager', 'UIManager', 'GameManager']", hidden: true },
          { name: 'no managers', call: 'start_order({})', expect: '[]', hidden: true }
        ]
      }
    ],
    refs: [
      { title: 'Object.FindAnyObjectByType (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/Object.FindAnyObjectByType.html' },
      { title: 'GameObject.FindWithTag (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/GameObject.FindWithTag.html' },
      { title: 'Object.DontDestroyOnLoad (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/Object.DontDestroyOnLoad.html' },
      { title: 'RuntimeInitializeOnLoadMethodAttribute (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/RuntimeInitializeOnLoadMethodAttribute.html' },
      { title: 'Enter Play mode with domain reload disabled (Unity manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/domain-reloading.html' },
      { title: 'Configure Play mode settings (Unity manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/configurable-enter-play-mode.html' },
      { title: 'DefaultExecutionOrder (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/DefaultExecutionOrder.html' },
      { title: 'Script Execution Order settings (Unity manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/class-MonoManager.html' },
      { title: 'Create modular game architecture in Unity with ScriptableObjects (Unity e-book)', url: 'https://unity.com/resources/create-modular-game-architecture-with-scriptable-objects-ebook' }
    ]
  },
  // =====================================================================================
  {
    id: 'jobs-burst',
    branch: 'csharp',
    title: 'Many Things at Once: Jobs and Burst',
    short: 'Jobs and Burst',
    level: 3,
    minutes: 55,
    prereqs: ['cpu-costs', 'cs-collections'],
    softPrereqs: ['coroutines'],
    tags: ['main thread', 'worker threads', 'Timeline view', 'Job System', 'IJob', 'IJobParallelFor', 'IJobParallelForTransform', 'TransformAccessArray', 'NativeArray', 'Allocator', 'Dispose', 'Schedule', 'Complete', 'JobHandle', 'dependencies', 'ReadOnly', 'safety system', 'race condition', 'Burst', 'BurstCompile', 'Burst Inspector', 'Unity.Mathematics', 'float3', 'RaycastCommand', 'Awaitable.BackgroundThreadAsync', 'Entities', 'Amdahl\'s law', 'batch size'],
    summary: 'Unity runs your scripts on one thread while the CPU\'s other cores wait. The Job System shares work on many items out to worker threads, and the Burst compiler turns those jobs into optimised native code. Learn when each way of using the other cores fits, how to schedule and complete jobs without races, and why a frame never gets as many times faster as there are cores.',
    why: `A phone has six or eight cores, and a desktop more. Unity uses them for its own work, such as physics, animation and rendering, but your scripts run one after another on a single thread, the main thread. When the Profiler shows that thread late with work on thousands of items, such as moving a school of fish or finding the ground under every unit of a crowd, the other cores sit idle.

Jobs spread that work across the cores, and Burst compiles it into optimised native code. They come with rules: jobs cannot touch GameObjects, their data lives in native containers that you must free, and the main thread must wait for a job before it reads the results.`,
    objectives: [
      'Choose between plain C# on the main thread, Awaitable.BackgroundThreadAsync, jobs, Burst-compiled jobs and Entities for a piece of work',
      'Write parallel jobs over NativeArrays and Transforms, schedule them early, complete them late and free their memory',
      'Chain jobs with JobHandles, and read the safety system\'s errors as the race conditions they prevent',
      'Estimate how much faster a frame gets on more cores when part of its work cannot be split'
    ],
    sections: [
      { type: 'text', title: "One thread for your scripts", md: `A CPU has several cores, and each core runs one thread at a time. A Unity game uses three kinds of thread:

- **The main thread** runs your scripts: every Awake, Update and coroutine, one after another. Most of the Unity API works only there.
- **The render thread** turns what the main thread decided to draw into commands for the GPU.
- **Worker threads** run jobs: work cut into pieces that several cores can share. Unity's own systems, such as physics, animation and culling, use them, and so can your scripts. Unity starts only as many worker threads as the cores can run.

The Profiler's **Timeline** view, the default view of the CPU Usage module, shows all of them on one time axis: Main Thread, Render Thread, and a group named Job that opens into Worker 0, Worker 1 and the rest. Long **Idle** samples on the workers are cores with time to spare. **Show Flow Events** draws lines from the samples that schedule jobs to the jobs themselves, and on to the samples that wait for them.

When the main thread is the late one, and its time goes to the same work on thousands of items, that work can move to the idle workers.` },
      { type: 'text', title: "Main thread, background, jobs, Burst or Entities: when to pick each", md: `Five ways to run a piece of work, from the simplest:

| Way | What it does | Pick it when | Not when |
|---|---|---|---|
| Plain C# on the main thread | Runs in Update, a coroutine or an async method, one step after another | The work is small, or it touches GameObjects, components or most of the Unity API | The Profiler shows it making frames late |
| \\\`Awaitable.BackgroundThreadAsync\\\` | Moves the rest of an async method to a background thread, until \\\`Awaitable.MainThreadAsync\\\` brings it back | One slow task that touches no Unity objects: writing a save file, reading a large data file, working out a level's layout | The same small work on many items every frame |
| Jobs | Share the same work on many items out to the worker threads, with the safety system watching | Thousands of items every frame: moving objects, distances, raycasts | A few hundred items, where scheduling costs more than it saves |
| Jobs compiled by Burst | The same jobs, compiled into optimised native code | Nearly every job, and heavy maths above all | Code that needs classes, strings or other managed objects |
| Entities | A package that stores a game's objects as plain data and runs jobs over it | Tens of thousands of objects, such as a city's traffic or a battle between armies | Most games: it changes how the whole game is written |

A [coroutine](#/concept/coroutines) is not a way to use more cores: it runs on the main thread, and only spreads work over several frames. An async method runs on the main thread too, until it moves.` },
      { type: 'code', title: "A save written on a background thread", lang: 'csharp', run: false, md: `The [saving lesson](#/concept/game-state-saving) writes its JSON file on the main thread, and a large save stalls the frame while the disk works. BackgroundSaver moves only the writing to a background thread. It works out the path and shows a saving icon first, because those use the Unity API, and comes back to the main thread to hide the icon. Make the JSON with JsonUtility.ToJson before calling SaveAsync: the game keeps running during the save, and could change the data halfway through a ToJson on another thread. It reads no input.`, code: `using System.IO;
using UnityEngine;

// Writes the save file on a background thread, so that a large save does not stall a frame.
public class BackgroundSaver : MonoBehaviour
{
    [SerializeField] GameObject savingIcon;

    public async Awaitable SaveAsync(string json)
    {
        string path = Path.Combine(Application.persistentDataPath, "save.json");   // Unity API: main thread
        string temp = path + ".tmp";
        savingIcon.SetActive(true);
        await Awaitable.BackgroundThreadAsync();    // from here on, a thread from the thread pool
        File.WriteAllText(temp, json);              // plain C# only: no GameObjects, no components
        if (File.Exists(path)) File.Replace(temp, path, null);   // swap in the finished file
        else File.Move(temp, path);
        await Awaitable.MainThreadAsync();          // back on the main thread
        savingIcon.SetActive(false);
    }
}`, after: `Between the two awaits the method runs on another thread, where most of the Unity API throws an exception: calling savingIcon.SetActive there would fail. Two saves at once would write the same file from two threads, so a game that saves often should let one save finish before it starts the next.` },
      { type: 'text', title: "The Job System", md: `A job is a struct with an \\\`Execute\\\` method. The main thread fills in its fields and calls \\\`Schedule\\\`, which puts the job in a queue and returns at once, and a worker thread runs \\\`Execute\\\` later. Five rules make that safe:

- **Plain data only.** A job works on a copy of its fields, so it hands results back through a **native container** such as \\\`NativeArray<T>\\\`, from the Collections package, whose memory the copy shares. A NativeArray holds numbers and structs of numbers, never classes, strings or GameObjects.
- **Memory you free yourself.** A NativeArray lives outside the garbage collector, so it needs \\\`Dispose\\\`. The allocator it is made with says how long it may live (table below).
- **Schedule early, Complete late.** \\\`Schedule\\\` returns a \\\`JobHandle\\\`. \\\`Complete\\\` on that handle waits until the job is done, and only then may the main thread read what the job wrote. Call it as late as the results allow, often in LateUpdate. Only the main thread can schedule and complete jobs.
- **One writer at a time.** Pass one job's handle to another job's \\\`Schedule\\\`, and the second waits for the first: a **dependency**. The safety system stops two jobs that are not chained from writing to the same array.
- **No Unity objects.** A job runs on another thread, so it cannot touch GameObjects or components. \\\`IJobParallelForTransform\\\` is the way in for Transforms, and \\\`RaycastCommand\\\` for raycasts.

| Allocator | Lives | Use it for |
|---|---|---|
| \\\`Allocator.Temp\\\` | Until the end of the frame, and cannot be passed to a job | Scratch space inside one method or one job |
| \\\`Allocator.TempJob\\\` | Up to four frames, or Unity warns | Data for a job that ends within a frame or two |
| \\\`Allocator.Persistent\\\` | Until you dispose of it | Arrays kept from frame to frame: made in Start, disposed in OnDestroy |

The job types: \\\`IJob\\\` runs \\\`Execute()\\\` once. \\\`IJobParallelFor\\\` runs \\\`Execute(int index)\\\` once for each item, in batches that the workers share out, and you choose the batch size. \\\`IJobParallelForTransform\\\` does the same for each Transform in a \\\`TransformAccessArray\\\`.` },
      { type: 'demo', title: "Walkthrough: one frame with two jobs", demo: 'walk-job-frame', md: `One frame of a school of 1,200 fish. Update schedules a job that moves the fish and a job that finds their centre, the workers share out the batches, and LateUpdate waits for the result. Change the number of workers, the batch size and the main thread's other work, and see when the main thread has to wait.` },
      { type: 'code', title: "A school of fish moved by a job", lang: 'csharp', run: false, md: `FishSchool makes 2,000 fish and swims them in rings around itself with two Burst-compiled jobs, as in the walkthrough. SwimJob is an \\\`IJobParallelForTransform\\\`: its \\\`Execute\\\` runs once for each fish, on whichever worker has that fish's batch, and gets the fish's Transform as a \\\`TransformAccess\\\`. It also writes each position into a NativeArray, which CentreJob, scheduled after it, averages for the camera. Update schedules both jobs and LateUpdate completes them. OnDestroy completes them once more before it disposes of the arrays, since a job could still be using them. Give it a fish prefab and an empty object for the camera to follow. It reads no input.`, code: `using Unity.Burst;
using Unity.Collections;
using Unity.Jobs;
using Unity.Mathematics;
using UnityEngine;
using UnityEngine.Jobs;

// A school of fish moved by a Burst-compiled job on the worker threads, and a second job
// that finds the school's centre for the camera once every fish has moved.
public class FishSchool : MonoBehaviour
{
    [SerializeField] Transform fishPrefab;
    [SerializeField] Transform cameraTarget;
    [SerializeField] int count = 2000;
    [SerializeField] float radius = 15f;

    TransformAccessArray fish;       // the fish's Transforms, in a form jobs can use
    NativeArray<float> offsets;      // where on its ring each fish starts
    NativeArray<float3> positions;   // written by SwimJob, read by CentreJob
    NativeArray<float3> centre;      // one value: the middle of the school
    JobHandle handle;

    void Start()
    {
        var transforms = new Transform[count];
        offsets = new NativeArray<float>(count, Allocator.Persistent);
        positions = new NativeArray<float3>(count, Allocator.Persistent);
        centre = new NativeArray<float3>(1, Allocator.Persistent);
        var random = new Unity.Mathematics.Random(1);
        for (int i = 0; i < count; i++)
        {
            transforms[i] = Instantiate(fishPrefab);   // no parent, so the work can be split
            offsets[i] = random.NextFloat(0f, 2f * math.PI);
        }
        fish = new TransformAccessArray(transforms);
    }

    void Update()
    {
        var swim = new SwimJob { offsets = offsets, positions = positions, time = Time.time, radius = radius, home = transform.position };
        JobHandle swimming = swim.Schedule(fish);               // returns at once
        var findCentre = new CentreJob { positions = positions, centre = centre };
        handle = findCentre.Schedule(swimming);                 // starts when every fish has moved
    }

    void LateUpdate()
    {
        handle.Complete();                       // waits only if the jobs are not done yet
        cameraTarget.position = centre[0];
    }

    void OnDestroy()
    {
        handle.Complete();                       // a job may still be using the arrays
        if (fish.isCreated) fish.Dispose();
        if (offsets.IsCreated) offsets.Dispose();
        if (positions.IsCreated) positions.Dispose();
        if (centre.IsCreated) centre.Dispose();
    }

    [BurstCompile]
    struct SwimJob : IJobParallelForTransform
    {
        [ReadOnly] public NativeArray<float> offsets;
        public NativeArray<float3> positions;
        public float time, radius;
        public float3 home;

        public void Execute(int index, TransformAccess transform)
        {
            float angle = offsets[index] + time * 0.4f;
            float ring = radius * (0.5f + 0.5f * math.frac(index * 0.618f));   // a ring for each fish
            float3 p = home + new float3(math.cos(angle) * ring, math.sin(angle * 3f + index) * 0.5f, math.sin(angle) * ring);
            float3 ahead = new float3(-math.sin(angle), 0f, math.cos(angle));    // along its ring
            transform.SetPositionAndRotation(p, quaternion.LookRotation(ahead, math.up()));
            positions[index] = p;
        }
    }

    [BurstCompile]
    struct CentreJob : IJob
    {
        [ReadOnly] public NativeArray<float3> positions;
        public NativeArray<float3> centre;

        public void Execute()
        {
            float3 sum = float3.zero;
            for (int i = 0; i < positions.Length; i++) sum += positions[i];
            centre[0] = sum / positions.Length;
        }
    }
}`, after: `The fish are made with no parent. \\\`IJobParallelForTransform\\\` runs every Transform under one root object on the same worker, so that two threads never write to one hierarchy: 2,000 fish under an empty School object would all run on a single worker. The maths uses Unity.Mathematics, \\\`float3\\\`, \\\`quaternion\\\` and the functions in \\\`math\\\`, in place of Vector3, Quaternion and Mathf, because those are the types Burst is built to optimise.` },
      { type: 'image', title: "The fish on the worker threads", src: 'assets/images/unity/jobs-burst-worker-threads.png', alt: "The Profiler Timeline zoomed in to 0.7 ms of one frame. On the main thread, FishSchool.Update() takes 0.40 ms, and later FishSchool.LateUpdate() waits 0.19 ms in JobHandle.Complete. Below, Workers 0 to 10 are idle at first, then each runs FishSchool:SwimJob (Burst) for about 0.1 ms, all at the same time.", after: `FishSchool in Play mode, recorded in the Profiler, with the Timeline zoomed in to its jobs. The Job group lists the worker threads, about one for each of the CPU's cores besides the main thread's. The workers are idle until Update has scheduled the jobs; then each takes batches of fish and runs SwimJob, compiled by Burst, at the same time as the others. LateUpdate waits for both jobs in JobHandle.Complete, here for 0.19 ms.` },
      { type: 'check', question: {"type":"mcq","q":"To tidy the Hierarchy, a designer puts FishSchool's 2,000 fish under one empty object named School. The Profiler now shows all of SwimJob on Worker 0, and the other workers idle. Why?","options":["IJobParallelForTransform runs every Transform under one root on the same worker","Burst cannot compile a job over child objects","The safety system stops the other workers","An empty parent object adds a draw call"],"answer":0,"explain":"So that two threads never write to one hierarchy, Transforms that share a root are never split between workers. Leave the fish without a parent, or spread them over several roots."} },
      { type: 'text', title: "Races, and the checks that stop them", md: `A **race condition** is a bug whose result depends on which of two threads gets to some data first. Two jobs that each add 1 to the same score can both read 10, both add 1 and both write 11: one point is lost, but only in the frames where the two jobs overlap, so the bug comes and goes.

Unity's job safety system finds these before they happen, in the Editor:

- Scheduling a job that writes to a NativeArray that another scheduled job also uses throws an exception that names both jobs. Pass the first job's handle to the second job's \\\`Schedule\\\`, so that the second waits. \\\`JobHandle.CombineDependencies\\\` joins several handles into one.
- Reading a NativeArray on the main thread while a job may still be writing to it throws an exception too: call \\\`Complete\\\` first.
- A parallel job may write only to the element of its own index, such as \\\`positions[index]\\\`, so that two batches never write to the same element.
- Fields marked \\\`[ReadOnly]\\\` may be read by many jobs at once.

**Edit > Preferences > Jobs** holds three settings for hunting such bugs: **Use Job Threads**, which when off runs every job on the main thread, one at a time; **Enable Jobs Debugger**, the safety checks themselves; and **Leak Detection Level**, which reports NativeArrays that were never disposed of. The checks cost time in the Editor and are left out of release builds, so measure performance in a build.` },
      { type: 'code', title: "Raycasts in a batch", lang: 'csharp', run: false, md: `Each \\\`Physics.Raycast\\\` runs on the main thread, one ray after another. \\\`RaycastCommand\\\` puts many rays in a NativeArray and casts them in a job on the worker threads. CrowdGround casts one ray down from every unit of a crowd in Update, and in LateUpdate puts each unit on the ground its ray hit. Give it the units and the ground's layer. It reads no input.`, code: `using Unity.Collections;
using Unity.Jobs;
using UnityEngine;

// Keeps every unit of a crowd on the ground: one ray down from each unit, all of them cast
// in a batch on the worker threads instead of one Physics.Raycast after another.
public class CrowdGround : MonoBehaviour
{
    [SerializeField] Transform[] units;
    [SerializeField] LayerMask ground;

    NativeArray<RaycastCommand> commands;
    NativeArray<RaycastHit> hits;
    JobHandle handle;

    void OnEnable()
    {
        commands = new NativeArray<RaycastCommand>(units.Length, Allocator.Persistent);
        hits = new NativeArray<RaycastHit>(units.Length, Allocator.Persistent);
    }

    void Update()
    {
        var query = new QueryParameters(ground, false, QueryTriggerInteraction.Ignore, false);
        for (int i = 0; i < units.Length; i++)
            commands[i] = new RaycastCommand(units[i].position + Vector3.up * 2f, Vector3.down, query, 10f);
        handle = RaycastCommand.ScheduleBatch(commands, hits, 64, default);   // 64 rays or more in each batch
    }

    void LateUpdate()
    {
        handle.Complete();
        for (int i = 0; i < units.Length; i++)
        {
            if (hits[i].collider == null) continue;          // no ground under this unit
            Vector3 p = units[i].position;
            p.y = hits[i].point.y;
            units[i].position = p;
        }
    }

    void OnDisable()
    {
        handle.Complete();
        commands.Dispose();
        hits.Dispose();
    }
}`, after: `The 64 is the smallest number of rays in one batch. A hit's \\\`collider\\\` is null when its ray found nothing. BoxcastCommand, SpherecastCommand, CapsulecastCommand, OverlapSphereCommand, OverlapBoxCommand, OverlapCapsuleCommand and ClosestPointCommand batch the other physics queries in the same way.` },
      { type: 'text', title: "Burst", md: `Burst is a compiler for jobs. It turns a job into native code for the device's CPU, optimised by LLVM, the compiler toolkit behind many languages. Add \\\`[BurstCompile]\\\` above the job's struct, as on SwimJob and CentreJob, and keep the job's code to the part of C# that Burst can compile, which Unity calls High Performance C#:

- Numbers, bools, structs, enums, NativeArrays and the other native containers can be used.
- Classes, strings, managed arrays such as \\\`int[]\\\`, and other managed objects cannot. Burst reports an error in the Console when it meets one.
- **Unity.Mathematics**, which installs with Burst, holds the types Burst optimises best: \\\`float3\\\`, \\\`quaternion\\\`, \\\`int2\\\` and the functions in \\\`math\\\`, written like shader code. Burst turns its vectors into the CPU's SIMD instructions, which work on several numbers at once.

The Burst menu, **Jobs > Burst**:

| Item | What it does |
|---|---|
| Enable Compilation | On by default. Switch it off to time the same job without Burst in the Profiler. |
| Safety Checks | On by default: checks array indexes and job dependencies. Off times jobs closer to a build, and goes back to On when the Editor restarts. |
| Synchronous Compilation | In the Editor, Burst compiles in the background, and a job runs as plain C# until Burst is done. With this on, Play mode waits for Burst instead. |
| Open Inspector... | The Burst Inspector: every job Burst can compile, and the code it made. |

A build compiles every Burst job ahead of time, so a player never waits for Burst. In the Editor, time a Burst job only after its first frames.` },
      { type: 'image', title: "The Burst Inspector", src: 'assets/images/unity/jobs-burst-inspector.png', alt: "The Burst Inspector window. On the left, the Compile Targets list with FishSchool's two jobs, CentreJob (IJob) and SwimJob (IJobParallelForTransform), SwimJob selected. On the right, the Assembly tab shows the line float angle = offsets[index] + time * 0.4f; from FishSchool.cs, the instructions Burst made for it, and a call to burst.Sleef_cosf_u35_avx2.", after: `**Jobs > Burst > Open Inspector...**, with SwimJob selected in the list of everything Burst can compile. Each line of the job's C# appears as a comment, followed by the instructions Burst made for it: vmulss multiplies, vaddss adds, and burst.Sleef_cosf is a cosine from the maths library that Burst uses. You need not read it to use Burst, but it shows that a job is compiled by Burst, and how a change to the code changes the result.` },
      { type: 'code', title: "How much faster on more cores", md: `Jobs speed up only the work that can be split. The rest still runs on the main thread, one step after another, and no number of cores makes it shorter. **Amdahl's law** gives the speed-up:

$$ S = 1 / ((1 − p) + p / n) $$
:::where
S — how many times faster the work gets
p — the part of the work that can be split between the cores, from 0 to 1
n — the number of cores
:::

The frame below takes 20 ms on one core, and 12 ms of it, so p = 0.6, is work that jobs can share out.`, code: `# A frame that takes 20 ms on one core. 12 ms of it is work that jobs can
# share out between the cores, such as moving fish and casting rays. The
# other 8 ms only the main thread can do: scripts that touch GameObjects,
# the UI, and scheduling the jobs.
frame_ms = 20.0
split_ms = 12.0
main_only_ms = frame_ms - split_ms

for cores in [1, 2, 4, 8, 16]:
    t = main_only_ms + split_ms / cores
    name = "core" if cores == 1 else "cores"
    print(f"{cores} {name}: {t:.2f} ms, {frame_ms / t:.2f} times faster")

print(f"No number of cores makes it more than {frame_ms / main_only_ms:.1f} times faster.")`, after: `From 8 to 16 cores the frame saves only 0.75 ms. The 8 ms on the main thread are its floor: to go lower, move more of the work into jobs, which raises p, or make the main thread's part cheaper. Real cores also share memory and caches, and scheduling costs a little, so real speed-ups come out lower still.`, predict: {"type":"mcq","q":"The frame takes 20 ms on one core, and 12 ms of it can be shared out between the cores. About how many times faster is it on 8 cores?","options":["About 2 times","About 8 times","About 5 times","About 1.2 times"],"answer":0,"explain":"The 8 ms that only the main thread can do stay 8 ms, while the 12 ms shrink to 1.5 ms: 20 / 9.5 is about 2.1.","expect":["8 cores: 9.50 ms, 2.11 times faster"]} },
      { type: 'chart', title: "Speed-up against the number of cores", md: `The same law for 1 to 16 cores, when all of the work can be split, 90% of it, or 60% as in the frame above.`, after: `With 90% of the work split, 16 cores make it 6.4 times faster; with 60%, 2.29 times.`, chart: {"kind":"line","x":[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16],"series":[{"name":"All of the work splits","y":[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16]},{"name":"90% splits","y":[1,1.82,2.5,3.08,3.57,4,4.38,4.71,5,5.26,5.5,5.71,5.91,6.09,6.25,6.4]},{"name":"60% splits, as in the sample","y":[1,1.43,1.67,1.82,1.92,2,2.06,2.11,2.14,2.17,2.2,2.22,2.24,2.26,2.27,2.29]}],"xLabel":"Cores","yLabel":"Times faster","yMin":0} },
      { type: 'check', question: {"type":"mcq","q":"A 16 ms frame spends 4 ms in jobs that split perfectly over the cores, and 12 ms on the main thread. The game moves from a phone with 4 cores to one with 8 cores of the same speed. How much faster does the frame get?","options":["From 13 ms to 12.5 ms, about 4% faster","Twice as fast","From 16 ms to 8 ms","From 13 ms to 6.5 ms"],"answer":0,"explain":"On 4 cores the frame takes 12 + 4 / 4 = 13 ms, and on 8 cores 12 + 4 / 8 = 12.5 ms. The 12 ms on the main thread decide the frame: make them cheaper, or move more of them into jobs."} },
      { type: 'text', title: "Before you reach for jobs", md: `- Measure first, in the Profiler's Timeline, on the device. Jobs help only when the main thread is the late one and its time goes to work on many items.
- Make the work cheaper before you split it. A [spatial grid](#/concept/cpu-costs) can save more checks than eight cores could share.
- Keep NativeArrays from frame to frame, made with \\\`Allocator.Persistent\\\`, and keep the data in them, instead of making new arrays and copying lists into them every frame.
- Start an \\\`IJobParallelFor\\\` with a batch size of 1 and raise it until the time stops improving, as Unity's manual suggests.
- Schedule as soon as the data is ready, and Complete in LateUpdate, or in the next frame when a frame of delay does not show.
- Entities, with its own packages and its own way of building a game, is the step after jobs for tens of thousands of objects. This course stays with GameObjects.` }
    ],
    when: `- The Profiler shows the main thread late, with its time in the same work on thousands of items: moving objects, distances, raycasts.
- \`Awaitable.BackgroundThreadAsync\` for one slow task that touches no Unity objects, such as writing a save file.
- Burst on nearly every job: it costs one attribute.
- Not for work on a few hundred items, where scheduling costs more than it saves, nor for work that must touch GameObjects and components.`,
    pitfalls: `- Calling \`Complete\` on the line after \`Schedule\`, so that the main thread waits at once and nothing runs alongside it.
- Forgetting \`Dispose\` on a NativeArray made with \`Allocator.Persistent\` or \`Allocator.TempJob\`: the memory leaks, and Unity warns about it.
- Moving Transforms that share one parent with \`IJobParallelForTransform\`: every Transform under one root runs on the same worker.
- Two jobs that write to the same NativeArray, the second scheduled without the first's handle: the safety system throws an exception.
- A class, a string or a GameObject inside a job: Burst cannot compile managed objects, and jobs cannot touch Unity objects.
- Timing a Burst job in the first frames of Play mode, while Burst is still compiling it in the background.`,
    takeaways: [
      'Your scripts run on the main thread; jobs run on the worker threads that Unity starts for the other cores.',
      'Schedule as soon as the data is ready and Complete as late as the results allow: the main thread waits only for what is not done.',
      'Jobs work on plain data in NativeArrays, never on GameObjects, and every NativeArray you make needs Dispose.',
      'One attribute, [BurstCompile], turns a job into optimised native code; the Burst Inspector shows the code it made.',
      'The part of a frame that cannot be split sets a floor: with 8 ms of a 20 ms frame on the main thread, no number of cores brings the frame below 8 ms.'
    ],
    quiz: [
      {"type":"mcq","q":"Which of these is a good fit for a job?","options":["Moving 5,000 fish every frame","Changing a button's label when the score changes","Writing one save file","Loading the next scene"],"answer":0,"explain":"Jobs suit the same work on thousands of items every frame. A label is one call on the main thread, a save file suits Awaitable.BackgroundThreadAsync, and a scene loads with SceneManager.LoadSceneAsync."},
      {"type":"mcq","q":"Update schedules a job and calls Complete on its handle on the next line. What happens?","options":["The main thread waits for the job at once, so nothing runs alongside it","The job runs faster","Unity throws an exception","The job is put off until the next frame"],"answer":0,"explain":"Complete waits until the job is done. Schedule as soon as the data is ready, and complete as late as the results allow, often in LateUpdate."},
      {"type":"tf","q":"A job can move a GameObject by setting transform.position in its Execute method.","answer":false,"explain":"Jobs cannot touch GameObjects or components. IJobParallelForTransform hands a job each Transform as a TransformAccess instead."},
      {"type":"mcq","q":"A second job writes to the same NativeArray as a first job that is still running, and it was scheduled without the first job's handle. What happens in the Editor?","options":["The safety system throws an exception when the second job is scheduled","Unity runs the two jobs one after the other","Both jobs run at once, and the array may end up wrong","Unity merges them into one job"],"answer":0,"explain":"The safety system stops the race before it starts. Pass the first job's JobHandle to the second job's Schedule."},
      {"type":"mcq","q":"Which allocator fits a NativeArray of positions that a script keeps for the whole level and fills every frame?","options":["Allocator.Persistent, disposed of in OnDestroy","Allocator.Temp","Allocator.TempJob","None: a NativeArray frees itself"],"answer":0,"explain":"Persistent lives until you dispose of it. Temp ends with the frame, and TempJob must be disposed of within four frames, so neither suits an array kept all level."},
      {"type":"mcq","q":"8 ms of a 20 ms frame must run on the main thread, and the rest is in jobs that split perfectly. What is the most times faster the frame can get?","options":["2.5 times, however many cores","As many times as there are cores","20 times","1.6 times"],"answer":0,"explain":"However many cores share the 12 ms, the 8 ms remain: 20 / 8 = 2.5."}
    ],
    problems: [
      {
        id: 'parallel-time',
        title: 'How Long Does a Parallel Job Take?',
        difficulty: 'medium',
        prompt: `Write \`parallel_time(items, batch_size, workers, item_us, batch_us)\`, which returns how long a parallel job takes, in microseconds, from the moment the workers start to the moment its last batch ends.

- The items are cut into batches of \`batch_size\`, in order. The last batch holds whatever is left, so it can be smaller.
- A batch takes \`batch_us\` to start, plus \`item_us\` for each item in it. Both numbers are made up for the exercise.
- Every worker is free at 0. Each batch, in order, goes to the worker that is free first.

\`parallel_time(1000, 250, 4, 1.0, 0.0)\` returns \`250.0\`: four batches of 250 items, one on each worker. \`parallel_time(810, 200, 4, 1.0, 0.5)\` returns \`211.0\`: four batches of 200 items take 200.5 microseconds each, side by side, and the fifth batch, 10 items, starts on the first free worker at 200.5 and ends at 211. With no items, the job takes 0.`,
        starter: `import math

def parallel_time(items, batch_size, workers, item_us, batch_us):
    batches = math.ceil(items / batch_size)
    rounds = math.ceil(batches / workers)
    return rounds * (batch_us + batch_size * item_us)   # as if every batch were full`,
        solution: `def parallel_time(items, batch_size, workers, item_us, batch_us):
    free = [0.0] * workers                    # when each worker is next free
    for start in range(0, items, batch_size):
        size = min(batch_size, items - start)
        w = free.index(min(free))             # the worker that is free first
        free[w] += batch_us + size * item_us
    return max(free)`,
        hints: ['Keep a list with one number for each worker: the time at which it is next free. Every worker starts at 0.', 'Loop over the starts of the batches with range(0, items, batch_size). A batch holds min(batch_size, items - start) items.', 'free.index(min(free)) is the worker that is free first. Add the batch\'s time to it; the answer is the largest number in the list.'],
        explain: `Each batch goes to the worker that is free first, as the job system's work stealing arranges, so the job ends when the busiest worker does. The starter counts every batch as a full one: for 810 items it gets 401 instead of 211, because the small last batch lands alone on a worker. Batches of 1 share the work out evenly but pay the cost of a batch 1,000 times; one batch of 1,000 pays it once but keeps three of the four workers idle. Unity's manual suggests starting with a batch size of 1 and raising it until the time stops improving.`,
        tests: [
          { call: 'parallel_time(1000, 250, 4, 1.0, 0.0)', expect: '250.0' },
          { call: 'parallel_time(810, 200, 4, 1.0, 0.5)', expect: '211.0' },
          { call: 'parallel_time(1000, 1, 4, 1.0, 0.5)', expect: '375.0' },
          { name: 'one batch keeps one worker busy', call: 'parallel_time(1000, 1000, 4, 1.0, 0.5)', expect: '1000.5', hidden: true },
          { name: 'no items', call: 'parallel_time(0, 64, 4, 1.0, 0.5)', expect: '0', hidden: true },
          { name: 'sixteen batches, the last one small', call: 'parallel_time(1000, 64, 4, 1.0, 0.5)', expect: '258.0', hidden: true },
          { name: 'a single worker', call: 'parallel_time(100, 10, 1, 1.0, 0.5)', expect: '105.0', hidden: true },
          { name: 'a small batch left over', call: 'parallel_time(1010, 250, 4, 1.0, 0.0)', expect: '260.0', hidden: true },
          { name: 'fewer items than one batch', call: 'parallel_time(100, 250, 4, 1.0, 0.0)', expect: '100.0', hidden: true }
        ]
      }
    ],
    refs: [
      { title: 'Job system overview (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/job-system-overview.html' },
      { title: 'Parallel jobs (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/job-system-parallel-for-jobs.html' },
      { title: 'Job dependencies (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/job-system-job-dependencies.html' },
      { title: 'Introduction to NativeContainer (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/job-system-native-container.html' },
      { title: 'IJobParallelForTransform (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/Jobs.IJobParallelForTransform.html' },
      { title: 'RaycastCommand (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/RaycastCommand.html' },
      { title: 'Awaitable.BackgroundThreadAsync (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/Awaitable.BackgroundThreadAsync.html' },
      { title: 'CPU Usage Profiler module (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/ProfilerCPU.html' },
      { title: 'Burst compiler (package manual)', url: 'https://docs.unity3d.com/Packages/com.unity.burst@1.8/manual/index.html' },
      { title: 'Unity Mathematics (package manual)', url: 'https://docs.unity3d.com/Packages/com.unity.mathematics@1.3/manual/index.html' }
    ]
  }
  ]);
})(typeof globalThis !== 'undefined' ? globalThis : window);
