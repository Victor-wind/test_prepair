// Loads question sets and topics from questions.xlsx (via SheetJS).
// Sheet "Sets":      key | label | name | sheet | ai_generated | description   (one row per question set)
// Question sheets:   id | topic | question | A | B | C | D | E | answer | explanation | details | followup | followup_answer
// Sheet "Topics":    key | name | icon
(function () {
  "use strict";
  const XLSX_FILE = "questions.xlsx";

  const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const str = (v) => (v == null ? "" : String(v)).replace(/\r\n?/g, "\n").trim();

  // Turn ```code``` fences into code blocks, and plain-text paragraphs into <p>.
  function toHTML(text, wrapParagraphs) {
    const parts = [];
    let html = str(text).replace(/```[^\n]*\n?([\s\S]*?)\n?```/g, (m, code) => {
      parts.push(`<pre class="code"><code>${esc(code.replace(/\s+$/, ""))}</code></pre>`);
      return `\u0000${parts.length - 1}\u0000`;
    });
    if (wrapParagraphs) {
      html = html.split(/\n\s*\n/).map((chunk) => {
        chunk = chunk.trim();
        if (!chunk) return "";
        if (/^(<|\u0000)/.test(chunk)) return chunk; // already HTML or a code block
        return `<p>${chunk.replace(/\n/g, "<br>")}</p>`;
      }).join("");
    }
    return html.replace(/\u0000(\d+)\u0000/g, (m, i) => parts[+i]);
  }

  function rows(wb, name) {
    const ws = wb.Sheets[name];
    if (!ws) throw new Error(`The sheet "${name}" is missing from ${XLSX_FILE}.`);
    return window.XLSX.utils.sheet_to_json(ws, { defval: "" });
  }

  window.loadQuestionBank = async function () {
    if (!window.XLSX) throw new Error("The spreadsheet reader (SheetJS) didn't load. Check your internet connection.");
    let res;
    try {
      res = await fetch(XLSX_FILE, { cache: "no-cache" });
    } catch (e) {
      const err = new Error(`Couldn't read ${XLSX_FILE}.`);
      err.fileProtocol = location.protocol === "file:";
      throw err;
    }
    if (!res.ok) throw new Error(`Couldn't read ${XLSX_FILE} (HTTP ${res.status}).`);
    const wb = window.XLSX.read(await res.arrayBuffer(), { type: "array" });

    const topics = {};
    rows(wb, "Topics").forEach((r) => {
      const key = str(r.key);
      if (key) topics[key] = { name: str(r.name) || key, icon: str(r.icon) };
    });

    const warnings = [];

    // Which question sets exist. Without a Sets sheet, fall back to the single "Questions" sheet.
    let setRows = wb.Sheets.Sets ? rows(wb, "Sets") : [];
    setRows = setRows.filter((r) => str(r.key) && str(r.sheet));
    if (!setRows.length) setRows = [{ key: "sample", label: "Questions", name: "Questions", sheet: "Questions" }];

    const sets = [];
    setRows.forEach((s) => {
      const sheet = str(s.sheet);
      if (!wb.Sheets[sheet]) { warnings.push(`Set "${str(s.key)}": sheet "${sheet}" not found. Skipped.`); return; }
      const questions = parseQuestions(rows(wb, sheet), sheet, topics, warnings);
      if (!questions.length) { warnings.push(`Set "${str(s.key)}" has no valid questions. Skipped.`); return; }
      sets.push({
        key: str(s.key),
        label: str(s.label) || str(s.name) || str(s.key),
        name: str(s.name) || str(s.label) || str(s.key),
        description: str(s.description),
        ai: /^(y|yes|true|1)$/i.test(str(s.ai_generated)),
        questions,
      });
    });
    if (!sets.length) throw new Error(`No questions found in ${XLSX_FILE}.`);
    warnings.forEach((w) => console.warn("[questions.xlsx]", w));
    return { sets, topics, warnings };
  };

  function parseQuestions(sheetRows, sheet, topics, warnings) {
    const questions = [];
    sheetRows.forEach((r, i) => {
      const line = `${sheet} row ${i + 2}`;
      const id = Number(r.id);
      const question = str(r.question);
      if (!question && !str(r.A)) return; // blank row
      const choices = ["A", "B", "C", "D", "E"].map((L) => str(r[L])).filter(Boolean);
      const answer = str(r.answer).toUpperCase();
      let topic = str(r.topic);
      if (!Number.isFinite(id)) { warnings.push(`${line}: missing or invalid id. Skipped.`); return; }
      if (choices.length < 2) { warnings.push(`${line} (id ${id}): needs at least 2 choices. Skipped.`); return; }
      if (!/^[A-E]$/.test(answer) || "ABCDE".indexOf(answer) >= choices.length) {
        warnings.push(`${line} (id ${id}): answer "${r.answer}" doesn't match a choice. Skipped.`); return;
      }
      if (!topics[topic]) {
        warnings.push(`${line} (id ${id}): unknown topic "${topic}". Put under "Other".`);
        topic = "other";
        topics.other = topics.other || { name: "Other", icon: "📌" };
      }
      if (questions.some((q) => q.id === id)) warnings.push(`${line}: duplicate id ${id}.`);
      questions.push({
        id, topic, answer,
        stem: toHTML(question, true),
        choices: choices.map((c) => toHTML(c, false)),
        explanation: toHTML(r.explanation, true),
        // Optional columns: longer walkthrough, and a harder follow-up with its answer.
        details: toHTML(r.details, true),
        followup: toHTML(r.followup, true),
        followupAnswer: toHTML(r.followup_answer, true),
      });
    });
    questions.sort((a, b) => a.id - b.id);
    return questions;
  }
})();
