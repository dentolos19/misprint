import { afterEach, expect, spyOn, test } from "bun:test";

import { answerQuestion, nextQuestion, restoreRoom, ROOMS, saveRoom, scoreAnswer, startRoom } from "#/lib/rooms";

const rules = { penalty: 60, points: 300, questions: 10 };
const random = spyOn(Math, "random");

afterEach(() => {
  random.mockReset();
});

test("a correct answer counts and keeps the points", () => {
  expect(scoreAnswer(rules, { count: 3, points: 250 }, true)).toEqual({ count: 4, points: 250, finished: false });
});

test("a wrong answer costs the penalty and does not count", () => {
  expect(scoreAnswer(rules, { count: 3, points: 250 }, false)).toEqual({ count: 3, points: 190, finished: false });
});

test("a room ends at the last correct answer or below 100 points", () => {
  expect(scoreAnswer(rules, { count: 9, points: 120 }, true).finished).toBe(true);
  expect(scoreAnswer(rules, { count: 0, points: 160 }, false)).toEqual({ count: 0, points: 100, finished: false });
  expect(scoreAnswer(rules, { count: 0, points: 159 }, false)).toEqual({ count: 0, points: 99, finished: true });
});

const questions = ["a", "b", "c", "d"];

test("a room shows every question before one returns, and never the same one twice in a row", () => {
  random.mockRestore();
  let room = startRoom(rules, questions);
  const shown = [room.question];
  for (let index = 1; index < 400; index++) {
    room = nextQuestion(room, questions);
    shown.push(room.question);
  }
  expect(new Set(shown.slice(0, questions.length)).size).toBe(questions.length);
  for (let index = 1; index < shown.length; index++) expect(shown[index]).not.toBe(shown[index - 1]);
});

test("a room takes turns between kinds of questions while it can", () => {
  random.mockRestore();
  const mixed = ["one", "two", "three", "THREE", "TWO", "ONE"];
  const kindOf = (question: string) => question === question.toUpperCase();
  let room = startRoom(rules, mixed);
  for (let index = 1; index < mixed.length; index++) {
    const next = nextQuestion(room, mixed, kindOf);
    expect(kindOf(next.question)).not.toBe(kindOf(room.question));
    room = next;
  }
  expect(new Set(room.seen).size).toBe(mixed.length);
});

test("a room with one question repeats it instead of failing", () => {
  expect(nextQuestion(startRoom(rules, ["a"]), ["a"]).question).toBe("a");
});

test("an answer keeps its question on screen until the player moves on", () => {
  const answered = answerQuestion(rules, startRoom(rules, questions), true);
  expect(answered).toMatchObject({ count: 1, finished: false, points: 300, result: { correct: true, lost: 0 } });
  const next = nextQuestion(answered, questions);
  expect(next).toMatchObject({ count: 1, points: 300, result: undefined });
  expect(next.question).not.toBe(answered.question);
});

test("a second answer to the same question changes nothing", () => {
  const answered = answerQuestion(rules, startRoom(rules, questions), true);
  expect(answerQuestion(rules, answered, true)).toBe(answered);
});

test("a wrong answer reports the points it cost", () => {
  const room = startRoom(rules, questions);
  expect(answerQuestion(rules, room, false).result).toEqual({ correct: false, lost: 60 });
});

test("every room ends after enough correct answers and keeps its points", () => {
  for (const details of Object.values(ROOMS)) {
    let room = startRoom(details, questions);
    for (let index = 0; index < details.questions; index++) {
      expect(room.finished).toBe(false);
      room = answerQuestion(details, index > 0 ? nextQuestion(room, questions) : room, true);
    }
    expect(room).toMatchObject({ count: details.questions, finished: true, points: details.points });
  }
  expect(Object.values(ROOMS).reduce((total, { points }) => total + points, 0)).toBe(1000);
});

test("a room remembers each missed question once", () => {
  const room = startRoom(rules, questions);
  const once = answerQuestion(rules, room, false);
  expect(once.missed).toEqual([room.question]);
  expect(answerQuestion(rules, { ...once, result: undefined }, false).missed).toEqual([room.question]);
  expect(answerQuestion(rules, room, true).missed).toEqual([]);
});

const textOf = (question: string) => question;

test("a room in progress continues where the player left it", () => {
  random.mockReturnValue(0.1);
  const answered = answerQuestion(rules, startRoom(rules, questions), false);
  for (const room of [answered, nextQuestion(answered, questions)]) {
    const saved = JSON.parse(JSON.stringify(saveRoom(room, textOf)));
    expect(restoreRoom(rules, saved, questions, textOf)).toEqual(room);
  }
});

test("a stored room that is broken or out of date is not continued", () => {
  const saved = saveRoom(startRoom(rules, questions), textOf);
  expect(restoreRoom(rules, undefined, questions, textOf)).toBeUndefined();
  for (const change of [
    { count: 10 },
    { count: "3" },
    { missed: null },
    { points: 99 },
    { points: 999 },
    { question: "removed" },
    { seen: ["removed"] },
  ])
    expect(restoreRoom(rules, { ...saved, ...change }, questions, textOf)).toBeUndefined();
  expect(restoreRoom(rules, { ...saved, result: "yes" }, questions, textOf)?.result).toBeUndefined();
});
