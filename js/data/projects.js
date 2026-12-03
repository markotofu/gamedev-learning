/* Case studies and sample projects, attached to lessons by id in MLA.content.init (js/data/branches.js).
 *   Case study: { title, when, story, lesson, source: { title, url? } }        story and lesson are markdown
 *   Project:    { title, level: 'starter' | 'intermediate' | 'advanced', hours, goal, data, steps: [md], done, stretch: [md], skills: [text],
 *                 practice?: a bundled dataset (js/core/datasets.js) to start with in the browser }
 * Case studies must be real, documented events: every number comes from the cited source (a story of 300 or more
 * characters; tests/content.test.js checks the fields). Projects are for the learner's own machine, such as a small
 * game built in Unity. Lessons list both after the key takeaways; the Projects page (#/projects) lists them all. */
(function (global) {
  const MLA = (global.MLA = global.MLA || {});
  MLA.data = MLA.data || {};
  const C = (title, when, story, lesson, source) => ({ title, when, story, lesson, source });
  const P = (o) => o;

  // Case studies by lesson id: C('Title', 'When', `story`, `lesson`, { title: 'Source', url: 'https://…' })
  MLA.data.cases = {
    'randomness': [C('Sid Meier on how players judge odds', 'GDC, March 2010',
      `In his keynote at GDC 2010, The Psychology of Game Design, Sid Meier described what his team saw while play testers tried the battle system of Civilization Revolution. Testers who won a battle at three-to-one odds were pleased and agreed that it felt right. Meier expected a player who won at one-to-three odds to question the result, but that player was just as pleased. Losses were judged less evenly: a player who lost a battle at two-to-one odds was, more often than not, fine with it, yet losing with the strengths shown as 20 against 10 upset players, although the odds are exactly the same. The team concluded that the system could not be purely mathematical, because players read the numbers through their feelings. Meier also noted that nobody had ever written to him to complain about winning too much.`,
      `Exact odds are not the same as odds that feel fair. Watch how players react to the chances you show them, and where honest randomness feels like cheating, shape it with the tools of this lesson, such as a shuffle bag or a pity timer.`,
      { title: "Game Informer: Sid Meier: Gamers Aren't Logical (12 March 2010)", url: 'https://gameinformer.com/b/news/archive/2010/03/12/sid-meier-gamers-arent-logical' })],
    'character-controller': [C('Celeste and forgiveness', 'Maddy Thorson, March 2020',
      `Celeste is a precision platformer known for being hard. In March 2020 its director, Maddy Thorson, listed ten small rules in its controller that quietly work in the player's favour, first as a Twitter thread and then as the article Celeste & Forgiveness. Coyote time lets Madeline jump for a short moment after leaving a ledge, and jump buffering turns a press made shortly before landing into a jump on the exact frame she lands. Holding jump halves gravity at the top of the arc, which leaves more time to line up a landing. When her head clips a corner, the game nudges her around it, and a sideways dash that clips a ledge pops her up onto it. Wall jumps work from 2 pixels away from the wall, a quarter of a tile in a game drawn at 320 by 180, and the harder super wall jump from further still. Thorson notes that the team did not invent these techniques, and that every one of them widens a timing or positioning window.`,
      `A game can be very difficult and still feel kind, if it gives players the benefit of the doubt on near misses. The two timers of this lesson are the first two items on Thorson's list; the rest apply the same idea to positions instead of times. Players rarely notice any of them, but they notice when a game lacks them.`,
      { title: 'Maddy Thorson: Celeste & Forgiveness (2020)', url: 'https://maddymakesgames.com/articles/celeste_and_forgiveness/index.html' })],
    'cameras-cinemachine': [C('John Nesky on 50 camera mistakes', 'GDC, March 2014',
      `John Nesky designed the dynamic camera of Journey at thatgamecompany, a third-person game about crossing a desert towards a distant mountain, and had to work out how to make that camera as he went along. At GDC 2014 he gave the talk 50 Camera Mistakes, a tour of the poor choices that he and other developers had made, each with a way to fix it. The session's summary sorts the failures into a few kinds: cameras that undermine the player's sense of direction, that make distances hard to judge, that lose sight of the player, that bring on simulation sickness, or that are simply of no use. Reporting on the talk, Game Developer opened with his starting point: cameras are most noticeable when they fail. The talk is free to watch on the GDC channel on YouTube.`,
      `A good camera is rarely noticed, so judge yours by its failures. Does the player always know which way is forward, can they judge the gap they are about to jump, is the character ever hidden, and does anything make the view lurch? Smoothing, dead zones and look-ahead exist to answer those questions, and Cinemachine's extensions handle the walls that come between the camera and the player.`,
      { title: 'GDC Vault: 50 Camera Mistakes, John Nesky (GDC 2014)', url: 'https://www.gdcvault.com/play/1020460/50-Camera' })],
    'enemy-state-machines': [C('Three states and a plan: the AI of F.E.A.R.', 'GDC, March 2006',
      `Monolith Productions wanted the soldiers of F.E.A.R., released in 2005, to give a combat experience as exhilarating as multiplayer against a team of skilled humans. At GDC 2006, Jeff Orkin explained how the AI got there with a finite state machine of only three states: Goto, Animate and UseSmartObject, and the last of these is really a data-driven version of Animate. The decisions that other games write as dozens of states, such as attack, take cover or search, came instead from a planner in the style of STRIPS, a planning system from Stanford in 1970: each soldier has goals, and actions with preconditions, effects and costs, and an A* search, the algorithm usually used for paths, finds the cheapest sequence of actions that reaches a goal. When a player slams a door on a pursuing soldier, the soldier re-plans in real time and may fire through the window or flank through another entrance. With planning handling single soldiers, the team could spend its time on squad behaviours such as suppression fire, advancing on cover and searching.`,
      `A finite state machine is the right tool until the transitions start to multiply; then the states can shrink back to a few simple actions, with something else, here a planner, deciding which to run and in what order. The structure of this lesson's guard, sense, decide, act, is the same; what changes is how the decision is made.`,
      { title: 'GDC Vault: Three States and a Plan: The AI of F.E.A.R., Jeff Orkin (GDC 2006)', url: 'https://www.gdcvault.com/play/1013282/Three-States-and-a-Plan' })],
    'pathfinding-astar': [C('Factorio\'s new pathfinding', 'Friday Facts #317, October 2019',
      `In Friday Facts #317, published on 18 October 2019, the Factorio developer Oxyd described an upgrade to how the game's enemies, the biters, find their way. Each unit asks the pathfinder for a path, and the pathfinder, which uses A* and may take several game ticks to answer, replies with waypoints. Its heuristic had been the straight-line distance, which was fine for the short trips biters used to make. But artillery can anger large numbers of biters on the far side of a big lake, and they all then try to find a way around it, and with only a straight-line estimate A* explores huge areas along the shore. The new system simplifies the map first: the game is built from chunks of 32 by 32 tiles, and each chunk is reduced to one abstract node for each separate piece of land in it, worked out from the tiles on the chunk's edges, an idea credited to Allaizn. A second, abstract search runs backwards from the goal across these nodes and supplies the heuristic for the base search, resuming where it left off when the base search asks about a new chunk, a technique known as Reverse Resumable A*. The base search is still the same A*; only its estimate got smarter.`,
      `A heuristic does not have to be a formula: it can come from a cheaper search over a simplified map, and the better it estimates, the less the real search explores. Because the base search was unchanged, it still handled cliffs and buildings that the simplified map ignored. When paths get long, look at the estimate before rewriting the search.`,
      { title: 'Factorio Friday Facts #317: New pathfinding algorithm (18 October 2019)', url: 'https://factorio.com/blog/post/fff-317' })],
    'post-processing': [C('The rendering of INSIDE', 'GDC, March 2016',
      `At GDC 2016, Mikkel Gjøl and Mikkel Svendsen of Playdead described how INSIDE, made in Unity, gets a rich image out of a deliberately simple art style. Fog turned out to be central: many of the first scenes were literally fog and silhouettes. It was simple linear fog, clamped to a maximum so that bright objects such as headlights could show through it. Glow came in two separate passes, a wide, low-threshold one that reads as light scattering in the air and a tight one around bright lights, because a single combined pass made the two interfere. They also found that when bloom is computed from a pixel at some brightness, the pixel itself must be shown at that same brightness, which made a big difference once they did it. The soft, dark gradients of that look are where 8-bit colour shows its steps as visible bands, so they dithered: adding a little noise to each value before it is rounded. Noise with a triangular distribution keeps the error independent of the signal, and blue noise makes it least visible; in the end they dithered after every rendering pass, even the normals they wrote to 8-bit buffers.`,
      `Post-processing is part of an art style, not a coat of paint at the end: INSIDE's look rests on fog and glow, tuned pass by pass. When two effects fight, separate them; keep what the eye sees consistent with what feeds the bloom; and give smooth, dark images a little noise before they reach an 8-bit screen, which the Dithering setting of a URP camera does.`,
      { title: 'Playdead: Low Complexity, High Fidelity: The Rendering of INSIDE, slides and video (GDC 2016)', url: 'https://blog.playdead.com/articles/inside_presentations/inside_publications.html' })]
  };

  MLA.data.projects = {
    'first-scene': [P({ title: 'Tilt Maze: a marble on a tilting board', level: 'starter', hours: 3,
      goal: `Build a board with walls that the player tilts with the keyboard, so that a marble rolls through a small maze into a goal.`,
      data: `No dataset: primitives only, in a new Universal 3D project made with Unity 6.4.`,
      steps: [
        `Make the board from a Cube scaled to (10, 0.5, 10), add cubes as walls on top of it, and make all of them children of one empty GameObject called Board by dragging them onto it in the Hierarchy.`,
        `Add a Sphere as the marble, give it a Rigidbody, and place it on the board. Press Play: it should come to rest on the board.`,
        `Give Board a Rigidbody with Is Kinematic ticked. In a script on Board, read the WASD keys through the Input System package (\`Keyboard.current\`) in Update, and in FixedUpdate turn the board with \`Rigidbody.MoveRotation(Quaternion.Euler(tiltX, 0f, tiltZ))\`, keeping each tilt within 15 degrees.`,
        `Add a goal: a flat cube whose Box Collider is marked Is Trigger, with a script whose \`OnTriggerEnter\` logs a message when the marble arrives.`,
        `Put the marble back at its start whenever it falls below a height of -5, checked in a script on the marble.`],
      done: `You can tilt the board both ways, the marble rolls and stops at the walls, reaching the goal logs a message, and falling off the board puts the marble back at the start.`,
      stretch: [`Show a timer on screen, and the best time so far.`, `Add a second level and load it with \`SceneManager.LoadScene\` when the goal is reached.`, `Ease the board into its tilt with \`Mathf.MoveTowards\` instead of jumping to it.`],
      skills: ['primitives and parenting', 'kinematic rigidbodies', 'Input System keys', 'trigger events', 'resetting state'] })],
    'collisions': [P({ title: 'A coin-collecting game in Unity', level: 'starter', hours: 3,
      goal: `Build a small top-down game in which the player moves with the keyboard, collects coins and cannot walk through walls.`,
      data: `No dataset: you build the scene yourself in the Unity Editor (this course uses Unity 6.4; the free Personal licence is enough).`,
      steps: [
        `Create a new 3D project, add a plane for the floor, a capsule for the player and a few cubes as walls.`,
        `Write a script that reads the WASD keys through the Input System package (\`Keyboard.current\`), which new Unity 6 projects include, and moves the player at a speed in units per second, scaled by \`Time.deltaTime\`.`,
        `Give the player a Rigidbody (freeze its rotation) and move it with \`Rigidbody.MovePosition\` in \`FixedUpdate\`, so the walls block it.`,
        `Add coins: small spheres with a collider marked *Is Trigger* and the coin script from the lesson. Tag the player "Player".`,
        `Show a counter of collected coins with a UI text element, and print a message when every coin is gone.`],
      done: `You can walk around without passing through walls, every coin disappears when touched, and the counter matches the coins collected.`,
      stretch: [`Make the coins spin with \`transform.Rotate\` scaled by delta time.`, `Add an enemy that chases the player with \`Vector3.MoveTowards\` and ends the game on contact.`, `Fire fast projectiles and fix tunneling with continuous collision detection.`],
      skills: ['frame-rate independent movement', 'Rigidbody and colliders', 'trigger events', 'tags', 'simple UI'] })],
    'randomness': [P({ title: 'Loot Lab: a loot table you can tune', level: 'intermediate', hours: 4,
      goal: `Build a chest that drops items from a weighted table set in the Inspector, check the table against thousands of rolls, and add a shuffle bag so that the rare item never stays away for long.`,
      data: `The bundled loot_drops_synthetic.csv: 3000 kills from a made-up game, with the enemy type and the item that dropped. It is synthetic, rolled by tools/make-datasets.py from fixed drop tables.`,
      steps: [
        `In the randomness lesson, press Edit on the sample *Checking a table against 3000 kills*, which already reads the practice data, and change it to compute the drop rates for each enemy type with pandas. Note how far each rate is from the designed tables in the randomness lesson, and how the gap shrinks for the enemy types with more kills.`,
        `In Unity, write a LootTable component like the lesson's, with a list of \`[Serializable]\` entries edited in the Inspector and a Roll method that picks by weight. Give it its own \`System.Random\` with a seed field, so that a run can be repeated.`,
        `Add a chest: a cube with a trigger collider that rolls the table when the player touches it and logs the item.`,
        `Add a method marked \`[ContextMenu]\` that rolls the table 10 000 times and logs each item's share, run it from the component's menu in the Inspector, and compare the shares with weight / total.`,
        `Add a ShuffleBag with one rare and four ordinary entries, and log the longest run without the rare item over 1000 draws, with the bag and with independent rolls.`],
      done: `The chest drops items with the chances that the Inspector weights set, the same seed repeats the same drops, and with the bag the longest run without the rare item never goes past 8.`,
      stretch: [`Replace the bag with a pity timer: raise the rare item's weight after every miss and reset it on a hit, then compare the longest runs.`, `Keep each enemy type's table in a ScriptableObject asset, so that several prefabs can share one table.`, `Plot how long the dry runs last with each method, with matplotlib in an edited lesson sample.`],
      skills: ['weighted random picks', 'seeded generators', 'serialized lists in the Inspector', 'shuffle bags', 'checking rates against data'],
      practice: 'loot_drops_synthetic.csv' })],
    'raycasts': [P({ title: 'Turret Defence: a turret that aims, checks and fires', level: 'intermediate', hours: 5,
      goal: `Build a turret that turns towards enemies walking to a gate, fires only at those it can see, and reuses its shells from a pool.`,
      data: `No dataset: primitives in a new Universal 3D project made with Unity 6.4.`,
      steps: [
        `Make the turret from a cylinder base with a barrel as its child, and enemies from capsules that walk along a list of waypoints to a gate, as in the transforms and NavMesh lessons.`,
        `Aim: every frame, pick the nearest enemy within range, work out the yaw towards it with \`Mathf.Atan2\` as in the aiming lesson, and turn the base by at most a turn speed times \`Time.deltaTime\` with \`Mathf.MoveTowardsAngle\`.`,
        `Check the line of sight with \`Physics.Raycast\` from the muzzle to the target, with a layer mask for walls and enemies, as in the raycasts and layers lessons, and hold fire while a wall is in the way.`,
        `Fire shells from an \`ObjectPool<GameObject>\`, as in the profiling lesson: each shell is a Rigidbody with continuous collision detection that damages what it hits and goes back to the pool.`,
        `Count the enemies destroyed and the enemies that reached the gate, and show both on a HUD.`],
      done: `The turret turns smoothly, fires only at enemies it can see, the HUD counts are right, and the Profiler's GC Alloc column shows 0 B in an ordinary frame while it fires.`,
      stretch: [`Lead moving targets: aim at where the enemy will be when the shell arrives.`, `Keep turret stats in ScriptableObject assets and add an upgraded turret.`, `Add a second turret that fires a hitscan beam instead of shells.`],
      skills: ['Atan2 aiming', 'turn speed limits', 'raycasts with layer masks', 'object pooling', 'continuous collision detection'] })],
    'navmesh': [P({ title: 'Night Patrol: a guard to sneak past', level: 'intermediate', hours: 5,
      goal: `Build a small stealth level in which a guard patrols with a NavMeshAgent, sees the player with a view cone and a raycast, chases, searches where the player was last seen, and returns to its route.`,
      data: `No dataset: primitives in a new Universal 3D project made with Unity 6.4.`,
      steps: [
        `Block out a level of walls and crates, bake a NavMesh Surface over it, and give the guard a NavMeshAgent and a list of waypoints, as in the NavMesh lesson.`,
        `Write the guard as a state machine with Patrol, Chase, Search and Return, as in the enemy AI lesson.`,
        `Give it sight: the player must be within a distance, within the view angle by the dot product, and not behind a wall by a raycast, as in the vectors and raycasts lessons.`,
        `Search: walk to the last position where the player was seen, turn on the spot for a few seconds, then go back to the nearest waypoint.`,
        `Move the player with a CharacterController that can crouch, walking slower and seen only from closer, and end the level at an exit.`],
      done: `The guard follows its route, sees the player only inside its cone and never through walls, gives up after searching, and the exit can be reached unseen.`,
      stretch: [`Add noise: running makes a sound that guards within a radius hear.`, `Add a second guard and share the alarm through an event.`, `Draw the view cone with Gizmos in the Scene view.`],
      skills: ['NavMeshAgent', 'finite state machines', 'view cones with the dot product', 'raycasts for line of sight', 'Gizmos'] })],
    'capstone-platformer': [P({ title: 'Moss & Ledge: the 2D platformer capstone', level: 'advanced', hours: 20,
      goal: `Build and ship a three-level 2D platformer with a hero who runs and jumps, patrolling enemies, coins, checkpoints, a HUD and saved best times.`,
      data: `No dataset: a new Universal 2D project made with Unity 6.4, with sprites and tiles of your own or from a free asset pack whose licence allows it.`,
      steps: [
        `Tune the hero's movement and jump, with coyote time and a jump buffer, before building any level.`,
        `Paint three levels with tilemaps whose gaps follow the hero's jump numbers, and make the camera follow.`,
        `Add slimes that patrol, turn at walls and ledges, and can be stomped.`,
        `Add coins, checkpoints, a HUD, and best times saved as JSON.`,
        `Polish, test the rules, playtest, and make a build.`],
      done: `A new player can finish all three levels, best times survive a restart, and the build runs on a computer without Unity.`,
      stretch: [`Add a moving platform that carries the hero.`, `Add a level select that shows each level's best time.`, `Publish the Web build on a site such as itch.io.`],
      skills: ['2D character control', 'tilemaps and 2D physics', 'enemy state machines', 'UI and saving', 'builds'] })],
    'capstone-arena': [P({ title: 'Last Lantern: the 3D arena capstone', level: 'advanced', hours: 25,
      goal: `Build and ship a 3D arena game in which waves of NavMesh enemies attack a player who moves relative to a Cinemachine camera.`,
      data: `No dataset: a new Universal 3D project made with Unity 6.4, with primitives or models of your own or from a free asset pack whose licence allows it.`,
      steps: [
        `Move a CharacterController relative to a Cinemachine camera.`,
        `Bake a NavMesh over the arena and give enemies a chase and attack state machine.`,
        `Spawn growing waves away from the player.`,
        `Add a beam, damage, an invulnerability window, sparks, sounds and a combo score.`,
        `Add a HUD and a saved high score, pool what comes and goes, profile the largest wave, and make a build.`],
      done: `A new player can reach wave 5, the high score survives a restart, and wave 12 runs at the target frame rate in a build on the target machine.`,
      stretch: [`Add a second enemy type that keeps its distance and fires.`, `Add pick-ups that heal or boost the beam for a few seconds.`, `Add a gamepad rumble on hits with the Input System.`],
      skills: ['camera-relative movement', 'NavMesh agents', 'wave design', 'combat feedback', 'profiling and builds'] })]
  };
})(typeof globalThis !== 'undefined' ? globalThis : window);
