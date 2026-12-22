const { test, expect } = require('./helpers');

// No family names are written here: they are read from the sky itself, so adding a relative never breaks a test.
const desktops = [[1920, 1080], [1440, 900], [1366, 768], [1280, 720], [1024, 768]];
const resize = async (page, width, height) => { await page.setViewportSize({ width, height }); await page.reload(); await page.evaluate(() => document.fonts.ready); };
test.use({ reducedMotion: 'reduce' });
test.beforeEach(async ({ page, problems }) => { await page.goto('/mikeroquim/family/sky/'); await page.evaluate(() => document.fonts.ready); });
test.afterEach(({ problems }) => { expect(problems).toEqual([]); });

test('every couple outside the round charts sits above their children', async ({ page }) => {
  const { checked, wrong } = await page.evaluate(() => {
    const plain = n => n.replace(/^(Dr|Engr|Mr|Mrs|Ms)\. /, ''), stars = [...document.querySelectorAll('#sky .star')];
    const middle = el => { const b = el.querySelector('.ray').getBoundingClientRect(); return b.y + b.height / 2; };
    const wrong = []; let checked = 0;
    for (const el of document.querySelectorAll('#sky .branch.still')) {
      const [names, kids] = el.getAttribute('aria-label').split('. Children: '), low = Math.max(...[...el.querySelectorAll('[data-who] .ray')].map(e => middle(e.closest('.star'))));
      for (const kid of kids ? kids.split(', ') : []) {
        const star = stars.find(s => plain(s.dataset.n) === plain(kid)); checked++;
        if (!star || middle(star) < low + 20) wrong.push(`${kid} is not below ${names}`);
      }
    }
    return { checked, wrong };
  });
  expect(checked).toBeGreaterThan(3);
  expect(wrong).toEqual([]);
});

test('no dotted lines join brothers and sisters', async ({ page }) => {
  await expect(page.locator('#sky .link').first()).toBeAttached();
  await expect(page.locator('#sky .web')).toHaveCount(0);
});

test('with nothing open, the connecting lines are faint but still visible', async ({ page }) => {
  const strengths = await page.locator('#sky .link').evaluateAll(els => els.map(el => { let s = 1; for (let e = el; e && e.id !== 'sky'; e = e.parentElement) s *= getComputedStyle(e).opacity; return s; }));
  expect(strengths.length).toBeGreaterThan(10);
  expect(Math.max(...strengths)).toBeLessThanOrEqual(.5);
  expect(Math.min(...strengths)).toBeGreaterThanOrEqual(.35);
});

const clashes = page => page.evaluate(() => {
    // Letter by letter, because the names around a chart are curved.
    const names = [...document.querySelectorAll('#sky text')].filter(t => t.textContent.trim() && +getComputedStyle(t).opacity).map(t => {
      const m = t.getScreenCTM(), letters = [];
      for (let i = 0; i < t.getNumberOfChars(); i++) { const b = t.getExtentOfChar(i), p = [[b.x, b.y], [b.x + b.width, b.y + b.height]].map(([x, y]) => new DOMPoint(x, y).matrixTransform(m)); letters.push({ l: Math.min(p[0].x, p[1].x), r: Math.max(p[0].x, p[1].x), t: Math.min(p[0].y, p[1].y), b: Math.max(p[0].y, p[1].y) }); }
      return { name: t.textContent, letters };
    });
    const out = [];
    names.forEach((a, i) => names.slice(i + 1).forEach(b => { if (a.letters.some(p => b.letters.some(q => p.l < q.r && p.r > q.l && p.t < q.b && p.b > q.t))) out.push(`${a.name} / ${b.name}`); }));
    return out;
  });

test('no names overlap in the full view', async ({ page, isMobile }) => {
  if (isMobile) return expect(await clashes(page)).toEqual([]);
  for (const [width, height] of desktops) { await resize(page, width, height); expect(await clashes(page), `${width} by ${height}`).toEqual([]); }
});

test('the full view fits again after the window changes size', async ({ page, isMobile }) => {
  test.skip(isMobile, 'a phone keeps its size');
  await page.setViewportSize({ width: 1280, height: 720 });
  const out = () => page.evaluate(() => { const v = document.querySelector('.skyview').getBoundingClientRect(); return [...document.querySelectorAll('#sky .rim, #sky .star .ray')].filter(e => { const b = e.getBoundingClientRect(); return b.left < v.left || b.right > v.right || b.top < v.top || b.bottom > v.bottom; }).length; });
  await expect.poll(out).toBe(0);
  await expect.poll(() => clashes(page)).toEqual([]);
});

test('names outside the round charts stay off them', async ({ page }) => {
  const touching = await page.evaluate(() => {
    const charts = [...document.querySelectorAll('#sky .rim')].map(e => { const b = e.getBoundingClientRect(); return { x: b.x + b.width / 2, y: b.y + b.height / 2, r: b.width / 2 }; });
    return [...document.querySelectorAll('#sky .branch.still text')].filter(e => { const b = e.getBoundingClientRect(); return charts.some(c => Math.hypot(Math.max(b.left - c.x, 0, c.x - b.right), Math.max(b.top - c.y, 0, c.y - b.bottom)) < c.r + 3); }).map(e => e.textContent);
  });
  expect(touching).toEqual([]);
});

test('opening a couple dims every line but the ones to their children', async ({ page }) => {
  const labels = await page.locator('#sky [role=button]').evaluateAll(els => els.map(e => e.getAttribute('aria-label'))), wrong = {};
  for (const label of labels) {
    await page.locator(`#sky [aria-label="${label}"]`).press('Enter');
    const strengths = await page.locator('#sky .link').evaluateAll(els => els.map(el => { let s = 1; for (let e = el; e && e.id !== 'sky'; e = e.parentElement) s *= getComputedStyle(e).opacity; return s; }));
    const between = strengths.filter(s => s > .3 && s < 1).length; if (between) wrong[label.split('. Children: ')[0]] = between;
  }
  expect(wrong).toEqual({});
});

for (const [width, height] of desktops) test(`the card covers nothing in the full view at ${width} by ${height}`, async ({ page, isMobile }) => {
  test.skip(isMobile, 'a phone shows part of the sky at a time');
  await resize(page, width, height);
  const covered = () => page.evaluate(() => {
    const card = document.getElementById('card').getBoundingClientRect(), view = document.querySelector('.skyview').getBoundingClientRect();
    return [...document.querySelectorAll('#sky .star .ray, #sky .corona, #sky .rim, #sky text')].filter(e => e.tagName !== 'text' || (e.textContent.trim() && +getComputedStyle(e).opacity)).filter(e => {
      const b = e.getBoundingClientRect(); return b.left < view.left || b.right > view.right || b.top < view.top || b.bottom > view.bottom || (b.right > card.left && b.left < card.right && b.bottom > card.top && b.top < card.bottom);
    }).map(e => e.closest('[data-n]')?.dataset.n || e.textContent || 'a chart');
  });
  const wrong = {}, note = async who => { const c = await covered(); if (c.length) wrong[who] = c; };
  await note('nothing open');
  const couples = page.locator('#sky [role=button]'), labels = await couples.evaluateAll(els => els.map(e => e.getAttribute('aria-label')));
  const sky = await page.locator('.skyview').boundingBox();
  for (const label of labels) {
    await page.mouse.move(sky.x + 3, sky.y + 3); // an empty corner, which closes the last one
    const b = await page.locator(`#sky [aria-label="${label}"]`).locator('.corona, [data-who="0"] .ray').first().boundingBox();
    await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
    await expect(page.locator('#card h2')).toHaveText(label.split('. Children: ')[0]);
    await note(label.split('. Children: ')[0]);
  }
  expect(labels.length).toBeGreaterThan(5);
  expect(wrong).toEqual({});
});

test('moving in on any couple keeps them and their children in view, clear of the card', async ({ page }) => {
  const labels = await page.locator('#sky [role=button]').evaluateAll(els => els.map(e => e.getAttribute('aria-label'))), wrong = {};
  for (const label of labels) {
    await page.locator(`#sky [aria-label="${label}"]`).press('Enter');
    const hidden = await page.evaluate(() => {
      const view = document.querySelector('.skyview').getBoundingClientRect(), covers = [...document.querySelectorAll('#card, .zoom button')].filter(e => e.offsetWidth).map(e => e.getBoundingClientRect());
      return [...document.querySelectorAll('#sky .star.lit .ray, #sky .branch.on .star .ray, #sky .couple.on .corona, #sky .on text, #sky text.lit, #sky tspan.lit')].filter(e => !e.closest('text') || (e.textContent.trim() && +getComputedStyle(e.closest('text')).opacity)).filter(e => {
        const b = e.getBoundingClientRect();
        return b.left < view.left || b.right > view.right || b.top < view.top || b.bottom > view.bottom || covers.some(c => b.right > c.left && b.left < c.right && b.bottom > c.top && b.top < c.bottom);
      }).map(e => e.closest('[data-n]')?.dataset.n || e.textContent);
    });
    if (hidden.length) wrong[label.split('. Children: ')[0]] = hidden;
  }
  expect(labels.length).toBeGreaterThan(5);
  expect(wrong).toEqual({});
});
