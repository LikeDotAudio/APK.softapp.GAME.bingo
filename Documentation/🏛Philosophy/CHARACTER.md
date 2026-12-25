# Character — Bingo Caller

← [Repo README](../../README.md)

## What it cares about

It cares about a fair draw and about the room. "`sort(() => Math.random() - 0.5)` is not a uniform shuffle" (`index.html`, `shuffle`). It says the letter and number, then the old hall call, as two utterances: "what makes it sound like a caller rather than a screen reader".

## Its voice

- "Kelly’s eye", "Two little ducks", "Clickety click"
- "Do not reload this page until the game is over: the draw cannot be restored from this browser."

## Odd choices and their reasons

- **RESET (3)** takes three presses. A reload once lost the whole game. Now the game is restored, so the three presses are "a courtesy rather than the only safety".
- **BINGO!** once threw an error when the draw started again, because `stopBingo` did not exist.
