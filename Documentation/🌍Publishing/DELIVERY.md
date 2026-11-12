# Delivery — Bingo Caller

How `GAME.bingo` is built, checked and shipped, and where it lands.

## Build and check

There is no build: `index.html` and `display.json` are served as they sit in the repo. There is no CI workflow; the unit tests are `node --test` in this folder (`test/drawn.test.js`), and the caller–cards agreement test is the parent's `node --test` (`GAMES/_tests/bingo-pair.test.js`). The check used on 2026-10-30 was a scripted headless-Chrome run (Chrome DevTools Protocol) of the page, asserting on the DOM and on page errors:

* a saved draw of `[0, 99]` restores to 0 lit lamps and 75 blower particles with no page error (it threw `Cannot read properties of null (reading 'classList')` before);
* a saved `[5, 20, 5, 70]` restores 3 lamps and 72 particles;
* START → BINGO! → START leaves the button on STOP with no error (it threw `ReferenceError: stopBingo is not defined` before);
* against the bench broker (`ws://localhost:9001`), one draw is read back with `mosquitto_sub -t APK.audio/Games/Bingo/Drawn` as `{"drawn":[33],"at":…}` (before 2026-10-30's `schemaVersion`), and RESET leaves no retained message.

## Where it lands

1. **GitHub** — `https://github.com/LikeDotAudio/APK.softapp.GAME.bingo`, pushed by hand or by the monorepo's `.apk.scripts/deploy_all.py` (push every submodule, then bump the pointers in `APK.softapp.GAMES` and APK.audio).
2. **The bench** — the repo is the submodule `PODS/POD.THIN/Softapps/GAMES/GAME.bingo`. The web-static image (stack `WEB.Frontend-Assets`) bakes the whole Softapps tree (`COPY PODS/POD.THIN/Softapps /srv/www/Softapps`), and the launcher opens `APK:Softapps/GAMES/GAME.bingo/index.html` in an iframe (`display.json` → `app`). An edit reaches the running bench only after `PODS/POD.manager/MANAGER.Docktor/K8/up-stack.sh WEB.Frontend-Assets`. Storage-Portal (`DATABASE.server.SQL`) no longer carries Softapps (PLAN-3421.01), so it needs no rebuild.
3. **Anywhere else** — open `index.html` from disk or any static server.

There is no public live URL: no workflow publishes this repo to a site.

## Not automated

* No CI: `node --test` (here and in GAMES) and the headless-Chrome check above are run by hand; `check.sh webtokens` holds the vendored contract to the source.
* Pushing, bumping the parent pointers and rebuilding the web-static image are manual steps.

## Delivered 2026-10-31: portable file names (no `:` `|` or case twins)

- The monorepo now checks out on Windows and macOS: no tracked name holds `<>:"|?*`, a trailing dot or space, a device name or a case-only twin. Colon folders became dot folders (the POD.x convention).
- `vendor/apk-contracts/` re-synced: the bundled topic grammar names its producer `PLUGIN.CHROMECAST/SRC/Discovery.ChromeCast/src/lib.rs`. No behaviour change.

## Delivered from the 2026-10-30 audit

GAME.bingo is the caller half of a two-tile game in the APK:OS Launch Pad (Games → Chance), served from the web-static image; its cards are GAME.BingoCard.

- **One shared softapp bus helper** — the inline `brokerUrl()`/`withLib()` block is gone; the page loads `/FrontEnd/shared/apk-bus.js` (WEB.Frontend-Assets, foundation W09) and publishes through `APKBus.connect().publish(topic, payload, {retain: true})`, keeping "silent when no broker". Behaviour change: the helper never guesses `ws://<host>:9001` (PLAN-3327.01); a hand-run bench sets `oa_bus_url`. Live after `up-stack.sh WEB.Frontend-Assets`.
- **Drawn contract written down once, with a version** — the topic, payload rule and version are the monorepo's BingoDrawn contract (`contracts/src/games-rule.ts`, foundation W01), vendored as `vendor/apk-contracts/apk-contracts.global.js` (drift-checked by `check.sh webtokens`); the caller now sends `schemaVersion: 1` and reads its own save with `parseBingoDrawn`. The contract lives in `contracts/` rather than in this repo so both halves read one copy.
- **Contract test** — `test/drawn.test.js` (`node --test`, 9 cases) runs `persist()`/`restore()` against the contract: valid v1 document, contract topic, retained, queued until connect, and every refused payload cleared. 9/9 pass. The caller↔cards agreement is `GAMES/_tests/bingo-pair.test.js`. CI: none by house rule; the command is `node --test`.
- **Shell reached through a documented API** — no more `window.parent.OS.brokerUrl` / `window.parent.mqtt` in this page; the shell handshake (parent `OS.brokerUrl()`, shared `OS.busClient`) is `apk-bus.js`'s, documented in that file and in Frontend-Assets.
- **Manifest `topic`** — Kept by design: `APK.audio/Gui/Display/Games_Bingo` is the shell's window address (OsApi default, desktop topic chip), not the game channel; ARCHITECTURE.md says so.
- **WS-05 the softapp's MQTT client** (from the SDK/contracts audit) — closed by the shared-bus-helper item above: the page has no broker guess and no mqtt.js loader of its own. `/FrontEnd/shared/apk-bus.js` seeds the broker the way the shell does (`oa_bus_url`, the parent `OS.brokerUrl()`/`OS.busClient` when framed, the page origin's `/mqtt` on a bench address, never a public broker) and loads the one vendored mqtt.js. Verified: the recipe grep (`:9001|test.mosquitto|from "mqtt"|vendor/mqtt.min.js`) is empty outside `vendor/`; `node --test` passes. Contract bundle re-vendored to the current `contracts/generated/web`.
- **Local key and TTL from the contract** — `DRAWN_KEY` is now `APKContracts.BINGO_DRAWN_STORAGE_KEY` and the 12 h expiry is `APKContracts.bingoDrawnIsLive(at, now)` (root contracts 36273b972, bundle d389f57ca/721bc6468, from this batch's handoff); the page declares no key literal and no `DRAWN_TTL_MS`. Re-vendored; `vendor_contract_web.py --check` ok; `GAMES/_tests/bingo-pair.test.js` now asserts both pages take key, TTL and topic from the contract; `node --test` in GAMES 76/76.

## Delivered 2026-11-11 – 2026-11-12

From this repository's own commits (the commit message is the record):

- vendor: apk-contracts web bundle refreshed from contracts/generated/web (report.ts: LogLine + ProblemRecord, System/Problems family) (`0f0b73e`)
- vendor/apk-softapp: re-vendored — every problem card is reported through the SDK (ROAD-3695 step 2) (`2a82d23`)
- vendor: apk-contracts web bundle refreshed from contracts/generated/web (five report codes, ROAD-3695; unit-gate, ROAD-3684) (`a41c25d`)
- re-vendor apk-contracts web bundle: contracts 2.4.0 retires APK.audio/Tests/{suite} (ROAD-3729) (`3eb2f0e`)
- wiki: lanes, README and smoke result refreshed (wiki.py + smoke.py) (`4793c2a`)
- docs(smoke): pass — results in the wiki (`6a341de`)
- vendor: apk-contracts re-vendored (contracts gained the youtube_audio problem codes, root f013ba68a) (`9ecfc7c`)
- vendor/apk-contracts: refresh to contracts/generated/web after ROAD-3759 (contracts split; CHAT_TOPIC origin note) (`8fc370b`)
- vendor: apk-softapp / apk-table re-joined from their parts (one GENERATED banner line; ROAD-3762) (`efc1822`)

## Releases
- **Released `2.0.0`, tag `v2.0.0`** (2026-11-01, ROAD-3452, the owner's V2) — no SDK pin; every manifest says 2.0.0; GitHub release `v2.0.0`.
