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
      { type: 'text', title: 'Unrealistic on purpose', md: `Game sound is mixed for information and impact, not measured from the world:

- **What matters is loud**: enemy footsteps, a reload click and a low-health warning play louder than they would in life, and the player's own actions often play in 2D, with no fading over distance.
- **Variety**: play repeated sounds with a small random change of \`pitch\` and volume, a few percent each time, or pick one of several clips, so that steps and shots never sound mechanical.
- **Ducking**: music and background sound dip while dialogue or a big explosion plays. Blend to an Audio Mixer snapshot with the music turned down, with \`AudioMixerSnapshot.TransitionTo\`, and back afterwards.
- **Instant and layered**: sounds play with no delay for the speed of sound, and one impact is often several clips layered together, such as a crack, a thud and a ring.` },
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
      { type: 'code', title: 'Four jumps of the same height', md: `The same 1.5 m jump four ways: with real gravity, with game gravity, with heavier falls, and with a hang at the top as well. Each line gives the time going up, the time coming down, the whole time in the air and the highest point.`, code: `def jump(height, gravity, fall_multiplier=1.0, apex_speed=0.0, dt=0.001):
    vy = (2 * gravity * height) ** 0.5            # the jump speed that rises this height
    y = t = peak = 0.0
    rise = None
    while True:
        g = gravity
        if abs(vy) < apex_speed:
            g *= 0.5                              # a moment of hang at the top
        elif vy < 0:
            g *= fall_multiplier                  # heavier on the way down
        vy -= g * dt
        y += vy * dt
        t += dt
        peak = max(peak, y)
        if rise is None and vy <= 0:
            rise = t
        if y <= 0:
            return rise, t - rise, t, peak

jumps = [("real gravity 9.81", (9.81,)),
         ("game gravity 25", (25,)),
         ("25, falls at 2x", (25, 2.0)),
         ("25, 2x falls, apex hang", (25, 2.0, 1.5))]
for name, settings in jumps:
    rise, fall, total, peak = jump(1.5, *settings)
    print(f"{name:<24} rise {rise:.2f} s  fall {fall:.2f} s  air {total:.2f} s  peak {peak:.2f} m")`, after: `Real gravity keeps the character in the air for 1.11 s, which feels slow and floaty at game scale. Game gravity of 25 m/s², with the jump speed raised to keep the height, makes the same jump take 0.69 s. Doubling gravity on the way down shortens the fall from 0.35 to 0.24 s, so the jump rises gently and lands quickly. The hang at the top gives some time back, 0.74 s in all and 4 cm of extra height, right where the player decides where to land. None of this is how bodies move, and all of it is how responsive platformers feel.`, predict: { type: 'mcq', q: 'With real gravity this 1.5 m jump stays in the air for 1.11 s. About how long does it take with game gravity of 25 m/s², at the same height?', options: ['0.69 s', '1.11 s', '0.44 s', '2.83 s'], answer: 0, explain: 'For the same height, the time in the air shrinks with the square root of gravity: 1.11 × √(9.81 / 25) ≈ 0.69 s.', expect: ['air 0.69 s'] } },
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
      { type: 'text', title: 'Unrealistic on purpose', md: `Real bodies cannot steer in mid-air or stop on the spot, and real gravity makes jumps slow at game scale. Platformers break physics wherever that makes control feel better, and players only notice these tricks when they are missing:

- **Game gravity**: often two to three times real gravity, with the jump speed raised to keep the height; the controller below uses 25 m/s².
- **Heavier falls and a hang at the top**: stronger gravity on the way down, and half gravity for a moment at the top while jump is held, as in the sample above.
- **A capped fall speed**: falls stop speeding up at a chosen speed, so that the player and the camera can follow a long drop.
- **Air control**: the stick still steers in mid-air, often with a little less acceleration than on the ground.
- **Quick turns**: reversing uses a higher deceleration than coasting to a stop, so that a change of mind shows at once.
- **Corner correction and ledge help**: when the head clips the corner of a ceiling by a few centimetres, nudge the character sideways instead of ending the jump; when the feet miss a ledge by a little, lift them onto it.

Coyote time and the jump buffer above belong to the same family: rules that quietly favour what the player meant over what they did.` },
      { type: 'code', title: 'A controller with forgiveness', lang: 'csharp', run: false, md: `A CharacterController moved with the project-wide Move and Jump actions of the Input System package, with acceleration, a jump of a chosen height, variable jump height, heavier falls, a hang at the top, a capped fall speed, coyote time and jump buffering. The stick moves the character along the world's x and z axes; a camera-relative version turns the target by the camera's yaw first.`, code: `using UnityEngine;
using UnityEngine.InputSystem;

[RequireComponent(typeof(CharacterController))]
public class PlayerController : MonoBehaviour
{
    [SerializeField] float topSpeed = 8f;            // m/s
    [SerializeField] float acceleration = 60f;       // m/s², while the stick is held
    [SerializeField] float deceleration = 80f;       // m/s², after it is let go
    [SerializeField] float jumpHeight = 1.5f;        // m
    [SerializeField] float gravity = 25f;            // m/s², stronger than real gravity for a snappier jump
    [SerializeField] float fallMultiplier = 2f;      // gravity × this while falling: up gently, down fast
    [SerializeField] float apexSpeed = 1.5f;         // m/s: below this speed at the top, gravity halves while jump is held
    [SerializeField] float maxFallSpeed = 20f;       // m/s: falls never get faster than this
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
        float g = gravity;
        if (Mathf.Abs(vertical) < apexSpeed && jump.IsPressed()) g *= 0.5f;  // a moment of hang at the top
        else if (vertical < 0f) g *= fallMultiplier;                          // then a quick fall
        vertical = Mathf.Max(vertical - g * dt, -maxFallSpeed);               // never faster than maxFallSpeed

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
      { type: 'image', title: 'A Cinemachine Camera in the Inspector', src: 'assets/images/unity/cameras-cinemachine-camera.png', alt: "The Inspector of a Follow Camera in Unity 6.4 with Cinemachine 3.1: a Cinemachine Camera with Status Live, a Lens field of view of 40 and Tracking Target set to the Hero, Position Control set to Position Composer, and the Cinemachine Position Composer below it with Camera Distance 14, Dead Zone ticked at 0.2 by 0.15, Damping 0.5 on each axis, and Lookahead ticked with Time 0.3.", after: `A follow shot for a hero seen from 45 degrees above. **Status: Live** means the Brain is showing this shot. The Position Composer keeps the camera 14 m back along its own view direction, lets the hero wander inside a dead zone 0.2 of the screen wide and 0.15 high, follows smoothly with **Damping** 0.5 on each axis, and with **Lookahead** frames where the hero will be 0.3 s from now.` },
      { type: 'image', title: 'The dead zone in the Game view', src: 'assets/images/unity/cameras-cinemachine-game-view-guides.png', alt: "The Game view seen through the Follow Camera from 45 degrees above: a blue capsule hero among crates, with a yellow square on the hero, a small untinted rectangle around it, and the rest of the screen tinted blue, crossed by thin lines along the edges of the rectangle.", after: `With the camera selected and **Game View Guides** at Interactive, Cinemachine draws its zones over the Game view. The yellow square is the point it tracks. While that point stays in the clear rectangle, the dead zone, the camera does not move; in the blue soft zone around it, the camera follows with damping. Interactive guides can be dragged to resize the zones while you watch.` },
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
      { type: 'text', title: 'Unrealistic on purpose', md: `No real camera behaves like a game camera, and that is the point:

- **More room ahead**: look-ahead and an off-centre framing show more of where the player is going than of where they have been.
- **Ignoring jumps**: a tall dead zone, or a height that only changes when the player lands, keeps the horizon still during ordinary jumps.
- **Screen shake** on impacts and explosions, which a real camera would only show if it were struck. Keep it short, scale it with the event, and let players turn it down; Cinemachine's Impulse sends shakes to cameras.
- **Never behind a wall**: a third-person camera moves in front of whatever comes between it and the player (Cinemachine's Deoccluder does this), or fades the obstacle out.
- **A wider view at speed**: widening the field of view a little while sprinting makes speed feel faster than it is.` },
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
    id: 'ui-toolkit-menus',
    branch: 'play',
    title: 'Menus, Settings and UI Toolkit',
    short: 'Menus and UI Toolkit',
    level: 2,
    minutes: 40,
    prereqs: ['ui-basics', 'game-state-saving'],
    softPrereqs: ['audio', 'input-system'],
    tags: ['UI Toolkit', 'UXML', 'USS', 'UI Builder', 'UIDocument', 'Panel Settings', 'VisualElement', 'uGUI', 'IMGUI', 'main menu', 'settings menu', 'options menu', 'menu stack', 'back button', 'flexbox', 'flex-grow', 'gamepad navigation', 'focus', 'NavigationCancelEvent', 'SetSelectedGameObject', 'PlayerPrefs', 'full screen', 'resolution', 'health bar', 'world space UI', 'accessibility', 'subtitles', 'rebinding', 'localization'],
    summary: 'Unity 6.4 has two UI systems. uGUI builds UI from GameObjects on a Canvas and is what the manual recommends for runtime UI; UI Toolkit builds it from UXML and USS files, much like a web page, lays it out with flexbox, and is the recommendation for editor tools. In either one, menus work best as a stack of screens, settings apply at once and are saved, every screen must work with a gamepad, and accessibility costs least when it is planned from the start.',
    why: `Menus are the first thing players touch and the place where many first games feel unfinished: a settings screen that forgets its values, a menu a gamepad cannot reach, a Back button that leads somewhere unexpected. Unity 6 also offers two UI systems, and the choice shapes how every later screen is built. Knowing what each system is good at, how its layout shares space, and how to structure screens saves a rewrite when the game grows.`,
    objectives: [
      'Choose between uGUI and UI Toolkit, and build a menu from UXML, USS and a UIDocument',
      'Predict how a flexbox column shares its free space with flex-grow',
      'Structure menus as a stack of screens with saved settings, gamepad navigation and accessibility options'
    ],
    sections: [
      { type: 'text', title: 'Two UI systems', md: `Unity 6.4 has two systems for game UI, and a third for debug tools.

- **uGUI** (Unity UI), from [the previous lesson](#/concept/ui-basics), builds UI out of GameObjects with Rect Transforms on a Canvas. You place and animate it in the Scene view, connect buttons to methods in the Inspector, and put it in the 3D world as easily as on the screen.
- **UI Toolkit** builds UI out of **VisualElements** described in two kinds of file: **UXML** for the structure, much like HTML, and **USS** for the style, much like CSS. You edit both in the **UI Builder** window (Window > UI Toolkit > UI Builder), and a **UIDocument** component shows them in a scene.
- **IMGUI** draws UI from code every frame, in \`OnGUI\`. It suits quick debug panels, not menus.

The Unity 6.4 manual recommends uGUI for runtime UI, with UI Toolkit as the alternative, and UI Toolkit for editor tools. It also lists where each is often used: UI Toolkit for menu-heavy games that must fit many resolutions, for world-space UI and for UI with custom shaders; uGUI for UI animated with keyframes in Animation clips and Timeline. Both handle text, input, gamepads and the 3D world, so either can carry a whole game. This lesson builds a menu in UI Toolkit; its ideas about screens, settings and navigation apply to both.` },
      { type: 'demo', title: 'How UI Toolkit fits together', md: `The files, the component and the asset behind a UI Toolkit menu.`, demo: 'dg-ui-toolkit' },
      { type: 'code', title: 'A main menu in UXML and USS', lang: 'text', run: false, md: `Two screens in one UXML file, Menu.uxml, and the style sheet it uses, Menu.uss. The UI Builder writes files like these as you drag elements in; they are short, readable text, easy to review and to merge.`, code: `<!-- Menu.uxml: what is on screen -->
<ui:UXML xmlns:ui="UnityEngine.UIElements">
    <Style src="Menu.uss" />
    <ui:VisualElement name="main" class="screen">
        <ui:Label text="Cave Runner" class="title" />
        <ui:VisualElement class="space" style="flex-grow: 2;" />
        <ui:Button name="play" text="Play" />
        <ui:Button name="open-settings" text="Settings" />
        <ui:Button name="quit" text="Quit" />
        <ui:VisualElement class="space" style="flex-grow: 1;" />
    </ui:VisualElement>
    <ui:VisualElement name="settings" class="screen">
        <ui:Label text="Settings" class="title" />
        <ui:Slider name="music" label="Music" low-value="0" high-value="1" value="0.8" />
        <ui:Toggle name="fullscreen" label="Full screen" />
        <ui:Button name="back" text="Back" />
    </ui:VisualElement>
</ui:UXML>

/* Menu.uss: how it looks */
.screen { flex-grow: 1; align-items: center; padding: 40px; display: none; }
.title { font-size: 48px; -unity-font-style: bold; }
Button { width: 320px; height: 60px; font-size: 24px; }
Button:focus { border-color: rgb(255, 196, 64); border-width: 3px; }`, after: `A **name** (name="play") is how a script finds an element; a **class** (class="screen") is how a style finds it. Both screens start hidden (display: none), and the script decides which one shows.` },
      { type: 'text', title: 'Flexbox: how a column shares its space', md: `UI Toolkit places elements with a **flexbox** layout, the system web pages use; its layout engine, Yoga, implements most of it. A parent lays out its children in one direction: a column from top to bottom by default (\`flex-direction: column\`), or a row. Each child first gets its own size, its **basis**: a button's 60 pixels, a label's text height, or 0 for an empty spacer. The space left over is shared among the children in proportion to their **flex-grow**:

$$ size = basis + free × grow / total grow $$
:::where
size — the child's final height in a column, or width in a row
basis — the child's own size before any sharing
free — the parent's size minus the sum of all the bases
grow — the child's flex-grow
total grow — the sum of the flex-grow of all the children
:::

Children with flex-grow 0 keep their basis. In the menu above, two empty spacers with flex-grow 2 and 1 hold the buttons two thirds of the way down the free space, on any screen. \`align-items\` places children across the direction (the menu centres them), and \`justify-content\` places them along it when nothing grows. The UI Builder draws each element's box as you edit.` },
      { type: 'image', title: 'The menu in the UI Builder', src: 'assets/images/unity/ui-toolkit-menus-ui-builder.png', alt: "The UI Builder with Menu.uxml open: the Hierarchy lists #main with a Label, two VisualElement spacers and the Play, Settings and Quit buttons; the canvas shows the Cave Runner menu with the upper spacer selected as a thin blue line; the Inspector shows its class space and Flex Grow 2.", after: `The lesson's Menu.uxml in the UI Builder (Window > UI Toolkit > UI Builder, or double-click the file). The Hierarchy shows the main screen, #main, with the title, the two spacers and the three buttons; the upper spacer is selected. On the canvas its box is a thin blue line: the spacer is empty, and \`align-items: center\` gives each child only the width of its content, which is 0 here. Its height is its share of the free space, about twice the lower spacer's. The Inspector shows its class, space, and under Inlined Styles its Flex Grow of 2, the \`style="flex-grow: 2;"\` of the UXML. In this copy the main screen also has \`display: flex\`, because in the lesson's file both screens start hidden.` },
      { type: 'code', title: 'Sharing a column', md: `The main screen as a column of children, each with a basis and a flex-grow, laid out on a short screen and a tall one.`, code: `def flex_column(height, children):
    free = height - sum(basis for name, basis, grow in children)
    total_grow = sum(grow for name, basis, grow in children)
    top = 0
    for name, basis, grow in children:
        size = basis
        if free > 0 and total_grow > 0:
            size += free * grow / total_grow      # each child's share of the free space
        print(f"  {name:<8} top {top:>4.0f}  height {size:>4.0f}")
        top += size

menu = [("title", 120, 0), ("space", 0, 2), ("play", 60, 0), ("settings", 60, 0), ("quit", 60, 0), ("space", 0, 1)]
for screen in [600, 1080]:
    print(f"a column {screen} pixels tall:")
    flex_column(screen, menu)`, after: `The title and the buttons keep their size; all the change goes to the two spacers, two thirds to the upper one and a third to the lower one: 200 and 100 pixels on the short screen, 520 and 260 on the tall one. One layout fits a phone, a monitor and a television without a line of code.`, predict: { type: 'mcq', q: 'On the 1080-pixel screen the free space is 1080 − 300 = 780 pixels. How tall is the upper spacer, the one with flex-grow 2?', options: ['520', '390', '780', '260'], answer: 0, explain: 'The total grow is 2 + 1 = 3, so the upper spacer gets 2/3 of 780, which is 520 pixels, and the lower one gets 260.', expect: ['space    top  120  height  520'] } },
      { type: 'text', title: 'A stack of screens', md: `Menus nest: the pause menu opens Settings, and Settings opens Controls. Keep the open screens on a **stack**. Opening a screen pushes it on top and hides the one below; Back pops the top screen and shows the one under it again. Back then always returns where the player came from, however deep the menus go, and one Back handler serves every screen. The pause menu is one more screen, pushed when the player presses Escape or Start during play (pausing itself is in [the saving lesson](#/concept/game-state-saving)).

Bind Back to the **cancel** input as well: Escape on a keyboard, the east face button on a gamepad (B on an Xbox pad). In UI Toolkit, that input arrives as a \`NavigationCancelEvent\`.` },
      { type: 'code', title: 'A menu script', lang: 'csharp', run: false, md: `MenuScreens shows one screen at a time from a stack, and finds its buttons by the names in the UXML.`, code: `using System.Collections.Generic;
using UnityEngine;
using UnityEngine.SceneManagement;
using UnityEngine.UIElements;

public class MenuScreens : MonoBehaviour
{
    [SerializeField] UIDocument document;
    readonly Stack<VisualElement> open = new Stack<VisualElement>();

    void OnEnable()
    {
        VisualElement root = document.rootVisualElement;
        VisualElement main = root.Q<VisualElement>("main");
        VisualElement settings = root.Q<VisualElement>("settings");
        Button play = root.Q<Button>("play");

        play.clicked += () => SceneManager.LoadScene("Level1");
        root.Q<Button>("open-settings").clicked += () => Push(settings);
        root.Q<Button>("quit").clicked += Application.Quit;
        root.Q<Button>("back").clicked += Back;
        root.RegisterCallback<NavigationCancelEvent>(e => Back());   // Escape, or B on a gamepad

        Push(main);
        play.Focus();                                    // keyboard and gamepad players start on Play
    }

    public void Push(VisualElement screen)
    {
        if (open.Count > 0) open.Peek().style.display = DisplayStyle.None;
        open.Push(screen);
        screen.style.display = DisplayStyle.Flex;
    }

    public void Back()
    {
        if (open.Count <= 1) return;                     // the bottom screen stays open
        open.Pop().style.display = DisplayStyle.None;
        open.Peek().style.display = DisplayStyle.Flex;
    }
}`, after: `The script never positions anything: UXML and USS decide the layout, and the code only reacts. Settings could hold buttons that push more screens, and Back would still unwind them one at a time.` },
      { type: 'text', title: 'Settings that are remembered', md: `A settings screen should **apply each change at once**, so the player hears the new volume while dragging the slider, and **save it at once**, so that a crash cannot lose it. Small settings belong in \`PlayerPrefs\`; saved games go in files ([the saving lesson](#/concept/game-state-saving) explains where). Load the settings and apply them **when the game starts**, in the first scene, not when the settings screen first opens; otherwise the game starts at full volume until the player visits the menu.

Common settings and the calls behind them:

- Volume: a slider from 0 to 1, turned into decibels for an Audio Mixer, as in [the audio lesson](#/concept/audio).
- Window: \`Screen.fullScreenMode\` and \`Screen.SetResolution\`, with the choices from \`Screen.resolutions\`.
- Graphics: \`QualitySettings.SetQualityLevel\`, with the levels from Project Settings > Quality.
- Controls: the Input System's interactive rebinding, \`PerformInteractiveRebinding\`, saved with \`SaveBindingOverridesAsJson\` and restored with \`LoadBindingOverridesFromJson\`.` },
      { type: 'code', title: 'A settings screen', lang: 'csharp', run: false, md: `The settings screen of Menu.uxml: it loads saved values with a default for the first run, applies them, and saves every change as it happens.`, code: `using UnityEngine;
using UnityEngine.Audio;
using UnityEngine.UIElements;

public class SettingsScreen : MonoBehaviour
{
    [SerializeField] UIDocument document;
    [SerializeField] AudioMixer mixer;                   // the Music group's volume is exposed as "MusicVolume"

    void Start()
    {
        VisualElement root = document.rootVisualElement;
        Slider music = root.Q<Slider>("music");
        Toggle fullscreen = root.Q<Toggle>("fullscreen");

        music.value = PlayerPrefs.GetFloat("music", 0.8f);          // 0.8 on the very first run
        fullscreen.value = PlayerPrefs.GetInt("fullscreen", 1) == 1;
        ApplyMusic(music.value);
        ApplyFullscreen(fullscreen.value);

        music.RegisterValueChangedCallback(e =>
        {
            ApplyMusic(e.newValue);
            PlayerPrefs.SetFloat("music", e.newValue);
        });
        fullscreen.RegisterValueChangedCallback(e =>
        {
            ApplyFullscreen(e.newValue);
            PlayerPrefs.SetInt("fullscreen", e.newValue ? 1 : 0);
        });
    }

    void ApplyMusic(float slider) =>
        mixer.SetFloat("MusicVolume", Mathf.Log10(Mathf.Max(slider, 0.0001f)) * 20f);    // decibels

    void ApplyFullscreen(bool on) =>
        Screen.fullScreenMode = on ? FullScreenMode.FullScreenWindow : FullScreenMode.Windowed;

    void OnDisable() => PlayerPrefs.Save();
}`, after: `In a real project the loading and applying would live in a small script in the first scene, so that the saved volume holds before any menu opens; the settings screen would then only read and change the values.` },
      { type: 'check', question: { type: 'mcq', q: 'A player sets the music to 20% and quits. The next time, the game starts loud until they open the settings screen, where the slider shows 20%. What is missing?', options: ['Applying the saved settings when the game starts', 'A call to PlayerPrefs.Save', 'Exposing the mixer parameter', 'A second Audio Listener'], answer: 0, explain: 'The value was saved, since the slider shows it, but it is only applied when the settings screen runs. Load and apply settings in the first scene.' } },
      { type: 'text', title: 'Gamepad, keyboard and mouse', md: `With a gamepad, players move from element to element, and nothing happens until something is selected. Give every screen a starting point when it opens: in uGUI, \`EventSystem.current.SetSelectedGameObject(firstButton)\` (or the EventSystem's First Selected field), with the Input System UI Input Module on the EventSystem; in UI Toolkit, \`Focus()\` on the first button. Navigation then moves between neighbours: uGUI's Selectables find them by position or follow the links set in their Navigation field, and UI Toolkit moves focus between focusable elements. Show focus clearly, like the \`:focus\` style above, and test every screen with the mouse unplugged.` },
      { type: 'text', title: 'Health bars over enemies', md: `UI that belongs to something in the world, such as a health bar over an enemy, has four common forms:

- A **World Space Canvas** (uGUI) as a child of the enemy, turned to face the camera in LateUpdate by copying the camera's rotation.
- A bar on the screen overlay, moved every frame to \`Camera.WorldToScreenPoint\` of the enemy's head. It stays the same size at any distance.
- A UI Toolkit panel whose Panel Settings use the World Space render mode.
- In 2D, two sprites, a background and a fill, with the fill's x scale set to health / max health, and no UI system at all.

With dozens of enemies, keep each bar to an image or two, and hide bars at full health.

UI like this is unrealistic on purpose: health bars, damage numbers, markers through walls and outlines on what can be picked up tell the player what a real person could not know, and that is what makes them useful.` },
      { type: 'text', title: 'Accessibility from the start', md: `Accessibility options are cheap when the UI is built for them and expensive to add at the end. The common ones:

- A text size setting, and high contrast between text and background.
- Information that never relies on colour alone: add icons or shapes for colour-blind players.
- Subtitles with a size option, speaker names and a background behind the text.
- Remappable controls, and a choice between holding and toggling held buttons.
- Options to reduce screen shake and flashing.

Plan for translation too: keep every string out of images and in a table, such as the string tables of the Unity Localization package, and leave room, since translated text often runs longer than English. The Game Accessibility Guidelines group such options into basic, intermediate and advanced.` }
    ],
    when: `- Use uGUI for game UI that lives in the scene, is animated with keyframes, or is built by a team used to GameObjects; Unity 6.4 recommends it for runtime UI.
- Use UI Toolkit for menu-heavy games with many screens and resolutions, for designers who work like web designers, and for editor tools.
- Use a stack of screens for any menu more than one screen deep, and save each setting the moment it changes.`,
    pitfalls: `- Building menus that only work with a mouse, and finding out at the end that gamepad players cannot reach a button.
- Saving settings without applying them at startup, so the game starts loud until the settings screen is opened.
- Moving UI Toolkit elements from code every frame instead of letting the flexbox layout place them.
- Baking text into images, which rules out translation and text scaling.
- Giving hundreds of enemies a world-space canvas each with a complex layout; keep world-space bars to an image or two.`,
    takeaways: [
      'Unity 6.4 has two UI systems: uGUI on a Canvas, recommended for runtime UI, and UI Toolkit, built from UXML and USS and recommended for editor tools.',
      'UI Toolkit lays out with flexbox: a column gives its free space to the children in proportion to their flex-grow.',
      'A stack of screens makes Back predictable, and the cancel input pops the top screen.',
      'Apply settings at once, save them with PlayerPrefs, apply them again at startup, and test every menu with a gamepad alone.'
    ],
    quiz: [
      { type: 'mcq', q: 'Which UI system does the Unity 6.4 manual recommend for a game\'s runtime UI, and which for editor tools?', options: ['uGUI for runtime UI, UI Toolkit for editor tools', 'UI Toolkit for both', 'IMGUI for runtime UI, uGUI for editor tools', 'uGUI for both'], answer: 0, explain: 'The manual\'s table recommends uGUI for runtime, with UI Toolkit as the alternative, and UI Toolkit for the Editor, with IMGUI as the alternative.' },
      { type: 'match', q: 'Match each part of UI Toolkit to its job.', pairs: [['UXML', 'The structure: which elements there are'], ['USS', 'The style: sizes, colours and layout'], ['UIDocument', 'The component that shows a UXML file in a scene'], ['Panel Settings', 'How the panel scales and where it is drawn']], explain: 'UXML is the structure, USS the style, the UIDocument puts a UXML file into a scene, and its Panel Settings asset decides scaling and screen or world rendering.' },
      { type: 'fill', q: 'A column 800 pixels tall holds a title with basis 200, then two empty spacers with flex-grow 1 and 3. How many pixels tall is the second spacer?', answer: ['450'], explain: 'The free space is 800 − 200 = 600 and the total grow is 1 + 3 = 4, so the second spacer gets 3/4 of 600, which is 450.' },
      { type: 'tf', q: 'With a stack of screens, Back always returns the player to the screen they opened the current one from.', answer: true, explain: 'Opening pushes a screen on top of the one it came from, and Back pops it, which uncovers exactly that screen.' },
      { type: 'multi', q: 'Which of these should a game remember between sessions? Select all that apply.', options: ['The music volume', 'Full screen or windowed', 'Controls the player remapped', 'The menu button the mouse last hovered'], answer: [0, 1, 2], explain: 'Settings the player chose belong in saved settings. Hover state is momentary and should start fresh.' },
      { type: 'mcq', q: 'A menu works with the mouse, but a gamepad cannot reach any button. What is the most likely cause?', options: ['Nothing is selected or focused when the screen opens', 'The buttons are too small', 'The Canvas Scaler uses Constant Pixel Size', 'The menu uses USS instead of UXML'], answer: 0, explain: 'Gamepad navigation moves from the selected element to a neighbour; with nothing selected it has no place to start. Select or focus the first button whenever a screen opens.' }
    ],
    problems: [
      {
        id: 'flex-sizes',
        title: 'Share a Column with flex-grow',
        difficulty: 'easy',
        prompt: `A column holds children, each given as \`(basis, grow)\`: its own size and its flex-grow. Write \`flex_sizes(container, items)\` that returns the final size of each child, in order.

The free space is the container's size minus the sum of the bases. When it is above 0 and the total grow is above 0, each child gets its basis plus free × grow / total grow, where the total grow is the sum of all the flex-grow values. Otherwise every child keeps its basis. (Real flexbox also shrinks children that do not fit, with flex-shrink; this exercise leaves that out.)

Example: \`flex_sizes(300, [(60, 0), (0, 1), (0, 2)])\` has 240 pixels free, shared 1 to 2, and returns \`[60.0, 80.0, 160.0]\`.`,
        starter: `def flex_sizes(container, items):
    free = container - sum(basis for basis, grow in items)
    growers = sum(1 for basis, grow in items if grow > 0)
    sizes = []
    for basis, grow in items:
        size = basis
        if free > 0 and grow > 0:
            size += free / growers          # the same share for every growing child
        sizes.append(size)
    return sizes`,
        solution: `def flex_sizes(container, items):
    free = container - sum(basis for basis, grow in items)
    total_grow = sum(grow for basis, grow in items)
    sizes = []
    for basis, grow in items:
        size = basis
        if free > 0 and total_grow > 0:
            size += free * grow / total_grow
        sizes.append(size)
    return sizes`,
        hints: ['Work out the free space and the total grow once, before the loop.', 'A child with flex-grow 2 gets twice the share of a child with flex-grow 1: multiply the free space by grow / total grow, not by one over the number of growing children.'],
        explain: `The free space is shared by ratio, not split evenly: flex-grow 2 beside flex-grow 1 means two thirds and one third. Children with flex-grow 0 take nothing, and when the bases already fill the container there is nothing to share. UI Toolkit runs this sharing, and the shrinking left out here, whenever a panel changes size, which is why a layout built on flex-grow fits every screen.`,
        tests: [
          { call: 'flex_sizes(600, [(120, 0), (0, 2), (60, 0), (60, 0), (60, 0), (0, 1)])', expect: '[120.0, 200.0, 60.0, 60.0, 60.0, 100.0]' },
          { call: 'flex_sizes(500, [(100, 0), (100, 0)])', expect: '[100, 100]' },
          { call: 'flex_sizes(100, [(80, 1), (60, 1)])', expect: '[80, 60]' },
          { name: 'flex-grow 1 beside flex-grow 3', call: 'flex_sizes(400, [(100, 1), (100, 3)])', expect: '[150.0, 250.0]', hidden: true },
          { name: 'one child takes all the space', call: 'flex_sizes(300, [(0, 1)])', expect: '[300.0]', hidden: true },
          { name: 'no free space to share', call: 'flex_sizes(200, [(100, 1), (100, 1)])', expect: '[100, 100]', hidden: true }
        ]
      }
    ],
    refs: [
      { title: 'Comparison of UI systems in Unity (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/UI-system-compare.html', note: 'The recommendation table for runtime and Editor UI' },
      { title: 'UI Toolkit (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/UIElements.html' },
      { title: 'Layout engine (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/UIE-LayoutEngine.html', note: 'Flexbox in UI Toolkit, with the default column direction' },
      { title: 'World Space UI (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/ui-systems/world-space-ui.html' },
      { title: 'InputActionRebindingExtensions (Input System scripting API)', url: 'https://docs.unity3d.com/Packages/com.unity.inputsystem@1.19/api/UnityEngine.InputSystem.InputActionRebindingExtensions.html' },
      { title: 'Game Accessibility Guidelines', url: 'https://gameaccessibilityguidelines.com/' }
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
      { type: 'text', title: 'Unrealistic on purpose', md: `Losing progress is realistic and no fun, so games are merciful about it:

- **Checkpoints just before the hard part**, and a respawn a few seconds back with full health, so that a mistake costs a retry rather than ten minutes.
- **Autosaves** at the start of every level and before every boss, on top of the player's own saves.
- **Slow motion** for a moment of danger or a final blow: \`Time.timeScale\` at 0.2 to 0.3 for a second or so, the same switch that pauses the game, turned part of the way. Scale \`Time.fixedDeltaTime\` by the same factor while it lasts, so that physics keeps moving smoothly.` },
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
    id: 'items-inventory',
    branch: 'play',
    title: 'Items and Inventories',
    short: 'Items and inventory',
    level: 2,
    minutes: 35,
    prereqs: ['scriptable-objects', 'cs-events', 'game-state-saving'],
    softPrereqs: ['colliders-triggers', 'ui-basics', 'randomness'],
    tags: ['item', 'items', 'inventory', 'ItemData', 'ScriptableObject', 'item definition', 'Type Object', 'stack', 'stacking', 'max stack', 'slots', 'grid inventory', 'weight limit', 'equipment', 'equip', 'stat modifier', 'buff', 'consumable', 'pickup', 'item database', 'item id', 'save inventory', 'crafting', 'shop'],
    summary: 'An item has two halves: a definition, usually a ScriptableObject asset with an id, a name, an icon and a stack size, and an entry in an inventory that says how many the player holds. Inventories come as a list of stacks, a grid of fixed slots or a weight limit, with equipment slots on the side. Equipment changes stats through flat and percentage modifiers, the inventory raises an event when it changes so that the UI can redraw, and a save stores item ids and counts, never references.',
    why: `Nearly every game holds things: coins, keys, potions, arrows, swords. The trap is a script per item, which stops scaling around the tenth one. The usual design separates what an item is, data in an asset a designer can edit, from how many the player has, a small entry in a list. With that split, a new sword is a new asset rather than new code, and one inventory serves pickups, the HUD, shops, crafting and save files.`,
    objectives: [
      'Define items as ScriptableObject assets, kept apart from the stacks an inventory holds',
      'Add items to an inventory of fixed slots with stacking, and report what did not fit',
      'Apply equipment through flat and percentage modifiers, and save an inventory as ids and counts'
    ],
    sections: [
      { type: 'text', title: 'What an item is, and how many you hold', md: `Split every item into two halves.

- The **definition** says what the item is, and there is one per kind of item: an \`ItemData\` ScriptableObject asset with an **id** (\`"potion"\`), a display name, an icon, a **max stack** (how many fit in one slot), a category and a price. Designers make new items with Assets > Create, as in [the ScriptableObjects lesson](#/concept/scriptable-objects).
- The **stack** says how many the player holds: a reference to the definition and a count. An inventory is a collection of stacks.

Twelve potions are one definition and a count of 12, not twelve objects. Data that differs between two items of the same kind, such as a sword's wear or a random enchantment, goes into a small per-item object next to the reference. Programming books call this pattern the **Type Object**.` },
      { type: 'image', title: 'A Potion item asset', src: 'assets/images/unity/items-inventory-item-asset.png', alt: "The Inspector of an ItemData asset called Potion: Id potion, Display Name Potion, Icon set to a small potion sprite, and Max Stack 5.", after: `One definition for every potion in the game, made with Assets > Create > Game > Item. The Id is what save files store, so it never changes once players have saves; the Display Name is what the player reads, and it may change at any time. Max Stack 5 means that one slot holds up to five potions, and a sixth starts a new stack.` },
      { type: 'demo', title: 'Definitions and stacks', md: `Two item assets, an inventory of four slots, and what reads the inventory.`, demo: 'dg-item-data' },
      { type: 'text', title: 'Three ways to define items', md: `- **A ScriptableObject per item.** Each item is an asset with fields in the Inspector, references to its icon and its prefab, and its own file in version control. Best for tens to a few hundred items edited by hand.
- **A table.** All the items in one spreadsheet, exported as CSV or JSON and read when the game starts. Best for hundreds of items, or when a designer balances prices and stats side by side; an editor script can also turn the rows into assets.
- **A prefab per item.** The item is a GameObject with components. Best for items that act in the world, such as a lamp with a light or a bomb with a fuse. Most games combine this with the first way: the asset points at the prefab used when the item lies on the ground or is held.` },
      { type: 'text', title: 'Kinds of inventory', md: `- **A list of stacks**, unlimited. Simple, and enough for keys and quest items.
- **Fixed slots**: a grid of slots, each holding one stack up to its item's max stack. Adding an item first tops up the stacks of the same item, then fills empty slots, and hands back whatever did not fit, which stays on the ground.
- **A weight limit**: anything fits while the total weight stays under a capacity. Survival games and RPGs often combine it with slots.
- **Equipment slots**, one per place on the body, kept in a dictionary from slot to item. An equipped item changes the character's stats.` },
      { type: 'code', title: 'Filling six slots', md: `An inventory of six slots that tops up stacks before it starts new ones. Swords do not stack; potions stack to 5 and arrows to 20.`, code: `class ItemData:                                   # C#: a ScriptableObject asset
    def __init__(self, item_id, max_stack):
        self.id = item_id
        self.max_stack = max_stack

POTION = ItemData("potion", 5)
SWORD = ItemData("sword", 1)
ARROW = ItemData("arrow", 20)

class Inventory:
    def __init__(self, size):
        self.slots = [None] * size                # each slot is None or [item, count]

    def add(self, item, count):
        for slot in self.slots:                   # first top up the stacks already there
            if slot and slot[0] is item and slot[1] < item.max_stack:
                moved = min(count, item.max_stack - slot[1])
                slot[1] += moved
                count -= moved
        for i in range(len(self.slots)):          # then start new stacks in empty slots
            if count > 0 and self.slots[i] is None:
                moved = min(count, item.max_stack)
                self.slots[i] = [item, moved]
                count -= moved
        return count                              # what did not fit

    def show(self):
        return " | ".join(f"{s[0].id} {s[1]}" if s else "-" for s in self.slots)

bag = Inventory(6)
for item, count in [(POTION, 12), (SWORD, 1), (ARROW, 45), (POTION, 3)]:
    left = bag.add(item, count)
    print(f"add {count} {item.id}: {left} left over")
    print("   ", bag.show())`, after: `The 12 potions take three slots (5, 5 and 2), the sword one, and the 45 arrows the last two, with 5 arrows that do not fit. The 3 potions added at the end top up the stack of 2 instead of needing a free slot; without the topping-up loop they would have stayed on the ground, because all six slots are taken.`, predict: { type: 'mcq', q: 'The six slots already hold three potion stacks and a sword when 45 arrows arrive, and arrows stack to 20. How many arrows are left over?', options: ['5', '25', '0', '45'], answer: 0, explain: 'Two empty slots remain and each takes a stack of 20, so 40 arrows fit and 5 are left over.', expect: ['add 45 arrow: 5 left over'] } },
      { type: 'text', title: 'Equipment and stat modifiers', md: `Equipment and buffs change a stat through **modifiers**. The two common kinds are a **flat** bonus, such as a sword's +6 attack, and a **percentage**, such as a ring's +20%. A common rule adds the flat bonuses to the base first, then adds all the percentages together and applies them once:

$$ final = (base + flat) × (1 + percent / 100) $$
:::where
final — the stat the game uses
base — the stat with nothing equipped
flat — the sum of all flat bonuses
percent — the sum of all percentage bonuses
:::

Other games multiply by each percentage in turn, which makes them stronger together. Neither rule is wrong, but a game should pick one, apply it in one place in the code, and show the result on the character screen: players add up their gear and notice when the numbers do not match.` },
      { type: 'code', title: 'Adding percentages or multiplying them', md: `A hero with 10 attack, a sword with +6, a ring with +20% and a potion with +30%, under both rules.`, code: `base = 10                                         # the hero's attack with nothing equipped
gear = [("sword", "flat", 6), ("ring", "percent", 20), ("rage potion", "percent", 30)]

flat = sum(value for name, kind, value in gear if kind == "flat")
percent = sum(value for name, kind, value in gear if kind == "percent")
print("flat bonus:", flat, "  percent bonus:", percent)
print("percentages added together:", (base + flat) * (1 + percent / 100))

attack = base + flat
for name, kind, value in gear:                    # the other rule: each percentage multiplies
    if kind == "percent":
        attack *= 1 + value / 100
print("percentages one by one:    ", round(attack, 2))`, after: `Added together the percentages make +50%, and 16 × 1.5 = 24. Multiplied one after another they give 16 × 1.2 × 1.3 = 24.96. The gap grows with every percentage, so many games add percentages together and keep separate multipliers for a few rare effects; the practice problem uses both.` },
      { type: 'check', question: { type: 'mcq', q: 'A shield gives +4 defence, a charm +10% and a spell +15%. The base defence is 16, and the game adds percentages together. What is the final defence?', options: ['25', '25.3', '20', '22'], answer: 0, explain: '(16 + 4) × (1 + 25 / 100) = 20 × 1.25 = 25. Multiplying the percentages one by one would give 25.3.' } },
      { type: 'text', title: 'Pickups, events and the UI', md: `A pickup in the world is a trigger collider with a reference to an ItemData asset and a count. When the player touches it, it calls \`inventory.Add(item, count)\`; if everything fit, the pickup destroys itself, and if not, it keeps the leftover count and stays. The inventory raises a \`Changed\` event after every change, and the inventory screen and the HUD listen and redraw (see [events](#/concept/cs-events)). The UI never keeps its own copy of the counts, so it can never disagree with the inventory. Shops, chests and crafting call the same Add and Remove methods.` },
      { type: 'code', title: 'ItemData, an inventory and a pickup', lang: 'csharp', run: false, md: `Three files: ItemData.cs, Inventory.cs and ItemPickup.cs, since Unity needs each ScriptableObject and MonoBehaviour class in a file of the same name.`, code: `// ItemData.cs
using UnityEngine;

[CreateAssetMenu(menuName = "Game/Item")]
public class ItemData : ScriptableObject
{
    public string id;                              // never change it once players have saves
    public string displayName;
    public Sprite icon;
    public int maxStack = 1;
}

// Inventory.cs
using System;
using System.Collections.Generic;
using UnityEngine;

[Serializable]
public class ItemStack
{
    public ItemData item;
    public int count;
}

public class Inventory : MonoBehaviour
{
    [SerializeField] int size = 6;
    readonly List<ItemStack> slots = new List<ItemStack>();     // null for an empty slot
    public event Action Changed;
    public IReadOnlyList<ItemStack> Slots => slots;

    void Awake()
    {
        for (int i = 0; i < size; i++) slots.Add(null);
    }

    public int Add(ItemData item, int count)                    // returns what did not fit
    {
        foreach (ItemStack s in slots)
        {
            if (s == null || s.item != item || s.count >= item.maxStack) continue;
            int moved = Mathf.Min(count, item.maxStack - s.count);
            s.count += moved;
            count -= moved;
        }
        for (int i = 0; i < slots.Count && count > 0; i++)
        {
            if (slots[i] != null) continue;
            int moved = Mathf.Min(count, item.maxStack);
            slots[i] = new ItemStack { item = item, count = moved };
            count -= moved;
        }
        Changed?.Invoke();
        return count;
    }
}

// ItemPickup.cs
using UnityEngine;

public class ItemPickup : MonoBehaviour
{
    [SerializeField] ItemData item;
    [SerializeField] int count = 1;

    void OnTriggerEnter2D(Collider2D other)                     // OnTriggerEnter(Collider) in 3D
    {
        if (!other.TryGetComponent(out Inventory inventory)) return;
        count = inventory.Add(item, count);
        if (count == 0) Destroy(gameObject);
    }
}` },
      { type: 'text', title: 'Unrealistic on purpose', md: `Real pockets are small and real gear is heavy; game inventories trade that for convenience:

- **Magnet pickups**: coins and items within a short radius fly to the player, so that nobody has to walk over every one.
- **Bottomless bags**: a hundred arrows weigh nothing, and stacks merge and sort themselves.
- **No wasted ammunition**: reloading keeps the rounds left in the old magazine, which a real magazine would take away with it.
- **Forgiving rules**: items rarely break, and warn before they do; shops buy anything.

Games about survival keep some of the inconvenience on purpose, such as weight limits and food that spoils. Decide which inconvenience is part of the game, and remove the rest.` },
      { type: 'text', title: 'Saving an inventory', md: `A save file cannot hold a reference to an asset, because references only mean something while the game runs. Save each stack as its item's **id** and its count, \`[{"id": "potion", "count": 7}, ...]\`, with \`JsonUtility\` as in [the saving lesson](#/concept/game-state-saving). To load, look each id up in an **item database**: one asset that lists every ItemData and builds a dictionary from id to item when the game starts. Treat a save as old data that may no longer fit: skip ids the game does not have any more (and log them), clamp counts to the current max stack, and never rename an id after release, since every save that holds it would lose the item.` }
    ],
    when: `- Use ScriptableObject assets for item definitions edited by hand, a table for hundreds of items balanced in a spreadsheet, and prefabs for items that act in the world.
- Use fixed slots when space should be a choice the player makes, a weight limit in survival and simulation games, and a plain list for keys and quest items.
- Combine modifiers in one place in the code, and show the result where players can check it.`,
    pitfalls: `- Writing a script or a subclass for every item, so that each new item needs code.
- Saving references or display names instead of ids, so that saves break when an asset or a name changes.
- Letting the UI keep its own counts, which drift away from the inventory's.
- Filling empty slots before topping up existing stacks, so that half-full stacks multiply and the inventory fills early.
- Mixing rules for percentages between items, so that the character screen and the damage numbers disagree.`,
    takeaways: [
      'An item is a definition, one asset per kind of item, plus a stack in the inventory: a reference and a count.',
      'Adding to a slot inventory tops up existing stacks first, then starts new ones, and returns what did not fit.',
      'A common modifier rule is (base + flat) × (1 + percent / 100), with all percentages added first; pick one rule and apply it in one place.',
      'The inventory raises an event when it changes, and a save holds ids and counts, never references.'
    ],
    quiz: [
      { type: 'mcq', q: 'Where do a potion\'s icon and max stack belong?', options: ['In its ItemData asset, shared by every potion', 'In each inventory slot that holds potions', 'In the save file', 'Only in the pickup prefab'], answer: 0, explain: 'What a potion is lives once, in its definition. Slots hold a reference to it and a count.' },
      { type: 'fill', q: 'An inventory has 3 empty slots, and arrows stack to 20. The player picks up 70 arrows. How many are left over?', answer: ['10'], explain: 'Three slots of 20 take 60 arrows, so 70 − 60 = 10 stay on the ground.' },
      { type: 'tf', q: 'A save file should store a reference to each item\'s ScriptableObject asset.', answer: false, explain: 'References only mean something while the game runs. Save the item\'s id and look it up in an item database when loading.' },
      { type: 'mcq', q: 'The base attack is 20, with a +5 flat bonus and percentages of +10% and +30% that are added together. What is the final attack?', options: ['35', '35.75', '28', '33'], answer: 0, explain: '(20 + 5) × (1 + 40 / 100) = 25 × 1.4 = 35. Multiplying the percentages one by one would give 35.75.' },
      { type: 'multi', q: 'Which of these belong in an ItemData definition? Select all that apply.', options: ['The item\'s id', 'Its icon', 'Its max stack', 'How many the player holds'], answer: [0, 1, 2], explain: 'The definition holds what every item of that kind shares. How many the player holds is the count in a stack.' },
      { type: 'order', q: 'Put the steps of adding items to a slot inventory in order.', items: ['Top up the stacks of the same item that are not full', 'Start new stacks in empty slots', 'Raise the Changed event', 'Return the count that did not fit'], explain: 'Existing stacks first, so that half-full stacks do not multiply; then empty slots; then tell the UI, and hand back the rest.' }
    ],
    problems: [
      {
        id: 'stat-modifiers',
        title: 'Combine Stat Modifiers',
        difficulty: 'easy',
        prompt: `Equipment and buffs change a stat through modifiers, each a pair \`(kind, value)\`:

- \`("flat", 6)\` adds 6 to the base.
- \`("percent", 20)\` adds 20%. All the percentages are added together first, then applied once.
- \`("mult", 1.5)\` multiplies the result by 1.5. Multipliers apply one after another, after the percentages.

Write \`final_stat(base, modifiers)\` that returns (base + every flat) × (1 + every percent / 100) × every mult, as a float. The modifiers can come in any order.

Example: \`final_stat(10, [("flat", 6), ("percent", 20), ("percent", 30)])\` returns \`24.0\`.`,
        starter: `def final_stat(base, modifiers):
    result = base + sum(v for kind, v in modifiers if kind == "flat")
    for kind, v in modifiers:
        if kind == "percent":
            result *= 1 + v / 100          # each percentage multiplies on its own
        elif kind == "mult":
            result *= v
    return result`,
        solution: `def final_stat(base, modifiers):
    flat = sum(v for kind, v in modifiers if kind == "flat")
    percent = sum(v for kind, v in modifiers if kind == "percent")
    result = (base + flat) * (1 + percent / 100)
    for kind, v in modifiers:
        if kind == "mult":
            result *= v
    return result`,
        hints: ['Sum the flat values and the percentage values before you multiply anything.', 'Apply the summed percentage once, as 1 + percent / 100. Multiplying by each percentage separately is the other rule, and gives 24.96 in the example.'],
        explain: `Summing the percentages first makes every +10% worth the same, whatever else is equipped, which keeps the numbers easy to predict; multipliers are kept for the few effects meant to scale everything. Because the sums and the products do not depend on order, the modifiers can arrive in any order and from any number of items, and one function gives the same answer everywhere the stat is shown.`,
        tests: [
          { call: 'final_stat(10, [("flat", 6), ("percent", 20), ("percent", 30)])', expect: '24.0' },
          { call: 'final_stat(20, [])', expect: '20.0' },
          { call: 'final_stat(10, [("percent", 50), ("mult", 2)])', expect: '30.0' },
          { name: 'the order of the modifiers does not matter', call: 'final_stat(10, [("percent", 30), ("flat", 6), ("percent", 20)])', expect: '24.0', hidden: true },
          { name: 'a negative percentage', call: 'final_stat(50, [("percent", -20)])', expect: '40.0', hidden: true },
          { name: 'two multipliers and a flat bonus', call: 'final_stat(8, [("mult", 1.5), ("mult", 2), ("flat", 2)])', expect: '30.0', hidden: true },
          { name: 'a curse and two percentages', call: 'final_stat(40, [("percent", 25), ("percent", 25), ("flat", -10)])', expect: '45.0', hidden: true }
        ]
      }
    ],
    refs: [
      { title: 'ScriptableObject (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/class-ScriptableObject.html' },
      { title: 'CreateAssetMenuAttribute (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/CreateAssetMenuAttribute.html' },
      { title: 'Type Object (Game Programming Patterns, Robert Nystrom)', url: 'https://gameprogrammingpatterns.com/type-object.html', note: 'One definition shared by many items' },
      { title: 'JsonUtility.ToJson (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/JsonUtility.ToJson.html' }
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
      { type: 'text', title: 'Unrealistic on purpose', md: `Fair numbers are not always the ones that feel fair, so games bend their own rules in the player's favour:

- **A generous last sliver**: the last part of the health bar lasts longer than it looks, through less damage at low health or a hidden extra hit, so that fights end in close escapes more often than in sudden deaths.
- **Dynamic difficulty**: after several deaths in a row, quietly give a little more health, fewer enemies or more ammunition, and take it back as the player recovers.
- **Rubber banding**: in races, opponents slow down when far ahead and speed up when far behind, so that the race stays close.
- **Big, round numbers**: damage and rewards shown as 120 rather than 1.2 feel more satisfying, even when the ratios are the same.

Use them with care: players who catch a game helping them can feel patronised, and rubber banding that erases a lead feels unfair to good players.` },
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
      { type: 'text', title: 'Unrealistic on purpose', md: `Animation in games puts response before realism:

- **Input first**: the player's actions start within a frame or two, with short or no transitions, even if the pose snaps. The end of an attack, its recovery, can often be cancelled into a dodge or a jump.
- **Code moves, animation follows**: for the player, the controller decides where the character goes and the animation catches up, even if the feet slide a little. Root motion, where the animation moves the character (Apply Root Motion on the Animator), is kept for moments where exact steps matter more than control.
- **Anticipation and squash**: exaggerated wind-ups, which double as an enemy's telegraph, a squash on landing and a stretch at take-off, as in cartoon animation.
- **Hit stop**: when a heavy blow lands, the attacker and the victim freeze for a few hundredths of a second. The pause makes the hit feel solid, and nobody notices it as a pause.` },
      { type: 'code', title: 'Hit stop', lang: 'csharp', run: false, md: `HitStop freezes the whole game for a moment with Time.timeScale, the switch that pausing uses in [the saving lesson](#/concept/game-state-saving). To freeze only the two fighters, set their Animator.speed to 0 and back instead.`, code: `using System.Collections;
using UnityEngine;

public class HitStop : MonoBehaviour
{
    bool stopped;

    public void Stop(float seconds)                         // for example Stop(0.06f) when a heavy hit lands
    {
        if (!stopped) StartCoroutine(Freeze(seconds));
    }

    IEnumerator Freeze(float seconds)
    {
        stopped = true;
        float before = Time.timeScale;
        Time.timeScale = 0f;                                // everything that runs on game time stops
        yield return new WaitForSecondsRealtime(seconds);   // real time, because game time has stopped
        Time.timeScale = before;                            // with a pause menu, let one game manager own timeScale
        stopped = false;
    }
}`, after: `WaitForSecondsRealtime counts real time, so the coroutine wakes up while game time stands still. Keep hit stops to a few frames, typically 2 to 6 at 60 frames per second (0.03 to 0.1 s), and save them for the hits that matter, or the game starts to feel sticky.` },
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
      { type: 'text', title: 'Unrealistic on purpose', md: `Real opponents would attack at once, all together, and from behind. Game enemies are built to be read and beaten:

- **Telegraphs**: every attack starts with a wind-up, a pose, a flash or a sound, longer than a real fighter would need, so that the player can react. An Attack state can begin with a short Windup state for exactly this.
- **Taking turns**: only one or two enemies attack at a time while the rest keep their distance. A simple version hands out attack tokens: an enemy needs one to enter Attack and gives it back afterwards.
- **Reaction time**: an enemy takes a fraction of a second to notice the player and to react, and its first shots miss on purpose, close enough to warn.
- **Fair positions**: enemies avoid attacking from off screen, and make a sound when they come from behind.

Each of these is a state, a timer or a condition on a transition, so they fit the state machines of this lesson directly.` },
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
    id: 'procedural-maps',
    branch: 'play',
    title: 'Procedural Maps: Caves, Rooms and Noise',
    short: 'Procedural maps',
    level: 2,
    minutes: 40,
    prereqs: ['randomness', 'cs-collections', 'prefabs'],
    softPrereqs: ['sprites-tilemaps'],
    tags: ['procedural generation', 'random map', 'random level', 'level generator', 'roguelike', 'dungeon', 'cave', 'seed', 'System.Random', 'random walk', 'drunkard walk', 'cellular automaton', 'rooms and corridors', 'BSP', 'binary space partitioning', 'Perlin noise', 'Mathf.PerlinNoise', 'terrain', 'flood fill', 'connectivity', 'breadth-first search', 'Tilemap.SetTiles', 'wave function collapse', 'room templates', 'chunks', 'daily seed'],
    summary: 'A procedural map is built by code from a seed, so every run can bring a new map and any map can be rebuilt exactly. Random walks carve tunnels, cellular automata grow caves, rooms and corridors make dungeons, noise shapes terrain, and hand-made chunks join into new levels. A generator is only finished when it checks its own output with a flood fill: every floor cell reachable, the exit far from the start, and maps that fail replaced by the next seed.',
    why: `Roguelikes, survival games and endless runners build a new map for every run, and many hand-made games use a generator to rough out a level before a designer polishes it. A generator gives more levels than anyone could draw, but random noise is not a level: the craft lies in the rules that turn chance into caves you can cross, rooms that connect and exits you can reach. Seeds keep it under control, because one number rebuilds a map exactly, for testing, for sharing and for bug reports.`,
    objectives: [
      'Generate a grid map from a seed with a random walk, a cellular automaton, rooms and corridors or noise, and choose the method that fits the game',
      'Check a generated map with a flood fill: keep the largest region, and place the start and the exit far apart',
      'Build the map in Unity as tiles or prefabs, from the generator\'s own seeded System.Random'
    ],
    sections: [
      { type: 'text', title: 'A map from a seed', md: `A **procedural** map is built by code instead of by hand. Most generators work on a **grid**, a two-dimensional array in which each cell is wall or floor (or water, grass or rock), in three stages:

1. **Generate** the grid from a **seed**, with the generator's own \`new System.Random(seed)\`, so that dice rolled by other scripts cannot change the map (see [randomness](#/concept/randomness)).
2. **Check** it: can the player reach every floor cell, and is the exit far from the start? When a map fails, reject it and try the next seed.
3. **Build** it in Unity: tiles on a Tilemap in 2D, prefabs or terrain heights in 3D.

Keeping the grid apart from the build lets one generator serve 2D and 3D, and lets tests check thousands of seeds without opening a scene. The same seed always rebuilds the same map, which is what makes daily challenges, shared seeds and reproducible bug reports work.` },
      { type: 'text', title: 'Five ways to make the grid', md: `- **Random walk**, also called the drunkard's walk: start in the middle and step in random directions, turning every cell walked on into floor, until a chosen share of the map is floor. Winding tunnels that are always connected, since the walker never jumps.
- **Cellular automaton**: fill the grid with random walls, about 45% of the cells, then smooth it a few times. A cell becomes wall when more than 4 of its 8 neighbours are walls, and floor when fewer than 4 are. The noise settles into natural caves, sometimes with separate pockets.
- **Rooms and corridors**: place random rectangles that do not overlap and join each room to the next with an L-shaped corridor. Splitting the map in two again and again (binary space partitioning) and putting one room in each part spreads the rooms evenly. Clear dungeons, with rooms to fill with enemies and loot.
- **Noise**: \`Mathf.PerlinNoise(x, y)\` gives smooth values from 0 to 1 that rise and fall gently across the plane. Thresholds turn them into water, sand, grass and rock, or they become the heights of a 3D terrain. Perlin noise has no seed, so use the seed to choose an offset added to x and y.
- **Hand-made chunks**: designers build rooms or level pieces by hand, and the generator picks and joins them, so every piece is designed while the order is new on each run. **Wave function collapse** takes the idea down to single tiles that must match their neighbours.` },
      { type: 'code', title: 'A cave from a cellular automaton', md: `Seed 3, a fill of 45% walls and four smoothing steps on a 40 by 16 grid. A \`#\` is wall and a \`.\` is floor.`, code: `import random

W, H = 40, 16                                    # the map, in cells

def random_fill(seed, fill):
    rng = random.Random(seed)                    # C#: new System.Random(seed)
    grid = []
    for y in range(H):
        row = []
        for x in range(W):
            border = x == 0 or y == 0 or x == W - 1 or y == H - 1
            row.append(1 if border or rng.random() < fill else 0)   # 1 is wall, 0 is floor
        grid.append(row)
    return grid

def smooth(grid):
    new = []                                     # a new grid: every count reads the old one
    for y in range(H):
        row = []
        for x in range(W):
            walls = 0
            for dy in (-1, 0, 1):
                for dx in (-1, 0, 1):
                    if dx == 0 and dy == 0:
                        continue
                    nx, ny = x + dx, y + dy
                    if nx < 0 or ny < 0 or nx >= W or ny >= H or grid[ny][nx] == 1:
                        walls += 1               # outside the map counts as wall
            if walls > 4:
                row.append(1)
            elif walls < 4:
                row.append(0)
            else:
                row.append(grid[y][x])           # exactly 4: keep what was there
        new.append(row)
    return new

def floor_share(grid):
    return sum(row.count(0) for row in grid) / (W * H)

grid = random_fill(seed=3, fill=0.45)
print(f"random fill:  {floor_share(grid):.0%} floor")
for step in range(4):
    grid = smooth(grid)
    print(f"after step {step + 1}: {floor_share(grid):.0%} floor")
print()
for row in grid:
    print("".join("#" if cell else "." for cell in row))`, after: `The share of floor hardly moves, from 46% to 43%, yet the noise has become one large cave and two small pockets. Smoothing does not so much add or remove floor as move it: a lone wall in open floor disappears, and a lone floor cell among walls fills in. The new grid is built separately on purpose; if a step wrote into the grid it was reading, the cells early in the loop would change the counts of the later ones.`, predict: { type: 'mcq', q: 'The random fill leaves 46% of the cells as floor. After four smoothing steps, how much is floor?', options: ['About the same: 43%', 'Much less: about 20%', 'Much more: about 70%', 'None: it all turns to wall'], answer: 0, explain: 'Each step turns a cell into what most of its neighbours are, so walls and floor gather into clumps while their shares barely change.', expect: ['after step 4: 43% floor'] } },
      { type: 'demo', title: 'Grow a cave', md: `Change the seed, the fill and the number of smoothing steps. Amber cells are floor that the largest region cannot reach.`, demo: 'cave-gen' },
      { type: 'text', title: 'Checking the map', md: `A generator is only done when it checks its own output. Most checks rest on a **flood fill**: start from one floor cell and spread to its four neighbours, then to theirs, until nothing new is reached. Every cell reached belongs to one **region**, and flood-filling from each floor cell not yet visited finds all the regions of the map.

- **Connectivity**: keep the largest region and fill the others with wall, or carve a corridor from each pocket to the main cave.
- **Start and exit**: a flood fill that counts its steps, the breadth-first search of [the A* lesson](#/concept/pathfinding-astar), gives every cell's distance from the start. Put the exit on the farthest cell, or anywhere at least a chosen distance away.
- **Rules**: reject a map whose main region is too small, and try seed + 1. The next seed is just as reproducible, so the game stays deterministic.
- **Fairness over chance**: no enemy in sight of the start, a health pickup before the hardest room, and early rooms easier than late ones. Pure chance would now and then deal a start that cannot be won; the generator rules it out.` },
      { type: 'code', title: 'Regions, start and exit', md: `The cave from the sample above, pasted in as text: its regions found, its pockets filled, and a start and an exit placed.`, code: `from collections import deque

CAVE = """
########################################
############...........######..#########
#####...###.....................########
####............................####.###
####...................#.......####...##
###.......###.........############...###
##......#####.........###########...####
##......####......#....#######.###.#####
##......##.......###....#####...########
###...............###...####.....#######
###...............###...####.....#######
###...............###...####.....#######
###..............####...####.....#######
####..####.....#######.#####....########
############..##########################
########################################
""".strip()                                      # the cave from the sample above, as text
grid = [[1 if ch == "#" else 0 for ch in line] for line in CAVE.splitlines()]
H, W = len(grid), len(grid[0])

def flood(grid, start):
    """Every floor cell reachable from start, with its distance in steps."""
    dist = {start: 0}
    queue = deque([start])
    while queue:
        x, y = queue.popleft()
        for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
            if 0 <= nx < W and 0 <= ny < H and grid[ny][nx] == 0 and (nx, ny) not in dist:
                dist[(nx, ny)] = dist[(x, y)] + 1
                queue.append((nx, ny))
    return dist

regions, seen = [], set()
for y in range(H):
    for x in range(W):
        if grid[y][x] == 0 and (x, y) not in seen:
            region = flood(grid, (x, y))
            seen.update(region)
            regions.append(region)
regions.sort(key=len, reverse=True)
print("regions:", [len(r) for r in regions])

main = regions[0]
for region in regions[1:]:                       # fill the pockets the player could never reach
    for x, y in region:
        grid[y][x] = 1
print(f"kept {len(main)} floor cells, filled {sum(len(r) for r in regions[1:])}")

start = min(main, key=lambda cell: (cell[0], cell[1]))   # the floor cell furthest to the left
dist = flood(grid, start)
goal = max(dist, key=lambda cell: (dist[cell], cell))    # the reachable cell furthest from the start
print("start", start, "exit", goal, "->", dist[goal], "steps apart")
for y in range(H):
    print("".join("S" if (x, y) == start else "E" if (x, y) == goal else "#" if grid[y][x] else "." for x in range(W)))`, after: `The flood fill finds the main cave of 236 cells and two pockets of 28 and 11, and filling the pockets removes 39 cells the player could never have reached. The start goes on the leftmost floor cell, and the exit on the reachable cell farthest from it, 33 steps away. The same few lines check any map, however it was made.`, predict: { type: 'mcq', q: 'Look at the cave the previous sample printed. How many separate regions of floor does it have?', options: ['3', '1', '2', '5'], answer: 0, explain: 'The large cave, a pocket on the right below the middle and a small one at the top right: walls cut both pockets off from the main cave.', expect: ['regions: [236, 28, 11]'] } },
      { type: 'check', question: { type: 'mcq', q: 'Why does a level generator get its own System.Random instead of rolling with Random.Range?', options: ['So that rolls made by other scripts cannot change the map a seed gives', 'Because System.Random is much faster', 'Because Random.Range cannot be seeded', 'Because Random.Range only returns whole numbers'], answer: 0, explain: 'Random.Range draws from Unity\'s one shared generator: any other script that rolls in between shifts the sequence, and the same seed no longer gives the same map. Random.InitState can seed it, but cannot keep other scripts out.' } },
      { type: 'code', title: 'A cave generator in Unity', lang: 'csharp', run: false, md: `CaveGenerator grows the cave on a grid with its own seeded generator, fills the pockets and builds the walls as tiles. Right-click the component's header and choose Generate to run it in the Editor without pressing Play.`, code: `using System.Collections.Generic;
using UnityEngine;
using UnityEngine.Tilemaps;

public class CaveGenerator : MonoBehaviour
{
    [SerializeField] int width = 60, height = 34, seed = 3, steps = 4;
    [SerializeField, Range(0f, 1f)] float fill = 0.45f;
    [SerializeField] Tilemap tilemap;
    [SerializeField] TileBase wallTile;

    bool[,] wall;

    [ContextMenu("Generate")]
    public void Generate()
    {
        var rng = new System.Random(seed);                        // this map's own generator
        wall = new bool[width, height];
        for (int x = 0; x < width; x++)
            for (int y = 0; y < height; y++)
                wall[x, y] = x == 0 || y == 0 || x == width - 1 || y == height - 1 || rng.NextDouble() < fill;
        for (int i = 0; i < steps; i++) wall = Smooth(wall);
        FillPockets();
        Build();
    }

    bool[,] Smooth(bool[,] old)
    {
        var next = new bool[width, height];                        // read old, write next
        for (int x = 0; x < width; x++)
            for (int y = 0; y < height; y++)
            {
                int walls = 0;
                for (int dx = -1; dx <= 1; dx++)
                    for (int dy = -1; dy <= 1; dy++)
                    {
                        if (dx == 0 && dy == 0) continue;
                        int nx = x + dx, ny = y + dy;
                        if (nx < 0 || ny < 0 || nx >= width || ny >= height || old[nx, ny]) walls++;
                    }
                next[x, y] = walls > 4 || (walls == 4 && old[x, y]);
            }
        return next;
    }

    void FillPockets()                                             // keep only the largest region
    {
        var region = new int[width, height];                       // 0: wall or not visited yet
        var sizes = new List<int> { 0 };                           // region numbers start at 1
        Vector2Int[] steps4 = { Vector2Int.right, Vector2Int.left, Vector2Int.up, Vector2Int.down };
        for (int x = 0; x < width; x++)
            for (int y = 0; y < height; y++)
            {
                if (wall[x, y] || region[x, y] != 0) continue;
                int id = sizes.Count, size = 0;
                var queue = new Queue<Vector2Int>();
                queue.Enqueue(new Vector2Int(x, y));
                region[x, y] = id;
                while (queue.Count > 0)
                {
                    Vector2Int cell = queue.Dequeue();
                    size++;
                    foreach (Vector2Int d in steps4)
                    {
                        Vector2Int n = cell + d;
                        if (n.x < 0 || n.y < 0 || n.x >= width || n.y >= height) continue;
                        if (wall[n.x, n.y] || region[n.x, n.y] != 0) continue;
                        region[n.x, n.y] = id;
                        queue.Enqueue(n);
                    }
                }
                sizes.Add(size);
            }
        int main = sizes.IndexOf(Mathf.Max(sizes.ToArray()));
        for (int x = 0; x < width; x++)
            for (int y = 0; y < height; y++)
                if (!wall[x, y] && region[x, y] != main) wall[x, y] = true;
    }

    void Build()
    {
        tilemap.ClearAllTiles();
        var cells = new List<Vector3Int>();
        var tiles = new List<TileBase>();
        for (int x = 0; x < width; x++)
            for (int y = 0; y < height; y++)
                if (wall[x, y]) { cells.Add(new Vector3Int(x, y, 0)); tiles.Add(wallTile); }
        tilemap.SetTiles(cells.ToArray(), tiles.ToArray());        // the whole map in one call
    }
}`, after: `For 3D, swap Build for a loop that instantiates a wall prefab at (x, 0, y) for every wall cell, or turn a noise grid into heights for a Terrain with TerrainData.SetHeights. In 2D, give the Tilemap a Tilemap Collider 2D with its Composite Operation set to Merge, plus a Composite Collider 2D (it adds a Rigidbody 2D; make it Static), so the walls become a few smooth outlines instead of thousands of squares. If 3D enemies must walk the map, bake a NavMesh after building, with NavMeshSurface.BuildNavMesh (see [NavMesh](#/concept/navmesh)).` },
      { type: 'image', title: 'A generated cave on a Tilemap', src: 'assets/images/unity/procedural-maps-generated-cave.png', alt: "The Scene view in 2D mode showing a cave of grey brick wall tiles, 60 by 34 cells, with winding open areas between them, next to the Inspector of a Cave Generator component with Width 60, Height 34, Seed 3 and Steps 4, and the component's menu open with Generate as its last entry.", after: `The cave that seed 3 gives with these settings (Fill 0.45, hidden behind the menu), built in the Editor without pressing Play. The script's \`[ContextMenu("Generate")]\` adds Generate to the component's menu, which opens from the three dots at the right of its header or a right-click on the header. The open floor is one connected region, because FillPockets turned every smaller pocket into wall. Change Seed and choose Generate again for another cave; the same seed gives the same cave every time.` },
      { type: 'text', title: 'Seeds, loading and tests', md: `- **Show the seed** in the pause menu, so that players can share a map they liked and testers can report one that broke.
- **A daily seed**, such as the date written as a number (20261204), gives every player the same map for a day.
- **Generate before play.** A 60 by 34 cave is quick, but a large world can take seconds: generate it behind a loading screen, or spread the work over several frames with a coroutine.
- **Test many seeds.** An Edit Mode test (see [testing](#/concept/unity-tests)) can generate a thousand seeds and check each one: the main region is big enough, the exit is reachable, nothing spawns inside a wall. A rule that breaks for one seed in a thousand will otherwise reach a player on the first day.` }
    ],
    when: `- Use a random walk for tunnels that must always connect, a cellular automaton for natural caves, rooms and corridors for dungeons, noise for open terrain, and hand-made chunks when every room must be designed.
- Generate from a seed, with the generator's own System.Random, whenever a map must be shared, replayed or reported.
- Run a flood fill on every generated map, and reject or repair the maps that fail.`,
    pitfalls: `- Rolling the map with UnityEngine.Random while other scripts roll too, so that the same seed gives a different map.
- Smoothing in place, reading neighbours from the grid being written, so that early cells change the rule for later ones.
- Shipping without a connectivity check, so that some seeds wall the player in or hide the exit.
- Setting thousands of tiles one SetTile call at a time; SetTiles places them all in one call.
- Generating a large map in one frame during play, which shows as a freeze.`,
    takeaways: [
      'Generate a grid from a seed with its own System.Random, check it, then build it as tiles, prefabs or terrain.',
      'Random walks, cellular automata, rooms and corridors, noise and hand-made chunks each give a different kind of map.',
      'A cellular automaton smooths random noise into caves: a cell becomes wall with more than 4 wall neighbours and floor with fewer than 4.',
      'A flood fill finds regions and distances: keep the largest region, and put the exit far from the start.'
    ],
    quiz: [
      { type: 'mcq', q: 'In a cave smoothing step, a floor cell has 6 walls among its 8 neighbours. What does it become?', options: ['Wall', 'Floor', 'It keeps its value', 'It depends on the seed'], answer: 0, explain: 'More than 4 wall neighbours make a cell a wall, whatever it was before.' },
      { type: 'tf', q: 'Mathf.PerlinNoise takes a seed as one of its arguments.', answer: false, explain: 'It takes only x and y. To get a different map for each seed, add an offset chosen from the seed to the coordinates.' },
      { type: 'mcq', q: 'Which method always gives floor that is all connected, with no check needed?', options: ['A random walk', 'A cellular automaton', 'Random rooms without corridors', 'Perlin noise with a threshold'], answer: 0, explain: 'The walker carves each floor cell by stepping from the previous one, so all of them join up. The other methods can leave separate pockets.' },
      { type: 'fill', q: 'A flood fill from the start reaches 312 floor cells, and the map has 400 floor cells in all. How many floor cells can the player never reach?', answer: ['88'], explain: '400 − 312 = 88 cells lie in pockets the flood fill cannot reach.' },
      { type: 'multi', q: 'Which of these keep a seed giving the same map every time? Select all that apply.', options: ['Giving the generator its own System.Random made from the seed', 'Storing the seed with the save or the bug report', 'Rolling with Random.Range while enemies roll too', 'Using the time of day as the seed'], answer: [0, 1], explain: 'A private generator cannot be disturbed by other scripts, and a stored seed rebuilds the map. A shared generator and a clock seed both change the result.' },
      { type: 'match', q: 'Match each method to the kind of map it gives.', pairs: [['Cellular automaton', 'Natural caves'], ['Rooms and corridors', 'Dungeons of separate rooms'], ['Perlin noise', 'Smooth terrain and biomes'], ['Hand-made chunks', 'Designed rooms in a new order']], explain: 'Smoothing gives caves, rectangles and corridors give dungeons, noise gives gentle terrain, and chunks keep each room designed while the layout changes.' }
    ],
    problems: [
      {
        id: 'cave-step',
        title: 'One Step of the Cave Rule',
        difficulty: 'medium',
        prompt: `A cave map is a list of rows, each a list of \`1\` (wall) and \`0\` (floor). Write \`smooth(grid)\` that returns a **new** grid after one smoothing step:

- Count the walls among each cell's 8 neighbours, counting cells outside the grid as walls.
- More than 4 walls: the cell becomes wall. Fewer than 4: it becomes floor. Exactly 4: it keeps its value.
- Every count must read the old grid. Build the new rows separately, and leave the grid you were given unchanged.

Example: in an all-floor 3 by 3 grid each corner has 5 neighbours outside the grid, so \`smooth([[0, 0, 0], [0, 0, 0], [0, 0, 0]])\` returns \`[[1, 0, 1], [0, 0, 0], [1, 0, 1]]\`.`,
        starter: `def smooth(grid):
    h, w = len(grid), len(grid[0])
    new = grid                         # the same rows, not a copy
    for y in range(h):
        for x in range(w):
            walls = 0
            for dy in (-1, 0, 1):
                for dx in (-1, 0, 1):
                    if dx == 0 and dy == 0:
                        continue
                    nx, ny = x + dx, y + dy
                    if nx < 0 or ny < 0 or nx >= w or ny >= h or grid[ny][nx] == 1:
                        walls += 1
            if walls > 4:
                new[y][x] = 1
            elif walls < 4:
                new[y][x] = 0
    return new`,
        solution: `def smooth(grid):
    h, w = len(grid), len(grid[0])
    new = []
    for y in range(h):
        row = []
        for x in range(w):
            walls = 0
            for dy in (-1, 0, 1):
                for dx in (-1, 0, 1):
                    if dx == 0 and dy == 0:
                        continue
                    nx, ny = x + dx, y + dy
                    if nx < 0 or ny < 0 or nx >= w or ny >= h or grid[ny][nx] == 1:
                        walls += 1
            if walls > 4:
                row.append(1)
            elif walls < 4:
                row.append(0)
            else:
                row.append(grid[y][x])
        new.append(row)
    return new`,
        hints: ['Write the neighbour count first: two loops over dy and dx from -1 to 1, skipping (0, 0), with anything outside the grid counted as a wall.', 'Writing into the grid you are reading changes the counts of the cells that come after. Append each result to a new row, and each row to a new list.'],
        explain: `All the cells of one step must change together, as if at the same moment, so every count has to come from the old grid. Writing in place lets the cells early in the loop count twice, once as they were and once as they have become, and the cave drifts towards wall from the top left. Counting the outside as wall closes the border of the map and keeps the caves inside it.`,
        tests: [
          { call: 'smooth([[0, 0, 0], [0, 0, 0], [0, 0, 0]])', expect: '[[1, 0, 1], [0, 0, 0], [1, 0, 1]]' },
          { call: 'smooth([[1, 1, 1], [1, 0, 1], [1, 1, 1]])', expect: '[[1, 1, 1], [1, 1, 1], [1, 1, 1]]' },
          { call: 'smooth([[1, 1, 0, 0, 1], [1, 0, 0, 1, 1], [0, 0, 1, 0, 0], [1, 1, 0, 0, 1]])', expect: '[[1, 1, 1, 1, 1], [1, 0, 0, 0, 1], [1, 0, 0, 0, 1], [1, 1, 1, 1, 1]]' },
          { name: 'a lone wall in open floor disappears', call: 'smooth([[0, 0, 0, 0, 0], [0, 0, 0, 0, 0], [0, 0, 1, 0, 0], [0, 0, 0, 0, 0], [0, 0, 0, 0, 0]])', expect: '[[1, 0, 0, 0, 1], [0, 0, 0, 0, 0], [0, 0, 0, 0, 0], [0, 0, 0, 0, 0], [1, 0, 0, 0, 1]]', hidden: true },
          { name: 'a 4 by 4 grid that fills in', call: 'smooth([[1, 0, 0, 1], [0, 1, 1, 0], [0, 1, 1, 0], [1, 0, 0, 1]])', expect: '[[1, 1, 1, 1], [1, 1, 1, 1], [1, 1, 1, 1], [1, 1, 1, 1]]', hidden: true },
          { name: 'the grid passed in is left unchanged', call: '(lambda g: (smooth(g), g)[1])([[0, 1, 0], [1, 0, 1], [0, 1, 0]])', expect: '[[0, 1, 0], [1, 0, 1], [0, 1, 0]]', hidden: true }
        ]
      }
    ],
    refs: [
      { title: 'Tilemap.SetTiles (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/Tilemaps.Tilemap.SetTiles.html' },
      { title: 'Mathf.PerlinNoise (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/Mathf.PerlinNoise.html', note: 'Values from 0 to 1, and no seed' },
      { title: 'Making maps with noise functions (Red Blob Games)', url: 'https://www.redblobgames.com/maps/terrain-from-noise/' },
      { title: 'Procedural Content Generation in Games (Shaker, Togelius and Nelson)', url: 'https://www.pcgbook.com/', note: 'A free textbook' },
      { title: 'WaveFunctionCollapse (Maxim Gumin, GitHub)', url: 'https://github.com/mxgmn/WaveFunctionCollapse' }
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
