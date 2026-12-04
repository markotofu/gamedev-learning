/* Gameplay Systems: audio, character controllers, cameras, UI, game state, balance, animation and AI. Lessons for
 * Unity 6.4 (6000.4); see docs/COURSE_PLAN.md. */
(function (global) {
  const MLA = (global.MLA = global.MLA || {});

  MLA.content.add([
  // =====================================================================================
  {
    id: 'audio',
    branch: 'play',
    title: 'Audio Sources and Mixers',
    short: 'Audio',
    level: 1,
    minutes: 30,
    prereqs: ['gameobjects-components'],
    tags: ['audio', 'AudioSource', 'AudioClip', 'AudioListener', 'PlayOneShot', 'PlayClipAtPoint', 'Spatial Blend', '3D sound', 'rolloff', 'Min Distance', 'Max Distance', 'Audio Mixer', 'mixer group', 'exposed parameter', 'decibel', 'SetFloat', 'volume slider'],
    summary: 'Add sound to your game: music, effects that can overlap, and noises that come from a place in the world and fade with distance. You will also give players volume sliders that feel even from top to bottom.',
    why: `Sound tells players what they cannot see: footsteps behind a wall, a pickup collected, an enemy charging up. A game without it feels broken. A game with careless audio annoys, with:

- clips that cut each other off;
- music that drowns the effects;
- a volume slider that does almost nothing for half its range and then drops to silence.

A few settings and one formula fix most of these.`,
    objectives: [
      'Play sounds with an Audio Source: looping music, overlapping effects, and sounds at a point in the world',
      'Make a sound 3D with Spatial Blend, and choose a rolloff and distances for how it fades',
      'Route sounds through Audio Mixer groups and set their volume from a slider in decibels'
    ],
    sections: [
      { type: 'text', title: 'Sources, clips and the listener', md: `Three parts make every sound in Unity:

- An **AudioClip** is a sound file in the Project window: .wav, .ogg, .mp3 or .aif. Its import settings decide how it is stored, for example compressed in memory, or streamed from disk for long music.
- An **Audio Source** is a component that plays a clip from a GameObject. In Unity 6.4 the clip goes in its first field, **Audio Generator**. Its main settings:
  - **Volume**, from 0 to 1;
  - **Pitch**, which changes speed and pitch together (1 is normal);
  - **Loop**, which repeats the clip;
  - **Play On Awake**, which starts it as soon as the scene starts.
- The **Audio Listener** is the ear. A new scene has one on the Main Camera, and a scene should have exactly one: Unity warns when there are more.

A script can play a sound in three ways:

- \`Play()\` starts the source's own clip, and restarts it if it is already playing.
- \`PlayOneShot(clip)\` plays a clip on top of whatever the source is playing, so gunshots, footsteps and impacts can overlap on one source.
- \`AudioSource.PlayClipAtPoint(clip, position)\` plays a clip at a point in the world, on a temporary object that removes itself when the clip ends. Use it for a sound that must outlive the object that made it, such as a coin that is destroyed when collected.` },
      { type: 'text', title: 'Sound in space', md: `**Spatial Blend** sets how much a source belongs to the world:

- 2D (0): heard the same everywhere, which suits music and menu clicks;
- 3D (1): moves between the left and right speakers with the direction to the listener, and fades with distance.

Values in between mix the two.

How a 3D sound fades is its **Volume Rolloff**, in the source's 3D Sound Settings:

| Rolloff | Volume factor at distance d | Feels like |
| --- | --- | --- |
| Logarithmic, the default | 1 up to Min Distance, then Min Distance / d | the real world: loud up close, with a long quiet tail |
| Linear | 1 up to Min Distance, then a straight line down to 0 at Max Distance | a sound with a clear edge, where it stops |
| Custom | a curve that you draw in the Inspector | anything else |

With Logarithmic rolloff a sound never quite reaches zero: the Unity 6.4 Scripting API says that this mode ignores Max Distance and keeps fading. To make a source carry further, such as an explosion or a waterfall, raise its **Min Distance**.` },
      { type: 'text', title: 'Decibels', md: `Loudness is measured in **decibels** (dB), a logarithmic scale that matches how hearing works: equal steps in decibels sound like roughly equal steps in loudness. A volume factor, such as 0.5 from a rolloff or a slider, is this many decibels:

$$ dB = 20 × log10(v) $$
:::where
v — a volume factor between 0 and 1, where 1 leaves the sound unchanged
dB — the same change in decibels: 0 for unchanged, negative for quieter
log10 — the base-10 logarithm, Mathf.Log10 in C#
:::

Halving the factor takes 6 dB away, and a factor of 0.1 is −20 dB.

A drop of about 10 dB sounds roughly half as loud to most listeners. So a factor of 0.5, only −6 dB, still sounds more than half as loud. With Logarithmic rolloff, every doubling of the distance halves the factor: 6 dB quieter each time.` },
      { type: 'code', title: 'How loud at each distance', md: `The factor that a 3D source's volume is multiplied by at five distances, with Min Distance 1: Logarithmic, and Linear to a Max Distance of 20 m.`, code: `import math

def logarithmic(d, min_d=1.0):
    return 1.0 if d <= min_d else min_d / d              # Volume Rolloff: Logarithmic

def linear(d, min_d=1.0, max_d=20.0):
    if d <= min_d:
        return 1.0
    return max(0.0, (max_d - d) / (max_d - min_d))       # Volume Rolloff: Linear, silent at Max Distance

def decibels(v):
    return 20 * math.log10(v)

for d in [1, 2, 4, 8, 16]:
    a, b = logarithmic(d), linear(d)
    print(f"{d:2} m: logarithmic {a:.3f} ({decibels(a):5.1f} dB), linear {b:.3f} ({decibels(b):5.1f} dB)")`, after: `With Logarithmic rolloff, each doubling of the distance halves the factor and costs 6 dB. So at 16 m the sound is down to 6% of its volume, −24 dB.

Linear rolloff keeps sounds loud far longer, 63% at 8 m, and then cuts them off at 20 m. Distant sounds seem close, which is why Logarithmic is the default.`, predict: { type: 'mcq', q: 'With Logarithmic rolloff and Min Distance 1, what factor is the volume of a sound 8 m away multiplied by?', options: ['0.125, which is about −18 dB', '0.5', '0.875', '0, because it is beyond Min Distance'], answer: 0, explain: 'Beyond Min Distance the factor is Min Distance / d = 1 / 8 = 0.125, and 20 × log10(0.125) ≈ −18 dB.', expect: ['logarithmic 0.125 (-18.1 dB)'] } },
      { type: 'chart', title: 'Three rolloff settings', md: `The volume factor from 0 to 20 m for Logarithmic rolloff with Min Distance 1 and 4 m, and Linear rolloff from 1 to 20 m.`, chart: { kind: 'line', x: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20], series: [
        { name: 'Logarithmic, Min Distance 1', y: [1.0, 1.0, 0.5, 0.333, 0.25, 0.2, 0.167, 0.143, 0.125, 0.111, 0.1, 0.091, 0.083, 0.077, 0.071, 0.067, 0.062, 0.059, 0.056, 0.053, 0.05] },
        { name: 'Logarithmic, Min Distance 4', y: [1.0, 1.0, 1.0, 1.0, 1.0, 0.8, 0.667, 0.571, 0.5, 0.444, 0.4, 0.364, 0.333, 0.308, 0.286, 0.267, 0.25, 0.235, 0.222, 0.211, 0.2] },
        { name: 'Linear, 1 to 20 m', y: [1.0, 1.0, 0.947, 0.895, 0.842, 0.789, 0.737, 0.684, 0.632, 0.579, 0.526, 0.474, 0.421, 0.368, 0.316, 0.263, 0.211, 0.158, 0.105, 0.053, 0.0] }
      ], xLabel: 'Distance from the listener (m)', yLabel: 'Volume factor' }, after: `Raising Min Distance from 1 to 4 m stretches the whole Logarithmic curve outwards: at 20 m that sound keeps 0.2 of its volume instead of 0.05. Numbers from tools/charts/audio_rolloff.py.` },
      { type: 'image', title: 'A 3D Audio Source in the Inspector', src: 'assets/images/unity/audio-source-3d.png', alt: "The Inspector of an Audio Source playing a clip called Hum: Play On Awake and Loop ticked, Spatial Blend at 1 for 3D, and the 3D Sound Settings open with Logarithmic Rolloff, Min Distance 1, Max Distance 20 and a graph of the volume falling with distance, with a red line marking the listener.", after: `Spatial Blend is at 3D. The graph under 3D Sound Settings draws the Logarithmic curve from the table above: full volume out to Min Distance, half at twice that distance, a tenth at ten times it.

The red vertical line marks the listener's current distance. The other curves in the legend, for Spatial Blend, Spread and Reverb Zone Mix, can change with distance too.` },
      { type: 'text', title: 'Mixers and groups', md: `An **Audio Mixer** is an asset with a tree of **groups**: a Master group and, below it, groups such as Music and Effects. Set each Audio Source's **Output** to a group, and its sound passes through that group's volume and effects, then its parent's. Players get separate sliders for music and effects, and the game can lower the music while a character speaks.

Group volumes are in decibels, from −80 dB, silence for practical purposes, to +20 dB; 0 dB leaves the sound unchanged.

Create a mixer with **Create > Audio > Audio Mixer** in the Project window, and open it with the Open button in its Inspector. To set a group's volume from a script:

1. Select the group, right-click **Volume** in the Inspector and choose **Expose 'Volume (of Music)' to script**.
2. Rename the parameter in the **Exposed Parameters** list at the top right of the Audio Mixer window, for example to MusicVolume.
3. \`mixer.SetFloat("MusicVolume", -6f)\` then sets it.` },
      { type: 'image', title: 'Exposing a group\'s volume', src: 'assets/images/unity/audio-mixer-expose.png', alt: "The Inspector of the Music group of a mixer called GameMixer, with the context menu of its Volume open and Expose 'Volume (of Music)' to script at the top, above a list of snapshot transition options.", after: `Right-click the Volume label of the group in the Inspector. Once the volume is exposed, the label shows a small arrow, and the parameter appears in the Exposed Parameters list of the Audio Mixer window.` },
      { type: 'image', title: 'A mixer with Music and Effects groups', src: 'assets/images/unity/audio-mixer-groups.png', alt: "The Audio Mixer window for a mixer called GameMixer: the Groups list shows Master with Music and Effects under it, each group has a strip with a fader at 0 dB, and the Exposed Parameters list at the top right holds MusicVolume, the Volume of the Music group.", after: `GameMixer has the three groups from above, each with its own fader in decibels. The Music group's Volume is exposed and renamed MusicVolume, the name that the VolumeSettings script below passes to SetFloat. An Audio Source sends its sound into one of these groups through its Output field.` },
      { type: 'code', title: 'A volume slider in decibels', md: `A settings menu has a volume slider from 0 to 1, and the mixer wants decibels. Two ways to convert one into the other:`, code: `import math

for slider in [1.0, 0.5, 0.25, 0.1, 0.01, 0.0001]:
    good = 20 * math.log10(slider)          # C#: Mathf.Log10(slider) * 20f
    naive = -80 + 80 * slider               # the slider spread evenly over -80 to 0 dB
    print(f"slider {slider:<6}: 20 log10 gives {good:6.1f} dB, a straight line gives {naive:6.1f} dB")`, after: `The straight line spends most of the slider on sounds that are barely audible: half-way is already −40 dB. With 20 × log10, half-way is −6 dB, a tenth is −20 dB, and the slider feels even all the way down. Keep the slider's minimum at 0.0001 rather than 0, because log10(0) is minus infinity; 0.0001 gives exactly −80 dB.`, predict: { type: 'mcq', q: 'A slider at 0.5 is turned into decibels with 20 × log10(slider). What does the mixer get?', options: ['About −6 dB', '−40 dB', '−0.5 dB', '−50 dB'], answer: 0, explain: 'log10(0.5) ≈ −0.301, and 20 × −0.301 ≈ −6.0 dB.', expect: ['20 log10 gives   -6.0 dB, a straight line gives  -40.0 dB'] } },
      { type: 'code', title: 'Pickups, impacts and a volume setting', lang: 'csharp', run: false, md: `Three small classes:

- PickupSound plays a coin's sound at its position while the coin is destroyed;
- HitSound overlaps impact sounds with PlayOneShot, louder for harder hits;
- VolumeSettings turns a slider value into decibels for an exposed mixer parameter.

Put each class in a file of its own, named after it. None of them reads input, so they work with either input system.`, code: `using UnityEngine;
using UnityEngine.Audio;

public class PickupSound : MonoBehaviour                 // on a coin with a trigger collider
{
    [SerializeField] AudioClip[] clips;                  // a few takes of the same sound

    void OnTriggerEnter(Collider other)
    {
        if (!other.CompareTag("Player")) return;
        AudioClip clip = clips[Random.Range(0, clips.Length)];               // a different take each time
        AudioSource.PlayClipAtPoint(clip, transform.position, Random.Range(0.8f, 1f));
        Destroy(gameObject);                             // the sound plays on, on a temporary object
    }
}

[RequireComponent(typeof(AudioSource))]
public class HitSound : MonoBehaviour
{
    [SerializeField] AudioClip hitClip;
    AudioSource source;

    void Awake() => source = GetComponent<AudioSource>();

    void OnCollisionEnter(Collision collision)
    {
        float speed = collision.relativeVelocity.magnitude;
        if (speed < 1f) return;                                          // ignore gentle touches
        source.PlayOneShot(hitClip, Mathf.Clamp01(speed / 10f));         // harder hits are louder, and hits overlap
    }
}

public class VolumeSettings : MonoBehaviour
{
    [SerializeField] AudioMixer mixer;
    [SerializeField] string parameter = "MusicVolume";   // exposed from the Music group's Volume

    void Start() => SetVolume(PlayerPrefs.GetFloat(parameter, 1f));

    // Call it from a UI Slider's On Value Changed, with the slider going from 0.0001 to 1.
    public void SetVolume(float slider)
    {
        float dB = Mathf.Log10(Mathf.Clamp(slider, 0.0001f, 1f)) * 20f;  // 1 gives 0 dB, 0.5 about -6 dB
        mixer.SetFloat(parameter, dB);
        PlayerPrefs.SetFloat(parameter, slider);                         // remembered for the next session
    }
}` },
      { type: 'check', question: { type: 'mcq', q: 'A coin plays its pickup sound with its own AudioSource.Play() and is destroyed in the same frame. What does the player hear?', options: ['Nothing, or a click: the sound stops with the coin\'s Audio Source', 'The whole sound', 'The sound at half volume', 'The sound from the camera instead'], answer: 0, explain: 'Destroying the GameObject destroys its Audio Source, which stops the sound. AudioSource.PlayClipAtPoint plays on a temporary object that outlives the coin.' } }
    ],
    when: `- Use 2D sources (Spatial Blend 0) for music, menus and interface sounds, and 3D sources for anything that happens in the world.
- Use PlayOneShot for short effects that may overlap, Play for music and loops, and PlayClipAtPoint for a sound that must outlive its object.
- Route every source to a mixer group, so that players can set music and effects apart and the game can lower the music under dialogue.`,
    pitfalls: `- Two Audio Listeners in a scene, often after adding a second camera: Unity warns, and only one is used.
- Calling Play() for rapid effects, which restarts the clip and cuts off the one before; use PlayOneShot.
- Playing a sound on an object that is destroyed straight away, which stops the sound with it.
- Mapping a volume slider straight onto −80 to 0 dB, which is nearly silent by the middle; use 20 × log10 of the slider.
- A slider that can reach 0, where log10 is minus infinity: keep its minimum at 0.0001, which is −80 dB.
- Expecting a sound to fade with distance while its Spatial Blend is still 0.`,
    takeaways: [
      'An Audio Source plays clips into the one Audio Listener, usually on the camera.',
      'Spatial Blend 1 makes a sound 3D: it pans with direction and fades with distance along its rolloff.',
      'Logarithmic rolloff gives Min Distance / d: each doubling of the distance costs 6 dB.',
      'Mixer groups set volume in decibels, so a slider value v becomes 20 × log10(v).'
    ],
    quiz: [
      { type: 'fill', q: 'How many decibels is a volume factor of 0.1? Write the number.', answer: ['-20', '−20', '-20 dB', '−20 dB'], explain: '20 × log10(0.1) = 20 × (−1) = −20 dB.' },
      { type: 'mcq', q: 'Which call suits a gun that fires several times a second, each shot overlapping the last?', options: ['audioSource.PlayOneShot(shotClip)', 'audioSource.Play()', 'audioSource.Stop()', 'audioSource.Pause()'], answer: 0, explain: 'PlayOneShot plays the clip on top of what is already playing; Play would restart the clip and cut the last shot off.' },
      { type: 'mcq', q: 'A 3D sound with Logarithmic rolloff and Min Distance 2 is 8 m from the listener. What is its volume factor?', options: ['0.25', '0.5', '0.125', '1'], answer: 0, explain: 'Min Distance / d = 2 / 8 = 0.25, which is about −12 dB.' },
      { type: 'tf', q: 'Music with Spatial Blend set to 0 sounds the same wherever the camera is.', answer: true, explain: 'A 2D source ignores the direction and the distance to the listener.' },
      { type: 'multi', q: 'Which of these belong in an Audio Mixer group rather than on each Audio Source? Select all that apply.', options: ['One volume that a settings slider sets for all the music', 'Lowering the music while a character speaks', 'Which clip a footstep plays', 'Where in the world a sound comes from'], answer: [0, 1], explain: 'Groups shape whole categories of sound. The clip and the position belong to each source.' },
      { type: 'match', q: 'Match each Audio Source setting to what it does.', pairs: [['Spatial Blend', 'How much the sound is 3D'], ['Min Distance', 'Where fading with distance begins'], ['Pitch', 'Playback speed and pitch together'], ['Output', 'The mixer group the sound goes to']], explain: 'Spatial Blend and Min Distance shape a 3D sound; Pitch changes playback; Output routes the sound into a mixer.' }
    ],
    problems: [
      {
        id: 'heard-volume',
        title: 'How Loud at That Distance?',
        difficulty: 'easy',
        prompt: `Write \`heard_volume(distance, min_distance=1.0, max_distance=500.0, rolloff='logarithmic')\` that returns the factor, from 0 to 1, that a 3D Audio Source's volume is multiplied by at that distance from the listener.

- Within \`min_distance\` (a distance less than or equal to it), the factor is 1 for both rolloffs.
- \`'logarithmic'\`: beyond \`min_distance\`, the factor is \`min_distance / distance\`, and \`max_distance\` plays no part.
- \`'linear'\`: beyond \`min_distance\`, the factor falls in a straight line from 1 at \`min_distance\` to 0 at \`max_distance\`, and stays 0 further out.

Example: \`heard_volume(4)\` returns 0.25, and \`heard_volume(10.5, 1, 20, 'linear')\` returns 0.5.`,
        starter: `def heard_volume(distance, min_distance=1.0, max_distance=500.0, rolloff='logarithmic'):
    return max(0.0, 1 - distance / max_distance)        # a straight line from the listener, for every rolloff`,
        solution: `def heard_volume(distance, min_distance=1.0, max_distance=500.0, rolloff='logarithmic'):
    if distance <= min_distance:
        return 1.0
    if rolloff == 'linear':
        return max(0.0, (max_distance - distance) / (max_distance - min_distance))
    return min_distance / distance`,
        hints: ['Handle distance <= min_distance first: both rolloffs give 1 there.', 'For linear, (max_distance - distance) / (max_distance - min_distance) is 1 at min_distance and 0 at max_distance; clamp it with max(0.0, ...).'],
        explain: `The two rolloffs answer different design questions. Logarithmic follows how sound spreads in air, so it sounds natural, but it has no edge: a gunshot 200 m away is still faintly there. Linear gives a hard edge at Max Distance, which is easy to reason about for gameplay sounds that must stop somewhere. Unity draws the curve in the Audio Source's 3D Sound Settings, with the listener's current distance marked.`,
        tests: [
          { call: 'heard_volume(4)', expect: '0.25' },
          { call: "heard_volume(10.5, 1, 20, 'linear')", expect: '0.5' },
          { call: 'heard_volume(0.5)', expect: '1.0' },
          { name: 'past Max Distance, linear', call: "heard_volume(30, 1, 20, 'linear')", expect: '0.0', hidden: true },
          { name: 'a larger Min Distance', call: 'heard_volume(8, 2)', expect: '0.25', hidden: true },
          { name: 'logarithmic ignores Max Distance', call: 'heard_volume(1000, 1, 500)', expect: '0.001', hidden: true },
          { name: 'exactly at Min Distance', call: "heard_volume(3, 3, 10, 'linear')", expect: '1.0', hidden: true }
        ]
      }
    ],
    refs: [
      { title: 'Audio Source component reference (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/AudioSource-reference.html' },
      { title: 'Audio Listener (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/class-AudioListener.html' },
      { title: 'AudioSource.PlayOneShot (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/AudioSource.PlayOneShot.html' },
      { title: 'AudioSource.PlayClipAtPoint (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/AudioSource.PlayClipAtPoint.html' },
      { title: 'AudioSource.maxDistance (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/AudioSource-maxDistance.html' },
      { title: 'Introduction to Audio Mixer (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/AudioMixerOverview.html' },
      { title: 'AudioMixer.SetFloat (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/Audio.AudioMixer.SetFloat.html' }
    ]
  },
  // =====================================================================================
  {
    id: 'character-controller',
    branch: 'play',
    title: 'Character Controllers',
    short: 'Controllers',
    level: 2,
    minutes: 40,
    prereqs: ['input-system', 'colliders-triggers'],
    tags: ['character controller', 'CharacterController', 'Move', 'isGrounded', 'Slope Limit', 'Step Offset', 'acceleration', 'deceleration', 'MoveTowards', 'jump', 'gravity', 'variable jump height', 'coyote time', 'jump buffering', 'game feel'],
    summary: 'A character controller turns input into movement that feels good. Unity offers a CharacterController component, a capsule that moves only when a script tells it to and slides along walls, or a Rigidbody driven by physics. Either way, acceleration and deceleration give a run its weight, a jump speed and gravity shape the jump, and two short windows of forgiveness, coyote time and jump buffering, make jumps happen when players expect them to.',
    why: `Players feel the controller in every second of play and judge the whole game by it. A run that starts too slowly feels sluggish, one that stops dead feels stiff, and a jump that ignores a press made a few frames too early feels unfair, even when the code is doing exactly what it was told. The numbers that fix this are few, acceleration, deceleration, gravity and two short timers, and knowing what each one does turns days of tweaking into minutes.`,
    objectives: [
      'Choose between a CharacterController and a Rigidbody for a player character',
      'Shape a run with acceleration and deceleration, and work out how long it takes and how far it slides',
      'Add coyote time and jump buffering, and explain why they make a game feel fair'
    ],
    sections: [
      { type: 'text', title: 'Two ways to move a character', md: `Unity gives you two starting points:

| | CharacterController | Rigidbody |
| --- | --- | --- |
| What it is | a capsule collider that moves only when a script calls Move | a body that the physics engine moves with forces and velocity |
| Walls, steps and slopes | slides along walls, climbs steps up to Step Offset, walks up slopes up to Slope Limit | collides, but steps and slopes need extra work |
| Gravity and forces | none: the script adds gravity itself | gravity, forces and pushes from other bodies |
| Pushing crates | only through OnControllerColliderHit, in your script | happens on its own |
| Best for | precise, responsive player movement | characters that get knocked about, vehicles, balls |

\`CharacterController.Move(motion)\` takes a displacement, not a velocity: multiply the velocity by \`Time.deltaTime\`, and pass the whole movement for the frame in one call. \`isGrounded\` tells whether that last Move touched the ground, so it only works if the move pushed down: keep a small downward speed even while standing.` },
      { type: 'text', title: 'Acceleration and deceleration', md: `People do not reach full speed in one frame, and neither should most characters. Instead of setting the velocity to where the stick points, move it towards that target by at most a fixed amount each frame, as \`Mathf.MoveTowards\` does:

$$ speed = MoveTowards(speed, target, a × Δt) $$
:::where
speed — the character's current horizontal speed, in m/s
target — the stick's direction times the top speed
a — the acceleration while the stick is held, or the deceleration once it is let go, in m/s²
Δt — the frame time, Time.deltaTime
:::

Two numbers give the feel. From standing, the character reaches top speed after top / a seconds, and after the stick is let go it slides about top² / (2 × deceleration) metres before it stops. High values feel snappy and precise; low values feel heavy or slippery, which suits ice or a large creature.` },
      { type: 'code', title: 'Three ways to run', md: `The same top speed with three pairs of acceleration and deceleration, in m/s².`, code: `top_speed = 8.0                                     # m/s
for name, accel, decel in [("snappy", 80.0, 120.0), ("weighty", 20.0, 25.0), ("icy", 8.0, 4.0)]:
    time_to_top = top_speed / accel                 # seconds of holding the stick
    slide = top_speed ** 2 / (2 * decel)            # metres travelled after letting go
    print(f"{name:8} reaches top speed after {time_to_top:.2f} s, slides {slide:.2f} m after letting go")`, after: `A tenth of a second to full speed and a quarter of a metre to stop is about as quick as a run can be while still reading as movement; a full second and eight metres of sliding feels like ice. Most games sit between the two, often with a quicker stop than start, so that the character goes where the player aims.`, predict: { type: 'mcq', q: 'A character tops out at 8 m/s and decelerates at 25 m/s². About how far does it slide after the stick is let go?', options: ['1.28 m', '0.32 m', '3.13 m', '8 m'], answer: 0, explain: 'top² / (2 × deceleration) = 64 / 50 = 1.28 m.', expect: ['weighty  reaches top speed after 0.40 s, slides 1.28 m after letting go'] } },
      { type: 'chart', title: 'Speed against time', md: `The stick is held for one second and then let go, for the three settings, stepped frame by frame at 60 fps.`, chart: { kind: 'line', x: [0.0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1.0, 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.7, 1.8, 1.9, 2.0, 2.1, 2.2, 2.3, 2.4, 2.5], series: [
        { name: 'Snappy: 80 up, 120 down', y: [0.0, 8.0, 8.0, 8.0, 8.0, 8.0, 8.0, 8.0, 8.0, 8.0, 8.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0] },
        { name: 'Weighty: 20 up, 25 down', y: [0.0, 2.0, 4.0, 6.0, 8.0, 8.0, 8.0, 8.0, 8.0, 8.0, 8.0, 5.5, 3.0, 0.5, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0] },
        { name: 'Icy: 8 up, 4 down', y: [0.0, 0.8, 1.6, 2.4, 3.2, 4.0, 4.8, 5.6, 6.4, 7.2, 8.0, 7.6, 7.2, 6.8, 6.4, 6.0, 5.6, 5.2, 4.8, 4.4, 4.0, 3.6, 3.2, 2.8, 2.4, 2.0] }
      ], xLabel: 'Time (s)', yLabel: 'Speed (m/s)' }, after: `Snappy reaches 8 m/s within a tenth of a second and stops as fast; weighty takes 0.4 s each way; icy needs the whole second to get going and is still sliding at 2 m/s a second and a half after the stick was let go. Numbers from tools/charts/run_accel.py.` },
      { type: 'text', title: 'Jumping and gravity', md: `A CharacterController has no gravity of its own, so the script keeps a vertical speed, takes gravity × Δt off it every frame, and sets it to the jump speed when a jump starts. For a jump that rises a chosen height:

$$ jump speed = √(2 × g × height) $$
:::where
g — the strength of gravity the script uses, in m/s², a positive number
height — how high the jump should rise, in metres
:::

Two touches that most platformers add:

- **Variable jump height**: if the button is released while the character still rises, cut the upward speed, for example in half, so that a tap gives a hop and a hold a full jump.
- **Heavier falls**: use stronger gravity while falling, so that the jump rises gently and comes down fast, as in [the 2D physics lesson](#/concept/physics-2d).` },
      { type: 'text', title: 'Forgiveness: coyote time and jump buffering', md: `Players press jump a little too early or a little too late all the time, and a controller that demands frame-perfect timing feels broken. Two timers fix it:

- **Coyote time**: for a short time after running off a ledge, jumping still works, as if the character were still on the ground. The name comes from the cartoon coyote who runs off cliffs and only falls once he looks down.
- **Jump buffering**: a press made a short time before landing is remembered, and the jump happens on the frame the character lands.

Each needs one timer: the time since the character was last on the ground, and the time since jump was pressed. A jump starts when both are inside their windows. Then both are cleared, so that one press cannot jump twice and coyote time cannot become a second jump in mid-air. A tenth of a second or so is a common starting point for both windows; tune them by playing.` },
      { type: 'code', title: 'Which presses jump?', md: `The feet leave a ledge at 1.00 s and land on a lower floor at 1.60 s. Coyote time is 0.1 s and the jump buffer 0.12 s. Five moments to press jump:`, code: `coyote, buffer = 0.10, 0.12            # seconds of forgiveness
left_ground, landed = 1.00, 1.60       # the feet leave a ledge at 1.00 s and land again at 1.60 s
for press in [0.95, 1.06, 1.15, 1.40, 1.52]:
    if press <= left_ground:
        result = "jumps: still on the ground"
    elif press - left_ground <= coyote:
        result = "jumps: within coyote time"
    elif landed - press <= buffer:
        result = "jumps on landing: the press was buffered"
    else:
        result = "nothing: too late for coyote time, too early for the buffer"
    print(f"jump pressed at {press:.2f} s: {result}")`, after: `At 1.06 s the feet have been off the ledge for 0.06 s, inside the coyote window, so the jump still works. At 1.15 and 1.40 s the character is plainly in the air and nothing happens, which is right: forgiveness should cover near misses, not grant a free jump in mid-air. The press at 1.52 s comes 0.08 s before landing, so it is buffered and the jump fires on the landing frame.`, predict: { type: 'mcq', q: 'Coyote time is 0.1 s and the jump buffer 0.12 s. The feet leave a ledge at 1.00 s and land at 1.60 s. The player presses jump at 1.52 s. What happens?', options: ['The character jumps as it lands, at 1.60 s', 'The character jumps at 1.52 s, in mid-air', 'Nothing: the press came while in the air', 'The character jumps twice'], answer: 0, explain: '1.60 − 1.52 = 0.08 s, inside the 0.12 s buffer, so the press waits and the jump starts on the landing frame.', expect: ['jump pressed at 1.52 s: jumps on landing: the press was buffered'] } },
      { type: 'demo', title: 'Try the windows', md: `Choose when jump is pressed, measured from the moment the character runs off the ledge, and how long the two windows last. The path shows what happens.`, demo: 'jump-forgiveness' },
      { type: 'code', title: 'A controller with forgiveness', lang: 'csharp', run: false, md: `A CharacterController moved with the project-wide Move and Jump actions of the Input System package, with acceleration, a jump of a chosen height, variable jump height, coyote time and jump buffering. The stick moves the character along the world's x and z axes; a camera-relative version turns the target by the camera's yaw first.`, code: `using UnityEngine;
using UnityEngine.InputSystem;

[RequireComponent(typeof(CharacterController))]
public class PlayerController : MonoBehaviour
{
    [SerializeField] float topSpeed = 8f;            // m/s
    [SerializeField] float acceleration = 60f;       // m/s², while the stick is held
    [SerializeField] float deceleration = 80f;       // m/s², after it is let go
    [SerializeField] float jumpHeight = 1.5f;        // m
    [SerializeField] float gravity = 25f;            // m/s², stronger than real gravity for a snappier jump
    [SerializeField] float coyoteTime = 0.1f;        // s after leaving the ground that a jump still works
    [SerializeField] float jumpBuffer = 0.1f;        // s before landing that a press is remembered

    CharacterController controller;
    InputAction move, jump;
    Vector3 run;                                     // horizontal velocity, m/s
    float vertical;                                  // vertical speed, m/s
    float sinceGrounded = float.PositiveInfinity, sincePressed = float.PositiveInfinity;

    void Awake()
    {
        controller = GetComponent<CharacterController>();
        move = InputSystem.actions.FindAction("Move");
        jump = InputSystem.actions.FindAction("Jump");
    }

    void Update()
    {
        float dt = Time.deltaTime;
        Vector2 stick = move.ReadValue<Vector2>();
        Vector3 target = new Vector3(stick.x, 0f, stick.y) * topSpeed;
        float rate = stick.sqrMagnitude > 0.01f ? acceleration : deceleration;
        run = Vector3.MoveTowards(run, target, rate * dt);

        sinceGrounded = controller.isGrounded ? 0f : sinceGrounded + dt;
        sincePressed = jump.WasPressedThisFrame() ? 0f : sincePressed + dt;

        if (sinceGrounded <= coyoteTime && sincePressed <= jumpBuffer)
        {
            vertical = Mathf.Sqrt(2f * gravity * jumpHeight);        // the speed that rises jumpHeight
            sinceGrounded = sincePressed = float.PositiveInfinity;     // one press, one jump
        }
        else if (controller.isGrounded && vertical < 0f)
        {
            vertical = -2f;                                          // keep pressing down, so isGrounded stays true
        }
        if (jump.WasReleasedThisFrame() && vertical > 0f) vertical *= 0.5f;   // a tap gives a lower jump
        vertical -= gravity * dt;

        controller.Move((run + Vector3.up * vertical) * dt);         // one Move with the whole frame's motion
    }
}` },
      { type: 'check', question: { type: 'mcq', q: 'While the character stands still on flat ground, isGrounded keeps switching between true and false, and some jump presses are lost. What is the usual cause?', options: ['The script stops moving down while grounded, so some Move calls never touch the ground', 'The Slope Limit is too high', 'The Step Offset is 0', 'The capsule needs a Rigidbody as well'], answer: 0, explain: 'isGrounded reports whether the last Move touched the ground below. Keeping a small downward speed while standing makes every Move press against the floor.' } }
    ],
    when: `- Use a CharacterController for most player characters: it climbs steps and slopes, slides along walls and never gets knocked over.
- Use a Rigidbody when the character should be thrown by explosions and pushed by other bodies, and for vehicles and rolling balls.
- Add coyote time and jump buffering to every game with jumps; start around a tenth of a second each and tune by playing.`,
    pitfalls: `- Setting the velocity straight from the stick, so the character starts and stops instantly and feels stiff.
- Moving the character with transform.position, which ignores walls; call Move.
- Calling Move several times a frame, or passing it a velocity instead of velocity × Time.deltaTime.
- Letting the vertical speed keep growing while grounded, so the character drops at huge speed when it walks off a ledge.
- Coyote time that still works after a jump, which gives a free double jump; clear the timer when a jump starts.
- Putting a CharacterController and a non-kinematic Rigidbody on the same object.`,
    takeaways: [
      'A CharacterController moves only through Move, slides along walls and climbs steps; a Rigidbody is moved by physics.',
      'Move the speed towards its target by a × Δt: top / a to reach full speed, about top² / (2 × deceleration) to stop.',
      'A jump speed of √(2 g h) rises h metres; cutting it when the button is released gives variable jump height.',
      'Coyote time and jump buffering forgive late and early presses; clear both timers when a jump starts.'
    ],
    quiz: [
      { type: 'fill', q: 'A character accelerates at 40 m/s² to a top speed of 10 m/s. How many seconds does it take to reach top speed?', answer: ['0.25', '.25'], explain: 'top / a = 10 / 40 = 0.25 s.' },
      { type: 'mcq', q: 'What does coyote time allow?', options: ['Jumping for a short time after running off a ledge', 'Jumping again in mid-air at any time', 'Running faster downhill', 'Jumping on landing after pressing just before it'], answer: 0, explain: 'The last option is jump buffering, coyote time\'s partner.' },
      { type: 'tf', q: 'CharacterController.Move applies gravity for you.', answer: false, explain: 'Move does not use gravity: the script adds it to its own vertical speed. SimpleMove applies gravity, but it cannot jump.' },
      { type: 'mcq', q: 'Explosions must throw the player character across the room. Which setup fits?', options: ['A Rigidbody with a collider', 'A CharacterController on its own', 'A Box Collider with Is Trigger ticked', 'No collider at all'], answer: 0, explain: 'A Rigidbody responds to forces such as AddExplosionForce; a CharacterController does not react to forces.' },
      { type: 'order', q: 'Put the steps of one frame of the lesson\'s PlayerController in order.', items: ['Read the Move action', 'Move the run velocity towards the target', 'Update the coyote and buffer timers', 'Start a jump if both timers are inside their windows', 'Take gravity × Δt off the vertical speed', 'Call controller.Move once with the whole motion'], explain: 'Input first, then the run, then the timers and the jump, then gravity, and a single Move at the end.' },
      { type: 'multi', q: 'A playtester says the jump feels unfair: presses seem to be ignored. Which changes forgive their timing? Select all that apply.', options: ['Add a tenth of a second of coyote time', 'Buffer jump presses made just before landing', 'Raise the top speed', 'Double the gravity'], answer: [0, 1], explain: 'Coyote time covers late presses and buffering covers early ones. Speed and gravity change the feel, not the timing windows.' }
    ],
    problems: [
      {
        id: 'jump-frames',
        title: 'Which Frames Jump?',
        difficulty: 'medium',
        prompt: `A platformer runs at a fixed frame rate. For each frame you know whether the character is on the ground and whether jump was pressed on that frame. Write \`jump_frames(grounded, pressed, coyote, buffer)\` that returns the list of frames on which a jump starts.

- \`grounded\` and \`pressed\` are lists of the same length, one entry per frame, each True or False (1 and 0 work too).
- \`coyote\` is how many frames after the last grounded frame a jump is still allowed: 0 means only on grounded frames.
- \`buffer\` is how many frames a press keeps waiting: 0 means it only counts on its own frame.
- A jump starts on frame f when an unused press was made at most \`buffer\` frames before f, and the character was on the ground at most \`coyote\` frames before f (0 when it is grounded on f itself).
- A jump uses up the press, and uses up the ground too: the next jump needs a new press and a new grounded frame.

Example: \`jump_frames([1, 1, 1, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 1, 0, 0], 3, 0)\` returns \`[5]\`: the press comes 3 frames after the last grounded frame, inside a coyote window of 3.`,
        starter: `def jump_frames(grounded, pressed, coyote, buffer):
    return [f for f in range(len(grounded)) if grounded[f] and pressed[f]]     # no forgiveness at all`,
        solution: `def jump_frames(grounded, pressed, coyote, buffer):
    jumps = []
    since_ground = None          # frames since the last grounded frame, or None
    since_press = None           # frames since an unused press, or None
    for frame in range(len(grounded)):
        if grounded[frame]:
            since_ground = 0
        elif since_ground is not None:
            since_ground += 1
        if pressed[frame]:
            since_press = 0
        elif since_press is not None:
            since_press += 1
        if since_ground is not None and since_ground > coyote:
            since_ground = None
        if since_press is not None and since_press > buffer:
            since_press = None
        if since_ground is not None and since_press is not None:
            jumps.append(frame)
            since_ground = None
            since_press = None
    return jumps`,
        hints: ['Keep two counters as you walk through the frames: frames since the last grounded frame, and frames since an unused press. Use None for nothing waiting.', 'After a jump, set both counters to None, so that neither the same press nor the same stretch of ground can start a second jump.'],
        explain: `This is the lesson's PlayerController counted in frames instead of seconds. Counting frames is simple and exact at a fixed frame rate; a Unity script counts seconds with Time.deltaTime instead, so that the windows last as long at 30 frames per second as at 144. Using up both counters when a jump starts is what keeps forgiveness from turning into a double jump.`,
        tests: [
          { call: 'jump_frames([1, 1, 1, 1], [0, 0, 1, 0], 0, 0)', expect: '[2]' },
          { call: 'jump_frames([1, 1, 1, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 1, 0, 0], 3, 0)', expect: '[5]' },
          { call: 'jump_frames([0, 0, 0, 0, 1, 1], [0, 1, 0, 0, 0, 0], 0, 3)', expect: '[4]' },
          { name: 'too late for coyote time', call: 'jump_frames([1, 1, 1, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 1, 0, 0], 2, 0)', expect: '[]', hidden: true },
          { name: 'a buffered press that expires', call: 'jump_frames([0, 0, 0, 0, 1, 1], [0, 1, 0, 0, 0, 0], 0, 2)', expect: '[]', hidden: true },
          { name: 'no second jump from coyote time', call: 'jump_frames([1, 0, 0, 0, 0], [1, 0, 1, 0, 0], 3, 0)', expect: '[0]', hidden: true },
          { name: 'both windows in one run', call: 'jump_frames([1, 0, 0, 0, 0, 0, 1, 1], [0, 0, 1, 0, 1, 0, 0, 0], 2, 2)', expect: '[2, 6]', hidden: true },
          { name: 'no frames', call: 'jump_frames([], [], 5, 5)', expect: '[]', hidden: true }
        ]
      }
    ],
    refs: [
      { title: 'Character Controller component reference (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/class-CharacterController.html' },
      { title: 'CharacterController.Move (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/CharacterController.Move.html' },
      { title: 'CharacterController.isGrounded (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/CharacterController-isGrounded.html' },
      { title: 'CharacterController.OnControllerColliderHit (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/CharacterController.OnControllerColliderHit.html' },
      { title: 'Vector3.MoveTowards (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/Vector3.MoveTowards.html' }
    ]
  },
  // =====================================================================================
  {
    id: 'cameras-cinemachine',
    branch: 'play',
    title: 'Cameras and Cinemachine',
    short: 'Cameras',
    level: 2,
    minutes: 40,
    prereqs: ['transforms-hierarchy', 'interpolation-easing'],
    tags: ['camera', 'Camera', 'Field of View', 'Orthographic Size', 'perspective', 'orthographic', 'follow camera', 'LateUpdate', 'smoothing', 'dead zone', 'look-ahead', 'Cinemachine', 'CinemachineCamera', 'CinemachineBrain', 'Position Composer', 'Rotation Composer', 'priority', 'blend', 'camera shake'],
    summary: "Show the player the right part of the world, and follow them smoothly as they move. You will work out how much a camera shows, write a follow camera that never jerks, and set up camera shots with Cinemachine, Unity's camera package.",
    why: `Players notice a bad camera at once:

- one that jerks with every step makes them feel ill;
- one that lags too far behind hides what is coming;
- one that swings unexpectedly breaks their sense of direction.

Most camera trouble comes down to three numbers: how much of the world is in view, how quickly the camera catches up, and how far the player can move before it does. Cinemachine exposes exactly these numbers, and understanding them lets you set them on purpose.`,
    objectives: [
      'Choose a projection and work out how much of the world a camera shows',
      'Write a follow camera in LateUpdate with frame-rate independent smoothing, a dead zone and look-ahead',
      'Set up Cinemachine 3 shots with a tracking target, a composer, priorities and blends'
    ],
    sections: [
      { type: 'text', title: 'What a camera shows', md: `A Camera component draws the scene from its position, looking along its forward axis, the blue z axis. Its **Projection** is one of two:

- **Perspective**: distant things look smaller, as in most 3D games. **Field of View** is the vertical angle of the view, 60 degrees by default.
- **Orthographic**: no perspective, as in most 2D games. **Size** is half the height of the view in world units, so Size 5 shows 10 units from bottom to top.

How much fits across depends on the screen's aspect ratio, its width divided by its height, such as 16 / 9:

$$ height = 2 × distance × tan(FOV / 2)    width = height × aspect $$
:::where
height — how many units fit from the bottom to the top of the view, at that distance from a perspective camera
distance — how far in front of the camera, in world units
FOV — the Field of View, in degrees
width — how many units fit across
aspect — the screen's width divided by its height
:::

An orthographic view is 2 × Size units tall at every distance. **Clipping Planes** set the nearest and furthest distances that are drawn at all.` },
      { type: 'code', title: 'Fitting an arena and a pixel-art screen', md: `How far back must a 60 degree camera stand to show a 20 m wide arena on a 16:9 screen? And which orthographic Size suits a pixel-art game drawn at 16 pixels per unit, 360 pixels tall?`, code: `import math

aspect = 16 / 9
fov = 60                                     # Field of View: vertical, in degrees
width = 20.0                                 # the arena must fit across the screen
height = width / aspect
distance = height / 2 / math.tan(math.radians(fov / 2))
print(f"perspective, FOV {fov}: a {width:.0f} m wide view needs the camera {distance:.2f} m away")

pixels_per_unit, screen_height = 16, 360     # pixel art drawn 360 pixels tall
size = screen_height / (2 * pixels_per_unit) # Orthographic Size is half the view's height
print(f"orthographic: Size {size} shows {2 * size} x {2 * size * aspect:.1f} units")`, after: `At 9.74 m the view is 20 m wide and 11.25 m tall.

For pixel art, Size = pixels tall / (2 × pixels per unit), 11.25 here, shows 22.5 units from bottom to top. Every sprite pixel then covers a whole number of screen pixels when the screen is 720, 1080 or 1440 pixels tall: 2, 3 or 4 of them.`, predict: { type: 'mcq', q: 'A perspective camera with a Field of View of 60 degrees must show a 20 m wide arena on a 16:9 screen. Roughly how far from the arena must it be?', options: ['About 9.7 m', 'About 20 m', 'About 5.6 m', 'About 17.3 m'], answer: 0, explain: 'The view must be 20 / (16 / 9) = 11.25 m tall, and 11.25 / 2 / tan(30°) ≈ 9.74 m.', expect: ['a 20 m wide view needs the camera 9.74 m away'] } },
      { type: 'text', title: 'Following in LateUpdate', md: `A follow camera must move after the player has moved. Otherwise it draws the player where they were a moment ago, and the player seems to jitter. **LateUpdate** runs after every Update of the frame, so the camera reads the player's final position there.

Snapping straight to the target is rigid. The smoothing from [the interpolation lesson](#/concept/interpolation-easing) eases the camera towards it at any frame rate:

$$ camera = target + (camera − target) × exp(−k × Δt) $$
:::where
camera — the camera's position along one axis
target — where the camera wants to be: the player's position plus an offset
k — the sharpness, per second: higher catches up faster
Δt — the frame time, Time.deltaTime
:::

Smoothing has a price. A camera chasing a player who runs at a steady speed v settles about v / k behind. So the player drifts ahead of the centre of the screen, and sees less of what is in front of them: exactly what they need to see.` },
      { type: 'code', title: 'How far a smoothed camera trails', md: `A player runs at 6 m/s for three seconds, followed by a camera with three sharpness values, at 60 frames per second.`, code: `import math

speed, dt = 6.0, 1 / 60                      # the player runs at 6 m/s; 60 frames per second
for k in [2.0, 5.0, 10.0]:
    target = cam = 0.0
    for frame in range(180):                 # three seconds
        target += speed * dt
        cam = target + (cam - target) * math.exp(-k * dt)
    print(f"sharpness {k:4.1f}: the camera trails by {target - cam:.2f} m (speed / sharpness = {speed / k:.2f})")`, after: `The gap settles close to speed / sharpness: almost 3 m with a sharpness of 2, about half a metre with 10. It stays a little under that, because frames are not infinitely short.

**Look-ahead** turns the error around. Aim the camera at a point ahead of the player, such as the player's velocity times a fraction of a second, so that more of what is coming is in view.`, predict: { type: 'mcq', q: 'A player runs at 6 m/s and the camera smooths with a sharpness of 5 per second. Roughly how far behind does the camera settle?', options: ['About 1.2 m', 'About 6 m', 'About 0.2 m', 'It catches up completely'], answer: 0, explain: 'At a steady speed v the gap settles near v / k = 6 / 5 = 1.2 m.', expect: ['sharpness  5.0: the camera trails by 1.15 m (speed / sharpness = 1.20)'] } },
      { type: 'text', title: 'Dead zones', md: `A camera that follows every small movement makes the whole screen jiggle, with every hop and every turn on the spot.

A **dead zone** is a box around the camera's focus. Inside it, the player moves freely while the camera stays still. When the player pushes past an edge, the camera moves just enough to keep them on that edge.

Platformers often use a tall dead zone, so that ordinary jumps do not move the camera up and down. Cinemachine adds a **soft zone** around it, where the camera catches up gradually instead of at once.` },
      { type: 'demo', title: 'Follow a runner', md: `A player runs right, stops, hops twice and runs back. Change the dead zone and the smoothing, and move through the run.`, demo: 'camera-follow' },
      { type: 'code', title: 'A platformer camera', lang: 'csharp', run: false, md: `A side-view camera with a dead zone, look-ahead and frame-rate independent smoothing, in LateUpdate. It works with either input system, because it reads only the target's position.`, code: `using UnityEngine;

public class PlatformerCamera : MonoBehaviour
{
    [SerializeField] Transform target;
    [SerializeField] Vector2 deadZone = new Vector2(1.5f, 2f);   // half width and half height, in world units
    [SerializeField] float sharpness = 8f;                        // per second: higher catches up faster
    [SerializeField] float lookAhead = 0.3f;                      // seconds of the target's motion to show ahead
    Vector3 focus, lastTargetPosition;

    void Start() => focus = lastTargetPosition = target.position;

    void LateUpdate()                                             // after the target has moved this frame
    {
        float dt = Time.deltaTime;
        if (dt <= 0f) return;                                     // paused
        Vector3 p = target.position;
        Vector3 velocity = (p - lastTargetPosition) / dt;
        lastTargetPosition = p;

        // Move the focus only as far as needed to keep the target inside the dead zone.
        if (p.x > focus.x + deadZone.x) focus.x = p.x - deadZone.x;
        else if (p.x < focus.x - deadZone.x) focus.x = p.x + deadZone.x;
        if (p.y > focus.y + deadZone.y) focus.y = p.y - deadZone.y;
        else if (p.y < focus.y - deadZone.y) focus.y = p.y + deadZone.y;

        Vector3 wanted = focus + Vector3.right * velocity.x * lookAhead;
        wanted.z = transform.position.z;                          // keep the camera's own depth
        float keep = Mathf.Exp(-sharpness * dt);                  // the fraction of the gap left after this frame
        transform.position = Vector3.Lerp(wanted, transform.position, keep);
    }
}` },
      { type: 'image', title: 'The platformer camera in the Inspector', src: 'assets/images/unity/cameras-platformer-camera.png', alt: "The Game view showing a tilemap level and its hero through an orthographic camera, next to the Main Camera's Inspector: Projection Orthographic with Size 5, Clipping Planes 0.3 and 1000, an Audio Listener, and the Platformer Camera script with Target Hero, Dead Zone 1.5 and 2, Sharpness 8 and Look Ahead 0.3.", after: `The level from [the tilemaps lesson](#/concept/sprites-tilemaps) through an orthographic camera of Size 5: 10 units from the bottom of the view to the top. The Platformer Camera script sits on the Main Camera with the hero as its target. The Audio Listener on the same object is the ear from [the audio lesson](#/concept/audio), so the player hears the world from where the camera is.` },
      { type: 'text', title: 'Cinemachine 3', md: `Cinemachine is Unity's camera package: install **Cinemachine** from the Package Manager (com.unity.cinemachine, version 3.1 for Unity 6.4). With it, you no longer move the camera yourself:

- you place **CinemachineCamera** objects, each a description of a shot;
- a **CinemachineBrain** on the Main Camera follows the live shot every frame, and blends from one shot to the next.

The parts of a shot:

- **GameObject > Cinemachine > Cinemachine Camera** creates a shot, and adds a Brain to the Main Camera if it has none. From then on the Brain owns the camera's position, rotation and lens.
- **Tracking Target** is the object the shot follows and looks at.
- **Position Control** sets how the shot moves:
  - **Follow** keeps a fixed offset;
  - **Orbital Follow** and **Third Person Follow** circle the target, turning the shot with the rotations of [the quaternions lesson](#/concept/rotations-quaternions);
  - **Position Composer** keeps the target at a chosen point of the screen, with a Dead Zone, a soft zone crossed with Damping, and Lookahead Time.
- **Rotation Control** sets how it turns: **Rotation Composer** keeps the target at a point of the screen with the same zones, and **Hard Look At** keeps it centred.
- **Noise** shakes the shot from a noise profile, with **Basic Multi Channel Perlin**.

Only one shot is live at a time: the enabled one with the highest **Priority**, and among equals, the one enabled most recently. Enabling a shot, raising its priority or calling \`Prioritize()\` makes the Brain blend to it. The blend is the shot's Default Blend, or a custom blend set for that pair of shots.

Cinemachine 3 renamed much of version 2: its namespace is Unity.Cinemachine, and CinemachineCamera replaces CinemachineVirtualCamera.` },
      { type: 'code', title: 'Switching shots by room', lang: 'csharp', run: false, md: `A trigger around a room hands the view to a shot that frames the room, and back to the follow shot when the player leaves. It needs the Cinemachine 3 package.`, code: `using UnityEngine;
using Unity.Cinemachine;

public class CameraZone : MonoBehaviour                  // on a trigger collider around a room
{
    [SerializeField] CinemachineCamera roomShot;         // frames the whole room
    [SerializeField] CinemachineCamera followShot;       // follows the player everywhere else

    void OnTriggerEnter(Collider other)
    {
        if (other.CompareTag("Player")) roomShot.Prioritize();      // the Brain blends to the room's shot
    }

    void OnTriggerExit(Collider other)
    {
        if (other.CompareTag("Player")) followShot.Prioritize();    // and back again
    }
}` },
      { type: 'check', question: { type: 'mcq', q: 'A follow camera moves towards the player in Update, and the player also moves in Update. The player jitters on screen. What is the usual fix?', options: ['Move the camera in LateUpdate, after the player has moved', 'Move the camera in Awake', 'Raise the camera\'s Field of View', 'Lower the frame rate'], answer: 0, explain: 'In Update the camera may run before the player and read last frame\'s position. LateUpdate runs after every Update.' } }
    ],
    when: `- Use an orthographic camera for 2D and many top-down games, and a perspective camera for 3D.
- Write a small follow script when one simple camera is enough; use Cinemachine when there are several shots, blends, shake or orbiting cameras.
- Give side-scrollers a dead zone and some look-ahead, and keep the smoothing frame-rate independent.`,
    pitfalls: `- Moving the camera in Update, before the player has moved, so that the player jitters on screen.
- Lerping a fixed fraction every frame, which follows faster at higher frame rates.
- Heavy smoothing on a fast character, which leaves the player near the edge of the screen they are running towards.
- Making the camera a child of the player, so that it turns and bobs with every animation.
- Adding a second camera with its own Audio Listener or Cinemachine Brain.
- Mixing Cinemachine 2 and 3: version 3 uses the namespace Unity.Cinemachine and CinemachineCamera instead of CinemachineVirtualCamera.`,
    takeaways: [
      'A perspective camera shows 2 × d × tan(FOV / 2) units tall at distance d; an orthographic one shows 2 × Size.',
      'Follow in LateUpdate with a smoothing fraction of exp(−k Δt); a steady runner is followed about v / k behind.',
      'A dead zone leaves small movements alone; look-ahead shows what is coming.',
      'Cinemachine: CinemachineCamera shots, chosen by priority and blended by the CinemachineBrain on the real camera.'
    ],
    quiz: [
      { type: 'fill', q: 'An orthographic camera has Size 5. How many world units tall is its view?', answer: ['10'], explain: 'Size is half the height of the view: 2 × 5 = 10 units.' },
      { type: 'mcq', q: 'Why does a follow camera move in LateUpdate?', options: ['It runs after every Update, so the target has already moved this frame', 'It runs more often than Update', 'It is the only method that can move a camera', 'It runs before the physics step'], answer: 0, explain: 'Reading the target after it has moved keeps the two in step, so the target does not jitter on screen.' },
      { type: 'mcq', q: 'Two CinemachineCameras are enabled, with priorities 10 and 20. Which one does the Brain show?', options: ['The one with priority 20', 'The one with priority 10', 'The one enabled first', 'Both, side by side'], answer: 0, explain: 'The highest priority wins; among equal priorities, the most recently enabled.' },
      { type: 'tf', q: 'While the target stays inside the dead zone, the camera does not move.', answer: true, explain: 'That is the point of a dead zone: small movements, such as hops, leave the view still.' },
      { type: 'mcq', q: 'A camera smoothed with a sharpness of 4 follows a player running at 8 m/s. About how far behind does it settle?', options: ['About 2 m', 'About 32 m', 'About 0.5 m', 'About 4 m'], answer: 0, explain: 'v / k = 8 / 4 = 2 m.' },
      { type: 'match', q: 'Match each Cinemachine part to its job.', pairs: [['CinemachineBrain', 'Drives the real camera and blends between shots'], ['CinemachineCamera', 'Describes one shot'], ['Position Composer', 'Keeps the target at a point of the screen'], ['Basic Multi Channel Perlin', 'Adds noise for camera shake']], explain: 'The Brain sits on the real camera; each shot is a CinemachineCamera with procedural components such as the composers and noise.' }
    ],
    problems: [
      {
        id: 'dead-zone-camera',
        title: 'A Camera with a Dead Zone',
        difficulty: 'easy',
        prompt: `Write \`camera_track(targets, half_size, start=(0.0, 0.0))\` that follows a target with a dead zone, the way the lesson's PlatformerCamera moves its focus, without smoothing.

- \`targets\` lists the target's positions, one \`(x, y)\` per frame.
- \`half_size\` is \`(hx, hy)\`: the target may be up to \`hx\` from the camera along x, and \`hy\` along y, without the camera moving.
- When the target is further away than that along an axis, the camera moves along that axis just enough to put the target on the edge of the dead zone. Each axis is handled on its own.
- \`start\` is where the camera begins. Return the list of camera positions, one \`(x, y)\` per frame, after each move.

Example: \`camera_track([(1, 0), (3, 0), (2, 0)], (2, 1))\` returns \`[(0, 0), (1, 0), (1, 0)]\`: the first move stays inside the dead zone, the second pushes the camera 1 to the right, and the third goes back inside.`,
        starter: `def camera_track(targets, half_size, start=(0.0, 0.0)):
    return [(tx, ty) for tx, ty in targets]       # glued to the target: no dead zone`,
        solution: `def camera_track(targets, half_size, start=(0.0, 0.0)):
    x, y = start
    hx, hy = half_size
    out = []
    for tx, ty in targets:
        if tx > x + hx:
            x = tx - hx
        elif tx < x - hx:
            x = tx + hx
        if ty > y + hy:
            y = ty - hy
        elif ty < y - hy:
            y = ty + hy
        out.append((x, y))
    return out`,
        hints: ['Keep the camera\'s x and y in two variables, and update each with its own if and elif.', 'If tx > x + hx, the camera must move to tx - hx, so that the target sits on the right edge.'],
        explain: `The camera moves exactly as far as the target pushes past an edge, so the target never leaves the dead zone, and a target that comes to rest stays off centre. Cinemachine's Position Composer works the same way with its Dead Zone, measured as a fraction of the screen, and its Damping spreads each of these moves over several frames.`,
        tests: [
          { call: 'camera_track([(1, 0), (3, 0), (2, 0)], (2, 1))', expect: '[(0, 0), (1, 0), (1, 0)]' },
          { call: 'camera_track([(0, 2.5), (0, 0.5)], (2, 1))', expect: '[(0, 1.5), (0, 1.5)]' },
          { call: 'camera_track([(-5, -3)], (2, 1))', expect: '[(-3, -2)]' },
          { name: 'no dead zone', call: 'camera_track([(4, 0), (5, 0), (1, 0)], (0, 0), start=(4, 0))', expect: '[(4, 0), (5, 0), (1, 0)]', hidden: true },
          { name: 'a different start', call: 'camera_track([(10, 4), (9, 4), (6, 4), (5, 1)], (3, 2), start=(2, 0))', expect: '[(7, 2), (7, 2), (7, 2), (7, 2)]', hidden: true },
          { name: 'no frames', call: 'camera_track([], (1, 1))', expect: '[]', hidden: true }
        ]
      }
    ],
    refs: [
      { title: 'Introduction to cameras (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/CamerasOverview.html' },
      { title: 'MonoBehaviour.LateUpdate (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/MonoBehaviour.LateUpdate.html' },
      { title: 'Cinemachine 3.1 manual', url: 'https://docs.unity3d.com/Packages/com.unity.cinemachine@3.1/manual/index.html' },
      { title: 'Set up a basic Cinemachine environment (Cinemachine manual)', url: 'https://docs.unity3d.com/Packages/com.unity.cinemachine@3.1/manual/setup-cinemachine-environment.html' },
      { title: 'Cinemachine Camera component (Cinemachine manual)', url: 'https://docs.unity3d.com/Packages/com.unity.cinemachine@3.1/manual/CinemachineCamera.html' },
      { title: 'Position Composer (Cinemachine manual)', url: 'https://docs.unity3d.com/Packages/com.unity.cinemachine@3.1/manual/CinemachinePositionComposer.html' },
      { title: 'Cinemachine Brain component (Cinemachine manual)', url: 'https://docs.unity3d.com/Packages/com.unity.cinemachine@3.1/manual/CinemachineBrain.html' }
    ]
  },
  // =====================================================================================
  {
    id: 'ui-basics',
    branch: 'play',
    title: 'UI: HUD and Menus',
    short: 'UI',
    level: 2,
    minutes: 40,
    prereqs: ['scenes', 'cs-events'],
    tags: ['UI', 'uGUI', 'Canvas', 'Render Mode', 'Canvas Scaler', 'Rect Transform', 'anchors', 'pivot', 'TextMeshPro', 'TMP_Text', 'Button', 'onClick', 'Image', 'fillAmount', 'health bar', 'EventSystem', 'HUD', 'pause menu'],
    summary: "Build a game's on-screen interface, such as a health bar, a score and a pause menu, that stays in place on any screen. You will pin each element to its part of the screen, scale the whole interface for the screen's size, and connect buttons and bars to the game.",
    why: `Every game needs some UI (user interface: what is drawn over the game for the player to read or click), such as health, score, a pause menu or settings. The UI must:

- stay readable and in place on a phone, a 4K monitor and an ultrawide screen;
- react to the game, without the game depending on it.

Pinning each element to its edge of the screen, and scaling the whole UI for the screen, solve the first problem. The events from the C# lessons solve the second, so the UI can change without touching the player's code.`,
    objectives: [
      'Build a HUD on a Canvas, and anchor each element so that it stays in place on any screen size',
      'Scale the UI for different screens with the Canvas Scaler, and compute its scale factor',
      'Connect buttons, text and a health bar to game code through onClick and events'
    ],
    sections: [
      { type: 'text', title: 'The Canvas', md: `Unity UI, also called uGUI, draws menus and the **HUD** (heads-up display: health, score and the like). UI elements live under a **Canvas**, the GameObject that holds and draws them.

**GameObject > UI** creates elements such as Text - TextMeshPro, Button, Image or Slider. If the scene has no Canvas yet, it adds one, together with an **EventSystem**, which delivers clicks, touches and keys to the UI. In a project that uses the Input System package, the EventSystem gets an **Input System UI Input Module**.

The first TextMeshPro element in a project opens the TMP Importer. **Import TMP Essentials** copies the fonts and shaders that TextMeshPro needs into the project.

The Canvas's **Render Mode** decides where it is drawn:

| Render Mode | Drawn | Used for |
| --- | --- | --- |
| Screen Space - Overlay | on top of everything, at the size of the screen | most HUDs and menus |
| Screen Space - Camera | at a distance in front of a chosen camera | UI that post-processing should affect |
| World Space | as a flat object in the scene | health bars above enemies, screens inside the world |

Elements are drawn in Hierarchy order: the lower one in the list is drawn on top.` },
      { type: 'text', title: 'Anchors and the Rect Transform', md: `UI elements have a **Rect Transform** instead of a Transform: a rectangle placed relative to its parent. Its **anchors** are two points, Min and Max. Each is given as fractions of the parent's size, measured from the parent's bottom-left corner: (0, 0) is the bottom-left, (1, 1) the top-right.

- **Anchors together** pin the element to one point of the parent. A score anchored to the top-right corner stays the same distance from that corner on any screen. **Pos X** and **Pos Y** are then the offset from the anchor to the element's **pivot** (the point of the element that its position refers to), and **Width** and **Height** are its size.
- **Anchors apart** stretch the element with the parent. A bar anchored from (0, 0) to (1, 0) runs along the whole bottom edge. The Inspector then shows **Left** and **Right** margins in place of Pos X and Width.

The **Anchor Presets** button at the top-left of the Rect Transform sets the common choices in one click.` },
      { type: 'image', title: 'The Anchor Presets', src: 'assets/images/unity/ui-basics-anchor-presets.png', alt: "The Rect Transform of a TextMeshPro label called Score, anchored top right with Pos X -40, Pos Y -34 and Width 420, with the Anchor Presets popup open: a grid of presets for left, center, right and stretch against top, middle, bottom and stretch, with top right selected and the hints Shift: Also set pivot and Alt: Also set position.", after: `The Score label of the HUD further down, anchored to the top-right corner. Pos X −40 and Pos Y −34 measure from that corner to the label's pivot, which is also at the top right.

Hold **Shift** while picking a preset to move the pivot as well, and **Alt** to move the element onto the anchor too. The stretch presets, on the right and along the bottom, set the anchors apart.` },
      { type: 'demo', title: 'Anchors on two screens', md: `The same HUD on a 16:9 screen and on an ultrawide one.`, demo: 'dg-ui-anchors' },
      { type: 'text', title: 'The Canvas Scaler', md: `Sized in pixels alone, a UI looks tiny on a 4K screen and huge on a small one. The Canvas's **Canvas Scaler** fixes that. With **UI Scale Mode: Scale With Screen Size**, it lays the UI out at a **Reference Resolution**, such as 1920 × 1080, and scales it for the real screen.

When the screen's shape differs from the reference, **Match** chooses what to fit: 0 fits the width, 1 the height, and values between blend the two on a logarithmic scale:

$$ scale = (w / W)^(1 − m) × (h / H)^m $$
:::where
scale — how many times larger than at the reference resolution the UI is drawn
w — the screen's width in pixels
h — the screen's height in pixels
W — the reference width
H — the reference height
m — the Match setting, from 0 (width) to 1 (height)
:::

With m = 0.5, the scale is the geometric mean of the two ratios (the square root of their product). The Canvas Scaler computes the same thing as 2 raised to a blend of base-2 logarithms.` },
      { type: 'code', title: 'The Canvas Scaler on four screens', md: `The scale factor for a 1920 × 1080 reference resolution on four screens, with Match 0, 0.5 and 1.`, code: `import math

ref_w, ref_h = 1920, 1080                    # the Canvas Scaler's Reference Resolution
for w, h in [(1280, 720), (2560, 1440), (2560, 1080), (1024, 768)]:
    scales = []
    for match in [0, 0.5, 1]:
        log_w = math.log2(w / ref_w)
        log_h = math.log2(h / ref_h)
        scales.append(2 ** (log_w + (log_h - log_w) * match))   # blended in log space
    print(f"{w} x {h}: Match 0 {scales[0]:.3f}, Match 0.5 {scales[1]:.3f}, Match 1 {scales[2]:.3f}")`, after: `Screens with the reference's 16:9 shape get the same factor whatever the Match: 0.667 at 1280 × 720 and 1.333 at 2560 × 1440. Only other shapes differ. On the 2560 × 1080 ultrawide:

- matching the height keeps the UI at its reference size, 1.000, and the extra width becomes room at the sides;
- matching the width would draw everything a third larger and leave only 810 reference units of height, so elements may overlap.

Landscape games usually match the height, or use 0.5.`, predict: { type: 'mcq', q: 'The Reference Resolution is 1920 × 1080 and Match is 1 (height). What scale factor does a 2560 × 1080 screen get?', options: ['1.0', '1.333', '1.155', '0.75'], answer: 0, explain: 'Matching the height compares 1080 with 1080: the factor is 1.', expect: ['2560 x 1080: Match 0 1.333, Match 0.5 1.155, Match 1 1.000'] } },
      { type: 'image', title: 'The Canvas and its Canvas Scaler', src: 'assets/images/unity/ui-basics-canvas-scaler.png', alt: "The Inspector of a Canvas: Render Mode Screen Space - Overlay, and a Canvas Scaler set to Scale With Screen Size with a Reference Resolution of 1920 by 1080, Screen Match Mode Match Width Or Height and Match 1, above a Graphic Raycaster. The Rect Transform, driven by the Canvas, shows a width of 2349.96, a height of 1080 and a scale of 0.4685185.", after: `With Match at 1, the canvas is always 1080 units tall, and as wide as the window's shape makes it: 2349.96 units in this wide Game view, drawn at a scale of 0.4685. The Graphic Raycaster is the part that finds which element of this canvas is under a click or a touch.` },
      { type: 'text', title: 'Text, buttons and images', md: `- **Text - TextMeshPro** shows text; in code it is a \`TMP_Text\` from the TMPro namespace. \`SetText("Score: {0}", score)\` puts a number into the text without building a new string each time.
- **Button** has an **On Click ()** list, which is a UnityEvent. Pick an object and one of its methods in the Inspector, or add a listener in code with \`button.onClick.AddListener(Method)\`.
- **Image** draws a sprite (a 2D picture). With **Image Type: Filled**, its **Fill Amount**, from 0 to 1, shows only part of it: horizontally, vertically or around a circle. That makes a health bar, a cooldown clock or a loading ring.

UI that shows the state of the game, such as health or score, should listen for changes instead of checking every frame. The PlayerHealth from [the events lesson](#/concept/cs-events) already raises HealthChanged. The HUD subscribes to it, and the player's code never needs to know that a HUD exists.` },
      { type: 'code', title: 'A HUD with a pause menu', lang: 'csharp', run: false, md: `The HUD listens to PlayerHealth from the events lesson, which also offers \`public int MaxHealth => maxHealth;\`, and wires the pause and resume buttons in code. It needs the uGUI package, which new Unity 6 projects include. It reads no input itself: the EventSystem delivers the clicks.`, code: `using UnityEngine;
using UnityEngine.UI;
using TMPro;

public class Hud : MonoBehaviour
{
    [SerializeField] PlayerHealth player;            // raises HealthChanged when its health changes
    [SerializeField] Image healthFill;               // Image Type: Filled, Fill Method: Horizontal
    [SerializeField] TMP_Text scoreText;
    [SerializeField] GameObject pausePanel;
    [SerializeField] Button pauseButton, resumeButton;

    void OnEnable()
    {
        player.HealthChanged += ShowHealth;
        pauseButton.onClick.AddListener(Pause);
        resumeButton.onClick.AddListener(Resume);
    }

    void OnDisable()
    {
        player.HealthChanged -= ShowHealth;
        pauseButton.onClick.RemoveListener(Pause);
        resumeButton.onClick.RemoveListener(Resume);
    }

    void ShowHealth(int health) => healthFill.fillAmount = (float)health / player.MaxHealth;

    public void ShowScore(int score) => scoreText.SetText("Score: {0}", score);

    void Pause()
    {
        pausePanel.SetActive(true);
        Time.timeScale = 0f;                         // stops time-based movement while the menu is open
    }

    void Resume()
    {
        pausePanel.SetActive(false);
        Time.timeScale = 1f;
    }
}` },
      { type: 'image', title: 'The HUD in the Game view', src: 'assets/images/unity/ui-basics-hud.png', alt: "The Hierarchy listing Main Camera, Directional Light, Player, Canvas, EventSystem and HUD, next to the Game view with a red health bar at the top left, a Pause button at the top centre and the text Score: 1250 at the top right, over the default sky.", after: `The HUD from the script above, anchored as in the diagram of anchors: health to the top-left corner, the pause button to the top centre and the score to the top right. In the Hierarchy:

- the Canvas holds the elements;
- the EventSystem delivers the clicks;
- the Player has the PlayerHealth that the HUD listens to;
- the HUD object holds the Hud script, with its fields pointing at the elements.` },
      { type: 'check', question: { type: 'mcq', q: 'A score label should sit in the top-right corner. It looks right at 1920 × 1080, but on a wider screen it sits left of the corner. Its anchors are at the top-left. What fixes it?', options: ['Anchor it to the top-right corner, with its pivot there and a small negative Pos X', 'Set the Canvas Scaler\'s Match to 1', 'Drag it further right in the Scene view', 'Put it on a World Space canvas'], answer: 0, explain: 'An element keeps its offset from its anchor. Anchored at the top-left, it stays a fixed distance from the left edge, wherever the right edge goes.' } }
    ],
    when: `- Use Screen Space - Overlay for HUDs and menus, and World Space for UI that belongs to objects in the scene.
- Anchor every element to the corner or edge it belongs to, and stretch elements that should grow with the screen.
- Use Scale With Screen Size with your target resolution, and match the height for landscape games.
- Drive the UI from events, so that game code never needs to know which UI exists.`,
    pitfalls: `- Leaving every element anchored at the centre, so that the layout only works at one screen size.
- Constant Pixel Size in a game meant for many screens, which makes the UI tiny on high-resolution displays.
- Deleting the EventSystem, after which no button reacts.
- Rewriting text in Update every frame, which builds new strings and garbage (memory that must be cleaned up later); update it when the value changes.
- Forgetting RemoveListener or -= in OnDisable, so that a destroyed HUD still receives calls.
- An invisible full-screen Image with Raycast Target ticked (the setting that lets an element catch clicks), which blocks clicks on the buttons beneath it.`,
    takeaways: [
      'UI lives under a Canvas, and an EventSystem delivers input to it.',
      'Anchors tie each element to a point or an edge of its parent, so the layout survives any screen shape.',
      'Scale With Screen Size scales by (w / W)^(1 − m) × (h / H)^m: Match blends width and height.',
      'Buttons call methods through onClick, and a HUD listens to game events instead of checking every frame.'
    ],
    quiz: [
      { type: 'mcq', q: 'Which anchors make a bar stretch along the whole top edge of its parent?', options: ['Min (0, 1) and Max (1, 1)', 'Min (0, 0) and Max (0, 0)', 'Min (0.5, 0.5) and Max (0.5, 0.5)', 'Min (1, 1) and Max (1, 1)'], answer: 0, explain: 'x from 0 to 1 spans the whole width, and y = 1 for both is the top edge.' },
      { type: 'fill', q: 'A health bar is an Image with Image Type Filled. The player has 30 health out of a maximum of 120. What fillAmount should the bar get?', answer: ['0.25', '.25'], explain: '30 / 120 = 0.25. Divide as floats: (float)health / maxHealth.' },
      { type: 'tf', q: 'Without an EventSystem in the scene, buttons do not react to clicks.', answer: true, explain: 'The EventSystem turns input into UI events; without it nothing reaches the buttons.' },
      { type: 'mcq', q: 'The Reference Resolution is 1920 × 1080 and Match is 0 (width). What scale factor does a 1280 × 720 screen get?', options: ['0.667', '1.0', '1.5', '0.5'], answer: 0, explain: '1280 / 1920 = 0.667; for a 16:9 screen every Match gives the same factor.' },
      { type: 'order', q: 'Put the steps of building a working pause button in order.', items: ['Create a Button under the Canvas', 'Anchor it to the top-right corner', 'Write a Pause method that shows the pause panel', 'Add Pause to the button\'s onClick, in the Inspector or with AddListener', 'Press Play and click the button'], explain: 'Make and place the button, write the method, connect the two, then test.' },
      { type: 'multi', q: 'Which of these keep a HUD correct on screens of different shapes? Select all that apply.', options: ['Anchoring each element to its corner or edge', 'A Canvas Scaler set to Scale With Screen Size', 'Placing every element by hand for 1920 × 1080 with centre anchors', 'Constant Pixel Size'], answer: [0, 1], explain: 'Anchors keep elements in place and the scaler keeps their size in proportion; centre anchors and fixed pixel sizes only fit one screen.' }
    ],
    problems: [
      {
        id: 'ui-rect',
        title: 'Where Does It Go? A Rect Transform by Hand',
        difficulty: 'medium',
        prompt: `Write \`ui_rect(parent, anchor_min, anchor_max, pivot, anchored_position, size_delta)\` that returns where a Rect Transform ends up inside its parent, as \`(x, y, width, height)\`, with x and y measured from the parent's bottom-left corner to the element's bottom-left corner. \`parent\` is the parent's \`(width, height)\`; every other argument is a pair \`(x, y)\`.

- The size is the distance between the anchors plus \`size_delta\`: width = (anchor_max x − anchor_min x) × parent width + size_delta x, and the same for the height.
- The anchor reference point lies between the anchors, the fraction \`pivot\` of the way from \`anchor_min\` to \`anchor_max\`, in the parent's units.
- \`anchored_position\` is where the pivot sits relative to that reference point, and the pivot lies the fraction \`pivot\` of the way across the element, so x = reference x + anchored_position x − pivot x × width, and the same for y.

Example: a 300 × 60 score anchored and pivoted at the top-right corner, (1, 1), 20 units in from each edge of a 1920 × 1080 canvas: \`ui_rect((1920, 1080), (1, 1), (1, 1), (1, 1), (-20, -20), (300, 60))\` returns \`(1600, 1000, 300, 60)\`.`,
        starter: `def ui_rect(parent, anchor_min, anchor_max, pivot, anchored_position, size_delta):
    return (anchored_position[0], anchored_position[1], size_delta[0], size_delta[1])   # ignores anchors and pivot`,
        solution: `def ui_rect(parent, anchor_min, anchor_max, pivot, anchored_position, size_delta):
    w = (anchor_max[0] - anchor_min[0]) * parent[0] + size_delta[0]
    h = (anchor_max[1] - anchor_min[1]) * parent[1] + size_delta[1]
    ref_x = (anchor_min[0] + (anchor_max[0] - anchor_min[0]) * pivot[0]) * parent[0]
    ref_y = (anchor_min[1] + (anchor_max[1] - anchor_min[1]) * pivot[1]) * parent[1]
    x = ref_x + anchored_position[0] - pivot[0] * w
    y = ref_y + anchored_position[1] - pivot[1] * h
    return (x, y, w, h)`,
        hints: ['Work out the width and height first: they depend on neither the pivot nor the position.', 'For anchors at one point, the reference point is simply that point times the parent\'s size.'],
        explain: `These are the numbers behind the Rect Transform's fields. With the anchors together, size_delta is the Width and Height in the Inspector and anchored_position is Pos X and Pos Y; with the anchors apart, the Inspector shows Left, Right, Top and Bottom margins instead, which Unity turns into the same two pairs. Run the example on a 2560-wide canvas and the score moves to x = 2240: still 20 units from the right edge, which is what anchoring is for.`,
        tests: [
          { call: 'ui_rect((1920, 1080), (1, 1), (1, 1), (1, 1), (-20, -20), (300, 60))', expect: '(1600, 1000, 300, 60)' },
          { call: 'ui_rect((1920, 1080), (0.5, 0.5), (0.5, 0.5), (0.5, 0.5), (0, 0), (200, 100))', expect: '(860, 490, 200, 100)' },
          { call: 'ui_rect((1920, 1080), (0, 0), (1, 1), (0.5, 0.5), (0, 0), (-40, -40))', expect: '(20, 20, 1880, 1040)' },
          { name: 'a bar stretched along the top', call: 'ui_rect((1920, 1080), (0, 1), (1, 1), (0.5, 1), (0, -10), (-20, 50))', expect: '(10, 1020, 1900, 50)', hidden: true },
          { name: 'bottom-left anchors', call: 'ui_rect((800, 600), (0, 0), (0, 0), (0, 0), (30, 40), (100, 20))', expect: '(30, 40, 100, 20)', hidden: true },
          { name: 'the same score on an ultrawide canvas', call: 'ui_rect((2560, 1080), (1, 1), (1, 1), (1, 1), (-20, -20), (300, 60))', expect: '(2240, 1000, 300, 60)', hidden: true },
          { name: 'anchors inside the parent', call: 'ui_rect((1000, 500), (0.2, 0.1), (0.6, 0.5), (0, 0), (10, 5), (0, 0))', expect: '(210, 55, 400, 200)', hidden: true }
        ]
      }
    ],
    refs: [
      { title: 'Unity UI (uGUI) 2.0 manual', url: 'https://docs.unity3d.com/Packages/com.unity.ugui@2.0/manual/index.html' },
      { title: 'Canvas (uGUI manual)', url: 'https://docs.unity3d.com/Packages/com.unity.ugui@2.0/manual/UICanvas.html' },
      { title: 'Basic Layout: anchors and pivots (uGUI manual)', url: 'https://docs.unity3d.com/Packages/com.unity.ugui@2.0/manual/UIBasicLayout.html' },
      { title: 'Canvas Scaler (uGUI manual)', url: 'https://docs.unity3d.com/Packages/com.unity.ugui@2.0/manual/script-CanvasScaler.html' },
      { title: 'Button (uGUI manual)', url: 'https://docs.unity3d.com/Packages/com.unity.ugui@2.0/manual/script-Button.html' },
      { title: 'Image (uGUI manual)', url: 'https://docs.unity3d.com/Packages/com.unity.ugui@2.0/manual/script-Image.html' },
      { title: 'TextMesh Pro documentation (uGUI manual)', url: 'https://docs.unity3d.com/Packages/com.unity.ugui@2.0/manual/TextMeshPro/index.html' },
      { title: 'UI support (Input System manual)', url: 'https://docs.unity3d.com/Packages/com.unity.inputsystem@1.19/manual/UISupport.html' }
    ]
  },
  // =====================================================================================
  {
    id: 'game-state-saving',
    branch: 'play',
    title: 'Game State, Pausing and Saving',
    short: 'Saving',
    level: 2,
    minutes: 45,
    prereqs: ['scriptable-objects', 'cs-collections'],
    tags: ['game state', 'state machine', 'GameManager', 'enum', 'Time.timeScale', 'pause', 'Time.unscaledDeltaTime', 'WaitForSecondsRealtime', 'save game', 'JsonUtility', 'JSON', 'Application.persistentDataPath', 'PlayerPrefs', 'save version', 'migration'],
    summary: "Give your game a main menu, a pause screen and a game-over screen that never get mixed up. Then save the player's progress in a file that still loads after you update the game.",
    why: `Many of the bugs players remember come from the edges of play:

- a pause menu that lets enemies keep firing;
- a game-over screen that still accepts the pause key;
- an update that will not load a save after forty hours of play.

Each has a small, standard cure:

- one owner of the game's state, which refuses moves that make no sense;
- a clear idea of what pausing stops, and what keeps running;
- a version number in every save file, with a way to upgrade old ones.`,
    objectives: [
      'Model the game\'s top-level states with an enum and a table of allowed moves',
      'Pause with Time.timeScale, and know what it stops and what keeps running',
      'Save and load JSON with a version number, and upgrade saves written by older versions'
    ],
    sections: [
      { type: 'text', title: 'One owner for the game\'s state', md: `Menus, play, pause and game over are states of the whole game. Each one changes what input does, what moves and what is on screen.

Give them one owner, a GameManager with a \`GameState\` enum, and make every change go through it. The owner keeps a table of the moves that are allowed:

| From | Allowed to |
| --- | --- |
| Menu | Playing |
| Playing | Paused, GameOver |
| Paused | Playing, Menu |
| GameOver | Playing, Menu |

A request for any other move is refused, and nothing changes. So the pause key does nothing on the game-over screen, and a player cannot die while the game is paused.

Other scripts do not keep checking the state. Each subscribes to a StateChanged [event](#/concept/cs-events), a message the GameManager sends whenever the state changes, and shows or hides its menu when it fires.` },
      { type: 'code', title: 'Requests, accepted and refused', md: `The table above as a dictionary, and six requests in a row.`, code: `ALLOWED = {
    "Menu": ["Playing"],
    "Playing": ["Paused", "GameOver"],
    "Paused": ["Playing", "Menu"],
    "GameOver": ["Playing", "Menu"],
}
state = "Menu"
for wanted in ["Playing", "Paused", "GameOver", "Playing", "GameOver", "Paused"]:
    if wanted in ALLOWED[state]:
        print(f"{state} -> {wanted}: done")
        state = wanted
    else:
        print(f"{state} -> {wanted}: refused, still {state}")
print("final state:", state)`, after: `The third request asks for GameOver while the game is paused, perhaps from a timer that ran out behind the pause menu. The table refuses it. The last request asks to pause the game-over screen, which is refused too.

With the table in one place, adding a state such as Cutscene means adding one row, and deciding which moves into and out of it make sense.`, predict: { type: 'mcq', q: 'Starting at Menu, the game receives the requests Playing, Paused, GameOver, Playing, GameOver, Paused. Which request is refused first?', options: ['GameOver, while the game is paused', 'Paused, while the game is playing', 'Playing, while the game is paused', 'None: all of them are accepted'], answer: 0, explain: 'Paused allows only Playing and Menu, so GameOver is refused and the game stays paused.', expect: ['Paused -> GameOver: refused, still Paused'] } },
      { type: 'demo', title: 'Step through the requests', md: `Each request goes through the same few steps; watch the time scale follow the state.`, demo: 'walk-game-states' },
      { type: 'text', title: 'Pausing with Time.timeScale', md: `\`Time.timeScale\` sets how fast game time runs: 1 is normal, 0.5 is slow motion, 0 is paused. Setting it to 0 stops everything that is driven by scaled time, and nothing else:

| Stops at timeScale 0 | Keeps running |
| --- | --- |
| movement scaled by Time.deltaTime, which is now 0 | Update and LateUpdate (which runs after Update), every frame |
| FixedUpdate and the physics engine | input, and the UI's buttons |
| [coroutines waiting on WaitForSeconds](#/concept/coroutines) | Time.unscaledDeltaTime, and WaitForSecondsRealtime |
| Animators in the Normal update mode | Animators set to Unscaled Time |
| | audio, until AudioListener.pause is set to true |

So a pause menu needs no extra code to work: its buttons still respond. Anything it animates should use unscaled time.

Code that must not run while paused, such as firing when the attack button is pressed in Update, checks the game's state, because Update still runs.` },
      { type: 'code', title: 'A game manager', lang: 'csharp', run: false, md: `The table as a dictionary, one TryChange that every script calls, and the Escape key read through the Input System package. A pause menu subscribes to StateChanged and shows itself on Paused. The [HUD](#/concept/ui-basics), the health and score drawn over the game, can call TryChange instead of setting the time scale itself.`, code: `using System;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.InputSystem;

public enum GameState { Menu, Playing, Paused, GameOver }

public class GameManager : MonoBehaviour
{
    static readonly Dictionary<GameState, GameState[]> Allowed = new Dictionary<GameState, GameState[]>
    {
        { GameState.Menu, new[] { GameState.Playing } },
        { GameState.Playing, new[] { GameState.Paused, GameState.GameOver } },
        { GameState.Paused, new[] { GameState.Playing, GameState.Menu } },
        { GameState.GameOver, new[] { GameState.Playing, GameState.Menu } }
    };

    public static GameManager Instance { get; private set; }
    public GameState State { get; private set; } = GameState.Menu;
    public event Action<GameState> StateChanged;

    void Awake()
    {
        if (Instance != null) { Destroy(gameObject); return; }      // one owner, even after loading another scene
        Instance = this;
        DontDestroyOnLoad(gameObject);
    }

    void Update()                                                   // still runs while paused
    {
        var keyboard = Keyboard.current;
        if (keyboard != null && keyboard.escapeKey.wasPressedThisFrame)
            TryChange(State == GameState.Paused ? GameState.Playing : GameState.Paused);
    }

    public bool TryChange(GameState next)
    {
        if (Array.IndexOf(Allowed[State], next) < 0) return false; // refused: nothing changes
        State = next;
        Time.timeScale = next == GameState.Paused ? 0f : 1f;
        AudioListener.pause = next == GameState.Paused;
        StateChanged?.Invoke(next);
        return true;
    }
}` },
      { type: 'text', title: 'What to save, and where', md: `Save what cannot be rebuilt: the player's progress, inventory, settings and last checkpoint, not every object in the scene. Gather it into one plain class marked \`[Serializable]\`, and turn it into **JSON** (a plain-text format for data that people and programs can both read) with **JsonUtility**:

- \`JsonUtility.ToJson(data, true)\` writes readable JSON;
- \`JsonUtility.FromJson<SaveData>(json)\` reads it back.

JsonUtility follows the rules of the Inspector. It saves public fields and \`[SerializeField]\` private ones, lists, arrays and Unity types such as Vector3. It does not save properties, or a Dictionary.

Write the file with \`System.IO.File\`, under \`Application.persistentDataPath\`: a folder that Unity sets aside for the game's data on each platform. Write to a temporary file first and then swap it in, so that a crash in the middle of saving never leaves half a save. \`PlayerPrefs\` is best kept for small settings, such as the volume.` },
      { type: 'text', title: 'Versions and upgrades', md: `Any update that changes the save's fields can break the saves that players already have. The cure:

1. Put an int \`version\` in the save data.
2. When the format changes, raise the current version, and add one upgrade step from the old version to the new.
3. When loading, apply the steps in order. A save from version 1 goes through 1 to 2, then 2 to 3, and every old save ends up in today's format.

Treat a missing version as the oldest one, because the first saves of a game are often written before anyone thinks of versions.` },
      { type: 'code', title: 'Upgrading old saves', md: `A game at save version 3 loads three saves written by different versions of itself.`, code: `import json

CURRENT = 3

def upgrade(save):
    version = save.get("version", 1)              # saves from before the version field are version 1
    if version < 2:
        save["coins"] = save.pop("gold")          # version 2 renamed gold to coins
        print("  1 -> 2: gold renamed to coins")
    if version < 3:
        save.setdefault("inventory", ["Wooden Sword"])   # version 3 added an inventory
        print("  2 -> 3: inventory added")
    save["version"] = CURRENT
    return save

for text in ['{"gold": 120, "level": 3}', '{"version": 2, "coins": 75, "level": 5}', '{"version": 3, "coins": 9, "level": 7, "inventory": ["Bow"]}']:
    print("loaded", text)
    print("  now   ", json.dumps(upgrade(json.loads(text))))`, after: `The save without a version goes through both steps, the version 2 save needs only the second, and the current one is left alone. Each step only knows the version just before it, so a step is written once, when the format changes, and never edited again.`, predict: { type: 'mcq', q: 'The game is at save version 3. A player loads {"gold": 120, "level": 3}, written before the version field existed. Which upgrade steps run?', options: ['Both: 1 to 2, then 2 to 3', 'Only 2 to 3', 'None: the save has no version', 'Only 1 to 2'], answer: 0, explain: 'A missing version counts as version 1, so every step after version 1 runs, in order.', expect: ['  1 -> 2: gold renamed to coins', '  2 -> 3: inventory added'] } },
      { type: 'code', title: 'Saving and loading JSON', lang: 'csharp', run: false, md: `SaveData holds what is saved, and SaveSystem writes it safely and upgrades old files. A field that a version 1 file names differently is read through a small class that has that name. Put SaveData and SaveSystem in files of their own.`, code: `using System;
using System.Collections.Generic;
using System.IO;
using UnityEngine;

[Serializable]
public class SaveData
{
    public int version;                              // 0 when the file was written before versions existed
    public int coins;
    public int level = 1;
    public List<string> inventory = new List<string>();
    public Vector3 checkpoint;
}

public static class SaveSystem
{
    public const int CurrentVersion = 3;
    static string SavePath => Path.Combine(Application.persistentDataPath, "save.json");

    [Serializable] class Version1 { public int gold; }   // version 1 called the coins gold

    public static void Save(SaveData data)
    {
        data.version = CurrentVersion;
        string temp = SavePath + ".tmp";
        File.WriteAllText(temp, JsonUtility.ToJson(data, true));
        if (File.Exists(SavePath)) File.Replace(temp, SavePath, null);   // swap in the finished file
        else File.Move(temp, SavePath);
    }

    public static SaveData Load()
    {
        if (!File.Exists(SavePath)) return new SaveData();               // no save yet: a new game
        string json = File.ReadAllText(SavePath);
        SaveData data = JsonUtility.FromJson<SaveData>(json);
        int version = Mathf.Max(1, data.version);
        if (version < 2) data.coins = JsonUtility.FromJson<Version1>(json).gold;      // 1 to 2: gold became coins
        if (version < 3) data.inventory = new List<string> { "Wooden Sword" };        // 2 to 3: an inventory
        data.version = CurrentVersion;
        return data;
    }
}` },
      { type: 'check', question: { type: 'mcq', q: 'The game is paused with Time.timeScale set to 0. Which of these still happens every frame?', options: ['Update runs, so a script that fires on the attack button there can still fire', 'FixedUpdate runs', 'A coroutine waiting on WaitForSeconds(1) finishes after one second', 'Movement scaled by Time.deltaTime carries on'], answer: 0, explain: 'Update and LateUpdate keep running at timeScale 0; check the game\'s state before acting on gameplay input.' } }
    ],
    when: `- Use one owner with an enum for the game's top-level states, and route every change through it.
- Pause with Time.timeScale = 0; animate pause menus with unscaled time, and pause audio on its own.
- Save with JsonUtility under Application.persistentDataPath, with a version number from the very first release.`,
    pitfalls: `- Several scripts changing the time scale or showing menus on their own, so that they disagree about whether the game is paused.
- Reading gameplay input in Update without checking the state, so that the player can still fire while paused.
- A save format without a version number, so that the first change to it breaks every existing save.
- Saving a Dictionary or a property with JsonUtility, which silently leaves it out.
- Writing the save file in place, so that a crash during the write corrupts it.
- Leaving Time.timeScale at 0 when going from the pause menu back to the main menu.`,
    takeaways: [
      'One owner of the game state, with a table of allowed moves, refuses the moves that make no sense.',
      'Time.timeScale = 0 stops scaled time, FixedUpdate and WaitForSeconds; Update, input, UI and audio keep going.',
      'JsonUtility saves the fields of [Serializable] classes, but not dictionaries or properties.',
      'Every save carries a version; loading applies the upgrade steps in order, from that version to the current one.'
    ],
    quiz: [
      { type: 'mcq', q: 'Which of these does setting Time.timeScale to 0 stop?', options: ['FixedUpdate', 'Update', 'Clicks on UI buttons', 'Time.unscaledDeltaTime'], answer: 0, explain: 'Physics and FixedUpdate follow scaled time; Update, the UI and unscaled time keep going.' },
      { type: 'fill', q: 'A save has version 2 and the game is at version 5. How many upgrade steps run when it is loaded?', answer: ['3', 'three'], explain: '2 to 3, 3 to 4 and 4 to 5.' },
      { type: 'tf', q: 'JsonUtility.ToJson saves the entries of a Dictionary field.', answer: false, explain: 'Like the Inspector, JsonUtility does not serialize dictionaries; use a list of key and value pairs instead.' },
      { type: 'mcq', q: 'Where should a game write its save files?', options: ['Under Application.persistentDataPath', 'In the Assets folder', 'In PlayerPrefs, one key per object', 'Next to the game\'s executable'], answer: 0, explain: 'persistentDataPath is the folder Unity sets aside for a game\'s data on every platform; Assets does not exist in a build.' },
      { type: 'order', q: 'Put the steps of a safe save in order.', items: ['Set the save data\'s version to the current one', 'Turn the data into JSON with JsonUtility.ToJson', 'Write the JSON to a temporary file', 'Replace the old save file with the temporary one'], explain: 'Only a finished file replaces the old one, so a crash part way through leaves the last good save in place.' },
      { type: 'match', q: 'Match each Time value to what it is.', pairs: [['Time.deltaTime', 'The last frame\'s duration, scaled by timeScale'], ['Time.unscaledDeltaTime', 'The last frame\'s duration in real time'], ['Time.timeScale', 'How fast game time runs: 1 is normal'], ['Time.fixedDeltaTime', 'The length of one physics step']], explain: 'Scaled time stops when paused; unscaled time does not.' }
    ],
    problems: [
      {
        id: 'save-upgrade',
        title: 'Upgrade an Old Save',
        difficulty: 'medium',
        prompt: `A game is at save version 4. Write \`upgrade(save)\` that takes a save as a dictionary, written by any earlier version, and returns it in the version 4 format.

- A save with no \`"version"\` key is version 1.
- 1 to 2: the key \`"hp"\` was renamed \`"health"\`.
- 2 to 3: \`"position"\` changed from a list \`[x, y]\` to a dictionary \`{"x": x, "y": y}\`.
- 3 to 4: a new key \`"deaths"\` starts at 0.
- The result has \`"version": 4\` and keeps every other key as it was.

Apply each step only to saves older than that step's version, in order. Leave the argument unchanged: work on a copy.

Example: \`upgrade({'hp': 80, 'position': [3, 4]})\` returns \`{'health': 80, 'position': {'x': 3, 'y': 4}, 'deaths': 0, 'version': 4}\`.`,
        starter: `def upgrade(save):
    save = dict(save)
    save["version"] = 4                  # stamps the new version, but changes nothing else
    return save`,
        solution: `import copy

def upgrade(save):
    save = copy.deepcopy(save)
    version = save.get("version", 1)
    if version < 2:
        save["health"] = save.pop("hp")
    if version < 3:
        x, y = save["position"]
        save["position"] = {"x": x, "y": y}
    if version < 4:
        save["deaths"] = 0
    save["version"] = 4
    return save`,
        hints: ['Read the version once, at the start, with save.get("version", 1).', 'Write three separate if statements, version < 2, version < 3 and version < 4, so that an old save passes through every step after its own version.', 'copy.deepcopy(save) gives a copy whose inner lists and dictionaries are copies too.'],
        explain: `Upgrade steps are written once, when the format changes, and never edited afterwards: a save from any version reaches the current format by passing through every step after its own. Python compares dictionaries without regard to the order of their keys, and so does JSON, which is why the order of the keys in the result does not matter.`,
        tests: [
          { call: "upgrade({'hp': 80, 'position': [3, 4]})", expect: "{'health': 80, 'position': {'x': 3, 'y': 4}, 'deaths': 0, 'version': 4}" },
          { call: "upgrade({'version': 2, 'health': 55, 'position': [0, -2]})", expect: "{'version': 4, 'health': 55, 'position': {'x': 0, 'y': -2}, 'deaths': 0}" },
          { call: "upgrade({'version': 3, 'health': 10, 'position': {'x': 1, 'y': 1}})", expect: "{'version': 4, 'health': 10, 'position': {'x': 1, 'y': 1}, 'deaths': 0}" },
          { name: 'a current save is unchanged', call: "upgrade({'version': 4, 'health': 99, 'position': {'x': 5, 'y': 6}, 'deaths': 7})", expect: "{'version': 4, 'health': 99, 'position': {'x': 5, 'y': 6}, 'deaths': 7}", hidden: true },
          { name: 'other keys are kept', call: "upgrade({'version': 1, 'hp': 1, 'position': [7, 8], 'name': 'Ada'})", expect: "{'version': 4, 'health': 1, 'position': {'x': 7, 'y': 8}, 'name': 'Ada', 'deaths': 0}", hidden: true },
          { name: 'the argument stays as it was', setup: "original = {'hp': 5, 'position': [1, 2]}\nupgrade(original)", call: 'original', expect: "{'hp': 5, 'position': [1, 2]}", hidden: true }
        ]
      }
    ],
    refs: [
      { title: 'Time.timeScale (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/Time-timeScale.html' },
      { title: 'Time.unscaledDeltaTime (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/Time-unscaledDeltaTime.html' },
      { title: 'JSON Serialization (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/json-serialization.html' },
      { title: 'JsonUtility.FromJson (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/JsonUtility.FromJson.html' },
      { title: 'Application.persistentDataPath (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/Application-persistentDataPath.html' },
      { title: 'PlayerPrefs (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/PlayerPrefs.html' }
    ]
  },
  // =====================================================================================
  {
    id: 'balance-curves',
    branch: 'play',
    title: 'Damage, XP and Difficulty Curves',
    short: 'Balance',
    level: 2,
    minutes: 40,
    prereqs: ['randomness', 'scriptable-objects'],
    tags: ['balance', 'XP curve', 'level curve', 'linear', 'quadratic', 'exponential', 'damage', 'armour', 'damage reduction', 'DPS', 'time to kill', 'TTK', 'difficulty curve', 'balance table', 'AnimationCurve', 'pandas'],
    summary: 'Game balance is mostly a handful of curves: how much XP each level needs, how damage and health grow, and how long it takes to defeat an enemy. Curves with the same value at one level can feel completely different before and after it. Time to kill, which counts whole hits, turns damage, armour and fire rate into the number players feel, and checking a balance table with code finds the outliers that a designer misses.',
    why: `A game that is fair at level 1 and impossible at level 20, or a weapon that makes every other weapon pointless, usually comes from a curve nobody looked at as a whole. Designers who know the shapes of linear, quadratic and exponential growth, and who measure time to kill instead of guessing it, can tune a game on paper before anyone plays it, and can check a balance table of hundreds of entries in seconds.`,
    objectives: [
      'Compare linear, quadratic and exponential curves for XP and stats, and say how each feels to play',
      'Compute damage after armour, damage per second and time to kill from a weapon\'s numbers',
      'Analyse a balance table with pandas to find the entries that break the curve'
    ],
    sections: [
      { type: 'text', title: 'Curves, not numbers', md: `Nobody tunes a hundred levels one at a time: designers choose the shape of a curve and a few constants, and the numbers follow. Three shapes cover most needs:

$$ linear: xp = a × L    quadratic: xp = a × L²    exponential: xp = a × r^L $$
:::where
xp — the experience needed to go from level L to level L + 1
L — the level the player is at
a — a constant that sets the size of the numbers
r — the growth factor of the exponential curve, such as 1.2 for 20% more each level
:::

A linear curve adds the same amount each level, so later levels feel quicker and quicker as rewards grow. A quadratic curve is gentle early and steepens steadily. An exponential curve multiplies by the same factor each level, so it eventually outruns everything else: good for a soft cap, punishing when it is not meant to be one.` },
      { type: 'code', title: 'Three curves that agree at level 10', md: `All three curves need 1000 XP at level 10. How do they differ before and after?`, code: `def linear(level):      return round(100 * level)
def quadratic(level):   return round(10 * level ** 2)
def exponential(level): return round(1000 * 1.2 ** (level - 10))

for name, xp in [("linear", linear), ("quadratic", quadratic), ("exponential", exponential)]:
    steps = [xp(level) for level in range(1, 21)]          # XP to go from each level to the next
    print(f"{name:11}: level 1 needs {steps[0]:4}, level 10 needs {steps[9]:4}, level 20 needs {steps[19]:4}, levels 1 to 20 need {sum(steps):5} in all")`, after: `Agreeing at one level says little. The quadratic curve asks only 10 XP at level 1, so a new player rises fast, and the exponential curve asks 194; by level 20 the order flips, and the exponential curve asks three times what the linear one does. A designer who tuned level 10 alone would ship three very different games.`, predict: { type: 'mcq', q: 'All three curves need 1000 XP at level 10. Which one needs the most XP in total to go from level 1 to level 21?', options: ['Exponential', 'Quadratic', 'Linear', 'All the same, since they agree at level 10'], answer: 0, explain: 'The exponential curve starts higher than the quadratic one and grows faster than both after level 10: 36182 in all, against 28700 and 21000.', expect: ['exponential: level 1 needs  194, level 10 needs 1000, level 20 needs 6192, levels 1 to 20 need 36182 in all'] } },
      { type: 'chart', title: 'XP for each level', md: `The XP needed from each level to the next, for levels 1 to 25.`, chart: { kind: 'line', x: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25], series: [
        { name: 'Linear, 100 × L', y: [100, 200, 300, 400, 500, 600, 700, 800, 900, 1000, 1100, 1200, 1300, 1400, 1500, 1600, 1700, 1800, 1900, 2000, 2100, 2200, 2300, 2400, 2500] },
        { name: 'Quadratic, 10 × L²', y: [10, 40, 90, 160, 250, 360, 490, 640, 810, 1000, 1210, 1440, 1690, 1960, 2250, 2560, 2890, 3240, 3610, 4000, 4410, 4840, 5290, 5760, 6250] },
        { name: 'Exponential, 1000 × 1.2^(L − 10)', y: [194, 233, 279, 335, 402, 482, 579, 694, 833, 1000, 1200, 1440, 1728, 2074, 2488, 2986, 3583, 4300, 5160, 6192, 7430, 8916, 10699, 12839, 15407] }
      ], xLabel: 'Level', yLabel: 'XP to the next level' }, after: `The curves cross at level 10. Past level 20 the exponential one leaves the others behind: 15407 XP at level 25, six times the linear curve. Numbers from tools/charts/xp_curves.py.` },
      { type: 'text', title: 'Damage, armour and time to kill', md: `Players do not feel damage numbers; they feel how long a fight takes. Three numbers get there:

$$ hit = damage × 100 / (100 + armour)    hits = ceil(HP / hit)    TTK = (hits − 1) / rate $$
:::where
hit — the damage one hit does after armour; 100 armour halves it
damage — the weapon's damage per hit before armour
armour — the target's armour value
HP — the target's health
hits — how many hits it takes, rounded up to a whole hit
rate — hits per second
TTK — the time to kill, in seconds: the first hit lands at once
:::

Rounding up matters: 99 damage against 100 HP needs two hits, a cliff that a tiny change in damage can cross. **DPS**, damage per second, is damage × rate, a smooth average that hides those cliffs, which is why balance tables track TTK as well.` },
      { type: 'demo', title: 'A difficulty curve', md: `Enemy health and player damage both grow with the level. Change how fast each grows and watch the time to kill across 30 levels.`, demo: 'difficulty' },
      { type: 'code', title: 'Checking a weapons table', md: `The bundled dataset weapons_balance_synthetic.csv is a made-up balance table of 30 weapons in five classes. The time to kill a 200 HP enemy, per weapon and per class:`, code: `import math
import pandas as pd

weapons = pd.read_csv("data/weapons_balance_synthetic.csv")     # synthetic, made by tools/make-datasets.py
hp = 200                                                         # an ordinary enemy
weapons["dps"] = weapons["damage"] * weapons["shots_per_second"]
weapons["hits"] = [math.ceil(hp / d - 1e-9) for d in weapons["damage"]]
weapons["ttk"] = (weapons["hits"] - 1) / weapons["shots_per_second"]   # the first hit lands at once
print(weapons.groupby("class")[["dps", "ttk"]].median().round(2))
print()
print(weapons.sort_values("ttk")[["weapon", "damage", "shots_per_second", "hits", "ttk"]].head(4).round(2).to_string(index=False))`, after: `By class, the rifles kill fastest, at a median of 1.05 s, and the pistols slowest. Sorted by weapon, smg_4 stands out at 0.54 s, half the time of the best rifle: it does a rifle's 29 damage at an SMG's 11 shots per second. In a table of 30 a designer might spot it by eye; in a table of 300, a few lines of pandas find it every time.` },
      { type: 'text', title: 'Curves and tables in Unity', md: `Keep balance numbers out of code, in assets a designer can edit: a ScriptableObject per weapon or per enemy, as in [the ScriptableObjects lesson](#/concept/scriptable-objects), and the curve constants in one asset. An **AnimationCurve** field gives a curve that can be drawn by hand in the Inspector and read with \`Evaluate(x)\`, for the shapes no formula captures.` },
      { type: 'code', title: 'A level table and a weapon', lang: 'csharp', run: false, md: `LevelTable keeps the curve's constants in one asset; WeaponStats keeps a weapon's numbers and computes its time to kill. Both are ScriptableObjects, created from the Assets > Create > Game menu; put each in a file of its own.`, code: `using UnityEngine;

[CreateAssetMenu(menuName = "Game/Level Table")]
public class LevelTable : ScriptableObject
{
    [SerializeField] int xpAtLevel10 = 1000;
    [SerializeField] float growth = 1.2f;            // the exponential curve's factor per level
    [SerializeField] AnimationCurve bonusByLevel;    // drawn by hand in the Inspector

    public int XpToNext(int level) => Mathf.RoundToInt(xpAtLevel10 * Mathf.Pow(growth, level - 10));
    public float Bonus(int level) => bonusByLevel.Evaluate(level);
}

[CreateAssetMenu(menuName = "Game/Weapon Stats")]
public class WeaponStats : ScriptableObject
{
    public float damage = 30f;
    public float shotsPerSecond = 6f;

    public float TimeToKill(float hp, float armour)
    {
        float perHit = damage * 100f / (100f + armour);
        int hits = Mathf.CeilToInt(hp / perHit - 1e-4f);   // a small allowance for rounding in floats
        return (hits - 1) / shotsPerSecond;
    }
}` },
      { type: 'check', question: { type: 'mcq', q: 'A weapon does 50 damage per hit. How many hits does it need against 100 HP with 100 armour?', options: ['4', '2', '3', '5'], answer: 0, explain: '100 armour halves the damage to 25 per hit, and 100 / 25 = 4 hits.' } }
    ],
    when: `- Pick a curve shape first and tune its constants, rather than tuning levels one by one.
- Measure time to kill, not only damage per second, whenever enemies take a handful of hits.
- Keep balance numbers in assets and check whole tables with code, sorting by the numbers players feel.`,
    pitfalls: `- Tuning one level and assuming the rest follow: curves that agree at one level can differ threefold elsewhere.
- Exponential growth with no cap, so that numbers explode in the late game.
- Comparing weapons by DPS alone, which hides the whole hits that decide fights.
- Floating-point rounding in hit counts: 300 / 33.33 can come out just above 9, so allow a tiny margin before rounding up.
- Changing one number in a balance table without re-checking the classes around it.`,
    takeaways: [
      'Linear curves add the same each level, quadratic curves steepen steadily, and exponential curves multiply and outrun both.',
      'Damage after armour is damage × 100 / (100 + armour); 100 armour halves it.',
      'Time to kill counts whole hits: (ceil(HP / hit) − 1) / rate.',
      'A few lines of pandas find the outliers in a balance table that the eye misses.'
    ],
    quiz: [
      { type: 'fill', q: 'A weapon does 40 damage per hit against 25 armour. How much damage does one hit do after armour?', answer: ['32'], explain: '40 × 100 / 125 = 32.' },
      { type: 'mcq', q: 'Which XP curve multiplies the XP needed by the same factor every level?', options: ['Exponential', 'Linear', 'Quadratic', 'Constant'], answer: 0, explain: 'a × r^L grows by the factor r each level.' },
      { type: 'mcq', q: 'A weapon does 34 damage, 3 times a second, against 100 HP with no armour. What is its time to kill?', options: ['0.67 s: three hits, the first at once', '1 s', '0.98 s', '0.33 s'], answer: 0, explain: '100 / 34 rounds up to 3 hits; (3 − 1) / 3 ≈ 0.67 s.' },
      { type: 'tf', q: 'Two weapons with the same DPS always have the same time to kill.', answer: false, explain: 'Time to kill counts whole hits: a weapon whose damage just misses a breakpoint needs one more hit.' },
      { type: 'multi', q: 'Which of these belong in a ScriptableObject balance asset rather than in code? Select all that apply.', options: ['A weapon\'s damage and fire rate', 'The XP curve\'s constants', 'The formula for damage after armour', 'A curve drawn by hand for a bonus'], answer: [0, 1, 3], explain: 'Numbers and hand-drawn curves are data a designer tunes; the formula itself is code.' },
      { type: 'match', q: 'Match each curve to how it feels across a long game.', pairs: [['Linear', 'Levels feel quicker as rewards grow'], ['Quadratic', 'Gentle early, steadily steeper'], ['Exponential', 'Fine at first, then a wall'], ['Flat', 'Every level takes the same']], explain: 'The shape decides the feel more than any single number.' }
    ],
    problems: [
      {
        id: 'time-to-kill',
        title: 'Time to Kill',
        difficulty: 'easy',
        prompt: `Write \`time_to_kill(hp, armour, damage, shots_per_second)\` that returns how many seconds a weapon takes to defeat a target.

- One hit does \`damage * 100 / (100 + armour)\`.
- The target needs as many hits as it takes for the total to reach \`hp\`: round \`hp / hit\` up to a whole number of hits.
- The first hit lands at once, and the others follow at \`shots_per_second\`, so the time is \`(hits - 1) / shots_per_second\`.

Floating-point division can land just above a whole number, such as 8.000000001 hits when the answer is 8. Subtract a tiny margin, such as 1e-9, before rounding up.

Example: \`time_to_kill(100, 0, 25, 2)\` returns 1.5: four hits, at 0, 0.5, 1 and 1.5 seconds.`,
        starter: `def time_to_kill(hp, armour, damage, shots_per_second):
    return hp / (damage * shots_per_second)       # a smooth average: no armour, no whole hits`,
        solution: `import math

def time_to_kill(hp, armour, damage, shots_per_second):
    per_hit = damage * 100 / (100 + armour)
    hits = math.ceil(hp / per_hit - 1e-9)
    return (hits - 1) / shots_per_second`,
        hints: ['math.ceil rounds up: math.ceil(2.1) is 3.', 'Compute the damage per hit first, then the number of hits, then the time; three short lines.'],
        explain: `Whole hits make time to kill a staircase rather than a smooth curve: small changes in damage change nothing until they cross a breakpoint, then they save a whole hit. That is why balance tables list hits and time to kill, and why a weapon's damage is often set just above a common health value. The margin before rounding up stops floating-point noise from adding a phantom hit.`,
        tests: [
          { call: 'time_to_kill(100, 0, 25, 2)', expect: '1.5' },
          { call: 'time_to_kill(100, 100, 25, 2)', expect: '3.5' },
          { call: 'time_to_kill(300, 50, 50, 1)', expect: '8.0' },
          { name: 'one hit is enough', call: 'time_to_kill(90, 0, 100, 3)', expect: '0.0', hidden: true },
          { name: 'armour and a fast weapon', call: 'time_to_kill(200, 25, 30, 10)', expect: '0.8', hidden: true },
          { name: 'many hits', call: 'time_to_kill(1000, 0, 7, 4)', expect: '35.5', hidden: true }
        ]
      }
    ],
    refs: [
      { title: 'ScriptableObject (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/class-ScriptableObject.html' },
      { title: 'AnimationCurve (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/AnimationCurve.html' },
      { title: 'Mathf.CeilToInt (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/Mathf.CeilToInt.html' },
      { title: 'pandas: Group by: split, apply, combine', url: 'https://pandas.pydata.org/docs/user_guide/groupby.html' }
    ]
  },
  // =====================================================================================
  {
    id: 'animation-animator',
    branch: 'play',
    title: 'Animation and the Animator',
    short: 'Animation',
    level: 2,
    minutes: 40,
    prereqs: ['gameobjects-components'],
    tags: ['animation', 'Animation Clip', 'keyframe', 'Animation window', 'sprite sheet', 'Sprite Editor', 'Animator', 'Animator Controller', 'state', 'transition', 'parameter', 'trigger', 'Has Exit Time', 'Any State', 'blend tree', 'Animation Event', 'StringToHash'],
    summary: 'Make characters and objects move: a run cycle from a sprite sheet, a door that swings open, a hero who switches from running to being hurt at the right moment. You will make animations, decide which one plays when, and switch between them from a script.',
    why: `Animation is where a character starts to feel alive. It is also where a lot of time goes when the logic behind it is unclear:

- a run cycle that will not stop;
- a hurt animation that plays twice;
- a jump that lands in the wrong pose.

Unity's Animator is a state machine (a set of states, with rules for moving between them), driven by a few values from code. Seeing it that way keeps the animation logic readable, and lets animators and programmers work on it apart.`,
    objectives: [
      'Make Animation Clips, including sprite-sheet animation, in the Animation window',
      'Build an Animator Controller with states, parameters and transitions, and say when each transition fires',
      'Drive the Animator from a script with parameters, and call scripts from clips with Animation Events'
    ],
    sections: [
      { type: 'text', title: 'Clips and keyframes', md: `An **Animation Clip** is an asset that stores how properties change over time, as **keyframes**: values at chosen times, with curves between them. Almost any property can be animated:

- a position or a rotation;
- a light's intensity or a material colour;
- the sprite a Sprite Renderer shows;
- a serialized field of your own script.

To make a clip:

1. Open **Window > Animation > Animation**, select an object, and create a clip from the window.
2. Press the record button and change values in the Inspector or the Scene view. Each change adds a keyframe at the current time.

The **Dopesheet** shows the keyframes on a timeline. **Curves** shows the values between them, where you shape the easing from [the interpolation lesson](#/concept/interpolation-easing).` },
      { type: 'text', title: 'Sprite-sheet animation', md: `2D characters are usually animated by swapping sprites, cut from a sprite sheet: one image that holds every frame.

1. Import the sheet with **Sprite Mode: Multiple**.
2. Open the **Sprite Editor** from the import settings, and slice the sheet, for example with **Grid By Cell Size** at 16 × 16 pixels.
3. Select the frames of one animation in the Project window and drag them onto the Scene.

Unity then creates a clip that swaps the sprite at a fixed rate, an Animator Controller for it, and an object with a Sprite Renderer and an Animator. The clip's **Sample Rate** sets how many frames a second it shows: pixel art often runs at 8 to 12.` },
      { type: 'image', title: 'A run cycle in the Animation window', src: 'assets/images/unity/animation-animator-clip.png', alt: "The Animation window showing a clip called Hero_Run: one property, Hero : Sprite, with five keyframes at frames 0 to 4, each showing a small sprite of the hero in a different running pose.", after: `The run clip of the hero used below: a sheet of 16 by 16 pixel frames, sliced into sprites, with one keyframe per frame at a Sample Rate of 10.

The fifth key repeats the last pose, so that the last frame is shown for a full frame before the clip loops. **Curves**, at the bottom, would show the values between keys for properties that change smoothly.` },
      { type: 'text', title: 'The Animator and its state machine', md: `An **Animator** component plays an **Animator Controller**, a state machine edited in **Window > Animation > Animator**:

- **States** each play a clip. The orange state is the default, entered first.
- **Parameters** are values that scripts set: Float, Int, Bool, and **Trigger**, a Bool that resets itself when a transition uses it.
- **Transitions** are arrows between states, with **Conditions** on parameters, such as Speed greater than 0.1. All the conditions of a transition must hold for it to fire.
- **Has Exit Time** makes a transition wait until the clip reaches its **Exit Time**, a fraction of the clip such as 0.9. With no conditions, the transition fires as soon as that time comes.
- **Transition Duration** blends the old clip into the new one, so that a cut from run to idle does not snap.
- **Any State** transitions can fire from every state: the place for hurt and death.

A **Blend Tree** state mixes several clips by a parameter, such as walk and run by Speed, instead of switching between them.` },
      { type: 'demo', title: 'A controller for a hero', md: `States, parameters and transitions of a small Animator Controller.`, demo: 'dg-animator' },
      { type: 'image', title: 'The controller in the Animator window', src: 'assets/images/unity/animation-animator-graph.png', alt: "The Animator window with the Parameters tab open, listing Speed with the value 0 and Hurt as a trigger, and a graph of states: Entry leading to Idle in orange, arrows both ways between Idle and Run, Any State leading to Hurt, and Hurt leading back to Idle, with Exit on the right.", after: `The controller from the diagram, built in Unity 6.4. Idle is orange because it is the default state. The two arrows between Idle and Run are the two transitions, one each way.

The Parameters tab on the left lists Speed, a Float, and Hurt, a Trigger. The trigger shows as a round button that can be clicked to test it while the game runs.` },
      { type: 'image', title: 'A transition in the Inspector', src: 'assets/images/unity/animation-animator-transition.png', alt: "The Inspector of the Idle to Run transition: Has Exit Time unticked, a timeline in which the Idle bar hands over to the Run bar, and one condition, Speed Greater 0.1.", after: `Selecting an arrow shows the transition. Has Exit Time is off, so the hero starts running the frame Speed rises above 0.1; the condition reads Speed, Greater, 0.1. The timeline shows how the two clips overlap during the blend, which the Transition Duration under Settings controls.` },
      { type: 'code', title: 'An Animator in miniature', md: `The controller above, evaluated frame by frame for ten frames: the hero stands, runs, is hit, and stops.`, code: `# Transitions checked every frame, in order. Hurt is a trigger: using it resets it.
speed = [0, 0, 2, 3, 3, 3, 3, 3, 0, 0]
hurt  = [0, 0, 0, 0, 1, 0, 0, 0, 0, 0]
HURT_FRAMES = 3                              # the Hurt clip lasts 3 frames, then its exit time moves on
state, frames_in_state, trigger = "Idle", 0, False
for frame in range(len(speed)):
    trigger = trigger or bool(hurt[frame])   # SetTrigger("Hurt") sets it; it stays set until a transition uses it
    if trigger and state != "Hurt":
        state, frames_in_state, trigger = "Hurt", 0, False       # Any State -> Hurt
    elif state == "Hurt" and frames_in_state >= HURT_FRAMES:
        state, frames_in_state = "Idle", 0                        # Hurt -> Idle at the exit time
    elif state == "Idle" and speed[frame] > 0.1:
        state, frames_in_state = "Run", 0                         # Idle -> Run: Speed > 0.1
    elif state == "Run" and speed[frame] < 0.1:
        state, frames_in_state = "Idle", 0                        # Run -> Idle: Speed < 0.1
    print(f"frame {frame}: Speed {speed[frame]}, state {state}")
    frames_in_state += 1`, after: `The hit on frame 4 interrupts the run through Any State. Hurt then plays its three frames even though Speed stays at 3, because only its exit time leads out of it.

On frame 7 it returns to Idle, and a frame later the Speed of 0 keeps it there. Had Speed still been 3, Idle would have gone back to Run on frame 8.`, predict: { type: 'mcq', q: 'In the run above, on which frame does the Animator leave Hurt?', options: ['Frame 7', 'Frame 5', 'Frame 8', 'It never leaves Hurt'], answer: 0, explain: 'Hurt starts on frame 4 and lasts 3 frames, 4, 5 and 6, so its exit time takes it to Idle on frame 7.', expect: ['frame 7: Speed 3, state Idle'] } },
      { type: 'text', title: 'Driving the Animator from code', md: `Game code sets parameters and leaves the choice of clips to the controller:

- \`animator.SetFloat("Speed", speed)\`
- \`SetBool("Grounded", grounded)\`
- \`SetTrigger("Hurt")\`

Turn the names into ids once with \`Animator.StringToHash\`, so that each frame avoids looking up a string. \`SetFloat\` can also take a damping time, which eases the value towards its target over a fraction of a second, so that a blend tree does not jump.

An **Animation Event** calls a method of a script on the same object, at a chosen frame of a clip. Use one for a footstep sound when the foot lands, or the moment a sword's swing can hit. Add it in the Animation window's event row, and pick the method by name.` },
      { type: 'code', title: 'A hero\'s animation script', lang: 'csharp', run: false, md: `PlayerAnimation reads the [CharacterController](#/concept/character-controller), the movement component of the character controller lesson, and feeds the Animator. Footstep is called by Animation Events on the run clip. The script reads no input itself.`, code: `using UnityEngine;

[RequireComponent(typeof(Animator))]
public class PlayerAnimation : MonoBehaviour
{
    static readonly int Speed = Animator.StringToHash("Speed");
    static readonly int Grounded = Animator.StringToHash("Grounded");
    static readonly int Hurt = Animator.StringToHash("Hurt");

    [SerializeField] CharacterController controller;
    [SerializeField] AudioSource feet;
    [SerializeField] AudioClip[] steps;
    Animator animator;

    void Awake() => animator = GetComponent<Animator>();

    void Update()
    {
        Vector3 v = controller.velocity;
        v.y = 0f;                                              // running speed only
        animator.SetFloat(Speed, v.magnitude, 0.1f, Time.deltaTime);   // eased over 0.1 s
        animator.SetBool(Grounded, controller.isGrounded);
    }

    public void TakeHit() => animator.SetTrigger(Hurt);      // Any State -> Hurt uses it up

    public void Footstep()                                   // called by Animation Events on the run clip
    {
        if (steps.Length > 0) feet.PlayOneShot(steps[Random.Range(0, steps.Length)]);
    }
}` },
      { type: 'check', question: { type: 'mcq', q: 'A hurt trigger is set while the hero is already in the Hurt state, whose Any State transition cannot go to itself. What happens to the trigger?', options: ['It stays set, and sends the hero back to Hurt as soon as Hurt ends', 'It is thrown away at once', 'It restarts the Hurt clip immediately', 'It sets Speed to 0'], answer: 0, explain: 'A trigger resets only when a transition uses it. Call ResetTrigger when a stale trigger should not fire later.' } }
    ],
    when: `- Use Animation Clips for anything that moves the same way every time: doors, pickups, UI, characters.
- Use sprite swaps for 2D characters, and an Animator Controller whenever an object has more than one clip.
- Drive the Animator with parameters from code, and keep the choice of clip inside the controller.`,
    pitfalls: `- Setting a trigger every frame, or leaving one set, so that an animation plays again later; use a Bool for states that last, or ResetTrigger.
- Has Exit Time ticked on a transition that should fire at once, such as Idle to Run, so that the hero finishes the idle clip before running.
- Animating a Transform's position in a clip while a script or physics also moves it.
- Looking up parameter names as strings in every frame instead of hashing them once.
- Animation Events naming a method that no script on the object has, which logs an error each time the event fires.`,
    takeaways: [
      'An Animation Clip stores keyframes of properties over time; sprite animation swaps the sprite.',
      'An Animator Controller is a state machine: states play clips, transitions fire on parameter conditions.',
      'Triggers reset when a transition uses them; Has Exit Time waits for the clip to reach its exit time.',
      'Scripts set parameters, hashed with StringToHash; Animation Events call scripts from frames of a clip.'
    ],
    quiz: [
      { type: 'mcq', q: 'Which parameter type resets itself when a transition uses it?', options: ['Trigger', 'Bool', 'Float', 'Int'], answer: 0, explain: 'A trigger is a Bool that the controller resets once a transition has used it.' },
      { type: 'mcq', q: 'Idle goes to Run when Speed > 0.1, but the hero keeps idling for most of a second after the stick is pushed. What is the likely cause?', options: ['Has Exit Time is ticked on the Idle to Run transition', 'The Speed parameter is a Bool', 'The Animator is disabled', 'The run clip has no keyframes'], answer: 0, explain: 'With an exit time the transition waits for the idle clip to reach it, even when the condition already holds.' },
      { type: 'tf', q: 'All the conditions of a transition must hold for it to fire.', answer: true, explain: 'Conditions on one transition are combined with and; use two transitions for an or.' },
      { type: 'fill', q: 'A sprite animation has 8 frames and a Sample Rate of 12. How many seconds does one loop take? Give two decimals.', answer: ['0.67', '.67', '0.666', '0.667'], explain: '8 / 12 ≈ 0.67 s.' },
      { type: 'order', q: 'Put the steps of a sprite-sheet animation in order.', items: ['Import the sheet with Sprite Mode Multiple', 'Slice it in the Sprite Editor', 'Select the frames of one animation', 'Drag them onto the Scene to create the clip and controller', 'Set the clip\'s Sample Rate'], explain: 'Import, slice, select, drag, then tune the speed.' },
      { type: 'match', q: 'Match each Animator part to its job.', pairs: [['State', 'Plays a clip'], ['Transition', 'Moves between states when its conditions hold'], ['Parameter', 'A value that scripts set'], ['Animation Event', 'Calls a script method at a frame of a clip']], explain: 'States and transitions form the machine; parameters and events connect it to code.' }
    ],
    problems: [
      {
        id: 'animator-states',
        title: 'Run the Animator',
        difficulty: 'medium',
        prompt: `Write \`animator_states(speeds, hurts, hurt_frames)\` that runs a small Animator Controller frame by frame and returns the list of states, one per frame. It starts in \`'Idle'\`. On each frame, in this order:

1. If \`hurts\` has a 1 (or True) on this frame, set the Hurt trigger. A trigger stays set until a transition uses it.
2. Then take the first transition that applies, or none:
   - the trigger is set and the state is not \`'Hurt'\`: go to \`'Hurt'\` and reset the trigger;
   - the state is \`'Hurt'\` and it has already lasted \`hurt_frames\` frames: go to \`'Idle'\`;
   - the state is \`'Idle'\` and the speed is above 0.1: go to \`'Run'\`;
   - the state is \`'Run'\` and the speed is less than 0.1: go to \`'Idle'\`. As with Unity's Greater and Less conditions, both comparisons are strict.
3. Record the state for this frame.

A state has lasted 1 frame on the frame after it was entered. The lesson's sample does the same with a counter that starts at 0 when the state is entered and grows by 1 at the end of every frame.

Example: \`animator_states([0, 0, 0, 0, 0, 0], [0, 1, 0, 0, 0, 0], 2)\` returns \`['Idle', 'Hurt', 'Hurt', 'Idle', 'Idle', 'Idle']\`.`,
        starter: `def animator_states(speeds, hurts, hurt_frames):
    return ['Run' if s > 0.1 else 'Idle' for s in speeds]     # no Hurt at all`,
        solution: `def animator_states(speeds, hurts, hurt_frames):
    state, age, trigger = 'Idle', 0, False
    out = []
    for speed, hurt in zip(speeds, hurts):
        trigger = trigger or bool(hurt)
        if trigger and state != 'Hurt':
            state, age, trigger = 'Hurt', 0, False
        elif state == 'Hurt' and age >= hurt_frames:
            state, age = 'Idle', 0
        elif state == 'Idle' and speed > 0.1:
            state, age = 'Run', 0
        elif state == 'Run' and speed < 0.1:
            state, age = 'Idle', 0
        out.append(state)
        age += 1
    return out`,
        hints: ['Keep three variables across frames: the state, how many frames it has lasted, and whether the trigger is set.', 'Use if and elif, so that at most one transition fires per frame, and reset the frame count whenever the state changes.'],
        explain: `A second hit during Hurt leaves the trigger set, so the hero is hurt again the moment the first Hurt ends: the stale trigger that surprises many Unity projects. In a real controller, the Any State transition's Can Transition To Self option decides whether a hit can restart Hurt at once, and ResetTrigger clears a trigger that should not fire later.`,
        tests: [
          { call: 'animator_states([0, 1, 1, 0], [0, 0, 0, 0], 3)', expect: "['Idle', 'Run', 'Run', 'Idle']" },
          { call: 'animator_states([0, 0, 0, 0, 0, 0], [0, 1, 0, 0, 0, 0], 2)', expect: "['Idle', 'Hurt', 'Hurt', 'Idle', 'Idle', 'Idle']" },
          { call: 'animator_states([2, 2, 2, 2, 2, 2], [0, 1, 0, 0, 0, 0], 2)', expect: "['Run', 'Hurt', 'Hurt', 'Idle', 'Run', 'Run']" },
          { name: 'a second hit during Hurt waits', call: 'animator_states([0, 0, 0, 0, 0, 0, 0], [0, 1, 1, 0, 0, 0, 0], 2)', expect: "['Idle', 'Hurt', 'Hurt', 'Idle', 'Hurt', 'Hurt', 'Idle']", hidden: true },
          { name: 'exactly 0.1 changes nothing', call: 'animator_states([0.1, 0.11, 0.1, 0.05], [0, 0, 0, 0], 1)', expect: "['Idle', 'Run', 'Run', 'Idle']", hidden: true },
          { name: 'no frames', call: 'animator_states([], [], 3)', expect: '[]', hidden: true }
        ]
      }
    ],
    refs: [
      { title: 'Animation window (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/AnimationEditorGuide.html' },
      { title: 'Introduction to Animator Controllers (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/class-AnimatorController.html' },
      { title: 'Animation Parameters (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/AnimationParameters.html' },
      { title: 'Animation transitions (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/class-Transition.html' },
      { title: 'Animation Blend Trees (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/class-BlendTree.html' },
      { title: 'Add an Animation Event (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/script-AnimationWindowEvent.html' },
      { title: 'Cut out sprites from a texture (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/sprite/sprite-editor/use-editor.html' },
      { title: 'Animator.StringToHash (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/Animator.StringToHash.html' }
    ]
  },
  // =====================================================================================
  {
    id: 'enemy-state-machines',
    branch: 'play',
    title: 'Enemy AI with State Machines',
    short: 'Enemy AI',
    level: 2,
    minutes: 45,
    prereqs: ['cs-classes', 'vectors', 'monobehaviour-lifecycle'],
    softPrereqs: ['cs-inheritance-interfaces'],
    tags: ['AI', 'enemy', 'finite state machine', 'FSM', 'patrol', 'chase', 'attack', 'waypoints', 'line of sight', 'steering', 'seek', 'arrive', 'slowing radius', 'Craig Reynolds', 'F.E.A.R.', 'GOAP'],
    summary: 'Most game enemies are finite state machines: a few states such as patrol, chase and attack, each with its own behaviour, and transitions checked every frame from what the enemy senses. Steering moves them smoothly: seek turns the velocity towards a target within a limit, and arrive slows down inside a radius so that the enemy stops where it should instead of overshooting.',
    why: `Enemies that react believably are a large part of what makes a game feel alive, and most of them are built from a handful of states and two or three steering rules. Laid out as a state machine, an enemy's behaviour can be read, tested and tuned one transition at a time, instead of being a tangle of flags in Update that nobody dares to change.`,
    objectives: [
      'Design an enemy as a finite state machine with states, transitions and the senses that drive them',
      'Implement seek and arrive steering, and explain why arrive stops without overshooting',
      'Write an enemy in Unity that patrols waypoints, chases on sight and attacks in range'
    ],
    sections: [
      { type: 'text', title: 'States and transitions', md: `A **finite state machine** gives an enemy one state at a time, each with its own behaviour, and a list of transitions between them:

| State | Does | Leaves when | To |
| --- | --- | --- | --- |
| Patrol | walks between waypoints | it sees the player | Chase |
| Chase | runs at the player | the player is within reach | Attack |
| Chase | | it has not seen the player for 2 s | Patrol |
| Attack | strikes | the player steps out of reach | Chase |

Every frame the enemy **senses**, such as the distance to the player and the line of sight from [the raycasts lesson](#/concept/raycasts), then checks the transitions of its current state, then **acts** in the state it ends up in. Only the current state's transitions are checked, so each state's logic stays small. The game's own states, from [the saving lesson](#/concept/game-state-saving), work the same way.` },
      { type: 'code', title: 'Five seconds of a guard', md: `A guard with a view distance of 8 m and a reach of 1.5 m, every half second, as the player walks up and then slips away behind a wall.`, code: `VIEW, ATTACK, GIVE_UP = 8.0, 1.5, 2.0         # metres, metres, seconds without sight before giving up
frames = [(12, True), (7, True), (4, True), (1.2, True), (2.5, True), (6, False), (6, False), (6, False), (9, False), (9, False)]
state, unseen = "Patrol", 0.0
for i, (distance, line_of_sight) in enumerate(frames):         # one row every 0.5 s
    sees = line_of_sight and distance <= VIEW
    unseen = 0.0 if sees else unseen + 0.5
    if state == "Patrol" and sees:
        state = "Chase"
    elif state == "Chase" and sees and distance <= ATTACK:
        state = "Attack"
    elif state == "Attack" and distance > ATTACK:
        state = "Chase"
    elif state == "Chase" and unseen >= GIVE_UP:
        state = "Patrol"
    print(f"t = {i * 0.5:.1f} s: distance {distance}, sees {sees}, state {state}")`, after: `At 12 m the player is beyond the view distance, so the guard keeps patrolling. It chases from 7 m, attacks at 1.2 m and chases again when the player steps back to 2.5 m. Behind the wall the line of sight is lost, and the guard keeps chasing for two seconds, towards where the player was last seen, before it gives up at 4.0 s.`, predict: { type: 'mcq', q: 'The guard loses sight of the player at 2.5 s and gives up after 2 s without sight. In which state is it at 3.5 s?', options: ['Chase', 'Patrol', 'Attack', 'It has no state'], answer: 0, explain: 'At 3.5 s it has gone 1.5 s without sight, less than 2 s, so it is still chasing; it returns to Patrol at 4.0 s.', expect: ['t = 3.5 s: distance 6, sees False, state Chase'] } },
      { type: 'demo', title: 'Step through the guard\'s decisions', md: `Each frame the guard senses, checks the transitions of its state, and acts.`, demo: 'walk-enemy-brain' },
      { type: 'text', title: 'Steering: seek and arrive', md: `Teleporting an enemy towards its target looks robotic. Steering, from Craig Reynolds' Steering Behaviors for Autonomous Characters (GDC 1999), gives motion with weight: work out the velocity you want, and change the current velocity towards it by a limited amount each step.

$$ desired = (target − position) / distance × speed    steering = desired − velocity $$
:::where
desired — the velocity the enemy wants: towards the target at the chosen speed
target — the point it moves to
position — where it is now
distance — how far the target is, the length of target − position
speed — the top speed when seeking; inside the slowing radius when arriving, top speed × distance / slowing radius
steering — the change it wants; it is cut to at most the top acceleration × Δt
velocity — its current velocity
:::

**Seek** always wants the top speed, so it arrives fast and overshoots, then swings back and forth. **Arrive** lowers the wanted speed in proportion to the distance once inside a **slowing radius**, so it brakes in time and stops on the target.` },
      { type: 'code', title: 'Seek against arrive', md: `An enemy 10 m from its target, with a top speed of 5 m/s, a top acceleration of 10 m/s² and, for arrive, a slowing radius of 3 m, stepped every 0.02 s.`, code: `import math

def approach(arrive, max_speed=5.0, max_force=10.0, slowing=3.0, dt=0.02):
    x, v, furthest, settled = 0.0, 0.0, 0.0, None
    target = 10.0
    for step in range(1, 401):                       # eight seconds of steps of 0.02 s
        offset = target - x
        speed = max_speed
        if arrive and abs(offset) < slowing:
            speed = max_speed * abs(offset) / slowing    # slow down inside the slowing radius
        desired = math.copysign(speed, offset)           # the velocity it wants
        steering = max(-max_force * dt, min(max_force * dt, desired - v))   # limited change per step
        v += steering
        x += v * dt
        furthest = max(furthest, x)
        if settled is None and abs(target - x) < 0.05 and abs(v) < 0.05:
            settled = step * dt
    return furthest, settled

for name, arrive in [("seek", False), ("arrive", True)]:
    furthest, settled = approach(arrive)
    end = f"settles after {settled:.2f} s" if settled is not None else "never settles in 8 s"
    print(f"{name:6}: goes {max(0.0, furthest - 10):.2f} m past the target, {end}")`, after: `Seek reaches the target at full speed, needs a second to brake, and ends up 1.3 m past it; then it seeks back, overshoots again, and never settles. Arrive starts braking 3 m out and settles in 4.38 s without passing the target at all. Seek suits a missile that should hit; arrive suits anything that should stop.`, predict: { type: 'mcq', q: 'Which of the two goes past the target?', options: ['Seek, by about 1.3 m', 'Arrive, by about 1.3 m', 'Both', 'Neither'], answer: 0, explain: 'Seek wants top speed right up to the target, and the limited acceleration cannot stop it in time.', expect: ['seek  : goes 1.30 m past the target, never settles in 8 s'] } },
      { type: 'demo', title: 'Steer towards a target', md: `An enemy starts on the left, moving upwards, and steers towards the target on the right. Change its limits and the slowing radius.`, demo: 'steering' },
      { type: 'code', title: 'A guard in Unity', lang: 'csharp', run: false, md: `EnemyBrain patrols waypoints, chases when it sees the player, attacks in reach and gives up after losing sight. It moves with arrive steering on a kinematic Rigidbody, checks line of sight with a raycast, and keeps the state in a nested enum. It reads no input.`, code: `using UnityEngine;

[RequireComponent(typeof(Rigidbody))]
public class EnemyBrain : MonoBehaviour
{
    public enum State { Patrol, Chase, Attack }

    [SerializeField] Transform player;
    [SerializeField] Transform[] waypoints;
    [SerializeField] LayerMask blocksSight;                 // walls, not the player
    [SerializeField] float viewDistance = 8f, reach = 1.5f, giveUpAfter = 2f;
    [SerializeField] float maxSpeed = 4f, maxAcceleration = 12f, slowingRadius = 2f;

    public State Current { get; private set; } = State.Patrol;
    Rigidbody body;
    Vector3 velocity, lastSeen;
    float unseen;
    int waypoint;

    void Awake()
    {
        body = GetComponent<Rigidbody>();
        body.isKinematic = true;                             // moved by this script, not by forces
    }

    void FixedUpdate()
    {
        bool sees = CanSee();                                // sense
        unseen = sees ? 0f : unseen + Time.fixedDeltaTime;
        if (sees) lastSeen = player.position;
        float distance = Vector3.Distance(transform.position, player.position);

        switch (Current)                                     // check this state's transitions
        {
            case State.Patrol: if (sees) Current = State.Chase; break;
            case State.Chase:
                if (sees && distance <= reach) Current = State.Attack;
                else if (unseen >= giveUpAfter) Current = State.Patrol;
                break;
            case State.Attack: if (distance > reach) Current = State.Chase; break;
        }

        Vector3 target = Current == State.Patrol ? waypoints[waypoint].position     // act
                       : Current == State.Chase ? lastSeen
                       : transform.position;                 // attacking: stand still and strike
        if (Current == State.Patrol && Vector3.Distance(transform.position, target) < 0.3f)
            waypoint = (waypoint + 1) % waypoints.Length;
        Arrive(target);
    }

    void Arrive(Vector3 target)
    {
        Vector3 offset = target - transform.position;
        offset.y = 0f;
        float distance = offset.magnitude;
        float speed = distance < slowingRadius ? maxSpeed * distance / slowingRadius : maxSpeed;
        Vector3 desired = distance > 0.001f ? offset / distance * speed : Vector3.zero;
        Vector3 steering = Vector3.ClampMagnitude(desired - velocity, maxAcceleration * Time.fixedDeltaTime);
        velocity += steering;
        body.MovePosition(body.position + velocity * Time.fixedDeltaTime);
    }

    bool CanSee()
    {
        Vector3 eye = transform.position + Vector3.up * 1.6f;
        Vector3 toPlayer = player.position + Vector3.up * 1.6f - eye;
        return toPlayer.magnitude <= viewDistance
            && !Physics.Raycast(eye, toPlayer.normalized, toPlayer.magnitude, blocksSight, QueryTriggerInteraction.Ignore);
    }
}` },
      { type: 'text', title: 'Beyond a few states', md: `Finite state machines grow awkward past a dozen states, because every new state needs transitions to and from many others. Larger games add structure: **hierarchical** state machines nest states, such as Combat holding Chase and Attack; **behaviour trees** compose behaviours from reusable branches; and **planners** let each enemy choose a sequence of actions to reach a goal, as the case study below describes. With [inheritance and interfaces](#/concept/cs-inheritance-interfaces), each state can also become a class with Enter, Tick and Exit methods instead of a case in a switch.` },
      { type: 'check', question: { type: 'mcq', q: 'A guard keeps switching between Chase and Attack many times a second while the player stands right at its reach. What is a common fix?', options: ['Use a larger distance to leave Attack than to enter it', 'Check the transitions less often than every frame', 'Remove the Attack state', 'Raise the view distance'], answer: 0, explain: 'Two thresholds, such as entering Attack at 1.5 m and leaving it at 2 m, keep small movements from flipping the state back and forth.' } }
    ],
    when: `- Use a finite state machine for enemies with a handful of clear behaviours, and check transitions every frame from what the enemy senses.
- Use arrive for anything that should stop at its target, and seek for things that should hit it.
- Move to hierarchical state machines, behaviour trees or planners once the transitions become hard to follow.`,
    pitfalls: `- Checking every transition from every state, instead of only the current state's, so that states fight each other.
- One threshold to enter and leave a state, so that an enemy flickers between two states at the boundary.
- Seek used for stopping, so that enemies overshoot and jitter around their target.
- Chasing the player's current position after losing sight, which reads as cheating; chase the last seen position instead.
- Moving a Rigidbody enemy with transform.position, which skips the physics engine.`,
    takeaways: [
      'An enemy FSM senses, checks its current state\'s transitions, then acts in the state it is in.',
      'Steering adds desired − velocity, limited to the top acceleration × Δt, to the velocity each step.',
      'Arrive scales the wanted speed by distance / slowing radius inside that radius, and stops without overshooting.',
      'Large AI uses hierarchical state machines, behaviour trees or planners on top of the same idea.'
    ],
    quiz: [
      { type: 'mcq', q: 'Which behaviour stops at its target without overshooting?', options: ['Arrive', 'Seek', 'Flee', 'Wander'], answer: 0, explain: 'Arrive lowers the wanted speed inside the slowing radius.' },
      { type: 'fill', q: 'An enemy with a top speed of 6 m/s is 1 m from its target, with a slowing radius of 3 m. What speed does arrive want, in m/s?', answer: ['2'], explain: '6 × 1 / 3 = 2 m/s.' },
      { type: 'tf', q: 'In a finite state machine, each frame checks only the transitions that leave the current state.', answer: true, explain: 'That keeps each state\'s logic small and stops states from fighting.' },
      { type: 'mcq', q: 'After losing sight of the player, where should a chasing guard head?', options: ['To the position where it last saw the player', 'To the player\'s current position', 'Back to its first waypoint at once', 'Nowhere: it should stop'], answer: 0, explain: 'Going to the last seen position looks fair, while tracking the hidden player looks like cheating.' },
      { type: 'order', q: 'Put one frame of the enemy\'s update in order.', items: ['Sense: distance and line of sight', 'Check the current state\'s transitions', 'Change the state if one fires', 'Act: move or strike in the current state'], explain: 'Sense, decide, then act, every frame.' },
      { type: 'multi', q: 'Which of these keep an enemy from flickering between Chase and Attack? Select all that apply.', options: ['Entering Attack at 1.5 m and leaving it at 2 m', 'A short minimum time in Attack before it can leave', 'Checking transitions twice per frame', 'Removing the line of sight test'], answer: [0, 1], explain: 'Different thresholds and a minimum time in a state both stop small movements from flipping it.' }
    ],
    problems: [
      {
        id: 'arrive-step',
        title: 'One Step of Arrive',
        difficulty: 'medium',
        prompt: `Write \`arrive_velocity(position, velocity, target, max_speed, max_accel, slowing_radius, dt)\` that returns the enemy's new velocity after one step of arrive steering. Positions and velocities are pairs \`(x, y)\`.

1. The offset is target − position, and the distance is its length.
2. The wanted speed is \`max_speed\`, or, when the distance is less than \`slowing_radius\`, \`max_speed * distance / slowing_radius\`.
3. The desired velocity points along the offset with the wanted speed, or is (0, 0) when the distance is 0.
4. The steering is desired − velocity. If its length is more than \`max_accel * dt\`, scale it down to that length.
5. Return velocity + steering, as a pair.

Example: \`arrive_velocity((0, 0), (0, 0), (10, 0), 5, 10, 3, 0.1)\` returns \`(1.0, 0.0)\`: the enemy wants (5, 0), but may only change its velocity by 1 in one step.`,
        starter: `import math

def arrive_velocity(position, velocity, target, max_speed, max_accel, slowing_radius, dt):
    ox, oy = target[0] - position[0], target[1] - position[1]
    d = math.hypot(ox, oy) or 1
    return (ox / d * max_speed, oy / d * max_speed)        # jumps to full speed at once: no limit, no slowing`,
        solution: `import math

def arrive_velocity(position, velocity, target, max_speed, max_accel, slowing_radius, dt):
    ox, oy = target[0] - position[0], target[1] - position[1]
    distance = math.hypot(ox, oy)
    if distance == 0:
        dx, dy = 0.0, 0.0
    else:
        speed = max_speed if distance >= slowing_radius else max_speed * distance / slowing_radius
        dx, dy = ox / distance * speed, oy / distance * speed
    sx, sy = dx - velocity[0], dy - velocity[1]
    length = math.hypot(sx, sy)
    limit = max_accel * dt
    if length > limit:
        sx, sy = sx / length * limit, sy / length * limit
    return (velocity[0] + sx, velocity[1] + sy)`,
        hints: ['math.hypot(x, y) is the length of the vector (x, y).', 'Scaling a vector to length L: divide it by its own length, then multiply by L. This is what Vector3.ClampMagnitude does.'],
        explain: `This is the Arrive method of the lesson's EnemyBrain in two dimensions. Limiting the steering, not the velocity, is what gives motion its weight: an enemy that wants to turn round cannot do so in one step, so it swings through a curve. When it is already moving at the speed it wants, the steering is zero and nothing changes.`,
        tests: [
          { call: 'arrive_velocity((0, 0), (0, 0), (10, 0), 5, 10, 3, 0.1)', expect: '(1.0, 0.0)' },
          { call: 'arrive_velocity((0, 0), (4.5, 0), (10, 0), 5, 10, 3, 0.1)', expect: '(5.0, 0.0)' },
          { call: 'arrive_velocity((8.5, 0), (5, 0), (10, 0), 5, 10, 3, 0.1)', expect: '(4.0, 0.0)' },
          { name: 'braking inside the slowing radius', call: 'arrive_velocity((8.5, 0), (5, 0), (10, 0), 5, 100, 3, 0.1)', expect: '(2.5, 0.0)', hidden: true },
          { name: 'already on the target', call: 'arrive_velocity((0, 0), (0, 0), (0, 0), 5, 10, 3, 0.1)', expect: '(0.0, 0.0)', hidden: true },
          { name: 'turning from moving up', call: 'arrive_velocity((0, 0), (0, 3), (4, 0), 5, 10, 2, 0.1)', expect: '(5 / 34 ** 0.5, 3 - 3 / 34 ** 0.5)', hidden: true },
          { name: 'a large acceleration reaches the wanted speed', call: 'arrive_velocity((1, 1), (0, 0), (1, 2.5), 6, 1000, 3, 0.02)', expect: '(0.0, 3.0)', hidden: true }
        ]
      }
    ],
    refs: [
      { title: 'Craig Reynolds: Steering Behaviors For Autonomous Characters (GDC 1999)', url: 'https://www.red3d.com/cwr/steer/gdc99/' },
      { title: 'Vector3.ClampMagnitude (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/Vector3.ClampMagnitude.html' },
      { title: 'Rigidbody.MovePosition (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/Rigidbody.MovePosition.html' },
      { title: 'GDC Vault: Three States and a Plan: The AI of F.E.A.R. (GDC 2006)', url: 'https://www.gdcvault.com/play/1013282/Three-States-and-a-Plan' }
    ]
  },
  // =====================================================================================
  {
    id: 'pathfinding-astar',
    branch: 'play',
    title: 'A* Pathfinding on a Grid',
    short: 'A*',
    level: 3,
    minutes: 45,
    prereqs: ['enemy-state-machines'],
    tags: ['pathfinding', 'A*', 'Dijkstra', 'grid', 'graph', 'heuristic', 'Manhattan distance', 'open set', 'priority queue', 'admissible heuristic', 'parents', 'path reconstruction', 'weighted A*', 'hierarchical pathfinding'],
    summary: 'Find the shortest way around walls on a grid with A*, the search behind most game pathfinding. A* always tries next the cell on the most promising route: the cost so far plus an estimate of the cost still to go. That estimate lets it check far fewer cells than a search without one.',
    why: `After this lesson you can make an enemy or a unit find its way around walls, and predict what that search will cost.

Enemies that walk into walls, units that take absurd detours, and frame rates that drop when a hundred units ask for a path at once: these are all pathfinding problems.

A* is the algorithm behind most game pathfinding, including Unity's [NavMesh](#/concept/navmesh) system for characters in 3D levels. It has three ingredients:

- the cost so far;
- an estimate of the cost still to go;
- a list of cells waiting to be explored, ordered by the sum of the two.

Once you understand them, both the paths A* returns and the time it takes become predictable.`,
    objectives: [
      'Run A* by hand on a small grid, keeping track of the open set, g, h and f',
      'Choose a heuristic that keeps paths shortest, and say what a stronger one trades away',
      'Implement A* in Python and C#, and rebuild the path from the parents it records'
    ],
    sections: [
      { type: 'text', title: 'Searching a grid', md: `A grid is a graph: every walkable cell is a node, joined to its four neighbours, or eight with diagonals. A search keeps:

- the **open set**: cells it has found but not yet expanded;
- for every cell found, **g**: the cost of the best path found so far from the start;
- for every cell found, its **parent**: the cell it was reached from on that path.

**Expanding** a cell means taking it out of the open set and trying each of its neighbours. If going through this cell gives a neighbour a lower g than it had, the search records the new g and parent, and puts the neighbour in the open set.

**Dijkstra's algorithm** always expands the open cell with the lowest g. So it spreads out evenly in every direction, like a ripple, until it reaches the goal.` },
      { type: 'text', title: 'A heuristic points the way', md: `A* adds an estimate of the cost still to go from a cell to the goal. This estimate is the **heuristic**, h. A* expands the open cell with the lowest sum:

$$ f = g + h $$
:::where
f — the estimated cost of the whole path through the cell
g — the cost of the best path found so far from the start to the cell
h — the estimated cost from the cell to the goal
:::

On a four-way grid where every step costs 1, a good h is the **Manhattan distance**, |dx| + |dy|. That is the number of columns plus the number of rows between the cell and the goal. It is the exact cost when nothing is in the way, and never more than the real cost.

A heuristic that never overestimates is called **admissible**. With an admissible heuristic, A* still returns a shortest path. Three more points:

- On an eight-way grid, use the octile distance instead, which allows for diagonal steps.
- Multiplying h by a weight above 1 makes the search greedier: it expands fewer cells but may return a longer path.
- When two cells tie on f, expanding the one with the smaller h first keeps the search heading for the goal.` },
      { type: 'code', title: 'Dijkstra against A*', md: `The same search with and without the heuristic, on a map where a wall stands between the start S and the goal G.`, code: `import heapq
import math

GRID = [
    "..............",
    "..............",
    "....#######...",
    "..........#...",
    "..S.......#.G.",
    "..........#...",
    "....#######...",
    "..............",
]

def find(ch):
    for r, row in enumerate(GRID):
        if ch in row:
            return (r, row.index(ch))

def neighbours(cell):
    r, c = cell
    for nr, nc in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
        if 0 <= nr < len(GRID) and 0 <= nc < len(GRID[0]) and GRID[nr][nc] != "#":
            yield (nr, nc)

def search(start, goal, use_h):
    def h(cell):                                         # Manhattan distance to the goal, or 0 for Dijkstra
        return abs(cell[0] - goal[0]) + abs(cell[1] - goal[1]) if use_h else 0
    open_set = [(h(start), h(start), 0, start)]          # (f, h, g, cell): on equal f, the cell nearer the goal first
    came_from, g, expanded = {start: None}, {start: 0}, 0
    while open_set:
        f, _, cost, cell = heapq.heappop(open_set)
        if cost > g[cell]:
            continue                                      # an old entry: this cell was reached more cheaply since
        expanded += 1
        if cell == goal:
            break
        for nxt in neighbours(cell):
            if cost + 1 < g.get(nxt, math.inf):
                g[nxt], came_from[nxt] = cost + 1, cell
                heapq.heappush(open_set, (cost + 1 + h(nxt), h(nxt), cost + 1, nxt))
    path, cell = [], goal
    while cell is not None:                               # follow the parents back from the goal
        path.append(cell)
        cell = came_from[cell]
    return path[::-1], expanded

start, goal = find("S"), find("G")
cells = sum(ch != "#" for row in GRID for ch in row)
for name, use_h in [("Dijkstra (h = 0)", False), ("A* (Manhattan h)", True)]:
    path, expanded = search(start, goal, use_h)
    print(f"{name}: a path of {len(path) - 1} steps, after expanding {expanded} of the {cells} open cells")`, after: `Both find a path of 16 steps, and both paths are shortest. Dijkstra expands 93 of the 95 walkable cells, nearly the whole map, before it reaches the goal. A* expands 45, because cells that lead away from the goal have a higher f and wait in the open set.

The heapq module keeps the open set as a **priority queue**, which always hands out the entry with the lowest f first. When a cell is later reached more cheaply, its old entry goes out of date, and the search skips it when it comes out.`, predict: { type: 'mcq', q: 'On the map above, Dijkstra expands 93 cells to find a path of 16 steps. About how many does A* with the Manhattan heuristic expand?', options: ['About half as many', 'All 95', 'Only the 17 cells of the path', 'More than Dijkstra'], answer: 0, explain: 'It expands 45: the cells behind the start and above and below the wall have a high f and are never needed.', expect: ['A* (Manhattan h): a path of 16 steps, after expanding 45 of the 95 open cells'] } },
      { type: 'demo', title: 'Step through A*', md: `A* on a small grid, one expansion at a time: watch the open set, g, h and f, and the parents that rebuild the path.`, demo: 'walk-astar' },
      { type: 'chart', title: 'Cells expanded as the map grows', md: `Square maps from 10 × 10 to 80 × 80 cells. A wall runs across the middle, with one gap at the far end. The search runs from one corner to the corner below it.`, chart: { kind: 'line', x: [10, 20, 30, 40, 50, 60, 70, 80], series: [
        { name: 'Dijkstra', y: [91, 381, 871, 1561, 2451, 3541, 4831, 6321] },
        { name: 'A*, Manhattan', y: [60, 220, 480, 840, 1300, 1860, 2520, 3280] }
      ], xLabel: 'Map width and height (cells)', yLabel: 'Cells expanded' }, after: `Both counts grow with the area of the map, because the wall forces the path to detour through half of it. A* expands about half as many cells as Dijkstra at every size: 3280 against 6321 on the largest map. Numbers from tools/charts/astar_expanded.py.` },
      { type: 'demo', title: 'Draw walls and compare', md: `Click cells, or move the cross-hair with the arrow keys and press Enter, to add and remove walls. Compare the cells each search expands and the path it returns.`, demo: 'astar-grid' },
      { type: 'code', title: 'A* in C#', lang: 'csharp', run: false, md: `GridPathfinder finds a path on a grid of walkable cells, and returns it as a list of cells, or null when there is none. It is plain C#, with no input or Unity objects except Vector2Int.

The open set is a plain list, searched for the lowest f. That is fine for grids of a few thousand cells; a binary heap (the structure behind Python's heapq) makes big searches faster.`, code: `using System.Collections.Generic;
using UnityEngine;

public static class GridPathfinder
{
    static readonly Vector2Int[] Steps = { Vector2Int.up, Vector2Int.down, Vector2Int.left, Vector2Int.right };

    public static List<Vector2Int> FindPath(bool[,] walkable, Vector2Int start, Vector2Int goal)
    {
        var open = new List<Vector2Int> { start };
        var g = new Dictionary<Vector2Int, int> { [start] = 0 };
        var parent = new Dictionary<Vector2Int, Vector2Int>();
        while (open.Count > 0)
        {
            int best = 0;                                          // the open cell with the lowest f = g + h
            for (int i = 1; i < open.Count; i++)
                if (F(open[i]) < F(open[best]) || (F(open[i]) == F(open[best]) && H(open[i]) < H(open[best]))) best = i;
            Vector2Int cell = open[best];
            open.RemoveAt(best);
            if (cell == goal) return Rebuild(parent, start, goal);
            foreach (var step in Steps)
            {
                Vector2Int next = cell + step;
                if (next.x < 0 || next.y < 0 || next.x >= walkable.GetLength(0) || next.y >= walkable.GetLength(1) || !walkable[next.x, next.y]) continue;
                int cost = g[cell] + 1;
                if (g.TryGetValue(next, out int known) && known <= cost) continue;
                g[next] = cost;
                parent[next] = cell;
                if (!open.Contains(next)) open.Add(next);
            }
        }
        return null;                                               // the goal cannot be reached

        int H(Vector2Int c) => Mathf.Abs(c.x - goal.x) + Mathf.Abs(c.y - goal.y);
        int F(Vector2Int c) => g[c] + H(c);
    }

    static List<Vector2Int> Rebuild(Dictionary<Vector2Int, Vector2Int> parent, Vector2Int start, Vector2Int goal)
    {
        var path = new List<Vector2Int> { goal };
        while (path[path.Count - 1] != start) path.Add(parent[path[path.Count - 1]]);
        path.Reverse();
        return path;
    }
}` },
      { type: 'text', title: 'Big worlds and many agents', md: `A* is quick on small maps, but its cost grows with the area it explores, and a strategy game may need hundreds of paths at once. Games cut the cost in a few standard ways:

- **Hierarchical pathfinding**: search a simplified map first, then refine the path inside it, as in the case study below.
- **Spread the work**: run a few searches per frame, over several frames.
- **Share one search**: a group heading for the same place shares one search, as a **flow field** does (a grid of arrows that point every cell towards the goal).
- **Cache**: keep the paths that are asked for again and again.

Unity's NavMesh shrinks the problem another way. It searches polygons, and there are far fewer of them than the cells of a grid that covers the same level, as [the NavMesh lesson](#/concept/navmesh) shows.` },
      { type: 'check', question: { type: 'mcq', q: 'A* on a four-way grid uses h = 2 × the Manhattan distance to speed it up. What can go wrong?', options: ['It can return a path that is not the shortest', 'It can no longer find any path', 'It expands more cells than Dijkstra', 'Nothing: any heuristic gives the shortest path'], answer: 0, explain: 'Doubling the Manhattan distance can overestimate the real cost, so A* may settle for a longer path; it usually expands fewer cells in exchange.' } }
    ],
    when: `- Use A* for paths on grids and graphs of your own: tile maps, room graphs, waypoint networks.
- Use the Manhattan distance on four-way grids, the octile distance on eight-way grids, and the straight-line distance on graphs in space.
- Use Unity's NavMesh instead for characters walking through 3D levels, and hierarchical or cached searches when many agents need long paths.`,
    pitfalls: `- A heuristic that overestimates, such as the straight-line distance in metres on a grid whose steps cost less than a metre, so that paths are no longer shortest.
- Forgetting to record parents, so that the search finds the goal but cannot say how it got there.
- Expanding a cell again from an out-of-date entry in the open set instead of skipping it.
- Running every agent's search in the same frame, which causes a spike; spread them over frames.
- Diagonal moves that cut the corners of walls; allow a diagonal only when both cells beside it are free.`,
    takeaways: [
      'A* expands the open cell with the lowest f = g + h, and records each cell\'s parent.',
      'An admissible heuristic, one that never overestimates, keeps A* paths shortest.',
      'Dijkstra is A* with h = 0: it spreads in every direction and expands many more cells.',
      'The path is rebuilt by following parents back from the goal, then reversed.'
    ],
    quiz: [
      { type: 'fill', q: 'A cell has g = 7 and h = 5. What is its f?', answer: ['12'], explain: 'f = g + h = 7 + 5 = 12.' },
      { type: 'mcq', q: 'Which heuristic fits a four-way grid where every step costs 1?', options: ['The Manhattan distance, |dx| + |dy|', 'Twice the Manhattan distance', 'The number of walls on the map', 'Always 10'], answer: 0, explain: 'It is exact without walls and never more than the real cost, so A* stays shortest.' },
      { type: 'tf', q: 'Dijkstra\'s algorithm is A* with a heuristic of 0.', answer: true, explain: 'With h = 0, f equals g, and the search expands cells in order of their cost from the start.' },
      { type: 'mcq', q: 'How is the path rebuilt once A* reaches the goal?', options: ['By following each cell\'s parent back from the goal, then reversing the list', 'By running the search again from the goal', 'By sorting the expanded cells by f', 'By taking every cell in the open set'], answer: 0, explain: 'Each cell remembers the cell it was reached from on its best path.' },
      { type: 'order', q: 'Put one iteration of A* in order.', items: ['Take the open cell with the lowest f', 'Stop if it is the goal', 'For each neighbour, work out g through this cell', 'If that g is lower, record it and the parent', 'Put the neighbour in the open set'], explain: 'Take, test, then relax each neighbour.' },
      { type: 'multi', q: 'Which of these make pathfinding for hundreds of units cheaper? Select all that apply.', options: ['Searching a simplified map first, then refining', 'Spreading searches over several frames', 'Sharing one search among units heading for the same place', 'Using a heuristic of 0'], answer: [0, 1, 2], explain: 'A heuristic of 0 turns A* into Dijkstra, which expands more cells, not fewer.' }
    ],
    problems: [
      {
        id: 'grid-path-cost',
        title: 'The Cheapest Way Across',
        difficulty: 'hard',
        prompt: `A map is a list of strings: \`'#'\` is a wall, and a digit from 1 to 9 is the cost of stepping onto that cell, such as 1 for a road and 9 for a swamp. Write \`path_cost(grid, start, goal)\` that returns the lowest total cost of moving from \`start\` to \`goal\`, where each is \`(row, column)\` and moves go up, down, left or right.

- The cost of a path is the sum of the costs of the cells it steps onto; the start cell is not counted.
- Return 0 when the start is the goal, and -1 when the goal cannot be reached.

Because cells cost different amounts, a breadth-first search that counts steps is not enough: use Dijkstra or A*. The Manhattan distance is still an admissible heuristic here, because every step costs at least 1.

Example: \`path_cost(['191', '191', '111'], (0, 0), (0, 2))\` returns 6: down, down, right, right, up, up costs 1 + 1 + 1 + 1 + 1 + 1, which beats going straight through a 9.`,
        starter: `def path_cost(grid, start, goal):
    return abs(start[0] - goal[0]) + abs(start[1] - goal[1])     # counts steps, but ignores costs and walls`,
        solution: `import heapq
import math

def path_cost(grid, start, goal):
    rows, cols = len(grid), len(grid[0])
    def h(cell):
        return abs(cell[0] - goal[0]) + abs(cell[1] - goal[1])  # every step costs at least 1
    best = {start: 0}
    open_set = [(h(start), 0, start)]
    while open_set:
        f, g, cell = heapq.heappop(open_set)
        if cell == goal:
            return g
        if g > best[cell]:
            continue
        r, c = cell
        for nr, nc in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
            if 0 <= nr < rows and 0 <= nc < cols and grid[nr][nc] != '#':
                ng = g + int(grid[nr][nc])
                if ng < best.get((nr, nc), math.inf):
                    best[(nr, nc)] = ng
                    heapq.heappush(open_set, (ng + h((nr, nc)), ng, (nr, nc)))
    return -1`,
        hints: ['Keep the open set in a heapq of (f, g, cell) tuples, and a dictionary of the best g found for each cell.', 'When a cell comes out of the heap with a g larger than the best recorded for it, skip it: it is an old entry.', 'Return g as soon as the goal comes out of the heap, not when it is first pushed: a cheaper way to it may still be waiting.'],
        explain: `This is the lesson's search with real costs. Two details make it correct: the goal counts as reached only when it comes out of the open set, because a cheaper path to it may still be waiting, and stale entries are skipped instead of expanded again. NavMesh area costs in Unity work the same way: an area cost multiplies distances, and the search picks the cheapest total.`,
        tests: [
          { call: "path_cost(['111', '111', '111'], (0, 0), (2, 2))", expect: '4' },
          { call: "path_cost(['191', '191', '111'], (0, 0), (0, 2))", expect: '6' },
          { call: "path_cost(['1#1', '1#1', '111'], (0, 0), (0, 2))", expect: '6' },
          { name: 'walled off', call: "path_cost(['1#1', '###', '111'], (0, 0), (2, 2))", expect: '-1', hidden: true },
          { name: 'already there', call: "path_cost(['5'], (0, 0), (0, 0))", expect: '0', hidden: true },
          { name: 'a cheap detour', call: "path_cost(['1112', '9#91', '1111'], (0, 0), (2, 3))", expect: '6', hidden: true },
          { name: 'a winding road through a swamp', call: "path_cost(['19999', '11119', '99919', '99911'], (0, 0), (3, 4))", expect: '7', hidden: true }
        ]
      }
    ],
    refs: [
      { title: 'Red Blob Games: Introduction to the A* Algorithm', url: 'https://www.redblobgames.com/pathfinding/a-star/introduction.html' },
      { title: 'Factorio Friday Facts #317: New pathfinding algorithm (2019)', url: 'https://factorio.com/blog/post/fff-317' },
      { title: 'Inner Workings of the Navigation System (AI Navigation manual)', url: 'https://docs.unity3d.com/Packages/com.unity.ai.navigation@2.0/manual/NavInnerWorkings.html' },
      { title: 'Python heapq: heap queue algorithm', url: 'https://docs.python.org/3/library/heapq.html' }
    ]
  },
  // =====================================================================================
  {
    id: 'navmesh',
    branch: 'play',
    title: 'NavMesh Navigation',
    short: 'NavMesh',
    level: 2,
    minutes: 40,
    prereqs: ['colliders-triggers', 'enemy-state-machines'],
    tags: ['NavMesh', 'navigation', 'AI Navigation', 'NavMesh Surface', 'bake', 'NavMeshAgent', 'SetDestination', 'remainingDistance', 'stopping distance', 'auto braking', 'NavMesh Obstacle', 'carving', 'NavMesh Link', 'area cost', 'agent type'],
    summary: 'Let characters find their own way around a 3D level: up stairs, around walls and past each other. You will mark where they can walk, send them to a point from a script, and shape the routes they prefer.',
    why: `Moving characters through a 3D level by hand is a large job. They must cope with:

- stairs, slopes and gaps;
- doors that open and close;
- crowds that must not walk through each other.

Unity's navigation system does all of it, and an enemy that patrols and chases through a whole level becomes a few lines that call SetDestination. To make it behave, you need to know what the bake does, what the agent's settings mean and how costs shape a path.`,
    objectives: [
      'Bake a NavMesh with a NavMesh Surface, and say what the agent type\'s settings change',
      'Move characters with a NavMeshAgent from a script, and know when they have arrived',
      'Use obstacles, links and area costs to shape the paths that agents take'
    ],
    sections: [
      { type: 'text', title: 'A map of walkable ground', md: `A **NavMesh** describes the walkable surfaces of a level as convex polygons. Convex means that inside one polygon, any two points can be joined by a straight line. Each polygon knows its neighbours.

The components come from the **AI Navigation** package (com.unity.ai.navigation), which the Universal 3D template already includes. To bake a NavMesh, that is, to work it out from the level:

1. Add a **NavMesh Surface** component to an object, such as the root of the level.
2. Choose the **Agent Type**, the size and abilities of the characters (agents) that will walk on it, and the geometry to collect.
3. Press **Bake**. The walkable area shows as a blue overlay in the Scene view.

The agent type sets the radius, height, steepest slope and highest step that agents of that type can manage. The NavMesh keeps one radius clear of walls, so that agents never scrape them. Objects that have a NavMeshAgent or a NavMesh Obstacle are left out of the bake.` },
      { type: 'image', title: 'A baked NavMesh', src: 'assets/images/unity/navmesh-baked.png', alt: "The Scene view of a walled floor with a crate and two walls inside, covered by a blue NavMesh made of large triangles that stops short of every wall, beside the Inspector of the Level object with a NavMesh Surface component: Agent Type Humanoid, Default Area Walkable, Use Geometry Render Meshes, and Clear and Bake buttons.", after: `A NavMesh Surface on the root of a small level, baked. The blue area is the NavMesh, split into a few large convex polygons. It stays half a metre short of the walls and the crate: the radius of the Humanoid agent type.

The picture in the component shows that agent: radius 0.5, height 2, a step of 0.75 and slopes up to 45 degrees.` },
      { type: 'text', title: 'Finding and following a path', md: `\`agent.SetDestination(point)\` asks for a path. Then:

1. The navigation system finds the polygons under the agent and under the destination.
2. It searches the polygons between them with A*, as in [the A* lesson](#/concept/pathfinding-astar), only over polygons: far fewer than the cells of a grid would be.
3. The resulting chain of polygons is the **corridor**. Each frame, the agent steers towards the next corner of the corridor that it can see, adjusting its velocity to avoid other agents.

The **NavMeshAgent** component's main settings:

| Setting | What it does |
| --- | --- |
| Speed, Angular Speed, Acceleration | how fast it moves and turns, and how quickly it gets up to speed |
| Stopping Distance | how close to the destination it stops |
| Auto Braking | slows down before the destination; turn it off for patrols that should glide through waypoints |
| Radius, Height | its size, for avoiding other agents and obstacles |
| Quality, Priority | how carefully it avoids others; lower Priority numbers matter more |

Paths are calculated over a few frames: while \`agent.pathPending\` is true, \`remainingDistance\` is not ready. An agent has arrived when the path is not pending and \`remainingDistance\` is at most \`stoppingDistance\`.` },
      { type: 'image', title: 'The NavMeshAgent in the Inspector', src: 'assets/images/unity/navmesh-agent.png', alt: "The Inspector of a capsule called Guard with a Nav Mesh Agent: Speed 3.5, Angular Speed 120, Acceleration 8, Stopping Distance 0, Auto Braking ticked, Radius 0.5, Height 2, Quality High Quality, Priority 50, Auto Traverse Off Mesh Link and Auto Repath ticked, Area Mask Everything, and below it a Nav Patrol script with three waypoints, Chase Distance 8 and Repath Every 0.25.", after: `The guard from the script below, with the agent's default settings: 3.5 metres per second, 120 degrees per second of turning and an acceleration of 8. The Nav Patrol script under it is the patrol at the end of this lesson, with its three waypoints filled in.` },
      { type: 'text', title: 'Area costs', md: `Each polygon has an area type, and each area type a cost that multiplies distances during the search, so a path's cost is:

$$ cost = sum of (length × area cost) over the path's pieces $$
:::where
cost — what the search minimises
length — the length of a piece of the path, in metres
area cost — the cost of the area type under that piece, 1 for Walkable
:::

Three areas are built in: Walkable, Not Walkable and Jump, the area of generated links. Up to 29 more can be added in the Areas tab of the Navigation window, and \`agent.SetAreaCost\` changes a cost for one agent.

Costs must be at least 1, and they are best treated as hints. A shallow river with cost 3 is avoided unless the detour is more than three times as long.` },
      { type: 'code', title: 'Through the river or over the bridge?', md: `Route A is 16 m long and wades 4 m through a river; route B stays on land but is 22 m long. Which one does an agent take as the river's cost rises?`, code: `# Route A wades through a river; route B is longer but stays on land and crosses a bridge.
routes = {"A, through the river": [(6, "land"), (4, "water"), (6, "land")],
          "B, over the bridge": [(10, "land"), (2, "land"), (10, "land")]}
for water in [1.0, 2.0, 3.0]:
    costs = {"land": 1.0, "water": water}                 # an area cost multiplies the distance
    totals = {name: sum(length * costs[area] for length, area in legs) for name, legs in routes.items()}
    best = min(totals, key=totals.get)
    print(f"water cost {water}: A costs {totals['A, through the river']:.0f}, B costs {totals['B, over the bridge']:.0f}, so the agent takes route {best}")`, after: `At cost 1 the river is ordinary ground and the shorter route wins. At cost 2 the 4 m of water count as 8, and A still wins, 20 against 22. At cost 3 the water counts as 12 and the bridge wins.

The switch comes at a cost of 2.5, where both cost 22. Small changes in a cost can flip a route, which is why costs are tuned by watching agents, not by formula alone.`, predict: { type: 'mcq', q: 'Route A is 12 m of land plus 4 m of water; route B is 22 m of land. With a water cost of 3, which route does the agent take?', options: ['B, over the bridge: 22 against 24', 'A, through the river: it is shorter', 'Either: they cost the same', 'Neither: water cannot be crossed'], answer: 0, explain: 'A costs 12 + 4 × 3 = 24, more than B\'s 22.', expect: ['water cost 3.0: A costs 24, B costs 22, so the agent takes route B, over the bridge'] } },
      { type: 'text', title: 'Obstacles and links', md: `- A **NavMesh Obstacle** marks something that moves, such as a crate or a vehicle. Agents steer around it. With **Carve** ticked, it cuts a hole in the NavMesh once it stops moving, so that paths are planned around it. That suits a door that closes, or a crate pushed into place.
- A **NavMesh Link** joins two places that the bake left apart: a drop from a ledge, a gap to jump, a ladder. Agents cross links on their own while **Auto Traverse Off Mesh Link** is ticked, or a script plays a jump or a climb.
- A NavMesh can also be baked while the game runs, for levels built at runtime, by calling \`BuildNavMesh()\` on the NavMesh Surface.` },
      { type: 'code', title: 'A patrol that gives chase', lang: 'csharp', run: false, md: `NavPatrol walks between waypoints without stopping, and chases the player when they come close. It asks for a new path a few times a second, rather than every frame. It needs the AI Navigation package and a baked NavMesh, and reads no input.`, code: `using UnityEngine;
using UnityEngine.AI;

[RequireComponent(typeof(NavMeshAgent))]
public class NavPatrol : MonoBehaviour
{
    [SerializeField] Transform[] waypoints;
    [SerializeField] Transform player;
    [SerializeField] float chaseDistance = 8f;
    [SerializeField] float repathEvery = 0.25f;        // seconds between new paths while chasing
    NavMeshAgent agent;
    int next;
    float repathAt;

    void Awake()
    {
        agent = GetComponent<NavMeshAgent>();
        agent.autoBraking = false;                     // glide through waypoints instead of stopping at each
    }

    void Start() => GoToNext();

    void Update()
    {
        if (Vector3.Distance(transform.position, player.position) < chaseDistance)
        {
            if (Time.time >= repathAt)
            {
                agent.SetDestination(player.position);
                repathAt = Time.time + repathEvery;
            }
            return;
        }
        if (!agent.pathPending && agent.remainingDistance <= agent.stoppingDistance + 0.5f)
            GoToNext();                                 // close enough: on to the next waypoint
    }

    void GoToNext()
    {
        if (waypoints.Length == 0) return;
        agent.SetDestination(waypoints[next].position);
        next = (next + 1) % waypoints.Length;
    }
}` },
      { type: 'check', question: { type: 'mcq', q: 'A script calls SetDestination and checks remainingDistance in the same frame. It reads 0, so the agent seems to have arrived before moving. Why?', options: ['The path is still pending, so remainingDistance is not ready yet', 'The Stopping Distance is too large', 'The NavMesh was never baked', 'Auto Braking is off'], answer: 0, explain: 'Paths take a little time to calculate; check pathPending before trusting remainingDistance.' } }
    ],
    when: `- Use a NavMesh for characters that walk through 3D levels: enemies, companions, crowds.
- Use NavMesh Obstacles with Carve for things that move and then stay put, and links for gaps, drops and ladders.
- Use area costs to make agents prefer roads to mud, and grid A* of your own for tile maps and puzzles.`,
    pitfalls: `- Forgetting to bake again after moving walls, so that agents walk through new geometry or refuse to enter new rooms.
- Trusting remainingDistance while pathPending is still true.
- Calling SetDestination every frame for many agents, which keeps re-planning; a few times a second is plenty.
- Moving an agent's transform directly, which fights the agent; use Warp or SetDestination.
- An agent placed off the NavMesh, which cannot move at all: snap spawn points with NavMesh.SamplePosition.
- Leaving Auto Braking on for patrols, so that guards stop dead at every waypoint.`,
    takeaways: [
      'A NavMesh stores walkable ground as convex polygons, baked by a NavMesh Surface for an agent type.',
      'SetDestination plans with A* over the polygons; the agent steers to the next visible corner of the corridor.',
      'An agent has arrived when pathPending is false and remainingDistance is at most stoppingDistance.',
      'Area costs multiply distances; obstacles carve holes; links join pieces of the NavMesh.'
    ],
    quiz: [
      { type: 'mcq', q: 'Which component bakes a NavMesh in the AI Navigation package?', options: ['NavMesh Surface', 'NavMeshAgent', 'NavMesh Obstacle', 'Rigidbody'], answer: 0, explain: 'The NavMesh Surface collects geometry and bakes it for an agent type.' },
      { type: 'fill', q: 'A path crosses 10 m of Walkable ground and 5 m of an area with cost 2. What does the search count it as?', answer: ['20'], explain: '10 × 1 + 5 × 2 = 20.' },
      { type: 'tf', q: 'A NavMesh Obstacle with Carve ticked cuts a hole in the NavMesh, so that paths are planned around it.', answer: true, explain: 'Without Carve, agents only steer around it locally.' },
      { type: 'mcq', q: 'Which algorithm does Unity\'s navigation system use to search the NavMesh polygons?', options: ['A*', 'Breadth-first search only', 'Random walks', 'Raycasts to every polygon'], answer: 0, explain: 'The AI Navigation manual says Unity uses A* to find the sequence of polygons.' },
      { type: 'order', q: 'Put the steps of sending an agent somewhere in order.', items: ['Bake the NavMesh with a NavMesh Surface', 'Call agent.SetDestination(point)', 'Wait while agent.pathPending is true', 'Steer along the corridor until remainingDistance is at most stoppingDistance'], explain: 'Bake once, then request, wait for the path, and follow it.' },
      { type: 'multi', q: 'Which settings belong to the agent type rather than to each NavMeshAgent? Select all that apply.', options: ['The highest step it can climb', 'The steepest slope it can walk', 'Its current destination', 'Its Stopping Distance'], answer: [0, 1], explain: 'Step height and slope shape the bake for every agent of the type; destination and stopping distance are per agent.' }
    ],
    problems: [
      {
        id: 'cheapest-route',
        title: 'Pick the Cheapest Route',
        difficulty: 'easy',
        prompt: `Write \`cheapest_route(routes, costs)\` that picks the route a navigation system would take. Each route is a list of \`(length, area)\` pieces, and \`costs\` maps each area to its cost.

- A route's cost is the sum of length × cost over its pieces.
- A route that crosses an area missing from \`costs\` cannot be used, as if the area were Not Walkable.
- Return \`(index, cost)\` of the cheapest usable route; on a tie, the earlier route wins. Return \`(-1, None)\` when no route can be used.

Example: with \`[[(6, 'land'), (4, 'water'), (6, 'land')], [(22, 'land')]]\` and \`{'land': 1, 'water': 3}\`, the first route costs 24 and the second 22, so the result is \`(1, 22)\`.`,
        starter: `def cheapest_route(routes, costs):
    lengths = [sum(length for length, _ in legs) for legs in routes]     # the shortest, ignoring costs
    i = lengths.index(min(lengths))
    return (i, lengths[i])`,
        solution: `def cheapest_route(routes, costs):
    best, best_cost = -1, None
    for i, legs in enumerate(routes):
        if any(area not in costs for _, area in legs):
            continue                                   # an area without a cost cannot be crossed
        total = sum(length * costs[area] for length, area in legs)
        if best_cost is None or total < best_cost:
            best, best_cost = i, total
    return (best, best_cost)`,
        hints: ['Skip a route as soon as one of its areas is not in costs.', 'Compare with < rather than <=, so that the earlier route keeps a tie.'],
        explain: `The navigation system does the same sum, piece by piece, as part of its A* search over polygons, which is why the path it picks can be longer in metres than another: it is the cheapest, not the shortest. Not Walkable works like a missing cost: no piece of a path may cross it.`,
        tests: [
          { call: "cheapest_route([[(6, 'land'), (4, 'water'), (6, 'land')], [(22, 'land')]], {'land': 1, 'water': 3})", expect: '(1, 22)' },
          { call: "cheapest_route([[(6, 'land'), (4, 'water'), (6, 'land')], [(22, 'land')]], {'land': 1, 'water': 2})", expect: '(0, 20)' },
          { call: "cheapest_route([[(10, 'land')], [(4, 'land'), (2, 'lava')]], {'land': 1})", expect: '(0, 10)' },
          { name: 'a tie keeps the first', call: "cheapest_route([[(5, 'road')], [(5, 'road')]], {'road': 1})", expect: '(0, 5)', hidden: true },
          { name: 'nothing walkable', call: "cheapest_route([[(3, 'lava')]], {'land': 1})", expect: '(-1, None)', hidden: true },
          { name: 'a fractional cost', call: "cheapest_route([[(2, 'mud'), (2, 'land')], [(5, 'land')]], {'land': 1, 'mud': 1.5})", expect: '(0, 5.0)', hidden: true }
        ]
      }
    ],
    refs: [
      { title: 'AI Navigation package manual', url: 'https://docs.unity3d.com/Packages/com.unity.ai.navigation@2.0/manual/index.html' },
      { title: 'NavMesh Surface component reference (AI Navigation manual)', url: 'https://docs.unity3d.com/Packages/com.unity.ai.navigation@2.0/manual/NavMeshSurface.html' },
      { title: 'NavMesh Agent component reference (AI Navigation manual)', url: 'https://docs.unity3d.com/Packages/com.unity.ai.navigation@2.0/manual/NavMeshAgent.html' },
      { title: 'Navigation Areas and Costs (AI Navigation manual)', url: 'https://docs.unity3d.com/Packages/com.unity.ai.navigation@2.0/manual/AreasAndCosts.html' },
      { title: 'Inner Workings of the Navigation System (AI Navigation manual)', url: 'https://docs.unity3d.com/Packages/com.unity.ai.navigation@2.0/manual/NavInnerWorkings.html' },
      { title: 'NavMeshAgent.SetDestination (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/AI.NavMeshAgent.SetDestination.html' },
      { title: 'NavMesh.SamplePosition (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/AI.NavMesh.SamplePosition.html' }
    ]
  }
  ]);
})(typeof globalThis !== 'undefined' ? globalThis : window);
