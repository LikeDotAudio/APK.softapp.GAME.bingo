# GAME.bingo — Bingo Caller

Documentation: [Manual](Documentation/%F0%9F%A7%A9Manual%20and%20Artifacts/MANUAL.md) · [Contracts](Documentation/%F0%9F%A4%9DStandards%20and%20Protocols/CONTRACTS.md) · [Character](Documentation/%F0%9F%8F%9BPhilosophy/CHARACTER.md) · [Development ideas](Documentation/%F0%9F%92%A1Notes%20and%20Ideas/DEVELOPMENT-IDEAS.md)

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
| **Code** | `index.html` — inline CSS and script, no build; `vendor/apk-contracts/apk-contracts.global.js` (the Drawn contract, vendored); the shell's `/FrontEnd/shared/apk-bus.js` for the bus; `test/drawn.test.js` |
| **Wiki** | [Documentation/README.md](Documentation/README.md) — principles, architecture, delivery |

---

## What it does

Everything below is in `index.html`.

- **Flashboard.** Five rows, B I N G O, of fifteen lamps each (1–75). A drawn number's lamp
  lights; the most recent one is marked `last-drawn`.
- **Draw.** `START DRAW` shuffles the 75 balls (Fisher–Yates) and draws one at once, then one every
  *interval* seconds (slider, 3–30, default 10). The button then reads `STOP` and, once stopped,
  `RESUME`. A number is never drawn twice: balls are `pop()`ed from the shuffled array.
- **Blower.** 75 coloured particles spin while drawing; each draw removes one particle of the
  drawn letter's colour.
- **Call.** The caller box shows `L-n: <traditional call>` from the `bingoLingo` table (UK hall
  calls, 1–75). Unless muted, the browser's `speechSynthesis` says the letter and number, then the
  call, as two utterances at rate 0.9. `🔊 CALLING` / `🔇 SILENT` toggles it.
- **BINGO!** stops the draw and runs a chase light across the five letter headers; pressing again,
  or START, stops the chase. It does not check any card.
- **RESET (3)** must be pressed three times in a row (pressing START/STOP re-arms it to 3). The
  third press clears the saved draw, locally and on the bus, and reloads the page.

### State: the bus, and a local copy

After every draw the draw order goes out as the **BingoDrawn** contract,
`{"schemaVersion":1,"drawn":[…],"at":<ms>}`, two ways:

- **On the bus**, retained on `APK.audio/Games/Bingo/Drawn` — so [`GAME.BingoCard`](../GAME.BingoCard/README.md)
  on any machine, browser or origin joins the game. The connection is the shell's one softapp bus
  helper, `/FrontEnd/shared/apk-bus.js` (WEB.Frontend-Assets): a hand-set `oa_bus_url`, else the OS
  shell's own session when framed, else a same-origin gateway on a bench address; never a public
  broker unasked. Off disk the helper does not load and nothing dials. RESET clears the retained
  message.
- **In `localStorage['apk.games.bingo.drawn']`**, so a reload restores the game (`restore()`) and a
  card page in the same browser still joins with no broker.

The topic, the version and the reading rule are not written in this page: they are the
monorepo's `contracts/src/games-rule.ts` (`Topics.games.bingoDrawn()`, `parseBingoDrawn`,
`BINGO_DRAWN_SCHEMA_VERSION`), vendored as `vendor/apk-contracts/apk-contracts.global.js` by
`.apk.scripts/vendor_contract_web.py` and held to the source by `check.sh webtokens`. A draw older
than 12 hours, the old bare-array format, a repeated or out-of-range ball or a newer
`schemaVersion` is treated as no game.

---

## Run it

No build step.

```sh
# from PODS/POD.THIN/Softapps/GAMES, so the caller and the cards share one origin
python3 -m http.server 8000
# caller: http://localhost:8000/GAME.bingo/index.html
# cards:  http://localhost:8000/GAME.BingoCard/index.html
```

In the bench the page is served from the web-static image (`WEB.Frontend-Assets`), which bakes
`PODS/POD.THIN/Softapps`; an edit reaches it only after
`PODS/POD.manager/MANAGER.Docktor/K8/up-stack.sh WEB.Frontend-Assets`. See
[Delivery](Documentation/🌍Publishing/DELIVERY.md).

## Test it

`node --test` in this folder (Node 18+, no dependencies). `test/drawn.test.js` runs the vendored
contract and the page's inline script in one `vm` (stub DOM, in-memory `localStorage`, a recording
`APKBus`) and checks that `persist()` writes and publishes a valid BingoDrawn v1 document retained on
the contract topic, that a publish made before the link is up is sent on connect, and that
`restore()` brings back a fresh draw and clears every payload the contract refuses. That the cards
read what this page publishes is tested in the parent, `GAMES/_tests/bingo-pair.test.js`. The
headless-Chrome checks run on 2026-10-30 are listed in [Delivery](Documentation/🌍Publishing/DELIVERY.md).

---

## Philosophy

The principles this page keeps, each pointed at its code, are in
[Documentation/🏛Philosophy/PRINCIPLES.md](Documentation/🏛Philosophy/PRINCIPLES.md): it declares
itself, puts the draw on the bus and degrades to a local copy, never fetches a CDN, survives a bad
save, draws fairly, and makes RESET take three presses.

## Loose ends

- BINGO! never checks a card; the caller takes the claim on trust.
- One dark look in literal colours; no tokens or alternate themes (golden rules 3, 9).

<!-- wiki:smoke -->
**Smoke test** — ✅ PASS 2/2 since 2026-11-12 00:40 EST — [results](Documentation/%F0%9F%A7%A9Manual%20and%20Artifacts/SMOKE.md)
<!-- /wiki:smoke -->
