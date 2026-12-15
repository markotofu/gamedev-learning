/* Static, theme-aware SVG diagrams embedded in lessons as { type: 'demo', demo: 'dg-<name>' } sections.
 * Colours come from CSS classes (.diagram .dg-*) so they follow the dark, darker and light themes.
 * Layout is in a fixed viewBox (820 wide); on narrow screens the diagram scrolls sideways instead of shrinking. */
(function (global) {
  const MLA = global.MLA;
  MLA.components = MLA.components || {};
  const C = MLA.components;

  const DEFS = '<defs><marker id="dg-arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="dg-head"/></marker></defs>';

  // A rounded box with one or more bold lines and an optional small grey line, centred vertically.
  function box(x, y, w, h, cls, lines, small) {
    const cx = x + w / 2;
    const n = lines.length + (small ? 1 : 0);
    const top = y + h / 2 - (n - 1) * 9 + 5;
    let out = '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="8" class="' + cls + '"/>';
    lines.forEach((t, i) => { out += '<text x="' + cx + '" y="' + (top + i * 18) + '" text-anchor="middle" class="dg-t">' + t + '</text>'; });
    if (small) out += '<text x="' + cx + '" y="' + (top + lines.length * 18) + '" text-anchor="middle" class="dg-s">' + small + '</text>';
    return out;
  }
  const arrow = (d, cls) => '<path d="' + d + '" class="dg-line' + (cls ? ' ' + cls : '') + '" marker-end="url(#dg-arr)"/>';
  const label = (x, y, t, cls) => '<text x="' + x + '" y="' + y + '" text-anchor="middle" class="' + (cls || 'dg-s') + '">' + t + '</text>';
  const plus = (x, y) => '<circle cx="' + x + '" cy="' + y + '" r="14" class="dg-box"/>' + label(x, y + 5, '+', 'dg-t');

  function diagram(name, viewBox, ariaLabel, body, caption) {
    C['demo-dg-' + name] = {
      template: '<div class="card demo-card"><div class="diagram-wrap"><svg class="diagram" viewBox="' + viewBox + '" role="img" aria-label="' + ariaLabel + '"><title>' + ariaLabel + '</title>' + DEFS + body +
        '</svg></div><p class="tiny dim diagram-hint">Scroll sideways to see the whole diagram.</p><p class="small muted">' + caption + '</p></div>'
    };
  }

  // Game development: the systems an engine runs in every frame (lesson what-is-engine)
  diagram('engine', '0 0 820 330', 'Diagram of a game engine: your game on top, the engine systems of every frame in the middle, the platform below',
    box(10, 10, 130, 56, 'dg-pur', ['Unity Editor'], 'build, test, tune') + arrow('M140 38 H148') +
    box(150, 10, 660, 56, 'dg-grn', ['Your game'], 'scripts with your rules, scenes, models, sounds') +
    arrow('M340 66 V112') + label(390, 88, 'your rules') +
    arrow('M745 66 V112') + label(678, 88, 'scenes and assets') +
    label(540, 104, 'THE ENGINE, EVERY FRAME', 'dg-s dg-b') +
    box(10, 116, 120, 60, 'dg-box', ['Input'], 'keys, pad, touch') + arrow('M130 146 H143') +
    box(145, 116, 120, 60, 'dg-box', ['Physics'], 'fixed steps') + arrow('M265 146 H278') +
    box(280, 116, 120, 60, 'dg-acc', ['Scripts'], 'your Update code') + arrow('M400 146 H413') +
    box(415, 116, 120, 60, 'dg-box', ['Animation'], 'poses and blends') + arrow('M535 146 H548') +
    box(550, 116, 120, 60, 'dg-box', ['Audio'], 'mix, 3D sound') + arrow('M670 146 H683') +
    box(685, 116, 120, 60, 'dg-amb', ['Rendering'], 'draw the frame') +
    arrow('M745 176 V198 H70 V180') + label(410, 216, 'next frame: about 60 times a second') +
    box(10, 240, 795, 56, 'dg-box', ['The platform'], 'Windows, macOS, Linux, the web, Android, iOS, consoles: each with its own graphics, sound and input interfaces') +
    label(410, 318, 'The engine talks to each platform for you, so the same game builds for all of them.'),
    'The engine (middle row) runs the same systems in every frame, in roughly this order, and calls your scripts at one point among them. Your game (top) supplies the rules and the assets, and the editor is where you make them. The platform (bottom) is what the engine talks to on each device.');

  // Unity Hub between projects and installed editors (lesson install-unity)
  diagram('hub', '0 0 820 275', 'Diagram of Unity Hub listing two projects and installing two editor versions, each project opening with its own version',
    label(110, 84, 'lists the projects') + label(110, 186, 'installs the editors') +
    box(10, 95, 200, 70, 'dg-acc', ['Unity Hub'], 'installs, projects, licence') +
    arrow('M210 115 H252 V48 H296') + arrow('M210 145 H252 V212 H296') +
    label(555, 12, 'PROJECTS', 'dg-s dg-b') + label(555, 266, 'EDITORS', 'dg-s dg-b') +
    box(300, 20, 230, 56, 'dg-grn', ['Tilt Maze'], 'made with 6000.4.11f1') +
    box(580, 20, 230, 56, 'dg-grn', ['Old jam game'], 'made with Unity 6.0 LTS') +
    box(300, 184, 230, 56, 'dg-box', ['Unity 6.4'], '6000.4.11f1 with Web Build Support') +
    box(580, 184, 230, 56, 'dg-box', ['Unity 6.0 LTS'], 'kept for the older project') +
    arrow('M415 76 V180') + label(468, 132, 'opens with') +
    arrow('M695 76 V180') + label(748, 132, 'opens with'),
    'The Hub installs editor versions side by side and keeps the list of projects. Each project remembers the editor version it was made with, and the Hub opens it with that version, so an old project keeps working while new ones use the newest editor.');

  // The default layout of the editor (lesson editor-tour)
  diagram('editor-layout', '0 0 820 380', 'Map of the default Unity Editor layout: the toolbar on top, the Hierarchy on the left, the Scene and Game views in the middle, the Inspector on the right, and the Project window and Console at the bottom',
    box(10, 10, 800, 44, 'dg-box', ['Toolbar'], 'Play, Pause and Step in the middle') +
    box(10, 64, 190, 206, 'dg-grn', ['Hierarchy'], 'the objects in the scene') +
    box(210, 64, 390, 206, 'dg-acc', ['Scene view', 'Game view'], 'two tabs: build here, play there') +
    box(610, 64, 200, 306, 'dg-pur', ['Inspector'], 'settings of the selection') +
    box(10, 280, 590, 90, 'dg-amb', ['Project', 'Console'], 'two tabs: the files, and the messages'),
    'The default layout of the Unity 6.4 editor. The Scene and Game views share one place as two tabs, and so do the Project window and the Console. Drag a tab to move a window; Window > Layouts > Default restores this arrangement.');

  // A method call: arguments copied in, a result returned (lesson cs-methods)
  diagram('method-call', '0 0 820 250', 'Diagram of a method call: Update passes hp = 40 and 25 to Heal, which receives copies in its parameters, computes 65 and returns it to the caller',
    box(10, 30, 200, 80, 'dg-grn', ['The caller: Update()'], 'hp is 40') +
    arrow('M210 70 H316') + label(263, 60, 'copies 40, 25') +
    box(320, 10, 490, 120, 'dg-acc', ['Heal(int health, int amount)'], 'health = 40 and amount = 25: copies, not hp itself') +
    arrow('M565 130 V146') +
    box(320, 150, 490, 56, 'dg-box', ['return health + amount'], 'computes 65 and hands it back') +
    arrow('M320 178 H110 V114') + label(215, 196, 'returns 65') +
    label(410, 236, 'The result reaches hp only through an assignment: hp = Heal(hp, 25).'),
    'Heal works on copies of hp and 25, so nothing inside it can change hp. The value it returns travels back to the caller, which keeps it only by assigning it; a call such as Heal(hp, 25) on its own computes 65 and throws it away.');

  // References and copies: a class against a struct (lesson cs-classes)
  diagram('references', '0 0 820 236', 'Diagram comparing a class and a struct: two class variables refer to one Weapon object, while two Vector3 variables hold separate copies',
    label(205, 18, 'A CLASS: A REFERENCE TYPE', 'dg-s dg-b') + label(615, 18, 'A STRUCT: A VALUE TYPE', 'dg-s dg-b') +
    box(20, 34, 130, 48, 'dg-box', ['pistol']) + box(20, 116, 130, 48, 'dg-box', ['sidearm']) +
    arrow('M150 58 L236 92') + arrow('M150 140 L236 112') +
    box(240, 68, 160, 64, 'dg-grn', ['Weapon object'], 'ammo = 7') +
    label(205, 196, 'sidearm = pistol copies the reference:') + label(205, 214, 'one object, two names') +
    '<line x1="410" y1="30" x2="410" y2="222" class="dg-line"/>' +
    box(440, 34, 170, 48, 'dg-amb', ['p'], '(0, 1, 0)') + box(440, 116, 170, 48, 'dg-amb', ['q'], '(5, 1, 0)') +
    arrow('M525 82 V112') + label(612, 102, 'q = p copies the value') +
    label(615, 196, 'then q.x = 5 changes q only:') + label(615, 214, 'two separate values'),
    'Left: assigning a class variable copies the reference, so pistol and sidearm name the same Weapon, and a change made through either is seen through both. Right: assigning a struct such as Vector3 copies the whole value, so changing q leaves p as it was.');

  // The order of the MonoBehaviour event functions (lesson monobehaviour-lifecycle)
  diagram('lifecycle', '0 0 820 320', 'Diagram of the MonoBehaviour lifecycle: Awake, OnEnable and Start once; then every frame FixedUpdate zero or more times, Update, LateUpdate and rendering; finally OnDisable and OnDestroy',
    label(410, 16, 'ONCE, WHEN THE OBJECT STARTS', 'dg-s dg-b') +
    box(60, 26, 200, 54, 'dg-grn', ['Awake'], 'set up the object itself') + arrow('M260 53 H296') +
    box(300, 26, 220, 54, 'dg-grn', ['OnEnable'], 'subscribe to events') + arrow('M520 53 H556') +
    box(560, 26, 200, 54, 'dg-grn', ['Start'], 'link to other objects') +
    arrow('M660 80 V96 H115 V122') + label(410, 116, 'EVERY FRAME', 'dg-s dg-b') +
    box(20, 126, 190, 60, 'dg-amb', ['FixedUpdate'], 'once per physics step') + arrow('M210 156 H226') +
    box(230, 126, 170, 60, 'dg-acc', ['Update'], 'once per frame') + arrow('M400 156 H416') +
    box(420, 126, 170, 60, 'dg-acc', ['LateUpdate'], 'after every Update') + arrow('M590 156 H606') +
    box(610, 126, 190, 60, 'dg-box', ['Rendering'], 'draw the frame') +
    arrow('M705 186 V206 H115 V190') + label(470, 222, 'next frame') +
    arrow('M290 206 V256') + label(382, 244, 'disabled or destroyed') +
    box(180, 260, 220, 54, 'dg-red', ['OnDisable'], 'unsubscribe from events') + arrow('M400 287 H436') +
    box(440, 260, 200, 54, 'dg-red', ['OnDestroy'], 'final clean-up, once'),
    'Awake, OnEnable and Start run as the object starts. Every frame then runs FixedUpdate once for each physics step that is due (none, one or several), Update and LateUpdate once each, and draws the frame. Disabling the component calls OnDisable; destroying the object calls OnDisable and then OnDestroy.');

  // A GameObject built from components (lesson gameobjects-components)
  diagram('components', '0 0 820 320', 'Diagram of a Player GameObject made of components: Transform, Mesh Renderer, Capsule Collider and Rigidbody from the engine, and two scripts, PlayerMover and Health, that reach the others with GetComponent',
    '<rect x="10" y="10" width="800" height="300" rx="12" class="dg-box"/>' + label(410, 34, 'GameObject: Player', 'dg-t') +
    box(30, 50, 180, 56, 'dg-pur', ['Transform'], 'position, rotation, scale') +
    box(225, 50, 180, 56, 'dg-pur', ['Mesh Renderer'], 'how it is drawn') +
    box(420, 50, 180, 56, 'dg-pur', ['Capsule Collider'], 'its shape for physics') +
    box(615, 50, 180, 56, 'dg-pur', ['Rigidbody'], 'gravity and forces') +
    label(410, 128, 'ENGINE COMPONENTS ABOVE, YOUR SCRIPTS BELOW', 'dg-s dg-b') +
    arrow('M300 190 V156 H705 V110') + label(470, 150, 'GetComponent&lt;Rigidbody&gt;() in Awake') +
    box(120, 190, 240, 60, 'dg-grn', ['PlayerMover'], 'reads input, moves the body') +
    box(460, 190, 240, 60, 'dg-grn', ['Health'], 'takes damage, heals') +
    label(410, 286, 'A pickup reaches Health with other.TryGetComponent(out Health health)'),
    'Everything the player does comes from its components. The top row is the engine\'s own: a position, a look, a shape and physics. The bottom row is your scripts, which add the rules and reach the other components with GetComponent, once, in Awake.');

  // A class family and an interface (lesson cs-inheritance-interfaces)
  diagram('inheritance', '0 0 820 300', 'Diagram of Grunt and Knight inheriting from an abstract Character that implements IDamageable, a Barrel that implements IDamageable on its own, and an Explosion that calls TakeDamage through the interface',
    box(300, 10, 220, 56, 'dg-cyn', ['IDamageable'], 'interface: TakeDamage(int)') +
    box(60, 120, 240, 60, 'dg-pur', ['Character'], 'abstract: health, virtual TakeDamage') +
    box(380, 120, 180, 60, 'dg-amb', ['Barrel'], 'not a Character') +
    box(610, 120, 200, 60, 'dg-acc', ['Explosion'], 'damages whatever it hits') +
    arrow('M180 120 V90 H330 V70') + label(255, 84, 'implements') +
    arrow('M470 120 V70') + label(526, 100, 'implements') +
    arrow('M710 120 V38 H524') + label(617, 30, 'calls TakeDamage') +
    box(20, 230, 160, 56, 'dg-grn', ['Grunt'], 'keeps TakeDamage') +
    box(200, 230, 180, 56, 'dg-grn', ['Knight'], 'override: armour first') +
    arrow('M100 230 V184') + label(132, 212, 'inherits') +
    arrow('M290 230 V184') + label(322, 212, 'inherits') +
    label(615, 262, 'One base class each, any number of interfaces'),
    'Grunt and Knight inherit from the abstract Character, which implements IDamageable, and Knight overrides TakeDamage. Barrel is no Character but implements IDamageable as well, so the Explosion can damage all three through the interface without knowing what they are.');

  // One event, several listeners, and a UnityEvent (lesson cs-events)
  diagram('events', '0 0 820 300', 'Diagram of PlayerHealth raising one HealthChanged event that three scripts subscribed to, HealthBar, HurtSound and CameraShake, and a UnityEvent onDied wired in the Inspector to a game-over screen',
    label(125, 80, 'raises HealthChanged?.Invoke(80)') +
    box(10, 90, 230, 76, 'dg-acc', ['PlayerHealth'], 'event Action&lt;int&gt; HealthChanged') +
    arrow('M240 128 H290 V58 H346') + arrow('M240 128 H346') + arrow('M240 128 H290 V198 H346') +
    box(350, 30, 240, 56, 'dg-grn', ['HealthBar'], 'Show(80)') +
    box(350, 100, 240, 56, 'dg-grn', ['HurtSound'], 'Play()') +
    box(350, 170, 240, 56, 'dg-grn', ['CameraShake'], 'Shake()') +
    label(705, 110, 'each listener subscribed') + label(705, 128, 'with += in OnEnable and') + label(705, 146, 'leaves with -= in OnDisable') +
    box(10, 240, 230, 50, 'dg-amb', ['onDied'], 'a UnityEvent') + arrow('M240 265 H346') +
    box(350, 240, 240, 50, 'dg-box', ['GameOverScreen'], 'SetActive(true), set in the Inspector'),
    'PlayerHealth raises one event and never learns who listens: three scripts subscribed to it on their own, and each reacts to the same call. Below it, a UnityEvent whose listener was chosen in the Inspector rather than in code.');

  // A parent chain, and the muzzle point carried up it (lesson transforms-hierarchy)
  diagram('hierarchy', '0 0 820 316', 'Diagram of a tank hierarchy: the Tank holds the Turret, which holds the Barrel, which holds the Muzzle, each with local values measured in its parent. Beside it, the muzzle point (2, 0) in barrel space goes up the chain to (1.73, -0.5) in turret space, (1.73, 0.5) in tank space and (2.5, 1.73) in world space',
    '<rect x="10" y="10" width="470" height="268" rx="10" class="dg-box"/>' + label(245, 32, 'Tank', 'dg-t') + label(245, 49, 'position (3, 0), rotation 90°: in the world') +
    '<rect x="30" y="62" width="430" height="202" rx="10" class="dg-box"/>' + label(245, 84, 'Turret', 'dg-t') + label(245, 101, 'local position (0, 1), rotation 0°: in the tank') +
    '<rect x="50" y="114" width="390" height="136" rx="10" class="dg-box"/>' + label(245, 136, 'Barrel', 'dg-t') + label(245, 153, 'local position (0, 0.5), rotation −30°: in the turret') +
    '<rect x="70" y="166" width="350" height="70" rx="10" class="dg-amb"/>' + label(245, 193, 'Muzzle', 'dg-t') + label(245, 211, 'local position (2, 0): in the barrel, at its tip') +
    box(500, 18, 300, 40, 'dg-grn', ['(2.5, 1.73) in world space']) +
    arrow('M560 94 V62') + label(690, 82, 'Tank: turn 90°, add (3, 0)') +
    box(500, 94, 300, 40, 'dg-box', ['(1.73, 0.5) in tank space']) +
    arrow('M560 170 V138') + label(690, 158, 'Turret: add (0, 1)') +
    box(500, 170, 300, 40, 'dg-box', ['(1.73, −0.5) in turret space']) +
    arrow('M560 246 V214') + label(690, 234, 'Barrel: turn −30°, add (0, 0.5)') +
    box(500, 246, 300, 40, 'dg-amb', ['(2, 0) in barrel space']) +
    label(245, 304, 'Each box is measured in the box around it') + label(630, 304, 'TransformPoint goes up; InverseTransformPoint comes down'),
    'On the left, every object\'s Inspector values are local: measured in the space of the box around it. On the right, the muzzle point starts as (2, 0) in the barrel\'s space and is carried up one parent at a time, each applying its scale, rotation and position, until it is in world space.');

  // Sprites, tiles, the Tile Palette and the Tilemaps of a scene (lesson sprites-tilemaps)
  diagram('tilemap', '0 0 820 300', 'Diagram of a tilemap level: a sprite grass.png is used by a Grass tile, which sits on a Tile Palette; the palette paints tiles into two Tilemaps, Ground and Walls, under one Grid in the scene',
    box(20, 24, 220, 56, 'dg-amb', ['grass.png'], 'a texture imported as a Sprite') +
    arrow('M130 80 V114') + label(185, 102, 'used by') +
    box(20, 118, 220, 56, 'dg-amb', ['Grass tile'], 'a Tile asset using the sprite') +
    arrow('M130 174 V208') + label(185, 196, 'placed on') +
    box(20, 212, 220, 56, 'dg-cyn', ['Tile Palette'], 'tiles to pick and paint with') +
    '<rect x="300" y="14" width="500" height="272" rx="12" class="dg-box"/>' + label(550, 38, 'Grid: cells 1 x 1 unit', 'dg-t') +
    box(330, 56, 440, 76, 'dg-grn', ['Tilemap: Ground'], 'Tilemap Renderer on the sorting layer Ground') +
    box(330, 152, 440, 76, 'dg-pur', ['Tilemap: Walls'], 'Tilemap Renderer and Tilemap Collider 2D') +
    arrow('M240 240 H285 V94 H326') + arrow('M240 240 H285 V190 H326') + label(268, 140, 'paints') +
    label(550, 262, 'Each Tilemap stores one tile per cell, such as cell (3, -1)'),
    'A tile is an asset that refers to a sprite, and a palette is the set of tiles you paint with. In the scene, a Grid sets the cell size, and each Tilemap under it stores which tile sits in which cell and draws them, here a Ground layer to walk on and a Walls layer that blocks.');

  // A prefab, its instances with overrides, and a variant (lesson prefabs)
  diagram('prefab', '0 0 820 300', 'Diagram of an Enemy prefab with three instances in a scene, one with no overrides, one overriding speed and one overriding colour, and a FastEnemy variant of Enemy with an instance of its own',
    box(30, 16, 250, 60, 'dg-acc', ['Enemy.prefab'], 'speed 3, health 50, red') +
    box(540, 16, 250, 60, 'dg-pur', ['FastEnemy.prefab'], 'a variant of Enemy: speed 7') +
    arrow('M280 46 H536') + label(410, 38, 'Create &gt; Prefab Variant') +
    '<rect x="10" y="104" width="800" height="150" rx="12" class="dg-box"/>' + label(760, 126, 'SCENE', 'dg-s dg-b') +
    box(30, 150, 160, 70, 'dg-grn', ['Enemy A'], 'no overrides') +
    box(210, 150, 160, 70, 'dg-grn', ['Enemy B'], 'override: speed 6') +
    box(390, 150, 160, 70, 'dg-grn', ['Enemy C'], 'override: blue') +
    box(600, 150, 190, 70, 'dg-grn', ['FastEnemy'], 'speed 7 from the variant') +
    arrow('M110 76 V146') + arrow('M160 76 L290 146') + arrow('M210 76 L470 146') + arrow('M695 76 V146') +
    label(410, 282, 'Change Enemy.prefab and every instance and the variant follow, except the values they override'),
    'The prefab asset holds the values; each instance in the scene follows it except where it overrides a value, as B and C do. FastEnemy is a variant: it stores only its own speed and inherits the rest from Enemy, so a fix to Enemy reaches it too.');

  // Shared data in ScriptableObject assets, state in each instance (lesson scriptable-objects)
  diagram('data-assets', '0 0 820 300', 'Diagram of two EnemyStats assets, Grunt and Archer, in the Project window. Three Grunt enemies in the scene point at the Grunt asset and one Archer enemy at the Archer asset; each enemy keeps its own health in its EnemyUnit component',
    label(150, 26, 'PROJECT: DATA ASSETS', 'dg-s dg-b') + label(560, 26, 'SCENE: INSTANCES', 'dg-s dg-b') +
    box(30, 52, 240, 76, 'dg-pur', ['Grunt.asset'], 'EnemyStats: maxHealth 50, armor 2') +
    box(30, 172, 240, 76, 'dg-pur', ['Archer.asset'], 'EnemyStats: maxHealth 30, armor 0') +
    box(420, 40, 300, 46, 'dg-grn', ['Grunt (1)'], 'EnemyUnit: health 50') +
    box(420, 96, 300, 46, 'dg-grn', ['Grunt (2)'], 'EnemyUnit: health 32') +
    box(420, 152, 300, 46, 'dg-grn', ['Grunt (3)'], 'EnemyUnit: health 50') +
    box(420, 216, 300, 46, 'dg-grn', ['Archer'], 'EnemyUnit: health 30') +
    arrow('M416 63 H330 V90 H274') + arrow('M416 119 H330 V90 H274') + arrow('M416 175 H330 V90 H274') + arrow('M416 239 H350 V210 H274') +
    label(380, 288, 'Stats live once, in the asset; health lives in each enemy'),
    'Every Grunt points at the same Grunt asset, so a designer changes the stats of all of them in one place, and the data takes no extra memory per enemy. What changes during play, such as health, stays in each enemy\'s own component.');

  // One physics step (lesson rigidbody)
  diagram('physics-step', '0 0 820 270', 'Diagram of one physics step, repeated every 0.02 seconds: FixedUpdate scripts add forces; forces, gravity and damping change the velocity; contacts and joints correct it; the velocity moves the body; then OnCollision and OnTrigger messages are sent',
    box(10, 40, 150, 78, 'dg-acc', ['FixedUpdate'], 'your AddForce calls') +
    arrow('M160 79 H180') +
    box(184, 40, 150, 78, 'dg-box', ['Velocity'], 'forces and damping') +
    arrow('M334 79 H354') +
    box(358, 40, 150, 78, 'dg-box', ['Solve'], 'contacts and joints') +
    arrow('M508 79 H528') +
    box(532, 40, 130, 78, 'dg-box', ['Move'], 'position += v × Δt') +
    arrow('M662 79 H682') +
    box(686, 40, 124, 78, 'dg-grn', ['Messages'], 'collision events') +
    arrow('M748 118 V180 H85 V122', 'dash') + label(416, 172, 'the next step, 0.02 s of game time later (Time.fixedDeltaTime)') +
    label(259, 140, 'v += (F / m + g) × Δt') + label(259, 156, 'then v ×= 1 − damping × Δt') +
    label(416, 222, 'Rendering happens between steps; Interpolate smooths the drawn position from one step to the next'),
    'Everything a Rigidbody does happens inside these steps, at a fixed rate whatever the frame rate. Forces added in FixedUpdate count for one step; the solver stops bodies passing through each other; collision and trigger messages arrive after the bodies have moved.');

  // The steps of one URP frame (lesson urp-basics)
  diagram('urp-frame', '0 0 820 300', 'Diagram of one frame in URP: cull the objects and lights the camera can see, render shadow maps from the lights, draw opaque objects into the colour and depth buffers, draw the skybox, draw transparent objects back to front, apply post-processing, draw the UI, and show the image',
    box(10, 30, 180, 66, 'dg-box', ['1 Cull'], 'what the camera can see') + arrow('M190 63 H216') +
    box(220, 30, 180, 66, 'dg-box', ['2 Shadow maps'], 'depth seen from each light') + arrow('M400 63 H426') +
    box(430, 30, 180, 66, 'dg-acc', ['3 Opaque objects'], 'front to back, with depth') + arrow('M610 63 H636') +
    box(640, 30, 170, 66, 'dg-box', ['4 Skybox'], 'where nothing is drawn') +
    arrow('M725 96 V134 H100 V172') +
    box(10, 176, 180, 66, 'dg-amb', ['5 Transparent'], 'back to front, blended') + arrow('M190 209 H216') +
    box(220, 176, 180, 66, 'dg-pur', ['6 Post-processing'], 'bloom, colour grading') + arrow('M400 209 H426') +
    box(430, 176, 180, 66, 'dg-box', ['7 UI'], 'drawn on top') + arrow('M610 209 H636') +
    box(640, 176, 170, 66, 'dg-grn', ['Image on screen']) +
    label(410, 278, 'Steps 2 to 5 reuse the depth buffer: hidden pixels are skipped, and shadows test against the shadow maps'),
    'Culling decides what is worth drawing at all. Shadow maps come next, because the opaque pass needs them to darken pixels in shadow. Opaque objects fill the colour and depth buffers, the sky fills what is left, and transparent objects blend over the result. Post-processing then works on the finished image, and the UI goes on top.');

  // A hero's Animator Controller: parameters, states and transitions (lesson animation-animator)
  diagram('animator', '0 0 820 300', 'Diagram of an Animator Controller for a hero: the parameters Speed, a Float, and Hurt, a Trigger; Entry leads to the default state Idle; Idle goes to Run when Speed is above 0.1 and Run back to Idle when it is below 0.1; Any State goes to Hurt when the Hurt trigger is set, and Hurt returns to Idle at its exit time',
    '<rect x="10" y="20" width="190" height="118" rx="8" class="dg-box"/>' + label(105, 46, 'Parameters', 'dg-t') +
    label(105, 74, 'Speed: Float') + label(105, 94, 'Hurt: Trigger') + label(105, 120, 'set by scripts') +
    box(250, 30, 110, 44, 'dg-grn', ['Entry']) +
    box(250, 130, 150, 56, 'dg-amb', ['Idle'], 'default state') +
    box(610, 130, 150, 56, 'dg-box', ['Run'], 'loops the run clip') +
    box(250, 236, 150, 50, 'dg-cyn', ['Any State']) +
    box(610, 236, 150, 50, 'dg-red', ['Hurt'], 'plays once') +
    arrow('M305 74 V126') +
    arrow('M400 146 H606', 'acc') + label(503, 138, 'Speed > 0.1') +
    arrow('M606 172 H404') + label(503, 190, 'Speed < 0.1') +
    arrow('M400 261 H606') + label(503, 253, 'Hurt trigger: used up') +
    arrow('M685 236 V214 H360 V190', 'dash') + label(522, 208, 'at its exit time, no condition'),
    'Each state plays a clip, and Idle, in orange, is where the controller starts. Arrows are transitions: Idle and Run swap on the Speed parameter, with no exit time, so the hero reacts at once. Any State reaches Hurt from wherever the hero is, and setting the trigger is used up by that transition. Hurt has only one way out, a transition with an exit time and no condition, so the hurt clip always plays to the end.');

  // The same HUD on two screen shapes, each element following its anchors (lesson ui-basics)
  (function () {
    const y0 = 36, H = 180;
    const diamond = (x, y) => '<path d="M' + x + ' ' + (y - 6) + ' L' + (x + 6) + ' ' + y + ' L' + x + ' ' + (y + 6) + ' L' + (x - 6) + ' ' + y + ' Z" class="dg-acc"/>';
    const hud = (x0, W, title, note) => {
      const cx = x0 + W / 2;
      return '<rect x="' + x0 + '" y="' + y0 + '" width="' + W + '" height="' + H + '" rx="4" class="dg-box"/>' +
        box(x0 + 12, y0 + 12, 96, 26, 'dg-red', ['health']) +
        box(cx - 32, y0 + 12, 64, 26, 'dg-box', ['pause']) +
        box(x0 + W - 12 - 80, y0 + 12, 80, 26, 'dg-amb', ['score']) +
        box(x0 + 12, y0 + H - 12 - 46, W - 24, 46, 'dg-cyn', ['dialogue box']) +
        diamond(x0, y0) + diamond(cx, y0) + diamond(x0 + W, y0) + diamond(x0, y0 + H) + diamond(x0 + W, y0 + H) +
        label(cx, y0 + H + 24, title, 'dg-t') + label(cx, y0 + H + 42, note);
    };
    diagram('ui-anchors', '0 0 820 290', 'Diagram of the same HUD on a 1920 by 1080 screen and a 2560 by 1080 ultrawide screen: a health bar anchored to the top-left corner, a pause button anchored to the top centre and a score anchored to the top-right corner keep their places, and a dialogue box anchored to both bottom corners stretches with the width',
      label(410, 20, 'Diamonds mark the anchors', 'dg-s dg-b') +
      hud(16, 320, '1920 × 1080', 'the layout as designed') +
      hud(376, 427, '2560 × 1080', 'same offsets from the anchors; the dialogue box stretches') +
      label(410, 282, 'Health: top-left. Pause: top centre. Score: top-right. Dialogue box: both bottom corners.'),
      'On the wider screen the corners and the centre move apart, and each element moves with its anchor, keeping the same offset from it. The dialogue box has an anchor at each bottom corner, so it keeps its margins and grows with the width. With the Canvas Scaler matching the height, both screens draw the UI at the same scale.');
  })();

  // How a scene finds a material through the GUID in the material's .meta file (lesson version-control)
  diagram('meta-guid', '0 0 820 300', 'Diagram of how a scene refers to a material: the scene file Level1.unity stores the material as guid 8f3a; the file Crate.mat.meta beside Crate.mat holds guid 8f3a, so the reference finds the material. If the .meta file is lost, Unity writes a new one with a new guid, 51c0, and the scene still asks for 8f3a and finds nothing: Missing (Material)',
    label(200, 22, 'COMMITTED TOGETHER', 'dg-s dg-b') + label(640, 22, 'IF THE .META IS LOST', 'dg-s dg-b') +
    box(10, 40, 180, 84, 'dg-box', ['Level1.unity'], 'm_Materials: guid 8f3a') +
    box(230, 40, 170, 84, 'dg-pur', ['Crate.mat.meta'], 'guid: 8f3a') +
    box(230, 160, 170, 64, 'dg-grn', ['Crate.mat'], 'the material itself') +
    arrow('M190 82 H226', 'acc') + label(208, 72, 'finds') +
    arrow('M315 124 V156') + label(355, 144, 'belongs to') +
    box(470, 40, 150, 84, 'dg-box', ['Level1.unity'], 'still asks for 8f3a') +
    box(640, 40, 170, 84, 'dg-red', ['new Crate.mat.meta'], 'guid: 51c0') +
    arrow('M620 82 H636', 'dash') + label(640, 142, 'no match: Missing (Material)') +
    box(640, 160, 170, 64, 'dg-grn', ['Crate.mat'], 'unchanged, but unfound') +
    label(410, 278, 'Commit every asset with its .meta file, and move or rename assets inside Unity'),
    'A scene does not store the name of the material it uses, only its GUID, which lives in the material\'s .meta file. Committed together, the two always match. If the .meta file is left out, the next machine to open the project writes a new one with a new GUID, and every scene and prefab that used the old GUID now points at nothing.');

  // Baked lighting: what Generate Lighting stores and what uses it every frame (lesson global-illumination)
  diagram('gi-bake', '0 0 820 300', 'Diagram of baked lighting: Mixed and Baked lights, and static geometry marked Contribute GI, go into Generate Lighting, which traces light and its bounces and captures probes. It stores lightmaps, which static surfaces read; light probes, which moving objects blend; and reflection probes, which shiny surfaces reflect. Real-time lights add direct light and shadows on top every frame',
    label(205, 22, 'BAKED IN THE EDITOR', 'dg-s dg-b') + label(730, 22, 'USED EVERY FRAME', 'dg-s dg-b') +
    box(10, 44, 170, 70, 'dg-amb', ['Lights'], 'Mode: Mixed or Baked') +
    box(10, 170, 170, 70, 'dg-box', ['Static geometry'], 'marked Contribute GI') +
    arrow('M180 79 H200 V128 H218') + arrow('M180 205 H200 V156 H218') +
    box(222, 100, 176, 84, 'dg-acc', ['Generate', 'Lighting'], 'traces light and bounces') +
    box(440, 34, 170, 62, 'dg-pur', ['Lightmaps'], 'light per texel') +
    box(440, 112, 170, 62, 'dg-pur', ['Light probes'], 'light at points in space') +
    box(440, 190, 170, 62, 'dg-pur', ['Reflection probes'], 'cubemaps of the room') +
    arrow('M398 126 H418 V65 H436') + arrow('M398 142 H436') + arrow('M398 158 H418 V221 H436') +
    box(650, 34, 160, 62, 'dg-grn', ['Static surfaces'], 'read their lightmap') +
    box(650, 112, 160, 62, 'dg-grn', ['Moving objects'], 'blend nearby probes') +
    box(650, 190, 160, 62, 'dg-grn', ['Shiny surfaces'], 'reflect the probe') +
    arrow('M610 65 H646') + arrow('M610 143 H646') + arrow('M610 221 H646') +
    label(410, 286, 'Real-time lights add direct light and shadows on top, every frame'),
    'Baking happens once, in the Editor: Generate Lighting follows the light of the Mixed and Baked lights as it hits the static geometry and bounces, captures the probes, and stores the result in three forms. While the game runs nothing is traced; each object reads what was stored for it, which is why baked bounce light costs almost nothing at runtime, and why it cannot change.');

  // Item definitions as assets, stacks in the inventory's slots, and what reads them (lesson items-inventory)
  diagram('item-data', '0 0 820 300', 'Diagram of items and an inventory: two ItemData assets, Potion with max stack 5 and Sword with max stack 1, in the Project window. Four inventory slots hold Potion 5, Potion 2, Sword 1 and nothing; each filled slot points at its asset. The inventory UI redraws when the inventory raises Changed, and the save file stores only item ids and counts',
    label(135, 26, 'PROJECT: DEFINITIONS', 'dg-s dg-b') + label(445, 26, 'INVENTORY: STACKS', 'dg-s dg-b') + label(710, 26, 'WHAT READS THEM', 'dg-s dg-b') +
    box(20, 60, 230, 76, 'dg-pur', ['Potion.asset'], 'ItemData: max stack 5') +
    box(20, 172, 230, 76, 'dg-pur', ['Sword.asset'], 'ItemData: max stack 1') +
    box(330, 40, 230, 46, 'dg-grn', ['Slot 1'], 'Potion, 5') +
    box(330, 96, 230, 46, 'dg-grn', ['Slot 2'], 'Potion, 2') +
    box(330, 152, 230, 46, 'dg-grn', ['Slot 3'], 'Sword, 1') +
    box(330, 208, 230, 46, 'dg-box', ['Slot 4'], 'empty') +
    arrow('M326 63 H290 V98 H254') + arrow('M326 119 H290 V98 H254') + arrow('M326 175 H290 V210 H254') +
    box(610, 50, 200, 76, 'dg-acc', ['Inventory UI'], 'redraws on Changed') +
    box(610, 166, 200, 76, 'dg-box', ['Save file'], 'ids and counts only') +
    arrow('M564 88 H606') + arrow('M564 204 H606') +
    label(410, 288, 'What an item is lives once, in its asset; how many you hold lives in a slot'),
    'A slot does not copy the potion\'s name, icon or stack size: it points at the Potion asset and adds a count. A designer changes the potion once, in its asset, and every stack follows. The UI and the save file read the inventory, and the save keeps item ids rather than references, which do not survive a restart.');

  // How UI Toolkit's parts fit together (lesson ui-toolkit-menus)
  diagram('ui-toolkit', '0 0 820 300', 'Diagram of UI Toolkit: the asset MainMenu.uxml holds the structure and uses the style sheet Menu.uss. A UIDocument component in the scene shows the UXML, drawn with the scale and render mode of a Panel Settings asset, which puts the menu on screen as a tree of VisualElements. The script MainMenu.cs queries that tree for buttons by name',
    label(140, 26, 'ASSETS', 'dg-s dg-b') + label(410, 26, 'IN THE SCENE', 'dg-s dg-b') + label(685, 26, 'WHILE THE GAME RUNS', 'dg-s dg-b') +
    box(20, 50, 240, 70, 'dg-pur', ['MainMenu.uxml'], 'structure: which elements') +
    box(20, 180, 240, 70, 'dg-pur', ['Menu.uss'], 'style: sizes, colours, layout') +
    arrow('M140 176 V124') + label(184, 154, 'used by') +
    box(310, 50, 200, 70, 'dg-acc', ['UIDocument'], 'Source Asset: the UXML') +
    box(310, 180, 200, 70, 'dg-amb', ['Panel Settings'], 'scale and render mode') +
    arrow('M260 85 H306') + arrow('M410 176 V124') + label(454, 154, 'used by') +
    box(570, 50, 230, 70, 'dg-grn', ['The menu on screen'], 'a tree of VisualElements') +
    box(570, 180, 230, 70, 'dg-box', ['MainMenu.cs'], 'finds buttons by name') +
    arrow('M510 85 H566') + arrow('M685 176 V124') + label(730, 154, 'queries') +
    label(410, 286, 'UXML says what is there, USS how it looks, Panel Settings how it is drawn'),
    'The UXML file lists the elements, much as HTML does, and the USS file styles them, much as CSS does. A UIDocument component puts one UXML file on screen, drawn as its Panel Settings asset says: how it scales with the screen, and whether it sits on top of the screen or in the 3D world. Scripts never place elements themselves; they find them in the tree by name and react to their events.');

  // The phases of a game production (lesson industry-practices)
  diagram('dev-phases', '0 0 820 300', 'Diagram of the phases of a game production, in order: Concept, a one-page pitch; Prototype, is the idea fun; Vertical slice, one level finished; Production, build the content; Alpha, every feature in; Beta, fix bugs and polish; Release, the game ships; Updates, patches and new content',
    box(20, 50, 180, 76, 'dg-amb', ['Concept'], 'a one-page pitch') +
    box(220, 50, 180, 76, 'dg-amb', ['Prototype'], 'is the idea fun?') +
    box(420, 50, 180, 76, 'dg-amb', ['Vertical slice'], 'one level, finished') +
    box(620, 50, 180, 76, 'dg-acc', ['Production'], 'build the content') +
    arrow('M200 88 H216') + arrow('M400 88 H416') + arrow('M600 88 H616') +
    arrow('M710 126 V148 H110 V166') +
    box(20, 170, 180, 76, 'dg-acc', ['Alpha'], 'every feature in') +
    box(220, 170, 180, 76, 'dg-acc', ['Beta'], 'fix bugs, polish') +
    box(420, 170, 180, 76, 'dg-grn', ['Release'], 'the game ships') +
    box(620, 170, 180, 76, 'dg-grn', ['Updates'], 'patches, new content') +
    arrow('M200 208 H216') + arrow('M400 208 H416') + arrow('M600 208 H616') +
    label(410, 284, 'Names and borders vary between studios; the order rarely does'),
    'Each phase answers a question before money and time go into the next. A prototype asks whether the idea is fun, with grey boxes and no art. A vertical slice asks whether the team can make it, and how long the rest will take, by finishing one level at final quality. Production builds the content; alpha has every feature in place, however rough; beta fixes and polishes until the game can ship.');

  // One sword swing: its three phases, and the hitbox that tests in front of the hero (lesson melee-combat)
  diagram('melee-swing', '0 0 820 320', 'Diagram of one sword swing at 60 frames per second: a wind-up of 6 frames (0.10 s), 4 active frames (0.07 s) and a recovery of 12 frames (0.20 s), after which the hero can swing again at 0.40 s. The Attack press starts the swing, and HitboxOn and HitboxOff, from Animation Events or a timer, mark the active frames. Below, seen from above: the hitbox in front of the hero, whose mask holds only the Enemy layer, contains a slime that is hit once; a bat flies in and is hit on frame 8; a rat behind the hero is never hit',
    label(410, 22, 'ONE SWING AT 60 FRAMES PER SECOND', 'dg-s dg-b') +
    box(20, 36, 180, 56, 'dg-amb', ['Wind-up'], '6 frames, 0.10 s') +
    box(204, 36, 124, 56, 'dg-red', ['Active'], '4 frames, 0.07 s') +
    box(332, 36, 300, 56, 'dg-box', ['Recovery'], '12 frames, 0.20 s') +
    box(636, 36, 164, 56, 'dg-grn', ['Ready'], 'next swing at 0.40 s') +
    arrow('M24 118 V96') + label(72, 132, 'Attack pressed') +
    arrow('M204 118 V96') + label(204, 132, 'HitboxOn') +
    arrow('M330 118 V96') + label(330, 132, 'HitboxOff') +
    label(560, 132, 'switched by Animation Events or a timer') +
    box(20, 196, 130, 56, 'dg-box', ['Rat'], 'behind: never hit') +
    box(170, 186, 130, 76, 'dg-acc', ['Hero'], 'layer Player') +
    '<rect x="320" y="166" width="250" height="116" rx="8" class="dg-red" stroke-dasharray="6 4"/>' +
    label(445, 186, 'hitbox, mask: Enemy') +
    box(345, 200, 200, 60, 'dg-grn', ['Slime'], 'layer Enemy: hit once') +
    box(610, 196, 190, 56, 'dg-grn', ['Bat'], 'flies in: hit on frame 8') +
    arrow('M606 224 H574') +
    label(410, 306, 'Only the box in front is tested, and the set lets each enemy take one hit per swing'),
    'The hitbox exists only in the active frames, switched on and off by Animation Events on the swing clip or by a timer. While it is on, one box in front of the hero is tested on every frame: the slime inside takes one hit because the swing remembers it, the bat is hit on the frame it flies in, and the rat behind the hero is never inside. The attack\'s mask holds only the Enemy layer, so the hero cannot hit itself.');

  // Dialogue assets, the scripts that play them, and the presses that drive them (lesson dialogue-system)
  diagram('dialogue', '0 0 820 310', 'Diagram of a dialogue system: three Dialogue assets in the Project window, Gate with one line and two choices, A friend leading to Pass and Nobody leading to Refuse. In the scene, a Talker on a character calls Begin on the DialogueRunner when the player presses Interact nearby; the runner reads the assets and shows their lines in the dialogue box, one Submit press at a time. While a conversation runs, the Player action map is off',
    label(140, 24, 'PROJECT: DIALOGUE ASSETS', 'dg-s dg-b') + label(575, 24, 'SCENE: SCRIPTS AND UI', 'dg-s dg-b') +
    box(20, 40, 240, 64, 'dg-pur', ['Gate'], 'Halt. Who goes there?') +
    box(20, 150, 110, 56, 'dg-pur', ['Pass'], '2 lines') +
    box(150, 150, 110, 56, 'dg-pur', ['Refuse'], '1 line') +
    arrow('M75 104 V146') + label(112, 130, 'A friend') +
    arrow('M205 104 V146') + label(236, 130, 'Nobody') +
    box(350, 60, 200, 76, 'dg-acc', ['DialogueRunner'], 'line, letters typed') +
    arrow('M260 72 H346') + label(303, 64, 'reads') +
    box(600, 60, 200, 76, 'dg-cyn', ['Dialogue box'], 'name, text, choices') +
    arrow('M550 98 H596') + label(573, 88, 'shows') +
    box(350, 200, 200, 64, 'dg-grn', ['Talker'], 'Interact: Begin(dialogue)') +
    arrow('M450 200 V140') +
    box(600, 200, 200, 64, 'dg-box', ['Submit'], 'Enter or south button') +
    arrow('M600 232 H575 V118 H554') +
    label(410, 296, 'While a conversation runs, the Player action map is off, so the hero stands still'),
    'Each conversation is an asset: Gate has one line and two choices, and each choice leads to another asset, Pass or Refuse. A Talker on a character starts a conversation when the player presses Interact nearby; the DialogueRunner shows its lines in the dialogue box, one Submit press at a time, and follows the choice the player picks. While it runs, the hero\'s own controls are switched off.');

  // Local multiplayer: the devices, the manager that joins players, and each player's own PlayerInput (lesson local-multiplayer)
  diagram('local-players', '0 0 820 300', 'Diagram of local multiplayer: on the left three devices, Gamepad A, Gamepad B and a keyboard that nobody uses yet. In the middle, a PlayerInputManager creates a new player from the Player Prefab for each free device that presses a button. On the right, Player 1 has a PlayerInput paired with Gamepad A, uses the project-wide actions and gets the left half of the screen; Player 2 has a PlayerInput paired with Gamepad B, gets its own copy of the actions and the right half',
    label(110, 24, 'DEVICES', 'dg-s dg-b') + label(370, 24, 'JOINS PLAYERS', 'dg-s dg-b') + label(682, 24, 'PLAYERS', 'dg-s dg-b') +
    box(20, 40, 180, 50, 'dg-box', ['Gamepad A']) +
    box(20, 115, 180, 50, 'dg-box', ['Gamepad B']) +
    box(20, 190, 180, 50, 'dg-box', ['Keyboard'], 'not used yet') +
    arrow('M200 65 H222 V125 H246') + arrow('M200 140 H222 V155 H246') +
    box(250, 95, 240, 90, 'dg-acc', ['PlayerInputManager'], 'a new player for each free device') +
    arrow('M490 125 H525 V82 H556') + arrow('M490 155 H525 V202 H556') +
    box(560, 40, 245, 84, 'dg-grn', ['Player 1: PlayerInput'], 'Gamepad A, left half of the screen') +
    label(682, 142, 'uses the project-wide actions') +
    box(560, 160, 245, 84, 'dg-grn', ['Player 2: PlayerInput'], 'Gamepad B, right half of the screen') +
    label(682, 262, 'gets its own copy of the actions') +
    label(410, 290, 'Each player\'s scripts read playerInput.actions, so Gamepad B moves only Player 2'),
    'A device that presses a button while no player uses it makes PlayerInputManager create a player from the Player Prefab, paired with that device. The first player uses the project-wide actions asset itself, and every later player gets a copy; pairing limits each set of actions to its own devices. With Enable Split-Screen on, the manager also gives each player\'s camera its part of the screen.');

  // A rounded frame with no text, for diagrams that nest one area inside another.
  const frame = (x, y, w, h, cls) => '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="10" class="' + cls + '"/>';

  // Three design loops, one inside the other: seconds, minutes, a session (lesson game-design)
  diagram('core-loop', '0 0 820 340', 'Diagram of three loops, one inside the other. Inside, every few seconds, the core loop: see a threat, act, see and hear the result, and again. Around it, every few minutes: enter a room, clear it, collect what it holds and choose the next door. Outside, every session: spend what was earned on upgrades, go further, meet harder rooms and come back for more',
    frame(10, 10, 800, 320, 'dg-pur') + label(410, 32, 'EVERY SESSION', 'dg-s dg-b') +
    frame(40, 44, 740, 244, 'dg-grn') + label(410, 66, 'EVERY FEW MINUTES', 'dg-s dg-b') +
    frame(70, 80, 680, 176, 'dg-acc') + label(410, 102, 'EVERY FEW SECONDS: THE CORE LOOP', 'dg-s dg-b') +
    box(100, 118, 170, 64, 'dg-box', ['See a threat'], 'an enemy winds up') + arrow('M270 150 H321') +
    box(325, 118, 170, 64, 'dg-box', ['Act'], 'dodge, block or strike') + arrow('M495 150 H546') +
    box(550, 118, 170, 64, 'dg-box', ['See the result'], 'a hit, a sound, a number') +
    arrow('M635 182 V200 H185 V186') +
    label(410, 236, 'This loop has to be fun on its own, with no reward at all') +
    label(410, 276, 'Enter a room, clear it, collect what it holds, choose the next door') +
    label(410, 316, 'Spend what you earned on upgrades, go further, meet harder rooms, come back for more'),
    'The core loop is what the player does every few seconds: see a threat, act, and see and hear the result. Around it sits a loop of a few minutes, a room or a fight, and around that a loop of a whole session, where what was earned is spent and the player goes further. Each outer loop gives the one inside it a reason, but the core loop has to be fun with no reward at all.');

  // A small room in a layout sketch, centred on (x, y), and a plain link between two points.
  const room = (x, y, cls) => '<rect x="' + (x - 12) + '" y="' + (y - 9) + '" width="24" height="18" rx="4" class="' + (cls || 'dg-acc') + '"/>';
  const link = (x1, y1, x2, y2, cls) => '<path d="M' + x1 + ' ' + y1 + ' L' + x2 + ' ' + y2 + '" class="dg-line' + (cls ? ' ' + cls : '') + '"/>';

  // Five level layouts side by side: a line, branches, a hub, an open area and ability gates (lesson level-design)
  diagram('level-layouts', '0 0 820 262', 'Diagram of five level layouts, each a few rooms joined by paths, with a green start and a purple end. A line: one room after another, for stories and tutorials. Branches: the path splits in two and joins again, for choice and replay. A hub: a central room with paths out to four areas and back, for a home to return to. An open area: a wide space with a tall landmark that players steer by, for exploring freely. Ability gates: a locked way that opens once the player finds an ability in another room, for coming back stronger',
    // panels and titles
    [10, 172, 334, 496, 658].map(x => frame(x, 30, 152, 200, 'dg-box')).join('') +
    label(86, 22, 'A LINE', 'dg-s dg-b') + label(248, 22, 'BRANCHES', 'dg-s dg-b') + label(410, 22, 'A HUB', 'dg-s dg-b') +
    label(572, 22, 'AN OPEN AREA', 'dg-s dg-b') + label(734, 22, 'ABILITY GATES', 'dg-s dg-b') +
    // a line
    room(86, 52, 'dg-grn') + arrow('M86 61 V78') + room(86, 88) + arrow('M86 97 V114') + room(86, 124) +
    arrow('M86 133 V150') + room(86, 160) + arrow('M86 169 V186') + room(86, 196, 'dg-pur') +
    // branches
    room(248, 52, 'dg-grn') + arrow('M244 61 L222 78') + arrow('M252 61 L274 78') +
    room(218, 88) + room(278, 88) + arrow('M218 97 V114') + arrow('M278 97 V114') + room(218, 124) + room(278, 124) +
    arrow('M222 133 L244 150') + arrow('M274 133 L252 150') + room(248, 160) + arrow('M248 169 V186') + room(248, 196, 'dg-pur') +
    // a hub
    link(410, 111, 410, 73) + link(410, 137, 410, 175) + link(390, 124, 372, 124) + link(430, 124, 448, 124) +
    room(410, 64) + room(410, 184) + room(360, 124) + room(460, 124) +
    '<rect x="390" y="111" width="40" height="26" rx="6" class="dg-grn"/>' + label(410, 128, 'hub') +
    label(410, 214, 'out and back again') +
    // an open area
    frame(508, 42, 128, 176, 'dg-grn') +
    '<rect x="532" y="56" width="12" height="40" rx="2" class="dg-amb"/>' + label(584, 80, 'landmark') +
    link(530, 194, 548, 140, 'dash') + link(530, 194, 612, 176, 'dash') + link(548, 140, 612, 120, 'dash') +
    link(612, 176, 612, 120, 'dash') + link(548, 140, 540, 98, 'dash') + link(612, 120, 546, 94, 'dash') +
    room(530, 194, 'dg-grn') + room(548, 140) + room(612, 176) + room(612, 120) +
    // ability gates
    room(734, 52, 'dg-grn') + arrow('M734 61 V82') + room(734, 92) +
    arrow('M728 101 L706 122') + room(700, 132, 'dg-cyn') + label(700, 156, 'ability') +
    arrow('M740 101 L758 119') + '<rect x="744" y="122" width="48" height="20" rx="4" class="dg-red"/>' + label(768, 136, 'locked') +
    arrow('M712 132 H740', 'dash') +
    arrow('M768 142 V162') + room(768, 172) + arrow('M768 181 V196') + room(768, 206, 'dg-pur') +
    // what each is for
    label(86, 250, 'stories, tutorials') + label(248, 250, 'choice and replay') + label(410, 250, 'a home to return to') +
    label(572, 250, 'exploring freely') + label(734, 250, 'coming back stronger'),
    'Most levels mix these. A line controls the order exactly; branches let players choose; a hub gives them a home between areas; an open area trusts them to find their way by landmarks; and ability gates show a place early that only a later ability opens, so the player comes back to it stronger.');

  // One game's scripts reaching each other across three scenes and an asset (lesson code-architecture)
  diagram('script-links', '0 0 820 345', 'Diagram of the scripts of one game reaching each other across three scenes and an asset. In the level scene, the Player caches its Rigidbody with GetComponent, the Enemy finds the Player once, and the Switch holds a reference to the Door in an Inspector field. The Enemy reaches the AudioManager in the bootstrap scene through its static Instance, and the Door looks up the audio service in Services. The Player raises the PlayerDied event channel asset, and the GameOverScreen in the UI scene listens to it',
    label(630, 24, 'PROJECT: AN ASSET', 'dg-s dg-b') +
    box(520, 34, 220, 56, 'dg-pur', ['PlayerDied'], 'event channel asset') +
    frame(10, 130, 170, 206, 'dg-box') + frame(200, 130, 410, 206, 'dg-box') + frame(630, 130, 180, 206, 'dg-box') +
    label(95, 326, 'BOOTSTRAP SCENE', 'dg-s dg-b') + label(405, 326, 'LEVEL SCENE', 'dg-s dg-b') + label(720, 326, 'UI SCENE', 'dg-s dg-b') +
    box(20, 160, 150, 56, 'dg-acc', ['AudioManager'], 'static Instance') +
    box(20, 254, 150, 56, 'dg-acc', ['Services'], 'IAudio, ISaves') +
    box(260, 160, 140, 56, 'dg-box', ['Enemy'], 'chases the player') +
    box(460, 160, 140, 56, 'dg-grn', ['Player'], 'GetComponent') +
    box(260, 254, 140, 56, 'dg-box', ['Door'], 'plays a creak') +
    box(460, 254, 140, 56, 'dg-box', ['Switch'], 'opens the door') +
    box(640, 160, 160, 56, 'dg-cyn', ['GameOverScreen'], 'shows on Raised') +
    arrow('M400 188 H456') + label(430, 180, 'finds') +
    arrow('M260 188 H174') + label(230, 180, 'Instance') +
    arrow('M460 282 H404') + label(430, 274, 'a field') +
    arrow('M260 282 H174') + label(230, 274, 'a lookup') +
    arrow('M530 160 V94') + label(500, 126, 'raises') +
    arrow('M720 90 V156') + label(750, 126, 'Raised'),
    'Nearby links are direct: a cached GetComponent on the same object, a field filled in the Inspector within one scene, a find once at the start. Far links go through something both sides can reach: the static Instance of a singleton or a service locator in a scene that is kept for the whole game, and an event channel asset that the player raises and the UI scene hears, with neither one knowing the other. C# events and dependency injection fit the same picture: an event between objects that already know each other, and a framework that fills in every link at start-up.');

  // The states of a quest, from locked to handed in, and the game events that count its objectives (lesson progression)
  diagram('quest-states', '0 0 820 280', 'Diagram of the states of a quest. Locked becomes Available when its requirements are met, Available becomes Active when the player accepts it, Active becomes Complete when all its objectives are done, and Complete becomes Handed in when the player talks to the giver and the reward is paid. An active quest with a timer or an escort can become Failed, and a failed quest can be tried again. Game events for defeating, collecting, reaching and talking count the objectives of active quests',
    label(155, 34, 'requirements met') + label(325, 34, 'the player accepts') + label(495, 34, 'all objectives done') + label(665, 34, 'talk to the giver') +
    box(8, 50, 124, 56, 'dg-box', ['Locked'], 'not offered yet') + arrow('M132 78 H174') +
    box(178, 50, 124, 56, 'dg-box', ['Available'], 'can be accepted') + arrow('M302 78 H344') +
    box(348, 50, 124, 56, 'dg-acc', ['Active'], 'counting progress') + arrow('M472 78 H514') +
    box(518, 50, 124, 56, 'dg-grn', ['Complete'], 'ready to hand in') + arrow('M642 78 H684') +
    box(688, 50, 124, 56, 'dg-pur', ['Handed in'], 'reward paid') +
    arrow('M370 106 V200 H306') +
    box(178, 172, 124, 56, 'dg-red', ['Failed'], 'a timer, an escort') +
    arrow('M240 172 V110') + label(196, 145, 'try again') +
    box(430, 172, 250, 56, 'dg-cyn', ['Game events'], 'defeat, collect, reach, talk') +
    arrow('M455 172 V110') + label(525, 146, 'count the objectives') +
    label(410, 262, 'A save keeps only the id, the state and the counts; the text and the objectives stay in the asset'),
    'A quest is locked until what it needs is done, such as an earlier quest handed in, and available once the player can accept it. It is active while game events count its objectives, complete when they are all done, and handed in once the reward is paid. A quest with a timer or an escort can fail, and most games let the player try again; most also let the player abandon an active quest, which makes it available again.');

  // Game development: commands on an undo stack and a redo stack (lesson turns-grids)
  diagram('undo-stack', '0 0 820 290', 'Diagram of an undo stack and a redo stack. When the player clicks a cell, a MoveCommand that remembers the unit, the cell it leaves and the cell it goes to is executed and pushed on the undo stack. The undo stack holds three moves, oldest at the bottom: hero B1 to B2, slime F4 to E4, and hero B2 to D2 on top. Undo pops the newest command, calls its Undo method and pushes it on the redo stack, which holds hero D2 to D4, a move taken back. Redo moves it back again. Any new action empties the redo stack',
    label(105, 84, 'the player clicks a cell') +
    box(10, 94, 190, 56, 'dg-acc', ['MoveCommand'], 'unit, from cell, to cell') +
    arrow('M200 122 H312') + label(256, 112, 'Execute(), push') +
    label(105, 182, 'Execute(): to the new cell') + label(105, 200, 'Undo(): back to the cell it left') +
    label(415, 30, 'UNDO STACK', 'dg-s dg-b') + frame(310, 40, 210, 214, 'dg-box') +
    label(415, 70, 'new commands go on top') +
    box(322, 100, 186, 44, 'dg-grn', ['Move hero B2 to D2']) +
    box(322, 150, 186, 44, 'dg-grn', ['Move slime F4 to E4']) +
    box(322, 200, 186, 44, 'dg-grn', ['Move hero B1 to B2']) +
    arrow('M508 112 H622') + label(565, 102, 'Undo(), pop') +
    arrow('M622 134 H512') + label(565, 154, 'Redo') +
    label(715, 30, 'REDO STACK', 'dg-s dg-b') + frame(610, 40, 200, 214, 'dg-box') +
    label(710, 70, 'moves taken back') +
    box(622, 100, 176, 44, 'dg-pur', ['Move hero D2 to D4']) +
    label(415, 274, 'oldest at the bottom, newest on top') + label(710, 274, 'emptied by any new action'),
    'Each command remembers what it needs to reverse itself. Undo pops the newest command from the undo stack, calls its Undo() and pushes it on the redo stack; Redo does the opposite. A new action empties the redo stack, since the moves taken back no longer follow from the board. To undo a whole turn at once, push a list with the commands of the turn instead of single commands.');

  // Game development: a Timeline asset, the Playable Director that plays it, and the scene objects it binds (lesson timeline-cutscenes)
  diagram('timeline-parts', '0 0 820 300', 'Diagram of the parts of a Timeline cutscene. The Timeline asset, saved in the Project, holds four tracks: an Animation track with walk then wave, an Activation track that shows a banner from 6 seconds, an Audio track with the theme fading in, and a Signal track with OpenGate at 5.5 seconds. The Playable Director, a component on a GameObject in the scene, plays the asset and binds each track to a scene object: the Animation track to the Hero with its Animator, the Activation track to the Banner, the Audio track to the Music object with its Audio Source, and the Signal track to the Gate, whose Signal Receiver calls Open',
    label(130, 24, 'TIMELINE ASSET, IN THE PROJECT', 'dg-s dg-b') + frame(10, 34, 240, 236, 'dg-box') +
    box(22, 46, 216, 44, 'dg-acc', ['Animation track'], 'walk, then wave') +
    box(22, 98, 216, 44, 'dg-grn', ['Activation track'], 'banner shown from 6 s') +
    box(22, 150, 216, 44, 'dg-amb', ['Audio track'], 'theme, easing in') +
    box(22, 202, 216, 44, 'dg-red', ['Signal track'], 'OpenGate at 5.5 s') +
    arrow('M238 68 L298 116') + arrow('M238 120 L298 138') + arrow('M238 172 L298 160') + arrow('M238 224 L298 182') +
    box(300, 100, 210, 100, 'dg-pur', ['Playable Director'], 'on a GameObject in the scene') +
    label(405, 222, 'plays one Timeline asset,') + label(405, 240, 'and binds each track to an object') +
    arrow('M510 116 L580 70') + arrow('M510 138 L580 120') + arrow('M510 160 L580 172') + arrow('M510 182 L580 222') +
    label(690, 24, 'SCENE', 'dg-s dg-b') + frame(570, 34, 240, 236, 'dg-box') +
    box(582, 46, 216, 44, 'dg-box', ['Hero'], 'Animator') +
    box(582, 98, 216, 44, 'dg-box', ['Banner'], 'GameObject') +
    box(582, 150, 216, 44, 'dg-box', ['Music'], 'Audio Source') +
    box(582, 202, 216, 44, 'dg-box', ['Gate'], 'Signal Receiver, calls Open') +
    label(410, 292, 'A second scene, or a second director, can play the same asset with other objects bound to its tracks'),
    'The Timeline asset holds tracks and clips and names no scene objects, so it can be reused. The Playable Director plays one asset and stores the bindings: which object each track drives. An Animation track needs an Animator, an Audio track an Audio Source, and a Signal track an object with a Signal Receiver, whose reactions call methods when a signal fires.');

  // Shipping: a release on Steam over time, what the developer does and what the store asks for (lesson publishing)
  diagram('release-timeline', '0 0 820 310', 'Diagram of a release on Steam over time, from months before release to months after. Above the line, what you do: a vertical slice with screenshots and a trailer, a demo played by strangers, a release build tested on a clean computer, a launch week reading every review, and patches that keep saves working. Below the line, what the store asks for: the Steam Direct fee of 100 US dollars with the tax and bank forms, and at least 21 days between paying and releasing; a Coming Soon page up at least two weeks before release, where wishlists start; one Steam Next Fest per game; the release, when everyone who wishlisted gets an email; and discounts at least 30 days apart',
    label(410, 20, 'WHAT YOU DO', 'dg-s dg-b') +
    box(5, 30, 150, 64, 'dg-acc', ['Vertical slice'], 'screenshots, a trailer') +
    box(170, 30, 150, 64, 'dg-acc', ['A demo'], 'played by strangers') +
    box(335, 30, 150, 64, 'dg-acc', ['Release build'], 'tested on a clean PC') +
    box(500, 30, 150, 64, 'dg-grn', ['Launch week'], 'read every review') +
    box(665, 30, 150, 64, 'dg-grn', ['Patches'], 'saves keep working') +
    arrow('M155 62 H166') + arrow('M320 62 H331') + arrow('M485 62 H496') + arrow('M650 62 H661') +
    arrow('M10 136 H808') +
    '<path d="M80 129 V143 M245 129 V143 M410 129 V143 M575 129 V143 M740 129 V143" class="dg-line"/>' +
    label(80, 162, 'months before') + label(245, 162, 'weeks before') + label(410, 162, 'release day', 'dg-s dg-b') + label(575, 162, 'days after') + label(740, 162, 'months after') +
    label(410, 188, 'WHAT THE STORE ASKS FOR', 'dg-s dg-b') +
    box(5, 198, 150, 64, 'dg-amb', ['US$100 fee'], 'paid 21+ days ahead') +
    box(170, 198, 150, 64, 'dg-amb', ['Coming Soon'], 'page: wishlists start') +
    box(335, 198, 150, 64, 'dg-amb', ['Steam Next Fest'], 'one per game') +
    box(500, 198, 150, 64, 'dg-grn', ['Release'], 'wishlisters get an email') +
    box(665, 198, 150, 64, 'dg-amb', ['Discounts'], 'at least 30 days apart') +
    arrow('M155 230 H166') + arrow('M320 230 H331') + arrow('M485 230 H496') + arrow('M650 230 H661') +
    label(410, 292, 'Steam rules checked on 8 December 2026; the Coming Soon page must be up at least two weeks before release'),
    'The store page goes up long before the game is finished, because wishlists need time to grow, and a demo in a festival brings more players to it. On release day Steam emails everyone who wishlisted the game, and a launch discount can be at most 40% for 7 to 14 days. After launch, patches keep the players you have, and each discount of 20% or more emails the wishlisters again.');

  // A 3D character: model, Avatar, clips, mask and controller in the project; script, Animator and renderer in the scene (lesson character-animation-3d)
  diagram('character-rig', '0 0 820 320', 'Diagram of how a 3D character fits together. In the project: the model DefaultMale.fbx, a mesh bound to bones, gives an Avatar that maps its bones to a human skeleton; the clips Idle, Walk, Jog and Sprint and an Avatar Mask for the arms, spine and head feed an Animator Controller with a blend tree by Speed on the Base Layer and the mask on an Upper Body layer. In the scene, every frame, your script sets Speed from the real velocity, the Animator uses the controller and the Avatar to mix the clips and pose the bones, and the Skinned Mesh Renderer bends the mesh with the bones',
    label(250, 20, 'IN THE PROJECT', 'dg-s dg-b') + label(685, 20, 'IN THE SCENE, EVERY FRAME', 'dg-s dg-b') +
    box(10, 36, 200, 60, 'dg-box', ['DefaultMale.fbx'], 'a mesh bound to bones') +
    box(10, 130, 200, 60, 'dg-box', ['Clips'], 'Idle, Walk, Jog, Sprint') +
    box(10, 224, 200, 60, 'dg-amb', ['Avatar Mask'], 'arms, spine and head') +
    arrow('M210 66 H266') + arrow('M210 160 H266') + arrow('M210 254 H266') +
    box(270, 36, 220, 60, 'dg-pur', ['Avatar'], 'the bones mapped to a human') +
    box(270, 130, 220, 154, 'dg-acc', ['Animator Controller'], 'Base Layer: blend tree by Speed') +
    label(380, 239, 'Upper Body layer: the mask') +
    arrow('M490 66 H525 V145 H556') + arrow('M490 175 H556') +
    box(560, 36, 250, 60, 'dg-grn', ['Your script'], 'sets Speed from the real velocity') +
    arrow('M685 96 V126') +
    box(560, 130, 250, 60, 'dg-acc', ['Animator'], 'mixes the clips, poses the bones') +
    arrow('M685 190 V220') +
    box(560, 224, 250, 60, 'dg-grn', ['Skinned Mesh Renderer'], 'bends the mesh with the bones') +
    label(410, 308, 'Dragged into the scene, the model brings its bones and the Skinned Mesh Renderer; the Animator sits on its root'),
    'The model, its Avatar, the clips, the mask and the controller are assets, made once in the Project window. In the scene, the Animator on the character\'s root reads the parameters your script sets, uses the controller to decide which clips play and how much, and uses the Avatar to know which bone each part of a clip moves; the Skinned Mesh Renderer then bends the mesh to follow the posed bones. Humanoid clips are stored for Unity\'s human skeleton, so the same clips and controller work on any character with a Humanoid Avatar.');

  // Online play with server authority: inputs go up as RPCs, snapshots come down (lesson online-multiplayer)
  diagram('net-authority', '0 0 820 300', 'Diagram of online play with server authority. Client A and Client B each send their inputs to the server as RPCs. The server, the authority, moves every player from its inputs and decides hits, health and scores, then sends snapshots back to both clients, 30 times a second. Each client moves its own player at once and draws the other player 100 ms in the past. With Authority Mode Owner, a client would send its player\'s position instead of its input',
    box(285, 24, 250, 96, 'dg-acc', ['Server: the authority'], 'moves every player from its inputs') +
    label(410, 104, 'decides hits, health and scores') +
    arrow('M70 176 V72 H281') + label(176, 64, 'inputs, as RPCs') +
    arrow('M750 176 V72 H539') + label(644, 64, 'inputs, as RPCs') +
    arrow('M360 120 V146 H200 V172') + arrow('M460 120 V146 H620 V172') +
    label(410, 166, 'snapshots, 30 a second') +
    box(10, 176, 250, 96, 'dg-grn', ['Client A'], 'its own player: moved at once') +
    label(135, 256, 'Player B: drawn 100 ms in the past') +
    box(560, 176, 250, 96, 'dg-grn', ['Client B'], 'its own player: moved at once') +
    label(685, 256, 'Player A: drawn 100 ms in the past') +
    label(410, 292, 'With Authority Mode set to Owner, a client sends its player\'s position instead of its input'),
    'Each client sends what its player pressed, as RPCs, never where the player is. The server, which may be a host that also plays, runs the one real copy of the game and sends the result back to everyone as snapshots, 30 times a second by default in Netcode for GameObjects. Each client then hides the delay twice: it moves its own player at once and accepts corrections, and it draws everyone else a little in the past, between two snapshots.');

  // The main thread, the render thread and the GPU over three frames, when the CPU is late and when the GPU is (lesson rendering-performance)
  {
    const wait = (x, y, w, h, t) => '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="8" class="dg-box" stroke-dasharray="4 3"/>' + label(x + w / 2, y + h / 2 + 4, t);
    const lane = (y, t) => label(64, y + 21, t);
    const A = 30, B = 186;                                 // the top of each panel's first lane
    diagram('frame-cpu-gpu', '0 0 820 350', 'Diagram of the main thread, the render thread and the GPU over three frames. When the CPU is late, the main thread runs scripts for the whole frame while the render thread and the GPU finish early and wait. When the GPU is late, the GPU draws for the whole frame while the render thread waits in Gfx.PresentFrame and the main thread waits for it',
      label(470, 18, 'THE CPU IS LATE: THE MAIN THREAD IS BUSY ALL FRAME', 'dg-s dg-b') +
      lane(A, 'Main thread') + lane(A + 38, 'Render thread') + lane(A + 76, 'GPU') +
      box(130, A, 220, 32, 'dg-acc', [], 'frame 1: scripts, physics') + box(352, A, 220, 32, 'dg-acc', [], 'frame 2') + box(574, A, 220, 32, 'dg-acc', [], 'frame 3') +
      box(352, A + 38, 100, 32, 'dg-cyn', [], 'frame 1') + wait(454, A + 38, 118, 32, 'waits') + box(574, A + 38, 100, 32, 'dg-cyn', [], 'frame 2') + wait(676, A + 38, 118, 32, 'waits') +
      wait(130, A + 76, 322, 32, 'idle') + box(454, A + 76, 80, 32, 'dg-amb', [], 'frame 1') + wait(536, A + 76, 138, 32, 'idle') + box(676, A + 76, 80, 32, 'dg-amb', [], 'frame 2') +
      label(470, B - 12, 'THE GPU IS LATE: EVERY FRAME WAITS FOR THE GRAPHICS CARD', 'dg-s dg-b') +
      lane(B, 'Main thread') + lane(B + 38, 'Render thread') + lane(B + 76, 'GPU') +
      box(130, B, 80, 32, 'dg-acc', [], 'frame 1') + box(212, B, 80, 32, 'dg-acc', [], 'frame 2') + wait(294, B, 210, 32, 'waits for the GPU') +
      box(506, B, 80, 32, 'dg-acc', [], 'frame 3') + wait(588, B, 138, 32, 'waits') + box(728, B, 80, 32, 'dg-acc', [], 'frame 4') +
      box(212, B + 38, 70, 32, 'dg-cyn', [], 'frame 1') + wait(284, B + 38, 220, 32, 'Gfx.PresentFrame') + box(506, B + 38, 70, 32, 'dg-cyn', [], 'frame 2') +
      wait(578, B + 38, 148, 32, 'Gfx.PresentFrame') + box(728, B + 38, 70, 32, 'dg-cyn', [], 'frame 3') +
      box(284, B + 76, 220, 32, 'dg-amb', [], 'frame 1: draws') + box(506, B + 76, 220, 32, 'dg-amb', [], 'frame 2') + box(728, B + 76, 82, 32, 'dg-amb', [], 'frame 3') +
      arrow('M130 320 H806') + label(470, 340, 'time'),
      'Top: the CPU is late. The main thread runs scripts, physics and animation for the whole frame, so the render thread, which turns its results into commands, and the GPU, which draws, finish early and wait. Drawing less would change nothing. Bottom: the GPU is late. Each frame waits for the graphics card: the render thread in Gfx.PresentFrame, the main thread for the render thread. Faster scripts would change nothing. In both, the CPU prepares one frame while the GPU draws the one before, which is why each side has the whole frame time.');
  }

  // What a scene loads with it, against what Addressables loads when asked and counts (lesson memory-loading)
  {
    diagram('asset-loading', '0 0 820 320', 'Diagram of two ways assets load. Left: a Castle scene refers to a dragon prefab, the castle\'s textures and the boss music, and all three load with the scene and stay until it unloads. Right: a cave script and a nest script each load the dragon prefab with Addressables, so its count is 2, and the asset bundle that holds it is freed only when nothing in it is held',
      label(205, 24, 'A SCENE LOADS EVERYTHING IT REFERS TO', 'dg-s dg-b') +
      box(20, 112, 130, 60, 'dg-acc', ['Castle scene'], 'loaded') +
      box(200, 46, 190, 50, 'dg-grn', ['Dragon prefab'], 'in memory') +
      box(200, 117, 190, 50, 'dg-grn', ['Castle textures'], 'in memory') +
      box(200, 188, 190, 50, 'dg-grn', ['Boss music'], 'in memory, played last') +
      arrow('M150 132 L196 72') + arrow('M150 142 H196') + arrow('M150 152 L196 212') +
      label(205, 274, 'All of it loads before the scene starts,') +
      label(205, 292, 'and stays until the scene unloads.') +
      '<path d="M410 40 V300" class="dg-line dash"/>' +
      label(615, 24, 'ADDRESSABLES LOAD WHEN ASKED, AND COUNT', 'dg-s dg-b') +
      box(430, 46, 150, 56, 'dg-box', ['Cave script'], 'LoadAssetAsync') +
      box(430, 136, 150, 56, 'dg-box', ['Nest script'], 'LoadAssetAsync') +
      box(630, 86, 170, 66, 'dg-grn', ['Dragon prefab'], 'count 2') +
      box(630, 196, 170, 56, 'dg-amb', ['dragons bundle'], 'freed at count 0') +
      arrow('M580 74 L626 108') + arrow('M580 164 L626 130') + arrow('M715 152 V192') +
      label(615, 274, 'Each Release takes one off the count. A bundle') +
      label(615, 292, 'is freed only when nothing in it is held.'),
      'Left: everything a scene refers to, through its objects and their fields, loads before the scene starts and stays until the scene unloads, even music that plays only at the end. Right: with Addressables, scripts load what they need when they need it. Each load adds one to the asset\'s count and each Release takes one off, and the asset bundle that holds the asset is freed only when nothing in it is held.');
  }
})(typeof globalThis !== 'undefined' ? globalThis : window);
