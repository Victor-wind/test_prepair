# CLAUDE.md

Static study site for the **USA Junior AI Olympiad (USA-J-AIO)** junior division. It is hosted on GitHub Pages from the `main` branch root (repo `Victor-wind/test_prepair`).

## Stack & constraints

- Plain HTML/CSS/JS. **No build step, no frameworks, no npm.**
- **Questions live in `questions.xlsx`**, the single source of truth. The browser reads it at runtime with SheetJS (`js/data.js`). Because this uses `fetch()`, the site must be served over http: GitHub Pages, or `preview.bat` / `python -m http.server 8000` locally. Opening `index.html` via `file://` shows a "couldn't load" message on purpose.
- External assets are limited to the KaTeX CDN (`katex@0.16.9`), the SheetJS CDN (`cdnjs xlsx/0.18.5`) and Google Fonts (Lato, JetBrains Mono). All versions are pinned.
- `.nojekyll` must stay so GitHub Pages serves the files as-is.
- **Cache busting:** GitHub Pages sends `Cache-Control: max-age=600`, so `index.html` links local CSS/JS with `?v=N`. **Bump `N` on every change to `css/` or `js/`.** Otherwise browsers can mix a new `index.html` with an old cached script and show a blank page. (`questions.xlsx` is fetched with `cache: "no-cache"`, so it needs no bump.)
- Progress is saved in `localStorage` under keys prefixed `usajaio:` (`progress:<setKey>`, `picks:<setKey>` = last chosen letter per practice question, restored on revisit; `set`, `exam`, `history`, `theme`). Every access goes through the `store` wrapper in `app.js` and is wrapped in try/catch.

## Files

| File | Purpose |
|---|---|
| `index.html` | Page shell: header/nav, `#app` mount point, footer, script tags |
| `css/style.css` | All styles. Design tokens live on `:root` and `[data-theme="dark"]` |
| `questions.xlsx` | Question bank. Sheets: `Sets`, `Questions` (official), `AI Mock 1`–`AI Mock 4`, `AI Linear Algebra`, `AI Linear Algebra HS`, `Topics`, `How to edit` |
| `js/data.js` | `loadQuestionBank()`: reads and validates the xlsx (all sets), converts cells to HTML |
| `preview.bat` | Starts a local server on :8000 and opens the browser |
| `js/guide.js` | `window.GUIDE`: study-guide HTML for each topic key |
| `js/app.js` | Hash router plus views: home, `#/guide`, `#/practice`, `#/exam`, `#/results`, `#/history` |
| `usa-j-aio-sample-problems.pdf` | Original official sample set (source of truth for problems and answer key) |

## Question bank format (`questions.xlsx`)

- **Sets** sheet: `key | label | name | sheet | ai_generated | description`, one row per question set. The site offers each set through a switcher (home cards, practice page, exam start screen).
  - `sample` → sheet `Questions`: the 40 **official** sample problems. Never edit their wording or answers.
  - `ai1`–`ai4` → sheets `AI Mock 1`–`AI Mock 4`: 40 **AI-generated** questions each (same topic mix and difficulty as the official set, with correct letters balanced 8 per letter). Each test uses different scenarios; don't duplicate questions across tests. They show an "AI-generated" badge. Keep the explanations free of option letters, so choices can be reordered.
  - `la1` → sheet `AI Linear Algebra` (50 questions, 10 correct answers per letter) and `la2` → sheet `AI Linear Algebra HS` (20 questions): **AI-generated** `linalg`-only drills, not copies of the official samples or of the mock tests' linear algebra questions. `la1` matches the junior samples' difficulty; `la2` is harder, at high-school USA-NA-AIO Round 1 level (projections, rank, SVD, eigenvalues, PCA, least squares). They were one 50-question set until the split; `migrateLinalgSplit()` in `app.js` moves saved progress for old `la1` ids 31–50 to `la2` ids 1–20.
  - Add a set by adding a sheet with the same header row plus a row in Sets. Sets can have any number of questions: the exam timer is 90 seconds per question (`examMinutes()` in `app.js`), so 40 questions → 60 min.
- In the app, the current set is `SET` and its questions are `Q`. Per-set storage: `progress:<setKey>`. Exam state and history attempts store `set`, and results/review always use the attempt's own set.
- **Question sheet** columns (every set): `id | topic | question | A | B | C | D | E | answer | explanation | details | followup | followup_answer`. The header row must stay exactly like this.
  - `explanation` is the short solution. `details` (step-by-step walkthrough ending in a "Watch out"), `followup` (a similar, slightly harder question) and `followup_answer` (hidden until the student clicks "Show answer") are optional in the parser, but every current question has them: add them to new questions too. `solutionHTML()` in `app.js` renders all four in practice and exam review. Check follow-up answers by computing them, and keep option letters out.
  - `topic` must be a `key` from the **Topics** sheet (`key | name | icon`). Unknown topics fall back to "Other" with a console warning.
  - `E` may be blank (4-choice question). `answer` is a letter that must match a non-empty choice. Invalid rows are skipped with a `console.warn`.
  - Questions are shown sorted by `id`.
- Cell content: LaTeX between `$…$` / `$$…$$` (single backslashes in the cell, e.g. `\begin{bmatrix}`). Code goes between lines of ```` ``` ```` (raw code, not HTML-escaped). HTML tags are allowed. In `question`, `explanation`, `details`, `followup` and `followup_answer`, plain-text paragraphs separated by a blank line are wrapped in `<p>`.
- `js/guide.js` is keyed by topic key, so a new topic needs a matching `GUIDE` entry or its guide section is empty.
- The answers must match the PDF's answer key (page 18). Check with:
  ```bash
  python -c "from openpyxl import load_workbook;ws=load_workbook('questions.xlsx')['Questions'];print(''.join(str(r[8].value) for r in ws.iter_rows(min_row=2) if r[0].value))"
  # expected: CEEAEBBBEDDBABADEEBAAADCEECDACCDCCDCADBB
  ```
- To edit the xlsx from Python, use `openpyxl` (installed). Keep the data validations (topic dropdown, A–E dropdown).

## UI style (keep consistent)

- Light theme by default (`data-theme="light"` on `<html>`). Dark mode only when the user toggles it.
- Clean learning-platform look (inspired by Khan Academy, but no KA name, logo or marks): Lato font, near-white background, white panels with thin gray borders (`.panel`, 8px radius, minimal shadow), one strong blue primary (`--primary: #1865f2`), 4px-radius bold flat buttons, blue underline on the active nav link.
- Practice and exam screens: a status bar on top (progress pill, "Question X of N", correct/incorrect counts or timer), then two panels side by side: the question (`.q-panel`) and "Answer Options" (`.a-panel`).
- Answer options are plain white rows with a gray-outlined letter circle (`.opt`, `.opt-letter`). Selected: blue border, light-blue fill, filled blue circle, other choices fade. Revealed: green (correct) / red (wrong). The `.o-a` … `.o-e` classes remain in the markup but have no styles. Short choices use a 2-column grid (`isCompact()`).
- Code font ligatures are disabled, so `>=` stays as typed.
- The user asked for **no hints and no streak counter**. A reference screenshot was for visual style only, not features.

## Checking changes

- Syntax: `node --check js/app.js && node --check js/data.js`
- Visual: start `python -m http.server 8765` in the background, then render with headless Edge (no Playwright installed). Stop the server afterwards.
  ```bash
  "/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe" --headless=new --disable-gpu --hide-scrollbars \
    --window-size=1300,900 --virtual-time-budget=8000 --screenshot="<scratchpad>/shot.png" \
    "http://localhost:8765/#/practice?q=16"
  ```
  Use `--dump-dom` instead of `--screenshot` to check that KaTeX rendered (count `class="katex"`).
