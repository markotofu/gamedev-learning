/* Graphics: the Universal Render Pipeline, materials and shaders, lights and shadows, baked lighting, particles and
 * post-processing. Lessons for Unity 6.4 (6000.4); see docs/COURSE_PLAN.md. */
(function (global) {
  const MLA = (global.MLA = global.MLA || {});

  MLA.content.add([
  // =====================================================================================
  {
    id: 'urp-basics',
    branch: 'gfx',
    title: 'The Universal Render Pipeline',
    short: 'URP',
    level: 2,
    minutes: 35,
    prereqs: ['first-scene'],
    tags: ['render pipeline', 'URP', 'Universal Render Pipeline', 'URP Asset', 'Universal Renderer', 'rendering path', 'Forward', 'Forward+', 'Deferred', 'Render Scale', 'HDR', 'MSAA', 'shadows', 'quality levels', 'SRP Batcher', 'draw call'],
    summary: 'A render pipeline turns the scene into a picture every frame: it works out what the camera can see, renders shadow maps, draws opaque objects, the sky and transparent objects, then post-processing and the UI. The Universal Render Pipeline, which new Universal 3D projects use, is set up by a URP Asset for each quality level and a Universal Renderer, whose settings, such as Render Scale, HDR, anti-aliasing, shadow distance and the rendering path, trade quality for speed.',
    why: `Every frame must be drawn in a few milliseconds: 16.7 at 60 frames per second, 11.1 at 90. Knowing what the pipeline does with a frame tells you where those milliseconds go and which settings buy them back, whether the game must run on a phone or show off on a desktop. The same settings are behind many everyday questions, such as why shadows look blocky in the distance or why a project's materials turn pink.`,
    objectives: [
      'Describe the steps a render pipeline takes to draw one frame',
      'Find the URP Asset and Universal Renderer settings that trade quality for speed',
      'Work out how resolution and render scale change the number of pixels to shade'
    ],
    sections: [
      { type: 'text', title: 'What happens in a frame', md: `A **render pipeline** is the series of steps that turns a scene into an image. For each camera, every frame, URP roughly:

1. **Culls**: keeps only the objects inside the camera's view, and the lights that reach them.
2. Renders **shadow maps**: each shadow-casting light draws the scene from its own point of view, storing depth only.
3. Draws **opaque** objects, roughly front to back, so that the depth buffer can skip pixels already hidden.
4. Draws the **skybox** behind everything.
5. Draws **transparent** objects back to front, blending them over what is there.
6. Applies **post-processing**, such as bloom and colour grading, then the UI.

Each object drawn with a material is at least one **draw call**, a request from the CPU to the graphics card. URP's **SRP Batcher** makes those requests cheaper on the CPU for materials that use compatible shaders. Unity offers three pipelines: the older Built-in pipeline, URP for every platform from phones to consoles, and HDRP for high-end machines. The Universal 3D template uses URP.` },
      { type: 'demo', title: 'One frame in URP', md: `The steps of a frame, and what each one produces for the next.`, demo: 'dg-urp-frame' },
      { type: 'text', title: 'The URP Asset and the Renderer', md: `URP is configured by assets, not by code:

- **Project Settings > Graphics** names the default **URP Asset**, and **Project Settings > Quality** can give each quality level its own, so that a phone and a desktop get different settings from one project.
- The **URP Asset** holds the settings that trade quality for speed: **HDR**, **Anti Aliasing (MSAA)**, **Render Scale**, which renders at a fraction of the screen's resolution and scales the result up, the number of additional lights, and the shadow **Max Distance** and **Cascade Count**. Its **Renderer List** points to one or more renderers.
- The **Universal Renderer** asset chooses the **Rendering Path**: **Forward** shades each object in one pass and allows up to 9 realtime lights per object, **Forward+** removes that per-object limit, and **Deferred** first stores the surfaces' properties in buffers, then lights them. It also holds **Renderer Features**, extra passes such as a custom outline.

A material turns pink when its shader does not work in the active pipeline, for example a Built-in shader in a URP project.` },
      { type: 'image', title: 'The URP Asset', src: 'assets/images/unity/urp-basics-asset.png', alt: "The Inspector of PC_RP Asset, a Universal Render Pipeline Asset: under Rendering, a Renderer List holding PC_Renderer and ticked Depth Texture and Opaque Texture boxes; under Quality, HDR ticked, Anti Aliasing (MSAA) Disabled, Render Scale 1 and Upscaling Filter Automatic; Lighting, Shadows, Post-processing, Volumes and Adaptive Performance folded.", after: `The Universal 3D template comes with two URP Assets in Assets/Settings, PC_RPAsset for the PC quality level and Mobile_RPAsset for the Mobile one. This is the PC asset with its Rendering and Quality sections open. The Render Scale slider is the setting that the next sample measures, and the Renderer List names the renderer below.` },
      { type: 'image', title: 'The Universal Renderer', src: 'assets/images/unity/urp-basics-renderer.png', alt: "The Inspector of PC_Renderer, Universal Renderer Data: layer masks set to Everything, Rendering Path Forward+, Depth Priming Mode Disabled, Depth Texture Mode After Opaques, Post-processing Enabled with PostProcessData, and one Renderer Feature, Screen Space Ambient Occlusion, above an Add Renderer Feature button.", after: `PC_Renderer, the renderer that PC_RPAsset lists. The template picks Forward+, so the number of lights per object is not capped, and adds one Renderer Feature, Screen Space Ambient Occlusion, which darkens creases and contact points. Add Renderer Feature at the bottom adds more passes, such as one that draws outlines.` },
      { type: 'code', title: 'Pixels to shade', md: `How many pixels the graphics card shades each frame, at three resolutions and three render scales.`, code: `for w, h in [(1920, 1080), (2560, 1440), (3840, 2160)]:
    row = []
    for scale in [1.0, 0.75, 0.5]:
        pixels = round(w * scale) * round(h * scale)     # Render Scale shrinks both sides
        row.append(f"{scale}: {pixels / 1e6:.2f} M")
    print(f"{w} x {h}  " + ",  ".join(row))`, after: `Render Scale shrinks both sides, so the pixel count falls with its square: 0.75 shades 56% of the pixels and 0.5 only a quarter. 4K at a render scale of 0.5 shades exactly as many pixels as 1920 × 1080 at full scale, 2.07 million. When the graphics card is the bottleneck, render scale is the biggest single lever, at the cost of a softer image.`, predict: { type: 'mcq', q: 'How many pixels does 3840 × 2160 at a Render Scale of 0.5 shade, compared with 1920 × 1080 at 1.0?', options: ['The same number', 'Half as many', 'Twice as many', 'Four times as many'], answer: 0, explain: 'Halving both sides of 3840 × 2160 gives 1920 × 1080.', expect: ['3840 x 2160  1.0: 8.29 M,  0.75: 4.67 M,  0.5: 2.07 M'] } },
      { type: 'code', title: 'Graphics options at runtime', lang: 'csharp', run: false, md: `A settings menu can switch quality levels, each with its own URP Asset, and change the render scale of the active asset. In the Editor, changing a URP Asset from a script changes the asset file itself, so test such menus in a build or restore the value afterwards. It needs no input of its own: call its methods from UI buttons and sliders.`, code: `using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.Rendering.Universal;

public class GraphicsOptions : MonoBehaviour
{
    public void SetQualityLevel(int index)
    {
        QualitySettings.SetQualityLevel(index, true);   // true: apply expensive changes, such as anti-aliasing, now
    }

    public void SetRenderScale(float scale)
    {
        if (GraphicsSettings.currentRenderPipeline is UniversalRenderPipelineAsset urp)
            urp.renderScale = Mathf.Clamp(scale, 0.5f, 1f);
    }
}` },
      { type: 'check', question: { type: 'mcq', q: 'A game runs at 45 frames per second because the graphics card cannot shade the pixels fast enough. Which change helps most directly?', options: ['Lower the Render Scale in the URP Asset', 'Add more realtime lights', 'Raise the shadow Max Distance', 'Turn on HDR'], answer: 0, explain: 'Render Scale cuts the number of pixels shaded with its square; the other changes add work.' } }
    ],
    when: `- Use URP for games that must run across platforms, from phones to consoles, and HDRP only for high-end visuals on powerful hardware.
- Give each quality level its own URP Asset, with lower render scale, fewer shadow cascades and no MSAA for weaker devices.
- Choose Forward for few lights, Forward+ for many, and Deferred when many lights fall on opaque surfaces.`,
    pitfalls: `- Using shaders written for the Built-in pipeline in a URP project, which turns materials pink.
- Changing a URP Asset from a script in the Editor and finding the asset file changed after Play mode.
- A shadow Max Distance far beyond what the camera needs, which spreads the shadow map thin and makes shadows blocky.
- Too many realtime lights on one object with the Forward path, which silently drops the extra lights.
- Judging performance in the Editor only; profile a build on the target device.`,
    takeaways: [
      'Each frame: cull, shadow maps, opaque objects, sky, transparent objects, post-processing, UI.',
      'The URP Asset holds quality settings per quality level; the Universal Renderer holds the rendering path and features.',
      'Render Scale shrinks both sides, so pixel cost falls with its square.',
      'Forward allows 9 realtime lights per object; Forward+ and Deferred handle many more.'
    ],
    quiz: [
      { type: 'order', q: 'Put these steps of a URP frame in order.', items: ['Cull objects outside the view', 'Render shadow maps', 'Draw opaque objects', 'Draw the skybox', 'Draw transparent objects', 'Apply post-processing'], explain: 'Opaque before transparent, so that blending has something to blend over; post-processing works on the finished image.' },
      { type: 'fill', q: 'A Render Scale of 0.75 shades what fraction of the pixels of full scale? Give a decimal.', answer: ['0.5625', '.5625', '0.56'], explain: '0.75 × 0.75 = 0.5625.' },
      { type: 'mcq', q: 'Where do you choose between the Forward, Forward+ and Deferred rendering paths?', options: ['In the Universal Renderer asset', 'In each material', 'In the Camera\'s Projection', 'In Project Settings > Physics'], answer: 0, explain: 'The rendering path belongs to the renderer that a URP Asset lists.' },
      { type: 'tf', q: 'Each quality level in Project Settings > Quality can use a different URP Asset.', answer: true, explain: 'That is how one project ships different settings for phones and desktops.' },
      { type: 'mcq', q: 'Why are transparent objects drawn after opaque ones, and back to front?', options: ['They blend with what is already drawn behind them', 'They are cheaper to draw', 'They cannot cast shadows', 'They need post-processing first'], answer: 0, explain: 'Blending needs the colours behind a transparent surface to be there already.' },
      { type: 'match', q: 'Match each setting to what it trades.', pairs: [['Render Scale', 'Sharpness for fewer pixels to shade'], ['Shadow Max Distance', 'Shadow reach for shadow detail'], ['MSAA', 'Smoother edges for extra memory and work'], ['HDR', 'Bright, bloom-ready colours for a larger colour buffer']], explain: 'Each quality setting buys image quality with time or memory.' }
    ],
    problems: [
      {
        id: 'render-scale-budget',
        title: 'Fit the Frame Budget',
        difficulty: 'medium',
        prompt: `Part of a frame costs the same at any resolution, such as the game logic and the shadow maps, and part grows with the number of pixels. Write \`largest_scale(fixed_ms, pixel_ms, budget_ms)\` that returns the largest Render Scale that fits the frame into the budget.

- At a render scale s, the frame takes \`fixed_ms + pixel_ms * s * s\` milliseconds, because the pixel count falls with the square of the scale.
- Only the scales 0.5, 0.55, 0.6, and so on up to 1.0 are allowed, in steps of 0.05.
- Return the largest allowed scale whose frame time is at most \`budget_ms\`, rounded to two decimals, or \`None\` when even 0.5 does not fit.

Example: \`largest_scale(6, 16, 16.67)\` returns 0.8: 6 + 16 × 0.64 = 16.24 ms fits, while 0.85 would take 17.56 ms.`,
        starter: `def largest_scale(fixed_ms, pixel_ms, budget_ms):
    return round(min(1.0, (budget_ms - fixed_ms) / pixel_ms), 2)   # as if the cost grew with the scale, not its square`,
        solution: `def largest_scale(fixed_ms, pixel_ms, budget_ms):
    for i in range(10, -1, -1):
        scale = round(0.5 + 0.05 * i, 2)
        if fixed_ms + pixel_ms * scale * scale <= budget_ms + 1e-9:
            return scale
    return None`,
        hints: ['Try the scales from 1.0 downwards, and return the first that fits.', 'Build each scale from a whole number, such as round(0.5 + 0.05 * i, 2), so that rounding errors do not pile up.'],
        explain: `Dynamic resolution in many games works this way: measure the frame, and lower the render scale when the pixel work does not fit. Because cost falls with the square of the scale, a small step down buys a lot: from 1.0 to 0.8 removes 36% of the pixel work. When fixed_ms alone exceeds the budget, no render scale can help, and the time must come from the CPU side instead.`,
        tests: [
          { call: 'largest_scale(4, 12, 16.67)', expect: '1.0' },
          { call: 'largest_scale(6, 16, 16.67)', expect: '0.8' },
          { call: 'largest_scale(8, 20, 16.67)', expect: '0.65' },
          { name: 'nothing fits', call: 'largest_scale(14, 16, 16.67)', expect: 'None', hidden: true },
          { name: 'only the lowest scale fits', call: 'largest_scale(2, 10, 4.5)', expect: '0.5', hidden: true },
          { name: 'exactly on the budget', call: 'largest_scale(3, 8, 8.12)', expect: '0.8', hidden: true }
        ]
      }
    ],
    refs: [
      { title: 'Introduction to render pipelines (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/render-pipelines-overview.html' },
      { title: 'Introduction to the Universal Render Pipeline (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/urp/urp-introduction.html' },
      { title: 'Universal Render Pipeline asset reference (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/urp/universalrp-asset.html' },
      { title: 'Universal Renderer asset reference (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/urp/urp-universal-renderer.html' },
      { title: 'Choose a rendering path in URP (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/urp/rendering-paths-comparison.html' },
      { title: 'Scriptable Render Pipeline Batcher in URP (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/SRPBatcher.html' }
    ]
  },
  // =====================================================================================
  {
    id: 'materials-shaders',
    branch: 'gfx',
    title: 'Materials and Shaders',
    short: 'Materials',
    level: 2,
    minutes: 40,
    prereqs: ['urp-basics'],
    tags: ['material', 'shader', 'texture', 'URP Lit', 'Base Map', 'Metallic', 'Smoothness', 'Normal Map', 'Emission', 'diffuse', 'Lambert', 'specular', 'Blinn-Phong', 'Shader Graph', 'MaterialPropertyBlock', 'SRP Batcher', 'Renderer.material'],
    summary: 'Make surfaces look like metal, wood, cloth or glowing lava, and change their look from a script. You will set up materials, see how light shades a surface, and build a first effect of your own in Shader Graph.',
    why: `Most of how a scene looks comes from its materials. The same mesh can be rusty iron, polished gold or soft cloth, depending on a few inputs.

Knowing what those inputs do, and the simple maths of diffuse and specular light behind them, makes materials quick to set up and easy to fix. It is also the first step towards effects of your own, such as a hit flash, a dissolve or a force field.`,
    objectives: [
      'Set up a URP Lit material with a base map, metallic, smoothness, a normal map and emission',
      'Compute diffuse and specular lighting, and explain how smoothness changes the highlight',
      'Change a material from a script without surprises, and build a first Shader Graph'
    ],
    sections: [
      { type: 'text', title: 'Materials, shaders and textures', md: `- A **shader** is a program that runs on the graphics card for every vertex (corner point) and every pixel of a mesh, and returns its position and colour.
- A **material** is an asset that chooses a shader and sets its inputs: colours, numbers and **textures**, images that the shader reads at each point of the surface.
- A Renderer's **Materials** list says which materials draw the mesh, one per submesh.

Every object that uses a material asset shares it, so changing the asset changes all of them. In a script:

- \`renderer.sharedMaterial\` is that shared asset;
- \`renderer.material\` makes a copy for this renderer the first time it is used, so that changes stay on this object.` },
      { type: 'text', title: 'The Lit shader', md: `URP's **Lit** shader describes a surface with physically based inputs: they say what the surface is made of, so that it looks right under any light.

| Input | What it describes |
| --- | --- |
| Base Map | the surface colour, a texture tinted by a colour |
| Metallic | 0 for non-metals such as plastic, wood and skin, 1 for bare metal, which reflects its surroundings |
| Smoothness | how sharp the reflections and highlights are: low is rough, high is polished |
| Normal Map | small bumps and grooves that catch the light, without extra geometry |
| Occlusion Map | darkening in creases that ambient light reaches less |
| Emission | light that the surface gives off itself, such as a screen or lava |

**Surface Type** chooses Opaque or Transparent, and **Workflow Mode** Metallic or Specular. One RGBA texture, with its four channels of red, green, blue and alpha, can hold the metallic, smoothness and occlusion values together, which saves memory.` },
      { type: 'image', title: 'A brass material', src: 'assets/images/unity/materials-shaders-lit.png', alt: "The Inspector of a material called Brass that uses the Universal Render Pipeline/Lit shader: Workflow Mode Metallic, Surface Type Opaque, a golden Base Map colour, Metallic 1, Smoothness 0.75, empty slots for the Normal, Height and Occlusion maps, Emission unticked, and a preview of a shiny golden sphere at the bottom.", after: `A material made with the Lit shader: a golden base colour, Metallic at 1 because brass is a metal, and Smoothness at 0.75 for a polished finish.

Every map slot is empty, so the inputs are plain values. Dragging a texture onto the small square beside Base Map would paint the surface with it. The preview sphere shows the result under a default light.` },
      { type: 'text', title: 'Light on a surface', md: `Two parts make most of a surface's shading:

- the **diffuse** part depends only on the angle between the surface and the light, as Lambert described;
- the **specular** part is the highlight, strongest where the surface reflects the light towards the viewer.

$$ diffuse = max(0, N · L)    specular = max(0, N · H)^p $$
:::where
N — the surface normal, the direction the surface faces, of length 1
L — the direction from the surface towards the light, of length 1
H — the half vector, halfway between L and the direction to the viewer
p — the shininess: higher for smoother surfaces
:::

A surface facing the light gets full diffuse light; one at 60 degrees gets half; one edge-on gets none. A high shininess makes a small, sharp highlight, and a low one a broad, soft glow.

URP's Lit shader uses a more careful, physically based formula, but it behaves the same way: Smoothness plays the part of the shininess.` },
      { type: 'code', title: 'Diffuse and specular in numbers', md: `Diffuse light at five angles to the light, and the highlight for three shininess values when the half vector is 0, 5, 10 and 20 degrees from the normal.`, code: `import math

for angle in [0, 30, 60, 80, 90]:
    print(f"light {angle:2} degrees from the normal: diffuse {max(0.0, math.cos(math.radians(angle))):.3f}")
for shininess in [8, 32, 128]:
    spots = [math.cos(math.radians(a)) ** shininess for a in [0, 5, 10, 20]]
    print(f"shininess {shininess:3}: highlight at 0, 5, 10, 20 degrees: " + ", ".join(f"{s:.3f}" for s in spots))`, after: `Diffuse light falls slowly at first and quickly near the edge: 87% at 30 degrees, 50% at 60, 17% at 80. The highlight's width depends on the shininess: at 10 degrees off, a shininess of 8 still gives 89%, while 128 gives 14%. That is the difference between a rubber ball and a polished one.`, predict: { type: 'mcq', q: 'A matte surface faces 60 degrees away from the light. What fraction of full diffuse light does it get?', options: ['0.5', '0.87', '0.25', '0.0'], answer: 0, explain: 'cos(60°) = 0.5.', expect: ['light 60 degrees from the normal: diffuse 0.500'] } },
      { type: 'demo', title: 'Light a sphere', md: `Move the light and change the shininess, and watch the diffuse shading and the highlight.`, demo: 'shading' },
      { type: 'text', title: 'Shader Graph', md: `**Shader Graph** builds shaders from nodes, boxes wired together, instead of code. In the Project window, **Create > Shader Graph > URP > Lit Shader Graph** makes a graph. Double-clicking it opens the Shader Graph window:

- nodes such as Color, Texture, Lerp and Time connect into the **Master Stack**;
- the Master Stack's **Vertex** block shapes the mesh;
- its **Fragment** block takes the Base Color, Normal, Metallic, Smoothness, Emission and Alpha.

Properties added on the **Blackboard** appear on every material made from the graph, so a designer can tune them. A hit flash, for instance, is a Lerp from the base colour to white, driven by a Flash property between 0 and 1.` },
      { type: 'image', title: 'A hit flash in Shader Graph', src: 'assets/images/unity/materials-shaders-graph.png', alt: "The Shader Graph window for a Lit graph called HitFlash: a Blackboard with two properties, Base Color, a Color, and Flash, a Float; Base Color wired into input A of a Lerp node and Flash into input T, while B keeps its default of 1, 1, 1, 1; the Lerp output wired into Base Color in the Fragment block of the Master Stack; and the Graph Inspector showing Flash with Mode Slider, Default Value 0, Min 0 and Max 1.", after: `The hit flash from the text, built in Unity 6.4. Lerp returns A when T is 0 and B when T is 1. So with B left at white, raising Flash from 0 to 1 fades the surface from its base colour to white. The orange preview under the Lerp node shows Flash at 0.

Base Color and Flash are both Blackboard properties, so every material made from the graph gets a Base Color picker and a Flash slider. A script can set the slider with \`material.SetFloat("_Flash", value)\`, using the Reference name in the Graph Inspector.` },
      { type: 'code', title: 'A hit flash from a script', lang: 'csharp', run: false, md: `HitFlash fades an enemy's colour from white back to normal after a hit. It works on this renderer's own copy of the material, so other enemies do not flash, and destroys the copy when it is done with it. It reads no input; call Flash from the code that deals damage.`, code: `using System.Collections;
using UnityEngine;

public class HitFlash : MonoBehaviour
{
    static readonly int BaseColor = Shader.PropertyToID("_BaseColor");   // the URP Lit shader's colour input
    [SerializeField] Renderer target;
    [SerializeField] float duration = 0.12f;
    Material material;
    Color original;

    void Awake()
    {
        material = target.material;                 // this renderer's own copy of the material
        original = material.GetColor(BaseColor);
    }

    void OnDestroy() => Destroy(material);          // copies made by Renderer.material are not destroyed on their own

    public void Flash()
    {
        StopAllCoroutines();
        StartCoroutine(FlashRoutine());
    }

    IEnumerator FlashRoutine()
    {
        for (float t = 0f; t < duration; t += Time.deltaTime)
        {
            material.SetColor(BaseColor, Color.Lerp(Color.white, original, t / duration));
            yield return null;
        }
        material.SetColor(BaseColor, original);
    }
}` },
      { type: 'text', title: 'Changing materials from code', md: `Three ways to change how one object looks, with different costs:

- \`renderer.material\` gives that renderer its own copy. Simple, and each copy is a separate material, so many copies mean more memory; destroy them when you are done.
- \`renderer.sharedMaterial\` changes the shared asset, so every object that uses it changes, and in the Editor the change is saved to the asset.
- A **MaterialPropertyBlock** overrides properties per renderer without copying the material. But in URP, a renderer that uses one is no longer compatible with the SRP Batcher, which speeds up drawing many objects.

Look properties up once with \`Shader.PropertyToID\`, and find their names in the shader: URP's Lit shader calls its colour \`_BaseColor\` and its texture \`_BaseMap\`.` },
      { type: 'check', question: { type: 'mcq', q: 'One enemy should flash white when hit, while the others keep their colour. All share one material asset. Which change does that?', options: ['Change renderer.material on the enemy that was hit', 'Change renderer.sharedMaterial on the enemy that was hit', 'Change the material asset in the Project window', 'Change the shader of every enemy'], answer: 0, explain: 'renderer.material gives that enemy its own copy; sharedMaterial and the asset are shared by every enemy.' } }
    ],
    when: `- Use the Lit shader for most surfaces, Unlit for things that ignore lighting, such as UI in the world or glowing signs, and Shader Graph for effects of your own.
- Share materials wherever objects look the same, and copy them only for objects that must change on their own.
- Pack metallic, smoothness and occlusion into one texture to save memory.`,
    pitfalls: `- Calling renderer.material every frame and never destroying the copies, which piles up materials.
- Changing sharedMaterial in Play mode and finding the asset changed afterwards.
- Using MaterialPropertyBlocks in URP without knowing that those renderers lose the SRP Batcher.
- Setting a property by a name the shader does not have, such as _Color on URP Lit, which silently does nothing.
- Emission that does not glow, because the material's Emission is not ticked or the colour is black.`,
    takeaways: [
      'A shader computes each pixel\'s colour; a material chooses a shader and sets its inputs.',
      'Diffuse light is max(0, N · L); the specular highlight is max(0, N · H) to the power of the shininess.',
      'Smoother surfaces have smaller, sharper highlights; metals reflect their surroundings.',
      'renderer.material copies the material for one renderer; sharedMaterial changes every user of the asset.'
    ],
    quiz: [
      { type: 'fill', q: 'Light arrives 60 degrees from a surface\'s normal. What is the Lambert diffuse factor?', answer: ['0.5', '.5'], explain: 'cos(60°) = 0.5.' },
      { type: 'mcq', q: 'Which Lit input makes highlights small and sharp?', options: ['High Smoothness', 'High Metallic', 'A dark Base Map', 'Emission'], answer: 0, explain: 'Smoothness sets how sharp reflections and highlights are.' },
      { type: 'tf', q: 'Changing a material asset changes every object that uses it.', answer: true, explain: 'Objects share the asset; use renderer.material for changes to one object only.' },
      { type: 'mcq', q: 'In URP, what does a renderer lose when it uses a MaterialPropertyBlock?', options: ['Compatibility with the SRP Batcher', 'Its shadows', 'Its textures', 'Its collider'], answer: 0, explain: 'The URP manual lists not using MaterialPropertyBlocks as a requirement for the SRP Batcher.' },
      { type: 'order', q: 'Put the steps of making a material from a Shader Graph in order.', items: ['Create > Shader Graph > URP > Lit Shader Graph in the Project window', 'Connect nodes to the Fragment block of the Master Stack', 'Save the graph', 'Right-click the graph and create a material from it'], explain: 'Make the graph, wire it, save it, then create materials that use it.' },
      { type: 'match', q: 'Match each Lit input to the surface it suits.', pairs: [['Metallic 1, Smoothness high', 'Polished steel'], ['Metallic 0, Smoothness low', 'Rough stone'], ['Emission', 'A glowing screen'], ['Normal Map', 'A brick wall\'s grooves']], explain: 'Metallic and Smoothness describe the material; Emission and the Normal Map add light and detail.' }
    ],
    problems: [
      {
        id: 'blinn-phong',
        title: 'Shade a Point',
        difficulty: 'medium',
        prompt: `Write \`shade(normal, to_light, to_viewer, shininess, ambient)\` that returns the brightness of a point lit by one white light. The three vectors are tuples \`(x, y, z)\` and need not have length 1.

1. Normalise the three vectors: divide each by its length.
2. The diffuse part is max(0, N · L).
3. The half vector H is L + V, normalised. The specular part is max(0, N · H) to the power \`shininess\`, but only when the diffuse part is above 0: a surface facing away from the light has no highlight.
4. Return \`ambient + diffuse + specular\`.

Example: \`shade((0, 0, 1), (0, 0, 1), (0, 0, 1), 16, 0.1)\` returns 2.1: the light and the viewer are straight in front, so the diffuse and the specular parts are both 1.`,
        starter: `def shade(normal, to_light, to_viewer, shininess, ambient):
    return ambient + sum(a * b for a, b in zip(normal, to_light))     # no normalising, no clamp, no highlight`,
        solution: `import math

def shade(normal, to_light, to_viewer, shininess, ambient):
    def unit(v):
        n = math.sqrt(sum(x * x for x in v))
        return tuple(x / n for x in v)
    def dot(a, b):
        return sum(x * y for x, y in zip(a, b))
    n, l, v = unit(normal), unit(to_light), unit(to_viewer)
    diffuse = max(0.0, dot(n, l))
    specular = 0.0
    if diffuse > 0:
        h = unit(tuple(a + b for a, b in zip(l, v)))
        specular = max(0.0, dot(n, h)) ** shininess
    return ambient + diffuse + specular`,
        hints: ['Write two small helpers, one that normalises a vector and one that takes a dot product.', 'For the half vector, add the two normalised vectors L and V, then normalise the sum.'],
        explain: `This is the Blinn-Phong model that real-time graphics used for decades, and that the demo above draws. The checks matter: without the clamp, surfaces facing away from the light would get negative light, and without the diffuse test a highlight could appear on the dark side. Physically based shaders such as URP Lit add energy conservation and Fresnel reflections, but keep the same ingredients.`,
        tests: [
          { call: 'shade((0, 0, 1), (0, 0, 1), (0, 0, 1), 16, 0.1)', expect: '2.1' },
          { call: 'shade((0, 0, 1), (0, 3, 4), (0, -3, 4), 64, 0)', expect: '1.8' },
          { call: 'shade((0, 0, 2), (0, 0, -3), (0, 0, 1), 8, 0.2)', expect: '0.2' },
          { name: 'a light at 45 degrees', call: 'shade((0, 0, 1), (0, 1, 1), (0, 0, 1), 1, 0)', expect: '2 ** -0.5 + math.cos(math.pi / 8)', hidden: true },
          { name: 'a light along the surface', call: 'shade((0, 1, 0), (1, 0, 0), (0, 1, 0), 32, 0.05)', expect: '0.05', hidden: true }
        ]
      }
    ],
    refs: [
      { title: 'Material Inspector window reference (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/class-Material.html' },
      { title: 'Lit shader material Inspector window reference for URP (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/urp/lit-shader.html' },
      { title: 'Create a shader graph and use it with a material (Shader Graph manual)', url: 'https://docs.unity3d.com/Packages/com.unity.shadergraph@17.4/manual/First-Shader-Graph.html' },
      { title: 'Renderer.material (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/Renderer-material.html' },
      { title: 'MaterialPropertyBlock (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/MaterialPropertyBlock.html' },
      { title: 'Check whether a GameObject is compatible with the SRP Batcher in URP (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/SRPBatcher-Materials.html' }
    ]
  },
  // =====================================================================================
  {
    id: 'lights-shadows',
    branch: 'gfx',
    title: 'Lights and Shadows',
    short: 'Lights',
    level: 2,
    minutes: 40,
    prereqs: ['materials-shaders'],
    tags: ['light', 'Directional Light', 'Point Light', 'Spot Light', 'Area Light', 'main light', 'additional lights', 'Range', 'Intensity', 'inverse-square law', 'attenuation', 'shadow map', 'shadow atlas', 'shadow cascades', 'Max Distance', 'Depth Bias', 'Normal Bias', 'shadow acne', 'soft shadows', 'Light.shadows'],
    summary: "Light a scene with Unity's four kinds of light, and give it shadows that look right without slowing the game down. You will set how far each light reaches, and work out what each shadow costs.",
    why: `Light sets the mood of a scene and tells the player where to look and where to go. Shadows ground objects, so that they do not seem to float.

Lights are also among the most expensive things in a scene: one careless point light with shadows draws the scene six more times every frame. Knowing how each light fades and what each shadow setting costs lets you light a level well and keep it fast.`,
    objectives: [
      'Choose a light type and set its colour, intensity and range',
      'Work out how a point or spot light fades with distance in URP',
      'Explain shadow maps, cascades and bias, and count what each shadow-casting light costs'
    ],
    sections: [
      { type: 'text', title: 'Four kinds of light', md: `Add lights with **GameObject > Light**:

| Type | Shines | Typical use |
| --- | --- | --- |
| Directional | in parallel rays from infinitely far away; only its rotation matters | the sun or the moon |
| Point | in every direction from a point, up to its **Range** | a lamp, a torch, an explosion |
| Spot | in a cone set by its **Inner** and **Outer Spot Angle**, up to its Range | a flashlight, a stage light |
| Area | from a rectangle or a disc | a window, a ceiling panel; baked only in URP |

In URP the **main light** is a directional light: the one set as the Sun Source in the Lighting window, or else the brightest. The Universal 3D template's Directional Light is the main light. Point and spot lights are **additional lights**.

The Light component sets:

- the **Color**, or a **Temperature** in kelvin with a filter colour;
- the **Intensity**;
- the **Mode**: Realtime, Mixed or Baked, the subject of [the next lesson](#/concept/global-illumination);
- a **Culling Mask** of the layers it lights;
- the **Shadow Type**: No Shadows, Hard Shadows or Soft Shadows.` },
      { type: 'image', title: 'A point light in the Inspector', src: 'assets/images/unity/lights-shadows-light.png', alt: "The Inspector of a GameObject called Torch with a Light component: Type Point, Mode Realtime, an orange Color, Intensity 2, Indirect Multiplier 1, Range 6, Shadow Type Soft Shadows with Resolution High, 1024, a note that Unity might reduce the shadow resolution to fit the shadow atlas, and below it the Torch Light script with Base Intensity 2, Flicker 0.4, Flicker Speed 3 and Shadow Distance 15.", after: `The torch from the script at the end of this lesson, with the General, Emission and Shadows sections of URP's Light Inspector open. Resolution High asks for 1024-pixel shadow tiles, and the note under it warns that URP may lower that to fit the shadow atlas, explained below.

It did: with only this light in the scene, the status bar reported that URP had halved the resolution to fit 6 shadow maps into the 2048 × 2048 atlas.` },
      { type: 'text', title: 'Range and falloff', md: `Light from a point spreads over the surface of a growing sphere. So its brightness falls with the square of the distance: twice as far gets a quarter of the light. That is the **inverse-square law**.

A light that followed it exactly would never reach zero, and would touch every object in the level. So URP multiplies it by a smoothing factor that reaches zero at the light's Range:

$$ attenuation = (1 / d²) × max(0, 1 − (d² / r²)²)² $$
:::where
d — the distance from the light to the surface, in metres
r — the light's Range
:::

The smoothing factor shapes the light in three zones:

- near the light it is almost 1, and the light follows the inverse-square law;
- towards the Range it makes the light fade faster;
- from the Range on it is exactly zero, which lets URP skip the light for every object outside it.

A spot light also fades from full brightness at its inner angle to zero at its outer angle. Intensity multiplies the whole curve.` },
      { type: 'image', title: 'A point light and its Range', src: 'assets/images/unity/lights-shadows-torch.png', alt: "The Scene view of a small yard at dusk: two pillars, a crate and a back wall on a floor, with a point light between the pillars, a warm glow on the ground around it, and two orange circles drawn around the light that mark the sphere its Range reaches.", after: `A point light with a Range of 6 m, selected, so that the Scene view draws its range as a sphere. Only objects inside that sphere are lit by it. The back wall, 3.6 m away, catches some of its light, and the corners of the floor are beyond it.` },
      { type: 'code', title: 'Brightness with distance', md: `URP's falloff for a point light with a Range of 10 m, beside the plain inverse-square law, at nine distances.`, code: `def urp_falloff(d, light_range):
    smooth = max(0.0, 1 - (d * d / (light_range * light_range)) ** 2) ** 2   # 1 near the light, 0 at the Range
    return smooth / (d * d)

for d in [1, 2, 4, 5, 6, 8, 9, 10, 12]:
    inverse_square = 1 / (d * d)
    urp = urp_falloff(d, 10)
    print(f"{d:2} m: inverse square {inverse_square:.4f}, URP with Range 10 {urp:.4f}  ({urp / inverse_square:.0%})")`, after: `Up to 4 m, the two agree within 5%. Beyond that, URP's light fades faster: 88% of the inverse-square value at 5 m, 35% at 8 m, and nothing at all from 10 m.

So the Range is not where the light becomes too dim to notice; it is where URP cuts it off. Set it a little beyond the area the light should reach.`, predict: { type: 'mcq', q: 'A point light has a Range of 10 m. At 5 m, how much of the plain inverse-square brightness does URP keep?', options: ['About 88%', 'About 50%', 'All of it', 'None of it'], answer: 0, explain: '(1 − (25 / 100)²)² = (1 − 0.0625)² ≈ 0.88.', expect: ['5 m: inverse square 0.0400, URP with Range 10 0.0352  (88%)'] } },
      { type: 'chart', title: 'What the Range keeps', md: `The share of the inverse-square light that URP keeps, from 0 to 12 m, for lights with a Range of 3, 6 and 10 m.`, chart: { kind: 'line', x: [0.0, 0.5, 1.0, 1.5, 2.0, 2.5, 3.0, 3.5, 4.0, 4.5, 5.0, 5.5, 6.0, 6.5, 7.0, 7.5, 8.0, 8.5, 9.0, 9.5, 10.0, 10.5, 11.0, 11.5, 12.0], series: [
        { name: 'Range 3 m', y: [1.0, 0.998, 0.975, 0.879, 0.644, 0.268, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0] },
        { name: 'Range 6 m', y: [1.0, 1.0, 0.998, 0.992, 0.975, 0.941, 0.879, 0.782, 0.644, 0.467, 0.268, 0.086, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0] },
        { name: 'Range 10 m', y: [1.0, 1.0, 1.0, 0.999, 0.997, 0.992, 0.984, 0.97, 0.949, 0.92, 0.879, 0.825, 0.758, 0.675, 0.577, 0.467, 0.349, 0.228, 0.118, 0.034, 0.0, 0.0, 0.0, 0.0, 0.0] }
      ], xLabel: 'Distance from the light (m)', yLabel: 'Share of the inverse-square light' }, after: `The three curves have the same shape, stretched to their Range. Each keeps 88% at half its Range, 35% at four fifths of it, and none at the Range itself.

A longer Range does not make a light brighter near its centre. It only lets the light reach further, and touch more objects that must then be lit. Numbers from tools/charts/light_falloff.py.` },
      { type: 'check', question: { type: 'mcq', q: 'A point light with a Range of 6 m hangs 7 m from a wall. How much does it light the wall?', options: ['Not at all', 'A little, following the inverse-square law', 'Half as much as at 3.5 m', 'As much as the Intensity says'], answer: 0, explain: 'In URP a point or spot light gives exactly zero light at its Range and beyond.' } },
      { type: 'text', title: 'Shadow maps', md: `A real-time shadow starts as a **shadow map**. Before the frame is drawn, each shadow-casting light renders the depth of the scene from its own point of view: a picture whose pixels hold how far the nearest surface is from the light.

When URP then shades a pixel, it looks up the pixel's position in that map. If something nearer the light is recorded there, the pixel is in shadow.

That extra rendering is what shadows cost, and it depends on the type of light:

| Light | Shadow maps each frame |
| --- | --- |
| Directional | one per cascade, up to 4 |
| Spot | 1 |
| Point | 6, one for each face of a cube around it |

So a point light's shadows cost about as much as six spot lights'.

URP draws the shadow maps of all additional lights into one **shadow atlas**: a single large texture, whose size the URP Asset sets. Each light gets square tiles of it, and the main light has an atlas of its own. **Soft Shadows** blur the edges by reading the map several times, which costs more, especially on phones.` },
      { type: 'text', title: 'Cascades and bias', md: `A directional light's shadow map covers everything from the camera out to the shadow **Max Distance** in the URP Asset. Spread over 50 m, one 2048-pixel map leaves few pixels for the shadows right in front of the camera, and they look blocky.

**Cascades** split the distance into up to four ranges, each with its own part of the map. The ranges are short near the camera and long far away, so the nearest shadows get the most detail. Each cascade is one more shadow map to draw.

Comparing depths has a catch: the map stores depth in steps, so a surface can end up shadowing itself in a pattern of stripes called **shadow acne**. Two settings push the comparison apart:

- **Depth Bias** moves the shadow a little away from the light.
- **Normal Bias** shrinks the shadow casters slightly along their surface normals (the directions that point straight out of each surface).

Too little bias leaves acne; too much detaches shadows from the objects that cast them, so that objects seem to float. Each light uses the URP Asset's values unless its Bias is set to Custom.` },
      { type: 'image', title: 'Shadow settings in the URP Asset', src: 'assets/images/unity/lights-shadows-cascades.png', alt: "The Shadows section of a URP Asset in the Inspector: Max Distance 50, Working Unit Metric, Cascade Count 4 with splits at 6.15, 14.63 and 26.8 and a Last Border of 2.5, a coloured bar of four cascades 6.2, 8.5, 12.2 and 20.7 m long, Depth Bias 0.1, Normal Bias 0.5, Soft Shadows ticked and Quality High.", after: `The Universal 3D template's PC_RPAsset: shadows reach 50 m with four cascades. The coloured bar shows them, from 6.2 m near the camera to 20.7 m at the far end. So the first cascade spends its part of the map on a stretch less than a third as long as the last one's.

The template's Mobile_RPAsset uses a single cascade, a 1024-pixel main shadow map and no soft shadows.` },
      { type: 'code', title: 'A torch that saves its shadows', lang: 'csharp', run: false, md: `TorchLight makes a point light flicker with smooth Perlin noise (random values that change gently over time), each torch out of step with the others. It also switches its shadows off when the camera is far away. There they would be too small to notice, but would still cost six shadow maps a frame. It reads no input.`, code: `using UnityEngine;

[RequireComponent(typeof(Light))]
public class TorchLight : MonoBehaviour
{
    [SerializeField] float baseIntensity = 2f;
    [SerializeField] float flicker = 0.4f;          // how far the intensity wanders either way
    [SerializeField] float flickerSpeed = 3f;
    [SerializeField] float shadowDistance = 15f;    // further from the camera than this, no shadows
    Light torch;
    float seed;

    void Awake()
    {
        torch = GetComponent<Light>();
        seed = Random.value * 100f;                 // so that torches do not flicker in step
    }

    void Update()
    {
        float noise = Mathf.PerlinNoise(seed, Time.time * flickerSpeed);   // smooth noise, roughly 0 to 1
        torch.intensity = baseIntensity + (noise - 0.5f) * 2f * flicker;

        Camera view = Camera.main;
        if (view == null) return;
        float distanceSqr = (transform.position - view.transform.position).sqrMagnitude;
        torch.shadows = distanceSqr < shadowDistance * shadowDistance ? LightShadows.Soft : LightShadows.None;
    }
}` },
      { type: 'text', title: 'Unrealistic on purpose', md: `Lighting in games guides the eye first and copies the world second:

- **A shadow straight down**: 3D platformers often draw a dark circle directly under the character, whatever the angle of the sun, so that the player can see where a jump will land. A raycast down finds the ground for a small dark quad, or a URP Decal Projector, with the Decal renderer feature, projects the circle.
- **Lights that lead**: a lit doorway, a warm lamp at the exit, a colour that marks what can be climbed; players walk towards light.
- **Rim and fill lights**: extra lights that exist only to pick the hero out from the background or to lift dark corners, often with no shadows.
- **Lights without shadows**: most small lights cast none, like the torch above, because their shadows cost more than they add.` },
      { type: 'check', question: { type: 'mcq', q: 'Which of these lights costs the most shadow rendering each frame?', options: ['A point light with soft shadows', 'A spot light with soft shadows', 'A directional light with one cascade', 'A point light with No Shadows'], answer: 0, explain: 'A shadow-casting point light renders six shadow maps; a spot light renders one, and a directional light one per cascade.' } }
    ],
    when: `- Directional lights for the sun and the moon, point lights for lamps and torches, spot lights for beams and stage lights, and baked area lights for windows and ceiling panels.
- Real-time shadows only from the lights that need them: the main light, and the one or two lights nearest the action.
- Fewer cascades, a shorter Max Distance and smaller shadow tiles for weaker hardware, through a URP Asset per quality level.`,
    pitfalls: `- A Range far larger than the area a light should reach, which makes URP light many more objects for no visible gain.
- Shadow-casting point lights everywhere, each one rendering six shadow maps a frame.
- A shadow Max Distance far beyond what the camera shows, which leaves nearby shadows blocky.
- Raising the bias to hide acne until shadows float away from their objects.
- Expecting an Area light to light a moving character in real time: in URP, area lights are baked only.`,
    takeaways: [
      'Directional, point, spot and area lights; in URP the main light is a directional light and the rest are additional lights.',
      'URP falloff is 1 / d² times a smoothing factor that reaches zero at the Range.',
      'A shadow map is depth rendered from a light: a point light needs six, a spot light one, a directional light one per cascade.',
      'Cascades put shadow detail near the camera; Depth and Normal Bias trade acne against floating shadows.'
    ],
    quiz: [
      { type: 'mcq', q: 'Which light type ignores its position and uses only its rotation?', options: ['Directional', 'Point', 'Spot', 'Area'], answer: 0, explain: 'A directional light is infinitely far away, so its rays are parallel everywhere and only their direction matters.' },
      { type: 'fill', q: 'A light follows the inverse-square law. How many times dimmer is a surface 3 m away than one 1 m away?', answer: ['9', 'nine'], explain: '3² = 9: three times the distance gets a ninth of the light.' },
      { type: 'mcq', q: 'In URP, how much light does a point light with a Range of 8 m give a surface 9 m away?', options: ['None', 'A ninth of what it gives at 3 m', 'A little less than at 8 m', 'As much as at 1 m'], answer: 0, explain: 'The smoothing factor reaches zero at the Range, and URP skips the light beyond it.' },
      { type: 'tf', q: 'In URP, the shadow maps of spot and point lights share one shadow atlas.', answer: true, explain: 'Additional lights share one atlas; the main light has its own.' },
      { type: 'mcq', q: 'Thin stripes of shadow cover a lit wall that nothing stands in front of. Which change helps?', options: ['Raise the Depth Bias or Normal Bias a little', 'Raise the shadow Max Distance', 'Turn on HDR', 'Lower the light\'s Range'], answer: 0, explain: 'The stripes are shadow acne, the surface shadowing itself; a little bias pushes the depth comparison apart.' },
      { type: 'match', q: 'Match each shadow setting to what it changes.', pairs: [['Cascade Count', 'How the shadow distance is split up for detail near the camera'], ['Max Distance', 'How far from the camera shadows are drawn'], ['Normal Bias', 'How far shadow casters shrink along their normals'], ['Shadow Type', 'Whether a light casts no, hard or soft shadows']], explain: 'The first three live in the URP Asset; Shadow Type is on each Light.' }
    ],
    problems: [
      {
        id: 'shadow-atlas',
        title: 'Size the Shadow Atlas',
        difficulty: 'easy',
        prompt: `URP draws the shadow maps of every shadow-casting spot and point light into one square **shadow atlas**. A spot light needs one shadow map and a point light six, one for each face of a cube, and every map is a square tile \`tile\` pixels wide. An atlas \`size\` pixels wide holds \`(size // tile) ** 2\` tiles.

Write \`atlas_size(spots, points, tile)\` that returns the smallest atlas size among 256, 512, 1024, 2048, 4096 and 8192 that holds every map, or \`None\` when even 8192 is too small.

Example from the URP manual: four spot lights and one point light with 256-pixel tiles need 10 maps. A 512 atlas holds only 4 tiles and a 1024 atlas holds 16, so \`atlas_size(4, 1, 256)\` returns 1024.`,
        starter: `def atlas_size(spots, points, tile):
    maps = spots + points                       # forgets that a point light needs six maps
    size = 256
    while (size // tile) ** 2 < maps:
        size *= 2
    return size`,
        solution: `def atlas_size(spots, points, tile):
    maps = spots + 6 * points
    size = 256
    while size <= 8192:
        if (size // tile) ** 2 >= maps:
            return size
        size *= 2
    return None`,
        hints: ['Count the maps first: one per spot light and six per point light.', 'Try 256, then double: 512, 1024 and so on, and give up after 8192.'],
        explain: `Every shadow map is the scene drawn again from a light, and the atlas is the memory they share. When the tiles asked for do not fit, URP lowers their resolution, and shadows lose detail, which is why the manual suggests choosing the atlas from a count like this one. Counting also shows where the cost hides: three shadow-casting point lights need 18 maps, more than a whole 1024 atlas of 256-pixel tiles can hold.`,
        tests: [
          { call: 'atlas_size(4, 1, 256)', expect: '1024' },
          { call: 'atlas_size(3, 0, 256)', expect: '512' },
          { call: 'atlas_size(0, 2, 512)', expect: '2048' },
          { name: 'an exact fit', call: 'atlas_size(16, 0, 512)', expect: '2048', hidden: true },
          { name: 'one large tile', call: 'atlas_size(1, 0, 1024)', expect: '1024', hidden: true },
          { name: 'too many maps', call: 'atlas_size(10, 10, 1024)', expect: 'None', hidden: true },
          { name: 'point lights add up', call: 'atlas_size(2, 3, 1024)', expect: '8192', hidden: true }
        ]
      }
    ],
    refs: [
      { title: 'Light component Inspector window reference for URP (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/urp/light-component.html' },
      { title: 'Optimize shadow rendering in URP (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/shadows-optimization.html' },
      { title: 'Configure shadow resolution in the Universal Render Pipeline (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/urp/shadow-resolution-urp.html' },
      { title: 'Introduction to shadow cascades (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/shadow-cascades.html' },
      { title: 'Light.shadows (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/Light-shadows.html' }
    ]
  },
  // =====================================================================================
  {
    id: 'global-illumination',
    branch: 'gfx',
    title: 'Baked Lighting and Probes',
    short: 'Baked lighting',
    level: 3,
    minutes: 45,
    prereqs: ['lights-shadows'],
    tags: ['global illumination', 'GI', 'direct light', 'indirect light', 'bounce light', 'baking', 'lightmap', 'lightmap UVs', 'Progressive Lightmapper', 'Generate Lighting', 'Light Mode', 'Mixed', 'Baked', 'Lighting Mode', 'Baked Indirect', 'Shadowmask', 'Subtractive', 'Contribute Global Illumination', 'light probes', 'Adaptive Probe Volumes', 'APV', 'reflection probe', 'cubemap', 'trilinear interpolation'],
    summary: 'Make a level look naturally lit by working out, ahead of time, the light that bounces between its surfaces. You will choose which lights to bake, light moving characters with probes, and give shiny objects reflections of the room they are in.',
    why: `After this lesson you can light a room the way real rooms look: light reaches the corners, and surfaces pick up colour from the walls. It costs almost nothing while the game runs.

A level lit only by real-time direct light looks flat and harsh. Corners the light does not reach are black, and nothing picks up the colour of the walls around it. Bounce light is what makes a room feel lit, and tracing it every frame is far too slow, so games bake it: they compute it once, in the Editor, and store it.

What baking stores, and what can and cannot change afterwards, decides how a level is built, how it looks and how much it costs to run.`,
    objectives: [
      'Tell direct light from indirect light, and choose Realtime, Mixed or Baked for each light',
      'Bake lightmaps for static objects and light probes for moving ones',
      'Blend the light of the probes around a point, and place reflection probes where reflections change'
    ],
    sections: [
      { type: 'text', title: 'Direct and indirect light', md: `Light that travels straight from a light to a surface is **direct**. Light that reaches a surface after bouncing off others is **indirect**. Indirect light is why:

- the floor beside a red wall turns a little red;
- a room lit through one window is bright in corners the sun never touches.

Simulating both is called **global illumination**, GI for short.

URP's real-time lights give direct light only, plus ambient light: a soft light from all around, taken from the sky or a colour, and set under **Environment** in **Window > Rendering > Lighting**.

Tracing bounces every frame is too slow. So Unity works out indirect light ahead of time, in the Editor, and stores it. That is **baking**, and the stored light costs almost nothing while the game runs.` },
      { type: 'demo', title: 'What baking stores', md: `Where baked light comes from, the three forms it is stored in, and what uses each one.`, demo: 'dg-gi-bake' },
      { type: 'text', title: 'Realtime, Mixed and Baked', md: `Each light's **Mode** decides what is baked:

| Mode | Direct light | Indirect light | Use it for |
| --- | --- | --- | --- |
| Realtime | computed every frame | none | lights that move, flicker or can be destroyed |
| Mixed | computed every frame | baked | fixed lights, such as the sun, that must still light moving objects and give them shadows |
| Baked | baked | baked | fixed background and fill lights; no cost at runtime |

Baked lights cannot change while the game runs, and they give no specular highlights (the bright spots on shiny surfaces).

For Mixed lights, the **Lighting Mode** in the scene's Lighting Settings decides how shadows are handled:

- **Baked Indirect** keeps them all real-time;
- **Shadowmask** bakes the shadows of static objects into a texture;
- **Subtractive** bakes nearly everything into lightmaps: the cheapest and least accurate.` },
      { type: 'text', title: 'Lightmaps for static objects', md: `A **lightmap** is a texture that stores the light falling on each part of a static object's surface. To bake one:

1. Mark the objects that never move. In each Mesh Renderer's **Lighting** section, tick **Contribute Global Illumination**, or tick **Static** at the top of the Inspector, which includes it. Their **Receive Global Illumination** setting is **Lightmaps**.
2. Give their meshes lightmap UVs: a flat layout of the surface in which no two parts share a texel (one pixel of the lightmap). Tick **Generate Lightmap UVs** in each model's import settings; Unity's own shapes already have them.
3. Set the lights to Mixed or Baked.
4. Open **Window > Rendering > Lighting** and press **Generate Lighting**.

The **Progressive Lightmapper** traces paths of light from each texel, on the CPU (the computer's main processor) or the graphics card. It shows the result improving as it works. **Lightmap Resolution**, in texels per unit, trades detail for memory and baking time.` },
      { type: 'image', title: 'A baked room', src: 'assets/images/unity/global-illumination-baked-room.png', alt: "The Scene view of a baked room with a red wall on the left, a green wall on the right, a white back wall, floor and ceiling, a tall and a short white block, and a mirror-like ball on the short block reflecting the red and green walls; icons mark the ceiling lamp and a reflection probe.", after: `A small room lit only by a baked Area light on the ceiling, with every surface marked static. The white blocks pick up a little red and green from the walls beside them: light that exists only because the lightmapper followed it as it bounced.

The ball is chrome (Metallic 1, Smoothness 0.95), so it shows the room as the reflection probe captured it. The bake made one 512 × 512 lightmap of 0.7 MB in under a minute on the graphics card.` },
      { type: 'image', title: 'The Lighting window', src: 'assets/images/unity/global-illumination-lighting-window.png', alt: "The Scene tab of the Lighting window: a Lighting Settings Asset called Shots12Lighting, Baked Global Illumination ticked with Lighting Mode Shadowmask, and under Lightmapping Settings the Progressive GPU lightmapper, Direct Samples 32, Indirect Samples 256, Environment Samples 256, Max Bounces 2, Lightmap Resolution 20 texels per unit and Max Lightmap Size 1024.", after: `The settings of that bake in **Window > Rendering > Lighting**. They live in a Lighting Settings asset, so several scenes can share them.

Here the Lighting Mode for Mixed lights is Shadowmask, and light is followed for 2 bounces. Indirect Samples and Lightmap Resolution were lowered to 256 and 20 texels per unit, so that the small room bakes quickly. The Adaptive Probe Volumes tab at the top holds the probe settings.` },
      { type: 'code', title: 'Bounces add up', md: `An idealised closed room whose walls all reflect the same fraction of the light, the **albedo**. Each bounce sends that fraction of the last bounce's light around the room again.`, code: `for albedo in [0.2, 0.5, 0.8]:
    light, bounce, totals = 0.0, 1.0, []           # direct light counts as 1
    for bounces in range(6):
        light += bounce                            # add this generation of light
        bounce *= albedo                           # the next one is dimmer by the albedo
        totals.append(f"{light:.2f}")
    print(f"albedo {albedo}: after 0 to 5 bounces " + ", ".join(totals) + f"  (limit {1 / (1 - albedo):.2f})")`, after: `With dark walls, albedo 0.2, the bounces add only a quarter to the direct light. With white walls, 0.8, they add up to five times the direct light, and even five bounces fall well short of that.

This is why bright interiors need more bounces in a bake than dark ones. It is also why a room lit by direct light alone looks too dark and too contrasty. A real room loses light through windows and gaps, so the totals are lower, but the shape of the sum is the same.`, predict: { type: 'mcq', q: 'In an idealised closed room whose walls reflect 80% of the light, with every bounce counted, how many times the direct light does a surface get?', options: ['5', '1.8', '0.8', 'Infinitely many'], answer: 0, explain: '1 + 0.8 + 0.8² + … = 1 / (1 − 0.8) = 5.', expect: ['albedo 0.8: after 0 to 5 bounces 1.00, 1.80, 2.44, 2.95, 3.36, 3.69  (limit 5.00)'] } },
      { type: 'text', title: 'Light probes for moving objects', md: `A character walking through a baked level has no lightmap, so it would miss the bounce light around it. **Light probes** fix that. They are points in space that store the light arriving from every direction, baked together with the lightmaps.

A moving object blends the probes around it. So does a static object whose Receive Global Illumination is set to **Light Probes**, which suits small props.

URP offers two systems, chosen in the URP Asset under **Lighting > Light Probe System**:

- **Light Probe Groups**, the template's default: you place the probes by hand, and each object takes one blend of probes for its whole body.
- **Adaptive Probe Volumes** (APV): Unity places the probes itself, densest where there is most geometry. It fills the volume with bricks of 4 × 4 × 4 = 64 probes, spaced 1, 3, 9 or 27 m apart. Each pixel blends the eight probes around it, so a long object is lit correctly from one end to the other.

To use APV:

1. Set Light Probe System to Adaptive Probe Volumes.
2. Add **GameObject > Light > Adaptive Probe Volume** and set its Mode to Global.
3. Tick **Baked Global Illumination** in the Lighting window.
4. Press Generate Lighting.` },
      { type: 'text', title: 'Blending between probes', md: `Between two probes, a point takes a weighted average: the nearer probe counts for more.

$$ light = (1 − f) × near + f × far $$
:::where
f — how far the point is from the near probe to the far one, from 0 to 1
near — the light stored in the probe on the near side
far — the light stored in the probe on the far side
:::

A point a quarter of the way across takes 3/4 of the near probe and 1/4 of the far one.

In three dimensions, the point sits in a cell with a probe at each of its eight corners. Each corner's weight is the product of its three weights along x, y and z. That is **trilinear interpolation**, the blend the practice problem asks for.` },
      { type: 'text', title: 'Reflection probes', md: `Shiny surfaces reflect their surroundings. The Lit shader reads those reflections from a **cubemap**: six square pictures of the view in every direction. Without help, the cubemap shows the sky, which looks wrong indoors.

A **Reflection Probe**, added with **GameObject > Light > Reflection Probe**, captures a cubemap at its position. It is either:

- **Baked** in the Editor, with the rest of the lighting; or
- **Realtime**, captured while the game runs, every frame or when a script asks.

Objects inside a probe's box use its cubemap, blending where boxes overlap. **Box Projection** makes the reflections line up with the walls of a room, instead of floating at infinity. Put a probe wherever reflections should change: in each room, in tunnels, beside large bright objects.` },
      { type: 'image', title: 'A baked reflection probe', src: 'assets/images/unity/global-illumination-reflection-probe.png', alt: "The Inspector of a Reflection Probe with Type Baked, Importance 1, Intensity 1, Box Projection ticked, Blend Distance 1, Box Size 6.2 by 4.2 by 6.2 and Resolution 128, and below it a preview sphere showing the captured cubemap: the red wall, the green wall, the floor, and the sky through the room's open front.", after: `The room's probe, baked with the lighting. Its box is the size of the room and Box Projection is on, so reflections line up with the walls.

The preview shows the cubemap it captured, including the sky seen through the open side of the room. Every shiny surface inside the box reflects this picture, which is why the chrome ball shows red and green.` },
      { type: 'code', title: 'Reflections that follow the room', lang: 'csharp', run: false, md: `A realtime reflection probe that updates on every frame is expensive. RoomReflections goes on a Reflection Probe whose Type is Realtime and whose Refresh Mode is Via scripting. It captures the room once at the start, and again only when the room changes. It reads no input.`, code: `using UnityEngine;

[RequireComponent(typeof(ReflectionProbe))]
public class RoomReflections : MonoBehaviour
{
    ReflectionProbe probe;

    void Start()
    {
        probe = GetComponent<ReflectionProbe>();
        probe.RenderProbe();                 // capture the room once
    }

    // Call when the room changes: the lights go out, a wall breaks, a door opens.
    public void Refresh() => probe.RenderProbe();
}` },
      { type: 'check', question: { type: 'mcq', q: 'A torch on the wall never moves, but the player carries a sword that must be lit by it and cast a shadow from it. Which Mode suits the torch?', options: ['Mixed', 'Baked', 'Realtime with no probes', 'It cannot be done'], answer: 0, explain: 'Mixed bakes the torch\'s bounce light while its direct light and shadows stay real-time, so moving objects are lit and shadowed.' } }
    ],
    when: `- Bake the light of fixed lights on fixed geometry: it costs almost nothing at runtime and gives the bounce light that real-time lights cannot.
- Use Mixed lights where moving objects need direct light and shadows from a fixed light, such as the sun.
- Keep Realtime for lights that move, flicker or switch, and give the level probes so that moving objects pick up its baked bounce light.
- Add a reflection probe to every room with shiny surfaces.`,
    pitfalls: `- Baking with objects that are not marked Contribute Global Illumination: they neither get lightmaps nor bounce light onto others.
- Imported meshes without lightmap UVs, which bake with smears and seams.
- A Lightmap Resolution so high that bakes take hours and the lightmaps fill memory.
- Moving an object marked static at runtime: its lightmap stays where it was baked.
- Probes buried inside walls or under floors, which leak darkness or light onto nearby objects.
- Shiny objects indoors with no reflection probe, which reflect the sky.`,
    takeaways: [
      'Direct light comes straight from a light; indirect light has bounced. Global illumination is both.',
      'Baked lighting is computed in the Editor: almost free at runtime, but fixed.',
      'Lightmaps light static surfaces; light probes light moving objects; APV places probes itself and blends eight per pixel.',
      'Reflection probes capture cubemaps so that shiny objects reflect the room they are in.'
    ],
    quiz: [
      { type: 'mcq', q: 'A lamp never moves and never switches off, and nothing moving passes near it. Which Mode costs nothing at runtime?', options: ['Baked', 'Mixed', 'Realtime', 'Any of them'], answer: 0, explain: 'A Baked light is stored entirely in lightmaps and probes.' },
      { type: 'mcq', q: 'A character walks through a baked level. What gives it the level\'s bounce light?', options: ['Light probes', 'Lightmaps', 'A reflection probe', 'The Culling Mask'], answer: 0, explain: 'Lightmaps belong to static surfaces; moving objects blend the light probes around them.' },
      { type: 'fill', q: 'How many light probes does one brick of an Adaptive Probe Volume hold?', answer: ['64'], explain: 'A brick is a 4 × 4 × 4 grid of probes.' },
      { type: 'tf', q: 'A light set to Baked gives specular highlights on the objects it lights.', answer: false, explain: 'Lightmaps and probes store no highlights; Mixed and Realtime lights give them.' },
      { type: 'match', q: 'Match each part of baked lighting to what it lights.', pairs: [['Lightmaps', 'Static surfaces, texel by texel'], ['Light probes', 'Moving objects'], ['Reflection probes', 'Reflections on shiny surfaces'], ['Real-time lights', 'Direct light that can change every frame']], explain: 'Each stores or computes light for a different kind of object.' },
      { type: 'mcq', q: 'Indoors, a polished floor reflects a blue sky. What fixes it?', options: ['A reflection probe inside the room', 'A higher Lightmap Resolution', 'A light probe group', 'Soft shadows'], answer: 0, explain: 'Without a probe, reflections come from the sky; a probe in the room captures the room instead.' }
    ],
    problems: [
      {
        id: 'probe-blend',
        title: 'Blend Eight Probes',
        difficulty: 'medium',
        prompt: `Adaptive Probe Volumes place light probes on a grid and light each pixel by blending the eight probes around it. Write \`probe_light(probes, spacing, point)\` that returns that blend for one number per probe, such as its brightness.

- \`probes[i][j][k]\` is the probe at \`(i * spacing, j * spacing, k * spacing)\`; the grid has at least two probes along each axis. \`point\` is \`(x, y, z)\`.
- For each axis, divide the point's coordinate by the spacing. The whole part picks the cell and the fraction \`f\` says how far across it the point is. Clamp so that the cell stays inside the grid and \`f\` stays between 0 and 1: a point outside the grid takes the values at its nearest edge.
- Weight each of the cell's eight corner probes by the product, over the three axes, of \`f\` where the corner is on the far side and \`1 - f\` where it is on the near side. Return the weighted sum.

Example: \`probe_light([[[0, 0], [0, 0]], [[8, 8], [8, 8]]], 3, (1.5, 0, 0))\` returns 4.0: the probes are dark at x = 0 and bright at x = 3, and the point is halfway between.`,
        starter: `def probe_light(probes, spacing, point):
    i, j, k = (round(c / spacing) for c in point)    # the nearest probe only: the light jumps from probe to probe
    return probes[i][j][k]`,
        solution: `import math

def probe_light(probes, spacing, point):
    sizes = [len(probes), len(probes[0]), len(probes[0][0])]
    cell, frac = [], []
    for axis in range(3):
        u = point[axis] / spacing
        i = min(max(int(math.floor(u)), 0), sizes[axis] - 2)   # keep the cell inside the grid
        cell.append(i)
        frac.append(min(max(u - i, 0.0), 1.0))
    total = 0.0
    for dx in (0, 1):
        for dy in (0, 1):
            for dz in (0, 1):
                weight = ((frac[0] if dx else 1 - frac[0]) *
                          (frac[1] if dy else 1 - frac[1]) *
                          (frac[2] if dz else 1 - frac[2]))
                total += weight * probes[cell[0] + dx][cell[1] + dy][cell[2] + dz]
    return total`,
        hints: ['Work out the cell and the fraction for each axis first, clamping both.', 'Loop over the eight corners with three nested loops over 0 and 1; a corner\'s weight is a product of three factors.'],
        explain: `This is trilinear interpolation, the same blend a graphics card uses when it reads a 3D texture. The eight weights always add up to 1, so a point on a probe gets exactly that probe's light, and moving the point moves the light smoothly, with no jumps at the cell borders, unlike the nearest-probe starter. Blending per pixel rather than per object is what lets one long object, such as a bridge, be lit correctly at both ends.`,
        tests: [
          { call: 'probe_light([[[0, 0], [0, 0]], [[8, 8], [8, 8]]], 3, (1.5, 0, 0))', expect: '4.0' },
          { call: 'probe_light([[[0, 0], [0, 0]], [[8, 8], [8, 8]]], 3, (0.75, 2, 1))', expect: '2.0' },
          { call: 'probe_light([[[1, 2], [3, 4]], [[5, 6], [7, 8]]], 1, (0.5, 0.5, 0.5))', expect: '4.5' },
          { name: 'on a probe', call: 'probe_light([[[1, 2], [3, 4]], [[5, 6], [7, 8]]], 1, (1, 1, 0))', expect: '7.0', hidden: true },
          { name: 'a quarter of the way along z', call: 'probe_light([[[1, 2], [3, 4]], [[5, 6], [7, 8]]], 1, (0, 0, 0.25))', expect: '1.25', hidden: true },
          { name: 'a larger grid', setup: 'B = [[[x * 100 + y * 10 + z for z in range(3)] for y in range(3)] for x in range(3)]', call: 'probe_light(B, 9, (13.5, 4.5, 18))', expect: '157.0', hidden: true },
          { name: 'outside the grid', setup: 'B = [[[x * 100 + y * 10 + z for z in range(3)] for y in range(3)] for x in range(3)]', call: '(probe_light(B, 9, (-2, 0, 0)), probe_light(B, 9, (20, 18, 9)))', expect: '(0.0, 221.0)', hidden: true }
        ]
      }
    ],
    refs: [
      { title: 'Introduction to lightmaps and baking (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/Lightmappers.html' },
      { title: 'Choose a Light Mode (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/LightModes-choose.html' },
      { title: 'Lighting Mode (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/lighting-mode.html' },
      { title: 'Introduction to Adaptive Probe Volumes (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/urp/probevolumes-concept.html' },
      { title: 'Use Adaptive Probe Volumes (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/urp/probevolumes-use.html' },
      { title: 'Introduction to Reflection Probes (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/ReflectionProbes.html' },
      { title: 'Lighting window reference (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/lighting-window.html' }
    ]
  },
  // =====================================================================================
  {
    id: 'particles',
    branch: 'gfx',
    title: 'Particle Systems',
    short: 'Particles',
    level: 2,
    minutes: 35,
    prereqs: ['urp-basics', 'randomness'],
    tags: ['Particle System', 'particles', 'modules', 'emission', 'Rate over Time', 'burst', 'Start Lifetime', 'Start Speed', 'Gravity Modifier', 'Simulation Space', 'Max Particles', 'Shape module', 'Color over Lifetime', 'Play On Awake', 'ParticleSystem.Emit', 'overdraw', 'Little\'s law', 'VFX Graph'],
    summary: 'A particle system draws many small images, each born at an emitter, moving and changing for its lifetime, then disappearing: sparks, smoke, dust and magic. Unity\'s Particle System component is built from modules: the main module sets each particle\'s start values, Emission sets how many are born, Shape sets where and in which direction, and the over-lifetime modules change them as they age. The number alive settles at the emission rate times the lifetime, which is how to size Max Particles, and large transparent particles are the usual cost.',
    why: `Sparks when a sword hits a wall, dust behind a running horse, a puff of smoke when an enemy vanishes: small effects like these are much of what makes actions feel solid, and most of them are particles. They are also easy to make expensive, with thousands of particles or large smoke sprites filling the screen. Knowing how emission, lifetime and the modules fit together lets you build effects quickly and predict what they cost.`,
    objectives: [
      'Build a particle effect from the main, emission, shape and over-lifetime modules',
      'Predict how many particles are alive from the emission rate, the bursts and the lifetime',
      'Play a one-shot hit effect from a script, and keep particle effects cheap'
    ],
    sections: [
      { type: 'text', title: 'Many small images', md: `A **particle system** draws many small images, the **particles**, each with its own position, velocity, size, colour and age. Each one is born, moves for its **lifetime**, then disappears; together they make sparks, smoke, dust, rain and magic. Add one with **GameObject > Effects > Particle System**. Unity also has the **VFX Graph**, which runs millions of particles on the graphics card; it is not covered here.

The Particle System component is split into **modules**, each switched on with its checkbox:

| Module | What it sets |
| --- | --- |
| Main | Duration, Looping, Start Lifetime, Start Speed, Start Size, Start Color, Gravity Modifier, Simulation Space, Play On Awake, Max Particles, Stop Action |
| Emission | Rate over Time, Rate over Distance and Bursts |
| Shape | where particles are born and which way they fly: a cone, a sphere, a box, a mesh |
| Color over Lifetime, Size over Lifetime | how each particle changes as it ages, such as fading out |
| Velocity over Lifetime, Noise, Collision | extra motion, wobble, and bouncing off colliders |
| Renderer | how particles are drawn: by default, quads that face the camera, with a material |

Most start values can be a constant, a curve, or **Random Between Two Constants**, so that no two particles are alike.` },
      { type: 'code', title: 'How many particles are alive', md: `An emitter stepped frame by frame at 60 fps, born at 20 particles per second, each living 1.5 s, which is 90 frames.`, code: `rate, life_frames = 20, 90
births, owed = [], 0
for frame in range(1, 241):                        # four seconds
    owed += rate                                   # counted in sixtieths of a particle, so the sums stay exact
    while owed >= 60:                              # a whole particle is due
        births.append(frame)
        owed -= 60
    births = [b for b in births if frame - b < life_frames]   # drop particles older than their lifetime
    if frame % 30 == 0:
        print(f"t = {frame / 60:.1f} s: {len(births):2} alive")
print("rate x lifetime =", rate * life_frames / 60)`, after: `The count climbs by 20 a second until the first particles expire at 1.5 s, then holds at 30: from then on one particle dies for every one born. In general the number alive settles at the rate times the lifetime, a rule known as Little's law. It tells you what Max Particles must be at least; a cap below it cuts the effect short.`, predict: { type: 'mcq', q: 'An emitter makes 20 particles per second, each living 1.5 s. How many are alive after 3 seconds?', options: ['30', '60', '20', '1.5'], answer: 0, explain: '20 per second × 1.5 s = 30; after 1.5 s, births and deaths balance.', expect: ['t = 3.0 s: 30 alive'] } },
      { type: 'demo', title: 'An emitter to play with', md: `Change the rate, the lifetime, the speed, the gravity and a burst at the start, and watch the particles and the count over six seconds.`, demo: 'particles' },
      { type: 'chart', title: 'Particles alive over time', md: `Three emitters over their first five seconds: Rate over Time 20 with a lifetime of 1.5 s; a burst of 30 every second with the same lifetime; and Rate over Time 20 with lifetimes random between 1 and 2 s.`, chart: { kind: 'line', x: [0.0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1.0, 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.7, 1.8, 1.9, 2.0, 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 2.7, 2.8, 2.9, 3.0, 3.1, 3.2, 3.3, 3.4, 3.5, 3.6, 3.7, 3.8, 3.9, 4.0, 4.1, 4.2, 4.3, 4.4, 4.5, 4.6, 4.7, 4.8, 4.9, 5.0], series: [
        { name: 'Rate 20, lifetime 1.5 s', y: [0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30] },
        { name: 'Burst of 30 every second', y: [0, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 60, 60, 60, 60, 60, 30, 30, 30, 30, 30, 60, 60, 60, 60, 60, 30, 30, 30, 30, 30, 60, 60, 60, 60, 60, 30, 30, 30, 30, 30, 60, 60, 60, 60, 60, 30, 30, 30, 30, 30] },
        { name: 'Rate 20, lifetime 1 to 2 s', y: [0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 24, 24, 25, 27, 26, 26, 26, 27, 27, 28, 30, 30, 29, 29, 29, 30, 30, 30, 29, 29, 29, 29, 29, 29, 31, 31, 28, 29, 30, 31, 31, 33, 33, 32, 33, 32, 32, 31] }
      ], xLabel: 'Time (s)', yLabel: 'Particles alive' }, after: `The steady emitter climbs in a straight line to 30 and stays there. The bursts average 30 too, but each new burst arrives before the last one has died, so for half of every second 60 particles are alive: Max Particles must cover 60, not 30. Random lifetimes between 1 and 2 s give the same average, but the count stops climbing as soon as the shortest-lived particles expire, at 1 s, and then wanders around 30. Numbers from tools/charts/particle_count.py.` },
      { type: 'text', title: 'A hit effect', md: `A spark burst when a bullet hits a wall is a **one-shot** effect:

- Main: **Looping** off, Duration 0.5, Start Lifetime random between 0.2 and 0.4, Start Speed random between 2 and 6, Start Size random between 0.03 and 0.08, Gravity Modifier 1, **Simulation Space World**, so that sparks stay where they were born when the effect moves, and **Play On Awake** off.
- Emission: Rate over Time 0, and one **Burst** of 15 particles at time 0.
- Shape: a **Cone** with a wide angle, pointing along the effect's forward, blue, axis.
- Color over Lifetime: from bright yellow to transparent orange.
- Renderer: a material that uses the **Universal Render Pipeline/Particles/Unlit** shader.

Gravity makes the sparks arc and fall, the random ranges make every hit look different, and the fade hides the moment each spark disappears.` },
      { type: 'image', title: 'The hit effect in the Inspector', src: 'assets/images/unity/particles-main-module.png', alt: "The Inspector of a Particle System called Hit Sparks: Duration 0.5, Looping unticked, Start Lifetime random between 0.2 and 0.4, Start Speed between 2 and 6, Start Size between 0.03 and 0.08, a yellow Start Color, Gravity Modifier 1, Simulation Space World and Play On Awake unticked.", after: `The hit effect from the list above, in Unity 6.4. Two fields side by side, such as Start Lifetime 0.2 and 0.4, mean Random Between Two Constants; the small arrow beside a value switches between a constant, a curve and the random modes.` },
      { type: 'image', title: 'Emission and Shape', src: 'assets/images/unity/particles-emission-shape.png', alt: "The Emission and Shape modules of the Hit Sparks particle system: Rate over Time 0 and one burst at Time 0.000 with Count 15, Cycles 1, Interval 0.010 and Probability 1.00; Shape set to Cone with Angle 50 and Radius 0.05; and above them the end of the main module with Stop Action None and Culling Mode Automatic.", after: `Rate over Time is 0, so all 15 sparks come from the single burst at the start. Cycles 1 plays the burst once; more cycles would repeat it every Interval seconds. The cone opens 50 degrees around the effect's forward axis, and its 0.05 m radius starts the sparks from almost a single point.` },
      { type: 'image', title: 'The burst in the Scene view', src: 'assets/images/unity/particles-hit-sparks.png', alt: "The Scene view of the Hit Sparks effect in front of a wall, frozen 0.12 seconds into its burst: fifteen small sparks spread out from the emitter, the cone drawn in thin blue lines, and the Particles overlay showing Playback Time 0.12, Particles 15 and Speed Range 2.2 to 6.4.", after: `Selecting a particle system plays it in the Scene view, and the Particles overlay plays, restarts and stops it; typing a Playback Time freezes it at that moment. Here all 15 sparks of the burst are alive, still close to the wall. They look square because the material has no texture: a soft round texture in the material's Base Map would make them round.` },
      { type: 'code', title: 'Sparks where something hits', lang: 'csharp', run: false, md: `One world-space particle system can serve every impact: move it to the contact point, turn its cone to face out of the surface, and emit a burst with \`Emit\`. Sparks already in the air stay where they are, because they live in world space. Put ImpactSparks on a crate or a projectile that has a Rigidbody and a Collider, and drag the hit effect above into Sparks. It reads no input.`, code: `using UnityEngine;

public class ImpactSparks : MonoBehaviour
{
    [SerializeField] ParticleSystem sparks;      // Looping and Play On Awake off, Simulation Space World, a Cone shape
    [SerializeField] int count = 15;
    [SerializeField] float minSpeed = 2f;        // softer bumps make no sparks

    void OnCollisionEnter(Collision collision)
    {
        if (collision.relativeVelocity.magnitude < minSpeed) return;
        ContactPoint contact = collision.GetContact(0);
        sparks.transform.SetPositionAndRotation(contact.point, Quaternion.LookRotation(contact.normal));
        sparks.Emit(count);                      // a burst at the contact, aimed out of the surface
    }
}` },
      { type: 'text', title: 'Unrealistic on purpose', md: `Effects are made to be read in a fraction of a second, not to copy the world:

- Sparks, blood and dust are bigger, brighter and fewer than the real thing, and last just long enough to be seen.
- A puff of dust on every landing and a trail behind every dash, which real feet and dashes do not leave.
- Sparks that fly back towards the attacker or the camera, where they are seen, rather than wherever physics would send them.
- A white flash on the target's material on the frame of the hit, as in [materials and shaders](#/concept/materials-shaders).` },
      { type: 'text', title: 'Keeping particles cheap', md: `- **Overdraw** is the usual cost. Particles are mostly transparent, so a pixel covered by ten particles is shaded ten times. A screen full of large smoke particles can cost more than the rest of the scene; fewer, smaller particles that fade quickly are cheaper.
- **Max Particles** caps the count. Size it from the rate times the lifetime, plus any bursts that overlap.
- With the default **Culling Mode**, Automatic, looping systems pause while they are off screen, so distant torches cost little.
- Reuse effects instead of creating and destroying one for every hit, as the script above does with a single system.` },
      { type: 'check', question: { type: 'mcq', q: 'An emitter makes 40 particles per second, each living 0.5 s. Once it has run for a few seconds, about how many are alive?', options: ['20', '40', '80', '0.5'], answer: 0, explain: 'Rate × lifetime = 40 × 0.5 = 20.' } }
    ],
    when: `- Particles for many small, short-lived things: sparks, dust, smoke, rain, magic and debris.
- A one-shot system for hits and explosions, a looping one for fires, fountains and falling snow.
- The VFX Graph only when an effect needs hundreds of thousands of particles, on hardware with compute shaders.`,
    pitfalls: `- Simulation Space Local on an effect that moves, so that its trail drags along with it.
- Max Particles below the rate times the lifetime plus overlapping bursts, which silently thins the effect.
- Large, slowly fading transparent particles that fill the screen and multiply overdraw.
- Instantiating and destroying a particle system for every bullet hit.
- A Built-in particle shader in a URP project, which draws pink squares.`,
    takeaways: [
      'A particle system emits particles that move and change over their lifetime; modules set each part.',
      'Particles alive settle at rate × lifetime, plus overlapping bursts: size Max Particles from that.',
      'One-shot effects: Looping off, a burst, Simulation Space World, Play On Awake off.',
      'Overdraw from large transparent particles is the usual cost: keep them few, small and short-lived.'
    ],
    quiz: [
      { type: 'fill', q: 'An emitter makes 25 particles per second, each living 2 s. How many are alive once it has settled?', answer: ['50'], explain: '25 × 2 = 50.' },
      { type: 'mcq', q: 'A torch carried by a running character leaves its flames hanging in the air behind it. Which setting causes that?', options: ['Simulation Space World', 'Simulation Space Local', 'Looping', 'Max Particles'], answer: 0, explain: 'In world space, particles stay where they were born; Local would carry them along with the torch.' },
      { type: 'tf', q: 'Turning Looping off and emitting one burst at time 0 makes a one-shot effect.', answer: true, explain: 'The system emits its burst once and stops when the last particle dies.' },
      { type: 'mcq', q: 'Which module decides where particles are born and which way they fly?', options: ['Shape', 'Emission', 'Renderer', 'Color over Lifetime'], answer: 0, explain: 'Shape sets the volume or surface particles start from and their starting direction.' },
      { type: 'mcq', q: 'Why do large smoke particles that fill the screen slow a game down?', options: ['Each transparent particle shades every pixel it covers again', 'They are simulated by the physics engine', 'They are created with Instantiate', 'They switch off the SRP Batcher'], answer: 0, explain: 'That repeated shading is called overdraw.' },
      { type: 'match', q: 'Match each setting to what it controls.', pairs: [['Rate over Time', 'Particles born per second'], ['Bursts', 'Many particles at once, at given times'], ['Start Lifetime', 'How long each particle lives'], ['Gravity Modifier', 'How strongly particles fall']], explain: 'The first two belong to the Emission module, the last two to the main module.' }
    ],
    problems: [
      {
        id: 'peak-particles',
        title: 'Size Max Particles',
        difficulty: 'medium',
        prompt: `Hit sparks are emitted in bursts. Each burst is a pair \`(time, count)\`: \`count\` particles born at \`time\` seconds, each living exactly \`lifetime\` seconds, so a particle born at time b is alive at every time t with b ≤ t < b + lifetime.

Write \`peak_particles(bursts, lifetime)\` that returns the most particles alive at any one moment: the smallest Max Particles that never cuts a burst short. The bursts are not sorted, and the list may be empty.

Example: \`peak_particles([(0, 10), (0.5, 10), (1, 10)], 1)\` returns 20. At 0.5 s the first two bursts are alive; at 1 s the first has just died, so the last two are.`,
        starter: `def peak_particles(bursts, lifetime):
    return sum(count for time, count in bursts)       # as if every burst were alive at once`,
        solution: `def peak_particles(bursts, lifetime):
    best = 0
    for t, _ in bursts:                               # the count only rises when a burst starts
        alive = sum(count for start, count in bursts if start <= t < start + lifetime)
        best = max(best, alive)
    return best`,
        hints: ['The number alive only goes up at the moment a burst starts, so the peak is at one of the burst times.', 'At each burst time t, add up the counts of the bursts with start <= t < start + lifetime.'],
        explain: `Between burst times the count can only stay level or fall, so checking each start is enough. Comparing every burst with every other takes time that grows with the square of their number, which is fine for a few hundred; for more, sort the starts and the ends and sweep through them once, as sort and sweep does in [the collisions lesson](#/concept/collisions). In Unity, give Max Particles this peak plus a margin.`,
        tests: [
          { call: 'peak_particles([(0, 10), (0.5, 10), (1, 10)], 1)', expect: '20' },
          { call: 'peak_particles([(0, 10), (0.5, 10), (1, 10)], 1.5)', expect: '30' },
          { call: 'peak_particles([(2, 5), (0, 8), (1.75, 4)], 0.5)', expect: '9' },
          { name: 'two bursts at the same moment', call: 'peak_particles([(1, 6), (1, 6)], 0.25)', expect: '12', hidden: true },
          { name: 'no bursts', call: 'peak_particles([], 1)', expect: '0', hidden: true },
          { name: 'one ends as the next begins', call: 'peak_particles([(0, 7), (0.5, 7)], 0.5)', expect: '7', hidden: true },
          { name: 'a cluster of hits', call: 'peak_particles([(0, 12), (3, 20), (3.25, 15), (2.5, 5)], 1)', expect: '40', hidden: true }
        ]
      }
    ],
    refs: [
      { title: 'Particle effects (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/ParticleSystems.html' },
      { title: 'Particle System component reference (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/class-ParticleSystem.html' },
      { title: 'Main module reference (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/PartSysMainModule.html' },
      { title: 'Emission module reference (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/PartSysEmissionModule.html' },
      { title: 'ParticleSystem.Emit (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/ParticleSystem.Emit.html' }
    ]
  },
  // =====================================================================================
  {
    id: 'post-processing',
    branch: 'gfx',
    title: 'Post-Processing',
    short: 'Post-processing',
    level: 3,
    minutes: 40,
    prereqs: ['urp-basics'],
    tags: ['post-processing', 'Volume', 'Volume Profile', 'Volume Override', 'Global Volume', 'local volume', 'Blend Distance', 'Priority', 'Weight', 'HDR', 'tonemapping', 'Neutral', 'ACES', 'bloom', 'threshold', 'Color Adjustments', 'Post Exposure', 'colour grading', 'lookup table', 'vignette', 'banding', 'dithering'],
    summary: 'Change the look of the whole picture after it is drawn: glowing lights, a mood set by colour, darkened edges and blur. You will set up effects with volumes, see how very bright light is squeezed onto a screen, and fade effects in by place or from a script.',
    why: `Two games with the same models and lights can look nothing alike because of their post-processing. A cold, desaturated horror game and a warm, glowing fantasy one may differ mainly in a few settings.

Post-processing is also how a game gives quick feedback, such as the screen edges turning red when the player is hurt. Knowing what each effect does to the numbers in the image, and how volumes combine, makes the look of a game something you choose rather than something you stumble into.`,
    objectives: [
      'Add post-processing with the camera setting, a Volume and Volume Overrides',
      'Explain HDR, tonemapping and bloom, and compute what a tone curve and the bloom threshold do to a pixel',
      'Blend local volumes by distance, and drive a volume from a script'
    ],
    sections: [
      { type: 'text', title: 'Effects on the finished image', md: `**Post-processing** changes the rendered image before the UI goes on top: glow around bright lights, the contrast and colours of the whole picture, darkened edges, blur. URP sets it up with **Volumes**, objects that hold a set of effect settings:

1. Select the camera and tick **Post Processing** in its Rendering section.
2. Add **GameObject > Volume > Global Volume**, and in its Volume component press **New** to create a **Volume Profile** asset.
3. Press **Add Override**, pick an effect such as Bloom or Tonemapping, and tick the settings it should override.

Every URP scene also has two default volumes:

- the project's, set in **Project Settings > Graphics > URP > Default Volume Profile**;
- the active URP Asset's, under its **Volumes** section.

Any volume you add to a scene overrides them.` },
      { type: 'text', title: 'HDR and tonemapping', md: `With **HDR** (high dynamic range) on in the URP Asset, the image is rendered with values above 1: a lamp at 4, sunlight glinting off water at 50. A screen shows 0 to 1, so something must squeeze the range. That is **tonemapping**, the Tonemapping override. Its **Mode** is one of:

- **None**: everything above 1 is clipped to white, so bright details vanish.
- **Neutral**: compresses the highlights smoothly, with little change to hue and saturation; a good base for grading of your own.
- **ACES**: a filmic curve with more contrast, which also shifts hue and saturation.

The simplest tone curve, Reinhard's, shows the idea:

$$ display = x / (1 + x) $$
:::where
x — the HDR value of a pixel, from 0 upwards
display — the value sent to the screen, from 0 towards 1
:::

A brighter input always comes out brighter, but never past 1. **Post Exposure**, in the Color Adjustments override, multiplies the image by 2 to the power of its value before tonemapping, like the exposure of a camera.` },
      { type: 'code', title: 'Three tone curves', md: `The same HDR values with no tonemapping, with Reinhard's curve, and with URP's Neutral curve, whose constants come from URP's shader source.`, code: `def neutral_curve(x, a=0.2, b=0.29, c=0.24, d=0.272, e=0.02, f=0.3):
    return (x * (a * x + c * b) + d * e) / (x * (a * x + b) + d * f) - e / f

def urp_neutral(x):                                # URP's Neutral tonemapper
    white_scale = 1 / neutral_curve(5.3)
    return neutral_curve(max(0.0, x) * white_scale) * white_scale

print("  HDR   None  Reinhard  Neutral")
for x in [0.1, 0.5, 1, 2, 4, 8, 16]:
    print(f"{x:5}  {min(x, 1.0):5.3f}  {x / (1 + x):7.3f}  {min(1.0, urp_neutral(x)):7.3f}")`, after: `With None, everything from 1 up is the same white, so a lamp at 2 and the sun at 16 look identical. Reinhard keeps them apart but greys the whole image: 1 comes out at 0.5.

URP's Neutral curve stays close to the input in the darks, compresses the middle a little, and rolls the highlights off until about 5.3, where it reaches white.

These values are linear; the screen's gamma encoding, which matches the image to how screens show brightness, comes afterwards.`, predict: { type: 'mcq', q: 'With the Tonemapping Mode set to None, how do HDR values of 2, 4 and 8 look on screen?', options: ['All the same white', 'Two, four and eight times brighter than white', '0.5, 0.25 and 0.125', 'Black'], answer: 0, explain: 'Without tonemapping, every value above 1 is clipped to 1.', expect: ['2  1.000    0.667    0.839'] } },
      { type: 'demo', title: 'Expose and tonemap', md: `Seven lamps of increasing HDR brightness, through the tone curve you pick, with Post Exposure in front of it.`, demo: 'tonemap' },
      { type: 'text', title: 'Bloom', md: `**Bloom** spreads the light of the brightest pixels into their surroundings, as a camera lens does. URP:

1. keeps only what is brighter than a threshold;
2. blurs that at smaller and smaller sizes;
3. adds it back over the image.

Its settings:

- **Threshold**: the brightness, in gamma space, where bloom starts; 0.9 by default. With HDR, a threshold of 1 or more makes only lights and highlights glow.
- **Intensity**: how strong the bloom is; 0, the default, switches it off.
- **Scatter**: how far it spreads.
- **Tint**, **Clamp**, **High Quality Filtering**, **Filter**, where Dual and Kawase are cheaper than the default Gaussian, and a **Lens Dirt** texture.

The threshold is not a hard cut. URP's first bloom pass gives pixels a little below it a small share, so that the glow fades in instead of switching on.` },
      { type: 'code', title: 'What reaches the bloom', md: `How much of a pixel's brightness URP passes on to the bloom, with the Threshold at 1. The knee, the range where bloom fades in, is half the threshold in URP.`, code: `def bloom_part(brightness, threshold):
    knee = threshold * 0.5
    soft = min(max(brightness - threshold + knee, 0.0), 2 * knee)
    soft = soft * soft / (4 * knee + 1e-4)
    return max(brightness - threshold, soft)

for b in [0.4, 0.6, 0.8, 1.0, 1.2, 1.5, 2, 4]:
    print(f"brightness {b:3}: adds {bloom_part(b, 1.0):.3f} to the bloom")`, after: `Below 0.5 nothing blooms. Between 0.5 and 1.5 the share grows smoothly. From 1.5 up, a pixel passes on exactly its brightness minus the threshold: a lamp at 4 adds 3.

So in an image that never goes above 1, only the soft knee can glow, while with HDR real light sources stand out from everything else. The numbers are linear, after URP has converted the gamma-space threshold.` },
      { type: 'image', title: 'Tonemapping and bloom on five lamps', src: 'assets/images/unity/post-processing-volume.png', alt: "The Game view of five glowing spheres in a row, from a dim tan one on the left to a bright white one with a soft halo on the right, beside the Inspector of a Global Volume with Weight 1 and Priority 0, whose profile has a Tonemapping override set to Neutral and a Bloom override with Threshold 1, Intensity 0.8 and Scatter 0.7.", after: `Five lamps whose emission is 0.5, 1, 2, 4 and 8 times a warm colour, seen through a Global Volume:

- Neutral tonemapping keeps the dimmer lamps apart and turns the brightest almost white;
- bloom, with its threshold at 1, leaves the dim lamps alone and puts a halo around the brightest two.

Only the ticked settings are overridden; the others keep the values of the default volumes.` },
      { type: 'text', title: 'Colour grading and other effects', md: `Several overrides grade, or adjust, the colours of the whole image:

- **Color Adjustments**: Post Exposure, Contrast, Color Filter, Hue Shift and Saturation;
- **White Balance**;
- **Lift, Gamma, and Gain**;
- **Shadows Midtones Highlights**;
- **Color Curves**;
- **Channel Mixer**;
- **Split Toning**;
- **Color Lookup**, which applies a lookup texture painted in an image editor.

URP combines all of them, with the tonemapping, into one small 3D lookup table: a table of the finished colour for each input colour. So the whole grading costs one lookup per pixel, however many of these effects you stack.

Other overrides imitate a camera:

- **Vignette** darkens the edges;
- **Depth of Field** blurs what is out of focus;
- **Motion Blur** smears fast movement;
- there are also **Film Grain**, **Chromatic Aberration**, **Lens Distortion**, **Panini Projection** and **Screen Space Lens Flare**.

Depth of field and motion blur are among the most expensive. Give players a switch for them, as some find motion blur uncomfortable.` },
      { type: 'text', title: 'Local volumes and blending', md: `A **Local** volume affects the camera only near a collider on its GameObject, such as **GameObject > Volume > Box Volume** with **Is Trigger** on. It suits a cave darker than the forest outside, or a green tint under water. Its Volume component has:

- **Blend Distance**: how far outside the collider the effect starts to fade in.
- **Weight**: a multiplier from 0 to 1 on the whole volume.
- **Priority**: when volumes override the same setting, the higher priority wins.

Each frame, URP starts from the default values and goes through the volumes from the lowest priority to the highest. Each volume moves every value it overrides part of the way towards its own:

$$ t = weight × (1 − d² / b²) $$
:::where
t — how far the value moves towards the volume's: 0 not at all, 1 all the way
weight — the volume's Weight
d — the camera's distance from the volume's collider, 0 inside it
b — the volume's Blend Distance
:::

The distances are squared, so halfway across the blend distance a volume already has three quarters of its effect. A global volume simply uses t = weight.` },
      { type: 'code', title: 'A damage flash', lang: 'csharp', run: false, md: `Feedback through a volume's weight. A second Global Volume, whose profile has a red Vignette and a little less Saturation, is kept at Weight 0. It jumps to 1 when the player is hurt, and fades back. Changing the weight is cheap and leaves the profile asset untouched. It reads no input; call Flash from the player's health code.`, code: `using UnityEngine;
using UnityEngine.Rendering;

public class DamageVignette : MonoBehaviour
{
    [SerializeField] Volume volume;          // a Global Volume with a red Vignette, Weight 0
    [SerializeField] float fadeTime = 0.4f;  // seconds to fade from full back to nothing

    public void Flash() => volume.weight = 1f;

    void Update()
    {
        if (volume.weight > 0f)
            volume.weight = Mathf.Max(0f, volume.weight - Time.deltaTime / fadeTime);
    }
}` },
      { type: 'check', question: { type: 'mcq', q: 'A local volume has a Blend Distance of 4 m and a Weight of 1. The camera is 2 m outside its collider. How much of the volume\'s effect applies?', options: ['75%', '50%', '25%', '100%'], answer: 0, explain: '1 − 2² / 4² = 1 − 0.25 = 0.75.' } }
    ],
    when: `- Tonemapping in nearly every HDR project: Neutral as the base for your own grading, ACES for a filmic look.
- Bloom with a threshold of 1 or more with HDR, so that only light sources and highlights glow.
- Local volumes for places with their own mood: caves, water, a dream sequence.
- A volume's weight, from a script, for short feedback such as damage or a speed boost.`,
    pitfalls: `- Forgetting the camera's Post Processing checkbox, so that no volume has any effect.
- A low bloom threshold that makes the whole image hazy.
- HDR without tonemapping, which clips every highlight to flat white.
- Changing a volume's sharedProfile during play, which edits the asset itself in the Editor; change the volume's weight instead.
- Motion blur and depth of field on weak hardware, or with no option to turn them off.
- Bands in smooth, dark gradients on 8-bit screens; the URP camera's Dithering setting hides them.`,
    takeaways: [
      'Post-processing needs the camera\'s Post Processing checkbox and a Volume whose profile holds overrides.',
      'HDR keeps values above 1; tonemapping maps them to the screen: None clips, Neutral and ACES roll the highlights off.',
      'Bloom takes what is brighter than the threshold, blurs it and adds it back.',
      'Volumes blend in priority order, by weight and distance: t = weight × (1 − d² / b²).'
    ],
    quiz: [
      { type: 'mcq', q: 'A Global Volume with a Bloom override has no effect at all. What should you check first?', options: ['The camera\'s Post Processing checkbox', 'The light\'s Range', 'The physics settings', 'The shadow Max Distance'], answer: 0, explain: 'Without it the camera ignores every volume.' },
      { type: 'fill', q: 'Post Exposure is set to 2. By what factor does it multiply the image before tonemapping?', answer: ['4'], explain: '2 to the power 2 = 4.' },
      { type: 'mcq', q: 'Which Tonemapping Mode clips everything above 1 to white?', options: ['None', 'Neutral', 'ACES', 'All three'], answer: 0, explain: 'Neutral and ACES both roll the highlights off smoothly.' },
      { type: 'tf', q: 'When two volumes override the same setting, the one with the higher Priority wins.', answer: true, explain: 'URP applies volumes from the lowest priority to the highest, so the highest has the last word.' },
      { type: 'fill', q: 'A local volume has a Blend Distance of 10 m and a Weight of 1. The camera is 5 m outside its collider. What fraction of the effect applies? Give a decimal.', answer: ['0.75', '.75'], explain: '1 − 5² / 10² = 0.75.' },
      { type: 'match', q: 'Match each override to what it does.', pairs: [['Bloom', 'Glow around bright pixels'], ['Vignette', 'Darkens the edges of the image'], ['Color Adjustments', 'Exposure, contrast and saturation'], ['Depth of Field', 'Blurs what is out of focus']], explain: 'Each is a Volume Override added with Add Override.' }
    ],
    problems: [
      {
        id: 'volume-blend',
        title: 'Blend the Volumes',
        difficulty: 'medium',
        prompt: `Write \`blend_volumes(default, volumes)\` that returns the final value of one setting, such as the bloom intensity, the way URP blends volumes. Each volume is a tuple \`(value, priority, weight, distance, blend)\`:

- \`distance\` is \`None\` for a global volume; otherwise it is the camera's distance from the volume's collider, 0 inside it, and \`blend\` is the volume's Blend Distance.
- Start from \`default\` and go through the volumes from the lowest priority to the highest. Volumes with the same priority keep their order in the list.
- Clamp the weight between 0 and 1, and skip a volume whose weight is 0.
- A global volume uses t = weight.
- Skip a local volume when distance² > blend². Otherwise t = weight × (1 − distance² / blend²), or t = weight when blend is 0.
- Move the value towards the volume's: value = value + (volume's value − value) × t.

Example: \`blend_volumes(0.2, [(0.4, 0, 1, None, 0), (1.0, 1, 1, 2, 4)])\` returns 0.85. The global volume sets 0.4; the local one, 2 m away with a Blend Distance of 4, has t = 1 − 4 / 16 = 0.75 and moves the value from 0.4 to 0.85.`,
        starter: `def blend_volumes(default, volumes):
    best = max(volumes, key=lambda v: v[1], default=None)   # only the highest priority, ignoring weight and distance
    return best[0] if best else default`,
        solution: `def blend_volumes(default, volumes):
    value = default
    for v, priority, weight, distance, blend in sorted(volumes, key=lambda vol: vol[1]):
        weight = min(max(weight, 0.0), 1.0)
        if weight <= 0:
            continue
        if distance is None:                       # a global volume
            t = weight
        elif distance * distance > blend * blend:  # too far away to have any effect
            continue
        elif blend > 0:
            t = weight * (1 - distance * distance / (blend * blend))
        else:
            t = weight
        value += (v - value) * t
    return value`,
        hints: ['sorted(volumes, key=lambda vol: vol[1]) orders the volumes by priority and keeps ties in their list order.', 'Work out t for each volume, then move the running value towards the volume\'s value by t.'],
        explain: `This is the loop in URP's VolumeManager, simplified to one setting; URP runs it for every overridden setting of every effect, each frame. Two details are easy to miss. The distances are squared, so a volume fades in quickly at the edge of its blend distance and gently near its collider. And each volume moves the value from wherever the volumes before it left it, so a volume at half weight does not set half its value: it goes halfway from the current value to its own.`,
        tests: [
          { call: 'blend_volumes(0.2, [(0.4, 0, 1, None, 0), (1.0, 1, 1, 2, 4)])', expect: '0.85' },
          { call: 'blend_volumes(0, [(0.4, 0, 1, None, 0)])', expect: '0.4' },
          { call: 'blend_volumes(0, [(1.0, 5, 1, 0, 0), (0.5, 1, 1, None, 0)])', expect: '1.0' },
          { name: 'half weight', call: 'blend_volumes(0, [(0.8, 0, 0.5, None, 0)])', expect: '0.4', hidden: true },
          { name: 'outside the blend distance', call: 'blend_volumes(0.3, [(1.0, 0, 1, 5, 4)])', expect: '0.3', hidden: true },
          { name: 'no blend distance, just outside', call: 'blend_volumes(0.3, [(1.0, 0, 1, 0.5, 0)])', expect: '0.3', hidden: true },
          { name: 'no blend distance, inside', call: 'blend_volumes(0.3, [(1.0, 0, 1, 0, 0)])', expect: '1.0', hidden: true },
          { name: 'weight and distance together', call: 'blend_volumes(0, [(1.0, 2, 0.8, 3, 6), (0.25, 1, 1, None, 0)])', expect: '0.7', hidden: true },
          { name: 'zero weight', call: 'blend_volumes(0, [(0.6, 0, 0, None, 0)])', expect: '0', hidden: true }
        ]
      }
    ],
    refs: [
      { title: 'Add post-processing in URP (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/urp/add-post-processing.html' },
      { title: 'Understand volumes in URP (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/urp/Volumes.html' },
      { title: 'Volume component reference for URP (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/urp/volume-component-reference.html' },
      { title: 'Tonemapping Volume Override reference for URP (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/urp/post-processing-tonemapping.html' },
      { title: 'Bloom Volume Override reference for URP (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/urp/post-processing-bloom.html' },
      { title: 'Color Adjustments Volume Override reference for URP (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/urp/Post-Processing-Color-Adjustments.html' },
      { title: 'Post-processing Volume Overrides reference for URP (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/urp/EffectList.html' }
    ]
  },
  // =====================================================================================
  {
    id: 'rendering-performance',
    branch: 'gfx',
    title: 'Faster Rendering: Draw Calls and Batching',
    short: 'Draw calls',
    level: 2,
    minutes: 50,
    prereqs: ['profiling-performance', 'materials-shaders'],
    softPrereqs: ['sprites-tilemaps', 'particles'],
    tags: ['draw calls', 'SetPass calls', 'render state', 'batching', 'SRP Batcher', 'GPU Resident Drawer', 'BatchRendererGroup', 'GPU instancing', 'Graphics.RenderMeshInstanced', 'static batching', 'StaticBatchingUtility', 'Sprite Atlas', 'Frame Debugger', 'Statistics window', 'Stats', 'sharedMaterial', 'Mesh.CombineMeshes', 'GPU-bound', 'CPU-bound', 'render thread'],
    summary: 'Every object costs the CPU a draw call, and every change of shader in between costs more. Read the Stats window and the Frame Debugger, pick the right way to draw with fewer and cheaper calls, from the SRP Batcher and the GPU Resident Drawer to static batching, GPU instancing and Sprite Atlases, and know what to change instead when the GPU is the late one.',
    why: `A forest of 5,000 trees, a warehouse of crates and barrels, a 2D level of props: every object costs the CPU a **draw call** in every frame, even when the graphics card could draw them all with time to spare. A game whose render thread is busy all frame is rarely short of graphics power; it asks for its pictures one at a time.

Unity has several ways to ask for many objects at once, and each suits a different kind of scene. Picking the right one, and seeing in the Frame Debugger why two objects were not drawn together, turns thousands of calls into a few dozen.`,
    objectives: [
      'Count draw calls and changes of shader with the Stats window and the Frame Debugger, and find why two draws were not batched',
      'Choose between the SRP Batcher, the GPU Resident Drawer, static batching, GPU instancing, Sprite Atlases and combined meshes for a scene',
      'Draw thousands of copies of a mesh from a script, and know what to change instead when the GPU is the late processor'
    ],
    sections: [
      { type: 'text', title: "What a draw call costs", md: `To draw an object, the CPU tells the graphics card what to draw and how: the mesh, the shader, the material's textures and colours, and where the object stands. That request is a **draw call**. When the shader differs from the previous draw's, the CPU first switches the GPU over to the new one. This **change of render state** is the costliest part of the request, and the Stats window counts it as a **Set Pass Call**.

For a small object, the GPU usually draws faster than the CPU can prepare the call. So a scene of thousands of small objects can keep the render thread busy all frame while the graphics card waits for work. Two numbers set that cost:

- how many draw calls the frame makes;
- how many times the render state changes between them.

Every method in this lesson lowers one or both. They help only when the CPU is the late side, so find that out first, as in [the profiling lesson](#/concept/profiling-performance).` },
      { type: 'demo', title: "The CPU and the GPU over three frames", demo: 'dg-frame-cpu-gpu', md: `How the main thread, the render thread and the GPU share the work of a few frames: first when the CPU is late, then when the GPU is.` },
      { type: 'text', title: "Counting draws: Stats and the Frame Debugger", md: `Two windows show the draws of a frame.

- The **Statistics** window opens from the **Stats** button at the top right of the Game view. In Play mode its Hardware part shows the frame rate, the time of the whole frame (**Global Frametime**) and of the GPU's work (**GPU Frametime**), and how the CPU's time divides between the main thread and the render thread. Its Scene part gives the frame's **Draw Calls** and **Set Pass Calls**, with its triangles and vertices, and its **Draw Breakdowns** foldout shows how many of the draws went through the SRP Batcher, the GPU Resident Drawer (BRG/GRD), or neither.
- The **Frame Debugger** opens from **Window > Analysis > Frame Debugger**, or from its button in the Game view's bar. **Enable** freezes the game on one frame and lists every rendering event in order. Step through them with the slider or the arrows, and the Game view shows the picture as it was after each event. For a draw that the SRP Batcher could not join to the one before, the details give a **Batch cause**, such as a different shader.

The Profiler's Rendering module records the same counts frame after frame, so the worst moment of a level can be found in a recording.` },
      { type: 'image', title: "The Statistics window", src: 'assets/images/unity/rendering-performance-stats.png', alt: "The Game view in Play mode with 24 cubes in three colours, one for each of three shaders, and the Statistics window over it: FPS 302.4, Global Frametime 3.3 ms, GPU Frametime 2.1 ms, CPU Main Thread vs Render Thread 44.9% vs 55.1%, then Triangles 4.0k, Vertices 8.1k, Set Pass Calls 26 and Draw Calls 108 (102 instances), and under Draw Breakdowns, SRP Batcher 101 draw calls, BRG/GRD 0, Non-SRP Compatible 1 and Standard Instanced 0.", after: `A test scene of 24 cubes: the orange ones use the Lit shader, the blue ones Simple Lit and the green ones Unlit. The 108 draw calls are many more than the 25 objects, because URP draws an object more than once in a frame: for the shadows, for the depth and normals that the SSAO effect needs, and for the picture. Draw Breakdowns shows that 101 of them went through the SRP Batcher, and BRG/GRD counts those of the GPU Resident Drawer, which drew none here.` },
      { type: 'image', title: "The Frame Debugger at a broken batch", src: 'assets/images/unity/rendering-performance-frame-debugger.png', alt: "The Frame Debugger, enabled, at event 20. The event list on the left is open down to DrawOpaqueObjects and RenderLoop.DrawSRPBatcher, with six SRP Batch events, the second selected. The details on the right give Draw Calls 2, Vertices 48, Indices 72, the batch cause SRP: Node have different shaders., Meshes Cube, Pass ForwardLit and the shader Universal Render Pipeline/Simple Lit.", after: `The same scene with the Frame Debugger enabled. Under DrawOpaqueObjects, the SRP Batcher drew the 25 objects in six batches. Event 20, the second, draws two blue cubes with the Simple Lit shader, and its Batch cause says why it could not join the batch before it: that one used another shader. Every change of shader from one draw to the next starts a new batch, the count that the next section works through.` },
      { type: 'code', title: "Sorting draws by shader", md: `A scene of 300 objects in a simplified model: each object has a shader, a material and a mesh, and the objects come in the order the camera lists them. Count how often the shader and the material change from one draw to the next, then sort the draws and count again.`, code: `import random

random.seed(4)
materials = {"Lit": ["Stone", "Wood", "Metal"], "Simple Lit": ["Grass", "Leaves"], "Unlit": ["Glow"]}
meshes = ["crate", "barrel", "rock", "tree"]
draws = []
for i in range(300):                              # 300 objects, in the order the camera lists them
    shader = random.choice(list(materials))
    draws.append((shader, random.choice(materials[shader]), random.choice(meshes)))

def changes(draws):
    shader_changes = material_changes = 0
    before = (None, None, None)
    for shader, material, mesh in draws:
        if shader != before[0]:
            shader_changes += 1                   # a SetPass call: the GPU switches shader
        if material != before[1]:
            material_changes += 1                 # another material's properties to bind
        before = (shader, material, mesh)
    return shader_changes, material_changes

print("first three draws:", draws[:3])
print("as listed:        %d shader changes, %d material changes" % changes(draws))
grouped = sorted(draws)                           # by shader, then material, then mesh
print("sorted by shader: %d shader changes, %d material changes" % changes(grouped))
calls = 1 + sum(1 for a, b in zip(grouped, grouped[1:]) if a[1:] != b[1:])
print("one instanced call per material and mesh:", calls, "draw calls instead of", len(draws))`, after: `In the order they come, two draws in three switch shader: 199 SetPass calls for 300 objects. Sorted, the same objects need 3, one per shader, and 6 changes of material.

Unity sorts opaque objects for you, partly by shader and partly from front to back, so the order is not yours to fix. What you control is how many shaders, keyword combinations, materials and meshes the scene asks for: with instancing, these 300 objects are 24 draw calls, one for each material and mesh that appear together.`, predict: {"type":"mcq","q":"The 300 objects use 3 shaders, mixed at random. About how many times does the GPU switch shader while drawing them in this order?","options":["About 200","3","About 100","All 300"],"answer":0,"explain":"Each draw has a one in three chance of using the same shader as the one before, so about two draws in three switch: 199 here.","expect":["199 shader changes, 241 material changes"]} },
      { type: 'text', title: "Fewer and cheaper draw calls: when to pick each", md: `| Method | What it does | Pick it for |
| --- | --- | --- |
| **SRP Batcher** | keeps every material's data on the GPU, so draws that share a shader need no new render state; it makes draw calls cheaper, not fewer | every URP project: it is on by default in the URP Asset. Keep the shaders and their keyword combinations few; any number of materials is fine |
| **GPU Resident Drawer** | finds Mesh Renderers that share a mesh and a material, and draws them as instances: a few calls for hundreds of objects | 3D scenes full of repeated objects, such as forests, cities and rubble. It needs Unity 6, Forward+ or Deferred+, and a graphics API with compute shaders, so not OpenGL ES |
| **Static batching** | joins meshes that never move into larger meshes, drawn with fewer calls, at the price of extra memory for the joined copies | level geometry that never moves, when the GPU Resident Drawer is off: the two do not work together |
| **GPU instancing** | draws many copies of one mesh and one material in a single call | copies with no GameObject, drawn from a script with \`Graphics.RenderMeshInstanced\`, such as grass. For GameObjects in URP, the SRP Batcher takes precedence and the GPU Resident Drawer does this job |
| **Sprite Atlas** | packs many sprites into one texture, so that they share a material and draw together | 2D games: the sprites of a level, the parts of a character, the icons of a menu |
| **Fewer materials** | objects with the same material share its state; \`renderer.material\` gives an object its own copy, \`renderer.sharedMaterial\` does not | always: one material for objects that look alike, and one texture atlas for props that differ only in their picture |
| **Combined meshes** | \`Mesh.CombineMeshes\` merges meshes into one, by hand | geometry a script builds once, such as a chunk of voxels |

URP can also join tiny moving meshes on the CPU, **dynamic batching**, but Unity's manual no longer recommends it, except on low-end devices.

To turn on the GPU Resident Drawer:

1. In **Edit > Project Settings > Graphics**, set **BatchRendererGroup Variants**, under Shader Stripping, to **Keep All**.
2. In the URP Asset, keep the **SRP Batcher** on and set **GPU Resident Drawer** to **Instanced Drawing**.
3. Give the Universal Renderer the **Forward+** rendering path.

It skips renderers with a MaterialPropertyBlock, objects inside an Animator's hierarchy and a few other cases that the manual lists, and builds take longer.

A Sprite Atlas comes from **Assets > Create > 2D > Sprite Atlas**: drag the sprites, or their folder, into its **Objects for Packing** list, and **Pack Preview** shows the packed texture.` },
      { type: 'image', title: "The GPU Resident Drawer in the URP Asset", src: 'assets/images/unity/rendering-performance-gpu-resident-drawer.png', alt: "The Inspector of the URP Asset PC_RP with its Rendering section open: the Renderer List with PC_Renderer, Depth Texture and Opaque Texture ticked, Opaque Downsampling 2x Bilinear, Terrain Holes ticked, GPU Resident Drawer set to Instanced Drawing, Small-Mesh Screen-Percentage 0 and GPU Occlusion Culling ticked. Quality, Lighting, Shadows, Post-processing, Volumes and Adaptive Performance are folded below.", after: `The project's URP Asset, PC_RP, from the Settings folder. Once GPU Resident Drawer is set to Instanced Drawing, two settings appear under it: Small-Mesh Screen-Percentage, which culls objects that cover less of the screen than that share, and GPU Occlusion Culling, from [the next lesson](#/concept/lod-culling). If step 1 or step 3 is missing, a warning shows under them.

The SRP Batcher checkbox of step 2 is one of the section's advanced properties: choose **Advanced Properties** in the menu at the right of the Rendering header to show it.` },
      { type: 'image', title: "A Sprite Atlas, packed", src: 'assets/images/unity/rendering-performance-sprite-atlas.png', alt: "The Inspector of a Sprite Atlas named MenuIcons: Type Master, Include in Build ticked, Allow Rotation and Tight Packing ticked, Padding 4, sRGB ticked, Filter Mode Bilinear, Max Texture Size 2048, Format Automatic, Compression Normal Quality, the MenuIcons folder under Objects for Packing, and the Pack Preview button. At the bottom, the preview shows eight icons packed into one 256x256 texture, RGBA Compressed DXT5|BC3 sRGB, 64.0 KB.", after: `A Sprite Atlas with the folder MenuIcons, which holds eight icons, under Objects for Packing. After Pack Preview, the preview at the bottom shows the texture they were packed into, 256 by 256 pixels: the menu's icons now draw from one texture with one material, so they can share draw calls.` },
      { type: 'check', question: {"type":"mcq","q":"A 2D level draws 300 sprites cut from 40 separate image files, and the Frame Debugger shows a draw call for almost every sprite. What lets them draw together?","options":["Packing the sprites into a Sprite Atlas","Turning on the GPU Resident Drawer","Marking the sprites for static batching","A lower Render Scale"],"answer":0,"explain":"Sprites from different textures need different render state. In one atlas they share a texture and a material, so they can be drawn together."} },
      { type: 'demo', title: "Interactive: draw calls and batching", demo: 'batching', md: `Thirty-two objects in six materials and three shaders, with a wall along the bottom. Switch the methods on and off, and watch the draw calls and the changes of state.` },
      { type: 'code', title: "Thousands of blades of grass", lang: 'csharp', run: false, md: `GrassField draws 5,000 blades of grass with no GameObject for any of them: it keeps one matrix per blade, its position, turn and size, and asks for them in a few instanced calls each frame. The material needs **Enable GPU Instancing** ticked, under Advanced Options, or Unity stops with an error. One call draws at most 1023 copies, and 511 when the shader also receives each copy's inverse matrix, as it does by default, so the script draws in groups of 511. It reads no input.`, code: `using UnityEngine;

public class GrassField : MonoBehaviour
{
    [SerializeField] Mesh bladeMesh;
    [SerializeField] Material bladeMaterial;      // with Enable GPU Instancing ticked
    [SerializeField] int count = 5000;
    [SerializeField] float size = 40f;            // the side of the square field, in metres
    const int PerCall = 511;                      // the most one call draws with the default setup
    Matrix4x4[] blades;
    RenderParams renderParams;

    void Start()
    {
        renderParams = new RenderParams(bladeMaterial);
        blades = new Matrix4x4[count];
        Random.InitState(7);                      // the same field every time
        for (int i = 0; i < count; i++)
        {
            Vector3 position = transform.position + new Vector3(Random.Range(-0.5f, 0.5f) * size, 0f, Random.Range(-0.5f, 0.5f) * size);
            Quaternion turn = Quaternion.Euler(0f, Random.Range(0f, 360f), 0f);
            blades[i] = Matrix4x4.TRS(position, turn, Vector3.one * Random.Range(0.7f, 1.3f));
        }
    }

    void Update()
    {
        for (int start = 0; start < count; start += PerCall)          // 10 calls for 5,000 blades
            Graphics.RenderMeshInstanced(renderParams, bladeMesh, 0, blades, Mathf.Min(PerCall, count - start), start);
    }
}`, after: `Unity does not cull these copies one by one, so the whole field is drawn even when the camera looks away from it. A large field is split into patches, each drawn only when it is in view, as in [the next lesson](#/concept/lod-culling).` },
      { type: 'code', title: "A generated level, batched at run time", lang: 'csharp', run: false, md: `Objects marked **Batching Static** in the editor are batched when the scene is built. A level [generated when it loads](#/concept/procedural-maps) has no such chance, so LevelBatcher builds a maze of wall pieces from a prefab and then joins them with \`StaticBatchingUtility.Combine\`. The wall's mesh needs **Read/Write** enabled in its import settings for this to work. Afterwards the pieces cannot move one by one, but the Walls object can still move all of them together. It reads no input.`, code: `using UnityEngine;

public class LevelBatcher : MonoBehaviour
{
    [SerializeField] GameObject wallPrefab;       // a cube whose mesh has Read/Write enabled
    [SerializeField] int width = 24, depth = 16;

    void Start()
    {
        var walls = new GameObject("Walls");
        for (int x = 0; x < width; x++)
            for (int z = 0; z < depth; z++)
                if (x == 0 || z == 0 || x == width - 1 || z == depth - 1 || (x % 6 == 0 && z % 4 != 0))
                    Instantiate(wallPrefab, new Vector3(x, 0.5f, z), Quaternion.identity, walls.transform);
        StaticBatchingUtility.Combine(walls);     // 109 pieces of wall, joined into one mesh per material
    }
}` },
      { type: 'text', title: "When the GPU is the late one", md: `When the Highlights module marks the GPU, fewer draw calls change little: the GPU's time goes into pixels, and the fixes are in earlier lessons.

| What costs the GPU | What to change | Where |
| --- | --- | --- |
| Pixels: a high resolution and MSAA | a lower Render Scale, less MSAA | [URP](#/concept/urp-basics) |
| Overdraw: transparent layers drawn over each other | fewer and smaller particles and see-through UI panels | [particles](#/concept/particles) |
| Shadows: a shadow map for each light, cascade and cube face | a shorter shadow **Max Distance** in the URP Asset, fewer cascades, fewer lights that cast shadows | [lights and shadows](#/concept/lights-shadows) |
| Real-time lights | baked light for whatever never moves | [baked lighting](#/concept/global-illumination) |
| Full-screen effects | fewer effects, at lower quality | [post-processing](#/concept/post-processing) |
| Triangles that are too small to see | levels of detail and culling | [the next lesson](#/concept/lod-culling) |` },
      { type: 'check', question: {"type":"mcq","q":"A game is GPU-bound on a laptop. Which change is least likely to help?","options":["Turning on the GPU Resident Drawer","Lowering the Render Scale to 0.8","Shortening the shadows' Max Distance","Removing a full-screen blur"],"answer":0,"explain":"The GPU Resident Drawer saves the CPU the work of issuing draw calls. A GPU-bound frame needs less drawing work: fewer pixels, shadows or effects."} }
    ],
    when: `- Look at draw calls when the CPU is the late side and the render thread or the main thread's rendering work takes the frame.
- Keep the SRP Batcher on in every URP project, and the number of shaders and shader keyword combinations small.
- Turn on the GPU Resident Drawer for 3D scenes with many repeated Mesh Renderers; use static batching instead for level geometry when it is off.
- Pack the sprites of a 2D game that are drawn together into a Sprite Atlas.
- When the GPU is late instead, cut pixels, overdraw, shadows and effects: fewer draw calls will not help.`,
    pitfalls: `- Optimising draw calls in a game that is GPU-bound, or the other way round.
- Changing \`renderer.material\` on many objects: each gets its own copy of the material, which stays in memory and can no longer be instanced with the others.
- A MaterialPropertyBlock on renderers in URP, which takes them out of the SRP Batcher and the GPU Resident Drawer.
- Static batching on objects that move, or on a scene that uses the GPU Resident Drawer.
- Reading the Stats window in the Scene view or with the Editor's own windows open: check the Game view in Play mode, and confirm in a build.`,
    takeaways: [
      'A draw call costs the CPU time; a change of shader in between, a SetPass call, costs more.',
      'The SRP Batcher makes draw calls cheaper; the GPU Resident Drawer, static batching, instancing and Sprite Atlases make them fewer.',
      'The Frame Debugger shows every draw of a frame and why one could not join the one before.',
      'When the GPU is late, draw fewer pixels, less overdraw, fewer shadows and fewer effects instead.'
    ],
    quiz: [
      {"type":"mcq","q":"What does the SRP Batcher reduce?","options":["The cost of each draw call, by cutting changes of render state","The number of draw calls, by merging meshes","The number of triangles drawn","The memory that materials take"],"answer":0,"explain":"It keeps material data on the GPU, so draws that share a shader need no new render state. The number of draw calls stays the same."},
      {"type":"mcq","q":"A forest of 4,000 trees uses two tree meshes and one material, in a URP project with Forward+. Which method suits it best?","options":["The GPU Resident Drawer","A Sprite Atlas","Dynamic batching","Turning off the SRP Batcher"],"answer":0,"explain":"Many Mesh Renderers that share a mesh and a material are what the GPU Resident Drawer draws as instances: a few calls for the whole forest."},
      {"type":"tf","q":"Setting renderer.material.color on 200 enemies leaves them all sharing one material.","answer":false,"explain":"renderer.material gives each renderer its own copy. The 200 copies stay in memory and can no longer be instanced together; sharedMaterial changes the one material they all use."},
      {"type":"mcq","q":"Which window lists every draw of a frame in order and says why a draw could not join the one before it?","options":["The Frame Debugger","The Statistics window","The Console","The Lighting window"],"answer":0,"explain":"The Frame Debugger steps through a frozen frame event by event, and gives a Batch cause where the SRP Batcher had to start again."},
      {"type":"multi","q":"A game is GPU-bound. Which changes can shorten its frames? Select all that apply.","options":["Lowering the Render Scale","Shortening the shadows' Max Distance","Fewer large transparent particles","Caching GetComponent calls in Awake"],"answer":[0,1,2],"explain":"The first three cut the GPU's work in pixels, shadow maps and overdraw. Caching GetComponent saves CPU time, which a GPU-bound frame does not need."},
      {"type":"fill","q":"With instancing, how many draw calls does a run of 2,000 copies of one mesh and one material need, when one call draws at most 511?","answer":["4"],"explain":"2000 / 511 = 3.9, rounded up to 4 calls."}
    ],
    problems: [
      {
        id: 'count-batches',
        title: 'Counting the Draws of a Frame',
        difficulty: 'medium',
        prompt: `Write \`count_draws(draws, instancing=False, limit=511)\` for a simplified model of a frame. \`draws\` lists the objects in the order they are drawn, each as a tuple \`(shader, material, mesh)\`. Return a tuple \`(draw_calls, set_pass_calls)\`:

- \`set_pass_calls\`: how many draws use a different shader from the draw before them; the first draw counts as one.
- \`draw_calls\`: without instancing, one per draw. With instancing, draws next to each other with the same material and mesh form a group, and each group needs \`ceil(size / limit)\` draw calls, since one call draws at most \`limit\` copies.

Example: for \`[("Lit", "Stone", "rock"), ("Lit", "Stone", "rock"), ("Lit", "Wood", "rock"), ("Unlit", "Glow", "rock"), ("Lit", "Stone", "rock")]\`, \`count_draws(draws)\` returns \`(5, 3)\`, and \`count_draws(draws, instancing=True)\` returns \`(4, 3)\`: the first two stone rocks share a call, and the last one is not next to them.`,
        starter: `def count_draws(draws, instancing=False, limit=511):
    shaders = set(d[0] for d in draws)
    return (len(draws), len(shaders))      # as if every shader were switched to only once`,
        solution: `import math
from itertools import groupby

def count_draws(draws, instancing=False, limit=511):
    set_pass = sum(1 for i, d in enumerate(draws) if i == 0 or d[0] != draws[i - 1][0])
    if not instancing:
        return (len(draws), set_pass)
    calls = 0
    for _, group in groupby(draws, key=lambda d: (d[1], d[2])):
        calls += math.ceil(len(list(group)) / limit)
    return (calls, set_pass)`,
        hints: ['A draw starts a new shader when draws[i][0] != draws[i - 1][0], or when it is the first draw.', 'itertools.groupby(draws, key=lambda d: (d[1], d[2])) gives the runs of draws next to each other with the same material and mesh.', 'math.ceil(n / limit) is the number of calls a run of n copies needs.'],
        explain: `This is how the Frame Debugger's list reads: every new shader costs a SetPass call, and instancing joins only draws with the same mesh and material. Unity sorts opaque objects so that such draws sit together, and the GPU Resident Drawer gathers them for you. What you control is how many different shaders, materials and meshes a scene asks for.`,
        tests: [
          { call: 'count_draws([("Lit", "Stone", "rock"), ("Lit", "Stone", "rock"), ("Lit", "Wood", "rock"), ("Unlit", "Glow", "rock"), ("Lit", "Stone", "rock")])', expect: '(5, 3)' },
          { call: 'count_draws([("Lit", "Stone", "rock"), ("Lit", "Stone", "rock"), ("Lit", "Wood", "rock"), ("Unlit", "Glow", "rock"), ("Lit", "Stone", "rock")], instancing=True)', expect: '(4, 3)' },
          { call: 'count_draws([])', expect: '(0, 0)' },
          { name: 'more copies than one call draws', call: 'count_draws([("Lit", "Grass", "blade")] * 1200, instancing=True)', expect: '(3, 1)', hidden: true },
          { name: 'a larger limit', call: 'count_draws([("Lit", "Grass", "blade")] * 1200, True, 1023)', expect: '(2, 1)', hidden: true },
          { name: 'shaders that alternate', call: 'count_draws([("Lit", "Stone", "rock"), ("Unlit", "Glow", "rock")] * 4, instancing=True)', expect: '(8, 8)', hidden: true },
          { name: 'one material, two meshes', call: 'count_draws([("Lit", "Wood", "crate")] * 3 + [("Lit", "Wood", "barrel")] * 2 + [("Lit", "Wood", "crate")], instancing=True)', expect: '(3, 1)', hidden: true }
        ]
      }
    ],
    refs: [
      { title: 'Choose a method for optimizing draw calls (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/optimizing-draw-calls-choose-method.html' },
      { title: 'Scriptable Render Pipeline Batcher (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/SRPBatcher.html' },
      { title: 'Enable the GPU Resident Drawer in URP (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/urp/gpu-resident-drawer.html' },
      { title: 'Rendering Statistics window reference (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/RenderingStatistics.html' },
      { title: 'Frame Debugger window reference (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/frame-debugger-window.html' },
      { title: 'Static batching (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/static-batching.html' },
      { title: 'GPU instancing (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/GPUInstancing.html' },
      { title: 'Graphics.RenderMeshInstanced (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/Graphics.RenderMeshInstanced.html' },
      { title: 'StaticBatchingUtility.Combine (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/StaticBatchingUtility.Combine.html' },
      { title: 'Sprite atlases (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/sprite/atlas/atlas-landing.html' }
    ]
  },
  // =====================================================================================
  {
    id: 'lod-culling',
    branch: 'gfx',
    title: 'Drawing Less: Culling and Levels of Detail',
    short: 'Culling and LOD',
    level: 2,
    minutes: 50,
    prereqs: ['rendering-performance'],
    softPrereqs: ['global-illumination'],
    tags: ['culling', 'frustum culling', 'far clipping plane', 'layerCullDistances', 'occlusion culling', 'Occluder Static', 'Occludee Static', 'Dynamic Occlusion', 'Occlusion Portal', 'GPU occlusion culling', 'level of detail', 'LOD', 'LOD Group', 'Fade Mode', 'cross-fade', 'LOD Bias', 'Maximum LOD Level', 'Mesh LOD', 'Generate Mesh LODs', 'Mesh LOD Threshold', 'impostor', 'billboard', 'fog', 'triangles', 'bounds'],
    summary: 'Unity already skips what lies outside the camera\'s view. Add the rest: shorter distances for small props, occlusion culling for what is behind walls, baked or on the GPU, and levels of detail with LOD Groups, Mesh LOD and impostors. Compute which level a tree shows from its distance, and see how fog and pictures hide where detail ends.',
    why: `Most of what a 3D level holds is behind the camera, behind a wall, or so far away that it covers a few pixels. Drawn in full, it costs the CPU its draw calls and the GPU its triangles and shadows, for nothing on screen.

**Culling** skips what cannot be seen. **Levels of detail** draw far objects with fewer triangles. Together they let a level be far larger than what one frame could draw in full.`,
    objectives: [
      'Choose between frustum culling, distances per layer, and occlusion culling, baked or on the GPU, for a scene',
      'Compute which level of a LOD Group an object shows from its size, its distance and the camera, and set up LOD Groups, Mesh LOD and impostors',
      'Hide where objects stop being drawn, with fog, cross-fades and pictures in the distance'
    ],
    sections: [
      { type: 'text', title: "Three ways to skip what cannot be seen", md: `A camera sees a pyramid with its tip cut off, between its near and far clipping planes: the **frustum**. Every frame, Unity checks each renderer's bounding box against it and skips those wholly outside. This **frustum culling** is always on and needs nothing from you. It leaves two kinds of waste: objects so far away that they cover a few pixels, and objects inside the frustum but hidden behind a wall.

| Method | What it skips | Pick it for | What it costs |
| --- | --- | --- | --- |
| **Frustum culling** | renderers whose bounds lie outside the camera's view | every project: it is always on | nothing to set up |
| **Far plane and distances per layer** | everything beyond the camera's **Far** clipping plane; on layers you choose, everything beyond a shorter distance | large outdoor levels; small props, grass and debris that can vanish early | objects pop out of view at the distance, so hide the edge |
| **Baked occlusion culling** | objects hidden behind walls and other large objects that never move | indoor levels, towns, any level whose walls never move | a bake, and data saved with the scene; objects that move can be hidden but cannot hide anything |
| **GPU occlusion culling** | objects hidden behind anything drawn, moving or not | Unity 6 projects with the GPU Resident Drawer, levels that change while the game runs | no bake, but it needs the GPU Resident Drawer, and some GPU time each frame |

With the GPU Resident Drawer on, its **Small-Mesh Screen-Percentage** also skips meshes that cover less than that share of the screen, unless they are in a LOD Group.` },
      { type: 'demo', title: "Interactive: what the camera skips", demo: 'culling-view', md: `A level seen from above. Move and turn the camera, then switch the ways of culling on, and watch the objects drawn and the triangles they cost.` },
      { type: 'check', question: {"type":"mcq","q":"A camera walks down streets between tall buildings that never move, and most of the town is hidden behind them. Which method saves the most?","options":["Baked occlusion culling","A shorter distance for the Small Props layer","Frustum culling, by turning it on","A higher LOD Bias"],"answer":0,"explain":"The buildings hide most of the town and never move, which is what a bake is for. Frustum culling is already on, and a higher LOD Bias draws more detail, not less."} },
      { type: 'code', title: "A distance for each layer", lang: 'csharp', run: false, md: `Small props, grass and debris can stop being drawn long before the horizon. \\\`Camera.layerCullDistances\\\` takes 32 distances, one per layer, where 0 keeps the camera's Far plane. LayerDistances, on the camera, sets two of them. The layers Small Props and Grass must exist in **Edit > Project Settings > Tags and Layers**, with the objects on them. It reads no input.`, code: `using UnityEngine;

[RequireComponent(typeof(Camera))]
public class LayerDistances : MonoBehaviour
{
    [SerializeField] float propsDistance = 40f;       // metres, for the Small Props layer
    [SerializeField] float grassDistance = 60f;       // metres, for the Grass layer

    void Start()
    {
        var distances = new float[32];                // one per layer; 0 keeps the camera's Far plane
        distances[LayerMask.NameToLayer("Small Props")] = propsDistance;
        distances[LayerMask.NameToLayer("Grass")] = grassDistance;
        GetComponent<Camera>().layerCullDistances = distances;
    }
}`, after: `Objects pop out of view at these distances. Put them where the props are a few pixels tall, or hide the edge, as in the last section.` },
      { type: 'text', title: "Occlusion culling, baked or on the GPU", md: `**Baked occlusion culling** works out ahead of time which parts of the level can be seen from where:

1. Select the walls, floors and large objects that never move. In the Inspector, open the **Static Editor Flags** drop-down, next to the Static checkbox, and tick **Occluder Static**, for objects that hide others, and **Occludee Static**, for objects that can be hidden. A wall is usually both; a small prop that hides nothing is only Occludee Static.
2. Check that the camera's **Occlusion Culling** property is on. It is by default.
3. Open **Window > Rendering > Occlusion Culling**. In the **Bake** tab, **Smallest Occluder** is the size, in metres, of the smallest object that can hide others, and **Smallest Hole** is the smallest gap the camera can see through. Smaller values are more precise and make more data. Click **Bake**.
4. Leave the window open and select the camera: the **Visualization** tab shows in the Scene view what the camera would draw from where it stands.

Objects that move are not in the bake. They can still be hidden behind the baked walls, as long as their renderer's **Dynamic Occlusion** is on, which it is by default, but they cannot hide anything. A door that opens and closes gets an **Occlusion Portal** component, whose \\\`open\\\` property a script sets.

**GPU occlusion culling** needs no bake. The GPU tests each object against the depth of what was drawn in this frame and the last one, so walls that move, or that a level generator built, hide what is behind them too. In URP:

1. Turn on the GPU Resident Drawer, as in [the previous lesson](#/concept/rendering-performance).
2. In the URP Asset, under **GPU Resident Drawer**, tick **GPU Occlusion Culling**.

It pays off when many objects, especially detailed ones, are hidden. In a scene where little is hidden, the GPU's extra work can make frames slower, so measure with the Profiler before and after.` },
      { type: 'image', title: "The Occlusion Culling window after a bake", src: 'assets/images/unity/lod-culling-occlusion-bake.png', alt: "The Scene view in perspective above a test town of 35 box houses behind a long low wall, with the blue outlines of the baked view volumes over it, and the Occlusion window docked beside the Inspector at its Bake tab: Set default parameters, Smallest Occluder 2, Smallest Hole 0.25 and Backface Threshold 100. An overlay at the bottom right of the Scene view reads Occlusion Culling, Edit, View Volumes.", after: `A test town baked with Smallest Occluder 2 and Smallest Hole 0.25. While the window is open, an Occlusion Culling overlay appears in the Scene view. In its Edit mode, with View Volumes ticked, the blue outlines show the space the bake divided into cells, each with a list of the objects that can be seen from inside it. The window's Object tab sets the flags of the selected objects, and its Visualization tab is the one in step 4.` },
      { type: 'image', title: "GPU Occlusion Culling in the URP Asset", src: 'assets/images/unity/rendering-performance-gpu-resident-drawer.png', alt: "The Rendering section of the URP Asset PC_RP: GPU Resident Drawer set to Instanced Drawing, and below it Small-Mesh Screen-Percentage 0 and GPU Occlusion Culling, ticked.", after: `GPU Occlusion Culling appears in the URP Asset only once GPU Resident Drawer is set to Instanced Drawing, as in [faster rendering](#/concept/rendering-performance).` },
      { type: 'text', title: "Levels of detail", md: `A tree 300 metres away covers a few pixels, but drawn in full it costs as many triangles as one beside the camera. **Levels of detail** swap in simpler versions as an object gets smaller on screen.

A **LOD Group** component, from **Add Component > Rendering > LOD Group**, holds the levels. Its bar shows LOD 0, LOD 1, LOD 2 and Culled. Each level lists its renderers, usually children of the object, and its **Transition (% Screen Size)**: the share of the screen's height the object must fill for that level to be drawn. Below the last level, the object is culled.

- **Fade Mode** sets how one level gives way to the next. **None** swaps at once, which can pop. **Cross Fade** blends the two, with a dither in URP, once **LOD Cross Fade** is on in the URP Asset. Tick **Animate Cross-fading** to blend over a fixed time after the change.
- In **Edit > Project Settings > Quality**, **LOD Bias** scales every object's share of the screen. At 2, a change set at 50% happens at 25%, so detail lasts twice as far. **Maximum LOD Level** at 1 never draws LOD 0, a setting for low-end devices; when every quality level does so, Unity leaves those meshes out of the build.

**Mesh LOD**, in Unity 6.2 and later, makes the levels for you. Select a model, tick **Generate Mesh LODs** in the **Mesh LODs** section of its import settings, and click **Apply**. Unity simplifies the mesh on import and keeps every level in the same mesh, with no new GameObjects. **Mesh LOD Threshold**, in the Quality settings, sets for the whole project how soon simpler levels are used, and a Mesh Renderer can adjust it for itself.

Mesh LOD has limits:

- Static batching, GPU instancing and the Particle System always draw LOD 0.
- Cross-fading needs the GPU Resident Drawer.
- The generator ignores skin weights, so check skinned characters as they move.
- Unity does not recommend combining it with a LOD Group.

An **impostor** is a picture of an object, on a flat card that turns to face the camera, or on a few crossed cards. As the last level of a tree or a building, it costs two triangles. SpeedTree models can come with one, and trees painted on a Terrain switch to pictures beyond a distance set in the Terrain's settings.

| Pick | When |
| --- | --- |
| a LOD Group | hand-made levels, levels with other materials, or a picture as the last level |
| Mesh LOD | any detailed mesh with no hand-made levels |
| an impostor | the farthest level of trees, buildings and crowds |` },
      { type: 'image', title: "A LOD Group and its bar", src: 'assets/images/unity/lod-culling-lod-group.png', alt: "The Scene view with a simple tree, a green sphere on a brown trunk, labelled LOD 0, and the Inspector of Tree with its LOD Group: Fade Mode None, a bar divided into LOD 0 from 100%, LOD 1 from 50%, LOD 2 from 20% and Culled below 5%, a camera marker at 75%, a note that the active LOD bias is 2.0, Object Size 4.5, and the three levels with 848, 24 and 2 triangles.", after: `A test tree made of primitives. LOD 0 is a sphere on a cylinder, 848 triangles; LOD 1 is two boxes, 24 triangles; LOD 2 is a flat card of 2 triangles, the shape an impostor uses. The camera icon above the bar marks how much of the screen the tree fills from the Scene view's camera, so LOD 0 is drawn, as the label in the Scene view says. Drag the icon along the bar to preview the other levels, or drag the edge between two levels to change a Transition value. The note under the bar is the LOD Bias of 2 from the Quality settings.` },
      { type: 'image', title: "Generate Mesh LODs in the import settings", src: 'assets/images/unity/lod-culling-mesh-lods.png', alt: "The import settings of a model named Rock at the Model tab: under Scene, Scale Factor 1 and Convert Units ticked; under Meshes, Mesh Compression Off and Optimize Mesh Everything; and under Mesh LODs, Generate Mesh LODs ticked, with a note that the quality of the simplified meshes depends on the original mesh, and the options Discard Odd Levels and Limit LODs.", after: `A rock model from the project, with Generate Mesh LODs ticked and applied. The note under the tick warns that the simplified levels are only as good as the original mesh allows, so look at them before relying on them. Limit LODs caps how many levels Unity makes.` },
      { type: 'code', title: "Which level a tree shows", md: `A LOD Group measures how much of the screen's height an object fills:

$$ h = (s × b) / (2 × d × tan(θ / 2)) $$
:::where
h — the share of the screen's height the object fills: 1 is the whole height
s — the object's size: the LOD Group's Object Size, in metres, times its largest scale
b — the LOD Bias, in the Quality settings
d — the distance from the camera to the object, in metres
θ — the camera's vertical Field of View
:::

Ten trees, each 8 metres tall, stand at different distances from a camera with a field of view of 60 degrees. Each draws the first level whose transition it reaches: LOD 0 down to 40% of the screen's height, LOD 1 down to 15%, then a picture down to 1%.`, code: `import math

def screen_share(size, distance, fov=60, bias=1.0):
    # the share of the screen's height an object fills, as a LOD Group measures it
    return size * 0.5 / (distance * math.tan(math.radians(fov) / 2)) * bias

levels = [(0.40, "LOD 0", 5000), (0.15, "LOD 1", 1200), (0.01, "LOD 2, a picture", 2)]

def pick(share):
    for transition, name, triangles in levels:
        if share >= transition:
            return name, triangles
    return "culled", 0

total = 0
for distance in (8, 12, 16, 20, 30, 45, 60, 100, 300, 800):      # ten trees, each 8 m tall
    share = screen_share(8, distance)
    name, triangles = pick(share)
    total += triangles
    print("%3d m: fills %5.1f%% of the screen's height: %-16s %4d triangles" % (distance, share * 100, name, triangles))

print("all ten:", total, "triangles, against", 10 * 5000, "without levels of detail")
change = 8 * 0.5 / (0.40 * math.tan(math.radians(60) / 2))
print("LOD 0 gives way to LOD 1 at %.1f m" % change)
print("with a LOD Bias of 2, at %.1f m" % (change * 2))`, after: `The ten trees cost 18,606 triangles instead of 50,000, and the farthest is culled. The share halves each time the distance doubles, so the levels change at 17.3 and 46.2 metres. A LOD Bias of 2 doubles both distances, and a narrower field of view, which magnifies, moves them further still.`, predict: {"type":"mcq","q":"LOD 0 is drawn while the 8-metre tree fills at least 40% of the screen's height, with a field of view of 60 degrees. About how far away does it give way to LOD 1?","options":["About 17 m","About 40 m","About 8 m","About 100 m"],"answer":0,"explain":"h = 8 / (2 × d × tan 30°) = 6.93 / d, which is 0.4 at d = 17.3 m.","expect":["LOD 0 gives way to LOD 1 at 17.3 m"]} },
      { type: 'chart', title: "Triangles against the far plane", md: `A forest seen by the same camera, with a tree every 10 metres, as the Far plane moves out from 50 to 600 metres. Without levels of detail, every tree in view costs 5,000 triangles. With them, each tree picks its level as in the sample above. The scale is logarithmic: each step up is ten times more.`, after: `Moving the far plane from 50 to 600 metres puts 120 times as many trees in view, from 31 to 3,739. Without levels of detail, the triangles follow, to 18.7 million. With them, they grow from 35,422 to 42,222, because almost all of the new trees are pictures. The trees near the camera set the cost, so the far plane can sit much further out.`, chart: {"kind":"line","x":[50,100,150,200,250,300,350,400,450,500,550,600],"yLog":true,"series":[{"name":"Without levels of detail","y":[155000,570000,1230000,2105000,3265000,4710000,6420000,8305000,10535000,12980000,15720000,18695000]},{"name":"With levels of detail","y":[35422,35588,35852,36202,36666,37244,37928,38682,39574,40538,41440,42222]}],"xLabel":"Far clipping plane (m)","yLabel":"Triangles drawn"} },
      { type: 'code', title: "A LOD Group built from a script", lang: 'csharp', run: false, md: `A LOD Group is usually set up in the Inspector. For an object put together while the game runs, such as a generated building, TreeLevels builds one from three child renderers when the object wakes. It reads no input.`, code: `using UnityEngine;

public class TreeLevels : MonoBehaviour
{
    [SerializeField] Renderer detailed, simple, picture;      // three children of this tree

    void Awake()
    {
        var group = gameObject.AddComponent<LODGroup>();
        group.SetLODs(new LOD[]
        {
            new LOD(0.40f, new[] { detailed }),       // drawn while the tree fills at least 40% of the screen's height
            new LOD(0.15f, new[] { simple }),
            new LOD(0.01f, new[] { picture })         // below 1%, the tree is culled
        });
        group.fadeMode = LODFadeMode.CrossFade;       // also needs LOD Cross Fade in the URP Asset
        group.animateCrossFading = true;
        group.RecalculateBounds();
    }
}` },
      { type: 'check', question: {"type":"mcq","q":"Players notice trees changing suddenly from one model to the next as they walk. Which change softens it?","options":["Set the LOD Group's Fade Mode to Cross Fade, with LOD Cross Fade on in the URP Asset","Lower the LOD Bias","Mark the trees Occludee Static","Set Maximum LOD Level to 1"],"answer":0,"explain":"Cross Fade blends the two levels during the change instead of swapping them in one frame. A lower LOD Bias moves the changes closer, where they show more."} },
      { type: 'text', title: "Unrealistic on purpose", md: `Players do not measure what is far away, so a game can skip a lot of it:

- **Fog** hides where the world stops being drawn. In **Window > Rendering > Lighting**, Environment tab, under Other Settings, tick **Fog**, give it the colour of the sky, and in Linear mode set its **End** just before the far plane. Objects fade into the haze before they are cut off, so the far plane can come closer.
- **Pictures in the distance.** Nobody inspects a tree 300 metres away, and a picture of it passes for the real thing.
- **Shadows end early.** Past the shadows' **Max Distance** in the URP Asset, 50 metres by default, objects cast no shadow, and few players notice, as in [lights and shadows](#/concept/lights-shadows).
- **Far animations update less often.** A character 50 metres away can animate at a quarter of the frame rate, and one off screen need not animate at all, as in [the next lesson](#/concept/cpu-costs).
- **Fade, never pop.** Objects that fade in at the edge of the view are not noticed. Objects that pop in always are.` }
    ],
    when: `- Frustum culling is always on: just keep each renderer's bounds around what it draws.
- Give small props, grass and debris a shorter distance than the far plane in large outdoor levels.
- Bake occlusion culling for indoor levels, towns and any level whose walls never move; turn on GPU occlusion culling in Unity 6 projects that use the GPU Resident Drawer.
- Add levels of detail to detailed models that are often seen from far away: a LOD Group for hand-made levels or a picture as the last one, Mesh LOD for any other detailed mesh.
- In a small scene that already fits its frame budget, none of this is needed.`,
    pitfalls: `- Marking objects that move as Occluder Static or Occludee Static: the baked data no longer matches the level, and objects vanish while in view.
- Moving walls after the bake without baking again.
- A far plane that cuts off the horizon with nothing to hide the edge, such as fog.
- Levels of detail whose shapes differ too much, so every change pops; baked occlusion also judges a static occluder by its LOD 0.
- Mesh LOD on skinned characters without checking how they bend, since the generator ignores skin weights.
- A mesh that a shader or an animation moves outside its bounds: it is culled while still on screen, at the edge of the view.`,
    takeaways: [
      'Frustum culling is always on; the far plane and the distances per layer cut what is far away.',
      'Baked occlusion culling suits walls that never move; GPU occlusion culling needs no bake but needs the GPU Resident Drawer.',
      'A LOD Group picks a level from the share of the screen\'s height an object fills, which depends on its size, its distance, the field of view and the LOD Bias.',
      'Fog, cross-fades and pictures in the distance hide where detail ends.'
    ],
    quiz: [
      {"type":"mcq","q":"Which way of culling is always on, with nothing to set up?","options":["Frustum culling","Baked occlusion culling","GPU occlusion culling","Distances per layer"],"answer":0,"explain":"Every camera skips the renderers whose bounds lie outside its view. The other three are set up by you."},
      {"type":"mcq","q":"A level of corridors, whose walls never move, draws the rooms behind its walls. What skips them?","options":["Baked occlusion culling, with the walls marked Occluder Static","A higher LOD Bias","A Sprite Atlas","A shorter Shadow Distance"],"answer":0,"explain":"Walls that never move are what a bake is for: it stores which rooms can be seen from where."},
      {"type":"tf","q":"With baked occlusion culling, a truck that drives through the level hides the objects behind it.","answer":false,"explain":"Only static occluders are in the baked data. A moving truck can be hidden by the baked walls, but it hides nothing. GPU occlusion culling, which tests against the depth of what was drawn, has no such limit."},
      {"type":"fill","q":"With a LOD Bias of 2, a level set to change when the object fills 50% of the screen's height changes when it fills what percentage? Give a number.","answer":["25","25%"],"explain":"The bias doubles every object's share of the screen, so the change comes when the real share is 50 / 2 = 25%."},
      {"type":"mcq","q":"How do you give a detailed model levels of detail with Mesh LOD?","options":["Tick Generate Mesh LODs in its import settings and click Apply","Add a LOD Group and model each level by hand","Mark it Batching Static","Raise the camera's Far plane"],"answer":0,"explain":"Mesh LOD simplifies the mesh on import and keeps the levels in the same mesh, with no LOD Group."},
      {"type":"multi","q":"Which of these hide the place where objects stop being drawn? Select all that apply.","options":["Fog that thickens before the far plane","Cross Fade between levels of detail","A picture as the last level of detail","A narrower Field of View"],"answer":[0,1,2],"explain":"Fog, a cross-fade and a picture all make the change hard to see. A narrower field of view magnifies the scene, so objects keep their detail longer, but it hides no edge."}
    ],
    problems: [
      {
        id: 'lod-level',
        title: 'Which Level of Detail Is Drawn',
        difficulty: 'easy',
        prompt: `Write \`lod_level(size, distance, transitions, fov=60, bias=1.0)\`, which returns the level a LOD Group draws, as a LOD Group decides it.

- The object fills \`size * 0.5 / (distance * tan(fov / 2)) * bias\` of the screen's height, with \`fov\` the camera's vertical field of view in degrees.
- \`transitions\` lists each level's Transition (% Screen Size) as a fraction, from LOD 0 down, such as \`[0.4, 0.15, 0.01]\`. A level is drawn while the object fills at least its transition.
- Return the index of the first level whose transition the object reaches, or \`-1\` when it is smaller than the last one and the object is culled.

Example: an 8-metre tree 20 metres away fills 34.6% of the screen's height, so \`lod_level(8, 20, [0.4, 0.15, 0.01])\` returns \`1\`.`,
        starter: `def lod_level(size, distance, transitions, fov=60, bias=1.0):
    share = size / distance                    # not yet the share of the screen's height
    for level, transition in enumerate(transitions):
        if share >= transition:
            return level
    return -1`,
        solution: `import math

def lod_level(size, distance, transitions, fov=60, bias=1.0):
    share = size * 0.5 / (distance * math.tan(math.radians(fov) / 2)) * bias
    for level, transition in enumerate(transitions):
        if share >= transition:
            return level
    return -1`,
        hints: ['math.tan takes radians: math.radians(fov) / 2 is half the field of view.', 'Multiply by the bias last: a LOD Bias of 2 makes every object count as twice as large.', 'Return -1 only after the loop, when no transition was reached.'],
        explain: `The share of the screen's height shrinks in proportion to the distance, so a tree that changes level at 17.3 metres changes at 34.6 metres with a LOD Bias of 2, and further still with a narrower field of view, which magnifies. This is why levels are set as a share of the screen and not in metres: the same LOD Group works for a wide camera and for a zoomed one.`,
        tests: [
          { call: 'lod_level(8, 10, [0.4, 0.15, 0.01])', expect: '0' },
          { call: 'lod_level(8, 20, [0.4, 0.15, 0.01])', expect: '1' },
          { call: 'lod_level(8, 100, [0.4, 0.15, 0.01])', expect: '2' },
          { call: 'lod_level(8, 1000, [0.4, 0.15, 0.01])', expect: '-1' },
          { name: 'a LOD Bias of 2', call: 'lod_level(8, 20, [0.4, 0.15, 0.01], bias=2)', expect: '0', hidden: true },
          { name: 'a narrower field of view', call: 'lod_level(8, 30, [0.4, 0.15, 0.01], fov=30)', expect: '0', hidden: true },
          { name: 'one level, then culled', call: '[lod_level(4, 50, [0.05]), lod_level(4, 100, [0.05])]', expect: '[0, -1]', hidden: true }
        ]
      }
    ],
    refs: [
      { title: 'Occlusion culling (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/OcclusionCulling.html' },
      { title: 'Set up a scene for occlusion culling (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/occlusion-culling-getting-started.html' },
      { title: 'Cull moving GameObjects (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/occlusion-culling-dynamic-gameobjects.html' },
      { title: 'Enable GPU occlusion culling in URP (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/urp/gpu-culling.html' },
      { title: 'LOD Group component reference (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/class-LODGroup.html' },
      { title: 'Make LOD transitions smooth in LOD Group (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/lod/lod-transitions-lod-group.html' },
      { title: 'Introduction to Mesh LOD (Unity Manual)', url: 'https://docs.unity3d.com/6000.4/Documentation/Manual/lod/mesh-lod-introduction.html' },
      { title: 'Camera.layerCullDistances (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/Camera-layerCullDistances.html' },
      { title: 'LODGroup.SetLODs (Unity scripting reference)', url: 'https://docs.unity3d.com/6000.4/Documentation/ScriptReference/LODGroup.SetLODs.html' }
    ]
  }
  ]);
})(typeof globalThis !== 'undefined' ? globalThis : window);
