# Design System

The logo is a sheet of news with a rejection stamp, in the crimson of the interface. The idea behind the whole look is something that slipped out of place: the second half of the name sits lower than the first, one strip of each room icon sticks out, and one line of a fake headline slides sideways once it is found out.

Pages are quiet paper, and the FAKE stamp is the one loud element: it lands on a question once the player answers. Do not use it for decoration elsewhere, other than the 404 page. Do not slip a line for decoration either. Only a headline that is fake, or one on the front page that the player missed, slips.

## Styling

- Style with Bootstrap utility and component classes. Add a custom class to [`src/styles.css`](src/styles.css) only for what Bootstrap lacks, such as `stamp` and `meter`.
- Use the `headline` class (Archivo, bold and narrow) for the name, titles, questions, and stamps. Everything else is Inter.
- Change the theme through Bootstrap's CSS variables in the same file.

## Tokens

- **Crimson** (`primary`): The stamp, the main action, and progress.
- **Slate** (`btn-stamp`): Answers.
- **Blue**: Links, focus rings, and the stamp for a true answer.
- **Paper**: The page background. Cards, lists, and the navigation bar are white with a pale blue border.
- **Green** (`success`): Correct answers and completed rooms. It is darker than Bootstrap's default to meet the contrast minimum on both white and paper.

## Layout

- The `page` class keeps every page in one readable column, except the wider home page (`cover`) and `front-page`.
- Pages to read or play start at the top. Short pages, such as Home, Finish, and status pages, are centered with `my-auto`.
- The navigation bar has no menu button, because its two links always fit.

## Components

- Answer choices are two large `btn-stamp` buttons of equal width that press down like rubber stamps, or a list of three headlines. They share one color, so none looks like the right answer.
- [`question-card.tsx`](src/components/question-card.tsx) shows every kind of question, on the home page and in the rooms.
- Slip a line with [`slipped.tsx`](src/components/slipped.tsx), which moves the middle line, or the last of two. Leave `0.55em` free on the right for it.
- The saved picture in [`front-page.ts`](src/lib/front-page.ts) is drawn on a canvas, so change it together with the finish page.
- After an answer, the result takes the place of the buttons in the same card. It says in words whether the answer was correct, so color is never the only sign. The stamp shows the right answer, not the player's, and hangs off the card's edge, or sits beside a headline in a list, so it never covers the question.
- A page has one `btn-primary` action. Secondary actions use `btn-outline-secondary`.
- The number of points left in a room is bold. It turns crimson when a wrong answer would end the room, and a warning then replaces the line that says what a wrong answer costs, so the card does not move.
- The end of a room lists missed questions below the next step, so reading them is optional.
- Errors and blocked states use [`status-page.tsx`](src/components/status-page.tsx): a centered title, one sentence, and the next step.
- Actions that delete progress ask for confirmation in a React Bootstrap `Modal`.
- News photos sit in a fixed 16:9 frame with `object-fit-contain`, so the page does not move while they load and nothing is cropped.
- Show award images through `AwardMark`, which hides the title text baked into the files.

## Accessibility

- Every page has one visible `h1` and its own document title.
- Buttons and navigation links are at least 44 px tall on small or touch screens.
- When a control disappears after use, focus moves to what replaced it: Next Question after an answer, then the new question.
- All motion is off with reduced motion: the stamp, the slipped line, the next question, the progress bar, and the fade between pages.
