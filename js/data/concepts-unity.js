/* Unity Fundamentals: GameObjects, components, the Inspector, assets, prefabs, scenes and input. Lessons for Unity 6.4
 * (6000.4); see docs/COURSE_PLAN.md. */
(function (global) {
  const MLA = (global.MLA = global.MLA || {});

  MLA.content.add([
  // =====================================================================================
  {
    id: 'gameobjects-components',
    branch: 'unity',
    title: 'GameObjects and Components',
    short: 'GameObjects',
    level: 1,
    minutes: 35,
    prereqs: ['first-scene', 'cs-classes'],
    tags: ['GameObject', 'component', 'composition', 'Transform', 'GetComponent', 'TryGetComponent', 'AddComponent', 'RequireComponent', 'tag', 'CompareTag', 'FindWithTag', 'FindAnyObjectByType', 'Destroy', 'null', 'MissingReferenceException'],
    summary: 'Build objects in Unity by combining parts: a shape, physics, sound and your own scripts. You will reach the other parts of an object from a script, find other objects in the scene, and handle objects that have been destroyed.',
    why: `In Unity you do not build a player by writing a Player class that takes over everything from a Character class, the approach called [inheritance](#/concept/cs-inheritance-interfaces). You take a GameObject and add components to it:

- a Rigidbody for physics;
- a collider for collisions;
- your movement script;
- your health script.

This composition is the heart of how Unity games are built. Nearly every script you write starts by finding the components and objects it works with.`,
    objectives: [
      'Explain how a GameObject gets its behaviour from components, and build an object out of components',
      'Reach other components and objects with GetComponent, TryGetComponent, tags and FindAnyObjectByType, and keep what you find',
      'Predict when a destroyed object compares equal to null, and check references safely'
    ],
    sections: [
      { type: 'text', title: 'An object is its components', md: `A **GameObject** on its own does almost nothing: it has a name, a tag, a layer and a **Transform**, its position, rotation and scale. Everything else comes from the **components** added to it:

| Component | Gives the object |
| --- | --- |
| Mesh Filter and Mesh Renderer | a shape, drawn with a material |
| A collider (Box, Sphere, Capsule) | a shape for collisions and triggers |
| Rigidbody | physics: gravity, forces, velocity |
| Audio Source | sounds that come from it |
| Your scripts | your rules: movement, health, pickups |

This is **composition**: a player and an enemy can share one Health script, and a crate becomes a physics crate the moment it gets a Rigidbody. Even *GameObject > 3D Object > Cube* only creates a GameObject with four ready-made components.` },
      { type: 'demo', title: 'A player built from components', md: `One GameObject, six components, and the calls that connect them.`, demo: 'dg-components' },
      { type: 'text', title: 'Reaching other components', md: `A script reaches the other components of its GameObject with \`GetComponent<T>()\`, where T is the component type:

\`\`\`csharp
Rigidbody body = GetComponent<Rigidbody>();       // null when the object has none
if (TryGetComponent(out Health health))           // the Try form: a bool and an out parameter
    health.TakeDamage(10);
\`\`\`

- \`GetComponentInChildren<T>()\` and \`GetComponentInParent<T>()\` also search the children or the parents.
- \`AddComponent<T>()\` adds a component from code and returns it.
- \`[RequireComponent(typeof(Rigidbody))]\` above a class adds a Rigidbody when the script is added, and stops anyone from removing it while the script is there.

GetComponent searches the object's components every time it runs. So look a component up once, in Awake, and keep it in a field, instead of calling GetComponent in every Update.` },
      { type: 'image', title: 'Adding a component by name', src: 'assets/images/unity/gameobjects-components-add-component.png', alt: 'The Add Component search window open in the Inspector, with rigid typed in the search box and Rigidbody, Rigidbody 2D and New script listed below it', after: `**Add Component**, at the bottom of the Inspector, searches every component by name, your own scripts included, and Enter adds the highlighted one. **New script** creates a script with the name you typed and adds it in one step.` },
      { type: 'text', title: 'Tags and finding objects', md: `A **tag** is a label you give a GameObject in the Inspector, such as Player or Enemy. Test it with \`CompareTag("Player")\` rather than \`tag == "Player"\`: reading \`tag\` creates a new string every time, which CompareTag avoids.

To find objects from code:

| Call | Finds |
| --- | --- |
| \`GameObject.FindWithTag("Player")\` | the first active GameObject with the tag, or null |
| \`GameObject.FindGameObjectsWithTag("Enemy")\` | an array of every active GameObject with the tag |
| \`FindAnyObjectByType<ScoreBoard>()\` | any one active object with that component, or null |

They all search the whole scene, so call them in Awake or Start and keep the result, never in Update.

Better still, give your script a \`[SerializeField]\` field and drag the object into it in the Inspector. Then there is no search at all, and the link is visible in the editor.` },
      { type: 'image', title: 'The Tag drop-down', src: 'assets/images/unity/gameobjects-components-tags.png', alt: 'The Tag drop-down list of a GameObject in the Inspector, offering Untagged (ticked), Respawn, Finish, EditorOnly, MainCamera, Player, GameController and Add Tag', after: `Every project starts with these tags. Pick one to tag the selected object, or choose **Add Tag** to create your own, such as Enemy. EditorOnly is special: objects with that tag are left out of builds.` },
      { type: 'text', title: 'Destroyed objects and null', md: `\`Destroy(gameObject)\` removes an object, but not at once: Unity destroys it after the current frame's updates, before the frame is drawn. Code that runs later in the same frame still sees it.

Once it is gone, your variables still refer to the C# object, but Unity's \`==\` operator reports it as equal to null. Two rules follow:

- Check a reference that may have been destroyed with \`if (target != null)\`, or simply \`if (target)\`. Using a destroyed object stops the script with a MissingReferenceException.
- Do not use \`?.\` or \`??\` on Unity objects. They test the C# reference itself, which is not null, so they let a destroyed object through.` },
      { type: 'code', title: 'Equal to null, but not null', md: `A model of Unity's null test: a destroyed object is still a C# object, but == None (null in C#) becomes true once the engine has destroyed it.`, code: `class UnityObject:
    """A stand-in for a Unity object: == None turns true once the engine has destroyed it."""
    def __init__(self, name):
        self.name = name
        self.destroyed = False
    def __eq__(self, other):
        if other is None:
            return self.destroyed        # Unity's == treats a destroyed object as null
        return self is other
    __hash__ = object.__hash__

enemy = UnityObject("Enemy")
pending = [enemy]                        # Destroy(enemy) only queues it ...
print("right after Destroy:  enemy == None ->", enemy == None)
for obj in pending:                      # ... the engine destroys it after the frame's updates
    obj.destroyed = True
print("next frame:           enemy == None ->", enemy == None)
print("next frame:           enemy is None ->", enemy is None, "(the C# object still exists)")`, after: `Right after Destroy, still in the same frame, the object is alive, so the test for null is false. In the next frame the engine has destroyed it: == reports null, while the identity test still finds an object. C#'s ?. and ?? operators make that identity test, which is why they let destroyed objects through.`, predict: { type: 'mcq', q: 'A script calls Destroy(enemy) in Update and, on the next line of the same Update, tests enemy == null. What is the result?', options: ['false', 'true', 'The test throws an exception', 'It depends on the frame rate'], answer: 0, explain: 'Destruction waits until the current frame\'s updates are over, so the object still exists for the rest of the frame. From the next frame on, enemy == null is true.', expect: ['right after Destroy:  enemy == None -> False'] } },
      { type: 'code', title: 'Components working together', lang: 'csharp', run: false, md: `A pickup that heals the player. It needs a collider with *Is Trigger* ticked; Health is the script from [the methods lesson](#/concept/cs-methods).`, code: `using UnityEngine;

[RequireComponent(typeof(Rigidbody))]
public class Pickup : MonoBehaviour
{
    [SerializeField] int healAmount = 25;
    Rigidbody body;

    void Awake()
    {
        body = GetComponent<Rigidbody>();      // look it up once and keep it
        body.isKinematic = true;               // the pickup floats; trigger events still arrive
    }

    void OnTriggerEnter(Collider other)
    {
        if (!other.CompareTag("Player"))
            return;
        if (other.TryGetComponent(out Health health))
        {
            health.Heal(healAmount);
            Destroy(gameObject);               // gone once this frame's updates are over
        }
    }
}` },
      { type: 'check', question: { type: 'mcq', q: 'A script uses its object\'s Rigidbody in every frame. Where should it call GetComponent<Rigidbody>()?', options: ['Once, in Awake, keeping the result in a field', 'In every Update', 'In OnDestroy', 'In a constructor'], answer: 0, explain: 'The Rigidbody does not change, so one lookup is enough. MonoBehaviours have no constructor you should use; Awake is where a component sets itself up.' } }
    ],
    when: `- Build objects by adding components, and share a script between all the objects that need its behaviour.
- Cache components in Awake, and find other objects in Start, or better, assign them in the Inspector.
- Use tags for broad groups such as Player and Enemy, and test them with CompareTag.
- Check references to objects that can be destroyed with != null before using them.`,
    pitfalls: `- Calling GetComponent or a Find method in every Update: they search on every call.
- Using ?. or ?? on a Unity object: they let a destroyed object through.
- Expecting Destroy to remove an object at once: it disappears after the current frame's updates.
- Writing new for a component: add it with AddComponent, or in the Inspector.`,
    takeaways: [
      'A GameObject is a Transform plus components; behaviour comes from adding components, not from inheritance.',
      'GetComponent and TryGetComponent reach components on the same object; cache what you look up.',
      'Find objects by tag or type in Awake or Start, never in Update, or assign them in the Inspector instead.',
      'Destroy takes effect after the frame\'s updates; afterwards the object equals null under Unity\'s ==, but not under ?. and ??.'
    ],
    quiz: [
      { type: 'mcq', q: 'What does every GameObject have, even an empty one?', options: ['A Transform', 'A Rigidbody', 'A Mesh Renderer', 'A script'], answer: 0, explain: 'Every GameObject has a Transform for its position, rotation and scale. Everything else is an optional component.' },
      { type: 'mcq', q: 'An enemy should fall with gravity and be pushed by explosions. What do you add to it?', options: ['A Rigidbody component', 'A child GameObject', 'A tag named Physics', 'A new subclass of GameObject'], answer: 0, explain: 'A Rigidbody puts the object under the control of the physics engine: gravity, forces and collisions.' },
      { type: 'tf', q: 'Right after Destroy(enemy), still in the same Update, enemy == null is true.', answer: false, explain: 'The object is destroyed after the frame\'s updates. Until then it still exists, and enemy == null is false.' },
      { type: 'mcq', q: 'Which of these lets a destroyed Unity object through?', options: ['enemy?.TakeDamage(5);', 'if (enemy != null) enemy.TakeDamage(5);', 'if (enemy) enemy.TakeDamage(5);', 'if (enemy == null) return;'], answer: 0, explain: '?. tests the C# reference, which a destroyed object still has, so it calls TakeDamage on a destroyed object. Unity\'s == and the bool test both see that it is gone.' },
      { type: 'multi', q: 'Which of these search the whole scene, so they belong in Awake or Start rather than Update? Select all that apply.', options: ['GameObject.FindWithTag("Player")', 'FindAnyObjectByType<ScoreBoard>()', 'GetComponent<Rigidbody>()', 'other.CompareTag("Player")'], answer: [0, 1], explain: 'The two Find calls go through the whole scene. GetComponent searches only one object\'s components, and CompareTag only compares one tag.' },
      { type: 'fill', q: 'Which attribute, written above a class, makes Unity add a Rigidbody whenever the script is added? Give its name.', answer: ['RequireComponent', '[RequireComponent(typeof(Rigidbody))]', 'RequireComponent(typeof(Rigidbody))'], explain: '[RequireComponent(typeof(Rigidbody))] adds the Rigidbody and stops it being removed while the script is on the object.' }
    ],
    problems: [
      {
        id: 'closest-with-tag',
        title: 'The Closest Enemy',
        difficulty: 'easy',
        prompt: `A turret looks for the closest enemy. Each object in the scene is a dict with a \`"name"\`, a \`"tag"\`, a position \`"pos"\` (a tuple \`(x, y, z)\`) and \`"destroyed"\` (\`True\` once it has been destroyed).

Write \`closest_with_tag(objects, tag, origin)\` that returns the name of the closest object whose tag equals \`tag\` and that is not destroyed, measured from \`origin\` by straight-line distance. Return \`None\` when there is none. When two objects are equally close, the one that comes first in the list wins.

Example: with an Untagged crate at (1, 0, 0), a Grunt tagged Enemy at (8, 0, 6), an Archer tagged Enemy at (3, 0, 4) and a destroyed Boss tagged Enemy at (2, 0, 1), \`closest_with_tag(scene, "Enemy", (0, 0, 0))\` returns \`"Archer"\`.`,
        starter: `def closest_with_tag(objects, tag, origin):
    for obj in objects:
        if obj["tag"] == tag:
            return obj["name"]                 # the first one, not the closest
    return None`,
        solution: `def closest_with_tag(objects, tag, origin):
    best, best_d2 = None, None
    for obj in objects:
        if obj["destroyed"] or obj["tag"] != tag:
            continue
        d2 = sum((a - b) ** 2 for a, b in zip(obj["pos"], origin))
        if best_d2 is None or d2 < best_d2:
            best, best_d2 = obj["name"], d2
    return best`,
        hints: ['Skip an object with continue when it is destroyed or has another tag.', 'Keep the best name and its distance so far; replace them only when an object is strictly closer, so that ties keep the earlier one.', 'Comparing squared distances gives the same order as distances, without a square root.'],
        explain: `This is what FindGameObjectsWithTag followed by a distance check does in C#, with the destroyed test standing in for Unity's null check. Comparing squared distances is the usual trick, since the square root does not change which one is smallest; Vector3.sqrMagnitude exists for exactly this. A turret would run this search a few times per second, not every frame, and keep the target it found.`,
        tests: [
          { setup: 'scene = [\n    {"name": "Crate", "tag": "Untagged", "pos": (1, 0, 0), "destroyed": False},\n    {"name": "Grunt", "tag": "Enemy", "pos": (8, 0, 6), "destroyed": False},\n    {"name": "Archer", "tag": "Enemy", "pos": (3, 0, 4), "destroyed": False},\n    {"name": "Boss", "tag": "Enemy", "pos": (2, 0, 1), "destroyed": True},\n]', call: 'closest_with_tag(scene, "Enemy", (0, 0, 0))', expect: '"Archer"' },
          { setup: 'scene = [{"name": "Crate", "tag": "Untagged", "pos": (1, 0, 0), "destroyed": False}]', call: 'closest_with_tag(scene, "Player", (0, 0, 0))', expect: 'None' },
          { name: 'measured from another point', setup: 'scene = [\n    {"name": "Grunt", "tag": "Enemy", "pos": (8, 0, 6), "destroyed": False},\n    {"name": "Archer", "tag": "Enemy", "pos": (3, 0, 4), "destroyed": False},\n]', call: 'closest_with_tag(scene, "Enemy", (9, 0, 6))', expect: '"Grunt"', hidden: true },
          { name: 'a tie keeps the first', setup: 'scene = [{"name": "A", "tag": "Enemy", "pos": (0, 0, 5), "destroyed": False}, {"name": "B", "tag": "Enemy", "pos": (5, 0, 0), "destroyed": False}]', call: 'closest_with_tag(scene, "Enemy", (0, 0, 0))', expect: '"A"', hidden: true },
          { name: 'height counts too', setup: 'scene = [{"name": "Low", "tag": "Enemy", "pos": (0, -4, 0), "destroyed": False}, {"name": "Far", "tag": "Enemy", "pos": (0, 0, 5), "destroyed": False}]', call: 'closest_with_tag(scene, "Enemy", (0, 0, 0))', expect: '"Low"', hidden: true },
          { name: 'only destroyed enemies', setup: 'scene = [{"name": "Gone", "tag": "Enemy", "pos": (0, 0, 1), "destroyed": True}]', call: 'closest_with_tag(scene, "Enemy", (0, 0, 0))', expect: 'None', hidden: true }
        ]
      }
    ],
    refs: [
      { title: 'Introduction to GameObjects (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/GameObjects.html' },
      { title: 'Introduction to components (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/Components.html' },
      { title: 'Component.GetComponent (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/Component.GetComponent.html' },
      { title: 'Object.Destroy (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/Object.Destroy.html', note: 'Destruction happens after the current Update loop, before rendering' },
      { title: 'Assign tags to GameObjects (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/Tags.html' },
      { title: 'Object.FindAnyObjectByType (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/Object.FindAnyObjectByType.html' }
    ]
  },
  // =====================================================================================
  {
    id: 'inspector-serialization',
    branch: 'unity',
    title: 'The Inspector and Serialized Fields',
    short: 'Serialized fields',
    level: 1,
    minutes: 30,
    prereqs: ['gameobjects-components'],
    tags: ['Inspector', 'serialization', 'SerializeField', 'public field', 'Range', 'Header', 'Tooltip', 'Min', 'HideInInspector', 'NonSerialized', 'FormerlySerializedAs', 'Reset', 'Play mode', 'scene file', 'default value'],
    summary: "Make your script's settings appear in the Inspector, so that you can tune speeds and other values without touching the code. You will also learn where those values are saved, so that a changed default or a stopped game never surprises you.",
    why: `Designers tune a game in the Inspector: speeds, jump heights, damage, colours. Those numbers are not stored in your script but in the scene and prefab files, through a process called serialization: saving objects to a file and loading them back.

Knowing what Unity saves, where it saves it and when it throws it away explains three common surprises:

- a field that does not appear;
- a new default that changes nothing;
- an evening of tuning lost in Play mode.`,
    objectives: [
      'Make fields appear in the Inspector with [SerializeField], and know which members and types Unity serializes',
      'Shape the Inspector with Header, Range, Min and Tooltip',
      'Predict which value an object uses after a script default changes, after a field is renamed and after Play mode ends'
    ],
    sections: [
      { type: 'text', title: 'What the Inspector shows', md: `When you add a script to a GameObject, the Inspector shows its **serialized** fields: the ones Unity saves with the scene. A field is serialized when both of these hold:

- it is **public**, or **private** with the attribute \`[SerializeField]\`, a label in square brackets placed before the field;
- its type is one that Unity can save.

Keep fields private and add the attribute, so that other scripts cannot change them by accident. The types Unity can save are:

- numbers, bool, string and enums;
- Vector3, Color and the other Unity structs;
- references to assets and components;
- arrays and \`List<T>\` of these;
- your own classes and structs marked \`[System.Serializable]\`.

Unity does **not** serialize properties, static fields, const and readonly fields, or dictionaries. \`[System.NonSerialized]\` keeps a public field out, and \`[HideInInspector]\` saves a field without showing it.` },
      { type: 'code', title: 'Attributes that shape the Inspector', lang: 'csharp', run: false, md: `Four attributes shape how fields look:

- Header puts a bold title above the fields that follow;
- Range turns a number into a slider between two limits;
- Min stops it going below a value;
- Tooltip shows a help text when the pointer rests on the field's name.

Several attributes can share one pair of brackets.`, code: `using UnityEngine;

public class PlayerMover : MonoBehaviour
{
    [Header("Movement")]
    [Tooltip("Top speed on the ground, in units per second.")]
    [SerializeField, Range(0f, 20f)] float speed = 6f;
    [SerializeField, Min(0f)] float acceleration = 40f;

    [Header("Jumping")]
    [SerializeField, Range(0.5f, 5f)] float jumpHeight = 2f;
    [SerializeField] int maxJumps = 2;
    [SerializeField] Transform groundCheck;     // drag a child object here

    float currentSpeed;                         // private and not serialized: not shown, not saved

    void Update()
    {
        currentSpeed = Mathf.MoveTowards(currentSpeed, speed, acceleration * Time.deltaTime);
    }

    // The launch speed that reaches jumpHeight under gravity g: v = sqrt(2 g h).
    public float JumpSpeed() => Mathf.Sqrt(2f * -Physics.gravity.y * jumpHeight);

    public bool CanJump(int jumpsUsed) => jumpsUsed < maxJumps && groundCheck != null;
}` },
      { type: 'image', title: 'The attributes in the Inspector', src: 'assets/images/unity/inspector-serialization-attributes.png', alt: 'The Player Mover component in the Inspector, with Movement and Jumping headers, Speed and Jump Height shown as sliders, Acceleration, Max Jumps and an empty Ground Check field', after: `Each Header became a bold title, and the two Range fields became sliders with the value beside them. Ground Check shows None until a Transform is dragged into it. The private currentSpeed field is not there, because it is not serialized. Resting the pointer on Speed shows its tooltip.` },
      { type: 'text', title: 'Where the values live', md: `The numbers you see in the Inspector are saved in the scene file, or in the prefab file, and not in your script.

The value written in the code, such as \`speed = 6f\`, is only the **default**. Unity uses it when the component is first added, and again when you choose **Reset** from the component's menu. After that, the saved value wins.

Changing the default in the script later therefore changes no object that is already saved: each keeps its stored value. That is usually what you want, since values tuned in the editor survive edits to the code, but it surprises everyone once.` },
      { type: 'code', title: 'A new default changes nothing that is saved', md: `A model of what Unity does when it loads a component from a scene. Every saved value wins, and a field that did not exist when the scene was saved gets its default.`, code: `defaults_v1 = {"speed": 5.0, "jumpHeight": 2.0}          # the field initialisers in the script
scene = {"Hero": dict(defaults_v1), "Scout": dict(defaults_v1)}
scene["Scout"]["speed"] = 9.0                              # tuned in the Inspector, then the scene is saved

defaults_v2 = {"speed": 8.0, "jumpHeight": 2.0, "maxJumps": 2}   # later: speed default changed, a field added

def load(saved, defaults):
    """What Unity does when it loads a component: saved values win, new fields get their default."""
    return {field: saved.get(field, value) for field, value in defaults.items()}

for name, saved in scene.items():
    print(name, load(saved, defaults_v2))
print("a new Hero added now:", load({}, defaults_v2))`, after: `Hero was saved with the old default, 5, and keeps it although the script now says 8. Scout keeps its tuned 9. Only maxJumps, which did not exist when the scene was saved, takes its default, and so does every component added from now on.

To give existing objects a new default, change them in the Inspector, or choose Reset, which sets every field of that component back to its default.`, predict: { type: 'mcq', q: 'A script declares speed = 5f, and an enemy is saved in a scene with that value. You change the script to speed = 8f. What speed does the saved enemy use now?', options: ['5', '8', '0', 'The average, 6.5'], answer: 0, explain: 'The value saved in the scene wins. The new default is used only for components added from now on, or after Reset.', expect: ["Hero {'speed': 5.0, 'jumpHeight': 2.0, 'maxJumps': 2}"] } },
      { type: 'check', question: { type: 'mcq', q: 'Which of these fields appears in the Inspector?', options: ['[SerializeField] private int lives = 3;', 'private int lives = 3;', 'public int Lives { get; set; }', 'public static int lives;'], answer: 0, explain: 'A private field needs [SerializeField]. Unity does not serialize properties or static fields, so neither appears.' } },
      { type: 'text', title: 'Play mode changes are undone', md: `When you press Play, the editor runs your game on the scene as it is. When you stop, the scene goes back to how it was before: anything you changed in the Inspector during Play mode is thrown away. The editor is tinted while it plays, as a reminder.

To keep values you found while playing, open the component's menu (the three dots on its header) and choose **Copy Component** while the game is still running. Stop, then choose **Paste Component Values** from the same menu.` },
      { type: 'image', title: 'The component menu', src: 'assets/images/unity/inspector-serialization-component-menu.png', alt: 'The menu of the Player Mover component open in the Inspector, listing Reset, Remove Component, Move Up, Move Down, Copy Component, Paste Component As New, Paste Component Values, Find References In Scene, Properties and Edit Script', after: `The three dots on a component's header open this menu. Copy Component while the game runs and Paste Component Values after stopping keep the values you tuned. Reset puts every field back to its default from the code.` },
      { type: 'text', title: 'Renaming a field without losing its values', md: `The scene stores each value under its field's name. Renaming \`speed\` to \`moveSpeed\` therefore makes Unity treat it as a new field: every object falls back to the default, and the tuned values are lost. The attribute \`[FormerlySerializedAs("speed")]\`, in the namespace UnityEngine.Serialization, tells Unity to read the old name when it loads:

\`\`\`csharp
using UnityEngine.Serialization;

[FormerlySerializedAs("speed")]
[SerializeField] float moveSpeed = 6f;
\`\`\`

Once every scene and prefab that uses the script has been saved under the new name, the attribute can go.` }
    ],
    when: `- Make every value a designer might tune a private [SerializeField] field with a sensible default.
- Add Header, Range, Min and Tooltip wherever they stop a wrong value or explain a field.
- Use FormerlySerializedAs whenever you rename a field that already has values in saved scenes or prefabs.`,
    pitfalls: `- Changing a default in the code and expecting objects already placed to follow: their saved values win.
- Tuning values in Play mode and losing them on stop: use Copy Component and Paste Component Values.
- Making fields public only to see them in the Inspector: other scripts can then change them too. Use [SerializeField].
- Expecting a property, a static field or a Dictionary to appear in the Inspector.`,
    takeaways: [
      'Public fields and private [SerializeField] fields of serializable types appear in the Inspector; properties, static fields and dictionaries do not.',
      'Saved values live in the scene or prefab; the value in the code is only the default for new components and Reset.',
      'Inspector changes made in Play mode are undone when it stops.',
      'Renaming a serialized field loses its saved values unless it carries [FormerlySerializedAs] with the old name.'
    ],
    quiz: [
      { type: 'mcq', q: 'You want a private field to show in the Inspector without making it public. What do you add?', options: ['[SerializeField]', '[HideInInspector]', '[System.NonSerialized]', 'static'], answer: 0, explain: '[SerializeField] tells Unity to save and show a private field. The other three hide a field or keep it from being saved.' },
      { type: 'tf', q: 'Values you change in the Inspector during Play mode are kept when you stop.', answer: false, explain: 'Stopping Play mode puts the scene back as it was. Copy Component before stopping and Paste Component Values afterwards to keep them.' },
      { type: 'mcq', q: 'Which attribute shows a float as a slider between 0 and 10 in the Inspector?', options: ['[Range(0, 10)]', '[Min(0)]', '[Header("0 to 10")]', '[Tooltip("0 to 10")]'], answer: 0, explain: 'Range shows a slider between its two limits. Min only sets a lower limit, and Header and Tooltip only add text.' },
      { type: 'mcq', q: 'You rename the field speed to moveSpeed without adding any attribute. What happens to the speeds saved in your scenes?', options: ['They are lost: every object falls back to the default', 'Unity moves them to moveSpeed automatically', 'The script stops compiling', 'Unity asks which name to keep'], answer: 0, explain: 'Scenes store values by field name, so moveSpeed looks like a new field. [FormerlySerializedAs("speed")] would have kept them.' },
      { type: 'multi', q: 'Which of these does Unity serialize and show in the Inspector? Select all that apply.', options: ['A public Vector3 field', 'A [SerializeField] private List<int> field', 'A public property with get and set', 'A public Dictionary<string, int> field'], answer: [0, 1], explain: 'Fields of serializable types, including lists, are saved. Properties and dictionaries are not.' },
      { type: 'fill', q: 'Which attribute lets a renamed field keep the values saved under its old name? Give its name.', answer: ['FormerlySerializedAs', '[FormerlySerializedAs]', 'FormerlySerializedAsAttribute'], explain: '[FormerlySerializedAs("oldName")], from UnityEngine.Serialization, makes Unity read values saved under the old name.' }
    ],
    problems: [
      {
        id: 'load-serialized-fields',
        title: 'Loading Saved Fields',
        difficulty: 'medium',
        prompt: `When Unity loads a component from a scene, it matches the saved values to the script's current fields by name. Write \`load_fields(defaults, saved, former=None)\` that does the same:

- \`defaults\` maps each field the script has now to its default value;
- \`saved\` maps field names to the values stored in the scene;
- \`former\` (optional) maps a new field name to its old name, like \`[FormerlySerializedAs]\`.

Return a dict with exactly the fields of \`defaults\`. Each gets its saved value when \`saved\` has its name; otherwise the value saved under its former name, when there is one; otherwise its default. Saved values for fields that no longer exist are dropped.

Example: \`load_fields({"speed": 8.0, "maxJumps": 2}, {"speed": 5.0, "oldFlag": True})\` returns \`{"speed": 5.0, "maxJumps": 2}\`, and \`load_fields({"moveSpeed": 8.0}, {"speed": 5.0}, {"moveSpeed": "speed"})\` returns \`{"moveSpeed": 5.0}\`.`,
        starter: `def load_fields(defaults, saved, former=None):
    return {**defaults, **saved}             # keeps removed fields and ignores renames`,
        solution: `def load_fields(defaults, saved, former=None):
    former = former or {}
    values = {}
    for field, default in defaults.items():
        if field in saved:
            values[field] = saved[field]
        elif field in former and former[field] in saved:
            values[field] = saved[former[field]]
        else:
            values[field] = default
    return values`,
        hints: ['Loop over defaults, not over saved: only the fields the script has now can appear in the result.', 'Try the three sources in order: the field\'s own name in saved, then its former name in saved, then the default.'],
        explain: `Unity matches serialized data by name, which is why a value survives any change to the code except a rename. The order of the tests matters: a value already saved under the new name wins over one under the old name, so FormerlySerializedAs only fills the gap left by the rename and can be removed once everything has been saved again.`,
        tests: [
          { call: 'load_fields({"speed": 8.0, "maxJumps": 2}, {"speed": 5.0, "oldFlag": True})', expect: '{"speed": 5.0, "maxJumps": 2}' },
          { call: 'load_fields({"moveSpeed": 8.0}, {"speed": 5.0}, {"moveSpeed": "speed"})', expect: '{"moveSpeed": 5.0}' },
          { name: 'nothing saved yet', call: 'load_fields({"speed": 8.0}, {})', expect: '{"speed": 8.0}', hidden: true },
          { name: 'a rename without the attribute', call: 'load_fields({"moveSpeed": 8.0}, {"speed": 5.0})', expect: '{"moveSpeed": 8.0}', hidden: true },
          { name: 'the new name wins over the old', call: 'load_fields({"moveSpeed": 8.0}, {"moveSpeed": 6.0, "speed": 5.0}, {"moveSpeed": "speed"})', expect: '{"moveSpeed": 6.0}', hidden: true },
          { name: 'a script with no fields', call: 'load_fields({}, {"speed": 5.0})', expect: '{}', hidden: true }
        ]
      }
    ],
    refs: [
      { title: 'Script serialization (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/script-serialization.html' },
      { title: 'Serialization rules (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/script-serialization-rules.html', note: 'Which fields and types Unity can save' },
      { title: 'SerializeField (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/SerializeField.html' },
      { title: 'RangeAttribute (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/RangeAttribute.html' },
      { title: 'TooltipAttribute (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/TooltipAttribute.html' },
      { title: 'FormerlySerializedAsAttribute (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/Serialization.FormerlySerializedAsAttribute.html' }
    ]
  },
  // =====================================================================================
  {
    id: 'assets-import',
    branch: 'unity',
    title: 'Assets, Packages and Import Settings',
    short: 'Assets',
    level: 1,
    minutes: 30,
    prereqs: ['editor-tour'],
    tags: ['asset', 'Project window', 'Assets folder', 'Library folder', '.meta file', 'GUID', 'import settings', 'texture', 'compression', 'Max Size', 'mipmaps', 'Package Manager', 'manifest.json', 'package', 'AssetPostprocessor'],
    summary: 'Learn what Unity does with the files you add to a project, and how to move and share them without breaking anything. You will also choose how much memory a texture takes, and add engine features as packages.',
    why: `Every texture, model, sound and script in a game passes through Unity's importer. Its settings decide how good each file looks, how much it adds to the size of the game, and how much memory it takes on a player's device.

Unity also writes a small bookkeeping file, a **.meta file**, next to every asset. Mishandling these files is the most common way to break a project. Move a picture in File Explorer without its .meta file, and everything that used the picture loses it. The same happens when the .meta file is left out of version control (the tool that records and shares every change to a project).`,
    objectives: [
      'Explain what the Assets, Packages, ProjectSettings and Library folders hold, and why every asset has a .meta file with a GUID',
      'Move, rename and share assets without breaking the references to them',
      'Choose texture import settings, and estimate the memory a texture takes with and without compression and mipmaps',
      'Find, add and remove packages in the Package Manager, and read Packages/manifest.json'
    ],
    sections: [
      { type: 'text', title: 'What Unity does with your files', md: `The Project window shows the **Assets** folder of the project on disk. A file can arrive there in many ways: you drag it in, save it from a paint program or download it. However it arrives, Unity **imports** it:

1. it reads the source file;
2. it converts it into a form the engine can load quickly;
3. it keeps the result in the **Library** folder.

Your source file stays as it is.

| Folder | Holds | In version control |
| --- | --- | --- |
| Assets | your files: textures, models, sounds, scripts, scenes, prefabs | yes |
| Packages | manifest.json, the list of packages the project uses | yes |
| ProjectSettings | the project's settings | yes |
| Library | imported copies and caches, which Unity rebuilds when it is missing | no |

Deleting the Library folder is safe, only slow: the next time the project opens, Unity imports everything again.` },
      { type: 'text', title: '.meta files and GUIDs', md: `For every file and folder in Assets, Unity writes a **.meta file** next to it, such as crate.png.meta beside crate.png. It holds two things:

- the asset's **GUID** (globally unique identifier): 32 hexadecimal digits, from 0 to 9 and a to f, that no other asset has;
- the asset's import settings, described below.

Whenever one asset uses another, Unity stores the reference as a GUID, not as a path. For example:

- a **material** (the asset that says how a surface looks, such as its colour and texture) records the GUID of its texture;
- a scene records the GUIDs of its [prefabs](#/concept/prefabs) (saved objects you can reuse) and its scripts.

That is why renaming and moving files is safe in the Project window: Unity moves the .meta file along. Outside Unity, in File Explorer or a version control tool, the .meta file has to go with its asset. If it does not, Unity sees a new file and gives it a new GUID, and every reference to the old one is broken.

:::warn
Unity hides .meta files in the Project window, but they are real files. Keep them in version control next to their assets, and never delete them by hand.
:::` },
      { type: 'code', title: 'The start of crate.png.meta', lang: 'text', run: false, md: `The first lines of the .meta file that Unity wrote for a texture called crate.png: its GUID, then its import settings, beginning with the mipmap settings.`, code: `fileFormatVersion: 2
guid: 99707a7e62b6c724299e5aeeac90845c
TextureImporter:
  internalIDToNameTable: []
  externalObjects: {}
  serializedVersion: 13
  mipmaps:
    mipMapMode: 0
    enableMipMap: 1
    sRGBTexture: 1` },
      { type: 'code', title: 'References by GUID', md: `The project's bookkeeping in miniature: a table from paths to GUIDs, as the .meta files record it, and a material that stores its texture's GUID.`, code: `import random

rng = random.Random(7)                           # seeded, so the GUIDs below are the same every run
def new_guid():
    return "%032x" % rng.getrandbits(128)        # 32 hexadecimal digits, like the guid line of a .meta file

meta = {"Assets/Art/crate.png": new_guid()}      # path -> GUID, as the .meta files record it
material_texture = meta["Assets/Art/crate.png"]  # Crate.mat stores the texture's GUID, not its path
print("crate.png guid:", material_texture)

def find(guid):
    return next((path for path, g in meta.items() if g == guid), "Missing")

print("Crate.mat uses:", find(material_texture))
meta["Assets/Art/Props/crate.png"] = meta.pop("Assets/Art/crate.png")      # moved in the Project window
print("after a move in the Project window:", find(material_texture))
del meta["Assets/Art/Props/crate.png"]                                       # moved in File Explorer ...
meta["Assets/Textures/crate.png"] = new_guid()                               # ... without its .meta file
print("after a move outside Unity, .meta left behind:", find(material_texture))`, after: `Inside Unity, the GUID travels with the file, so the material still finds its texture at the new path. Moved outside Unity without its .meta file, the same picture comes back with a new GUID. The material's reference then points at nothing, and the Inspector shows it as Missing.`, predict: { type: 'mcq', q: 'Crate.mat uses crate.png. Someone moves crate.png to another folder in File Explorer and leaves its .meta file behind. What does the material show as its texture?', options: ['Missing', 'The texture at its new path', 'The texture at its old path', 'A copy of the texture'], answer: 0, explain: 'Without its .meta file, the moved picture is imported as a new asset with a new GUID. The material still stores the old GUID, which no asset has any more.', expect: ['after a move outside Unity, .meta left behind: Missing'] } },
      { type: 'text', title: 'Import settings', md: `Select an asset in the Project window, and the Inspector shows its **import settings**. Change them and press **Apply**, and Unity imports the asset again. The source file never changes.

For a texture, the settings that matter most:

| Setting | What it decides |
| --- | --- |
| Texture Type | what the texture is for: Default, Normal map, Sprite (2D and UI) and others |
| sRGB (Color Texture) | whether the pixels are colours; turn it off for data such as masks |
| Generate Mipmaps, under Advanced | smaller copies for objects far from the camera; off for UI and pixel art |
| Filter Mode | Point keeps pixels sharp, Bilinear and Trilinear smooth them |
| Max Size | the largest width or height Unity keeps; bigger sources are scaled down |
| Format and Compression | how the pixels are stored on the graphics card |

Models and sounds have settings of their own. A model's include the scale factor and whether to import materials and animations; a sound's include how it is loaded and compressed.` },
      { type: 'image', title: "The import settings of a texture", src: 'assets/images/unity/assets-import-texture-settings.png', alt: "The Inspector showing the import settings of crate.png: Texture Type Default, sRGB ticked, Wrap Mode Repeat, Filter Mode Bilinear, Max Size 2048, Format Automatic and Compression Normal Quality, with a preview of the crate below reading 512x512 RGB Compressed DXT1|BC1 sRGB 170.7 KB.", after: `The settings of a 512 x 512 crate texture straight after import:

- Generate Mipmaps sits under Advanced.
- The tabs above Max Size hold the settings for each platform: Default for all of them, then Windows, iOS and Web.
- The line under the preview shows what Format Automatic with Normal Quality chose for this opaque texture: BC1 (DXT1). It also shows the memory it takes: 512 × 512 × 4 bits / 8 = 128 KB, plus a third for the mipmaps, is 170.7 KB.` },
      { type: 'text', title: 'How much memory a texture takes', md: `A texture lives in the graphics card's memory in its imported format, not as the PNG file on disk:

$$ bytes = width × height × bits per pixel / 8 $$
:::where
width, height — the size in pixels after import, so never more than Max Size
bits per pixel — 32 for uncompressed RGBA, 8 for BC3 (DXT5) and BC7, 4 for BC1 (DXT1)
bytes — the memory of the full-size image; mipmaps add a third on top
:::

Mipmaps are the same picture at half the size, a quarter, and so on down to one pixel. Together they add a third to the memory, and in return distant objects look smoother and draw faster.` },
      { type: 'code', title: 'Memory of one texture', md: `The memory of a 2048 x 2048 texture in three formats, with and without its mipmaps.`, code: `def texture_bytes(width, height, bits_per_pixel, mipmaps=True):
    """Memory for one texture: every mipmap level halves both sides, down to 1 x 1."""
    total, w, h = 0, width, height
    while True:
        total += w * h * bits_per_pixel // 8
        if not mipmaps or (w == 1 and h == 1):
            return total
        w, h = max(1, w // 2), max(1, h // 2)

MB = 1024 * 1024
for name, bits in [("RGBA32, uncompressed", 32), ("BC7, compressed", 8), ("BC1 (DXT1), compressed", 4)]:
    plain, mipped = texture_bytes(2048, 2048, bits, False), texture_bytes(2048, 2048, bits)
    print(f"2048 x 2048 {name:24} {plain / MB:5.2f} MB, with mipmaps {mipped / MB:5.2f} MB (+{100 * (mipped / plain - 1):.0f}%)")
print(f"1024 x 1024 BC7 with mipmaps:      {texture_bytes(1024, 1024, 8) / MB:5.2f} MB")`, after: `Uncompressed, the texture takes 16 MB, and 21.33 MB with its mipmaps. BC7 cuts that to a quarter and BC1 to an eighth, and every format gains the same 33% from mipmaps. Halving Max Size to 1024 divides the memory by four again: 1.33 MB.` },
      { type: 'chart', title: 'One texture, five import settings', md: `The memory of the same 2048 x 2048 picture under five import settings.`, chart: { kind: 'bar', x: ['RGBA32', 'RGBA32 + mips', 'BC7 + mips', 'BC1 + mips', 'BC7 + mips, Max Size 1024'], series: [{ name: 'Memory (MB)', y: [16.0, 21.33, 5.33, 2.67, 1.33] }], xLabel: 'Import settings', yLabel: 'Memory (MB)' }, after: `From 21.33 MB to 1.33 MB without touching the source file: compression and Max Size are the first settings to check when a game uses too much memory. Numbers from tools/charts/texture_memory.py.` },
      { type: 'check', question: { type: 'mcq', q: 'A 1024 x 1024 texture is stored as uncompressed RGBA32, without mipmaps. How much memory does it take?', options: ['4 MB', '1 MB', '16 MB', '32 MB'], answer: 0, explain: '1024 × 1024 pixels × 32 bits / 8 = 4 194 304 bytes, which is 4 MB.' } },
      { type: 'text', title: 'Packages and the Package Manager', md: `Many engine features come as **packages**: add-ons that a project includes only if it needs them. Examples are the Universal Render Pipeline (which draws the picture), the Input System (keyboards and controllers), Cinemachine (cameras) and the 2D Tilemap Editor (levels painted from tiles).

- **Packages/manifest.json** lists the packages a project uses and their versions.
- The **Package Manager** window (**Window > Package Management > Package Manager**) adds, updates and removes them for you.

Its lists show the packages in the project, the ones in the Unity Registry, the Asset Store assets you own and the editor's built-in features.

Packages do not go into Assets. They appear under **Packages** in the Project window, and Unity keeps the downloaded files in a cache that all your projects share.` },
      { type: 'image', title: "The Package Manager", src: 'assets/images/unity/assets-import-package-manager.png', alt: "The Package Manager window listing the packages of a project, from 2D Sprite and 2D Tilemap Editor to Unity Version Control, with the Input System 1.19.0 selected and its details on the right: from the Unity Registry, technical name com.unity.inputsystem.", after: `All Packages, under Project, lists what the project uses. Under Sources:

- Unity Registry lists what you can add;
- My Assets lists your Asset Store purchases;
- Built-in lists the features of the editor itself.

The technical name on the right, com.unity.inputsystem, is the name the manifest uses. The marks beside the names mean:

- a tick: a package the project asked for;
- a chain link: a package that another package brought in;
- an arrow, as next to AI Navigation: a newer version that can be installed.` },
      { type: 'code', title: 'A few lines of Packages/manifest.json', lang: 'json', run: false, md: `Part of the manifest of a project made from the Universal 3D template, with the 2D Sprite and 2D Tilemap Editor packages added. Each line is a package name and its version.`, code: `{
  "dependencies": {
    "com.unity.2d.sprite": "1.0.0",
    "com.unity.2d.tilemap": "1.0.0",
    "com.unity.inputsystem": "1.19.0",
    "com.unity.render-pipelines.universal": "17.4.0",
    "com.unity.ugui": "2.0.0",
    "com.unity.modules.tilemap": "1.0.0"
  }
}` },
      { type: 'code', title: 'Import settings set by a script', lang: 'csharp', run: false, md: `An **AssetPostprocessor** is a script that runs while Unity imports files. This one gives every texture in Assets/Art/Pixel the settings pixel art needs, so nobody has to set them by hand. It uses the editor's own API (the commands the editor offers to scripts), so it must sit in a folder named Editor.`, code: `using UnityEditor;
using UnityEngine;

// Every texture imported into Assets/Art/Pixel becomes a sharp, uncompressed sprite at 16 pixels per unit.
public class PixelArtImporter : AssetPostprocessor
{
    void OnPreprocessTexture()
    {
        if (!assetPath.StartsWith("Assets/Art/Pixel/")) return;
        var importer = (TextureImporter)assetImporter;
        importer.textureType = TextureImporterType.Sprite;
        importer.spriteImportMode = SpriteImportMode.Single;   // one sprite per file
        importer.spritePixelsPerUnit = 16;
        importer.filterMode = FilterMode.Point;
        importer.textureCompression = TextureImporterCompression.Uncompressed;
        importer.mipmapEnabled = false;
    }
}` },
      { type: 'check', question: { type: 'tf', q: 'Packages that a project uses are copied into its Assets folder.', answer: false, explain: 'Packages appear under Packages in the Project window. The manifest lists them, and Unity keeps their files in a cache outside Assets.' } }
    ],
    when: `- Check the import settings whenever you add art: Texture Type, Max Size and compression decide how it looks and how much memory it takes.
- Move, rename and delete assets in the Project window, so their .meta files go with them.
- Use the Package Manager to add engine features such as the Input System or Cinemachine, and keep Packages/manifest.json in version control.
- Write an AssetPostprocessor when many files need the same settings, such as a folder of pixel art.`,
    pitfalls: `- Moving or renaming files in File Explorer without their .meta files, which breaks every reference to them.
- Leaving .meta files out of version control, so that teammates get new GUIDs and missing references.
- Importing large textures with a Max Size of 4096 or 8192 that the game never shows at that size.
- Leaving pixel art on Bilinear filtering, compression and mipmaps, which blur it.
- Editing files in the Library folder, which Unity overwrites.`,
    takeaways: [
      'Unity imports every file in Assets into the Library folder; the source file never changes.',
      'Each asset\'s .meta file holds its GUID and import settings, and references between assets use the GUID.',
      'A texture takes width × height × bits per pixel / 8 bytes, plus a third for mipmaps; compression and Max Size cut that sharply.',
      'Packages/manifest.json lists the project\'s packages, and the Package Manager edits it for you.'
    ],
    quiz: [
      { type: 'mcq', q: 'Which folder of a Unity project can you delete without losing work, because Unity rebuilds it?', options: ['Library', 'Assets', 'ProjectSettings', 'Packages'], answer: 0, explain: 'Library holds Unity\'s imported copies and caches. Unity rebuilds it from Assets, Packages and ProjectSettings, which hold the real work.' },
      { type: 'mcq', q: 'What does a .meta file hold?', options: ['The asset\'s GUID and its import settings', 'A backup copy of the asset', 'The asset\'s thumbnail', 'A list of the scenes that use the asset'], answer: 0, explain: 'The GUID identifies the asset for every reference to it, and the import settings say how Unity imports it.' },
      { type: 'fill', q: 'A 2048 x 2048 texture compressed with BC7 takes 4 MB without mipmaps. How many MB does it take with its mipmaps? Give one decimal.', answer: ['5.3', '5.33'], explain: 'Mipmaps add a third: 4 × 4 / 3 = 5.33 MB.' },
      { type: 'tf', q: 'Moving an asset to another folder in the Project window keeps every reference to it.', answer: true, explain: 'Unity moves the .meta file along, so the GUID, and every reference that uses it, stays the same.' },
      { type: 'mcq', q: 'Which file lists the packages a project uses, with their versions?', options: ['Packages/manifest.json', 'ProjectSettings/ProjectVersion.txt', 'Assets/packages.txt', 'Library/PackageCache'], answer: 0, explain: 'The manifest lists every package and its version. ProjectVersion.txt records the editor version, and Library/PackageCache is a cache.' },
      { type: 'multi', q: 'Which of these lower the memory a texture takes? Select all that apply.', options: ['A compressed format such as BC7', 'A smaller Max Size', 'Turning mipmaps off', 'Renaming the texture'], answer: [0, 1, 2], explain: 'Compression stores fewer bits per pixel, Max Size keeps fewer pixels, and turning mipmaps off saves the extra third. The name changes nothing.' }
    ],
    problems: [
      {
        id: 'mipmap-chain',
        title: 'The Mipmap Chain',
        difficulty: 'easy',
        prompt: `Write \`mip_chain(width, height)\` that returns the sizes of every mipmap level of a texture, as a list of \`(width, height)\` tuples, starting with the full size.

Each level halves both sides, rounding down, but a side never goes below 1. The chain ends with the \`(1, 1)\` level.

Example: \`mip_chain(8, 2)\` returns \`[(8, 2), (4, 1), (2, 1), (1, 1)]\`.`,
        starter: `def mip_chain(width, height):
    levels = [(width, height)]
    while width > 1 and height > 1:          # stops as soon as one side reaches 1
        width, height = width // 2, height // 2
        levels.append((width, height))
    return levels`,
        solution: `def mip_chain(width, height):
    levels = [(width, height)]
    while width > 1 or height > 1:
        width, height = max(1, width // 2), max(1, height // 2)
        levels.append((width, height))
    return levels`,
        hints: ['Keep going while either side is still bigger than 1, not while both are.', 'max(1, side // 2) halves a side but never lets it reach 0.'],
        explain: `A non-square texture reaches 1 on its short side first, but its long side still has levels to go: an 8 x 2 texture has four levels, not two. Counting levels this way also shows why mipmaps cost a third more memory: each level has a quarter of the pixels of the one before, and 1/4 + 1/16 + ... adds up to 1/3.`,
        tests: [
          { call: 'mip_chain(4, 4)', expect: '[(4, 4), (2, 2), (1, 1)]' },
          { call: 'mip_chain(8, 2)', expect: '[(8, 2), (4, 1), (2, 1), (1, 1)]' },
          { name: 'a single pixel', call: 'mip_chain(1, 1)', expect: '[(1, 1)]', hidden: true },
          { name: 'odd sizes round down', call: 'mip_chain(5, 3)', expect: '[(5, 3), (2, 1), (1, 1)]', hidden: true },
          { name: 'a thin strip', call: 'len(mip_chain(1024, 1))', expect: '11', hidden: true },
          { name: 'a 2048 texture', call: 'len(mip_chain(2048, 2048))', expect: '12', hidden: true }
        ]
      }
    ],
    refs: [
      { title: 'Introduction to assets in Unity (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/AssetWorkflow.html' },
      { title: 'Asset metadata (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/AssetMetadata.html', note: 'What .meta files hold, and moving assets outside Unity' },
      { title: 'Texture Import Settings window reference (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/class-TextureImporter.html' },
      { title: 'Mipmaps (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/texture-mipmaps-introduction.html' },
      { title: 'Package Manager window reference (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/upm-ui.html' },
      { title: 'AssetPostprocessor.OnPreprocessTexture (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/AssetPostprocessor.OnPreprocessTexture.html' }
    ]
  },
  // =====================================================================================
  {
    id: 'sprites-tilemaps',
    branch: 'unity',
    title: 'Sprites, Sorting and Tilemaps',
    short: 'Sprites',
    level: 1,
    minutes: 35,
    prereqs: ['assets-import', 'gameobjects-components'],
    tags: ['sprite', 'Sprite Renderer', 'Pixels Per Unit', 'pixel art', 'Filter Mode', 'Point', 'sorting layer', 'Order in Layer', 'Transparency Sort Mode', 'tilemap', 'Tile Palette', 'Grid', 'WorldToCell', 'SetTile', '2D'],
    summary: 'Make a 2D game look right: sprites at the size you want, pixel art that stays sharp, and characters drawn in front of or behind each other correctly. Then build a level from tiles, and change it from a script.',
    why: `2D games are built from sprites: the flat images of characters, items and scenery. Three settings decide most of how they look:

- the pixels per unit, which sets their size;
- the filter mode, which keeps pixel art crisp or blurs it;
- the sorting, which decides who is drawn in front of whom.

Levels made of tiles add a grid on top. The step from a position in the world to a cell of that grid is where off-by-one bugs with negative coordinates hide.`,
    objectives: [
      'Import a sprite with the right Pixels Per Unit and filter mode, and work out its size in world units',
      'Control which sprite is drawn in front with sorting layers, the order in layer and a custom sorting axis',
      'Build a level with a Grid, Tilemaps and the Tile Palette, and read and change tiles from a script'
    ],
    sections: [
      { type: 'text', title: 'Sprites and pixels per unit', md: `A **sprite** is a texture whose Texture Type is **Sprite (2D and UI)**. A **Sprite Renderer** component draws it in the scene. How big it appears depends on its **Pixels Per Unit** (PPU), an import setting:

$$ size in units = size in pixels / pixels per unit $$
:::where
size in pixels — the width or height of the sprite's image
pixels per unit — how many pixels make one world unit, 100 unless you change it
size in units — how wide or tall the sprite is in the scene
:::

Pixel art is usually drawn on a grid of 16 or 32 pixels, so a PPU of 16 or 32 makes one tile exactly one unit. Give every sprite of a game the same PPU, or their pixels come out in different sizes.

For pixel art, also set **Filter Mode** to **Point (no filter)** and **Compression** to **None**. Smoothing and compression blur the hard edges between pixels.` },
      { type: 'code', title: 'Sizes in units and on screen', md: `Sprite sizes at two PPU values, then how many screen pixels one art pixel covers with an orthographic camera on a screen 1080 pixels high.`, code: `def size_in_units(pixels, ppu):
    return pixels / ppu

for name, (w, h), ppu in [("hero", (32, 32), 16), ("hero", (32, 32), 100), ("tree", (48, 96), 16), ("tile", (16, 16), 16)]:
    print(f"{name:4} {w} x {h} px at {ppu:3} pixels per unit -> {size_in_units(w, ppu):g} x {size_in_units(h, ppu):g} units")

screen_height, ppu = 1080, 16
for ortho_size in [5, 5.625, 4.5]:
    art_pixels = 2 * ortho_size * ppu            # the camera shows 2 x size units, each ppu art pixels high
    print(f"orthographic size {ortho_size:5}: one art pixel is {screen_height / art_pixels:.2f} screen pixels tall")`, after: `At the default 100 PPU, a 32-pixel hero is only 0.32 units tall, a third of a default cube. At 16 PPU it is 2 units.

On screen, an orthographic camera (a camera without perspective, as most 2D games use) of size 5 shows 10 units, which is 160 art pixels. So each art pixel covers 6.75 screen pixels: some rows of the art are drawn 6 pixels tall and others 7, and the art looks uneven.

A size of 5.625 gives exactly 6, which is what the Pixel Perfect Camera component works out for you.`, predict: { type: 'mcq', q: 'A hero sprite is 32 x 32 pixels, and its Pixels Per Unit is left at 100, the default. How many units wide is it?', options: ['0.32', '32', '3.2', '1'], answer: 0, explain: '32 pixels / 100 pixels per unit = 0.32 units: a third of a default cube.', expect: ['hero 32 x 32 px at 100 pixels per unit -> 0.32 x 0.32 units'] } },
      { type: 'image', title: "A pixel-art sprite's import settings", src: 'assets/images/unity/sprites-tilemaps-import.png', alt: "The Inspector showing the import settings of hero.png: Texture Type Sprite (2D and UI), Sprite Mode Single, Pixels Per Unit 16, Filter Mode Point (no filter) and Compression None, with an Open Sprite Editor button.", after: `These settings came from the AssetPostprocessor of [the assets lesson](#/concept/assets-import), which handles every file in Assets/Art/Pixel: one sprite per file, 16 pixels per unit, point filtering and no compression.

Open Sprite Editor, from the 2D Sprite package, sets the pivot and cuts a sheet that holds several sprites into separate ones.` },
      { type: 'text', title: 'Which sprite is drawn in front', md: `Sprites are see-through at their edges, so Unity draws them from back to front, and the order decides what covers what. It compares, in this order:

| First | Then | Then |
| --- | --- | --- |
| **Sorting Layer**: layers higher in the list in **Project Settings > Tags and Layers** are drawn first, behind | **Order in Layer**: within a layer, lower numbers are drawn first | **distance**: the sprite further from the camera is drawn first |

Use:

- sorting layers for the big bands of a scene, such as Background, Ground, Characters and Effects;
- the order in layer for details within one band, such as a shadow at -1 under its character at 0.

A top-down game needs one more rule: a character further up the screen should be behind one lower down. In a Universal 2D project, set **Transparency Sort Mode** to **Custom Axis** with the axis (0, 1, 0) on the project's 2D Renderer Data asset. Sprites with a higher y are then drawn first.` },
      { type: 'image', title: "Sorting layers", src: 'assets/images/unity/sprites-tilemaps-sorting-layers.png', alt: "Project Settings open at Tags and Layers, with the Sorting Layers list showing Default, Background, Ground, Characters and Effects as layers 0 to 4.", after: `The + button under the list adds a layer, and dragging a layer by its handle changes the order. Default is drawn first and Effects last, on top of everything else.` },
      { type: 'code', title: 'Sorting sprites like Unity', md: `Six sprites sorted by the three rules, with the custom axis (0, 1, 0) for the distance.`, code: `LAYERS = ["Background", "Ground", "Characters", "Effects"]    # the Sorting Layers list, top to bottom

sprites = [            # name, sorting layer, order in layer, y position
    ("hero", "Characters", 0, 1.0),
    ("tree", "Characters", 0, 2.5),
    ("shadow", "Characters", -1, 1.0),
    ("grass", "Ground", 0, 0.0),
    ("sky", "Background", 0, 5.0),
    ("spark", "Effects", 0, 1.2),
]
# Drawn first: the layer higher in the list, then the lower order in layer, then (Transparency Sort Mode set to
# Custom Axis (0, 1, 0), as in many top-down games) the sprite further up the screen.
for i, (name, layer, order, y) in enumerate(sorted(sprites, key=lambda s: (LAYERS.index(s[1]), s[2], -s[3])), 1):
    print(f"{i}. {name:6} {layer:10} order {order:2}   y {y}")`, after: `The sky and the grass come first, because their layers are higher in the list. Within Characters:

1. the shadow goes first, because of its order of -1;
2. then the tree, which stands further up the screen;
3. and the hero last, in front of the tree.

The spark is on Effects, so it covers everything, wherever it is.`, predict: { type: 'mcq', q: 'The hero, the tree and the shadow are all on the Characters layer. The shadow has Order in Layer -1, the others 0; the tree stands at y = 2.5 and the hero at y = 1.0, with the custom axis (0, 1, 0). Which of the three is drawn last, in front?', options: ['The hero', 'The tree', 'The shadow', 'They flicker, because the order is undefined'], answer: 0, explain: 'The shadow goes first because of its lower order. The tree and the hero share an order, so the axis decides: the tree is further up, so it is drawn first, and the hero covers it.', expect: ['5. hero   Characters order  0   y 1.0'] } },
      { type: 'demo', title: 'From sprite to tilemap', md: `How tiles, the Tile Palette and the Tilemaps in a scene fit together.`, demo: 'dg-tilemap' },
      { type: 'text', title: 'Tilemaps and the Tile Palette', md: `A **tilemap** builds a level from small images on a grid. **GameObject > 2D Object > Tilemap > Rectangular** adds two objects:

- a **Grid**, which sets the cell size;
- under it, a **Tilemap**, which stores one tile per cell and draws them with its **Tilemap Renderer**.

A level often has several tilemaps under one Grid, such as Ground to walk on and Walls that block, each on its own sorting layer.

A **tile** is an asset that refers to a sprite. You paint with the **Tile Palette** window (**Window > 2D > Tile Palette**):

1. create a palette;
2. drag sprites onto it to make tiles;
3. pick one, and paint in the Scene view.

The window comes with the 2D Tilemap Editor package, which Universal 2D projects include; in other projects, add it in the Package Manager.` },
      { type: 'image', title: "The Tile Palette", src: 'assets/images/unity/sprites-tilemaps-tile-palette.png', alt: "The Tile Palette window with the paint brush selected, Walls as the active tilemap, and a palette called Level Palette that holds a grass tile and a wall tile.", after: `The row of tools along the top selects, moves, paints, fills a box, picks, erases and flood-fills. The drop-down under it chooses the tilemap the brush paints into, here Walls, and the palette below holds the tiles to paint with.` },
      { type: 'image', title: "A small tilemap level", src: 'assets/images/unity/sprites-tilemaps-level.png', alt: "The Unity Editor with a tilemap level. The Hierarchy shows a Grid with the tilemaps Ground and Walls, and a Hero; the Scene view shows grass inside a stone wall with the hero in the middle; the Inspector shows the Walls tilemap with its Tilemap Renderer on the sorting layer Ground, order 1, and a Tilemap Collider 2D.", after: `Ground is filled with grass, and Walls holds the border, painted by the PaintBorder method of the script below.

Both tilemaps are on the sorting layer Ground, and Walls has Order in Layer 1, so it is drawn over the grass. Its Tilemap Collider 2D gives every wall tile a shape for 2D physics. The hero is a Sprite Renderer on the Characters layer, drawn over both.` },
      { type: 'code', title: 'From a world position to a cell', md: `Cells are numbered from the grid's origin, and the cell of a position is found by rounding down. Rounding down and cutting off the fraction differ for negative numbers.`, code: `import math

cell_size = 1.0
for x in [0.3, 1.7, -0.3, -1.2]:
    print(f"x = {x:4}: int() gives cell {int(x / cell_size):2}, floor gives cell {math.floor(x / cell_size):2}")`, after: `For positive positions the two agree. For x = -0.3, int() cuts the fraction off and gives cell 0. But the point lies in the cell that runs from -1 to 0, cell -1, which floor finds.

Code that turns positions into cells with a cast to a whole number, such as (int)x in C#, puts every negative position one cell off. Tilemap.WorldToCell rounds down correctly, so use it.`, predict: { type: 'mcq', q: 'A tilemap has cells 1 unit wide, numbered from 0 at the origin. In which cell does the point x = -0.3 lie?', options: ['-1', '0', '1', 'In none: cells start at 0'], answer: 0, explain: 'Cell -1 covers x from -1 to 0, so it holds -0.3. Cutting off the fraction would give 0, which is wrong for negative positions.', expect: ['x = -0.3: int() gives cell  0, floor gives cell -1'] } },
      { type: 'code', title: 'Tiles from a script', lang: 'csharp', run: false, md: `Coins painted as tiles on a Coins tilemap: the script removes the tile the player stands on and counts it. WorldToCell, HasTile and SetTile take the cell as a Vector3Int.`, code: `using UnityEngine;
using UnityEngine.Tilemaps;

public class CoinTiles : MonoBehaviour
{
    [SerializeField] Tilemap coins;          // a Tilemap whose tiles are coins
    [SerializeField] Transform player;
    int collected;

    void Update()
    {
        Vector3Int cell = coins.WorldToCell(player.position);
        if (coins.HasTile(cell))
        {
            coins.SetTile(cell, null);       // null removes the tile from the cell
            collected++;
            Debug.Log("Coins: " + collected);
        }
    }

    // Paints a rectangle of wall tiles around the cells from (0, 0) to (width - 1, height - 1).
    public static void PaintBorder(Tilemap map, TileBase wall, int width, int height)
    {
        for (int x = -1; x <= width; x++)
        {
            map.SetTile(new Vector3Int(x, -1, 0), wall);
            map.SetTile(new Vector3Int(x, height, 0), wall);
        }
        for (int y = 0; y < height; y++)
        {
            map.SetTile(new Vector3Int(-1, y, 0), wall);
            map.SetTile(new Vector3Int(width, y, 0), wall);
        }
    }
}` },
      { type: 'check', question: { type: 'mcq', q: 'Two sprites are on the same sorting layer. One has Order in Layer 2, the other 5. Which is drawn in front?', options: ['The one with 5', 'The one with 2', 'The one nearer the camera, whatever the order', 'The one added to the scene last'], answer: 0, explain: 'Within a layer, lower orders are drawn first, so the sprite with 5 is drawn last, in front. Distance only decides between equal orders.' } }
    ],
    when: `- Use sprites and the Sprite Renderer for 2D characters, items and effects; give every sprite of a game the same Pixels Per Unit.
- Use sorting layers for the big bands of a scene and the order in layer for details within a band; use a custom sorting axis for top-down depth.
- Use tilemaps for levels built on a grid, and the Tile Palette to paint them; read and change them in scripts with WorldToCell, HasTile and SetTile.`,
    pitfalls: `- Mixing Pixels Per Unit values, so that the pixels of different sprites come out in different sizes.
- Leaving pixel art on Bilinear filtering or with compression, which blurs and smears it.
- Turning positions into cells with a cast to int, which is one cell off for negative positions.
- Giving two sprites the same layer, order and distance, so their order can change from frame to frame.
- Scaling a sprite's GameObject to fix its size instead of setting the right Pixels Per Unit.`,
    takeaways: [
      'A sprite\'s size in units is its size in pixels divided by its Pixels Per Unit.',
      'Point filtering and no compression keep pixel art sharp.',
      'Unity draws sprites by sorting layer, then order in layer, then distance, which a custom axis such as (0, 1, 0) can turn into height on screen.',
      'A Grid holds Tilemaps; tiles are assets that refer to sprites, painted with the Tile Palette and changed in code with SetTile.'
    ],
    quiz: [
      { type: 'fill', q: 'A sprite is 64 pixels wide, and its Pixels Per Unit is 32. How many units wide is it?', answer: ['2'], explain: '64 pixels / 32 pixels per unit = 2 units.' },
      { type: 'mcq', q: 'Which filter mode keeps pixel art sharp when it is drawn larger than its pixels?', options: ['Point (no filter)', 'Bilinear', 'Trilinear', 'None of them: pixel art always blurs'], answer: 0, explain: 'Point takes the nearest pixel, so every art pixel stays a hard-edged square. Bilinear and Trilinear blend neighbouring pixels.' },
      { type: 'mcq', q: 'Sprite A is on the sorting layer Characters, sprite B on Background, which is higher in the Sorting Layers list. Which is drawn in front?', options: ['A, because layers lower in the list are drawn later, on top', 'B, because it is higher in the list', 'Whichever is nearer the camera', 'Whichever was created first'], answer: 0, explain: 'Unity draws the layers in list order, top to bottom, so Background is drawn first and Characters on top of it.' },
      { type: 'tf', q: 'On the same sorting layer, a sprite with Order in Layer -1 is drawn behind a sprite with Order in Layer 3.', answer: true, explain: 'Lower orders are drawn first, so -1 ends up behind 3.' },
      { type: 'mcq', q: 'Which call gives the cell of a tilemap that a world position falls in?', options: ['tilemap.WorldToCell(position)', 'tilemap.GetTile(position)', 'tilemap.CellToWorld(position)', 'Vector3Int.RoundToInt(position)'], answer: 0, explain: 'WorldToCell uses the grid\'s origin and cell size and rounds down. CellToWorld goes the other way, and rounding to the nearest whole number puts half of every cell in its neighbour.' },
      { type: 'mcq', q: 'In a top-down game, characters further up the screen should be drawn behind those lower down. What do you set?', options: ['Transparency Sort Mode to Custom Axis with (0, 1, 0)', 'Every sprite\'s Order in Layer by hand, every frame', 'A separate sorting layer for each character', 'The camera\'s field of view'], answer: 0, explain: 'With the custom axis (0, 1, 0), the distance used for sorting comes from the y position, so sprites further up are drawn first.' }
    ],
    problems: [
      {
        id: 'world-to-cell',
        title: 'Which Cell Is That',
        difficulty: 'easy',
        prompt: `Write \`world_to_cell(x, y, cell_size=1.0, origin=(0.0, 0.0))\` that returns the \`(column, row)\` of the tilemap cell that holds the world position \`(x, y)\`, like \`Tilemap.WorldToCell\` for a rectangular grid.

Cell \`(0, 0)\` starts at \`origin\` and covers \`cell_size\` units in x and in y; cells to the left of and below the origin have negative numbers. A point exactly on a cell's lower or left edge belongs to that cell.

Example: \`world_to_cell(2.5, 0.4)\` returns \`(2, 0)\`, and \`world_to_cell(-0.5, 1.5)\` returns \`(-1, 1)\`.`,
        starter: `def world_to_cell(x, y, cell_size=1.0, origin=(0.0, 0.0)):
    return (int((x - origin[0]) / cell_size), int((y - origin[1]) / cell_size))     # int() rounds towards zero`,
        solution: `import math

def world_to_cell(x, y, cell_size=1.0, origin=(0.0, 0.0)):
    return (math.floor((x - origin[0]) / cell_size), math.floor((y - origin[1]) / cell_size))`,
        hints: ['Measure from the origin, divide by the cell size, then round down.', 'int() rounds towards zero, so int(-0.5) is 0; math.floor(-0.5) is -1.'],
        explain: `Rounding down is the only rule that gives every cell the same width on both sides of the origin. Cutting off the fraction makes cell 0 twice as wide, from -1 to 1, and shifts every negative position by one cell, a bug that only shows up once the player walks left of the origin.`,
        tests: [
          { call: 'world_to_cell(2.5, 0.4)', expect: '(2, 0)' },
          { call: 'world_to_cell(-0.5, 1.5)', expect: '(-1, 1)' },
          { name: 'just below zero', call: 'world_to_cell(-3.0, -0.01)', expect: '(-3, -1)', hidden: true },
          { name: 'half-unit cells', call: 'world_to_cell(1.9, 3.1, cell_size=0.5)', expect: '(3, 6)', hidden: true },
          { name: 'a shifted origin', call: 'world_to_cell(0.0, 0.0, origin=(0.5, 0.5))', expect: '(-1, -1)', hidden: true },
          { name: 'big cells and a shifted origin', call: 'world_to_cell(10.0, -10.0, cell_size=2.0, origin=(-1.0, 1.0))', expect: '(5, -6)', hidden: true }
        ]
      }
    ],
    refs: [
      { title: 'Sprites (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/sprite/sprite-landing.html' },
      { title: 'Change the sorting order of 2D GameObjects (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/2d-renderer-sorting.html' },
      { title: '2D Renderer asset reference (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/urp/2DRendererData-overview.html', note: 'Transparency Sort Mode and Transparency Sort Axis' },
      { title: 'Tilemaps (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/tilemaps/tilemaps-landing.html' },
      { title: 'GridLayout.WorldToCell (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/GridLayout.WorldToCell.html' },
      { title: 'Tilemap.SetTile (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/Tilemaps.Tilemap.SetTile.html' }
    ]
  },
  // =====================================================================================
  {
    id: 'prefabs',
    branch: 'unity',
    title: 'Prefabs and Variants',
    short: 'Prefabs',
    level: 1,
    minutes: 35,
    prereqs: ['gameobjects-components'],
    tags: ['prefab', 'prefab instance', 'override', 'Apply', 'Revert', 'Prefab Mode', 'prefab variant', 'nested prefab', 'Instantiate', 'clone', 'spawner'],
    summary: 'Build an enemy, a pickup or a door once, place it as often as you like, and change every copy by editing one asset. You will also make variations of a design, and create new copies from a script while the game runs.',
    why: `Enemies, pickups, bullets and doors are the same objects placed again and again. Without prefabs, a change to the enemy means editing every copy by hand. With them, you edit one asset and every enemy follows, while each copy can still keep its own differences.

Prefabs are also how scripts create objects while the game runs, from a bullet for every shot to a wave of enemies.`,
    objectives: [
      'Create a prefab, place instances of it, and edit it in Prefab Mode',
      'Predict which values an instance takes from its prefab and which it overrides, and apply or revert overrides',
      'Build prefab variants, and spawn prefabs from a script with Instantiate'
    ],
    sections: [
      { type: 'text', title: 'One asset, many instances', md: `Drag a GameObject from the Hierarchy into the Project window, and it becomes a **prefab**: an asset that stores the object with its components, their values and its children.

The object in the scene becomes an **instance** of it, and its name turns blue in the Hierarchy. Drag the prefab into the scene as often as you like: every instance is linked to the asset.

Change the prefab asset, and every instance changes with it. That is the point of prefabs: one place to edit an enemy, however many enemies the levels hold.` },
      { type: 'demo', title: 'Prefabs, instances and variants', md: `One prefab asset, its instances in a scene with their overrides, and a variant.`, demo: 'dg-prefab' },
      { type: 'text', title: 'Overrides', md: `An instance can differ from its prefab: change a value on it, and that value becomes an **override**. The Inspector shows it in bold, with a blue line in the margin.

An override wins over the prefab, so later changes to the same value in the prefab no longer reach that instance. Every value it does not override still follows the prefab.

Adding or removing a component or a child on an instance counts as an override too. The **Overrides** drop-down at the top of the Inspector lists them all:

- **Apply All** writes them into the prefab, so every instance gets them;
- **Revert All** throws them away.` },
      { type: 'code', title: 'Which value wins', md: `Three instances of one Enemy prefab, two of them with an override, before and after the prefab changes.`, code: `enemy_prefab = {"speed": 3.0, "health": 50, "color": "red"}
overrides = {"A": {}, "B": {"speed": 6.0}, "C": {"color": "blue"}}     # what each instance in the scene changed

def value(instance, key):
    return overrides[instance].get(key, enemy_prefab[key])                # an override wins over the prefab

def show(title):
    print(title)
    for name in overrides:
        print(f"  {name}: speed {value(name, 'speed')}, health {value(name, 'health')}, color {value(name, 'color')}")

show("three instances of Enemy:")
enemy_prefab["speed"] = 4.0            # edit the prefab asset: every instance that did not override it follows
enemy_prefab["health"] = 80
show("after editing the prefab:")`, after: `Every instance gets the new health of 80, because none overrides it. A and C get the new speed of 4; B keeps its own 6, because its override wins. C keeps its blue colour for the same reason.`, predict: { type: 'mcq', q: 'Instance B overrides speed to 6. The prefab\'s speed then changes from 3 to 4, and its health from 50 to 80. What does B end up with?', options: ['speed 6, health 80', 'speed 4, health 80', 'speed 6, health 50', 'speed 4, health 50'], answer: 0, explain: 'B\'s override keeps its speed at 6, and the health, which B does not override, follows the prefab to 80.', expect: ['  B: speed 6.0, health 80, color red'] } },
      { type: 'image', title: "An instance with an override", src: 'assets/images/unity/prefabs-overrides.png', alt: "The Unity Editor with four capsule enemies. The Hierarchy lists the prefab instances Enemy A, Enemy B, Enemy C and FastEnemy in blue; Enemy B is selected, its Speed of 6 is bold with a blue bar beside it, and the open Overrides drop-down lists Mover (Script), with Revert All and Apply All.", after: `Enemy B overrides the speed, so the Overrides drop-down lists its Mover component, and a bar marks it in the Hierarchy. Enemy C has a bar too, for a component added to it. FastEnemy is an instance of the variant, which its icon shows.` },
      { type: 'text', title: 'Prefab Mode and variants', md: `Double-click a prefab in the Project window, or press **Open** on an instance, and **Prefab Mode** opens. The Scene view and the Hierarchy show the prefab alone, and a breadcrumb, a trail of links at the top of the Hierarchy, leads back to the scene. Changes made here go into the asset itself.

A **prefab variant** is a prefab built on another: right-click a prefab and choose **Create > Prefab Variant**. A FastEnemy variant of Enemy stores only what differs, such as a higher speed, and inherits everything else. So a fix to Enemy reaches FastEnemy as well.

Prefabs can also be **nested**: a Weapon prefab inside the Enemy prefab stays linked to its own asset.` },
      { type: 'image', title: "Prefab Mode", src: 'assets/images/unity/prefabs-prefab-mode.png', alt: "The Enemy prefab open in Prefab Mode: the Hierarchy shows only Enemy, under a header with a back arrow; the Scene view shows the capsule alone, with the breadcrumb Scenes, Enemy and an Auto Save toggle above it; the Inspector shows Speed 5.", after: `The Hierarchy shows the prefab alone, and its back arrow, or the Scenes breadcrumb above the Scene view, leads back to the scene. Speed reads 5 here, the prefab's own value: Enemy A follows it, while Enemy B keeps its override of 6. With Auto Save ticked, each change goes into the asset as you make it.` },
      { type: 'text', title: 'Spawning prefabs from a script', md: `Two calls create instances while the game runs:

- \`Instantiate(prefab, position, rotation)\` makes a new instance;
- \`Instantiate(prefab, position, rotation, parent)\` also puts it under a parent.

The copy gets the prefab's name followed by (Clone). If the field holding the prefab has a component type, such as \`[SerializeField] Rigidbody bulletPrefab;\`, Instantiate returns that component of the new copy, ready to use. Remove an instance with \`Destroy(gameObject)\`.

Spawning and destroying many objects every second, such as bullets, costs time and memory; [the profiling lesson](#/concept/profiling-performance) shows how to reuse them instead.` },
      { type: 'code', title: 'A spawner', lang: 'csharp', run: false, md: `Every two seconds the spawner makes an enemy at one of its spawn points, as long as fewer than five are alive. Destroyed enemies compare equal to null, which is how it forgets them.`, code: `using System.Collections.Generic;
using UnityEngine;

public class Spawner : MonoBehaviour
{
    [SerializeField] GameObject enemyPrefab;    // drag the prefab asset here from the Project window
    [SerializeField] Transform[] spawnPoints;
    [SerializeField] float interval = 2f;       // seconds between spawns
    [SerializeField] int maxAlive = 5;
    readonly List<GameObject> alive = new List<GameObject>();
    float nextSpawn;

    void Update()
    {
        alive.RemoveAll(enemy => enemy == null);       // destroyed enemies compare equal to null
        if (Time.time < nextSpawn || alive.Count >= maxAlive) return;
        nextSpawn = Time.time + interval;
        Transform point = spawnPoints[Random.Range(0, spawnPoints.Length)];
        alive.Add(Instantiate(enemyPrefab, point.position, point.rotation, transform));
    }
}` },
      { type: 'check', question: { type: 'mcq', q: 'The Speed field of a prefab instance is shown in bold in the Inspector. What does that mean?', options: ['The instance overrides the prefab\'s speed', 'The speed cannot be changed', 'The speed is the same as in the prefab', 'The field has a Header attribute'], answer: 0, explain: 'Bold marks an override: this instance keeps its own speed whatever the prefab says.' } }
    ],
    when: `- Make a prefab of anything placed more than once, or spawned while the game runs: enemies, pickups, bullets, doors, UI pieces.
- Use overrides for the few differences between instances, and Apply when a change should reach every instance.
- Use variants for kinds of the same thing, such as FastEnemy and ArmouredEnemy, and nested prefabs for parts shared by several prefabs.`,
    pitfalls: `- Editing an instance when you meant to change every instance: the change stays an override until you apply it.
- Pressing Apply All when only one instance should differ, which changes every instance.
- Unpacking a prefab instance, which cuts its link to the asset for good.
- Instantiating and destroying hundreds of objects every second instead of reusing them.
- Keeping a reference to a destroyed instance and using it: it compares equal to null.`,
    takeaways: [
      'A prefab is a saved GameObject; its instances follow every change to it except their overrides.',
      'Overrides show in bold, and the Overrides drop-down applies them to the prefab or reverts them.',
      'Prefab Mode edits the asset; a variant inherits from a base prefab and stores only what differs.',
      'Instantiate creates instances at runtime and returns the component type of the field it is given.'
    ],
    quiz: [
      { type: 'mcq', q: 'What happens to the instances of a prefab when you change a value in the prefab asset?', options: ['Every instance that does not override that value takes the new value', 'Nothing, until you press Apply on each instance', 'Every instance takes the new value, overrides included', 'The instances lose their link to the prefab'], answer: 0, explain: 'Instances follow the prefab for every value they do not override; overrides keep their own values.' },
      { type: 'mcq', q: 'Which action sends the overrides of one instance into the prefab asset, so every instance gets them?', options: ['Apply All in the Overrides drop-down', 'Revert All', 'Unpack Prefab', 'Select'], answer: 0, explain: 'Apply All writes the overrides into the prefab. Revert All discards them, and unpacking cuts the link.' },
      { type: 'tf', q: 'A prefab variant stores a full copy of its base prefab.', answer: false, explain: 'A variant stores only what differs from its base and inherits everything else, so changes to the base reach it.' },
      { type: 'mcq', q: 'A field is declared as [SerializeField] Rigidbody bulletPrefab. What does Instantiate(bulletPrefab, position, rotation) return?', options: ['The Rigidbody of the new copy', 'The prefab asset itself', 'A GameObject', 'Nothing'], answer: 0, explain: 'Instantiate copies the whole GameObject and returns the same type it was given: here the new copy\'s Rigidbody.' },
      { type: 'fill', q: 'A script spawns a prefab named Enemy with Instantiate. What does Unity name the new copy?', answer: ['Enemy(Clone)', 'Enemy (Clone)'], explain: 'Instantiate adds (Clone) to the name of the original, so the copy is called Enemy(Clone).' },
      { type: 'multi', q: 'Which of these count as overrides on a prefab instance? Select all that apply.', options: ['Changing a field\'s value', 'Adding a component', 'Adding a child GameObject', 'Selecting the instance in the Hierarchy'], answer: [0, 1, 2], explain: 'Changed values, added or removed components and added or removed children are all overrides. Selecting changes nothing.' }
    ],
    problems: [
      {
        id: 'prefab-overrides',
        title: 'Prefab, Variant, Instance',
        difficulty: 'easy',
        prompt: `A value of a prefab instance comes from a chain: the base prefab, then any variants built on it, then the instance's own overrides. Each level is a dictionary that holds only the values it sets.

Write \`resolve(chain, key)\` that returns the value an instance shows for \`key\`. \`chain\` lists the dictionaries from the base prefab to the instance; the last level that sets \`key\` wins. Return \`None\` when no level sets it.

Example: \`resolve([{"speed": 3, "hp": 50}, {"speed": 7}], "speed")\` returns \`7\`, and the same chain gives \`50\` for \`"hp"\`.`,
        starter: `def resolve(chain, key):
    for layer in chain:                         # the prefab first: overrides never win
        if key in layer:
            return layer[key]
    return None`,
        solution: `def resolve(chain, key):
    for layer in reversed(chain):
        if key in layer:
            return layer[key]
    return None`,
        hints: ['The most specific level, the instance, is at the end of the list: look there first.', 'Test with key in layer rather than layer.get(key), so that an override set to None still counts.'],
        explain: `Searching from the instance back to the base prefab is exactly how Unity decides what an instance shows: the nearest level that sets a value wins. Because each level stores only what it changes, a fix to the base prefab reaches every variant and instance that does not override it.`,
        tests: [
          { call: 'resolve([{"speed": 3}, {"speed": 7}], "speed")', expect: '7' },
          { call: 'resolve([{"speed": 3, "hp": 50}, {"speed": 7}], "hp")', expect: '50' },
          { name: 'the instance wins over the variant', call: 'resolve([{"speed": 3}, {"speed": 7}, {"speed": 5}], "speed")', expect: '5', hidden: true },
          { name: 'a key nobody sets', call: 'resolve([{"speed": 3}], "color")', expect: 'None', hidden: true },
          { name: 'a variant that sets nothing', call: 'resolve([{"drops": "coin"}, {}, {"drops": "gem"}], "drops")', expect: '"gem"', hidden: true },
          { name: 'an empty chain', call: 'resolve([], "speed")', expect: 'None', hidden: true },
          { name: 'an override set to None', call: 'resolve([{"weapon": "sword"}, {"weapon": None}], "weapon")', expect: 'None', hidden: true }
        ]
      }
    ],
    refs: [
      { title: 'Prefabs (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/Prefabs.html' },
      { title: 'Override prefab instances (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/PrefabInstanceOverrides.html' },
      { title: 'Edit prefab assets (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/EditingInPrefabMode.html', note: 'Prefab Mode' },
      { title: 'Create variations of prefabs (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/PrefabVariants.html' },
      { title: 'Object.Instantiate (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/Object.Instantiate.html' }
    ]
  },
  // =====================================================================================
  {
    id: 'scenes',
    branch: 'unity',
    title: 'Scenes and Scene Loading',
    short: 'Scenes',
    level: 1,
    minutes: 30,
    prereqs: ['prefabs'],
    tags: ['scene', 'SceneManager', 'LoadScene', 'LoadSceneAsync', 'AsyncOperation', 'progress', 'allowSceneActivation', 'additive loading', 'LoadSceneMode', 'DontDestroyOnLoad', 'Build Profiles', 'scene list', 'build index', 'active scene', 'loading screen'],
    summary: 'Move the player between the menu and the levels of your game, show a loading bar that really fills, and keep the music playing from one level to the next.',
    why: `Every game moves between scenes:

- from the title menu to the first level;
- from one level to the next;
- in large worlds, pieces of the map loaded in and out as the player walks.

Knowing what survives a scene change saves a lot of confusing bugs. So does knowing how to show a loading bar that really reaches the end, and how to keep a music player or the player's stats alive across levels.`,
    objectives: [
      'Add scenes to the build and load them by name or build index with SceneManager',
      'Predict which scenes and objects exist after single and additive loads, and keep objects with DontDestroyOnLoad',
      'Load a scene in the background with LoadSceneAsync and show its progress'
    ],
    sections: [
      { type: 'text', title: 'Scenes and the build', md: `Each scene is an asset, a .unity file in the Project window, and holds its own GameObjects: one scene for the main menu, one for each level.

A build, the finished game that runs without Unity, includes only the scenes in the **scene list** of the **Build Profiles** window. Open it with **File > Build Profiles**, then **Scene List** at the top of its left column. Drag scenes into it, or press **Add Open Scenes**.

Their order sets their **build index**, from 0: the scene at index 0 is the one a build starts with.

Scripts load scenes through \`SceneManager\`, in the \`UnityEngine.SceneManagement\` namespace, by name or by build index.` },
      { type: 'image', title: "The scene list", src: 'assets/images/unity/scenes-scene-list.png', alt: "The Build Profiles window open at Scene List, listing Scenes/Game/MainMenu, Scenes/Game/Level1 and Scenes/Game/Level2 with the build indexes 0, 1 and 2, and an Add Open Scenes button.", after: `Every platform in the Platforms list uses this shared scene list, unless you create a build profile of your own. The numbers on the right are the build indexes: drag a scene to move it, and untick it to leave it out of builds.` },
      { type: 'text', title: 'Loading a scene', md: `There are two ways to load a scene:

- \`SceneManager.LoadScene("Level1")\` loads in **single** mode: it unloads every scene that is loaded and destroys their objects, then loads Level1.
- \`SceneManager.LoadScene("HUD", LoadSceneMode.Additive)\` loads in **additive** mode: the new scene joins the ones already loaded. That suits a HUD (the display of health and score) that stays while levels change, or pieces of a big world.

To keep an object across single loads, such as a music player, call \`DontDestroyOnLoad(gameObject)\` on it. Unity moves it to a special scene called DontDestroyOnLoad, which no load unloads. It works only on root GameObjects, those without a parent.` },
      { type: 'code', title: 'Single and additive loads', md: `What is loaded, and which objects exist, after each step: a music player kept with DontDestroyOnLoad, a single load and an additive one.`, code: `scene_objects = {"MainMenu": ["Menu UI", "Music"], "Level1": ["Player", "Enemies"], "HUD": ["Health bar"]}
loaded = ["MainMenu"]
dont_destroy = []                      # the special DontDestroyOnLoad scene

def report(action):
    alive = [o for s in loaded for o in scene_objects[s]] + dont_destroy
    print(f"{action:30} scenes {loaded}, objects {alive}")

report("start")
scene_objects["MainMenu"].remove("Music")
dont_destroy.append("Music")           # DontDestroyOnLoad(music): it leaves its scene
report("DontDestroyOnLoad(Music)")
loaded = ["Level1"]                    # LoadScene("Level1"): single mode unloads every other scene
report('LoadScene("Level1")')
loaded = loaded + ["HUD"]              # LoadScene("HUD", LoadSceneMode.Additive): added to what is loaded
report('LoadScene("HUD", Additive)')`, after: `The single load unloads MainMenu and destroys the Menu UI, but the music player survives, because it lives in the DontDestroyOnLoad scene. The additive load keeps Level1 and adds the HUD next to it.`, predict: { type: 'mcq', q: 'The Music object was kept with DontDestroyOnLoad while MainMenu was loaded. Then LoadScene("Level1") runs in single mode. Which objects exist afterwards?', options: ['Player, Enemies and Music', 'Player and Enemies', 'Menu UI, Music, Player and Enemies', 'Only Music'], answer: 0, explain: 'The single load unloads MainMenu with its Menu UI and loads Level1. Music lives in the DontDestroyOnLoad scene, which no load touches.', expect: ["objects ['Player', 'Enemies', 'Music']"] } },
      { type: 'text', title: 'Loading in the background', md: `\`LoadScene\` finishes the load during the next frame, and a big scene freezes the game while it loads. \`SceneManager.LoadSceneAsync\` loads in the background instead. It returns an **AsyncOperation**, whose \`progress\` climbs while the scene loads and whose \`isDone\` turns true at the end.

Set \`allowSceneActivation\` to false, and the load stops just before the switch, with progress at **0.9**, until you set it back to true. That leaves time for a last frame of the loading screen, or a "press any key". A loading bar should therefore show \`progress / 0.9\`, or it never fills past 90%.` },
      { type: 'code', title: 'A loading bar that reaches the end', md: `The raw progress against what the loading bar shows.`, code: `# AsyncOperation.progress climbs to 0.9 while the scene loads; with allowSceneActivation = false it waits there
for raw in [0.0, 0.3, 0.6, 0.9]:
    print(f"progress {raw:.1f} -> loading bar {min(1.0, raw / 0.9):4.0%}")`, after: `Dividing by 0.9 maps the loading part of the work onto the whole bar, so it is full when the scene is ready to switch. The last tenth of AsyncOperation.progress belongs to the switch itself.` },
      { type: 'code', title: 'A loading screen and a music player', lang: 'csharp', run: false, md: `LevelLoader loads a level in the background and fills a UI Slider (GameObject > UI > Slider; the UI lesson covers it) as it goes. MusicPlayer survives every load, and destroys any second copy that appears when the menu scene loads again.`, code: `using System.Collections;
using UnityEngine;
using UnityEngine.SceneManagement;
using UnityEngine.UI;

public class LevelLoader : MonoBehaviour
{
    [SerializeField] Slider progressBar;          // a UI Slider from 0 to 1
    [SerializeField] string levelName = "Level1";

    public void LoadLevel() => StartCoroutine(Load());

    IEnumerator Load()
    {
        AsyncOperation op = SceneManager.LoadSceneAsync(levelName);
        op.allowSceneActivation = false;          // stop at 0.9 until we say so
        while (op.progress < 0.9f)
        {
            progressBar.value = op.progress / 0.9f;
            yield return null;
        }
        progressBar.value = 1f;
        yield return new WaitForSeconds(0.5f);    // let the full bar show for a moment
        op.allowSceneActivation = true;           // switch to the new scene
    }
}

public class MusicPlayer : MonoBehaviour
{
    static MusicPlayer instance;

    void Awake()
    {
        if (instance != null) { Destroy(gameObject); return; }   // a second copy, from loading the menu again
        instance = this;
        DontDestroyOnLoad(gameObject);
    }
}` },
      { type: 'check', question: { type: 'mcq', q: 'Level1 and a HUD scene are loaded, the HUD additively. Then SceneManager.LoadScene("Level2") runs. Which scenes are loaded afterwards?', options: ['Only Level2', 'Level2 and the HUD', 'Level1, the HUD and Level2', 'Level1 and Level2'], answer: 0, explain: 'LoadScene without a mode loads in single mode, which unloads every loaded scene, the HUD included. Load the HUD again additively, or keep its root objects with DontDestroyOnLoad.' } },
      { type: 'text', title: 'Several scenes at once', md: `With several scenes loaded, one is the **active scene**: new objects from Instantiate go into it, and its lighting settings apply.

- \`SceneManager.SetActiveScene\` changes it.
- \`SceneManager.UnloadSceneAsync\` unloads one additive scene; the last loaded scene can never be unloaded.

The editor works the same way: drag a second scene from the Project window into the Hierarchy to edit both at once.` }
    ],
    when: `- Use one scene per level or menu, and keep the order of the scene list in the Build Profiles window deliberate: index 0 starts the game.
- Load with LoadSceneAsync for anything big, behind a loading screen, and with LoadSceneMode.Additive for a HUD or pieces of a large world.
- Keep objects that must outlive a level, such as music or the player's stats, with DontDestroyOnLoad on a root GameObject, and guard against duplicates.`,
    pitfalls: `- Loading a scene that is not in the Build Profiles scene list, which fails in a build.
- A loading bar that stops at 90%, because AsyncOperation.progress stops at 0.9 until the switch.
- Calling DontDestroyOnLoad on a child object, which does not work: it only keeps root GameObjects.
- A second music player, or a second game manager, every time the menu scene loads again.
- Loading the HUD in single mode, which unloads the level.`,
    takeaways: [
      'Scenes in the Build Profiles scene list load by name or by build index; index 0 starts the game.',
      'Single loads replace every loaded scene; additive loads add to them.',
      'DontDestroyOnLoad keeps a root GameObject alive across loads, in a scene of its own.',
      'LoadSceneAsync loads in the background; its progress stops at 0.9 while allowSceneActivation is false, so a bar shows progress / 0.9.'
    ],
    quiz: [
      { type: 'fill', q: 'The scene list in Build Profiles holds MainMenu, Level1 and Level2, in that order. What is the build index of Level1?', answer: ['1'], explain: 'Build indexes count from 0 in list order: MainMenu is 0, Level1 is 1 and Level2 is 2.' },
      { type: 'mcq', q: 'What does SceneManager.LoadScene("Level2") do to the scenes already loaded?', options: ['Unloads them all and loads Level2', 'Keeps them and adds Level2', 'Unloads only the active scene', 'Nothing until LoadSceneAsync is called'], answer: 0, explain: 'Without a mode, LoadScene uses single mode, which unloads every loaded scene first.' },
      { type: 'mcq', q: 'Which call keeps a music player alive when the next level loads?', options: ['DontDestroyOnLoad(gameObject), on a root GameObject', 'SceneManager.SetActiveScene(scene)', 'Loading the level with LoadSceneMode.Additive', 'Instantiate(gameObject)'], answer: 0, explain: 'DontDestroyOnLoad moves the object into a scene that loads never unload. It only works on root GameObjects.' },
      { type: 'tf', q: 'With allowSceneActivation set to false, AsyncOperation.progress climbs to 1 and then waits.', answer: false, explain: 'It stops at 0.9 and waits there until allowSceneActivation is true; the rest belongs to the switch.' },
      { type: 'mcq', q: 'Why load a HUD scene with LoadSceneMode.Additive?', options: ['So it stays loaded next to each level instead of replacing it', 'Because UI cannot be in a normal scene', 'Because additive loads are always faster', 'So that it is saved inside the level'], answer: 0, explain: 'Additive loading adds the HUD to the loaded scenes, so it can stay while the levels change around it.' },
      { type: 'multi', q: 'Which of these are true of DontDestroyOnLoad? Select all that apply.', options: ['It only works on root GameObjects', 'The object moves into a special scene called DontDestroyOnLoad', 'Loading the menu again can create a second copy, unless the script checks for one', 'It keeps every object of the current scene alive'], answer: [0, 1, 2], explain: 'It keeps one root GameObject, with its children, in a scene of its own, and nothing stops the scene that created it from creating another copy when it loads again.' }
    ],
    problems: [
      {
        id: 'scene-loading',
        title: 'Which Scenes Are Loaded',
        difficulty: 'easy',
        prompt: `Write \`scenes_after(ops, start="Boot")\` that returns the list of loaded scenes, in loading order, after a list of operations. The game starts with only \`start\` loaded. Each operation is a tuple \`(kind, name)\`:

- \`("single", name)\`: unload everything and load \`name\`, like \`LoadScene(name)\`;
- \`("additive", name)\`: add \`name\` after the loaded scenes, like \`LoadScene(name, LoadSceneMode.Additive)\`; a scene can be loaded more than once;
- \`("unload", name)\`: unload the first loaded copy of \`name\`. Ignore it when \`name\` is not loaded, or when it is the only scene loaded, because Unity never unloads the last scene.

Example: \`scenes_after([("additive", "HUD"), ("single", "Level2")])\` returns \`["Level2"]\`.`,
        starter: `def scenes_after(ops, start="Boot"):
    loaded = [start]
    for op, name in ops:
        if op in ("single", "additive"):        # treats every load as additive
            loaded.append(name)
        elif op == "unload" and name in loaded:
            loaded.remove(name)
    return loaded`,
        solution: `def scenes_after(ops, start="Boot"):
    loaded = [start]
    for op, name in ops:
        if op == "single":
            loaded = [name]
        elif op == "additive":
            loaded.append(name)
        elif op == "unload" and name in loaded and len(loaded) > 1:
            loaded.remove(name)
    return loaded`,
        hints: ['A single load throws the whole list away: start a new list with only the new scene.', 'list.remove removes the first copy only, which is what the rule asks for; check the length before you remove.'],
        explain: `The difference between single and additive loads is the whole lesson in two lines: single replaces the list, additive appends to it. The guard on unload mirrors Unity, which refuses to unload the last loaded scene, because a game always needs one.`,
        tests: [
          { call: 'scenes_after([("single", "Level1")])', expect: '["Level1"]' },
          { call: 'scenes_after([("additive", "HUD")])', expect: '["Boot", "HUD"]' },
          { name: 'a single load after an additive one', call: 'scenes_after([("additive", "HUD"), ("single", "Level2")])', expect: '["Level2"]', hidden: true },
          { name: 'unloading an additive scene', call: 'scenes_after([("additive", "HUD"), ("unload", "HUD")])', expect: '["Boot"]', hidden: true },
          { name: 'the last scene stays', call: 'scenes_after([("unload", "Boot")])', expect: '["Boot"]', hidden: true },
          { name: 'a scene that is not loaded', call: 'scenes_after([("unload", "Shop")])', expect: '["Boot"]', hidden: true },
          { name: 'two copies of one scene', call: 'scenes_after([("additive", "Chunk"), ("additive", "Chunk"), ("unload", "Chunk")])', expect: '["Boot", "Chunk"]', hidden: true },
          { name: 'no operations', call: 'scenes_after([])', expect: '["Boot"]', hidden: true }
        ]
      }
    ],
    refs: [
      { title: 'Introduction to scenes (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/CreatingScenes.html' },
      { title: 'Introduction to build profiles (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/build-profiles.html' },
      { title: 'SceneManager.LoadSceneAsync (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/SceneManagement.SceneManager.LoadSceneAsync.html' },
      { title: 'AsyncOperation.allowSceneActivation (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/AsyncOperation-allowSceneActivation.html', note: 'Why progress stops at 0.9' },
      { title: 'Object.DontDestroyOnLoad (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/Object.DontDestroyOnLoad.html' },
      { title: 'Work with multiple scenes in Unity (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/MultiSceneEditing.html' }
    ]
  },
  // =====================================================================================
  {
    id: 'input-system',
    branch: 'unity',
    title: 'The Input System',
    short: 'Input',
    level: 1,
    minutes: 35,
    prereqs: ['monobehaviour-lifecycle', 'gameobjects-components'],
    tags: ['Input System', 'input action', 'action map', 'binding', 'composite', 'project-wide actions', 'InputSystem.actions', 'ReadValue', 'WasPressedThisFrame', 'deadzone', 'processor', 'gamepad', 'rebinding', 'Keyboard.current'],
    summary: "Let players control your game with a keyboard, a gamepad or a touch screen through the same code, and let them change their controls. You will read actions such as Move and Jump, keep worn sticks from drifting, and save the player's own choice of keys.",
    why: `A game that reads the W key directly works on one keyboard layout and nothing else. Players use gamepads, arrow keys, other layouts and their own preferences, and they expect to change their controls.

With the Input System, a script asks for what the player wants to do, such as Move or Jump, and separate settings decide which keys and buttons produce it. So one script serves the keyboard, every gamepad and a menu for changing the controls.

Ignoring the small movements near a stick's centre, in the right way, is what makes a stick feel precise instead of drifting or sticky.`,
    objectives: [
      'Read actions such as Move and Jump from the project-wide actions with InputSystem.actions',
      'Explain action maps, bindings and composites, and how the stick deadzone processor shapes a stick\'s value',
      'Let players rebind an action at runtime and keep their choice'
    ],
    sections: [
      { type: 'text', title: 'Actions, bindings and devices', md: `The Input System has three layers:

| Layer | What it is | Example |
| --- | --- | --- |
| **Action** | something the player does, which scripts read | Move, Look, Jump, Attack |
| **Binding** | a control that triggers the action | the W key, the left stick, the south button of a gamepad |
| **Action map** | a group of actions used together | Player while playing, UI in menus |

New Unity 6 projects include an asset of **project-wide actions**, InputSystem_Actions. It holds two maps:

- a Player map: Move, Look, Attack, Interact, Crouch, Jump, Previous, Next and Sprint;
- a UI map.

They are already bound to keyboard and mouse, gamepads, touch and XR (extended reality: virtual and augmented reality) controllers. Scripts reach them with \`InputSystem.actions\`, without any setup in the scene.

Move is bound to a **2D Vector composite**: four keys, W, A, S and D, make one Vector2. By default the composite normalizes the result (scales it to length 1), so moving diagonally is not faster than moving straight.` },
      { type: 'code', title: 'Reading actions in a script', lang: 'csharp', run: false, md: `FindAction looks an action up by name once, in Awake. ReadValue gives a value action's current value, and WasPressedThisFrame is true only in the frame a button went down. The same code works with WASD, the arrow keys and any gamepad.`, code: `using UnityEngine;
using UnityEngine.InputSystem;

public class ActionMover : MonoBehaviour
{
    [SerializeField] float speed = 5f;            // units per second
    InputAction move, jump;

    void Awake()
    {
        move = InputSystem.actions.FindAction("Move");    // the project-wide actions
        jump = InputSystem.actions.FindAction("Jump");
    }

    void Update()
    {
        Vector2 input = move.ReadValue<Vector2>();       // WASD, arrow keys or a stick; length 1 at most
        transform.Translate(new Vector3(input.x, 0f, input.y) * speed * Time.deltaTime, Space.World);
        if (jump.WasPressedThisFrame()) Debug.Log("Jump");
    }
}` },
      { type: 'text', title: 'Sticks and deadzones', md: `A stick that is left alone rarely reads exactly (0, 0): worn springs leave it slightly off centre, and the character drifts.

A **processor** changes a control's value before the action reports it. Sticks get the **Stick Deadzone** processor by default:

- below a minimum length, 0.125, it reports (0, 0);
- above a maximum, 0.925, it reports full length 1;
- in between, it stretches the length onto 0 to 1 and keeps the direction:

$$ length out = (length in − min) / (max − min) $$
:::where
length in — how far the stick is pushed, from 0 at the centre to 1 at the edge
min — the deadzone's lower limit, 0.125 by default; shorter inputs read as 0
max — the upper limit, 0.925 by default; longer inputs read as 1
length out — the length the game reads, kept between 0 and 1; the direction does not change
:::

The stretch matters: without it, pushing just past the deadzone would jump from 0 straight to 0.125.` },
      { type: 'code', title: 'A stick deadzone in numbers', md: `The Stick Deadzone processor with its default limits, next to the same limits applied to each axis on its own.`, code: `import math

def stick_deadzone(x, y, lo=0.125, hi=0.925):
    """Like the Input System's StickDeadzone processor, with its default limits."""
    m = math.hypot(x, y)
    if m < lo:
        return (0.0, 0.0)
    scaled = min(1.0, (m - lo) / (hi - lo))      # the magnitude, stretched from lo..hi to 0..1
    return (x / m * scaled, y / m * scaled)

def axis_deadzone(x, y, lo=0.125, hi=0.925):
    """The same limits applied to each axis on its own."""
    def one(v):
        a = abs(v)
        return 0.0 if a < lo else math.copysign(min(1.0, (a - lo) / (hi - lo)), v)
    return (one(x), one(y))

for raw in [(0.1, 0.0), (0.3, 0.0), (0.7, 0.7), (0.5, 0.1)]:
    sx, sy = stick_deadzone(*raw)
    ax, ay = axis_deadzone(*raw)
    print(f"raw ({raw[0]:.1f}, {raw[1]:.1f}) -> stick ({sx:.2f}, {sy:.2f}), per axis ({ax:.2f}, {ay:.2f})")`, after: `A stick resting at (0.1, 0) reads as nothing, so the character stands still. At (0.3, 0) the game reads 0.22, not 0.3, because the range from 0.125 is stretched.

The last line shows why the deadzone is applied to the length and not to each axis. Take a stick pushed slightly off a straight line, at (0.5, 0.1):

- the stick deadzone keeps its small upward part;
- a deadzone on each axis loses it, so diagonals near the axes snap to them.`, predict: { type: 'mcq', q: 'A worn stick rests at (0.1, 0) when nobody touches it. With the default deadzone, from 0.125 to 0.925, what does the game read?', options: ['(0, 0)', '(0.1, 0)', '(0.125, 0)', '(1, 0)'], answer: 0, explain: 'Its length, 0.1, is below the minimum of 0.125, so the processor reports (0, 0) and the character does not drift.', expect: ['raw (0.1, 0.0) -> stick (0.00, 0.00), per axis (0.00, 0.00)'] } },
      { type: 'demo', title: 'Push the stick', md: `Move the stick and change the deadzone's limits, and compare the raw input with what the game reads.`, demo: 'deadzone' },
      { type: 'text', title: 'Editing actions and bindings', md: `Double-click InputSystem_Actions in the Project window, or open **Edit > Project Settings > Input System Package**, to edit the actions. There you add an action, give it bindings, and choose its type:

- a **Button** action reports presses;
- a **Value** action reports a continuous value, such as a stick's Vector2;
- a **Pass Through** action reports every change from every bound device.

Processors and interactions, such as Hold or Tap, are set per binding or per action in the same window.` },
      { type: 'image', title: "The project-wide actions", src: 'assets/images/unity/input-system-actions.png', alt: "The Input Actions Editor for InputSystem_Actions: the Player action map is selected and the Move action is expanded to show its bindings, Left Stick [Gamepad], a WASD composite with W, S, A and D and the arrow keys, an XR controller's Primary2DAxis and a joystick stick. The composite's properties show Composite Type 2D Vector and Mode Digital Normalized.", after: `The Move action of a new project. Its WASD composite turns four keys, and the arrow keys bound beside them, into one Vector2. The Mode on the right, Digital Normalized, keeps diagonals at length 1.

The other actions of the Player map, from Look to Sprint, are listed below it, and the UI map holds the actions for menus.` },
      { type: 'code', title: 'Rebinding a control', lang: 'csharp', run: false, md: `PerformInteractiveRebinding waits for the player to press a control, and binds it to the action. The action must be disabled while it waits.

SaveBindingOverridesAsJson turns every changed binding into a string of JSON (a plain-text format for data) that PlayerPrefs can keep. LoadBindingOverridesFromJson restores it on the next start.`, code: `using UnityEngine;
using UnityEngine.InputSystem;

public class JumpRebinder : MonoBehaviour
{
    void Awake()
    {
        string saved = PlayerPrefs.GetString("rebinds", "");
        if (saved != "") InputSystem.actions.LoadBindingOverridesFromJson(saved);
    }

    // Called by a "Rebind jump" button in the options menu
    public void RebindJump()
    {
        InputAction jump = InputSystem.actions.FindAction("Jump");
        jump.Disable();
        jump.PerformInteractiveRebinding()
            .WithControlsExcluding("Mouse")              // ignore mouse movement while waiting
            .OnComplete(operation =>
            {
                operation.Dispose();
                jump.Enable();
                PlayerPrefs.SetString("rebinds", InputSystem.actions.SaveBindingOverridesAsJson());
            })
            .Start();
    }
}` },
      { type: 'check', question: { type: 'mcq', q: 'Move is bound to the W, A, S and D keys through a 2D Vector composite in its default mode. What does ReadValue<Vector2>() give while W and D are held?', options: ['About (0.71, 0.71)', '(1, 1)', '(0, 1)', '(1, 0)'], answer: 0, explain: 'The composite adds up (0, 1) and (1, 0), then normalizes the result in its default mode, Digital Normalized, so the length stays 1.' } }
    ],
    when: `- Use actions for every input the player gives, so that keyboards, gamepads and rebinding all work through the same code.
- Use the project-wide actions for most games; add your own action maps for vehicles, menus or other modes, and switch maps when the mode changes.
- Read Keyboard.current or Gamepad.current directly only for quick tests and debug keys.`,
    pitfalls: `- Looking actions up by name in every Update instead of once in Awake.
- Reading a button with IsPressed when you meant one press: WasPressedThisFrame is true in one frame only.
- Applying a deadzone to each axis separately, which makes diagonals near the axes snap.
- Rebinding an action while it is enabled, or forgetting to Dispose the rebinding operation.
- Reading input in FixedUpdate: a press can fall between two physics steps and be missed; read it in Update and use it in FixedUpdate.`,
    takeaways: [
      'Actions say what the player wants; bindings say which controls produce it.',
      'InputSystem.actions holds the project-wide actions; FindAction, ReadValue and WasPressedThisFrame read them.',
      'The stick deadzone zeroes small lengths and stretches the rest onto 0 to 1, keeping the direction.',
      'PerformInteractiveRebinding changes a binding at runtime, and binding overrides save as JSON.'
    ],
    quiz: [
      { type: 'fill', q: 'With the default stick deadzone, from 0.125 to 0.925, a stick is pushed halfway, to a length of 0.525. What length does the game read? Give one decimal.', answer: ['0.5', '.5'], explain: '(0.525 − 0.125) / (0.925 − 0.125) = 0.4 / 0.8 = 0.5.' },
      { type: 'mcq', q: 'What is an action map?', options: ['A group of actions used together, such as Player or UI', 'A list of every key on the keyboard', 'The processor that removes stick drift', 'A scene that holds the input settings'], answer: 0, explain: 'Action maps group actions, so a game can switch from its Player actions to its UI actions in a menu.' },
      { type: 'mcq', q: 'Which call is true only in the frame in which the Jump button went down?', options: ['jump.WasPressedThisFrame()', 'jump.IsPressed()', 'jump.ReadValue<float>()', 'jump.enabled'], answer: 0, explain: 'WasPressedThisFrame is true for one frame per press. IsPressed stays true while the button is held.' },
      { type: 'tf', q: 'Holding W and D with a 2D Vector composite in its default mode moves a character faster than holding W alone.', answer: false, explain: 'The default mode, Digital Normalized, normalizes the vector, so the diagonal has length 1 too.' },
      { type: 'mcq', q: 'Why does the Stick Deadzone processor work on the stick\'s length rather than on each axis separately?', options: ['So that the direction of the stick is kept, and diagonals near the axes do not snap to them', 'Because it is faster to compute', 'Because sticks only have one axis', 'So that the stick can read more than 1'], answer: 0, explain: 'A deadzone per axis cuts a small x or y part to 0 and changes the direction; working on the length keeps it.' },
      { type: 'multi', q: 'Which of these are needed to let the player rebind Jump? Select all that apply.', options: ['Disable the action while waiting for the new control', 'Call PerformInteractiveRebinding(...).Start()', 'Save the overrides, for example with SaveBindingOverridesAsJson', 'Restart the game after every rebinding'], answer: [0, 1, 2], explain: 'The action must be disabled during the rebinding, the operation does the waiting, and saving the overrides keeps the choice for the next session. No restart is needed.' }
    ],
    problems: [
      {
        id: 'wasd-composite',
        title: 'Four Keys, One Vector',
        difficulty: 'easy',
        prompt: `Write \`wasd_vector(up, left, down, right)\`, like a 2D Vector composite in its default mode. Each argument is \`True\` while its key is held. Return the \`(x, y)\` the action reports:

- right adds 1 to x and left takes 1 away; up adds 1 to y and down takes 1 away, so opposite keys cancel;
- the result is normalized to length 1, unless it is \`(0, 0)\`.

Example: \`wasd_vector(True, False, False, True)\` (W and D) returns about \`(0.7071, 0.7071)\`.`,
        starter: `def wasd_vector(up, left, down, right):
    x = (1 if right else 0) - (1 if left else 0)
    y = (1 if up else 0) - (1 if down else 0)
    return (float(x), float(y))              # diagonals come out longer than 1`,
        solution: `import math

def wasd_vector(up, left, down, right):
    x = (1 if right else 0) - (1 if left else 0)
    y = (1 if up else 0) - (1 if down else 0)
    length = math.hypot(x, y)
    if length == 0:
        return (0.0, 0.0)
    return (x / length, y / length)`,
        hints: ['Add up the four directions first, then divide by the length.', 'Check for a length of 0 before dividing: no keys, or two opposite keys.'],
        explain: `Without normalizing, the diagonal (1, 1) has length 1.41, and a character moving diagonally would be 41% faster than one moving straight, a classic bug in hand-written movement code. The composite's default mode normalizes for you, which is one more reason to read actions instead of keys.`,
        tests: [
          { call: 'wasd_vector(True, False, False, False)', expect: '(0.0, 1.0)' },
          { call: 'wasd_vector(True, False, False, True)', expect: '(math.sqrt(0.5), math.sqrt(0.5))' },
          { name: 'left alone', call: 'wasd_vector(False, True, False, False)', expect: '(-1.0, 0.0)', hidden: true },
          { name: 'opposite keys cancel', call: 'wasd_vector(True, False, True, False)', expect: '(0.0, 0.0)', hidden: true },
          { name: 'three keys', call: 'wasd_vector(True, True, False, True)', expect: '(0.0, 1.0)', hidden: true },
          { name: 'no keys', call: 'wasd_vector(False, False, False, False)', expect: '(0.0, 0.0)', hidden: true },
          { name: 'down and left', call: 'wasd_vector(False, True, True, False)', expect: '(-math.sqrt(0.5), -math.sqrt(0.5))', hidden: true }
        ]
      }
    ],
    refs: [
      { title: 'Input System manual', url: 'https://docs.unity3d.com/Packages/com.unity.inputsystem@1.19/manual/index.html' },
      { title: 'Project-wide actions (Input System manual)', url: 'https://docs.unity3d.com/Packages/com.unity.inputsystem@1.19/manual/ProjectWideActions.html' },
      { title: 'Actions (Input System manual)', url: 'https://docs.unity3d.com/Packages/com.unity.inputsystem@1.19/manual/Actions.html' },
      { title: 'Processor types (Input System manual)', url: 'https://docs.unity3d.com/Packages/com.unity.inputsystem@1.19/manual/ProcessorTypes.html', note: 'Stick deadzone and axis deadzone' },
      { title: 'Input bindings (Input System manual)', url: 'https://docs.unity3d.com/Packages/com.unity.inputsystem@1.19/manual/ActionBindings.html', note: 'Composites, interactive rebinding and saving overrides' }
    ]
  },
  // =====================================================================================
  {
    id: 'scriptable-objects',
    branch: 'unity',
    title: 'ScriptableObjects',
    short: 'ScriptableObjects',
    level: 2,
    minutes: 30,
    prereqs: ['prefabs', 'cs-classes'],
    softPrereqs: ['inspector-serialization'],
    tags: ['ScriptableObject', 'data asset', 'CreateAssetMenu', 'shared data', 'game data', 'item', 'enemy stats', 'settings', 'Play mode', 'Instantiate', 'event channel'],
    summary: 'A ScriptableObject is a class whose instances are assets: data that lives in the Project window instead of in a scene. Many objects can point at one asset, so stats, items and settings are defined once and edited in one place. Keep changing state in components, because an asset is shared, and in the editor changes to it made in Play mode are kept.',
    why: `Every Grunt in a game has the same maximum health, speed and loot. Stored on each prefab or instance, those numbers are copied again and again, and balancing the game means hunting them down. A ScriptableObject keeps them in one asset that every Grunt points at: designers tune it in the Inspector, items and enemies become files you can create from a menu, and the scene stays small.`,
    objectives: [
      'Define a ScriptableObject class with CreateAssetMenu and create assets of it from the Assets menu',
      'Reference one data asset from many objects, and keep per-object state out of it',
      'Explain what happens to changes made to a ScriptableObject in Play mode, and when to make runtime copies with Instantiate'
    ],
    sections: [
      { type: 'text', title: 'Data that lives in an asset', md: `A class that inherits from **ScriptableObject** instead of MonoBehaviour does not go on a GameObject. Its instances are **assets**, saved in the Project window like textures and prefabs, with their serialized fields shown in the Inspector. The **CreateAssetMenu** attribute adds the class to **Assets > Create**, so making a new item or enemy type is a menu click.

Scripts on GameObjects then hold a reference to an asset in a serialized field, like any other asset reference. Typical uses: item definitions, enemy and weapon stats, level settings, audio settings, and lists such as loot tables.` },
      { type: 'code', title: 'A data asset and a component that uses it', lang: 'csharp', run: false, md: `EnemyStats holds what all enemies of one kind share. EnemyUnit, on each enemy, points at an EnemyStats asset and keeps its own health. Put each class in a file of its own, named after it.`, code: `using UnityEngine;

[CreateAssetMenu(fileName = "NewEnemyStats", menuName = "Game/Enemy Stats")]
public class EnemyStats : ScriptableObject
{
    public string displayName = "Grunt";
    public int maxHealth = 50;
    public float speed = 3f;
    public int armor = 2;                           // taken off every hit, which still does at least 1
    [TextArea] public string description;
}

public class EnemyUnit : MonoBehaviour
{
    [SerializeField] EnemyStats stats;              // shared: every Grunt points at the same asset
    int health;                                     // this enemy's own state lives here, not in the asset

    void Awake() => health = stats.maxHealth;

    public void TakeDamage(int amount)
    {
        health -= Mathf.Max(1, amount - stats.armor);
        if (health <= 0) Destroy(gameObject);
    }
}` },
      { type: 'image', title: "Creating an asset from the menu", src: 'assets/images/unity/scriptable-objects-create-menu.png', alt: "The Assets menu open at Create, with the Game submenu showing Enemy Stats, the entry that the CreateAssetMenu attribute added. Physics Material, Input Actions and other asset types are listed around it.", after: `The menuName Game/Enemy Stats made a Game submenu with one entry. Choosing it creates an asset called NewEnemyStats in the folder selected in the Project window, ready to be renamed, for example to Grunt.` },
      { type: 'image', title: "A Grunt asset in the Inspector", src: 'assets/images/unity/scriptable-objects-grunt.png', alt: "The Inspector of an asset called Grunt, of type Enemy Stats, with Display Name Grunt, Max Health 50, Speed 3, Armor 2 and a Description text area.", after: `An asset shows its serialized fields in the Inspector, like a component, and the TextArea attribute gives the description a box several lines high. Every EnemyUnit that points at this asset reads these values.` },
      { type: 'demo', title: 'Shared data, separate state', md: `Assets in the Project window, and the enemies in a scene that point at them.`, demo: 'dg-data-assets' },
      { type: 'text', title: 'Shared means shared', md: `Every object that points at an asset sees the same instance. That is the point when a designer changes a Grunt's speed, and a bug when a script writes something that belongs to one enemy into it. Keep values that change during play, such as health, cooldowns or ammunition, in the component, and read only the fixed data from the asset.

Changes to an asset made in **Play mode** are saved in the editor: unlike changes to scene objects, they are not undone when Play mode stops. In a build they last until the game quits. When one object needs data of its own to change, make a runtime copy with \`Instantiate(stats)\` and change the copy.` },
      { type: 'code', title: 'One asset, three enemies', md: `Three enemies point at one shared stats table, as three EnemyUnits point at one EnemyStats asset.`, code: `grunt_stats = {"max_health": 50, "speed": 3.0}      # one asset, Grunt.asset

class Enemy:
    def __init__(self, name, stats):
        self.name = name
        self.stats = stats                        # a reference to the shared asset, not a copy
        self.health = stats["max_health"]         # this enemy's own state

enemies = [Enemy("A", grunt_stats), Enemy("B", grunt_stats), Enemy("C", grunt_stats)]

grunt_stats["speed"] = 3.5                        # a designer balances the asset once
print("speeds:", [e.stats["speed"] for e in enemies])

enemies[0].health -= 20                           # right: damage changes the enemy's own state
print("health:", [e.health for e in enemies])

enemies[0].stats["max_health"] -= 20              # wrong: damage written into the shared asset
print("max health:", [e.stats["max_health"] for e in enemies])`, after: `One change to the asset reaches every enemy, which is what a designer wants. Damage kept in each enemy's health hurts only that enemy. Written into the asset instead, it hurts all three, and in the editor it would still be there after Play mode stops.`, predict: { type: 'mcq', q: 'Enemies A, B and C point at the same stats asset. A script handles a hit on A by lowering the asset\'s max health from 50 to 30. What max health do the three enemies show?', options: ['30, 30 and 30', '30, 50 and 50', '50, 50 and 50', '30, and an error for B and C'], answer: 0, explain: 'There is only one asset, so all three see the change. State that belongs to one enemy has to live in that enemy\'s component.', expect: ['max health: [30, 30, 30]'] } },
      { type: 'check', question: { type: 'tf', q: 'In the editor, a change a script makes to a ScriptableObject asset during Play mode is undone when Play mode stops.', answer: false, explain: 'Asset changes are kept. Only the objects in the scene are put back when Play mode stops.' } }
    ],
    when: `- Use ScriptableObjects for data that several objects share or designers tune: item and enemy definitions, weapon stats, level and audio settings, loot tables.
- Use one asset per kind of thing, such as Grunt and Archer, and let every instance point at it.
- Keep a MonoBehaviour for anything that lives in a scene and changes during play.`,
    pitfalls: `- Storing per-object state, such as health, in a shared asset, so that every object changes together.
- Testing in Play mode, then finding the asset's values changed for good.
- Expecting asset changes made in a build to be saved between sessions: save them yourself.
- Forgetting CreateAssetMenu, so that the asset can only be created from code.`,
    takeaways: [
      'A ScriptableObject is a data class whose instances are assets in the Project window.',
      'CreateAssetMenu adds it to Assets > Create; components reference the assets in serialized fields.',
      'Every reference sees the same asset: keep changing state in components.',
      'In the editor, Play mode changes to an asset are kept; Instantiate makes a runtime copy that can change safely.'
    ],
    quiz: [
      { type: 'fill', q: 'Which attribute adds a ScriptableObject class to the Assets > Create menu? Give its name without brackets.', answer: ['CreateAssetMenu', 'CreateAssetMenuAttribute'], explain: '[CreateAssetMenu(fileName = ..., menuName = ...)] adds the menu entry.' },
      { type: 'mcq', q: 'Twenty Grunt enemies point at one Grunt EnemyStats asset. A designer raises the asset\'s speed. Which enemies change?', options: ['All twenty', 'Only the one selected in the Hierarchy', 'None, until each prefab is saved again', 'Only new enemies spawned afterwards'], answer: 0, explain: 'They all reference the same asset, so they all read the new speed.' },
      { type: 'mcq', q: 'Where should an enemy\'s current health live?', options: ['In a field of its own component, such as EnemyUnit', 'In the shared EnemyStats asset', 'In a static field', 'In the scene file only'], answer: 0, explain: 'Health changes per enemy during play, so it belongs to that enemy\'s component; the asset holds only shared data such as maxHealth.' },
      { type: 'tf', q: 'A ScriptableObject can be added to a GameObject as a component.', answer: false, explain: 'ScriptableObjects are assets; components are MonoBehaviours. A component holds a reference to the asset instead.' },
      { type: 'mcq', q: 'A power-up should double the speed of one enemy only, using its stats asset as a starting point. What do you do?', options: ['Make a runtime copy with Instantiate(stats) and change the copy', 'Change the shared asset', 'Create a new asset in the Project window during play', 'Mark the asset as Static'], answer: 0, explain: 'Instantiate makes an independent copy for that enemy, so the shared asset stays as it is.' },
      { type: 'multi', q: 'Which of these suit a ScriptableObject? Select all that apply.', options: ['The stats of an enemy type', 'The list of items a shop sells', 'Audio volume settings', 'The current position of the player'], answer: [0, 1, 2], explain: 'Shared, tunable data fits an asset. The player\'s position changes every frame and belongs to its Transform.' }
    ],
    problems: [
      {
        id: 'shared-stats',
        title: 'Damage Without Touching the Data',
        difficulty: 'easy',
        prompt: `An enemy type is described by a data dictionary, as a ScriptableObject would hold it, such as \`{"max_health": 50, "armor": 2}\`. Write \`apply_hits(data, hits)\` that returns the enemy's health after each hit in \`hits\`:

- the enemy starts at \`data["max_health"]\`;
- each hit does its damage minus \`data["armor"]\`, but at least 1;
- health never goes below 0.

The data is shared by every enemy of the type, so the function must **not** change \`data\`.

Example: \`apply_hits({"max_health": 50, "armor": 2}, [10, 10])\` returns \`[42, 34]\`.`,
        starter: `def apply_hits(data, hits):
    after = []
    for damage in hits:
        data["max_health"] = max(0, data["max_health"] - max(1, damage - data["armor"]))   # writes into the shared data
        after.append(data["max_health"])
    return after`,
        solution: `def apply_hits(data, hits):
    health, after = data["max_health"], []
    for damage in hits:
        health = max(0, health - max(1, damage - data["armor"]))
        after.append(health)
    return after`,
        hints: ['Copy the starting health into a variable of your own, and change only that.', 'max(1, damage - armor) keeps every hit doing at least 1 point of damage.'],
        explain: `Separating the fixed data from the changing state is the whole design: the data is read, never written, so any number of enemies can share it. The starter gives the right numbers for one enemy, then quietly lowers the maximum health of every enemy of the type, which is exactly the bug that ScriptableObjects invite.`,
        tests: [
          { call: 'apply_hits({"max_health": 50, "armor": 2}, [10, 10])', expect: '[42, 34]' },
          { call: 'apply_hits({"max_health": 50, "armor": 5}, [3])', expect: '[49]' },
          { name: 'health stops at 0', call: 'apply_hits({"max_health": 10, "armor": 0}, [4, 4, 4])', expect: '[6, 2, 0]', hidden: true },
          { name: 'no hits', call: 'apply_hits({"max_health": 30, "armor": 1}, [])', expect: '[]', hidden: true },
          { name: 'the data is not changed', call: '(lambda d: (apply_hits(d, [10, 20]), d)[1])({"max_health": 50, "armor": 2})', expect: '{"max_health": 50, "armor": 2}', hidden: true },
          { name: 'a second enemy starts fresh', call: '(lambda d: (apply_hits(d, [10]), apply_hits(d, [10]))[1])({"max_health": 50, "armor": 2})', expect: '[42]', hidden: true }
        ]
      }
    ],
    refs: [
      { title: 'ScriptableObject (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/class-ScriptableObject.html' },
      { title: 'ScriptableObject (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/ScriptableObject.html' },
      { title: 'CreateAssetMenuAttribute (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/CreateAssetMenuAttribute.html' }
    ]
  }
  ]);
})(typeof globalThis !== 'undefined' ? globalThis : window);
