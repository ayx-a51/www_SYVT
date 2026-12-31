# syvt.me

SYVT — a word game. Falling words: swipe right if one is spelled correctly,
left if it is not. Wrong calls pile up until the stack reaches the ceiling.
English, German and French, with mental-arithmetic discs mixed in. One game
with two faces: a meadow and a galaxy for the children, a quiet page for the
grown-ups, and a switch on the start panel between them.

The game **is** the site: `index.html` at the root, served by GitHub Pages.
It moved here from `y7.ai/SYVT/`; before that it was `y7.ai/SIFT/`, and before
that `y7.ai/spelling.html`. `404.html` doubles as the redirect table so every
one of those paths still lands on the game if someone tries it against this
domain.

## The page is the app's free tier

The web game started as the original; the app grew out of it, on Android
first, and then past it. It has since been rebuilt the other way round — the
page is now a teaser for the app, and looks and plays like its free tier, so
what a visitor tries here is what they would install.

Same numbers, taken from the Flutter source and not re-tuned: the 420 × 746.67
design space, `kPerLevel = 30`, `fallSpeed(t) = 55 + 14t`,
`spawnInterval(t) = max(0.95, 2.3 − 0.27t)`, a word pool of this level and the
two below, 20 % sums from the same five generators, a 30-px swipe threshold,
1400 px/s of fly, 1000 px/s² of gravity, half a second of resting above the
line before the round ends. `--s` is the one factor that turns a design px
into a screen px; the stylesheet and the physics both read it, so what is
drawn and what is simulated cannot drift apart.

Where the app would sell SYVT+, the page points at the visitor's own store
instead: the line under START names it and links to it, and the three gates
below open a card that says what SYVT+ is, with the way to the store beside
the way out. Which store that is, is decided once, as the page starts; see
**Which store** below.

- **Level 4** is the last free level, as in the app. At score 120 the round
  pauses and the offer comes up once; dismissing it carries on at level 4 for
  as long as the player likes. Level 5's words are still in `words.js`, out of
  reach, so moving the ceiling is `FREE_MAX_TIER` in `syvt.js` alone.
- **Three worlds** are free across the two sides — Light for the grown-ups,
  Space and Day for the children — which is the app's own
  `Limits.freeThemes`. The other five sit in the picker with a padlock, and
  tapping one opens the same offer, counted for the side it was tapped on:
  six worlds and four to open on the children's side, two and one on the
  grown-ups'.
- **Levels 1 and 2** are read out loud, as in the app. The chip beside the
  pause button switches the voice; on the way into level 3 it goes quiet and
  the chip dims, and a tap on it then pauses the round and opens the offer.

The score stops counting at 120, which is the same moment. Play does not stop
— the round runs until the stack reaches the ceiling — but every point after
that is won on level-four words, so it is not the same thing as a point won at
level ten. The overflow therefore runs in a second counter beside the score,
`120 | +13`, behind a hairline so the two can never be read as one number.
The whole total is what gets stored; the split is only how it is shown, and it
is shown the same way in the app.

Two smaller things follow from it. The level bar fills for the last time on
the way to level four and then stays full, rather than sweeping every thirty
points under a number that can never change. And the counter explains itself
only if asked: the SYVT+ offer at 120 mentions it in passing, and a small
"i" beside the counter on the game-over panel opens a short "Why 120?" that
answers the question without taking the chance to sell anything.

Two deliberate reductions from the app's free tier, because a teaser has
nothing to protect: there are no player profiles, so no avatars, no
statistics and no account — the best score is a `localStorage` number per
language — and there is no sticker book (see "The two sides"). A browser that
refuses site data, or refuses a write, still gets the game: the page starts
with its defaults, and the language, the side, the world, the voice switch
and the best score last for the visit, in memory. `syvt.js` and
`voice.js` each carry their own copy of that small guard, so a deploy where
one file is served from cache and the other is not cannot bring back a crash
at startup. All three languages are open, as they are in the app.

The language a first visit opens in follows the app's rule
(`lib/profile/locale_defaults.dart` in the Flutter repo): the first of the
browser's preferred languages that the game speaks, English if none, until a
language is tapped on the panel, which is remembered. German is spelled the
way the browser's country writes it. Switzerland and Liechtenstein have no
eszett, so the words fall as *Strasse* only where the browser's German, or
failing any German the browser itself, is in one of those two; everywhere
else they fall as *Straße*, and a browser that names no country keeps the
list's own Swiss spelling. In the app a parent sets it for the family; the
page has no switch, so the browser alone decides. The voice says Germany's
form either way, as the app's does.

A word or sum joins the anti-repeat memory only once its tile is placed, as
in the app. A crowded field refuses a spawn every frame until a column
clears, and while the memory took words at the draw, each refusal pushed out
a word that had really fallen.

## The three start pages

`syvt.me/` opens in the reader's language; `/de/` and `/fr/` are the same game
at an address of their own, so that a search engine finds it in German and in
French. They open in their language whatever the browser speaks: `<html
data-lang>` says which, and `syvt.js` heeds it without remembering it. A tap
on another language there changes the address along with the words.

`make-pages.py` writes `de/index.html` and `fr/index.html` from `index.html`
and the strings in `syvt.js`. **After any change to either, run it.** It also
writes the tricky-words pages below and the entries of all six in
`sitemap.xml`; its `DATE` is their `<lastmod>`.

```
python3 make-pages.py            # write them
python3 make-pages.py --check    # are they up to date?
node test-spelling.mjs ../SYVT   # are the practice sheets and their answers right?
```

The files beside `index.html` serve all three pages, so a script that names a
file has to start from the site's root (`ROOT` in `syvt.js`, `BASE` in
`sfx.js`), never from the page.

The panel's last line names the maker, the address to write to, the privacy
page and the spelling worksheets, each in the page's language. It is there before a
round and not over one: with the score on it the panel fills the field.

## The tricky words

`commonly-misspelled-words.html`, `de/schwierige-woerter.html` and
`fr/mots-difficiles.html`: words that children often misspell, sorted by
rule, with a practice sheet to print and its answers. They are useful without
the game and look like the legal pages (`legal.css`, plus `spelling.css`).

- The texts and the groups are in `pages/en.py`, `de.py` and `fr.py`.
  `make-pages.py` stops at a word or a misspelling that is not in `words.js`,
  levels 1 to 4, or at a misspelling that is a word of its own there.
- `spelling.js` makes a sheet from the words it reads off the page and a
  five-digit number, printed on the sheet and on its answers and kept in the
  address. It sends and stores nothing.
- `test-spelling.mjs` draws thousands of sheets, reads them back and looks
  every word and every answer up in the app's own lists.
- German words that Germany writes with ß stand in the group `ss` only, in
  both forms, and the sheet can be had in either spelling. The other texts
  avoid such words.

## Which store

SYVT+ is sold in the app, through the App Store on an iPhone or an iPad and
through Google Play on Android, and the page sends each visitor to their own:
an iPhone, an iPad or an iPod touch to the App Store, Android to Google Play,
and anything else, a computer, to both, the App Store first. An iPad's Safari
says it is a Mac, so a Mac that takes more than one touch point is taken for
the iPad it is; no Mac has a touch screen. It is decided once, as the page
starts, from the user agent alone (`storesFor` in `syvt.js`).

The line under START names the store: "SYVT+ on the App Store", "SYVT+ on
Google Play", or on a computer "SYVT+ on the App Store · on Google Play", two
links that read as one sentence. On the offer card the App Store's way in is
**Apple's own badge**, and Google Play's is the GET SYVT+ pill; on a computer
the badge comes first and Google Play's pill steps back to a quiet one beside
it, named, so that neither reads as the card's one answer. The texts around
them say "in the app" and never which one, in all three languages, and App
Store is never translated: "im App Store", "dans l’App Store".

The badge is Apple's artwork and is never drawn here. Its files are
`img/badges/app-store-en.svg`, `app-store-de.svg` and `app-store-fr.svg`:
Apple's black "Download on the App Store" badge in the three languages,
unmodified, exactly as
[Apple's marketing tools](https://toolbox.marketingtools.apple.com/app-store/)
hand it out, and from nowhere else. The black one, because another store's way
in can stand beside it. What Apple's guidelines ask of it is kept in
`syvt.css`: never under 40 px tall on any screen, a quarter of its height
clear all round, one to a card, and first in a row of stores. Apple also asks
for a credit line once, wherever a site gives its legal notice, which here is
the foot of the help page. A badge that cannot load, not there yet or not in
that language, leaves a plain pill in its place, so a missing file costs a
picture and never the way to the store.

The App Store's id for SYVT lives in one place, the Smart App Banner tag in
`index.html`, and `syvt.js` reads it from there. While that tag is commented
out there is no App Store to send anybody to, and an iPhone or an iPad is
offered no store at all: no line under START, and on the offer card the way
out alone, leading as it does on "Why 120?". Everybody else gets Google Play,
as before the iPhone app. That is for App Review, which comes before the App
Store has SYVT: it opens the help page from the app on an iPhone or an iPad,
the help page's wordmark leads here, and nothing it can reach that way may
show SYVT+ sold in another store (App Review guidelines 2.3.10 and 3.1.1).
So this page goes live with the legal pages, before the iPhone app's first
submission, and not on release day. A computer still sees Google Play, which
is why the first version goes to review without a Marketing URL (App Store
Connect leaves it optional): `https://syvt.me/` becomes it with the next
version, once a computer is offered the App Store first. The page's
description names no store, so it is true on either side of release day.

On release day the tag goes live with the app's Apple ID (App Store Connect,
App Information) in place of `APPLE_ID`, which switches on the banner and the
links together; a tag still holding `APPLE_ID` switches on neither. The
iPhone app is released by hand for that reason (the app repo's README,
"Releasing on the App Store"), so the page never sends an iPhone to an app
that is not there yet. Safari would hide the banner until then anyway: it
shows it only on a device the app runs on, in a country where it can be had,
never in the Simulator, and never again once closed. Done on 21 December 2026,
with the iPhone app's release: the tag holds `6835466219`, and the
structured data names iOS and the App Store's page beside Google Play.

The banner is on the three start pages only. Whoever reads the legal pages, the help
page or a 404 came from the store or the app, and is not sold the app a
second time. Safari shows it above the page, and closing it makes the page
taller; the field re-measures on that resize as on any other, mid-round
included.

## The two sides

The app has two sides and a player is on one of them: a child, or a grown-up
(`Profile.grownUp`, `Audience` in the Flutter source). The children's side is
six worlds in Fredoka with creatures to poke; the grown-ups' is two quiet
worlds in Manrope. The words, the sums, the levels and the voice are the same
game on both.

On a tablet it is a setting, one per player, kept in the parents' corner,
because the adult and the eight-year-old who share one are the whole point.
The page has no players, so it is a **switch on the start panel**, and which
way it was left is a `localStorage` value like the language and the world.
Everything else follows from it: the worlds the picker shows, the face, the
palette, and what a padlock is counted against.

Flipping it carries the world across to its **twin** on the other side —
Night and Dark, Day and Light are the same scene drawn twice — or, for a
world with no twin, to that side's free one. That is the app's `themeAcross`,
and it is why a grown-up who looks in on the children's side and comes back
finds their own sky rather than a default. The switch cannot be a way round a
padlock: one free set serves both sides precisely because no locked world on
one has a free twin on the other (Day and Light are both free; Night and Dark
both are not).

A first visit opens on the children's side in Space, as a fresh install of
the app does. A player is a child unless they say otherwise, which is the
safe reading: an adult who wakes up in a children's world shrugs and flips
the switch, where a child moved the other way would lose something.

### Which worlds are drawn

All eight are in the picker; the three the free game may play are drawn
moving, and the other five are a thumbnail behind a padlock and nothing more.

| Side | World | Here |
| --- | --- | --- |
| Grown-ups | Light | played — the warm-paper world this page used to call Day |
| Grown-ups | Dark | thumbnail — what this page used to call Night |
| Children | Space | played — a cartoon galaxy, capsules on a squishy moon |
| Children | Day | played — a sunny meadow, picnic cards on bright grass |
| Children | Night | thumbnail — a campsite under a big moon |
| Children | Ocean | thumbnail — it was playable here when it and Day were the free pair |
| Children | Princess Castle | thumbnail |
| Children | Dinosaurs | thumbnail |

The two renamings are the same two worlds, not new ones: the app moved its
original light and dark skins on to the grown-ups' side as Light and Dark,
and drew the children a Day and a Night of their own. So `scenery.js`'s Light
is this repo's old Day, ground and visitors unchanged, and its Dark thumbnail
is the old Night one.

Space and Day are ports of `lib/ui/themes/space_theme.dart` and
`day_theme.dart` and their `visitors/`, in the app's own design px. Two
things are drawn differently and both say so where they are done: the app
blurs its far hills and its planet haloes with a real blur, where a canvas
gets `ctx.filter` if the browser has one and a radial that fades to nothing
where it does not; and Space's far stars are seeded from this page's own
stable noise rather than from `math.Random(2026)`, which a browser cannot
reproduce — the same 56 stars under the same rules, at their own
coordinates.

### SYVT himself

The alien from the app's launcher icon is on the children's start and
game-over panels, beside the name: a round purple fellow with a red antenna
ball on his left and a green one on his right — the game's own
wrong-and-right — cheering out of a sorting pit with a red bucket on his
left and a green one on his right. `mascot.js` is a port of the app's
`lib/ui/mascot/syvt_art.dart`, drawn with the same modelled fill and
modelled stroke every creature on the field gets, so he is lit like the
world he is standing in.

He flies in from off the panel's left edge, hovers, waves every few seconds,
every half minute or so takes the saucer for a quick round over the letters,
and jumps and cheers when tapped — the app's own timings, easings and
amplitudes, from `syvt_mascot.dart`. Under reduced motion he simply sits
there cheering, and a tap still answers in sound, because the switch is
about motion.

His canvas is far bigger than he is — 396 × 130 design px, with his slot's
top-left at its origin — because a canvas draws nothing outside itself and
he leaves his slot in every direction. Those four numbers are measured
rather than reasoned: his ink, swept over the arrival, a whole loop, a wave,
a poke and a couple of breaths, runs x −152 to 227 and y −27 to 89, and each
edge keeps seven px or more beyond that. Two things make the box bigger than
it looks — the engine's glow is a disc at y 100 with a radius of 16, so it
reaches three quarters of his height below his own feet, and the loop's
second half swings him down as far as its first half swings him up.

What leaves the panel is clipped by `#panel { overflow-x: clip }` — `clip`
rather than `hidden`, which would have made the panel scrollable sideways to
follow him. The canvas itself takes no pointer events, since it reaches over
the name and down into the tagline; the panel hears every tap and the script
tests it against where he is at that instant, so a miss still reaches the
button under it. The slot keeps his place in the row, so the name does not
move as he flies; on the grown-ups' side the slot is gone and the name
re-centres itself.

The app puts him in three kinds of place on the children's side. The other
two are not here and each is a small addition rather than a rewrite: he does
not cross the worlds as a visitor, and there is no pause veil for him to
doze under — the sleeping pose is ported and simply never reached. That is
also why the app's `Presence`, the one record that keeps one person from
being on screen twice, has nothing to arbitrate here and is not ported.

**The sticker book is deliberately not here.** It is the app's reward for a
level played well, it belongs to a player, and the page has no players — the
same reason it has no avatars, no statistics and no account.

## The voice

`voice.js` reads the falling words out loud, from the same corpus the app
uses — immutable, content-addressed clips on Cloudflare R2 at
`audio.syvt.me/tts/v1/`. It is a port of the app's `lib/voice/`, and the rules
are the app's: off means off (switched off it opens no connection and fetches
nothing at all), one word at a time with a waiting slot exactly one deep and
last in wins, and nothing interrupts a word except the round itself stopping.

These things are the page's own, and each has its reason written where it is
done:

- **Nothing is hashed in the browser.** `make-words.py` computes every clip id
  by importing the app's own `tool/tts/speech_key.py`, and the page looks a
  word up rather than addressing it. A third implementation of the normaliser
  and the SHA-256 would be a third chance to drift from the other two, and a
  drifted hash does not throw — it misses every file and the voice goes quiet
  with no error anywhere.
- **One `<audio>` element for the page, unlocked on the START tap** with 52
  bytes of silence. iOS lifts its lock per element and only inside a user
  gesture, so a fresh element per word would be silent forever.
- **No CORS policy is needed on the bucket.** A media element fetches
  cross-origin without one, and a clip asked for ahead of its word goes in
  `no-cors` mode and never reads a byte of what comes back — it only wants the
  file in the browser's cache, where the element will look for it. So the
  corpus stays exactly as the app left it; see `tool/tts/README.md` in the app
  repo. It is also why replaced recordings are resolved when `words.js` is
  generated rather than read from the manifest in the page: a `no-cors`
  response is opaque, and the page cannot read it.

Nothing is fetched until the player taps START: a visitor who only reads the
panel touches no second origin. That is also why the page's
Content-Security-Policy is no longer `default-src 'none'` — it now names
`audio.syvt.me` under `media-src` and `connect-src`, and `data:` under
`media-src` for the silent clip. Everything else is still same-origin, and
`privacy.html` says what a clip fetch reveals.

### What is fetched, and when

One clip per word tile, asked for the moment the tile is placed — once it has
a column and has joined the anti-repeat memory, 1.25 to 1.6 seconds before it
crosses the speak line — so by the time it gets there the file is normally
already in the browser's cache. A spawn refused for want of a column fetches
nothing, and a sum has no word. Whenever the voice becomes able to fetch — the
START tap, the switch turned on, the page or the network coming back — it also
asks for the words of the tiles still above that line, so a tile placed while
it could not is not left out. Whatever a request ahead of time missed, the
`<audio>` element fetches itself when the word is said.

A first minute at level 1 is about 22 clips, some 90 KB. At most three
requests are in flight and three waiting, the oldest waiting one dropped when
a fourth comes; a failed one, or one still out after ten seconds, is tried
once more; and pausing, game over or a language switch drops the ones still
waiting. A clip already fetched in this visit is not asked for again, not
even after a return to the page.

Never a whole level, and that is a deliberate divergence from the app.
Warming the levels a round can reach, as the app's `_warmVoice` still does,
was 600 files and 2.5 MB on the first START — 300 words a level — and the page
gets far less for it: the app warms into a disk cache of its own, where the
page has only the browser's HTTP cache, which it cannot look into, and it
cannot speak offline anyway.

### Asking whether the corpus is there

The page asks the way the app's `lib/voice/reachability.dart` does: a request
for `tts/v1/manifest.json`, one at a time, and one with no answer in 4 s is a
no, as in the app. After a failure it looks again in 4 s, 10 s, 30 s, 2 min,
5 min, and then every 15 min, the app's ladder, and nothing polls while the
answer is yes. A clip that arrives counts as a yes, and the browser's `online`
event asks at once, in place of any request still out from before, so a
network that comes back need not wait out the ladder. Coming back to the page
asks again, unless the last yes is under five minutes old by the wall clock —
that is the network the page left, not a new one — so a glance at a
notification costs nothing.

### Replaced recordings

A word recorded again after release is published as `<id>.<take>.mp3` beside
the original, and the manifest's `revisions` names the take; the object name
follows the app's `voiceObject`. The app reads that table at runtime. The page
cannot, because the bucket sends no CORS header, so `make-words.py` writes the
take into `SYVT_CLIPS` from the published manifest, and the page asks for
`<id>.<take>.mp3` rather than the original a browser was told to keep for a
year.

So after publishing a retake — clips first, then the manifest, as
`tool/tts/README.md` in the app repo says ("Replacing one sound") — run
`make-words.py` again, check it, and push `words.js`. Until then the page goes
on playing the old take.

```
python make-words.py          # words.js from the published manifest
python make-words.py --check  # words.js follows it, and every take it names is on the bucket
git add words.js && git commit -m "Voice: <word> follows its new take" && git push
```

`--check` writes nothing. It builds `words.js` the way a run would and fails
if the file on disk is different, naming each word whose clip would change;
then it asks the bucket for every later take `SYVT_CLIPS` names and fails on
one that does not answer with a clip, since the page would play the take
before it. It passes with nothing to do for a word above level 2, which the
page never says. Run it again whenever the voice is in doubt: it needs no
local corpus, only the network.

If a take fails to load the way a 404 does, the page falls back to the take
before it within the same word, as the app's `VoiceCache` does. A browser
reports a 5xx or a dropped connection exactly as it reports a 404, though, so
the page keeps to the take before for the rest of the visit only once that
take has played, which shows the host answered; if it fails too, it was the
network, and the newer take is asked for again next time. A no from the probe
clears the list.

## Poking the visitors

A tap on a bluebird, a rabbit, a flying saucer or a balloon makes it squeak
and jump. It is the app's `Feel.poke`, brought over whole: the app's own
clips, the same gains and the same recoil.

`scenery.js` owns the movement. Every visitor carries a `voice` (the cloud has
none — a cloud makes no sound) and, once poked, the time it was poked and how
often. `startle()` is a 1.4-second exponential decay off that moment, and the
three motions are read off it: a squash, a hop, and a turn. The turn is the
one that changes with the count — the first poke is a flinch, a wobble either
way, and from the second the creature spins right round and carries on the way
it was going. `pokeAt()` takes a point in design px and returns the visitor
under it, with a 46-px touch radius so a small thing at the top of the sky is
still catchable with a finger.

`sfx.js` owns the sound, and it is the one thing on the page that is not an
`<audio>` element. A spoken word is a remote file played through the single
element iOS allows; these are ten small same-origin clips that have to answer
a finger at once and may overlap, so they are Web Audio: decoded once into
memory, then any number at a time with gain, pitch and pan for free. That is
what lets a creature be heard where it is seen — a distant one quieter and a
shade lower, out of the side of the sky it is crossing, on the app's own
numbers. The `AudioContext` is created on the first poke and never before, so
a visitor nobody touches costs nothing at all, and the clips a theme can use
are warmed on the START tap, and on a tap on a picker card, where there is a
gesture to do it in — a world change is a change of voices.

`sfx/*.wav` are byte-for-byte copies of the app's `assets/sfx/`, 224 KB for
the ten the three free worlds can reach. A poke never touches the game: it is
ignored on a tile, on the HUD, on any panel, while a drag is in flight and
while the round is paused, so nothing about it can cost a swipe.

## Generated files

`syvt.js` is the game, `voice.js` the spoken words, `sfx.js` the poke sounds,
`scenery.js` the three worlds and the eight picker thumbnails, `mascot.js`
the alien beside the name, `syvt.css` the whole interface as one themed
stylesheet. `mascot.js` loads after `scenery.js` because it draws with the
kit that file exposes. `words.js` is generated:

```
python make-words.py       # ../SYVT/tool/words/*.json + the corpus manifest -> words.js, levels 1-5
```

It takes `[--manifest URL|PATH] [--out PATH]`; without them it reads the
published manifest and writes `words.js`. `--check` writes nothing and says
whether `words.js` is behind that manifest and whether every replaced take it
names is on the bucket (see **Replaced recordings**).

1,500 words per language, each entry `[correct, ...misspellings]` — the words
the app teaches on levels 1 to 5, one level past where the free game stops.
`window.SYVT_GERMANY` beside them holds Germany's forms of the German words
Switzerland writes with ss, keyed by the Swiss form and in the same shape, for
the tiles a German browser outside Switzerland and Liechtenstein sees. It
also writes `SYVT_CLIPS`,
the clip of every word the page can say: levels 1 and 2 only, which is as
far as the free voice goes. Each value is an object name — the clip id, or
`<id>.<take>` for a replaced recording. For German the id is Germany's
spelling, from `de_germany.json`, keyed by the Swiss spelling the tile shows —
the same `WordEntry.spoken` rule the app follows, because `ss` tells a German
voice the vowel before it is short and the Swiss form is the one it cannot
pronounce.

The takes come from `https://audio.syvt.me/tts/v1/manifest.json` by default —
the published manifest, because it names only takes already on the bucket — so
a run needs the network. Offline, pass
`--manifest ../SYVT/tool/tts/out/tts/v1/manifest.json`. The manifest is read
before anything is built, and one that cannot be read or does not parse stops
the run and leaves `words.js` as it was. The manifest is served with
`max-age=300`, which only a browser heeds: Cloudflare does not cache it
(`cf-cache-status: DYNAMIC`), and the generator fetches it uncached, so a run
right after uploading one already reads it.

## Hosting

GitHub Pages serves `main` from the root, so a push to `main` is a release.
`CNAME` pins the domain and `.nojekyll` serves files as-is. The rest lives in
the GitHub UI and at the registrar, and all of it is in place: on 2026-09-15
both `http://syvt.me/` and `https://www.syvt.me/` answered with a 301 to
`https://syvt.me/`.

- **Pages**: Settings → Pages → deploy from branch `main`, folder `/ (root)`.
- **DNS** for `syvt.me`: apex `A` records to the GitHub Pages addresses
  (185.199.108–111.153), and `www` as a `CNAME` to `syvt.me`.
- **HTTPS**: *Enforce HTTPS* is on.

Note that a repository can only carry one custom domain, which is what the
`CNAME` file is — that is why this lives in its own repo rather than beside
y7.ai.

## Assets

The mark is the game drawn as one picture: a word card lies at an angle inside
a funnel, and the two answers leave to the sides, wrong to the left in coral
and right to the right in mint. The card is not painted on top of the funnel,
it is **knocked out** of it, so the mark is a single shape and the plate shows
through the card — which is also what lets the wordmark reuse the same glyph
as a letter. On the plate, a centred radial of `#6E42EE`, `#2A1B84` and
`#08102C`.

**The spec is `../SYVT/assets/brand/BRAND.md`, and `lib/ui/marks.dart` is the
authority on any number in it.** Nothing here is drawn: `icon.svg` and
`brand/syvt-mark.svg` are copies of `../SYVT/assets/brand/` byte for byte, and
every inline copy of the funnel carries the same path data and the same
`fill-rule="evenodd"` — without the fill rule the card fills in.

Two rules from that spec shape this repo more than the rest:

- **The mark and the name never appear together.** The name already contains
  the funnel. So a page shows one or the other, **counting the whole page and
  not just the header**: the game panel, the legal pages, the help pages and
  the link preview show the wordmark and nothing else; `404.html` shows the
  mark and does not set the name in type at all. The favicon is chrome
  rather than part of any lockup, which is why the mark on its plate could
  sit in the tab of a page that sets the name (at the moment the tab shows
  the mascot instead; see below). The legal footers used to carry the mark
  as a small tile while their headers carried the name, which is exactly the
  shape this rule forbids — do not put it back.
- **The Y is exactly the colour of the letters around it** — never coral,
  never mint, never a second tone. On the game panel the letters take the
  theme's gradient through `background-clip: text`, which cannot reach an
  inline SVG child, so the Y repeats the same two stops in `userSpaceOnUse`
  over the lockup's 1 em line box. Two gradients, one per face: the numbers
  fall out of the font's ascent, descent and cap factor, not out of the
  palette.

So the name is set as **S, the funnel, VT** — never with a letter Y. It is
assembled from type and the funnel in two places, and hand-drawn as a
logotype in neither: `#brand` on the start panel and `.name` in the
legal-page header. `brand/syvt-og.svg` is a third, where the letters end up
as outlines because a generated file cannot depend on a font being resolved
at render time; the link preview no longer renders it (see below), and it is
kept because it is the only place the lockup exists as outlines at all.

`icon.svg` and `brand/syvt-mark.svg` are the masters — the mark on its plate
and the mark alone. The PNGs are **derived**; edit the SVGs and re-run:

```
npm install sharp          # once, for rendering only
node make-icons.mjs        # icon.svg -> apple-touch-icon.png,
                           # brand/syvt-feature-1024x500.png -> og.png,
                           # brand/favicon_drk.webp -> favicon.ico, favicon-192.png, favicon-180.png
```

The two mark jobs are not the same picture, deliberately. When the tab shows
the mark it gets `icon.svg` as it stands — rounded, `rx="31"`, transparent
corners — with
`brand/syvt-app-mark-192.png` beside it for anything that will not take an SVG.
`apple-touch-icon.png` is rendered from the same master with the corner radius
dropped and the alpha flattened onto the plate's rim colour, because iOS masks
a home-screen icon with its own superellipse and expects an opaque square to
mask: hand it a rounded, transparent one and the two roundings compound, with
black showing through the corners iOS does not cut. It also sits at the root
because that is the path iOS looks for by itself.

`brand/syvt-app-mark-192.png` is the mark favicon's raster fallback, for
anything that will not take an SVG, and its only use. It is downsampled from
the app's **rounded** icon, which has transparent corners;
`store/play/icon-512.png` is the full-bleed one and would give a square tile in
a browser tab:

```
python -c "from PIL import Image; im=Image.open('../SYVT/assets/icon/icon-android-1024.png').convert('RGBA'); im.resize((192,192), Image.LANCZOS).save('brand/syvt-app-mark-192.png')"
```

**What the tab shows at the moment is not the mark.** `brand/favicon_drk.webp`
is a second master, the mascot on its own navy plate, and `make-icons.mjs`
renders the favicon set from it: `favicon.ico`, with 16, 32 and 48 inside,
the sizes a tab and a Windows shortcut ask for and the file browsers fetch by
name when a page links nothing; `favicon-192.png` for Android's home screen
and anything else that wants a big PNG; and `favicon-180.png`, the iOS touch
icon, flattened onto the plate's own navy for the reason `apple-touch-icon.png`
is flattened. The pages link those (the 404 the first two, as before) and keep
the mark's own icon links beside them, commented out, so putting the mark back
is a matter of swapping the comments; the mark's files stay either way. The
master is the supplied `favicon_drk.png` as it arrived, converted to WebP at
1254 px; swap the original in under the same stem, and the path at the top of
the mascot section of `make-icons.mjs`, for full fidelity. The plate in it is
sixteen pixels shorter than it is wide and sits in uneven margins, which the
script corrects by cutting to the plate's alpha box and rendering that box
into a square.

**The link preview is the app's key art.** `og.png` is
`brand/syvt-feature-1024x500.png` — the Play feature graphic, byte for byte
the app's own `store/play/feature-1024x500-en.png` — scaled to cover 1200 ×
630 and cropped by 45 px a side, which takes the castle's outer wall and a
sliver of the phone and nothing else. It carries the wordmark, SYVT himself
at the sorting pit, and a corner of each world behind him, which is what a
link preview is for: the one place the game shows what it is before anybody
taps anything, where a name on a plate showed nothing.

That is not the rule about the mark and the name being broken. The mark is
the funnel **with its two triangles**; what the key art carries is the
wordmark, whose Y is that funnel with the card knocked out and the triangles
dropped, and no second copy stands beside it.

The English feature graphic, not the German or the French: `og:description`
is English, and the preview is one image for every visitor. Swapping the
plate back in is the two lines of the `og.png` job in `make-icons.mjs` — the
same swap the tab icon is kept ready for in `index.html`.

The letters in `brand/syvt-og.svg` are Fredoka converted to outlines, so the
artwork needs no font at render time; the Y in it is `syvt-glyph-y.svg`
verbatim. It is the **wordmark alone** on the plate in flat cream, which is
what the link preview used to be. That conversion is one-way, so if the game
is ever renamed:

```
pip install fonttools brotli   # once
python brand/make-wordmark.py  # set LEAD and TAIL at the top, then re-run make-icons.mjs
```

### One number the spec gets wrong

BRAND.md's CSS block spaces the Y with `margin-left: 0.092em` and
`margin-right: 0.312em`. Those come from the Flutter render, where the
placeholder is handed a trailing letter-space; CSS never adds one after an
atomic inline, and an inline SVG is one. Built from them in a browser the
three ink gaps come out 115 / 105 / 70 at a 300 px em — the Y floating in half
again the air the letters get.

The app's own renders have all three equal: 25 / 26 / 25 px measured off
`store/play/screenshot-1-start.png`, and 25 / 25 / 25 off the Play feature
graphic. That is also what the spec says it was after, *"measured from the
render until the gaps either side were even"*.

So every lockup here is spaced by measurement instead, solved per face until
each side of the Y matches the ink gap inside VT. `brand/make-wordmark.py`
does it arithmetically from the font's own side bearings; `syvt.css` and
`legal.css` carry solved constants with the derivation beside them. Computed,
the three gaps agree to within .002 em; rendered, they move by up to about
.02 em more, because the letter-space and the margins round to device pixels
independently. Re-solve if the face, the tracking or the cap factor changes.

`matter.min.js` is the physics engine; `manrope.woff2` is the typeface the
grown-up worlds use and `fredoka.woff2` the one the kids' worlds do, the same
pairing as the app. Both are variable, and both axes are always written:
Fredoka's `wght` default is 300 and its axis stops at 700, so the S asks for
620 and the rest for 800 and gets 700. All three files are vendored, so the
only origin the page reaches at runtime is the audio bucket, and only once a
round has started.
Both fonts are SIL Open Font License; `OFL-Manrope.txt` and `OFL-Fredoka.txt`
are the licences that requires be shipped with them.

## Legal pages and help

`privacy.html`, `data_deletion.html`, `support.html` and `support-ios.html`,
sharing `legal.css`, and the German and French versions of the first two in
`de/` and `fr/` (see **Languages** below).
Google Play needs a privacy-policy URL before the Android app can be listed,
and a deletion URL alongside it. The App Store needs two of its own in App
Store Connect: the privacy policy (under App Information) and a support URL
(on each version), which has to lead to a way of reaching us. A
privacy-choices URL is optional there, and SYVT has none, since there is
nothing to opt out of. App Review opens all of them, and a changed URL reaches
the App Store only with the next app version, so each must be right before a
submission rather than after. The contact address on all of them is
`hi@SYVT.me`. All of them carry `default-src 'none'` and load nothing from a
third party — not even a font, which on a privacy page would hand the reader's
IP address to whoever served it. The game's own policy is one line wider than
theirs; see **The voice** above.

They are skinned in the **app's** palette, not this page's: the plate's own
three violets and cream, from `lib/ui/marks.dart` in the Flutter repo, because
these are the pages the store listings and the app link to and the app icon is
what a reader arrives from. The band at the top is the plate itself — one
centred radial, no highlight laid over it, which is why all of them set
`theme-color: #2A1B84`, the plate's own mid tone.

The wordmark in the header is built in HTML rather than drawn: Manrope
ExtraBold for S and VT with the funnel as an inline SVG in between, sized to
Manrope's cap height (exactly `.72em`) so it stands on the baseline like a
letter, and 34 px because the wordmark's floor is a 24 px cap height and
`24 / .72` is 33.3. It shows the name alone — the mark used to sit beside it,
which the brand does not allow. Its two margins are measured, not derived; see
**One number the spec gets wrong** above and the comment in `legal.css`.

### The help pages

`support.html` is the website's shared help page, for every kind of device,
and what the Android app's "Help and contact" link opens. `support-ios.html`
is its iPhone and iPad counterpart: the App Store's support URL, and what the
iPhone and iPad app's "Help and contact" link opens. Either link is behind the
parents' gate, as every link out of the app is. The iPhone page keeps every
section and sentence of the shared one that holds on an iPhone or iPad, and
names no other platform or store: App Review guideline 2.3.10 allows no other
mobile platform or marketplace in an app or its metadata, and the support URL
is metadata. A page of its own is the owner's decision of 19 November 2026. A
change to `support.html` that holds on an iPhone or iPad is a change to
`support-ios.html` too. Because the two say the same, `support-ios.html`
names `support.html` as its canonical page and only `support.html` is in
`sitemap.xml`, so search engines list the one help page; the iPhone page is
still served at its own address for the App Store and the app.

Each is one page in three languages: English first, under the page's own
head, then German and French, each under a head of its own, with pills in the
band that jump to `#en`, `#de` and `#fr` — so the app can open it straight at
the reader's language. Help is what a German- or French-speaking parent acts
on. German is spelled the Swiss way, as everywhere on this site, and every
label in bold is the app's own word for it in that language: when the app
renames a button, the pages follow.

Neither tells an iPhone reader to buy anywhere but in the app (App Review
guidelines 3.1.1 and 3.1.3). On the shared page each store's way to buy,
restore and cancel is a section of its own, and on both SYVT+ crosses from
one kind of device to another only as the account's, which is what 3.1.3(b)
allows. Their wordmark leads to the game page, which offers an iPhone or an
iPad no other store either (see **Which store**).

The foot of each is the one place the site says who makes SYVT: A51, beside
`hi@SYVT.me`. It names no person and gives no postal address, by the owner's
decision of 19 November 2026; whatever App Store Connect shows of a trader's
contact details on the EU product pages is App Store Connect's.

### Languages

The help pages speak English, German and French on one page each. The two
legal pages have a page per language, as on vivevo.net, because
a store's reviewer and a parent each read them in their own:

| | English | German | French |
|---|---|---|---|
| privacy | `privacy.html` | `de/datenschutz.html` | `fr/confidentialite.html` |
| deletion | `data_deletion.html` | `de/datenloeschung.html` | `fr/suppression-donnees.html` |

Every one of the six carries the same set of `hreflang` alternates (`en`,
`de`, `fr`, and `x-default` on the English page), `og:locale` with the other
two as `og:locale:alternate`, and the EN / DE / FR switcher in the band
(`.top .langs` in `legal.css`, which overrides the help page's jump pills of
the same class). `sitemap.xml` lists all six, each with the same alternates.
The German and French pages share their link preview with the store listings:
`og-de.jpg` and `og-fr.jpg` are the Play feature graphics
(`store/play/feature-1024x500-{de,fr}.png` in the app repo), saved as JPEG so
that a messenger fetches them. `404.html` says its two lines in all three
languages. `/de/` and `/fr/` are the game's own pages in those languages (see
**The three start pages**), and the "home" links of the German and French
pages lead there.

The translations follow the app's own words in each language
(the `*_strings.dart` files and `lib/ui/overlays.dart`, and the de-DE and
fr-FR store listings, in the app repo): German without ß, with *du* and Swiss «quotes», as on the help page;
French with *tu* and, as on the help page, a no-break space before `? ! ; :`
and inside « ». Neither states that one language prevails,
as vivevo's do not.

A change to an English legal page is a change to its German and French pages
in the same commit: the same sentences, and the same "last updated" date,
written the local way (`18. Dezember 2026`, `18 décembre 2026`). Then set the
three pages' `<lastmod>` in `sitemap.xml` to that date. A new legal page needs
a slug in each language, the alternates on all its versions and on no other
page, a switcher, and its three entries in the sitemap.

### Keeping them true

Keep the four pages true to what the app actually does, on both kinds of
device, and in step with the documents the stores compare them with. These
have to agree, and a change to one is a change to all of them:

- `privacy.html`, `data_deletion.html`, `support.html` and `support-ios.html`
  here, and the German and French legal pages in `de/` and `fr/`;
- `store/play/data-safety.md` in the app repo, Play's Data safety answers;
- `store/appstore/app-privacy.md`, the App Store's App Privacy answers, and
  `ios/Runner/PrivacyInfo.xcprivacy`, which declares the same data;
- the "FOR PARENTS" blocks of both listings, `store/play/listing.md` and
  `store/appstore/listing.md`.

The claims that matter, and that would need editing if the app changed: no
ads, no analytics, no crash reporting, no third-party trackers, and no asking
to track on an iPhone; the account is optional, signs in with an email
address, a Google account or, on an iPhone or iPad, Sign in with Apple (asked
for the address only, which may be a private relay), and holds only
nicknames, avatars, scores and settings; App Check vouches for the app through
Play Integrity on Android and App Attest or DeviceCheck on Apple devices; a
signed-in Play purchase is checked with Google Play and recorded against the
account, and a signed-in App Store purchase is checked by Apple's signature,
with no key to ask Apple anything; Apple's notifications tell the server about
every App Store purchase, account or none, and one that no account holds is
kept on a record that names nobody, with no end date, so that a refund heard
first still counts when the purchase is brought into an account; a family
member's shared copy is never kept at all; the reminder and the star-chain
widget send nothing anywhere; the voice's recordings are kept out of an
iPhone's backups; the spoken words come from `audio.syvt.me` on Cloudflare,
with no account or device id in the request; Firestore is in the European
multi-region and the functions in Zurich; and the app's own danger zone
(Settings for parents, held open at the bottom) deletes the account and all
of its server data, with the email request kept only for someone who cannot
open the app.

That last claim rests on the app's `accountDeleted` trigger, which takes the
grant, the purchase records and the codes with the account
(`functions/account-deletion.js` in the app repo). It is true from the deploy
of the functions that carry it, which is why pages saying so go live after
that deploy and never before; were the trigger ever taken away, the deletion
texts would have to say again what outlasts an account. What does outlast it
is listed in the same file, and both pages say the same: a code's count of
uses, the record of a purchase Apple refunded, and the records of App Store
purchases no account holds, which a purchase the account held becomes again
at Apple's next notice about it (`functions/app-store-decision.js`, "THE
RECORD"). Were the server ever to stop keeping those, or to give them an end
date, both pages would have to say so.
