# Product Specifications

## Purpose

Misprint teaches people to spot fake news by playing. It started as Faker Spotter, which a secondary school cyberwellness team built for the National Cyberwellness Advocacy Challenge 2021, where it won a Silver award.

## Users

- Anyone who wants to get better at spotting misinformation online, starting with students.

## Core Features

- **Home**: A new player answers the first question of Room 1 on the home page and continues in the room, with the rules one click away. A returning one sees their progress and goes to the first incomplete room, even one they left partway.
- **Rooms**: Players tell facts from opinions in Room 1, real from fake headlines in Room 2, and real from fake news stories in Room 3. Room 2 takes turns between one headline to judge and three with one fake to find. Room 3 offers two free checks: who published the story, and what proof it gives. The rooms are worth 300, 200, and 500 points and take 10, 5, and 5 correct answers.
- **Scoring**: A wrong answer costs 30, 20, or 50 points, depending on the room. A room ends when the player has enough correct answers or its points drop below 100, and the remaining points are added to the score.
- **Feedback**: Each answer keeps its question on screen with the right answer, the points lost, and an explanation, until the player moves on. A room shows every question before one returns. A warning appears once a wrong answer could end the room.
- **Review**: A finished room lists the questions that the player missed, with their answers.
- **Resuming**: A room continues where the player left it after a reload or a visit to another page. An answered question stays answered.
- **Front Page**: The finish page is a newspaper front page with the score, the award, and one story from each room. It prints a question that the player missed, if there is one, and always says the right answer, so a saved picture never passes a fake headline off as real.
- **Awards**: The award depends on the total score, from Cyberwellness Novice to Cyberwellness Arcane Champion. The finish page shows the score that the next one takes. Players can reset their progress, after confirming, and play again.
- **Tips**: Each room shows a random cyberwellness tip.

## Scope

- Progress and score are stored in the browser, per device. If the browser blocks storage, they last until the page closes.
- There are no accounts, leaderboards, or server-side storage.
- Rooms must be completed in order, and each room can be completed only once per playthrough.
