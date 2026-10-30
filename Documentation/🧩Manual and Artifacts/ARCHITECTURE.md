# Architecture — Bingo Caller

One file, `index.html`: inline CSS, markup and one `<script>`. No build, no dependencies beyond the shell's mqtt.js (loaded only when a broker is reachable).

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
| Save | `persist()` | Writes `{drawn, at}` to `localStorage['apk.games.bingo.drawn']` and hands the same string to `bus.publish`. |
| Bus | `bus` IIFE | Broker: `localStorage.oa_bus_url`, else `parent.OS.brokerUrl()` (same-origin iframe in the OS), else `ws(s)://<host>:9001` on a local/LAN host, else none. Library: `parent.mqtt`, else `/FrontEnd/vendor/mqtt.min.js`, `/engine/vendor/mqtt.min.js`. Publishes retained, QoS 0; a publish made before the connection opens is held and sent on connect. |
| Restore | `restore()` | Reads the save, validates it (see Principles), relights lamps, empties the blower, reshuffles the rest and republishes. |

## The contract with GAME.BingoCard

| | |
| --- | --- |
| Topic | `APK.audio/Games/Bingo/Drawn`, retained |
| Local key | `apk.games.bingo.drawn` (same browser only) |
| Payload | `{"drawn":[n,…],"at":<epoch ms>}` — draw order, newest last |
| Game over | empty retained message; key removed |
| Stale | `at` older than 12 h, or a bare array (the old format): treated as no game |

Both pages carry these constants; changing one side breaks the join.
