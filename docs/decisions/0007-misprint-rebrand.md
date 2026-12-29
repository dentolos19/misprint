# 0007. Rebrand as Misprint

- Status: Accepted
- Date: 2026-12-29

## Context

Faker Spotter was a school competition entry from 2021, and its name, logo, and wording still said so. The game also hid its best parts: it opened on a page of rules, never asked its six sets of three headlines, took a random number of points for a wrong answer, and ended on a crown and a number.

## Decision

The app is now Misprint, with a sheet of news and a rejection stamp as its logo. The rooms, 2021 questions, 1,000 points, awards, crimson, FAKE stamp, and team credits stay, and the About page tells where it came from.

- The game starts on the home page with the first question.
- Room 2 also asks the sets of three headlines, and Room 3 offers two free checks, so players practice looking a story up instead of guessing.
- A wrong answer costs a fixed number of points, so the score depends only on the answers.
- The game ends with a front page that players can save. It is drawn on a canvas in the browser, so no picture leaves the device.

AI-made images and deepfakes were left out, because they would change what the 2021 game is about.

The site moves to `misprint.dennise.me`, and the old address is retired without a redirect. The stack and Worker get new names instead of being renamed in place, because the app stores nothing that has to move with them.

## Consequences

- Players start again, because a browser keeps progress per address.
- Links to `fakerspotter.dennise.me` stop working once the old `FakerSpotter` stack is deleted.
- Earlier decisions keep the former name.
