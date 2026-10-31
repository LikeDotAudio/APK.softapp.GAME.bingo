# Architecture — Bingo Caller

One page, `index.html`: inline CSS, markup and one inline `<script>`, after two script tags — the vendored contract `vendor/apk-contracts/apk-contracts.global.js` (`window.APKContracts`) and the shell's bus helper `/FrontEnd/shared/apk-bus.js` (`window.APKBus`, which loads the one vendored mqtt.js). No build.

## Using it

* **START DRAW** shuffles the 75 balls and draws one at once, then one every *interval* seconds (slider 3–30, default 10); the button then reads STOP, and RESUME once stopped.
* Each draw lights its lamp on the flashboard (marked `last-drawn`), takes a ball of its colour out of the blower, shows `L-n: <call>` and, unless muted, speaks the letter-number and the traditional call.
* **BINGO!** stops the draw and runs a chase light across B I N G O; pressing it again, or START, ends the chase.
* **RESET (3)** — the third press in a row clears the saved draw (locally and on the bus) and reloads.

## Inside

| Piece | Where | What |
| --- | --- | --- |
| Flashboard, blower | top of the script, `populateBlower()` | 75 lamps `lamp-1..75`; 75 particles `.p-<letter>`. |
| Draw | `start()`, `draw()`, `stop()` | `balls` is shuffled once (`shuffle()`), then `pop()`ed — never a repeat. A 1 s `setInterval` counts down and calls `draw()`. |
| Call | `call()`, `speak()` | Two `SpeechSynthesisUtterance`s at rate 0.9. |
| Save | `persist()`, `drawnPayload()` | Writes `{schemaVersion: 1, drawn, at}` to `localStorage['apk.games.bingo.drawn']` and hands the same string to `bus.publish`. |
| Bus | `bus` IIFE over `APKBus.connect()` | The broker choice, the shell handshake and the mqtt.js load are the helper's (`/FrontEnd/shared/apk-bus.js`, documented there): `oa_bus_url`, else the OS shell's own session when framed, else a same-origin gateway on a bench address, never a public broker unasked. Publishes retained; a publish made before the link is up is held and sent on connect. No helper or no broker: nothing dials. |
| Restore | `restore()`, `readDrawn()` | Reads the save through the contract's `parseBingoDrawn` and `bingoDrawnIsLive` (12 h), relights lamps, empties the blower, reshuffles the rest and republishes. |

## The contract with GAME.BingoCard

The contract is **BingoDrawn** in the monorepo's `contracts/` (`src/games-rule.ts`, zod schema
`src/games.ts`, cases `vectors/payloads/BingoDrawn/`), carried to this page as the vendored browser
bundle.

| | |
| --- | --- |
| Topic | `Topics.games.bingoDrawn()` = `APK.audio/Games/Bingo/Drawn`, retained |
| Payload | `{"schemaVersion":1,"drawn":[n,…],"at":<epoch ms>}` — draw order, newest last; `schemaVersion` absent means 1 (`BINGO_DRAWN_SCHEMA_VERSION`) |
| Reader | `parseBingoDrawn(text)`: null for `""`, non-JSON, a bare array, a ball outside 1..75, a repeat, or another `schemaVersion` |
| Local key | `BINGO_DRAWN_STORAGE_KEY` = `apk.games.bingo.drawn` (same browser only) |
| Game over | empty retained message; key removed |
| Stale | `bingoDrawnIsLive(at)` false (older than `BINGO_DRAWN_TTL_MS`, 12 h): treated as no game |

The local key (`BINGO_DRAWN_STORAGE_KEY`) and the 12 h TTL (`bingoDrawnIsLive`) are the contract's
too; neither page declares them. `GAMES/_tests/bingo-pair.test.js` checks both pages take them from
the contract, and runs the real caller against the real cards over an in-memory broker and over a
shared `localStorage`.

## The manifest's `topic`

`display.json` keeps `topic: APK.audio/Gui/Display/Games_Bingo`: the shell's address for the
WINDOW (WEB.OsApi `server.py` defaults it when absent; the desktop card shows it). It is not the
game's channel — that is `Games/Bingo/Drawn` above.

## Tests

`node --test` runs `test/drawn.test.js` (9 cases) — this page's half of the contract.
