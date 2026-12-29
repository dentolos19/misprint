import { fetchJson } from "#/lib/client";
import type { RoomNumber } from "#/lib/rooms";

type Statement = { statement: string; isOpinion: boolean };
type Headline = { headline: string; background: string; isFake: boolean };
type HeadlineSet = { headlines: string[]; fake: string; explanation: string };
type News = {
  imageUrl: string;
  imageAlt: string;
  headline: string;
  background: string;
  publisher: string;
  proof: string;
  explanation: string;
  isFake: boolean;
};

/** A question in any room, ready to show. */
export type Question = {
  /** The statement or headline that is stamped. It is unique in its room, so progress is stored by it. */
  text: string;
  prompt: string;
  /** What the stamp says once the player answers. */
  answer: string;
  /** Whether the text is made up, and slips out of line once the player answers. */
  isFake: boolean;
  /** The two stamps to choose from. */
  stamps?: [string, string];
  /** The headlines to choose from instead, where `text` is the one to find. */
  headlines?: string[];
  explanation: string;
  story?: Pick<News, "background" | "imageAlt" | "imageUrl" | "proof" | "publisher">;
};

const verdict = (isFake: boolean) => (isFake ? "Fake" : "Real");

export const fromStatement = ({ isOpinion, statement }: Statement): Question => ({
  text: statement,
  prompt: "Is it a fact or an opinion?",
  answer: isOpinion ? "Opinion" : "Fact",
  isFake: false,
  stamps: ["Fact", "Opinion"],
  explanation: isOpinion
    ? "It says what someone thinks or feels, so another person could disagree."
    : "It can be checked and proven, whatever anyone thinks of it.",
});

export const fromHeadline = ({ background, headline, isFake }: Headline): Question => ({
  text: headline,
  prompt: "Is this headline real or fake?",
  answer: verdict(isFake),
  isFake,
  stamps: ["Real", "Fake"],
  explanation: background,
});

export const fromHeadlineSet = ({ explanation, fake, headlines }: HeadlineSet): Question => ({
  text: fake,
  prompt: "One of these headlines is fake. Stamp it.",
  answer: verdict(true),
  isFake: true,
  headlines,
  explanation,
});

export const fromNews = ({ explanation, headline, isFake, ...story }: News): Question => ({
  text: headline,
  prompt: "Is this story real or fake?",
  answer: verdict(isFake),
  isFake,
  stamps: ["Real", "Fake"],
  explanation,
  story,
});

export const loadQuestions: Record<RoomNumber, () => Promise<Question[]>> = {
  1: async () => (await fetchJson<Statement[]>("/database/statements.json")).map(fromStatement),
  2: async () => {
    const [headlines, sets] = await Promise.all([
      fetchJson<Headline[]>("/database/headlines-closed.json"),
      fetchJson<HeadlineSet[]>("/database/headlines-multiple.json"),
    ]);
    return [...headlines.map(fromHeadline), ...sets.map(fromHeadlineSet)];
  },
  3: async () => (await fetchJson<News[]>("/database/news.json")).map(fromNews),
};

/** The statement on the home page, which is also the first question of Room 1 for a new player. */
export const FIRST_QUESTION = fromStatement({ statement: "Bali tigers are extinct.", isOpinion: false });
