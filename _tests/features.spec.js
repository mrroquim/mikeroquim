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
  // the chosen diamond stands out from every color of diamond around it
  const fill = el => getComputedStyle(el, '::before').backgroundColor, chosen = await dot.evaluate(fill);
  for (const kind of ['birthday', 'farewell', 'trip', 'gathering']) expect(contrast(chosen, await page.locator(`.dot.${kind}[aria-pressed=false]`).first().evaluate(fill)), `chosen beside ${kind}`).toBeGreaterThan(3);
});
