{
// Home page: let the eclipse glow show behind the menu until the page is scrolled
const atTop = () => document.body.classList.toggle('at-top', scrollY < 10);
atTop();
addEventListener('scroll', atTop, { passive: true });

// Scrolling strip of dishes: pause button
const pause = document.getElementById('pause');
if (pause) pause.addEventListener('click', () => {
  const on = pause.closest('.ticker').classList.toggle('paused');
  pause.setAttribute('aria-pressed', on);
});

// Star atlas: draws a family file as a chart of the night sky
const C = 320, RAD = Math.PI / 180;
const esc = s => s.replace(/[&<>"]/g, c => '&#' + c.charCodeAt(0) + ';');
// "Dr. Martin Limson Roquim" -> "Martin", "Ivan John Tatco Roquim" -> "Ivan John"
const short = name => {
  const w = name.replace(/^(Dr|Engr|Mr|Mrs|Ms)\.\s+/, '').split(' ');
  const end = /^(Jr\.?|Sr\.?|I{2,3}|IV)$/.test(w[w.length - 1]) ? ' ' + w.pop() : '';
  return (w.length > 3 ? w[0] + ' ' + w[1] : w[0]) + end;
};
const at = (a, r) => [C + r * Math.cos(a * RAD), C + r * Math.sin(a * RAD)].map(n => +n.toFixed(1));
const spark = r => { const k = r * .13; return `M0 ${-r}Q${k} ${-k} ${r} 0 ${k} ${k} 0 ${r} ${-k} ${k} ${-r} 0 ${-k} ${-k} 0 ${-r}Z`; };
const star = ([x, y], r, name, me) => `<g class="star${me ? ' me' : ''}" data-n="${esc(name)}" transform="translate(${x} ${y})"><title>${esc(name)}</title><circle class="halo" r="${r * 2.1}" fill="url(#${me ? 'halo' : 'mist'}0)"/><path class="ray" transform="rotate(45) scale(.55)" d="${spark(r)}"/><path d="${spark(r)}"/></g>`;
// a line that stops just short of both stars, as on a printed star chart
const link = (p, q, a, b, cls = '') => {
  const d = Math.hypot(q[0] - p[0], q[1] - p[1]), t = (f, g) => (p[f] + (q[f] - p[f]) * g).toFixed(1);
  return `<path class="link ${cls}" d="M${t(0, a / d)} ${t(1, a / d)}L${t(0, 1 - b / d)} ${t(1, 1 - b / d)}"/>`;
};
const pair = (p, r, one, two, turn, mark) => {
  let s = '';
  if (two) {
    const q = [p[0] + 21 * Math.cos(turn * RAD), p[1] + 21 * Math.sin(turn * RAD)].map(n => +n.toFixed(1));
    s = `<circle class="orbit" cx="${p[0]}" cy="${p[1]}" r="21"/>` + star(q, r * .55, two);
  }
  return s + star(p, r, one, one === mark);
};

document.querySelectorAll('.skymap').forEach((svg, id) => {
  const get = k => JSON.parse(svg.dataset[k] || 'null') || [];
  const branches = get('branches'), couples = get('founders').map(f => f.names), mark = svg.dataset.mark;
  let seed = [...svg.dataset.founders].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
  const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32;

  // the chart itself: sky, Milky Way, grid and measured rim
  let grid = '', ticks = '', dust = '';
  for (const r of [70, 128, 186, 240]) grid += `<circle cx="${C}" cy="${C}" r="${r}"/>`;
  for (let a = 0; a < 360; a += 30) { const [x, y] = at(a, 46), [u, v] = at(a, 284); grid += `<path d="M${x} ${y}L${u} ${v}"/>`; }
  for (let a = 0; a < 360; a += 3) { const [x, y] = at(a, 284), [u, v] = at(a, a % 15 ? 289 : 296); ticks += `M${x} ${y}L${u} ${v}`; }
  for (let i = 0; i < 230; i++) {
    let p;
    if (i < 130) { const l = (rnd() * 2 - 1) * 275, w = (rnd() + rnd() + rnd() - 1.5) * 75; p = [C + l * .82 - w * .57, C - l * .57 - w * .82]; }
    else p = at(rnd() * 360, 280 * Math.sqrt(rnd()));
    if (Math.hypot(p[0] - C, p[1] - C) < 280) dust += `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${(.5 + rnd() * 1.1).toFixed(1)}" opacity="${(.25 + rnd() * .6).toFixed(2)}"/>`;
  }
  let out = `<defs>
<radialGradient id="sky${id}"><stop stop-color="#2a2a86"/><stop offset=".6" stop-color="#17175a"/><stop offset="1" stop-color="#0d0d3d"/></radialGradient>
<radialGradient id="way${id}"><stop stop-color="#8a7bff" stop-opacity=".5"/><stop offset=".55" stop-color="#6b4fd8" stop-opacity=".2"/><stop offset="1" stop-color="#6b4fd8" stop-opacity="0"/></radialGradient>
<radialGradient id="halo${id}"><stop stop-color="#ff9900" stop-opacity=".7"/><stop offset="1" stop-color="#ff9900" stop-opacity="0"/></radialGradient>
<radialGradient id="mist${id}"><stop stop-color="#cfcfff" stop-opacity=".55"/><stop offset="1" stop-color="#8a7bff" stop-opacity="0"/></radialGradient>${id}"><circle cx="${C}" cy="${C}" r="284"/></clipPath></defs>
<circle cx="${C}" cy="${C}" r="296" fill="#0b0b33"/><circle cx="${C}" cy="${C}" r="284" fill="url(#sky${id})"/>
<g clip-path="url(#disc${id})"><ellipse cx="${C}" cy="${C}" rx="330" ry="105" transform="rotate(-35 ${C} ${C})" fill="url(#way${id})"/>
<circle class="ecliptic" cx="${C + 46}" cy="${C + 30}" r="205"/></g>
<g class="dust">${dust}</g><g class="grid">${grid}</g>
<g class="rim"><circle cx="${C}" cy="${C}" r="284"/><circle cx="${C}" cy="${C}" r="296"/><path d="${ticks}"/></g>`;

  const label = ([x, y], text, cls = '') => `<text class="${cls}" x="${x}" y="${y}" text-anchor="middle">${esc(text)}</text>`;
  let middle = couples[0] || [], stars = '', words = '';
  if (branches.length > 1) {
    // big families: one constellation per branch, with its name around the rim
    const slot = 360 / branches.reduce((a, b) => a + (b.children || []).length + 1.6, 0);
    let turn = -205;
    branches.forEach((b, n) => {
      const kids = b.children || [], mid = turn + (kids.length + 1.6) * slot / 2, home = at(mid, 124);
      turn += (kids.length + 1.6) * slot;
      let g = link([C, C], home, 48, 26), last;
      kids.forEach((k, i) => {
        const p = at(mid + (i - (kids.length - 1) / 2) * slot * 1.1, 208 + (i % 2 ? 40 : 0) + rnd() * 12), me = k === mark;
        g += link(home, p, 26, me ? 20 : 13);
        if (last) g += link(last, p, 13, 13, 'web');
        g += star(p, me ? 17 : 8.5 + rnd() * 4.5, k, me);
        if (me) words += label([p[0], p[1] - 22], 'Mike', 'me');
        last = p;
      });
      g += pair(home, 15, b.parent, b.spouse, mid + 100, mark);
      const low = Math.sin(mid * RAD) > .1, [x, y] = at(mid + (low ? 45 : -45), 305), [u, v] = at(mid + (low ? -45 : 45), 305);
      g += `<path id="rim${id}-${n}" fill="none" d="M${x} ${y}A305 305 0 0 ${low ? 0 : 1} ${u} ${v}"/><text class="name"><textPath href="#rim${id}-${n}" startOffset="50%" text-anchor="middle"><tspan dy="${low ? '.72em' : 0}">${esc(short(b.parent))}</tspan></textPath></text>`;
      stars += svg.dataset.jump ? `<a class="branch" href="#branch-${n + 1}" tabindex="-1">${g}</a>` : `<g class="branch">${g}</g>`;
    });
  } else {
    // small families: the couple in the middle, their parents above, their children below
    const b = branches[0], kids = (b ? b.children : get('children')) || [], elders = b ? couples : [];
    if (b) middle = [b.parent, b.spouse].filter(Boolean);
    elders.forEach((e, i) => {
      const a = -90 + (i - (elders.length - 1) / 2) * 76, p = at(a, 226);
      stars += link([C, C], p, 84, 62) + pair(p, 15, e[0], e[1], a + 100, mark);
      words += label([p[0], p[1] + (i % 2 ? 50 : 48)], e.map(short).join(' & '));
    });
    kids.forEach((k, i) => {
      const p = at(90 + ((kids.length - 1) / 2 - i) * (elders.length ? 84 : kids.length > 2 ? 104 : 96), 184), me = k === mark;
      stars += link([C, C], p, 48, 24) + star(p, me ? 20 : 16, k, me);
      words += label([p[0], p[1] + 41], short(k), me ? 'me' : '');
    });
    words += label([C, C - 58], middle.map(short).join(' & '), middle.includes(mark) ? 'me' : '');
  }
  // the first couple of the family: a sun and moon in eclipse
  let corona = '';
  for (let a = 0; a < 360; a += 10) { const [x, y] = at(a, 34), [u, v] = at(a, a % 20 ? 39 : 45); corona += `M${x} ${y}L${u} ${v}`; }
  svg.innerHTML = out + stars + `<g class="couple"><title>${esc(middle.join(' and '))}</title><circle cx="${C}" cy="${C}" r="78" fill="url(#halo${id})"/><path class="corona" d="${corona}"/><circle cx="${C}" cy="${C}" r="28" fill="#ff9900"/><circle cx="${C + 2}" cy="${C - 1}" r="21.5" fill="#0b0b33"/></g>` + words;
});

// Family tree: find a name, in the lists and on the chart
const who = document.getElementById('who');
if (who) {
  const clan = document.querySelector('.clan');
  const names = [...clan.querySelectorAll('.clusters span, .roots p span')], stars = [...clan.querySelectorAll('.star')];
  const found = document.getElementById('found');
  who.addEventListener('input', () => {
    const q = who.value.trim().toLowerCase();
    const mark = (list, text) => list.reduce((n, s) => { const hit = !!q && text(s).toLowerCase().includes(q); s.classList.toggle('hit', hit); return n + hit; }, 0);
    const n = mark(names, s => s.textContent);
    mark(stars, s => s.dataset.n);
    clan.classList.toggle('finding', !!q);
    found.textContent = q ? (n === 1 ? '1 match' : n + ' matches') : names.length + ' names';
  });
}
}
