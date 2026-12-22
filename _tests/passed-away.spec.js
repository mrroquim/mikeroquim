const { test, expect, pages } = require('./helpers');

// The names come from _data/passed_away.yml, through the page. None are written here.
const families = pages.filter(p => /^\/mikeroquim\/family\/[^/]+\/$/.test(p) && !p.includes('/sky/')), CROSS = '\u271d';
test.use({ reducedMotion: 'reduce' });
test.afterEach(({ problems }) => { expect(problems).toEqual([]); });

const listed = page => page.locator('#passed-away').textContent().then(t => JSON.parse(t) || []);
// First and last name, without titles: enough to tell who is who in this family
const key = n => { const w = n.replace(/^(Dr|Engr|Mr|Mrs|Ms)\. /, '').split(' '); return `${w[0]} ${w[w.length - 1]}`; };

test('everyone who passed away has a cross on the family pages, and nobody else', async ({ page, problems }) => {
  const seen = new Set(); let names = [];
  for (const address of families) {
    await page.goto(address); names = (await listed(page)).map(key);
    const people = await page.locator('.kin [data-n]').evaluateAll(els => els.map(e => ({ name: e.dataset.n, cross: getComputedStyle(e, '::after').content.includes('\u271d') })));
    for (const p of people) { expect(p.cross, `${p.name} on ${address}`).toBe(names.includes(key(p.name))); if (p.cross) seen.add(key(p.name)); }
    expect((await page.locator('.skymap').textContent()).includes(CROSS), `chart on ${address}`).toBe(people.some(p => p.cross));
  }
  expect([...seen].sort(), 'a name in _data/passed_away.yml is not in any family file').toEqual([...new Set(names)].sort());
});

test('the family sky shows the cross, on the star and on the card, and still finds the name', async ({ page, problems }) => {
  await page.goto('/mikeroquim/family/sky/');
  for (const name of await listed(page)) {
    for (const typed of [name, `${name} ${CROSS}`]) {
      await page.getByLabel('Find a name').fill(typed);
      await expect(page.locator('#sky-found'), typed).toHaveText(/^1( match| of \d+)$/);
      await expect(page.locator('#card h2 .passed').first(), typed).toBeVisible();
    }
    await expect(page.locator('#sky .on .cross').first()).toBeAttached();
    await expect(page.locator('#sky .on[role=button]')).toHaveAttribute('aria-description', / passed away$/);
  }
});
