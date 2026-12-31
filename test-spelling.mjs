/* The practice sheets, read back and checked against the app's own lists.

     node test-spelling.mjs [../SYVT]

   Words come from the finished pages; right and wrong are looked up in the
   app's tool/words, not taken from the script that draws the sheets. */
import { readFileSync, existsSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const { make, draw, ROWS } = createRequire(import.meta.url)("./spelling.js");
const app = [process.argv[2], join(here, "../SYVT")].filter(Boolean).map((p) => join(p, "tool/words")).find(existsSync);
if (!app) { console.error("the app's lists: node test-spelling.mjs <folder of the SYVT app>"); process.exit(1); }

let checks = 0, failed = 0;
const ok = (yes, what) => { checks++; if (!yes) { failed++; if (failed < 25) console.log("FAILED", what); } };
const unesc = (s) => s.replace(/<[^>]+>/g, "").replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&").replace(/&shy;/g, "");
const plain = (s) => s.replace(/’/g, "'");
const json = (f) => JSON.parse(readFileSync(join(app, f + ".json"), "utf8"));

// right form -> its wrong forms, in the first four levels
const list = (levels) => new Map(levels.slice(0, 4).flatMap((l) => l.words).map((w) => [plain(w.r), w.w.map(plain)]));
const germany = json("de_germany").words;

const PAGES = { en: "commonly-misspelled-words.html", de: "de/schwierige-woerter.html", fr: "fr/mots-difficiles.html" };
for (const [lang, file] of Object.entries(PAGES)) {
  const page = readFileSync(join(here, file), "utf8");
  const ui = JSON.parse(/<script type="application\/json" id="ui">(.*?)<\/script>/s.exec(page)[1]);
  const lists = json(lang), known = list(lists.levels), everyRight = new Set(lists.levels.flatMap((l) => l.words).map((w) => plain(w.r).toLowerCase()));

  for (const spelling of lang === "de" ? ["ch", "de"] : [""]) {
    const right = new Map(known);
    if (spelling === "de") for (const g of germany) if (right.has(g.swiss)) { right.delete(g.swiss); right.set(g.r, g.w); }
    const rules = [...page.matchAll(/<section class="card rule" id="(\w+)">\s*<h2>(.*?)<\/h2>.*?<\/section>/gs)].map(([all, key, head]) => ({
      key, head: unesc(head),
      words: [...all.matchAll(/<(?:li|tr)><?.*?<\/(?:li|tr)>/gs)].map(([row]) => [...row.matchAll(/<b>(.*?)<\/b>/g)].map((m) => unesc(m[1])).concat(unesc(/<s>(.*?)<\/s>/.exec(row)?.[1] ?? "")))
        .filter((w) => w.length > 1).map((w) => ({ right: w[spelling === "de" && w.length === 3 ? 1 : 0], wrong: w[w.length - 1] })),
    }));
    ok(rules.length === (page.match(/data-rule=/g) || []).length && rules.length > 9, `${lang}: the rules are read`);
    for (const r of rules) {
      ok(r.words.length >= 8, `${lang} ${r.key}: ${r.words.length} words`);
      for (const w of r.words) {
        ok(right.get(plain(w.right))?.includes(plain(w.wrong)), `${lang}${spelling} ${r.key}: ${w.right} / ${w.wrong} is not in the app's list`);
        ok(!everyRight.has(plain(w.wrong).toLowerCase()), `${lang} ${r.key}: ${w.wrong} is a word itself`);
        if (spelling === "ch") ok(!w.right.includes("ß") && !w.wrong.includes("ß"), `ß in Swiss spelling: ${w.right}`);
      }
    }

    // sheets, drawn and read back
    for (const rule of ["mix", ...rules.map((r) => r.key)]) for (const task of ["pick", "check", "cover"]) for (let k = 0; k < 40; k++) {
      const seed = 10000 + ((k * 7919 + rule.length * 131 + task.length * 17) % 90000), name = `${lang}${spelling} ${rule} ${task} ${seed}`;
      const sheet = make(rules, rule, task, seed), again = make(rules, rule, task, seed), head = rules.find((r) => r.key === rule)?.head ?? ui.mix;
      ok(JSON.stringify(sheet) === JSON.stringify(again), name + ": the number gives another sheet");
      for (const letter of [false, true]) {
        const front = draw(sheet, ui, head, { letter }), back = draw(sheet, ui, head, { letter, solved: true });
        ok(!/undefined|NaN/.test(front + back), name + ": undefined");
        const texts = (svg, as) => [...svg.matchAll(new RegExp(`<text x="([\\d.]+)" y="([\\d.]+)"[^>]* data-as="${as}">(.*?)</text>`, "g"))].map((m) => ({ x: +m[1], y: +m[2], s: unesc(m[3]) }));
        const words = texts(front, "word"), W = letter ? 215.9 : 210, H = letter ? 279.4 : 297;
        const rows = [...new Set(words.map((w) => w.y))].map((y) => words.filter((w) => w.y === y).sort((a, b) => a.x - b.x));
        const want = rule === "mix" ? ROWS : Math.min(ROWS, rules.find((r) => r.key === rule).words.length);
        ok(rows.length === want, `${name}: ${rows.length} rows, not ${want}`);
        ok(texts(front, "answer").length === 0 && !/data-as="(ring|tick)/.test(front), name + ": an answer on the front");
        ok(JSON.stringify(texts(back, "word")) === JSON.stringify(words), name + ": other words on the answer page");
        ok(front.includes(ui.sheet + " " + seed) && back.includes(ui.sheet + " " + seed), name + ": the number is missing");
        const used = new Set();
        let good = 0;
        for (const row of rows) {
          const y = row[0].y, isRight = row.map((w) => right.has(plain(w.s)));
          const answer = texts(back, "answer").filter((a) => a.y === y).map((a) => a.s);
          const width = (s) => s.length * 5.2 * 0.6;
          ok(row.every((w, i) => w.x + width(w.s) < (row[i + 1]?.x ?? (task === "check" ? 76 : task === "cover" ? 79 : 122))), `${name}: ${row.map((w) => w.s)} too wide`);
          ok(y < H - 14 && row.every((w) => w.x > 10 && w.x < W - 10), name + ": off the paper");
          let solution;
          if (task === "pick") {
            ok(isRight.filter(Boolean).length === 1, `${name}: ${row.map((w) => w.s)} has not one right word`);
            solution = row[isRight.indexOf(true)].s;
            ok(right.get(plain(solution)).includes(plain(row[isRight.indexOf(false)].s)), `${name}: ${solution} beside another word's mistake`);
            const ring = [...back.matchAll(/<rect x="([\d.]+)" y="([\d.]+)" width="([\d.]+)" height="9"[^>]*data-as="ring(\d)"/g)].filter((m) => Math.abs(+m[2] + 6.3 - y) < 0.01);
            ok(ring.length === 1 && +ring[0][4] === isRight.indexOf(true) && Math.abs(+ring[0][1] + 3 - row[isRight.indexOf(true)].x) < 0.01, `${name}: the ring is round the wrong word: ${row.map((w) => w.s)}`);
            ok(answer.length === 1 && answer[0] === solution, `${name}: answer ${answer} for ${solution}`);
            if (isRight[0]) good++;
          } else if (task === "check") {
            const ticks = [...back.matchAll(/<path d="M([\d.]+) ([\d.]+)l[^>]*data-as="tick(\d)"/g)].filter((m) => Math.abs(+m[2] + 1.9 - y) < 0.01);
            ok(ticks.length === 1 && +ticks[0][3] === (isRight[0] ? 0 : 1), `${name}: the tick is wrong for ${row[0].s}`);
            if (isRight[0]) { good++; solution = row[0].s; ok(answer.length === 0, `${name}: ${answer} beside a right word`); }
            else { solution = answer[0]; ok(answer.length === 1 && right.get(plain(solution))?.includes(plain(row[0].s)), `${name}: ${answer} for ${row[0].s}`); }
          } else { solution = row[0].s; ok(isRight[0], `${name}: ${solution} to copy is misspelled`); }
          ok(!used.has(solution), `${name}: ${solution} twice`);
          used.add(solution);
        }
        if (task !== "cover") ok(Math.abs(good - rows.length / 2) <= 0.5, `${name}: ${good} of ${rows.length}`);
      }
    }
  }
}
console.log(`${checks.toLocaleString("en")} checks, ${failed} failed`);
process.exit(failed ? 1 : 0);
