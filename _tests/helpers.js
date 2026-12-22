const fs = require('fs'), path = require('path');
const { test: base, expect } = require('@playwright/test');

const BUILT = path.join(__dirname, 'built');
const files = fs.readdirSync(BUILT, { recursive: true }).map(f => f.split(path.sep).join('/'));
// every page of the built site, as an address: /mikeroquim/family/sky/
const pages = files.filter(f => f.endsWith('.html')).map(f => '/' + f.replace(/index\.html$/, '')).sort();

const test = base.extend({
  // Everything that went wrong while a page was open: script errors, and files of ours that did not load.
  problems: async ({ page, baseURL }, use) => {
    const problems = [], ours = url => url.startsWith(baseURL);
    // Web fonts come from another site. Leave them out, so that its bad day is not ours.
    await page.route(url => !ours(url.href), route => route.fulfill({ status: 200, body: '' }));
    page.on('pageerror', e => problems.push(`script error: ${e.message}`));
    page.on('console', m => { if (m.type() === 'error' && !m.text().startsWith('Failed to load resource')) problems.push(`console error: ${m.text()}`); });
    page.on('response', r => { if (r.status() >= 400) problems.push(`missing file (${r.status()}): ${r.url()}`); });
    page.on('requestfailed', r => problems.push(`failed to load: ${r.url()}`));
    await use(problems);
  },
});

module.exports = { test, expect, pages, files };
