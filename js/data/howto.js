/* How do I…? A task index for finding the lessons behind one specific thing: moving, jumping, swinging a sword, a
 * hitbox. Each task lists every common way to do it, when to pick each, the Unity API involved, and the lesson sections
 * (or practice problems) that teach it. Shown by js/views/howto-view.js at #/howto and found by the search (Ctrl+K).
 *   Task: { id, group, title, dims: 'both' | '2d' | '3d', keywords, intro, ways: [Way], related?: [task ids] }
 *   Way:  { name, dims?, when?, how?, api?: [names], see: [[lesson id, section title] | ['problem', problem id]] }
 * tests/content.test.js checks every lesson, section, problem and related task named here, and the writing rules.
 * API names were checked against the Unity 6.4 scripting reference. */
(function (global) {
  const MLA = (global.MLA = global.MLA || {});
  MLA.data = MLA.data || {};

  MLA.data.howtoGroups = ['Moving and controls', 'Camera', 'Combat', 'Enemies', 'Items and the world', 'Look and sound', 'Game feel', 'Menus, saving and levels', 'Making and shipping'];

  MLA.data.howto = [
    // ---------------------------------------------------------------- Moving and controls
    { id: 'move-character', group: 'Moving and controls', title: 'Move a character', dims: 'both',
      keywords: ['move', 'movement', 'walk', 'run', 'wasd', 'player controller', 'speed', 'velocity', 'strafe', 'top-down', 'third person'],
      intro: 'Four common ways, from the simplest to the most physical. Whichever you pick, read the input in Update and give speeds in units per second, scaled by the time of the frame.',
      ways: [
        { name: 'Move the Transform', when: 'Objects that never need to bump into things: pickups, a cursor, a platform on a fixed path.',
          how: 'Add `direction * speed * Time.deltaTime` to `transform.position` in Update. Walls do not stop it.', api: ['Transform.Translate', 'Time.deltaTime'],
          see: [['game-loop', 'The same idea in Unity'], ['vectors', 'The same in Unity']] },
        { name: 'A CharacterController', dims: '3d', when: 'A 3D hero that walks into walls, climbs steps and slopes, and is never pushed around by physics.',
          how: 'Call `CharacterController.Move` once a frame with your own velocity, gravity included. It slides along walls and reports whether it is grounded.', api: ['CharacterController.Move'],
          see: [['character-controller', 'Two ways to move a character'], ['character-controller', 'A controller with forgiveness'], ['capstone-arena', 'Step 1: move and look']] },
        { name: 'A Rigidbody, moved by physics', when: 'Characters, balls and vehicles that should push and be pushed, roll, bounce and slide.',
          how: 'Read the input in Update, then set `Rigidbody.linearVelocity` or call `AddForce` in FixedUpdate. Do not set the Transform yourself, or the physics engine fights your code.', api: ['Rigidbody.linearVelocity', 'Rigidbody.AddForce'],
          see: [['rigidbody', 'Forces and their four modes'], ['rigidbody', 'Forces from a script']] },
        { name: 'A Rigidbody2D', dims: '2d', when: 'The usual choice for a 2D character.',
          how: 'The same idea with `Rigidbody2D.linearVelocity`: set the horizontal speed from the input and keep the vertical speed that gravity gives. Tick Freeze Rotation so that the character does not tip over.', api: ['Rigidbody2D.linearVelocity'],
          see: [['physics-2d', 'A 2D platformer controller'], ['capstone-platformer', 'Step 1: a hero that feels good']] },
        { name: 'Speed up and slow down instead of starting at full speed', when: 'Any of the ways above, when movement feels stiff or slippery.',
          how: 'Move the current speed towards the wanted speed by an acceleration each frame, with a separate deceleration when the stick is released.', api: ['Mathf.MoveTowards'],
          see: [['character-controller', 'Acceleration and deceleration'], ['character-controller', 'Three ways to run']] }
      ], related: ['read-input', 'jump', 'camera-follow'] },

    { id: 'read-input', group: 'Moving and controls', title: 'Read the keyboard, a gamepad or the mouse', dims: 'both',
      keywords: ['input', 'keyboard', 'gamepad', 'controller', 'mouse', 'touch', 'key press', 'button', 'input system', 'rebind', 'getkey', 'controls'],
      intro: 'New Unity 6 projects read input through the Input System package. Old tutorials use `Input.GetKey`, which stops with an error in a project set to the Input System only.',
      ways: [
        { name: 'Input actions', when: 'Real games: one action, such as Jump, works on the keyboard, a gamepad and touch, and players can rebind it.',
          how: 'Define the actions in the project-wide actions asset, then read them in a script with `ReadValue<Vector2>()` or `WasPressedThisFrame()`.', api: ['InputAction'],
          see: [['input-system', 'Actions, bindings and devices'], ['input-system', 'Reading actions in a script'], ['input-system', 'The project-wide actions']] },
        { name: 'Read a device directly', when: 'Quick tests and prototypes.',
          how: 'For example `Keyboard.current.spaceKey.wasPressedThisFrame`. Check that the device is not null first: a computer may have no gamepad.', api: ['Keyboard.current'],
          see: [['what-is-engine', 'The same split in Unity']] },
        { name: 'Deadzones and rebinding', when: 'Gamepad sticks that drift, and players who want their own keys.',
          how: 'A deadzone on stick bindings ignores small drift; interactive rebinding lets players pick keys in a controls menu.',
          see: [['input-system', 'Sticks and deadzones'], ['input-system', 'Rebinding a control']] }
      ] },

    { id: 'jump', group: 'Moving and controls', title: 'Jump', dims: 'both',
      keywords: ['jump', 'double jump', 'gravity', 'coyote time', 'jump buffer', 'platformer', 'air control', 'variable jump', 'hop'],
      intro: 'A jump sets an upward speed once and lets gravity bring the character down. The feel comes from the numbers and from forgiving timing.',
      ways: [
        { name: 'Set the upward speed once', how: 'When a jump is allowed, set the vertical part of the velocity to the jump speed, then let gravity pull it back. This works for a Rigidbody, a Rigidbody2D and a CharacterController velocity alike.',
          see: [['what-is-engine', 'The same split in Unity'], ['character-controller', 'Jumping and gravity']] },
        { name: 'Pick the speed from the height you want', how: 'The jump speed for a height h is the square root of 2 × gravity × h. A larger gravity scale makes a jump shorter and snappier.',
          see: [['character-controller', 'Jumping and gravity'], ['physics-2d', 'Jumps and gravity scale'], ['physics-2d', 'Height and airtime']] },
        { name: 'Coyote time and jump buffering', when: 'Every platformer that should feel fair.',
          how: 'Accept a jump for a short moment after the player walks off an edge, and remember a press made just before landing.',
          see: [['character-controller', 'Forgiveness: coyote time and jump buffering'], ['character-controller', 'Which presses jump?']] },
        { name: 'A double jump', how: 'Count the jumps since the player last stood on the ground, and allow a jump while the count is below 2.',
          see: [['problem', 'double-jump']] },
        { name: 'A higher jump while the button is held', how: 'When the button is released while the character still rises, cut the upward speed, for example in half. Short taps then give short hops.',
          see: [['character-controller', 'Jumping and gravity']] },
        { name: 'Heavier falls, a hang at the top, a capped fall', how: 'Stronger gravity on the way down, half gravity for a moment at the top while jump is held, and a maximum fall speed: quick to rise, quicker to land, with time to aim.',
          see: [['character-controller', 'Four jumps of the same height'], ['character-controller', 'Unrealistic on purpose']] },
        { name: 'Jump up through platforms', dims: '2d', how: 'A Platform Effector 2D makes a platform solid from above only, so the player can jump through it from below.', api: ['PlatformEffector2D'],
          see: [['physics-2d', 'Unrealistic on purpose']] }
      ], related: ['ground-check', 'move-character', 'game-feel'] },

    { id: 'ground-check', group: 'Moving and controls', title: 'Check that the player is on the ground', dims: 'both',
      keywords: ['grounded', 'ground check', 'on ground', 'isgrounded', 'floor', 'standing', 'landing', 'feet'],
      intro: 'Jumps, footsteps and landing animations all need to know whether the character stands on something.',
      ways: [
        { name: 'A short ray or sphere cast down, with a layer mask', when: 'Rigidbody characters, in 2D and in 3D.',
          how: 'Cast a short way down from the feet against a Ground layer only, so that the player\'s own collider and triggers are ignored. A sphere cast is more forgiving on edges than a thin ray.', api: ['Physics.Raycast', 'Physics.SphereCast', 'Physics2D.Raycast'],
          see: [['layers-masks', 'A ground check with a mask'], ['raycasts', 'Thicker rays and every hit'], ['physics-2d', 'A 2D platformer controller']] },
        { name: 'CharacterController.isGrounded', dims: '3d',
          how: 'True when the last Move touched ground below. Keep a small downward speed while grounded, so that it stays true on slopes.', api: ['CharacterController.isGrounded'],
          see: [['character-controller', 'Two ways to move a character']] },
        { name: 'An overlap test at the feet', how: 'A small circle or sphere at the feet that looks for Ground colliders. Simple and steady on uneven tiles.', api: ['Physics2D.OverlapCircle', 'Physics.CheckSphere'],
          see: [['layers-masks', 'Masks in casts and fields']] }
      ], related: ['jump'] },

    { id: 'moving-platforms', group: 'Moving and controls', title: 'Moving platforms and lifts', dims: 'both',
      keywords: ['moving platform', 'elevator', 'lift', 'platform', 'kinematic', 'ping pong', 'path', 'carry player'],
      intro: 'Something that moves on its own and carries or blocks the player.',
      ways: [
        { name: 'A kinematic Rigidbody moved in FixedUpdate', how: 'Tick Is Kinematic and move it with `Rigidbody.MovePosition` in FixedUpdate. The physics engine then pushes other bodies out of its way.', api: ['Rigidbody.MovePosition', 'Rigidbody2D.MovePosition'],
          see: [['colliders-triggers', 'Static, dynamic and kinematic colliders']] },
        { name: 'Back and forth with Lerp and easing', how: 'Interpolate between two points with a fraction that goes up and down over time, eased so that the platform slows at each end.', api: ['Vector3.Lerp', 'Mathf.PingPong'],
          see: [['interpolation-easing', 'Lerp: a fraction of the way'], ['interpolation-easing', 'Easing: changing how t moves']] },
        { name: 'Carry the player by parenting', how: 'While the player stands on the platform, make it a child of the platform, and undo that when it leaves.',
          see: [['transforms-hierarchy', 'Re-parenting and worldPositionStays']] }
      ] },

    // ---------------------------------------------------------------- Camera
    { id: 'camera-follow', group: 'Camera', title: 'Make the camera follow the player', dims: 'both',
      keywords: ['camera', 'follow', 'camera follow', 'smooth camera', 'cinemachine', 'dead zone', 'side scroller camera', 'follow cam'],
      intro: 'A follow camera moves after the player has moved, so it runs in LateUpdate, or Cinemachine does it for you.',
      ways: [
        { name: 'A smoothed follow in LateUpdate', how: 'Move the camera a fraction of the way to its target position each frame, with a smoothing that does not depend on the frame rate, or with `Vector3.SmoothDamp`.', api: ['Vector3.SmoothDamp'],
          see: [['cameras-cinemachine', 'Following in LateUpdate'], ['interpolation-easing', 'Following a moving target'], ['cameras-cinemachine', 'How far a smoothed camera trails']] },
        { name: 'A dead zone', when: 'Side-scrollers and top-down games, where small steps should not jiggle the camera.',
          how: 'The camera moves only when the player leaves a box around the middle of the screen.',
          see: [['cameras-cinemachine', 'Dead zones'], ['cameras-cinemachine', 'A platformer camera']] },
        { name: 'Cinemachine 3', when: 'Most real projects: following, framing, dead zones, shot changes and shakes without code.',
          how: 'Add a CinemachineCamera, set its Tracking Target, and pick its position and rotation behaviours in the Inspector. It needs the Cinemachine package.',
          see: [['cameras-cinemachine', 'Cinemachine 3'], ['cameras-cinemachine', 'Switching shots by room']] },
        { name: 'Make the camera a child of the player', when: 'Only the quickest prototypes.',
          how: 'The camera follows exactly, but every turn and bump of the player moves it too.',
          see: [['transforms-hierarchy', 'Every Transform is relative to its parent']] },
        { name: 'Fit the view to the level or to pixel art', how: 'Set the size of an orthographic camera from the screen height and the sprites\' pixels per unit, so that pixel art stays crisp.',
          see: [['cameras-cinemachine', 'Fitting an arena and a pixel-art screen']] },
        { name: 'Look-ahead, steady jumps, shake and a wider view at speed', how: 'Show more room ahead, keep the horizon still through ordinary jumps, shake on impacts, and widen the view a little while sprinting.', api: ['Camera.fieldOfView'],
          see: [['cameras-cinemachine', 'Unrealistic on purpose'], ['cameras-cinemachine', 'Dead zones']] }
      ], related: ['look-around', 'hit-effects', 'game-feel'] },

    { id: 'look-around', group: 'Camera', title: 'A third-person or first-person camera', dims: '3d',
      keywords: ['mouse look', 'first person', 'fps camera', 'look around', 'third person', 'orbit camera', 'yaw', 'pitch', 'camera relative'],
      intro: 'A 3D game usually turns the camera with the mouse or the right stick, and moves the player relative to where the camera looks.',
      ways: [
        { name: 'An orbiting third-person camera', how: 'A CinemachineCamera with Orbital Follow and Rotation Composer circles the player as the mouse moves.',
          see: [['capstone-arena', 'Step 1: move and look'], ['cameras-cinemachine', 'Cinemachine 3']] },
        { name: 'Move relative to the camera', how: 'Take the camera\'s forward and right directions, flatten them onto the ground, normalise them, and combine them with the stick, so that up always means away from the camera.',
          see: [['capstone-arena', 'Step 1: move and look'], ['vectors', 'Points, arrows and lengths']] },
        { name: 'A first-person camera', how: 'Turn the body left and right (yaw) with the mouse\'s x movement, and only the camera up and down (pitch) with its y movement, clamping the pitch to about 80 degrees each way so that the view cannot flip over.', api: ['Mathf.Clamp', 'Quaternion.Euler'],
          see: [['rotations-quaternions', 'Yaw, pitch, roll and gimbal lock'], ['rotations-quaternions', 'Euler angles: three turns']] },
        { name: 'Turn the character towards where it moves', how: 'Rotate a limited angle per frame towards the movement direction.', api: ['Quaternion.LookRotation', 'Quaternion.RotateTowards'],
          see: [['rotations-quaternions', 'Turning towards a target'], ['rotations-quaternions', 'Turning smoothly']] }
      ], related: ['camera-follow', 'move-character'] },

    // ---------------------------------------------------------------- Combat
    { id: 'sword-swing', group: 'Combat', title: 'Swing a sword, or any melee attack', dims: 'both',
      keywords: ['sword', 'melee', 'attack', 'swing', 'slash', 'punch', 'hit', 'weapon', 'combo', 'combos', 'attack chain', 'chain attacks', 'axe', 'close combat', 'strike', 'StateMachineBehaviour'],
      intro: 'A melee attack has three parts: the animation, the moment the hit counts, and the test for what it hits. The ways below combine freely, and the melee lesson builds one swing from start to finish.',
      ways: [
        { name: 'Play an attack animation and mark the hit frames', how: 'Fire an Attack trigger in the Animator, and put Animation Events on the swing clip around the frames where the blade connects: one that switches the hitbox on and one that switches it off. The damage then lines up with the picture.', api: ['Animator.SetTrigger', 'AnimationEvent'],
          see: [['animation-animator', 'Driving the Animator from code'], ['melee-combat', 'When the hit counts: an Animation Event or a timer'], ['animation-animator', 'A hero\'s animation script']] },
        { name: 'Time the hit with a timer', when: 'Prototypes, and attacks without an animation yet.',
          how: 'Store the time of the press; the hitbox is on while the time since then is between the wind-up and the wind-up plus the active time.', api: ['Time.time'],
          see: [['melee-combat', 'Wind-up, active frames and recovery'], ['melee-combat', 'A sword swing in Unity']] },
        { name: 'Time the hit from the Animator state', when: 'Many attacks that share one way of hitting.',
          how: 'A StateMachineBehaviour on each attack state switches the hitbox on while the state\'s normalizedTime is inside a window set in the Inspector, and off in OnStateExit, so that an interrupted swing switches it off too.', api: ['StateMachineBehaviour', 'AnimatorStateInfo.normalizedTime'],
          see: [['melee-combat', 'When the hit counts: an Animation Event or a timer']] },
        { name: 'An overlap test in the active frames', when: 'The most common way: simple, and exact about timing.',
          how: 'Ask the physics engine for every collider inside a sphere or a box in front of the attacker, on the enemies\' layer only, and damage each one once.', api: ['Physics.OverlapSphere', 'Physics.OverlapBox', 'Physics2D.OverlapCircleAll'],
          see: [['melee-combat', 'An overlap test or a trigger on the weapon'], ['melee-combat', 'A sword swing in Unity'], ['layers-masks', 'Masks in casts and fields']] },
        { name: 'A trigger collider on the weapon', when: 'Long, sweeping weapons, where what the blade passes through matters.',
          how: 'Give the blade a collider marked Is Trigger, enable it only during the active frames, and deal damage in OnTriggerEnter. Remember what this swing already hit, so that it hits each enemy once.', api: ['OnTriggerEnter', 'Collider.enabled'],
          see: [['melee-combat', 'An overlap test or a trigger on the weapon'], ['colliders-triggers', 'Responding in a script']] },
        { name: 'A cast along the path of a very fast swing', how: 'Between two tests a fast blade can jump past a thin enemy. Cast its shape from its last position to its new one in every frame, as continuous collision detection does.', api: ['Physics.SphereCast', 'Physics.BoxCast'],
          see: [['melee-combat', 'Fast blades and thin targets'], ['collisions', 'Tunneling: when fast objects skip a wall'], ['raycasts', 'Thicker rays and every hit']] },
        { name: 'Hit each enemy once per swing', how: 'Keep a HashSet of the damageable components this swing has hit, found with GetComponentInParent, and clear it when a swing starts.', api: ['Component.GetComponentInParent'],
          see: [['melee-combat', 'Each target once per swing'], ['problem', 'swing-damage']] },
        { name: 'Keep the attacker from hitting itself', how: 'Give the attack a layer mask that holds only the layers it may hit, never the attacker\'s own.', api: ['LayerMask'],
          see: [['melee-combat', 'Layers keep the attacker out of its own swing']] },
        { name: 'In 2D', dims: '2d', how: 'The same with a circle: Physics2D.OverlapCircleAll at the hitbox, or OnTriggerEnter2D on a weapon trigger.', api: ['Physics2D.OverlapCircleAll', 'OnTriggerEnter2D'],
          see: [['melee-combat', 'The same swing in 2D']] },
        { name: 'A swing without an animation', when: 'Prototypes and simple 2D games.',
          how: 'Put the sword under an empty pivot object and turn the pivot through an arc over a fraction of a second in a coroutine, with easing, testing for hits as above.', api: ['StartCoroutine'],
          see: [['coroutines', 'A method that can pause'], ['transforms-hierarchy', 'Every Transform is relative to its parent'], ['interpolation-easing', 'Easing: changing how t moves']] },
        { name: 'A cooldown between swings', how: 'Store the time of the next allowed attack, and ignore presses until then.',
          see: [['melee-combat', 'A sword swing in Unity'], ['coroutines', 'Timers that do not drift'], ['first-scene', 'Two kinds of time']] },
        { name: 'Combos: two or three swings in a row', when: 'Action games, where pressing again during a swing continues the attack.',
          how: 'Chain attack states in the Animator on the Attack trigger, or keep a combo step and a time window in code. Buffer a press that comes a little early, and reset the trigger when the chain ends.', api: ['Animator.SetTrigger', 'Animator.ResetTrigger'],
          see: [['melee-combat', 'Combos: swings in a chain'], ['character-controller', 'Forgiveness: coyote time and jump buffering']] }
      ], related: ['hitboxes', 'iframes-knockback', 'health-damage', 'hit-effects'] },

    { id: 'hitboxes', group: 'Combat', title: 'Hitboxes and hurtboxes', dims: 'both',
      keywords: ['hitbox', 'hurtbox', 'hit box', 'hurt box', 'damage zone', 'hit detection', 'collider', 'trigger', 'headshot', 'weak spot'],
      intro: 'A hitbox is the shape an attack uses; a hurtbox is the shape in which a character can be hit. Both are usually trigger colliders or overlap shapes, kept apart from the colliders that block movement.',
      ways: [
        { name: 'Trigger colliders on their own layers', how: 'Put hitboxes on a Hitbox layer and hurtboxes on a Hurtbox layer, and untick the other pairs in the Layer Collision Matrix, so that they only report each other and never push anything.',
          see: [['colliders-triggers', 'The Layer Collision Matrix'], ['colliders-triggers', 'Which layers meet'], ['layers-masks', 'Thirty-two layers']] },
        { name: 'Overlap queries instead of hitbox objects', how: 'At the moment of the hit, run an overlap test with a mask of the hurtbox layers. It is easy to time exactly, and there is nothing to switch on and off.', api: ['Physics.OverlapBox', 'Physics2D.OverlapBox'],
          see: [['melee-combat', 'An overlap test or a trigger on the weapon'], ['cs-inheritance-interfaces', 'Damage with a base class and an interface']] },
        { name: 'A hitbox only in the active frames', how: 'Switch the hitbox on after the wind-up and off before the recovery, with Animation Events or a timer, so that it never hurts while the weapon is raised.',
          see: [['melee-combat', 'Wind-up, active frames and recovery'], ['melee-combat', 'When the hit counts: an Animation Event or a timer']] },
        { name: 'Several hurtboxes on one character', when: 'Weak spots, headshots and armour.',
          how: 'Child objects with their own colliders, each with a small component that holds a damage multiplier and passes the hit on to the Health component of the whole character with `GetComponentInParent`. Remember the character, not the collider, so that one swing hits it once.', api: ['Component.GetComponentInParent'],
          see: [['gameobjects-components', 'Reaching other components'], ['melee-combat', 'Each target once per swing'], ['transforms-hierarchy', 'A tank as a hierarchy']] },
        { name: 'A ray as the hitbox', when: 'Guns and lasers, where the shot arrives at once.',
          how: 'The ray is the hitbox, and the collider it hits first is the hurtbox.',
          see: [['raycasts', 'A hitscan gun and a guard']] },
        { name: 'In 2D', dims: '2d', how: 'The same with Collider2D triggers, `OnTriggerEnter2D` and the overlap tests of `Physics2D`.', api: ['OnTriggerEnter2D'],
          see: [['physics-2d', 'Two physics engines'], ['melee-combat', 'The same swing in 2D']] },
        { name: 'Sizes that favour the player', how: 'Make the player\'s hurtbox a little smaller than its sprite, and pickups and the player\'s own attacks a little larger than they look.',
          see: [['colliders-triggers', 'Unrealistic on purpose']] }
      ], related: ['sword-swing', 'health-damage', 'game-feel'] },

    { id: 'health-damage', group: 'Combat', title: 'Health, damage and death', dims: 'both',
      keywords: ['health', 'hp', 'damage', 'die', 'death', 'lives', 'armour', 'armor', 'take damage', 'kill', 'respawn'],
      intro: 'A health component, a way for attacks to reach it, and a way for everything else to react.',
      ways: [
        { name: 'A Health component behind an interface', how: 'Everything that can be hurt implements one interface, such as `IDamageable` with a `TakeDamage` method, so that weapons need not know what they hit.',
          see: [['cs-inheritance-interfaces', 'Interfaces: a promise of an ability'], ['cs-inheritance-interfaces', 'Damage with a base class and an interface'], ['knockback-iframes', 'Hits, knockback and invincibility in Unity']] },
        { name: 'Events for everything that reacts', how: 'Health raises events such as Damaged and Died; the health bar, sounds, effects and score listen to them, so Health never needs to know about the UI.',
          see: [['cs-events', 'One event, many listeners'], ['cs-events', 'An event in Unity scripts']] },
        { name: 'Damage formulas', how: 'Armour, critical hits and time to kill, computed and checked with numbers before playtesting.',
          see: [['balance-curves', 'Damage, armour and time to kill']] },
        { name: 'Destroy, disable or reuse on death', how: 'Destroy the object, or disable it and reuse it later. After Destroy, Unity reports the object as equal to null.',
          see: [['gameobjects-components', 'Destroyed objects and null'], ['profiling-performance', 'An object pool for bullets']] },
        { name: 'Checkpoints and respawning', see: [['capstone-platformer', 'Checkpoints and respawning']] },
        { name: 'A health bar', see: [['ui-basics', 'A HUD with a pause menu'], ['problem', 'health-bar-pixels']] }
      ], related: ['iframes-knockback', 'hitboxes'] },

    { id: 'iframes-knockback', group: 'Combat', title: 'Invincibility after a hit, and knockback', dims: 'both',
      keywords: ['invincibility', 'i-frames', 'iframes', 'invulnerable', 'knockback', 'knock back', 'stagger', 'hit stun', 'blink', 'flash on hit', 'pass through enemies', 'walk through enemies', 'excludeLayers'],
      intro: 'Two common reactions to a hit: a short time in which the character cannot be hurt again, and a push away from the attacker. The knockback lesson builds both, with the short stun that keeps the push from being cancelled.',
      ways: [
        { name: 'Invincibility with a timer', how: 'On a hit, store `Time.time + duration` and ignore damage while `Time.time` is smaller. Blink the sprite or flash the material in the meantime, so that the player can see it.', api: ['Time.time', 'Mathf.Repeat', 'Renderer.enabled'],
          see: [['knockback-iframes', 'Invincibility on a timer'], ['knockback-iframes', 'Standing on a spike'], ['first-scene', 'Two kinds of time'], ['materials-shaders', 'A hit flash from a script']] },
        { name: 'Pass through enemies while invincible', when: 'Platformers and brawlers, where a hit hero should not be trapped between enemies.',
          how: 'Set the hero collider\'s excludeLayers to the enemy layers while it lasts, or move the hero to a layer that the Layer Collision Matrix keeps apart from enemies. It stops contacts, not queries, so keep the timer check as well.', api: ['Collider.excludeLayers', 'Collider2D.excludeLayers', 'GameObject.layer'],
          see: [['knockback-iframes', 'Invincibility on a timer'], ['colliders-triggers', 'The Layer Collision Matrix']] },
        { name: 'Knockback with an impulse', when: 'Characters with a Rigidbody or a Rigidbody2D.',
          how: 'Push along the direction from the attacker to the target, flattened onto the ground: `AddForce(direction * strength, ForceMode.Impulse)`, or `ForceMode2D.Impulse` in 2D. ForceMode.VelocityChange gives every mass the same push.', api: ['Rigidbody.AddForce', 'ForceMode.Impulse', 'ForceMode.VelocityChange', 'ForceMode2D.Impulse'],
          see: [['knockback-iframes', 'Knockback: a push away from the attacker'], ['knockback-iframes', 'Hits, knockback and invincibility in Unity'], ['rigidbody', 'Forces and their four modes']] },
        { name: 'A short hit stun', when: 'Whenever a movement script sets the velocity in every step, which would cancel the push at once.',
          how: 'For a fraction of a second after a hit, the movement script leaves the velocity alone, so that the push and the damping play out.',
          see: [['knockback-iframes', 'A short stun, so the push is not cancelled'], ['knockback-iframes', 'How far a hit pushes'], ['knockback-iframes', 'Pushed back over one second']] },
        { name: 'Knockback that fades', when: 'A CharacterController, or movement through the Transform, which have no forces.',
          how: 'Keep a knockback velocity, add it to the movement in every frame, and shrink it by a factor that does not depend on the frame rate until it is gone.', api: ['Mathf.Exp'],
          see: [['knockback-iframes', 'Knockback without a Rigidbody'], ['interpolation-easing', 'Smoothing that depends on the frame rate']] },
        { name: 'A fixed-distance slide', when: 'Tile-based games, where a hit should push exactly one tile.',
          how: 'Move the target to the next tile over a fraction of a second, with easing.',
          see: [['knockback-iframes', 'Knockback: a push away from the attacker'], ['interpolation-easing', 'Easing: changing how t moves']] },
        { name: 'Everything at once', how: 'One TakeDamage method that ignores hits while invincible, lowers health, starts the stun and the invincibility, pushes, and raises events for the HUD and effects.',
          see: [['knockback-iframes', 'Hits, knockback and invincibility in Unity'], ['problem', 'take-hit']] }
      ], related: ['health-damage', 'sword-swing', 'game-feel'] },

    { id: 'shoot', group: 'Combat', title: 'Shoot bullets, arrows or spells', dims: 'both',
      keywords: ['shoot', 'gun', 'bullet', 'projectile', 'arrow', 'fireball', 'spell', 'fire', 'hitscan', 'laser', 'ranged'],
      intro: 'A shot either travels, as a projectile with a body, or arrives at once, as a ray.',
      ways: [
        { name: 'A projectile with a velocity', how: 'Instantiate a prefab with a Rigidbody at the muzzle and set its velocity along the aim direction.', api: ['Object.Instantiate', 'Rigidbody.linearVelocity'],
          see: [['prefabs', 'Spawning prefabs from a script'], ['rigidbody', 'Forces from a script']] },
        { name: 'Hitscan: a ray instead of a bullet', when: 'Fast guns and lasers.',
          how: 'Cast a ray from the muzzle, or from the camera through the crosshair, and apply the hit at once.', api: ['Physics.Raycast', 'Camera.ScreenPointToRay'],
          see: [['raycasts', 'A hitscan gun and a guard']] },
        { name: 'Fast projectiles and thin walls', how: 'Turn on continuous collision detection on the projectile\'s Rigidbody, so that it cannot jump through a wall between two steps.',
          see: [['collisions', 'Continuous collision detection on a bullet'], ['collisions', 'Tunneling: when fast objects skip a wall']] },
        { name: 'Reuse projectiles with a pool', when: 'Many shots per second.', how: '`ObjectPool<T>` hands out disabled bullets instead of creating and destroying them.', api: ['ObjectPool<T>'],
          see: [['profiling-performance', 'An object pool for bullets']] },
        { name: 'A fire rate', how: 'A cooldown between shots.', see: [['coroutines', 'Timers that do not drift']] }
      ], related: ['aim', 'hitboxes'] },

    { id: 'aim', group: 'Combat', title: 'Aim at a target or at the mouse', dims: 'both',
      keywords: ['aim', 'turret', 'look at', 'face target', 'mouse aim', 'rotate towards', 'atan2', 'crosshair', 'point at'],
      intro: 'Turn something to face a target: at once, or at a limited speed.',
      ways: [
        { name: 'An angle from Atan2', when: '2D turrets and top-down characters.',
          how: 'The angle of the direction d to the target is `Mathf.Atan2(d.y, d.x)`, in radians; use it as a rotation around z.', api: ['Mathf.Atan2'],
          see: [['trig-aiming', 'Aim at a target'], ['trig-aiming', 'Turning the shortest way round']] },
        { name: 'LookRotation and RotateTowards', when: '3D.',
          how: '`Quaternion.LookRotation(direction)` faces a direction, and `Quaternion.RotateTowards` gets there at a limited speed.', api: ['Quaternion.LookRotation', 'Quaternion.RotateTowards'],
          see: [['rotations-quaternions', 'Turning towards a target'], ['trig-aiming', 'Angles in a 3D world']] },
        { name: 'Where the mouse points', how: 'Cast a ray from the camera through the mouse position, and aim at the point it hits.', api: ['Camera.ScreenPointToRay'],
          see: [['raycasts', 'A hitscan gun and a guard']] },
        { name: 'Turn at a limited speed', how: 'Turn by at most speed × frame time towards the target angle, the shortest way round.',
          see: [['trig-aiming', 'Turning at a limited speed'], ['trig-aiming', 'A turret that turns at a limited speed']] },
        { name: 'Aim assist for gamepads', when: 'Aiming with a thumbstick.', how: 'Slow the aim over a target, turn it slightly towards a target within a few degrees, or bend a shot that nearly hits.', api: ['Mathf.MoveTowardsAngle', 'Physics.SphereCast'],
          see: [['trig-aiming', 'Unrealistic on purpose'], ['raycasts', 'Thicker rays and every hit']] }
      ], related: ['shoot', 'game-feel'] },

    // ---------------------------------------------------------------- Enemies
    { id: 'chase', group: 'Enemies', title: 'Make an enemy chase the player', dims: 'both',
      keywords: ['enemy', 'chase', 'follow player', 'ai', 'hunt', 'pursue', 'seek', 'pathfinding', 'navmesh', 'line of sight', 'vision', 'detect player'],
      intro: 'From a straight line to a path around walls, and only once the enemy has seen the player.',
      ways: [
        { name: 'Step straight towards the player', when: 'Open spaces with nothing in the way.', how: '`Vector3.MoveTowards` in every frame, at the enemy\'s speed.', api: ['Vector3.MoveTowards'],
          see: [['vectors', 'The same in Unity']] },
        { name: 'Steering: seek and arrive', when: 'Enemies that should speed up, slow down and turn naturally.',
          how: 'Steer the velocity towards the one you want, and slow down inside an arrival radius.',
          see: [['enemy-state-machines', 'Steering: seek and arrive'], ['enemy-state-machines', 'Steer towards a target']] },
        { name: 'A NavMeshAgent', dims: '3d', when: '3D levels with walls and obstacles.',
          how: 'Bake a NavMesh, give the enemy a NavMeshAgent, and call `SetDestination` with the player\'s position a few times a second.', api: ['NavMeshAgent.SetDestination'],
          see: [['navmesh', 'Finding and following a path'], ['navmesh', 'A patrol that gives chase']] },
        { name: 'A* on a grid', when: 'Tile-based and 2D games, or when you want full control.',
          see: [['pathfinding-astar', 'Searching a grid'], ['pathfinding-astar', 'A* in C#']] },
        { name: 'Chase only after seeing the player', how: 'A dot product for the field of view, then a ray for the line of sight, then a switch from patrolling to chasing.',
          see: [['vectors', 'In front or behind: the dot product'], ['raycasts', 'Line of sight'], ['enemy-state-machines', 'States and transitions']] }
      ], related: ['patrol', 'spawn-waves'] },

    { id: 'patrol', group: 'Enemies', title: 'Patrol between points', dims: 'both',
      keywords: ['patrol', 'waypoints', 'guard', 'route', 'walk around', 'wander', 'path'],
      intro: 'A guard that walks a route until something catches its attention.',
      ways: [
        { name: 'Waypoints in a state machine', how: 'Keep a list of points; walk to the current one, and when close enough, go on to the next, starting again after the last.',
          see: [['enemy-state-machines', 'A guard in Unity'], ['enemy-state-machines', 'States and transitions']] },
        { name: 'NavMeshAgent destinations', dims: '3d', how: 'Give the agent the next waypoint as its destination whenever its remaining distance is small.', api: ['NavMeshAgent.SetDestination'],
          see: [['navmesh', 'A patrol that gives chase']] },
        { name: 'An enum and a switch', how: 'The smallest state machine: one variable holds the state, and a switch runs its code.',
          see: [['cs-control-flow', 'An enemy that switches on its state']] }
      ], related: ['chase'] },

    { id: 'spawn-waves', group: 'Enemies', title: 'Spawn enemies and waves', dims: 'both',
      keywords: ['spawn', 'spawner', 'wave', 'waves', 'instantiate', 'enemy spawner', 'horde', 'respawn enemies'],
      intro: 'Create enemies from a prefab, at the right places and times, in growing numbers.',
      ways: [
        { name: 'Instantiate a prefab at a spawn point', see: [['prefabs', 'Spawning prefabs from a script'], ['prefabs', 'A spawner']] },
        { name: 'Waves that grow', how: 'More, or tougher, enemies in each wave, from a formula you can check on paper.',
          see: [['capstone-arena', 'How the waves grow'], ['capstone-arena', 'Step 3: waves that grow'], ['balance-curves', 'A difficulty curve']] },
        { name: 'Spawn over time with a coroutine', how: 'A loop that spawns, then waits a few seconds.',
          see: [['coroutines', 'A countdown as a coroutine']] },
        { name: 'Pick each enemy from a weighted table', see: [['randomness', 'Picking from a weighted table']] },
        { name: 'Skip blocked spawn points', see: [['cs-control-flow', 'Step through a loop with continue and break'], ['problem', 'spawn-wave']] },
        { name: 'Reuse enemies with a pool', when: 'Many short-lived enemies.', see: [['profiling-performance', 'An object pool for bullets']] }
      ], related: ['chase'] },

    // ---------------------------------------------------------------- Items and the world
    { id: 'pickups', group: 'Items and the world', title: 'Pick up coins, items and power-ups', dims: 'both',
      keywords: ['pickup', 'pick up', 'collect', 'coin', 'item', 'power-up', 'powerup', 'collectible', 'inventory'],
      intro: 'Notice that the player touched the item, then count it, store it or apply it.',
      ways: [
        { name: 'A trigger collider', how: 'The item has a collider marked Is Trigger; `OnTriggerEnter` checks the tag of what entered and collects the item.', api: ['OnTriggerEnter', 'CompareTag'],
          see: [['collisions', 'Collisions in Unity'], ['colliders-triggers', 'Responding in a script'], ['gameobjects-components', 'Tags and finding objects']] },
        { name: 'A distance check', when: 'Hundreds of small items, or a magnet that pulls them in.',
          how: 'Compare the squared distance to the player with the squared radius; no physics needed.',
          see: [['vectors', 'Points, arrows and lengths']] },
        { name: 'Into an inventory', how: 'The pickup calls the inventory\'s Add with its item and count, destroys itself if everything fit, and keeps the rest if not.',
          see: [['items-inventory', 'Pickups, events and the UI'], ['items-inventory', 'ItemData, an inventory and a pickup']] },
        { name: 'Item data in ScriptableObjects', how: 'Name, icon, value and effect in one asset per kind of item, shared by every copy.',
          see: [['items-inventory', 'What an item is, and how many you hold'], ['scriptable-objects', 'Data that lives in an asset']] },
        { name: 'A sound and an effect', see: [['audio', 'Pickups, impacts and a volume setting'], ['particles', 'A hit effect']] }
      ], related: ['inventory', 'loot'] },

    { id: 'loot', group: 'Items and the world', title: 'Random drops and loot tables', dims: 'both',
      keywords: ['loot', 'drop', 'random', 'drop rate', 'chance', 'rarity', 'weighted random', 'shuffle bag', 'random item'],
      intro: 'Decide what drops with chances you set, and keep bad luck from lasting too long.',
      ways: [
        { name: 'A weighted table', how: 'Each item gets a weight; roll a number up to the total and walk the table.', api: ['Random.Range'],
          see: [['randomness', 'Weighted tables'], ['randomness', 'Picking from a weighted table']] },
        { name: 'A shuffle bag', when: 'When a long run without the rare item would feel unfair.',
          how: 'Draw from a bag that holds each item a set number of times, and refill it when it is empty.',
          see: [['randomness', 'Streaks and shuffle bags'], ['randomness', 'A loot table and a shuffle bag']] },
        { name: 'Repeatable randomness with a seed', how: 'The same seed gives the same rolls: useful for testing and for daily challenges.',
          see: [['randomness', 'Seeds make randomness repeatable']] },
        { name: 'Check the rates against data', see: [['randomness', 'Checking a table against 3000 kills']] }
      ], related: ['pickups', 'inventory'] },

    { id: 'inventory', group: 'Items and the world', title: 'Make an inventory: items, stacks, slots and equipment', dims: 'both',
      keywords: ['inventory', 'items', 'item', 'stack', 'stacking', 'slots', 'bag', 'backpack', 'hotbar', 'equipment', 'equip', 'gear', 'weight limit', 'item data', 'stats', 'buff', 'crafting', 'shop'],
      intro: 'Keep what an item is apart from how many the player holds, then pick the kind of inventory that fits the game.',
      ways: [
        { name: 'Item definitions in ScriptableObjects', when: 'Tens to a few hundred items edited by hand.',
          how: 'One `ItemData` asset per kind of item, with an id, a name, an icon and a max stack; the inventory holds references and counts.', api: ['ScriptableObject', 'CreateAssetMenuAttribute'],
          see: [['items-inventory', 'What an item is, and how many you hold'], ['items-inventory', 'Definitions and stacks']] },
        { name: 'Items from a table', when: 'Hundreds of items, balanced side by side in a spreadsheet.',
          how: 'Export the sheet as CSV or JSON and read it when the game starts, or turn its rows into assets with an editor script.',
          see: [['items-inventory', 'Three ways to define items']] },
        { name: 'A list of stacks', when: 'Keys, quest items and anything without a limit.', how: 'A List of stacks, each an item and a count.',
          see: [['items-inventory', 'Kinds of inventory'], ['cs-collections', 'A List keeps things in order']] },
        { name: 'Fixed slots with stacking', when: 'When space is a choice the player makes, as in survival games and RPGs.',
          how: 'Top up the stacks of the same item first, then fill empty slots, and return what did not fit.',
          see: [['items-inventory', 'Filling six slots'], ['items-inventory', 'ItemData, an inventory and a pickup'], ['problem', 'inventory-stacks']] },
        { name: 'A weight limit', when: 'Survival and simulation games.', how: 'Anything fits while the total weight, each item\'s weight times its count, stays under a capacity.',
          see: [['items-inventory', 'Kinds of inventory']] },
        { name: 'Equipment and stat modifiers', how: 'A Dictionary from body slot to item; add the flat bonuses to the base, then apply the sum of the percentages once.',
          see: [['items-inventory', 'Equipment and stat modifiers'], ['items-inventory', 'Adding percentages or multiplying them'], ['problem', 'stat-modifiers']] },
        { name: 'Show it and save it', how: 'Raise a Changed event for the UI to redraw, and save item ids and counts, never references.', api: ['JsonUtility'],
          see: [['items-inventory', 'Pickups, events and the UI'], ['items-inventory', 'Saving an inventory']] }
      ], related: ['pickups', 'loot', 'save-load'] },

    { id: 'doors', group: 'Items and the world', title: 'Doors, switches and levers', dims: 'both',
      keywords: ['door', 'switch', 'lever', 'button', 'open door', 'gate', 'pressure plate', 'trigger zone', 'locked door', 'key'],
      intro: 'Something the player triggers, and something that responds.',
      ways: [
        { name: 'A trigger zone', how: 'A trigger collider in front of the door opens it when the player enters.',
          see: [['colliders-triggers', 'Responding in a script']] },
        { name: 'An eased opening in code', how: 'Turn or slide the door with an eased fraction over a second.',
          see: [['interpolation-easing', 'A door that eases open and a camera that follows']] },
        { name: 'A physics door on a hinge', how: 'A Hinge Joint lets the door swing when pushed, and a spring closes it again.',
          see: [['joints', 'Hinges'], ['joints', 'A door that swings shut and can be kicked in']] },
        { name: 'Open and Closed states in the Animator', see: [['animation-animator', 'The Animator and its state machine']] },
        { name: 'Wire a switch to any door in the Inspector', how: 'A UnityEvent on the switch lists what happens when it is used, chosen in the Inspector instead of in code.',
          see: [['cs-events', 'UnityEvent: listeners chosen in the Inspector'], ['cs-events', 'A UnityEvent in the Inspector']] },
        { name: 'A locked door and a key', how: 'Check the inventory for the key before opening.',
          see: [['cs-collections', 'A Dictionary looks things up by key']] }
      ], related: ['interact'] },

    { id: 'interact', group: 'Items and the world', title: 'Interact with what is in front of the player', dims: 'both',
      keywords: ['interact', 'press e', 'talk', 'use', 'examine', 'nearby', 'prompt', 'interaction', 'npc'],
      intro: 'Find the one object the player means, show a prompt, and use it when the button is pressed.',
      ways: [
        { name: 'A ray from the camera or the player', how: 'A short ray forward; the first object it hits with an interactable component is the one.',
          see: [['raycasts', 'Rays and hits']] },
        { name: 'Facing and distance', how: 'Pick the closest object within reach whose direction has a positive dot product with the player\'s facing.',
          see: [['vectors', 'In front or behind: the dot product']] },
        { name: 'A trigger zone around the player', how: 'Keep a list of interactables inside a trigger, added in OnTriggerEnter and removed in OnTriggerExit.',
          see: [['colliders-triggers', 'Responding in a script'], ['cs-collections', 'A List keeps things in order']] },
        { name: 'One interface for everything usable', how: 'An `IInteractable` interface with an `Interact` method lets doors, levers and characters respond in their own way.',
          see: [['cs-inheritance-interfaces', 'Interfaces: a promise of an ability']] },
        { name: 'Read the Interact action as a tap', how: 'The default Interact action has a Hold interaction, so read a tap with `WasPressedThisFrame()`; `WasPerformedThisFrame()` waits until the key has been held.', api: ['InputAction.WasPressedThisFrame'],
          see: [['dialogue-system', 'One press, one action'], ['dialogue-system', 'A dialogue box in Unity']] }
      ], related: ['doors', 'dialogue'] },

    { id: 'dialogue', group: 'Items and the world', title: 'Make characters talk: a dialogue box with choices', dims: 'both',
      keywords: ['dialogue', 'dialog', 'conversation', 'talk', 'npc', 'speech', 'text box', 'typewriter', 'choices', 'branching', 'quest giver', 'shopkeeper', 'subtitles', 'speech bubble', 'cutscene text'],
      intro: 'Lines kept as data, a box that shows them, presses that move them on, and choices that branch. The dialogue lesson builds all of it.',
      ways: [
        { name: 'Lines in ScriptableObject assets', when: 'Most games: writers edit the lines and choices in the Inspector.',
          how: 'One Dialogue asset per conversation, with a speaker and the text for each line, and choices that name the next conversation.', api: ['ScriptableObject', 'CreateAssetMenuAttribute', 'TextAreaAttribute'],
          see: [['dialogue-system', 'A conversation is data'], ['dialogue-system', 'Lines in an asset']] },
        { name: 'A text file or a spreadsheet', when: 'Many lines, or translations.',
          how: 'Writers work outside Unity in JSON, or in a spreadsheet saved as CSV, and a script reads the file into the same classes.', api: ['JsonUtility'],
          see: [['dialogue-system', 'A conversation is data'], ['game-state-saving', 'Saving and loading JSON']] },
        { name: 'A dialogue tool', when: 'Large branching stories.',
          how: 'Ink and Yarn Spinner each have their own script format for conversations, and a Unity integration that plays them.',
          see: [['dialogue-system', 'A conversation is data']] },
        { name: 'A box at the bottom of the screen', how: 'A uGUI panel anchored to both bottom corners, with TextMeshPro texts for the name and the line, shown and hidden with SetActive. Speech bubbles on a world-space Canvas suit short remarks.', api: ['GameObject.SetActive'],
          see: [['dialogue-system', 'The dialogue box'], ['ui-basics', 'Anchors and the Rect Transform']] },
        { name: 'Type the line out', how: 'Raise the text\'s maxVisibleCharacters a little in every frame; the first press shows the whole line, and the next press moves on.', api: ['TMP_Text.maxVisibleCharacters'],
          see: [['dialogue-system', 'Typing a line out'], ['dialogue-system', 'A conversation, press by press']] },
        { name: 'Choices that branch', how: 'Buttons for the choices, the first one selected for gamepads, each leading to another conversation, or back to an earlier one.', api: ['Button.onClick', 'EventSystem.SetSelectedGameObject'],
          see: [['dialogue-system', 'Choices that branch'], ['problem', 'follow-dialogue']] },
        { name: 'Keep the hero still while people talk', how: 'Switch off the Player action map when the box opens and on again when it closes, so that the press that moves a line on does not also attack or jump. Pause time as well if enemies must freeze.', api: ['InputActionMap.Disable', 'InputActionMap.Enable'],
          see: [['dialogue-system', 'One press, one action']] },
        { name: 'Start a conversation', how: 'A trigger zone around the character, and the Interact action read with WasPressedThisFrame while the player is inside it.', api: ['OnTriggerEnter', 'InputAction.WasPressedThisFrame'],
          see: [['dialogue-system', 'A dialogue box in Unity'], ['colliders-triggers', 'Responding in a script']] }
      ], related: ['interact', 'ui-hud', 'game-feel'] },

    { id: 'timers', group: 'Items and the world', title: 'Timers, cooldowns and delays', dims: 'both',
      keywords: ['timer', 'cooldown', 'delay', 'wait', 'countdown', 'seconds', 'after a while', 'later', 'clock'],
      intro: 'Do something after a delay, every few seconds, or not again until a cooldown ends.',
      ways: [
        { name: 'Count down with Time.deltaTime', how: 'Subtract the frame time from a timer in Update, and act when it reaches zero.', api: ['Time.deltaTime'],
          see: [['game-loop', 'Why delta time matters']] },
        { name: 'Compare with Time.time', how: 'Store the time when the cooldown ends, and compare `Time.time` with it.', api: ['Time.time'],
          see: [['first-scene', 'Two kinds of time'], ['knockback-iframes', 'Invincibility on a timer']] },
        { name: 'A coroutine that waits', how: '`yield return new WaitForSeconds(2f)` pauses the method for two seconds of game time.',
          see: [['coroutines', 'How long WaitForSeconds(0.25f) really waits'], ['coroutines', 'A countdown as a coroutine']] },
        { name: 'async and Awaitable', see: [['coroutines', 'Awaitable: async and await']] },
        { name: 'Timers that keep running while paused', how: 'Use the unscaled time, which ignores `Time.timeScale`.', api: ['Time.unscaledDeltaTime'],
          see: [['game-state-saving', 'Pausing with Time.timeScale']] }
      ] },

    // ---------------------------------------------------------------- Look and sound
    { id: 'animations', group: 'Look and sound', title: 'Play animations: idle, run, jump and attack', dims: 'both',
      keywords: ['animation', 'animator', 'animate', 'run cycle', 'idle', 'walk animation', 'sprite animation', 'blend tree', 'attack animation'],
      intro: 'Animations are clips; the Animator picks which one plays, from parameters your script sets.',
      ways: [
        { name: 'Animator states and parameters', how: 'States for Idle, Run, Jump and Attack, with transitions on parameters such as a Speed float and an Attack trigger, set from your script.', api: ['Animator.SetFloat', 'Animator.SetTrigger'],
          see: [['animation-animator', 'A controller for a hero'], ['animation-animator', 'Driving the Animator from code']] },
        { name: 'A Blend Tree from walk to run', how: 'One state that mixes the walk and run clips by speed, so that the change is smooth.',
          see: [['animation-animator', 'The Animator and its state machine']] },
        { name: 'Sprite-sheet animation in 2D', dims: '2d', see: [['animation-animator', 'Sprite-sheet animation'], ['animation-animator', 'A run cycle in the Animation window']] },
        { name: 'Events on animation frames', how: 'Footstep sounds and the moment of a hit, called from the clip itself.',
          see: [['animation-animator', 'A hero\'s animation script'], ['melee-combat', 'When the hit counts: an Animation Event or a timer']] },
        { name: 'Simple motion in code', when: 'Doors, pickups and UI that only move or turn.',
          see: [['interpolation-easing', 'Easing: changing how t moves'], ['first-scene', 'The Spinner script']] }
      ] },

    { id: 'hit-effects', group: 'Look and sound', title: 'Hit effects: sparks, flashes and screen shake', dims: 'both',
      keywords: ['hit effect', 'juice', 'sparks', 'particles', 'flash', 'screen shake', 'camera shake', 'impact', 'explosion', 'feedback', 'game feel'],
      intro: 'Small effects that make a hit feel strong. Most games use several at once.',
      ways: [
        { name: 'A burst of particles at the hit point', see: [['particles', 'Sparks where something hits'], ['particles', 'A hit effect']] },
        { name: 'Flash the material', see: [['materials-shaders', 'A hit flash in Shader Graph'], ['materials-shaders', 'A hit flash from a script']] },
        { name: 'A full-screen flash', see: [['post-processing', 'A damage flash']] },
        { name: 'Screen shake', how: 'Offset the camera by a small random amount for a fraction of a second, fading out, after the camera has followed in LateUpdate. Cinemachine can do it with an impulse.',
          see: [['cameras-cinemachine', 'Cinemachine 3'], ['randomness', 'Random numbers in Unity'], ['cameras-cinemachine', 'Following in LateUpdate']] },
        { name: 'An impact sound', see: [['audio', 'Pickups, impacts and a volume setting']] },
        { name: 'Hit stop', how: 'Freeze the game, or only the two fighters, for a few hundredths of a second when a heavy blow lands.', api: ['Time.timeScale', 'WaitForSecondsRealtime', 'Animator.speed'],
          see: [['animation-animator', 'Hit stop'], ['animation-animator', 'Unrealistic on purpose']] },
        { name: 'Bigger than life', how: 'Sparks bigger and brighter than real ones, dust on every landing, and sparks that fly towards the camera.',
          see: [['particles', 'Unrealistic on purpose']] }
      ], related: ['game-feel'] },

    { id: 'sound', group: 'Look and sound', title: 'Sound effects and music', dims: 'both',
      keywords: ['sound', 'audio', 'music', 'sfx', 'volume', 'footsteps', '3d sound', 'mixer', 'background music'],
      intro: 'Effects from Audio Sources, music that survives scene changes, and volume settings the player controls.',
      ways: [
        { name: 'Play a sound effect', how: '`AudioSource.PlayOneShot` plays a clip without cutting off the one already playing.', api: ['AudioSource.PlayOneShot'],
          see: [['audio', 'Sources, clips and the listener'], ['audio', 'Pickups, impacts and a volume setting']] },
        { name: 'Sound that comes from a place', dims: '3d', how: 'A 3D Audio Source gets quieter with distance and pans by direction.',
          see: [['audio', 'Sound in space'], ['audio', 'Three rolloff settings']] },
        { name: 'Music across scenes', see: [['scenes', 'A loading screen and a music player']] },
        { name: 'Volume settings', how: 'Mixer groups for Music and Effects, with each group\'s volume set in decibels from a slider.',
          see: [['audio', 'A mixer with Music and Effects groups'], ['audio', 'A volume slider in decibels']] },
        { name: 'Louder and clearer than life', how: 'Make the sounds that matter loud, vary the pitch a little on repeats, and duck the music under dialogue with a mixer snapshot.', api: ['AudioSource.pitch', 'AudioMixerSnapshot.TransitionTo'],
          see: [['audio', 'Unrealistic on purpose']] }
      ], related: ['game-feel'] },

    { id: 'tile-levels', group: 'Look and sound', title: 'Build 2D levels from tiles', dims: '2d',
      keywords: ['tilemap', 'tiles', 'tile palette', '2d level', 'level design', 'pixel art', 'platformer level', 'grid'],
      intro: 'Paint levels from tiles, give them colliders, and read or change them from code.',
      ways: [
        { name: 'Paint with the Tile Palette', see: [['sprites-tilemaps', 'Tilemaps and the Tile Palette'], ['sprites-tilemaps', 'The Tile Palette']] },
        { name: 'Colliders for the whole tilemap', see: [['physics-2d', 'Colliders for a tilemap']] },
        { name: 'Tiles from a script', how: 'Turn a world position into a cell, then read or set the tile there.',
          see: [['sprites-tilemaps', 'From a world position to a cell'], ['sprites-tilemaps', 'Tiles from a script']] },
        { name: 'Crisp pixel art and draw order', see: [['sprites-tilemaps', 'A pixel-art sprite\'s import settings'], ['sprites-tilemaps', 'Sorting layers']] },
        { name: 'Generate the level from code', how: 'Build a grid from a seed, then set all of its tiles in one call.', api: ['Tilemap.SetTiles'],
          see: [['procedural-maps', 'A cave generator in Unity']] },
        { name: 'A whole level, step by step', see: [['capstone-platformer', 'Step 2: levels from tiles']] }
      ], related: ['random-maps'] },

    { id: 'light-3d', group: 'Look and sound', title: 'Light a 3D scene', dims: '3d',
      keywords: ['lighting', 'light', 'shadows', 'baked lighting', 'lightmap', 'reflection', 'dark', 'torch', 'sun', 'glow'],
      intro: 'Real-time lights for what moves, baked light for what does not, and post-processing to finish.',
      ways: [
        { name: 'Real-time lights', see: [['lights-shadows', 'Four kinds of light'], ['lights-shadows', 'Range and falloff']] },
        { name: 'Shadows', see: [['lights-shadows', 'Shadow maps'], ['lights-shadows', 'Shadow settings in the URP Asset']] },
        { name: 'Baked light', how: 'Bake the light that bounces around static objects into lightmaps, once, in the editor.',
          see: [['global-illumination', 'Realtime, Mixed and Baked'], ['global-illumination', 'Lightmaps for static objects']] },
        { name: 'Light on moving objects', see: [['global-illumination', 'Light probes for moving objects']] },
        { name: 'A glow with bloom', see: [['post-processing', 'Bloom']] }
      ] },

    // ---------------------------------------------------------------- Game feel
    { id: 'game-feel', group: 'Game feel', title: 'Make it feel better than real: tricks that are unrealistic on purpose', dims: 'both',
      keywords: ['game feel', 'juice', 'feel', 'feels better', 'unrealistic', 'realistic', 'responsive', 'snappy', 'tight controls', 'floaty', 'polish', 'forgiving', 'fair', 'cheat', 'generous', 'assist', 'coyote time', 'jump buffer', 'apex', 'fall gravity', 'air control', 'corner correction', 'hit stop', 'hitstop', 'freeze frame', 'screen shake', 'aim assist', 'magnetism', 'rubber banding', 'dynamic difficulty', 'telegraph', 'pity timer', 'checkpoint', 'slow motion'],
      intro: 'Real physics, real odds and real opponents often feel worse than invented ones. These are the common ways games bend reality so that controls feel tight, hits feel strong and failure feels fair. Each one is small; together they are much of what players call game feel.',
      ways: [
        { name: 'Jumps that forgive', how: 'Coyote time, a jump buffer, variable height, game gravity, heavier falls, a hang at the top, a capped fall speed, air control and corner correction.',
          see: [['character-controller', 'Unrealistic on purpose'], ['character-controller', 'Four jumps of the same height'], ['character-controller', 'Forgiveness: coyote time and jump buffering']] },
        { name: 'One-way platforms', dims: '2d', how: 'Jump up through a platform from below and land on top of it.', api: ['PlatformEffector2D'],
          see: [['physics-2d', 'Unrealistic on purpose']] },
        { name: 'Hitboxes that favour the player', how: 'A smaller hurtbox for the player, bigger triggers for pickups and for the player\'s attacks, and allies that never block the way.',
          see: [['colliders-triggers', 'Unrealistic on purpose']] },
        { name: 'Aim assist', when: 'Aiming with a thumbstick.', how: 'Aim slowdown, aim magnetism, bullet magnetism and lock-on, all kept subtle.',
          see: [['trig-aiming', 'Unrealistic on purpose']] },
        { name: 'Hits that feel strong', how: 'Hit stop, anticipation and squash, actions that start at once and recoveries that can be cancelled, and effects bigger than life.', api: ['Time.timeScale', 'WaitForSecondsRealtime'],
          see: [['animation-animator', 'Unrealistic on purpose'], ['animation-animator', 'Hit stop'], ['particles', 'Unrealistic on purpose']] },
        { name: 'Melee that connects', how: 'Quick wind-ups for the player and long telegraphs for enemies, attack boxes larger than the blade, a short step towards the target, and recoveries that a dodge can cut short.', api: ['Rigidbody.MovePosition'],
          see: [['melee-combat', 'Unrealistic on purpose']] },
        { name: 'Getting hit that stays fair', how: 'Invincibility after every hit, the same push for every hero, short stuns for the player and longer ones for enemies, and safe frames in a dodge roll.', api: ['ForceMode.VelocityChange'],
          see: [['knockback-iframes', 'Unrealistic on purpose']] },
        { name: 'Conversations that wait for you', how: 'The world holds still while people talk, lines type out but a press shows them at once, and short blips stand in for recorded voices.', api: ['Time.unscaledDeltaTime', 'AudioSource.PlayOneShot'],
          see: [['dialogue-system', 'Unrealistic on purpose']] },
        { name: 'Enemies that play fair', how: 'Telegraphs before every attack, attacks in turns, a moment to react, first shots that miss, and no attacks from off screen.',
          see: [['enemy-state-machines', 'Unrealistic on purpose']] },
        { name: 'Luck that feels fair', how: 'Shuffle bags and pity timers cap the bad streaks that true randomness allows.',
          see: [['randomness', 'Streaks and shuffle bags']] },
        { name: 'Difficulty that bends', how: 'A generous last sliver of health, dynamic difficulty after repeated deaths, rubber banding in races, and big round numbers.',
          see: [['balance-curves', 'Unrealistic on purpose']] },
        { name: 'A camera that helps', how: 'Look-ahead, a horizon that ignores ordinary jumps, screen shake, a camera that never hides behind walls, and a wider view at speed.',
          see: [['cameras-cinemachine', 'Unrealistic on purpose'], ['cameras-cinemachine', 'Dead zones']] },
        { name: 'Sound louder and clearer than life', how: 'Important sounds loud, pitch varied on repeats, music ducked under dialogue, impacts layered.',
          see: [['audio', 'Unrealistic on purpose']] },
        { name: 'Light that guides', how: 'A shadow straight down under a jumping character, lights that lead to the exit, and rim lights that pick out the hero.',
          see: [['lights-shadows', 'Unrealistic on purpose']] },
        { name: 'Mercy when things go wrong', how: 'Checkpoints before the hard part, autosaves, quick respawns, and slow motion for big moments.', api: ['Time.timeScale', 'Time.fixedDeltaTime'],
          see: [['game-state-saving', 'Unrealistic on purpose']] },
        { name: 'Conveniences', how: 'Magnet pickups, bottomless bags, ammunition that is never wasted, and items that rarely break.',
          see: [['items-inventory', 'Unrealistic on purpose']] },
        { name: 'Generated levels that are fair', how: 'A generator that rules out starts that cannot be won and puts help before the hardest room.',
          see: [['procedural-maps', 'Checking the map']] },
        { name: 'UI that knows more than a person could', how: 'Health bars, damage numbers, markers through walls and outlines on what can be picked up.',
          see: [['ui-toolkit-menus', 'Health bars over enemies']] }
      ], related: ['jump', 'hit-effects', 'iframes-knockback', 'loot'] },

    // ---------------------------------------------------------------- Menus, saving and levels
    { id: 'ui-hud', group: 'Menus, saving and levels', title: 'Show a health bar, a score and menus', dims: 'both',
      keywords: ['ui', 'hud', 'menu', 'health bar', 'score', 'button', 'text', 'main menu', 'canvas', 'textmeshpro', 'interface'],
      intro: 'The HUD shows the game\'s state; menus let the player act on it.',
      ways: [
        { name: 'A uGUI Canvas', how: 'Images, TextMeshPro text and buttons on a Canvas; an Image with a filled type makes a bar.',
          see: [['ui-basics', 'The Canvas'], ['ui-basics', 'Text, buttons and images'], ['ui-basics', 'A HUD with a pause menu']] },
        { name: 'Anchors for every screen size', see: [['ui-basics', 'Anchors and the Rect Transform'], ['ui-basics', 'The Canvas Scaler']] },
        { name: 'Update the UI from events', how: 'Change the text when the score changes, not in every frame.',
          see: [['cs-events', 'One event, many listeners']] },
        { name: 'UI Toolkit', when: 'Menu-heavy games with many screens and screen sizes.', how: 'Unity\'s other UI system builds interfaces from UXML and USS files, much like web pages, and lays them out with flexbox.', api: ['UIDocument'],
          see: [['ui-toolkit-menus', 'Two UI systems'], ['ui-toolkit-menus', 'A main menu in UXML and USS']] }
      ], related: ['menus-settings', 'world-health-bars', 'pause'] },

    { id: 'menus-settings', group: 'Menus, saving and levels', title: 'Build a main menu and a settings screen', dims: 'both',
      keywords: ['main menu', 'menu', 'title screen', 'settings', 'options', 'back button', 'volume slider', 'fullscreen', 'resolution', 'graphics quality', 'ui toolkit', 'uxml', 'gamepad menu', 'controller menu', 'rebind', 'remap', 'controls'],
      intro: 'Build the screens in either UI system, keep them on a stack so that Back always works, and save each setting the moment it changes.',
      ways: [
        { name: 'A uGUI menu', when: 'The Unity 6.4 manual\'s recommendation for runtime UI, and the choice when UI is placed and animated in the scene.',
          how: 'Buttons on a Canvas, with their On Click events set in the Inspector.',
          see: [['ui-basics', 'Text, buttons and images'], ['ui-basics', 'A HUD with a pause menu']] },
        { name: 'A UI Toolkit menu', when: 'Menu-heavy games with many screens and resolutions.',
          how: 'UXML for the elements, USS for the style, a UIDocument to show them, and a script that finds the buttons by name.', api: ['UIDocument', 'UQueryExtensions.Q', 'Button.clicked'],
          see: [['ui-toolkit-menus', 'A main menu in UXML and USS'], ['ui-toolkit-menus', 'A menu script']] },
        { name: 'A stack of screens', how: 'Opening a screen pushes it on top; Back and the cancel input pop it.', api: ['NavigationCancelEvent'],
          see: [['ui-toolkit-menus', 'A stack of screens'], ['ui-toolkit-menus', 'A menu script']] },
        { name: 'Settings that are remembered', how: 'Apply each change at once, save it with PlayerPrefs, and apply the saved values when the game starts.', api: ['PlayerPrefs', 'Screen.fullScreenMode', 'QualitySettings.SetQualityLevel'],
          see: [['ui-toolkit-menus', 'Settings that are remembered'], ['ui-toolkit-menus', 'A settings screen'], ['audio', 'A volume slider in decibels']] },
        { name: 'Remappable controls', how: 'Let the player rebind an action with the Input System\'s interactive rebinding, and save the overrides as JSON.', api: ['InputActionRebindingExtensions.PerformInteractiveRebinding', 'SaveBindingOverridesAsJson'],
          see: [['ui-toolkit-menus', 'Settings that are remembered']] },
        { name: 'Gamepad and keyboard navigation', how: 'Select or focus the first button whenever a screen opens, and show the focus clearly.', api: ['EventSystem.SetSelectedGameObject', 'Focusable.Focus'],
          see: [['ui-toolkit-menus', 'Gamepad, keyboard and mouse']] },
        { name: 'Accessibility options', how: 'Text size, contrast, subtitles, remapping, and less shake and flashing, planned from the start.',
          see: [['ui-toolkit-menus', 'Accessibility from the start']] }
      ], related: ['ui-hud', 'pause', 'save-load'] },

    { id: 'world-health-bars', group: 'Menus, saving and levels', title: 'Show health bars over enemies', dims: 'both',
      keywords: ['health bar', 'enemy health', 'overhead', 'world space', 'floating bar', 'hp bar', 'nameplate', 'billboard', 'damage numbers'],
      intro: 'UI that follows something in the world, in four common forms.',
      ways: [
        { name: 'A World Space Canvas', how: 'A small Canvas with the World Space render mode as a child of the enemy, turned to face the camera in LateUpdate.', api: ['Canvas.renderMode', 'RenderMode.WorldSpace'],
          see: [['ui-toolkit-menus', 'Health bars over enemies'], ['ui-basics', 'The Canvas']] },
        { name: 'A screen bar that follows', when: 'Bars that should keep the same size at any distance.', how: 'Move a bar on the screen overlay to the enemy\'s head every frame.', api: ['Camera.WorldToScreenPoint'],
          see: [['ui-toolkit-menus', 'Health bars over enemies']] },
        { name: 'A UI Toolkit panel in the world', how: 'Panel Settings with the World Space render mode put a UI Toolkit panel into the scene.', api: ['PanelSettings.renderMode'],
          see: [['ui-toolkit-menus', 'Health bars over enemies'], ['ui-toolkit-menus', 'How UI Toolkit fits together']] },
        { name: 'Two sprites', dims: '2d', when: 'Simple 2D games.', how: 'A background sprite and a fill sprite, with the fill\'s x scale set to health / max health.',
          see: [['ui-toolkit-menus', 'Health bars over enemies']] }
      ], related: ['health-damage', 'ui-hud'] },

    { id: 'pause', group: 'Menus, saving and levels', title: 'Pause the game', dims: 'both',
      keywords: ['pause', 'pause menu', 'time scale', 'freeze', 'resume', 'stop time'],
      intro: 'Stop the game\'s time, show a menu, and keep that menu responsive.',
      ways: [
        { name: 'Set Time.timeScale to 0', how: 'Movement scaled by the frame time and the physics steps stop; set it back to 1 to resume.',
          see: [['game-state-saving', 'Pausing with Time.timeScale']] },
        { name: 'One owner for the game\'s state', how: 'A game manager decides when pausing is allowed, so that two scripts do not fight over it.',
          see: [['game-state-saving', 'One owner for the game\'s state'], ['game-state-saving', 'A game manager']] },
        { name: 'A pause menu', see: [['ui-basics', 'A HUD with a pause menu']] }
      ] },

    { id: 'save-load', group: 'Menus, saving and levels', title: 'Save and load progress', dims: 'both',
      keywords: ['save', 'load', 'save game', 'checkpoint', 'persist', 'json', 'playerprefs', 'settings', 'progress'],
      intro: 'Write what you need to restore the game to a file, and read it back.',
      ways: [
        { name: 'A JSON file', how: 'Turn a save class into JSON with `JsonUtility` and write it to `Application.persistentDataPath`.', api: ['JsonUtility', 'Application.persistentDataPath'],
          see: [['game-state-saving', 'Saving and loading JSON'], ['game-state-saving', 'What to save, and where']] },
        { name: 'PlayerPrefs for small settings', when: 'Volume, controls and other preferences, not whole games.', api: ['PlayerPrefs'],
          see: [['game-state-saving', 'What to save, and where'], ['audio', 'Pickups, impacts and a volume setting']] },
        { name: 'Saves that survive updates', how: 'Store a version number, and upgrade old saves when you load them.',
          see: [['game-state-saving', 'Versions and upgrades'], ['game-state-saving', 'Upgrading old saves']] },
        { name: 'Checkpoints', see: [['capstone-platformer', 'Checkpoints and respawning']] }
      ] },

    { id: 'scenes', group: 'Menus, saving and levels', title: 'Load levels and switch scenes', dims: 'both',
      keywords: ['scene', 'level', 'load level', 'next level', 'loading screen', 'main menu', 'scene manager', 'dontdestroyonload'],
      intro: 'Each level or menu is a scene; scripts load the next one.',
      ways: [
        { name: 'Load a scene', see: [['scenes', 'Loading a scene'], ['scenes', 'The scene list']] },
        { name: 'Load in the background with a loading bar', api: ['SceneManager.LoadSceneAsync'],
          see: [['scenes', 'Loading in the background'], ['scenes', 'A loading bar that reaches the end']] },
        { name: 'Several scenes at once', see: [['scenes', 'Single and additive loads'], ['scenes', 'Several scenes at once']] },
        { name: 'Keep something alive between scenes', api: ['Object.DontDestroyOnLoad'],
          see: [['scenes', 'A loading screen and a music player']] }
      ] },

    { id: 'random-maps', group: 'Menus, saving and levels', title: 'Generate random levels and maps', dims: 'both',
      keywords: ['procedural', 'procedural generation', 'random map', 'random level', 'level generator', 'roguelike', 'roguelite', 'dungeon', 'cave', 'seed', 'terrain', 'perlin noise', 'noise', 'endless', 'rooms', 'wave function collapse'],
      intro: 'Make a grid from a seed with the method that fits the kind of map, check it with a flood fill, then build it as tiles or prefabs.',
      ways: [
        { name: 'A random walk', when: 'Winding tunnels that must always connect.',
          how: 'A walker steps in random directions and turns every cell it visits into floor, until enough of the map is floor.',
          see: [['procedural-maps', 'Five ways to make the grid']] },
        { name: 'A cellular automaton', when: 'Natural caves.',
          how: 'Fill about 45% of the cells with random walls, then smooth a few times: wall above 4 wall neighbours, floor below 4.',
          see: [['procedural-maps', 'A cave from a cellular automaton'], ['procedural-maps', 'Grow a cave'], ['problem', 'cave-step']] },
        { name: 'Rooms and corridors', when: 'Dungeons of separate rooms.',
          how: 'Place rectangles that do not overlap, or split the map again and again and put a room in each part, then join the rooms with L-shaped corridors.',
          see: [['procedural-maps', 'Five ways to make the grid']] },
        { name: 'Noise', when: 'Open terrain, islands and biomes.',
          how: 'Sample `Mathf.PerlinNoise` with an offset chosen from the seed, and turn the values into heights or terrain types with thresholds.', api: ['Mathf.PerlinNoise', 'TerrainData.SetHeights'],
          see: [['procedural-maps', 'Five ways to make the grid']] },
        { name: 'Hand-made chunks', when: 'When every room must be designed, but the order should change on each run.',
          how: 'Designers build room prefabs, and the generator picks and joins them. Wave function collapse does the same with single tiles that must match.',
          see: [['procedural-maps', 'Five ways to make the grid'], ['prefabs', 'Spawning prefabs from a script']] },
        { name: 'Check every map', how: 'Flood-fill the regions, keep the largest, put the exit far from the start, and try the next seed when a map fails.',
          see: [['procedural-maps', 'Checking the map'], ['procedural-maps', 'Regions, start and exit']] },
        { name: 'Build it in Unity', how: 'Use the generator\'s own `System.Random`, then set every wall tile in one SetTiles call, or instantiate prefabs in 3D.', api: ['Tilemap.SetTiles'],
          see: [['procedural-maps', 'A cave generator in Unity'], ['procedural-maps', 'Seeds, loading and tests']] }
      ], related: ['tile-levels', 'spawn-waves', 'loot'] },

    // ---------------------------------------------------------------- Making and shipping
    { id: 'performance', group: 'Making and shipping', title: 'Find out why the game is slow', dims: 'both',
      keywords: ['performance', 'lag', 'slow', 'fps drop', 'stutter', 'optimise', 'optimize', 'profiler', 'garbage', 'memory', 'frame rate'],
      intro: 'Measure first, then fix the biggest cost.',
      ways: [
        { name: 'The Profiler', see: [['profiling-performance', 'Frame budgets'], ['profiling-performance', 'The Profiler']] },
        { name: 'Garbage collection spikes', see: [['profiling-performance', 'Garbage collection'], ['profiling-performance', 'Garbage in the Profiler']] },
        { name: 'Object pools', see: [['profiling-performance', 'An object pool for bullets']] },
        { name: 'Cheaper particles and shadows', see: [['particles', 'Keeping particles cheap'], ['lights-shadows', 'A torch that saves its shadows']] },
        { name: 'Fewer collision tests', see: [['collisions', 'Too many pairs: the broad phase']] }
      ] },

    { id: 'debugging', group: 'Making and shipping', title: 'Find and fix bugs', dims: 'both',
      keywords: ['bug', 'error', 'debug', 'crash', 'null reference', 'nullreferenceexception', 'not working', 'breakpoint', 'console', 'exception'],
      intro: 'Read the error, see what the code does, and keep the bug from coming back.',
      ways: [
        { name: 'Read the Console and the stack trace', see: [['debugging', 'The Console and the stack trace'], ['debugging', 'An error in the Console']] },
        { name: 'Logs, asserts and drawings in the Scene view', see: [['debugging', 'Logging, asserting and drawing']] },
        { name: 'Breakpoints', see: [['debugging', 'Breakpoints in VS Code']] },
        { name: 'The usual suspects', see: [['debugging', 'Common errors and their usual causes'], ['gameobjects-components', 'Destroyed objects and null']] },
        { name: 'Tests that catch it next time', see: [['unity-tests', 'What a test is'], ['unity-tests', 'Edit Mode tests']] },
        { name: 'A report someone else can follow', how: 'Numbered steps, the expected and actual result, how often it happens, the build version and the seed.',
          see: [['industry-practices', 'Bug reports anyone can repeat']] }
      ], related: ['team-workflow'] },

    { id: 'share-build', group: 'Making and shipping', title: 'Share your game: builds for Windows and the web', dims: 'both',
      keywords: ['build', 'export', 'publish', 'share', 'exe', 'webgl', 'web build', 'release', 'itch'],
      intro: 'Turn the project into something other people can play.',
      ways: [
        { name: 'Build Profiles', see: [['builds', 'The Build Profiles window'], ['builds', 'Player settings that matter']] },
        { name: 'A web build', see: [['builds', 'Downloading a Web build'], ['builds', 'Serving a Web build']] },
        { name: 'A build from a script', see: [['builds', 'A build from a script']] },
        { name: 'Version control and a release checklist', see: [['version-control', 'What to commit'], ['builds', 'Versions and a release checklist']] }
      ], related: ['team-workflow'] },

    { id: 'plan-scope', group: 'Making and shipping', title: 'Plan a game and keep it small enough to finish', dims: 'both',
      keywords: ['plan', 'planning', 'scope', 'scope creep', 'schedule', 'deadline', 'estimate', 'prototype', 'greybox', 'blockout', 'vertical slice', 'milestone', 'cut', 'too big', 'finish a game', 'sprint', 'backlog'],
      intro: 'Find out early whether the idea works, then protect the schedule.',
      ways: [
        { name: 'Prototype first', how: 'Answer one question, such as whether the core mechanic is fun, with grey shapes and placeholder sound, before any art.',
          see: [['industry-practices', 'Prototypes and greyboxes'], ['playtesting-telemetry', 'Watching and counting']] },
        { name: 'Greybox every level', how: 'Lay out the paths, heights and sight lines with untextured shapes, and play them before decorating.',
          see: [['industry-practices', 'Prototypes and greyboxes']] },
        { name: 'A vertical slice', when: 'Before committing to a long production.', how: 'Finish one short part at final quality to learn what the whole game will take.',
          see: [['industry-practices', 'From prototype to release'], ['industry-practices', 'The phases of a production']] },
        { name: 'A buffer and a cut list', how: 'Plan above the sum of your estimates, rank the features, and cut from the bottom when time runs short.',
          see: [['industry-practices', 'Scope and estimates'], ['industry-practices', 'Twelve tasks, a thousand projects']] }
      ], related: ['organise-project', 'team-workflow'] },

    { id: 'organise-project', group: 'Making and shipping', title: 'Organise a project: folders, names and code style', dims: 'both',
      keywords: ['folders', 'folder structure', 'organise', 'organize', 'project structure', 'naming', 'naming convention', 'file names', 'code style', 'coding conventions', 'clean code', 'assembly definition', 'asmdef', 'compile time'],
      intro: 'Rules written down on the first day, and checked by tools rather than memory.',
      ways: [
        { name: 'One folder for your own assets', how: 'Keep your assets under one folder such as Assets/_Project, split by type or by feature, and leave store assets unedited in their own folders.',
          see: [['industry-practices', 'Folders, names and code conventions']] },
        { name: 'Naming rules checked by a script', how: 'An AssetPostprocessor warns about spaces and misplaced files on every import.', api: ['AssetPostprocessor.OnPostprocessAllAssets'],
          see: [['industry-practices', 'A naming check in the editor'], ['problem', 'naming-check']] },
        { name: 'C# conventions', how: 'PascalCase for types, methods and properties, camelCase for locals and parameters, and [SerializeField] private fields instead of public ones.',
          see: [['industry-practices', 'Folders, names and code conventions'], ['inspector-serialization', 'What the Inspector shows']] },
        { name: 'Assembly definitions', when: 'Large projects where recompiling takes long.', how: 'Split the scripts into assemblies, so that a change recompiles only its own part and what uses it.',
          see: [['industry-practices', 'Folders, names and code conventions'], ['unity-tests', 'Test assemblies']] },
        { name: 'Version control from the first day', see: [['version-control', 'What to commit'], ['version-control', '.meta files and GUIDs']] }
      ], related: ['plan-scope', 'team-workflow'] },

    { id: 'team-workflow', group: 'Making and shipping', title: 'Work with others: branches, reviews, builds and bug reports', dims: 'both',
      keywords: ['team', 'teamwork', 'collaborate', 'git', 'branch', 'feature branch', 'pull request', 'merge request', 'code review', 'review', 'continuous integration', 'ci', 'build server', 'build automation', 'bug report', 'bug tracker', 'issue', 'version number'],
      intro: 'Keep the main branch working, review every change, and make every bug reproducible.',
      ways: [
        { name: 'Feature branches and pull requests', how: 'Work on a short-lived branch and merge it through a reviewed pull request; keep pull requests small.',
          see: [['industry-practices', 'Branches, reviews and automatic builds'], ['version-control', 'Merging scenes and prefabs']] },
        { name: 'Automatic builds and tests', how: 'Build and test every push on a server, with Unity Build Automation or a CI service.',
          see: [['industry-practices', 'Branches, reviews and automatic builds'], ['unity-tests', 'Running tests everywhere']] },
        { name: 'Bug reports anyone can repeat', how: 'A title, numbered steps, the expected and actual result, how often it happens, the build version and the seed.',
          see: [['industry-practices', 'Bug reports anyone can repeat']] },
        { name: 'Version numbers on every build', api: ['Application.version'],
          see: [['industry-practices', 'Branches, reviews and automatic builds'], ['builds', 'Versions and a release checklist']] }
      ], related: ['debugging', 'share-build', 'plan-scope'] }
  ];
})(typeof globalThis !== 'undefined' ? globalThis : window);
