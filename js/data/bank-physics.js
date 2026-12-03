/* Extra quiz questions for the Physics lessons, seen only in custom quizzes (#/quiz). See js/data/bank-start.js. */
(function (global) {
  const MLA = (global.MLA = global.MLA || {});
  MLA.data = MLA.data || {};
  MLA.data.quizBank = MLA.data.quizBank || {};
  Object.assign(MLA.data.quizBank, {
    'collisions': [
      { type: 'mcq', q: "Box a spans x from 0 to 4 and y from 0 to 4. Box b spans x from 4 to 6 and y from 1 to 2. Under the rule that touching counts, do they collide?",
        options: ["Yes: they touch at x = 4 and overlap on y", "No: they only touch", "No: b is smaller", "Yes: but only because b is inside a"], answer: 0,
        explain: "On x the spans meet at 4 (0 to 4 and 4 to 6), and on y the span 1 to 2 lies within 0 to 4, so the boxes touch along an edge." },
      { type: 'fill', q: "A ball of radius 0.5 sits at (0, 0) and another of radius 0.5 at (0.6, 0.8). What is the squared distance between their centres?", answer: "1",
        explain: "0.6² + 0.8² = 0.36 + 0.64 = 1. The squared sum of the radii is (0.5 + 0.5)² = 1 too, so the balls just touch." },
      { type: 'tf', q: "In Unity, two objects that both have colliders but no Rigidbody receive no OnTriggerEnter events from each other.", answer: true,
        explain: "Collision and trigger events need at least one of the two objects to have a Rigidbody." },
      { type: 'mcq', q: "A bullet moves 2 units per physics step and keeps tunneling through 0.5-unit walls. Which change fixes it most directly?",
        options: ["Continuous collision detection on the bullet's Rigidbody", "A larger frame rate cap", "A trigger collider on the wall", "A smaller bullet"], answer: 0,
        explain: "Continuous detection tests the path swept during each step, so a thin wall in between is found even when no step ends inside it." },
      { type: 'mcq', q: "Sort and sweep visits boxes in order of their left edges. Which pairs does it give the exact test?",
        options: ["Only pairs whose x spans overlap", "Every pair of boxes", "Only pairs of boxes with the same size", "Only the first and the last box"], answer: 0,
        explain: "A box leaves the active list as soon as the sweep passes its right edge, so the only boxes compared are those that overlap on x. The exact test then checks y." },
      { type: 'fill', q: "How many different pairs can 20 objects form?", answer: "190",
        explain: "n(n − 1) / 2 = 20 × 19 / 2 = 190. Testing every pair grows with the square of the number of objects, which is why engines use a broad phase." }
    ],
    'rigidbody': [
      { type: 'fill', q: "A 5 kg body gets AddForce(Vector3.up * 10, ForceMode.VelocityChange) once. By how many m/s does its upward speed change?", answer: ["10"],
        explain: "VelocityChange ignores the mass and changes the velocity by the vector given: 10 m/s." },
      { type: 'mcq', q: "AddForce(Vector3.forward * 10) is called in every FixedUpdate on a 2 kg body, with no other forces. How much faster does it go after one second?",
        options: ["5 m/s", "10 m/s", "0.1 m/s", "250 m/s"], answer: 0,
        explain: "ForceMode.Force is the default: each step adds 10 × 0.02 / 2 = 0.1 m/s, and 50 steps add 5 m/s." },
      { type: 'tf', q: "Unity 6 renamed Rigidbody.velocity to linearVelocity and drag to linearDamping.", answer: true,
        explain: "Older tutorials use velocity and drag; Unity 6 uses linearVelocity and linearDamping." },
      { type: 'mcq', q: "A Rigidbody's motion looks jittery next to a smoothly moving camera. Which setting helps?",
        options: ["Interpolate", "Is Kinematic", "Use Gravity", "Mass"], answer: 0,
        explain: "Interpolate smooths the drawn position between physics steps, which otherwise land at different times from the frames." }
    ],
    'colliders-triggers': [
      { type: 'mcq', q: "Which message does a pickup, a trigger collider, receive when the player walks into it?",
        options: ["OnTriggerEnter(Collider other)", "OnCollisionEnter(Collision collision)", "OnTriggerEnter(Collision collision)", "OnMouseEnter()"], answer: 0,
        explain: "Trigger messages take the other Collider; collision messages take a Collision." },
      { type: 'tf', q: "A kinematic Rigidbody that moves into a static wall sends OnCollisionEnter.", answer: false,
        explain: "Collision messages need at least one dynamic body; kinematic and static colliders alone send none." },
      { type: 'fill', q: "Two materials meet: Bounciness 0.8 with Bounce Combine Minimum, and 0.2 with Maximum. Which bounciness is used?", answer: ["0.8", ".8"],
        explain: "Maximum is stronger than Minimum, so the larger value, 0.8, is used." },
      { type: 'mcq', q: "What does Collision.relativeVelocity tell you in OnCollisionEnter?",
        options: ["How fast the two colliders met, relative to each other", "The velocity of the scene's camera", "The speed of the slower object", "The velocity after the collision is resolved"], answer: 0,
        explain: "It is the relative speed of the two colliders at the moment of impact, useful for damage or sounds that depend on how hard something hit." },
      { type: 'mcq', q: "Why is a player's hurtbox often a little smaller than its sprite?",
        options: ["So that shots that only graze the edge miss, which feels fair", "To make collisions cheaper", "Because triggers must be smaller than colliders", "So that the player cannot pick up items"], answer: 0,
        explain: "Players remember the hits they did not deserve; a slightly smaller hurtbox turns near misses into misses." }
    ],
    'raycasts': [
      { type: 'mcq', q: "Which call turns a mouse position into a ray from the camera?",
        options: ["camera.ScreenPointToRay(position)", "Physics.Raycast(position)", "camera.WorldToScreenPoint(position)", "Ray.GetPoint(position)"], answer: 0,
        explain: "ScreenPointToRay returns the ray from the camera through that point of the screen, ready for Physics.Raycast." },
      { type: 'fill', q: "A ray starts at (0, 0, 0), points along (0, 1, 0) and hits a ceiling 2.5 units up. What is hit.distance?", answer: ["2.5"],
        explain: "The hit is 2.5 units along a direction of length 1, so the distance is 2.5." },
      { type: 'tf', q: "By default, Physics.Raycast reports trigger colliders.", answer: true,
        explain: "Queries Hit Triggers is on by default; pass QueryTriggerInteraction.Ignore to skip triggers." },
      { type: 'mcq', q: "A guard's ray towards the player keeps hitting the guard's own collider. What is the simplest fix?",
        options: ["Leave the guard's layer out of the ray's mask, or start the ray outside its collider", "Cast the ray twice", "Make the guard a trigger", "Use RaycastAll and take the first hit"], answer: 0,
        explain: "A mask without the guard's layer, or a start point clear of its collider, stops the ray from reporting the guard itself." }
    ],
    'layers-masks': [
      { type: 'fill', q: "What is 1 << 5?", answer: ["32"],
        explain: "Shifting 1 five places left gives 2 to the power 5, which is 32: the mask of layer 5." },
      { type: 'mcq', q: "Which layer does Unity's default raycast mask leave out?",
        options: ["Ignore Raycast", "Default", "UI", "Water"], answer: 0,
        explain: "Physics.DefaultRaycastLayers is every layer except Ignore Raycast." },
      { type: 'tf', q: "For the same layer name, LayerMask.GetMask and LayerMask.NameToLayer return the same number.", answer: false,
        explain: "GetMask returns a mask, such as 256; NameToLayer returns the layer number, such as 8." },
      { type: 'mcq', q: "Where do you choose which layers a camera draws?",
        options: ["In the camera's Culling Mask", "In the Layer Collision Matrix", "In each object's Tag", "In the Physics settings"], answer: 0,
        explain: "A camera's Culling Mask is a layer mask: objects on layers it leaves out are not drawn by that camera." }
    ],
    'physics-2d': [
      { type: 'mcq', q: "Which Body Type suits the walls of a tilemap level?",
        options: ["Static", "Dynamic", "Kinematic", "None: walls need no body"], answer: 0,
        explain: "Static bodies never move, and a Composite Collider 2D needs a Rigidbody2D, usually Static." },
      { type: 'fill', q: "A jump rises 2 m with Gravity Scale 1. How many metres does the same jump rise with Gravity Scale 4?", answer: ["0.5", ".5"],
        explain: "The height is v² / (2 g s), so four times the gravity scale gives a quarter of the height." },
      { type: 'tf', q: "Physics2D.Raycast returns a bool, like Physics.Raycast.", answer: false,
        explain: "It returns a RaycastHit2D; test whether its collider is null to see if anything was hit." },
      { type: 'mcq', q: "Why tick Freeze Rotation on a 2D character's Rigidbody2D?",
        options: ["So that it does not tip over when it bumps into things", "So that it falls faster", "So that it ignores collisions", "So that it can jump higher"], answer: 0,
        explain: "Without it, any off-centre bump makes the character spin." }
    ],
    'joints': [
      { type: 'mcq', q: "Which joint fits a chandelier on an elastic chain that bounces when hit?",
        options: ["Spring Joint", "Fixed Joint", "Hinge Joint", "Character Joint"], answer: 0,
        explain: "A Spring Joint lets the distance stretch and pulls back like elastic." },
      { type: 'fill', q: "A 1 kg body hangs on a spring of stiffness 25. What damper is critical?", answer: ["10"],
        explain: "2 × √(25 × 1) = 2 × 5 = 10." },
      { type: 'tf', q: "A Hinge Joint with no Connected Body is fixed to a point in space.", answer: true,
        explain: "An empty Connected Body ties the joint to the world, as for a door in a fixed wall." },
      { type: 'mcq', q: "Which method runs when a joint snaps because its Break Force was passed?",
        options: ["OnJointBreak(float breakForce)", "OnCollisionExit", "OnDestroy", "OnJointRemoved()"], answer: 0,
        explain: "Unity removes the joint and calls OnJointBreak on the scripts of its GameObject." }
    ]
  });
})(typeof globalThis !== 'undefined' ? globalThis : window);
