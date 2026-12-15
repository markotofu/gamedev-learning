/* Interactive demos for the game-development lessons: frame rate and delta time, the arrow from A to B, the dot
 * product with a field of view, aiming with atan and Atan2, easing curves, yaw, pitch and roll with gimbal lock, a stick
 * deadzone, what each ForceMode does to a velocity, a raycast with its hit, a layer mask, a damped spring, coyote time and
 * jump buffering on a ledge, a follow camera with a dead zone, a difficulty curve of time to kill over 30 levels, and
 * seek and arrive steering, A* on a grid the learner can edit, diffuse and specular light on a sphere, a particle
 * emitter with its count of particles alive, exposure and tonemapping on seven lamps, a cave grown by a cellular
 * automaton with its unreachable pockets, a shared camera that frames two players until it splits the screen, an
 * on-screen stick dragged with a finger or the mouse, the cells a unit can reach with its move points on a square or
 * hexagonal grid, a Timeline whose playhead is dragged across three tracks and a signal, a 1D blend tree that mixes
 * idle, walk, jog and sprint by speed, and a remote player drawn from snapshots that arrive late, unevenly or not at all. They use the canvas helpers that js/views/demos.js exports as MLA.demoKit. Each canvas
 * carries its own text alternative (aria-label), and every control is a labelled slider, checkbox or button, so the
 * demos work from the keyboard. */
(function (global) {
  const MLA = global.MLA;
  const C = MLA.components;
  const { palette, setup, frame, dot, redrawOnChange, kbCursor, canvasPoint } = MLA.demoKit;
  const reduceMotion = () => !!(global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const f2 = v => (Math.abs(v) < 0.005 ? 0 : v).toFixed(2);

  // An arrow from (x1, y1) to (x2, y2) in canvas pixels, with a filled head.
  function arrow(ctx, x1, y1, x2, y2, color, width) {
    const len = Math.hypot(x2 - x1, y2 - y1);
    if (len < 1) return;
    const ux = (x2 - x1) / len, uy = (y2 - y1) / len, head = Math.min(12, len * 0.45);
    ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = width || 2.5; ctx.setLineDash([]);
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2 - ux * head * 0.8, y2 - uy * head * 0.8); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - ux * head - uy * head * 0.45, y2 - uy * head + ux * head * 0.45);
    ctx.lineTo(x2 - ux * head + uy * head * 0.45, y2 - uy * head - ux * head * 0.45);
    ctx.closePath(); ctx.fill();
  }
  // A text label with a halo in the canvas background colour, so that it stays readable over grid lines.
  function tag(ctx, P, text, x, y, color, align, size) {
    ctx.font = '600 ' + (size || 13) + 'px system-ui, sans-serif'; ctx.textAlign = align || 'left'; ctx.textBaseline = 'middle';
    ctx.lineWidth = 4; ctx.strokeStyle = P.bg; ctx.strokeText(text, x, y);
    ctx.fillStyle = color; ctx.fillText(text, x, y); ctx.textBaseline = 'alphabetic';
  }

  // 1 ---------- Frame rate and delta time: two runners race for one second ----------
  const TRACK = 16, SPEED = 6, STEP = 0.1;              // units; units per second; units per frame (uneven frames at 144 fps can pass 15)
  function frameTimes(fps, uneven) {                    // durations of the frames of the first second, in seconds
    const rnd = MLA.util.seededRng(1000 + fps), out = [];
    let t = 0;
    while (t < 1 - 1e-9) { const d = uneven ? (0.4 + 1.2 * rnd()) / fps : 1 / fps; out.push(d); t += d; }
    return out;
  }
  C['demo-delta-time'] = {
    mixins: [redrawOnChange],
    data() { return { fps: 30, uneven: false, t: 1, raf: 0 }; },
    computed: {
      frames() { return frameTimes(this.fps, this.uneven); },
      done() {                                          // the frames finished by time t, and the time they cover
        let n = 0, s = 0;
        for (const d of this.frames) { if (s + d > this.t + 1e-9) break; s += d; n++; }
        return { n, s };
      },
      fixedPos() { return STEP * this.done.n; },
      timedPos() { return SPEED * this.done.s; },
      label() {
        return 'Two runners on a ' + TRACK + '-unit track after ' + this.t.toFixed(2) + ' seconds at ' + this.fps + ' frames per second' + (this.uneven ? ' with uneven frames' : '') +
          '. The runner that moves 0.1 units per frame is at ' + this.fixedPos.toFixed(1) + ' units; the runner that moves 6 units per second times delta time is at ' + this.timedPos.toFixed(1) + ' units.';
      }
    },
    watch: { fps() { this.stop(); }, uneven() { this.stop(); } },
    mounted() { this._resize = () => this.draw(); global.addEventListener('resize', this._resize); },
    beforeUnmount() { this.stop(); global.removeEventListener('resize', this._resize); },
    methods: {
      play() {
        this.stop();
        if (reduceMotion() || typeof global.requestAnimationFrame !== 'function') { this.t = 1; return; }
        this.t = 0;
        const t0 = global.performance.now();
        const tick = now => { this.t = Math.min(1, (now - t0) / 1000); this.raf = this.t < 1 ? global.requestAnimationFrame(tick) : 0; };
        this.raf = global.requestAnimationFrame(tick);
      },
      stop() { if (this.raf) global.cancelAnimationFrame(this.raf); this.raf = 0; },
      reset() { this.stop(); this.t = 0; },
      draw() {
        const cv = this.$refs.cv; if (!cv) return;
        // Drawn at the width it is shown at (300 to 640 pixels), so that the lane labels keep their size on a phone.
        const W = Math.round(Math.max(300, Math.min(640, cv.clientWidth || 560))), H = 300, ctx = setup(cv, W, H), P = palette();
        const L = 30, R = W - 24, X = u => L + u / TRACK * (R - L);
        const lanes = [
          { y: 95, name: 'Moves a fixed 0.1 units per frame', color: P.amber, step: i => STEP * (i + 1), pos: this.fixedPos },
          { y: 205, name: 'Moves 6 units per second × delta time', color: P.accent, step: (i, s) => SPEED * s, pos: this.timedPos }
        ];
        // the finish of one second at 6 units per second
        ctx.strokeStyle = P.green; ctx.lineWidth = 1.5; ctx.setLineDash([5, 4]);
        ctx.beginPath(); ctx.moveTo(X(SPEED), 40); ctx.lineTo(X(SPEED), 245); ctx.stroke(); ctx.setLineDash([]);
        tag(ctx, P, 'after 1 s at 6 units per second', X(SPEED), 268, P.green, 'center');
        for (const ln of lanes) {
          tag(ctx, P, ln.name, L, ln.y - 38, P.text);
          ctx.strokeStyle = P.border; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(X(0), ln.y); ctx.lineTo(X(TRACK), ln.y); ctx.stroke();
          ctx.fillStyle = P.muted; ctx.font = '11px system-ui, sans-serif'; ctx.textAlign = 'center';
          for (let u = 0; u <= TRACK; u++) {
            ctx.strokeStyle = P.border; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(X(u), ln.y - (u % 5 ? 4 : 8)); ctx.lineTo(X(u), ln.y + (u % 5 ? 4 : 8)); ctx.stroke();
            if (u % 5 === 0) ctx.fillText(String(u), X(u), ln.y + 22);
          }
          let s = 0;                                    // a small dot where each finished frame left the runner
          for (let i = 0; i < this.done.n; i++) { s += this.frames[i]; const u = ln.step(i, s); if (u <= TRACK) dot(ctx, X(u), ln.y, 2.2, ln.color); }
          dot(ctx, X(Math.min(TRACK, ln.pos)), ln.y, 8, ln.color, P.text);
          tag(ctx, P, ln.pos.toFixed(2) + ' units', X(Math.min(TRACK, ln.pos)) + (ln.pos > TRACK * 0.8 ? -12 : 12), ln.y - 17, ln.color, ln.pos > TRACK * 0.8 ? 'right' : 'left');
        }
      }
    },
    template: `
    <div class="card demo-card">
      <div class="small muted">time {{ t.toFixed(2) }} s · {{ done.n }} frames finished · fixed step per frame: <b>{{ fixedPos.toFixed(2) }}</b> units · speed × delta time: <b>{{ timedPos.toFixed(2) }}</b> units</div>
      <canvas ref="cv" class="demo-canvas" role="img" :aria-label="label"></canvas>
      <div class="demo-controls">
        <label>Frame rate <b>{{ fps }} fps</b><input type="range" min="10" max="144" step="1" v-model.number="fps"></label>
        <label>Time <b>{{ t.toFixed(2) }} s</b><input type="range" min="0" max="1" step="0.01" v-model.number="t" @input="stop"></label>
      </div>
      <label class="checkbox"><input type="checkbox" v-model="uneven"> uneven frame times: some frames take longer than others, as in a real game</label>
      <div class="btn-row"><button class="btn sm primary" @click="play">Play one second</button><button class="btn sm ghost" @click="reset">Back to the start</button></div>
      <p class="small muted mt">Small dots mark where each finished frame left a runner. The upper runner covers 0.1 units times the number of frames, so it is slow at 10 fps and far too fast at 144. The lower runner multiplies its speed by each frame's duration and reaches 6 units after one second at every frame rate, with even or uneven frames.</p>
    </div>`
  };

  // 2 ---------- The arrow from A to B: B − A, its length and its direction ----------
  const VX = [-9.7, 9.7], VY = [-5, 5];                  // equal units on both axes in a 560 by 300 canvas
  C['demo-vector-arrows'] = {
    mixins: [redrawOnChange],
    data() { return { ax: -2, ay: -1, bx: 1, by: 3 }; },
    computed: {
      d() { return [this.bx - this.ax, this.by - this.ay]; },
      len() { return Math.hypot(this.d[0], this.d[1]); },
      dir() { return this.len > 0 ? [this.d[0] / this.len, this.d[1] / this.len] : null; },
      label() {
        return 'A grid with point A at (' + this.ax + ', ' + this.ay + ') and point B at (' + this.bx + ', ' + this.by + ')' +
          (this.dir ? ', the arrow from A to B of length ' + this.len.toFixed(2) + ', and its direction of length 1 drawn from A.' : '. A and B are the same point, so there is no arrow.');
      }
    },
    methods: {
      draw() {
        const cv = this.$refs.cv; if (!cv) return;
        const W = 560, H = 300, ctx = setup(cv, W, H), P = palette();
        const T = frame(ctx, W, H, VX, VY, P, { xt: 10, yt: 5 });
        const A = [T.X(this.ax), T.Y(this.ay)], B = [T.X(this.bx), T.Y(this.by)];
        if (this.dir) {
          arrow(ctx, A[0], A[1], B[0], B[1], P.accent, 3);
          arrow(ctx, A[0], A[1], T.X(this.ax + this.dir[0]), T.Y(this.ay + this.dir[1]), P.pink, 3.5);
          const mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2, nx = -(B[1] - A[1]), ny = B[0] - A[0], nl = Math.hypot(nx, ny) || 1;
          tag(ctx, P, 'B − A', mx + nx / nl * 20, my + ny / nl * 20, P.accent, 'center', 17);
        }
        dot(ctx, A[0], A[1], 6.5, P.amber, P.text); tag(ctx, P, 'A', A[0] - 14, A[1] + 16, P.amber, 'center', 18);
        dot(ctx, B[0], B[1], 6.5, P.green, P.text); tag(ctx, P, 'B', B[0] + 14, B[1] - 16, P.green, 'center', 18);
      }
    },
    template: `
    <div class="card demo-card">
      <div class="small muted" v-if="dir">B − A = (<b>{{ d[0] }}</b>, <b>{{ d[1] }}</b>) · length ‖B − A‖ = <b>{{ len.toFixed(2) }}</b> · direction (B − A) / ‖B − A‖ = (<b>{{ dir[0].toFixed(2) }}</b>, <b>{{ dir[1].toFixed(2) }}</b>)</div>
      <div class="small muted" v-else>A and B are the same point: the arrow has length 0, so it has no direction, and normalizing it would divide by zero.</div>
      <canvas ref="cv" class="demo-canvas" role="img" :aria-label="label"></canvas>
      <div class="demo-controls">
        <label>A, x <b>{{ ax }}</b><input type="range" min="-8" max="8" step="0.5" v-model.number="ax"></label>
        <label>A, y <b>{{ ay }}</b><input type="range" min="-4" max="4" step="0.5" v-model.number="ay"></label>
        <label>B, x <b>{{ bx }}</b><input type="range" min="-8" max="8" step="0.5" v-model.number="bx"></label>
        <label>B, y <b>{{ by }}</b><input type="range" min="-4" max="4" step="0.5" v-model.number="by"></label>
      </div>
      <p class="small muted mt">The long arrow is B − A: how to get from A to B. The short thick arrow is its direction, the same arrow shrunk to length 1. Multiply the direction by a speed and by delta time, and you have one frame's step from A towards B. Try A at (0, 0) and B at (3, 4): the length is 5.</p>
    </div>`
  };

  // 3 ---------- The dot product of two directions, and a field of view ----------
  C['demo-dot-product'] = {
    mixins: [redrawOnChange],
    data() { return { face: 0, target: 50, fov: 0.7 }; },
    computed: {
      f() { const r = this.face * Math.PI / 180; return [Math.cos(r), Math.sin(r)]; },
      g() { const r = this.target * Math.PI / 180; return [Math.cos(r), Math.sin(r)]; },
      dot() { const v = this.f[0] * this.g[0] + this.f[1] * this.g[1]; return Math.abs(v) < 1e-9 ? 0 : v; },
      angle() { const a = Math.abs(this.target - this.face) % 360; return a > 180 ? 360 - a : a; },
      side() { return this.dot > 0 ? 'in front of the guard' : this.dot < 0 ? 'behind the guard' : 'exactly beside the guard'; },
      inView() { return this.dot >= this.fov - 1e-9; },
      half() { return Math.acos(Math.max(-1, Math.min(1, this.fov))) * 180 / Math.PI; },
      label() {
        return 'A guard facing ' + this.face + ' degrees and a target in the direction of ' + this.target + ' degrees, ' + this.angle + ' degrees apart. Their dot product is ' + f2(this.dot) +
          ', so the target is ' + this.side + ', and ' + (this.inView ? 'inside' : 'outside') + ' the shaded field of view of ' + this.half.toFixed(0) + ' degrees on each side.';
      }
    },
    methods: {
      draw() {
        const cv = this.$refs.cv; if (!cv) return;
        const W = 560, H = 300, ctx = setup(cv, W, H), P = palette();
        const T = frame(ctx, W, H, VX, VY, P, { xt: 10, yt: 5 });
        const O = [T.X(0), T.Y(0)], R = T.X(3.6) - T.X(0), a0 = this.face * Math.PI / 180, h = this.half * Math.PI / 180;
        // the field of view: every direction whose dot product with the facing reaches the threshold
        ctx.fillStyle = P.accent; ctx.globalAlpha = 0.16; ctx.beginPath(); ctx.moveTo(O[0], O[1]);
        ctx.arc(O[0], O[1], R, -(a0 + h), -(a0 - h), false); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1;
        ctx.strokeStyle = P.border; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(O[0], O[1], T.X(3) - T.X(0), 0, Math.PI * 2); ctx.stroke();
        const tipF = [T.X(3 * this.f[0]), T.Y(3 * this.f[1])], tipG = [T.X(3 * this.g[0]), T.Y(3 * this.g[1])];
        arrow(ctx, O[0], O[1], tipF[0], tipF[1], P.accent, 3.5);
        arrow(ctx, O[0], O[1], tipG[0], tipG[1], P.amber, 3);
        tag(ctx, P, 'facing', T.X(3.9 * this.f[0]), T.Y(3.9 * this.f[1]), P.accent, 'center', 17);
        tag(ctx, P, 'target', T.X(3.9 * this.g[0]), T.Y(3.9 * this.g[1]) + (this.angle < 20 ? 20 : 0), P.amber, 'center', 17);
        dot(ctx, O[0], O[1], 6, P.text);
      }
    },
    template: `
    <div class="card demo-card">
      <div class="small muted">facing · target = <b>{{ dot.toFixed(2) }}</b> = cos {{ angle }}° · the target is <b>{{ side }}</b> and <b>{{ inView ? 'inside' : 'outside' }}</b> the field of view (dot product ≥ {{ fov.toFixed(2) }}, that is ±{{ half.toFixed(0) }}°)</div>
      <canvas ref="cv" class="demo-canvas" role="img" :aria-label="label"></canvas>
      <div class="demo-controls">
        <label>Guard faces <b>{{ face }}°</b><input type="range" min="0" max="355" step="5" v-model.number="face"></label>
        <label>Target direction <b>{{ target }}°</b><input type="range" min="0" max="355" step="5" v-model.number="target"></label>
        <label>Field-of-view threshold <b>{{ fov.toFixed(2) }}</b><input type="range" min="-1" max="1" step="0.05" v-model.number="fov"></label>
      </div>
      <p class="small muted mt">Both arrows are directions of length 1 (drawn three times longer). Their dot product is the cosine of the angle between them: 1 when they line up, 0 at a right angle, −1 when they point apart. A threshold of 0 shades the whole front half; 0.7 shades about 45° on each side; 1 leaves a single line.</p>
    </div>`
  };

  // 4 ---------- Aiming: atan against Atan2, and the shortest turn ----------
  const deg = r => r * 180 / Math.PI, rad = d => d * Math.PI / 180;
  const deltaAngle = (from, to) => { const d = ((to - from) % 360 + 360) % 360; return d > 180 ? d - 360 : d; };   // Mathf.DeltaAngle
  const r1 = v => { const r = Math.round(v * 10) / 10; return Object.is(r, -0) ? 0 : r; };   // one decimal, for the angles shown
  C['demo-aim'] = {
    mixins: [redrawOnChange],
    data() { return { tx: -3, ty: -3, face: 170 }; },
    computed: {
      none() { return this.tx === 0 && this.ty === 0; },
      a2() { return deg(Math.atan2(this.ty, this.tx)); },
      a1() { return this.tx === 0 ? null : deg(Math.atan(this.ty / this.tx)); },
      agree() { return this.a1 !== null && Math.abs(this.a1 - this.a2) < 1e-6; },
      turn() { return deltaAngle(this.face, this.a2); },
      label() {
        if (this.none) return 'A turret at the centre facing ' + this.face + ' degrees, with the target on top of it, so there is no direction to aim at.';
        return 'A turret at the centre facing ' + this.face + ' degrees, and a target at (' + this.tx + ', ' + this.ty + '). Atan2 gives ' + r1(this.a2) + ' degrees, which points at the target; ' +
          (this.a1 === null ? 'atan of dy over dx divides by zero, because dx is 0. ' : 'atan of dy over dx gives ' + r1(this.a1) + ' degrees, ' + (this.agree ? 'the same direction. ' : 'which points the opposite way. ')) +
          'The shortest turn from the facing to the target is ' + r1(Math.abs(this.turn)) + ' degrees ' + (this.turn >= 0 ? 'anticlockwise.' : 'clockwise.');
      }
    },
    methods: {
      r1,
      draw() {
        const cv = this.$refs.cv; if (!cv) return;
        const W = 560, H = 300, ctx = setup(cv, W, H), P = palette();
        const T = frame(ctx, W, H, VX, VY, P, { xt: 10, yt: 5 });
        const O = [T.X(0), T.Y(0)], u = T.X(1) - T.X(0);                 // u: pixels per unit
        const at = (a, r) => [O[0] + Math.cos(rad(a)) * r * u, O[1] - Math.sin(rad(a)) * r * u];
        const side = (a, r, off) => { const p = at(a, r); return [p[0] - Math.sin(rad(a)) * off, p[1] - Math.cos(rad(a)) * off]; };   // beside an arrow
        if (!this.none) {                                                // the shortest turn, from the facing to the target's direction
          ctx.strokeStyle = P.green; ctx.lineWidth = 2.5; ctx.setLineDash([]);
          ctx.beginPath(); ctx.arc(O[0], O[1], 1.6 * u, -rad(this.face), -rad(this.face + this.turn), this.turn > 0); ctx.stroke();
          if (Math.abs(this.turn) > 10) { const m = at(this.face + this.turn / 2, 2.2); tag(ctx, P, (this.turn > 0 ? '+' : '−') + r1(Math.abs(this.turn)) + '°', m[0], m[1], P.green, 'center', 13); }
        }
        const tip = at(this.face, 1.1);                                  // the turret and its barrel
        ctx.strokeStyle = P.text; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(O[0], O[1]); ctx.lineTo(tip[0], tip[1]); ctx.stroke(); ctx.lineCap = 'butt';
        dot(ctx, O[0], O[1], 10, P.panel, P.text);
        if (!this.none) {
          const dist = Math.hypot(this.tx, this.ty), g = at(this.a2, dist);
          if (this.a1 !== null && !this.agree) {
            const len = Math.min(dist, 4), w = at(this.a1, len), l = side(this.a1, len / 2, 16);
            arrow(ctx, O[0], O[1], w[0], w[1], P.pink, 2.5); tag(ctx, P, 'atan', l[0], l[1], P.pink, 'center', 14);
          }
          arrow(ctx, O[0], O[1], g[0], g[1], P.accent, 3);
          const l = side(this.a2, dist / 2, 16); tag(ctx, P, 'Atan2', l[0], l[1], P.accent, 'center', 14);
        }
        dot(ctx, T.X(this.tx), T.Y(this.ty), 7, P.amber, P.text);
      }
    },
    template: `
    <div class="card demo-card">
      <div class="small muted" v-if="!none">dx = <b>{{ tx }}</b>, dy = <b>{{ ty }}</b> · atan(dy / dx) = <b>{{ a1 === null ? 'divides by zero' : r1(a1) + '°' }}</b> · Atan2(dy, dx) = <b>{{ r1(a2) }}°</b>{{ a1 === null || agree ? '' : ': atan points the opposite way' }}</div>
      <div class="small muted" v-if="!none">The turret faces {{ face }}° · target − facing = {{ r1(a2 - face) }}° · Mathf.DeltaAngle({{ face }}, {{ r1(a2) }}) = <b>{{ r1(turn) }}°</b>, the shortest turn, {{ turn >= 0 ? 'anticlockwise' : 'clockwise' }}</div>
      <div class="small muted" v-else>The target is on the turret: there is no direction to aim at, and Atan2(0, 0) simply returns 0.</div>
      <canvas ref="cv" class="demo-canvas" role="img" :aria-label="label"></canvas>
      <div class="demo-controls">
        <label>Target x, that is dx <b>{{ tx }}</b><input type="range" min="-8" max="8" step="0.5" v-model.number="tx"></label>
        <label>Target y, that is dy <b>{{ ty }}</b><input type="range" min="-4" max="4" step="0.5" v-model.number="ty"></label>
        <label>Turret faces <b>{{ face }}°</b><input type="range" min="0" max="355" step="5" v-model.number="face"></label>
      </div>
      <p class="small muted mt">The turret stands at (0, 0), so the target's position is also the direction to it, (dx, dy). On the right half, where dx is positive, atan and Atan2 agree. Move the target to the left half and atan points the opposite way, because dy / dx is the same for (−3, −3) as for (3, 3). The green arc is the turn that Mathf.DeltaAngle gives: never more than 180 degrees, on whichever side of the 180 degree line the target is.</p>
    </div>`
  };

  // 5 ---------- Easing curves: the same move, paced four ways ----------
  const EASINGS = [
    { id: 'linear', name: 'linear', formula: 'f(t) = t', f: t => t },
    { id: 'in', name: 'ease in', formula: 'f(t) = t²', f: t => t * t },
    { id: 'out', name: 'ease out', formula: 'f(t) = 1 − (1 − t)²', f: t => 1 - (1 - t) * (1 - t) },
    { id: 'smooth', name: 'smoothstep', formula: 'f(t) = t² (3 − 2t)', f: t => t * t * (3 - 2 * t) }
  ];
  C['demo-easing'] = {
    mixins: [redrawOnChange],
    data() { return { ease: 'smooth', t: 0.25, raf: 0 }; },
    computed: {
      options() { return EASINGS; },
      E() { return EASINGS.find(e => e.id === this.ease) || EASINGS[0]; },
      y() { return this.E.f(this.t); },
      label() {
        return 'The ' + this.E.name + ' curve, ' + this.E.formula + ', drawn from t = 0 to 1 with the other three curves faint. At t = ' + this.t.toFixed(2) + ' it gives ' + this.y.toFixed(3) +
          ', so the dot on the track below is ' + (100 * this.y).toFixed(1) + ' percent of the way along. Faint dots on the track mark where the object is after every tenth of the time.';
      }
    },
    beforeUnmount() { this.stop(); },
    methods: {
      play() {
        this.stop();
        if (reduceMotion() || typeof global.requestAnimationFrame !== 'function') { this.t = 1; return; }
        this.t = 0;
        const t0 = global.performance.now();
        const tick = now => { this.t = Math.min(1, Math.round((now - t0) / 15) / 100); this.raf = this.t < 1 ? global.requestAnimationFrame(tick) : 0; };
        this.raf = global.requestAnimationFrame(tick);
      },
      stop() { if (this.raf) global.cancelAnimationFrame(this.raf); this.raf = 0; },
      draw() {
        const cv = this.$refs.cv; if (!cv) return;
        const W = 560, H = 300, ctx = setup(cv, W, H), P = palette();
        const T = frame(ctx, W, 216, [0, 1], [0, 1], P, { xt: 4, yt: 4 });
        for (const e of EASINGS) {                                       // every curve faint, the chosen one bold
          const on = e.id === this.ease;
          ctx.strokeStyle = on ? P.accent : P.dim; ctx.lineWidth = on ? 3 : 1.5; ctx.globalAlpha = on ? 1 : 0.7; ctx.setLineDash([]);
          ctx.beginPath();
          for (let i = 0; i <= 60; i++) { const t = i / 60, px = T.X(t), py = T.Y(e.f(t)); if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py); }
          ctx.stroke(); ctx.globalAlpha = 1;
        }
        ctx.strokeStyle = P.muted; ctx.lineWidth = 1; ctx.setLineDash([4, 3]);   // where the chosen curve is at time t
        ctx.beginPath(); ctx.moveTo(T.X(this.t), T.Y(0)); ctx.lineTo(T.X(this.t), T.Y(this.y)); ctx.lineTo(T.X(0), T.Y(this.y)); ctx.stroke(); ctx.setLineDash([]);
        dot(ctx, T.X(this.t), T.Y(this.y), 6, P.pink, P.text);
        tag(ctx, P, this.E.name, T.X(0.03), T.Y(0.92), P.accent, 'left', 14);
        const ty = 258;                                                  // the track: where the object is after every tenth of the time, and now
        ctx.strokeStyle = P.border; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(T.X(0), ty); ctx.lineTo(T.X(1), ty); ctx.stroke();
        for (let k = 0; k <= 10; k++) dot(ctx, T.X(this.E.f(k / 10)), ty, 3.2, P.dim);
        dot(ctx, T.X(this.y), ty, 8, P.pink, P.text);
        tag(ctx, P, 'a: start', T.X(0), ty + 24, P.muted, 'left', 12); tag(ctx, P, 'b: end', T.X(1), ty + 24, P.muted, 'right', 12);
      }
    },
    template: `
    <div class="card demo-card">
      <div class="small muted">{{ E.formula }} · at t = <b>{{ t.toFixed(2) }}</b>, f(t) = <b>{{ y.toFixed(3) }}</b> · Mathf.Lerp(a, b, f(t)) is <b>{{ (100 * y).toFixed(1) }}%</b> of the way from a to b</div>
      <canvas ref="cv" class="demo-canvas" role="img" :aria-label="label"></canvas>
      <div class="demo-controls">
        <label>Easing <select v-model="ease"><option v-for="e in options" :key="e.id" :value="e.id">{{ e.name }}</option></select></label>
        <label>Time t <b>{{ t.toFixed(2) }}</b><input type="range" min="0" max="1" step="0.01" v-model.number="t" @input="stop"></label>
      </div>
      <div class="btn-row"><button class="btn sm primary" @click="play">Play the move</button></div>
      <p class="small muted mt">The plot shows how far along the object is, f(t), at each moment t. On the track below, the faint dots mark where it is after every tenth of the time: where they bunch up, the object moves slowly, and where they spread out, it moves fast. Linear spaces them evenly; ease in bunches them at the start, ease out at the end, and smoothstep at both ends.</p>
    </div>`
  };

  // 6 ---------- Yaw, pitch and roll, and gimbal lock ----------
  // Quaternions as [w, x, y, z], multiplied the way Unity multiplies them (a * b applies b first).
  const qaxis = (ax, d) => { const h = rad(d) / 2, s = Math.sin(h); return [Math.cos(h), ax[0] * s, ax[1] * s, ax[2] * s]; };
  const qmul = (a, b) => [a[0] * b[0] - a[1] * b[1] - a[2] * b[2] - a[3] * b[3], a[0] * b[1] + a[1] * b[0] + a[2] * b[3] - a[3] * b[2],
    a[0] * b[2] - a[1] * b[3] + a[2] * b[0] + a[3] * b[1], a[0] * b[3] + a[1] * b[2] - a[2] * b[1] + a[3] * b[0]];
  const qeuler = (x, y, z) => qmul(qaxis([0, 1, 0], y), qmul(qaxis([1, 0, 0], x), qaxis([0, 0, 1], z)));   // Quaternion.Euler: z, then x, then y
  const qrot = (q, v) => { const r = qmul(qmul(q, [0, v[0], v[1], v[2]]), [q[0], -q[1], -q[2], -q[3]]); return [r[1], r[2], r[3]]; };
  const VIEW = qeuler(20, -60, 0), VR = qrot(VIEW, [1, 0, 0]), VU = qrot(VIEW, [0, 1, 0]);   // seen from the front right, a little above
  const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  C['demo-gimbal'] = {
    mixins: [redrawOnChange],
    data() { return { pitch: 0, yaw: -30, roll: 0 }; },
    computed: {
      q() { return qeuler(this.pitch, this.yaw, this.roll); },
      fwd() { return qrot(this.q, [0, 0, 1]); },
      up() { return qrot(this.q, [0, 1, 0]); },
      right() { return qrot(this.q, [1, 0, 0]); },
      locked() { return Math.abs(this.pitch) === 90; },
      merged() { return deltaAngle(0, this.pitch > 0 ? this.yaw - this.roll : this.yaw + this.roll); },   // the one angle that still counts
      label() {
        return 'An object turned by Quaternion.Euler(' + this.pitch + ', ' + this.yaw + ', ' + this.roll + '): its forward direction is ' + this.v3(this.fwd) + ' and its up direction ' + this.v3(this.up) + '.' +
          (this.locked ? ' Gimbal lock: at a pitch of ' + this.pitch + ' degrees yaw and roll turn around the same vertical axis, so only yaw ' + (this.pitch > 0 ? 'minus' : 'plus') + ' roll, ' + this.merged + ' degrees, makes a difference.' : '');
      }
    },
    methods: {
      v3(v) { return '(' + v.map(c => f2(c)).join(', ') + ')'; },
      lockPitch() { this.pitch = 90; },
      draw() {
        const cv = this.$refs.cv; if (!cv) return;
        const W = 560, H = 300, ctx = setup(cv, W, H), P = palette();
        const cx = 270, cy = 158, k = 90;
        const S = v => [cx + dot3(v, VR) * k, cy - dot3(v, VU) * k];
        const scale = (v, s) => v.map(c => c * s);
        const line = (a, b, color, w, dash) => { const A = S(a), B = S(b); ctx.strokeStyle = color; ctx.lineWidth = w; ctx.setLineDash(dash || []); ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(B[0], B[1]); ctx.stroke(); ctx.setLineDash([]); };
        ctx.strokeStyle = P.border; ctx.lineWidth = 1.2; ctx.beginPath();     // the ground: a ring in the x-z plane
        for (let i = 0; i <= 64; i++) { const a = i / 64 * 2 * Math.PI, p = S([1.3 * Math.cos(a), 0, 1.3 * Math.sin(a)]); if (i) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); }
        ctx.stroke();
        const o = [0, 0, 0];                                             // the world axes
        [[[1.6, 0, 0], 'x'], [[0, 1.35, 0], 'y'], [[0, 0, 1.6], 'z']].forEach(([v, n]) => { line(o, v, P.dim, 1.2, [4, 3]); const p = S(scale(v, 1.12)); tag(ctx, P, n, p[0], p[1], P.muted, 'center', 13); });
        const nose = scale(this.fwd, 1.25), tail = scale(this.fwd, -0.35), wl = scale(this.right, -0.85), wr = scale(this.right, 0.85);
        const body = [nose, wr, tail, wl].map(S);                        // a dart-shaped body
        ctx.fillStyle = P.accent; ctx.globalAlpha = 0.18; ctx.beginPath(); body.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1;
        ctx.strokeStyle = P.accent; ctx.lineWidth = 1.5; ctx.stroke();
        line(wl, wr, P.amber, 3);
        const O = S(o), N = S(nose), U = S(scale(this.up, 0.9));
        arrow(ctx, O[0], O[1], N[0], N[1], P.accent, 3.5);
        arrow(ctx, O[0], O[1], U[0], U[1], P.green, 3);
        const ln = S(scale(this.fwd, 1.5)), lu = S(scale(this.up, 1.15));
        tag(ctx, P, 'forward', ln[0], ln[1], P.accent, 'center', 13);
        tag(ctx, P, 'up', lu[0], lu[1], P.green, 'center', 13);
        dot(ctx, O[0], O[1], 4, P.text);
      }
    },
    template: `
    <div class="card demo-card">
      <div class="small muted">Quaternion.Euler(<b>{{ pitch }}</b>, <b>{{ yaw }}</b>, <b>{{ roll }}</b>) · forward {{ v3(fwd) }} · up {{ v3(up) }}</div>
      <div class="small" v-if="locked"><b>Gimbal lock.</b> At a pitch of {{ pitch }}° the nose points straight {{ pitch > 0 ? 'down' : 'up' }}, so yaw and roll both turn the object around the vertical axis: only yaw {{ pitch > 0 ? '−' : '+' }} roll = <b>{{ merged }}°</b> makes a difference, and one of the three sliders is wasted.</div>
      <div class="small muted" v-else>Yaw turns around the vertical y axis, pitch tips the nose around x (in Unity a positive pitch tips it down), and roll tilts the wings around z.</div>
      <canvas ref="cv" class="demo-canvas" role="img" :aria-label="label"></canvas>
      <div class="demo-controls">
        <label>Pitch, around x <b>{{ pitch }}°</b><input type="range" min="-90" max="90" step="5" v-model.number="pitch"></label>
        <label>Yaw, around y <b>{{ yaw }}°</b><input type="range" min="-180" max="180" step="5" v-model.number="yaw"></label>
        <label>Roll, around z <b>{{ roll }}°</b><input type="range" min="-180" max="180" step="5" v-model.number="roll"></label>
      </div>
      <div class="btn-row"><button class="btn sm ghost" @click="lockPitch">Set the pitch to 90</button></div>
      <p class="small muted mt">Unity applies the three turns in a fixed order, roll first, then pitch, then yaw, each around the world's axes. Set the pitch to 90 and the nose points straight down: the roll, done first around the nose, now turns the object around the same vertical line as the yaw. Raise yaw and roll by the same amount and nothing changes. A quaternion stores the rotation itself rather than three turns, so it never loses a direction this way.</p>
    </div>`
  };

  // 7 ---------- A stick deadzone: raw input against what the game reads ----------
  function stickDeadzone(x, y, lo, hi) {             // the Input System's StickDeadzone processor
    const m = Math.hypot(x, y);
    if (m < lo || m === 0) return [0, 0];
    const k = Math.min(1, (m - lo) / (hi - lo)) / m;
    return [x * k, y * k];
  }
  function axisDeadzone(v, lo, hi) { const a = Math.abs(v); return a < lo ? 0 : Math.sign(v) * Math.min(1, (a - lo) / (hi - lo)); }
  C['demo-deadzone'] = {
    mixins: [redrawOnChange],
    data() { return { x: 0.5, y: 0.1, lo: 0.125, hi: 0.925 }; },
    computed: {
      raw() { return Math.hypot(this.x, this.y); },
      stick() { return stickDeadzone(this.x, this.y, this.lo, this.hi); },
      axis() { return [axisDeadzone(this.x, this.lo, this.hi), axisDeadzone(this.y, this.lo, this.hi)]; },
      label() {
        const s = this.stick, a = this.axis;
        return 'A stick pushed to (' + f2(this.x) + ', ' + f2(this.y) + '), ' + f2(this.raw) + ' from the centre, with a deadzone from ' + this.lo + ' to ' + this.hi +
          '. The stick deadzone gives (' + f2(s[0]) + ', ' + f2(s[1]) + '), in the same direction; the deadzone applied to each axis on its own gives (' + f2(a[0]) + ', ' + f2(a[1]) + ').';
      }
    },
    methods: {
      f2,
      draw() {
        const cv = this.$refs.cv; if (!cv) return;
        const W = 560, H = 300, ctx = setup(cv, W, H), P = palette(), R = 112;
        const panels = [{ cx: 140, title: 'raw stick' }, { cx: 420, title: 'what the game reads' }];
        for (const p of panels) {
          const cy = 160;
          ctx.strokeStyle = P.border; ctx.lineWidth = 1.5; ctx.setLineDash([]);
          ctx.beginPath(); ctx.arc(p.cx, cy, R, 0, 2 * Math.PI); ctx.stroke();
          ctx.globalAlpha = 0.5; ctx.beginPath(); ctx.moveTo(p.cx - R, cy); ctx.lineTo(p.cx + R, cy); ctx.moveTo(p.cx, cy - R); ctx.lineTo(p.cx, cy + R); ctx.stroke(); ctx.globalAlpha = 1;
          tag(ctx, P, p.title, p.cx, 22, P.muted, 'center', 13);
        }
        const L = panels[0].cx, Rt = panels[1].cx, cy = 160;
        ctx.fillStyle = P.red; ctx.globalAlpha = 0.14; ctx.beginPath(); ctx.arc(L, cy, this.lo * R, 0, 2 * Math.PI); ctx.fill(); ctx.globalAlpha = 1;   // the dead zone
        ctx.strokeStyle = P.red; ctx.lineWidth = 1.5; ctx.setLineDash([4, 3]);
        ctx.beginPath(); ctx.arc(L, cy, this.lo * R, 0, 2 * Math.PI); ctx.stroke();
        ctx.strokeStyle = P.green; ctx.beginPath(); ctx.arc(L, cy, this.hi * R, 0, 2 * Math.PI); ctx.stroke(); ctx.setLineDash([]);
        tag(ctx, P, 'min ' + this.lo, L + this.lo * R * 0.71 + 4, cy + this.lo * R * 0.71 + 10, P.red, 'left', 12);
        tag(ctx, P, 'max ' + this.hi, L - this.hi * R * 0.71 - 4, cy + this.hi * R * 0.71 + 4, P.green, 'right', 12);
        const clampRaw = Math.min(1, this.raw) / (this.raw || 1);
        dot(ctx, L + this.x * clampRaw * R, cy - this.y * clampRaw * R, 7, P.amber, P.text);
        const s = this.stick, a = this.axis;
        if (Math.hypot(s[0], s[1]) > 0.01) arrow(ctx, Rt, cy, Rt + s[0] * R, cy - s[1] * R, P.accent, 3.5);
        dot(ctx, Rt + a[0] * R, cy - a[1] * R, 6, P.pink, P.text);
        dot(ctx, Rt, cy, 3.5, P.text);
      }
    },
    template: `
    <div class="card demo-card">
      <div class="small muted">raw (<b>{{ f2(x) }}</b>, <b>{{ f2(y) }}</b>), length {{ f2(raw) }} · stick deadzone (<b>{{ f2(stick[0]) }}</b>, <b>{{ f2(stick[1]) }}</b>) · each axis on its own (<b>{{ f2(axis[0]) }}</b>, <b>{{ f2(axis[1]) }}</b>)</div>
      <canvas ref="cv" class="demo-canvas" role="img" :aria-label="label"></canvas>
      <div class="demo-controls">
        <label>Stick x <b>{{ f2(x) }}</b><input type="range" min="-1" max="1" step="0.05" v-model.number="x"></label>
        <label>Stick y <b>{{ f2(y) }}</b><input type="range" min="-1" max="1" step="0.05" v-model.number="y"></label>
        <label>Deadzone min <b>{{ lo }}</b><input type="range" min="0" max="0.5" step="0.025" v-model.number="lo"></label>
        <label>Deadzone max <b>{{ hi }}</b><input type="range" min="0.6" max="1" step="0.025" v-model.number="hi"></label>
      </div>
      <p class="small muted mt">On the left, the amber dot is where the stick really is; inside the shaded circle the game reads nothing at all, and beyond the green circle it reads full strength. On the right, the arrow is what the Stick Deadzone processor gives: the same direction, with the length stretched from min to max onto 0 to 1. The pink dot is the deadzone applied to x and y separately: push the stick slightly off a straight line, as at (0.5, 0.1), and the small part is cut to 0, so the direction snaps to the axis.</p>
    </div>`
  };

  // 8 ---------- ForceMode: what one AddForce call does to the velocity ----------
  const MODES = [
    { id: 'Force', dv: (v, m, dt) => v * dt / m },
    { id: 'Acceleration', dv: (v, m, dt) => v * dt },
    { id: 'Impulse', dv: (v, m) => v / m },
    { id: 'VelocityChange', dv: v => v }
  ];
  C['demo-forcemode'] = {
    mixins: [redrawOnChange],
    data() { return { value: 10, mass: 2, every: false }; },
    computed: {
      rows() {
        const n = this.every ? 50 : 1;                                 // 1 s of FixedUpdate at 0.02 s, or a single call
        return MODES.map(m => ({ id: m.id, v: m.dv(this.value, this.mass, 0.02) * n }));
      },
      label() {
        return 'AddForce(' + this.value + ') on a body of ' + this.mass + ' kg, ' + (this.every ? 'called in every FixedUpdate for one second' : 'called once') + '. The velocity changes by ' +
          this.rows.map(r => this.num(r.v) + ' m/s with ' + r.id).join(', ') + '.';
      }
    },
    methods: {
      num(v) { return v >= 100 ? v.toFixed(0) : v >= 1 ? +v.toFixed(2) + '' : +v.toPrecision(2) + ''; },
      draw() {
        const cv = this.$refs.cv; if (!cv) return;
        const W = 560, H = 300, ctx = setup(cv, W, H), P = palette();
        const L = 150, Rr = W - 70, lo = -2, hi = 3;                    // a logarithmic scale from 0.01 to 1000 m/s
        const X = v => L + (Math.log10(Math.max(v, 1e-2)) - lo) / (hi - lo) * (Rr - L);
        ctx.font = '11px system-ui, sans-serif'; ctx.textAlign = 'center';
        for (let e = lo; e <= hi; e++) {
          ctx.strokeStyle = P.border; ctx.lineWidth = 1; ctx.globalAlpha = 0.6; ctx.beginPath(); ctx.moveTo(X(Math.pow(10, e)), 24); ctx.lineTo(X(Math.pow(10, e)), 262); ctx.stroke(); ctx.globalAlpha = 1;
          ctx.fillStyle = P.muted; ctx.fillText(String(Math.pow(10, e)), X(Math.pow(10, e)), 274);
        }
        tag(ctx, P, 'change in velocity, m/s (each line is ten times the one before)', (L + Rr) / 2, 290, P.muted, 'center', 11);
        const colours = [P.accent, P.green, P.amber, P.pink];
        this.rows.forEach((r, i) => {
          const y = 48 + i * 56;
          tag(ctx, P, r.id, L - 12, y + 12, colours[i], 'right', 14);
          ctx.fillStyle = colours[i]; ctx.globalAlpha = 0.85; ctx.fillRect(L, y, Math.max(2, X(r.v) - L), 24); ctx.globalAlpha = 1;
          tag(ctx, P, '+' + this.num(r.v) + ' m/s', Math.min(X(r.v) + 8, W - 64), y + 12, P.text, 'left', 13);
        });
      }
    },
    template: `
    <div class="card demo-card">
      <div class="small muted">AddForce(<b>{{ value }}</b>, mode) on <b>{{ mass }} kg</b>, {{ every ? 'in every FixedUpdate for 1 s (50 calls)' : 'called once, in one physics step of 0.02 s' }}</div>
      <canvas ref="cv" class="demo-canvas" role="img" :aria-label="label"></canvas>
      <div class="demo-controls">
        <label>Value passed to AddForce <b>{{ value }}</b><input type="range" min="1" max="20" step="1" v-model.number="value"></label>
        <label>Mass <b>{{ mass }} kg</b><input type="range" min="0.5" max="10" step="0.5" v-model.number="mass"></label>
      </div>
      <label class="checkbox"><input type="checkbox" v-model="every"> call it in every FixedUpdate for one second, instead of once</label>
      <p class="small muted mt">Force and Acceleration are meant to be applied in every physics step: one call barely changes the velocity, a second of calls adds value / mass and value. Impulse and VelocityChange are meant to be applied once, for a jump or a hit: call them in every step by mistake and the body shoots away fifty times faster. Force and Impulse divide by the mass, so a heavy body changes speed less; Acceleration and VelocityChange ignore it.</p>
    </div>`
  };

  // 9 ---------- A raycast: the first collider along a ray, with its hit point and normal ----------
  const RAY_SCENE = [
    { name: 'barrel', kind: 'circle', c: [4, 1.2], r: 0.8 },
    { name: 'crate', kind: 'box', min: [6, -2.2], max: [7.4, -0.8] },
    { name: 'rock', kind: 'circle', c: [8.5, 1.8], r: 1.1 },
    { name: 'pillar', kind: 'circle', c: [3, -2.2], r: 0.6 }
  ];
  function rayCircle(o, d, c, r) {
    const m = [o[0] - c[0], o[1] - c[1]], b = m[0] * d[0] + m[1] * d[1], cc = m[0] * m[0] + m[1] * m[1] - r * r;
    if (cc > 0 && b > 0) return null;
    const disc = b * b - cc; if (disc < 0) return null;
    const t = -b - Math.sqrt(disc); return t >= 0 ? t : null;
  }
  function rayBox(o, d, min, max) {                    // the slab test; also returns which side was hit
    let lo = 0, hi = Infinity, axis = -1, sign = 0;
    for (let i = 0; i < 2; i++) {
      if (Math.abs(d[i]) < 1e-12) { if (o[i] < min[i] || o[i] > max[i]) return null; continue; }
      let t1 = (min[i] - o[i]) / d[i], t2 = (max[i] - o[i]) / d[i], s = -1;
      if (t1 > t2) { [t1, t2] = [t2, t1]; s = 1; }
      if (t1 > lo) { lo = t1; axis = i; sign = s; }
      hi = Math.min(hi, t2);
      if (lo > hi) return null;
    }
    if (axis < 0) return null;
    return { t: lo, n: axis === 0 ? [sign, 0] : [0, sign] };
  }
  C['demo-raycast'] = {
    mixins: [redrawOnChange],
    data() { return { angle: 15, length: 10 }; },
    computed: {
      dir() { const a = this.angle * Math.PI / 180; return [Math.cos(a), Math.sin(a)]; },
      hit() {
        const o = [0, 0], d = this.dir; let best = null;
        for (const s of RAY_SCENE) {
          let h = null;
          if (s.kind === 'circle') { const t = rayCircle(o, d, s.c, s.r); if (t !== null) { const p = [d[0] * t, d[1] * t]; h = { t, n: [(p[0] - s.c[0]) / s.r, (p[1] - s.c[1]) / s.r] }; } }
          else h = rayBox(o, d, s.min, s.max);
          if (h && h.t <= this.length && (!best || h.t < best.t)) best = { name: s.name, t: h.t, n: h.n, p: [d[0] * h.t, d[1] * h.t] };
        }
        return best;
      },
      label() {
        const h = this.hit;
        return 'A ray from the origin at ' + this.angle + ' degrees, ' + this.length + ' units long, among a barrel, a crate, a rock and a pillar. ' +
          (h ? 'It hits the ' + h.name + ' first, at a distance of ' + f2(h.t) + ', at the point (' + f2(h.p[0]) + ', ' + f2(h.p[1]) + '), where the surface faces (' + f2(h.n[0]) + ', ' + f2(h.n[1]) + ').' : 'It hits nothing within its length.');
      }
    },
    methods: {
      f2,
      draw() {
        const cv = this.$refs.cv; if (!cv) return;
        const W = 560, H = 300, ctx = setup(cv, W, H), P = palette();
        const yr = 12 * (H - 38) / (W - 50) / 2;                 // equal units on both axes
        const T = frame(ctx, W, H, [-1, 11], [-yr, yr], P, { xt: 6, yt: 4 });
        const u = T.X(1) - T.X(0);
        for (const s of RAY_SCENE) {
          ctx.fillStyle = P.panel; ctx.strokeStyle = P.muted; ctx.lineWidth = 1.5;
          if (s.kind === 'circle') { ctx.beginPath(); ctx.arc(T.X(s.c[0]), T.Y(s.c[1]), s.r * u, 0, 2 * Math.PI); ctx.fill(); ctx.stroke(); tag(ctx, P, s.name, T.X(s.c[0]), T.Y(s.c[1]), P.muted, 'center', 12); }
          else { ctx.fillRect(T.X(s.min[0]), T.Y(s.max[1]), (s.max[0] - s.min[0]) * u, (s.max[1] - s.min[1]) * u); ctx.strokeRect(T.X(s.min[0]), T.Y(s.max[1]), (s.max[0] - s.min[0]) * u, (s.max[1] - s.min[1]) * u); tag(ctx, P, s.name, T.X((s.min[0] + s.max[0]) / 2), T.Y((s.min[1] + s.max[1]) / 2), P.muted, 'center', 12); }
        }
        const d = this.dir, h = this.hit, end = h ? h.p : [d[0] * this.length, d[1] * this.length];
        ctx.strokeStyle = P.dim; ctx.lineWidth = 1.5; ctx.setLineDash([5, 4]);
        ctx.beginPath(); ctx.moveTo(T.X(0), T.Y(0)); ctx.lineTo(T.X(d[0] * this.length), T.Y(d[1] * this.length)); ctx.stroke(); ctx.setLineDash([]);
        arrow(ctx, T.X(0), T.Y(0), T.X(end[0]), T.Y(end[1]), P.accent, 3);
        if (h) {
          arrow(ctx, T.X(h.p[0]), T.Y(h.p[1]), T.X(h.p[0] + h.n[0] * 1.3), T.Y(h.p[1] + h.n[1] * 1.3), P.green, 2.5);
          dot(ctx, T.X(h.p[0]), T.Y(h.p[1]), 5.5, P.amber, P.text);
        }
        dot(ctx, T.X(0), T.Y(0), 5, P.text);
      }
    },
    template: `
    <div class="card demo-card">
      <div class="small muted" v-if="hit">hit.collider: <b>{{ hit.name }}</b> · hit.distance <b>{{ f2(hit.t) }}</b> · hit.point ({{ f2(hit.p[0]) }}, {{ f2(hit.p[1]) }}) · hit.normal (<b>{{ f2(hit.n[0]) }}</b>, <b>{{ f2(hit.n[1]) }}</b>)</div>
      <div class="small muted" v-else>Physics.Raycast returns false: nothing within {{ length }} units.</div>
      <canvas ref="cv" class="demo-canvas" role="img" :aria-label="label"></canvas>
      <div class="demo-controls">
        <label>Ray angle <b>{{ angle }}°</b><input type="range" min="-40" max="40" step="1" v-model.number="angle"></label>
        <label>Max distance <b>{{ length }}</b><input type="range" min="1" max="12" step="0.5" v-model.number="length"></label>
      </div>
      <p class="small muted mt">The blue arrow is the ray up to its first hit; the dashed line is how far it would go. The amber dot is hit.point and the green arrow hit.normal, the direction the surface faces there: a sphere's normal points away from its centre, a box's straight out of the side that was hit. Shorten the ray and it stops reporting hits beyond its length.</p>
    </div>`
  };

  // 10 ---------- A layer mask: 32 bits, one per layer ----------
  const MASK_LAYERS = [[0, 'Default'], [2, 'Ignore Raycast'], [6, 'Player'], [7, 'Enemies'], [8, 'Ground'], [9, 'Glass'], [10, 'Pickups']];
  const CORRIDOR = [['pickup', 2, 10], ['glass pane', 4, 9], ['enemy', 6, 7], ['wall', 9, 8]];
  C['demo-layermask'] = {
    mixins: [redrawOnChange],
    data() { return { on: { 0: true, 2: false, 6: true, 7: true, 8: true, 9: true, 10: true }, rest: true }; },
    computed: {
      options() { return MASK_LAYERS; },
      bits() { let m = 0; for (const [i] of MASK_LAYERS) if (this.on[i]) m |= 1 << i; if (this.rest) for (const i of [1, 3, 4, 5].concat(Array.from({ length: 21 }, (_, k) => k + 11))) m |= 1 << i; return m | 0; },
      first() { return CORRIDOR.find(o => this.bits & (1 << o[2])) || null; },
      label() {
        return 'A layer mask with the value ' + this.bits + ': ' + MASK_LAYERS.filter(([i]) => this.on[i]).map(([, n]) => n).join(', ') + (this.rest ? ' and every other layer' : '') +
          '. A ray down a corridor with a pickup at 2 m, a glass pane at 4 m, an enemy at 6 m and a wall at 9 m ' + (this.first ? 'hits the ' + this.first[0] + ' first.' : 'hits nothing.');
      }
    },
    methods: {
      all(v) { for (const [i] of MASK_LAYERS) this.on[i] = v && i !== 2; this.rest = v; },
      draw() {
        const cv = this.$refs.cv; if (!cv) return;
        const W = 560, H = 200, ctx = setup(cv, W, H), P = palette();
        ctx.font = '12px ui-monospace, monospace'; ctx.textAlign = 'center';
        for (let i = 0; i < 32; i++) {                             // bit 31 on the left, bit 0 on the right
          const x = 30 + (31 - i) * 15.6, bit = (this.bits >>> i) & 1;
          ctx.fillStyle = bit ? P.accent : P.panel; ctx.strokeStyle = P.border; ctx.lineWidth = 1;
          ctx.fillRect(x - 7, 14, 14, 20); ctx.strokeRect(x - 7, 14, 14, 20);
          ctx.fillStyle = bit ? P.bg : P.muted; ctx.fillText(String(bit), x, 29);
          if (i % 4 === 0 || MASK_LAYERS.some(l => l[0] === i)) { ctx.fillStyle = P.muted; ctx.font = '10px system-ui, sans-serif'; ctx.fillText(String(i), x, 48); ctx.font = '12px ui-monospace, monospace'; }
        }
        const y = 130, X = d => 40 + d * 52;                        // the corridor, seen from above
        ctx.strokeStyle = P.border; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(30, y - 30); ctx.lineTo(W - 20, y - 30); ctx.moveTo(30, y + 30); ctx.lineTo(W - 20, y + 30); ctx.stroke();
        const f = this.first, stop = f ? f[1] : 9.6;
        arrow(ctx, X(0), y, X(stop) - 6, y, P.accent, 3);
        for (const [name, d, layer] of CORRIDOR) {
          const hitIt = f && f[0] === name, masked = !(this.bits & (1 << layer));
          ctx.globalAlpha = masked ? 0.35 : 1;
          ctx.fillStyle = hitIt ? P.amber : P.panel; ctx.strokeStyle = P.text; ctx.lineWidth = 1.5;
          ctx.fillRect(X(d) - 8, y - 22, 16, 44); ctx.strokeRect(X(d) - 8, y - 22, 16, 44);
          ctx.globalAlpha = 1;
          tag(ctx, P, name, X(d), y + 44, masked ? P.muted : P.text, 'center', 12);
          tag(ctx, P, 'layer ' + layer, X(d), y - 40, P.muted, 'center', 11);
        }
        dot(ctx, X(0), y, 5, P.text);
      }
    },
    template: `
    <div class="card demo-card">
      <div class="small muted">layerMask = <b>{{ bits }}</b> · the ray hits <b>{{ first ? first[0] : 'nothing' }}</b> first</div>
      <canvas ref="cv" class="demo-canvas" role="img" :aria-label="label"></canvas>
      <div class="demo-controls">
        <label v-for="o in options" :key="o[0]" class="checkbox"><input type="checkbox" v-model="on[o[0]]"> {{ o[0] }} {{ o[1] }}</label>
        <label class="checkbox"><input type="checkbox" v-model="rest"> the other 25 layers</label>
      </div>
      <div class="btn-row"><button class="btn sm ghost" @click="all(true)">Default raycast layers</button><button class="btn sm ghost" @click="all(false)">Nothing</button></div>
      <p class="small muted mt">Each layer owns one bit of a 32-bit int, layer 0 on the right. Untick Glass and Pickups and the ray passes through them to the enemy, as a gun aimed through a window should. With bit 31 set, the int is negative: the default raycast layers, every layer except Ignore Raycast, come out as -5.</p>
    </div>`
  };

  // 11 ---------- A spring with a damper ----------
  C['demo-spring'] = {
    mixins: [redrawOnChange],
    data() { return { k: 50, c: 4, m: 1 }; },
    computed: {
      critical() { return 2 * Math.sqrt(this.k * this.m); },
      ratio() { return this.c / this.critical; },
      path() {                                                      // released 1 m from rest, steps of 0.02 s for 3 s
        let x = 1, v = 0; const out = [1];
        for (let i = 1; i <= 150; i++) { const a = (-this.k * x - this.c * v) / this.m; v += a * 0.02; x += v * 0.02; out.push(x); }
        return out;
      },
      label() {
        return 'A body of ' + this.m + ' kg on a spring of ' + this.k + ' N/m with a damper of ' + this.c + ', released 1 m from rest. The critical damper is ' + f2(this.critical) + ', so the damping ratio is ' + f2(this.ratio) + ': ' + this.kind + '.';
      },
      kind() { return this.ratio < 0.95 ? 'it bounces before settling' : this.ratio <= 1.05 ? 'about critical, the quickest settle without a bounce' : 'it creeps back without a bounce'; }
    },
    methods: {
      f2,
      draw() {
        const cv = this.$refs.cv; if (!cv) return;
        const W = 560, H = 260, ctx = setup(cv, W, H), P = palette();
        const T = frame(ctx, W, H, [0, 3], [-1, 1], P, { xt: 6, yt: 4 });
        ctx.strokeStyle = P.accent; ctx.lineWidth = 2.5; ctx.beginPath();
        this.path.forEach((x, i) => { const px = T.X(i * 0.02), py = T.Y(Math.max(-1.05, Math.min(1.05, x))); if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py); });
        ctx.stroke();
        tag(ctx, P, 'position (m) against time (s)', T.X(2.2), T.Y(0.85), P.muted, 'center', 12);
      }
    },
    template: `
    <div class="card demo-card">
      <div class="small muted">critical damper 2√(k m) = <b>{{ f2(critical) }}</b> · damping ratio <b>{{ f2(ratio) }}</b>: {{ kind }}</div>
      <canvas ref="cv" class="demo-canvas" role="img" :aria-label="label"></canvas>
      <div class="demo-controls">
        <label>Spring <b>{{ k }} N/m</b><input type="range" min="10" max="200" step="5" v-model.number="k"></label>
        <label>Damper <b>{{ c }}</b><input type="range" min="0" max="40" step="0.5" v-model.number="c"></label>
        <label>Mass <b>{{ m }} kg</b><input type="range" min="0.5" max="5" step="0.5" v-model.number="m"></label>
      </div>
      <p class="small muted mt">A stiffer spring pulls back faster and bounces more often; a heavier body swings more slowly. The damper decides the shape: below the critical value the body overshoots and bounces, at it the body returns as fast as it can without overshooting, and above it the body creeps back. Spring and Damper are the same pair of numbers that a Spring Joint and a Hinge Joint's spring take.</p>
    </div>`
  };

  // 12 ---------- Coyote time and jump buffering: when does a press jump? ----------
  const JF = { run: 6, g: 30, jump: 10, drop: -2, t0: -0.5, t1: 1.1, dt: 1 / 60 };   // m/s, m/s², m/s, m, s
  // Steps the run at 60 fps the way the lesson's PlayerController does: timers from the last move, then the jump, then the move.
  function jumpRun(press, coyote, buffer) {
    const out = { path: [], jumpT: null, jumpX: 0, jumpY: 0, pressX: null, pressY: 0, landT: null };
    let y = 0, vy = 0, grounded = true, sinceGround = 0, sincePress = Infinity, pressed = false;
    const n = Math.round((JF.t1 - JF.t0) / JF.dt);
    for (let i = 0; i <= n; i++) {
      const t = JF.t0 + i * JF.dt, x = JF.run * t;
      if (press !== null && !pressed && t >= press - 1e-9) { pressed = true; sincePress = 0; out.pressX = x; out.pressY = y; }
      else sincePress += JF.dt;
      sinceGround = grounded ? 0 : sinceGround + JF.dt;
      if (sinceGround <= coyote + 1e-9 && sincePress <= buffer + 1e-9) {
        vy = JF.jump; sinceGround = Infinity; sincePress = Infinity;
        if (out.jumpT === null) { out.jumpT = t; out.jumpX = x; out.jumpY = y; }
      }
      vy -= JF.g * JF.dt; y += vy * JF.dt;
      const floor = x <= 0 ? 0 : JF.drop;
      if (y <= floor) { y = floor; vy = 0; grounded = true; if (out.landT === null && x > 0) out.landT = t; } else grounded = false;
      out.path.push([x, y]);
    }
    return out;
  }
  C['demo-jump-forgiveness'] = {
    mixins: [redrawOnChange],
    data() { return { press: 0.06, coyote: 0.1, buffer: 0.12 }; },
    computed: {
      base() { return jumpRun(null, this.coyote, this.buffer); },
      run() { return jumpRun(this.press, this.coyote, this.buffer); },
      outcome() {
        const r = this.run, p = this.press, land = this.base.landT;
        if (r.jumpT === null) return 'Nothing happens: the press came ' + f2(p) + ' s after running off the ledge, after the coyote window, and ' + f2(land - p) + ' s before landing, before the buffer window.';
        if (r.jumpX <= 0) return 'An ordinary jump from the ledge, before running off it.';
        if (r.jumpT > p + 0.02) return 'The press waited ' + f2(r.jumpT - p) + ' s in the buffer, and the jump started on the landing frame.';
        if (r.jumpT < land - 1e-9) return 'A coyote jump: ' + f2(r.jumpT) + ' s after running off the ledge, inside the ' + f2(this.coyote) + ' s window.';
        return 'An ordinary jump from the lower floor, after landing.';
      },
      label() {
        return 'A character runs off a ledge at time 0 and, without a jump, lands on a floor 2 m lower at ' + f2(this.base.landT) + ' s. Jump is pressed at ' + f2(this.press) +
          ' s, with ' + f2(this.coyote) + ' s of coyote time and a ' + f2(this.buffer) + ' s jump buffer. ' + this.outcome;
      }
    },
    methods: {
      f2,
      draw() {
        const cv = this.$refs.cv; if (!cv) return;
        const W = 560, H = 300, ctx = setup(cv, W, H), P = palette();
        const X = x => 24 + (x + 3.2) / 10.4 * (W - 48), Y = y => 18 + (2.2 - y) / 4.8 * 180;   // x from -3.2 to 7.2 m, y from -2.6 to 2.2 m
        ctx.fillStyle = P.panel; ctx.strokeStyle = P.border; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.rect(X(-3.2), Y(0), X(0) - X(-3.2), Y(-2.6) - Y(0)); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.rect(X(0), Y(-2), X(7.2) - X(0), Y(-2.6) - Y(-2)); ctx.fill(); ctx.stroke();
        tag(ctx, P, 'ledge', X(-1.6), Y(-1.3), P.muted, 'center', 12);
        tag(ctx, P, 'lower floor', X(5.4), Y(-2.3), P.muted, 'center', 12);
        const line = (pts, color, dash, width) => {
          ctx.strokeStyle = color; ctx.lineWidth = width; ctx.setLineDash(dash || []); ctx.beginPath();
          pts.forEach(([x, y], i) => { if (i) ctx.lineTo(X(x), Y(y)); else ctx.moveTo(X(x), Y(y)); });
          ctx.stroke(); ctx.setLineDash([]);
        };
        const r = this.run;
        if (r.jumpT !== null) line(this.base.path, P.muted, [4, 4], 1.5);
        line(r.path, P.accent, null, 2.5);
        if (r.pressX !== null) {
          ctx.strokeStyle = P.amber; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(X(r.pressX), Y(r.pressY), 7, 0, 2 * Math.PI); ctx.stroke();
          tag(ctx, P, 'press', X(r.pressX), Y(r.pressY) + 18, P.amber, 'center', 12);
        }
        if (r.jumpT !== null) { dot(ctx, X(r.jumpX), Y(r.jumpY), 5.5, P.green, P.text); tag(ctx, P, 'jump', X(r.jumpX) + 9, Y(r.jumpY) - 12, P.green, 'left', 12); }
        // the timeline: time 0 is the moment the feet leave the ledge
        const T = t => 40 + (t - JF.t0) / (JF.t1 - JF.t0) * (W - 70), ty = 252, land = this.base.landT;
        const band = (a, b, color) => { if (b <= a) return; ctx.fillStyle = color; ctx.globalAlpha = 0.25; ctx.fillRect(T(a), ty - 11, T(b) - T(a), 22); ctx.globalAlpha = 1; };
        band(0, Math.min(this.coyote, land), P.green);
        band(Math.max(0, land - this.buffer), land, P.amber);
        ctx.lineWidth = 6; ctx.lineCap = 'butt';
        for (const [a, b, color] of [[JF.t0, 0, P.border], [0, land, P.dim], [land, JF.t1, P.border]]) { ctx.strokeStyle = color; ctx.beginPath(); ctx.moveTo(T(a), ty); ctx.lineTo(T(b), ty); ctx.stroke(); }
        tag(ctx, P, 'on the ledge', T(-0.25), ty - 20, P.muted, 'center', 11);
        tag(ctx, P, 'in the air', T(land / 2), ty - 20, P.muted, 'center', 11);
        tag(ctx, P, 'on the floor', T((land + JF.t1) / 2), ty - 20, P.muted, 'center', 11);
        ctx.strokeStyle = P.amber; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(T(this.press), ty - 13); ctx.lineTo(T(this.press), ty + 13); ctx.stroke();
        if (r.jumpT !== null) dot(ctx, T(r.jumpT), ty, 5, P.green, P.text);
        ctx.fillStyle = P.muted; ctx.font = '11px system-ui, sans-serif'; ctx.textAlign = 'center';
        for (const v of [-0.5, 0, 0.5, 1]) { ctx.fillText(String(v), T(v), ty + 30); ctx.strokeStyle = P.border; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(T(v), ty + 14); ctx.lineTo(T(v), ty + 19); ctx.stroke(); }
        ctx.textAlign = 'left'; ctx.fillText('s', T(JF.t1) + 6, ty + 30);
      }
    },
    template: `
    <div class="card demo-card">
      <div class="small muted">press at <b>{{ f2(press) }} s</b> · coyote time {{ f2(coyote) }} s · jump buffer {{ f2(buffer) }} s · without a jump the feet land at {{ f2(base.landT) }} s</div>
      <canvas ref="cv" class="demo-canvas" role="img" :aria-label="label"></canvas>
      <p class="small"><b>{{ outcome }}</b></p>
      <div class="demo-controls">
        <label>Press jump at <b>{{ f2(press) }} s</b><input type="range" min="-0.3" max="0.8" step="0.01" v-model.number="press"></label>
        <label>Coyote time <b>{{ f2(coyote) }} s</b><input type="range" min="0" max="0.25" step="0.01" v-model.number="coyote"></label>
        <label>Jump buffer <b>{{ f2(buffer) }} s</b><input type="range" min="0" max="0.25" step="0.01" v-model.number="buffer"></label>
      </div>
      <p class="small muted mt">Time 0 is the moment the feet leave the ledge. On the timeline, the green band is the coyote window after it and the amber band is the buffer window before the landing. A press inside the green band jumps at once; a press inside the amber band waits and jumps on the landing frame; a press between the two does nothing, because the character is plainly in the air. The dashed line is the fall without a jump.</p>
    </div>`
  };

  // 13 ---------- A follow camera: a dead zone and smoothing ----------
  const CF = { dt: 1 / 60, T: 8, viewW: 14, viewH: 4 };
  function runnerAt(t) {                                // the target's feet, in metres: stands, runs right with a hop, stops, hops twice, runs back
    let x = 15;
    if (t < 1) x = 0; else if (t < 4) x = 5 * (t - 1); else if (t >= 6.2) x = 15 - 4 * (t - 6.2);
    let y = 0;
    for (const [a, d, h] of [[2.2, 0.7, 1.6], [5, 0.6, 1.2], [5.6, 0.6, 1.2]]) if (t >= a && t < a + d) { const s = (t - a) / d; y = 4 * h * s * (1 - s); }
    return [x, y];
  }
  function followRun(halfW, halfH, sharp) {             // every frame: [t, target x, target y, camera x, camera y, focus x, focus y]
    const out = [], n = Math.round(CF.T / CF.dt), keep = sharp >= 30 ? 0 : Math.exp(-sharp * CF.dt);
    let fx = 0, fy = 0, cx = 0, cy = 0;
    for (let i = 0; i <= n; i++) {
      const t = i * CF.dt, [x, y] = runnerAt(t);
      if (x > fx + halfW) fx = x - halfW; else if (x < fx - halfW) fx = x + halfW;
      if (y > fy + halfH) fy = y - halfH; else if (y < fy - halfH) fy = y + halfH;
      cx = fx + (cx - fx) * keep; cy = fy + (cy - fy) * keep;
      out.push([t, x, y, cx, cy, fx, fy]);
    }
    return out;
  }
  C['demo-camera-follow'] = {
    mixins: [redrawOnChange],
    data() { return { halfW: 1.5, halfH: 1, sharp: 6, t: 3, raf: 0 }; },
    computed: {
      frames() { return followRun(this.halfW, this.halfH, this.sharp); },
      now() { return this.frames[Math.min(this.frames.length - 1, Math.max(0, Math.round(this.t / CF.dt)))]; },
      maxGap() { return this.frames.reduce((m, f) => Math.max(m, Math.abs(f[1] - f[3])), 0); },
      vTravel() { let s = 0; for (let i = 1; i < this.frames.length; i++) s += Math.abs(this.frames[i][4] - this.frames[i - 1][4]); return s; },
      sharpText() { return this.sharp >= 30 ? 'instant' : this.sharp + ' per s'; },
      label() {
        const f = this.now;
        return 'A side view, ' + CF.viewW + ' m wide, of a runner who stands, runs right with a hop, stops, hops twice and runs back, followed by a camera with a dead zone ' + this.halfW + ' m to each side and ' + this.halfH +
          ' m up and down, and smoothing ' + this.sharpText + '. At ' + this.t.toFixed(2) + ' s the runner is at x = ' + f2(f[1]) + ' m and the centre of the view at x = ' + f2(f[3]) + ' m. Over the whole run the largest gap is ' + f2(this.maxGap) +
          ' m, and the camera travels ' + f2(this.vTravel) + ' m up and down.';
      }
    },
    watch: { halfW() { this.stop(); }, halfH() { this.stop(); }, sharp() { this.stop(); } },
    beforeUnmount() { this.stop(); },
    methods: {
      f2,
      play() {
        this.stop();
        if (reduceMotion() || typeof global.requestAnimationFrame !== 'function') { this.t = CF.T; return; }
        const start = this.t >= CF.T - 0.01 ? 0 : this.t, t0 = global.performance.now();
        const tick = now => { this.t = Math.min(CF.T, start + (now - t0) / 1000); this.raf = this.t < CF.T ? global.requestAnimationFrame(tick) : 0; };
        this.raf = global.requestAnimationFrame(tick);
      },
      stop() { if (this.raf) global.cancelAnimationFrame(this.raf); this.raf = 0; },
      draw() {
        const cv = this.$refs.cv; if (!cv) return;
        const W = 560, H = 300, ctx = setup(cv, W, H), P = palette(), f = this.now;
        // the view: 14 m wide and 4 m tall around the camera, which aims 1.2 m above the bottom edge
        const L = 20, Tp = 8, VW = W - 40, s = VW / CF.viewW, VH = CF.viewH * s;
        const SX = x => L + (x - (f[3] - CF.viewW / 2)) * s, SY = y => Tp + (f[4] + 2.8 - y) * s;
        ctx.save(); ctx.beginPath(); ctx.rect(L, Tp, VW, VH); ctx.clip();
        ctx.fillStyle = P.panel; ctx.fillRect(L, SY(0), VW, VH);
        ctx.strokeStyle = P.border; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(L, SY(0)); ctx.lineTo(L + VW, SY(0)); ctx.stroke();
        ctx.fillStyle = P.muted; ctx.font = '11px system-ui, sans-serif'; ctx.textAlign = 'center';
        for (let m = -10; m <= 26; m += 2) { ctx.strokeStyle = P.border; ctx.beginPath(); ctx.moveTo(SX(m), SY(0)); ctx.lineTo(SX(m), SY(0.5)); ctx.stroke(); ctx.fillText(m + ' m', SX(m), SY(0.5) - 5); }
        ctx.strokeStyle = P.green; ctx.lineWidth = 1.5; ctx.setLineDash([5, 4]);
        ctx.strokeRect(SX(f[5] - this.halfW), SY(f[6] + this.halfH), Math.max(1, 2 * this.halfW * s), Math.max(1, 2 * this.halfH * s)); ctx.setLineDash([]);
        ctx.strokeStyle = P.accent; ctx.lineWidth = 1.5; const cx = SX(f[3]), cy = SY(f[4]);
        ctx.beginPath(); ctx.moveTo(cx - 8, cy); ctx.lineTo(cx + 8, cy); ctx.moveTo(cx, cy - 8); ctx.lineTo(cx, cy + 8); ctx.stroke();
        ctx.fillStyle = P.amber; ctx.strokeStyle = P.text; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.ellipse(SX(f[1]), SY(f[2] + 0.45), 0.18 * s, 0.45 * s, 0, 0, 2 * Math.PI); ctx.fill(); ctx.stroke();
        ctx.restore();
        ctx.strokeStyle = P.border; ctx.lineWidth = 1.5; ctx.strokeRect(L, Tp, VW, VH);
        tag(ctx, P, 'the view', L + 6, Tp + 12, P.muted, 'left', 11);
        // below: x over time for the runner and the centre of the view
        const top = Tp + VH + 22, X = t => 44 + t / CF.T * (W - 60), Y = x => top + (17 - x) / 19 * (H - top - 22);
        ctx.fillStyle = P.muted; ctx.font = '11px system-ui, sans-serif';
        for (const v of [0, 5, 10, 15]) { ctx.textAlign = 'right'; ctx.fillText(String(v), 38, Y(v) + 4); ctx.strokeStyle = P.border; ctx.lineWidth = 1; ctx.globalAlpha = 0.5; ctx.beginPath(); ctx.moveTo(44, Y(v)); ctx.lineTo(W - 16, Y(v)); ctx.stroke(); ctx.globalAlpha = 1; }
        ctx.textAlign = 'center'; for (let t = 0; t <= CF.T; t += 2) ctx.fillText(t + ' s', X(t), H - 6);
        const plot = (k, color, width) => { ctx.strokeStyle = color; ctx.lineWidth = width; ctx.beginPath(); this.frames.forEach((fr, i) => { if (i % 2 && i !== this.frames.length - 1) return; if (i) ctx.lineTo(X(fr[0]), Y(fr[k])); else ctx.moveTo(X(fr[0]), Y(fr[k])); }); ctx.stroke(); };
        plot(1, P.amber, 2); plot(3, P.accent, 2.5);
        ctx.strokeStyle = P.text; ctx.lineWidth = 1; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.moveTo(X(this.t), top - 4); ctx.lineTo(X(this.t), H - 20); ctx.stroke(); ctx.setLineDash([]);
        tag(ctx, P, 'runner x', X(1.3), Y(15.5), P.amber, 'left', 11);
        tag(ctx, P, 'view centre x', X(1.3), Y(11.5), P.accent, 'left', 11);
      }
    },
    template: `
    <div class="card demo-card">
      <div class="small muted">{{ t.toFixed(2) }} s · runner x <b>{{ f2(now[1]) }}</b> m · view centre x <b>{{ f2(now[3]) }}</b> m · largest gap over the run <b>{{ f2(maxGap) }}</b> m · camera travel up and down <b>{{ f2(vTravel) }}</b> m</div>
      <canvas ref="cv" class="demo-canvas" role="img" :aria-label="label"></canvas>
      <div class="demo-controls">
        <label>Dead zone half width <b>{{ halfW }} m</b><input type="range" min="0" max="4" step="0.25" v-model.number="halfW"></label>
        <label>Dead zone half height <b>{{ halfH }} m</b><input type="range" min="0" max="2" step="0.1" v-model.number="halfH"></label>
        <label>Smoothing <b>{{ sharpText }}</b><input type="range" min="1" max="30" step="1" v-model.number="sharp"></label>
        <label>Time <b>{{ t.toFixed(2) }} s</b><input type="range" min="0" max="8" step="0.05" v-model.number="t" @input="stop"></label>
      </div>
      <div class="btn-row"><button class="btn sm primary" @click="play">Play the run</button></div>
      <p class="small muted mt">The top strip is what the camera shows: the green dashed box is the dead zone around the camera's focus, and the cross is the point the camera aims at. Below, the runner's x and the view's x over the eight seconds. A wider dead zone keeps the view still for longer and lets the runner get further from the centre. The first hop rises 1.6 m: a dead zone shorter than that lifts the view, and it stays up after the landing, because the feet are back inside the box; a dead zone taller than the hops never moves up and down at all. Lower smoothing values make the view lag further behind while the runner moves; at the top of the slider the view follows instantly.</p>
    </div>`
  };

  // 14 ---------- A difficulty curve: enemy health against player damage over 30 levels ----------
  const TTK_RATE = 2;                                   // hits per second
  function ttkCurve(hpGrowth, dmgGrowth) {              // time to kill at levels 1 to 30: 100 HP and 20 damage at level 1
    const out = [];
    for (let level = 1; level <= 30; level++) {
      const hp = 100 * Math.pow(1 + hpGrowth / 100, level - 1), dmg = 20 * Math.pow(1 + dmgGrowth / 100, level - 1);
      out.push((Math.ceil(hp / dmg - 1e-9) - 1) / TTK_RATE);
    }
    return out;
  }
  C['demo-difficulty'] = {
    mixins: [redrawOnChange],
    data() { return { hpGrowth: 10, dmgGrowth: 8 }; },
    computed: {
      ttk() { return ttkCurve(this.hpGrowth, this.dmgGrowth); },
      label() {
        const t = this.ttk;
        return 'Time to kill over 30 levels, with enemy health growing ' + this.hpGrowth + '% and player damage ' + this.dmgGrowth + '% per level, from 100 health and 20 damage at two hits a second: ' +
          f2(t[0]) + ' s at level 1, ' + f2(t[9]) + ' s at level 10, ' + f2(t[19]) + ' s at level 20 and ' + f2(t[29]) + ' s at level 30.';
      }
    },
    methods: {
      f2,
      draw() {
        const cv = this.$refs.cv; if (!cv) return;
        const W = 560, H = 260, ctx = setup(cv, W, H), P = palette(), T = frame(ctx, W, H, [1, 30], [0, 10], P, { xt: 6, yt: 5 });
        ctx.fillStyle = P.green; ctx.globalAlpha = 0.12; ctx.fillRect(T.X(1), T.Y(3), T.X(30) - T.X(1), T.Y(1) - T.Y(3)); ctx.globalAlpha = 1;
        tag(ctx, P, 'comfortable: 1 to 3 s', T.X(1.4), T.Y(1.3), P.green, 'left', 11);
        ctx.strokeStyle = P.accent; ctx.lineWidth = 2.5; ctx.beginPath();
        this.ttk.forEach((t, i) => { const x = T.X(i + 1), y = T.Y(Math.min(10.4, t)); if (i) { ctx.lineTo(x, T.Y(Math.min(10.4, this.ttk[i - 1]))); ctx.lineTo(x, y); } else ctx.moveTo(x, y); });
        ctx.stroke();
        if (this.ttk[29] > 10) tag(ctx, P, 'off the chart: ' + f2(this.ttk[29]) + ' s at level 30', T.X(29.6), T.Y(9.4), P.red, 'right', 12);
        tag(ctx, P, 'time to kill (s) against level', T.X(29.6), T.Y(0.6), P.muted, 'right', 12);
      }
    },
    template: `
    <div class="card demo-card">
      <div class="small muted">time to kill at level 1 <b>{{ f2(ttk[0]) }} s</b> · level 10 <b>{{ f2(ttk[9]) }} s</b> · level 20 <b>{{ f2(ttk[19]) }} s</b> · level 30 <b>{{ f2(ttk[29]) }} s</b></div>
      <canvas ref="cv" class="demo-canvas" role="img" :aria-label="label"></canvas>
      <div class="demo-controls">
        <label>Enemy health growth <b>{{ hpGrowth }}% per level</b><input type="range" min="0" max="20" step="1" v-model.number="hpGrowth"></label>
        <label>Player damage growth <b>{{ dmgGrowth }}% per level</b><input type="range" min="0" max="20" step="1" v-model.number="dmgGrowth"></label>
      </div>
      <p class="small muted mt">At level 1 an enemy has 100 health and a hit does 20 damage, twice a second, so a fight takes 2 seconds. Both grow by a percentage every level. When they grow at the same rate, every fight lasts the same 2 seconds. A small gap between the two compounds: 10% against 8% doubles the fight by level 30, and 15% against 5% makes the late game a slog. The steps in the line are the whole hits of the time-to-kill formula.</p>
    </div>`
  };

  // 15 ---------- Steering: seek and arrive towards a target ----------
  const STEER = { start: [2, 3], vel: [0, 3], target: [16, 6], dt: 0.02, steps: 300 };   // metres, m/s, metres, seconds
  function steerRun(maxSpeed, maxAccel, slowing) {
    let p = STEER.start.slice(), v = STEER.vel.slice();
    const T = STEER.target, out = [{ p: p.slice(), v: v.slice() }];
    for (let i = 1; i <= STEER.steps; i++) {
      const ox = T[0] - p[0], oy = T[1] - p[1], d = Math.hypot(ox, oy);
      const speed = slowing > 0 && d < slowing ? maxSpeed * d / slowing : maxSpeed;
      const dx = d > 1e-9 ? ox / d * speed : 0, dy = d > 1e-9 ? oy / d * speed : 0;
      let sx = dx - v[0], sy = dy - v[1];
      const len = Math.hypot(sx, sy), lim = maxAccel * STEER.dt;
      if (len > lim) { sx = sx / len * lim; sy = sy / len * lim; }
      v = [v[0] + sx, v[1] + sy];
      p = [p[0] + v[0] * STEER.dt, p[1] + v[1] * STEER.dt];
      out.push({ p: p.slice(), v: v.slice() });
    }
    return out;
  }
  C['demo-steering'] = {
    mixins: [redrawOnChange],
    data() { return { maxSpeed: 5, maxAccel: 10, slowing: 3 }; },
    computed: {
      path() { return steerRun(this.maxSpeed, this.maxAccel, this.slowing); },
      report() {
        const T = STEER.target;
        let reached = -1, away = -1, swing = 0, settled = -1;
        this.path.forEach((q, i) => {
          const ox = T[0] - q.p[0], oy = T[1] - q.p[1], d = Math.hypot(ox, oy), s = Math.hypot(q.v[0], q.v[1]);
          if (reached < 0 && d < 0.5) reached = i;
          if (away < 0 && reached >= 0 && s > 0.05 && ox * q.v[0] + oy * q.v[1] < -1e-3) away = i;   // moving away: it has passed the target
          if (away >= 0) swing = Math.max(swing, d);
          if (settled < 0 && d < 0.1 && s < 0.1) settled = i;
        });
        return { reached: reached >= 0 ? reached * STEER.dt : null, swing: away >= 0 ? swing : 0, settled: settled >= 0 ? settled * STEER.dt : null };
      },
      summary() {
        const r = this.report;
        if (r.reached == null) return 'has not reached the target after 6 s';
        return 'first within 0.5 m after ' + f2(r.reached) + ' s, ' + (r.swing > 0.05 ? 'overshoots and swings up to ' + f2(r.swing) + ' m away' : 'never overshoots') + ', and ' + (r.settled != null ? 'settles after ' + f2(r.settled) + ' s' : 'has not settled after 6 s');
      },
      label() {
        return 'An enemy starts at (2, 3) moving upwards at 3 m/s and steers towards a target at (16, 6), with a top speed of ' + this.maxSpeed + ' m/s, a top acceleration of ' + this.maxAccel + ' m/s squared and ' +
          (this.slowing > 0 ? 'a slowing radius of ' + this.slowing + ' m (arrive)' : 'no slowing radius (seek)') + '. Over 6 seconds it is ' + this.summary + '.';
      }
    },
    methods: {
      f2,
      draw() {
        const cv = this.$refs.cv; if (!cv) return;
        const W = 560, H = 300, ctx = setup(cv, W, H), P = palette(), T = frame(ctx, W, H, [0, 20], [0, 10.3], P, { xt: 10, yt: 5 });
        const tg = STEER.target;
        if (this.slowing > 0) {
          ctx.strokeStyle = P.green; ctx.lineWidth = 1.5; ctx.setLineDash([5, 4]);
          ctx.beginPath(); ctx.arc(T.X(tg[0]), T.Y(tg[1]), T.X(this.slowing) - T.X(0), 0, 2 * Math.PI); ctx.stroke(); ctx.setLineDash([]);
          tag(ctx, P, 'slowing radius', T.X(tg[0]), T.Y(tg[1] + this.slowing) - 8, P.green, 'center', 11);
        }
        ctx.strokeStyle = P.accent; ctx.lineWidth = 2.5; ctx.beginPath();
        this.path.forEach((q, i) => { const x = T.X(q.p[0]), y = T.Y(q.p[1]); if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); });
        ctx.stroke();
        this.path.forEach((q, i) => { if (i % 25 === 0) dot(ctx, T.X(q.p[0]), T.Y(q.p[1]), 3, P.accent); });
        dot(ctx, T.X(tg[0]), T.Y(tg[1]), 7, P.green, P.text);
        tag(ctx, P, 'target', T.X(tg[0]) + 11, T.Y(tg[1]) + 14, P.green, 'left', 12);
        const s0 = STEER.start;
        dot(ctx, T.X(s0[0]), T.Y(s0[1]), 6, P.amber, P.text);
        tag(ctx, P, 'start, moving up', T.X(s0[0]) + 10, T.Y(s0[1]) + 14, P.amber, 'left', 12);
        const end = this.path[this.path.length - 1];
        dot(ctx, T.X(end.p[0]), T.Y(end.p[1]), 5, P.pink, P.text);
      }
    },
    template: `
    <div class="card demo-card">
      <div class="small muted">{{ slowing > 0 ? 'arrive' : 'seek' }}: {{ summary }}</div>
      <canvas ref="cv" class="demo-canvas" role="img" :aria-label="label"></canvas>
      <div class="demo-controls">
        <label>Top speed <b>{{ maxSpeed }} m/s</b><input type="range" min="1" max="8" step="0.5" v-model.number="maxSpeed"></label>
        <label>Top acceleration <b>{{ maxAccel }} m/s²</b><input type="range" min="2" max="30" step="1" v-model.number="maxAccel"></label>
        <label>Slowing radius <b>{{ slowing > 0 ? slowing + ' m' : 'none (seek)' }}</b><input type="range" min="0" max="6" step="0.5" v-model.number="slowing"></label>
      </div>
      <p class="small muted mt">The dots mark every half second of the path. Starting with a velocity upwards, the enemy cannot turn at once, so it curves towards the target. With no slowing radius it seeks: it arrives at full speed, overshoots and swings around the target. Inside a slowing radius it arrives: the wanted speed shrinks with the distance and it stops on the target. A low top acceleration makes wide, heavy curves; a high one turns sharply.</p>
    </div>`
  };

  // 16 ---------- A* on a grid the learner can edit ----------
  const AG = { rows: 10, cols: 20, start: [5, 2], goal: [5, 17], cell: 26, x0: 20, y0: 20 };
  function agWalls() {                                  // a wall in the way, with a pocket that opens towards the start
    const w = [];
    for (let r = 2; r <= 8; r++) w.push(r + ',' + 10);
    for (let c = 6; c <= 10; c++) w.push('2,' + c, '8,' + c);
    return w;
  }
  function agSearch(walls, mode) {                      // mode: 'dijkstra', 'astar' or 'greedy' (5 times the estimate)
    const k = (r, c) => r + ',' + c, G = AG.goal, weight = mode === 'dijkstra' ? 0 : mode === 'greedy' ? 5 : 1;
    const h = (r, c) => weight * (Math.abs(r - G[0]) + Math.abs(c - G[1]));
    const start = k(AG.start[0], AG.start[1]), g = {}, parent = {}, closed = new Set(), open = [AG.start.slice()];
    g[start] = 0;
    while (open.length) {
      let bi = 0;
      for (let i = 1; i < open.length; i++) {
        const a = open[i], b = open[bi], fa = g[k(a[0], a[1])] + h(a[0], a[1]), fb = g[k(b[0], b[1])] + h(b[0], b[1]);
        if (fa < fb || (fa === fb && h(a[0], a[1]) < h(b[0], b[1]))) bi = i;
      }
      const [r, c] = open.splice(bi, 1)[0], kc = k(r, c);
      if (closed.has(kc)) continue;                       // an older copy of a cell already expanded
      closed.add(kc);
      if (r === G[0] && c === G[1]) {
        const path = [];
        for (let q = kc; q; q = parent[q]) path.push(q);
        return { closed, open: open.map(o => k(o[0], o[1])), path: path.reverse() };
      }
      for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nr = r + dr, nc = c + dc, kn = k(nr, nc);
        if (nr < 0 || nc < 0 || nr >= AG.rows || nc >= AG.cols || walls.has(kn) || closed.has(kn)) continue;
        if (!(kn in g) || g[kc] + 1 < g[kn]) { g[kn] = g[kc] + 1; parent[kn] = kc; open.push([nr, nc]); }
      }
    }
    return { closed, open: [], path: null };
  }
  C['demo-astar-grid'] = {
    mixins: [redrawOnChange, kbCursor],
    data() { return { walls: agWalls(), mode: 'astar' }; },
    computed: {
      result() { return agSearch(new Set(this.walls), this.mode); },
      summary() {
        const r = this.result;
        return (r.path ? 'a path of ' + (r.path.length - 1) + ' steps' : 'no path') + ', after expanding ' + r.closed.size + ' cells';
      },
      label() {
        return 'A 20 by 10 grid with ' + this.walls.length + ' wall cells, a start on the left and a goal on the right. ' +
          { dijkstra: 'Dijkstra', astar: 'A* with the Manhattan distance', greedy: 'A greedy search with five times the Manhattan distance' }[this.mode] + ' finds ' + this.summary + '. Arrow keys move a cross-hair over the grid; Enter adds or removes a wall there.';
      }
    },
    mounted() { this._T = { inv: (px, py) => [px, py] }; },
    methods: {
      cellAt(px, py) {
        const c = Math.floor((px - AG.x0) / AG.cell), r = Math.floor((py - AG.y0) / AG.cell);
        return r >= 0 && r < AG.rows && c >= 0 && c < AG.cols ? [r, c] : null;
      },
      kbDescribe(px, py) {
        const cell = this.cellAt(px, py);
        if (!cell) return 'Cross-hair outside the grid.';
        const kc = cell.join(',');
        return 'Row ' + cell[0] + ', column ' + cell[1] + ': ' + (kc === AG.start.join(',') ? 'the start' : kc === AG.goal.join(',') ? 'the goal' : this.walls.includes(kc) ? 'a wall' : this.result.path && this.result.path.includes(kc) ? 'on the path' : this.result.closed.has(kc) ? 'expanded' : 'not expanded') + '.';
      },
      toggleAt(px, py) {
        const cell = this.cellAt(px, py);
        if (!cell) return '';
        const kc = cell.join(',');
        if (kc === AG.start.join(',') || kc === AG.goal.join(',')) return 'The start and the goal cannot be walls.';
        const i = this.walls.indexOf(kc);
        if (i >= 0) this.walls.splice(i, 1); else this.walls.push(kc);
        return (i >= 0 ? 'Removed' : 'Added') + ' a wall at row ' + cell[0] + ', column ' + cell[1] + ': ' + this.summary + '.';
      },
      click(e) { const [px, py] = canvasPoint(this.$refs.cv, e, 560, 300); this.said = this.toggleAt(px, py); },
      reset() { this.walls = agWalls(); },
      clear() { this.walls = []; },
      draw() {
        const cv = this.$refs.cv; if (!cv) return;
        const W = 560, H = 300, ctx = setup(cv, W, H), P = palette(), s = AG.cell, r0 = this.result;
        const walls = new Set(this.walls), path = new Set(r0.path || []), open = new Set(r0.open);
        for (let r = 0; r < AG.rows; r++) for (let c = 0; c < AG.cols; c++) {
          const kc = r + ',' + c, x = AG.x0 + c * s, y = AG.y0 + r * s;
          ctx.fillStyle = walls.has(kc) ? P.text : r0.closed.has(kc) ? P.accent : open.has(kc) ? P.amber : P.panel;
          ctx.globalAlpha = walls.has(kc) ? 0.75 : r0.closed.has(kc) ? 0.25 : open.has(kc) ? 0.35 : 1;
          ctx.fillRect(x, y, s - 1, s - 1);
          ctx.globalAlpha = 1;
        }
        ctx.strokeStyle = P.border; ctx.lineWidth = 1; ctx.strokeRect(AG.x0 - 0.5, AG.y0 - 0.5, AG.cols * s, AG.rows * s);
        if (r0.path) {
          ctx.strokeStyle = P.accent; ctx.lineWidth = 3; ctx.beginPath();
          r0.path.forEach((kc, i) => { const [r, c] = kc.split(',').map(Number), x = AG.x0 + c * s + s / 2, y = AG.y0 + r * s + s / 2; if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); });
          ctx.stroke();
        }
        const mark = (cell, color, text) => { dot(ctx, AG.x0 + cell[1] * s + s / 2, AG.y0 + cell[0] * s + s / 2, 8, color, P.text); tag(ctx, P, text, AG.x0 + cell[1] * s + s / 2, AG.y0 + cell[0] * s - 8, color, 'center', 12); };
        mark(AG.start, P.green, 'start');
        mark(AG.goal, P.red, 'goal');
        this.kbDraw(ctx, P);
      }
    },
    template: `
    <div class="card demo-card">
      <div class="small muted">{{ summary }} · blue cells were expanded, amber cells were still open</div>
      <canvas ref="cv" class="demo-canvas clickable" tabindex="0" role="application" :aria-label="label" @click="click" @keydown="kbKey($event, 560, 300, toggleAt)" @blur="kbBlur"></canvas>
      <p class="sr-only" aria-live="polite">{{ said }}</p>
      <div class="demo-controls">
        <label>Search <select v-model="mode"><option value="dijkstra">Dijkstra: no estimate</option><option value="astar">A*: Manhattan distance</option><option value="greedy">Greedy: 5 × Manhattan</option></select></label>
      </div>
      <div class="btn-row"><button class="btn sm ghost" @click="reset">Back to the first wall</button><button class="btn sm ghost" @click="clear">Remove every wall</button></div>
      <p class="small muted mt">Dijkstra spreads evenly in every direction until it reaches the goal. A* leans towards the goal and expands far fewer cells, yet its path is just as short. The greedy search trusts its estimate five times over: it expands fewer cells still, but it can walk into a dead end and come back with a longer path. Draw a pocket that opens towards the start and compare the three.</p>
    </div>`
  };

  // 17 ---------- Diffuse and specular light on a sphere ----------
  function cssRgb(css) {                                // any CSS colour as [r, g, b], read back from a one-pixel canvas
    const c = document.createElement('canvas'); c.width = c.height = 1;
    const x = c.getContext('2d'); x.fillStyle = css; x.fillRect(0, 0, 1, 1);
    const d = x.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2]];
  }
  C['demo-shading'] = {
    mixins: [redrawOnChange],
    data() { return { azimuth: 40, elevation: 30, power: 5, strength: 0.6, ambient: 0.08 }; },
    computed: {
      shininess() { return Math.pow(2, this.power); },
      light() { const a = this.azimuth * Math.PI / 180, e = this.elevation * Math.PI / 180; return [Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)]; },
      half() { const L = this.light, h = [L[0], L[1], L[2] + 1], n = Math.hypot(h[0], h[1], h[2]) || 1; return [h[0] / n, h[1] / n, h[2] / n]; },
      label() {
        return 'A sphere seen from the front, lit by one light ' + this.azimuth + ' degrees to the side and ' + this.elevation + ' degrees up, with shininess ' + this.shininess + ', specular strength ' + this.strength + ' and ambient light ' + this.ambient +
          '. Beside it, the diffuse and specular light along the sphere\'s middle, from its left edge to its right.';
      }
    },
    methods: {
      f2,
      shade(n) {                                        // [ambient + diffuse, specular] for a unit normal n
        const L = this.light, H = this.half, diff = Math.max(0, n[0] * L[0] + n[1] * L[1] + n[2] * L[2]);
        const spec = diff > 0 ? this.strength * Math.pow(Math.max(0, n[0] * H[0] + n[1] * H[1] + n[2] * H[2]), this.shininess) : 0;
        return [this.ambient + diff, spec];
      },
      draw() {
        const cv = this.$refs.cv; if (!cv) return;
        const W = 560, H = 280, ctx = setup(cv, W, H), P = palette(), R = 115, size = 2 * R;
        const img = document.createElement('canvas'); img.width = img.height = size;
        const ix = img.getContext('2d'), data = ix.createImageData(size, size), base = cssRgb(P.accent);
        for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
          const nx = (x + 0.5 - R) / R, ny = (R - y - 0.5) / R, d2 = nx * nx + ny * ny, i = (y * size + x) * 4;
          if (d2 > 1) continue;
          const [k, spec] = this.shade([nx, ny, Math.sqrt(1 - d2)]);
          for (let ch = 0; ch < 3; ch++) data.data[i + ch] = Math.min(255, base[ch] * k + 255 * spec);
          data.data[i + 3] = 255;
        }
        ix.putImageData(data, 0, 0);
        ctx.drawImage(img, 30, (H - size) / 2);
        // the light along the sphere's middle row, from its left edge to its right
        const gx0 = 315, gx1 = 545, gy0 = 30, gy1 = 230, X = t => gx0 + (t + 1) / 2 * (gx1 - gx0), Y = v => gy1 - Math.min(1.6, v) / 1.6 * (gy1 - gy0);
        ctx.strokeStyle = P.border; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(gx0, gy0); ctx.lineTo(gx0, gy1); ctx.lineTo(gx1, gy1); ctx.stroke();
        const line = (pick, color) => {
          ctx.strokeStyle = color; ctx.lineWidth = 2.2; ctx.beginPath();
          for (let i = 0; i <= 100; i++) { const t = -1 + i / 50, v = pick(this.shade([t, 0, Math.sqrt(Math.max(0, 1 - t * t))])); if (i) ctx.lineTo(X(t), Y(v)); else ctx.moveTo(X(t), Y(v)); }
          ctx.stroke();
        };
        line(s => s[0], P.accent);
        line(s => s[1], P.amber);
        tag(ctx, P, 'ambient + diffuse', gx0 + 8, gy0 + 6, P.accent, 'left', 12);
        tag(ctx, P, 'specular', gx0 + 8, gy0 + 24, P.amber, 'left', 12);
        tag(ctx, P, 'left edge', gx0, gy1 + 14, P.muted, 'left', 11);
        tag(ctx, P, 'right edge', gx1, gy1 + 14, P.muted, 'right', 11);
      }
    },
    template: `
    <div class="card demo-card">
      <div class="small muted">light {{ azimuth }}° to the side, {{ elevation }}° up · shininess <b>{{ shininess }}</b> · specular strength <b>{{ strength }}</b> · ambient <b>{{ ambient }}</b></div>
      <canvas ref="cv" class="demo-canvas" role="img" :aria-label="label"></canvas>
      <div class="demo-controls">
        <label>Light to the side <b>{{ azimuth }}°</b><input type="range" min="-80" max="80" step="5" v-model.number="azimuth"></label>
        <label>Light height <b>{{ elevation }}°</b><input type="range" min="-30" max="80" step="5" v-model.number="elevation"></label>
        <label>Shininess <b>{{ shininess }}</b><input type="range" min="1" max="8" step="1" v-model.number="power"></label>
        <label>Specular strength <b>{{ strength }}</b><input type="range" min="0" max="1" step="0.05" v-model.number="strength"></label>
        <label>Ambient <b>{{ ambient }}</b><input type="range" min="0" max="0.4" step="0.02" v-model.number="ambient"></label>
      </div>
      <p class="small muted mt">The diffuse light follows the angle between each point's normal and the light: brightest where the surface faces the light, fading to the ambient level at the edge where it turns away. The highlight sits where the normal points halfway between the light and the viewer, and the shininess sets its size: 2 spreads it over half the sphere, 256 shrinks it to a pinpoint. Smoothness in URP's Lit shader plays the same part.</p>
    </div>`
  };

  // 18 ---------- A particle emitter: rate, lifetime, speed, gravity and a burst ----------
  const PT = { T: 6, dt: 0.05, ox: 280, oy: 180, scale: 34, g: 9.81 };
  function particleRun(rate, burst, speed) {             // every particle born in the first six seconds, seeded
    const rnd = MLA.util.seededRng(4242), out = [];
    const add = born => {
      const ang = (rnd() * 2 - 1) * 30 * Math.PI / 180, v = speed * (0.8 + 0.4 * rnd());
      out.push({ born, vx: v * Math.sin(ang), vy: v * Math.cos(ang) });
    };
    for (let i = 0; i < burst; i++) add(0);
    if (rate > 0) for (let k = 0; k / rate < PT.T - 1e-9; k++) add(k / rate);
    return out;
  }
  C['demo-particles'] = {
    mixins: [redrawOnChange],
    data() { return { rate: 20, life: 1.5, speed: 5, gravity: 0.5, burst: 0, t: 3, raf: 0 }; },
    computed: {
      parts() { return particleRun(this.rate, this.burst, this.speed); },
      counts() {
        const out = [];
        for (let i = 0; i <= Math.round(PT.T / PT.dt); i++) {
          const t = i * PT.dt;
          out.push(this.parts.reduce((n, p) => n + (p.born <= t + 1e-9 && t < p.born + this.life - 1e-9 ? 1 : 0), 0));
        }
        return out;
      },
      aliveNow() { return this.parts.reduce((n, p) => n + (p.born <= this.t + 1e-9 && this.t < p.born + this.life - 1e-9 ? 1 : 0), 0); },
      steady() { return Math.round(this.rate * this.life * 100) / 100; },
      peak() { return Math.max(...this.counts); },
      label() {
        return 'A particle emitter seen from the side, born at ' + this.rate + ' particles per second with a burst of ' + this.burst + ' at the start, each living ' + this.life + ' s, launched upwards at about ' + this.speed +
          ' m/s in a 30 degree cone, with a gravity modifier of ' + this.gravity + '. At ' + this.t.toFixed(2) + ' s, ' + this.aliveNow + ' particles are alive; the rate times the lifetime is ' + this.steady +
          ', and the most alive at once over six seconds is ' + this.peak + '. Below, a graph of the number alive over the six seconds.';
      }
    },
    beforeUnmount() { this.stop(); },
    methods: {
      play() {
        this.stop();
        if (reduceMotion() || typeof global.requestAnimationFrame !== 'function') { this.t = PT.T; return; }
        const start = this.t >= PT.T - 0.01 ? 0 : this.t, t0 = global.performance.now();
        const tick = now => { this.t = Math.min(PT.T, start + (now - t0) / 1000); this.raf = this.t < PT.T ? global.requestAnimationFrame(tick) : 0; };
        this.raf = global.requestAnimationFrame(tick);
      },
      stop() { if (this.raf) global.cancelAnimationFrame(this.raf); this.raf = 0; },
      draw() {
        const cv = this.$refs.cv; if (!cv) return;
        const W = 560, H = 300, ctx = setup(cv, W, H), P = palette(), top = 196;
        // the particles, from the side; the emitter sits on the ground line
        ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, top); ctx.clip();
        ctx.strokeStyle = P.border; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(10, PT.oy + 8); ctx.lineTo(W - 10, PT.oy + 8); ctx.stroke();
        for (const p of this.parts) {
          const age = this.t - p.born;
          if (age < -1e-9 || age >= this.life - 1e-9) continue;
          const x = PT.ox + p.vx * age * PT.scale, y = PT.oy - (p.vy * age - 0.5 * PT.g * this.gravity * age * age) * PT.scale;
          ctx.globalAlpha = Math.max(0.15, 1 - age / this.life);
          ctx.fillStyle = P.amber; ctx.beginPath(); ctx.arc(x, y, 3, 0, 2 * Math.PI); ctx.fill();
        }
        ctx.globalAlpha = 1;
        ctx.fillStyle = P.accent; ctx.beginPath(); ctx.moveTo(PT.ox - 9, PT.oy + 8); ctx.lineTo(PT.ox + 9, PT.oy + 8); ctx.lineTo(PT.ox, PT.oy - 6); ctx.closePath(); ctx.fill();
        ctx.restore();
        tag(ctx, P, 'emitter', PT.ox + 14, PT.oy + 2, P.accent, 'left', 11);
        // the number alive over the six seconds
        const X = t => 44 + t / PT.T * (W - 64), nMax = Math.max(10, this.peak, this.steady) * 1.15, Y = n => H - 22 - n / nMax * (H - top - 34);
        ctx.strokeStyle = P.border; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(44, top + 8); ctx.lineTo(44, H - 22); ctx.lineTo(W - 20, H - 22); ctx.stroke();
        ctx.fillStyle = P.muted; ctx.font = '11px system-ui, sans-serif'; ctx.textAlign = 'center';
        for (let s = 0; s <= PT.T; s++) ctx.fillText(s + ' s', X(s), H - 7);
        ctx.textAlign = 'right'; ctx.fillText(String(Math.round(nMax / 1.15)), 40, Y(Math.round(nMax / 1.15)) + 4); ctx.fillText('0', 40, Y(0) + 4);
        if (this.rate > 0) {
          ctx.strokeStyle = P.green; ctx.lineWidth = 1.5; ctx.setLineDash([5, 4]); ctx.beginPath(); ctx.moveTo(44, Y(this.steady)); ctx.lineTo(W - 20, Y(this.steady)); ctx.stroke(); ctx.setLineDash([]);
          tag(ctx, P, 'rate × lifetime = ' + this.steady, W - 24, Y(this.steady) - 9, P.green, 'right', 11);
        }
        ctx.strokeStyle = P.amber; ctx.lineWidth = 2.2; ctx.beginPath();
        this.counts.forEach((n, i) => { const x = X(i * PT.dt), y = Y(n); if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); });
        ctx.stroke();
        ctx.strokeStyle = P.text; ctx.lineWidth = 1; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.moveTo(X(this.t), top + 8); ctx.lineTo(X(this.t), H - 22); ctx.stroke(); ctx.setLineDash([]);
        tag(ctx, P, 'alive', 50, top + 14, P.amber, 'left', 11);
      }
    },
    template: `
    <div class="card demo-card">
      <div class="small muted">{{ t.toFixed(2) }} s · alive <b>{{ aliveNow }}</b> · rate × lifetime <b>{{ steady }}</b> · most alive at once <b>{{ peak }}</b></div>
      <canvas ref="cv" class="demo-canvas" role="img" :aria-label="label"></canvas>
      <div class="demo-controls">
        <label>Rate over Time <b>{{ rate }} per s</b><input type="range" min="0" max="60" step="5" v-model.number="rate"></label>
        <label>Start Lifetime <b>{{ life }} s</b><input type="range" min="0.5" max="3" step="0.25" v-model.number="life"></label>
        <label>Start Speed <b>{{ speed }} m/s</b><input type="range" min="1" max="8" step="0.5" v-model.number="speed"></label>
        <label>Gravity Modifier <b>{{ gravity }}</b><input type="range" min="0" max="1" step="0.1" v-model.number="gravity"></label>
        <label>Burst at 0 s <b>{{ burst }}</b><input type="range" min="0" max="60" step="10" v-model.number="burst"></label>
        <label>Time <b>{{ t.toFixed(2) }} s</b><input type="range" min="0" max="6" step="0.05" v-model.number="t" @input="stop"></label>
      </div>
      <div class="btn-row"><button class="btn sm primary" @click="play">Play six seconds</button></div>
      <p class="small muted mt">Each particle starts at the emitter with a slightly random speed and direction, falls under gravity, fades as it ages and disappears at the end of its lifetime. The graph counts the particles alive: it climbs for one lifetime, then levels off at the rate times the lifetime, the dashed line. A burst adds a block of particles that all die together, one lifetime later. Doubling the lifetime doubles the count, just as doubling the rate does, and higher gravity pulls the sparks down into arcs.</p>
    </div>`
  };

  // 19 ---------- Exposure and tonemapping: seven lamps through a tone curve ----------
  const TM_LAMPS = [0.25, 0.5, 1, 2, 4, 8, 16];
  const tmCurve = x => { const a = 0.2, b = 0.29, c = 0.24, d = 0.272, e = 0.02, f = 0.3; return (x * (a * x + c * b) + d * e) / (x * (a * x + b) + d * f) - e / f; };
  const TM_WHITE = 1 / tmCurve(5.3);
  const TM = {
    none: { name: 'None', f: x => Math.min(1, Math.max(0, x)) },
    neutral: { name: 'Neutral, URP\'s curve', f: x => Math.min(1, tmCurve(Math.max(0, x) * TM_WHITE) * TM_WHITE) },
    reinhard: { name: 'Reinhard', f: x => Math.max(0, x) / (1 + Math.max(0, x)) }
  };
  const toSrgb = c => (c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055);
  const TM_TINT = [1, 0.78, 0.5];                        // a warm lamp colour, in linear RGB
  C['demo-tonemap'] = {
    mixins: [redrawOnChange],
    data() { return { mode: 'neutral', ev: 0 }; },
    computed: {
      TMname() { return TM[this.mode].name; },
      gain() { return Math.pow(2, this.ev); },
      outs() { const f = TM[this.mode].f; return TM_LAMPS.map(v => f(v * this.gain)); },
      whites() { return this.outs.filter(o => o >= 0.995).length; },
      label() {
        return 'Seven lamps with HDR brightness ' + TM_LAMPS.join(', ') + ', multiplied by ' + f2(this.gain) + ' by a Post Exposure of ' + this.ev + ', then tonemapped with ' + TM[this.mode].name + '. On screen they come out at ' +
          this.outs.map(o => o.toFixed(2)).join(', ') + '; ' + this.whites + ' of them are full white. Beside them, the three tone curves, with the selected one drawn thick.';
      }
    },
    methods: {
      draw() {
        const cv = this.$refs.cv; if (!cv) return;
        const W = 560, H = 280, ctx = setup(cv, W, H), P = palette();
        // left: the tone curves against the HDR input on a doubling scale, from 1/8 to 32
        const x0 = 54, x1 = 300, y0 = 24, y1 = 236, lo = -3, hi = 5;
        const X = v => x0 + (Math.log2(v) - lo) / (hi - lo) * (x1 - x0), Y = o => y1 - o * (y1 - y0);
        ctx.strokeStyle = P.border; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0, y1); ctx.lineTo(x1, y1); ctx.stroke();
        ctx.fillStyle = P.muted; ctx.font = '11px system-ui, sans-serif'; ctx.textAlign = 'center';
        for (const v of [0.125, 0.5, 2, 8, 32]) ctx.fillText(String(v), X(v), y1 + 15);
        ctx.fillText('HDR input, after exposure', (x0 + x1) / 2, y1 + 32);
        ctx.textAlign = 'right'; for (const o of [0, 0.5, 1]) ctx.fillText(String(o), x0 - 6, Y(o) + 4);
        ctx.globalAlpha = 0.5; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.moveTo(x0, Y(1)); ctx.lineTo(x1, Y(1)); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1;
        const colors = { none: P.red, neutral: P.accent, reinhard: P.green };
        for (const key of ['none', 'reinhard', 'neutral']) {
          const sel = key === this.mode;
          ctx.strokeStyle = colors[key]; ctx.lineWidth = sel ? 3 : 1.5; ctx.globalAlpha = sel ? 1 : 0.45; ctx.beginPath();
          for (let i = 0; i <= 160; i++) { const v = Math.pow(2, lo + (hi - lo) * i / 160), x = X(v), y = Y(TM[key].f(v)); if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); }
          ctx.stroke(); ctx.globalAlpha = 1;
        }
        tag(ctx, P, 'None', X(0.6), Y(0.78), P.red, 'right', 11);
        tag(ctx, P, 'Neutral', X(1.6), Y(0.6), P.accent, 'left', 11);
        tag(ctx, P, 'Reinhard', X(4.5), Y(0.66), P.green, 'left', 11);
        const f = TM[this.mode].f;
        TM_LAMPS.forEach(v => { const e = v * this.gain; if (e >= 0.125 && e <= 32) dot(ctx, X(e), Y(f(e)), 5, colors[this.mode], P.text); });
        // right: the lamps as they reach the screen
        const lx = 340, rowH = 33;
        TM_LAMPS.forEach((v, i) => {
          const y = 22 + i * rowH, rgb = TM_TINT.map(c => Math.round(255 * toSrgb(f(c * v * this.gain))));
          ctx.fillStyle = 'rgb(' + rgb.join(',') + ')'; ctx.fillRect(lx, y, 40, 24);
          ctx.strokeStyle = P.border; ctx.lineWidth = 1; ctx.strokeRect(lx + 0.5, y + 0.5, 40, 24);
          tag(ctx, P, 'HDR ' + v + '  →  ' + this.outs[i].toFixed(2), lx + 52, y + 12, P.text, 'left', 12);
        });
      }
    },
    template: `
    <div class="card demo-card">
      <div class="small muted">{{ TMname }} · Post Exposure <b>{{ ev }}</b>, × {{ gain < 1 ? gain.toFixed(3) : gain.toFixed(1) }} · lamps at full white <b>{{ whites }}</b> of 7</div>
      <canvas ref="cv" class="demo-canvas" role="img" :aria-label="label"></canvas>
      <div class="demo-controls">
        <label>Tonemapping <select v-model="mode"><option value="none">None</option><option value="neutral">Neutral</option><option value="reinhard">Reinhard</option></select></label>
        <label>Post Exposure <b>{{ ev }}</b><input type="range" min="-3" max="3" step="0.5" v-model.number="ev"></label>
      </div>
      <p class="small muted mt">The lamps double in brightness from one row to the next. With None, every lamp from 1 up is the same flat white, and raising the exposure whitens more of them. Neutral keeps the brighter lamps apart until about 5.3 and fades their warm colour towards white as they brighten, as an overexposed photograph does. Reinhard never reaches white, so nothing clips, but the whole range looks dimmer. Lower the exposure and watch the bright lamps come back from white.</p>
    </div>`
  };

  // 20 ---------- A cave from a cellular automaton: seed, random fill, smoothing steps and the regions left ----------
  const CAVE = { cols: 56, rows: 30, cell: 10 };
  function caveGrid(seed, fill, steps) {                // 1 is wall, 0 is floor; the border is always wall
    const rnd = MLA.util.seededRng(seed), W = CAVE.cols, H = CAVE.rows;
    let g = [];
    for (let y = 0; y < H; y++) {
      const row = [];
      for (let x = 0; x < W; x++) row.push(x === 0 || y === 0 || x === W - 1 || y === H - 1 || rnd() < fill ? 1 : 0);
      g.push(row);
    }
    for (let s = 0; s < steps; s++) {                   // every count reads the old grid, never the one being written
      const next = [];
      for (let y = 0; y < H; y++) {
        const row = [];
        for (let x = 0; x < W; x++) {
          let walls = 0;
          for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
            if (!dx && !dy) continue;
            const nx = x + dx, ny = y + dy;
            if (nx < 0 || ny < 0 || nx >= W || ny >= H || g[ny][nx]) walls++;
          }
          row.push(walls > 4 ? 1 : walls < 4 ? 0 : g[y][x]);
        }
        next.push(row);
      }
      g = next;
    }
    return g;
  }
  function caveRegions(g) {                             // a flood fill: the region of every floor cell, and each region's size
    const H = g.length, W = g[0].length, id = g.map(r => r.map(() => -1)), sizes = [];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      if (g[y][x] || id[y][x] >= 0) continue;
      const k = sizes.length, stack = [[x, y]];
      let n = 0;
      id[y][x] = k;
      while (stack.length) {
        const [cx, cy] = stack.pop();
        n++;
        for (const [nx, ny] of [[cx + 1, cy], [cx - 1, cy], [cx, cy + 1], [cx, cy - 1]]) {
          if (nx >= 0 && ny >= 0 && nx < W && ny < H && !g[ny][nx] && id[ny][nx] < 0) { id[ny][nx] = k; stack.push([nx, ny]); }
        }
      }
      sizes.push(n);
    }
    let main = -1;
    sizes.forEach((n, k) => { if (main < 0 || n > sizes[main]) main = k; });
    return { id, sizes, main };
  }
  C['demo-cave-gen'] = {
    mixins: [redrawOnChange],
    data() { return { seed: 10, fill: 0.45, steps: 4, pockets: true }; },
    computed: {
      grid() { return caveGrid(this.seed, this.fill, this.steps); },
      info() { return caveRegions(this.grid); },
      floor() { let n = 0; this.grid.forEach(r => r.forEach(c => { if (!c) n++; })); return n; },
      summary() {
        const s = this.info.sizes, share = Math.round(100 * this.floor / (CAVE.cols * CAVE.rows));
        if (!s.length) return 'no floor at all';
        return share + '% floor in ' + s.length + (s.length === 1 ? ' region, all of it reachable' : ' regions; the largest holds ' + s[this.info.main] + ' of the ' + this.floor + ' floor cells');
      },
      label() {
        return 'A ' + CAVE.cols + ' by ' + CAVE.rows + ' cave map from seed ' + this.seed + ', a random fill of ' + Math.round(this.fill * 100) + '% wall and ' + this.steps +
          (this.steps === 1 ? ' smoothing step' : ' smoothing steps') + ': ' + this.summary + '.' + (this.pockets && this.info.sizes.length > 1 ? ' The smaller regions are marked as pockets the player cannot reach.' : '');
      }
    },
    methods: {
      draw() {
        const cv = this.$refs.cv; if (!cv) return;
        const W = 560, H = 300, ctx = setup(cv, W, H), P = palette(), s = CAVE.cell, info = this.info;
        for (let y = 0; y < CAVE.rows; y++) for (let x = 0; x < CAVE.cols; x++) {
          const wall = this.grid[y][x], pocket = !wall && this.pockets && info.id[y][x] !== info.main;
          ctx.fillStyle = wall ? P.text : pocket ? P.amber : P.accent;
          ctx.globalAlpha = wall ? 0.78 : pocket ? 0.7 : 0.25;
          ctx.fillRect(x * s, y * s, s - 1, s - 1);
        }
        ctx.globalAlpha = 1;
      },
      nextSeed() { this.seed = this.seed % 999 + 1; }
    },
    template: `
    <div class="card demo-card">
      <div class="small muted">{{ summary }}</div>
      <canvas ref="cv" class="demo-canvas" role="img" :aria-label="label"></canvas>
      <div class="demo-controls">
        <label>Seed <b>{{ seed }}</b><input type="range" min="1" max="999" step="1" v-model.number="seed"></label>
        <label>Random fill <b>{{ Math.round(fill * 100) }}% wall</b><input type="range" min="0.3" max="0.6" step="0.01" v-model.number="fill"></label>
        <label>Smoothing steps <b>{{ steps }}</b><input type="range" min="0" max="8" step="1" v-model.number="steps"></label>
      </div>
      <label class="checkbox"><input type="checkbox" v-model="pockets"> mark the pockets that the largest region cannot reach</label>
      <div class="btn-row"><button class="btn sm ghost" @click="nextSeed">Next seed</button></div>
      <p class="small muted mt">With 0 smoothing steps the map is noise. Each step turns a cell into wall when more than 4 of its 8 neighbours are walls and into floor when fewer than 4 are, so noise settles into caves within three or four steps. Raise the fill and the caves break into pockets; lower it and they open into one hall. The same seed always gives the same cave.</p>
    </div>`
  };

  // 21 ---------- A shared camera for two players, and the split screen when they part ----------
  const SC = { aspect: 16 / 9, minSize: 5, worldW: 72, splitSize: 6, halfAspect: 8 / 9 };
  function sharedFrame(apart, angleDeg, margin) {       // two players placed around the origin, and the size that frames both
    const a = angleDeg * Math.PI / 180, dx = apart * Math.cos(a), dy = apart * Math.sin(a);
    const size = Math.max(SC.minSize, Math.abs(dy) / 2 + margin, (Math.abs(dx) / 2 + margin) / SC.aspect);
    return { p1: [-dx / 2, -dy / 2], p2: [dx / 2, dy / 2], size };
  }
  C['demo-shared-camera'] = {
    mixins: [redrawOnChange],
    data() { return { apart: 12, angle: 0, margin: 2, maxSize: 9, allowSplit: true }; },
    computed: {
      fr() { return sharedFrame(this.apart, this.angle, this.margin); },
      tooBig() { return this.fr.size > this.maxSize; },
      split() { return this.allowSplit && this.tooBig; },
      px() { return Math.round(1080 / (2 * (this.split ? SC.splitSize : this.fr.size))); },
      status() {
        if (this.split) return 'Split screen: each player has a camera of their own, size ' + SC.splitSize + ', on half of the screen';
        return 'One shared camera, size ' + f2(this.fr.size) + (this.tooBig ? ', more than the largest size' : '');
      },
      label() {
        return 'Two players ' + this.apart + ' m apart, ' + this.angle + ' degrees from side by side, with ' + this.margin + ' m of margin. The shared camera needs an orthographic size of ' + f2(this.fr.size) + ' and the largest size is ' + this.maxSize + '. ' +
          (this.split ? 'So the screen is split, and each player has a camera of their own on half of the screen.' : this.tooBig ? 'The split is switched off, so the shared view keeps growing.' : 'One shared camera frames both players.') +
          ' A character 1 m tall is ' + this.px + ' pixels tall on a screen 1080 pixels high.';
      }
    },
    methods: {
      f2,
      draw() {
        const cv = this.$refs.cv; if (!cv) return;
        const W = 560, H = 315, ctx = setup(cv, W, H), P = palette(), fr = this.fr;
        const s = W / SC.worldW, SX = x => W / 2 + x * s, SY = y => H / 2 - y * s;
        ctx.strokeStyle = P.border; ctx.lineWidth = 1; ctx.globalAlpha = 0.45;    // a grid of 4 m squares
        for (let x = -36; x <= 36; x += 4) { ctx.beginPath(); ctx.moveTo(SX(x), 0); ctx.lineTo(SX(x), H); ctx.stroke(); }
        for (let y = -20; y <= 20; y += 4) { ctx.beginPath(); ctx.moveTo(0, SY(y)); ctx.lineTo(W, SY(y)); ctx.stroke(); }
        ctx.globalAlpha = 1;
        const view = (cx, cy, half, aspect, color, text) => {      // a camera's view: half is its orthographic size
          const hw = half * aspect, x = SX(cx - hw), y = SY(cy + half), w = 2 * hw * s, h = 2 * half * s;
          ctx.fillStyle = color; ctx.globalAlpha = 0.08; ctx.fillRect(x, y, w, h); ctx.globalAlpha = 1;
          ctx.strokeStyle = color; ctx.lineWidth = 2.5; ctx.setLineDash([]); ctx.strokeRect(x, y, w, h);
          tag(ctx, P, text, x + 6, y + 12, color, 'left', 11);
        };
        const [x1, y1] = fr.p1, [x2, y2] = fr.p2;
        if (this.split) {
          view(x1, y1, SC.splitSize, SC.halfAspect, P.accent, 'P1 camera');
          view(x2, y2, SC.splitSize, SC.halfAspect, P.amber, 'P2 camera');
        } else {
          const m = this.margin;                                    // the box that has to fit: both players plus the margin
          ctx.strokeStyle = P.muted; ctx.lineWidth = 1.5; ctx.setLineDash([5, 4]);
          ctx.strokeRect(SX(Math.min(x1, x2) - m), SY(Math.max(y1, y2) + m), (Math.abs(x2 - x1) + 2 * m) * s, (Math.abs(y2 - y1) + 2 * m) * s);
          ctx.setLineDash([]);
          view(0, 0, fr.size, SC.aspect, this.tooBig ? P.red : P.green, 'shared camera, size ' + f2(fr.size));
        }
        const r = Math.max(5, 0.6 * s);
        dot(ctx, SX(x1), SY(y1), r, P.accent, P.text); tag(ctx, P, 'P1', SX(x1) - r - 4, SY(y1), P.accent, 'right', 12);
        dot(ctx, SX(x2), SY(y2), r, P.amber, P.text); tag(ctx, P, 'P2', SX(x2) + r + 4, SY(y2), P.amber, 'left', 12);
      }
    },
    template: `
    <div class="card demo-card">
      <div class="small muted">{{ status }} · a character 1 m tall is <b>{{ px }}</b> pixels tall on a 1080-pixel screen</div>
      <canvas ref="cv" class="demo-canvas" role="img" :aria-label="label"></canvas>
      <div class="demo-controls">
        <label>Distance apart <b>{{ apart }} m</b><input type="range" min="2" max="32" step="1" v-model.number="apart"></label>
        <label>Direction <b>{{ angle }} degrees from side by side</b><input type="range" min="0" max="90" step="5" v-model.number="angle"></label>
        <label>Margin <b>{{ margin }} m</b><input type="range" min="0" max="4" step="0.5" v-model.number="margin"></label>
        <label>Largest size <b>{{ maxSize }}</b><input type="range" min="6" max="14" step="0.5" v-model.number="maxSize"></label>
      </div>
      <label class="checkbox"><input type="checkbox" v-model="allowSplit"> split the screen above the largest size</label>
      <p class="small muted mt">The grid squares are 4 m. The green frame is what the shared camera shows: a 16:9 view centred between the players, just big enough for the dashed box, which is both players plus the margin. Turn the direction towards one above the other and the frame grows much sooner, because the screen is wider than it is tall. Past the largest size the screen splits, and each player gets a camera of their own on half of the screen, a view 8 by 9 in shape; with the split switched off, the frame turns red and keeps growing while the players shrink. A game would join the screen again only below a smaller size, so that it does not flicker.</p>
    </div>`
  };

  // 22 ---------- An on-screen stick: its three behaviours, the Movement Range, the deadzone and the size in millimetres ----------
  // Canvas units as on a Canvas Scaler with a 1920 x 1080 Reference Resolution matched to the height, so a screen held
  // sideways is 1080 units tall whatever its size. VS.k is canvas pixels per unit in the drawing.
  const VS = { W: 560, H: 315, k: 0.9, cx: 172, cy: 165, knob: 30, dyn: 100, panel: 340 };
  const VS_SCREENS = { small: { name: '5.4-inch phone', mm: 57.5 }, phone: { name: '6.1-inch phone', mm: 65.1 }, tablet: { name: '10.9-inch tablet', mm: 158.0 } };
  const VS_MODES = { relative: 'Relative Position With Static Origin', exact: 'Exact Position With Static Origin', dynamic: 'Exact Position With Dynamic Origin' };
  C['demo-virtual-stick'] = {
    mixins: [redrawOnChange],
    data() { return { mode: 'relative', range: 50, screen: 'phone', landX: 0, landY: 0, moveX: 25, moveY: 0, touching: true, dragging: false }; },
    computed: {
      modes() { return VS_MODES; },
      mmPerUnit() { return VS_SCREENS[this.screen].mm / 1080; },
      // Where the knob's travel is measured from, and the offset that becomes the stick's value (OnScreenStick.MoveStick).
      st() {
        const land = [this.landX, this.landY], move = [this.moveX, this.moveY];
        const reach = this.mode === 'dynamic' ? VS.dyn : VS.knob;
        const missed = this.touching && Math.hypot(land[0], land[1]) > reach;
        const centre = this.mode === 'dynamic' && !missed ? land : [0, 0];
        let off = !this.touching || missed ? [0, 0] : this.mode === 'exact' ? [land[0] + move[0], land[1] + move[1]] : move;
        const len = Math.hypot(off[0], off[1]);
        if (len > this.range) off = [off[0] * this.range / len, off[1] * this.range / len];
        const raw = [off[0] / this.range, off[1] / this.range];
        return { land, move, missed, centre, off, raw, value: stickDeadzone(raw[0], raw[1], 0.125, 0.925) };
      },
      speed() { return Math.round(100 * Math.hypot(this.st.value[0], this.st.value[1])); },
      fullMm() { return 0.925 * this.range * this.mmPerUnit; },
      thumbMm() { return Math.hypot(this.st.off[0], this.st.off[1]) * this.mmPerUnit; },
      status() {
        if (!this.touching) return 'No thumb on the screen: the stick springs back to its centre and Move reads (0, 0)';
        if (this.st.missed) return this.mode === 'dynamic' ? 'The thumb landed outside the Dynamic Origin Range, so the stick ignores it' : 'The thumb landed beside the knob, so the stick ignores it';
        return 'Move reads (' + f2(this.st.value[0]) + ', ' + f2(this.st.value[1]) + '), ' + this.speed + '% of full speed';
      },
      label() {
        return 'An on-screen stick set to ' + VS_MODES[this.mode] + ' with a Movement Range of ' + this.range + ' units, on a ' + VS_SCREENS[this.screen].name + '. ' +
          (this.touching ? 'The thumb landed ' + Math.round(this.landX) + ' units right and ' + Math.round(this.landY) + ' units up from the stick\'s centre, then moved ' + Math.round(this.moveX) + ' right and ' + Math.round(this.moveY) + ' up. ' : '') +
          this.status + '. Full speed needs ' + this.fullMm.toFixed(1) + ' mm of thumb travel on this screen.';
      }
    },
    methods: {
      f2,
      units(e) {                                        // a pointer position in canvas units around the stick's home
        const [px, py] = canvasPoint(this.$refs.cv, e, VS.W, VS.H);
        return { px, ux: (px - VS.cx) / VS.k, uy: (VS.cy - py) / VS.k };
      },
      down(e) {
        const p = this.units(e);
        if (p.px > VS.panel) return;
        this.landX = Math.round(p.ux); this.landY = Math.round(p.uy); this.moveX = 0; this.moveY = 0;
        this.touching = true; this.dragging = true;
        try { this.$refs.cv.setPointerCapture(e.pointerId); } catch (err) { /* capture is optional */ }
      },
      move(e) {
        if (!this.dragging) return;
        const p = this.units(e);
        this.moveX = Math.max(-150, Math.min(150, Math.round(p.ux - this.landX)));
        this.moveY = Math.max(-150, Math.min(150, Math.round(p.uy - this.landY)));
      },
      up() {
        if (!this.dragging) return;
        this.dragging = false; this.touching = false;
        this.landX = 0; this.landY = 0; this.moveX = 0; this.moveY = 0;
      },
      draw() {
        const cv = this.$refs.cv; if (!cv) return;
        const { W, H, k } = VS, ctx = setup(cv, W, H), P = palette(), st = this.st;
        const SX = x => VS.cx + x * k, SY = y => VS.cy - y * k;
        const ring = (x, y, r, color, dash, width) => { ctx.strokeStyle = color; ctx.lineWidth = width || 1.5; ctx.setLineDash(dash || []); ctx.beginPath(); ctx.arc(SX(x), SY(y), r * k, 0, 2 * Math.PI); ctx.stroke(); ctx.setLineDash([]); };
        ctx.strokeStyle = P.border; ctx.lineWidth = 1; ctx.strokeRect(4, 4, VS.panel - 8, H - 8);
        tag(ctx, P, 'left side of the screen', 12, 18, P.muted, 'left', 11);
        // where a touch may land
        ctx.fillStyle = P.muted; ctx.globalAlpha = 0.1; ctx.beginPath();
        ctx.arc(SX(0), SY(0), (this.mode === 'dynamic' ? VS.dyn : VS.knob) * k, 0, 2 * Math.PI); ctx.fill(); ctx.globalAlpha = 1;
        if (this.mode === 'dynamic') { ring(0, 0, VS.dyn, P.muted, [3, 4], 1); tag(ctx, P, 'Dynamic Origin Range', SX(0), SY(-VS.dyn) + 12, P.muted, 'center', 11); }
        // the stick: its travel, the deadzone and the full-speed circle, around the centre the value is measured from
        const [cx, cy] = st.centre;
        ctx.fillStyle = P.red; ctx.globalAlpha = 0.16; ctx.beginPath(); ctx.arc(SX(cx), SY(cy), 0.125 * this.range * k, 0, 2 * Math.PI); ctx.fill(); ctx.globalAlpha = 1;
        ring(cx, cy, this.range, P.text, [], 2);
        ring(cx, cy, 0.125 * this.range, P.red, [4, 3]);
        ring(cx, cy, 0.925 * this.range, P.green, [4, 3]);
        tag(ctx, P, 'Movement Range', SX(cx), SY(cy + this.range) - 8, P.text, 'center', 11);
        // the knob, and the thumb where the finger really is
        const kx = cx + st.off[0], ky = cy + st.off[1];
        if (this.touching) {
          const tx = st.land[0] + st.move[0], ty = st.land[1] + st.move[1];
          ctx.fillStyle = P.amber; ctx.globalAlpha = 0.22; ctx.beginPath(); ctx.arc(SX(tx), SY(ty), 11, 0, 2 * Math.PI); ctx.fill(); ctx.globalAlpha = 1;
          ctx.strokeStyle = P.amber; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(SX(tx), SY(ty), 11, 0, 2 * Math.PI); ctx.stroke();
          tag(ctx, P, 'thumb', SX(tx) + 14, SY(ty) - 14, P.amber, 'left', 11);
          const lx = SX(st.land[0]), ly = SY(st.land[1]);           // where it landed
          ctx.strokeStyle = P.muted; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(lx - 5, ly - 5); ctx.lineTo(lx + 5, ly + 5); ctx.moveTo(lx + 5, ly - 5); ctx.lineTo(lx - 5, ly + 5); ctx.stroke();
        }
        dot(ctx, SX(kx), SY(ky), 7, P.accent, P.text);
        // the character, moved by what the game reads
        const ax = VS.panel + 110, ay = 150, R = 80, v = st.value;
        ctx.strokeStyle = P.border; ctx.lineWidth = 1; ctx.strokeRect(VS.panel + 10, 30, 200, 240);
        tag(ctx, P, 'what Move gives the character', VS.panel + 110, 18, P.muted, 'center', 11);
        ring((ax - VS.cx) / k, (VS.cy - ay) / k, R / k, P.border, [2, 4], 1);
        if (Math.hypot(v[0], v[1]) > 0.005) arrow(ctx, ax, ay, ax + v[0] * R, ay - v[1] * R, P.accent, 3.5);
        dot(ctx, ax, ay, 8, P.green, P.text);
        tag(ctx, P, this.speed + '% speed', VS.panel + 110, 262, P.text, 'center', 12);
      }
    },
    template: `
    <div class="card demo-card">
      <div class="small muted">{{ status }} · full speed after <b>{{ fullMm.toFixed(1) }} mm</b> of thumb travel on the {{ screen === 'tablet' ? 'tablet' : 'phone' }}<span v-if="touching && !st.missed">; the thumb is {{ thumbMm.toFixed(1) }} mm from the centre</span></div>
      <canvas ref="cv" class="demo-canvas draggable" role="img" :aria-label="label" @pointerdown="down" @pointermove="move" @pointerup="up" @pointercancel="up"></canvas>
      <div class="demo-controls">
        <label>Behaviour <select v-model="mode"><option v-for="(name, id) in modes" :key="id" :value="id">{{ name }}</option></select></label>
        <label>Screen, and its height held sideways <select v-model="screen"><option value="small">5.4-inch phone (57 mm)</option><option value="phone">6.1-inch phone (65 mm)</option><option value="tablet">10.9-inch tablet (158 mm)</option></select></label>
        <label>Movement Range <b>{{ range }} units</b><input type="range" min="25" max="120" step="5" v-model.number="range"></label>
        <label>Thumb landed, right of the centre <b>{{ landX }} units</b><input type="range" min="-90" max="90" step="5" v-model.number="landX" @input="touching = true"></label>
        <label>Then moved right <b>{{ moveX }} units</b><input type="range" min="-150" max="150" step="5" v-model.number="moveX" @input="touching = true"></label>
        <label>Then moved up <b>{{ moveY }} units</b><input type="range" min="-150" max="150" step="5" v-model.number="moveY" @input="touching = true"></label>
      </div>
      <p class="small muted mt">Drag on the left of the picture with a finger or the mouse, or use the sliders. The blue knob is where the stick is drawn, the amber circle is the thumb, and the cross is where the thumb landed. Inside the red circle Move reads nothing; past the green one it reads full strength. With Relative Position the value starts at 0 wherever the thumb lands on the knob; with Exact Position and a static origin, landing off the centre already moves the character; with a dynamic origin the stick starts wherever the thumb lands inside the larger area. Units are those of a Canvas Scaler matched to 1080 units of height, so the same stick is a few millimetres on a phone and more than twice that on a tablet.</p>
    </div>`
  };

  // 23 ---------- Move points on a square or hexagonal grid, with walls and mud the learner can paint ----------
  const GR = { rows: 9, cols: 16, hero: [4, 5], hex: 17.5, W: 560, H: 300 };
  function grMap() {                                    // a wall to the right of the unit and a pond of mud to its left
    const t = {};
    for (let r = 1; r <= 5; r++) t[r + ',8'] = 'wall';
    for (let r = 3; r <= 6; r++) for (let c = 2; c <= 3; c++) t[r + ',' + c] = 'mud';
    return t;
  }
  function grNeighbours(r, c, shape) {                  // hexagons point top, with every odd row shifted right by half a cell
    if (shape === 'hex') { const d = r % 2 ? 0 : -1; return [[r, c - 1], [r, c + 1], [r - 1, c + d], [r - 1, c + d + 1], [r + 1, c + d], [r + 1, c + d + 1]]; }
    const out = [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]];
    if (shape === 'eight') out.push([r - 1, c - 1], [r - 1, c + 1], [r + 1, c - 1], [r + 1, c + 1]);
    return out;
  }
  function grReach(terrain, shape, points, mudCost) {   // the cheapest cost of every cell in reach; looks again from any cell that gets cheaper
    const best = new Map([[GR.hero.join(','), 0]]), waiting = [GR.hero];
    while (waiting.length) {
      const [r, c] = waiting.shift(), here = best.get(r + ',' + c);
      for (const [nr, nc] of grNeighbours(r, c, shape)) {
        const k = nr + ',' + nc;
        if (nr < 0 || nr >= GR.rows || nc < 0 || nc >= GR.cols || terrain[k] === 'wall') continue;
        const cost = here + (terrain[k] === 'mud' ? mudCost : 1);
        if (cost <= points && cost < (best.has(k) ? best.get(k) : Infinity)) { best.set(k, cost); waiting.push([nr, nc]); }
      }
    }
    return best;
  }
  function grCenter(r, c, shape) {                      // the centre of a cell in canvas pixels
    if (shape !== 'hex') return [55 + 30 * c, 30 + 30 * r];
    const s = GR.hex, w = Math.sqrt(3) * s;
    return [30 + w / 2 + c * w + (r % 2 ? w / 2 : 0), 27 + s + 1.5 * s * r];
  }
  C['demo-grid-range'] = {
    mixins: [redrawOnChange, kbCursor],
    data() { return { terrain: grMap(), shape: 'four', points: 5, mudCost: 3 }; },
    computed: {
      best() { return grReach(this.terrain, this.shape, this.points, this.mudCost); },
      count() { return this.best.size; },
      label() {
        const kinds = Object.values(this.terrain), walls = kinds.filter(t => t === 'wall').length, mud = kinds.filter(t => t === 'mud').length;
        return 'A grid of ' + GR.cols + ' by ' + GR.rows + ' cells, ' + { four: 'squares with 4 directions', eight: 'squares with 8 directions', hex: 'hexagons' }[this.shape] + ', with ' + walls + ' wall cells and ' + mud + ' mud cells. The unit in row ' + GR.hero[0] + ', column ' + GR.hero[1] + ' has ' + this.points + ' move points and mud costs ' + this.mudCost +
          ', so ' + this.count + ' cells are in reach, counting its own, each marked with the points it takes. Arrow keys move a cross-hair over the grid; Enter turns open ground into mud, mud into a wall and a wall back into open ground.';
      }
    },
    mounted() { this._T = { inv: (px, py) => [px, py] }; },
    methods: {
      cellAt(px, py) {                                  // the cell whose centre is nearest, if the point is inside it
        let found = null, near = this.shape === 'hex' ? GR.hex : 21.3;
        for (let r = 0; r < GR.rows; r++) for (let c = 0; c < GR.cols; c++) {
          const [x, y] = grCenter(r, c, this.shape), d = Math.hypot(px - x, py - y);
          if (d < near) { near = d; found = [r, c]; }
        }
        if (found && this.shape !== 'hex') { const [x, y] = grCenter(found[0], found[1], this.shape); if (Math.abs(px - x) > 15 || Math.abs(py - y) > 15) return null; }
        return found;
      },
      kbDescribe(px, py) {
        const cell = this.cellAt(px, py);
        if (!cell) return 'Cross-hair outside the grid.';
        const k = cell.join(','), t = this.terrain[k];
        if (k === GR.hero.join(',')) return 'Row ' + cell[0] + ', column ' + cell[1] + ': the unit.';
        return 'Row ' + cell[0] + ', column ' + cell[1] + ': ' + (t === 'wall' ? 'a wall' : (t === 'mud' ? 'mud' : 'open ground') + (this.best.has(k) ? ', in reach for ' + this.best.get(k) + ' points' : ', out of reach')) + '.';
      },
      toggleAt(px, py) {
        const cell = this.cellAt(px, py);
        if (!cell) return '';
        const k = cell.join(',');
        if (k === GR.hero.join(',')) return 'The unit stands there.';
        const was = this.terrain[k], next = !was ? 'mud' : was === 'mud' ? 'wall' : null;   // open, then mud, then a wall
        if (next) this.terrain[k] = next; else delete this.terrain[k];
        return 'Row ' + cell[0] + ', column ' + cell[1] + ' is now ' + (next === 'wall' ? 'a wall' : next === 'mud' ? 'mud' : 'open ground') + ': ' + this.count + ' cells in reach.';
      },
      click(e) { const [px, py] = canvasPoint(this.$refs.cv, e, GR.W, GR.H); this.said = this.toggleAt(px, py); },
      reset() { this.terrain = grMap(); },
      clear() { this.terrain = {}; },
      draw() {
        const cv = this.$refs.cv; if (!cv) return;
        const ctx = setup(cv, GR.W, GR.H), P = palette(), best = this.best, hex = this.shape === 'hex', s = GR.hex;
        for (let r = 0; r < GR.rows; r++) for (let c = 0; c < GR.cols; c++) {
          const k = r + ',' + c, [x, y] = grCenter(r, c, this.shape), t = this.terrain[k];
          ctx.beginPath();
          if (hex) for (let i = 0; i < 6; i++) { const a = Math.PI / 6 + i * Math.PI / 3, vx = x + (s - 0.8) * Math.cos(a), vy = y + (s - 0.8) * Math.sin(a); if (i) ctx.lineTo(vx, vy); else ctx.moveTo(vx, vy); }
          else ctx.rect(x - 14.5, y - 14.5, 29, 29);
          ctx.closePath();
          ctx.fillStyle = t === 'wall' ? P.text : t === 'mud' ? P.amber : P.panel;
          ctx.globalAlpha = t === 'wall' ? 0.75 : t === 'mud' ? 0.45 : 1;
          ctx.fill();
          if (best.has(k)) { ctx.fillStyle = P.accent; ctx.globalAlpha = 0.3; ctx.fill(); }
          ctx.globalAlpha = 0.7; ctx.strokeStyle = P.border; ctx.lineWidth = 1; ctx.stroke();
          ctx.globalAlpha = 1;
          if (best.has(k) && best.get(k) > 0) tag(ctx, P, String(best.get(k)), x, y + 1, P.text, 'center', 11);
        }
        const [hx, hy] = grCenter(GR.hero[0], GR.hero[1], this.shape);
        dot(ctx, hx, hy, 9, P.green, P.text);
        this.kbDraw(ctx, P);
      }
    },
    template: `
    <div class="card demo-card">
      <div class="small muted">{{ count }} cells in reach with {{ points }} move points, counting the unit's own · mud costs {{ mudCost }} {{ mudCost === 1 ? 'point' : 'points' }}</div>
      <canvas ref="cv" class="demo-canvas clickable" tabindex="0" role="application" :aria-label="label" @click="click" @keydown="kbKey($event, 560, 300, toggleAt)" @blur="kbBlur"></canvas>
      <p class="sr-only" aria-live="polite">{{ said }}</p>
      <div class="demo-controls">
        <label>Grid <select v-model="shape"><option value="four">Square, 4 directions</option><option value="eight">Square, 8 directions</option><option value="hex">Hexagons, point top</option></select></label>
        <label>Move points <b>{{ points }}</b><input type="range" min="1" max="10" step="1" v-model.number="points"></label>
        <label>Mud costs <b>{{ mudCost }}</b><input type="range" min="1" max="5" step="1" v-model.number="mudCost"></label>
      </div>
      <div class="btn-row"><button class="btn sm ghost" @click="reset">Back to the first map</button><button class="btn sm ghost" @click="clear">Clear the map</button></div>
      <p class="small muted mt">Blue cells are in reach, each with the move points it takes to get there; amber cells are mud and dark cells are walls. With 4 directions the range is a diamond; with 8 it is a square, since a diagonal step costs the same as a straight one here; on hexagons it is nearly round. Many games with 8 directions make every second diagonal step cost 2, which rounds the square off. Raise the cost of the mud until the unit stops crossing it, or close the ways round the wall.</p>
    </div>`
  };

  // 24 ---------- A Timeline with three tracks and a signal: drag the playhead, or play it ----------
  const TS = { dur: 8, signal: 5.5, x0: 132, x1: 544, W: 560, H: 250 };
  const tsX = t => TS.x0 + t / TS.dur * (TS.x1 - TS.x0);
  const tsSmooth = p => { p = Math.min(1, Math.max(0, p)); return 3 * p * p - 2 * p * p * p; };   // Timeline's default blend curve
  function tsState(t) {                                 // what each track does at time t; a clip plays from its start up to its end
    if (t >= TS.dur) return { walk: 0, wave: 0, banner: false, music: 0, ended: true };
    const blend = tsSmooth(t - 4);                      // walk (0 to 5 s) and wave (4 to 8 s) overlap from 4 to 5 s
    return { walk: t < 5 ? 1 - blend : 0, wave: t >= 4 ? blend : 0, banner: t >= 6, music: t >= 1 ? tsSmooth((t - 1) / 2) : 0, ended: false };
  }
  C['demo-timeline-scrub'] = {
    mixins: [redrawOnChange],
    data() { return { t: 4.25, fired: false, raf: 0, dragging: false }; },
    computed: {
      st() { return tsState(this.t); },
      hero() {
        const s = this.st, parts = [];
        if (s.walk > 0 || (this.t < 5 && !s.ended)) parts.push('walk ' + s.walk.toFixed(2));
        if (this.t >= 4 && !s.ended) parts.push('wave ' + s.wave.toFixed(2));
        return parts.join(', ');
      },
      signalText() { return this.fired ? 'OpenGate emitted at 5.50 s' : this.t >= TS.signal ? 'OpenGate skipped: scrubbing fires no signals' : 'OpenGate not reached yet'; },
      readout() {
        if (this.st.ended) return this.t.toFixed(2) + ' s: the end. With Wrap Mode None the director stops here and raises stopped · ' + this.signalText;
        return this.t.toFixed(2) + ' s · Hero: ' + this.hero + ' · Banner: ' + (this.st.banner ? 'shown' : 'hidden') + ' · Music: volume ' + this.st.music.toFixed(2) + ' · ' + this.signalText;
      },
      label() {
        return 'An eight-second Timeline with three tracks and a marker. The Animation track bound to the Hero plays walk from 0 to 5 seconds and wave from 4 to 8, blending from 4 to 5; the Activation track shows the Banner from 6 to 8; the Audio track plays the music from 1 to 8, easing in over 2 seconds; an OpenGate signal sits at 5.5 seconds. ' + this.readout + '.';
      }
    },
    watch: { t(v) { if (v < TS.signal) this.fired = false; } },   // a signal is ready again once time moves back before it
    beforeUnmount() { this.stop(); },
    methods: {
      toggle() {
        if (this.raf) { this.stop(); return; }
        if (this.t >= TS.dur) this.t = 0;
        let last = performance.now();
        const step = now => {
          const prev = this.t, next = Math.min(TS.dur, prev + (now - last) / 1000);
          last = now;
          if (prev < TS.signal && next >= TS.signal) this.fired = true;   // playback passed the marker: the signal fires
          this.t = next;
          this.raf = next < TS.dur ? requestAnimationFrame(step) : 0;
        };
        this.raf = requestAnimationFrame(step);
      },
      stop() { if (this.raf) cancelAnimationFrame(this.raf); this.raf = 0; },
      restart() { this.stop(); this.t = 0; },
      scrubTo(e) {
        const [px] = canvasPoint(this.$refs.cv, e, TS.W, TS.H);
        this.t = Math.round(Math.min(TS.dur, Math.max(0, (px - TS.x0) / (TS.x1 - TS.x0) * TS.dur)) * 20) / 20;
      },
      down(e) { this.stop(); this.dragging = true; if (e.target.setPointerCapture) e.target.setPointerCapture(e.pointerId); this.scrubTo(e); },
      move(e) { if (this.dragging) this.scrubTo(e); },
      up() { this.dragging = false; },
      draw() {
        const cv = this.$refs.cv; if (!cv) return;
        const ctx = setup(cv, TS.W, TS.H), P = palette();
        // the time ruler
        ctx.strokeStyle = P.border; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(TS.x0, 26.5); ctx.lineTo(TS.x1, 26.5); ctx.stroke();
        for (let s = 0; s <= TS.dur; s++) {
          ctx.beginPath(); ctx.moveTo(tsX(s) + 0.5, 20); ctx.lineTo(tsX(s) + 0.5, 27); ctx.stroke();
          tag(ctx, P, s + ' s', tsX(s), 12, P.muted, 'center', 11);
        }
        // the rows: markers, then three tracks
        const rows = [['Markers', '', 32, 22], ['Animation', 'Hero', 62, 50], ['Activation', 'Banner', 122, 50], ['Audio', 'Music', 182, 50]];
        for (const [kind, bound, y, h] of rows) {
          ctx.fillStyle = P.panel; ctx.fillRect(TS.x0, y, TS.x1 - TS.x0, h);
          tag(ctx, P, kind, 10, y + (bound ? 18 : h / 2), P.text, 'left', 12);
          if (bound) tag(ctx, P, 'bound to ' + bound, 10, y + 35, P.muted, 'left', 11);
        }
        const clip = (a, b, y, h, color, text, textAt) => {
          ctx.globalAlpha = 0.28; ctx.fillStyle = color; ctx.fillRect(tsX(a), y + 4, tsX(b) - tsX(a), h - 8); ctx.globalAlpha = 1;
          ctx.strokeStyle = color; ctx.lineWidth = 1.5; ctx.strokeRect(tsX(a) + 0.5, y + 4.5, tsX(b) - tsX(a) - 1, h - 9);
          tag(ctx, P, text, tsX(textAt) + 6, y + 15, P.text, 'left', 12);
        };
        const weightCurve = (a, b, y, h, color, rising) => {          // a clip's weight from 0 (bottom) to 1 (top) across a blend
          ctx.strokeStyle = color; ctx.lineWidth = 2.5; ctx.beginPath();
          for (let i = 0; i <= 40; i++) { const p = i / 40, w = rising ? tsSmooth(p) : 1 - tsSmooth(p), x = tsX(a + (b - a) * p), yy = y + h - 6 - w * (h - 12); if (i) ctx.lineTo(x, yy); else ctx.moveTo(x, yy); }
          ctx.stroke();
        };
        clip(0, 5, 62, 50, P.accent, 'walk', 0);
        clip(4, 8, 62, 50, P.purple, 'wave', 5);
        weightCurve(4, 5, 62, 50, P.accent, false);
        weightCurve(4, 5, 62, 50, P.purple, true);
        clip(6, 8, 122, 50, P.green, 'Active', 6);
        clip(1, 8, 182, 50, P.amber, 'theme', 3);
        weightCurve(1, 3, 182, 50, P.amber, true);
        // the OpenGate signal emitter, a marker at 5.5 s
        const mx = tsX(TS.signal), my = 43;
        ctx.fillStyle = this.fired ? P.red : P.panel; ctx.strokeStyle = P.red; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(mx, my - 8); ctx.lineTo(mx + 7, my); ctx.lineTo(mx, my + 8); ctx.lineTo(mx - 7, my); ctx.closePath(); ctx.fill(); ctx.stroke();
        tag(ctx, P, 'OpenGate', mx - 12, my, P.text, 'right', 11);
        // the playhead
        const px = tsX(this.t);
        ctx.strokeStyle = P.text; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(px, 22); ctx.lineTo(px, 236); ctx.stroke();
        ctx.fillStyle = P.text; ctx.beginPath(); ctx.moveTo(px - 6, 18); ctx.lineTo(px + 6, 18); ctx.lineTo(px, 27); ctx.closePath(); ctx.fill();
        tag(ctx, P, this.t.toFixed(2) + ' s', Math.min(TS.x1 - 24, Math.max(TS.x0 + 24, px)), 244, P.text, 'center', 11);
      }
    },
    template: `
    <div class="card demo-card">
      <div class="small muted">{{ readout }}</div>
      <canvas ref="cv" class="demo-canvas draggable" role="img" :aria-label="label" @pointerdown="down" @pointermove="move" @pointerup="up" @pointercancel="up"></canvas>
      <div class="demo-controls">
        <label>Playhead <b>{{ t.toFixed(2) }} s</b><input type="range" min="0" max="8" step="0.05" v-model.number="t" @input="stop"></label>
      </div>
      <div class="btn-row"><button class="btn sm ghost" @click="toggle">{{ raf ? 'Pause' : 'Play from here' }}</button><button class="btn sm ghost" @click="restart">Back to the start</button></div>
      <p class="small muted mt">Drag along the picture or use the slider to scrub, or press Play. The two curves where walk and wave overlap are the weights of the clips: they cross at 0.5 halfway through the blend and change slowly at both ends. The curve at the start of the music is its ease in. A signal fires when playback passes it; scrubbing past it, here or in the Timeline window, fires nothing, and moving back before it makes it ready to fire again.</p>
    </div>`
  };

  // 25 ---------- A 1D blend tree by speed: each clip's weight, the loop's length, and MotionSpeed past the last clip ----------
  // Thresholds from Compute Thresholds > Speed on Unity's sample clips, and the clips' loop lengths, both read in Unity 6.4.
  const BT = { W: 560, H: 260, x0: 50, x1: 530, top: 40, base: 140, max: 8,
    clips: [{ name: 'idle', t: 0, len: 2.3667 }, { name: 'walk', t: 1.51, len: 0.9967 }, { name: 'jog', t: 3.64, len: 0.7 }, { name: 'sprint', t: 6.66, len: 1.0833 }] };
  const btX = v => BT.x0 + v / BT.max * (BT.x1 - BT.x0);
  function btWeights(s) {                               // only the two clips around s share the weight, in a straight line
    const cl = BT.clips, w = cl.map(() => 0), last = cl.length - 1;
    if (s <= cl[0].t) { w[0] = 1; return w; }
    if (s >= cl[last].t) { w[last] = 1; return w; }
    for (let i = 0; i < last; i++) {
      if (s <= cl[i + 1].t) { const hi = (s - cl[i].t) / (cl[i + 1].t - cl[i].t); w[i] = 1 - hi; w[i + 1] = hi; break; }
    }
    return w;
  }
  C['demo-blend-tree'] = {
    mixins: [redrawOnChange],
    data() { return { speed: 5, motionSpeed: true, dragging: false }; },
    computed: {
      w() { return btWeights(this.speed); },
      topSpeed() { return BT.clips[BT.clips.length - 1].t; },
      playback() { return this.motionSpeed && this.speed > this.topSpeed ? this.speed / this.topSpeed : 1; },
      loop() { return BT.clips.reduce((sum, c, i) => sum + this.w[i] * c.len, 0) / this.playback; },
      mix() { return BT.clips.map((c, i) => [c.name, this.w[i]]).filter(p => p[1] > 0.0005).map(p => p[0] + ' ' + p[1].toFixed(2)).join(', '); },
      beyond() {
        if (this.speed <= this.topSpeed) return '';
        return this.motionSpeed ? 'MotionSpeed ' + this.playback.toFixed(2) + ': the sprint plays faster and the feet keep up'
          : 'the sprint plays at 1x and the feet slide ' + (this.speed - this.topSpeed).toFixed(2) + ' m/s';
      },
      readout() { return 'Speed ' + this.speed.toFixed(2) + ' m/s · ' + this.mix + ' · loop ' + this.loop.toFixed(2) + ' s' + (this.beyond ? ' · ' + this.beyond : ''); },
      label() {
        return 'A 1D blend tree by Speed with four clips: idle at the threshold 0, walk at 1.51, jog at 3.64 and sprint at 6.66 metres per second. Each clip\'s weight is a pyramid that is 1 at its own threshold and 0 at its neighbours\'. ' + this.readout + '.';
      }
    },
    methods: {
      setFrom(e) {
        const [px] = canvasPoint(this.$refs.cv, e, BT.W, BT.H);
        this.speed = Math.round(Math.min(BT.max, Math.max(0, (px - BT.x0) / (BT.x1 - BT.x0) * BT.max)) * 20) / 20;
      },
      down(e) { this.dragging = true; if (e.target.setPointerCapture) e.target.setPointerCapture(e.pointerId); this.setFrom(e); },
      move(e) { if (this.dragging) this.setFrom(e); },
      up() { this.dragging = false; },
      draw() {
        const cv = this.$refs.cv; if (!cv) return;
        const ctx = setup(cv, BT.W, BT.H), P = palette(), cols = [P.purple, P.green, P.accent, P.amber], cl = BT.clips;
        const wy = w => BT.base - w * (BT.base - BT.top);
        // the lines at weight 0 and 1, and a tick for each metre per second
        ctx.strokeStyle = P.border; ctx.lineWidth = 1;
        for (const w of [0, 1]) { ctx.beginPath(); ctx.moveTo(BT.x0, wy(w) + 0.5); ctx.lineTo(BT.x1, wy(w) + 0.5); ctx.stroke(); tag(ctx, P, String(w), BT.x0 - 10, wy(w), P.muted, 'right', 11); }
        for (let v = 0; v <= BT.max; v++) {
          const x = btX(v) + 0.5;
          ctx.beginPath(); ctx.moveTo(x, BT.base); ctx.lineTo(x, BT.base + 5); ctx.stroke();
          tag(ctx, P, String(v), x, BT.base + 15, P.muted, 'center', 11);
        }
        tag(ctx, P, 'Speed in m/s', BT.x1, BT.base + 32, P.muted, 'right', 11);
        // each clip's weight: 1 at its own threshold, 0 at its neighbours'; the last clip stays at 1 beyond its threshold
        cl.forEach((c, i) => {
          const pts = [];
          if (i > 0) pts.push([cl[i - 1].t, 0]);
          pts.push([c.t, 1]);
          pts.push(i < cl.length - 1 ? [cl[i + 1].t, 0] : [BT.max, 1]);
          ctx.beginPath();
          pts.forEach(([v, w], k) => { if (k) ctx.lineTo(btX(v), wy(w)); else ctx.moveTo(btX(v), wy(w)); });
          ctx.strokeStyle = cols[i]; ctx.lineWidth = 2.5; ctx.stroke();
          ctx.lineTo(btX(pts[pts.length - 1][0]), wy(0)); ctx.lineTo(btX(pts[0][0]), wy(0)); ctx.closePath();
          ctx.globalAlpha = 0.12; ctx.fillStyle = cols[i]; ctx.fill(); ctx.globalAlpha = 1;
          tag(ctx, P, c.name + ' ' + c.t, btX(c.t), BT.top - 16, P.text, i ? 'center' : 'left', 12);
        });
        // the current speed, and a dot on each curve that has weight there
        const sx = btX(this.speed);
        ctx.strokeStyle = P.text; ctx.lineWidth = 1.5; ctx.setLineDash([4, 4]);
        ctx.beginPath(); ctx.moveTo(sx, BT.top - 6); ctx.lineTo(sx, BT.base); ctx.stroke(); ctx.setLineDash([]);
        this.w.forEach((w, i) => { if (w > 0.0005) dot(ctx, sx, wy(w), 5.5, cols[i], P.text); });
        // a bar for each clip's weight, then the loop's length and the playback speed
        const bx = 110, bw = 260, by = 186;
        cl.forEach((c, i) => {
          const y = by + i * 18;
          tag(ctx, P, c.name, BT.x0, y + 6, P.text, 'left', 12);
          ctx.fillStyle = P.panel; ctx.fillRect(bx, y, bw, 12);
          ctx.fillStyle = cols[i]; ctx.fillRect(bx, y, bw * this.w[i], 12);
          ctx.strokeStyle = P.border; ctx.lineWidth = 1; ctx.strokeRect(bx + 0.5, y + 0.5, bw - 1, 11);
          tag(ctx, P, this.w[i].toFixed(2), bx + bw + 10, y + 6, P.text, 'left', 12);
        });
        tag(ctx, P, 'loop ' + this.loop.toFixed(2) + ' s', BT.x1, by + 6, P.text, 'right', 12);
        tag(ctx, P, 'playback ' + this.playback.toFixed(2) + 'x', BT.x1, by + 24, this.playback > 1 ? P.text : P.muted, 'right', 12);
        if (this.speed > this.topSpeed && !this.motionSpeed) tag(ctx, P, 'feet slide', BT.x1, by + 42, P.red, 'right', 12);
      }
    },
    template: `
    <div class="card demo-card">
      <div class="small muted">{{ readout }}</div>
      <canvas ref="cv" class="demo-canvas draggable" role="img" :aria-label="label" @pointerdown="down" @pointermove="move" @pointerup="up" @pointercancel="up"></canvas>
      <div class="demo-controls">
        <label>Speed <b>{{ speed.toFixed(2) }} m/s</b><input type="range" min="0" max="8" step="0.05" v-model.number="speed"></label>
      </div>
      <label class="checkbox"><input type="checkbox" v-model="motionSpeed"> above the sprint's 6.66 m/s, play it faster: MotionSpeed = speed / 6.66</label>
      <p class="small muted mt">Drag along the picture or use the slider. Only the two clips around the speed play, and their weights always add up to 1. The loop's length is the weighted mix of the clips' lengths, from the idle's 2.37 s to the jog's 0.70 s, which is what Unity reports for the state. Past the last threshold the sprint plays alone; at its own pace its feet would cover only 6.66 m each second, so the lesson's script raises MotionSpeed, the parameter that multiplies the state's speed.</p>
    </div>`
  };

  // 26 ---------- A remote player over a network: latency, jitter, loss, the send rate and the interpolation buffer ----------
  // The server's player runs round a circle of 3 m radius at 6 m/s. Snapshot k leaves the server at k / rate seconds; a
  // fixed pseudo-random number per snapshot decides whether it is lost and how much jitter it gets, so a setting always
  // behaves the same way.
  const NL = { W: 560, H: 280, cx: 330, cy: 140, px: 38, r: 3, speed: 6 };   // canvas; centre of the path; pixels per metre; radius in m; m/s
  const nlRand = (k, salt) => { const x = Math.sin(k * 12.9898 + salt * 78.233) * 43758.5453; return x - Math.floor(x); };
  const nlPos = t => { const a = NL.speed / NL.r * t / 1000; return [NL.r * Math.cos(a), NL.r * Math.sin(a)]; };   // the server's player at t ms
  C['demo-net-lag'] = {
    data() { return { latency: 80, jitter: 20, loss: 5, rate: 20, mode: 'interp', buffer: 100, playing: false, stats: { behind: 0, away: 0, moved: 0, frames: 0, dry: 0 } }; },
    computed: {
      readout() {
        const s = this.stats;
        return 'Drawn ' + Math.round(s.behind) + ' ms late, ' + s.away.toFixed(2) + ' m from where the server has the player · moved on ' + s.moved + ' of the last ' + s.frames + ' frames' +
          (this.mode === 'interp' ? ' · out of snapshots on ' + s.dry : '');
      },
      label() {
        return 'A remote player runs round a circle of 3 m radius at 6 m/s. The server sends ' + this.rate + ' snapshots a second, with ' + this.latency + ' ms of latency, up to ' + this.jitter +
          ' ms of jitter and ' + this.loss + '% packet loss, and the client draws ' + (this.mode === 'interp' ? 'between two snapshots, ' + this.buffer + ' ms behind' : 'the newest snapshot it has') + '. ' + this.readout + '.';
      }
    },
    watch: { latency: 'restart', jitter: 'restart', loss: 'restart', rate: 'restart', mode: 'restart', buffer: 'restart' },
    mounted() {
      this._now = 3000; this._hist = []; this._trail = []; this._prev = null; this._n = 0;
      this.$nextTick(() => { this.tick(0); if (!reduceMotion()) this.toggle(); });
    },
    beforeUnmount() { this.stop(); },
    methods: {
      restart() { this._hist = []; this._trail = []; this._prev = null; if (!this.playing) this.tick(0); },
      toggle() {
        if (this.playing) { this.stop(); return; }
        if (typeof global.requestAnimationFrame !== 'function') return;
        this.playing = true;
        // the client runs 60 frames a second whatever the screen's refresh rate, as in the lesson's sample, and draws the last one
        const F = 1000 / 60;
        let last = performance.now(), owed = 0;
        const loop = t => {
          owed = Math.min(Math.max(0, owed + t - last), 6 * F); last = t;
          const n = Math.floor(owed / F); owed -= n * F;
          for (let i = 0; i < n; i++) this.tick(F, i < n - 1);
          this._raf = requestAnimationFrame(loop);
        };
        this._raf = requestAnimationFrame(loop);
      },
      stop() { if (this._raf) cancelAnimationFrame(this._raf); this._raf = 0; this.playing = false; },
      step() { this.stop(); this.tick(1000 / 60); },
      snap(k) {                                         // snapshot k: when it was sent, when it arrives, and whether it is lost
        const I = 1000 / this.rate;
        return { k, sent: k * I, at: k * I + this.latency + this.jitter * nlRand(k, 2), lost: nlRand(k, 1) < this.loss / 100 };
      },
      tick(dt, skipDraw) {
        this._now += dt;
        const now = this._now, I = 1000 / this.rate, top = Math.floor(now / I);
        const got = k => { if (k < 0) return null; const s = this.snap(k); return !s.lost && s.at <= now ? s : null; };
        let newest = null;
        for (let k = top; k >= top - 60 && !newest; k--) newest = got(k);
        let pos, shownAt, dry = false;
        if (this.mode === 'interp') {
          const t = now - this.latency - this.buffer;
          let a = null, b = null;
          for (let k = Math.floor(t / I); k >= Math.floor(t / I) - 60 && !a; k--) a = got(k);
          for (let k = Math.ceil(t / I); k <= top && !b; k++) b = got(k);
          if (a && b && b.sent > a.sent) {
            const u = (t - a.sent) / (b.sent - a.sent), pa = nlPos(a.sent), pb = nlPos(b.sent);
            pos = [pa[0] + (pb[0] - pa[0]) * u, pa[1] + (pb[1] - pa[1]) * u]; shownAt = t;
          } else if (a && b) { pos = nlPos(a.sent); shownAt = a.sent; }
          else { dry = true; const s = newest || a; pos = nlPos(s ? s.sent : 0); shownAt = s ? s.sent : 0; }
        } else { pos = nlPos(newest ? newest.sent : 0); shownAt = newest ? newest.sent : 0; }
        if (dt > 0) {
          const moved = !!this._prev && Math.hypot(pos[0] - this._prev[0], pos[1] - this._prev[1]) > 0.001;
          this._hist.push({ moved, dry }); if (this._hist.length > 60) this._hist.shift();
          this._trail.push(pos); if (this._trail.length > 30) this._trail.shift();
        }
        this._prev = pos;
        const server = nlPos(now);
        if (dt === 0 || !this.playing || ++this._n % 8 === 0)
          this.stats = { behind: now - shownAt, away: Math.hypot(server[0] - pos[0], server[1] - pos[1]), moved: this._hist.filter(h => h.moved).length, frames: this._hist.length, dry: this._hist.filter(h => h.dry).length };
        if (!skipDraw) this.draw(now, pos, server);
      },
      draw(now, pos, server) {
        const cv = this.$refs.cv; if (!cv) return;
        const ctx = setup(cv, NL.W, NL.H), P = palette();
        const X = p => NL.cx + p[0] * NL.px, Y = p => NL.cy - p[1] * NL.px;
        ctx.strokeStyle = P.border; ctx.lineWidth = 1; ctx.setLineDash([4, 5]);
        ctx.beginPath(); ctx.arc(NL.cx, NL.cy, NL.r * NL.px, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
        // the snapshots of the last second: arrived (dot), still on the way (ring) or lost (cross)
        const I = 1000 / this.rate;
        for (let k = Math.floor(now / I); k >= 0 && k * I > now - 1000; k--) {
          const s = this.snap(k), p = nlPos(s.sent), x = X(p), y = Y(p);
          if (s.lost) {
            ctx.strokeStyle = P.red; ctx.lineWidth = 2; ctx.beginPath();
            ctx.moveTo(x - 4, y - 4); ctx.lineTo(x + 4, y + 4); ctx.moveTo(x + 4, y - 4); ctx.lineTo(x - 4, y + 4); ctx.stroke();
          } else if (s.at <= now) dot(ctx, x, y, 3.5, P.accent);
          else { ctx.strokeStyle = P.muted; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x, y, 3.5, 0, Math.PI * 2); ctx.stroke(); }
        }
        // where the client drew the player in its last frames, then the server's player and the drawn one
        this._trail.forEach((p, i) => { ctx.globalAlpha = 0.15 + 0.5 * i / this._trail.length; dot(ctx, X(p), Y(p), 3, P.text); });
        ctx.globalAlpha = 1;
        ctx.strokeStyle = P.muted; ctx.lineWidth = 1.5; ctx.setLineDash([3, 3]);
        ctx.beginPath(); ctx.moveTo(X(pos), Y(pos)); ctx.lineTo(X(server), Y(server)); ctx.stroke(); ctx.setLineDash([]);
        ctx.strokeStyle = P.green; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(X(server), Y(server), 10, 0, Math.PI * 2); ctx.stroke();
        dot(ctx, X(pos), Y(pos), 8, P.accent, P.text);
        // the key
        const key = [['dot', P.accent, 'snapshot that arrived'], ['ring', P.muted, 'snapshot on the way'], ['cross', P.red, 'snapshot lost'], ['big', P.green, 'the server\'s player now'], ['fill', P.accent, 'where the client draws it']];
        key.forEach(([kind, col, text], i) => {
          const x = 20, y = 24 + i * 22;
          if (kind === 'dot') dot(ctx, x, y, 3.5, col);
          else if (kind === 'ring') { ctx.strokeStyle = col; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x, y, 3.5, 0, Math.PI * 2); ctx.stroke(); }
          else if (kind === 'cross') { ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - 4, y - 4); ctx.lineTo(x + 4, y + 4); ctx.moveTo(x + 4, y - 4); ctx.lineTo(x - 4, y + 4); ctx.stroke(); }
          else if (kind === 'big') { ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, 7, 0, Math.PI * 2); ctx.stroke(); }
          else dot(ctx, x, y, 6, col, P.text);
          tag(ctx, P, text, x + 16, y, P.text, 'left', 12);
        });
      }
    },
    template: `
    <div class="card demo-card">
      <div class="small muted">{{ readout }}</div>
      <canvas ref="cv" class="demo-canvas" role="img" :aria-label="label"></canvas>
      <div class="demo-controls">
        <label>Latency, one way <b>{{ latency }} ms</b><input type="range" min="0" max="250" step="10" v-model.number="latency"></label>
        <label>Jitter <b>up to {{ jitter }} ms</b><input type="range" min="0" max="100" step="5" v-model.number="jitter"></label>
        <label>Packet loss <b>{{ loss }}%</b><input type="range" min="0" max="30" step="1" v-model.number="loss"></label>
        <label>Snapshots a second <b>{{ rate }}</b><input type="range" min="5" max="60" step="5" v-model.number="rate"></label>
        <label>Draw <select v-model="mode"><option value="newest">The newest snapshot</option><option value="interp">Between two snapshots</option></select></label>
        <label>Buffer <b>{{ buffer }} ms</b><input type="range" min="0" max="250" step="10" v-model.number="buffer" :disabled="mode !== 'interp'"></label>
      </div>
      <div class="btn-row"><button class="btn sm ghost" @click="toggle">{{ playing ? 'Pause' : 'Play' }}</button><button class="btn sm ghost" @click="step">One frame</button></div>
      <p class="small muted mt">The large ring is where the server has the player now, and the filled circle is where this client draws it, with its last 30 frames trailing behind. The client runs 60 frames a second, as in the sample above, whatever your screen's refresh rate. Drawn from the newest snapshot, the player stands still and then jumps, worse with jitter and loss. Drawn between two snapshots, it glides, but further behind. Shrink the buffer below the gap between snapshots plus the jitter and the client runs out of snapshots and stalls; lower the send rate and the player cuts the corners of the circle, because the line between two snapshots is straight.</p>
    </div>`
  };

  // 27 ---------- Draw calls and batching: 32 objects, three shaders, and the ways to draw them with less work ----------
  // A simplified model: each object is one draw call, except where the GPU Resident Drawer joins every object with the
  // same mesh and material into one instanced call, or static batching joins the wall's pieces into one combined mesh.
  // A SetPass call is counted where the shader changes; without the SRP Batcher, a change of material is an upload too.
  const DB = { cols: 8, rows: 4 };
  const DB_MATS = [{ name: 'Stone', shader: 0, col: 'accent' }, { name: 'Wood', shader: 0, col: 'amber' }, { name: 'Grass', shader: 1, col: 'green' },
    { name: 'Leaves', shader: 1, col: 'cyan' }, { name: 'Glow', shader: 2, col: 'pink' }, { name: 'Water', shader: 2, col: 'purple' }];
  function batchScene() {                               // three rows of props with random materials and meshes, then a wall
    const rnd = MLA.util.seededRng(23), out = [];
    for (let i = 0; i < DB.cols * DB.rows; i++) {
      const wall = i >= DB.cols * (DB.rows - 1);
      const mat = wall ? 0 : Math.floor(rnd() * DB_MATS.length);
      out.push({ i, mat, shader: DB_MATS[mat].shader, mesh: wall ? 3 : Math.floor(rnd() * 3), wall });
    }
    return out;
  }
  function batchCalls(objs, o) {
    const list = objs.slice();
    if (o.sort || o.drawer) list.sort((a, b) => a.shader - b.shader || a.mat - b.mat || a.mesh - b.mesh || a.i - b.i);
    const calls = [];
    for (const ob of list) {
      const last = calls[calls.length - 1];
      if (o.drawer && last && last.mat === ob.mat && last.mesh === ob.mesh) { last.objs.push(ob.i); continue; }
      const piece = o.statics && ob.wall ? calls.find(c => c.wall && c.mat === ob.mat) : null;
      if (piece) { piece.objs.push(ob.i); continue; }
      calls.push({ mat: ob.mat, shader: ob.shader, mesh: ob.mesh, wall: ob.wall, objs: [ob.i] });
    }
    let setPass = 0, uploads = 0;
    calls.forEach((c, k) => {
      c.pass = k === 0 || c.shader !== calls[k - 1].shader;
      c.upload = !o.srp && (k === 0 || c.mat !== calls[k - 1].mat);
      if (c.pass) setPass++;
      if (c.upload) uploads++;
    });
    return { calls, setPass, uploads };
  }
  C['demo-batching'] = {
    mixins: [redrawOnChange],
    data() { return { sort: false, srp: true, drawer: false, statics: false }; },
    computed: {
      objs() { return batchScene(); },
      res() { return batchCalls(this.objs, { sort: this.sort, srp: this.srp, drawer: this.drawer, statics: this.statics }); },
      stats() { return 'Draw calls ' + this.res.calls.length + ' · Set Pass Calls ' + this.res.setPass + ' · material uploads ' + this.res.uploads; },
      label() {
        const r = this.res, on = [];
        if (this.sort) on.push('the draws sorted by shader and material');
        if (this.srp) on.push('the SRP Batcher');
        if (this.drawer) on.push('the GPU Resident Drawer');
        if (this.statics) on.push('static batching for the wall');
        return 'Thirty-two objects: three rows of props in six materials and three meshes, and a wall of eight pieces. With ' + (on.length ? on.join(', ') : 'no batching') + ', they take ' +
          r.calls.length + ' draw calls and ' + r.setPass + ' SetPass calls, with ' + (r.uploads ? r.uploads + ' uploads of material properties.' : 'no uploads of material properties.');
      }
    },
    watch: {
      srp(v) { if (!v) this.drawer = false; },
      drawer(v) { if (v) this.statics = false; }
    },
    methods: {
      draw() {
        const cv = this.$refs.cv; if (!cv) return;
        const W = 560, H = 300, ctx = setup(cv, W, H), P = palette(), r = this.res, col = m => P[DB_MATS[m].col];
        const callOf = {};
        r.calls.forEach((c, k) => c.objs.forEach(i => { callOf[i] = k + 1; }));
        for (const ob of this.objs) {
          const cx = 35 + (ob.i % DB.cols) * 70, cy = 24 + Math.floor(ob.i / DB.cols) * 50;
          ctx.fillStyle = col(ob.mat); ctx.strokeStyle = P.text; ctx.lineWidth = 1; ctx.beginPath();
          if (ob.mesh === 0) ctx.rect(cx - 11, cy - 11, 22, 22);                                     // a crate
          else if (ob.mesh === 1) ctx.arc(cx, cy, 12, 0, 2 * Math.PI);                              // a barrel
          else if (ob.mesh === 2) { ctx.moveTo(cx, cy - 13); ctx.lineTo(cx + 13, cy + 11); ctx.lineTo(cx - 13, cy + 11); ctx.closePath(); }   // a rock
          else ctx.rect(cx - 33, cy - 8, 66, 16);                                                    // a piece of wall
          ctx.fill(); ctx.stroke();
          tag(ctx, P, String(callOf[ob.i]), cx, cy + 23, P.text, 'center', 11);
        }
        const y0 = 228, x0 = 12, w = Math.min(16, (W - 2 * x0) / r.calls.length);
        r.calls.forEach((c, k) => {
          const x = x0 + k * w;
          ctx.fillStyle = col(c.mat); ctx.fillRect(x + 1, y0, w - 2, 22);
          if (c.pass || c.upload) {
            ctx.strokeStyle = c.pass ? P.red : P.text; ctx.lineWidth = c.pass ? 2.5 : 1.5;
            ctx.beginPath(); ctx.moveTo(x + 1, y0 - (c.pass ? 16 : 7)); ctx.lineTo(x + 1, y0 + 26); ctx.stroke();
          }
        });
        tag(ctx, P, 'the draw calls in order: ' + r.calls.length + ', with ' + r.setPass + ' SetPass calls (tall red marks)', x0, y0 + 44, P.text, 'left', 12);
      }
    },
    template: `
    <div class="card demo-card">
      <div class="small muted">{{ stats }}</div>
      <canvas ref="cv" class="demo-canvas" role="img" :aria-label="label"></canvas>
      <label class="checkbox"><input type="checkbox" v-model="sort"> sort the draws by shader, then material</label>
      <label class="checkbox"><input type="checkbox" v-model="srp"> SRP Batcher</label>
      <label class="checkbox"><input type="checkbox" v-model="drawer" :disabled="!srp"> GPU Resident Drawer (needs the SRP Batcher)</label>
      <label class="checkbox"><input type="checkbox" v-model="statics" :disabled="drawer"> static batching for the wall (not with the GPU Resident Drawer)</label>
      <p class="small muted mt">Each shape is an object: its colour is its material, its shape its mesh, and the number under it is the draw call that draws it. Stone and Wood use the Lit shader, Grass and Leaves Simple Lit, Glow and Water Unlit, and the bottom row is a wall that never moves. The strip lists the draw calls in order. A tall red mark is a SetPass call, where the GPU switches to another shader; a short mark is an upload of material properties, which the SRP Batcher avoids by keeping every material on the GPU. Sorting leaves three SetPass calls, the GPU Resident Drawer draws each pair of mesh and material in one call, and static batching draws the wall as one mesh. The model is simplified: Unity sorts opaque objects itself, partly by shader and partly from front to back.</p>
    </div>`
  };

  // 28 ---------- What the camera skips: its view, the far plane, a distance for small props, walls, and levels of detail ----------
  // A map seen from above, 112 by 54 metres at 5 pixels a metre. The camera's view is a wedge cut off by a flat far plane,
  // as in Unity. Trees are 8 metres tall and pick their level from the share of the screen's height they fill, by the
  // lesson's formula. An object counts as hidden behind the walls when the lines to its centre and to its two sides all
  // cross a wall: a simplified test, where Unity's baked data works with cells.
  const CU = { W: 560, H: 300, px: 5, mapH: 270, aspect: 16 / 9, propCull: 25, size: 8, propTris: 200,
    levels: [{ share: 0.4, tris: 5000 }, { share: 0.15, tris: 1200 }, { share: 0.01, tris: 2 }] };
  const CU_WALLS = [[24, 10, 3, 20], [42, 34, 18, 3], [62, 6, 3, 18], [80, 36, 20, 3], [40, 2, 14, 3], [96, 12, 3, 16]];  // x, z, width, depth in metres
  const cuInWall = (x, z, m) => CU_WALLS.some(([wx, wz, ww, wd]) => x > wx - m && x < wx + ww + m && z > wz - m && z < wz + wd + m);
  function cullObjects() {
    const rnd = MLA.util.seededRng(11), out = [];
    for (let tries = 0; out.length < 44 && tries < 5000; tries++) {
      const tree = out.length < 30, r = tree ? 1.5 : 0.6, x = 3 + rnd() * 106, z = 3 + rnd() * 48;
      if (cuInWall(x, z, r + 1) || Math.hypot(x - 8, z - 27) < 5 || out.some(o => Math.hypot(o.x - x, o.z - z) < o.r + r + 2.5)) continue;
      out.push({ x, z, r, tree });
    }
    return out;
  }
  function cuBlocked(x0, z0, x1, z1) {                  // does the line from (x0, z0) to (x1, z1) cross a wall?
    return CU_WALLS.some(([wx, wz, ww, wd]) => {
      let t0 = 0, t1 = 1;
      const p = [x0 - x1, x1 - x0, z0 - z1, z1 - z0], q = [x0 - wx, wx + ww - x0, z0 - wz, wz + wd - z0];
      for (let i = 0; i < 4; i++) {
        if (p[i] === 0) { if (q[i] < 0) return false; continue; }
        const t = q[i] / p[i];
        if (p[i] < 0) { if (t > t1) return false; if (t > t0) t0 = t; } else { if (t < t0) return false; if (t < t1) t1 = t; }
      }
      return true;
    });
  }
  C['demo-culling-view'] = {
    mixins: [redrawOnChange],
    data() { return { x: 8, z: 27, turn: 0, fov: 60, far: 100, occlusion: false, lod: false, layer: false, dragging: false }; },
    computed: {
      objs() { return cullObjects(); },
      half() { return Math.atan(Math.tan(this.fov * Math.PI / 360) * CU.aspect); },     // half the horizontal field of view
      rings() { return CU.levels.slice(0, 2).map(l => CU.size * 0.5 / (l.share * Math.tan(this.fov * Math.PI / 360))); },
      states() {
        const a = this.turn * Math.PI / 180, fx = Math.cos(a), fz = Math.sin(a), sh = Math.sin(this.half), ch = Math.cos(this.half);
        return this.objs.map(o => {
          const dx = o.x - this.x, dz = o.z - this.z, ahead = dx * fx + dz * fz, side = -dx * fz + dz * fx;
          if (-ahead * sh + side * ch > o.r || -ahead * sh - side * ch > o.r) return 'view';
          if (ahead - o.r > this.far || (this.layer && !o.tree && ahead - o.r > CU.propCull)) return 'far';
          if (this.occlusion) {
            const d = Math.hypot(dx, dz), px = -dz / d * o.r, pz = dx / d * o.r;
            if (cuBlocked(this.x, this.z, o.x, o.z) && cuBlocked(this.x, this.z, o.x + px, o.z + pz) && cuBlocked(this.x, this.z, o.x - px, o.z - pz)) return 'wall';
          }
          if (!o.tree || !this.lod) return 0;
          const h = CU.size * 0.5 / (Math.hypot(dx, dz) * Math.tan(this.fov * Math.PI / 360));
          const level = CU.levels.findIndex(l => h >= l.share);
          return level < 0 ? 'far' : level;
        });
      },
      counts() {
        const n = { drawn: 0, view: 0, far: 0, wall: 0, tris: 0 };
        this.states.forEach((s, i) => {
          if (typeof s === 'number') { n.drawn++; n.tris += this.objs[i].tree ? CU.levels[s].tris : CU.propTris; } else n[s]++;
        });
        return n;
      },
      readout() {
        const n = this.counts;
        return 'Drawn ' + n.drawn + ' of ' + this.objs.length + ' · outside the view ' + n.view + ' · too far ' + n.far + ' · behind walls ' + n.wall + ' · ' + n.tris.toLocaleString('en') + ' triangles';
      },
      label() {
        const n = this.counts;
        return 'A map seen from above, with six walls, 30 trees and 14 small props. The camera stands at ' + Math.round(this.x) + ', ' + Math.round(this.z) + ' metres and faces ' + this.turn +
          ' degrees, with a field of view of ' + this.fov + ' degrees and the far plane at ' + this.far + ' metres. ' + n.drawn + ' objects are drawn, ' + n.view + ' are outside the view, ' +
          n.far + ' are too far away and ' + n.wall + ' are hidden behind walls: ' + n.tris.toLocaleString('en') + ' triangles.' +
          (this.lod ? ' Trees nearer than ' + Math.round(this.rings[0]) + ' metres draw LOD 0, those nearer than ' + Math.round(this.rings[1]) + ' metres LOD 1, and the rest a picture.' : '');
      }
    },
    methods: {
      setFrom(e) {
        const [px, py] = canvasPoint(this.$refs.cv, e, CU.W, CU.H), x = px / CU.px, z = py / CU.px;
        if (x < 1 || x > CU.W / CU.px - 1 || z < 1 || z > CU.mapH / CU.px - 1 || cuInWall(x, z, 0.5)) return;
        this.x = Math.round(x * 10) / 10; this.z = Math.round(z * 10) / 10;
      },
      down(e) { this.dragging = true; if (e.target.setPointerCapture) e.target.setPointerCapture(e.pointerId); this.setFrom(e); },
      move(e) { if (this.dragging) this.setFrom(e); },
      up() { this.dragging = false; },
      draw() {
        const cv = this.$refs.cv; if (!cv) return;
        const ctx = setup(cv, CU.W, CU.H), P = palette(), s = CU.px, cx = this.x * s, cz = this.z * s;
        const a = this.turn * Math.PI / 180, fx = Math.cos(a), fz = Math.sin(a), w = this.far * Math.tan(this.half);
        const levelCol = [P.accent, P.green, P.amber];
        ctx.fillStyle = P.panel; ctx.fillRect(0, 0, CU.W, CU.mapH);
        ctx.save(); ctx.beginPath(); ctx.rect(0, 0, CU.W, CU.mapH); ctx.clip();
        // the camera's view, cut off by the far plane
        ctx.beginPath(); ctx.moveTo(cx, cz);
        ctx.lineTo((this.x + this.far * fx - w * fz) * s, (this.z + this.far * fz + w * fx) * s);
        ctx.lineTo((this.x + this.far * fx + w * fz) * s, (this.z + this.far * fz - w * fx) * s); ctx.closePath();
        ctx.globalAlpha = 0.14; ctx.fillStyle = P.accent; ctx.fill(); ctx.globalAlpha = 1;
        ctx.strokeStyle = P.accent; ctx.lineWidth = 1.5; ctx.stroke();
        // the distances at which a tree changes level, and the one where small props stop
        ctx.setLineDash([4, 4]); ctx.lineWidth = 1;
        if (this.lod) this.rings.forEach(r => { ctx.strokeStyle = P.dim; ctx.beginPath(); ctx.arc(cx, cz, r * s, 0, 2 * Math.PI); ctx.stroke(); });
        if (this.layer) {
          const k = CU.propCull, half = k * Math.tan(this.half);
          ctx.strokeStyle = P.purple; ctx.beginPath();
          ctx.moveTo((this.x + k * fx - half * fz) * s, (this.z + k * fz + half * fx) * s); ctx.lineTo((this.x + k * fx + half * fz) * s, (this.z + k * fz - half * fx) * s); ctx.stroke();
        }
        ctx.setLineDash([]);
        ctx.fillStyle = P.muted; CU_WALLS.forEach(([x, z, ww, wd]) => ctx.fillRect(x * s, z * s, ww * s, wd * s));
        this.objs.forEach((o, i) => {
          const st = this.states[i], ox = o.x * s, oz = o.z * s, rr = o.r * s;
          ctx.beginPath();
          if (o.tree) ctx.arc(ox, oz, rr, 0, 2 * Math.PI); else ctx.rect(ox - rr, oz - rr, 2 * rr, 2 * rr);
          if (typeof st === 'number') { ctx.fillStyle = o.tree ? levelCol[st] : P.text; ctx.fill(); ctx.strokeStyle = P.text; ctx.lineWidth = 1; ctx.stroke(); }
          else if (st === 'wall') { ctx.setLineDash([3, 2]); ctx.strokeStyle = P.red; ctx.lineWidth = 1.5; ctx.stroke(); ctx.setLineDash([]); }
          else { ctx.strokeStyle = P.dim; ctx.lineWidth = 1; ctx.stroke(); }
        });
        ctx.restore();
        dot(ctx, cx, cz, 5, P.text);
        ctx.strokeStyle = P.text; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx, cz); ctx.lineTo(cx + 12 * fx, cz + 12 * fz); ctx.stroke();
        // the key
        const ky = 286, key = this.lod ? [['LOD 0', P.accent], ['LOD 1', P.green], ['LOD 2: a picture', P.amber]] : [['drawn in full', P.accent]];
        let kx = 8;
        key.forEach(([t, col]) => { dot(ctx, kx + 6, ky, 6, col, P.text); tag(ctx, P, t, kx + 16, ky, P.text, 'left', 12); kx += 24 + ctx.measureText(t).width; });
        ctx.beginPath(); ctx.rect(kx, ky - 4, 8, 8); ctx.fillStyle = P.text; ctx.fill(); tag(ctx, P, 'small prop', kx + 13, ky, P.text, 'left', 12); kx += 24 + ctx.measureText('small prop').width;
        ctx.beginPath(); ctx.arc(kx + 6, ky, 6, 0, 2 * Math.PI); ctx.strokeStyle = P.dim; ctx.lineWidth = 1; ctx.stroke(); tag(ctx, P, 'skipped', kx + 16, ky, P.text, 'left', 12); kx += 24 + ctx.measureText('skipped').width;
        ctx.beginPath(); ctx.arc(kx + 6, ky, 6, 0, 2 * Math.PI); ctx.setLineDash([3, 2]); ctx.strokeStyle = P.red; ctx.lineWidth = 1.5; ctx.stroke(); ctx.setLineDash([]);
        tag(ctx, P, 'behind a wall', kx + 16, ky, P.text, 'left', 12);
      }
    },
    template: `
    <div class="card demo-card">
      <div class="small muted">{{ readout }}</div>
      <canvas ref="cv" class="demo-canvas draggable" role="img" :aria-label="label" @pointerdown="down" @pointermove="move" @pointerup="up" @pointercancel="up"></canvas>
      <div class="demo-controls">
        <label>Turn <b>{{ turn }}°</b><input type="range" min="0" max="359" step="1" v-model.number="turn"></label>
        <label>Field of View <b>{{ fov }}°</b><input type="range" min="30" max="90" step="1" v-model.number="fov"></label>
        <label>Far plane <b>{{ far }} m</b><input type="range" min="20" max="120" step="1" v-model.number="far"></label>
      </div>
      <label class="checkbox"><input type="checkbox" v-model="occlusion"> occlusion culling: skip what the walls hide</label>
      <label class="checkbox"><input type="checkbox" v-model="lod"> levels of detail for the trees</label>
      <label class="checkbox"><input type="checkbox" v-model="layer"> small props stop at 25 m, a distance for their layer</label>
      <p class="small muted mt">Drag on the map to move the camera, the dot with a short line for the way it faces. The shaded wedge is what it sees: everything outside it is skipped by frustum culling, which is always on. The dark blocks are walls that never move. A tree drawn with levels of detail changes level at the dashed rings, where it fills 40% and then 15% of the screen's height; a narrower Field of View, which magnifies, moves the rings out. The count of triangles is what the GPU draws for the objects shown: 5,000 for a tree in full detail, 1,200 at LOD 1, 2 for a picture, and 200 for a small prop.</p>
    </div>`
  };

  // 29 ---------- A crowd that looks for its neighbours: every pair against a grid whose cells are as wide as the radius ----------
  // An arena of 56 by 28 metres at 10 pixels a metre. Agents walk at 2 to 4 metres a second and turn a little at random.
  // The grid checks each agent against the others in its own cell and the eight around it, counting each pair once, and
  // finds exactly the pairs that checking every pair would, because no cell is narrower than the radius.
  const SG = { W: 560, H: 280, px: 10 };
  function sgCrowd(n) {
    const rnd = MLA.util.seededRng(7);
    return Array.from({ length: n }, () => {
      const a = rnd() * 2 * Math.PI, v = 2 + rnd() * 2;
      return { x: 1 + rnd() * 54, y: 1 + rnd() * 26, vx: Math.cos(a) * v, vy: Math.sin(a) * v, seed: rnd() * 1000 };
    });
  }
  function sgCheck(agents, r) {
    const cols = Math.ceil(56 / r), rows = Math.ceil(28 / r), cells = new Map(), pairs = [];
    agents.forEach((a, i) => {
      const k = Math.min(cols - 1, Math.floor(a.x / r)) + Math.min(rows - 1, Math.floor(a.y / r)) * cols;
      if (!cells.has(k)) cells.set(k, []);
      cells.get(k).push(i);
    });
    let checks = 0;
    agents.forEach((a, i) => {
      const cx = Math.min(cols - 1, Math.floor(a.x / r)), cy = Math.min(rows - 1, Math.floor(a.y / r));
      for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) {
        const x = cx + dx, y = cy + dy;
        if (x < 0 || y < 0 || x >= cols || y >= rows) continue;
        for (const j of cells.get(x + y * cols) || []) {
          if (j <= i) continue;
          checks++;
          if (Math.hypot(agents[j].x - a.x, agents[j].y - a.y) <= r) pairs.push([i, j]);
        }
      }
    });
    return { checks, pairs, cols, rows };
  }
  C['demo-spatial-grid'] = {
    data() { return { count: 200, radius: 4, grid: true, playing: false, stats: { every: 0, checks: 0, pairs: 0 } }; },
    computed: {
      readout() { const s = this.stats; return this.count + ' agents · every pair: ' + s.every.toLocaleString('en') + ' checks · the grid: ' + s.checks.toLocaleString('en') + ' checks · ' + s.pairs + ' pairs within ' + this.radius + ' m'; },
      label() {
        const s = this.stats;
        return 'An arena seen from above, 56 by 28 metres, with ' + this.count + ' agents walking about. Each looks for the others within ' + this.radius + ' metres. Checking every pair takes ' +
          s.every.toLocaleString('en') + ' checks; a grid of ' + this.radius + '-metre cells takes ' + s.checks.toLocaleString('en') + ' and finds the same ' + s.pairs + ' pairs.';
      }
    },
    watch: { count() { this._agents = sgCrowd(this.count); this.redraw(); }, radius: 'redraw', grid: 'redraw' },
    mounted() {
      this._agents = sgCrowd(this.count); this._t = 0;
      this.$nextTick(() => { this.redraw(); if (!reduceMotion()) this.toggle(); });
    },
    beforeUnmount() { this.stop(); },
    methods: {
      toggle() {
        if (this.playing) { this.stop(); return; }
        if (typeof global.requestAnimationFrame !== 'function') return;
        this.playing = true;
        let last = performance.now();
        const loop = t => { this.tick(Math.min(0.05, Math.max(0, (t - last) / 1000))); last = t; this._raf = requestAnimationFrame(loop); };
        this._raf = requestAnimationFrame(loop);
      },
      stop() { if (this._raf) cancelAnimationFrame(this._raf); this._raf = 0; this.playing = false; },
      step() { this.stop(); this.tick(1 / 30); },
      tick(dt) {
        this._t += dt;
        for (const a of this._agents) {
          const turn = Math.sin(this._t * 0.9 + a.seed) * 0.8 * dt, c = Math.cos(turn), s = Math.sin(turn);
          [a.vx, a.vy] = [a.vx * c - a.vy * s, a.vx * s + a.vy * c];
          a.x += a.vx * dt; a.y += a.vy * dt;
          if (a.x < 0.3 || a.x > 55.7) { a.vx = -a.vx; a.x = Math.min(55.7, Math.max(0.3, a.x)); }
          if (a.y < 0.3 || a.y > 27.7) { a.vy = -a.vy; a.y = Math.min(27.7, Math.max(0.3, a.y)); }
        }
        this.redraw();
      },
      redraw() {
        const cv = this.$refs.cv; if (!cv || !this._agents) return;
        const A = this._agents, r = this.radius, s = SG.px, res = sgCheck(A, r), n = A.length;
        this.stats = { every: n * (n - 1) / 2, checks: res.checks, pairs: res.pairs.length };
        const ctx = setup(cv, SG.W, SG.H), P = palette();
        ctx.fillStyle = P.panel; ctx.fillRect(0, 0, SG.W, SG.H);
        const me = A[0], cx = Math.min(res.cols - 1, Math.floor(me.x / r)), cy = Math.min(res.rows - 1, Math.floor(me.y / r));
        if (this.grid) {
          ctx.globalAlpha = 0.16; ctx.fillStyle = P.accent;
          ctx.fillRect((cx - 1) * r * s, (cy - 1) * r * s, 3 * r * s, 3 * r * s); ctx.globalAlpha = 1;
          ctx.strokeStyle = P.border; ctx.lineWidth = 1; ctx.beginPath();
          for (let x = 1; x < res.cols; x++) { ctx.moveTo(x * r * s + 0.5, 0); ctx.lineTo(x * r * s + 0.5, SG.H); }
          for (let y = 1; y < res.rows; y++) { ctx.moveTo(0, y * r * s + 0.5); ctx.lineTo(SG.W, y * r * s + 0.5); }
          ctx.stroke();
        }
        ctx.lineWidth = 1; ctx.strokeStyle = P.dim; ctx.beginPath();
        for (const [i, j] of res.pairs) if (i !== 0) { ctx.moveTo(A[i].x * s, A[i].y * s); ctx.lineTo(A[j].x * s, A[j].y * s); }
        ctx.stroke();
        ctx.setLineDash([4, 3]); ctx.strokeStyle = P.accent; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(me.x * s, me.y * s, r * s, 0, 2 * Math.PI); ctx.stroke(); ctx.setLineDash([]);
        ctx.lineWidth = 2; ctx.beginPath();
        for (const [i, j] of res.pairs) if (i === 0) { ctx.moveTo(me.x * s, me.y * s); ctx.lineTo(A[j].x * s, A[j].y * s); }
        ctx.stroke();
        A.forEach((a, i) => { if (i) dot(ctx, a.x * s, a.y * s, 2.5, P.text); });
        dot(ctx, me.x * s, me.y * s, 5, P.accent, P.text);
      }
    },
    template: `
    <div class="card demo-card">
      <div class="small muted">{{ readout }}</div>
      <canvas ref="cv" class="demo-canvas" role="img" :aria-label="label"></canvas>
      <div class="demo-controls">
        <label>Agents <b>{{ count }}</b><input type="range" min="20" max="600" step="10" v-model.number="count"></label>
        <label>Radius and cell size <b>{{ radius }} m</b><input type="range" min="2" max="8" step="1" v-model.number="radius"></label>
      </div>
      <label class="checkbox"><input type="checkbox" v-model="grid"> show the grid</label>
      <div class="btn-row"><button class="btn sm ghost" @click="toggle">{{ playing ? 'Pause' : 'Play' }}</button><button class="btn sm ghost" @click="step">One frame</button></div>
      <p class="small muted mt">Each dot is an agent looking for the others within the radius, and each line joins two that are near enough. The large dot looks only in the shaded block: its own cell and the eight around it. Every agent does the same, so the grid finds the same pairs as checking every pair, with far fewer checks. Checking every pair grows with the square of the crowd. The grid's checks grow with the crowd and with how full each cell is: smaller cells mean fewer checks each, but more cells to keep up to date.</p>
    </div>`
  };
})(typeof globalThis !== 'undefined' ? globalThis : window);
