// Prüft die Nachsprech-Bewertung direkt aus index.html: richtig Gesprochenes darf nie als Fehler zählen.
// Start: node --test tests/*.test.mjs*.test.mjs
import test from "node:test"; import assert from "node:assert"; import fs from "node:fs";
const html = fs.readFileSync(new URL("../index.html", import.meta.url), "utf8");
const code = html.slice(html.indexOf("// ---------- Nachsprech-Abgleich"), html.indexOf("function grade("));
const {matchWords} = new Function(code + "; return {matchWords};")();
const data = JSON.parse(fs.readFileSync(new URL("./erkennung.json", import.meta.url), "utf8"));
const pct = (s, h) => { const x = matchWords(s.split(" "), [h]); return x.filter(Boolean).length / x.length; };
const lessons = JSON.parse(html.match(/const LESSONS = (\[.*\]);/)[1]);

test("Brians Aufnahmen (von Spracherkennung abgeschrieben) zählen voll", () => {
  for (const [s, h] of data.brian_aufnahmen) assert.strictEqual(pct(s, h), 1, `${s} ← ${h}`);
});
test("Zahlen, Kurzformen, gleich klingende Wörter sind kein Fehler", () => {
  for (const [s, h] of data.typische_schreibweisen) assert.strictEqual(pct(s, h), 1, `${s} ← ${h}`);
});
test("Echte Fehler werden weiter erkannt", () => {
  for (const [s, h] of data.echte_fehler) assert.ok(pct(s, h) <= 0.5, `${s} ← ${h}`);
});
test("Jeder Lektionssatz passt zu sich selbst", () => {
  for (const l of lessons) for (const s of l.sentences) assert.strictEqual(pct(s.english, s.english), 1, s.english);
});
test("Jedes Übungswort ist als Einzelwort erkennbar", () => {
  for (const l of lessons) for (const s of l.sentences) for (const w of s.english.split(" ")) assert.ok(matchWords([w], [w.toLowerCase()])[0], w);
});
