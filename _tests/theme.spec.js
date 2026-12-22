const { test, expect } = require('./helpers');

const HOME = '/mikeroquim/', RECIPES = '/mikeroquim/cookbook/';
const toggle = page => page.getByRole('switch', { name: 'Dark mode' });
// How light the page behind the words is: 0 is black, 255 is white.
const paper = page => page.evaluate(() => { const [r, g, b] = getComputedStyle(document.body).backgroundColor.match(/\d+/g).map(Number); return Math.round((r + g + b) / 3); });

test.beforeEach(({ problems }) => {});

test('a first visit follows the device', async ({ page, colorScheme }) => {
  await page.goto(HOME);
  await expect(toggle(page)).toBeChecked({ checked: colorScheme === 'dark' });
  expect(await paper(page) < 60).toBe(colorScheme === 'dark');
});

test('the page follows when the device changes, until the visitor chooses', async ({ page, colorScheme }) => {
  const other = colorScheme === 'dark' ? 'light' : 'dark';
  await page.goto(HOME);
  await page.emulateMedia({ colorScheme: other });
  await expect(toggle(page)).toBeChecked({ checked: other === 'dark' });
  await toggle(page).click();
  await page.emulateMedia({ colorScheme });
  await page.emulateMedia({ colorScheme: other });
  await expect(toggle(page)).toBeChecked({ checked: other !== 'dark' });
});

test('the choice is remembered on other pages and on later visits', async ({ page, colorScheme }) => {
  const dark = colorScheme !== 'dark';
  await page.goto(HOME);
  await toggle(page).click();
  await expect(toggle(page)).toBeChecked({ checked: dark });
  for (const url of [RECIPES, '/mikeroquim/family/sky/', '/mikeroquim/404.html']) { await page.goto(url); await expect(toggle(page), url).toBeChecked({ checked: dark }); }
  await page.reload();
  await expect(toggle(page)).toBeChecked({ checked: dark });
});

test('going back shows the latest choice', async ({ page, colorScheme }) => {
  await page.goto(HOME);
  await page.goto(RECIPES);
  await toggle(page).click();
  await page.goBack();
  await expect(toggle(page)).toBeChecked({ checked: colorScheme !== 'dark' });
});

test('the right mode is set before the page shows, without waiting for the main script', async ({ page, colorScheme }) => {
  await page.route('**/site.js', route => route.abort());
  await page.goto(HOME);
  expect(await paper(page) < 60).toBe(colorScheme === 'dark');
});

test('the site still works when the browser refuses to remember', async ({ page, colorScheme, problems }) => {
  await page.addInitScript(() => Object.defineProperty(window, 'localStorage', { get() { throw new Error('refused'); } }));
  await page.goto(HOME);
  await toggle(page).click();
  await expect(toggle(page)).toBeChecked({ checked: colorScheme !== 'dark' });
  expect(problems).toEqual([]);
});

test('the toggle works from the keyboard, and is big enough to tap', async ({ page, colorScheme }) => {
  await page.goto(HOME);
  await toggle(page).press('Space');
  await expect(toggle(page)).toBeChecked({ checked: colorScheme !== 'dark' });
  const { width, height } = await toggle(page).boundingBox();
  expect(Math.min(width, height)).toBeGreaterThanOrEqual(44);
});

test('the header fits at every width', async ({ page }) => {
  await page.goto(HOME);
  const wrong = [];
  for (const width of [320, 360, 390, 430, 600, 641, 700, 768, 834, 1024, 1440]) {
    await page.setViewportSize({ width, height: 800 });
    const parts = await page.locator('header .name, header nav a, header [role=switch]').evaluateAll(els => els.map(e => { const b = e.getBoundingClientRect(); return { name: e.textContent.trim() || 'toggle', l: b.left, r: b.right, t: b.top, b: b.bottom }; }));
    for (const p of parts) if (p.l < 0 || p.r > width) wrong.push(`${p.name} is cut off at ${width}`);
    parts.forEach((p, i) => parts.slice(i + 1).forEach(q => { if (p.l < q.r - 1 && q.l < p.r - 1 && p.t < q.b - 1 && q.t < p.b - 1) wrong.push(`${p.name} and ${q.name} overlap at ${width}`); }));
    const top = parts.find(p => p.name === 'toggle'), name = parts[0];
    if (top.t > name.b) wrong.push(`the toggle drops to a line of its own at ${width}`);
  }
  expect(wrong).toEqual([]);
});

test('a recipe prints as dark words on white', async ({ page }) => {
  await page.goto('/mikeroquim/cookbook/');
  await page.goto(await page.locator('.plates a').first().getAttribute('href'));
  await page.emulateMedia({ media: 'print' });
  expect(await paper(page)).toBe(255);
  const words = await page.locator('.steps li').first().evaluate(e => getComputedStyle(e).color.match(/\d+/g).map(Number));
  expect(Math.max(...words.slice(0, 3))).toBeLessThan(110);
});
