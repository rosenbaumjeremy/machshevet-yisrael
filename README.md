# מחשבת ישראל

Thirty short shiurim in Jewish thought, in Hebrew and English (`?lang=en`), each a swipeable deck of cards: a quoted source, a short
explanation, a line that leads to the next source, and a closing card on where the thinkers disagree.

A static site: `site/` is the finished output, deployed by Cloudflare Workers Builds on every push to `main`
(see `wrangler.jsonc`).

## Adding a shiur

Append an entry to `site/data/shiurim.json` and its English twin, with the same id and the same cards in the same order, to
`site/data/shiurim-en.json`:

```json
{ "id": "shiur-21", "label": "שיעור 21", "category": "א", "title": "…", "subtitle": "the central question",
  "minutes": 3, "cards": [ … ] }
```

`category` is the stage, א to ו. Cards, in order:

- `preview`: the path of the shiur, shown as numbered steps that open their cards, `pts` = `[{"h": source, "d": card title}]`
- source cards, `k` = `tanach`, `chazal`, `rishonim`, `kabbalah` or `modern`: `t` title, `q` quotation (leave out for a
  paraphrase), `sub` reference, `src` link, `b` explanation, `b2` background and depth, `next` the line leading to the next source
  In the English file `q` is the translation and `orig` the Hebrew.
- `dispute`: `pts` = one `{"h": voice, "d": position}` per voice
- `reflect`: `q` the dividing question, `b` a question for discussion

Then run `python scripts/check_shiurim.py`.

## Sources

Classical texts are quoted from [Sefaria](https://www.sefaria.org); the *Guide of the Perplexed* in Ibn Tibbon's
Hebrew translation. Modern thinkers are paraphrased, marked פרפרזה, and have not been checked against the books.

## Read aloud and offline

**האזנה** reads the cards with the device's own Hebrew or English voice (no outside service) and moves on until the deck ends.
`sw.js` keeps a copy of the site on the device, so it opens without a connection: add any new site file to its `SHELL`
list. The manifest and icons let the site be added to a phone's home screen.

## Run locally

```
python -m http.server 8150 --directory site
```

## Quotations

Double quotation marks are only for a source's own words: the site sets them in italics. Use ‘single’ marks for our own phrases,
imagined speech and terms. A card with a reference but no `q` is shown as a paraphrase.
