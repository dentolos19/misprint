import { expect, spyOn, test } from "bun:test";

import { fetchText } from "#/lib/client";
import { FIRST_QUESTION, fromHeadline, fromHeadlineSet, fromNews, fromStatement, type Question } from "#/lib/questions";

test("text requests return content and reject unsuccessful responses", async () => {
  const fetch = spyOn(globalThis, "fetch");
  try {
    fetch.mockResolvedValueOnce(new Response("content"));
    expect(await fetchText("/content")).toBe("content");

    fetch.mockResolvedValueOnce(new Response("not found", { status: 404 }));
    await expect(fetchText("/missing")).rejects.toThrow("Failed to load /missing: 404");
  } finally {
    fetch.mockRestore();
  }
});

const load = (name: string) => Bun.file(`public/database/${name}.json`).json();

test("every question can be answered and is stored under its own text", async () => {
  const [statements, headlines, sets, news] = await Promise.all(
    ["statements", "headlines-closed", "headlines-multiple", "news"].map(load),
  );
  const rooms: Question[][] = [
    statements.map(fromStatement),
    [...headlines.map(fromHeadline), ...sets.map(fromHeadlineSet)],
    news.map(fromNews),
  ];
  for (const questions of rooms) {
    expect(questions.length).toBeGreaterThan(0);
    expect(new Set(questions.map(({ text }) => text)).size).toBe(questions.length);
    for (const { answer, explanation, headlines, stamps, text } of questions) {
      if (headlines) expect(headlines).toContain(text);
      else expect(stamps).toContain(answer);
      expect(explanation).not.toBeEmpty();
    }
  }
  // A new player answers it on the home page, and Room 1 then continues from it.
  expect(rooms[0]).toContainEqual(FIRST_QUESTION);
});

test("every news story has an image and both checks", async () => {
  for (const { imageAlt, imageUrl, proof, publisher } of await load("news")) {
    expect(await Bun.file(`public${imageUrl}`).exists()).toBe(true);
    expect(imageAlt.length).toBeGreaterThan(20);
    expect(proof).not.toBeEmpty();
    expect(publisher).not.toBeEmpty();
  }
  expect((await load("tips")).length).toBeGreaterThan(0);
});
