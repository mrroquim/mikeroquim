const { test, expect, pages } = require('./helpers');

for (const url of pages) {
  test(`${url} has no broken links`, async ({ page, baseURL, problems }) => {
    await page.goto(url);
    // links, pictures, styles and scripts, with the ones the page's own script has drawn
    const links = await page.evaluate(() => [...new Set([...document.querySelectorAll('[href],[src]')].map(e => new URL(e.getAttribute('href') || e.getAttribute('src'), location.href).href))]);
    const broken = [];
    for (const link of links.filter(l => l.startsWith(baseURL))) {
      const [address, hash] = link.split('#'), id = hash && decodeURIComponent(hash);
      let html;
      if (address !== page.url()) {
        const reply = await page.request.get(address);
        if (!reply.ok()) { broken.push(`${link} (${reply.status()})`); continue; }
        html = await reply.text();
      }
      if (!id) continue;
      const found = await page.evaluate(([html, id]) => !!(html ? new DOMParser().parseFromString(html, 'text/html') : document).getElementById(id), [html, id]);
      // An address such as /family/sky/#roquim-limson names a family file, which the sky opens by itself.
      const family = new URL(address).pathname.endsWith('/family/sky/') && pages.includes(`/mikeroquim/family/${id}/`);
      if (!found && !family) broken.push(`${link} (nothing there is called "${id}")`);
    }
    expect(broken, `broken links on ${url}`).toEqual([]);
  });
}
