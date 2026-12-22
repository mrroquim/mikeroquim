const { test, expect } = require('./helpers');

test.use({ reducedMotion: 'reduce' });
test.beforeEach(async ({ page, problems }) => { await page.goto('/mikeroquim/family/sky/'); });
test.afterEach(({ problems }) => { expect(problems).toEqual([]); });

// What stands out in the sky: the names, stars and lines that are drawn at full strength.
const bright = page => page.evaluate(() => {
  const strength = el => { let s = +getComputedStyle(el).fillOpacity; for (let e = el; e && e.id !== 'sky'; e = e.parentElement) s *= getComputedStyle(e).opacity; return s; };
  const list = (css, name) => [...new Set([...document.querySelectorAll(css)].filter(e => strength(e) > .8).map(name))].sort();
  return {
    names: list('#sky .pa tspan, #sky .rim-name tspan, #sky .star text', e => e.textContent.trim()),
    people: list('#sky .star', e => e.dataset.n),
    lines: [...document.querySelectorAll('#sky .link')].filter(e => strength(e) > .8).length,
  };
});
const couple = (page, names) => page.locator(`#sky [role=button][aria-label^="${names}"]`);
// Points at the couple, or taps them on a phone.
const open = async (page, names, isMobile) => {
  const star = couple(page, names).locator('.corona, .star .ray').last();
  if (isMobile) await page.getByLabel('Find a name').fill(names.split(' and ')[0]); // brings them on screen
  const b = await star.boundingBox(), x = b.x + b.width / 2, y = b.y + b.height / 2;
  if (isMobile) await page.touchscreen.tap(x, y); else await page.mouse.move(x, y);
  await expect(page.locator('#card h2')).toContainText(names.split(' and ')[0]);
};

test('Emiliano and Loretta light up Melinda, and not Mike', async ({ page, isMobile }) => {
  await open(page, 'Emiliano Remolete', isMobile);
  expect((await bright(page)).names).toEqual(['Emiliano', 'Loretta', 'Melinda']);
});

test('Miguel and Patrocinio light up Wilhelmina and her brothers and sisters, and not Martin', async ({ page, isMobile }) => {
  await open(page, 'Miguel Tatco', isMobile);
  expect((await bright(page)).names).toEqual(['Delia', 'Divina', 'Dolores', 'Herminio', 'Hernando', 'Miguel', 'Patrocinio', 'Wilhelmina']);
});

for (const names of ['Miguel Tatco', 'Timoteo Acuna', 'Emiliano Remolete']) test(`moving in on ${names} keeps every lit name in view`, async ({ page }) => {
  await couple(page, names).press('Enter');
  const hidden = await page.evaluate(() => {
    const view = document.querySelector('.skyview').getBoundingClientRect(), covers = [...document.querySelectorAll('#card, .zoom button')].filter(e => e.offsetWidth).map(e => e.getBoundingClientRect());
    return [...document.querySelectorAll('#sky .lit, #sky .couple.on .pa, #sky .branch.on .pa')].filter(e => e.textContent.trim() && +getComputedStyle(e.closest('text')).opacity).filter(e => {
      const b = e.getBoundingClientRect();
      return b.left < view.left || b.right > view.right || b.top < view.top || b.bottom > view.bottom || covers.some(c => b.right > c.left && b.left < c.right && b.bottom > c.top && b.top < c.bottom);
    }).map(e => e.textContent);
  });
  expect(hidden).toEqual([]);
});

test('every couple lights up their own children only, with a line to each', async ({ page }) => {
  const plain = n => n.replace(/^(Dr|Engr|Mr|Mrs|Ms)\. /, ''), wrong = [];
  const labels = await page.locator('#sky [role=button]').evaluateAll(els => els.map(e => e.getAttribute('aria-label')));
  for (const label of labels) {
    const [names, kids] = label.split('. Children: '), children = kids ? kids.split(', ') : [];
    await page.locator(`#sky [aria-label="${label}"]`).press('Enter');
    const lit = await bright(page), sun = await page.locator(`#sky .couple[aria-label="${label}"]`).count();
    // the couple in the middle of a round chart is an eclipse, with no stars of their own
    const expected = [...(sun ? [] : names.split(' and ')), ...children].map(plain).sort(), got = lit.people.map(plain).sort();
    if (got.join() !== expected.join() || lit.lines !== children.length) wrong.push({ names, expected, got, lines: lit.lines });
  }
  expect(labels.length).toBeGreaterThan(5);
  expect(wrong).toEqual([]);
});

test('Show all puts the sky back as it was', async ({ page, isMobile }) => {
  const before = await bright(page);
  await open(page, 'Miguel Tatco', isMobile);
  expect(await bright(page)).not.toEqual(before);
  await page.getByRole('button', { name: 'Show all' }).click();
  await page.mouse.move(2, 2);
  expect(await bright(page)).toEqual(before);
});
