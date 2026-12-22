# Rules for AI assistants

This is Mike Roquim's family homepage, first made in 2001. It is a Jekyll site that GitHub Pages builds automatically from the main branch. The repository and its full history are public.

## Never add

- Phone numbers, email addresses, postal addresses or birth dates, anywhere in the repository, including comments and commit messages.
- Someone's age together with their birthday, or the exact day of a birthday.
- Names or photos of people unless Mike says they agreed.

If Mike's request includes any of these, leave it out, put a marker such as `[phone number removed]` where a sentence needs it, and tell him. A detail that has been committed stays in the history even after it is deleted, so check before committing.

## Mike's words

- Keep his wording, grammar, Taglish and jokes. Fix only clear misspellings, and tell him what you fixed.
- Don't write content in his voice unless he asks for it.
- Text marked `original: true` comes from the 2001–2003 site. Change it only when he asks.

## Where things go

| Content | File | Notes |
|---|---|---|
| Greeting | `index.md` | |
| Recipe | `_recipes/<name>.md` | `title`, `summary`, `ingredients`; steps as a numbered list. A second part uses `extra_title` and `extra_ingredients` |
| Announcement | `_announcements/<year>-<month>-<name>.md` | `title`, `date`, optional `by`, `photo` and `photo_description`. Don't set `original`, `kind`, `line` or `featured` on new ones; they belong to the 2001–2003 announcements |
| Poem | `_poems/<name>.md` | `title`, optional `by`; a line of `quote` shows on the home page. Line breaks are kept |
| Family | `_families/<name>.md` | `founders`, `branches` (`parent`, `spouse`, `children`) or `children`, optional `photo` and `photo_description` |
| Nicknames | `_data/nicknames.yml` | What the family search also understands. The full name is spelled as in the family files. Same rule as any name: only with Mike's word |
| Someone who passed away | `_data/passed_away.yml` | One full name per line; a cross then follows the name wherever the family tree shows it. Matched like people on the family sky. Never put a cross in a family file, and add no dates. Only when Mike asks |
| Dishes with no recipe | `_data/dishes.yml` | A dish disappears from the site once a recipe has the same title |
| Plate drawings | `_data/plates.yml` | Optional. A recipe not listed gets a plate made from its ingredients |
| Ingredient pictures | `_data/ingredient_icons.yml` | Chosen by matching words in the ingredient. New drawings go in `assets/ingredients.svg` |
| Photos | `assets/` | Remove location data first, and always write a `photo_description` |

`HOW-TO-EDIT.md` has a copy-and-paste example of each.

## Design

- Templates are in `_layouts` and `_includes`; styles are in `assets/style.css`. Leave them alone for content changes.
- Links inside templates need `| relative_url`, because the site lives under `/mikeroquim`.
- The starry background, the eclipse in the name, the orange cookbook and the diamond bullets come from the original site. Keep them.
- Each part has its own color: family navy and pale teal, cookbook orange, announcements yellow, poems pink. Color or an underline on text means it is a link.
- The site has a light and a dark mode. A color that differs between them has a name at the top of `assets/style.css`, with its dark version just below: use those names, and check a change in both modes. The starry parts are dark in both, and set their own colors. The switch in the header is `_includes/theme-switch.html`.
- The round star charts are drawn by `assets/site.js` from the family files. Adding a name to a file adds its star. Pointing at or tapping a couple zooms in and fans out their children. On a small family's chart, a name that would cross the edge moves in to fit.
- `/family/sky/` joins every family file into one sky. Opening a couple lights up their children wherever they stand, and nobody else. Parents sit above their children, lines stay faint until their family opens, and the full view leaves room for the card. People are matched by first name, last name, middle initial and Jr./Sr./III, so spell a person the same way in each file.
- Check changes at phone width. Mike's visitors include older relatives, so keep text large and high in contrast.

## Checks

- GitHub builds the site and opens every page on each pull request and each commit to main. `_tests/README.md` says what is checked and how to run it: `npm test` inside `_tests`.
- Run the checks before opening a pull request, and add to them when the site gains something that could break.
