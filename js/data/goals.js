/* Learning goals: sixteen milestones, from installing Unity to finishing a whole game. Each is a few lessons long and ends
 * in something you can do. Every lesson belongs to exactly one goal, and its prerequisites sit in the same goal or an
 * earlier one (tests/content.test.js checks both), so taking the goals in order is a valid learning order for beginners.
 * The map's Goals view, the dashboard and the "Up next" recommendation follow them.
 *   Goal: { id, icon, title, outcome, lessons: [lesson ids, in teaching order] }
 * MLA.goals has the helpers; they read the content and progress modules only when called. */
(function (global) {
  const MLA = (global.MLA = global.MLA || {});
  MLA.data = MLA.data || {};
  const G = (id, icon, title, outcome, lessons) => ({ id, icon, title, outcome, lessons });

  MLA.data.goals = [
    G('get-started', 'flag', 'Get Unity running',
      'Unity is installed, you can find your way around the editor, and an object you placed moves when you press Play.',
      ['what-is-engine', 'game-loop', 'install-unity', 'editor-tour', 'first-scene']),
    G('first-scripts', 'code', 'Write your first C# scripts',
      'You can read and write small scripts with variables, conditions, loops, methods and classes, know when Unity runs them, and find out why one fails.',
      ['cs-variables', 'cs-control-flow', 'cs-methods', 'cs-classes', 'monobehaviour-lifecycle', 'debugging']),
    G('build-scenes', 'layers', 'Build scenes from GameObjects',
      'You can assemble levels from GameObjects and prefabs, tune them in the Inspector, import assets, read the player\'s input and switch between scenes.',
      ['gameobjects-components', 'inspector-serialization', 'assets-import', 'prefabs', 'scenes', 'input-system']),
    G('game-math', 'graph', 'Move, aim and turn things',
      'You can move objects towards targets, aim at things, smooth any motion, nest objects inside each other, rotate them, and add randomness you control.',
      ['vectors', 'trig-aiming', 'interpolation-easing', 'randomness', 'transforms-hierarchy', 'rotations-quaternions']),
    G('physics', 'bolt', 'Make things fall, bounce and collide',
      'Objects fall, bounce and collide, triggers notice the player, rays tell you what lies in a direction, and joints hold things together.',
      ['collisions', 'rigidbody', 'colliders-triggers', 'raycasts', 'layers-masks', 'joints']),
    G('two-d', 'cards', 'Work in 2D',
      'You can build 2D levels from sprites and tilemaps, and give them 2D physics.',
      ['sprites-tilemaps', 'physics-2d']),
    G('player', 'play', 'Make a playable character',
      'A character you steer, a camera that follows it smoothly, animations that react to its movement, a 3D character whose feet keep pace with its speed and who can attack while running, and sound.',
      ['character-controller', 'cameras-cinemachine', 'animation-animator', 'character-animation-3d', 'audio']),
    G('design', 'star', 'Design a game worth playing',
      'You can describe a game by its loops, give players choices with real trade-offs, test a design before any art is made, and build levels that teach each mechanic without text and give the player a rest after every peak.',
      ['game-design', 'level-design']),
    G('bigger-scripts', 'sparkles', 'Organise bigger scripts',
      'You can keep a growing game tidy with lists and dictionaries, inheritance and interfaces, events, coroutines and ScriptableObjects, and decide how scripts reach each other and in which order managers start.',
      ['cs-collections', 'cs-inheritance-interfaces', 'cs-events', 'coroutines', 'scriptable-objects', 'code-architecture']),
    G('game-systems', 'target', 'Add menus, dialogue, items and saving',
      'Your game has a HUD and menus that work with a gamepad, characters who talk in a dialogue box, settings that are remembered, items in an inventory, saves and loads, a difficulty you tuned with numbers, shops, upgrades and quests whose coins keep their value, and cutscenes that play once and can be skipped.',
      ['ui-basics', 'dialogue-system', 'game-state-saving', 'ui-toolkit-menus', 'items-inventory', 'balance-curves', 'progression', 'timeline-cutscenes']),
    G('enemies-levels', 'route', 'Add enemies, combat and random levels',
      'Enemies patrol, chase and find their way around; attacks hit each target once, knock it back and leave it briefly invincible; and levels can be generated from a seed: different on every run, and checked so that every one can be finished. Or the fights take turns on a grid, with ranges, buildings and moves that undo.',
      ['enemy-state-machines', 'melee-combat', 'knockback-iframes', 'pathfinding-astar', 'navmesh', 'procedural-maps', 'turns-grids']),
    G('together', 'users', 'Play together',
      'Two to four friends play on one computer, each with their own gamepad or half of the keyboard, on one shared screen that widens to keep everyone in view or on a split screen. Or they play online, each on their own computer, with a server that decides what happens and players who move the moment they press.',
      ['local-multiplayer', 'online-multiplayer']),
    G('graphics', 'palette', 'Make it look good',
      'You can set up the render pipeline, write materials and shaders, light a scene, bake light, and add particles and post-processing.',
      ['urp-basics', 'materials-shaders', 'lights-shadows', 'global-illumination', 'particles', 'post-processing']),
    G('performance', 'clock', 'Make it run smoothly',
      'You can tell whether the CPU or the GPU makes a frame late, measure where its time goes on the device you ship to, and keep every frame inside its budget.',
      ['profiling-performance', 'rendering-performance', 'lod-culling', 'cpu-costs', 'jobs-burst', 'memory-loading']),
    G('ship', 'download', 'Test, measure and ship',
      'Your project is under version control, tried by players, checked by tests and built for other people to play on computers, in browsers and on phones; you plan and work the way game teams do; and you release it with a store page, a licence for every asset and a price whose numbers you have worked through.',
      ['version-control', 'playtesting-telemetry', 'unity-tests', 'builds', 'touch-mobile', 'industry-practices', 'publishing']),
    G('capstone', 'trophy', 'Finish a whole game',
      'You put everything together, step by step, into a complete 2D platformer or a 3D arena game.',
      ['capstone-platformer', 'capstone-arena'])
  ];

  // Which kind of game a lesson is for. Most lessons apply to 2D and 3D games alike (the physics lessons use the 3D
  // components, and the 2D physics lesson gives their 2D names); these are mainly for one kind.
  MLA.data.lessonDims = {
    '2d': ['sprites-tilemaps', 'physics-2d', 'capstone-platformer'],
    '3d': ['rotations-quaternions', 'urp-basics', 'materials-shaders', 'lights-shadows', 'global-illumination', 'navmesh', 'joints', 'character-animation-3d', 'lod-culling', 'capstone-arena']
  };
  const DIM_LABEL = { both: '2D and 3D', '2d': '2D', '3d': '3D' };

  // ---- helpers ----
  function dim(id) { const d = MLA.data.lessonDims; return d['2d'].includes(id) ? '2d' : d['3d'].includes(id) ? '3d' : 'both'; }
  // Does a lesson belong in a view filtered to one kind of game ('all', '2d' or '3d')?
  function fits(id, filter) { const d = dim(id); return !filter || filter === 'all' || d === 'both' || d === filter; }
  function dimLabel(idOrDim) { return DIM_LABEL[DIM_LABEL[idOrDim] ? idOrDim : dim(idOrDim)]; }
  const byId = () => (MLA.content && MLA.content.byId) || {};
  const parents = id => ((MLA.content && MLA.content.graph && MLA.content.graph.parents) || {})[id] || [];
  // A goal's lessons in teaching order, moved only as far as needed so that each comes after its prerequisites.
  function ordered(ids) {
    const set = new Set(ids), placed = new Set(), out = [];
    while (out.length < ids.length) {
      const next = ids.find(id => !placed.has(id) && parents(id).every(p => !set.has(p) || placed.has(p)));
      if (!next) { ids.forEach(id => { if (!placed.has(id)) out.push(id); }); break; }
      out.push(next); placed.add(next);
    }
    return out;
  }
  function list() { return MLA.data.goals.map((g, i) => Object.assign({}, g, { n: i + 1, lessons: ordered(g.lessons.filter(id => byId()[id])) })); }
  // Every lesson in goal order; a lesson missing from the goals comes last, in prerequisite order.
  function order() {
    const out = [], seen = new Set();
    for (const g of list()) for (const id of g.lessons) { out.push(id); seen.add(id); }
    if (MLA.graph && MLA.content && MLA.content.graph) for (const id of MLA.graph.topoOrder(MLA.content.graph)) if (!seen.has(id)) out.push(id);
    return out;
  }
  function of(id) { const all = list(); const i = all.findIndex(g => g.lessons.includes(id)); return i < 0 ? null : { goal: all[i], index: i }; }
  // Progress through each goal, for the map and the dashboard. scope (a Set of lesson ids, such as a track's) and
  // dimFilter ('2d' or '3d') leave out the lessons outside them, and the goals with none left.
  function cards(scope, dimFilter) {
    const P = MLA.progress, done = id => P.isCompleted(id) || (P.isKnown ? P.isKnown(id) : false);
    const out = []; let current = false;
    for (const g of list()) {
      const ids = g.lessons.filter(id => (!scope || scope.has(id)) && fits(id, dimFilter));
      if (!ids.length) continue;
      const items = ids.map(id => ({ c: P.concept(id), status: P.status(id), done: done(id), dim: dim(id) }));
      const n = items.filter(x => x.done).length, complete = n === items.length;
      const isCurrent = !complete && !current;
      if (isCurrent) current = true;
      const next = items.find(x => !x.done && P.prereqsMet(x.c.id)) || items.find(x => !x.done) || null;
      const projects = [];
      ids.forEach(id => ((MLA.data.projects || {})[id] || []).forEach(p => { if (!projects.includes(p.title)) projects.push(p.title); }));
      out.push({ g, n: g.n, items, done: n, total: items.length, pct: Math.round(100 * n / items.length), complete, current: isCurrent,
        next: next ? next.c : null, minutes: items.reduce((s, x) => s + (x.c.minutes || 0), 0), projects });
    }
    return out;
  }
  MLA.goals = { list, order, of, cards, dim, fits, dimLabel };
})(typeof globalThis !== 'undefined' ? globalThis : window);
