import { afterEach, expect, test } from "bun:test";

import { hasStarted, nextStep } from "#/lib/progress";
import settings from "#/lib/settings";

// Without browser storage, progress stays in memory, which every test file shares.
afterEach(() => settings.reset());

const story = (points: number) => ({ answer: "Fact", caught: true, points, text: "a" });

test("a new player starts in Room 1", () => {
  expect(hasStarted()).toBe(false);
  expect(nextStep()).toEqual({ label: "Play", to: "/room/1" });
});

test("a returning player goes straight to the room they left", () => {
  settings.saveAttempt(1, { count: 1, missed: [], points: 300, question: "a", seen: ["a"] });
  expect(hasStarted()).toBe(true);
  expect(nextStep()).toEqual({ label: "Continue Room 1", to: "/room/1" });
});

test("a player between rooms goes to the next one, and then to the front page", () => {
  settings.completeRoom(1, story(300));
  expect(hasStarted()).toBe(true);
  expect(nextStep()).toEqual({ label: "Open Room 2", to: "/room/2" });
  settings.completeRoom(2, story(200));
  settings.completeRoom(3, story(500));
  expect(nextStep()).toEqual({ label: "See Your Front Page", to: "/finish" });
});
