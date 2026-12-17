// USA-J-AIO Prep — single-page app with hash routing. No build step required.
(function () {
  "use strict";

  // Filled from questions.xlsx at startup (see js/data.js).
  let SETS = [];   // [{ key, label, name, description, ai, questions }]
  let SET = null;  // the currently selected set
  let Q = [];      // SET.questions
  let T = {};
  const LETTERS = ["A", "B", "C", "D", "E"];
  // Same pace as the real exam (40 questions in 60 minutes): 90 seconds per question.
  const examMinutes = (n) => Math.round(n * 1.5);
  const app = document.getElementById("app");

  // ---------- Storage (safe) ----------
  const store = {
    get(key, fallback) {
      try {
        const v = localStorage.getItem("usajaio:" + key);
        return v == null ? fallback : JSON.parse(v);
      } catch (e) { return fallback; }
    },
    set(key, val) { try { localStorage.setItem("usajaio:" + key, JSON.stringify(val)); } catch (e) {} },
    del(key) { try { localStorage.removeItem("usajaio:" + key); } catch (e) {} },
  };
  // Practice progress is tracked separately for each question set.
  const getProgress = (key) => store.get("progress:" + (key || SET.key), {});
  const setProgress = (p) => store.set("progress:" + SET.key, p);
  // Last answer letter the user picked for each practice question, per set.
  const getPicks = () => store.get("picks:" + SET.key, {});
  const savePick = (id, L) => { const p = getPicks(); p[id] = L; store.set("picks:" + SET.key, p); };

  // ---------- Question sets ----------
  const findSet = (key) => SETS.find((s) => s.key === key);
  function useSet(key) {
    SET = findSet(key) || SETS[0];
    Q = SET.questions;
    store.set("set", SET.key);
  }
  const setIcon = (s) => (s.ai ? "🤖" : "📘");
  const aiBadge = (s) => (s.ai ? `<span class="pill pill-ai" title="Written by AI. Not an official question.">🤖 AI-generated</span>` : "");
  // Segmented switch between sets. onPick(key) is called after the set changes.
  function setPicker(id) {
    if (SETS.length < 2) return "";
    return `<div class="seg set-seg" id="${id}" role="tablist" aria-label="Question set">
      ${SETS.map((s) => `<button class="${s.key === SET.key ? "on" : ""}" data-set="${s.key}" role="tab" aria-selected="${s.key === SET.key}">${setIcon(s)} ${s.label}</button>`).join("")}
    </div>`;
  }
  function wireSetPicker(id, onPick) {
    const el = document.getElementById(id);
    if (!el) return;
    el.querySelectorAll("[data-set]").forEach((b) => (b.onclick = () => {
      if (b.dataset.set === SET.key) return;
      useSet(b.dataset.set);
      onPick(SET.key);
    }));
  }

  // ---------- Utilities ----------
  const byId = (id) => Q.find((q) => q.id === id);
  const fmtTime = (sec) => {
    sec = Math.max(0, Math.round(sec));
    return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`;
  };
  const topicCounts = () => { const c = {}; Q.forEach((q) => (c[q.topic] = (c[q.topic] || 0) + 1)); return c; };
  function renderMath(el) {
    if (window.renderMathInElement) {
      window.renderMathInElement(el || app, {
        delimiters: [{ left: "$$", right: "$$", display: true }, { left: "$", right: "$", display: false }],
        throwOnError: false,
      });
    }
  }
  function shuffle(a) {
    a = a.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  // Short choices (plain words or compact math) look best as a 2-column grid of pills.
  function isCompact(q) {
    return q.choices.every((c) => {
      const plain = c.replace(/<[^>]+>/g, "").replace(/\\begin\{bmatrix\}.*?\\end\{bmatrix\}/g, "MAT").replace(/[$\\{}]/g, "");
      return plain.length <= 26;
    });
  }
  function setActiveNav(route) {
    document.querySelectorAll(".nav a").forEach((a) => a.classList.toggle("active", a.dataset.route === route));
  }

  let timerHandle = null;
  const clearTimer = () => { if (timerHandle) { clearInterval(timerHandle); timerHandle = null; } };

  // Generic popover for "All questions" palettes
  function wirePopover(btnId, popId) {
    const b = document.getElementById(btnId), p = document.getElementById(popId);
    if (!b || !p) return;
    b.onclick = (e) => { e.stopPropagation(); p.hidden = !p.hidden; };
    document.addEventListener("click", function close(e) {
      if (!document.body.contains(p)) return document.removeEventListener("click", close);
      if (!p.hidden && !p.contains(e.target)) p.hidden = true;
    });
  }

  // ---------- Router ----------
  function parseHash() {
    const raw = location.hash.replace(/^#\/?/, "");
    const [path, qs] = raw.split("?");
    return { path: path || "", params: new URLSearchParams(qs || "") };
  }
  function route() {
    clearTimer();
    document.onkeydown = null;
    const { path, params } = parseHash();
    window.scrollTo(0, 0);
    if (params.get("set") && findSet(params.get("set"))) useSet(params.get("set"));
    if (path === "practice") return viewPractice(params);
    if (path === "exam") return viewExam();
    if (path === "results") return viewResults(params);
    if (path === "guide") return viewGuide();
    if (path === "history") return viewHistory();
    return viewHome();
  }
  window.addEventListener("hashchange", route);

  // ---------- Shared pieces ----------
  function progressBar(pct) {
    return `<div class="pbar" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100">
      <div class="pbar-fill" style="width:${Math.max(pct, 0)}%"></div><span class="pbar-label">${pct}%</span></div>`;
  }
  // Short explanation, then the step-by-step walkthrough and a follow-up question (both optional).
  function solutionHTML(q) {
    return `
      <div class="explanation">${q.explanation}</div>
      ${q.details ? `<section class="sol-steps"><h3>Step by step</h3><div class="explanation">${q.details}</div></section>` : ""}
      ${q.followup ? `
        <section class="followup">
          <h3>Try a harder one</h3>
          <div class="explanation">${q.followup}</div>
          ${q.followupAnswer ? `<details><summary>Show answer</summary><div class="explanation">${q.followupAnswer}</div></details>` : ""}
        </section>` : ""}`;
  }

  function optionsHTML(q, opts) {
    const { selected, answer, reveal, isStatic } = opts || {};
    const Tag = isStatic ? "div" : "button";
    return `<div class="opts ${isCompact(q) ? "two" : ""} ${reveal ? "revealed" : ""}" role="radiogroup">
      ${q.choices.map((c, i) => {
        const L = LETTERS[i];
        let st = "";
        if (reveal) st = L === answer ? "correct" : L === selected ? "wrong" : "dim";
        else if (L === selected) st = "selected";
        return `<${Tag} class="opt o-${L.toLowerCase()} ${st}" data-letter="${L}" ${isStatic ? "" : `role="radio" aria-checked="${L === selected}"`} ${reveal && !isStatic ? "disabled" : ""}>
          <span class="opt-letter">${L}</span><span class="opt-text">${c}</span>
          ${reveal && L === answer ? `<span class="opt-mark">✓</span>` : reveal && L === selected ? `<span class="opt-mark">✗</span>` : ""}
        </${Tag}>`;
      }).join("")}
    </div>`;
  }

  // ---------- Home ----------
  function setStats(s) {
    const prog = getProgress(s.key);
    const tried = s.questions.filter((q) => prog[q.id]).length;
    const solved = s.questions.filter((q) => prog[q.id] && prog[q.id].correct).length;
    const exams = store.get("history", []).filter((a) => (a.set || "sample") === s.key);
    const best = exams.length ? Math.max(...exams.map((a) => a.score)) : null;
    return { tried, solved, best };
  }

  function viewHome() {
    setActiveNav("home");
    const counts = topicCounts();

    app.innerHTML = `
      <section class="hero">
        <div class="hero-text">
          <p class="eyebrow">USA Junior AI Olympiad · Junior Division</p>
          <h1>Get ready for the <span class="accent">USA-J-AIO</span></h1>
          <p class="lead">Practice with the official sample problems or ${SETS.filter((s) => s.ai).length > 1 ? `${SETS.filter((s) => s.ai).length} AI-generated mock tests` : "an AI-generated mock test"}, read a worked explanation for every question, and take timed mock exams: 40 questions in 60 minutes.</p>
          <div class="cta">
            <a class="btn primary" href="#/practice">Start practicing</a>
            <a class="btn" href="#/exam">Take a mock exam</a>
          </div>
        </div>
      </section>

      <section>
        <h2>Choose your questions</h2>
        <div class="grid sets">
          ${SETS.map((s) => {
            const st = setStats(s);
            return `
            <div class="panel set-card ${s.ai ? "is-ai" : "is-official"} ${s.key === SET.key ? "current" : ""}">
              <div class="set-top">
                <span class="set-icon">${setIcon(s)}</span>
                <span class="pill ${s.ai ? "pill-ai" : "pill-official"}">${s.ai ? "AI-generated" : "Official"}</span>
                ${s.key === SET.key ? `<span class="muted small set-current">Selected</span>` : ""}
              </div>
              <h3>${s.name}</h3>
              <p class="muted">${s.description}</p>
              <div class="set-stats">
                <span><b>${s.questions.length}</b> questions</span>
                <span><b>${st.tried}</b> practiced</span>
                <span><b>${st.solved}</b> solved</span>
                <span>Best exam <b>${st.best == null ? "—" : `${st.best}/${s.questions.length}`}</b></span>
              </div>
              <div class="set-actions">
                <a class="btn primary small" href="#/practice?set=${s.key}">Practice</a>
                <a class="btn small" href="#/exam?set=${s.key}">Mock exam</a>
              </div>
            </div>`;
          }).join("")}
        </div>
      </section>

      <section>
        <h2>Exam format</h2>
        <div class="grid three">
          <div class="panel soft-a"><h3>📝 40 questions</h3><p>All multiple choice, A–E. Exactly one answer is correct.</p></div>
          <div class="panel soft-b"><h3>⏱️ 60 minutes</h3><p>About 90 seconds per question, so practice with the timer.</p></div>
          <div class="panel soft-d"><h3>🧠 Reasoning over recall</h3><p>Small calculations, code reading and real-world AI scenarios.</p></div>
        </div>
      </section>

      <section>
        <h2>Topics <span class="muted small">· ${SET.name}</span></h2>
        <div class="grid topics">
          ${Object.entries(T).map(([k, t]) => `
            <a class="topic-tile" href="#/practice?topic=${k}">
              <span class="topic-icon">${t.icon}</span>
              <span class="topic-name">${t.name}</span>
              <span class="topic-count">${counts[k] || 0} questions</span>
            </a>`).join("")}
        </div>
      </section>`;
  }

  // ---------- Practice ----------
  function viewPractice(params) {
    setActiveNav("practice");
    const topic = params.get("topic") || "all";
    const filter = params.get("filter") || "all";
    const prog = getProgress();

    let list = Q.filter((q) => topic === "all" || q.topic === topic);
    if (filter === "wrong") list = list.filter((q) => prog[q.id] && !prog[q.id].correct);
    if (filter === "new") list = list.filter((q) => !prog[q.id]);

    let qid = parseInt(params.get("q"), 10);
    if (!list.some((q) => q.id === qid)) qid = list.length ? list[0].id : null;

    const link = (o) => {
      const p = new URLSearchParams({ topic, filter, ...o });
      if (p.get("topic") === "all") p.delete("topic");
      if (p.get("filter") === "all") p.delete("filter");
      if (!p.get("q")) p.delete("q");
      const s = p.toString();
      return "#/practice" + (s ? "?" + s : "");
    };

    const scope = Q.filter((q) => topic === "all" || q.topic === topic);
    const nOk = scope.filter((q) => prog[q.id] && prog[q.id].correct).length;
    const nBad = scope.filter((q) => prog[q.id] && !prog[q.id].correct).length;
    const pct = scope.length ? Math.round(((nOk + nBad) / scope.length) * 100) : 0;
    const idx = list.findIndex((q) => q.id === qid);
    const prev = idx > 0 ? list[idx - 1].id : null;
    const next = idx >= 0 && idx < list.length - 1 ? list[idx + 1].id : null;
    const q = qid != null ? byId(qid) : null;

    const counts = topicCounts();
    app.innerHTML = `
      ${SETS.length > 1 ? `<div class="set-bar">${setPicker("setPick")}</div>` : ""}
      <div class="filters">
        <label class="select">
          <select id="topicSel" aria-label="Topic">
            <option value="all">All topics (${Q.length})</option>
            ${Object.entries(T).map(([k, t]) => `<option value="${k}" ${k === topic ? "selected" : ""}>${t.icon} ${t.name} (${counts[k] || 0})</option>`).join("")}
          </select>
        </label>
        <div class="seg">
          ${[["all", "All"], ["new", "Not tried"], ["wrong", "Missed"]].map(([k, l]) =>
            `<a class="${k === filter ? "on" : ""}" href="${link({ filter: k, q: "" })}">${l}</a>`).join("")}
        </div>
      </div>

      <div class="panel status">
        ${progressBar(pct)}
        <div class="status-mid">${q ? `Question ${idx + 1} of ${list.length}` : "No questions"}</div>
        <div class="status-right">
          <span>✅ Correct: <b>${nOk}</b></span>
          <span>❌ Incorrect: <b>${nBad}</b></span>
          <div class="pop-wrap">
            <button class="icon-btn" id="palBtn" title="All questions" aria-label="All questions">▦</button>
            <div class="popover" id="palPop" hidden>
              <div class="pop-title">Jump to a question</div>
              <div class="palette">${list.map((x) => {
                const p = prog[x.id];
                return `<a class="pal ${!p ? "" : p.correct ? "ok" : "bad"} ${x.id === qid ? "current" : ""}" href="${link({ q: x.id })}">${x.id}</a>`;
              }).join("")}</div>
              <div class="pop-foot"><button class="linkish" id="rand">🎲 Random question</button><button class="linkish" id="reset">Reset progress</button></div>
            </div>
          </div>
        </div>
      </div>

      ${!q ? `<div class="panel empty">No questions match this filter. <a href="${link({ filter: "all", q: "" })}">Show all</a></div>` : `
      <div class="qa">
        <article class="panel q-panel">
          <header class="panel-head">
            <h2>Practice: ${T[q.topic].name}</h2>
            <span class="head-right">${aiBadge(SET)}<span class="muted">Problem ${q.id}</span></span>
          </header>
          <div class="stem">${q.stem}</div>
        </article>
        <article class="panel a-panel">
          <header class="panel-head">
            <h2>Answer Options</h2>
            ${prog[q.id] ? `<span class="pill ${prog[q.id].correct ? "pill-ok" : "pill-bad"}">${prog[q.id].correct ? "Solved before" : "Missed before"}</span>` : `<span class="muted small">Keys A–E</span>`}
          </header>
          <div id="opts">${optionsHTML(q, { selected: getPicks()[q.id] })}</div>
          <div class="a-actions">
            <button class="btn soft" id="submit" disabled>Submit Answer</button>
            <button class="linkish" id="reveal">Show solution</button>
          </div>
        </article>
      </div>
      <div id="feedback"></div>
      <div class="q-nav">
        ${prev ? `<a class="btn ghost" href="${link({ q: prev })}">← Previous</a>` : `<span></span>`}
        ${next ? `<a class="btn ghost" href="${link({ q: next })}">Next →</a>` : `<span></span>`}
      </div>`}`;

    renderMath();
    wirePopover("palBtn", "palPop");
    wireSetPicker("setPick", () => { if (location.hash === "#/practice") route(); else location.hash = "#/practice"; });
    document.getElementById("topicSel").onchange = (e) => { location.hash = link({ topic: e.target.value, q: "" }); };
    document.getElementById("rand").onclick = () => {
      const others = list.filter((x) => x.id !== qid);
      if (others.length) location.hash = link({ q: others[Math.floor(Math.random() * others.length)].id });
    };
    document.getElementById("reset").onclick = () => { if (confirm("Clear all practice progress?")) { setProgress({}); store.del("picks:" + SET.key); route(); } };
    if (q) { wirePractice(q, next ? link({ q: next }) : null); }
  }

  function wirePractice(q, nextHref) {
    const optsEl = document.getElementById("opts");
    const submit = document.getElementById("submit");
    const reveal = document.getElementById("reveal");
    const fb = document.getElementById("feedback");
    let selected = getPicks()[q.id] || null, done = false;
    if (selected) submit.disabled = false;

    const bind = () => optsEl.querySelectorAll(".opt").forEach((b) => (b.onclick = () => choose(b.dataset.letter)));
    function choose(L) {
      if (done) return;
      selected = L;
      savePick(q.id, L);
      optsEl.querySelectorAll(".opt").forEach((b) => {
        const on = b.dataset.letter === L;
        b.classList.toggle("selected", on); b.setAttribute("aria-checked", on);
      });
      submit.disabled = false;
    }
    function finish(revealOnly) {
      done = true;
      const ok = selected === q.answer;
      optsEl.innerHTML = optionsHTML(q, { selected, answer: q.answer, reveal: true });
      renderMath(optsEl);
      if (!revealOnly) {
        const prog = getProgress();
        const prev = prog[q.id];
        prog[q.id] = { tries: (prev ? prev.tries : 0) + 1, correct: ok, first: prev ? prev.first : ok };
        setProgress(prog);
      }
      submit.hidden = true; reveal.hidden = true;
      fb.innerHTML = `
        <div class="panel feedback ${revealOnly ? "" : ok ? "ok" : "bad"}">
          <div class="fb-title">${revealOnly ? "Solution" : ok ? "🎉 Correct!" : `Not quite. You chose ${selected}.`} <span class="muted">The answer is <b>${q.answer}</b>.</span></div>
          ${solutionHTML(q)}
          ${nextHref ? `<div class="fb-actions"><a class="btn primary" href="${nextHref}">Next question →</a></div>` : ""}
        </div>`;
      renderMath(fb);
      fb.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
    bind();
    submit.onclick = () => selected && finish(false);
    reveal.onclick = () => finish(true);
    document.onkeydown = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey || /input|select|textarea/i.test(e.target.tagName)) return;
      const i = LETTERS.indexOf(e.key.toUpperCase());
      if (i >= 0 && i < q.choices.length && !done) choose(LETTERS[i]);
      else if (e.key === "Enter" && selected && !done) { e.preventDefault(); finish(false); }
    };
  }

  // ---------- Exam ----------
  const getExam = () => store.get("exam", null);
  const setExam = (e) => store.set("exam", e);

  function viewExam() {
    setActiveNav("exam");
    const ex = getExam();
    if (!ex) return examIntro();
    useSet(ex.set || "sample"); // an exam in progress always uses its own set
    if (ex.endsAt - Date.now() <= 0) return submitExam(true);
    examRunner(ex);
  }

  function examIntro() {
    app.innerHTML = `
      <div class="page-head"><h1>Mock exam</h1><p class="muted">Simulate the real USA-J-AIO.</p></div>
      <div class="panel intro">
        ${SETS.length > 1 ? `
        <div class="intro-set">
          <h3>Question set</h3>
          ${setPicker("examSet")}
          <p class="muted small">${SET.description}</p>
        </div>` : ""}
        <h3>Instructions</h3>
        <ul>
          <li>This exam contains <b>${Q.length} questions</b> from <b>${SET.name}</b>. You have <b>${examMinutes(Q.length)} minutes</b>.</li>
          <li>Every question is multiple choice. Exactly one answer is correct.</li>
          <li>You can move between questions, change answers, and flag questions to revisit.</li>
          <li>The exam submits itself when time runs out. Refreshing the page keeps your answers and the timer.</li>
          <li>Answers and explanations are hidden until you submit. Have scratch paper ready.</li>
        </ul>
        <label class="check"><input type="checkbox" id="shuffle"> Shuffle question order</label>
        <div class="a-actions left"><button class="btn primary big" id="start">Start the ${examMinutes(Q.length)}-minute exam</button></div>
      </div>`;
    wireSetPicker("examSet", () => {
      if (location.hash !== "#/exam") history.replaceState(null, "", "#/exam");
      examIntro();
    });
    document.getElementById("start").onclick = () => {
      const order = document.getElementById("shuffle").checked ? shuffle(Q.map((q) => q.id)) : Q.map((q) => q.id);
      const now = Date.now();
      const ex = { set: SET.key, startedAt: now, endsAt: now + examMinutes(Q.length) * 60 * 1000, order, answers: {}, flags: {}, cur: 0 };
      setExam(ex);
      examRunner(ex);
    };
  }

  function examRunner(ex) {
    const go = (i) => { if (i < 0 || i >= Q.length) return; ex.cur = i; setExam(ex); draw(); window.scrollTo(0, 0); };
    const draw = () => {
      const q = byId(ex.order[ex.cur]);
      const answered = Object.keys(ex.answers).length;
      const pct = Math.round((answered / Q.length) * 100);
      app.innerHTML = `
        <div class="panel status sticky">
          ${progressBar(pct)}
          <div class="status-mid">Question ${ex.cur + 1} of ${ex.order.length}</div>
          <div class="status-right">
            <span class="timer" id="timer">--:--</span>
            <div class="pop-wrap">
              <button class="icon-btn" id="palBtn" title="All questions" aria-label="All questions">▦</button>
              <div class="popover" id="palPop" hidden>
                <div class="pop-title">${answered}/${ex.order.length} answered · ${Object.keys(ex.flags).length} flagged</div>
                <div class="palette">${ex.order.map((id, i) =>
                  `<button class="pal ${ex.answers[id] ? "answered" : ""} ${ex.flags[id] ? "flagged" : ""} ${i === ex.cur ? "current" : ""}" data-i="${i}">${i + 1}</button>`).join("")}</div>
              </div>
            </div>
            <button class="btn primary small" id="submitExam">Submit</button>
          </div>
        </div>
        <div class="qa">
          <article class="panel q-panel">
            <header class="panel-head">
              <h2>Question ${ex.cur + 1}</h2>
              ${aiBadge(SET)}
              <button class="flag ${ex.flags[q.id] ? "on" : ""}" id="flag">${ex.flags[q.id] ? "🚩 Flagged" : "⚐ Flag"}</button>
            </header>
            <div class="stem">${q.stem}</div>
          </article>
          <article class="panel a-panel">
            <header class="panel-head">
              <h2>Answer Options</h2>
              ${ex.answers[q.id] ? `<button class="linkish" id="clear">Clear</button>` : `<span class="muted small">Keys A–E</span>`}
            </header>
            ${optionsHTML(q, { selected: ex.answers[q.id] })}
            <div class="a-actions split">
              <button class="btn ghost" id="prev" ${ex.cur === 0 ? "disabled" : ""}>← Previous</button>
              <button class="btn soft" id="next" ${ex.cur === Q.length - 1 ? "disabled" : ""}>Next →</button>
            </div>
          </article>
        </div>`;
      renderMath();
      wirePopover("palBtn", "palPop");
      app.querySelectorAll(".opt").forEach((b) => (b.onclick = () => { ex.answers[q.id] = b.dataset.letter; setExam(ex); draw(); }));
      const clr = document.getElementById("clear");
      if (clr) clr.onclick = () => { delete ex.answers[q.id]; setExam(ex); draw(); };
      document.getElementById("flag").onclick = () => { if (ex.flags[q.id]) delete ex.flags[q.id]; else ex.flags[q.id] = true; setExam(ex); draw(); };
      document.getElementById("prev").onclick = () => go(ex.cur - 1);
      document.getElementById("next").onclick = () => go(ex.cur + 1);
      app.querySelectorAll(".pal").forEach((b) => (b.onclick = () => go(+b.dataset.i)));
      document.getElementById("submitExam").onclick = () => {
        const left = Q.length - Object.keys(ex.answers).length;
        const flagged = Object.keys(ex.flags).length;
        let msg = "Submit your exam now?";
        if (left) msg += `\n\n${left} question(s) are unanswered.`;
        if (flagged) msg += `\n${flagged} question(s) are flagged.`;
        if (confirm(msg)) submitExam(false);
      };
      tick();
    };
    const tick = () => {
      const rem = (ex.endsAt - Date.now()) / 1000;
      if (rem <= 0) { clearTimer(); submitExam(true); return; }
      const el = document.getElementById("timer");
      if (el) { el.textContent = "⏱ " + fmtTime(rem); el.classList.toggle("warn", rem < 300); }
    };
    clearTimer();
    timerHandle = setInterval(tick, 1000);
    document.onkeydown = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const i = LETTERS.indexOf(e.key.toUpperCase());
      if (i >= 0) { const b = app.querySelectorAll(".opt")[i]; if (b) b.click(); }
      else if (e.key === "ArrowRight") go(ex.cur + 1);
      else if (e.key === "ArrowLeft") go(ex.cur - 1);
    };
    draw();
  }

  function submitExam(timedOut) {
    clearTimer();
    document.onkeydown = null;
    const ex = getExam();
    if (!ex) { location.hash = "#/exam"; return; }
    useSet(ex.set || "sample");
    const finishedAt = Math.min(Date.now(), ex.endsAt);
    let score = 0;
    Q.forEach((q) => { if (ex.answers[q.id] === q.answer) score++; });
    const attempt = { id: Date.now(), date: new Date().toISOString(), set: SET.key, score, total: Q.length, seconds: Math.round((finishedAt - ex.startedAt) / 1000), answers: ex.answers, timedOut: !!timedOut };
    const history = store.get("history", []);
    history.unshift(attempt);
    store.set("history", history.slice(0, 20));
    store.del("exam");
    location.hash = "#/results?id=" + attempt.id;
  }

  // ---------- Results ----------
  function topicBars(rows, setKey) {
    return `<div class="topic-bars">${rows.map(([k, ok, n]) => {
      const p = n ? Math.round((ok / n) * 100) : 0;
      return `<a class="tbar" href="#/practice?topic=${k}&set=${setKey}">
        <span class="tbar-name">${T[k].icon} ${T[k].name}</span>
        <span class="tbar-track"><span class="tbar-fill ${p >= 80 ? "hi" : p >= 50 ? "mid" : "lo"}" style="width:${p}%"></span></span>
        <span class="tbar-val">${ok}/${n}</span></a>`;
    }).join("")}</div>`;
  }

  function viewResults(params) {
    setActiveNav("history");
    const history = store.get("history", []);
    const id = +params.get("id");
    const at = history.find((x) => x.id === id) || history[0];
    if (!at) { app.innerHTML = `<div class="panel empty">No exam results yet. <a href="#/exam">Take a mock exam</a>.</div>`; return; }

    const S = findSet(at.set || "sample") || SETS[0];
    const AQ = S.questions;
    const pct = Math.round((at.score / (at.total || AQ.length)) * 100);
    const byTopic = {};
    AQ.forEach((q) => { const b = (byTopic[q.topic] = byTopic[q.topic] || { n: 0, ok: 0 }); b.n++; if (at.answers[q.id] === q.answer) b.ok++; });
    const show = params.get("show") || "wrong";
    const rows = AQ.filter((q) => show === "all" || at.answers[q.id] !== q.answer);

    app.innerHTML = `
      <div class="page-head"><h1>Exam results ${aiBadge(S)}</h1><p class="muted">${S.name} · ${new Date(at.date).toLocaleString()}${at.timedOut ? " · submitted automatically when time ran out" : ""}</p></div>
      <div class="panel result-top">
        <div class="score-ring" style="--p:${pct}"><div><span class="big-num">${at.score}</span><span class="muted">/ ${at.total || 40}</span></div></div>
        <div class="result-meta">
          <div class="stat"><span class="stat-num">${pct}%</span><span class="stat-label">Score</span></div>
          <div class="stat"><span class="stat-num">${fmtTime(at.seconds)}</span><span class="stat-label">Time used</span></div>
          <div class="stat"><span class="stat-num">${AQ.length - Object.keys(at.answers).length}</span><span class="stat-label">Left blank</span></div>
        </div>
      </div>
      <section>
        <h2>By topic</h2>
        <div class="panel">${topicBars(Object.entries(byTopic).sort((a, b) => a[1].ok / a[1].n - b[1].ok / b[1].n).map(([k, b]) => [k, b.ok, b.n]), S.key)}
        <p class="muted small">Weakest topics are listed first. Click one to practice it.</p></div>
      </section>
      <section>
        <div class="row-between">
          <h2>Review</h2>
          <div class="seg">
            <a class="${show === "wrong" ? "on" : ""}" href="#/results?id=${at.id}&show=wrong">Missed (${AQ.length - at.score})</a>
            <a class="${show === "all" ? "on" : ""}" href="#/results?id=${at.id}&show=all">All ${AQ.length}</a>
          </div>
        </div>
        ${rows.length ? rows.map((q) => reviewItem(q, at.answers[q.id])).join("") : `<div class="panel empty">🎉 Perfect. Nothing to review.</div>`}
      </section>
      <div class="a-actions"><a class="btn primary" href="#/exam?set=${S.key}">Take another exam</a><a class="btn ghost" href="#/history">All attempts</a></div>`;
    renderMath();
  }

  function reviewItem(q, given) {
    const ok = given === q.answer;
    return `
      <details class="panel review ${ok ? "ok" : "bad"}">
        <summary>
          <span class="review-icon">${ok ? "✅" : "❌"}</span>
          <span class="review-title">Problem ${q.id} <span class="muted">· ${T[q.topic].name}</span></span>
          <span class="review-ans">${given ? `You: <b>${given}</b>` : "<i>blank</i>"} · Answer: <b>${q.answer}</b></span>
        </summary>
        <div class="review-body">
          <div class="stem">${q.stem}</div>
          ${optionsHTML(q, { selected: given, answer: q.answer, reveal: true, isStatic: true })}
          <div class="feedback inline">${solutionHTML(q)}</div>
        </div>
      </details>`;
  }

  // ---------- History ----------
  function viewHistory() {
    setActiveNav("history");
    const history = store.get("history", []);
    const setName = (a) => { const s = findSet(a.set || "sample"); return s ? `${setIcon(s)} ${s.label}` : a.set; };
    const mastery = (s) => {
      const prog = getProgress(s.key), counts = {}, ok = {};
      s.questions.forEach((q) => {
        counts[q.topic] = (counts[q.topic] || 0) + 1;
        if (prog[q.id] && prog[q.id].correct) ok[q.topic] = (ok[q.topic] || 0) + 1;
      });
      return topicBars(Object.keys(T).filter((k) => counts[k]).map((k) => [k, ok[k] || 0, counts[k]]), s.key);
    };

    app.innerHTML = `
      <div class="page-head"><h1>My progress</h1><p class="muted">Saved only in this browser.</p></div>
      <section>
        <h2>Mock exam attempts</h2>
        ${history.length ? `
          <div class="panel">
            <div class="spark">${history.slice().reverse().map((a) =>
              `<a href="#/results?id=${a.id}" class="spark-bar" style="height:${Math.max(4, (a.score / (a.total || 40)) * 100)}%" title="${a.score}/${a.total || 40} · ${new Date(a.date).toLocaleDateString()}"></a>`).join("")}</div>
            <table class="data wide">
              <thead><tr><th>Date</th><th>Set</th><th>Score</th><th>Time</th><th></th></tr></thead>
              <tbody>${history.map((a) => `
                <tr><td>${new Date(a.date).toLocaleString()}</td><td>${setName(a)}</td><td><b>${a.score}</b>/${a.total || 40} (${Math.round((a.score / (a.total || 40)) * 100)}%)</td><td>${fmtTime(a.seconds)}</td><td><a href="#/results?id=${a.id}">Review →</a></td></tr>`).join("")}
              </tbody>
            </table>
            <button class="linkish" id="clearHist">Clear exam history</button>
          </div>` :
          `<div class="panel empty">No attempts yet. <a href="#/exam">Take your first mock exam</a>.</div>`}
      </section>
      <section>
        <h2>Practice mastery</h2>
        <div class="grid sets">
          ${SETS.map((s) => `<div class="panel"><h3>${setIcon(s)} ${s.name}</h3>${mastery(s)}</div>`).join("")}
        </div>
      </section>`;
    const c = document.getElementById("clearHist");
    if (c) c.onclick = () => { if (confirm("Delete all exam attempts?")) { store.set("history", []); route(); } };
  }

  // ---------- Study guide ----------
  function viewGuide() {
    setActiveNav("guide");
    const byTopic = {};
    Q.forEach((q) => (byTopic[q.topic] = byTopic[q.topic] || []).push(q.id));
    const G = window.GUIDE;
    app.innerHTML = `
      <div class="page-head"><h1>Study guide</h1><p class="muted">The core ideas behind the sample problems and every item on the official syllabus, organized by topic.</p></div>
      <nav class="toc">${Object.entries(T).map(([k, t]) => `<a href="#/guide" data-jump="g-${k}">${t.icon} ${t.name}</a>`).join("")}</nav>
      ${(window.SYLLABUS || []).length ? `
      <section class="panel guide syllabus">
        <h2>📋 Official syllabus</h2>
        <p class="muted">What the junior division covers, and where each item is explained below.</p>
        <div class="syllabus-grid">${window.SYLLABUS.map(([area, items]) => `
          <div><h3>${area}</h3><ul>${items.map(([text, k]) => `
            <li>${text} ${T[k] ? `<a href="#/guide" data-jump="g-${k}">→ ${T[k].name}</a>` : ""}</li>`).join("")}</ul></div>`).join("")}
        </div>
      </section>` : ""}
      ${Object.entries(T).map(([k, t]) => `
        <section class="panel guide" id="g-${k}">
          <h2>${t.icon} ${t.name}</h2>
          ${G[k] || ""}
          <p class="practice-links">Practice (${SET.label}): ${(byTopic[k] || []).map((id) => `<a href="#/practice?topic=${k}&q=${id}&set=${SET.key}">#${id}</a>`).join(" ")}</p>
        </section>`).join("")}
      <section class="panel guide">
        <h2>🎯 Test-taking tips</h2>
        <ul>
          <li><b>Pace yourself:</b> 60 minutes for 40 questions is 90 seconds each. Flag anything that takes over 2 minutes and come back to it.</li>
          <li><b>Trace code by hand.</b> Write down each variable's value line by line.</li>
          <li><b>Plug in numbers.</b> For "which is guaranteed / always true" questions, try a few concrete values to rule out options.</li>
          <li><b>Read every option.</b> Many wrong choices are "half right", with a correct fact and a wrong reason.</li>
          <li><b>Watch for traps:</b> sign errors, off-by-one indexing, adding vs multiplying, and "accuracy" vs "cost".</li>
        </ul>
      </section>`;
    renderMath();
    app.querySelectorAll("[data-jump]").forEach((a) => (a.onclick = (e) => {
      e.preventDefault();
      document.getElementById(a.dataset.jump).scrollIntoView({ behavior: "smooth" });
    }));
  }

  // ---------- Theme toggle (light by default, like the design) ----------
  const applyTheme = (t) => { document.documentElement.dataset.theme = t === "dark" ? "dark" : "light"; };
  applyTheme(store.get("theme", "light"));
  document.getElementById("theme").onclick = () => {
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    store.set("theme", next); applyTheme(next);
  };

  // Mobile nav
  document.getElementById("burger").onclick = () => document.body.classList.toggle("nav-open");
  document.querySelectorAll(".nav a").forEach((a) => a.addEventListener("click", () => document.body.classList.remove("nav-open")));

  // One-time move after the linear algebra drill was split in two:
  // old la1 questions 31–50 are now la2 questions 1–20.
  function migrateLinalgSplit() {
    if (store.get("migrated:la-split", false)) return;
    ["progress", "picks"].forEach((kind) => {
      const old = store.get(kind + ":la1", null);
      if (!old) return;
      const keep = {}, moved = store.get(kind + ":la2", {});
      Object.keys(old).forEach((id) => {
        if (+id > 30) { if (!(id - 30 in moved)) moved[id - 30] = old[id]; }
        else keep[id] = old[id];
      });
      store.set(kind + ":la1", keep);
      if (Object.keys(moved).length) store.set(kind + ":la2", moved);
    });
    // An unfinished exam over the old 50-question set can't be resumed.
    const ex = store.get("exam", null);
    if (ex && ex.set === "la1" && (ex.order || []).some((id) => id > 30)) store.del("exam");
    store.set("migrated:la-split", true);
  }

  async function start() {
    app.innerHTML = `<div class="panel empty">Loading questions…</div>`;
    try {
      const bank = await window.loadQuestionBank();
      SETS = bank.sets;
      T = bank.topics;
      // One-time move of progress saved before question sets existed.
      const old = store.get("progress", null);
      if (old && !store.get("progress:sample", null)) store.set("progress:sample", old);
      if (old) store.del("progress");
      migrateLinalgSplit();
      useSet(store.get("set", SETS[0].key));
      window.QUESTION_SETS = SETS; // handy for debugging in the console
      route();
    } catch (e) {
      app.innerHTML = `
        <div class="panel load-error">
          <h2>Couldn't load the questions</h2>
          <p>${e.message}</p>
          ${e.fileProtocol || location.protocol === "file:" ? `
          <p>Browsers block a page opened straight from a file from reading <code>questions.xlsx</code>.
          Double-click <b>preview.bat</b> in the project folder, or run
          <code>python -m http.server 8000</code> there and open <a href="http://localhost:8000">http://localhost:8000</a>.</p>
          <p>The live GitHub Pages site doesn't have this problem.</p>` : ""}
        </div>`;
    }
  }
  if (document.readyState === "complete") start();
  else window.addEventListener("load", start);
})();
