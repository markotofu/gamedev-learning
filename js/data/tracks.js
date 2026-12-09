/* Learning tracks: a goal set of lessons; the app adds every prerequisite automatically and orders them.
 * The onboarding dialog offers every track that is not hidden. Keep 'everything' and 'custom' as they are. */
(function (global) {
  const MLA = (global.MLA = global.MLA || {});
  MLA.data = MLA.data || {};

  MLA.data.tracks = [
    { id: 'first-2d', icon: 'flag', title: 'Your First 2D Game', short: 'From the editor to a finished platformer', level: 'Beginner to advanced', goals: ['level-design', 'publishing', 'capstone-platformer'],
      desc: 'Every lesson a 2D platformer needs, from the first scene and C# to tilemaps, 2D physics, enemies, level design, UI, saving, a build and a release, ending with the platformer capstone.' },
    { id: 'first-3d', icon: 'layers', title: 'Your First 3D Game', short: 'From the editor to a finished arena game', level: 'Beginner to advanced', goals: ['level-design', 'character-animation-3d', 'publishing', 'capstone-arena'],
      desc: 'Every lesson a 3D action game needs, from the first scene and C# to character controllers, cameras, animated characters, NavMesh enemies, level design, audio, particles, a build and a release, ending with the arena capstone.' },
    { id: 'csharp-unity', icon: 'code', title: 'C# for Unity', short: 'The language, the way Unity uses it', level: 'Beginner to intermediate', goals: ['cs-events', 'cs-inheritance-interfaces', 'coroutines', 'cs-collections', 'code-architecture'],
      desc: 'Variables, control flow, methods, classes, collections, inheritance and interfaces, events and coroutines, with MonoBehaviour\'s lifecycle and the ways scripts find each other: the C# every Unity script is written in.' },
    { id: 'everything', icon: 'map', title: 'The Complete Course', short: 'Every lesson, in learning order', level: 'All levels', all: true, goals: [],
      desc: 'Every lesson on the map, ordered so that each one comes after everything it builds on.' },
    { id: 'custom', custom: true, hidden: true, icon: 'flag', short: 'A goal you picked on the map',
      get title() { const id = MLA.store && MLA.store.state.profile.customGoal; const c = id && MLA.content && MLA.content.byId ? MLA.content.byId[id] : null; return 'Everything up to ' + (c ? c.title : 'a lesson you picked'); },
      get goals() { const id = MLA.store && MLA.store.state.profile.customGoal; return id ? [id] : []; },
      desc: 'A personal goal chosen from the concept map: that concept plus everything it depends on.' }
  ];
})(typeof globalThis !== 'undefined' ? globalThis : window);
