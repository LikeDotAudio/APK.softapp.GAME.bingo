# Delivery — Bingo Caller

How `GAME.bingo` is built, checked and shipped, and where it lands.

## Build and check

There is no build: `index.html` and `display.json` are served as they sit in the repo. There is no CI workflow and no test suite in this repo. The check used on 2026-10-30 was a scripted headless-Chrome run (Chrome DevTools Protocol) of the page, asserting on the DOM and on page errors:

* a saved draw of `[0, 99]` restores to 0 lit lamps and 75 blower particles with no page error (it threw `Cannot read properties of null (reading 'classList')` before);
* a saved `[5, 20, 5, 70]` restores 3 lamps and 72 particles;
* START → BINGO! → START leaves the button on STOP with no error (it threw `ReferenceError: stopBingo is not defined` before);
* against the bench broker (`ws://localhost:9001`), one draw is read back with `mosquitto_sub -t APK.audio/Games/Bingo/Drawn` as `{"drawn":[33],"at":…}`, and RESET leaves no retained message.

## Where it lands

1. **GitHub** — `https://github.com/LikeDotAudio/APK.softapp.GAME.bingo`, pushed by hand or by the monorepo's `.apk.scripts/deploy_all.py` (push every submodule, then bump the pointers in `APK.softapp.GAMES` and APK.audio).
2. **The bench** — the repo is the submodule `PODS/POD.THIN/Softapps/GAMES/GAME.bingo`. The web-static image (stack `WEB.Frontend-Assets`) bakes the whole Softapps tree (`COPY PODS/POD.THIN/Softapps /srv/www/Softapps`), and the launcher opens `APK:Softapps/GAMES/GAME.bingo/index.html` in an iframe (`display.json` → `app`). An edit reaches the running bench only after `PODS/POD.manager/MANAGER.Docktor/K8/up-stack.sh WEB.Frontend-Assets`. Storage-Portal (`DATABASE.server.SQL`) no longer carries Softapps (PLAN-3421.01), so it needs no rebuild.
3. **Anywhere else** — open `index.html` from disk or any static server.

There is no public live URL: no workflow publishes this repo to a site.

## Not automated

* No tests and no CI: the headless-Chrome check above is run by hand.
* Pushing, bumping the parent pointers and rebuilding the web-static image are manual steps.
