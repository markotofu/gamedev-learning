/* Extra quiz questions for the Graphics lessons, seen only in custom quizzes (#/quiz). See js/data/bank-start.js. */
(function (global) {
  const MLA = (global.MLA = global.MLA || {});
  MLA.data = MLA.data || {};
  MLA.data.quizBank = MLA.data.quizBank || {};
  Object.assign(MLA.data.quizBank, {
    'urp-basics': [
      { type: 'mcq', q: "A project's materials all turn pink after it moves to URP. What is the usual cause?",
        options: ["Their shaders were written for the Built-in pipeline", "The textures are too large", "The Render Scale is below 1", "The camera has HDR on"], answer: 0,
        explain: "Pink means the shader cannot run in the active pipeline; convert the materials to URP shaders." },
      { type: 'fill', q: "A game runs at 2560 × 1440 with a Render Scale of 0.5. How many pixels wide is the image it renders before upscaling?", answer: ["1280"],
        explain: "2560 × 0.5 = 1280." },
      { type: 'tf', q: "The Forward rendering path in URP allows up to 9 realtime lights per object.", answer: true,
        explain: "Forward+ and Deferred remove that per-object limit." },
      { type: 'mcq', q: "Which step draws the scene from each shadow-casting light's point of view?",
        options: ["Rendering the shadow maps", "Culling", "Drawing the skybox", "Post-processing"], answer: 0,
        explain: "A shadow map stores the depth seen from the light; the main pass then tests each pixel against it." }
    ],
    'materials-shaders': [
      { type: 'fill', q: "Light arrives straight along a surface's normal. What is the Lambert diffuse factor?", answer: ["1", "1.0"],
        explain: "cos(0°) = 1: the surface faces the light head on." },
      { type: 'mcq', q: "Which Lit input should be 1 for bare metal?",
        options: ["Metallic", "Smoothness", "Occlusion", "Emission"], answer: 0,
        explain: "Metallic 1 makes the surface reflect its surroundings tinted by its base colour." },
      { type: 'tf', q: "renderer.sharedMaterial gives one renderer its own copy of the material.", answer: false,
        explain: "sharedMaterial is the shared asset; renderer.material makes the copy." },
      { type: 'mcq', q: "What does a normal map add to a surface?",
        options: ["Small bumps and grooves that catch the light, without extra geometry", "Transparency", "A second colour", "Collision"], answer: 0,
        explain: "It bends the normal at each pixel, so lighting shows detail the mesh does not have." }
    ],
    'lights-shadows': [
      { type: 'fill', q: "A light follows the inverse-square law. What fraction of the light at 1 m reaches a surface 2 m away? Give a decimal.", answer: ["0.25", ".25"],
        explain: "1 / 2² = 0.25." },
      { type: 'mcq', q: "Why does a shadow-casting point light cost about as much as six spot lights?",
        options: ["It renders a shadow map for each face of a cube around it", "It has six times the Range", "It casts six shadows on every object", "It uses six cascades"], answer: 0,
        explain: "A point light shines in every direction, so its shadow map is a cube of six views." },
      { type: 'tf', q: "Raising the Normal Bias as high as it goes is a safe way to remove shadow acne.", answer: false,
        explain: "Too much bias detaches shadows from the objects that cast them; raise it only until the stripes go." },
      { type: 'mcq', q: "Which setting splits a directional light's shadow distance so that nearby shadows get more detail?",
        options: ["Cascade Count", "Soft Shadows", "Culling Mask", "Indirect Multiplier"], answer: 0,
        explain: "Each cascade covers a range of distances with its own part of the shadow map." }
    ],
    'global-illumination': [
      { type: 'mcq', q: "What does a Mixed light bake?",
        options: ["Its indirect light; its direct light stays real-time", "Its direct light only", "Nothing", "Its reflections"], answer: 0,
        explain: "Mixed lights bake their bounce light, and light and shadow moving objects in real time." },
      { type: 'fill', q: "In an idealised closed room whose walls reflect half the light, how many times the direct light does a surface get with every bounce counted?", answer: ["2", "2.0"],
        explain: "1 / (1 − 0.5) = 2." },
      { type: 'tf', q: "Adaptive Probe Volumes let each pixel blend the eight probes around it.", answer: true,
        explain: "Light Probe Groups give each object one blend; APV blends per pixel." },
      { type: 'mcq', q: "Which setting makes a reflection probe's reflections line up with the walls of a room?",
        options: ["Box Projection", "Lightmap Resolution", "Culling Mask", "Max Distance"], answer: 0,
        explain: "Box Projection treats the probe's box as the room, instead of reflecting the room as if it were infinitely far away." }
    ],
    'particles': [
      { type: 'fill', q: "An emitter makes 30 particles per second, each living 0.5 s. How many are alive once it has settled?", answer: ["15"],
        explain: "30 × 0.5 = 15." },
      { type: 'mcq', q: "Which module makes particles fade out as they age?",
        options: ["Color over Lifetime", "Emission", "Shape", "Collision"], answer: 0,
        explain: "Color over Lifetime changes each particle's colour and alpha across its lifetime." },
      { type: 'tf', q: "A burst of 30 particles every second, each living 1.5 s, never has more than 30 particles alive.", answer: false,
        explain: "Each burst arrives before the last has died, so 60 are alive for half of every second." },
      { type: 'mcq', q: "A hit effect is created and destroyed for every bullet that hits a wall. What is cheaper?",
        options: ["Reuse one world-space system and emit a burst at each hit", "Raise Max Particles", "Turn Looping on", "Use Simulation Space Local"], answer: 0,
        explain: "Moving one world-space system and calling Emit avoids creating and destroying objects." }
    ],
    'post-processing': [
      { type: 'mcq', q: "What does tonemapping do?",
        options: ["Maps HDR values into the range a screen can show", "Blurs bright pixels", "Darkens the edges of the image", "Adds film grain"], answer: 0,
        explain: "It squeezes values above 1 into 0 to 1, smoothly for Neutral and ACES." },
      { type: 'fill', q: "With Reinhard's curve x / (1 + x), what does an HDR value of 3 become? Give a decimal.", answer: ["0.75", ".75"],
        explain: "3 / 4 = 0.75." },
      { type: 'tf', q: "A volume with a Weight of 0.5 sets a setting to half of its own value.", answer: false,
        explain: "It moves the value halfway from where the earlier volumes left it towards its own." },
      { type: 'mcq', q: "Which INSIDE technique hid the bands of 8-bit colour in smooth, dark gradients?",
        options: ["Dithering: adding a little noise before rounding", "A higher bloom threshold", "More shadow cascades", "Motion blur"], answer: 0,
        explain: "Playdead dithered after every rendering pass, with triangular and blue noise." }
    ],
    'rendering-performance': [
      { type: 'mcq', q: "In URP, why can giving renderers a MaterialPropertyBlock make drawing slower?",
        options: ["It takes them out of the SRP Batcher", "It doubles their triangles", "It turns off their shadows", "It moves them to the transparent queue"], answer: 0,
        explain: "The SRP Batcher and the GPU Resident Drawer skip renderers with a MaterialPropertyBlock, so each one costs a full draw call again." },
      { type: 'tf', q: "Static batching costs extra memory, because Unity keeps a joined copy of the meshes.", answer: true,
        explain: "The joined meshes are stored besides the originals, even where many objects share one mesh." },
      { type: 'mcq', q: "Which counter in the Statistics window rises each time the GPU has to switch to another shader pass?",
        options: ["Set Pass Calls", "Triangles", "Vertices", "FPS"], answer: 0,
        explain: "Set Pass Calls counts the changes of shader pass, the costly part of drawing many different objects." },
      { type: 'fill', q: "300 draws use 3 shaders. After sorting them by shader, how many SetPass calls are left?", answer: ["3"],
        explain: "One switch per shader, since all the draws of each shader now come together." },
      { type: 'mcq', q: "A level is built from prefabs when it loads, and its walls never move. Which call prepares them for static batching?",
        options: ["StaticBatchingUtility.Combine", "Graphics.RenderMeshInstanced", "Mesh.UploadMeshData", "Renderer.sharedMaterial"], answer: 0,
        explain: "StaticBatchingUtility.Combine joins the meshes under a root object; their pieces can no longer move one by one." }
    ],
    'lod-culling': [
      { type: 'mcq', q: "What does Smallest Occluder set in an occlusion culling bake?",
        options: ["The size of the smallest object that can hide others", "The size of the smallest object that can be hidden", "The camera's near clipping plane", "The resolution of the shadow maps"], answer: 0,
        explain: "Objects smaller than it hide nothing in the baked data. A smaller value is more precise and makes more data." },
      { type: 'tf', q: "A mesh with Mesh LOD always draws its LOD 0 when it is static batched or drawn with GPU instancing.", answer: true,
        explain: "Static batching, GPU instancing and the Particle System do not pick Mesh LOD levels." },
      { type: 'fill', q: "An 8 m tree, a field of view of 60 degrees, and LOD 0 drawn while the tree fills at least 40% of the screen's height. To the nearest metre, how far away does LOD 0 give way to LOD 1?", answer: ["17"],
        explain: "8 × 0.5 / (0.4 × tan 30°) = 17.3 m." },
      { type: 'mcq', q: "Which property gives the objects on one layer a shorter drawing distance than the camera's far plane?",
        options: ["Camera.layerCullDistances", "Camera.cullingMask", "QualitySettings.lodBias", "Renderer.shadowCastingMode"], answer: 0,
        explain: "layerCullDistances holds a distance per layer, where 0 keeps the far plane. cullingMask hides a layer at every distance." },
      { type: 'mcq', q: "In Unity 6.4 with URP, where do you turn on GPU occlusion culling?",
        options: ["In the URP Asset, under GPU Resident Drawer: GPU Occlusion Culling", "In the Occlusion Culling window's Bake tab", "On each Mesh Renderer, with Dynamic Occlusion", "In the camera's Culling Mask"], answer: 0,
        explain: "It works with the GPU Resident Drawer, and its setting sits under it in the URP Asset. The Bake tab is for baked occlusion culling." }
    ]
  });
})(typeof globalThis !== 'undefined' ? globalThis : window);
