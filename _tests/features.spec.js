const { test, expect, contrast, faintText } = require('./helpers');

test.afterEach(({ problems }) => { expect(problems).toEqual([]); });

test('the family page finds a name in the list and in the chart', async ({ page, problems }) => {
  await page.goto('/mikeroquim/family/');
  for (const link of await page.locator('.rows a').evaluateAll(els => els.map(e => e.href))) { await page.goto(link); if (await page.locator('#who').count()) break; }
  const name = await page.locator('.kinfolk [data-n]').last().getAttribute('data-n');
  await page.getByLabel('Find a name').fill(name);
  await expect(page.locator('#found')).toHaveText(/^\d+ match(es)?$/);
  await expect(page.locator('.kinfolk .hit').last()).toHaveText(name);
  await expect(page.locator('.skymap .hit').first()).toBeAttached();
  expect(await faintText(page), 'names too faint to read while searching').toEqual([]);
});

test('an ingredient can be ticked off', async ({ page, problems }) => {
  await page.goto('/mikeroquim/cookbook/');
  await page.goto(await page.locator('.plates a').first().getAttribute('href'));
  const first = page.locator('.ing label').first();
  await first.click();
  await expect(first.getByRole('checkbox')).toBeChecked();
  await expect(first.locator('span')).toHaveCSS('text-decoration-line', 'line-through');
});

test('a diamond on the announcement strip opens its announcement', async ({ page, problems }) => {
  await page.goto('/mikeroquim/announcements/');
  const dot = page.locator('.dot').last(), title = (await dot.getAttribute('aria-label')).split(', ').slice(0, -1).join(', ');
  await dot.click();
  await expect(dot).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.note h3')).toHaveText(title);
  // the chosen diamond keeps its color, and has a ring that no other diamond has
  const look = el => { const s = getComputedStyle(el, '::before'); return { fill: s.backgroundColor, ring: s.outlineStyle === 'none' ? null : s.outlineColor }; }, kind = (await dot.getAttribute('class')).split(' ').pop();
  const chosen = await dot.evaluate(look), key = await page.locator(`.key .${kind}`).evaluate(el => getComputedStyle(el, '::before').backgroundColor);
  expect(chosen.fill).toBe(key);
  expect(chosen.ring, 'a ring around the chosen diamond').toBeTruthy();
  expect(contrast(chosen.ring, await page.evaluate(() => getComputedStyle(document.body).backgroundColor))).toBeGreaterThan(3);
  expect((await page.locator('.dot[aria-pressed=false]').evaluateAll(els => els.map(el => getComputedStyle(el, '::before').outlineStyle))).filter(s => s !== 'none')).toEqual([]);
});

for (const address of ['/mikeroquim/', '/mikeroquim/cookbook/']) test(`recipes to come open across the whole width: ${address}`, async ({ page, problems }) => {
  await page.goto(address);
  const box = q => page.locator(q).evaluate(el => { const b = el.getBoundingClientRect(); return { left: Math.round(b.left), right: Math.round(b.right), top: b.top + scrollY, bottom: b.bottom + scrollY }; });
  const more = page.getByRole('button', { name: 'Recipes to come' }), list = page.locator('#dishes');
  await expect(more).toHaveAttribute('aria-expanded', 'false'); await expect(list).toBeHidden();
  const tile = await box('.plates li:has(button)');
  await more.click();
  await expect(more).toHaveAttribute('aria-expanded', 'true'); await expect(list).toBeVisible();
  const open = await box('#dishes'), grid = await box('.plates');
  expect([open.left, open.right]).toEqual([grid.left, grid.right]);
  expect(open.top).toBeGreaterThanOrEqual(tile.bottom);
  expect((await box('.plates li:has(button)')).bottom, 'the plates stay where they were').toBeCloseTo(tile.bottom, 0);
  expect(await faintText(page)).toEqual([]);
  await more.click(); await expect(list).toBeHidden();
});

test('the home page leads to the whole cookbook', async ({ page, problems }) => {
  await page.goto('/mikeroquim/');
  const link = page.locator('.cook a[href$="/mikeroquim/cookbook/"]');
  await expect(link).toBeVisible();
  await page.goto(await link.getAttribute('href'));
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Cookbook');
});

test('the way to the family sky is on the first screen of the home page', async ({ page, problems, isMobile }) => {
  test.skip(isMobile, 'on a phone the chart fills the first screen');
  await page.goto('/mikeroquim/');
  const button = await page.getByRole('link', { name: 'Open the whole family sky' }).boundingBox();
  expect(button.y + button.height).toBeLessThanOrEqual(page.viewportSize().height);
});
