const { test, expect, pages } = require('./helpers');

// Every family has its own page, found by itself. No family names are written here.
const families = pages.filter(p => /^\/mikeroquim\/family\/[^/]+\/$/.test(p) && !p.includes('/sky/'));

test.afterEach(({ problems }) => { expect(problems).toEqual([]); });

// Opens the page at the usual size and at a narrower one, where names take up more of the chart
const atEachSize = async (page, isMobile, address, check) => {
  for (const size of [null, isMobile ? { width: 360, height: 740 } : { width: 1024, height: 768 }]) {
    if (size) await page.setViewportSize(size);
    await page.goto(address);
    await check(`at ${page.viewportSize().width} wide`);
  }
};

for (const address of families) {
  test(`every name on the chart fits inside it: ${address}`, async ({ page, problems, isMobile }) => {
    await atEachSize(page, isMobile, address, async size => {
      const names = () => page.evaluate(() => {
        const svg = document.querySelector('.skymap'), back = svg.getScreenCTM().inverse(), edge = +document.querySelector('#disc-edge circle').getAttribute('r');
        const shown = [...svg.querySelectorAll('g[clip-path] text')].filter(t => +getComputedStyle(t).opacity > 0).map(t => {
          const b = t.getBBox(), m = back.multiply(t.getScreenCTM()), at = (x, y) => new DOMPoint(x, y).matrixTransform(m), a = at(b.x, b.y + b.height * .2), z = at(b.x + b.width, b.y + b.height * .8);
          return { name: t.textContent, a, z, far: Math.max(...[a.x, z.x].flatMap(x => [a.y, z.y].map(y => Math.hypot(x, y)))) };
        });
        const cut = shown.filter(t => t.far > edge).map(t => `${t.name} is cut off`);
        const touching = shown.flatMap((s, i) => shown.slice(i + 1).filter(t => s.a.x < t.z.x && t.a.x < s.z.x && s.a.y < t.z.y && t.a.y < s.z.y).map(t => `${s.name} overlaps ${t.name}`));
        return [...cut, ...touching];
      });
      await expect.poll(names, size).toEqual([]);
    });
  });

  test(`two joined surnames stay on one line: ${address}`, async ({ page, problems, isMobile }) => {
    await atEachSize(page, isMobile, address, async size => {
      const title = await page.locator('h1').evaluate(h => {
        const words = document.createTreeWalker(h, NodeFilter.SHOW_TEXT), broken = []; let text;
        while ((text = words.nextNode())) for (const m of text.data.matchAll(/\S+–\S+/g)) { const r = document.createRange(); r.setStart(text, m.index); r.setEnd(text, m.index + m[0].length); if (new Set([...r.getClientRects()].map(b => Math.round(b.top))).size > 1) broken.push(m[0]); }
        return { broken, spills: h.scrollWidth > h.clientWidth, words: h.textContent };
      });
      // the same words as in the browser tab, with their spaces
      expect(title, size).toEqual({ broken: [], spills: false, words: (await page.title()).split(' | ')[0] });
    });
  });
}

test('a nickname finds its person in the family lists', async ({ page, problems }) => {
  let tried = 0;
  for (const address of families) {
    await page.goto(address);
    if (!await page.locator('#who').count()) continue;
    const nicknames = JSON.parse(await page.locator('#nicknames').textContent());
    for (const [name, nicks] of Object.entries(nicknames)) {
      if (!await page.locator(`.kinfolk [data-n="${name}"]`).count()) continue;
      for (const nick of nicks) { await page.getByLabel('Find a name').fill(nick); await expect(page.locator(`.kinfolk [data-n="${name}"]`), nick).toHaveClass(/\bhit\b/); tried++; }
    }
  }
  expect(tried).toBeGreaterThan(0);
});
