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
}
