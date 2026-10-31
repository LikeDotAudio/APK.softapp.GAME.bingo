# 🔍 Architecture audit — GAME.bingo (2026-10-30)

Audited against the APK.audio multi-repo architecture standard: coupling, boundaries, duplication, contracts.
← [Audits](INDEX.md) · Improvements: [🛣Roadmap/IMPROVEMENTS.md](../%F0%9F%9B%A3Roadmap/IMPROVEMENTS.md)

## Bounded context
The bingo *caller*: draw order, flashboard, spoken calls. One self-contained `index.html` (620 lines, inline CSS/JS, no build) plus `display.json`. Sampled: all tracked files, and the consumer `GAME.BingoCard/index.html` for the shared contract.

## Context map
| Talks to | How (topic / endpoint / file / import) | Relationship |
|---|---|---|
| GAME.BingoCard | MQTT retained `APK.audio/Games/Bingo/Drawn`, BingoDrawn v1 `{"schemaVersion":1,"drawn":[…],"at":<ms>}`; same JSON in `localStorage['apk.games.bingo.drawn']` | Supplier — Published Language (root `contracts/` BingoDrawn) |
| MQTT broker (Broker-Mosquitto) | through `APKBus` (`/FrontEnd/shared/apk-bus.js`) | Conformist |
| root `contracts/` | vendored `vendor/apk-contracts/apk-contracts.global.js` (`Topics.games.bingoDrawn`, `parseBingoDrawn`) | Conformist (drift-checked copy) |
| WEB.Frontend-Assets | serves the page and `/FrontEnd/shared/apk-bus.js` (broker choice, shell handshake, mqtt.js) | Customer–Supplier |
| WEB.OsApi launcher | reads `display.json` (`app`, `topic`) | Conformist |

## Scorecard
| Category | Score (0–3) | Finding |
|---|---|---|
| Coupling & Cohesion | 3 | Integrates only over the bus/localStorage; the shell is reached through the shared helper. |
| Boundary Integrity | 2 | mqtt.js is wrapped in a small local `bus` adapter (the `bus` IIFE over `APKBus`), but `speechSynthesis` and `localStorage` are called directly. |
| Duplication Control | 2 | Bus client and topic/payload rule come from shared modules; the local-storage key and TTL are still a constant in each half (pinned equal by the GAMES test). |
| Testing & Contracts | 3 | `node --test` checks this half against BingoDrawn; the GAMES parent runs caller↔cards end to end. |
| Change management | 3 | Payload carries `schemaVersion: 1`; the contract refuses other versions, so a future change is explicit. |
Score key: 3 meets the standard · 2 minor gaps · 1 significant gaps · 0 absent / violated.

## Findings
1. **Good — the bus is the integration.** The caller publishes the draw retained on `APK.audio/Games/Bingo/Drawn` (`index.html:348`, `483`) and clears it with an empty retained message on RESET (`index.html:554`); the card joins from any machine. A local copy keeps one-browser play working with no broker.
2. **Good — fair draw and defensive restore.** Fisher–Yates replaced `sort(() => Math.random()-0.5)` (`index.html:324-332`); `restore()` keeps only valid distinct numbers and ignores draws older than `DRAWN_TTL_MS` (`index.html:350`, `572-610`).
3. **Local key and TTL still per page.** The topic, payload and version come from the shared contract; `DRAWN_KEY` and `DRAWN_TTL_MS` are still declared in both halves (the contract does not name them yet — handoff filed to root `contracts/`). `GAMES/test/bingo-pair.test.js` fails if they diverge.
