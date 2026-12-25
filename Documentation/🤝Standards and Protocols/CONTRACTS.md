# Contracts — Bingo Caller

← [Repo README](../../README.md)

## MQTT

| Topic | Direction | Retained | Payload | Kept at |
|---|---|---|---|---|
| `APK.audio/Games/Bingo/Drawn` | publish | yes | `{"schemaVersion":1,"drawn":[…],"at":<ms>}`; empty string on reset | `index.html:365` |

The contract is `contracts/src/games-rule.ts`, vendored as `APKContracts`: `parseBingoDrawn`, `bingoDrawnIsLive` (12 h), `BINGO_DRAWN_STORAGE_KEY`.

## Storage

| Key | Content | Kept at |
|---|---|---|
| `localStorage['apk.games.bingo.drawn']` | the same JSON | `index.html:364` |

## Functions and describe()

`drawnPayload(balls, at)` (`index.html:368`), `readDrawn(text, now)` (`:373`), `persist()` (`:465`), `restore()` (`:603`), `describe()` (`:651`); problems `storage_full`, `permission_denied`, `sdk_missing`. Bus helper: `/FrontEnd/shared/apk-bus.js`, `window.APKBus.connect`.

## Launcher manifest

`display.json`: id `Games_Bingo`, group `Games`, sub-group `Chance`, `kind: web`, `class: artifact`, topic `APK.audio/Gui/Display/Games_Bingo` (the window address; the page publishes nothing on it).

## Bus client and page rules

| Item | Content | Kept at |
|---|---|---|
| `APKBus.connect({clientId})` | client id `bingo-caller-<random hex>`; uses `on('connect'|'close')`, `connected`, `url`, `publish(topic, payload, {retain})` | `index.html:502` |
| Publish before the link is up | held, sent on connect | `index.html:512`, `:521` |
| Problems raised for the bus | `broker_unreachable`, `bus_disconnected` | `index.html:508` |
| Speech | `speechSynthesis`: `"<letter>. <number>."` then the traditional call, rate 0.9 | `index.html:452` |
| Interval slider | 3 to 30 s, default 10 | `index.html:282` |
| Reset | third press: removes the key, publishes an empty string, reloads after 300 ms | `index.html:581` |

## Audit coverage

Read in full: `index.html` (without its style sheet), `display.json`, `test/drawn.test.js`.

Not read: the style sheet in `index.html`, the pictures, the vendored code in `vendor/`, `README.md` and the other pages in `Documentation/`.
