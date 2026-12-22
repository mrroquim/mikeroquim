# Site checks

GitHub runs these checks on every pull request and on every commit to main. They build the site as GitHub Pages does, then open every page in a browser at desktop and phone size, in light and in dark mode.

| File | What it checks |
|---|---|
| `pages.spec.js` | Every page opens with no script errors and no missing files, and its text stands out enough to read |
| `theme.spec.js` | The dark-mode switch works, is remembered, and fits in the header |
| `features.spec.js` | Finding a name or a couple, ticking an ingredient, opening an announcement and the recipes to come (with and without scripts), and the home page's ways to the cookbook and the family sky |
| `family-pages.spec.js` | On every family page, names fit inside the chart, and joined surnames stay on one line. Where the page has a search box, nicknames can be searched |
| `passed-away.spec.js` | Everyone in `_data/passed_away.yml` is in the family tree and has a cross, on the charts and in the lists, and nobody else does |
| `links.spec.js` | Every link inside the site leads somewhere |
| `sky.spec.js` | The family sky draws, finds a name, nickname or couple, and opens a couple's card |
| `sky-layout.spec.js` | On the family sky, parents sit above their children, names don't overlap, lines stay faint, and the card covers nothing |
| `sky-children.spec.js` | Opening a couple on the family sky lights up their own children only |

New pages, recipes and relatives are picked up by themselves.

## Running them on your computer

You need Ruby 3.3, Node 22 and Python 3. The first time, from this folder:

```
bundle install
npm install
npx playwright install chromium
```

Then, each time:

```
npm test
```

A failure names the page and the check that broke. On GitHub, open the red check on the pull request to see it.

A failed check on main does not stop GitHub Pages from publishing, so wait for the green check before merging a pull request.
