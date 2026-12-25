# Bingo Caller — player manual

← [Repo README](../../README.md)

## Purpose

The page is the caller of a hall bingo game. It draws the 75 balls, lights the board and says each call.

## Before you start

- Open the game from the OS **Games** menu, or open `index.html` in a browser.
- For cards on other machines, open the page from the bench so that it can reach the broker.

## The screen

![The caller console before the first draw](../%F0%9F%93%B8Shots/bingo-caller.png)

The board at the top has five rows, B I N G O, with 15 lamps each. Below are the blower, the caller text, the clock and the buttons.

## Call a game

1. Set the **INTERVAL** slider from 3 to 30 seconds.
2. Press **START DRAW**.
3. Press **STOP** to pause, and **RESUME** to continue.
4. When a player calls bingo, press **BINGO!**.
5. Check the card of the player against the board.
6. Press **CALLING** to turn the voice off or on.

## Start a new game

CAUTION: The third press clears the game here and on the bus.

1. Press **RESET** three times.

A reload keeps the game for 12 hours.

## Troubleshooting

| Problem | Cause | Action |
|---|---|---|
| No voice | **SILENT** is on, or the browser has no speech | Press the voice button. |
| A broker problem card (`broker_unreachable`) | No broker at the page address | Continue. Cards in this browser still follow. |
| `storage_full` or `permission_denied` | The browser does not keep the draw | Do not reload until the game ends. |
| Cards show "No caller" | No draw, a reset, or a draw older than 12 hours | Start a draw. |

## Limits

- The page does not check a winning card. The caller decides.
- One game exists for each broker and each browser.
