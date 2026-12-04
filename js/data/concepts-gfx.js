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
  }
  ]);
})(typeof globalThis !== 'undefined' ? globalThis : window);
