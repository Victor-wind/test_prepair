# test_prepair

A website to help students prepare for the **USA Junior AI Olympiad (USA-J-AIO)**.

**Live site:** https://victor-wind.github.io/test_prepair/ (after GitHub Pages is enabled; see below)

## Features

- **Five question sets** you can switch between at any time:
  - 📘 **Example questions**: the 40 official USA-J-AIO sample problems.
  - 🤖 **AI mock 1–4**: four tests of 40 new AI-written questions each, with the same topics and difficulty (not official). These are marked with an "AI-generated" badge.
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
questions.xlsx      question bank: edit this to add or change questions
js/data.js          reads questions.xlsx in the browser
js/guide.js         study-guide notes
js/app.js           app logic (routing, practice, exam, results)
usa-j-aio-sample-problems.pdf   original sample set
preview.bat         local preview (Windows)
```

It is plain HTML, CSS and JavaScript, with no build step. Math is rendered with [KaTeX](https://katex.org) from a CDN.

## Run locally

The site reads `questions.xlsx`, and browsers only allow that over `http://`, so serve the folder instead of double-clicking `index.html`:

- **Windows:** double-click `preview.bat`.
- **Any OS:** run `python -m http.server 8000` and visit http://localhost:8000.

## Deploy to GitHub Pages

1. Push this repo to GitHub.
2. Go to **Settings → Pages**.
3. Under **Build and deployment**, set **Source** to *Deploy from a branch*, pick **main** and **/ (root)**, then click **Save**.
4. After a minute the site is live at `https://<your-username>.github.io/test_prepair/`.

## Adding or editing questions

All question sets live in `questions.xlsx`. Open it in Excel (or upload it to Google Sheets and download it back as .xlsx), edit it, save, then commit and push. The live site picks up the changes in a minute or two.

- **Sets** sheet: the list of question sets. Each row points to the tab that holds its questions.
- **Questions** (official) and **AI Mock 1**–**AI Mock 4** sheets: one row per question, with columns `id | topic | question | A | B | C | D | E | answer | explanation`.
- **Topics** sheet: the topic list. The `topic` column in Questions is a dropdown of these keys.
- **How to edit** sheet: formatting help. In short, use `$x^2$` for math, put code between lines of three backticks, and HTML tags work too.

Rows with an invalid answer or missing choices are skipped. Details are shown in the browser console (F12).

## Disclaimer

This is an unofficial study aid. The sample problems come from the official USA-J-AIO sample set, and the explanations were written for this site.
