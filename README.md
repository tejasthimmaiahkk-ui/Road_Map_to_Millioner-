# How a million gets made

A visual guide to the road to a million, for any country: the honest odds, what moves them, the routes, the skills you can practise, and what AI is likely to change. It has 30 parts and 132 topics. Every topic has its own demo to play with and "What if" questions with hidden answers, and says how strong its evidence is. There are 80 practice slips with steps to tick, words to copy for difficult conversations, a glossary of 286 words, an index and a search.

It promises nothing. Most people never own a million, luck and birthplace count for a great deal, and the guide says so where it matters. It names no share, fund or coin to buy.

## Open it

- **The whole site in one file:** `how-a-million-gets-made-one-file.html`. Download it and open it in any browser. It works offline.
- **As a normal site:** open `index.html`. It needs the `js` and `fonts` folders and `style.css` next to it.
- **On GitHub Pages:** in this repository choose Settings, Pages, Deploy from a branch, `main`, `/ (root)`. The `.nojekyll` file is already here.

## Where to start

1. **The odds machine**, in part 2, lives through 1,200 lives with your age, pay and habits. Turn one dial at a time.
2. **The roadmap**, the last part, shows seven stages and the first ninety days. Find the stage where you stand.
3. **AI and the future**, parts 22 to 24, separates what has been measured from what is a forecast, and gives moves that hold up in several futures.
4. **Search** opens with the button or the `/` key.

## The seven groups

| Group | Parts |
| --- | --- |
| 1, the number | What a million is, the odds, the starting line, luck |
| 10, the engine | The equation, earning, owning, leverage |
| 100, the routes | Choosing, good pay, service, product, startup, property and trades |
| 1,000, the skills | Networking, selling, negotiating, speaking, judgement, learning, running a business |
| 10,000, the future | AI today, likely futures, your moves |
| 100,000, keeping it | Investing, risk, tax and legal form |
| 1,000,000, the path | The price, your system, the roadmap |

## Money, country and date

Amounts are kept in buying power and shown in the currency you choose at the top, so they stand for a similar life in each country and aren't bank rates. The ideas work anywhere. Where rules, taxes or accounts need an example, it's **India**, in boxes called "Worked example: India". Figures were read on **30 December 2026**. Rules that change are marked, with a link to look again.

This is education and not financial, tax or legal advice. The simulators are simplified models with stated assumptions, and forecasts are labelled as forecasts.

## Private by design

No accounts, no tracking, no requests to other servers. Your figures and ticks stay in your own browser.

## What is in the folder

| Path | What it is |
| --- | --- |
| `index.html`, `style.css` | The built page |
| `js/core.js`, `js/kit.js` | Drawing, charts, sorting games, quizzes, stories |
| `js/gui.js`, `js/bands.js` | The banknote patterns, the engraved emblems and the header of each part |
| `js/money.js` | Currencies and the model that lives through many lives |
| `js/d-00.js` to `js/d-30.js` | The demos, one file for each part |
| `js/main.js` | Search, contents, index, glossary, ticks |
| `js/data.js` | What if questions and glossary, made by the build |
| `parts/*.txt` | The text of each part in a simple format |
| `src/` | Page frame and styles |
| `tools/build.py` | Puts it all together |
| `fonts/` | The typefaces with their licence |

## Change it

Edit a text in `parts/` or a demo in `js/`, then run:

```
python3 tools/build.py
```

It needs Python 3 and nothing else. It rebuilds the page and the one-file version and prints the counts and any broken link inside the site.

Credits are in `CREDITS.md`.
