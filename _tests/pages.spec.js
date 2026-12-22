const { AxeBuilder } = require('@axe-core/playwright');
const { test, expect, pages, files } = require('./helpers');

test('the build has pages, and none of the test files', () => {
  expect(pages).toContain('/mikeroquim/');
  expect(files.filter(f => /_tests|node_modules|Gemfile|package(-lock)?\.json|\.spec\.js|playwright/.test(f))).toEqual([]);
});

for (const url of pages) {
  test(`${url} opens without errors`, async ({ page, problems }) => {
    await page.goto(url, { waitUntil: 'networkidle' });
    await expect(page.locator('h1')).toBeVisible();
    expect(await page.content()).not.toContain('Liquid error');
    expect(problems, `problems on ${url}`).toEqual([]);
  });

  test(`${url} has text that is easy to read`, async ({ page, problems }) => {
    await page.goto(url);
    const { violations } = await new AxeBuilder({ page }).withRules(['color-contrast']).analyze();
    expect(violations.flatMap(v => v.nodes.map(n => `${n.html.slice(0, 90)}: ${n.any[0].message}`)), `low contrast on ${url}`).toEqual([]);
  });
}
