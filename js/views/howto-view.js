/* How do I…? (#/howto): the task index of js/data/howto.js. Typing filters the tasks by their title, keywords, ways and
 * Unity API names; the kind-of-game filter (shared with the map's Goals view) hides tasks and ways for the other kind of
 * game. ?task=<id> opens one task and scrolls to it, which is where the search (Ctrl+K) sends its How to results. */
(function (global) {
  const MLA = global.MLA;
  MLA.components = MLA.components || {};
  const lower = s => String(s || '').toLowerCase();
  const DIMS = { both: '2D and 3D', '2d': '2D', '3d': '3D' };

  MLA.components['view-howto'] = {
    props: { route: Object },
    data() {
      const open = {}, t = this.route && this.route.query && this.route.query.task;
      if (t) open[t] = true;
      return { state: MLA.store.state, q: '', open };
    },
    mounted() { const t = this.route && this.route.query && this.route.query.task; if (t) this.$nextTick(() => this.scrollTo(t)); },
    computed: {
      dimFilter: { get() { return this.state.profile.dimFilter || 'all'; }, set(v) { this.state.profile.dimFilter = v; } },
      tasks() {
        const words = lower(this.q).split(/\s+/).filter(Boolean), f = this.dimFilter;
        return (MLA.data.howto || []).filter(t => f === 'all' || t.dims === 'both' || t.dims === f).map(t => {
          const ways = t.ways.filter(w => !w.dims || f === 'all' || w.dims === f)
            .map(w => Object.assign({}, w, { links: (w.see || []).map(s => this.link(s)).filter(Boolean) }));
          const hay = lower([t.title, t.intro, (t.keywords || []).join(' '), ways.map(w => [w.name, w.when, w.how, (w.api || []).join(' ')].join(' ')).join(' ')].join(' '));
          return { t, ways, hit: words.every(w => hay.includes(w)) };
        }).filter(x => x.hit && x.ways.length);
      },
      groups() { return (MLA.data.howtoGroups || []).map(g => ({ g, items: this.tasks.filter(x => x.t.group === g) })).filter(x => x.items.length); },
      searching() { return !!this.q.trim(); }
    },
    methods: {
      go(p) { MLA.router.navigate(p); },
      dimLabel(d) { return DIMS[d] || DIMS.both; },
      toggle(id) { this.open[id] = !this.open[id]; },
      isOpen(id) { return this.searching || !!this.open[id]; },
      // [lesson id, section title] or ['problem', problem id] -> where the link goes and what it says
      link(s) {
        const P = MLA.progress;
        if (s[0] === 'problem') { const p = P.problem(s[1]); return p ? { route: '/problem/' + p.id, label: p.title, sub: 'Practice problem', status: null } : null; }
        const c = P.concept(s[0]); if (!c) return null;
        const sec = (c.sections || []).find(x => x.title === s[1]);
        return { route: '/concept/' + c.id + (sec ? '?s=' + sec.id : ''), label: s[1], sub: c.title, status: P.status(c.id) };
      },
      taskTitle(id) { const t = (MLA.data.howto || []).find(x => x.id === id); return t ? t.title : id; },
      openTask(id) { this.q = ''; this.open[id] = true; this.$nextTick(() => this.scrollTo(id)); },
      scrollTo(id) { const el = document.getElementById('howto-' + id); if (el && el.scrollIntoView) el.scrollIntoView({ block: 'start' }); },
      expandAll(on) { for (const x of this.tasks) this.open[x.t.id] = on; }
    },
    template: `
    <div class="stack howto">
      <section-head title="How do I…?" sub="Find the lessons for one specific thing you want to make. Each task lists the common ways to do it, when to pick each one, and where the course teaches it." />
      <div class="card howto-tools">
        <label class="howto-search"><mla-icon name="search" :size="16"/><input type="search" v-model="q" placeholder="Try: jump, sword, hitbox, camera, save" aria-label="Search the tasks"></label>
        <div class="row between howto-tools-row">
          <div class="pills" role="group" aria-label="Kind of game"><button :class="{active: dimFilter==='all'}" @click="dimFilter='all'">Any game</button><button :class="{active: dimFilter==='2d'}" @click="dimFilter='2d'">2D games</button><button :class="{active: dimFilter==='3d'}" @click="dimFilter='3d'">3D games</button></div>
          <div v-if="!searching" class="btn-row"><button class="btn xs ghost" @click="expandAll(true)">Open every task</button><button class="btn xs ghost" @click="expandAll(false)">Close them all</button></div>
        </div>
      </div>
      <div v-if="!groups.length" class="empty">Nothing here matches “{{ q }}”. Try a shorter word, or search every lesson with Ctrl+K. <button class="btn xs" @click="q=''">Show every task</button></div>
      <section v-for="grp in groups" :key="grp.g" class="howto-group">
        <h2 class="howto-group-title">{{ grp.g }}</h2>
        <div v-for="x in grp.items" :key="x.t.id" :id="'howto-' + x.t.id" class="card howto-task" :class="{open: isOpen(x.t.id)}">
          <button class="howto-head" :aria-expanded="isOpen(x.t.id) ? 'true' : 'false'" @click="toggle(x.t.id)">
            <span class="howto-title">{{ x.t.title }}</span>
            <span class="howto-chips"><span v-if="x.t.dims !== 'both'" class="chip tiny dim-chip">{{ dimLabel(x.t.dims) }}</span><span class="chip tiny">{{ x.ways.length }} {{ x.ways.length === 1 ? 'way' : 'ways' }}</span><mla-icon :name="isOpen(x.t.id) ? 'chevronDown' : 'chevron'" :size="16"/></span>
          </button>
          <div v-if="isOpen(x.t.id)" class="howto-body">
            <p class="small muted"><mla-md :src="x.t.intro" inline /></p>
            <ol class="howto-ways">
              <li v-for="w in x.ways" :key="w.name">
                <div class="howto-way-name"><b>{{ w.name }}</b><span v-if="w.dims" class="chip tiny dim-chip">{{ dimLabel(w.dims) }}</span></div>
                <div v-if="w.when" class="small"><span class="muted">Best for:</span> {{ w.when }}</div>
                <div v-if="w.how" class="small howto-how"><mla-md :src="w.how" inline /></div>
                <div v-if="w.api && w.api.length" class="howto-api"><code v-for="a in w.api" :key="a">{{ a }}</code></div>
                <div v-if="w.links.length" class="howto-links"><span class="tiny dim upper">Learn it in</span>
                  <a v-for="l in w.links" :key="l.route + l.label" class="chip clickable howto-link" :href="'#' + l.route" @click.prevent="go(l.route)"><status-dot v-if="l.status" :status="l.status" :size="14"/><span><b>{{ l.label }}</b> <span class="tiny dim">{{ l.sub }}</span></span></a>
                </div>
              </li>
            </ol>
            <div v-if="x.t.related && x.t.related.length" class="howto-related small"><span class="muted">See also:</span> <a v-for="r in x.t.related" :key="r" href="#" @click.prevent="openTask(r)">{{ taskTitle(r) }}</a></div>
          </div>
        </div>
      </section>
    </div>`
  };
})(typeof globalThis !== 'undefined' ? globalThis : window);
