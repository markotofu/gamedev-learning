/* The canvas kit shared by the lesson demos (MLA.demoKit), and <mla-demo name="...">, which dispatches to demo-<name>.
 * The course's demos are in js/views/demos-game.js. */
(function (global) {
  const MLA = global.MLA;
  MLA.components = MLA.components || {};
  const C = MLA.components;

  // ---------- small canvas helpers ----------
  function palette() {
    const cs = getComputedStyle(document.documentElement); const g = n => cs.getPropertyValue(n).trim();
    return { text: g('--text'), muted: g('--muted'), dim: g('--dim'), border: g('--border'), accent: g('--accent'), accent2: g('--accent2'), green: g('--green'), red: g('--red'), amber: g('--amber'), purple: g('--purple'), cyan: g('--cyan'), pink: g('--pink'), panel: g('--panel2'), bg: g('--bg2') };
  }
  function setup(cv, w, h) {
    const dpr = Math.min(2, global.devicePixelRatio || 1);
    if (cv.width !== w * dpr || cv.height !== h * dpr) { cv.width = w * dpr; cv.height = h * dpr; }
    const ctx = cv.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
    return ctx;
  }
  function frame(ctx, W, H, xr, yr, P, opts) {
    opts = opts || {};
    const pad = { l: 38, r: 12, t: 12, b: 26 };
    const X = x => pad.l + (x - xr[0]) / (xr[1] - xr[0]) * (W - pad.l - pad.r);
    const Y = y => H - pad.b - (y - yr[0]) / (yr[1] - yr[0]) * (H - pad.t - pad.b);
    const inv = (px, py) => [xr[0] + (px - pad.l) / (W - pad.l - pad.r) * (xr[1] - xr[0]), yr[0] + (H - pad.b - py) / (H - pad.t - pad.b) * (yr[1] - yr[0])];
    ctx.strokeStyle = P.border; ctx.lineWidth = 1; ctx.font = '11px system-ui, sans-serif'; ctx.fillStyle = P.muted;
    const ticks = (a, b, n) => { const out = []; const step = niceStep((b - a) / n); for (let v = Math.ceil(a / step) * step; v <= b + 1e-9; v += step) out.push(+v.toFixed(6)); return out; };
    for (const v of ticks(xr[0], xr[1], opts.xt || 6)) { ctx.globalAlpha = 0.5; ctx.beginPath(); ctx.moveTo(X(v), pad.t); ctx.lineTo(X(v), H - pad.b); ctx.stroke(); ctx.globalAlpha = 1; ctx.textAlign = 'center'; ctx.fillText(fmt(v), X(v), H - 8); }
    for (const v of ticks(yr[0], yr[1], opts.yt || 4)) { ctx.globalAlpha = 0.5; ctx.beginPath(); ctx.moveTo(pad.l, Y(v)); ctx.lineTo(W - pad.r, Y(v)); ctx.stroke(); ctx.globalAlpha = 1; ctx.textAlign = 'right'; ctx.fillText(fmt(v), pad.l - 5, Y(v) + 4); }
    if (opts.axes !== false) { ctx.strokeStyle = P.dim; ctx.lineWidth = 1.2; if (xr[0] < 0 && xr[1] > 0) { ctx.beginPath(); ctx.moveTo(X(0), pad.t); ctx.lineTo(X(0), H - pad.b); ctx.stroke(); } if (yr[0] < 0 && yr[1] > 0) { ctx.beginPath(); ctx.moveTo(pad.l, Y(0)); ctx.lineTo(W - pad.r, Y(0)); ctx.stroke(); } }
    return { X, Y, inv, pad };
  }
  function niceStep(raw) { const p = Math.pow(10, Math.floor(Math.log10(raw))); const f = raw / p; return (f < 1.5 ? 1 : f < 3 ? 2 : f < 7 ? 5 : 10) * p; }
  function fmt(v) { return Math.abs(v) >= 100 ? v.toFixed(0) : Math.abs(v) >= 10 ? v.toFixed(0) : (+v.toFixed(2)).toString(); }
  function curve(ctx, f, xr, T, color, width, dash) {
    ctx.strokeStyle = color; ctx.lineWidth = width || 2; ctx.setLineDash(dash || []); ctx.beginPath();
    const n = 240; for (let i = 0; i <= n; i++) { const x = xr[0] + (xr[1] - xr[0]) * i / n; const y = f(x); if (!isFinite(y)) continue; i ? ctx.lineTo(T.X(x), T.Y(y)) : ctx.moveTo(T.X(x), T.Y(y)); }
    ctx.stroke(); ctx.setLineDash([]);
  }
  function dot(ctx, x, y, r, fill, stroke) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1.5; ctx.stroke(); } }
  function gauss(rng) { let u = 0, v = 0; while (u === 0) u = rng(); while (v === 0) v = rng(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
  function canvasPoint(cv, e, W, H) { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; }
  function softmax(xs) { const m = Math.max(...xs); const e = xs.map(x => Math.exp(x - m)); const s = e.reduce((a, b) => a + b, 0); return e.map(x => x / s); }
  const redrawOnChange = { mounted() { this.$nextTick(() => this.draw()); this.$watch(() => JSON.stringify(this.$data), () => this.$nextTick(() => this.draw())); } };
  // Keyboard access for plots that take clicks. The canvas is focusable: the arrow keys move a cross-hair (Shift moves
  // it further) and Enter or Space acts at the cross-hair exactly as a click there would. `act(px, py)` returns a
  // sentence, and `said` feeds a polite live region so that screen readers hear where the cross-hair is and what
  // happened. A component can define `kbDescribe(x, y)` (data coordinates) to say more about the cross-hair's position.
  const kbCursor = {
    data() { return { kb: null, said: '' }; },
    methods: {
      kbKey(e, W, H, act) {
        const s = e.shiftKey ? 40 : 10;
        const d = { ArrowLeft: [-s, 0], ArrowRight: [s, 0], ArrowUp: [0, -s], ArrowDown: [0, s] }[e.key];
        const c = this.kb || [W / 2, H / 2];
        if (d) {
          e.preventDefault();
          this.kb = [Math.min(W - 6, Math.max(6, c[0] + d[0])), Math.min(H - 6, Math.max(6, c[1] + d[1]))];
          if (this._T) { const [x, y] = this._T.inv(this.kb[0], this.kb[1]); this.said = this.kbDescribe ? this.kbDescribe(x, y) : 'Cross-hair at x ' + x.toFixed(1) + ', y ' + y.toFixed(1) + '.'; }
        } else if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault(); this.kb = c; this.said = act(c[0], c[1]) || '';
        }
      },
      kbBlur() { this.kb = null; },
      kbDraw(ctx, P) {
        if (!this.kb) return; const [x, y] = this.kb;
        ctx.strokeStyle = P.text; ctx.lineWidth = 1.5; ctx.setLineDash([]); ctx.beginPath();
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { ctx.moveTo(x + 4 * dx, y + 4 * dy); ctx.lineTo(x + 11 * dx, y + 11 * dy); }
        ctx.stroke();
      }
    }
  };
  // Shared with js/views/demos-game.js
  MLA.demoKit = { palette, setup, frame, curve, dot, gauss, canvasPoint, softmax, redrawOnChange, kbCursor, niceStep, fmt };

  // Screen readers: every canvas gets a text alternative (what it draws), and after a slider, button, click or key
  // changes the demo, its readout lines (the small text that reports the numbers) are announced once they settle.
  // Text alternatives by demo name, for canvases that do not set their own aria-label (the course's demos set theirs).
  const DESCRIBE = {};
  C['mla-demo'] = { props: { name: String },
    data() { return { said: '' }; },
    computed: { comp() { return C['demo-' + this.name] ? 'demo-' + this.name : null; } },
    mounted() {
      if (!this.$el || !this.$el.querySelectorAll) return;
      this.$el.querySelectorAll('canvas:not([aria-label])').forEach(cv => {
        cv.setAttribute('role', 'img');
        cv.setAttribute('aria-label', (DESCRIBE[this.name] || 'An interactive chart.') + ' The text below it reports the current values.');
      });
    },
    beforeUnmount() { clearTimeout(this._t); },
    methods: {
      changed() {
        clearTimeout(this._t);
        this._t = setTimeout(() => {
          if (!this.$el || !this.$el.querySelectorAll) return;
          const els = [...this.$el.querySelectorAll('.demo-status, .small.muted, .feedback, p.small')].filter(e => !e.closest('label, button, .sr-only'));
          const read = els.slice(0, 1).concat(els.slice(1).filter(e => e.classList.contains('feedback') || e.classList.contains('demo-status')));   // the numbers line and any verdict
          const text = read.map(e => e.textContent.replace(/\s+/g, ' ').trim()).filter(Boolean).join('. ').slice(0, 400);
          if (text && text !== this._last) { this._last = text; this.said = text; }
        }, 700);
      }
    },
    template: `<div class="demo" @input="changed" @change="changed" @click="changed" @keyup="changed"><component v-if="comp" :is="comp" /><div v-else class="callout warn">Unknown demo: {{ name }}</div><p class="sr-only" aria-live="polite">{{ said }}</p></div>` };

})(typeof globalThis !== 'undefined' ? globalThis : window);
