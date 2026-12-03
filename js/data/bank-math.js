/* Extra quiz questions for the Game Math lessons, seen only in custom quizzes (#/quiz). See js/data/bank-start.js. */
(function (global) {
  const MLA = (global.MLA = global.MLA || {});
  MLA.data = MLA.data || {};
  MLA.data.quizBank = MLA.data.quizBank || {};
  Object.assign(MLA.data.quizBank, {
    'vectors': [
      { type: 'mcq', q: "What is the normalized version of the vector (0, 5)?",
        options: ["(0, 1)", "(0, 5)", "(1, 1)", "(0, 0.2)"], answer: 0,
        explain: "Its length is 5, and (0, 5) / 5 = (0, 1): the same direction with length 1." },
      { type: 'fill', q: "What is the dot product of (2, 3) and (4, −1)?", answer: "5",
        explain: "2 · 4 + 3 · (−1) = 8 − 3 = 5." },
      { type: 'tf', q: "Two directions at right angles to each other have a dot product of 0.", answer: true,
        explain: "The dot product of two directions is the cosine of the angle between them, and cos 90° = 0." },
      { type: 'mcq', q: "An enemy moves along the direction (0.6, 0.8) at 10 units per second. The frame took 0.1 s. Which step does it take this frame?",
        options: ["(0.6, 0.8)", "(6, 8)", "(0.06, 0.08)", "(1, 1)"], answer: 0,
        explain: "Step = direction · speed · Δt = (0.6, 0.8) · 10 · 0.1 = (0.6, 0.8): a step 1 unit long." }
    ],
    'trig-aiming': [
      { type: 'mcq', q: "A target is at dx = 0, dy = 5 from a turret. What does Atan2(dy, dx) give, in degrees?",
        options: ["90", "0", "45", "-90"], answer: 0,
        explain: "The target lies straight along the positive y axis, which is 90 degrees. atan(5 / 0) would divide by zero." },
      { type: 'fill', q: "How many radians is 180 degrees? Give the answer to two decimals.", answer: ["3.14"],
        explain: "180 degrees is half a turn, π radians, about 3.14. Mathf.Deg2Rad is π / 180." },
      { type: 'mcq', q: "What does Mathf.MoveTowardsAngle(350f, 20f, 10f) return?",
        options: ["360", "0", "340", "20"], answer: 0,
        explain: "The shortest turn from 350 to 20 degrees is +30, across 0, so it steps 10 degrees that way: 360. Unity does not wrap the result back into 0 to 360, and 360 points the same way as 0." },
      { type: 'tf', q: "Mathf.DeltaAngle(0, 270) returns 270.", answer: false,
        explain: "The short way from 0 to 270 degrees is 90 degrees the other way, so it returns -90." },
      { type: 'mcq', q: "Which kind of aim assist bends a shot fired within a degree or two of a target so that it hits?",
        options: ["Bullet magnetism", "Aim slowdown", "Lock-on", "A deadzone"], answer: 0,
        explain: "Slowdown changes how fast the aim turns near a target and lock-on keeps a target centred; magnetism bends the shot itself." }
    ],
    'interpolation-easing': [
      { type: 'fill', q: "What does Mathf.Lerp(20, 10, 0.25f) return?", answer: ["17.5"],
        explain: "20 + (10 − 20) × 0.25 = 20 − 2.5 = 17.5: a quarter of the way from 20 down to 10." },
      { type: 'mcq', q: "What is smoothstep, t² (3 − 2t), at t = 0.5?",
        options: ["0.5", "0.25", "0.75", "1"], answer: 0,
        explain: "0.25 × (3 − 1) = 0.5: smoothstep passes the halfway point exactly at half time." },
      { type: 'mcq', q: "Which Unity type lets a designer draw an easing curve in the Inspector?",
        options: ["AnimationCurve", "Gradient", "Vector3", "LayerMask"], answer: 0,
        explain: "An AnimationCurve field shows a curve editor in the Inspector, and curve.Evaluate(t) reads the curve in code." },
      { type: 'mcq', q: "A camera follows a still target with exponential smoothing at a sharpness of 6 per second. Roughly what share of the gap is left after one second?",
        options: ["About 0.25%", "About 10%", "About 50%", "None at all"], answer: 0,
        explain: "exp(−6) is about 0.0025, so about a quarter of one percent of the gap is left, at any frame rate." }
    ],
    'randomness': [
      { type: 'mcq', q: "Which of these returns a random float from 0 to 1, both ends included?",
        options: ["Random.value", "Random.Range(0, 1)", "Random.InitState(1)", "Random.insideUnitCircle"], answer: 0,
        explain: "Random.value is a float from 0 to 1. Random.Range(0, 1) with whole numbers always returns 0, because the maximum is excluded." },
      { type: 'fill', q: "A loot table has the weights 50, 30, 15 and 5. What is the chance of the last item, in percent?", answer: ["5", "5%"],
        explain: "The weights add up to 100, so the last item has 5 / 100 = 5%." },
      { type: 'mcq', q: "Why give a level generator its own System.Random with a stored seed?",
        options: ["So the same seed rebuilds the same level, whatever other systems roll", "Because UnityEngine.Random cannot make whole numbers", "To make every roll faster", "So that every level comes out different"], answer: 0,
        explain: "A generator of its own is not disturbed by rolls elsewhere in the game, so the stored seed reproduces the level exactly." },
      { type: 'tf', q: "After nine misses in a row on an independent 20% drop, the tenth kill has a better chance than 20%.", answer: false,
        explain: "Independent rolls have no memory: every kill has the same 20% chance. Only a rule such as a pity timer or a shuffle bag changes the chance after misses." }
    ],
    'transforms-hierarchy': [
      { type: 'mcq', q: "A child has local position (1, 0, 0). Its parent stands at the origin, turned 90 degrees around y. Where is the child in the world?",
        options: ["(0, 0, -1)", "(1, 0, 0)", "(0, 0, 1)", "(-1, 0, 0)"], answer: 0,
        explain: "A turn of 90 degrees around y takes the right direction to the back: (1, 0, 0) becomes (0, 0, -1), as Quaternion.Euler(0, 90, 0) * Vector3.right shows. The parent's position adds nothing." },
      { type: 'tf', q: "A script can set transform.lossyScale directly.", answer: false,
        explain: "lossyScale is read only: it is the world scale that results from the whole chain. Set localScale instead." },
      { type: 'mcq', q: "Which call turns a direction from local into world space, applying only the rotation?",
        options: ["transform.TransformDirection(d)", "transform.TransformPoint(d)", "transform.InverseTransformPoint(d)", "transform.Translate(d)"], answer: 0,
        explain: "TransformDirection applies the rotation alone, which is what a direction needs. TransformPoint also applies scale and position." },
      { type: 'mcq', q: "A parent moves 2 units to the right. What happens to its child?",
        options: ["It moves 2 units to the right too, and its local values stay the same", "It stays where it is in the world", "Its local position changes by 2", "It stops being a child"], answer: 0,
        explain: "A child's local values are relative to its parent, so moving the parent carries the child with it and changes only its world position." }
    ],
    'rotations-quaternions': [
      { type: 'mcq', q: "Which line turns an object 30 degrees around the world's up axis, whatever its rotation?",
        options: ["transform.rotation = Quaternion.AngleAxis(30, Vector3.up) * transform.rotation;", "transform.rotation *= Quaternion.AngleAxis(30, Vector3.up);", "transform.rotation = Quaternion.Euler(0, 30, 0);", "transform.Rotate(30, 0, 0);"], answer: 0,
        explain: "Multiplying on the left applies the turn after the current rotation, around the world axis. Multiplying on the right turns around the object's own up axis, and the Euler line throws the current rotation away." },
      { type: 'fill', q: "Quaternion.Slerp(a, b, t) turns an object over 4 seconds. Which t should it use after 1 second?", answer: ["0.25", ".25"],
        explain: "t is the elapsed time divided by the duration: 1 / 4 = 0.25." },
      { type: 'mcq', q: "What does Quaternion.identity stand for?",
        options: ["No rotation at all", "A half turn", "The rotation of the main camera", "A rotation that faces the nearest target"], answer: 0,
        explain: "The identity quaternion leaves every direction where it is: the rotation of an object that has not been turned." },
      { type: 'tf', q: "The x, y, z and w of a quaternion are angles in degrees.", answer: false,
        explain: "They combine the sine and cosine of half the angle with the axis. Build quaternions with Euler, AngleAxis or LookRotation instead of setting the four numbers." }
    ]
  });
})(typeof globalThis !== 'undefined' ? globalThis : window);
