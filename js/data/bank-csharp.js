/* Extra quiz questions for the C# for Unity lessons, seen only in custom quizzes (#/quiz). See js/data/bank-start.js. */
(function (global) {
  const MLA = (global.MLA = global.MLA || {});
  MLA.data = MLA.data || {};
  MLA.data.quizBank = MLA.data.quizBank || {};
  Object.assign(MLA.data.quizBank, {
    'cs-collections': [
      { type: 'mcq', q: "key holds the name of an item. Which line adds it to the Dictionary prices with the value 25, replacing any older value?",
        options: ["prices[key] = 25;", "prices.Add(key, 25);", "prices.Insert(key, 25);", "prices.Contains(key, 25);"], answer: 0,
        explain: "Assigning through square brackets adds the key or replaces its value. Add throws when the key is already there." },
      { type: 'tf', q: "A Dictionary can hold the same key twice, with two different values.", answer: false,
        explain: "Every key appears at most once. Assigning to an existing key replaces its value." },
      { type: 'fill', q: "A List of 200 items is searched with Contains for an item that is not in it. How many items are compared?", answer: "200",
        explain: "Contains cannot stop early when the item is missing, so it compares every one of the 200 items." },
      { type: 'mcq', q: "Which loop removes every null entry from a List named targets without skipping any?",
        options: ["for (int i = targets.Count - 1; i >= 0; i--) if (targets[i] == null) targets.RemoveAt(i);", "foreach (var t in targets) if (t == null) targets.Remove(t);", "for (int i = 0; i < targets.Count; i++) if (targets[i] == null) targets.RemoveAt(i);", "targets.Clear();"], answer: 0,
        explain: "Going backwards, a removal never moves an item the loop has still to check. The foreach version throws, the forward loop skips items, and Clear removes everything." }
    ],
    'cs-inheritance-interfaces': [
      { type: 'mcq', q: "Which declaration makes Archer a kind of Character that also implements IInteractable?",
        options: ["public class Archer : Character, IInteractable", "public class Archer : Character, Enemy", "public class Archer implements IInteractable", "public interface Archer : Character"], answer: 0,
        explain: "The base class comes first after the colon, then any number of interfaces. A class cannot have two base classes, and C# has no implements keyword." },
      { type: 'tf', q: "A Barrel must inherit from Character before an explosion can damage it through IDamageable.", answer: false,
        explain: "Any class can implement IDamageable, whatever its base class. That is the point of an interface." },
      { type: 'fill', q: "A Grunt has health 60. Character.TakeDamage subtracts the amount, and Grunt does not override it. What is its health after TakeDamage(25)?", answer: "35",
        explain: "Without an override the base version runs: 60 - 25 = 35." },
      { type: 'mcq', q: "What must a base class method be marked with before a derived class can override it?",
        options: ["virtual, or abstract", "override", "sealed", "static"], answer: 0,
        explain: "Only virtual and abstract methods can be overridden. override goes on the derived method, sealed stops further overriding, and static methods belong to no object." }
    ],
    'cs-events': [
      { type: 'mcq', q: "Which line subscribes the method Show to the event HealthChanged?",
        options: ["HealthChanged += Show;", "HealthChanged = Show();", "HealthChanged.Add(Show());", "Show += HealthChanged;"], answer: 0,
        explain: "+= adds a method to the event. Show() with parentheses would call the method instead of passing it." },
      { type: 'tf', q: "Any script can raise a C# event that another class declares with the event keyword.", answer: false,
        explain: "Outside its own class, an event can only be subscribed to and unsubscribed from. Only the declaring class can raise it." },
      { type: 'mcq', q: "Which kind of field lets a designer pick, in the Inspector, a method to call when a chest opens?",
        options: ["A UnityEvent", "An Action", "A Func<bool>", "An event Action"], answer: 0,
        explain: "A serialized UnityEvent appears in the Inspector with a list of listeners. C# delegates and events are set up in code only." },
      { type: 'fill', q: "Three different methods are subscribed to an event once each. When the event is raised once, how many method calls happen?", answer: "3",
        explain: "Raising the event calls every subscription once, in the order they were added." }
    ],
    'coroutines': [
      { type: 'mcq', q: "Which line starts the coroutine Fade from a MonoBehaviour?",
        options: ["StartCoroutine(Fade());", "Fade();", "yield return Fade();", "new Coroutine(Fade());"], answer: 0,
        explain: "StartCoroutine hands the coroutine to Unity, which runs it to its first yield and continues it later. Calling Fade() alone only creates it and runs nothing." },
      { type: 'tf', q: "yield return new WaitForSecondsRealtime(1f) keeps counting while Time.timeScale is 0.", answer: true,
        explain: "The Realtime version measures real time, so it ends even when the game is paused with timeScale 0. WaitForSeconds would wait for game time that never passes." },
      { type: 'fill', q: "Frames start every 0.02 s. A coroutine yields WaitForSeconds(0.05f) at t = 0. At what time, in seconds, does it continue?", answer: ["0.06", ".06"],
        explain: "Frames start at 0, 0.02, 0.04 and 0.06 s. The first one at or after 0.05 s is at 0.06 s." },
      { type: 'mcq', q: "Why pass destroyCancellationToken to Awaitable.WaitForSecondsAsync?",
        options: ["So that the method stops when its object is destroyed", "So that the wait counts real time", "So that the wait lasts exactly one frame", "So that the method runs on a background thread"], answer: 0,
        explain: "The token is cancelled when the MonoBehaviour is destroyed, which ends the wait with an exception instead of letting the method carry on." }
    ],
    'cs-methods': [
      { type: 'mcq', q: "A method is declared int Add(int a, int b). Which line stores its result?",
        options: ["int total = Add(2, 3);", "Add(2, 3) = total;", "int total = Add 2, 3;", "void total = Add(2, 3);"], answer: 0,
        explain: "A call puts the arguments in parentheses, and its int result can be assigned to an int variable. void is not a type a variable can have." },
      { type: 'tf', q: "A class can have two methods named Fire, one taking an int and one taking a float.", answer: true,
        explain: "They are overloads: the same name with different parameter lists. C# picks the one that fits the argument." },
      { type: 'mcq', q: "A method must read the caller's variable and then change it, so that the caller sees the new value. Which keyword goes on that parameter?",
        options: ["ref", "out", "void", "static"], answer: 0,
        explain: "ref passes the variable itself, and it must already hold a value, so the method can read it first. An out parameter must be assigned before it can be read." },
      { type: 'fill', q: "A method is declared void Spawn(int count = 3). How many enemies does the call Spawn() ask for?", answer: "3",
        explain: "count has the default value 3, which C# uses when the call leaves it out." }
    ],
    'cs-classes': [
      { type: 'mcq', q: "A class Enemy has a field health. You make two enemies with new and damage the first one. What happens to the health of the second one?",
        options: ["Nothing: each object has its own fields", "It takes the same damage", "It becomes null", "It is set back to its default"], answer: 0,
        explain: "Two calls to new make two objects, each with its own copy of every field." },
      { type: 'tf', q: "A Vector3 variable can hold null.", answer: false,
        explain: "Vector3 is a struct, a value type, so it always holds a value. Only variables of class types can be null." },
      { type: 'mcq', q: "Which of these runs code every time it is read?",
        options: ["A property such as public float Percent => (float)current / max;", "A public field", "A const value", "A local variable"], answer: 0,
        explain: "The getter of a property is code that runs on every read, which is how Percent always matches current." },
      { type: 'mcq', q: "A script stops with a NullReferenceException on the line target.position. What is the most likely cause?",
        options: ["The target field was never assigned in the Inspector", "target is a struct", "position is a property", "The script has no Start method"], answer: 0,
        explain: "A class variable that refers to no object is null, and reading a member through it throws the exception. An empty Inspector field is the usual reason." }
    ],
    'monobehaviour-lifecycle': [
      { type: 'mcq', q: "Object B sets up its list of waypoints in its Awake. Object A needs those waypoints. Where should A read them?",
        options: ["In Start", "In Awake", "In OnValidate", "In a constructor"], answer: 0,
        explain: "Every Awake in the scene runs before any Start, so the Start of A sees the finished set-up of B. In the Awake of A, the Awake of B may not have run yet." },
      { type: 'fill', q: "Time.fixedDeltaTime is 0.02 s. How many FixedUpdate calls happen in one second of game time?", answer: "50",
        explain: "One physics step every 0.02 s gives 1 / 0.02 = 50 steps per second, whatever the frame rate." },
      { type: 'tf', q: "Setting enabled to false on a component calls its OnDisable and stops its Update calls.", answer: true,
        explain: "A disabled component gets no Update, FixedUpdate or LateUpdate. Enabling it again calls OnEnable." },
      { type: 'mcq', q: "Which attribute makes the event functions of a script run before those of scripts left at the default order?",
        options: ["[DefaultExecutionOrder(-50)]", "[DefaultExecutionOrder(50)]", "[RequireComponent(typeof(Rigidbody))]", "[SerializeField]"], answer: 0,
        explain: "Lower numbers run earlier, and the default order is 0, so -50 runs first." }
    ],
    'cs-control-flow': [
      { type: 'mcq', q: "n starts at 2. How many times does while (n < 20) { n += 6; } run its body?",
        options: ["3", "4", "2", "18"], answer: 0,
        explain: "n goes 2, 8, 14, 20. The body runs at 2, 8 and 14; at 20 the condition n < 20 fails." },
      { type: 'tf', q: "In C#, a switch case that contains statements can fall through into the next case when it has no break.", answer: false,
        explain: "C# refuses to compile such a case. End every case that does something with break, or with return." },
      { type: 'mcq', q: "Which loop fits: keep halving the damage until it drops below 1?",
        options: ["while", "foreach", "switch", "if"], answer: 0,
        explain: "The number of passes is not known in advance; it depends on the condition, which is what a while loop is for." },
      { type: 'multi', q: "Which conditions are true when x is 5? Select all that apply.",
        options: ["x > 3 && x < 10", "x < 3 || x == 5", "x != 5", "x >= 6"], answer: [0, 1],
        explain: "Both parts of the first are true; the second needs only one true part, and x == 5 is. x != 5 and x >= 6 are false." }
    ],
    'cs-variables': [
      { type: 'mcq', q: "In C#, int a = 1 and int b = 4. Which expression gives 0.25?",
        options: ["(float)a / b", "a / b", "(float)(a / b)", "a / (b / 1)"], answer: 0,
        explain: "Only the first converts before dividing. The others divide two ints, which gives 0, and the third turns that 0 into a float afterwards." },
      { type: 'tf', q: "In C#, the int expression -7 / 2 has the value -4.", answer: false,
        explain: "C# rounds integer division towards zero, so -7 / 2 is -3. Python's -7 // 2 rounds down and gives -4." },
      { type: 'mcq', q: "Why do Unity positions get less precise far from the origin?",
        options: ["A float keeps about 7 significant digits, so the gaps between storable numbers grow with the number", "Unity slows its physics down far from the origin", "The camera blurs distant objects", "Integers cannot store large numbers"], answer: 0,
        explain: "The same number of digits has to cover a larger number, so the smallest possible step grows: about 0.0078 units at 100 000 units from the origin." },
      { type: 'fill', q: "A score is an int with the value 7. What does score / 2 * 2 give in C#?", answer: "6",
        explain: "7 / 2 is the int 3, and 3 * 2 is 6. The division dropped the fraction before the multiplication could restore it." }
    ],
    'code-architecture': [
      { type: 'mcq', q: "In Unity 6.4, which call finds any one active object of a type, without depending on an order?",
        options: ["FindAnyObjectByType<T>()", "FindFirstObjectByType<T>()", "FindObjectOfType<T>()", "GetComponent<T>()"], answer: 0,
        explain: "FindFirstObjectByType is obsolete in Unity 6.4, and FindObjectOfType was replaced before it. GetComponent looks on one GameObject only." },
      { type: 'tf', q: "DontDestroyOnLoad works on a child GameObject, as long as its parent is active.", answer: false,
        explain: "It works only on root GameObjects, or components on them. Keep the manager at the root of the scene." },
      { type: 'mcq', q: "Where should a script read another manager's data at start-up, so that the order of the Awake calls does not matter?",
        options: ["In Start", "In Awake", "In OnEnable", "In a field initializer"], answer: 0,
        explain: "Every Awake in the scene runs before any Start, so in Start the other manager is set up. Awake and OnEnable run in no fixed order between scripts." },
      { type: 'fill', q: "A needs nothing, B needs A, C needs B and D needs A. The rounds get DefaultExecutionOrder values -100, -90, -80 and so on. Which value does C get?", answer: ["-80"],
        explain: "Round 1, at -100: A. Round 2, at -90: B and D. Round 3, at -80: C." },
      { type: 'mcq', q: "Why do the listeners of a ScriptableObject event channel unsubscribe in OnDisable?",
        options: ["The asset outlives scenes and would keep calling listeners that were destroyed", "Unity requires every OnEnable to have an OnDisable", "Unsubscribing makes the event faster", "The asset is reset whenever a scene loads"], answer: 0,
        explain: "An asset is not destroyed when a scene unloads, so its event keeps every subscriber until they remove themselves. A destroyed listener left on it causes errors the next time the event is raised." }
    ],
    'jobs-burst': [
      { type: 'mcq', q: "Which thread runs a MonoBehaviour's Update method?",
        options: ["The main thread", "A worker thread", "The render thread", "A thread from the thread pool"], answer: 0,
        explain: "Every Awake, Update and coroutine runs on the main thread, one after another." },
      { type: 'tf', q: "A NativeArray made with Allocator.Persistent is freed by the garbage collector once nothing refers to it.", answer: false,
        explain: "A NativeArray lives outside the garbage collector: call Dispose, usually in OnDestroy." },
      { type: 'mcq', q: "What does Jobs > Burst > Synchronous Compilation change?",
        options: ["Play mode waits for Burst to compile a job, instead of running it as plain C# first", "Every job runs on the main thread", "Burst compiles the whole project when it builds", "The safety checks are switched off"], answer: 0,
        explain: "In the Editor, Burst compiles in the background by default, and a job runs as plain C# until Burst is done." },
      { type: 'mcq', q: "Which call casts thousands of rays on the worker threads?",
        options: ["RaycastCommand.ScheduleBatch", "Physics.RaycastAll", "Physics.Raycast in a for loop", "Physics.OverlapSphereNonAlloc"], answer: 0,
        explain: "RaycastCommand holds the rays in a NativeArray and casts them in a job. The others run on the main thread." },
      { type: 'fill', q: "A job of 1,000 items is cut into batches of 250 and runs on 4 workers. Each item takes 1 microsecond, and starting a batch costs nothing. How many microseconds does the job take?", answer: ["250"],
        explain: "The four batches of 250 run side by side, one on each worker, so the job takes 250 microseconds." }
    ]
  });
})(typeof globalThis !== 'undefined' ? globalThis : window);
