# CLAUDE.md

Static study site for the **USA Junior AI Olympiad (USA-J-AIO)** junior division. It is hosted on GitHub Pages from the `main` branch root (repo `Victor-wind/test_prepair`).

## Stack & constraints

- Plain HTML/CSS/JS. **No build step, no frameworks, no npm.** It must work by opening `index.html` straight from disk (`file://`) and on GitHub Pages. Don't use `fetch()` for local data; data is loaded with `<script>` tags.
- External assets are limited to the KaTeX CDN (`katex@0.16.9`, pinned) and Google Fonts (Inter, JetBrains Mono).
- `.nojekyll` must stay so GitHub Pages serves the files as-is.
- Progress is saved in `localStorage` under keys prefixed `usajaio:` (`progress`, `exam`, `history`, `theme`). Every access goes through the `store` wrapper in `app.js` and is wrapped in try/catch.

## Files

| File | Purpose |
|---|---|
| `index.html` | Page shell: header/nav, `#app` mount point, footer, script tags |
| `css/style.css` | All styles. Design tokens live on `:root` and `[data-theme="dark"]` |
| `js/questions.js` | `window.TOPICS` and `window.QUESTIONS` (40 problems, answers, explanations) |
| `js/guide.js` | `window.GUIDE`: study-guide HTML for each topic key |
| `js/app.js` | Hash router plus views: home, `#/guide`, `#/practice`, `#/exam`, `#/results`, `#/history` |
| `usa-j-aio-sample-problems.pdf` | Original official sample set (source of truth for problems and answer key) |

## Question data format

```js
{ id, topic /* key of TOPICS */, stem /* HTML */, choices /* 5 HTML strings, A–E */, answer /* "A"–"E" */, explanation /* HTML */ }
```
- Math uses LaTeX inside `$…$` (inline) or `$$…$$` (display). It is rendered by KaTeX auto-render after each view renders (`renderMath()`).
- Inside normal template literals, LaTeX backslashes must be doubled (`\\frac`). Helpers at the top of `questions.js`: `code()` escapes HTML and makes a code block, `mat()`/`m()` build bmatrix, `table()` builds a data table.
- The answers must match the PDF's answer key (page 18). After editing, verify with:
  ```bash
  node -e "global.window={};require('./js/questions.js');console.log(window.QUESTIONS.map(q=>q.answer).join(''))"
  # expected: CEEAEBBBEDDBABADEEBAAADCEECDACCDCCDCADBB
  ```

## UI style (keep consistent)

- Light theme by default (`data-theme="light"` on `<html>`). Dark mode only when the user toggles it.
- Clean, airy look: light gray background, white rounded panels (`.panel`, 18px radius, soft shadow), lavender primary (`--primary`).
- Practice and exam screens: a status bar on top (progress pill, "Question X of N", correct/incorrect counts or timer), then two panels side by side: the question (`.q-panel`) and "Answer Options" (`.a-panel`).
- Answer options are pastel pills, one color per letter (`.opt.o-a` … `.o-e`, colors from the `--oa-*` … `--oe-*` tokens). Short choices use a 2-column grid (`isCompact()`).
- Code font ligatures are disabled, so `>=` stays as typed.
- The user asked for **no hints and no streak counter**. A reference screenshot was for visual style only, not features.

## Checking changes

- Syntax: `node --check js/app.js`
- Visual: render with headless Edge (no Playwright installed):
  ```bash
  "/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe" --headless=new --disable-gpu --hide-scrollbars \
    --window-size=1300,900 --virtual-time-budget=8000 --screenshot="<scratchpad>/shot.png" \
    "file:///C:/Users/Tao/claude_prj/test_prepair/index.html#/practice?q=16"
  ```
  Use `--dump-dom` instead of `--screenshot` to check that KaTeX rendered (count `class="katex"`).
