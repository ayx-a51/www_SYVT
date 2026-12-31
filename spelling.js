/* The practice sheet on the tricky-words pages. The words are read off the
   page itself, so a sheet can only ever hold what the lists above it show.
   A sheet is made from a five-digit number, printed on it and on its answer
   page: the same number, rule and exercise give the same sheet again.
   Nothing is sent and nothing is stored. */
(function () {
  "use strict";

  var ROWS = 12;
  var INK = "#1E2646", SOFT = "#5B628A", LINE = "#8A90B0", VIOLET = "#5A31D6", MINT = "#14A08F", FAINT = "#E4DEF5";

  // ------------------------------------------------------- the sheet

  // the same run of numbers for the same start (mulberry32)
  function random(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function shuffle(list, rnd) {
    var out = list.slice();
    for (var i = out.length - 1; i > 0; i--) {
      var j = Math.floor(rnd() * (i + 1)), x = out[i];
      out[i] = out[j]; out[j] = x;
    }
    return out;
  }

  /* rules: [{key, head, words: [{right, wrong}]}]; key "mix" takes all of
     them, no two from one rule before every rule has had its turn. */
  function make(rules, key, task, seed) {
    var rnd = random(seed), words = [];
    if (key === "mix") {
      var piles = shuffle(rules, rnd).map(function (r) { return shuffle(r.words, rnd); }), taken = {};
      for (var i = 0; words.length < ROWS; i++) {
        var w = piles[i % piles.length].pop();
        if (w && !taken[w.right]) { taken[w.right] = true; words.push(w); }
      }
      words = shuffle(words, rnd);
    } else {
      words = shuffle(rules.filter(function (r) { return r.key === key; })[0].words, rnd).slice(0, ROWS);
    }
    // half of them one way, half the other, in no order that can be guessed
    var sides = shuffle(words.map(function (_, i) { return i % 2 === 0; }), rnd);
    return {
      task: task, seed: seed,
      rows: words.map(function (w, i) {
        if (task === "pick") return { right: w.right, shown: sides[i] ? [w.right, w.wrong] : [w.wrong, w.right], first: sides[i] };
        if (task === "check") return { right: w.right, shown: [sides[i] ? w.right : w.wrong], ok: sides[i] };
        return { right: w.right, shown: [w.right] };
      })
    };
  }

  // ----------------------------------------------- drawn, in millimetres

  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function text(x, y, s, size, o) {
    o = o || {};
    return '<text x="' + x + '" y="' + y + '" font-size="' + size + '" fill="' + (o.fill || INK) + '"' +
      (o.weight ? ' font-weight="' + o.weight + '"' : ' font-weight="600"') + (o.at ? ' text-anchor="' + o.at + '"' : "") +
      (o.as ? ' data-as="' + o.as + '"' : "") + ">" + esc(s) + "</text>";
  }
  function line(x1, x2, y) {
    return '<line x1="' + x1 + '" y1="' + y + '" x2="' + x2 + '" y2="' + y + '" stroke="' + LINE + '" stroke-width=".35"/>';
  }
  function wrap(s, most) {
    var lines = [""];
    s.split(" ").forEach(function (word) {
      var last = lines[lines.length - 1];
      if (last && (last + " " + word).length > most) lines.push(word);
      else lines[lines.length - 1] = last ? last + " " + word : word;
    });
    return lines;
  }

  function draw(sheet, ui, head, o) {
    var W = o.letter ? 215.9 : 210, H = o.letter ? 279.4 : 297, X = 15, R = W - 15, out = [], solved = o.solved;
    out.push(text(X, 21, (solved ? ui.answers : "") + ui.head, 8, { weight: 800 }));
    out.push(text(X, 28.5, head + " \u00b7 " + ui.tasks[sheet.task], 4.1, { fill: SOFT, weight: 700 }));
    if (!solved) {
      out.push(text(X, 40, ui.name, 4, { fill: SOFT }), line(X + 18, X + 104, 40.6));
      out.push(text(R - 62, 40, ui.date, 4, { fill: SOFT }), line(R - 48, R, 40.6));
    }
    if (!solved) wrap(ui.say[sheet.task], 76).forEach(function (l, i, all) {
      out.push(text(X, (all.length > 1 ? 47.5 : 50) + i * 5.6, l, 4.4, { weight: 700 }));
    });

    var top = 57, cover = sheet.task === "cover";
    if (cover) {
      top = 64;
      out.push(text(X + 9, 62, ui.cols[0], 3.6, { fill: SOFT }), text(X + 64, 62, ui.cols[1], 3.6, { fill: SOFT }), text(X + 125, 62, ui.cols[2], 3.6, { fill: SOFT }));
    }
    var step = (H - top - 17) / ROWS;
    sheet.rows.forEach(function (row, i) {
      var y = top + step * (i + 1) - step * 0.32;
      if (i) out.push('<line x1="' + X + '" y1="' + (top + step * i) + '" x2="' + R + '" y2="' + (top + step * i) + '" stroke="' + FAINT + '" stroke-width=".3"/>');
      out.push(text(X + 4, y, i + 1, 3.8, { fill: SOFT, at: "end" }));
      if (sheet.task === "pick") {
        if (solved) {
          var at = row.first ? 0 : 1, wide = row.right.length * 3.05 + 6;
          out.push('<rect x="' + (X + 9 + at * 48 - 3) + '" y="' + (y - 6.3) + '" width="' + wide.toFixed(1) + '" height="9" rx="4.5" fill="none" stroke="' + MINT + '" stroke-width=".7" data-as="ring' + at + '"/>');
        }
        out.push(text(X + 9, y, row.shown[0], 5.2, { as: "word" }), text(X + 57, y, row.shown[1], 5.2, { as: "word" }));
        out.push(line(X + 107, R, y + 1));
        if (solved) out.push(text(X + 109, y, row.right, 5.2, { fill: VIOLET, weight: 700, as: "answer" }));
      } else if (sheet.task === "check") {
        out.push(text(X + 9, y, row.shown[0], 5.2, { as: "word" }));
        [ui.yes, ui.no].forEach(function (label, k) {
          var bx = X + 61 + k * 25;
          out.push('<rect x="' + bx + '" y="' + (y - 4.6) + '" width="5.4" height="5.4" rx="1.2" fill="none" stroke="' + INK + '" stroke-width=".4"/>', text(bx + 7.2, y, label, 3.9));
          if (solved && row.ok === (k === 0)) {
            out.push('<path d="M' + (bx + 1.1) + " " + (y - 1.9) + "l1.4 1.5l2.6 -3.5" + '" fill="none" stroke="' + MINT + '" stroke-width=".9" stroke-linecap="round" stroke-linejoin="round" data-as="tick' + k + '"/>');
          }
        });
        out.push(line(X + 113, R, y + 1));
        if (solved && !row.ok) out.push(text(X + 115, y, row.right, 5.2, { fill: VIOLET, weight: 700, as: "answer" }));
      } else {
        out.push(text(X + 9, y, row.shown[0], 5.2, { as: "word" }), line(X + 64, X + 120, y + 1), line(X + 125, R, y + 1));
      }
    });
    out.push(text(X, H - 8.5, "syvt.me", 3.3, { fill: SOFT }), text(R, H - 8.5, ui.sheet + " " + sheet.seed, 3.3, { fill: SOFT, at: "end" }));
    var label = (solved ? ui.answers : "") + ui.head + ", " + head + ", " + ui.tasks[sheet.task] + ", " + ui.sheet + " " + sheet.seed;
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="' + esc(label) + '">' +
      '<rect width="' + W + '" height="' + H + '" fill="#fff"/>' + out.join("") + "</svg>";
  }

  if (typeof module !== "undefined" && module.exports) { module.exports = { make: make, draw: draw, ROWS: ROWS }; return; }

  // -------------------------------------------------------- the page

  var tool = document.getElementById("tool"), ui = JSON.parse(document.getElementById("ui").textContent);
  var german = !!ui.spelling, TASKS = ["pick", "check", "cover"];

  function read(spelling) {
    return Array.prototype.map.call(document.querySelectorAll(".rule"), function (card) {
      return {
        key: card.id, head: card.querySelector("h2").textContent,
        words: Array.prototype.map.call(card.querySelectorAll(".pairs li, .pairs tbody tr"), function (row) {
          var right = row.querySelectorAll("b");
          return { right: right[spelling === "de" && right[1] ? 1 : 0].textContent, wrong: row.querySelector("s").textContent };
        })
      };
    });
  }

  /* Swiss spelling, unless the browser says German from a country that
     writes ß. Without a country it stays with the page's own spelling. */
  function spellingHere() {
    var all = navigator.languages || [navigator.language || ""];
    for (var i = 0; i < all.length; i++) {
      var m = /^de-(?:[a-z]{4}-)?([a-z]{2})$/i.exec(all[i] || "");
      if (m) return /^(ch|li)$/i.test(m[1]) ? "ch" : "de";
    }
    return "ch";
  }
  function fresh() { return 10000 + Math.floor(Math.random() * 90000); }

  var state = { rule: "mix", task: "pick", spelling: german ? spellingHere() : "", n: fresh(),
    letter: /^(en-(us|ca)|es-(mx|us)|fr-ca)$/i.test(navigator.language || "") };
  var rules = read(state.spelling);

  // an address with a sheet in it: #rule=ie&task=pick&sheet=12345
  var asked = {};
  if (location.hash.indexOf("=") !== -1) {
    location.hash.slice(1).split("&").forEach(function (p) { var i = p.indexOf("="); asked[p.slice(0, i)] = p.slice(i + 1); });
    if (asked.rule === "mix" || rules.some(function (r) { return r.key === asked.rule; })) state.rule = asked.rule;
    if (TASKS.indexOf(asked.task) !== -1) state.task = asked.task;
    if (asked.paper) state.letter = asked.paper === "letter";
    if (german && (asked.spelling === "ch" || asked.spelling === "de")) { state.spelling = asked.spelling; rules = read(state.spelling); }
    if (/^[1-9]\d{4}$/.test(asked.sheet || "")) state.n = +asked.sheet;
  }

  function el(tag, attrs, inside) {
    var e = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      if (k === "text") e.textContent = attrs[k];
      else if (attrs[k] !== false) e.setAttribute(k, attrs[k] === true ? "" : attrs[k]);
    });
    (inside || []).forEach(function (c) { e.appendChild(c); });
    return e;
  }
  function pills(name, legend, options, chosen, change) {
    return el("fieldset", { class: "pills" }, [el("legend", { text: legend }), el("div", {}, options.map(function (o) {
      var input = el("input", { type: "radio", name: name, value: o[0], checked: o[0] === chosen });
      input.addEventListener("change", function () { change(o[0]); });
      return el("label", {}, [input, el("span", { text: o[1] })]);
    }))]);
  }

  var select = el("select", { id: "rule" }, [el("option", { value: "mix", text: ui.mix })].concat(rules.map(function (r) { return el("option", { value: r.key, text: r.head }); })));
  select.value = state.rule;
  select.addEventListener("change", function () { state.rule = select.value; show(true); });

  var controls = el("div", { class: "controls" }, [
    el("div", { class: "pick" }, [el("label", { for: "rule", text: ui.rule }), select]),
    pills("task", ui.task, TASKS.map(function (t) { return [t, ui.tasks[t]]; }), state.task, function (v) { state.task = v; show(true); })
  ]);
  if (german) controls.appendChild(pills("spelling", ui.spelling, [["ch", ui.ch], ["de", ui.de]], state.spelling, function (v) { state.spelling = v; rules = read(v); show(false); }));
  controls.appendChild(pills("paper", ui.paper, [["a4", "A4"], ["letter", ui.letter]], state.letter ? "letter" : "a4", function (v) { state.letter = v === "letter"; show(false); }));

  var again = el("button", { type: "button", class: "btn", text: ui.again });
  var print = el("button", { type: "button", class: "btn main", text: ui.print });
  var both = el("input", { type: "checkbox", checked: true });
  var too = el("label", { class: "check" }, [both, el("span", { text: ui.too })]);
  var sheets = el("div", { id: "sheets" });

  /* The paper's size, as a rule in this page's own stylesheet: its security
     policy takes no style that is written into the page. */
  var style = Array.prototype.filter.call(document.styleSheets, function (s) { return /spelling\.css/.test(s.href || ""); })[0], paperRule = -1;
  function paper(size) {
    if (!style) return;
    try {
      if (paperRule !== -1) style.deleteRule(paperRule);
      paperRule = style.insertRule("@page{size:" + size + " portrait;margin:0}", style.cssRules.length);
    } catch (e) { /* the printer's own paper, then */ }
  }

  function show(renew, quiet) {
    if (renew) state.n = fresh();
    var rule = rules.filter(function (r) { return r.key === state.rule; })[0], head = rule ? rule.head : ui.mix;
    var sheet = make(rules, state.rule, state.task, state.n), answers = state.task !== "cover";
    // drawn from this page's own words, each of them escaped
    sheets.innerHTML = '<div class="paper">' + draw(sheet, ui, head, { letter: state.letter }) + "</div>" +
      (answers ? '<div class="paper solution">' + draw(sheet, ui, head, { letter: state.letter, solved: true }) + "</div>" : "");
    too.hidden = !answers;
    paper(state.letter ? "letter" : "A4");
    if (quiet) return;
    var hash = "#rule=" + state.rule + "&task=" + state.task + (german ? "&spelling=" + state.spelling : "") + "&paper=" + (state.letter ? "letter" : "a4") + "&sheet=" + state.n;
    try { history.replaceState(null, "", hash); } catch (e) {}
  }

  again.addEventListener("click", function () { show(true); });
  print.addEventListener("click", function () { window.print(); });
  both.addEventListener("change", function () { sheets.classList.toggle("sheet-only", !both.checked); });
  Array.prototype.forEach.call(document.querySelectorAll("a[data-rule]"), function (a) {
    a.addEventListener("click", function (e) {
      e.preventDefault();
      state.rule = select.value = a.getAttribute("data-rule");
      show(true);
      document.getElementById("sheet").scrollIntoView({ behavior: "instant" });
      select.focus({ preventScroll: true });
    });
  });

  tool.appendChild(controls);
  tool.appendChild(el("div", { class: "go" }, [again, print, too]));
  tool.appendChild(sheets);
  show(false, true);
  if (asked.sheet) document.getElementById("sheet").scrollIntoView({ behavior: "instant" });
})();
