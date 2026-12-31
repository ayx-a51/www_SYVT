#!/usr/bin/env python3
"""Writes the pages that exist once per language, so that they cannot drift.

  de/index.html, fr/index.html   the game, from index.html and the strings
                                 in syvt.js
  commonly-misspelled-words.html,
  de/schwierige-woerter.html,
  fr/mots-difficiles.html        the tricky words, from pages/*.py
  sitemap.xml                    the entries of all of these

    python3 make-pages.py           write them
    python3 make-pages.py --check   say whether they are up to date

Every word on the words pages, right form and wrong form, has to stand in
words.js that way, in levels 1 to 4. This script stops if one does not.
"""

import html
import importlib.util
import json
import re
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
SITE = "https://syvt.me/"
DATE = "2026-12-31"          # when these pages last changed, for the sitemap
LANGS = ["en", "de", "fr"]
FREE = 4                     # the levels the page plays, whose words are public

START = {
    "de": {
        "desc": "Rechtschreibspiel für Kinder und Erwachsene: Wörter fallen vom Himmel, richtige nach rechts, falsche nach links. Vier Level gratis hier im Browser.",
        "short": "Wörter fallen vom Himmel. Nach rechts, wenn sie richtig geschrieben sind, nach links, wenn nicht.",
        "ld": "Wörter fallen vom Himmel, du sortierst sie: nach rechts, wenn ein Wort richtig geschrieben ist, nach links, wenn nicht. Auf Deutsch, Englisch und Französisch, mit Kopfrechnen zwischendurch. Eine Wiese und eine Galaxie für die Kinder, eine ruhige Seite für die Erwachsenen.",
        "locale": "de_DE", "image": "og-de.jpg", "size": (1024, 500),
    },
    "fr": {
        "desc": "Jeu d’orthographe : des mots tombent du ciel et tu les tries, à droite s’ils sont bien écrits, à gauche sinon. Quatre niveaux gratuits dans le navigateur.",
        "short": "Des mots tombent du ciel. À droite s’ils sont bien écrits, à gauche sinon.",
        "ld": "Des mots tombent du ciel et tu les tries : à droite si un mot est bien écrit, à gauche sinon. En français, en anglais et en allemand, avec du calcul mental entre les mots. Une prairie et une galaxie pour les enfants, un décor sobre pour les adultes.",
        "locale": "fr_FR", "image": "og-fr.jpg", "size": (1024, 500),
    },
}


def esc(s):
    return html.escape(s, quote=True)


def french(s):
    """The spaces French sets before its double punctuation, unbreakable."""
    s = re.sub(r" ([;!?])", "\u202f\\1", s)
    s = re.sub(r" ([:»])", "\u00a0\\1", s)
    return s.replace("« ", "«\u00a0")


def through(value, f):
    if isinstance(value, str):
        return f(value)
    if isinstance(value, dict):
        return {k: through(v, f) for k, v in value.items()}
    if isinstance(value, (list, tuple)):
        return type(value)(through(v, f) for v in value)
    return value


# ------------------------------------------------------- the start pages

def strings(lang):
    """One language's strings out of syvt.js: the plain "key: "value"" ones."""
    js = (HERE / "syvt.js").read_text(encoding="utf8")
    block = re.search(r"\n    %s: \{\n(.*?)\n    \}" % lang, js[js.index("var I18N"):], re.S).group(1)
    return {k: json.loads('"%s"' % v) for k, v in re.findall(r'(\w+): "((?:[^"\\]|\\.)*)"', block)}


def swap(page, old, new, count=1):
    if page.count(old) != count:
        sys.exit("make-pages.py: index.html has changed, %d times instead of %d: %s" % (page.count(old), count, old[:90]))
    return page.replace(old, new)


def start_page(lang):
    page = (HERE / "index.html").read_text(encoding="utf8")
    en, s, more = strings("en"), strings(lang), START[lang]
    url = SITE + lang + "/"

    page = swap(page, "<!DOCTYPE html>\n", "<!DOCTYPE html>\n<!-- Written by make-pages.py from index.html. Change that one, then run it. -->\n")
    page = swap(page, '<html lang="en" ', '<html lang="%s" data-lang="%s" ' % (lang, lang))
    page = swap(page, "<title>%s</title>" % en["title"], "<title>%s</title>" % esc(s["title"]))
    page = swap(page, '<link rel="canonical" href="%s">' % SITE, '<link rel="canonical" href="%s">' % url)
    page = re.sub(r'<!-- The game has an address per language:.*?-->\n', "", page, count=1, flags=re.S)
    page = re.sub(r'(<meta name="description" content=")[^"]*', lambda m: m.group(1) + esc(more["desc"]), page, count=1)
    page = swap(page, '<meta property="og:title" content="%s">' % en["title"], '<meta property="og:title" content="%s">' % esc(s["title"]))
    page = re.sub(r'(<meta property="og:description" content=")[^"]*', lambda m: m.group(1) + esc(more["short"]), page, count=1)
    page = swap(page, '<meta property="og:url" content="%s">' % SITE, '<meta property="og:url" content="%s">\n<meta property="og:locale" content="%s">' % (url, more["locale"]))
    page = re.sub(r'(<meta property="og:image" content=")[^"]*', r"\g<1>" + SITE + more["image"], page, count=1)
    page = re.sub(r'(<meta property="og:image:width" content=")\d+', r"\g<1>%d" % more["size"][0], page, count=1)
    page = re.sub(r'(<meta property="og:image:height" content=")\d+', r"\g<1>%d" % more["size"][1], page, count=1)

    def ld(m):
        data = json.loads(m.group(2))
        app = data["@graph"][0]
        app["description"], app["url"] = more["ld"], url
        return m.group(1) + json.dumps(data, ensure_ascii=False, indent=2) + m.group(3)
    page = re.sub(r'(<script type="application/ld\+json">\n)(.*?)(\n</script>)', ld, page, count=1, flags=re.S)

    # what a reader without the script, or a search engine, finds in the panel
    page = swap(page, '<h1 id="tagline">%s</h1>' % en["tagline"], '<h1 id="tagline">%s</h1>' % esc(s["tagline"]))
    page = swap(page, '<button id="startBtn" type="button">START</button>', '<button id="startBtn" type="button">%s</button>' % esc(s["start"].upper()))
    page = swap(page, '<span id="footBy">%s</span>' % en["footBy"], '<span id="footBy">%s</span>' % esc(s["footBy"]))
    page = swap(page, '<a id="footPrivacy" href="%s">%s</a>' % (en["privacyPage"], en["footPrivacy"]),
                '<a id="footPrivacy" href="%s">%s</a>' % (s["privacyPage"].split("/")[1], esc(s["footPrivacy"])))
    page = swap(page, '<a id="footWords" href="%s">%s</a>' % (en["wordsPage"], en["footWords"]),
                '<a id="footWords" href="%s">%s</a>' % (s["wordsPage"].split("/")[1], esc(s["footWords"])))

    # and every file beside index.html is one folder up from here
    def up(m):
        there = m.group(2)
        if re.match(r"[a-z]+:|/|#", there) or there in (s["privacyPage"].split("/")[1], s["wordsPage"].split("/")[1]):
            return m.group(0)
        return m.group(1) + "../" + there
    return re.sub(r'(\s(?:href|src)=")([^"]+)', up, page)


# ------------------------------------------------------- the words pages

def load_words():
    """words.js, as node reads it: right form first, then the wrong ones."""
    code = ("global.window = {}; require(process.argv[1]);"
            "process.stdout.write(JSON.stringify({w: window.SYVT_WORDS, g: window.SYVT_GERMANY}))")
    run = subprocess.run(["node", "-e", code, str(HERE / "words.js")], capture_output=True, text=True, check=True)
    return json.loads(run.stdout)


def plain(s):
    return s.replace("’", "'")


def nice(s):
    return s.replace("'", "’")


def spots(right, wrong):
    """Where the two differ, as slices of the right one: the tricky spots."""
    p = 0
    while p < min(len(right), len(wrong)) and right[p] == wrong[p]:
        p += 1
    e = 0
    while e < min(len(right), len(wrong)) - p and right[-1 - e] == wrong[-1 - e]:
        e += 1
    a, b = p, len(right) - e
    # one letter doubled that should not be, and the next pair left single:
    # tomorrow, "tommorow"
    if p and b - a == 2 and wrong[p:p + 1] == right[p - 1] and right[b - 1] == right[b:b + 1]:
        return [(p - 1, p), (b - 1, b + 1)]
    extra = wrong[p:len(wrong) - e]
    if a == b:                      # the wrong one has a letter too many
        if extra == "c" and right[b:b + 1] == "k":
            b += 1
        else:
            a = max(0, a - 1)
            if right[a] != extra[0] and extra != "h" and right[a] + extra != "ie" and b < len(right):
                b += 1
    low = right.lower()
    if b - a == 1:                  # half of a pair: mark the pair
        if a and low[a - 1] == low[a]:
            a -= 1
        elif b < len(low) and low[b] == low[a]:
            b += 1
        elif low[a:b + 1] in ("ck", "tz", "ph", "ch", "qu"):
            b += 1
        elif a and extra == "" and low[a - 1:b] in ("ie", "th", "rh", "ch", "ph", "gh"):
            a -= 1
    return [(a, b)]


def marked(right, wrong):
    out, done = "", 0
    for a, b in spots(right, wrong):
        out += esc(nice(right[done:a])) + "<em>" + esc(nice(right[a:b])) + "</em>"
        done = b
    return out + esc(nice(right[done:]))


def groups(lang, t, words):
    known, german = words["w"][lang], words["g"]
    seen = {}
    for level in known[:FREE]:
        for w in level:
            seen[plain(w[0])] = [plain(x) for x in w[1:]]
    out, bad = [], []
    for key, head, text, pairs in t["groups"]:
        rows = []
        for pair in pairs.split():
            right, wrong = pair.split("/")
            if wrong not in seen.get(right, []):
                bad.append("%s %s: %s is not in words.js (%s)" % (lang, key, pair, seen.get(right)))
            if wrong in seen:
                bad.append("%s %s: %s is a word itself" % (lang, key, wrong))
            other = None
            if lang == "de" and right in german:
                other = german[right][0]
                if key != "ss":
                    bad.append("de %s: %s is written with ß in Germany" % (key, right))
                if wrong not in german[right][1:]:
                    bad.append("de %s: %s is not a German mistake for %s" % (key, wrong, other))
            elif key == "ss":
                bad.append("de ss: %s has no form with ß" % right)
            rows.append((right, wrong, other))
        if len({r[0] for r in rows}) != len(rows):
            bad.append("%s %s: a word twice" % (lang, key))
        out.append((key, head, text, rows))
    if bad:
        sys.exit("make-pages.py: words that do not match the game's list\n  " + "\n  ".join(bad))
    return out


WORDMARK = ('<span class="name"><span class="lead">S</span><svg class="y" viewBox="12 20 96 88" aria-hidden="true" focusable="false">'
            '<path fill="currentColor" fill-rule="evenodd" d="M18.66 29.98Q12.0 20.0,24.0 20.0L96.0 20.0Q108.0 20.0,101.34 29.98L75.33 69.01Q72.0 74.0,72.0 80.0L72.0 98.0Q72.0 108.0,62.0 108.0L58.0 108.0Q48.0 108.0,48.0 98.0L48.0 80.0Q48.0 74.0,44.67 69.01ZM39.61 42.25Q38.36 36.38,44.23 35.13L71.61 29.31Q77.48 28.06,78.73 33.93L80.39 41.75Q81.64 47.62,75.77 48.87L48.39 54.69Q42.52 55.94,41.27 50.07Z" />'
            '</svg><span class="tail">VT</span></span>')
NAMES = {"en": "English", "de": "Deutsch", "fr": "Français"}


def path_of(lang, texts):
    return ("" if lang == "en" else lang + "/") + texts[lang]["file"]


def words_page(lang, texts, words):
    t = texts[lang]
    up = "" if lang == "en" else "../"
    home = "/" if lang == "en" else "/%s/" % lang
    url = SITE + path_of(lang, texts)
    fill = lambda s: s.replace("{home}", home)
    parts = groups(lang, t, words)
    image, width, height = ("og.png", 1200, 630) if lang == "en" else (START[lang]["image"],) + START[lang]["size"]

    o = []
    add = o.append
    add('<!DOCTYPE html>\n<!-- Written by make-pages.py from pages/%s.py. Change that one, then run it. -->' % lang)
    add('<html lang="%s">\n<head>\n  <meta charset="UTF-8" />' % lang)
    add('  <meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'self\'; style-src \'self\'; img-src \'self\'; font-src \'self\'; base-uri \'none\'; form-action \'none\'" />')
    add('  <meta name="referrer" content="no-referrer" />\n  <meta name="viewport" content="width=device-width, initial-scale=1" />')
    add('  <title>%s</title>\n  <link rel="canonical" href="%s" />' % (esc(t["title"]), url))
    for l in LANGS + ["x-default"]:
        add('  <link rel="alternate" hreflang="%s" href="%s" />' % (l, SITE + path_of("en" if l == "x-default" else l, texts)))
    add('  <meta name="description" content="%s" />' % esc(t["desc"]))
    add('  <meta property="og:type" content="website" />\n  <meta property="og:site_name" content="SYVT" />')
    add('  <meta property="og:title" content="%s" />\n  <meta property="og:description" content="%s" />' % (esc(t["h1"]), esc(t["desc"])))
    add('  <meta property="og:url" content="%s" />\n  <meta property="og:locale" content="%s" />' % (url, t["locale"]))
    add('  <meta property="og:image" content="%s" />\n  <meta property="og:image:width" content="%d" />\n  <meta property="og:image:height" content="%d" />' % (SITE + image, width, height))
    add('  <meta name="twitter:card" content="summary_large_image" />\n  <meta name="theme-color" content="#2A1B84" />')
    add('  <link rel="icon" href="%sfavicon.ico" sizes="16x16 32x32 48x48" />\n  <link rel="icon" href="%sfavicon-192.png" type="image/png" sizes="192x192" />\n  <link rel="apple-touch-icon" href="%sfavicon-180.png" />' % (up, up, up))
    add('  <link rel="stylesheet" href="%slegal.css" />\n  <link rel="stylesheet" href="%sspelling.css" />\n</head>\n<body>\n' % (up, up))

    add('<div class="hero">\n\n  <header class="wrap top">\n    <a class="home" href="%s" aria-label="SYVT &mdash; %s">\n      %s\n    </a>' % (home, esc(t["home"]), WORDMARK))
    add('    <nav class="langs" aria-label="%s">' % esc(t["lang"]))
    for l in LANGS:
        there = texts[l]["file"] if l == lang else up + path_of(l, texts)
        add('      <a href="%s" hreflang="%s" lang="%s" title="%s" aria-label="%s"%s>%s</a>' % (there, l, l, NAMES[l], NAMES[l], ' aria-current="page"' if l == lang else "", l.upper()))
    add('    </nav>\n    <a class="toplink" href="#sheet">%s</a>\n  </header>\n' % esc(t["top"]))
    add('  <div class="wrap pagehead">\n    <p class="kicker">%s</p>\n    <h1>%s</h1>\n    <p class="intro">%s</p>\n  </div>\n\n</div>\n' % (esc(t["kicker"]), esc(t["h1"]), esc(t["intro"])))

    add('<main class="wrap">\n\n  <section class="card">\n    <h2>%s</h2>' % esc(t["how_h"]))
    for p in t["how"]:
        add("    <p>%s</p>" % esc(p))
    add('    <nav class="toc" aria-label="%s">' % esc(t["toc"]))
    for key, head, _, _ in parts:
        add('      <a href="#%s">%s</a>' % (key, esc(head)))
    add("    </nav>\n  </section>\n")

    for key, head, text, rows in parts:
        add('  <section class="card rule" id="%s">\n    <h2>%s</h2>\n    <p>%s</p>' % (key, esc(head), esc(text)))
        if rows[0][2]:
            add('    <table class="pairs">\n      <thead><tr>%s</tr></thead>\n      <tbody>' % "".join('<th scope="col">%s</th>' % esc(c) for c in t["cols"]))
            for right, wrong, other in rows:
                add('        <tr><td><b>%s</b></td><td><b>%s</b></td><td><s>%s</s></td></tr>' % (marked(right, wrong), marked(other, wrong), esc(wrong)))
            add("      </tbody>\n    </table>")
        else:
            add('    <ul class="pairs">')
            for right, wrong, _ in rows:
                add('      <li><b>%s</b><span class="aside">%s</span><s>%s</s></li>' % (marked(right, wrong), esc(t["not"]), esc(nice(wrong))))
            add("    </ul>")
        add('    <p class="one"><a href="#sheet" data-rule="%s">%s</a></p>\n  </section>\n' % (key, esc(t["one"])))

    add('  <section class="card" id="sheet">\n    <h2>%s</h2>\n    <p>%s</p>' % (esc(t["sheet_h"]), esc(t["sheet"])))
    add('    <noscript><p class="note">%s</p></noscript>\n    <div id="tool"></div>\n  </section>\n' % esc(t["noscript"]))
    add('  <section class="card">\n    <h2>%s</h2>' % esc(t["after_h"]))
    for p in t["after"]:
        add("    <p>%s</p>" % fill(p))
    add("  </section>\n\n</main>\n\n<footer>\n  <div class=\"wrap frow\">")
    for there, text in t["foot"]:
        add('    <a href="%s">%s</a>' % (fill(there), esc(text)))
    add('    <a href="mailto:hi@SYVT.me">hi@SYVT.me</a>\n    <span class="copy">&copy; <a href="https://a51.io">A51</a></span>\n  </div>\n</footer>\n')
    add('<script type="application/json" id="ui">%s</script>\n<script src="%sspelling.js"></script>\n</body>\n</html>' % (
        json.dumps(t["ui"], ensure_ascii=False).replace("</", "<\\/"), up))
    return "\n".join(o) + "\n"


# --------------------------------------------------------------- sitemap

OPEN, CLOSE = "  <!-- written by make-pages.py: from here -->\n", "  <!-- to here -->\n"


def sitemap(texts):
    s = (HERE / "sitemap.xml").read_text(encoding="utf8")
    if OPEN not in s:
        sys.exit("make-pages.py: sitemap.xml has lost the marks of the written part")
    out = []
    for kind in [{l: SITE + ("" if l == "en" else l + "/") for l in LANGS}, {l: SITE + path_of(l, texts) for l in LANGS}]:
        for l in LANGS:
            out.append("  <url>\n    <loc>%s</loc>\n    <lastmod>%s</lastmod>" % (kind[l], DATE))
            for a in LANGS + ["x-default"]:
                out.append('    <xhtml:link rel="alternate" hreflang="%s" href="%s"/>' % (a, kind["en" if a == "x-default" else a]))
            out.append("  </url>")
    a, b = s.index(OPEN) + len(OPEN), s.index(CLOSE)
    return s[:a] + "\n".join(out) + "\n" + s[b:]


def main():
    texts = {}
    for lang in LANGS:
        spec = importlib.util.spec_from_file_location(lang, HERE / "pages" / (lang + ".py"))
        module = importlib.util.module_from_spec(spec)
        sys.dont_write_bytecode = True
        spec.loader.exec_module(module)
        texts[lang] = through(module.T, french) if lang == "fr" else module.T
        # the addresses are no French prose
        for k in ("file", "foot"):
            texts[lang][k] = module.T[k]
    words = load_words()
    files = {"de/index.html": start_page("de"), "fr/index.html": start_page("fr"), "sitemap.xml": sitemap(texts)}
    for lang in LANGS:
        files[path_of(lang, texts)] = words_page(lang, texts, words)
    stale = [f for f, s in files.items() if not (HERE / f).exists() or (HERE / f).read_text(encoding="utf8") != s]
    if "--check" in sys.argv:
        print("out of date: " + ", ".join(stale) if stale else "%d files up to date" % len(files))
        sys.exit(1 if stale else 0)
    for f in stale:
        (HERE / f).write_text(files[f], encoding="utf8")
    print("written: " + (", ".join(stale) or "nothing, all up to date"))


if __name__ == "__main__":
    main()
