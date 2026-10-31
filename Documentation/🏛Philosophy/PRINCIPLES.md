# Principles — Bingo Caller

What `index.html` holds itself to, each pointed at the code that keeps it. The ecosystem's laws are the monorepo's `Documentation/🏛Philosophy/Soft Apps/readme.Soft Apps.md`; they are cited here, not copied.

## Kept

* **It declares itself** (Soft Apps law 1). `display.json` carries the launcher keys; adding the tile needed no OS code.
* **The draw goes out on the bus, in the shared contract** (law 2). `persist()` publishes BingoDrawn v1, `{"schemaVersion":1,"drawn":[…],"at":<ms>}`, retained on `Topics.games.bingoDrawn()` through the shell's bus helper (`APKBus`); the topic, version and reading rule are the monorepo's `contracts/`, vendored, not literals here; RESET publishes an empty retained message, which clears it. A card page on any machine joins by topic, never by reading this page.
* **Degrade, don't break.** With no broker (a page off disk, the public web) `APKBus` is absent or answers no link and nothing dials; the same payload under `localStorage['apk.games.bingo.drawn']` still joins a card page in the same browser. Every bus failure is swallowed.
* **No CDN, no private bus client.** The broker choice and mqtt.js are the shell's one helper, `/FrontEnd/shared/apk-bus.js`, which loads the one vendored `/FrontEnd/vendor/mqtt.min.js`; fonts are system fonts.
* **A reload must not cost the game, and a broken save must not cost the page.** `restore()` (`index.html:570`) keeps only valid, distinct 1–75 numbers, discards a draw the contract no longer calls live (`bingoDrawnIsLive`, 12 h) or in the old bare-array form, and takes each drawn ball out of the blower.
* **A fair draw.** `shuffle()` (`index.html:326`) is Fisher–Yates; measured over 200 000 shuffles of three balls each of the six orders came up 16.6–16.8 % of the time (the old `sort(() => Math.random() - 0.5)` gave two orders 25 % each and one 12.5 %).
* **Destructive actions take deliberate effort.** RESET counts down from three; START/STOP re-arms it.
* **Speech is optional and fails quiet.** `call()` does nothing when muted or without `speechSynthesis`.

## Broken, said plainly

* Colours are literal hex and CSS variables in one dark look; no two-tier tokens, no light or high-contrast theme (Soft Apps golden rules 3 and 9).
* BINGO! is a light show, not a check: the caller never verifies a claimed card.
