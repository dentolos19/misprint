# Local Development

`just start` runs the Worker on this machine and creates nothing in Cloudflare. It needs no credentials. Clear the site's storage in the browser to start a new game.

`src/routeTree.gen.ts` is written by the running server. `bun x tsr generate` writes it without one.

## Content

- Questions are in `public/database/`, and page text is in `public/assets/`.
- Word Room 1 facts so they stay true over time, and check them against a reliable source. Avoid current office holders and records.
- Every item in `news.json` needs an `imageAlt` that describes the photo, a `publisher`, and the `proof` that the story gives. None of them may call the story real or fake. Support the `explanation` with a fact check or an official source.
- Every set in `headlines-multiple.json` has three headlines, and `fake` repeats the made-up one exactly.
- The home page asks `FIRST_QUESTION` in [`src/lib/questions.ts`](../../src/lib/questions.ts), which must also be in `statements.json`.
- A room in progress is stored by the text of its questions, so changing a question that a player has seen starts that room again.
