/* Step-through walkthroughs for the game-development lessons (drawn by js/views/walks.js): the fixed-step loop, which
 * runs physics in equal steps however long the frames are, sort and sweep, a broad phase of collision detection, a
 * loop with continue and break, a coroutine that waits across frames, a point carried from local to world space up a
 * chain of parents, a line-of-sight test that ends in a raycast, requests to a game manager that are accepted or
 * refused, one frame of a guard's state machine, A* on a small grid, a running average of frame times that marks the
 * spikes, managers started in rounds from which of them needs which, and one input predicted by a client and checked
 * by the server.
 * Every number on screen comes from running the procedure below. Sort and sweep and the frame-time average can also run on the
 * learner's own data (def.data): each row is the centre of a box, or a frame and its time. */
(function (global) {
  const MLA = global.MLA, W = MLA.walk;
  const f = v => MLA.walkKit.num(v);
  const plural = (n, one, many) => n + ' ' + (n === 1 ? one : many);
  const andList = a => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]);

  // ---------------------------------------------------------------- the fixed-step loop (lesson game-loop)
  (function () {
    const PATTERNS = { hitch: [16, 16, 50, 16], steady: [17, 16, 17, 17], fast: [7, 7, 7, 7, 7] };
    W('fixed-step', {
      title: 'The fixed-step loop: physics in equal steps, whatever the frames do',
      params: [
        { key: 'frames', label: 'Frames', options: [['hitch', 'One slow 50 ms frame'], ['steady', 'Steady, about 60 fps'], ['fast', 'Fast, about 144 fps']], value: 'hitch' },
        { key: 'step', label: 'Physics step', options: [[20, '20 ms (Unity default)'], [10, '10 ms']], value: 20 }
      ],
      symbols: [['Δt', 'the time the last frame took, in milliseconds'], ['owed', 'game time that physics has not simulated yet, in milliseconds'],
        ['step', 'the fixed physics step: 20 ms in Unity unless you change it'], ['←', 'replace the value on the left with the value on the right']],
      code: [
        'owed = 0                          # milliseconds not simulated yet',
        'for dt in frame_times:            # one pass per frame',
        '    owed += dt                    # the last frame is now owed',
        '    while owed >= step:           # enough for a whole physics step?',
        '        physics_step(step)        # FixedUpdate, then the physics engine',
        '        owed -= step',
        '    update(dt)                    # Update: once per frame',
        '    render()                      # draw the frame'
      ],
      nodes: [
        { id: 'frame', label: ['New frame: the last', 'one took Δt'], why: 'Frames take as long as they take: the time depends on the scene, the hardware and whatever else the computer is doing.' },
        { id: 'owe', label: ['owed ← owed + Δt'], why: 'The time the last frame took is added to the time that physics still has to simulate.' },
        { id: 'check', label: ['owed ≥ step?'], kind: 'dec', why: 'Physics only ever advances by a whole step, so it runs only when at least one step of time is owed.' },
        { id: 'physics', label: ['One physics step:', 'owed ← owed − step'], why: 'Every body moves by exactly one step of game time, the same length every time, and that much of the time owed is paid off.' },
        { id: 'update', label: ['Update every script once'], why: 'Scripts run once per frame, after physics has caught up, so that they see the newest positions.' },
        { id: 'render', label: ['Draw the frame'], why: 'The picture shows the world as it is now. Then the next frame begins.' }
      ],
      edges: [
        { from: 'frame', to: 'owe', label: 'add it', why: 'The time of the new frame becomes owed time.' },
        { from: 'owe', to: 'check', label: 'compare', why: 'Is enough time owed for a whole physics step?' },
        { from: 'check', to: 'physics', label: 'yes', why: 'At least one step of time is owed, so physics advances by one step.' },
        { from: 'physics', to: 'check', label: 'again?', why: 'A long frame can owe several steps, so the test repeats until less than one step is left.' },
        { from: 'check', to: 'update', label: 'no: caught up', why: 'Less than one step is owed. The rest waits for a later frame.' },
        { from: 'update', to: 'render', label: 'draw', why: 'With physics and the scripts done, the frame can be drawn.' },
        { from: 'render', to: 'frame', label: 'next frame', why: 'The loop starts again with the next frame.' }
      ],
      run(p) {
        const frames = PATTERNS[p.frames] || PATTERNS.hitch, step = Number(p.step) || 20, steps = [], ev = [];
        const T = frames.reduce((s, v) => s + v, 0);
        let peak = 0;
        { let o = 0; for (const d of frames) { o += d; peak = Math.max(peak, o); while (o >= step) o -= step; } }
        const top = Math.max(peak, step * 1.4) * 1.12;
        const st = cur => ({ ev: ev.slice(), cur, T, top, step });
        let owed = 0, t = 0, phys = 0, asked = false;
        frames.forEach((dt, i) => {
          const t0 = t; t += dt;
          steps.push({ node: 'frame', lines: [2], say: 'Frame ' + (i + 1) + ': the last frame took ' + dt + ' ms.' + (i === 0 ? ' Nothing is owed yet.' : ''),
            vars: [['Δt', dt + ' ms'], ['owed', owed + ' ms']], state: st(-1) });
          const before = owed; owed += dt;
          ev.push({ rise: 1, t0, t1: t, from: before, to: owed });
          const s = { node: 'owe', lines: [3], say: 'The ' + dt + ' ms of that frame join the ' + before + ' ms already owed: ' + owed + ' ms are owed now.',
            formula: 'owed ← owed + Δt = ' + before + ' + ' + dt + ' = ' + owed + ' ms', vars: [['owed', owed + ' ms']], state: st(ev.length - 1) };
          if (!asked && owed >= 2 * step) { s.ask = 'How many ' + step + ' ms physics steps fit into ' + owed + ' ms, and how much time is left over?'; asked = true; }
          steps.push(s);
          let k = 0;
          while (owed >= step) {
            steps.push({ node: 'check', lines: [4], say: owed + ' ms owed covers at least one ' + step + ' ms step, so physics runs.', formula: 'owed = ' + owed + ' ≥ ' + step,
              vars: [['owed', owed + ' ms']], state: st(-1) });
            const b = owed; owed -= step; k++; phys++;
            ev.push({ drop: 1, t, from: b, to: owed });
            steps.push({ node: 'physics', lines: [5, 6], say: 'Physics step ' + phys + ' moves every body by exactly ' + step + ' ms of game time, and ' + owed + ' ms remain owed.',
              formula: 'owed ← owed − step = ' + b + ' − ' + step + ' = ' + owed + ' ms', vars: [['owed', owed + ' ms'], ['physics steps', phys]], state: st(ev.length - 1) });
          }
          steps.push({ node: 'check', lines: [4], say: owed + ' ms is less than one step, so physics has caught up: ' + (k ? plural(k, 'physics step', 'physics steps') + ' ran in this frame.' : 'no physics step runs in this frame.') + ' The ' + owed + ' ms wait for a later frame.',
            formula: 'owed = ' + owed + ' < ' + step, vars: [['owed', owed + ' ms']], state: st(-1) });
          steps.push({ node: 'update', lines: [7], say: 'Update runs once, as in every frame: ' + plural(i + 1, 'call', 'calls') + ' so far, against ' + plural(phys, 'physics step', 'physics steps') + '.',
            vars: [['Update calls', i + 1], ['physics steps', phys]], state: st(-1) });
          steps.push({ node: 'render', lines: [8], say: 'The frame is drawn. After ' + t + ' ms of game time, physics has simulated ' + phys * step + ' ms, and the other ' + owed + ' ms are owed.', state: st(-1) });
        });
        return steps;
      },
      draw(s, kit) {
        const T = s.T || 1, top = s.top || 1, step = s.step || 20;
        const fr = kit.frame([0, T], [0, top], ['game time (ms)', 'owed (ms)']), out = fr.shapes, sx = fr.sx, sy = fr.sy;
        out.push({ k: 'thr', t: 'l', x1: sx(0), y1: sy(step), x2: sx(T), y2: sy(step), cls: 'wp-dash' });
        out.push({ k: 'thrl', t: 't', x: sx(T) - 2, y: sy(step) - 5, s: 'one step', cls: 'wp-tick', a: 'end' });
        (s.ev || []).forEach((e, i) => {
          const cls = i === s.cur ? 'wp-hl' : e.rise ? 'wp-line2' : 'wp-line';
          if (e.rise) out.push({ k: 'e' + i, t: 'l', x1: sx(e.t0), y1: sy(e.from), x2: sx(e.t1), y2: sy(e.to), cls });
          else {
            out.push({ k: 'e' + i, t: 'l', x1: sx(e.t), y1: sy(e.from), x2: sx(e.t), y2: sy(e.to), cls });
            out.push({ k: 'd' + i, t: 'c', x: sx(e.t), y: sy(e.to), r: 3.5, cls: 'wp-c1' });
          }
        });
        return out;
      }
    });
  })();

  // ---------------------------------------------------------------- a loop with continue and break (lesson cs-control-flow)
  (function () {
    const SLOTS = 8, WALLS = { two: [1, 4], none: [] };
    const list = a => '[' + a.join(', ') + ']';
    W('wave-spawn', {
      title: 'A for loop with continue and break: spawning a wave',
      params: [
        { key: 'max', label: 'Wave size', options: [[3, '3 enemies'], [5, '5 enemies'], [7, '7 enemies']], value: 3 },
        { key: 'walls', label: 'Walls', options: [['two', 'At points 1 and 4'], ['none', 'None']], value: 'two' }
      ],
      symbols: [['i', 'the number of the spawn point the loop is looking at, counted from 0'], ['←', 'replace the value on the left with the value on the right']],
      code: [
        'spawned = []',
        'for i in range(8):                 # one pass per spawn point',
        '    if i in walls:                  # a wall stands here',
        '        continue                    # skip to the next point',
        '    if len(spawned) == wave_size:   # the wave is full',
        '        break                       # leave the loop',
        '    spawned.append(i)               # spawn an enemy at point i',
        'print(spawned)'
      ],
      nodes: [
        { id: 'start', label: ['spawned ← empty list;', 'i ← 0'], why: 'The loop starts at the first spawn point, with no enemies placed yet.' },
        { id: 'more', label: ['i < 8?'], kind: 'dec', why: 'A for loop over range(8) runs once for each point from 0 to 7, and stops after the last one.' },
        { id: 'wall', label: ['Wall at point i?'], kind: 'dec', why: 'A blocked point cannot take an enemy, so the loop skips it with continue.' },
        { id: 'full', label: ['Wave full?'], kind: 'dec', why: 'Once the wave has all its enemies, the remaining points are not needed, so break leaves the loop at once.' },
        { id: 'spawn', label: ['Spawn an enemy', 'at point i'], why: 'The point is free and the wave still needs enemies, so one appears here.' },
        { id: 'next', label: ['i ← i + 1'], why: 'At the end of every pass the for loop moves on to the next point by itself.' },
        { id: 'done', label: ['The wave is ready'], kind: 'end', why: 'The loop has ended, either because every point was looked at or because break ended it early.' }
      ],
      edges: [
        { from: 'start', to: 'more', label: 'first point', why: 'The condition is tested before the very first pass too.' },
        { from: 'more', to: 'wall', label: 'yes', why: 'There is a point left to look at.' },
        { from: 'wall', to: 'full', label: 'no', why: 'The point is free; next, check whether the wave still needs enemies.' },
        { from: 'full', to: 'spawn', label: 'no', why: 'The wave still needs enemies, so this point gets one.' },
        { from: 'spawn', to: 'next', label: 'end of pass', why: 'Nothing else happens in this pass.' },
        { from: 'next', to: 'more', label: 'again', why: 'A new pass starts with the test of the condition.' },
        { from: 'wall', to: 'next', label: 'yes: continue', why: 'continue jumps straight to the end of the pass, so the next point comes up.' },
        { from: 'full', to: 'done', label: 'yes: break', why: 'break leaves the loop at once, even though points remain.' },
        { from: 'more', to: 'done', label: 'no: all seen', why: 'Every point has been looked at, so the loop ends normally.' }
      ],
      run(p) {
        const max = Number(p.max) || 3, walls = WALLS[p.walls] || [], steps = [], spawned = [];
        const st = (i, hit) => ({ i, hit: hit || '', spawned: spawned.slice(), walls, max });
        let asked = false, ended = false;
        steps.push({ node: 'start', lines: [1, 2], say: 'The row has 8 spawn points, numbered 0 to 7. ' + (walls.length ? 'Walls block points ' + andList(walls.map(String)) + '. ' : 'No point is blocked. ') + 'The wave needs ' + plural(max, 'enemy', 'enemies') + '.',
          vars: [['i', 0], ['spawned', '[]']], state: st(0) });
        for (let i = 0; i < SLOTS; i++) {
          steps.push({ node: 'more', lines: [2], say: 'Point ' + i + ' is still in the row, so the loop runs a pass for it.', formula: 'i = ' + i + ' < 8', vars: [['i', i]], state: st(i) });
          if (walls.includes(i)) {
            const s = { node: 'wall', lines: [3, 4], say: 'A wall stands at point ' + i + ', so continue skips the rest of this pass.', vars: [['i', i]], state: st(i, 'wall') };
            if (!asked) { s.ask = 'Where does continue send the loop: out of the loop, or on to the next point?'; asked = true; }
            steps.push(s);
            steps.push({ node: 'next', lines: [2], say: 'The loop moves on to point ' + (i + 1) + ' without placing anything at point ' + i + '.', formula: 'i ← i + 1 = ' + (i + 1), vars: [['i', i + 1]], state: st(i + 1) });
            continue;
          }
          steps.push({ node: 'wall', lines: [3], say: 'Point ' + i + ' is free.', vars: [['i', i]], state: st(i) });
          if (spawned.length === max) {
            steps.push({ node: 'full', lines: [5, 6], say: 'The wave already has ' + plural(max, 'enemy', 'enemies') + ', so break leaves the loop at once' + (i < SLOTS - 1 ? ', and points ' + i + ' to 7 are never used.' : '.'),
              vars: [['spawned', list(spawned)]], state: st(i, 'break') });
            ended = true;
            break;
          }
          steps.push({ node: 'full', lines: [5], say: 'The wave has ' + spawned.length + ' of its ' + plural(max, 'enemy', 'enemies') + ', so it still needs more.', vars: [['spawned', list(spawned)]], state: st(i) });
          spawned.push(i);
          steps.push({ node: 'spawn', lines: [7], say: 'An enemy spawns at point ' + i + ': ' + plural(spawned.length, 'enemy', 'enemies') + ' so far.', vars: [['spawned', list(spawned)]], state: st(i, 'spawn') });
          steps.push({ node: 'next', lines: [2], say: i < SLOTS - 1 ? 'On to point ' + (i + 1) + '.' : 'That was the last point, and i becomes 8.', formula: 'i ← i + 1 = ' + (i + 1), vars: [['i', i + 1]], state: st(i + 1) });
        }
        if (!ended) steps.push({ node: 'more', lines: [2], say: 'i is 8, past the last point, so the loop ends normally.', formula: 'i = 8, which is not < 8', vars: [['i', 8]], state: st(8) });
        const short = max - spawned.length;
        steps.push({ node: 'done', lines: [8], say: 'The wave is ready: ' + (spawned.length ? 'enemies at points ' + andList(spawned.map(String)) : 'no enemies') +
          (ended ? ', and break saved the loop from looking at the points that were left.' : short > 0 ? ', ' + (short === 1 ? 'one enemy' : short + ' enemies') + ' short, because only ' + spawned.length + ' points were free.' : '.'),
          vars: [['spawned', list(spawned)]], state: st(-1) });
        return steps;
      },
      draw(s) {
        const out = [], x0 = 42, w = 27, gap = 4, y = 62, h = 34, walls = s.walls || [], spawned = s.spawned || [];
        out.push({ k: 'title', t: 't', x: x0, y: 40, s: 'spawn points 0 to 7', cls: 'wp-txt', a: 'start' });
        for (let k = 0; k < SLOTS; k++) {
          const x = x0 + k * (w + gap);
          out.push({ k: 'c' + k, t: 'r', x, y, w, h, cls: walls.includes(k) ? 'wp-bar-off' : 'wp-cell' });
          out.push({ k: 'n' + k, t: 't', x: x + w / 2, y: y + h + 16, s: String(k), cls: 'wp-tick', a: 'middle' });
          if (spawned.includes(k)) out.push({ k: 'e' + k, t: 'c', x: x + w / 2, y: y + h / 2, r: 8, cls: 'wp-c0' });
        }
        if (s.i >= 0 && s.i < SLOTS) out.push({ k: 'cur', t: 'r', x: x0 + s.i * (w + gap) - 3, y: y - 3, w: w + 6, h: h + 6, cls: 'wp-hl' });
        out.push({ k: 'key', t: 't', x: x0, y: 146, s: 'shaded: a wall    dot: an enemy', cls: 'wp-tick', a: 'start' });
        out.push({ k: 'count', t: 't', x: x0, y: 170, s: spawned.length + ' of ' + (s.max || 0) + ' enemies placed', cls: 'wp-txt', a: 'start' });
        return out;
      }
    });
  })();

  // ---------------------------------------------------------------- sort and sweep (lesson collisions)
  (function () {
    // Eight crates, 2 by 2, given by their centres; built so that two pairs overlap.
    const BUILT = { P: [[1.5, 2], [2.5, 5.5], [3.2, 3.4], [5.5, 1.5], [6.4, 6], [7, 2.8], [9.2, 4.5], [10.5, 1.2]], h: 1, xd: [-0.4, 12.4], yd: [-0.4, 8.4] };
    function prep(data) {
      const P = data ? data.P.map(q => [q[0], q[1]]) : BUILT.P, h = data ? 0.25 : BUILT.h;
      const boxes = P.map(c => ({ x0: c[0] - h, x1: c[0] + h, y0: c[1] - h, y1: c[1] + h, c }));
      const order = boxes.map((b, i) => i).sort((a, b) => boxes[a].x0 - boxes[b].x0 || a - b);
      const rank = [];
      order.forEach((i, k) => { rank[i] = k + 1; });          // boxes are numbered from left to right
      return { boxes, order, rank, h, n: boxes.length };
    }
    W('sort-sweep', {
      title: 'Sort and sweep: testing only the boxes that overlap on x',
      data: { kind: 'points2' },
      symbols: [['n', 'the number of boxes'], ['y', 'the vertical axis: a box spans y from its bottom edge to its top edge']],
      code: [
        'boxes = [box_around(c) for c in centres]          # x0, x1, y0, y1',
        'order = sorted(boxes, key=lambda b: b.x0)         # by left edge',
        'active, pairs = [], []',
        'for b in order:',
        '    active = [a for a in active if a.x1 >= b.x0]   # drop the boxes already passed',
        '    for a in active:                               # each overlaps b on x',
        '        if a.y0 <= b.y1 and b.y0 <= a.y1:          # the exact test, on y',
        '            pairs.append((a, b))',
        '    active.append(b)'
      ],
      nodes: [
        { id: 'boxes', label: ['Put a box around', 'every object'], why: 'Each object gets the simplest shape that is quick to test: an axis-aligned square around its centre.' },
        { id: 'sort', label: ['Sort the boxes by', 'their left edges'], why: 'In left-to-right order, a box that ends before the current box starts can never meet a later box either, so the sweep can forget it.' },
        { id: 'next', label: ['Next box: drop the active', 'boxes that end before', 'its left edge'], why: 'An active box whose right edge the sweep has passed cannot touch this box or any later one, since those start even further right.' },
        { id: 'test', label: ['Test it on y against', 'each active box, then', 'make it active too'], why: 'Every box still active overlaps the new box on x, so the y spans decide. The new box then waits for the boxes that come after it.' },
        { id: 'more', label: ['Any boxes left?'], kind: 'dec', why: 'The sweep ends once every box has been visited.' },
        { id: 'done', label: ['Report the', 'overlapping pairs'], kind: 'end', why: 'The pairs found are exactly those that testing every pair would find, usually after far fewer tests.' }
      ],
      edges: [
        { from: 'boxes', to: 'sort', label: 'sort', why: 'Sorting once puts the boxes in the order the sweep needs.' },
        { from: 'sort', to: 'next', label: 'start', why: 'The sweep begins with the leftmost box.' },
        { from: 'next', to: 'test', label: 'test', why: 'The boxes left in the active list are the only ones that can touch the new box.' },
        { from: 'test', to: 'more', label: 'next?', why: 'Check whether boxes remain to be swept.' },
        { from: 'more', to: 'next', label: 'yes', why: 'Another box remains: the sweep moves on to its left edge.' },
        { from: 'more', to: 'done', label: 'no', why: 'Every box has been visited, so every overlapping pair has been found.' }
      ],
      run(p, data) {
        const D = prep(data), n = D.n, all = n * (n - 1) / 2, steps = [], B = D.boxes;
        const DETAIL = n <= 8 ? n : 4;
        const nums = list => andList(list.map(j => D.rank[j]).sort((a, b) => a - b).map(String));
        let active = [], tests = 0, dropped = 0, most = 0;
        const hits = [], seen = [];
        const st = extra => Object.assign({ act: active.slice(), seen: seen.slice(), hits: hits.slice() }, extra);
        steps.push({ node: 'boxes', lines: [1], say: (data ? data.note + ' ' : '') + 'Each of the ' + n + ' objects gets a square box ' + f(2 * D.h) + ' wide around its centre' + (data ? ', in the rescaled units' : '') + '. Testing every pair would take ' + all + ' exact tests.',
          formula: 'pairs = n(n − 1) / 2 = ' + n + ' × ' + (n - 1) + ' / 2 = ' + all, vars: [['n', n], ['every pair', all]], state: { phase: 'all', act: [], seen: [], hits: [] } });
        const lefts = D.order.map(i => f(B[i].x0));
        steps.push({ node: 'sort', lines: [2, 3], say: 'Sorted by their left edges, the boxes are numbered 1 to ' + n + ' from left to right. The sweep visits them in that order and keeps a list of active boxes: those whose right edge it has not passed yet.',
          formula: 'left edges: ' + lefts.slice(0, 8).join(', ') + (n > 8 ? ', …' : ''), ask: 'Which boxes can the sweep skip without testing them against the next box?', state: st({ phase: 'sorted' }) });
        let testsBefore = 0;
        D.order.forEach((i, k) => {
          const b = B[i], K = k + 1, gone = active.filter(j => B[j].x1 < b.x0);
          active = active.filter(j => B[j].x1 >= b.x0);
          dropped += gone.length;
          if (k < DETAIL) {
            steps.push({ node: 'next', lines: [4, 5], say: 'Box ' + K + ' starts at x = ' + f(b.x0) + '. ' + (gone.length ? (gone.length === 1 ? 'Box ' + nums(gone) + ' ends before that, so it leaves' : 'Boxes ' + nums(gone) + ' end before that, so they leave') + ' the active list: no box from here on can reach back to ' + (gone.length === 1 ? 'it.' : 'them.') : active.length ? 'Every active box still reaches past that point, so none leaves the list.' : 'No box is active yet.'),
              vars: [['box', K], ['active', '[' + nums(active) + ']']], state: st({ phase: 'sweep', cur: i, sweep: b.x0 }) });
          }
          const tested = active.map(j => { tests++; const ok = B[j].y0 <= b.y1 && b.y0 <= B[j].y1; if (ok) hits.push([Math.min(i, j), Math.max(i, j)]); return [j, ok]; });
          const pairs = tested.map(([j]) => [i, j]);
          active.push(i); seen.push(i);
          most = Math.max(most, active.length);
          if (k < DETAIL) {
            steps.push({ node: 'test', lines: [6, 7, 8, 9], say: tested.length ? 'Every active box overlaps box ' + K + ' on x, so only y is tested: ' + tested.map(([j, ok]) => 'box ' + D.rank[j] + (ok ? ' overlaps it' : ' is apart on y')).join(', ') + '. Box ' + K + ' then joins the active list.' : 'No box is active, so box ' + K + ' needs no test. It joins the active list.',
              vars: [['tests so far', tests], ['overlaps', hits.length]], state: st({ phase: 'sweep', cur: i, sweep: b.x0, test: pairs }) });
            const left = n - K;
            steps.push({ node: 'more', lines: [4], say: left ? left + (left === 1 ? ' box is' : ' boxes are') + ' still to come.' : 'Every box has been visited.', state: st({ phase: 'sweep', cur: i, sweep: b.x0 }) });
            testsBefore = tests;
          }
        });
        if (DETAIL < n) {
          steps.push({ node: 'next', edge: 'more>next', lines: [4, 5, 6, 7, 8, 9], say: 'Boxes ' + (DETAIL + 1) + ' to ' + n + ' go through the same steps. Along the way the sweep makes ' + plural(tests - testsBefore, 'more exact test', 'more exact tests') + ', ' + plural(dropped, 'box leaves', 'boxes leave') + ' the active list in all, and the list never holds more than ' + plural(most, 'box', 'boxes') + ' at once.',
            vars: [['tests so far', tests], ['overlaps', hits.length]], state: st({ phase: 'sweep' }) });
          steps.push({ node: 'more', edge: 'test>more', lines: [4], say: 'Every box has been visited.', state: st({ phase: 'swept' }) });
        }
        const found = hits.length ? plural(hits.length, 'overlapping pair', 'overlapping pairs') + (hits.length <= 5 ? ': ' + andList(hits.map(([a, b2]) => 'boxes ' + Math.min(D.rank[a], D.rank[b2]) + ' and ' + Math.max(D.rank[a], D.rank[b2]))) : '') : 'no overlapping pair';
        steps.push({ node: 'done', lines: [8], say: 'The sweep made ' + plural(tests, 'exact test', 'exact tests') + ' instead of ' + all + ' and found ' + found + '. Testing every pair finds exactly the same pairs, ' + (tests < all ? 'with ' + (all - tests) + ' more tests.' : 'and here with just as many tests, because every box overlaps every other on x.'),
          formula: 'tests = ' + tests + ',  n(n − 1) / 2 = ' + all, vars: [['tests', tests], ['every pair', all], ['overlaps', hits.length]], state: st({ phase: 'swept' }) });
        return steps;
      },
      draw(s, kit, data) {
        const D = prep(data), B = D.boxes;
        const xd = data ? kit.span(B.flatMap(b => [b.x0, b.x1]), 0.06) : BUILT.xd, yd = data ? kit.span(B.flatMap(b => [b.y0, b.y1]), 0.06) : BUILT.yd;
        const fr = kit.frame(xd, yd, data ? data.cols.slice(0, 2) : ['x', 'y']), out = fr.shapes, sx = fr.sx, sy = fr.sy;
        const act = new Set(s.act || []), seen = new Set(s.seen || []), cur = s.cur == null ? -1 : s.cur;
        B.forEach((b, i) => {
          const cls = i === cur || act.has(i) ? 'wp-cell-on' : seen.has(i) ? 'wp-faint' : 'wp-cell';
          out.push({ k: 'b' + i, t: 'r', x: sx(b.x0), y: sy(b.y1), w: sx(b.x1) - sx(b.x0), h: sy(b.y0) - sy(b.y1), cls });
        });
        const at = i => [sx(B[i].c[0]), sy(B[i].c[1])];
        (s.test || []).forEach(([a, b], q) => { const A = at(a), Z = at(b); out.push({ k: 't' + q, t: 'l', x1: A[0], y1: A[1], x2: Z[0], y2: Z[1], cls: 'wp-dash' }); });
        (s.hits || []).forEach(([a, b], q) => { const A = at(a), Z = at(b); out.push({ k: 'h' + q, t: 'l', x1: A[0], y1: A[1], x2: Z[0], y2: Z[1], cls: 'wp-res' }); });
        if (cur >= 0) { const b = B[cur]; out.push({ k: 'cur', t: 'r', x: sx(b.x0), y: sy(b.y1), w: sx(b.x1) - sx(b.x0), h: sy(b.y0) - sy(b.y1), cls: 'wp-hl' }); }
        if (s.sweep != null) out.push({ k: 'sw', t: 'l', x1: sx(s.sweep), y1: sy(yd[0]), x2: sx(s.sweep), y2: sy(yd[1]), cls: 'wp-line2' });
        B.forEach((b, i) => { const A = at(i); out.push({ k: 'c' + i, t: 'c', x: A[0], y: A[1], r: 2.2, cls: 'wp-pt' }); });
        if (!data && s.phase !== 'all') B.forEach((b, i) => { const A = at(i); out.push({ k: 'n' + i, t: 't', x: A[0] + 6, y: A[1] - 4, s: String(D.rank[i]), cls: 'wp-tick', a: 'start' }); });
        return out;
      }
    });
  })();

  // ---------------------------------------------------------------- a coroutine across frames (lesson coroutines)
  (function () {
    // The whole run, worked out once: a countdown from 2 that waits after showing each number.
    function plan(dt, wait) {
      const firstWake = wait, r1 = Math.ceil(firstWake / dt) * dt;     // the first frame at or after the wake time
      const secondWake = r1 + wait, r2 = Math.ceil(secondWake / dt) * dt;
      return { firstWake, r1, secondWake, r2, T: r2 + dt };
    }
    W('coroutine', {
      title: 'A coroutine across frames: run, wait, continue',
      params: [
        { key: 'frame', label: 'Frame time', options: [[300, '300 ms, slowed down to see each frame'], [200, '200 ms'], [450, '450 ms']], value: 300 },
        { key: 'wait', label: 'Wait', options: [[1000, 'WaitForSeconds(1f)'], [500, 'WaitForSeconds(0.5f)']], value: 1000 }
      ],
      symbols: [['t', 'game time: when the current frame started, in milliseconds'], ['n', 'the number the countdown shows'],
        ['wake', 'the earliest game time at which the coroutine may continue, in milliseconds'], ['←', 'replace the value on the left with the value on the right']],
      code: [
        'def countdown(n):                     # C#: IEnumerator CountDown()',
        '    while n > 0:',
        '        show(n)',
        '        yield wait_for(seconds)        # C#: yield return new WaitForSeconds(1f);',
        '        n -= 1',
        '    show("Go")',
        'routine = countdown(2)                # C#: StartCoroutine(CountDown());',
        'wake = run_until_yield(routine)       # runs at once, in this frame',
        'for t in frame_times:                 # each frame, after every Update',
        '    if routine and t >= wake:',
        '        wake = run_until_yield(routine)   # or the coroutine ends'
      ],
      nodes: [
        { id: 'start', label: ['StartCoroutine: run until', 'the first yield'], why: 'StartCoroutine runs the coroutine at once, inside the current frame, as far as its first yield, and then returns to the script that called it.' },
        { id: 'yield', label: ['yield: wake ← t + wait,', 'then hand control back'], why: 'A yield pauses the coroutine and gives control back to Unity. WaitForSeconds sets the earliest time at which it may continue.' },
        { id: 'frame', label: ['Next frame: every Update', 'runs, then the coroutines'], why: 'Unity runs the Update of every script first, then turns to the coroutines that are waiting.' },
        { id: 'due', label: ['t ≥ wake?'], kind: 'dec', why: 'A waiting coroutine continues only once its wait is over; until then every frame passes it by.' },
        { id: 'resume', label: ['Continue after the yield,', 'run to the next yield'], why: 'The coroutine carries on from the line after its yield, with its local variables as it left them, until it yields again or reaches its end.' },
        { id: 'over', label: ['Reached its end?'], kind: 'dec', why: 'A coroutine is over when its code runs out; Unity then forgets it.' },
        { id: 'done', label: ['The countdown is over'], kind: 'end', why: 'Every line of the coroutine has run, spread over many frames, while the rest of the game kept running.' }
      ],
      edges: [
        { from: 'start', to: 'yield', label: 'pause', why: 'The coroutine has done everything up to its first yield.' },
        { from: 'yield', to: 'frame', label: 'later frames', why: 'Control is back with Unity, which goes on to the next frame.' },
        { from: 'frame', to: 'due', label: 'check', why: 'Unity checks whether the wait is over.' },
        { from: 'due', to: 'frame', label: 'no: still waiting', why: 'The wait is not over, so this frame passes the coroutine by and the game moves on to the next frame.' },
        { from: 'due', to: 'resume', label: 'yes', why: 'The wait is over, so the coroutine continues in this frame.' },
        { from: 'resume', to: 'over', label: 'ended?', why: 'The coroutine has either yielded again or run out of code.' },
        { from: 'over', to: 'yield', label: 'no: yielded again', why: 'It reached another yield, which sets a new wake time.' },
        { from: 'over', to: 'done', label: 'yes', why: 'There is no code left, so Unity drops the coroutine.' }
      ],
      run(p) {
        const dt = Number(p.frame) || 300, wait = Number(p.wait) || 1000, P = plan(dt, wait), steps = [];
        const shown = [[0, 2]], frames = [0];
        const st = (t, wake) => ({ t, wake, T: P.T, shown: shown.map(x => x.slice()), frames: frames.slice() });
        const fno = t => t / dt + 1;                    // the number of the frame that starts at t
        steps.push({ node: 'start', lines: [7, 8, 1, 2, 3], say: 'Frame 1 starts at t = 0 ms. StartCoroutine runs the countdown at once: n is 2, so it shows 2.', vars: [['t', '0 ms'], ['n', 2]], state: st(0, null) });
        steps.push({ node: 'yield', lines: [4], say: 'The countdown reaches its yield and asks to wait ' + wait + ' ms, so it may continue at ' + P.firstWake + ' ms at the earliest. Control goes back to Unity, and frame 1 carries on without it.',
          formula: 'wake ← t + wait = 0 + ' + wait + ' = ' + P.firstWake + ' ms', vars: [['wake', P.firstWake + ' ms']], ask: 'Frames start every ' + dt + ' ms. At what time will the countdown continue?', state: st(0, P.firstWake) });
        for (let t = dt; t < P.firstWake; t += dt) {                    // the first wait, frame by frame
          frames.push(t);
          steps.push({ node: 'frame', lines: [9], say: 'Frame ' + fno(t) + ' starts at t = ' + t + ' ms. Every Update runs, then Unity looks at the waiting countdown.', vars: [['t', t + ' ms']], state: st(t, P.firstWake) });
          steps.push({ node: 'due', lines: [10], say: t + ' ms is earlier than ' + P.firstWake + ' ms, so the countdown stays paused for this frame.', formula: 't = ' + t + ' < wake = ' + P.firstWake, state: st(t, P.firstWake) });
        }
        frames.push(P.r1);
        steps.push({ node: 'frame', lines: [9], say: 'Frame ' + fno(P.r1) + ' starts at t = ' + P.r1 + ' ms.', vars: [['t', P.r1 + ' ms']], state: st(P.r1, P.firstWake) });
        steps.push({ node: 'due', lines: [10], say: P.r1 + ' ms is at least ' + P.firstWake + ' ms: the wait is over.', formula: 't = ' + P.r1 + ' ≥ wake = ' + P.firstWake, state: st(P.r1, P.firstWake) });
        shown.push([P.r1, 1]);
        const late = P.r1 - P.firstWake;
        steps.push({ node: 'resume', lines: [11, 5, 2, 3], say: 'The countdown continues on the line after its yield: n becomes 1, and it shows 1. ' + (late ? 'That is ' + late + ' ms after its wake time, because no frame started at exactly ' + P.firstWake + ' ms.' : 'That is exactly its wake time, because a frame started at ' + P.firstWake + ' ms.'),
          formula: 'n ← n − 1 = 2 − 1 = 1', vars: [['n', 1]], state: st(P.r1, P.firstWake) });
        steps.push({ node: 'over', lines: [4], say: 'It has reached its yield again, so it is not over.', state: st(P.r1, null) });
        steps.push({ node: 'yield', lines: [4], say: 'It asks to wait ' + wait + ' ms again, counted from this frame: it may continue at ' + P.secondWake + ' ms at the earliest.',
          formula: 'wake ← t + wait = ' + P.r1 + ' + ' + wait + ' = ' + P.secondWake + ' ms', vars: [['wake', P.secondWake + ' ms']], state: st(P.r1, P.secondWake) });
        const skip = [];
        for (let t = P.r1 + dt; t < P.secondWake; t += dt) skip.push(t);   // the second wait, told more briefly
        const first = skip[0], last = skip[skip.length - 1];
        frames.push(first);
        steps.push({ node: 'frame', lines: [9], say: 'Frame ' + fno(first) + ' starts at t = ' + first + ' ms, and Unity looks at the countdown again.', vars: [['t', first + ' ms']], state: st(first, P.secondWake) });
        skip.slice(1).forEach(t => frames.push(t));
        const more = skip.length === 1 ? '.' : skip.length === 2 ? ', and the same happens in frame ' + fno(last) + ', at ' + last + ' ms.' : ', and the same happens in frames ' + fno(skip[1]) + ' to ' + fno(last) + ', up to ' + last + ' ms.';
        steps.push({ node: 'due', lines: [10], say: first + ' ms is earlier than ' + P.secondWake + ' ms, so the countdown stays paused' + more, formula: 't = ' + first + ' < wake = ' + P.secondWake, state: st(last, P.secondWake) });
        frames.push(P.r2);
        steps.push({ node: 'frame', lines: [9], say: 'Frame ' + fno(P.r2) + ' starts at t = ' + P.r2 + ' ms.', vars: [['t', P.r2 + ' ms']], state: st(P.r2, P.secondWake) });
        steps.push({ node: 'due', lines: [10], say: P.r2 + ' ms is at least ' + P.secondWake + ' ms: the second wait is over.', formula: 't = ' + P.r2 + ' ≥ wake = ' + P.secondWake, state: st(P.r2, P.secondWake) });
        shown.push([P.r2, 0]);
        steps.push({ node: 'resume', lines: [11, 5, 2, 6], say: 'It continues after its yield: n becomes 0, so the while loop ends, and it shows Go. The plot draws Go as 0.', formula: 'n ← n − 1 = 1 − 1 = 0', vars: [['n', 0]], state: st(P.r2, P.secondWake) });
        steps.push({ node: 'over', lines: [6], say: 'There is no code left after Go, so the coroutine has reached its end.', state: st(P.r2, null) });
        const extra = P.r2 - 2 * wait;
        steps.push({ node: 'done', lines: [6], say: 'The countdown took ' + P.r2 + ' ms of game time: two waits of ' + wait + ' ms' + (extra ? ', plus ' + extra + ' ms of rounding up to whole frames.' : ', with no rounding at all, because both waits ended exactly on a frame.') + ' Meanwhile every frame ran its Update as usual.', state: st(P.r2, null) });
        return steps;
      },
      draw(s, kit) {
        const fr = kit.frame([0, s.T || 1], [0, 3], ['game time (ms)', 'number shown']), out = fr.shapes, sx = fr.sx, sy = fr.sy;
        (s.frames || []).forEach((u, i) => out.push({ k: 'f' + i, t: 'l', x1: sx(u), y1: sy(0), x2: sx(u), y2: sy(0.3), cls: 'wp-faint' }));
        const sh = s.shown || [];
        sh.forEach((q, i) => {
          const end = i + 1 < sh.length ? sh[i + 1][0] : s.t;
          if (end > q[0]) out.push({ k: 'h' + i, t: 'l', x1: sx(q[0]), y1: sy(q[1]), x2: sx(end), y2: sy(q[1]), cls: 'wp-line' });
          if (i > 0) out.push({ k: 'v' + i, t: 'l', x1: sx(q[0]), y1: sy(sh[i - 1][1]), x2: sx(q[0]), y2: sy(q[1]), cls: 'wp-line' });
          out.push({ k: 'p' + i, t: 'c', x: sx(q[0]), y: sy(q[1]), r: 3.5, cls: 'wp-c1' });
        });
        if (s.wake != null) out.push({ k: 'wake', t: 'l', x1: sx(s.wake), y1: sy(0), x2: sx(s.wake), y2: sy(3), cls: 'wp-dash' });
        out.push({ k: 'now', t: 'l', x1: sx(s.t), y1: sy(0), x2: sx(s.t), y2: sy(3), cls: 'wp-line2' });
        return out;
      }
    });
  })();

  // ---------------------------------------------------------------- from local to world, one parent at a time (lesson transforms-hierarchy)
  (function () {
    const rot = (q, d) => { const a = d * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return [q[0] * c - q[1] * s, q[0] * s + q[1] * c]; };
    const add = (a, b) => [a[0] + b[0], a[1] + b[1]], mul = (q, k) => [q[0] * k, q[1] * k];
    const n2 = v => { const r = +v.toFixed(2); return String(Object.is(r, -0) ? 0 : r); };   // at most 2 decimals, no rounding noise
    const pt = q => '(' + n2(q[0]) + ', ' + n2(q[1]) + ')';
    const turn = d => Math.abs(d) + ' degrees ' + (d > 0 ? 'anticlockwise' : 'clockwise');
    const TIP = [2, 0];                                   // the muzzle, in the barrel's space
    // Local values of each object, from the barrel up to the root; in 2-D, rotations are around z, in degrees.
    const chain = (T, B, S) => [
      { name: 'barrel', parent: 'turret', pos: [0, 0.5], angle: B, scale: 1 },
      { name: 'turret', parent: 'tank', pos: [0, 1], angle: 0, scale: S },
      { name: 'tank', parent: null, pos: [3, 0], angle: T, scale: 1 }
    ];
    // Each object's frame in the world: its pivot O, the angle A of its axes and the size S of its unit, so that a point
    // p of its space is at O + rotate(S · p, A) in the world.
    function frames(objs) {
      const out = {}; let F = { O: [0, 0], A: 0, S: 1 };
      for (const o of objs.slice().reverse()) { F = { O: add(F.O, rot(mul(o.pos, F.S), F.A)), A: F.A + o.angle, S: F.S * o.scale }; out[o.name] = F; }
      return out;
    }
    // What a step draws: the axes of the frame its numbers are measured in, and the path along them to the point.
    function geom(s) {
      const u = rot([s.S, 0], s.A), v = rot([0, s.S], s.A);
      return { u: add(s.O, u), v: add(s.O, v), c: add(s.O, mul(u, s.p[0])) };
    }
    // One view for a whole run, with equal units on both axes, and room at the top for the caption.
    function view(pts) {
      const xs = pts.map(q => q[0]), ys = pts.map(q => q[1]), pad = 0.6, P = MLA.walkKit.P;
      const x0 = Math.min(...xs) - pad, x1 = Math.max(...xs) + pad, y0 = Math.min(...ys) - pad, y1 = Math.max(...ys) + pad;
      const w = P.w - P.l - P.r, h = P.h - P.t - P.b, top = 30;
      const k = Math.min(w / (x1 - x0), (h - top) / (y1 - y0)), cx = (x0 + x1) / 2, lo = (y0 + y1) / 2 - (h - top) / k / 2;
      return { x: [cx - w / k / 2, cx + w / k / 2], y: [lo, lo + h / k] };
    }
    W('world-position', {
      title: 'From local to world space, one parent at a time',
      params: [
        { key: 'tank', label: 'Tank rotation', options: [[90, '90 degrees'], [0, '0 degrees'], [45, '45 degrees']], value: 90 },
        { key: 'barrel', label: 'Barrel rotation', options: [[-30, '-30 degrees'], [0, '0 degrees'], [30, '30 degrees']], value: -30 },
        { key: 'scale', label: 'Turret scale', options: [[1, '1'], [2, '2']], value: 1 }
      ],
      symbols: [['p', 'the muzzle point, in the coordinates reached so far'], ['s', 'the local scale of the object being applied'],
        ['θ', '"theta": the local rotation of the object being applied, in degrees'], ['pos', 'the local position of the object being applied, measured in its parent'],
        ['←', 'replace the value on the left with the value on the right']],
      code: [
        'p = (2, 0)                            # the muzzle, in the barrel\'s space',
        'for obj in [barrel, turret, tank]:    # up the chain, to the root',
        '    p = obj.scale * p                 # scale first',
        '    p = rotate(p, obj.angle)          # then turn around the pivot',
        '    p = p + obj.local_position        # then move into the parent\'s space',
        'world = p                             # C#: muzzle.position'
      ],
      nodes: [
        { id: 'start', label: ['The muzzle point:', 'p in barrel space'], why: 'The muzzle is an empty child at the tip of the barrel. Its local position says where it is in the barrel\'s own space, which moves and turns with the barrel.' },
        { id: 'scale', label: ['Scale: p ← s · p'], why: 'Each object first scales everything inside it: with a scale of 2, every offset inside it becomes twice as long.' },
        { id: 'rotate', label: ['Rotate: turn p by θ'], why: 'Then it turns everything inside it around its own pivot, by its local rotation.' },
        { id: 'move', label: ['Move: p ← p + pos'], why: 'Last, it adds its own local position, which is measured in its parent\'s space, so the point is now in the parent\'s space too.' },
        { id: 'parent', label: ['Is there a parent?'], kind: 'dec', why: 'Every object with a parent repeats the same three steps with that parent\'s values, up to the root, an object with no parent.' },
        { id: 'done', label: ['p is in world space'], kind: 'end', why: 'With the root applied, the coordinates are world coordinates: the numbers that position would show for the muzzle.' }
      ],
      edges: [
        { from: 'start', to: 'scale', label: 'the barrel first', why: 'The chain starts with the object the point belongs to, here the barrel, and works upwards.' },
        { from: 'scale', to: 'rotate', label: 'then', why: 'Scale works along the object\'s own axes, so it comes before the rotation turns them.' },
        { from: 'rotate', to: 'move', label: 'then', why: 'The rotation turns around the object\'s pivot, so it comes before the move away from it.' },
        { from: 'move', to: 'parent', label: 'one level up', why: 'The point is now measured in the parent\'s space, one level up the chain.' },
        { from: 'parent', to: 'scale', label: 'yes: the parent next', why: 'The parent applies its own scale, rotation and position, in the same order.' },
        { from: 'parent', to: 'done', label: 'no: the root', why: 'An object without a parent is placed directly in the world, so nothing is left to apply.' }
      ],
      run(p) {
        const T = Number(p.tank), B = Number(p.barrel), Sc = Number(p.scale) || 1;
        const objs = chain(T, B, Sc), Fw = frames(objs), Fb = Fw.barrel;
        const M = add(Fb.O, rot(mul(TIP, Fb.S), Fb.A));                // the muzzle in the world, which no step changes
        const pivots = [Fw.tank.O, Fw.turret.O, Fb.O, M];
        let q = TIP.slice();
        const F = { O: Fb.O.slice(), A: Fb.A, S: Fb.S };
        const steps = [], st = cap => ({ chain: pivots, O: F.O.slice(), A: F.A, S: F.S, p: q.slice(), M, cap });
        steps.push({ node: 'start', lines: [1], say: 'The muzzle sits 2 units along the barrel, so in the barrel\'s own space it is at (2, 0). To find it in the world, go up the chain: the barrel, then the turret, then the tank.',
          vars: [['p', pt(q)]], state: st('in barrel space: ' + pt(q)) });
        objs.forEach(o => {
          const q0 = q;
          q = mul(q, o.scale); F.S /= o.scale;
          steps.push({ node: 'scale', lines: [2, 3], say: o.scale === 1 ? 'The ' + o.name + '\'s scale is 1, so p stays ' + pt(q) + '.' : 'The ' + o.name + '\'s scale is ' + f(o.scale) + ': both coordinates of p are multiplied by ' + f(o.scale) + ', which gives ' + pt(q) + '. Everything inside the ' + o.name + ' is ' + f(o.scale) + ' times as large.',
            formula: 'p ← s · p = ' + f(o.scale) + ' · ' + pt(q0) + ' = ' + pt(q), vars: [['s', f(o.scale)], ['p', pt(q)]],
            ask: o.angle !== 0 && o.name === 'tank' ? 'The tank turns p next, ' + turn(o.angle) + '. Where will ' + pt(q) + ' land?' : undefined,
            state: st('scaled by the ' + o.name + ': ' + pt(q)) });
          const q1 = q;
          q = rot(q, o.angle); F.A -= o.angle;
          steps.push({ node: 'rotate', lines: [4], say: o.angle === 0 ? 'The ' + o.name + ' is not turned, so p stays ' + pt(q) + '.' : 'The ' + o.name + ' is turned ' + turn(o.angle) + ', so p turns the same way around the ' + o.name + '\'s pivot and becomes ' + pt(q) + '.',
            formula: 'turn ' + pt(q1) + ' by θ = ' + f(o.angle) + '°: ' + pt(q), vars: [['θ', f(o.angle) + '°'], ['p', pt(q)]], state: st('turned by the ' + o.name + ': ' + pt(q)) });
          const q2 = q;
          F.O = add(F.O, mul(rot(mul(o.pos, F.S), F.A), -1)); q = add(q, o.pos);
          steps.push({ node: 'move', lines: [5], say: 'Then the ' + o.name + '\'s local position, ' + pt(o.pos) + ', is added: p is now ' + pt(q) + ', measured in ' + (o.parent ? 'the ' + o.parent + '\'s space.' : 'world space.'),
            formula: 'p ← p + pos = ' + pt(q2) + ' + ' + pt(o.pos) + ' = ' + pt(q), vars: [['pos', pt(o.pos)], ['p', pt(q)]], state: st('in ' + (o.parent || 'world') + ' space: ' + pt(q)) });
          steps.push({ node: 'parent', lines: [2], say: o.parent ? 'The ' + o.name + ' has a parent, the ' + o.parent + ', so the same three steps follow with the ' + o.parent + '\'s values.' : 'The tank has no parent: it is a root object, so the chain ends here.',
            state: st('in ' + (o.parent || 'world') + ' space: ' + pt(q)) });
        });
        steps.push({ node: 'done', lines: [6], say: 'The muzzle is at ' + pt(q) + ' in the world. Unity runs this chain for you: muzzle.position, or barrel.TransformPoint with the point (2, 0, 0), returns this point directly.',
          vars: [['p', pt(q)]], state: st('in world space: ' + pt(q)) });
        steps.forEach(s => { if (s.ask === undefined) delete s.ask; });
        const pts = [];                                                  // every point drawn in any step decides the view
        steps.forEach(s => { const g = geom(s.state); pts.push(s.state.O, g.u, g.v, g.c, M, ...pivots); });
        const V = view(pts);
        steps.forEach(s => { s.state.view = V; });
        return steps;
      },
      draw(s, kit) {
        if (!s.view) return [];
        const fr = kit.frame(s.view.x, s.view.y), out = fr.shapes, sx = fr.sx, sy = fr.sy, g = geom(s);
        const L = (k, a, b, cls) => out.push({ k, t: 'l', x1: sx(a[0]), y1: sy(a[1]), x2: sx(b[0]), y2: sy(b[1]), cls });
        const ch = s.chain;
        for (let i = 0; i + 1 < ch.length; i++) L('bone' + i, ch[i], ch[i + 1], 'wp-faint');        // tank, turret, barrel, muzzle
        L('fx', s.O, g.u, 'wp-line'); L('fy', s.O, g.v, 'wp-line2');                               // the axes the numbers use
        L('px', s.O, g.c, 'wp-dash'); L('py', g.c, s.M, 'wp-dash');                                // p's coordinates along them
        ch.slice(0, 3).forEach((q, i) => out.push({ k: 'pv' + i, t: 'c', x: sx(q[0]), y: sy(q[1]), r: 3, cls: 'wp-pt' }));
        out.push({ k: 'o', t: 'c', x: sx(s.O[0]), y: sy(s.O[1]), r: 4, cls: 'wp-c0' });
        out.push({ k: 'm', t: 'c', x: sx(s.M[0]), y: sy(s.M[1]), r: 4.5, cls: 'wp-c1' });
        out.push({ k: 'lp', t: 't', x: sx(s.M[0]) + 7, y: sy(s.M[1]) - 7, s: 'p', cls: 'wp-txt' });
        out.push({ k: 'cap', t: 't', x: kit.P.l + 4, y: kit.P.t + 13, s: s.cap, cls: 'wp-txt' });
        return out;
      }
    });
  })();

  // ---------------------------------------------------------------- line of sight (lesson raycasts)
  (function () {
    const GUARD = [0, 0], FACING = [1, 0], RANGE = 8, HALF = 45;      // a guard at the origin looking along +x
    const WALL = { x0: 3, x1: 3.6, y0: -0.5, y1: 1.5 };                  // a wall seen from above
    const CASES = { open: [5, -1.5], wall: [5, 0.5], side: [2, 4], far: [10, 1] };
    const n2 = v => { const r = +v.toFixed(2); return String(Object.is(r, -0) ? 0 : r); };
    const pt = q => '(' + n2(q[0]) + ', ' + n2(q[1]) + ')';
    // Where a ray from the guard along u first meets the wall, as a distance, or null (the slab test for a box).
    function wallHit(u) {
      let lo = 0, hi = Infinity;
      for (const [o, d, a, b] of [[GUARD[0], u[0], WALL.x0, WALL.x1], [GUARD[1], u[1], WALL.y0, WALL.y1]]) {
        if (Math.abs(d) < 1e-12) { if (o < a || o > b) return null; continue; }
        let t1 = (a - o) / d, t2 = (b - o) / d;
        if (t1 > t2) [t1, t2] = [t2, t1];
        lo = Math.max(lo, t1); hi = Math.min(hi, t2);
        if (lo > hi) return null;
      }
      return lo;
    }
    W('line-of-sight', {
      title: 'Can the guard see the player? Range, view cone, then a raycast',
      params: [{ key: 'player', label: 'Player', options: [['open', 'In the open, in front'], ['wall', 'Behind a wall'], ['side', 'Off to the side'], ['far', 'Too far away']], value: 'open' }],
      symbols: [['d', 'the distance from the guard to the player'], ['f', 'the direction the guard faces, of length 1'],
        ['u', 'the direction from the guard to the player, of length 1'], ['dot', 'the dot product of two directions: the cosine of the angle between them']],
      code: [
        'to_player = player - guard',
        'd = length(to_player)',
        'if d > view_distance: return False                  # too far away',
        'u = to_player / d',
        'if dot(f, u) < cos(half_angle): return False        # outside the view cone',
        'hit = raycast(guard, u, d)                          # C#: Physics.Raycast(eye, u, out hit, d, mask)',
        'return hit is None or hit.object is player          # nothing in between'
      ],
      nodes: [
        { id: 'start', label: ['From the guard to the player:', 'direction u, distance d'], why: 'Every test below needs the arrow from the guard to the player: its length and its direction.' },
        { id: 'range', label: ['d within the view distance?'], kind: 'dec', why: 'The cheapest test comes first: a player beyond the view distance cannot be seen, whatever else is true.' },
        { id: 'cone', label: ['dot(f, u) at least cos(45°)?'], kind: 'dec', why: 'The dot product of two directions is the cosine of the angle between them, so this tests whether the player is within 45 degrees of where the guard looks, without computing an angle.' },
        { id: 'ray', label: ['Raycast from the guard', 'towards the player'], why: 'Only now does the physics engine get involved: the ray reports the first collider along the line, up to the player\'s distance.' },
        { id: 'blocked', label: ['Something hit before', 'the player?'], kind: 'dec', why: 'If the first thing the ray meets is not the player, something stands in between.' },
        { id: 'sees', label: ['The guard sees the player'], kind: 'end', why: 'Every test passed: the player is close enough, inside the cone, and nothing blocks the line.' },
        { id: 'not', label: ['The guard does not', 'see the player'], kind: 'end', why: 'One test failed, and the later, more expensive tests never ran.' }
      ],
      edges: [
        { from: 'start', to: 'range', label: 'check', why: 'With the distance known, the range test is one comparison.' },
        { from: 'range', to: 'cone', label: 'yes', why: 'Close enough, so the direction matters next.' },
        { from: 'range', to: 'not', label: 'no: too far', why: 'Beyond the view distance, so the guard cannot see the player.' },
        { from: 'cone', to: 'ray', label: 'yes', why: 'Inside the cone, so only obstacles can still hide the player.' },
        { from: 'cone', to: 'not', label: 'no: outside the cone', why: 'The player is beside or behind the guard.' },
        { from: 'ray', to: 'blocked', label: 'first hit', why: 'The ray reports the nearest collider it meets.' },
        { from: 'blocked', to: 'not', label: 'yes: a wall', why: 'Something stands between the guard and the player.' },
        { from: 'blocked', to: 'sees', label: 'no: the player', why: 'The first thing the ray meets is the player.' }
      ],
      run(p) {
        const P = CASES[p.player] || CASES.open, steps = [];
        const v = [P[0] - GUARD[0], P[1] - GUARD[1]], d = Math.hypot(v[0], v[1]), u = [v[0] / d, v[1] / d];
        const st = extra => Object.assign({ player: P, u, d }, extra || {});
        steps.push({ node: 'start', lines: [1, 2], say: 'The player stands at ' + pt(P) + '. The arrow from the guard to the player has length ' + n2(d) + ', and dividing it by that length gives the direction ' + pt(u) + '.',
          formula: 'd = ' + n2(d) + ', u = ' + pt(u), vars: [['d', n2(d)], ['u', pt(u)]], state: st({ arrow: true }) });
        if (d > RANGE) {
          steps.push({ node: 'range', lines: [3], say: n2(d) + ' is more than the view distance of ' + RANGE + ', so the guard cannot see that far.', formula: 'd = ' + n2(d) + ' > ' + RANGE, state: st({ arrow: true }) });
          steps.push({ node: 'not', lines: [3], say: 'The test stops here: no cone test and no raycast were needed.', state: st({ arrow: true, verdict: 'too far' }) });
          return steps;
        }
        steps.push({ node: 'range', lines: [3], say: n2(d) + ' is within the view distance of ' + RANGE + '.', formula: 'd = ' + n2(d) + ' ≤ ' + RANGE, state: st({ arrow: true }) });
        const dot = FACING[0] * u[0] + FACING[1] * u[1], need = Math.cos(HALF * Math.PI / 180);
        if (dot < need) {
          steps.push({ node: 'cone', lines: [4, 5], say: 'The dot product of the facing and the direction is ' + n2(dot) + ', less than the cosine of 45 degrees, ' + n2(need) + ': the player is outside the view cone.',
            formula: 'dot(f, u) = ' + n2(dot) + ' < ' + n2(need), vars: [['dot', n2(dot)]], state: st({ arrow: true, cone: true }) });
          steps.push({ node: 'not', lines: [5], say: 'The guard looks the other way, so no raycast was needed.', state: st({ arrow: true, cone: true, verdict: 'outside the cone' }) });
          return steps;
        }
        steps.push({ node: 'cone', lines: [4, 5], say: 'The dot product is ' + n2(dot) + ', at least ' + n2(need) + ', the cosine of 45 degrees: the player is inside the view cone.',
          formula: 'dot(f, u) = ' + n2(dot) + ' ≥ ' + n2(need), vars: [['dot', n2(dot)]], ask: 'Will the ray reach the player, or meet the wall first?', state: st({ arrow: true, cone: true }) });
        const w = wallHit(u), blocked = w !== null && w < d, reach = blocked ? w : d;
        const hit = [GUARD[0] + u[0] * reach, GUARD[1] + u[1] * reach];
        steps.push({ node: 'ray', lines: [6], say: 'The ray leaves the guard along ' + pt(u) + ' and checks up to the player\'s distance, ' + n2(d) + '.', state: st({ cone: true, ray: hit }) });
        if (blocked) {
          steps.push({ node: 'blocked', lines: [7], say: 'The ray meets the wall at ' + pt(hit) + ', only ' + n2(w) + ' from the guard, before it reaches the player.', formula: 'first hit: wall at distance ' + n2(w), state: st({ cone: true, ray: hit, mark: hit }) });
          steps.push({ node: 'not', lines: [7], say: 'The wall hides the player, even though the player is close and in front.', state: st({ cone: true, ray: hit, mark: hit, verdict: 'blocked' }) });
        } else {
          steps.push({ node: 'blocked', lines: [7], say: 'Nothing lies between them: the first collider the ray meets is the player, at ' + n2(d) + '.', formula: 'first hit: player at distance ' + n2(d), state: st({ cone: true, ray: hit }) });
          steps.push({ node: 'sees', lines: [7], say: 'The guard sees the player and can raise the alarm.', state: st({ cone: true, ray: hit, verdict: 'seen' }) });
        }
        return steps;
      },
      draw(s, kit) {
        if (!s.player) return [];
        const fr = kit.frame([-1, 11], [-3, 5]), out = fr.shapes, sx = fr.sx, sy = fr.sy;
        const L = (k, a, b, cls) => out.push({ k, t: 'l', x1: sx(a[0]), y1: sy(a[1]), x2: sx(b[0]), y2: sy(b[1]), cls });
        out.push({ k: 'wall', t: 'r', x: sx(WALL.x0), y: sy(WALL.y1), w: sx(WALL.x1) - sx(WALL.x0), h: sy(WALL.y0) - sy(WALL.y1), cls: 'wp-bar2' });
        if (s.cone) {
          const a = HALF * Math.PI / 180;
          L('c1', GUARD, [RANGE * Math.cos(a), RANGE * Math.sin(a)], 'wp-faint');
          L('c2', GUARD, [RANGE * Math.cos(a), -RANGE * Math.sin(a)], 'wp-faint');
          let d = '';
          for (let i = 0; i <= 18; i++) { const t = -a + 2 * a * i / 18; d += (i ? ' L' : 'M') + sx(RANGE * Math.cos(t)).toFixed(1) + ' ' + sy(RANGE * Math.sin(t)).toFixed(1); }
          out.push({ k: 'arc', t: 'p', d, cls: 'wp-faint' });
        }
        if (s.arrow) L('arrow', GUARD, s.player, 'wp-dash');
        if (s.ray) L('ray', GUARD, s.ray, 'wp-line');
        L('face', GUARD, [1.5, 0], 'wp-line2');
        out.push({ k: 'g', t: 'c', x: sx(GUARD[0]), y: sy(GUARD[1]), r: 5, cls: 'wp-c0' });
        out.push({ k: 'p', t: 'c', x: sx(s.player[0]), y: sy(s.player[1]), r: 5, cls: 'wp-c1' });
        if (s.mark) out.push({ k: 'm', t: 'c', x: sx(s.mark[0]), y: sy(s.mark[1]), r: 4, cls: 'wp-q' });
        out.push({ k: 'lg', t: 't', x: sx(GUARD[0]) + 2, y: sy(GUARD[1]) + 16, s: 'guard', cls: 'wp-txt', a: 'middle' });
        out.push({ k: 'lw', t: 't', x: sx(3.3), y: sy(WALL.y1) - 6, s: 'wall', cls: 'wp-txt', a: 'middle' });
        out.push({ k: 'lp', t: 't', x: sx(s.player[0]), y: sy(s.player[1]) + (s.player[1] > 3 ? 16 : -9), s: 'player', cls: 'wp-txt', a: s.player[0] > 9 ? 'end' : 'middle' });
        if (s.verdict) out.push({ k: 'v', t: 't', x: kit.P.w - kit.P.r - 4, y: kit.P.t + 12, s: s.verdict, cls: 'wp-txt', a: 'end' });
        return out;
      }
    });
  })();

  // ---------------------------------------------------------------- requests to a game manager (lesson game-state-saving)
  (function () {
    const ALLOWED = { Menu: ['Playing'], Playing: ['Paused', 'GameOver'], Paused: ['Playing', 'Menu'], GameOver: ['Playing', 'Menu'] };
    const SEQS = { a: ['Playing', 'Paused', 'GameOver', 'Playing', 'GameOver'], b: ['Paused', 'Playing', 'Paused', 'Menu', 'Playing'] };
    const NAMES = { Menu: 'on the menu', Playing: 'playing', Paused: 'paused', GameOver: 'over' };
    const scaleOf = s => (s === 'Paused' ? 0 : 1);
    W('game-states', {
      title: 'Requests to the game manager: allowed or refused',
      params: [{ key: 'seq', label: 'Requests', options: [['a', 'A game over while paused'], ['b', 'A pause on the menu']], value: 'a' }],
      symbols: [],
      code: [
        'def try_change(next_state):',
        '    if next_state not in ALLOWED[state]:',
        '        return False                  # refused: nothing changes',
        '    state = next_state',
        '    time_scale = 0 if state == "Paused" else 1',
        '    state_changed(state)              # listeners show or hide their menus',
        '    return True'
      ],
      nodes: [
        { id: 'ask', label: ['A script asks for a new state'], why: 'Any script may ask, such as the pause key, a timer or the player\'s health, but only the game manager decides, so the state never changes behind its back.' },
        { id: 'check', label: ['Is that move in the table', 'for the current state?'], kind: 'dec', why: 'The table lists, for each state, the states it may move to, so one lookup answers the question.' },
        { id: 'change', label: ['Change the state'], why: 'The move is allowed, so the new state replaces the old one.' },
        { id: 'scale', label: ['Set the time scale:', '0 when paused, 1 otherwise'], why: 'Pausing is part of entering the Paused state, so every way of pausing stops game time in the same way.' },
        { id: 'tell', label: ['Raise StateChanged'], why: 'Menus, music and the HUD subscribed to the event and react on their own; the manager does not need to know about them.' },
        { id: 'refuse', label: ['Refuse: nothing changes'], kind: 'end', why: 'A move that makes no sense, such as a game over while paused, is ignored, and the game stays as it was.' }
      ],
      edges: [
        { from: 'ask', to: 'check', label: 'look up', why: 'Every request is checked against the table first.' },
        { from: 'check', to: 'change', label: 'yes', why: 'The table allows this move from the current state.' },
        { from: 'check', to: 'refuse', label: 'no', why: 'The table has no such move from the current state.' },
        { from: 'change', to: 'scale', label: 'then', why: 'With the new state set, the time scale follows from it.' },
        { from: 'scale', to: 'tell', label: 'then', why: 'Only once the state and the time scale agree are the listeners told.' },
        { from: 'tell', to: 'ask', label: 'next request', why: 'The manager waits for the next request.' },
        { from: 'refuse', to: 'ask', label: 'next request', why: 'A refused request changed nothing, and the manager waits for the next one.' }
      ],
      run(p) {
        const seq = SEQS[p.seq] || SEQS.a, steps = [], hist = [[0, 'Menu']];
        let state = 'Menu';
        const st = extra => Object.assign({ hist: hist.slice(), n: seq.length, state }, extra || {});
        seq.forEach((want, k) => {
          const i = k + 1, allowed = ALLOWED[state], ok = allowed.includes(want);
          steps.push({ node: 'ask', lines: [1], say: 'Request ' + i + ': move to ' + want + ', while the game is ' + NAMES[state] + '.', vars: [['state', state], ['timeScale', String(scaleOf(state))]], state: st({ at: i }) });
          const check = { node: 'check', lines: [2], say: 'From ' + state + ' the table allows ' + allowed.join(' or ') + '. ' + (ok ? want + ' is one of them.' : want + ' is not.'), formula: state + ' allows ' + allowed.join(', '), plain: true, state: st({ at: i }) };
          if (!ok && k === 2) check.ask = 'Will the manager accept a game over while the game is paused?';
          steps.push(check);
          if (!ok) {
            hist.push([i, state]);
            steps.push({ node: 'refuse', lines: [3], say: 'Refused. The game stays ' + NAMES[state] + ', and the time scale stays at ' + scaleOf(state) + '.', state: st({ at: i, refused: i }) });
            return;
          }
          state = want;
          hist.push([i, state]);
          steps.push({ node: 'change', lines: [4], say: 'The state is now ' + state + '.', vars: [['state', state]], state: st({ at: i }) });
          steps.push({ node: 'scale', lines: [5], say: state === 'Paused' ? 'Paused, so the time scale drops to 0: physics, scaled movement and WaitForSeconds stop.' : 'Not paused, so the time scale is 1 and game time runs as normal.', vars: [['timeScale', String(scaleOf(state))]], state: st({ at: i }) });
          steps.push({ node: 'tell', lines: [6], say: 'StateChanged fires with ' + state + ', and ' + (state === 'Paused' ? 'the pause menu shows itself.' : state === 'GameOver' ? 'the game-over screen appears.' : state === 'Menu' ? 'the main menu comes back.' : 'the HUD shows again.'), state: st({ at: i }) });
        });
        return steps;
      },
      draw(s, kit) {
        if (!s.hist) return [];
        const fr = kit.frame([0, s.n], [-0.3, 1.45], ['request', 'time scale']), out = fr.shapes, sx = fr.sx, sy = fr.sy;
        let d = '';
        s.hist.forEach(([i, st], j) => {
          const y = sy(scaleOf(st)).toFixed(1), x = sx(i).toFixed(1);
          d += (j ? ' V' + y : 'M' + x + ' ' + y) + ' H' + sx(j + 1 < s.hist.length ? s.hist[j + 1][0] : i).toFixed(1);
          out.push({ k: 'pt' + i, t: 'c', x: sx(i), y: sy(scaleOf(st)), r: 4, cls: s.refused === i ? 'wp-q' : 'wp-c0' });
        });
        out.push({ k: 'step', t: 'p', d, cls: 'wp-line' });
        out.push({ k: 'now', t: 'l', x1: sx(s.at), y1: sy(-0.25), x2: sx(s.at), y2: sy(1.4), cls: 'wp-dash' });
        out.push({ k: 'st', t: 't', x: kit.P.w - kit.P.r - 4, y: kit.P.t + 12, s: (s.refused ? 'refused, still ' : 'now ') + s.state, cls: 'wp-txt', a: 'end' });
        return out;
      }
    });
  })();

  // ---------------------------------------------------------------- one frame of a guard's state machine (lesson enemy-state-machines)
  (function () {
    const VIEW = 8, REACH = 1.5, GIVE_UP = 2, DT = 0.5;
    const RUNS = { walks: [[12, true], [7, true], [4, true], [1.2, true], [2.5, true], [9, true]], hides: [[6, true], [5, true], [5, false], [5, false], [5, false], [5, false]] };
    W('enemy-brain', {
      title: 'One frame of a guard: sense, check the transitions of its state, act',
      params: [{ key: 'run', label: 'The player', options: [['walks', 'Walks up to the guard, then backs off'], ['hides', 'Is seen, then hides behind a wall']], value: 'walks' }],
      symbols: [],
      code: [
        'sees = line_of_sight and distance <= VIEW',
        'unseen = 0 if sees else unseen + dt',
        'if state == "Patrol" and sees: state = "Chase"',
        'elif state == "Chase" and distance <= REACH: state = "Attack"',
        'elif state == "Chase" and unseen >= GIVE_UP: state = "Patrol"',
        'elif state == "Attack" and distance > REACH: state = "Chase"',
        'act(state)    # walk the route, run at the player, or strike'
      ],
      nodes: [
        { id: 'sense', label: ['Sense: how far the player is,', 'and whether the guard sees it'], why: 'Every decision this frame uses what the guard can perceive now, so sensing comes first.' },
        { id: 'q1', label: ['Patrolling, and it', 'sees the player?'], kind: 'dec', why: 'A patrolling guard has one way out: seeing the player, within the view distance and with a clear line of sight.' },
        { id: 'q2', label: ['Chasing, and the player', 'within reach?'], kind: 'dec', why: 'A chasing guard that has closed in far enough starts to strike.' },
        { id: 'q3', label: ['Chasing, and unseen for', '2 seconds?'], kind: 'dec', why: 'A chasing guard that has lost sight of the player for long enough gives up and goes back to its route.' },
        { id: 'q4', label: ['Attacking, and the player', 'out of reach?'], kind: 'dec', why: 'An attacking guard goes back to chasing when the player steps out of reach.' },
        { id: 'switch', label: ['Switch to the new state'], why: 'The first transition that applies sets the new state; the ones after it are not checked this frame.' },
        { id: 'act', label: ['Act in the state it is in now'], kind: 'end', why: 'Whatever the transitions decided, the guard now does the behaviour of its current state for one frame.' }
      ],
      edges: [
        { from: 'sense', to: 'q1', label: 'check', why: 'With fresh senses, the transitions are checked in order, as in an if and elif chain.' },
        { from: 'q1', to: 'q2', label: 'no', why: 'This transition does not apply, so the next one is checked.' },
        { from: 'q2', to: 'q3', label: 'no', why: 'This transition does not apply, so the next one is checked.' },
        { from: 'q3', to: 'q4', label: 'no', why: 'This transition does not apply, so the last one is checked.' },
        { from: 'q4', to: 'switch', label: 'yes: Chase', why: 'The player stepped back, so the guard closes in again.' },
        { from: 'q1', to: 'switch', label: 'yes: Chase', why: 'The guard has spotted the player and starts to chase.' },
        { from: 'q2', to: 'switch', label: 'yes: Attack', why: 'The player is close enough to strike.' },
        { from: 'q3', to: 'switch', label: 'yes: Patrol', why: 'The guard gives up and returns to its route.' },
        { from: 'q4', to: 'act', label: 'no: the state stays', why: 'No transition applies, so the guard stays in the state it was in.' },
        { from: 'switch', to: 'act', label: 'then', why: 'With the state settled for this frame, the guard acts.' },
        { from: 'act', to: 'sense', label: 'next frame', why: 'Half a second later the whole cycle runs again.' }
      ],
      run(p) {
        const rows = RUNS[p.run] || RUNS.walks, steps = [];
        let state = 'Patrol', unseen = 0;
        rows.forEach(([distance, los], i) => {
          const t = f(i * DT), sees = los && distance <= VIEW, before = state;
          unseen = sees ? 0 : unseen + DT;
          const st = extra => Object.assign({ distance, los, state, t: i * DT }, extra || {});
          steps.push({ node: 'sense', lines: [1, 2], say: 'At ' + t + ' s the player is ' + f(distance) + ' m away' + (los ? '' : ', behind a wall') + '. ' + (sees ? 'The guard sees the player.' : distance > VIEW && los ? 'That is beyond the view distance of ' + VIEW + ' m, so the guard does not see the player.' : 'The wall blocks the view, so the guard does not see the player; ' + f(unseen) + ' s without sight so far.'), vars: [['distance', f(distance) + ' m'], ['sees', sees ? 'yes' : 'no'], ['unseen', f(unseen) + ' s']], state: st() });
          // The four transitions in order; the first that applies changes the state, as in the code's if and elif chain.
          const checks = [
            ['q1', 3, state === 'Patrol' && sees, 'Chase', state === 'Patrol' ? 'Patrolling, and it does not see the player.' : 'It is not patrolling, so this one does not apply.', 'It was patrolling and now sees the player: Patrol becomes Chase.'],
            ['q2', 4, state === 'Chase' && sees && distance <= REACH, 'Attack', state === 'Chase' ? 'Chasing, but the player is not within the reach of ' + REACH + ' m.' : 'It is not chasing, so this one does not apply.', f(distance) + ' m is within the reach of ' + REACH + ' m: Chase becomes Attack.'],
            ['q3', 5, state === 'Chase' && unseen >= GIVE_UP, 'Patrol', state === 'Chase' ? (sees ? 'Chasing, and the player is in sight.' : 'Out of sight for ' + f(unseen) + ' s, less than ' + GIVE_UP + ' s, so it keeps the chase.') : 'It is not chasing, so this one does not apply.', 'It has not seen the player for ' + f(unseen) + ' s, the full ' + GIVE_UP + ' s: Chase becomes Patrol.'],
            ['q4', 6, state === 'Attack' && distance > REACH, 'Chase', state === 'Attack' ? 'Attacking, and the player is still within reach.' : 'It is not attacking, so this one does not apply.', f(distance) + ' m is out of reach: Attack becomes Chase.']
          ];
          let changed = false;
          for (const [node, line, fires, next, no, yes] of checks) {
            steps.push({ node, lines: [line], say: fires ? yes : no, state: st() });
            if (fires) {
              steps.push({ node: 'switch', lines: [line], say: 'The state changes from ' + state + ' to ' + next + ', and the checks stop for this frame.', vars: [['state', next]], state: st() });
              state = next; changed = true; break;
            }
          }
          const act = state === 'Patrol' ? 'walks its route between waypoints' : state === 'Chase' ? (sees ? 'runs at the player' : 'runs to where it last saw the player') : 'stands and strikes';
          steps.push({ node: 'act', lines: [7], say: (changed && state !== before ? 'Now in ' : 'Still in ') + state + ', the guard ' + act + '.', state: st({ acted: true }) });
        });
        return steps;
      },
      draw(s, kit) {
        if (s.distance == null) return [];
        const fr = kit.frame([-2, 13], [-5.06, 5.06], ['metres', '']), out = fr.shapes, sx = fr.sx, sy = fr.sy;
        const ring = (k, r, cls) => {
          let d = '';
          for (let i = 0; i <= 48; i++) { const a = i / 48 * 2 * Math.PI; d += (i ? ' L' : 'M') + sx(r * Math.cos(a)).toFixed(1) + ' ' + sy(r * Math.sin(a)).toFixed(1); }
          out.push({ k, t: 'p', d, cls });
        };
        ring('view', VIEW, 'wp-faint');
        ring('reach', REACH, 'wp-dash');
        if (!s.los) out.push({ k: 'wall', t: 'r', x: sx(3), y: sy(1.8), w: sx(3.5) - sx(3), h: sy(-1.8) - sy(1.8), cls: 'wp-bar2' });
        out.push({ k: 'sight', t: 'l', x1: sx(0), y1: sy(0), x2: sx(s.distance), y2: sy(0), cls: s.los && s.distance <= VIEW ? 'wp-line' : 'wp-faint' });
        out.push({ k: 'g', t: 'c', x: sx(0), y: sy(0), r: 5, cls: 'wp-c0' });
        out.push({ k: 'p', t: 'c', x: sx(s.distance), y: sy(0), r: 5, cls: 'wp-c1' });
        out.push({ k: 'lg', t: 't', x: sx(0), y: sy(0) + 18, s: 'guard', cls: 'wp-txt', a: 'middle' });
        out.push({ k: 'lp', t: 't', x: Math.min(sx(s.distance), 262), y: sy(0) - 10, s: 'player', cls: 'wp-txt', a: 'middle' });
        out.push({ k: 'st', t: 't', x: kit.P.w - kit.P.r - 4, y: kit.P.t + 12, s: s.state, cls: 'wp-txt', a: 'end' });
        return out;
      }
    });
  })();

  // ---------------------------------------------------------------- A* on a small grid (lesson pathfinding-astar)
  (function () {
    const MAP = ['S....', '###..', 'G....'];                     // 3 rows by 5 columns: a wall between S and G
    const find = ch => { for (let r = 0; r < MAP.length; r++) { const c = MAP[r].indexOf(ch); if (c >= 0) return [r, c]; } return null; };
    const START = find('S'), GOAL = find('G');
    const key = c => c[0] + ',' + c[1], cellName = c => '(' + c[0] + ', ' + c[1] + ')';
    const free = c => c[0] >= 0 && c[0] < MAP.length && c[1] >= 0 && c[1] < MAP[0].length && MAP[c[0]][c[1]] !== '#';
    W('astar', {
      title: 'A* on a small grid: always expand the open cell with the lowest f',
      params: [{ key: 'h', label: 'Estimate', options: [['manhattan', 'A*: Manhattan distance'], ['zero', 'Dijkstra: no estimate']], value: 'manhattan' }],
      symbols: [['g', 'the cost of the best path found so far from the start'], ['h', 'the estimated cost from a cell to the goal'], ['f', 'g plus h: the estimated cost of a whole path through the cell']],
      code: [
        'open_set = [start]; g[start] = 0',
        'while open_set:',
        '    cell = open cell with the lowest f = g + h',
        '    if cell == goal: break',
        '    for nxt in neighbours(cell):',
        '        if g[cell] + 1 < g.get(nxt, inf):',
        '            g[nxt], parent[nxt] = g[cell] + 1, cell',
        '            open_set.add(nxt)',
        'path = parents back from the goal, reversed'
      ],
      nodes: [
        { id: 'init', label: ['Put the start in the open set,', 'with g = 0'], why: 'The search grows outwards from the start, whose cost from itself is 0.' },
        { id: 'pick', label: ['Take the open cell with', 'the lowest f'], why: 'f adds the cost so far to the estimate still to go, so the most promising cell comes first.' },
        { id: 'goal', label: ['Is it the goal?'], kind: 'dec', why: 'The search may stop once the goal comes out of the open set: no open cell can lead to a cheaper path.' },
        { id: 'expand', label: ['Give each neighbour a lower g', 'and a parent, if this cell does'], why: 'Going through this cell may be the cheapest way found so far to its neighbours; if so, they remember it as their parent.' },
        { id: 'rebuild', label: ['Follow the parents back', 'from the goal'], kind: 'end', why: 'Each cell knows the cell it was reached from, so the path can be read backwards from the goal and then reversed.' }
      ],
      edges: [
        { from: 'init', to: 'pick', label: 'start', why: 'The open set holds one cell, the start.' },
        { from: 'pick', to: 'goal', label: 'check', why: 'Before doing any more work, check whether this is where the search is going.' },
        { from: 'goal', to: 'expand', label: 'no', why: 'Not the goal yet, so the search spreads from this cell.' },
        { from: 'expand', to: 'pick', label: 'next', why: 'The open set has changed, so the next cell to expand is chosen again.' },
        { from: 'goal', to: 'rebuild', label: 'yes', why: 'The goal is reached at the lowest cost, so the path is ready to rebuild.' }
      ],
      run(p) {
        const useH = p.h !== 'zero';
        const H = c => (useH ? Math.abs(c[0] - GOAL[0]) + Math.abs(c[1] - GOAL[1]) : 0);
        const g = {}, parent = {}, open = [START], closed = [], steps = [];
        g[key(START)] = 0;
        const st = extra => Object.assign({ open: open.map(key), closed: closed.slice() }, extra || {});
        steps.push({ node: 'init', lines: [1], say: 'The start ' + cellName(START) + ' goes into the open set with g = 0' + (useH ? ', and h = ' + H(START) + ', its Manhattan distance to the goal.' : '. With no estimate, h is 0 for every cell.'), vars: [['g', '0'], ['h', String(H(START))], ['f', String(H(START))]], state: st() });
        while (open.length) {
          let bi = 0;
          for (let i = 1; i < open.length; i++) {
            const a = open[i], b = open[bi], fa = g[key(a)] + H(a), fb = g[key(b)] + H(b);
            if (fa < fb || (fa === fb && H(a) < H(b))) bi = i;
          }
          const cell = open.splice(bi, 1)[0], gc = g[key(cell)], f = gc + H(cell);
          closed.push(key(cell));
          steps.push({ node: 'pick', lines: [3], say: 'The open cell with the lowest f is ' + cellName(cell) + ': g is ' + gc + ' and h is ' + H(cell) + ', so f is ' + f + '.', formula: 'f = ' + gc + ' + ' + H(cell) + ' = ' + f, vars: [['g', String(gc)], ['h', String(H(cell))], ['f', String(f)]], state: st({ cur: key(cell) }) });
          if (cell[0] === GOAL[0] && cell[1] === GOAL[1]) {
            steps.push({ node: 'goal', lines: [4], say: 'It is the goal, reached after expanding ' + closed.length + ' cells.', state: st({ cur: key(cell) }) });
            const path = [];
            for (let c = cell; c; c = parent[key(c)]) path.push(c);
            path.reverse();
            steps.push({ node: 'rebuild', lines: [9], say: 'Following the parents back from the goal and reversing the list gives a path of ' + (path.length - 1) + ' steps, around the end of the wall.', state: st({ cur: key(cell), path: path.map(key) }) });
            return steps;
          }
          steps.push({ node: 'goal', lines: [4], say: cellName(cell) + ' is not the goal, so its neighbours are tried.', state: st({ cur: key(cell) }) });
          const changed = [];
          for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            const n = [cell[0] + d[0], cell[1] + d[1]];
            if (!free(n)) continue;
            const k = key(n), ng = gc + 1;
            if (!(k in g) || ng < g[k]) {
              g[k] = ng; parent[k] = cell;
              if (!open.some(o => key(o) === k)) open.push(n);
              changed.push(cellName(n) + ' gets g ' + ng);
            }
          }
          steps.push({ node: 'expand', lines: [5, 6, 7, 8], say: changed.length ? andList(changed) + ', with ' + cellName(cell) + ' as parent.' : 'No neighbour gets a lower g through ' + cellName(cell) + ', so nothing changes.', state: st({ cur: key(cell) }) });
        }
        return steps;
      },
      draw(s) {
        if (!s.open) return [];
        const out = [], size = 46, x0 = 50, y0 = 34;
        for (let r = 0; r < MAP.length; r++) for (let c = 0; c < MAP[0].length; c++) {
          const k = r + ',' + c;
          const cls = MAP[r][c] === '#' ? 'wp-bar-off' : s.closed.includes(k) ? 'wp-bar' : s.open.includes(k) ? 'wp-bar2' : 'wp-cell';
          out.push({ k: 'c' + r + '-' + c, t: 'r', x: x0 + c * size, y: y0 + r * size, w: size - 2, h: size - 2, cls });
        }
        if (s.cur) { const [r, c] = s.cur.split(',').map(Number); out.push({ k: 'cur', t: 'r', x: x0 + c * size - 2, y: y0 + r * size - 2, w: size + 2, h: size + 2, cls: 'wp-hl' }); }
        if (s.path) {
          const pts = s.path.map(k => k.split(',').map(Number)).map(([r, c]) => (x0 + c * size + size / 2 - 1).toFixed(1) + ' ' + (y0 + r * size + size / 2 - 1).toFixed(1));
          out.push({ k: 'path', t: 'p', d: 'M' + pts.join(' L'), cls: 'wp-line' });
        }
        out.push({ k: 'S', t: 't', x: x0 + START[1] * size + size / 2 - 1, y: y0 + START[0] * size + size / 2 + 3, s: 'S', cls: 'wp-txt', a: 'middle' });
        out.push({ k: 'G', t: 't', x: x0 + GOAL[1] * size + size / 2 - 1, y: y0 + GOAL[0] * size + size / 2 + 3, s: 'G', cls: 'wp-txt', a: 'middle' });
        out.push({ k: 'key', t: 't', x: x0, y: 24, s: 'amber: open   blue: expanded', cls: 'wp-txt', a: 'start' });
        return out;
      }
    });
  })();

  // ---------------------------------------------------------------- smoothing frame times (lesson profiling-performance)
  (function () {
    // Frames 767 to 790 of data/frame_times_synthetic.csv: about 50 enemies, and a garbage collection at frame 778.
    const BUILT = {
      X: [767, 768, 769, 770, 771, 772, 773, 774, 775, 776, 777, 778, 779, 780, 781, 782, 783, 784, 785, 786, 787, 788, 789, 790],
      Y: [14.45, 13.95, 15.06, 14.02, 14.61, 14.29, 14.51, 14.5, 14.43, 14.37, 14.8, 22.41, 14.46, 14.3, 14.75, 14.15, 14.74, 14.31, 14.21, 14.74, 14.41, 14.18, 14.92, 14.99]
    };
    const BUDGET = 1000 / 60;
    function prep(data) {
      if (!data) return { X: BUILT.X, Y: BUILT.Y, ms: true };
      const order = data.X.map((x, i) => i).sort((a, b) => data.X[a] - data.X[b] || a - b);
      return { X: order.map(i => data.X[i]), Y: order.map(i => data.Y[i]), ms: false };
    }
    function smooth(D, alpha) {                             // the running average before each frame, and the spikes
      const n = D.Y.length, m = D.Y.reduce((a, v) => a + v, 0) / n;
      const sigma = Math.sqrt(D.Y.reduce((a, v) => a + (v - m) * (v - m), 0) / n);
      const S = [D.Y[0]], spikes = [];
      for (let i = 1; i < n; i++) {
        const s = S[i - 1];
        if (D.Y[i] - s > 1.5 * sigma) spikes.push(i);
        S.push(s + alpha * (D.Y[i] - s));
      }
      return { S, spikes, sigma };
    }
    W('frame-smoothing', {
      title: 'Smoothing frame times, and the spikes an average hides',
      data: { kind: 'xy' },
      params: [{ key: 'alpha', label: 'Smoothing', options: [[0.1, '0.1: slow and steady'], [0.3, '0.3: quick to follow']], value: 0.1 }],
      symbols: [['s', 'the smoothed frame time: a running average of the frames so far'], ['x', 'the time of the newest frame'],
        ['α', 'the smoothing factor: how far the average moves towards each new frame, from 0 to 1'],
        ['σ', 'the standard deviation of all the frame times: how far they usually spread around their mean'],
        ['←', 'replace the value on the left with the value on the right']],
      code: [
        'frames = frame_times_in_order()          # one time per frame',
        'sigma = standard_deviation(frames)',
        's = frames[0]                            # the average starts at the first frame',
        'for x in frames[1:]:',
        '    if x - s > 1.5 * sigma:              # far above the average so far',
        '        spikes.append(x)',
        '    s = s + alpha * (x - s)              # move part of the way towards x',
        'print("smoothed:", s, "spikes:", spikes)'
      ],
      nodes: [
        { id: 'start', label: ['Start the average', 'at the first frame'], why: 'With nothing to average yet, the first frame time is the best guess of what a typical frame costs.' },
        { id: 'next', label: ['Take the next frame'], why: 'Frames arrive one at a time, in order, just as a frame-time counter in a game receives them.' },
        { id: 'check', label: ['Is it far above', 'the average so far?'], kind: 'dec', why: 'A frame much slower than the frames before it is a hitch the player feels, such as a garbage collection, even when the average looks fine.' },
        { id: 'mark', label: ['Mark it as a spike'], why: 'Spikes are counted apart, because the average on its own would barely show them.' },
        { id: 'blend', label: ['Move the average part', 'of the way to this frame'], why: 'Each new frame pulls the average towards itself by the smoothing factor: a small factor gives a steady number, a large one follows changes quickly.' },
        { id: 'more', label: ['Any frames left?'], kind: 'dec', why: 'The loop runs once for every frame after the first.' },
        { id: 'done', label: ['Report the average', 'and the spikes'], kind: 'end', why: 'Both numbers matter: the average says how fast the game usually runs, the spikes say how often it stutters.' }
      ],
      edges: [
        { from: 'start', to: 'next', label: 'begin', why: 'The loop starts with the second frame.' },
        { from: 'next', to: 'check', label: 'compare', why: 'Each frame is compared with the average of the frames before it.' },
        { from: 'check', to: 'mark', label: 'yes', why: 'The frame is more than one and a half standard deviations above the average.' },
        { from: 'check', to: 'blend', label: 'no', why: 'The frame is an ordinary one, so it only updates the average.' },
        { from: 'mark', to: 'blend', label: 'then', why: 'A spike still counts towards the average, which moves a little towards it.' },
        { from: 'blend', to: 'more', label: 'next?', why: 'Check whether frames remain.' },
        { from: 'more', to: 'next', label: 'yes', why: 'Another frame remains, so the loop goes round again.' },
        { from: 'more', to: 'done', label: 'no', why: 'Every frame has been seen.' }
      ],
      run(p, data) {
        const D = prep(data), a = Number(p.alpha), n = D.Y.length, R = smooth(D, a), steps = [];
        const u = D.ms ? ' ms' : '', name = i => (D.ms ? 'frame ' + D.X[i] : 'row ' + (i + 1));
        const spikeSet = new Set(R.spikes), DETAIL = 3;
        const st = (cur, extra) => Object.assign({ cur, upto: cur, line: R.S, spikes: R.spikes.filter(i => i <= cur) }, extra);
        steps.push({ node: 'start', lines: [1, 2, 3], say: (data ? data.note + ' The rows are taken in order of ' + data.cols[0] + ', and ' + data.cols[1] + ' is treated as the frame time. ' : 'These are 24 frames of the synthetic profiling dataset, with about 50 enemies on screen. ') +
          'The average starts at the first frame, ' + f(D.Y[0]) + u + '. The frame times spread by ' + f(R.sigma) + u + ' around their mean, so a spike is a frame more than ' + f(1.5 * R.sigma) + u + ' above the average so far.',
          formula: 's ← ' + f(D.Y[0]) + u + ',  σ = ' + f(R.sigma) + u, vars: [['frames', n], ['s', f(D.Y[0]) + u], ['σ', f(R.sigma) + u]], state: st(0) });
        let gapFrom = null;
        const flushGap = upto => {
          if (gapFrom == null) return;
          steps.push({ node: 'next', edge: 'more>next', lines: [4, 5, 6, 7], say: (gapFrom === upto ? name(gapFrom) + ' goes' : name(gapFrom) + ' to ' + name(upto) + ' go') + ' through the same steps. None is far above the average, and the average ends at ' + f(R.S[upto]) + u + '.',
            formula: 's = ' + f(R.S[upto]) + u, vars: [['s', f(R.S[upto]) + u], ['spikes so far', R.spikes.filter(i => i <= upto).length]], state: st(upto) });
          steps.push({ node: 'more', edge: 'blend>more', lines: [4], say: upto < n - 1 ? (n - 1 - upto) + ' more ' + (n - 1 - upto === 1 ? 'frame remains.' : 'frames remain.') : 'No frames remain.', state: st(upto) });
          gapFrom = null;
        };
        for (let i = 1; i < n; i++) {
          const detailed = i <= DETAIL || spikeSet.has(i) || spikeSet.has(i - 1) || i === n - 1;
          if (!detailed) { if (gapFrom == null) gapFrom = i; continue; }
          flushGap(i - 1);
          const s = R.S[i - 1], x = D.Y[i], over = x - s, spike = spikeSet.has(i);
          steps.push({ node: 'next', lines: [4], say: name(i) + ' took ' + f(x) + u + '.' + (D.ms && x > BUDGET ? ' That is over the 16.67 ms budget of 60 frames per second.' : ''),
            vars: [['x', f(x) + u], ['s', f(s) + u]], state: st(i, { upto: i - 1 }) });
          steps.push({ node: 'check', lines: [5], say: spike ? 'It is ' + f(over) + u + ' above the average of ' + f(s) + u + ', more than ' + f(1.5 * R.sigma) + u + ': a spike.' : 'It is ' + (over >= 0 ? f(over) + u + ' above' : f(-over) + u + ' below') + ' the average of ' + f(s) + u + ', within ' + f(1.5 * R.sigma) + u + ': an ordinary frame.',
            formula: 'x − s = ' + f(x) + ' − ' + f(s) + ' = ' + f(over) + (spike ? ' > ' : ' ≤ ') + '1.5σ = ' + f(1.5 * R.sigma), vars: [['x', f(x) + u], ['s', f(s) + u]], state: st(i, { upto: i - 1 }) });
          if (spike) steps.push({ node: 'mark', lines: [6], say: name(i) + ' is marked. ' + (D.ms ? 'In this dataset it is a garbage collection: the collector ran and stopped the game for several milliseconds.' : 'It is the kind of frame a player notices as a stutter.'),
            vars: [['spikes so far', R.spikes.filter(j => j <= i).length]], state: st(i) });
          steps.push({ node: 'blend', lines: [7], say: 'The average moves ' + f(a * 100) + '% of the way from ' + f(s) + ' to ' + f(x) + ', to ' + f(R.S[i]) + u + (spike ? ': the spike moved it by only ' + f(R.S[i] - s) + u + '.' : '.'),
            formula: 's ← s + α(x − s) = ' + f(s) + ' + ' + a + ' × ' + f(over) + ' = ' + f(R.S[i]), vars: [['s', f(R.S[i]) + u], ['α', a]], state: st(i) });
          steps.push({ node: 'more', lines: [4], say: i < n - 1 ? (n - 1 - i) + ' more ' + (n - 1 - i === 1 ? 'frame remains.' : 'frames remain.') : 'No frames remain.', state: st(i) });
        }
        flushGap(n - 1);
        const last = R.S[n - 1], big = R.spikes.length ? R.spikes[0] : -1;
        const moved = big > 0 ? R.S[big] - R.S[big - 1] : 0;
        steps.push({ node: 'done', lines: [8], say: 'After ' + n + ' frames the smoothed time is ' + f(last) + u + (D.ms ? ', about ' + Math.round(1000 / last) + ' frames per second' : '') + ', with ' + (R.spikes.length ? R.spikes.length + (R.spikes.length === 1 ? ' spike' : ' spikes') + '. ' + (big > 0 ? 'The worst frame moved the average by just ' + f(moved) + u + ', so a counter that shows only the average would hide it. Report the slow frames as well.' : '') : 'no spike: every frame stayed close to the average.'),
          formula: 's = ' + f(last) + u + ',  spikes: ' + R.spikes.length, vars: [['s', f(last) + u], ['spikes', R.spikes.length]], state: st(n - 1) });
        return steps;
      },
      draw(s, kit, data) {
        const D = prep(data), R = smooth(D, 0.1), n = D.Y.length;
        const xd = kit.span(D.X, 0.04), yd = D.ms ? [12, 24] : kit.span(D.Y);
        const fr = kit.frame(xd, yd, data ? data.cols.slice(0, 2) : ['frame', 'frame time (ms)']), out = fr.shapes, sx = fr.sx, sy = fr.sy;
        if (D.ms) {
          out.push({ k: 'bud', t: 'l', x1: sx(xd[0]), y1: sy(BUDGET), x2: sx(xd[1]), y2: sy(BUDGET), cls: 'wp-line2' });
          out.push({ k: 'budl', t: 't', x: 286, y: sy(BUDGET) - 5, s: 'budget 16.67 ms', cls: 'wp-tick', a: 'end' });
        }
        const cur = s.cur == null ? 0 : s.cur, upto = s.upto == null ? cur : s.upto, spikes = new Set(s.spikes || []);
        const line = s.line || R.S;
        if (upto >= 1) out.push({ k: 'avg', t: 'p', d: line.slice(0, upto + 1).map((v, i) => (i ? 'L' : 'M') + sx(D.X[i]).toFixed(1) + ' ' + sy(v).toFixed(1)).join(' '), cls: 'wp-line' });
        D.X.forEach((x, i) => out.push({ k: 'p' + i, t: 'c', x: sx(x), y: sy(D.Y[i]), r: 3.5, cls: i > cur ? 'wp-faint' : spikes.has(i) ? 'wp-c1' : 'wp-c0' }));
        out.push({ k: 'cur', t: 'c', x: sx(D.X[cur]), y: sy(D.Y[cur]), r: 7, cls: 'wp-hl' });
        return out;
      }
    });
  })();

  // ---------------------------------------------------------------- managers started in rounds (lesson code-architecture)
  (function () {
    const BASE = { GameManager: ['SaveSystem', 'UIManager'], UIManager: ['InputReader', 'AudioManager'], AudioManager: ['SaveSystem'], SaveSystem: [], InputReader: [] };
    const SETS = { a: BASE, b: Object.assign({}, BASE, { SaveSystem: ['UIManager'] }) };
    const NAMES = Object.keys(BASE).sort();
    const orderOf = r => -100 + 10 * r;                     // r counts the rounds from 0
    const COLS = 4, colX = i => 140 + 40 * i, rowY = j => 44 + 28 * j;
    W('startup-order', {
      title: 'Starting managers in rounds',
      params: [{ key: 'set', label: 'Managers', options: [['a', 'Five managers, no circle'], ['b', 'The save system needs the UI']], value: 'a' }],
      symbols: [],
      code: [
        'def rounds(needs):',
        '    started, result = set(), []',
        '    while len(started) < len(needs):',
        '        ready = sorted(m for m in needs if m not in started',
        '                       and all(n in started for n in needs[m]))',
        '        if not ready:',
        '            return result, "stuck"        # the rest wait for each other',
        '        result.append(ready)              # one DefaultExecutionOrder value',
        '        started.update(ready)',
        '    return result, "all started"'
      ],
      nodes: [
        { id: 'look', label: ['Find the managers whose', 'needs have all started'], why: 'A manager may run its Awake only once every manager it reads there has run its own, so each round takes the managers with nothing left to wait for.' },
        { id: 'any', label: ['Is any manager ready?'], kind: 'dec', why: 'If none is ready while some are left, the ones left can only be waiting for each other, and no order will ever start them.' },
        { id: 'round', label: ['Start them together, with', 'one DefaultExecutionOrder'], why: 'Managers in the same round do not need each other, so they can share one value; a lower value runs earlier.' },
        { id: 'all', label: ['Has every manager started?'], kind: 'dec', why: 'Each round starts at least one more manager, so the rounds end once every manager has a value.' },
        { id: 'done', label: ['An order exists'], kind: 'end', why: 'Every manager has a round, and every manager it needs has an earlier one: give each round its value, and the start-up is safe on every run.' },
        { id: 'stuck', label: ['Stuck: a circle of needs'], kind: 'end', why: 'Each manager left waits for another one left. No execution order can fix that; the design has to change, so that one of them stops needing the other at start-up.' }
      ],
      edges: [
        { from: 'look', to: 'any', label: 'check', why: 'The managers found are the candidates for this round.' },
        { from: 'any', to: 'round', label: 'yes', why: 'At least one manager has nothing left to wait for.' },
        { from: 'any', to: 'stuck', label: 'no', why: 'Some managers are left, and none of them can start.' },
        { from: 'round', to: 'all', label: 'then', why: 'With this round started, count what is left.' },
        { from: 'all', to: 'done', label: 'yes', why: 'Nothing is left to start.' },
        { from: 'all', to: 'look', label: 'no: next round', why: 'Some managers are still waiting, and the ones just started may be what they waited for.' }
      ],
      run(p) {
        const needs = SETS[p.set] || SETS.a, steps = [], rounds = [], started = new Set();
        const st = extra => Object.assign({ rounds: rounds.map(g => g.slice()), names: NAMES }, extra || {});
        for (let r = 0; r < NAMES.length; r++) {
          const left = NAMES.filter(m => !started.has(m));
          const ready = left.filter(m => needs[m].every(n => started.has(n)));
          steps.push({ node: 'look', lines: [4, 5], say: 'Round ' + (r + 1) + ': which of ' + andList(left) + ' have every manager they need started already?', vars: [['started', started.size ? andList([...started].sort()) : 'none']], state: st({ now: r }) });
          if (!ready.length) {
            const waits = left.map(m => m + ' waits for ' + andList(needs[m].filter(n => !started.has(n))));
            const none = { node: 'any', lines: [6], say: 'None of them: ' + waits.join('; ') + '.', state: st({ now: r }) };
            if (p.set === 'b') none.ask = 'Can any of the managers left start in round ' + (r + 1) + '?';
            steps.push(none);
            steps.push({ node: 'stuck', lines: [7], say: plural(left.length, 'manager is', 'managers are') + ' stuck. No execution order breaks a circle of needs: one of them has to stop needing another in its Awake, for example by listening to an event instead of calling it.', state: st({ now: r, stuck: left }) });
            return steps;
          }
          const why = ready.map(m => m + (needs[m].length ? ' needs only ' + andList(needs[m]) + ', already started' : ' needs nothing'));
          const yes = { node: 'any', lines: [6], say: 'Ready: ' + why.join('; ') + '.', vars: [['ready', andList(ready)]], state: st({ now: r }) };
          if (p.set === 'a' && r === 2) yes.ask = 'Which manager is ready in round 3?';
          steps.push(yes);
          rounds.push(ready);
          ready.forEach(m => started.add(m));
          steps.push({ node: 'round', lines: [8, 9], say: 'Start ' + andList(ready) + ' in round ' + (r + 1) + ', with [DefaultExecutionOrder(' + orderOf(r) + ')], so ' + (ready.length === 1 ? 'its' : 'their') + ' Awake runs before any manager of a later round.', voice: 'Start ' + andList(ready) + ' in round ' + (r + 1) + ', with a default execution order of ' + orderOf(r) + ', so ' + (ready.length === 1 ? 'its' : 'their') + ' Awake runs before any manager of a later round.', formula: '[DefaultExecutionOrder(' + orderOf(r) + ')]', plain: true, state: st({ now: r }) });
          const finished = started.size === NAMES.length;
          steps.push({ node: 'all', lines: [3], say: started.size + ' of ' + NAMES.length + ' managers have started' + (finished ? ', so the rounds are over.' : ', so there is another round.'), state: st({ now: r }) });
          if (finished) {
            steps.push({ node: 'done', lines: [10], say: 'Every manager has started, in ' + rounds.length + ' rounds: ' + rounds.map((g, i) => orderOf(i) + ' for ' + andList(g)).join(', ') + '.', state: st({ now: r, finished: true }) });
            return steps;
          }
        }
        return steps;
      },
      draw(s, kit) {
        if (!s.names) return [];
        const out = [], roundOf = {};
        (s.rounds || []).forEach((g, i) => g.forEach(m => { roundOf[m] = i; }));
        for (let i = 0; i < COLS; i++) out.push({ k: 'h' + i, t: 't', x: colX(i), y: 24, s: 'round ' + (i + 1), cls: 'wp-tick', a: 'middle' });
        s.names.forEach((m, j) => {
          out.push({ k: 'n' + m, t: 't', x: 40, y: rowY(j) + 4, s: m, cls: 'wp-txt' });
          for (let i = 0; i < COLS; i++) out.push({ k: 'c' + m + i, t: 'r', x: colX(i) - 15, y: rowY(j) - 9, w: 30, h: 18, cls: roundOf[m] === i ? 'wp-cell-on' : 'wp-cell' });
          if ((s.stuck || []).includes(m)) out.push({ k: 'q' + m, t: 'c', x: 283, y: rowY(j), r: 4, cls: 'wp-q' });
        });
        if (s.now != null && s.now < COLS && !s.stuck) out.push({ k: 'now', t: 'r', x: colX(s.now) - 18, y: 32, w: 36, h: 136, cls: 'wp-hl' });
        out.push({ k: 'st', t: 't', x: 290, y: 178, s: s.stuck ? 'stuck: ' + plural(s.stuck.length, 'manager waits', 'managers wait') : s.finished ? 'every manager has a round' : 'now: round ' + (s.now + 1), cls: 'wp-txt', a: 'end' });
        return out;
      }
    });
  })();

  // ---------------------------------------------------------------- one input, predicted and checked by the server (lesson online-multiplayer)
  (function () {
    const TICK = 50, STEP = 0.25;                       // ms per tick, 20 a second; metres one tick of input moves the player at 5 m/s
    const m2 = v => f(v) + ' m';
    W('prediction', {
      title: 'Client-side prediction: one input, from the press to the server\'s answer',
      params: [
        { key: 'rtt', label: 'Round trip', options: [[100, '100 ms there and back'], [200, '200 ms there and back']], value: 100 },
        { key: 'hit', label: 'On the server', options: [['none', 'Nothing gets in the way'], ['stun', 'A hit stuns the player for 100 ms']], value: 'none' }
      ],
      symbols: [['←', 'replace the value on the left with the value on the right']],
      code: [
        'predicted = simulate(predicted, move)      # move at once, without waiting',
        'pending.append((tick, move))               # keep the input, numbered',
        'send_to_server(tick, move)                 # half a round trip on the way',
        '# server: real = simulate(real, move), then send back (tick, real)',
        'acked, state = receive_from_server()       # the truth for an older tick',
        'pending = [p for p in pending if p[0] > acked]',
        'for old_tick, old_move in pending:         # replay what the server has not seen',
        '    state = simulate(state, old_move)',
        'error = predicted - state                  # 0 when the guess was right',
        'predicted = state                          # the drawn player closes the error'
      ],
      nodes: [
        { id: 'press', label: ['The player presses right', 'on tick 0'], why: 'The client reads the input once per tick. Here it runs 20 ticks a second, one every 50 ms.' },
        { id: 'predict', label: ['Move the player at once,', 'keep the input as pending'], why: 'Waiting for the server would add a whole round trip to every press. The client runs the same movement code as the server, so its guess is usually right.' },
        { id: 'send', label: ['Send the input', 'to the server'], why: 'The input travels with its tick number, so that the server\'s answer can say which inputs it has seen. The client does not wait for the answer.' },
        { id: 'server', label: ['The server applies it', 'to the real player'], why: 'The server has the authority: its copy of the player is the real one, and it may know things the client has not seen yet, such as a hit.' },
        { id: 'reply', label: ['The state for tick 0', 'comes back'], why: 'The answer is already old when it arrives: it says where the player was at tick 0, not where the player is now.' },
        { id: 'rewind', label: ['Go back to that state,', 'replay the pending inputs'], why: 'The inputs pressed since tick 0 have not reached the server yet, so the client applies them again on top of the server\'s state, with the same movement code.' },
        { id: 'match', label: ['Same as the', 'prediction?'], kind: 'dec', why: 'If the server saw what the client saw, the replay lands exactly where the prediction did.' },
        { id: 'keep', label: ['Nothing to correct'], kind: 'end', why: 'The player saw their character move the moment they pressed, and never noticed the round trip.' },
        { id: 'smooth', label: ['Correct the player,', 'smoothed over a few frames'], why: 'The simulation takes the corrected position at once, but the drawn character closes the gap over a few frames, so the correction looks like a slide instead of a jump.' },
        { id: 'done', label: ['Predict on from the', 'corrected position'], kind: 'end', why: 'The next inputs are predicted from the corrected state, so the client and the server agree again.' }
      ],
      edges: [
        { from: 'press', to: 'predict', label: 'at once', why: 'The client acts on the input in the same tick.' },
        { from: 'predict', to: 'send', label: 'then', why: 'The input is sent with its tick number.' },
        { from: 'send', to: 'server', label: 'half a round trip', why: 'The input crosses the network to the server.' },
        { from: 'server', to: 'reply', label: 'half a round trip', why: 'The server\'s state crosses the network back to the client.' },
        { from: 'reply', to: 'rewind', label: 'check', why: 'The client checks its guess against the server\'s account.' },
        { from: 'rewind', to: 'match', label: 'compare', why: 'The replayed position is set against the predicted one.' },
        { from: 'match', to: 'keep', label: 'yes', why: 'The prediction was right.' },
        { from: 'match', to: 'smooth', label: 'no', why: 'The server knew something the client did not, so the prediction was wrong.' },
        { from: 'smooth', to: 'done', label: 'then', why: 'The correction is complete.' }
      ],
      run(p) {
        const rtt = Number(p.rtt) || 100, half = rtt / 2, R = rtt / TICK, stun = p.hit === 'stun', steps = [];
        const predicted = (R + 1) * STEP;               // inputs 0 to R, by the time the answer arrives
        const real0 = stun ? 0 : STEP;                  // the server's player after input 0
        const replays = stun ? R - 1 : R;               // the stun swallows input 1 in the replay too
        const replayed = real0 + replays * STEP, err = predicted - replayed;
        const st = (phase) => ({ rtt, half, R, stun, phase, predicted, real0, replayed });
        steps.push({ node: 'press', lines: [1], say: 'At 0 ms the player presses right and holds it. The client runs 20 ticks a second, one every 50 ms, and this is tick 0.', vars: [['tick', 0]], state: st(0) });
        steps.push({ node: 'predict', lines: [1, 2], say: 'The client does not wait: it moves its own player 0.25 m at once, as far as one tick of input goes at 5 m/s, and keeps input 0 in its list of pending inputs.',
          formula: 'predicted ← 0 + 0.25 = 0.25', vars: [['predicted', m2(STEP)], ['pending', 'input 0']], state: st(1) });
        steps.push({ node: 'send', lines: [3], say: 'Input 0 leaves for the server and arrives ' + half + ' ms later, half of the ' + rtt + ' ms round trip. Meanwhile the client predicts each new tick the same way, and sends that input too.',
          vars: [['one way', half + ' ms']], state: st(2) });
        steps.push(stun
          ? { node: 'server', lines: [4], say: 'At ' + half + ' ms the server applies input 0. But on the server an enemy hit the player at 0 ms and stunned them for 100 ms, until tick 2, and the client has not drawn that hit yet. The real player stays at 0 m.',
            formula: 'real ← 0, stunned until tick 2', vars: [['real', m2(0)]], state: st(3) }
          : { node: 'server', lines: [4], say: 'At ' + half + ' ms the server applies input 0 to the real player, which moves 0.25 m, as the client predicted.',
            formula: 'real ← 0 + 0.25 = 0.25', vars: [['real', m2(STEP)]], state: st(3) });
        steps.push({ node: 'reply', lines: [5], say: 'The server sends back its state for tick 0, which arrives at ' + rtt + ' ms, a whole round trip after the press. By then the client has also pressed ticks 1 to ' + R + ', and shows the player at ' + m2(predicted) + '.',
          formula: 'predicted = ' + (R + 1) + ' × 0.25 = ' + f(predicted), vars: [['predicted', m2(predicted)], ['pending', 'inputs 0 to ' + R]],
          ask: 'Inputs 1 to ' + R + ' are still pending. Where does replaying them on top of the server\'s state put the player?', state: st(4) });
        steps.push({ node: 'rewind', lines: [6, 7, 8], say: stun
          ? 'The client takes the server\'s state for tick 0: 0 m, stunned until tick 2. It drops input 0, which the server has seen, and replays inputs 1 to ' + R + '. The stun swallows input 1, as it will on the server, so only ' + plural(replays, 'input moves', 'inputs move') + ' the player: ' + m2(replayed) + '.'
          : 'The client takes the server\'s 0.25 m for tick 0 and drops input 0, which the server has seen. It replays inputs 1 to ' + R + ' on top, with the same movement code: ' + m2(replayed) + '.',
          formula: 'state ← ' + f(real0) + ' + ' + replays + ' × 0.25 = ' + f(replayed), vars: [['state', m2(replayed)], ['pending', 'inputs 1 to ' + R]], state: st(5) });
        if (!stun) {
          steps.push({ node: 'match', lines: [9], say: 'The replay lands on ' + m2(replayed) + ', exactly where the prediction put the player.',
            formula: 'error = ' + f(predicted) + ' − ' + f(replayed) + ' = 0', vars: [['error', '0 m']], state: st(6) });
          steps.push({ node: 'keep', lines: [10], say: 'Nothing moves on screen. The player saw the character answer the moment they pressed, and the ' + rtt + ' ms round trip stayed hidden.', state: st(7) });
        } else {
          steps.push({ node: 'match', lines: [9], say: 'The replay lands on ' + m2(replayed) + ', but the player is drawn at ' + m2(predicted) + ': the prediction is ' + m2(err) + ' ahead, the two ticks of movement that the stun swallowed.',
            formula: 'error = ' + f(predicted) + ' − ' + f(replayed) + ' = ' + f(err), vars: [['error', m2(err)]], state: st(6) });
          steps.push({ node: 'smooth', lines: [10], say: 'Jumping back ' + m2(err) + ' in one frame would look like a glitch. The simulation uses ' + m2(replayed) + ' at once, but the drawn character closes the gap over 0.1 s, six frames at 60 frames per second. Here the correction cancels the running, so the character seems to stand still for a moment.', state: st(7) });
          steps.push({ node: 'done', lines: [10], say: 'From here the client predicts from the corrected position, and the next answers from the server match again. The player saw the stun ' + rtt + ' ms late, as a short pause instead of a jump back: the price of moving at once.', state: st(8) });
        }
        return steps;
      },
      draw(s, kit) {
        if (!s.rtt) return [];
        const T = s.rtt + 150, fr = kit.frame([0, T], [0, 2], ['time (ms)', 'position (m)']), out = fr.shapes, sx = fr.sx, sy = fr.sy;
        const ph = s.phase || 0, P = (t, x) => sx(t).toFixed(1) + ' ' + sy(x).toFixed(1);
        // the client's prediction: one tick of input every 50 ms, as far as the client has got
        const upto = ph >= 4 ? s.R : ph >= 3 ? Math.floor(s.half / TICK) : 0;
        if (ph >= 1) {
          let d = 'M' + P(0, 0);
          for (let k = 0; k <= upto; k++) d += ' L' + P(k * TICK, (k + 1) * STEP);
          out.push({ k: 'pred', t: 'p', d, cls: 'wp-line' });
          out.push({ k: 'predl', t: 't', x: sx(upto * TICK) + 5, y: sy((upto + 1) * STEP) - 6, s: 'client', cls: 'wp-tick', a: 'start' });
        }
        // input 0 on its way to the server, and the server's answer on its way back
        if (ph >= 2) out.push({ k: 'up', t: 'l', x1: sx(0), y1: sy(STEP), x2: sx(s.half), y2: sy(s.real0), cls: 'wp-dash' });
        if (ph >= 3) {
          out.push({ k: 'srv', t: 'c', x: sx(s.half), y: sy(s.real0), r: 4.5, cls: 'wp-c1' });
          out.push({ k: 'srvl', t: 't', x: sx(s.half) + 5, y: sy(s.real0) - 6, s: 'server', cls: 'wp-tick', a: 'start' });
        }
        if (ph >= 4) out.push({ k: 'down', t: 'l', x1: sx(s.half), y1: sy(s.real0), x2: sx(s.rtt), y2: sy(s.real0), cls: 'wp-dash' });
        if (ph >= 5) {
          out.push({ k: 'rep', t: 'c', x: sx(s.rtt), y: sy(s.replayed), r: 4.5, cls: 'wp-c0' });
          if (s.stun) out.push({ k: 'repl', t: 't', x: sx(s.rtt) + 6, y: sy(s.replayed) + 14, s: 'replayed', cls: 'wp-tick', a: 'start' });
        }
        if (ph >= 6) out.push({ k: 'err', t: 't', x: kit.P.w - kit.P.r - 4, y: kit.P.t + 12, s: 'error ' + f(s.predicted - s.replayed) + ' m', cls: 'wp-txt', a: 'end' });
        // after the answer: the player keeps running, and a wrong guess is closed over 100 ms
        if (ph >= 7) {
          const ahead = (t, base) => base + (t - s.rtt) / TICK * STEP;
          if (!s.stun) out.push({ k: 'on', t: 'l', x1: sx(s.rtt), y1: sy(s.predicted), x2: sx(T), y2: sy(ahead(T, s.predicted)), cls: 'wp-line' });
          else {
            out.push({ k: 'true', t: 'l', x1: sx(s.rtt), y1: sy(s.replayed), x2: sx(T), y2: sy(ahead(T, s.replayed)), cls: 'wp-line2' });
            out.push({ k: 'drawn', t: 'p', d: 'M' + P(s.rtt, s.predicted) + ' L' + P(s.rtt + 100, ahead(s.rtt + 100, s.replayed)) + ' L' + P(T, ahead(T, s.replayed)), cls: 'wp-hl' });
          }
        }
        out.push({ k: 'now', t: 'c', x: sx(0), y: sy(ph >= 1 ? STEP : 0), r: 4.5, cls: 'wp-c0' });
        return out;
      }
    });
  })();
  // ---------------------------------------------------------------- one frame with two jobs (lesson jobs-burst)
  (function () {
    const FISH = 1200, FISH_MS = 0.002, CENTRE_MS = 0.4;     // fish in the school; ms of work for one fish; ms the centre job takes
    const n = v => String(+v.toFixed(2)), ms = v => n(v) + ' ms';
    const WORDS = ['no', 'one', 'two', 'three', 'four'], word = v => WORDS[v] || String(v);
    const range = (a, b) => (a === b ? 'batch ' + a : b === a + 1 ? 'batches ' + a + ' and ' + b : 'batches ' + a + ' to ' + b);
    W('job-frame', {
      title: 'One frame with two jobs: from Schedule in Update to Complete in LateUpdate',
      params: [
        { key: 'workers', label: 'Worker threads', options: [[4, '4 workers'], [2, '2 workers']], value: 4 },
        { key: 'batch', label: 'Batch size', options: [[200, '200 fish a batch'], [600, '600 fish a batch']], value: 200 },
        { key: 'main', label: 'Main thread', options: [[1, '1 ms of other scripts'], [2, '2 ms of other scripts']], value: 1 }
      ],
      symbols: [],
      code: [
        'fish = schedule(move_fish, 1200, batch)   # Update: returns at once',
        'centre = schedule(school_centre, fish)    # starts when fish is done',
        'other_scripts()                           # the main thread goes on',
        'while batches_left:                       # on the worker threads',
        '    free_worker.run(next_batch)',
        'free_worker.run(school_centre)            # every fish has moved',
        'centre.complete()                         # LateUpdate: waits if not done',
        'use(results)                              # safe to read now'
      ],
      nodes: [
        { id: 'fish', label: ['Update schedules', 'the fish job'], why: 'Schedule puts the job\'s batches in the job queue and returns at once. The main thread does not run the job itself.' },
        { id: 'centre', label: ['Schedule the centre job', 'after the fish job'], why: 'The centre job reads every fish\'s new position, so it gets the fish job\'s handle as a dependency and cannot start before every batch is done.' },
        { id: 'other', label: ['The main thread runs', 'the other scripts'], why: 'While the workers move the fish, the main thread goes on with the rest of the frame, such as other scripts\' Update methods.' },
        { id: 'take', label: ['Free workers take', 'the next batches'], why: 'The job system shares the batches out between the worker threads, and a worker that runs out steals batches from the others, so no worker sits idle while batches are waiting.' },
        { id: 'left', label: ['Batches left?'], kind: 'dec', why: 'The fish job is done once its last batch is.' },
        { id: 'run', label: ['A free worker runs', 'the centre job'], why: 'With every fish moved, the job that waited for them can start, on whichever worker is free.' },
        { id: 'late', label: ['LateUpdate: is the', 'centre job done?'], kind: 'dec', why: 'Complete is called as late as the results allow, so that the jobs have had the most time to finish on their own.' },
        { id: 'wait', label: ['The main thread waits', 'in Complete'], why: 'The main thread stops until the job is done. In the Profiler\'s Timeline this time shows as WaitForJobGroupID on the main thread.' },
        { id: 'read', label: ['Read the results'], kind: 'end', why: 'After Complete, the main thread may read the arrays the jobs wrote, and the frame goes on.' }
      ],
      edges: [
        { from: 'fish', to: 'centre', label: 'then', why: 'Both jobs are scheduled in Update, one after the other.' },
        { from: 'centre', to: 'other', label: 'returns at once', why: 'Scheduling takes almost no time, and the main thread goes on.' },
        { from: 'other', to: 'take', label: 'meanwhile', why: 'At the same time, on the worker threads, the batches start.' },
        { from: 'take', to: 'left', label: 'a batch ends', why: 'Each time a worker finishes a batch, it looks for another.' },
        { from: 'left', to: 'take', label: 'yes', why: 'Batches are still waiting in the queue.' },
        { from: 'left', to: 'run', label: 'no', why: 'Every fish has moved, so the fish job is done.' },
        { from: 'run', to: 'late', label: 'main thread', why: 'Back to the main thread, which reaches LateUpdate when its other work is done.' },
        { from: 'late', to: 'wait', label: 'no', why: 'The centre job is still running, or has not started.' },
        { from: 'late', to: 'read', label: 'yes', why: 'The job finished while the main thread was busy, so Complete returns at once.' },
        { from: 'wait', to: 'read', label: 'done', why: 'The job has finished, and Complete returns.' }
      ],
      run(p) {
        const workers = Number(p.workers) || 4, batch = Number(p.batch) || 200, main = Number(p.main) || 1;
        const nb = Math.ceil(FISH / batch), bt = +(batch * FISH_MS).toFixed(3), rounds = Math.ceil(nb / workers);
        const fishEnd = +(rounds * bt).toFixed(3), centreEnd = +(fishEnd + CENTRE_MS).toFixed(3), end = Math.max(main, centreEnd);
        const T = +(end + 0.3).toFixed(2), items = [], steps = [];
        const st = (cursor, fresh, done) => ({ T, lanes: workers + 1, items: items.slice(), fresh: fresh || 0, cursor, done });
        steps.push({ node: 'fish', lines: [1], say: 'At 0 ms, Update schedules the fish job: 1,200 fish in batches of ' + batch + ', so ' + nb + ' batches. Each fish takes 0.002 ms, so a batch takes ' + ms(bt) + '. Schedule only queues the batches and returns at once.',
          formula: '1200 ÷ ' + batch + ' = ' + nb + ' batches;  ' + batch + ' × 0.002 = ' + ms(bt), vars: [['batches', nb], ['each batch', ms(bt)]], state: st(0) });
        steps.push({ node: 'centre', lines: [2], say: 'Next it schedules the centre job, which adds up every fish\'s new position for the camera to follow. It passes the fish job\'s handle, so the centre job cannot start until every batch of the fish job is done.',
          vars: [['jobs queued', 2]], state: st(0) });
        items.push({ lane: 0, s: 0, e: main, label: 'other scripts' });
        steps.push({ node: 'other', lines: [3], say: 'The main thread does not wait for the jobs. It goes on with the other scripts, which keep it busy until ' + ms(main) + '.', vars: [['main thread busy until', ms(main)]], state: st(0, 1) });
        for (let r = 0; r < rounds; r++) {
          const t = +(r * bt).toFixed(3), first = r * workers, last = Math.min(nb, first + workers), count = last - first;
          for (let k = first; k < last; k++) items.push({ lane: 1 + k - first, s: t, e: +(t + bt).toFixed(3), label: String(k + 1) });
          const idle = workers - count;
          const s = { node: 'take', lines: [4, 5], vars: [['time', ms(t)], ['batches waiting', nb - last]], state: st(t, count) };
          s.say = (r === 0 ? 'At 0 ms the workers start. ' : 'At ' + ms(t) + ' those batches are done, and the free workers take the next ones. ') +
            (count === 1 ? 'One worker takes ' : count === workers ? 'Each of the ' + word(workers) + ' workers takes one batch, ' : word(count)[0].toUpperCase() + word(count).slice(1) + ' workers take ') + range(first + 1, last) + ', until ' + ms(t + bt) + '.' +
            (idle > 0 ? ' ' + (idle === 1 ? 'The other worker has' : 'The other ' + word(idle) + ' workers have') + ' no batch to take.' : '');
          if (r === 0) s.ask = nb + ' batches of ' + ms(bt) + ' each, on ' + workers + ' workers: when will the fish job be done?';
          steps.push(s);
          const more = last < nb;
          steps.push({ node: 'left', lines: [4], say: more
            ? 'At ' + ms(t + bt) + ', ' + (nb - last) + ' batches are still waiting, so the loop goes on.'
            : 'At ' + ms(fishEnd) + ' the last batch ends, and no batches are left: the fish job is done, ' + (rounds === 1 ? 'in one round of batches.' : 'after ' + rounds + ' rounds of batches.') +
              (nb < workers ? ' With batches of ' + batch + ', only ' + word(nb) + ' of the ' + word(workers) + ' workers had anything to do.' : ''),
            formula: more ? undefined : 'fish job = ' + rounds + ' × ' + ms(bt) + ' = ' + ms(fishEnd), vars: [['batches waiting', nb - last]], state: st(+(t + bt).toFixed(3)) });
        }
        items.push({ lane: 1, s: fishEnd, e: centreEnd, label: 'centre' });
        steps.push({ node: 'run', lines: [6], say: 'At ' + ms(fishEnd) + ' worker 0 starts the centre job, which takes ' + ms(CENTRE_MS) + '. It is done at ' + ms(centreEnd) + '.',
          formula: n(fishEnd) + ' + 0.4 = ' + ms(centreEnd), vars: [['centre job done at', ms(centreEnd)]], state: st(fishEnd, 1) });
        if (centreEnd <= main) {
          steps.push({ node: 'late', lines: [7], say: 'At ' + ms(main) + ' the main thread reaches LateUpdate and calls Complete. The centre job finished at ' + ms(centreEnd) + ', so Complete returns at once.',
            vars: [['wait', '0 ms']], state: st(main) });
          steps.push({ node: 'read', lines: [8], say: 'The main thread reads the centre and moves the camera. The jobs cost it almost nothing: only the time to schedule them.', state: st(main, 0, main) });
        } else {
          steps.push({ node: 'late', lines: [7], say: 'At ' + ms(main) + ' the main thread reaches LateUpdate and calls Complete. ' +
            (fishEnd > main ? 'The centre job has not even started: the fish job runs until ' + ms(fishEnd) + '.' : 'The centre job is still running, until ' + ms(centreEnd) + '.'), state: st(main) });
          items.push({ lane: 0, s: main, e: centreEnd, label: 'waits', off: true });
          const w = +(centreEnd - main).toFixed(3);
          steps.push({ node: 'wait', lines: [7], say: 'The main thread waits from ' + ms(main) + ' to ' + ms(centreEnd) + ', and can do nothing else in that time. The Profiler would show these ' + ms(w) + ' as WaitForJobGroupID.',
            formula: 'wait = ' + n(centreEnd) + ' − ' + n(main) + ' = ' + ms(w), vars: [['wait', ms(w)]], state: st(centreEnd, 1) });
          steps.push({ node: 'read', lines: [8], say: 'At ' + ms(centreEnd) + ' Complete returns, and the main thread reads the centre and moves the camera. Scheduling the jobs earlier in the frame, or reading the results one frame later, would hide the wait.',
            state: st(centreEnd, 0, centreEnd) });
        }
        return steps;
      },
      draw(s, kit) {
        if (!s.T) return [];
        const P = kit.P, out = [], x0 = P.l, x1 = P.w - P.r, yb = P.h - P.b, sx = v => x0 + v / s.T * (x1 - x0);
        out.push({ k: 'ax', t: 'l', x1: x0, y1: yb, x2: x1, y2: yb, cls: 'wp-axis', f: 1 });
        kit.ticks(0, s.T).forEach(v => out.push({ k: 'tx' + v, t: 't', x: sx(v), y: yb + 13, s: n(v), cls: 'wp-tick', a: 'middle', f: 1 }));
        out.push({ k: 'xl', t: 't', x: x1, y: P.h - 2, s: 'time (ms)', cls: 'wp-tick', a: 'end', f: 1 });
        const lh = (yb - P.t) / s.lanes, bh = Math.min(16, lh - 16);
        for (let i = 0; i < s.lanes; i++)
          out.push({ k: 'ln' + i, t: 't', x: x0 + 2, y: P.t + i * lh + 10, s: i ? 'worker ' + (i - 1) : 'main thread', cls: 'wp-tick', a: 'start' });
        s.items.forEach((it, j) => {
          const y = P.t + it.lane * lh + 13, a = sx(it.s), b = sx(it.e), fresh = j >= s.items.length - s.fresh;
          out.push({ k: 'b' + j, t: 'r', x: a, y, w: b - a, h: bh, cls: it.off ? 'wp-bar-off' : fresh ? 'wp-bar2' : 'wp-bar' });
          if (it.label.length * 9.5 * 0.55 < b - a - 4) out.push({ k: 'bl' + j, t: 't', x: (a + b) / 2, y: y + bh / 2 + 3.5, s: it.label, cls: 'wp-tick', a: 'middle' });
        });
        if (s.cursor != null) out.push({ k: 'now', t: 'l', x1: sx(s.cursor), y1: P.t, x2: sx(s.cursor), y2: yb, cls: 'wp-dash' });
        if (s.done != null) out.push({ k: 'end', t: 'c', x: sx(s.done), y: P.t + 13 + bh / 2, r: 4, cls: 'wp-c0' });
        return out;
      }
    });
  })();
})(typeof globalThis !== 'undefined' ? globalThis : window);
