import { pickRandom } from "#/lib/utils";

export type RoomNumber = 1 | 2 | 3;

export type RoomRules = {
  /** The points that a wrong answer costs. */
  penalty: number;
  points: number;
  questions: number;
};

export type RoomDetails = RoomRules & {
  name: string;
  number: RoomNumber;
  /** What the player does in the room. */
  summary: string;
};

export const ROOMS: Record<RoomNumber, RoomDetails> = {
  1: {
    name: "Fact or Opinion",
    number: 1,
    penalty: 30,
    points: 300,
    questions: 10,
    summary: "Tell what can be proven from what someone thinks.",
  },
  2: {
    name: "Fake Headlines",
    number: 2,
    penalty: 20,
    points: 200,
    questions: 5,
    summary: "Catch the headlines that never happened.",
  },
  3: {
    name: "Fake News",
    number: 3,
    penalty: 50,
    points: 500,
    questions: 5,
    summary: "Check who published a story and what proof it gives.",
  },
};

/** One attempt at a room. `result` is set from an answer until the next question. */
export type RoomState<Question> = {
  count: number;
  finished: boolean;
  /** The questions answered wrongly, for the player to look at again once the room ends. */
  missed: Question[];
  points: number;
  question: Question;
  result?: { correct: boolean; lost: number };
  /** The questions shown so far, oldest first. It starts again once every question has been shown. */
  seen: Question[];
};

/** A room ends once enough answers are correct or its points fall below 100. The points left join the total score. */
export function scoreAnswer(rules: RoomRules, room: { count: number; points: number }, correct: boolean) {
  const count = correct ? room.count + 1 : room.count;
  const points = correct ? room.points : room.points - rules.penalty;
  return { count, points, finished: count >= rules.questions || points < 100 };
}

export function startRoom<Question>(rules: RoomRules, questions: Question[]): RoomState<Question> {
  const question = pickRandom(questions);
  return { count: 0, finished: false, missed: [], points: rules.points, question, seen: [question] };
}

/** Scores the current question once. A second answer to it, such as from a double click, changes nothing. */
export function answerQuestion<Question>(
  rules: RoomRules,
  room: RoomState<Question>,
  correct: boolean,
): RoomState<Question> {
  if (room.result) return room;
  const scored = scoreAnswer(rules, room, correct);
  const missed = correct || room.missed.includes(room.question) ? room.missed : [...room.missed, room.question];
  return { ...room, ...scored, missed, result: { correct, lost: room.points - scored.points } };
}

/**
 * Moves on to a question that has not been shown. When all have been, any but the current one can return. A room with
 * several kinds of questions takes turns between them for as long as it can.
 */
export function nextQuestion<Question>(
  room: RoomState<Question>,
  questions: Question[],
  kindOf: (question: Question) => unknown = () => undefined,
): RoomState<Question> {
  const unseen = questions.filter((question) => !room.seen.includes(question));
  const otherKind = unseen.filter((question) => kindOf(question) !== kindOf(room.question));
  const others = questions.filter((question) => question !== room.question);
  const question = pickRandom([otherKind, unseen, others].find((list) => list.length > 0) ?? questions);
  const seen = unseen.length > 0 ? [...room.seen, question] : [question];
  return { ...room, question, result: undefined, seen };
}

/** A room in progress as it is stored: each question is its text, which stays the same when the list is reordered. */
export type SavedRoom = Pick<RoomState<string>, "count" | "missed" | "points" | "question" | "result" | "seen">;

export function saveRoom<Question>(room: RoomState<Question>, textOf: (question: Question) => string): SavedRoom {
  const { count, points, result } = room;
  return {
    count,
    missed: room.missed.map(textOf),
    points,
    question: textOf(room.question),
    result,
    seen: room.seen.map(textOf),
  };
}

const isWhole = (value: unknown, minimum: number, maximum: number): value is number =>
  Number.isInteger(value) && (value as number) >= minimum && (value as number) <= maximum;

/** Continues a stored room, or returns undefined when it does not fit the rules or the questions have changed. */
export function restoreRoom<Question>(
  rules: RoomRules,
  saved: Partial<Record<keyof SavedRoom, unknown>> | undefined,
  questions: Question[],
  textOf: (question: Question) => string,
): RoomState<Question> | undefined {
  if (!saved || !isWhole(saved.count, 0, rules.questions - 1) || !isWhole(saved.points, 100, rules.points)) return;
  if (!Array.isArray(saved.seen) || !Array.isArray(saved.missed)) return;

  const byText = new Map<unknown, Question>(questions.map((question) => [textOf(question), question]));
  const question = byText.get(saved.question);
  const seen = saved.seen.map((text) => byText.get(text));
  const missed = saved.missed.map((text) => byText.get(text));
  const known = (list: (Question | undefined)[]): list is Question[] => !list.includes(undefined);
  if (question === undefined || !known(seen) || !known(missed)) return;

  const { correct, lost } = (saved.result ?? {}) as { correct?: unknown; lost?: unknown };
  const result = typeof correct === "boolean" && isWhole(lost, 0, rules.penalty) ? { correct, lost } : undefined;
  return { count: saved.count, finished: false, missed, points: saved.points, question, result, seen };
}
