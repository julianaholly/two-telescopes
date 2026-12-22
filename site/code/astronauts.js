/* The visitor's cursor is a little astronaut. Other people here at the same moment appear as astronauts too.
   This file stands alone: it only reads the ruler position and which view is open. */
const $ = s => document.querySelector(s), clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, preview = new URLSearchParams(location.search).has('preview');
const SUITS = ['#8fd3ff', '#ff9fb2', '#b7f0a8', '#d3b4ff', '#ffb27a', '#7fe8dc'];

/* The fist is at 0,0: that is the exact point that clicks */
const art = suit => `<svg viewBox="-34 -6 40 60" width="40" height="60" aria-hidden="true"><g stroke-linecap="round" fill="none">
<g class="puff"><ellipse cx="-14" cy="53" rx="2" ry="4" fill="#ffd9a0"/><ellipse cx="-4.5" cy="52" rx="2" ry="4" fill="#ffd9a0"/></g>
<rect x="-18.5" y="24" width="18.5" height="14" rx="4" fill="#8e9ab3"/>
<g class="legs"><path d="M-12.6 37L-13.8 46" stroke="#e3e8f2" stroke-width="5.6"/><path d="M-6 37L-4.8 45" stroke="#f4f6fb" stroke-width="5.6"/><path d="M-13.8 46.4v.4M-4.8 45.4v.4" stroke="${suit}" stroke-width="5.6"/></g>
<path d="M-15.5 28L-21 34.5" stroke="#e3e8f2" stroke-width="5"/>
<rect x="-16.4" y="23" width="14.2" height="16" rx="5" fill="#fff"/><rect x="-13" y="29.4" width="7.4" height="4.4" rx="1.4" fill="${suit}"/>
<path d="M-3.4 27.5Q.6 20 .1 8" stroke="#f4f6fb" stroke-width="4.8"/><path d="M.05 4.6L0 2.4" stroke="${suit}" stroke-width="4.8"/>
<circle cx="-9.4" cy="16.6" r="8.6" fill="#fff"/><ellipse class="visor" cx="-9.6" cy="17" rx="6.3" ry="5.3" fill="#14264f"/><path d="M-13.4 15.4q1-2 3-2.4" stroke="#fff" stroke-width="1.5" opacity=".9"/></g></svg>`;

const css = document.createElement('style');
css.textContent = `.astro{position:fixed;left:0;top:0;pointer-events:none;will-change:transform}
.astro svg{position:absolute;left:-34px;top:-6px;overflow:visible;transform-origin:34px 6px;filter:drop-shadow(0 0 1.2px #020617) drop-shadow(0 1px 2px #020617b0)}
#me{z-index:19;opacity:0;transition:opacity .2s}#me.on{opacity:1}
.astro .visor{transition:fill .15s}#me.hit .visor{fill:#ffc46b}
.puff{opacity:0;transition:opacity .25s}.go .puff{opacity:1}
@media(prefers-reduced-motion:no-preference){.legs{animation:kick 1.9s ease-in-out infinite alternate;transform-origin:-9px 37px}@keyframes kick{from{transform:rotate(-5deg)}to{transform:rotate(7deg)}}}
html.fly,html.fly *{cursor:none!important}html.fly dialog,html.fly dialog *{cursor:auto!important}html.fly dialog :is(a,button){cursor:pointer!important}
#crew{position:fixed;inset:0;z-index:2;pointer-events:none;overflow:hidden}
#rail{position:absolute;left:11px;right:11px;top:0;height:0;pointer-events:none}
#rail .astro{position:absolute}#rail .astro svg{transform:translate(5px,0) scale(.4)}
#pre{position:fixed;left:max(4vw,20px);top:20px;z-index:5;background:#0009;border-radius:20px;padding:6px 14px;font-size:13px}@media(max-width:760px){#pre{top:44%;left:10px}}`;
document.head.append(css);
const make = (suit, into) => { const e = document.createElement('div'); e.className = 'astro'; e.setAttribute('aria-hidden', 'true'); e.innerHTML = art(suit); into.append(e); return e };

/* ---------- you ---------- */
const id = Math.random().toString(36).slice(2, 10), suit = Math.random() * SUITS.length | 0;
const me = { x: .5, y: .5, seen: 0 }, my = make(SUITS[suit], document.body); my.id = 'me';
const mySvg = my.firstElementChild; let px = 0, py = 0, lx = 0, ly = 0, lean = 0, push = 0;
const put = e => { me.x = e.clientX / innerWidth; me.y = e.clientY / innerHeight; px = e.clientX; py = e.clientY };
addEventListener('pointermove', e => {
  put(e); if (e.pointerType !== 'mouse') return;
  if (!me.seen) { me.seen = 1; lx = px; ly = py; document.documentElement.classList.add('fly') }
  my.style.transform = `translate(${px}px,${py}px)`;
  my.classList.toggle('on', !e.target.closest?.('dialog')); my.classList.toggle('hit', !!e.target.closest?.('button,a,input'));
}, { passive: true });
addEventListener('pointerdown', e => { put(e); if (e.pointerType !== 'mouse') { document.documentElement.classList.remove('fly'); my.classList.remove('on'); me.seen = 0 } }, { passive: true });
document.documentElement.addEventListener('mouseleave', () => my.classList.remove('on'));

/* ---------- everyone else ---------- */
const crew = new Map(), sky = document.createElement('div'), rail = document.createElement('div'); sky.id = 'crew'; rail.id = 'rail'; document.body.append(sky); $('#rule').append(rail);
const where = () => ({ o: $('nav button[aria-pressed=true][data-o]')?.dataset.o || 'fly', v: $('#go').value / 1e4 });
function hear(m) { /* m: id, suit, view, ruler position, x and y. Nothing else is ever shared */
  if (!m || typeof m.id !== 'string' || m.id === id) return;
  let c = crew.get(m.id); if (m.bye) { c && drop(m.id, c); return }
  if (![m.v, m.x, m.y].every(Number.isFinite)) return;
  if (!c) { if (crew.size >= 24) return; const s = SUITS[Math.abs(m.s | 0) % SUITS.length]; c = { a: make(s, sky), b: make(s, rail), v: m.v, x: m.x, y: m.y, k: Math.random() * 9, tilt: 0 }; crew.set(m.id, c); if (performance.now() - sent > 900) last = '', sent = -1e5 }
  c.to = { o: String(m.o), v: clamp(m.v, 0, 1), x: clamp(m.x, 0, 1), y: clamp(m.y, 0, 1) }; c.t = performance.now();
}
function drop(k, c) { c.a.remove(); c.b.remove(); crew.delete(k) }

/* A connection only needs send(message). Each one calls hear() for what arrives */
const links = []; let sent = -1e5, last = '', nearby = 0;
/* Quick when someone is beside you, slow when they are far away, and slower as more people join */
function tell(now) {
  const n = crew.size + 1, gap = n < 2 ? 10000 : Math.max(nearby ? 250 : 1000, n * n * 16);
  if (!links.length || now - sent < gap) return;
  const w = where(), m = { id, s: suit, o: w.o, v: +w.v.toFixed(4), x: +me.x.toFixed(3), y: +me.y.toFixed(3) }, k = JSON.stringify(m);
  if (k === last && now - sent < (n < 2 ? 10000 : 5000)) return; sent = now; last = k; links.forEach(l => l.send(m));
}
addEventListener('pagehide', () => links.forEach(l => l.send({ id, bye: 1 })));

/* ---------- ?preview: pretend visitors, plus any other window you open with ?preview ---------- */
if (preview) {
  const ch = new BroadcastChannel('two-telescopes'); ch.onmessage = e => hear(e.data); links.push({ send: m => ch.postMessage(m) });
  const n = document.createElement('p'); n.id = 'pre'; n.style.margin = 0; n.textContent = 'Preview with pretend visitors'; document.body.append(n);
  const cast = [[0, 0], [1, .004], [2, -.006], [3, .3], [4, .62]].map(([s, off], i) => ({ s, off, i, v: 0 }));
  setInterval(() => { const t = performance.now() / 1000, w = where(); cast.forEach(c => { const v = c.i < 3 ? w.v + c.off + Math.sin(t * .21 + c.i * 2) * .008 : c.off + Math.sin(t * .05 + c.i) * .12;
    hear({ id: 'pretend' + c.i, s: c.s, o: w.o, v: clamp(v, 0, 1), x: .56 + .3 * Math.sin(t * .23 + c.i * 2.1), y: .46 + .22 * Math.sin(t * .31 + c.i * 1.7) }) }) }, 200);
}

/* ---------- real visitors, through Ably. Starts once someone moves, rests while the tab is hidden ---------- */
if (!preview) {
  let live = null, link = null, asked = 0;
  /* a random number kept in this browser, so one person coming back is counted once. It says nothing about them */
  const fresh = () => [...crypto.getRandomValues(new Uint8Array(8))].map(b => b.toString(16).padStart(2, '0')).join('');
  let who = ''; try { who = localStorage.getItem('astronaut') || '' } catch {} if (!/^[a-f0-9]{16}$/.test(who)) { who = fresh(); try { localStorage.setItem('astronaut', who) } catch {} }
  const pass = async () => { const r = await fetch('/crew-pass?c=' + who); const t = r.ok ? (await r.text()).trim() : ''; return /^[\w-]+\.[\w-]+\.[\w-]+$/.test(t) ? t : '' };
  const script = () => window.AblyPubSub ? Promise.resolve() : new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'code/ably.min.js'; s.onload = ok; s.onerror = no; document.head.append(s) });
  const start = async () => {
    if (asked) return; asked = 1;
    try {
      let first = await pass(); if (!first) return; await script();
      live = AblyPubSub.createClient({ closeOnUnload: false /* or it hangs up before our goodbye is sent */, echoMessages: false, logLevel: 0, authCallback: (_, done) => { const t = first; first = ''; t ? done(null, t) : pass().then(p => done(p ? null : 'no pass', p || null), e => done(String(e), null)) } });
      const ch = live.channels.get('two-telescopes'); link = { send: m => { if (live.connection.state === 'connected') ch.publish('at', m).catch(() => {}) } };
      live.connection.on('connected', () => { last = ''; sent = -1e5; if (!links.includes(link)) links.push(link) });
      ch.subscribe('at', m => hear(m.data)).catch(() => {});
    } catch { /* the journey carries on without company */ }
  };
  ['pointermove', 'pointerdown', 'wheel', 'keydown', 'touchstart'].forEach(e => addEventListener(e, () => { if (!asked) setTimeout(start, 1500) }, { once: true, passive: true }));
  let rest; document.addEventListener('visibilitychange', () => { if (!live) return; clearTimeout(rest);
    if (document.hidden) { link.send({ id, bye: 1 }); rest = setTimeout(() => live.close(), 20000) } else { last = ''; sent = -1e5; if (live.connection.state !== 'connected') live.connect() } });
}

let was = performance.now();
function frame(now) {
  const dt = Math.min(.05, (now - was) / 1000); was = now;
  const vx = (px - lx) / Math.max(dt, .001), sp = Math.hypot(px - lx, py - ly) / Math.max(dt, .001); lx = px; ly = py;
  lean += ((calm ? 0 : clamp(vx * .018, -24, 24)) - lean) * Math.min(1, dt * 9); push = Math.max(push - dt * 3, sp > 260 ? 1 : 0);
  mySvg.style.transform = `rotate(${(-38 + lean).toFixed(1)}deg) scale(1.15)`; my.classList.toggle('go', push > .3 && !calm);
  if (crew.size) { const w = where(), W = innerWidth, H = innerHeight, e = 1 - Math.exp(-dt * 6), R = rail.clientWidth; let n = 0;
    crew.forEach((c, k) => { if (now - c.t > 12000) return drop(k, c); const T = c.to, ox = c.x; c.v += (T.v - c.v) * e; c.x += (T.x - c.x) * e; c.y += (T.y - c.y) * e;
      /* people at the same moment float in your view. As you pull ahead, they drift back and fade */
      const d = c.v - w.v, near = T.o === w.o ? clamp(1.6 - Math.abs(d) / .02, 0, 1) : 0, show = near && n++ < 12 ? near : 0;
      c.a.style.opacity = show; c.b.style.opacity = T.o === w.o ? 1 : 0;
      if (show) { c.tilt += (clamp((c.x - ox) * W * 1.6, -22, 22) - c.tilt) * e; const bob = calm ? 0 : Math.sin(now / 900 + c.k) * 5; c.a.style.transform = `translate(${c.x * W + d * W * 14}px,${c.y * H + bob}px)`; c.a.firstElementChild.style.transform = `rotate(${(-20 + c.tilt).toFixed(1)}deg) scale(.8)`; c.a.classList.toggle('go', Math.abs(c.x - ox) * W > 1.2 && !calm) }
      c.b.style.transform = `translateX(${c.v * R}px)` }); nearby = n } else nearby = 0;
  tell(now); requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
