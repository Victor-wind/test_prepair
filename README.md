# test_prepair

A website to help students prepare for the **USA Junior AI Olympiad (USA-J-AIO)**.

**Live site:** https://victor-wind.github.io/test_prepair/ (after GitHub Pages is enabled; see below)

## Features

- **Study Guide**: key ideas for each of the 9 topics (data & features, ML basics, neural networks, linear algebra, training, evaluation, Python, generative models, responsible AI).
- **Practice**: all 40 official sample problems. Filter by topic or by "missed / not tried", get instant feedback, and read a worked explanation for each one.
- **Mock Exam**: a timed run (40 questions, 60 minutes) with a question palette, flagging, and auto-submit when time runs out. The timer and answers survive a page refresh.
- **My Progress**: past exam scores, a score breakdown by topic, and a review of each missed question.
- Light and dark mode, mobile friendly, and keyboard shortcuts (A–E to answer, Enter to check, ←/→ in the exam).

Progress is saved in the browser's `localStorage`. There is no server and no account.

## Project structure

```
index.html          page shell
css/style.css       styles
js/questions.js     the 40 problems, answer key, explanations, topic tags
js/guide.js         study-guide notes
js/app.js           app logic (routing, practice, exam, results)
usa-j-aio-sample-problems.pdf   original sample set
```

It is plain HTML, CSS and JavaScript, with no build step. Math is rendered with [KaTeX](https://katex.org) from a CDN.

## Run locally

Open `index.html` in a browser, or serve the folder:

```bash
python -m http.server 8000
# then visit http://localhost:8000
```

## Deploy to GitHub Pages

1. Push this repo to GitHub.
2. Go to **Settings → Pages**.
3. Under **Build and deployment**, set **Source** to *Deploy from a branch*, pick **main** and **/ (root)**, then click **Save**.
4. After a minute the site is live at `https://<your-username>.github.io/test_prepair/`.

## Adding questions

Add an object to the `QUESTIONS` array in `js/questions.js`:

```js
{
  id: 41, topic: "eval",            // topic key from TOPICS
  stem: `<p>Question text with math $x^2$</p>`,
  choices: ["A text", "B text", "C text", "D text", "E text"],
  answer: "C",
  explanation: `<p>Why C is correct.</p>`,
}
```

## Disclaimer

This is an unofficial study aid. The sample problems come from the official USA-J-AIO sample set, and the explanations were written for this site.
