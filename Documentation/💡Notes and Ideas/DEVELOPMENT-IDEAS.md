# Development ideas — Bingo Caller

← [Repo README](../../README.md)

These are directions that the code and its history show. Roadmap items are only in the APK.audio `roadmap.htm`.

- **Two pages, one contract.** The caller and the cards never read each other. They share a retained topic.
- **Degrade, do not fail.** Without a broker, one browser still joins them through `localStorage`.
- **The contract owns the rules.** Topic, version and time limit are not literals in the page.
