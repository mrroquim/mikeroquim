# Site checks

GitHub runs these checks on every pull request and on every commit to main. They build the site as GitHub Pages does, then open every page in a browser at desktop and phone size.

| File | What it checks |
|---|---|
| `pages.spec.js` | Every page opens with no script errors and no missing files |
| `links.spec.js` | Every link inside the site leads somewhere |
| `sky.spec.js` | The family sky draws, finds a name, and opens a couple's card |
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
