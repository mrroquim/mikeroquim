# How to edit your site

Every recipe, poem, announcement and family is one small text file. Change the file, save it, and the site updates itself in a minute or two. You can't break anything for good: GitHub keeps every old version.

## The easy way: ask an AI assistant

Tell it what you want in your own words. For example:

> Add my Kare Kare recipe to the site. Here are the ingredients and steps...

> Post an announcement: family reunion on May 3 at our house.

The file `AGENTS.md` tells the assistant how the site works and what to leave out.

## Doing it yourself on GitHub

**To change something:** open the file, click the pencil, make your change, then click **Commit changes**.

**To add something:** open the folder, click **Add file**, then **Create new file**. Give it a name ending in `.md`, paste in one of the examples below, change the words, then click **Commit changes**.

| What | Where |
|---|---|
| Home page greeting | `index.md` |
| Recipes | `_recipes` folder |
| Announcements | `_announcements` folder |
| Poems | `_poems` folder |
| Families | `_families` folder |
| Nicknames the family search understands | `_data/nicknames.yml` |
| People who have passed away | `_data/passed_away.yml` |
| Cookbook introduction | `cookbook.md` |
| List of dishes with no recipe yet | `_data/dishes.yml` |

Use small letters and dashes in file names, with no spaces: `kare-kare.md`.

Keep the `---` lines and the words before each colon exactly as they are. If a line you write between the `---` lines has its own colon, put quotation marks around it, like `- "Sauce: 1 cup vinegar"`.

### A new recipe

```
---
title: "Kare Kare"
summary: "Oxtail, peanut sauce, puso ng saging"
ingredients:
  - 1 kilo oxtail
  - 1 cup peanut butter
---
1. First step.
2. Second step.
```

The small pictures beside the ingredients, and the plate, appear by themselves.

When the title matches a dish on the "Recipes to come" list, the dish leaves that list by itself.

### A new announcement

```
---
title: "Family reunion"
date: 2027-05-03
by: "Mike Roquim"
---
Write the announcement here.
```

New announcements appear above the old ones, newest first. The site shows only the month and year, so write the exact day in the announcement itself if people need it.

### A new poem

```
---
title: "Name of the poem"
by: "Who wrote it"
---
First line
Second line

A blank line starts a new verse.
```

### A family

Open the family's file and add a line under `children:`. Line it up exactly with the names above it.

To let people find someone by a nickname, open `_data/nicknames.yml` and add a line like this one: the full name, a colon, then the nicknames in square brackets.

```
Melinda Rabanal Remolete: [Mel, Biday]
```

Spell the full name exactly as it is in the family's file, or the nickname won't find anyone.

### Someone who has passed away

A small cross appears beside the name of everyone listed in `_data/passed_away.yml`. The person must already be in a family file.

1. Open `_data/passed_away.yml` and click the pencil.
2. Go to the end of the file and start a new line.
3. Type a dash, a space, then the person's full name.
4. Click **Commit changes**.

With one person, the list looks like this:

```
- Dr. Martin Limson Roquim
```

To add more people, give each one a line of their own. The last two names here are made up:

```
- Dr. Martin Limson Roquim
- Juana Reyes Santos
- Pedro Cruz Santos Sr.
```

- Copy the full name from the family's file. Keep Sr., Jr. or III if the name has it, so the cross goes to the right person.
- One line is enough, even when the person is in several family files.
- Write only the name. Leave out dates, and don't type the cross yourself.
- To take a cross away, delete that person's line.

## Before you save

Anyone in the world can read this site, and old versions stay visible even after you change them. Leave out:

- phone numbers, email addresses and home addresses
- birth dates
- names and photos of people who haven't said yes

## If something looks wrong

Open the file, click **History**, and look at the last version that worked. Copy it back, or ask your AI assistant to undo the last change.

### The star charts

The star charts draw themselves from the `_families` folder. Add a name to a family file and its star appears, both in that family's chart and in the whole family sky at `/family/sky/`. Spell a person's name the same way in every file, because that is how the sky knows they are the same person.

### Letting people send you things

To show a "Send Mike a photo or a recipe" button on the home page, open `_config.yml` and put a link, such as a Google Form, after `contribute_link:`.
