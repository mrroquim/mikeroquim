{
const $$ = (q, el = document) => [...el.querySelectorAll(q)];
const esc = s => String(s).replace(/[&<>"]/g, c => '&#' + c.charCodeAt(0) + ';');
const RAD = Math.PI / 180, calm = matchMedia('(prefers-reduced-motion:reduce)').matches, touch = matchMedia('(hover:none)').matches;
const at = (a, r) => [r * Math.cos(a * RAD), r * Math.sin(a * RAD)], mix = (a, b, t) => a + (b - a) * t, n1 = n => n.toFixed(1);
const ease = t => 1 - (1 - t) ** 3;
const random = text => { let seed = [...text].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7); return () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32; };

/* ---------- Light and dark ----------
   The page's head has already set the right one. This works the switch, and keeps up when the device changes or an earlier page is shown again. */
const themeSwitch = document.querySelector('.theme-switch'), themeAndSwitch = choice => { setTheme(choice); themeSwitch.setAttribute('aria-checked', document.documentElement.dataset.theme === 'dark'); };
themeSwitch.addEventListener('click', () => themeAndSwitch(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'));
darkDevice.addEventListener('change', () => themeAndSwitch()); addEventListener('pageshow', e => { if (e.persisted) themeAndSwitch(); }); themeAndSwitch();

/* ---------- Names ---------- */
const END = /\s+(Jr\.?|Sr\.?|I{2,3}|IV)$/, plain = n => n.replace(/^(Dr|Engr|Mr|Mrs|Ms)\.\s+/, '');
// "Dr. Martin Limson Roquim" -> "Martin", "John Jay Roquim" -> "John Jay"
const shortener = (all, mark) => {
  const surnames = new Set([...all.map(n => plain(n).replace(END, '').split(' ')).filter(w => w.length > 1).map(w => w[w.length - 1]), 'Dela', 'De', 'Del']);
  return (n, parent) => {
    if (n === mark) return 'Mike';
    const tail = (plain(n).match(END) || [''])[0], w = plain(n).replace(END, '').split(' '), many = w.length > 3;
    while (w.length > 1 && (surnames.has(w[w.length - 1]) || /^\w\.$/.test(w[w.length - 1]))) w.pop();
    return (parent && !many ? w[0] : w.join(' ')) + tail;
  };
};
const parts = n => { const w = plain(n).replace(END, '').split(' '); return { end: (plain(n).match(END) || [''])[0].trim().replace('.', ''), first: w[0], last: w[w.length - 1], mid: w.slice(1, -1) }; };
// "Dr. Martin L. Roquim" and "Dr. Martin Limson Roquim" are one person
const same = (a, b) => { if (a === b) return true; const p = parts(a), q = parts(b); return p.end === q.end && p.first === q.first && p.last === q.last && p.mid.every((m, i) => !q.mid[i] || m[0] === q.mid[i][0]); };
// The people in _data/passed_away.yml have a cross after their name. In a drawing it is a letter of its own; elsewhere the style sheet adds it
const CROSS = '\u271d\ufe0e', passedAway = JSON.parse((document.getElementById('passed-away') || {}).textContent || 'null') || [], gone = n => passedAway.some(m => same(m, n));
const drawn = (n, text) => esc(text) + (gone(n) ? `<tspan class="cross">\u00a0${CROSS}</tspan>` : ''), written = n => gone(n) ? `<span class="passed">${esc(n)}</span>` : esc(n);
// for screen readers, beside the label of a star
const gently = names => { const who = names.filter(gone); return who.length ? ` aria-description="${esc(who.join(' and '))} passed away"` : ''; };
// Does what someone typed fit this name? Each word may be part of the full name or of a nickname from _data/nicknames.yml, so "Mike Roquim" and "Michael Glenn Jr." both fit
const nicknames = JSON.parse((document.getElementById('nicknames') || {}).textContent || '{}');
const fits = (name, typed) => { const known = [name, ...(nicknames[name] || [])].join(' ').toLowerCase(); return typed.split(/\s+/).every(w => known.includes(w)); };
// The names, of one person or of a couple, that fit what was typed. "Mike & Melinda" and "Mike and Melinda" fit a couple when each half fits one of the two
const fitting = (names, typed) => {
  const [one, two] = typed.replace(/\s*\u271d\ufe0e?/g, '').split(/\s*&\s*|\s+and(?:\s+|$)/).filter(Boolean), [a, b] = names;
  if (!one) return [];
  if (!two) return names.filter(n => fits(n, one));
  return b && (fits(a, one) && fits(b, two) || fits(a, two) && fits(b, one)) ? names : [];
};
const everyone = f => [...(f.founders || []).flatMap(c => c.names), ...(f.branches || []).flatMap(b => [b.parent, b.spouse, ...(b.children || [])]), ...(f.children || [])].filter(Boolean);

/* ---------- Drawing the sky ---------- */
const DISC = 284; // from the middle of a round chart to its edge
const spark = r => { const k = r * .13; return `M0 ${-r}Q${k} ${-k} ${r} 0 ${k} ${k} 0 ${r} ${-k} ${k} ${-r} 0 ${-k} ${-k} 0 ${-r}Z`; };
const starArt = (r, me) => `<g class="s"><circle class="halo" r="${n1(r * 2.1)}" fill="url(#${me ? 'sun-glow' : 'star-glow'})"/><path class="ray" transform="rotate(45) scale(.55)" d="${spark(r)}"/><path d="${spark(r)}"/></g>`;
const starAt = ([x, y], r, name, me, inner = '', who = '') => `<g class="star${me ? ' me' : ''}"${who === '' ? '' : ` data-who="${who}"`} data-n="${esc(name)}" transform="translate(${n1(x)} ${n1(y)})">${starArt(r, me)}${inner}</g>`;
const GLOWS = `<defs><radialGradient id="disc-sky"><stop stop-color="#2a2a86"/><stop offset=".6" stop-color="#17175a"/><stop offset="1" stop-color="#0d0d3d"/></radialGradient>
<radialGradient id="milky-way"><stop stop-color="#8a7bff" stop-opacity=".5"/><stop offset=".55" stop-color="#6b4fd8" stop-opacity=".2"/><stop offset="1" stop-color="#6b4fd8" stop-opacity="0"/></radialGradient>
<radialGradient id="sun-glow"><stop stop-color="#ff9900" stop-opacity=".7"/><stop offset="1" stop-color="#ff9900" stop-opacity="0"/></radialGradient>
<radialGradient id="star-glow"><stop stop-color="#cfcfff" stop-opacity=".55"/><stop offset="1" stop-color="#8a7bff" stop-opacity="0"/></radialGradient><clipPath id="disc-edge"><circle r="${DISC}"/></clipPath></defs>`;
// one round chart, centred on 0 0: what moves when you zoom, and the measured rim that stays put
function disc(rnd) {
  let grid = '', ticks = '', dust = '';
  for (const r of [70, 128, 186, 240]) grid += `<circle r="${r}"/>`;
  for (let a = 0; a < 360; a += 30) grid += `<path d="M${at(a, 46).map(n1)}L${at(a, DISC).map(n1)}"/>`;
  for (let a = 0; a < 360; a += 3) ticks += `M${at(a, DISC).map(n1)}L${at(a, a % 15 ? 289 : 296).map(n1)}`;
  for (let i = 0; i < 230; i++) {
    let p;
    if (i < 130) { const l = (rnd() * 2 - 1) * 275, w = (rnd() + rnd() + rnd() - 1.5) * 75; p = [l * .82 - w * .57, -l * .57 - w * .82]; } else p = at(rnd() * 360, 280 * Math.sqrt(rnd()));
    if (Math.hypot(...p) < 280) dust += `<circle cx="${n1(p[0])}" cy="${n1(p[1])}" r="${n1(.5 + rnd() * 1.1)}" opacity="${(.25 + rnd() * .6).toFixed(2)}"/>`;
  }
  return { base: `<circle r="296" fill="#0b0b33"/><circle r="${DISC}" fill="url(#disc-sky)"/>`, sky: `<ellipse rx="330" ry="105" transform="rotate(-35)" fill="url(#milky-way)" clip-path="url(#disc-edge)"/><circle class="ecliptic" cx="46" cy="30" r="205"/><g class="dust">${dust}</g><g class="grid">${grid}</g>`, rim: `<g class="rim"><circle r="${DISC}"/><circle r="296"/><path d="${ticks}"/></g>` };
}
const eclipse = () => { let c = ''; for (let a = 0; a < 360; a += 10) c += `M${at(a, 34).map(n1)}L${at(a, a % 20 ? 39 : 45).map(n1)}`; return `<g class="s"><circle r="78" fill="url(#sun-glow)"/><path class="corona" d="${c}"/><circle r="28" fill="#ff9900"/><circle cx="2" cy="-1" r="21.5" fill="#0b0b33"/></g>`; };
const lineOf = (p, q, a, b) => { const d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, u = Math.min(a / d, .45), v = 1 - Math.min(b / d, .45); return [mix(p[0], q[0], u), mix(p[1], q[1], u), mix(p[0], q[0], v), mix(p[1], q[1], v)].map(n1); };
const line = (p, q, a, b, cls = '') => { const [x1, y1, x2, y2] = lineOf(p, q, a, b); return `<line class="link ${cls}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`; };

// Shares the circle out between the couples, by how many children each has
function layRing(groups, [cx, cy], start, sweep, rnd) {
  const slot = sweep / groups.reduce((a, g) => a + g.kids.length + 1.6, 0); let turn = start;
  groups.forEach(g => {
    const n = g.kids.length, mid = turn + (n + 1.6) * slot / 2, add = ([x, y]) => [cx + x, cy + y]; turn += (n + 1.6) * slot;
    Object.assign(g, { mid, home: add(at(mid, 124)), from: [cx, cy], arc: Math.min(45, (n + 1.6) * slot / 2) });
    g.kids.forEach((k, i) => { k.p0 = add(at(mid + (i - (n - 1) / 2) * Math.min(slot, 16) * 1.1, 208 + (i % 2 ? 40 : 0) + rnd() * 12)); k.r = k.me ? 17 : 8.5 + rnd() * 4.5; });
    fan(g);
  });
}
// where the children go when a couple opens up
const fan = (g, way = g.mid) => { const n = g.kids.length, spread = Math.min(236, (n < 4 ? 62 : 48) * (n - 1)); g.kids.forEach((k, i) => { const a = way + (n > 1 ? (i / (n - 1) - .5) * spread : 0); k.fan = at(a, n < 4 ? 86 : i % 2 ? 116 : 76); k.up = k.fan[1] < -22; }); };
const about = g => g.names.join(' and ') + (g.kids.length ? '. Children: ' + g.kids.map(k => k.name).join(', ') : '');
// both names of a couple, each on its own so that one can light up without the other
const duoText = (g, mark) => g.short.map((n, i) => `<tspan data-who="${i}"${mark && g.names[i] === mark ? ' class="me"' : ''}>${drawn(g.names[i], n)}</tspan>`).join(' &amp; ');
// web: dotted lines from child to child, only for show
const couple = (g, i, web = true) => {
  const mate = at(g.mid + 140, 21), side = Math.abs(Math.cos(g.mid * RAD)) > .55, up = g.way ? g.way > 0 : !side && Math.sin(g.mid * RAD) > 0;
  let s = g.from ? line(g.from, g.home, 48, 26, 'stem') : '', dots = '';
  g.kids.forEach((k, j) => { s += `<line class="link kin-line"/>`; if (web && j) dots += line(g.kids[j - 1].p0, k.p0, 13, 13, 'web'); });
  s += dots + g.kids.map(k => starAt(k.p0, k.r, k.name, k.me, `<text y="${n1((k.up ? -1 : 1) * k.r * 1.25)}" dy="${k.up ? '-.3em' : '.95em'}" text-anchor="middle">${drawn(k.name, k.short)}</text>`)).join('');
  if (g.names[1]) s += `<circle class="orbit" cx="${n1(g.home[0])}" cy="${n1(g.home[1])}" r="21"/>` + starAt([g.home[0] + mate[0], g.home[1] + mate[1]], 8.3, g.names[1], false, '', 1);
  s += starAt(g.home, 15, g.names[0], g.me, '', 0);
  s += `<text class="pa" x="${n1(g.home[0] - (side ? Math.sign(Math.cos(g.mid * RAD)) * 18 : 0))}" y="${n1(g.home[1] + (up ? -28 : 28))}" dy="${up ? '-.2em' : '.85em'}" text-anchor="middle">${duoText(g)}</text>`;
  return `<g class="branch" data-i="${i}" tabindex="0" role="button" aria-label="${esc(about(g))}"${gently([...g.names, ...g.kids.map(k => k.name)])}>${s}</g>`;
};
// open: 0 at rest, 1 fanned out. size: how far the fan reaches
const place = (g, open, size = 1) => {
  g.open = open; g.kids.forEach((k, j) => {
    k.p = [mix(k.p0[0], g.home[0] + k.fan[0] * size, open), mix(k.p0[1], g.home[1] + k.fan[1] * size, open)];
    k.el.setAttribute('transform', `translate(${n1(k.p[0])} ${n1(k.p[1])})`);
    const l = lineOf(g.home, k.p, 26, k.me ? 20 : 13); ['x1', 'y1', 'x2', 'y2'].forEach((a, q) => g.lines[j].setAttribute(a, l[q]));
  });
};
const hook = (g, el) => { g.el = el; g.lines = $$('.kin-line', el); const s = $$('.star', el); g.kids.forEach((k, j) => k.el = s[j]); place(g, 0); };
const rimName = (g, id) => { const low = Math.sin(g.mid * RAD) > .1, a = at(g.mid + (low ? 1 : -1) * 45, 305), b = at(g.mid + (low ? -1 : 1) * 45, 305);
  return `<path id="${id}" fill="none" d="M${a.map(n1)}A305 305 0 0 ${low ? 0 : 1} ${b.map(n1)}"/><text class="rim-name"><textPath href="#${id}" startOffset="50%" text-anchor="middle"><tspan dy="${low ? '.72em' : 0}">${drawn(g.names[0], g.short[0])}</tspan></textPath></text>`; };
const angleGap = (a, b) => Math.abs(((a - b) % 360 + 540) % 360 - 180);
const near = (list, x, y, reach) => list.reduce((w, n) => { const d = Math.hypot(n.p[0] - x, n.p[1] - y); return d < reach && (!w || d < w.d) ? { ...n, d } : w; }, null);

/* ---------- The round chart: point at a star to zoom in ---------- */
let glows = false;
const charts = $$('.skymap').map((svg, id) => {
  const get = k => JSON.parse(svg.dataset[k] || 'null') || [], f = { founders: get('founders'), branches: get('branches'), children: get('children') }, mark = svg.dataset.mark;
  const short = shortener(everyone(f), mark), rnd = random(svg.dataset.founders), caption = svg.parentNode.querySelector('.skycap'), rest = caption.innerHTML = touch ? 'Tap a star to see the family.' : 'Point at a star to see the family.';
  const duo = names => ({ names, short: names.map(n => short(n, true)), me: names.includes(mark), kids: [] }), kid = n => ({ name: n, short: short(n), me: n === mark });
  const groups = f.branches.map(b => ({ ...duo([b.parent, b.spouse].filter(Boolean)), kids: (b.children || []).map(kid) })), big = groups.length > 1, art = disc(rnd);
  let stars = '', rims = '', root = big ? duo(f.founders[0].names) : groups[0] || { ...duo(f.founders[0].names), kids: f.children.map(kid) }, small = [];
  if (big) { layRing(groups, [0, 0], -205, 360, rnd); groups.forEach((g, i) => { stars += couple(g, i); rims += rimName(g, `rim${id}-${i}`); }); root.kids = groups.map(g => ({ name: g.names[0] })); }
  else {
    // small families: the couple in the middle, their parents above, their children below
    const elders = groups.length ? f.founders.map(c => duo(c.names)) : [];
    const node = (g, p, r, i, words, y) => { small.push({ g, p }); stars += line([0, 0], p, words ? 84 : 48, r > 14 && words ? 62 : 24); const m = at(-40, 21); stars += `<g class="one" data-i="${i}" tabindex="0" role="button" aria-label="${esc(g.names.join(' and '))}"${gently(g.names)}>${g.names[1] ? `<circle class="orbit" cx="${n1(p[0])}" cy="${n1(p[1])}" r="21"/>` + starAt([p[0] + m[0], p[1] + m[1]], 8.3, g.names[1]) : ''}${starAt(p, r, g.names[0], g.me)}<text class="${g.me ? 'me' : ''}" x="${n1(p[0])}" y="${n1(p[1] + y)}" dy="${y < 0 ? 0 : '.8em'}" text-anchor="middle">${g.names.map((n, j) => drawn(n, g.short[j])).join(' &amp; ')}</text></g>`; };
    elders.forEach((e, i) => node(e, at(-90 + (i - (elders.length - 1) / 2) * 76, 214), 15, small.length, true, i % 2 ? -34 : 30));
    const n = root.kids.length; root.kids.forEach((k, i) => node({ names: [k.name], short: [k.short], me: k.me, child: true }, at(90 + ((n - 1) / 2 - i) * (elders.length ? 84 : n > 2 ? 104 : 96), elders.length ? 168 : 184), k.me ? 20 : 16, small.length, false, 26));
    stars += `<text class="root-name${root.me ? ' me' : ''}" y="-52" text-anchor="middle">${root.names.map((n, j) => drawn(n, root.short[j])).join(' &amp; ')}</text>`;
  }
  svg.setAttribute('viewBox', '-335 -335 670 670');
  svg.innerHTML = (glows ? '' : GLOWS) + art.base + `<g clip-path="url(#disc-edge)"><g class="world">${art.sky}<g class="couple" data-n="${esc(root.names.join(' '))}">${eclipse()}</g>${stars}</g></g>` + art.rim + rims; glows = true;
  svg.setAttribute('role', 'group'); svg.setAttribute('aria-label', 'Family chart');
  const world = svg.querySelector('.world'), names = $$('.rim-name', svg); if (big) $$('.branch', svg).forEach((el, i) => hook(groups[i], el));
  let cam = { x: 0, y: 0, s: 1 }, active = -1, over = null, busy = false, run = 0, leaving;
  const show = () => { world.setAttribute('transform', `scale(${cam.s.toFixed(3)}) translate(${n1(-cam.x)} ${n1(-cam.y)})`); svg.style.setProperty('--px', 670 / (svg.clientWidth || 600) / cam.s); svg.style.setProperty('--rim', 670 / (svg.clientWidth || 600)); };
  // On a small chart the names are always shown: one that would cross the edge moves in, just enough to fit
  const labels = big ? [] : $$('.one text', svg).map(el => ({ el, x: +el.getAttribute('x') }));
  const tuck = () => { if (cam.s === 1) labels.forEach(({ el, x }) => { const b = el.getBBox(), high = Math.max(Math.abs(b.y), Math.abs(b.y + b.height)), room = Math.max(0, Math.sqrt(Math.max(0, (DISC - 6) ** 2 - high ** 2)) - b.width / 2); el.setAttribute('x', n1(Math.min(room, Math.max(-room, x)))); }); };
  const say = () => {
    const g = big ? groups[active] : (small[active] || {}).g, k = over;
    caption.innerHTML = !g ? rest : k ? `<b>${written(k.name)}</b> Child of ${g.names.map(written).join(' and ')}` : g.child ? `<b>${written(g.names[0])}</b> Child of ${root.names.map(written).join(' and ')}` : `<b>${g.names.map(written).join(' and ')}</b> ${g.kids.length ? g.kids.length + (g.kids.length === 1 ? ' child' : ' children') : ''}`;
  };
  const point = k => { if (k === over) return; over = k; if (big) groups.forEach(g => g.kids.forEach(q => q.el.classList.toggle('on', q === k))); say(); };
  const go = i => {
    if (i === active) return; active = i; over = null; if (big) groups.forEach(g => g.kids.forEach(q => q.el.classList.remove('on')));
    let to = { x: 0, y: 0, s: 1 };
    if (i >= 0 && big) {
      const g = groups[i], pts = [g.home, ...g.kids.map(k => [g.home[0] + k.fan[0], g.home[1] + k.fan[1]])], xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
      to = { x: (Math.min(...xs) + Math.max(...xs)) / 2, y: (Math.min(...ys) + Math.max(...ys)) / 2 }; const px = 670 / (svg.clientWidth || 600) / 1.8, half = [0, ...g.kids.map(k => k.short.length * 4.2 * px)];
      to.s = Math.min(2.3, DISC / (Math.max(...pts.map((p, q) => Math.max(Math.hypot(p[0] - to.x, p[1] - to.y) + 36, Math.hypot(Math.abs(p[0] - to.x) + half[q], Math.abs(p[1] - to.y) + 20) + 6)))));
    } else if (i >= 0) to = { x: small[i].p[0] * .5, y: small[i].p[1] * .5, s: 1.4 };
    svg.classList.toggle('zoomed', i >= 0); $$('.branch,.one', svg).forEach((el, j) => el.classList.toggle('on', j === i)); names.forEach((el, j) => el.classList.toggle('on', j === i)); say();
    const from = { ...cam }, opens = groups.map(g => g.open || 0), t0 = performance.now(), me = ++run, time = calm ? 1 : 620; busy = true;
    const step = now => {
      if (me !== run) return; const t = Math.min(1, Math.max(0, now - t0) / time), e = ease(t);
      cam = { x: mix(from.x, to.x, e), y: mix(from.y, to.y, e), s: mix(from.s, to.s, e) }; if (big) groups.forEach((g, j) => { const w = j === i ? 1 : 0; if (opens[j] !== w || g.open !== w) place(g, mix(opens[j], w, e)); }); show();
      if (t < 1) requestAnimationFrame(step); else busy = false;
    };
    requestAnimationFrame(step);
  };
  // which star is under the pointer? false means nothing there
  const pick = e => {
    const m = svg.getScreenCTM().inverse(), u = e.clientX * m.a + m.e, v = e.clientY * m.d + m.f, far = Math.hypot(u, v);
    if (far > DISC) { if (!big || far > 340) return false; const a = Math.atan2(v, u) / RAD, i = groups.findIndex(g => angleGap(g.mid, a) < g.arc * .75); return i < 0 ? false : { i }; }
    const x = cam.x + u / cam.s, y = cam.y + v / cam.s;
    if (!big) return near(small.map((s, i) => ({ p: s.p, i })), x, y, 55) || false;
    if (active >= 0) { const g = groups[active], k = near([...g.kids.map(k => ({ p: k.p, i: active, k })), { p: g.home, i: active }], x, y, 30); if (k) return k; if (Math.hypot(x, y) < 40) return { i: -1 }; return near(groups.map((g, i) => ({ p: g.home, i })), x, y, 24) || false; }
    return near(groups.flatMap((g, i) => [{ p: g.home, i }, ...g.kids.map(k => ({ p: k.p, i }))]), x, y, 38) || false;
  };
  svg.addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; clearTimeout(leaving); if (busy) return; const h = pick(e); svg.style.cursor = h ? 'pointer' : ''; if (!h) return point(null); if (h.i !== active) go(h.i); else point(h.k || null); });
  svg.addEventListener('pointerleave', e => { if (e.pointerType !== 'touch') leaving = setTimeout(() => go(-1), 260); });
  svg.addEventListener('click', e => { const h = pick(e); if (!h) return go(-1); if (h.i !== active) go(h.i); else point(h.k || null); });
  svg.addEventListener('focusin', e => { const el = e.target.closest('[data-i]'); if (el && el.matches(':focus-visible')) go(+el.dataset.i); });
  svg.addEventListener('focusout', e => { if (!svg.contains(e.relatedTarget) && !svg.matches(':hover') && !touch) go(-1); });
  svg.addEventListener('keydown', e => { if (e.key === 'Escape') go(-1); if (e.key === 'Enter' || e.key === ' ') { const el = e.target.closest('[data-i]'); if (el) { e.preventDefault(); go(+el.dataset.i); } } });
  const fit = () => { show(); tuck(); }; new ResizeObserver(fit).observe(svg); fit(); document.fonts.ready.then(tuck); // the site's own letters may be wider
  return { go, find: hit => { if (!big) return; const is = groups.map((g, i) => [...g.names, ...g.kids.map(k => k.name)].some(hit) ? i : -1).filter(i => i >= 0); go(is.length === 1 ? is[0] : -1); } };
});

/* ---------- Family page: a cross in the list for those who passed away ---------- */
$$('.kin [data-n]').forEach(e => e.classList.toggle('passed', gone(e.dataset.n)));

/* ---------- Family page: find a name, in the list and in the sky ---------- */
const field = document.getElementById('who');
if (field) {
  const found = document.getElementById('found'), names = $$('.kin [data-n]'), listed = $$('.kinfolk h3, .kinfolk li').map(el => $$('[data-n]', el).map(e => e.dataset.n));
  field.addEventListener('input', () => {
    const q = field.value.trim().toLowerCase(), hits = new Set(listed.flatMap(who => { const fit = fitting(who, q); return fit.length ? [...fit, who.join(' ')] : []; })), has = n => hits.has(n), hit = e => has(e.dataset.n);
    $$('.skymap [data-n]').concat(names).forEach(e => e.classList.toggle('hit', hit(e))); document.body.classList.toggle('finding', !!q);
    const n = names.filter(hit).length; found.textContent = q ? n + (n === 1 ? ' match' : ' matches') : names.length + ' names'; charts[0] && charts[0].find(has);
  });
}

/* ---------- The whole family in one sky ----------
   Joins every family file wherever they share a person. The two big clans are round charts, and the
   couple found in both of them sits between, with their children and grandchildren below. Parents always sit
   above their children, and the full view leaves room for the tallest card. */
const stage = document.getElementById('sky');
if (stage) {
  const files = JSON.parse(document.getElementById('families').textContent), mark = files[0].highlight, short = shortener(files.flatMap(everyone), mark);
  const pairs = [], pairOf = n => pairs.find(g => g.names.some(m => same(m, n)));
  const join = (names, kids, file) => {
    let g = pairOf(names[0]) || (names[1] && pairOf(names[1])); if (!g) pairs.push(g = { names: [], kids: [], files: [] });
    names.forEach(n => { if (!g.names.some(m => same(m, n))) g.names.push(n); }); kids.forEach(n => { if (!g.kids.some(k => same(k.name, n))) g.kids.push({ name: n }); }); if (!g.files.includes(file)) g.files.push(file); return g;
  };
  for (const f of files) {
    const b = f.branches || [];
    if (b.length > 1) { f.root = join(f.founders[0].names, b.map(x => x.parent), f); f.root.clan = f; } else if (b.length) f.founders.forEach((c, i) => { const child = [b[0].parent, b[0].spouse][i]; const g = join(c.names, child ? [child] : [], f); if (i === 0) f.root = f.root || g; });
    else f.root = join(f.founders[0].names, f.children || [], f);
    b.forEach(x => join([x.parent, x.spouse].filter(Boolean), x.children || [], f)); if (b.length === 1) f.root = pairOf(b[0].parent);
  }
  pairs.forEach(g => { g.me = g.names.includes(mark); g.short = g.names.map(n => short(n, true)); g.kids.forEach(k => { k.short = short(k.name); k.me = k.name === mark; k.own = pairOf(k.name); }); g.parents = pairs.filter(p => p.kids.some(k => g.names.some(n => same(n, k.name)))); });
  const clans = files.filter(f => f.root.clan === f), middle = pairs.find(g => clans.length > 1 && g.parents.includes(clans[0].root) && g.parents.includes(clans[1].root));
  const card = document.getElementById('card'), hint = card.innerHTML = `<p>${touch ? 'Tap a star to open a family. Drag to move, pinch to zoom.' : 'Point at a star to open a family. Drag to move, scroll to zoom.'}</p>`;
  let cam = { x: 0, y: 0, s: 1 }, bounds, groups, singles, tall, active = null, over = null, run = 0, world, ties, extra = 0, tight = false, rested = null;

  // extra: how much further apart the charts stand when the window is wider than the sky needs. tight: no room for names beside their stars, so they go below
  function build() {
    tall = stage.clientWidth < stage.clientHeight; groups = []; singles = []; active = over = null;
    pairs.forEach(g => { delete g.home; g.kids.forEach(k => delete k.p0); });
    const spots = clans.map((c, i) => tall ? [380, 340 + i * 1370] : [400 + i * (1200 + extra), 430]), M = tall ? [380, 820] : [1000 + extra / 2, 165];
    let art = '', wires = '', stars = '', id = 0; ties = [];
    const tie = (from, to, p, q, a = 26, b = 26) => { ties.push({ from, to }); wires += line(p, q, a, b, 'stem'); };
    const add = (g, i) => { groups.push(g); stars += couple(g, groups.length - 1, false); };
    clans.forEach((c, i) => {
      const [x, y] = spots[i], rnd = random(c.title), d = disc(rnd), root = c.root, ring = root.kids.map(k => k.own).filter(g => g && g !== middle);
      const toward = i < 2 && middle ? Math.atan2(M[1] - y, M[0] - x) / RAD : -90, gap = i < 2 && middle ? 26 : 0;
      layRing(ring, [x, y], toward + gap, 360 - gap * 2, rnd);
      // an open family fans out toward the middle of its chart, so that it needs no room outside
      ring.forEach(g => { const c = Math.cos(g.mid * RAD), low = Math.sin(g.mid * RAD) > 0; g.way = (low ? -1 : 1) * (90 + Math.sign(c) * c * c * 50); fan(g, g.way); add(g); });
      art += `<g transform="translate(${x} ${y})">${d.base}${d.sky}${d.rim}${ring.map(g => rimName(g, 'sky-rim' + id++)).join('')}<text class="clan-name" y="-345" text-anchor="middle">${esc(c.title.replace(' - ', '–'))}</text></g>`;
      Object.assign(root, { home: [x, y], mid: 0, sun: true });
      if (i < 2 && middle) tie(root, middle, [x, y], M, 48, 30);
      stars += `<g class="couple" data-sun="${i}" tabindex="0" role="button" aria-label="${esc(about(root))}"${gently([...root.names, ...root.kids.map(k => k.name)])} transform="translate(${x} ${y})">${eclipse()}<text class="pa" y="50" dy=".8em" text-anchor="middle">${duoText(root)}</text></g>`;
    });
    if (middle) {
      const put = (g, p, mid) => { Object.assign(g, { home: p, mid, from: null, still: true }); };
      const own = middle.kids.filter(k => k.own), alone = middle.kids.filter(k => !k.own); put(middle, M, tall ? 0 : 90);
      own.forEach((k, i) => { const side = i - (own.length - 1) / 2, p = tall ? [M[0] + side * 300, M[1] + 190] : [M[0] + side * (244 + extra * .4), M[1] + 390], g = k.own; put(g, p, 90); k.p0 = p; k.pair = g; tie(middle, g, M, p);
        g.kids.forEach((q, j) => { q.p0 = tall ? [p[0] + (j - (g.kids.length - 1) / 2) * 145 + side * 80, p[1] + 170 + j % 2 * 70] : [p[0] + (j - (g.kids.length - 1) / 2) * (128 + extra * .2) + side * 90, p[1] + ((side < 0) === (j % 2 === 0) ? 212 : 164)]; q.r = q.me ? 17 : 11; q.still = true; });
        g.parents.filter(e => e !== middle && !e.home).forEach(e => { const q = tall ? [p[0] + (side < 0 ? -170 : 170), p[1] - 90] : [p[0] + (side < 0 ? -1 : 1) * (65 + extra * .1), p[1] - 185]; put(e, q, 90); e.inlaw = true; tie(e, g, p, q); });
      });
      alone.forEach((k, i) => { k.p0 = tall ? [M[0] + 200, M[1] + 60 + i * 70] : [M[0] + (i - (alone.length - 1) / 2) * 150, M[1] + 265]; k.r = 11; k.still = true; });
      [middle, ...own.map(k => k.own), ...own.flatMap(k => k.own.parents)].filter((g, i, a) => a.indexOf(g) === i && g.home).forEach(g => {
        const solo = g.kids.filter(k => k.still); let s = '';
        solo.forEach(k => { s += line(g.home, k.p0, 26, k.r * 1.6) + starAt(k.p0, k.r, k.name, k.me, `<text y="${n1(k.r * 1.3)}" dy=".95em" text-anchor="middle">${drawn(k.name, k.short)}</text>`); });
        const m = at(-40, 21), side = g.home[0] < M[0] ? -1 : g.home[0] > M[0] ? 1 : 0, label = g === middle ? (tall ? [-30, 0, 'end', '.35em'] : [0, -30, 'middle', '-.2em']) : g.inlaw ? (tall ? [side * 62, -28, side < 0 ? 'start' : 'end', '0'] : [0, -30, 'middle', '-.2em']) : tight && side ? [0, 28, 'middle', '.85em'] : [side * 30, 0, side < 0 ? 'end' : 'start', '.35em'];
        if (g.names[1]) s += `<circle class="orbit" cx="${n1(g.home[0])}" cy="${n1(g.home[1])}" r="21"/>` + starAt([g.home[0] + m[0], g.home[1] + m[1]], 8.3, g.names[1], false, '', 1);
        s += starAt(g.home, g.me ? 18 : 15, g.names[0], g.me, '', 0) + `<text class="pa" x="${n1(g.home[0] + label[0])}" y="${n1(g.home[1] + label[1])}" dy="${label[3]}" text-anchor="${label[2]}">${duoText(g, mark)}</text>`;
        groups.push(g); stars += `<g class="branch still" data-i="${groups.length - 1}" tabindex="0" role="button" aria-label="${esc(about(g))}"${gently([...g.names, ...g.kids.map(k => k.name)])}>${s}</g>`;
      });
    }
    bounds = tall ? [-60, -40, 820, 2060] : [40, 125, 1960 + extra, 770]; const rnd = random('far'); let far = '';
    for (let i = 0; i < 420; i++) far += `<circle cx="${n1(mix(-900, 2900, rnd()))}" cy="${n1(mix(-900, 2500, rnd()))}" r="${n1(.6 + rnd() * 1.3)}" opacity="${(.25 + rnd() * .6).toFixed(2)}"/>`;
    stage.classList.toggle('tall', tall); stage.innerHTML = GLOWS + `<g class="world"><g class="dust">${far}</g>${art}${wires}${stars}</g>`; world = stage.querySelector('.world');
    $$('.branch', stage).forEach((el, i) => { const g = groups[i]; if (g.still) { g.el = el; const s = $$('.star', el); g.kids.filter(k => k.still).forEach((k, j) => { k.el = s[j]; k.p = k.p0; }); } else hook(g, el); });
    clans.forEach((c, i) => { c.root.el = $$('.couple', stage)[i]; });
    const rims = $$('.rim-name', stage), stems = $$('.world > .stem', stage);
    groups.filter(g => !g.still).forEach((g, i) => { g.rim = rims[i]; }); ties.forEach((t, i) => { t.el = stems[i]; });
  }
  const size = () => [stage.clientWidth, stage.clientHeight];
  const show = () => { const [w, h] = size(); world.setAttribute('transform', `translate(${n1(w / 2 - cam.x * cam.s)} ${n1(h / 2 - cam.y * cam.s)}) scale(${cam.s.toFixed(3)})`); stage.style.setProperty('--px', 1 / cam.s); stage.style.setProperty('--rim', Math.max(1 / cam.s, .6)); stage.classList.toggle('close', cam.s > 1.55); };
  const limit = c => ({ s: Math.min(3.2, Math.max(.3, c.s)), x: Math.min(bounds[2], Math.max(bounds[0], c.x)), y: Math.min(bounds[3], Math.max(bounds[1], c.y)) });
  const fly = (to, time = 700) => { to = limit(to); const from = { ...cam }, t0 = performance.now(), me = ++run; if (calm || !time) { cam = to; return show(); }
    const step = now => { if (me !== run) return; const t = Math.min(1, Math.max(0, now - t0) / time), e = ease(t); cam = { x: mix(from.x, to.x, e), y: mix(from.y, to.y, e), s: mix(from.s, to.s, e) }; show(); if (t < 1) requestAnimationFrame(step); }; requestAnimationFrame(step); };
  // how much of the sky the tallest card hides, tried on a copy that nobody sees
  const cardRoom = () => {
    const copy = card.cloneNode(); copy.removeAttribute('aria-live'); copy.className = 'bar'; copy.style.visibility = 'hidden'; card.after(copy);
    const room = Math.max(...pairs.flatMap(g => [null, ...g.kids].map(k => { copy.innerHTML = cardText(g, k); return size()[1] - copy.offsetTop; }))); copy.remove(); return room;
  };
  const home = (now, settled) => { const [w, h] = size(), [l, t, r, b] = bounds; if (tall) return fly({ x: 380, y: 1010, s: w / 790 }, now ? 0 : 700);
    // names, and the children of an open family, keep their size on screen however small the sky is: [where they hang from, how far down in pixels]. The titles of the charts take 56 pixels above them
    const room = h - cardRoom(), hang = [[b, 10], ...groups.flatMap(g => g.still ? g.kids.filter(k => k.still).map(k => [k.p0[1] + k.r * 1.3, 32]) : [[g.home[1] + 17, Math.max(0, ...g.kids.map(k => k.fan[1])) * 1.3 + 32]])];
    const s = Math.min(w / 1980, ...hang.map(([y, px]) => (room - px - 56) / (y - t))), spare = Math.min(600, w / s - 1980), squeezed = (180 + spare * .3) * s < 122;
    if ((Math.abs(spare - extra) > 60 || squeezed !== tight) && !settled) { extra = spare; tight = squeezed; build(); return home(true, true); }
    const deep = Math.max(...hang.map(([y, px]) => y * s + px)); fly({ x: (l + r) / 2, y: ((t * s - 56 + deep) / 2 + (h - room) / 2) / s, s }, now ? 0 : 700); rested = cam; };
  const cardText = (g, k) => {
    const who = k ? [k.name] : g.names, up = k ? [g] : g.parents, kids = k ? (k.own ? k.own.kids : []) : g.kids, f = g.clan || g.files[g.files.length - 1];
    return `<h2>${who.map(written).join(' and ')}</h2><div class="folk">` + (up.length ? `<p><b>${k ? 'Child of' : g.names.length > 1 && up.length > 1 ? 'Children of' : written(g.names.find(n => up[0].kids.some(q => same(q.name, n))) || '') + ', child of'}</b> ${up.map(u => u.names.map(written).join(' and ')).join('; and ')}</p>` : '') + (kids.length ? `<p class="kids"><b>Children</b> ${kids.map(q => written(q.name)).join(', ')}</p>` : '') + `</div><p><a href="${esc(f.url)}">Open ${/'s /.test(f.title) ? '' : 'the '}${esc(f.title.replace(' - ', '–').replace(/'/g, '’'))}</a></p>`;
  };
  const say = () => { card.innerHTML = active ? cardText(active, over) : hint; card.classList.toggle('bar', !!active); };
  // Lights up a couple's children where they stand as grown-ups: their own star and name, not the person they married, and the line to them.
  // Children with no family of their own are drawn with their parents, and light up with them.
  const light = g => {
    $$('.lit,.kin', stage).forEach(e => e.classList.remove('lit', 'kin')); if (!g) return;
    g.kids.filter(k => k.own && k.own.home).forEach(k => {
      const own = k.own, who = own.names.findIndex(n => same(n, k.name)), tie = ties.find(t => t.from === g && t.to === own); own.el.classList.add('kin');
      [...$$(`[data-who="${who}"]`, own.el), who ? null : own.rim, tie ? tie.el : own.el.querySelector('.stem')].forEach(e => e && e.classList.add('lit'));
    });
  };
  // opens a couple where it stands: its children fan out and get their names
  const open = (g, scale) => {
    if (g === active && !scale) return; const was = active, fresh = g !== active; active = g;
    if (fresh) { over = null; $$('.star.on', stage).forEach(e => e.classList.remove('on')); stage.classList.toggle('zoomed', !!g); $$('.branch,.couple', stage).forEach(el => el.classList.toggle('on', !!g && el === g.el)); groups.forEach(q => q.rim && q.rim.classList.toggle('on', q === g)); light(g); if (g && g.el) world.append(g.el); say(); }
    const reach = Math.max(.62, 1.3 / (scale || cam.s)), t0 = performance.now(), moves = groups.filter(q => !q.still && (q === g || q === was || q.open > 0)).map(q => ({ q, a: q.open || 0, b: q === g ? 1 : 0, r: q.reach || reach, z: q === g ? reach : q.reach || reach, turn: q.turn = (q.turn || 0) + 1 }));
    const step = now => { const t = calm ? 1 : Math.min(1, Math.max(0, now - t0) / 420), e = ease(t); moves.forEach(m => { if (m.q.turn !== m.turn) return; m.q.reach = mix(m.a ? m.r : m.z, m.z, e); place(m.q, mix(m.a, m.b, e), m.q.reach); }); if (t < 1) requestAnimationFrame(step); }; requestAnimationFrame(step);
  };
  const point = k => { if (k === over) return; over = k; $$('.star.on', stage).forEach(e => e.classList.remove('on')); if (k && k.el) k.el.classList.add('on'); say(); };
  // moves in on a couple and keeps the family clear of the card
  const zoomTo = g => {
    const [w, h] = size(), ring = !g.still && !g.sun, best = tall ? .95 : 1.35; open(g); const low = h - card.offsetTop;
    const grown = g.kids.filter(k => k.own && k.own.home).flatMap(k => [-50, 30].map(y => [k.own.home[0], k.own.home[1] + y]));
    const pts = g.sun ? [...[[-320, -375], [320, 325]].map(q => [g.home[0] + q[0], g.home[1] + q[1]]), ...grown] : [...grown, g.home, ...g.kids.map(k => ring ? [g.home[0] + k.fan[0] * 1.3 / best, g.home[1] + k.fan[1] * 1.3 / best] : k.p0).filter(Boolean)];
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), wide = Math.max(...xs) - Math.min(...xs), high = Math.max(...ys) - Math.min(...ys), names = tall && g === middle ? Math.max(0, ...g.kids.filter(k => k.own).map(k => $$('.pa', k.own.el)[0].getComputedTextLength() * cam.s)) : 0, pad = g.sun ? 20 : names ? names * 2 + 70 * .55 + 10 : 130;
    const s = Math.min(best, (w - pad) / (wide || 1), (h - low - pad) / (high || 1)); if (ring) open(g, Math.max(s, .8));
    fly({ x: (Math.max(...xs) + Math.min(...xs)) / 2, y: (Math.max(...ys) + Math.min(...ys)) / 2 + low / 2 / s, s });
  };
  const pick = e => {
    const b = stage.getBoundingClientRect(), [w, h] = size(), x = cam.x + (e.clientX - b.left - w / 2) / cam.s, y = cam.y + (e.clientY - b.top - h / 2) / cam.s, px = 1 / cam.s, g = active;
    if (g && g.kids.length && !g.sun && !g.still) { const k = near([{ p: g.home, g }, ...g.kids.map(k => ({ p: k.p, g, k }))], x, y, 32 * px); if (k) return k; if (Math.hypot(x - g.home[0], y - g.home[1]) < 150 * g.reach) return { g, k: null }; }
    return near([...clans.map(c => ({ p: c.root.home, g: c.root })), ...groups.flatMap(q => [{ p: q.home, g: q }, ...q.kids.filter(k => k.el).map(k => ({ p: q.still ? k.p0 : k.p, g: q, k: q.still || stage.classList.contains('close') ? k : null }))])], x, y, 34 * px);
  };
  const down = new Map(); let moved = 0, spread = 0;
  stage.addEventListener('pointerdown', e => { if (e.button) return; down.set(e.pointerId, [e.clientX, e.clientY]); moved = 0; spread = 0; run++; });
  addEventListener('pointerup', e => down.delete(e.pointerId)); addEventListener('pointercancel', e => down.delete(e.pointerId));
  const zoomAt = (cx, cy, f) => { const b = stage.getBoundingClientRect(), [w, h] = size(), dx = cx - b.left - w / 2, dy = cy - b.top - h / 2, s = limit({ ...cam, s: cam.s * f }).s; cam = limit({ x: cam.x + dx / cam.s - dx / s, y: cam.y + dy / cam.s - dy / s, s }); show(); };
  stage.addEventListener('pointermove', e => {
    const p = down.get(e.pointerId);
    if (p) {
      const dx = e.clientX - p[0], dy = e.clientY - p[1]; moved += Math.abs(dx) + Math.abs(dy); if (moved > 6 && !stage.hasPointerCapture(e.pointerId)) stage.setPointerCapture(e.pointerId); down.set(e.pointerId, [e.clientX, e.clientY]);
      if (moved > 6 || down.size > 1) { cam = limit({ ...cam, x: cam.x - dx / cam.s / down.size, y: cam.y - dy / cam.s / down.size }); if (down.size === 2) { const [a, b] = [...down.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (spread) zoomAt((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, d / spread); spread = d; } show(); } return;
    }
    if (e.pointerType === 'touch') return; const h = pick(e); stage.style.cursor = h ? 'pointer' : ''; open(h ? h.g : null); if (h) point(h.k || null);
  });
  stage.addEventListener('click', e => { if (moved > 6) return; const h = pick(e); if (!h) return open(null); if (h.g !== active || !touch) zoomTo(h.g); point(h.k || null); });
  stage.addEventListener('wheel', e => { e.preventDefault(); run++; zoomAt(e.clientX, e.clientY, Math.exp(-e.deltaY * (e.deltaMode ? .05 : .0016))); }, { passive: false });
  const groupOf = el => { el = el.closest('[data-i],[data-sun]'); return el && (el.dataset.sun ? clans[el.dataset.sun].root : groups[el.dataset.i]); };
  stage.addEventListener('focusin', e => { const g = groupOf(e.target); if (g && e.target.matches(':focus-visible') && g !== active) zoomTo(g); });
  stage.addEventListener('keydown', e => { if (e.key === 'Escape') { open(null); home(); } const g = groupOf(e.target); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); zoomTo(g); } const m = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (m) { e.preventDefault(); fly({ ...cam, x: cam.x + m[0] * 160 / cam.s, y: cam.y + m[1] * 160 / cam.s }, 250); } });
  $$('[data-zoom]').forEach(b => b.addEventListener('click', () => { const z = +b.dataset.zoom; if (!z) { open(null); return home(); } fly({ ...cam, s: cam.s * z }, 300); }));
  // search flies to the first match; Enter goes on to the next
  const box = document.getElementById('sky-who'), count = document.getElementById('sky-found'); let hits = [], n = 0;
  const visit = () => { const h = hits[n]; zoomTo(h.g); point(h.k || null); count.textContent = hits.length === 1 ? '1 match' : `${n + 1} of ${hits.length}`; };
  box.addEventListener('input', () => { const q = box.value.trim().toLowerCase(), seen = []; hits = []; n = 0; if (q.length < 2) { count.textContent = ''; return open(null); }
    const all = [...clans.map(c => c.root), ...groups]; all.forEach(g => { fitting(g.names, q).forEach(m => { hits.push({ g }); seen.push(m); }); }); all.forEach(g => g.kids.forEach(k => { if (k.el && fitting([k.name], q).length && !seen.some(m => same(m, k.name))) { hits.push({ g, k }); seen.push(k.name); } })); hits = hits.filter((h, i) => hits.findIndex(o => o.g === h.g && o.k === h.k) === i);
    if (hits.length) visit(); else { count.textContent = 'No match'; open(null); } });
  box.form.addEventListener('submit', e => { e.preventDefault(); if (hits.length) { n = (n + 1) % hits.length; visit(); } });
  build(); home(true); document.fonts.ready.then(() => { if (cam === rested && !active) home(true); }); // the site's own letters may make a card taller
  const slug = location.hash.slice(1), start = slug && files.find(f => f.url.includes('/' + slug + '/')); if (start) requestAnimationFrame(() => zoomTo(start.root));
  let was = tall; new ResizeObserver(() => { const t = stage.clientWidth < stage.clientHeight; if (t !== was) { was = t; build(); home(true); } else if (!t && !active) home(true); else show(); }).observe(stage);
}

/* ---------- Plates ----------
   Laid with the recipe's own ingredients. _data/plates.yml holds the arrangements made by hand;
   a recipe without one gets its first ingredient in the middle and the next few around it. */
$$('.plate').forEach(svg => {
  const hand = JSON.parse(svg.dataset.items || 'null'), quiet = ['salt', 'sugar', 'water', 'oil', 'pepper', 'seasoning', 'flour', 'bowl', 'soda', 'wine', 'ketchup', 'hot-sauce', 'dark-sauce', 'fish-sauce'];
  let food = hand;
  if (!food) {
    const all = [...new Set(svg.dataset.food.trim().split(/\s+/))], main = all[0], rest = all.slice(1).filter(k => !quiet.includes(k)).slice(0, 5);
    food = [[main, 100, 100, rest.length ? 1.5 : 2.2, -10], ...rest.map((k, i) => { const a = (-120 + i * 360 / rest.length) * RAD; return [k, 100 + 57 * Math.cos(a), 100 + 57 * Math.sin(a), .72, i % 2 ? 12 : -12]; })];
  }
  svg.querySelector('.food').innerHTML = food.map(([k, x, y, s, r]) => `<use href="${svg.dataset.art}#${k}" x="-24" y="-24" width="48" height="48" transform="translate(${x} ${y}) rotate(${r}) scale(${s})"/>`).join('');
});

/* ---------- Recipes to come: open the list below the plates ---------- */
const toCome = document.querySelector('.to-come');
if (toCome) toCome.addEventListener('click', () => { const list = document.getElementById('dishes'); list.hidden = !list.hidden; toCome.setAttribute('aria-expanded', !list.hidden); });

/* ---------- Old announcements: a strip of months, one diamond each ---------- */
const strip = document.getElementById('strip');
if (strip) {
  const months = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' '), tight = matchMedia('(max-width:56rem)');
  const news = $$('li', strip).map(li => ({ ...li.dataset, title: li.querySelector('h3').textContent, line: li.querySelector('p').textContent }));
  const num = m => +m.slice(0, 4) * 12 + +m.slice(5) - 1, first = num(news[0].month), last = num(news[news.length - 1].month);
  let html = '';
  for (let i = first; i <= last; i++) {
    const y = Math.floor(i / 12), here = news.map((n, k) => [n, k]).filter(([n]) => num(n.month) === i);
    html += `<li class="${here.length ? '' : 'none'}"><div class="dots">${here.map(([n, k]) => `<button type="button" class="dot ${n.kind}" data-k="${k}" aria-pressed="false" aria-label="${esc(n.title)}, ${months[i % 12]} ${y}"></button>`).join('')}</div><small>${months[i % 12]}<b class="${i === first || i % 12 === 0 ? '' : 'again'}">${y}</b></small></li>`;
  }
  strip.style.setProperty('--months', last - first + 1); strip.className = 'strip'; strip.innerHTML = html;
  const note = document.createElement('div'); note.setAttribute('aria-live', 'polite');
  const place = () => { const li = strip.querySelector('[aria-pressed=true]').closest('li'); tight.matches ? li.append(note) : strip.after(note); };
  const pick = k => {
    const n = news[k]; $$('.dot', strip).forEach(d => d.setAttribute('aria-pressed', d.dataset.k == k)); note.className = 'note ' + n.kind;
    note.innerHTML = `<div><h3>${esc(n.title)}</h3><p>${n.by ? esc(n.by) + ', ' : ''}${months[num(n.month) % 12]} ${n.month.slice(0, 4)}</p></div><p class="line">${esc(n.line)}</p>`; place();
  };
  strip.addEventListener('click', e => { const d = e.target.closest('.dot'); if (d) pick(d.dataset.k); });
  tight.addEventListener('change', place); pick(Math.max(0, news.findIndex(n => n.first)));
}
}
