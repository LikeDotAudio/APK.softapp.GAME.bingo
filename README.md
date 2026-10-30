# GAME.bingo — Bingo Caller

> 🎱 A hall bingo caller console in one HTML file: a 75-lamp flashboard, an animated
> ball blower, twin ball displays, a 3-to-30-second draw clock, and a spoken traditional
> call for every number. It is the caller half of a game whose cards are
> [`GAME.BingoCard`](../GAME.BingoCard/README.md).

| | |
|---|---|
| **Launcher id** | `Games_Bingo` (`display.json`) |
| **Launcher tile** | Games → Chance, "Bingo Caller", 🎱 |
| **Served path** | `APK:Softapps/GAMES/GAME.bingo/index.html` |
| **On disk** | `PODS/POD.THIN/Softapps/GAMES/GAME.bingo/` (its own git repo, a submodule of the Softapps tree) |
| **Code** | `index.html` — inline CSS and script, no build, no dependencies, no network calls |

---

## What it does

Everything below is in `index.html`.

- **Flashboard.** Five rows, B I N G O, of fifteen lamps each (1–75). A drawn number's lamp
  lights; the most recent one is marked `last-drawn`.
- **Draw.** `START DRAW` shuffles the 75 balls and draws one at once, then one every
  *interval* seconds (slider, 3–30, default 10). The button then reads `STOP` and, once stopped,
  `RESUME`. A number is never drawn twice: balls are `pop()`ed from the shuffled array.
- **Blower.** 75 coloured particles spin while drawing; each draw removes one particle of the
  drawn letter's colour.
- **Call.** The caller box shows `L-n: <traditional call>` from the `bingoLingo` table (UK hall
  calls, 1–75). Unless muted, the browser's `speechSynthesis` says the letter and number, then the
  call, as two utterances at rate 0.9. `🔊 CALLING` / `🔇 SILENT` toggles it.
- **BINGO!** stops the draw and runs a chase light across the five letter headers; pressing again
  stops the chase. It does not check any card.
- **RESET (3)** must be pressed three times in a row (pressing START/STOP re-arms it to 3). The
  third press clears the saved draw and reloads the page.

### State: one `localStorage` key

After every draw the draw order is written to `localStorage['apk.games.bingo.drawn']` as a JSON
array. On load, `restore()` reads it back, relights the lamps, shows the last ball and reshuffles
what is left, so a reload no longer loses a game. Only RESET removes the key.

The same key is the whole protocol with `GAME.BingoCard`: that page listens for the `storage`
event and refuses to dab a number not in the array. The join only works when both pages are
served from the **same origin** (same scheme, host and port) — open both from the portal, or
both from the same local server.

There is no MQTT, no HTTP API and no server-side state. The `topic` in `display.json`
(`APK.audio/Gui/Display/Games_Bingo`) is the launcher's address for the tile; the page itself
neither publishes nor subscribes.

---

## Run it

No build step.

```sh
# from PODS/POD.THIN/Softapps/GAMES, so the caller and the cards share one origin
python3 -m http.server 8000
# caller: http://localhost:8000/GAME.bingo/index.html
# cards:  http://localhost:8000/GAME.BingoCard/index.html
```

In the bench the page is served from the images that bake `PODS/POD.THIN/Softapps`
(`WEB.Frontend-Assets` and the Storage-Portal on :8080); an edit reaches them only after those
stacks are rebuilt: `PODS/POD.manager/MANAGER.Docktor/K8/up-stack.sh WEB.Frontend-Assets` and
`… up-stack.sh DATABASE.server.SQL`.

## Test it

There are no automated tests in this repo. Checked by hand in headless Chrome on 2026-10-30:
a draw writes the key, the card page reports `Caller: 1 of 75 drawn` and refuses an uncalled
number, and removing the key returns the cards to free dab.

---

## Philosophy

What this page actually does, in the ecosystem's vocabulary
(`Documentation/🏛Philosophy/Soft Apps/readme.Soft Apps.md`):

- **It declares itself.** `display.json` carries the ten launcher keys including `topic`; adding
  the tile needed no OS code.
- **One file, no dependencies.** `index.html` uses system fonts (`'Arial Black'`,
  `'Courier New'`), no CDN and no build, so it runs from any static server or from disk.
- **A reload must not cost the game.** `persist()` writes after every draw and `restore()` reads
  back on load (`index.html`, the comment above `restore()` says why: RESET's three-press
  ceremony used to be the only safety there was).
- **The two halves agree on one name and nothing else.** The caller does not import or read the
  cards page; the shared contract is the key `apk.games.bingo.drawn`, and the comment beside
  `DRAWN_KEY` says renaming it breaks the join. That is the "agree on a name and a payload shape"
  idea — but carried by `localStorage`, not the bus (see Loose ends).
- **Destructive actions take deliberate effort.** RESET counts down from three and any other
  press re-arms it.
- **Speech is optional and fails quiet.** `call()` does nothing when muted or when
  `window.speechSynthesis` is absent.

## Loose ends

Known defects, present tense, in `index.html`:

- `restore()` throws `Cannot read properties of null (reading 'classList')` when the saved array
  holds no valid number 1–75 (for example `[0]`): `drawn` filters to empty and
  `drawn[drawn.length - 1]` is `undefined`. The page then never finishes its script.
- `restore()` relights the lamps but leaves all 75 particles in the blower; drawn balls'
  particles are only removed by `draw()`.
- The shuffle is `sort(() => Math.random() - 0.5)` (in `start()` and `restore()`), which is
  biased; it is not a uniform draw.
- The key never expires: a finished game left without RESET keeps constraining any card page
  opened later on the same origin.
- The caller and cards talk through `localStorage`, so they only join inside one browser on one
  origin — Soft Apps law 2 ("the bus is the only door out") is not followed here.

<!-- wiki:smoke -->
**Smoke test** — ✅ PASS 2/2 since 2026-10-30 12:51 EDT — [results](Documentation/%F0%9F%A7%A9Manual%20and%20Artifacts/SMOKE.md)
<!-- /wiki:smoke -->
