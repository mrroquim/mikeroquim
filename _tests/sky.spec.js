const { test, expect } = require('./helpers');

// No family names are written here: they are read from the sky itself, so adding a relative never breaks a test.
test.beforeEach(async ({ page, problems }) => { await page.goto('/mikeroquim/family/sky/'); });
test.afterEach(({ problems }) => { expect(problems).toEqual([]); });

const heading = page => page.locator('#card h2');

test('the family sky draws its charts and stars', async ({ page }) => {
  await expect(page.locator('#sky .clan-name').first()).toBeVisible();
  const missing = await page.evaluate(() => {
    const drawn = document.querySelector('#sky').textContent, families = JSON.parse(document.getElementById('families').textContent);
    return families.filter(f => (f.branches || []).length > 1 && !drawn.includes(f.title.replace(' - ', '–'))).map(f => f.title);
  });
  expect(missing, 'families with no chart').toEqual([]);
  expect(await page.locator('#sky .star').count()).toBeGreaterThan(10);
});

test('searching the family sky for a name finds that person', async ({ page }) => {
  const name = await page.locator('#sky .branch:not(.still) .star[data-n]').first().getAttribute('data-n');
  await page.getByLabel('Find a name').fill(name);
  await expect(page.locator('#sky-found')).toHaveText(/^1( match| of \d+)$/);
  await expect(heading(page)).toContainText(name);
});

test('searching the family sky for nobody says so', async ({ page }) => {
  await page.getByLabel('Find a name').fill('zzzz');
  await expect(page.locator('#sky-found')).toHaveText('No match');
});

test('pointing at or tapping a couple opens their card', async ({ page, isMobile }) => {
  await expect(heading(page)).toHaveCount(0);
  // the first couple whose star is on screen, with nothing on top of it
  const couple = await page.evaluate(() => {
    for (const el of document.querySelectorAll('#sky .branch')) {
      const names = el.getAttribute('aria-label').split('. Children: ')[0], b = [...el.querySelectorAll('.star .ray')].pop().getBoundingClientRect(), x = b.x + b.width / 2, y = b.y + b.height / 2, top = document.elementFromPoint(x, y);
      if (names.includes(' and ') && top && top.closest('#sky')) return { names, x, y };
    }
  });
  expect(couple, 'a couple on screen').toBeTruthy();
  if (isMobile) await page.touchscreen.tap(couple.x, couple.y); else await page.mouse.move(couple.x, couple.y);
  await expect(heading(page)).toHaveText(couple.names);
  // the card's link to the family page works
  const link = await page.locator('#card a').getAttribute('href');
  expect((await page.request.get(link)).status(), link).toBe(200);
});
